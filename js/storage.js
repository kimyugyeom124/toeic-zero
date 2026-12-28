// 저장소, SRS(간격 반복), 북마크(별표), O(1) 캐시, 학습 통계, 설정 코드 이동, JSON 백업, Firebase 실시간 동기화
(function () {
  const STORAGE_KEY = 'toeic_zero_state_v1';
  const todayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const addDaysStr = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  function getDefaultState() {
    return {
      version: 5,
      updatedAt: Date.now(),
      profile: {
        level: '노베이스 (기초부터 시작)',
        step1Goal: 600,
        finalGoal: 800,
        examDate: '',
        dailyHours: '1~2시간',
        dailyVocabTarget: 25,
        dailyGrammarTarget: 1,
        dailyQuizTarget: 10,
        onboardingDone: false,
        diagnosticResult: null
      },
      ui: {
        theme: 'system',
        accent: 'indigo'
      },
      tts: {
        accent: 'en-US',
        rate: 1.0
      },
      ai: {
        provider: 'gemini',
        geminiKey: '',
        geminiModel: 'gemini-2.5-flash',
        fastMode: false,
        openaiKey: '',
        openaiBaseUrl: 'https://api.openai.com/v1',
        openaiModel: 'gpt-4o-mini'
      },
      sync: {
        enabled: false,
        syncId: '',
        firebaseConfig: ''
      },
      customVocab: [],
      vocabProgress: {}, // { [id]: { interval, ease, reps, dueDate, wrongCount, status } }
      bookmarks: {},     // { [id]: true }
      pairProgress: {},  // { [id]: { status: 'known'|'wrong', wrongCount } }
      pairBookmarks: {}, // { [id]: true }
      mockHistory: [],   // [{ date, score, total, secUsed }]
      grammarDone: {},
      stats: {
        grammar: { correct: 0, total: 0 },
        vocab: { correct: 0, total: 0 },
        reading: { correct: 0, total: 0 },
        listening: { correct: 0, total: 0 }
      },
      activityLog: {},
      manualMissions: {},
      wrongNotes: [],
      chatHistory: []
    };
  }

  function deepMerge(target, source) {
    const out = Object.assign({}, target);
    if (!source || typeof source !== 'object') return out;
    for (const k of Object.keys(source)) {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        out[k] = deepMerge(target[k], source[k]);
      } else if (source[k] !== undefined) {
        out[k] = source[k];
      }
    }
    return out;
  }

  let state = loadState();
  let syncListeners = [];
  let fbApp = null;
  let fbDb = null;
  let fbUnsub = null;
  let syncTimer = null;
  let isApplyingRemote = false;
  let syncStatus = { status: 'local', message: '로컬 저장' };

  // 성능 최적화용 캐시
  let _cacheAll = null;
  let _cacheMap = null;
  let _cacheUnified = null;
  let _cacheCore = null;

  function invalidateVocabCache() {
    _cacheAll = null;
    _cacheMap = null;
    _cacheUnified = null;
    _cacheCore = null;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      return deepMerge(getDefaultState(), parsed);
    } catch (e) {
      console.error('State load error:', e);
      return getDefaultState();
    }
  }

  function saveState(skipCloud) {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('localStorage save error:', e);
    }
    if (!skipCloud && !isApplyingRemote && state.sync.enabled && fbDb && state.sync.syncId) {
      scheduleCloudPush();
    }
  }

  function notifySync(status, message) {
    syncStatus = { status, message };
    syncListeners.forEach((fn) => {
      try { fn(syncStatus); } catch (_) {}
    });
  }

  function onSyncChange(fn) {
    syncListeners.push(fn);
    fn(syncStatus);
  }

  function getAllVocab() {
    if (!_cacheAll) {
      const base = window.DEFAULT_VOCAB || [];
      _cacheAll = [...state.customVocab, ...base];
      _cacheMap = new Map();
      for (let i = 0; i < _cacheAll.length; i++) {
        _cacheMap.set(_cacheAll[i].id, _cacheAll[i]);
      }
    }
    return _cacheAll;
  }

  function getVocabById(id) {
    if (!_cacheMap) getAllVocab();
    return _cacheMap.get(id) || null;
  }

  // 유튜브 기출 핵심 총정리 (기출 단어 + 콜로케이션 전체 1묶음)
  function getCoreVocab() {
    if (!_cacheCore) {
      _cacheCore = getAllVocab().filter((v) => v.level === '유튜브 핵심' || v.level === '핵심 콜로케이션');
    }
    return _cacheCore;
  }

  // 전체 통합 고유 단어 리스트 (중복 표제어 정리, 핵심/입문/예문 포함 우선)
  function getUnifiedVocab() {
    if (!_cacheUnified) {
      const all = getAllVocab();
      const seen = new Set();
      const out = [];
      for (let i = 0; i < all.length; i++) {
        const v = all[i];
        const key = v.word.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(v);
      }
      _cacheUnified = out;
    }
    return _cacheUnified;
  }

  function addCustomWord(item) {
    const cleanWord = (item.word || '').trim();
    if (!cleanWord) return false;
    const all = getAllVocab();
    const exists = all.find((v) => v.word.toLowerCase() === cleanWord.toLowerCase());
    if (exists) {
      state.vocabProgress[exists.id] = Object.assign(
        { interval: 0, ease: 2.3, reps: 0, wrongCount: 0, status: 'learning' },
        state.vocabProgress[exists.id] || {},
        { dueDate: todayStr() }
      );
      state.bookmarks[exists.id] = true;
      saveState();
      return 'exists';
    }
    const newItem = {
      id: 'cv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      word: cleanWord,
      pos: (item.pos || '표현').trim(),
      ipa: (item.ipa || '').trim(),
      meaning: (item.meaning || '뜻 입력 필요').trim(),
      level: item.level || '내 단어장',
      day: Number(item.day) || 0,
      topic: item.topic || '직접 추가',
      part: item.part || '내 단어',
      example: (item.example || '').trim(),
      exampleKo: (item.exampleKo || '').trim()
    };
    state.customVocab.unshift(newItem);
    state.vocabProgress[newItem.id] = {
      interval: 0,
      ease: 2.5,
      reps: 0,
      dueDate: todayStr(),
      wrongCount: 0,
      status: 'new'
    };
    invalidateVocabCache();
    saveState();
    return 'added';
  }

  function deleteCustomWord(id) {
    state.customVocab = state.customVocab.filter((w) => w.id !== id);
    delete state.vocabProgress[id];
    delete state.bookmarks[id];
    invalidateVocabCache();
    saveState();
  }

  function toggleBookmark(id) {
    if (!state.bookmarks) state.bookmarks = {};
    if (state.bookmarks[id]) {
      delete state.bookmarks[id];
      saveState();
      return false;
    } else {
      state.bookmarks[id] = true;
      saveState();
      return true;
    }
  }


  function togglePairBookmark(id) {
    if (!state.pairBookmarks) state.pairBookmarks = {};
    if (state.pairBookmarks[id]) {
      delete state.pairBookmarks[id];
      saveState();
      return false;
    }
    state.pairBookmarks[id] = true;
    saveState();
    return true;
  }

  function isPairBookmarked(id) {
    return !!(state.pairBookmarks && state.pairBookmarks[id]);
  }

  function setPairStatus(id, targetStatus) {
    if (!state.pairProgress) state.pairProgress = {};
    const cur = state.pairProgress[id];
    if (cur && cur.status === targetStatus) {
      delete state.pairProgress[id];
      saveState();
      return null;
    }
    state.pairProgress[id] = {
      status: targetStatus,
      wrongCount: (cur?.wrongCount || 0) + (targetStatus === 'wrong' ? 1 : 0)
    };
    logActivity('vocab', 1);
    recordStat('vocab', targetStatus === 'known');
    saveState();
    return state.pairProgress[id];
  }

  function saveMockResult(score, total, secUsed) {
    if (!Array.isArray(state.mockHistory)) state.mockHistory = [];
    state.mockHistory.unshift({
      date: todayStr(),
      score,
      total,
      secUsed,
      ts: Date.now()
    });
    if (state.mockHistory.length > 20) state.mockHistory = state.mockHistory.slice(0, 20);
    saveState();
  }

  function isBookmarked(id) {
    return !!(state.bookmarks && state.bookmarks[id]);
  }

  // 리스트에서 원터치 암기/모름 토글
  function setQuickStatus(id, targetStatus) {
    const cur = state.vocabProgress[id];
    if (cur && cur.status === targetStatus) {
      delete state.vocabProgress[id];
      saveState();
      return null;
    }
    if (targetStatus === 'known') {
      state.vocabProgress[id] = {
        interval: Math.max(3, cur?.interval || 3),
        ease: cur?.ease || 2.6,
        reps: Math.max(2, (cur?.reps || 0) + 1),
        dueDate: addDaysStr(Math.max(3, cur?.interval || 3)),
        wrongCount: cur?.wrongCount || 0,
        status: 'known'
      };
      logActivity('vocab', 1);
      recordStat('vocab', true);
    } else if (targetStatus === 'wrong') {
      state.vocabProgress[id] = {
        interval: 0,
        ease: Math.max(1.3, (cur?.ease || 2.5) - 0.2),
        reps: 0,
        dueDate: todayStr(),
        wrongCount: (cur?.wrongCount || 0) + 1,
        status: 'wrong'
      };
      logActivity('vocab', 1);
      recordStat('vocab', false);
    }
    saveState();
    return state.vocabProgress[id];
  }

  // SRS 업데이트: rating = 'know' | 'unsure' | 'dontknow'
  function reviewVocab(id, rating) {
    const cur = state.vocabProgress[id] || {
      interval: 0,
      ease: 2.5,
      reps: 0,
      dueDate: todayStr(),
      wrongCount: 0,
      status: 'new'
    };
    let { interval, ease, reps, wrongCount } = cur;
    let status = 'learning';

    if (rating === 'know') {
      reps += 1;
      if (reps === 1) interval = 1;
      else if (reps === 2) interval = 3;
      else if (reps === 3) interval = 7;
      else interval = Math.min(60, Math.round(interval * ease));
      ease = Math.min(3.0, +(ease + 0.1).toFixed(2));
      status = reps >= 2 ? 'known' : 'learning';
    } else if (rating === 'unsure') {
      reps = Math.max(0, reps - 1);
      interval = 1;
      ease = Math.max(1.5, +(ease - 0.15).toFixed(2));
      status = 'learning';
    } else {
      reps = 0;
      interval = 0;
      wrongCount += 1;
      ease = Math.max(1.3, +(ease - 0.25).toFixed(2));
      status = 'wrong';
    }

    state.vocabProgress[id] = {
      interval,
      ease,
      reps,
      dueDate: addDaysStr(interval),
      wrongCount,
      status
    };

    logActivity('vocab', 1);
    recordStat('vocab', rating === 'know');
    saveState();
    return state.vocabProgress[id];
  }

  function getDueVocab(list) {
    const t = todayStr();
    const pool = list || getAllVocab();
    return pool.filter((v) => {
      const p = state.vocabProgress[v.id];
      if (!p) return true;
      return p.dueDate <= t || p.status === 'wrong';
    });
  }

  function getScheduledReviewVocab(list) {
    const t = todayStr();
    const pool = list || getAllVocab();
    return pool.filter((v) => {
      const p = state.vocabProgress[v.id];
      return p && (p.dueDate <= t || p.status === 'wrong');
    });
  }

  function getWrongVocab(list) {
    const pool = list || getAllVocab();
    return pool.filter((v) => {
      const p = state.vocabProgress[v.id];
      return p && (p.status === 'wrong' || p.wrongCount > 0);
    });
  }

  function logActivity(type, count) {
    const t = todayStr();
    if (!state.activityLog[t]) {
      state.activityLog[t] = { vocab: 0, grammar: 0, quiz: 0, lc: 0, total: 0 };
    }
    state.activityLog[t][type] = (state.activityLog[t][type] || 0) + (count || 1);
    state.activityLog[t].total = (state.activityLog[t].total || 0) + (count || 1);
  }

  function recordStat(domain, isCorrect) {
    if (!state.stats[domain]) state.stats[domain] = { correct: 0, total: 0 };
    state.stats[domain].total += 1;
    if (isCorrect) state.stats[domain].correct += 1;
  }

  function getStreak() {
    let streak = 0;
    const d = new Date();
    const t = todayStr();
    if (!state.activityLog[t] || state.activityLog[t].total <= 0) {
      d.setDate(d.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      if (state.activityLog[key] && state.activityLog[key].total > 0) {
        streak += 1;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function addWrongNote(note) {
    const keyText = (note.question || '').trim();
    const existingIdx = state.wrongNotes.findIndex(
      (n) => n.question === keyText && n.part === note.part
    );
    const entry = {
      id: existingIdx >= 0 ? state.wrongNotes[existingIdx].id : 'wn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      part: note.part || 'RC',
      category: note.category || '일반',
      question: keyText,
      options: note.options || [],
      answer: note.answer,
      userAnswer: note.userAnswer,
      chunked: note.chunked || '',
      translation: note.translation || '',
      reason: note.reason || '',
      wrongReasons: note.wrongReasons || '',
      tag: note.tag || '문법 헷갈림',
      mastered: false,
      createdAt: Date.now()
    };
    if (existingIdx >= 0) {
      state.wrongNotes[existingIdx] = Object.assign(state.wrongNotes[existingIdx], entry, { mastered: false });
    } else {
      state.wrongNotes.unshift(entry);
    }
    saveState();
    return entry;
  }

  function updateWrongNote(id, patch) {
    const item = state.wrongNotes.find((n) => n.id === id);
    if (!item) return;
    Object.assign(item, patch);
    saveState();
  }

  function deleteWrongNote(id) {
    state.wrongNotes = state.wrongNotes.filter((n) => n.id !== id);
    saveState();
  }

  function exportConfigCode() {
    const payload = {
      v: 1,
      ai: state.ai,
      sync: state.sync,
      ui: state.ui,
      tts: state.tts,
      profile: {
        step1Goal: state.profile.step1Goal,
        finalGoal: state.profile.finalGoal,
        examDate: state.profile.examDate,
        dailyHours: state.profile.dailyHours
      }
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return 'TZERO1:' + btoa(bin);
  }

  function importConfigCode(code) {
    const trimmed = (code || '').trim();
    if (!trimmed.startsWith('TZERO1:')) {
      throw new Error('올바른 설정 코드 형식이 아닙니다 (TZERO1:로 시작해야 함).');
    }
    const b64 = trimmed.slice(7);
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const payload = JSON.parse(json);
    if (payload.ai) state.ai = deepMerge(state.ai, payload.ai);
    if (payload.sync) state.sync = deepMerge(state.sync, payload.sync);
    if (payload.ui) state.ui = deepMerge(state.ui, payload.ui);
    if (payload.tts) state.tts = deepMerge(state.tts, payload.tts);
    if (payload.profile) state.profile = deepMerge(state.profile, payload.profile);
    saveState();
    if (state.sync.enabled && state.sync.firebaseConfig && state.sync.syncId) {
      initFirebaseSync();
    }
    return true;
  }

  function exportFullBackup() {
    return JSON.stringify(state, null, 2);
  }

  function importFullBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      throw new Error('유효한 토익 앱 백업 파일이 아닙니다.');
    }
    state = deepMerge(getDefaultState(), parsed);
    invalidateVocabCache();
    saveState();
    return true;
  }

  async function loadFirebaseScripts() {
    if (window.firebase && window.firebase.firestore) return;
    const loadScript = (src) =>
      new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => reject(new Error('Firebase SDK 로드 실패: ' + src));
        document.head.appendChild(s);
      });
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
  }

  function scheduleCloudPush() {
    if (syncTimer) clearTimeout(syncTimer);
    notifySync('syncing', '동기화 중...');
    syncTimer = setTimeout(async () => {
      try {
        if (!fbDb || !state.sync.syncId) return;
        const docRef = fbDb.collection('toeic_zero_sync').doc(state.sync.syncId.trim());
        const clone = JSON.parse(JSON.stringify(state));
        if (Array.isArray(clone.chatHistory)) {
          clone.chatHistory = clone.chatHistory.slice(-30).map((m) => ({
            ...m,
            imageDataUrl: undefined
          }));
        }
        await docRef.set({ payload: JSON.stringify(clone), updatedAt: state.updatedAt }, { merge: true });
        notifySync('synced', '클라우드 동기화됨');
      } catch (e) {
        console.error('Cloud push error:', e);
        notifySync('error', '동기화 오류: ' + (e.message || '권한 확인'));
      }
    }, 1000);
  }

  async function initFirebaseSync(onRemoteUpdate) {
    if (fbUnsub) {
      fbUnsub();
      fbUnsub = null;
    }
    if (!state.sync.enabled || !state.sync.firebaseConfig || !state.sync.syncId.trim()) {
      notifySync('local', '로컬 저장');
      return false;
    }
    try {
      notifySync('syncing', 'Firebase 연결 중...');
      let cfg;
      try {
        cfg = JSON.parse(state.sync.firebaseConfig);
      } catch (_) {
        throw new Error('Firebase Config가 올바른 JSON 형식이 아닙니다.');
      }
      await loadFirebaseScripts();
      if (window.firebase.apps && window.firebase.apps.length > 0) {
        fbApp = window.firebase.apps[0];
      } else {
        fbApp = window.firebase.initializeApp(cfg);
      }
      fbDb = window.firebase.firestore(fbApp);

      const docRef = fbDb.collection('toeic_zero_sync').doc(state.sync.syncId.trim());
      fbUnsub = docRef.onSnapshot(
        (doc) => {
          if (doc.exists) {
            const data = doc.data();
            if (data && data.payload && (data.updatedAt || 0) > (state.updatedAt || 0)) {
              try {
                const remoteState = JSON.parse(data.payload);
                isApplyingRemote = true;
                state = deepMerge(getDefaultState(), remoteState);
                invalidateVocabCache();
                saveState(true);
                isApplyingRemote = false;
                notifySync('synced', '실시간 동기화됨');
                if (typeof onRemoteUpdate === 'function') onRemoteUpdate();
              } catch (err) {
                isApplyingRemote = false;
                console.error('Remote merge error:', err);
              }
            } else {
              notifySync('synced', '클라우드 동기화됨');
            }
          } else {
            scheduleCloudPush();
          }
        },
        (err) => {
          console.error('Firestore listener error:', err);
          notifySync('error', '권한/네트워크 오류');
        }
      );
      return true;
    } catch (e) {
      console.error('Firebase init error:', e);
      notifySync('error', e.message || '연결 실패');
      return false;
    }
  }


  async function forceSyncNow(onRemoteUpdate) {
    if (!state.sync.enabled || !state.sync.firebaseConfig || !state.sync.syncId.trim()) {
      throw new Error('Firebase 동기화가 켜져 있지 않거나 Sync ID/Config가 비어 있습니다.');
    }
    if (!fbDb) {
      const ok = await initFirebaseSync(onRemoteUpdate);
      if (!ok) throw new Error('Firebase 연결에 실패했습니다. Config JSON을 확인해 주세요.');
    }
    notifySync('syncing', '지금 동기화 중...');
    const docRef = fbDb.collection('toeic_zero_sync').doc(state.sync.syncId.trim());
    const snap = await docRef.get();
    if (snap.exists) {
      const data = snap.data();
      if (data && data.payload && (data.updatedAt || 0) > (state.updatedAt || 0)) {
        const remoteState = JSON.parse(data.payload);
        isApplyingRemote = true;
        state = deepMerge(getDefaultState(), remoteState);
        invalidateVocabCache();
        saveState(true);
        isApplyingRemote = false;
        notifySync('synced', '최신 클라우드 불러옴');
        if (typeof onRemoteUpdate === 'function') onRemoteUpdate();
        return 'pulled';
      }
    }
    const clone = JSON.parse(JSON.stringify(state));
    if (Array.isArray(clone.chatHistory)) {
      clone.chatHistory = clone.chatHistory.slice(-30).map((m) => ({ ...m, imageDataUrl: undefined }));
    }
    await docRef.set({ payload: JSON.stringify(clone), updatedAt: state.updatedAt }, { merge: true });
    notifySync('synced', '클라우드 동기화됨');
    return 'pushed';
  }

  window.Store = {
    get: () => state,
    save: saveState,
    todayStr,
    addDaysStr,
    getAllVocab,
    getVocabById,
    getCoreVocab,
    getUnifiedVocab,
    addCustomWord,
    deleteCustomWord,
    toggleBookmark,
    isBookmarked,
    togglePairBookmark,
    isPairBookmarked,
    setPairStatus,
    saveMockResult,
    setQuickStatus,
    reviewVocab,
    getDueVocab,
    getScheduledReviewVocab,
    getWrongVocab,
    logActivity,
    recordStat,
    getStreak,
    addWrongNote,
    updateWrongNote,
    deleteWrongNote,
    exportConfigCode,
    importConfigCode,
    exportFullBackup,
    importFullBackup,
    initFirebaseSync,
    forceSyncNow,
    onSyncChange,
    getSyncStatus: () => syncStatus,
    resetAll: () => {
      state = getDefaultState();
      invalidateVocabCache();
      saveState(true);
    }
  };
})();
