// 토익 제로 (TOEIC Zero) v3 메인 애플리케이션
// 6탭 구조: 홈 | 🔥 핵심보카(유튜브 930) | 📚 전체단어(5,420+ 통합 쭉 외우기) | RC/문법 | LC | 오답/AI
(function () {
  const APP_VERSION = 'v6';
  const TABS = ['home', 'core', 'vocab', 'rc', 'lc', 'ai'];
  let deferredInstallPrompt = null;
  let swRegistration = null;
  let swRefreshing = false;
  const WRONG_TAGS = ['단어 모름', '문법 헷갈림', '해석 실패', '발음 못 들음', '시간 부족'];

  // 앱 런타임 UI 상태
  const ui = {
    tab: 'home',

    // 🔥 핵심보카 (유튜브 930 + 짝꿍·전치사 96 + 치트시트) 상태
    coreMode: 'sheet',     // sheet | pairs | cheat | flashcard | quiz
    pairMode: 'sheet',     // sheet | quiz
    pairFilter: 'all',     // all | 자동사+전치사 | be+형용사+전치사 | 동사+A+전치사+B | 전치사 금지 타동사 | 전치사·접속사·부사 | 동사+명사 짝꿍 | unlearned | star | wrong
    pairMask: 'none',      // none | pair | meaning
    pairSearch: '',
    pairShuffled: false,
    pairShuffleIds: null,
    pairQuizCurrent: null,
    pairQuizSelected: null,
    cheatGuideId: 'suffix',

    // 🏁 4분 미니 모의고사 (10문항 타임어택) 상태
    mockActive: false,
    mockSubmitted: false,
    mockQuestions: [],
    mockAnswers: {},
    mockIndex: 0,
    mockSecLeft: 240,
    mockInterval: null,
    coreFilter: 'all',     // all | word | collo | unlearned | star | wrong
    coreMask: 'none',      // none | meaning | word
    coreSearch: '',
    coreShuffled: false,
    coreShuffleIds: null,
    coreListLimit: 80,
    coreFcIndex: 0,
    coreFcFlipped: false,
    coreQuizDir: 'en2ko',  // en2ko | ko2en
    coreQuizCurrent: null,
    coreQuizSelected: null,

    // 📚 전체 단어장 (5,420+ 통합 쭉 외우기 + Day별 + 플래시카드 + 퀴즈) 상태
    vocabMode: 'sheet',    // sheet(전체 쭉 외우기) | day(Day 1~30) | flashcard | quiz | blank
    vocabFilter: 'unified', // unified | unlearned | star | wrong | 노베이스 필수 | 유튜브 핵심 | 핵심 콜로케이션 | 500 입문 | 기초 단어 | 핵심 기출 | 800점 완성 | 900점 완성 | 내 단어장 | due
    vocabDay: 1,
    vocabDayFilter: 'all', // all | 기초 단어 | 핵심 기출 | 800점 완성 | 900점 완성 | wrong
    vocabMask: 'none',     // none | meaning | word
    vocabSearch: '',
    vocabShuffled: false,
    vocabShuffleIds: null,
    vocabListLimit: 80,
    fcIndex: 0,
    fcFlipped: false,
    fcAutoPlay: false,
    vqCurrent: null,
    vqSelected: null,
    vbCurrent: null,
    vbSelected: null,
    vbForceExample: false,

    // 연속 흘려듣기 오디오 플레이어 상태
    audioActive: false,
    audioScope: null,      // 'core' | 'vocab'
    audioIndex: 0,
    audioList: [],
    audioCurrentId: null,

    // RC/문법 탭 상태
    rcSub: 'grammar',
    activeLessonId: null,
    lessonAnswers: {},
    p5Category: '전체',
    p5Index: 0,
    p5Answers: {},
    p6Index: 0,
    p6Answers: {},
    p7Index: 0,
    p7Answers: {},
    p7ShowTrans: false,
    timerSec: 600,
    timerRunning: false,
    timerInterval: null,

    // LC 탭 상태
    lcSub: 'part1',
    lc1Index: 0,
    lc1Answer: null,
    lc1ShowScript: false,
    lc2Index: 0,
    lc2Answer: null,
    lc2ShowHint: false,
    lc2ShowScript: false,
    lc34Index: 0,
    lc34ShowScript: false,
    lc34DictationInputs: {},
    lc34DictationChecked: false,
    lc34Answers: {},
    paraMode: 'match',
    paraRound: null,
    paraLeftSel: null,
    paraRightSel: null,
    paraMatchedIds: [],
    paraWrongFlash: null,
    paraQuizIdx: 0,
    paraQuizSel: null,

    // 오답/AI 탭 상태
    aiSub: 'chat',
    wrongTagFilter: '전체',
    wrongRetryId: null,
    wrongRetrySel: null,
    pendingImage: null,
    aiLoading: false,
    aiStatusMsg: '',
    aiQuizAnswers: {},

    // 진단 테스트 모달 상태
    diagStep: 0,
    diagAnswers: {}
  };

  let scrollObserver = null;
  let searchDebounceTimer = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyTheme() {
    const s = window.Store.get();
    const pref = s.ui.theme || 'system';
    const isDark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-accent', s.ui.accent || 'indigo');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0f1420' : '#4f46e5');
  }

  // Web Speech API TTS 엔진 + 연속 흘려듣기 플레이어
  const TTS = {
    playing: false,
    stop() {
      this.playing = false;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },
    pickVoice(lang, preferFemale) {
      if (!('speechSynthesis' in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      const exact = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase()));
      const pool = exact.length ? exact : voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (!pool.length) return null;
      if (preferFemale !== undefined && pool.length > 1) {
        const kw = preferFemale ? /female|samantha|victoria|karen|serena|zira|google uk english female/i : /male|daniel|alex|david|arthur|google uk english male/i;
        const found = pool.find((v) => kw.test(v.name));
        if (found) return found;
      }
      return pool[0];
    },
    speak(text, opts = {}) {
      if (!('speechSynthesis' in window)) {
        toast('이 브라우저는 음성 합성(TTS)을 지원하지 않습니다.');
        return;
      }
      const s = window.Store.get();
      if (!opts.keepQueue) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const lang = opts.lang || s.tts.accent || 'en-US';
      u.lang = lang;
      u.rate = opts.rate || s.tts.rate || 1.0;
      u.pitch = opts.pitch || 1.0;
      const voice = this.pickVoice(lang, opts.preferFemale);
      if (voice) u.voice = voice;
      if (opts.onend) u.onend = opts.onend;
      window.speechSynthesis.speak(u);
    },
    speakSequence(items, onDone) {
      if (!('speechSynthesis' in window)) {
        toast('이 브라우저는 음성 합성(TTS)을 지원하지 않습니다.');
        return;
      }
      this.stop();
      this.playing = true;
      let i = 0;
      const next = () => {
        if (!this.playing || i >= items.length) {
          this.playing = false;
          if (onDone) onDone();
          return;
        }
        const cur = items[i++];
        this.speak(cur.text, {
          keepQueue: true,
          preferFemale: cur.speaker === 'W',
          pitch: cur.speaker === 'M' ? 0.92 : cur.speaker === 'W' ? 1.08 : 1.0,
          onend: () => setTimeout(next, cur.pauseMs || 350)
        });
      };
      next();
    }
  };

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }

  // 연속 흘려듣기 컨트롤러
  let audioTimer = null;
  function stopAudioLoop(silent) {
    ui.audioActive = false;
    ui.audioCurrentId = null;
    clearTimeout(audioTimer);
    TTS.stop();
    document.querySelectorAll('.word-row.speaking, .pair-row.speaking').forEach((el) => el.classList.remove('speaking'));
    const bar = document.getElementById('autoplay-bar');
    if (bar && !silent) bar.remove();
  }

  function startAudioLoop(scope, list, startIdx) {
    if (!list || !list.length) return toast('재생할 단어가 없습니다.');
    stopAudioLoop(true);
    ui.audioActive = true;
    ui.audioScope = scope;
    ui.audioList = list;
    ui.audioIndex = Math.max(0, Math.min(startIdx || 0, list.length - 1));
    playAudioStep();
    render();
  }

  function playAudioStep() {
    if (!ui.audioActive) return;
    if (ui.audioIndex >= ui.audioList.length) {
      stopAudioLoop();
      toast('🎧 연속 듣기가 끝까지 완료되었습니다!');
      render();
      return;
    }
    const item = ui.audioList[ui.audioIndex];
    ui.audioCurrentId = item.id;
    // 하이라이트 부분 업데이트 (리렌더 없이 부드럽게)
    document.querySelectorAll('.word-row.speaking, .pair-row.speaking').forEach((el) => el.classList.remove('speaking'));
    const row = document.querySelector(`[data-row-id="${CSS.escape(item.id)}"]`);
    if (row) {
      row.classList.add('speaking');
      row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    const labelEl = document.getElementById('autoplay-now-text');
    if (labelEl) {
      labelEl.textContent = `${ui.audioIndex + 1}/${ui.audioList.length} · ${item.word} (${item.meaning})`;
    }
    const cleanSpeech = item.word.replace(/\(.*?\)/g, '').replace(/\+명사/g, '').trim();
    TTS.speak(cleanSpeech, {
      onend: () => {
        if (!ui.audioActive) return;
        audioTimer = setTimeout(() => {
          if (!ui.audioActive) return;
          ui.audioIndex += 1;
          playAudioStep();
        }, 900);
      }
    });
  }

  function disconnectObserver() {
    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }
  }

  function setTab(tab) {
    if (!TABS.includes(tab)) return;
    stopAudioLoop(true);
    stopMockTimer();
    disconnectObserver();
    ui.tab = tab;
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function getDDayText(examDate) {
    if (!examDate) return '시험일 미정';
    const target = new Date(examDate + 'T00:00:00');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff === 0) return 'D-Day!';
    if (diff > 0) return `D-${diff}`;
    return `D+${Math.abs(diff)}`;
  }

  function updateChrome() {
    const s = window.Store.get();
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.tab);
    });
    const activeWrong = s.wrongNotes.filter((n) => !n.mastered).length;
    const badge = document.getElementById('wrong-badge');
    if (badge) {
      badge.textContent = activeWrong > 99 ? '99+' : String(activeWrong);
      badge.style.display = activeWrong > 0 ? 'grid' : 'none';
    }
    const main = document.getElementById('app-main');
    if (main) {
      main.classList.toggle('chat-mode', ui.tab === 'ai' && ui.aiSub === 'chat');
    }
  }

  function render() {
    disconnectObserver();
    updateChrome();
    const main = document.getElementById('app-main');
    if (!main) return;
    if (ui.tab === 'home') main.innerHTML = renderHome();
    else if (ui.tab === 'core') main.innerHTML = renderCoreTab();
    else if (ui.tab === 'vocab') main.innerHTML = renderVocab();
    else if (ui.tab === 'rc') main.innerHTML = renderRC();
    else if (ui.tab === 'lc') main.innerHTML = renderLC();
    else if (ui.tab === 'ai') main.innerHTML = renderAI();

    bindCurrentViewEvents();
  }

  // =========================================================================
  // 1. 홈 대시보드 렌더링
  // =========================================================================
  function renderHome() {
    const s = window.Store.get();
    const today = window.Store.todayStr();
    const log = s.activityLog[today] || { vocab: 0, grammar: 0, quiz: 0, lc: 0, total: 0 };
    const manual = s.manualMissions[today] || {};
    const streak = window.Store.getStreak();
    const unified = window.Store.getUnifiedVocab();
    const coreAll = window.Store.getCoreVocab();
    const knownCore = coreAll.filter((v) => s.vocabProgress[v.id]?.status === 'known').length;
    const corePct = coreAll.length ? Math.round((knownCore / coreAll.length) * 100) : 0;
    const knownUnified = unified.filter((v) => s.vocabProgress[v.id]?.status === 'known').length;
    const dueCount = window.Store.getScheduledReviewVocab().length;
    const dday = getDDayText(s.profile.examDate);
    const pairsAll = window.TOEIC_PAIRS || [];
    const knownPairs = pairsAll.filter((p) => s.pairProgress?.[p.id]?.status === 'known').length;
    const latestMock = (s.mockHistory || [])[0];


    const vDone = manual.vocab || log.vocab >= s.profile.dailyVocabTarget;
    const gDone = manual.grammar || log.grammar >= s.profile.dailyGrammarTarget;
    const qCount = (log.quiz || 0) + (log.lc || 0);
    const qDone = manual.quiz || qCount >= s.profile.dailyQuizTarget;
    const doneCnt = [vDone, gDone, qDone].filter(Boolean).length;

    const cells = [];
    const baseDate = new Date();
    for (let i = 55; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cnt = s.activityLog[key]?.total || 0;
      const lv = cnt === 0 ? 0 : cnt < 5 ? 1 : cnt < 15 ? 2 : cnt < 30 ? 3 : 4;
      cells.push(`<div class="heat-cell" data-lv="${lv}" title="${key}: 학습 ${cnt}건"></div>`);
    }

    const domains = [
      { key: 'grammar', label: '기초 문법', tab: 'rc', sub: 'grammar' },
      { key: 'vocab', label: '어휘 암기', tab: 'core', sub: 'sheet' },
      { key: 'reading', label: 'RC 독해', tab: 'rc', sub: 'part5' },
      { key: 'listening', label: 'LC 듣기', tab: 'lc', sub: 'part2' }
    ];
    let weakest = null;
    const domainRows = domains.map((d) => {
      const st = s.stats[d.key] || { correct: 0, total: 0 };
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
      if (pct !== null && (!weakest || pct < weakest.pct)) {
        weakest = { ...d, pct };
      }
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:4px;">
            <strong>${d.label}</strong>
            <span class="subtext">${pct === null ? '아직 기록 없음' : `${pct}% (${st.correct}/${st.total})`}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct === null ? 0 : pct}%;background:${pct !== null && pct < 60 ? 'var(--danger)' : 'var(--accent)'}"></div>
          </div>
        </div>
      `;
    }).join('');

    const diagBanner = !s.profile.diagnosticResult
      ? `
        <div class="card" style="border:1.5px solid var(--accent);background:var(--accent-soft);">
          <div class="card-title" style="margin-bottom:6px;">
            <span>🧭 노베이스 10문항 초간단 레벨 진단</span>
            <span class="tag">약 3분</span>
          </div>
          <p class="subtext" style="margin:0 0 10px;color:var(--text-sub);">
            품사·수일치·시제·기초 어휘 10문항으로 현재 위치와 추천 학습 순서를 바로 잡아드릴게요.
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btn-open-diag">레벨 진단 시작하기</button>
            <button class="btn btn-outline btn-sm" id="btn-open-goal">목표/D-Day 설정</button>
          </div>
        </div>
      `
      : `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-size:13px;color:var(--text-muted);">최근 진단 결과</div>
            <div style="font-weight:800;font-size:15px;">${esc(s.profile.diagnosticResult.score)}/10점 · ${esc(s.profile.diagnosticResult.levelLabel)}</div>
            <div class="subtext">취약 영역: ${esc(s.profile.diagnosticResult.weakSkills.join(', ') || '전반적 우수')}</div>
          </div>
          <button class="btn btn-soft btn-sm" id="btn-open-diag">다시 진단</button>
        </div>
      `;

    return `
      <div class="card hero-card">
        <div class="hero-top">
          <div>
            <div style="font-size:12.5px;opacity:0.9;">목표 로드맵 · 하루 ${esc(s.profile.dailyHours)}</div>
            <div style="font-size:21px;font-weight:800;margin-top:2px;">
              1단계 ${s.profile.step1Goal}점 → 최종 ${s.profile.finalGoal}점
            </div>
          </div>
          <button class="dday-badge" id="btn-dday-edit" title="시험일 설정">${esc(dday)}</button>
        </div>
        <div class="hero-stats">
          <div class="hero-stat-box">
            <div class="hero-stat-val">🔥 ${streak}일</div>
            <div class="hero-stat-lbl">연속 출석</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-val">${knownUnified.toLocaleString()}/${unified.length.toLocaleString()}</div>
            <div class="hero-stat-lbl">전체 암기 단어</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-val">${dueCount}개</div>
            <div class="hero-stat-lbl">SRS 복습 대기</div>
          </div>
        </div>
      </div>

      <div class="card core-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <strong style="font-size:16px;">🔥 1순위: 기출 핵심보카 + 콜로케이션</strong>
          <span style="background:rgba(255,255,255,0.22);padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;">${knownCore} / ${coreAll.length} (${corePct}%)</span>
        </div>
        <div style="font-size:13px;opacity:0.92;margin-bottom:10px;">
          기출 단어 781개 + 핵심 Collocation 149개 = 930개를 25개씩 끊지 않고 한 번에 쭉 보며 외우세요!
        </div>
        <div class="progress-track" style="background:rgba(255,255,255,0.25);height:7px;margin-bottom:12px;">
          <div class="progress-fill" style="width:${corePct}%;background:#ffffff;"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" style="background:#fff;color:#e11d48;" data-goto="core" data-sub="sheet">🔥 핵심 930 쭉 외우기</button>
          <button class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" data-goto="vocab" data-sub="sheet">📚 통합 ${unified.length.toLocaleString()}단어 보기</button>
        </div>
      </div>

      <div class="card" style="padding:13px 14px;">
        <div class="card-title" style="margin-bottom:10px;">
          <span>⚡ 토익 필수 짝꿍 &amp; 실전 도구</span>
          <span class="tag">v4 신규</span>
        </div>
        <div class="quick-tool-grid">
          <button class="quick-tool-btn" data-goto="core" data-sub="pairs">
            <div class="quick-tool-icon">🔗</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13.5px;">전치사·짝꿍 96</div>
              <div class="subtext" style="font-size:11.5px;">comply with 등 (${knownPairs}/${pairsAll.length})</div>
            </div>
          </button>
          <button class="quick-tool-btn" data-goto="core" data-sub="cheat">
            <div class="quick-tool-icon">⚡</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13.5px;">필승 치트시트</div>
              <div class="subtext" style="font-size:11.5px;">어미·불가산·혼동어휘</div>
            </div>
          </button>
          <button class="quick-tool-btn" data-goto="rc" data-sub="mock">
            <div class="quick-tool-icon">🏁</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13.5px;">4분 미니 모의고사</div>
              <div class="subtext" style="font-size:11.5px;">${latestMock ? `최근 ${latestMock.score}/${latestMock.total}점` : 'Part 5·짝꿍 10문항'}</div>
            </div>
          </button>
          <button class="quick-tool-btn" id="btn-open-score-calc">
            <div class="quick-tool-icon">🧮</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13.5px;">토익 점수 환산기</div>
              <div class="subtext" style="font-size:11.5px;">목표 ${s.profile.step1Goal}→${s.profile.finalGoal} 계산</div>
            </div>
          </button>
        </div>
      </div>

      ${diagBanner}

      <div class="card">
        <div class="card-title">
          <span>✅ 오늘의 미션 (${doneCnt}/3)</span>
          <span class="subtext">자동 연동 + 체크 가능</span>
        </div>
        <div class="mission-item ${vDone ? 'done' : ''}">
          <button class="mission-check" data-mission="vocab">${vDone ? '✓' : ''}</button>
          <div style="flex:1;">
            <div class="mission-label" style="font-weight:700;font-size:14.5px;">단어 ${s.profile.dailyVocabTarget}개 암기하기</div>
            <div class="subtext">오늘 진행: ${log.vocab} / ${s.profile.dailyVocabTarget}개</div>
          </div>
          <button class="btn btn-soft btn-sm" data-goto="core">이동</button>
        </div>
        <div class="mission-item ${gDone ? 'done' : ''}">
          <button class="mission-check" data-mission="grammar">${gDone ? '✓' : ''}</button>
          <div style="flex:1;">
            <div class="mission-label" style="font-weight:700;font-size:14.5px;">기초 문법 ${s.profile.dailyGrammarTarget}강 끝내기</div>
            <div class="subtext">완료한 강의: ${Object.keys(s.grammarDone).length} / ${(window.GRAMMAR_LESSONS || []).length}강</div>
          </div>
          <button class="btn btn-soft btn-sm" data-goto="rc" data-sub="grammar">이동</button>
        </div>
        <div class="mission-item ${qDone ? 'done' : ''}">
          <button class="mission-check" data-mission="quiz">${qDone ? '✓' : ''}</button>
          <div style="flex:1;">
            <div class="mission-label" style="font-weight:700;font-size:14.5px;">RC / LC 실전 ${s.profile.dailyQuizTarget}문제 풀기</div>
            <div class="subtext">오늘 진행: ${qCount} / ${s.profile.dailyQuizTarget}문제</div>
          </div>
          <button class="btn btn-soft btn-sm" data-goto="rc" data-sub="part5">이동</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>🌱 최근 8주 학습 잔디</span>
          <span class="subtext">오늘 총 ${log.total}건 학습</span>
        </div>
        <div class="heatmap-wrap no-swipe">
          <div class="heatmap-grid">${cells.join('')}</div>
        </div>
        <div style="display:flex;justify-content:flex-end;align-items:center;gap:4px;margin-top:8px;font-size:11px;color:var(--text-muted);">
          <span>적음</span>
          <span class="heat-cell" data-lv="0"></span>
          <span class="heat-cell" data-lv="1"></span>
          <span class="heat-cell" data-lv="2"></span>
          <span class="heat-cell" data-lv="3"></span>
          <span class="heat-cell" data-lv="4"></span>
          <span>많음</span>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>📊 파트별 정답률 & 취약 유형</span>
          ${weakest ? `<span class="tag tag-danger">취약: ${weakest.label}</span>` : '<span class="tag">학습 시작 전</span>'}
        </div>
        ${domainRows}
        ${
          weakest
            ? `<button class="btn btn-outline btn-sm btn-block" data-goto="${weakest.tab}" data-sub="${weakest.sub}">
                 🎯 가장 약한 '${weakest.label}' 보강하러 가기
               </button>`
            : `<div class="subtext">문제를 풀면 문법/어휘/독해/듣기별 정답률이 자동으로 분석됩니다.</div>`
        }
      </div>
    `;
  }

  // =========================================================================
  // 공통 단어장 UI 헬퍼 (TTS 바, 쭉 보며 외우기 시트, 행 렌더링, 무한 스크롤)
  // =========================================================================
  function renderTTSBar(showAutoPlay) {
    const tts = window.Store.get().tts;
    return `
      <div class="tts-bar">
        <span style="font-size:13px;font-weight:700;">🔊 발음</span>
        <select id="sel-tts-accent" style="padding:5px 8px;font-size:13px;width:auto;">
          <option value="en-US" ${tts.accent === 'en-US' ? 'selected' : ''}>미국식 (US)</option>
          <option value="en-GB" ${tts.accent === 'en-GB' ? 'selected' : ''}>영국식 (UK)</option>
          <option value="en-AU" ${tts.accent === 'en-AU' ? 'selected' : ''}>호주식 (AU)</option>
        </select>
        <select id="sel-tts-rate" style="padding:5px 8px;font-size:13px;width:auto;">
          <option value="0.75" ${tts.rate == 0.75 ? 'selected' : ''}>0.75x 천천히</option>
          <option value="0.9" ${tts.rate == 0.9 ? 'selected' : ''}>0.9x</option>
          <option value="1" ${tts.rate == 1 ? 'selected' : ''}>1.0x 보통</option>
          <option value="1.15" ${tts.rate == 1.15 ? 'selected' : ''}>1.15x 빠르게</option>
          <option value="1.25" ${tts.rate == 1.25 ? 'selected' : ''}>1.25x 실전</option>
        </select>
        ${
          showAutoPlay
            ? `<button class="btn btn-sm ${ui.fcAutoPlay ? 'btn-primary' : 'btn-outline'}" id="btn-toggle-autoplay" style="margin-left:auto;">
                 ${ui.fcAutoPlay ? '자동발음 ON' : '자동발음 OFF'}
               </button>`
            : ''
        }
      </div>
    `;
  }

  function renderAutoplayPlayerBar() {
    if (!ui.audioActive) return '';
    const cur = ui.audioList[ui.audioIndex];
    return `
      <div class="autoplay-bar" id="autoplay-bar">
        <div style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          <strong>🎧 흘려듣기 중</strong>
          <div id="autoplay-now-text" style="font-size:12.5px;color:var(--text-sub);overflow:hidden;text-overflow:ellipsis;">
            ${cur ? `${ui.audioIndex + 1}/${ui.audioList.length} · ${esc(cur.word)} (${esc(cur.meaning)})` : '준비 중...'}
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0;">
          <button class="btn btn-outline btn-sm" id="btn-audio-prev">◀</button>
          <button class="btn btn-outline btn-sm" id="btn-audio-next">▶</button>
          <button class="btn btn-danger btn-sm" id="btn-audio-stop">⏹ 정지</button>
        </div>
      </div>
    `;
  }

  function renderStudyRowHTML(v, idx, maskMode) {
    const s = window.Store.get();
    const p = s.vocabProgress[v.id];
    const isKnown = p?.status === 'known';
    const isWrong = p?.status === 'wrong';
    const isStar = window.Store.isBookmarked(v.id);
    const isCustom = v.id.startsWith('cv_');
    const isSpeaking = ui.audioActive && ui.audioCurrentId === v.id;

    const badgeText =
      v.level === '핵심 콜로케이션' ? '콜로케이션' :
      v.level === '유튜브 핵심' ? `핵심·${v.part || '기출'}` :
      v.level === '노베이스 필수' ? '✨필수' :
      v.day ? `D${String(v.day).padStart(2, '0')}·${v.level}` : v.level;

    const badgeCls = v.level === '핵심 콜로케이션' ? 'tag tag-warning' : v.level === '노베이스 필수' ? 'tag tag-success' : 'tag';

    const wordHtml = maskMode === 'word'
      ? `<span class="masked-text" data-peek="1" style="font-size:15.5px;font-weight:800;">${esc(v.word)}</span>`
      : `<strong style="font-size:15.5px;">${esc(v.word)}</strong>`;

    const meaningHtml = maskMode === 'meaning'
      ? `<span class="masked-text" data-peek="1" style="font-size:14px;">${esc(v.meaning)}</span>`
      : `<span style="font-size:14px;color:var(--text-sub);">${esc(v.meaning)}</span>`;

    return `
      <div class="word-row ${isKnown ? 'row-known' : ''} ${isWrong ? 'row-wrong' : ''} ${isSpeaking ? 'speaking' : ''}" data-row-id="${v.id}">
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <span class="subtext" style="font-size:11px;min-width:24px;">${idx + 1}.</span>
            ${wordHtml}
            ${v.pos && v.pos !== '콜로케이션' ? `<span class="subtext" style="font-size:11.5px;">${esc(v.pos)}</span>` : ''}
            <span class="${badgeCls}" style="font-size:10.5px;padding:1px 6px;">${esc(badgeText)}</span>
          </div>
          <div style="margin-top:3px;padding-left:29px;">
            ${meaningHtml}
            ${v.example ? `<div class="subtext" style="font-size:12px;margin-top:2px;">예) ${esc(v.example)}${v.exampleKo ? ` (${esc(v.exampleKo)})` : ''}</div>` : ''}
          </div>
        </div>
        <div class="mini-act-group">
          <button class="mini-btn" data-speak-word="${esc(v.word)}" title="발음 듣기">🔊</button>
          <button class="mini-btn ${isStar ? 'on-star' : ''}" data-toggle-star="${v.id}" title="별표(북마크)">${isStar ? '★' : '☆'}</button>
          <button class="mini-btn ${isKnown ? 'on-know' : ''}" data-quick-know="${v.id}" title="암기 완료">✓</button>
          <button class="mini-btn ${isWrong ? 'on-wrong' : ''}" data-quick-wrong="${v.id}" title="모름/오답">✕</button>
          ${isCustom ? `<button class="mini-btn" data-del-vocab="${v.id}" title="삭제">🗑</button>` : ''}
        </div>
      </div>
    `;
  }

  function applyShuffleOrder(list, isShuffled, shuffleIdsKey) {
    if (!isShuffled) return list;
    if (!ui[shuffleIdsKey] || ui[shuffleIdsKey].length !== list.length) {
      const ids = list.map((x) => x.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp;
      }
      ui[shuffleIdsKey] = ids;
    }
    const map = new Map(list.map((x) => [x.id, x]));
    const ordered = [];
    for (const id of ui[shuffleIdsKey]) {
      const item = map.get(id);
      if (item) ordered.push(item);
    }
    return ordered.length === list.length ? ordered : list;
  }

  // =========================================================================
  // 2A. 🔥 새 탭: 기출 핵심보카 + 콜로케이션 (930개 한 번에 쭉!)
  // =========================================================================
  function getCoreFilteredList() {
    const s = window.Store.get();
    let list = window.Store.getCoreVocab();
    if (ui.coreFilter === 'word') list = list.filter((v) => v.level === '유튜브 핵심');
    else if (ui.coreFilter === 'collo') list = list.filter((v) => v.level === '핵심 콜로케이션');
    else if (ui.coreFilter === 'unlearned') list = list.filter((v) => s.vocabProgress[v.id]?.status !== 'known');
    else if (ui.coreFilter === 'star') list = list.filter((v) => window.Store.isBookmarked(v.id));
    else if (ui.coreFilter === 'wrong') list = list.filter((v) => s.vocabProgress[v.id]?.status === 'wrong' || (s.vocabProgress[v.id]?.wrongCount || 0) > 0);

    if (ui.coreSearch.trim()) {
      const q = ui.coreSearch.trim().toLowerCase();
      list = list.filter((v) =>
        v.word.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        (v.part || '').toLowerCase().includes(q)
      );
    }
    return applyShuffleOrder(list, ui.coreShuffled, 'coreShuffleIds');
  }


  // =========================================================================
  // 2A-2. 🔗 전치사·짝꿍 고정 조합 (96개) & ⚡ 토익 필승 치트시트
  // =========================================================================
  function getFilteredPairs() {
    const s = window.Store.get();
    let list = window.TOEIC_PAIRS || [];
    if (ui.pairFilter === 'unlearned') {
      list = list.filter((p) => s.pairProgress?.[p.id]?.status !== 'known');
    } else if (ui.pairFilter === 'star') {
      list = list.filter((p) => window.Store.isPairBookmarked(p.id));
    } else if (ui.pairFilter === 'wrong') {
      list = list.filter((p) => s.pairProgress?.[p.id]?.status === 'wrong' || (s.pairProgress?.[p.id]?.wrongCount || 0) > 0);
    } else if (ui.pairFilter !== 'all') {
      list = list.filter((p) => p.cat === ui.pairFilter);
    }
    if (ui.pairSearch.trim()) {
      const q = ui.pairSearch.trim().toLowerCase();
      list = list.filter((p) =>
        p.head.toLowerCase().includes(q) ||
        p.pair.toLowerCase().includes(q) ||
        p.full.toLowerCase().includes(q) ||
        p.meaning.toLowerCase().includes(q) ||
        p.trap.toLowerCase().includes(q)
      );
    }
    return applyShuffleOrder(list, ui.pairShuffled, 'pairShuffleIds');
  }

  function renderPairRowHTML(p, idx, maskMode) {
    const s = window.Store.get();
    const prog = s.pairProgress?.[p.id];
    const isKnown = prog?.status === 'known';
    const isWrong = prog?.status === 'wrong';
    const isStar = window.Store.isPairBookmarked(p.id);
    const isSpeaking = ui.audioActive && ui.audioCurrentId === p.id;
    const isNoPrep = p.cat === '전치사 금지 타동사';

    const partnerHtml = maskMode === 'pair'
      ? `<span class="masked-text" data-peek="1" style="font-size:14px;font-weight:800;">${esc(p.pair)}</span>`
      : `<span class="pair-partner ${isNoPrep ? 'trap-no' : ''}">${esc(p.pair)}</span>`;

    const meaningHtml = maskMode === 'meaning'
      ? `<span class="masked-text" data-peek="1" style="font-size:14px;">${esc(p.meaning)}</span>`
      : `<span style="font-size:14px;font-weight:600;color:var(--text-sub);">${esc(p.meaning)}</span>`;

    return `
      <div class="pair-row ${isKnown ? 'row-known' : ''} ${isWrong ? 'row-wrong' : ''} ${isSpeaking ? 'speaking' : ''}" data-row-id="${p.id}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="subtext" style="font-size:11px;min-width:22px;">${idx + 1}.</span>
              <span class="pair-head">${esc(p.head)}</span>
              ${partnerHtml}
              <span class="tag" style="font-size:10.5px;padding:1px 6px;">${esc(p.cat)}</span>
            </div>
            <div style="margin-top:4px;padding-left:28px;">
              ${meaningHtml}
              <div class="pair-trap-note">💡 ${esc(p.trap)}</div>
              <div class="subtext" style="font-size:12.5px;margin-top:5px;">
                <b style="color:var(--text);">${esc(p.example)}</b>
                <span style="display:block;font-size:12px;">${esc(p.exampleKo)}</span>
              </div>
            </div>
          </div>
          <div class="mini-act-group">
            <button class="mini-btn" data-speak-pair="${esc(p.example)}" title="예문 발음 듣기">🔊</button>
            <button class="mini-btn ${isStar ? 'on-star' : ''}" data-pair-star="${p.id}" title="별표">${isStar ? '★' : '☆'}</button>
            <button class="mini-btn ${isKnown ? 'on-know' : ''}" data-pair-know="${p.id}" title="암기 완료">✓</button>
            <button class="mini-btn ${isWrong ? 'on-wrong' : ''}" data-pair-wrong="${p.id}" title="모름/오답">✕</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPairsSection() {
    const s = window.Store.get();
    const allPairs = window.TOEIC_PAIRS || [];
    const knownCnt = allPairs.filter((p) => s.pairProgress?.[p.id]?.status === 'known').length;
    const starCnt = allPairs.filter((p) => window.Store.isPairBookmarked(p.id)).length;
    const wrongCnt = allPairs.filter((p) => s.pairProgress?.[p.id]?.status === 'wrong' || (s.pairProgress?.[p.id]?.wrongCount || 0) > 0).length;
    const pct = allPairs.length ? Math.round((knownCnt / allPairs.length) * 100) : 0;

    const cats = [
      { id: 'all', label: `전체 (${allPairs.length})` },
      { id: '자동사+전치사', label: `자동사+전치사 (${allPairs.filter((x) => x.cat === '자동사+전치사').length})` },
      { id: 'be+형용사+전치사', label: `be+형용사+전치사 (${allPairs.filter((x) => x.cat === 'be+형용사+전치사').length})` },
      { id: '동사+A+전치사+B', label: `동사+A+전치사+B (${allPairs.filter((x) => x.cat === '동사+A+전치사+B').length})` },
      { id: '전치사 금지 타동사', label: `🚫 전치사 금지 (${allPairs.filter((x) => x.cat === '전치사 금지 타동사').length})` },
      { id: '전치사·접속사·부사', label: `접속사 vs 전치사 (${allPairs.filter((x) => x.cat === '전치사·접속사·부사').length})` },
      { id: '동사+명사 짝꿍', label: `동사+명사 짝꿍 (${allPairs.filter((x) => x.cat === '동사+명사 짝꿍').length})` },
      { id: 'unlearned', label: `미암기 (${allPairs.length - knownCnt})` },
      { id: 'star', label: `⭐ 별표 (${starCnt})` },
      { id: 'wrong', label: `❌ 오답 (${wrongCnt})` }
    ];

    const list = getFilteredPairs();
    let inner = '';

    if (ui.pairMode === 'sheet') {
      inner = `
        <div class="study-toolbar">
          <div class="mask-seg" role="group" aria-label="짝꿍 백지테스트">
            <button class="${ui.pairMask === 'none' ? 'active' : ''}" data-pair-mask="none">전체 보기</button>
            <button class="${ui.pairMask === 'pair' ? 'active' : ''}" data-pair-mask="pair">짝꿍(전치사) 가리기</button>
            <button class="${ui.pairMask === 'meaning' ? 'active' : ''}" data-pair-mask="meaning">뜻 가리기</button>
          </div>
          <button class="btn btn-sm ${ui.pairShuffled ? 'btn-primary' : 'btn-outline'}" id="btn-pair-shuffle">🔀 ${ui.pairShuffled ? '순서대로' : '섞기'}</button>
          <button class="btn btn-sm ${ui.audioActive && ui.audioScope === 'pairs' ? 'btn-danger' : 'btn-soft'}" id="btn-pair-audio" style="margin-left:auto;">
            ${ui.audioActive && ui.audioScope === 'pairs' ? '⏹ 중지' : '🎧 연속 듣기'}
          </button>
        </div>
        ${renderAutoplayPlayerBar()}
        <div class="card" style="padding:12px;">
          <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <input type="text" id="input-pair-search" placeholder="예: comply, adhere, eligible, attend, 준수..." value="${esc(ui.pairSearch)}" style="flex:1;min-width:160px;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="subtext" id="pair-count-label">총 ${list.length}개 고정 짝꿍 (한 번에 모두 표시)</span>
            <span class="subtext">암기 진도 ${knownCnt}/${allPairs.length} (${pct}%)</span>
          </div>
          ${ui.pairMask !== 'none' ? `<div class="subtext" style="margin-bottom:8px;color:var(--accent);">💡 가려진 박스를 터치하면 정답(전치사/뜻)이 열립니다!</div>` : ''}
          <div id="pair-list-container">
            ${
              list.length
                ? list.map((p, i) => renderPairRowHTML(p, i, ui.pairMask)).join('')
                : `<div style="text-align:center;padding:28px 10px;" class="subtext">조건에 맞는 짝꿍 표현이 없습니다.</div>`
            }
          </div>
        </div>
      `;
    } else {
      // 🎯 1초 전치사·짝꿍 빈칸 퀴즈
      const pool = list.length ? list : allPairs;
      if (!ui.pairQuizCurrent || !pool.some((x) => x.id === ui.pairQuizCurrent.id)) {
        ui.pairQuizCurrent = pool[Math.floor(Math.random() * pool.length)];
        ui.pairQuizSelected = null;
      }
      const p = ui.pairQuizCurrent;
      const sel = ui.pairQuizSelected;
      const answered = sel !== null;

      inner = `
        <div class="card">
          <div class="card-title">
            <span>🎯 1초 전치사·짝꿍 빈칸 드릴</span>
            <div style="display:flex;gap:6px;">
              <span class="tag">${esc(p.cat)}</span>
              <button class="btn btn-soft btn-sm" id="btn-pair-qspeak">🔊 문장 듣기</button>
            </div>
          </div>
          <div class="quiz-sentence">${esc(p.quizSentence)}</div>
          ${p.quizOptions
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (answered) {
                if (idx === p.quizAnswer) cls += ' correct';
                else if (idx === sel) cls += ' wrong';
              }
              return `
                <button class="${cls}" data-pair-qopt="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            })
            .join('')}
          ${
            answered
              ? `<div class="explain-box">
                   <strong>${sel === p.quizAnswer ? '✅ 1초 컷 정답입니다!' : `❌ 오답! 정답은 (${String.fromCharCode(65 + p.quizAnswer)}) ${esc(p.quizOptions[p.quizAnswer])} — 오답노트에 저장되었습니다.`}</strong>
                   <div class="chunk-line" style="margin-top:6px;">🔗 핵심 짝꿍: ${esc(p.full)} = ${esc(p.meaning)}</div>
                   <div style="margin-top:4px;"><b>💡 함정 포인트:</b> ${esc(p.trap)}</div>
                   <div class="subtext" style="margin-top:4px;">예문: ${esc(p.example)} (${esc(p.exampleKo)})</div>
                   <button class="btn btn-primary btn-sm" id="btn-pair-qnext" style="margin-top:10px;">다음 짝꿍 문제 →</button>
                 </div>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="card" style="padding:11px 13px;margin-bottom:10px;background:var(--accent-soft);border-color:var(--accent);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:14.5px;color:var(--accent);">🔗 토익 고정 짝꿍·전치사 총정리 (${allPairs.length}개)</strong>
            <div class="subtext" style="color:var(--text-sub);margin-top:2px;">comply with · adhere to · attend(to X)처럼 시험에 무조건 세트로 나오는 것만 모았습니다.</div>
          </div>
          <div class="mask-seg">
            <button class="${ui.pairMode === 'sheet' ? 'active' : ''}" data-pmode="sheet">📜 쭉 외우기</button>
            <button class="${ui.pairMode === 'quiz' ? 'active' : ''}" data-pmode="quiz">🎯 1초 퀴즈</button>
          </div>
        </div>
      </div>
      <div class="chip-row no-swipe" style="margin-bottom:10px;">
        ${cats.map((c) => `<button class="chip ${ui.pairFilter === c.id ? 'active' : ''}" data-pfilter="${esc(c.id)}">${esc(c.label)}</button>`).join('')}
      </div>
      ${inner}
    `;
  }

  function renderCheatSection() {
    const guides = window.TOEIC_CHEAT_GUIDES || [];
    const cur = guides.find((g) => g.id === ui.cheatGuideId) || guides[0];
    if (!cur) return '';

    return `
      <div class="chip-row no-swipe" style="margin-bottom:10px;">
        ${guides.map((g) => `<button class="chip ${cur.id === g.id ? 'active' : ''}" data-cheat-id="${esc(g.id)}">${esc(g.tab)}</button>`).join('')}
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:6px;">
          <span>${esc(cur.title)}</span>
          ${cur.id === 'exam' ? `<button class="btn btn-primary btn-sm" id="btn-open-score-calc2">🧮 점수 환산기</button>` : ''}
        </div>
        <p class="subtext" style="margin:0 0 12px;">${esc(cur.desc)}</p>
        ${cur.sections
          .map(
            (sec) => `
              <div style="margin-bottom:16px;">
                <div style="font-weight:800;font-size:14.5px;margin-bottom:6px;padding:6px 10px;background:var(--bg-soft);border-radius:8px;">
                  ${esc(sec.heading)}
                </div>
                <table class="cheat-table">
                  <tbody>
                    ${sec.rows
                      .map(
                        (r) => `
                          <tr>
                            <td>${esc(r[0])}</td>
                            <td>${esc(r[1])}</td>
                          </tr>
                        `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderCoreTab() {
    const s = window.Store.get();
    const coreAll = window.Store.getCoreVocab();
    const wordAll = coreAll.filter((v) => v.level === '유튜브 핵심');
    const colloAll = coreAll.filter((v) => v.level === '핵심 콜로케이션');
    const knownCnt = coreAll.filter((v) => s.vocabProgress[v.id]?.status === 'known').length;
    const starCnt = coreAll.filter((v) => window.Store.isBookmarked(v.id)).length;
    const wrongCnt = coreAll.filter((v) => s.vocabProgress[v.id]?.status === 'wrong' || (s.vocabProgress[v.id]?.wrongCount || 0) > 0).length;
    const pct = coreAll.length ? Math.round((knownCnt / coreAll.length) * 100) : 0;

    const list = getCoreFilteredList();
    const filters = [
      { id: 'all', label: `전체 묶음 (${coreAll.length})` },
      { id: 'word', label: `기출 단어 (${wordAll.length})` },
      { id: 'collo', label: `콜로케이션 (${colloAll.length})` },
      { id: 'unlearned', label: `미암기 (${coreAll.length - knownCnt})` },
      { id: 'star', label: `⭐ 별표 (${starCnt})` },
      { id: 'wrong', label: `❌ 오답 (${wrongCnt})` }
    ];

    let bodyHtml = '';
    if (ui.coreMode === 'pairs') {
      bodyHtml = renderPairsSection();
    } else if (ui.coreMode === 'cheat') {
      bodyHtml = renderCheatSection();
    } else if (ui.coreMode === 'sheet') {
      const shown = list.slice(0, ui.coreListLimit);
      bodyHtml = `
        <div class="study-toolbar">
          <div class="mask-seg" role="group" aria-label="백지테스트 가리기">
            <button class="${ui.coreMask === 'none' ? 'active' : ''}" data-core-mask="none">전체 보기</button>
            <button class="${ui.coreMask === 'meaning' ? 'active' : ''}" data-core-mask="meaning">뜻 가리기</button>
            <button class="${ui.coreMask === 'word' ? 'active' : ''}" data-core-mask="word">영어 가리기</button>
          </div>
          <button class="btn btn-sm ${ui.coreShuffled ? 'btn-primary' : 'btn-outline'}" id="btn-core-shuffle">🔀 ${ui.coreShuffled ? '순서대로' : '섞기'}</button>
          <button class="btn btn-sm ${ui.audioActive && ui.audioScope === 'core' ? 'btn-danger' : 'btn-soft'}" id="btn-core-audio" style="margin-left:auto;">
            ${ui.audioActive && ui.audioScope === 'core' ? '⏹ 듣기 중지' : '🎧 연속 듣기'}
          </button>
        </div>
        ${renderAutoplayPlayerBar()}
        <div class="card" style="padding:12px;">
          <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <input type="text" id="input-core-search" placeholder="기출 단어·콜로케이션·뜻 검색 (예: deadline, 해결)..." value="${esc(ui.coreSearch)}" style="flex:1;min-width:160px;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="subtext" id="core-count-label">표시 중: ${shown.length.toLocaleString()} / ${list.length.toLocaleString()}개 (스크롤 시 자동 로드)</span>
            ${list.length > shown.length ? `<button class="btn btn-soft btn-sm" id="btn-core-expand-all">전체 한 번에 펼치기</button>` : ''}
          </div>
          ${ui.coreMask !== 'none' ? `<div class="subtext" style="margin-bottom:8px;color:var(--accent);">💡 백지테스트 모드: 가려진 박스를 터치하면 정답을 살짝 확인할 수 있어요!</div>` : ''}
          <div id="core-list-container">
            ${
              shown.length
                ? shown.map((v, i) => renderStudyRowHTML(v, i, ui.coreMask)).join('')
                : `<div style="text-align:center;padding:28px 10px;" class="subtext">조건에 맞는 항목이 없습니다.</div>`
            }
          </div>
          <div id="core-scroll-sentinel" style="height:24px;text-align:center;font-size:12px;color:var(--text-muted);margin-top:6px;">
            ${list.length > shown.length ? '아래로 스크롤하면 자동으로 이어서 불러옵니다...' : list.length ? '✨ 끝까지 모두 보았습니다!' : ''}
          </div>
        </div>
      `;
    } else if (ui.coreMode === 'flashcard') {
      if (!list.length) {
        bodyHtml = `<div class="card" style="text-align:center;padding:28px;"><strong>학습할 카드가 없습니다.</strong><br><button class="btn btn-primary btn-sm" style="margin-top:10px;" data-cfilter="all">전체 묶음 보기</button></div>`;
      } else {
        if (ui.coreFcIndex >= list.length) ui.coreFcIndex = 0;
        const card = list[ui.coreFcIndex];
        const prog = s.vocabProgress[card.id];
        const isStar = window.Store.isBookmarked(card.id);
        bodyHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
            <span class="subtext">카드 ${ui.coreFcIndex + 1} / ${list.length} · 좌우 스와이프</span>
            <div style="display:flex;gap:4px;">
              <button class="btn btn-sm ${ui.coreShuffled ? 'btn-primary' : 'btn-outline'}" id="btn-core-shuffle">🔀 섞기</button>
              <span class="tag ${card.level === '핵심 콜로케이션' ? 'tag-warning' : ''}">${esc(card.level)} · ${esc(card.part)}</span>
            </div>
          </div>
          <div class="flashcard-stage no-swipe" id="fc-stage">
            <div class="flashcard" id="fc-card">
              <div style="position:absolute;top:14px;right:14px;display:flex;gap:6px;">
                <button class="icon-btn ${isStar ? 'on-star' : ''}" id="btn-fc-star" title="별표">${isStar ? '★' : '☆'}</button>
                <button class="icon-btn" id="btn-fc-speak" title="발음 듣기">🔊</button>
              </div>
              <div class="tag" style="margin-bottom:10px;">${esc(card.pos || '핵심')}</div>
              <div class="fc-word" style="font-size:${card.word.length > 20 ? '21px' : '28px'};">${esc(card.word)}</div>
              ${card.ipa ? `<div class="fc-ipa">${esc(card.ipa)}</div>` : ''}
              ${
                ui.coreFcFlipped
                  ? `
                    <div class="fc-meaning">${esc(card.meaning)}</div>
                    ${
                      card.example
                        ? `<div class="fc-example">
                             <div style="font-weight:600;color:var(--text);">${esc(card.example)}</div>
                             <div class="subtext" style="margin-top:3px;">${esc(card.exampleKo || '')}</div>
                             <button class="btn btn-soft btn-sm" id="btn-fc-speak-ex" style="margin-top:6px;">🔊 예문 듣기</button>
                           </div>`
                        : `<button class="btn btn-soft btn-sm" id="btn-fc-ask-ai" style="margin-top:8px;">🤖 AI 튜터에게 예문 물어보기</button>`
                    }
                    <div class="subtext" style="margin-top:10px;">${prog ? `복습 간격 ${prog.interval}일 · 오답 ${prog.wrongCount}회` : '첫 학습'}</div>
                  `
                  : `<div class="subtext" style="margin-top:16px;">카드를 탭하면 뜻이 보입니다</div>`
              }
            </div>
          </div>
          <div class="grid-3">
            <button class="btn btn-danger" data-core-srs="dontknow" data-wid="${card.id}">몰라요<br><span style="font-size:11px;font-weight:500;">오늘 다시</span></button>
            <button class="btn btn-warning" data-core-srs="unsure" data-wid="${card.id}">애매해요<br><span style="font-size:11px;font-weight:500;">내일 복습</span></button>
            <button class="btn btn-success" data-core-srs="know" data-wid="${card.id}">알아요<br><span style="font-size:11px;font-weight:500;">암기 완료</span></button>
          </div>
          <div class="kbd-hint">⌨️ PC 단축키: Space(뒤집기) · 1(몰라요) · 2(애매해요) · 3(알아요) · S(발음) · B(별표)</div>
        `;
      }
    } else {
      // 핵심보카 퀴즈
      const pool = list.length >= 4 ? list : coreAll;
      if (!ui.coreQuizCurrent) {
        prepareCoreQuiz(pool);
      }
      const q = ui.coreQuizCurrent;
      const sel = ui.coreQuizSelected;
      const isKo2En = ui.coreQuizDir === 'ko2en';

      bodyHtml = `
        <div class="card">
          <div class="card-title">
            <span>🎯 핵심보카·콜로케이션 퀴즈</span>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-outline btn-sm" id="btn-core-qdir">${isKo2En ? '🔄 한→영 모드' : '🔄 영→한 모드'}</button>
              <button class="btn btn-soft btn-sm" id="btn-core-qspeak">🔊 듣기</button>
            </div>
          </div>
          <div class="quiz-sentence" style="text-align:center;">
            <span class="tag" style="margin-bottom:6px;">${esc(q.target.level)} · ${esc(q.target.pos)}</span>
            <div style="font-size:${isKo2En ? '19px' : '23px'};font-weight:800;margin-top:4px;">
              ${esc(isKo2En ? q.target.meaning : q.target.word)}
            </div>
          </div>
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (sel !== null) {
                if (idx === q.answer) cls += ' correct';
                else if (idx === sel) cls += ' wrong';
              }
              return `
                <button class="${cls}" data-cqopt="${idx}" ${sel !== null ? 'disabled' : ''}>
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(isKo2En ? opt.word : opt.meaning)}</span>
                </button>
              `;
            })
            .join('')}
          ${
            sel !== null
              ? `<div class="explain-box">
                   <strong>${sel === q.answer ? '✅ 정답입니다!' : '❌ 오답! 틀린 단어에 자동 저장되었습니다.'}</strong>
                   <div style="margin-top:6px;"><b>${esc(q.target.word)}</b> (${esc(q.target.pos)}): ${esc(q.target.meaning)}</div>
                   <button class="btn btn-primary btn-sm" id="btn-core-qnext" style="margin-top:10px;">다음 문제 →</button>
                 </div>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="card" style="padding:12px 14px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
          <strong style="font-size:15.5px;">🔥 기출 핵심 총정리 (단어+콜로케이션)</strong>
          <span class="tag">${knownCnt} / ${coreAll.length} (${pct}%)</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="subtabs no-swipe">
        <button class="subtab-btn ${ui.coreMode === 'sheet' ? 'active' : ''}" data-cmode="sheet">📜 핵심 930</button>
        <button class="subtab-btn ${ui.coreMode === 'pairs' ? 'active' : ''}" data-cmode="pairs">🔗 짝꿍·전치사 (96)</button>
        <button class="subtab-btn ${ui.coreMode === 'cheat' ? 'active' : ''}" data-cmode="cheat">⚡ 치트시트</button>
        <button class="subtab-btn ${ui.coreMode === 'flashcard' ? 'active' : ''}" data-cmode="flashcard">🃏 카드</button>
        <button class="subtab-btn ${ui.coreMode === 'quiz' ? 'active' : ''}" data-cmode="quiz">🎯 퀴즈</button>
      </div>
      ${ui.coreMode !== 'cheat' ? renderTTSBar(ui.coreMode === 'flashcard') : ''}
      ${
        ui.coreMode === 'sheet' || ui.coreMode === 'flashcard' || ui.coreMode === 'quiz'
          ? `<div class="chip-row no-swipe" style="margin-bottom:10px;">
               ${filters.map((f) => `<button class="chip ${ui.coreFilter === f.id ? 'active' : ''}" data-cfilter="${f.id}">${esc(f.label)}</button>`).join('')}
             </div>`
          : ''
      }
      ${bodyHtml}
    `;
  }

  function prepareCoreQuiz(pool) {
    const target = pool[Math.floor(Math.random() * pool.length)];
    // 콜로케이션이면 콜로케이션끼리, 단어면 단어끼리 오답 보기 구성
    const sameType = pool.filter((v) => v.id !== target.id && v.level === target.level);
    const dPool = sameType.length >= 3 ? sameType : pool.filter((v) => v.id !== target.id);
    const picked = [];
    const used = new Set();
    while (picked.length < 3 && used.size < dPool.length) {
      const r = Math.floor(Math.random() * dPool.length);
      if (!used.has(r)) {
        used.add(r);
        picked.push(dPool[r]);
      }
    }
    const options = [...picked, target].sort(() => Math.random() - 0.5);
    ui.coreQuizCurrent = { target, options, answer: options.findIndex((o) => o.id === target.id) };
    ui.coreQuizSelected = null;
  }

  // =========================================================================
  // 2B. 📚 전체 통합 단어장 (5,420+ 고유단어 한 번에 쭉 외우기 + Day별 + 플래시카드 + 퀴즈)
  // =========================================================================
  function getDayPool(dayNum) {
    const all = window.Store.getAllVocab();
    // Day 1~30은 노랭이 핵심 기출 + 토익완성단어 기준
    return all.filter((v) => v.day === dayNum && v.level !== '유튜브 핵심' && v.level !== '핵심 콜로케이션');
  }

  function getFilteredVocab() {
    const s = window.Store.get();
    let list;

    if (ui.vocabMode === 'day') {
      list = getDayPool(ui.vocabDay);
      if (ui.vocabDayFilter === 'wrong') {
        list = list.filter((v) => s.vocabProgress[v.id]?.status === 'wrong' || (s.vocabProgress[v.id]?.wrongCount || 0) > 0);
      } else if (ui.vocabDayFilter !== 'all') {
        list = list.filter((v) => v.level === ui.vocabDayFilter);
      }
    } else {
      const unified = window.Store.getUnifiedVocab();
      const all = window.Store.getAllVocab();
      if (ui.vocabFilter === 'unified') list = unified;
      else if (ui.vocabFilter === 'unlearned') list = unified.filter((v) => s.vocabProgress[v.id]?.status !== 'known');
      else if (ui.vocabFilter === 'star') list = unified.filter((v) => window.Store.isBookmarked(v.id));
      else if (ui.vocabFilter === 'wrong') list = unified.filter((v) => s.vocabProgress[v.id]?.status === 'wrong' || (s.vocabProgress[v.id]?.wrongCount || 0) > 0);
      else if (ui.vocabFilter === 'due') {
        const sched = window.Store.getScheduledReviewVocab(unified);
        list = sched.length ? sched : window.Store.getDueVocab(unified);
      } else if (ui.vocabFilter === '내 단어장') {
        list = s.customVocab;
      } else {
        list = all.filter((v) => v.level === ui.vocabFilter);
      }
    }

    if (ui.vocabSearch.trim()) {
      const q = ui.vocabSearch.trim().toLowerCase();
      list = list.filter(
        (v) =>
          v.word.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q) ||
          (v.topic || '').toLowerCase().includes(q) ||
          (v.part || '').toLowerCase().includes(q)
      );
    }
    return applyShuffleOrder(list, ui.vocabShuffled, 'vocabShuffleIds');
  }

  function renderDayBar() {
    const s = window.Store.get();
    const days = window.VOCAB_DAYS || [];
    const curDayPool = getDayPool(ui.vocabDay);
    const knownInDay = curDayPool.filter((v) => s.vocabProgress[v.id]?.status === 'known').length;
    const pct = curDayPool.length ? Math.round((knownInDay / curDayPool.length) * 100) : 0;
    const curMeta = days.find((d) => d.day === ui.vocabDay);

    const cnt = (lv) => curDayPool.filter((v) => v.level === lv).length;
    const dayChips = [
      { id: 'all', label: `Day 전체 (${curDayPool.length})` },
      { id: '기초 단어', label: `기초 (${cnt('기초 단어')})` },
      { id: '핵심 기출', label: `핵심 기출 (${cnt('핵심 기출')})` },
      { id: '800점 완성', label: `800완성 (${cnt('800점 완성')})` },
      { id: '900점 완성', label: `900완성 (${cnt('900점 완성')})` },
      { id: 'wrong', label: '오답만' }
    ];

    return `
      <div class="card" style="padding:11px 12px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:6px;">
          <button class="icon-btn" id="btn-day-prev" title="이전 Day" style="width:34px;height:34px;font-size:14px;">◀</button>
          <select id="sel-vocab-day" style="flex:1;padding:7px 10px;font-size:14px;font-weight:700;">
            ${days
              .map(
                (d) =>
                  `<option value="${d.day}" ${ui.vocabDay === d.day ? 'selected' : ''}>Day ${String(d.day).padStart(2, '0')} · ${esc(d.topic)}</option>`
              )
              .join('')}
          </select>
          <button class="icon-btn" id="btn-day-next" title="다음 Day" style="width:34px;height:34px;font-size:14px;">▶</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-muted);margin:7px 0 4px;">
          <span>${curMeta ? `Day ${String(curMeta.day).padStart(2, '0')} ${esc(curMeta.topic)}` : ''} 암기 진도</span>
          <strong>${knownInDay} / ${curDayPool.length} (${pct}%)</strong>
        </div>
        <div class="progress-track" style="height:6px;margin-bottom:8px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="chip-row no-swipe">
          ${dayChips.map((c) => `<button class="chip ${ui.vocabDayFilter === c.id ? 'active' : ''}" data-dayfilter="${esc(c.id)}">${esc(c.label)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function renderVocab() {
    const s = window.Store.get();
    const unified = window.Store.getUnifiedVocab();
    const all = window.Store.getAllVocab();
    const list = getFilteredVocab();

    const lvCnt = (lv) => all.filter((v) => v.level === lv).length;
    const starCnt = unified.filter((v) => window.Store.isBookmarked(v.id)).length;
    const wrongCnt = unified.filter((v) => s.vocabProgress[v.id]?.status === 'wrong' || (s.vocabProgress[v.id]?.wrongCount || 0) > 0).length;
    const knownAll = unified.filter((v) => s.vocabProgress[v.id]?.status === 'known').length;

    const filterOpts = [
      { id: 'unified', label: `통합 전체 (${unified.length.toLocaleString()})` },
      { id: 'unlearned', label: `미암기 (${(unified.length - knownAll).toLocaleString()})` },
      { id: 'star', label: `⭐ 별표 (${starCnt})` },
      { id: 'wrong', label: `❌ 오답 (${wrongCnt})` },
      { id: '노베이스 필수', label: `✨ 노베이스 필수 (${lvCnt('노베이스 필수')})` },
      { id: '유튜브 핵심', label: `🔥 유튜브 핵심 (${lvCnt('유튜브 핵심')})` },
      { id: '핵심 콜로케이션', label: `🔗 콜로케이션 (${lvCnt('핵심 콜로케이션')})` },
      { id: '500 입문', label: `🌱 500 입문·예문 (${lvCnt('500 입문')})` },
      { id: '기초 단어', label: `📘 기초 단어 (${lvCnt('기초 단어')})` },
      { id: '핵심 기출', label: `📙 핵심 기출 (${lvCnt('핵심 기출')})` },
      { id: '800점 완성', label: `📕 800완성 (${lvCnt('800점 완성')})` },
      { id: '900점 완성', label: `👑 900완성 (${lvCnt('900점 완성')})` },
      { id: '내 단어장', label: `📝 내 단어장 (${s.customVocab.length})` }
    ];

    let bodyHtml = '';

    if (ui.vocabMode === 'sheet' || ui.vocabMode === 'day') {
      const shown = list.slice(0, ui.vocabListLimit);
      bodyHtml = `
        ${ui.vocabMode === 'day' ? renderDayBar() : ''}
        <div class="study-toolbar">
          <div class="mask-seg" role="group" aria-label="백지테스트 가리기">
            <button class="${ui.vocabMask === 'none' ? 'active' : ''}" data-vocab-mask="none">전체 보기</button>
            <button class="${ui.vocabMask === 'meaning' ? 'active' : ''}" data-vocab-mask="meaning">뜻 가리기</button>
            <button class="${ui.vocabMask === 'word' ? 'active' : ''}" data-vocab-mask="word">영어 가리기</button>
          </div>
          <button class="btn btn-sm ${ui.vocabShuffled ? 'btn-primary' : 'btn-outline'}" id="btn-vocab-shuffle">🔀 ${ui.vocabShuffled ? '순서대로' : '섞기'}</button>
          <button class="btn btn-sm ${ui.audioActive && ui.audioScope === 'vocab' ? 'btn-danger' : 'btn-soft'}" id="btn-vocab-audio" style="margin-left:auto;">
            ${ui.audioActive && ui.audioScope === 'vocab' ? '⏹ 듣기 중지' : '🎧 연속 듣기'}
          </button>
        </div>
        ${renderAutoplayPlayerBar()}
        <div class="card" style="padding:12px;">
          <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <input type="text" id="input-vocab-search" placeholder="5,420+ 전체 단어·뜻·표현 검색..." value="${esc(ui.vocabSearch)}" style="flex:1;min-width:160px;" />
            <button class="btn btn-primary btn-sm" id="btn-open-add-vocab">+ 단어 추가</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="subtext" id="vocab-count-label">표시 중: ${shown.length.toLocaleString()} / ${list.length.toLocaleString()}개</span>
            ${list.length > shown.length && list.length <= 1500 ? `<button class="btn btn-soft btn-sm" id="btn-vocab-expand-all">모두 펼치기</button>` : ''}
          </div>
          ${ui.vocabMask !== 'none' ? `<div class="subtext" style="margin-bottom:8px;color:var(--accent);">💡 가려진 박스를 터치하면 개별 확인됩니다!</div>` : ''}
          <div id="vocab-list-container">
            ${
              shown.length
                ? shown.map((v, i) => renderStudyRowHTML(v, i, ui.vocabMask)).join('')
                : `<div style="text-align:center;padding:28px 10px;" class="subtext">검색 결과가 없습니다.</div>`
            }
          </div>
          <div id="vocab-scroll-sentinel" style="height:26px;text-align:center;font-size:12px;color:var(--text-muted);margin-top:6px;">
            ${list.length > shown.length ? '아래로 스크롤하면 자동으로 80개씩 이어서 불러옵니다...' : list.length ? '✨ 모든 단어를 표시했습니다!' : ''}
          </div>
        </div>
      `;
    } else if (ui.vocabMode === 'flashcard') {
      if (!list.length) {
        bodyHtml = `
          <div class="card" style="text-align:center;padding:32px 16px;">
            <div style="font-size:36px;margin-bottom:8px;">🎉</div>
            <strong>해당 필터의 단어가 없습니다!</strong>
            <p class="subtext">다른 필터를 선택해서 이어서 학습해 보세요.</p>
            <button class="btn btn-primary btn-sm" data-vfilter="unified">통합 전체로 전환</button>
          </div>
        `;
      } else {
        if (ui.fcIndex >= list.length) ui.fcIndex = 0;
        const card = list[ui.fcIndex];
        const prog = s.vocabProgress[card.id];
        const isStar = window.Store.isBookmarked(card.id);
        bodyHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
            <span class="subtext">카드 ${ui.fcIndex + 1} / ${list.length.toLocaleString()} · 좌우 스와이프</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button class="btn btn-sm ${ui.vocabShuffled ? 'btn-primary' : 'btn-outline'}" id="btn-vocab-shuffle">🔀 섞기</button>
              <span class="tag tag-warning">${esc(card.level)}</span>
            </div>
          </div>
          <div class="flashcard-stage no-swipe" id="fc-stage">
            <div class="flashcard" id="fc-card">
              <div style="position:absolute;top:14px;right:14px;display:flex;gap:6px;">
                <button class="icon-btn ${isStar ? 'on-star' : ''}" id="btn-fc-star" title="별표">${isStar ? '★' : '☆'}</button>
                <button class="icon-btn" id="btn-fc-speak" title="발음 듣기">🔊</button>
              </div>
              <div class="tag" style="margin-bottom:10px;">${esc(card.pos || '어휘')}</div>
              <div class="fc-word" style="font-size:${card.word.length > 20 ? '21px' : '28px'};">${esc(card.word)}</div>
              ${card.ipa ? `<div class="fc-ipa">${esc(card.ipa)}</div>` : ''}
              ${
                ui.fcFlipped
                  ? `
                    <div class="fc-meaning">${esc(card.meaning)}</div>
                    ${
                      card.example
                        ? `<div class="fc-example">
                             <div style="font-weight:600;color:var(--text);">${esc(card.example)}</div>
                             <div class="subtext" style="margin-top:3px;">${esc(card.exampleKo || '')}</div>
                             <button class="btn btn-soft btn-sm" id="btn-fc-speak-ex" style="margin-top:6px;">🔊 예문 듣기</button>
                           </div>`
                        : `<button class="btn btn-soft btn-sm" id="btn-fc-ask-ai" style="margin-top:8px;">🤖 AI 튜터에게 예문·뉘앙스 물어보기</button>`
                    }
                    <div class="subtext" style="margin-top:10px;">
                      ${prog ? `복습 간격 ${prog.interval}일 · 오답 ${prog.wrongCount}회` : '첫 학습 단어'}
                    </div>
                  `
                  : `<div class="subtext" style="margin-top:16px;">카드를 탭하면 뜻이 보입니다</div>`
              }
            </div>
          </div>
          <div class="grid-3">
            <button class="btn btn-danger" data-srs="dontknow" data-wid="${card.id}">몰라요<br><span style="font-size:11px;font-weight:500;">오늘 다시</span></button>
            <button class="btn btn-warning" data-srs="unsure" data-wid="${card.id}">애매해요<br><span style="font-size:11px;font-weight:500;">내일 복습</span></button>
            <button class="btn btn-success" data-srs="know" data-wid="${card.id}">알아요<br><span style="font-size:11px;font-weight:500;">간격 증가</span></button>
          </div>
          <div class="kbd-hint">⌨️ PC 단축키: Space(뒤집기) · 1(몰라요) · 2(애매해요) · 3(알아요) · S(발음) · B(별표)</div>
        `;
      }
    } else {
      // quiz / blank
      const pool = list.length >= 4 ? list : unified;
      const isBlankMode = ui.vocabMode === 'blank';
      const exPool = pool.filter((v) => v.example && new RegExp(v.word.split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(v.example));
      const useExampleBlank = isBlankMode && (exPool.length >= 4 || ui.vbForceExample);
      const finalBlankPool = useExampleBlank
        ? (exPool.length >= 4 ? exPool : all.filter((v) => v.example))
        : pool;

      if ((isBlankMode && !ui.vbCurrent) || (!isBlankMode && !ui.vqCurrent)) {
        prepareVocabQuiz(isBlankMode, finalBlankPool, useExampleBlank);
      }
      const q = isBlankMode ? ui.vbCurrent : ui.vqCurrent;
      const sel = isBlankMode ? ui.vbSelected : ui.vqSelected;

      const quizTitle = !isBlankMode
        ? '🎯 영단어 → 뜻 4지선다'
        : q.isExampleBlank
          ? '✍️ 예문 빈칸 채우기'
          : '🔄 뜻 → 영단어 4지선다';

      bodyHtml = `
        <div class="card">
          <div class="card-title">
            <span>${quizTitle}</span>
            <div style="display:flex;gap:6px;">
              ${
                isBlankMode
                  ? `<button class="btn btn-outline btn-sm" id="btn-toggle-blank-type">
                       ${q.isExampleBlank ? '🔄 뜻→영어 모드' : '✍️ 예문 빈칸'}
                     </button>`
                  : ''
              }
              <button class="btn btn-soft btn-sm" id="btn-vq-speak">🔊 듣기</button>
            </div>
          </div>
          ${
            isBlankMode && q.isExampleBlank
              ? `<div class="quiz-sentence">${esc(q.maskedExample)}</div>
                 <div class="subtext" style="margin-bottom:12px;">해석 힌트: ${esc(q.target.exampleKo)}</div>`
              : isBlankMode
                ? `<div class="quiz-sentence" style="text-align:center;font-size:19px;font-weight:800;">
                     ${esc(q.target.meaning)}
                     <div class="subtext" style="font-weight:500;margin-top:4px;">${esc(q.target.pos || '')} · ${esc(q.target.level)}</div>
                   </div>`
                : `<div class="quiz-sentence" style="text-align:center;font-size:24px;font-weight:800;">
                     ${esc(q.target.word)}
                     <div class="subtext" style="font-weight:500;margin-top:2px;">${esc(q.target.pos || '')} ${esc(q.target.ipa || '')} · ${esc(q.target.level)}</div>
                   </div>`
          }
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (sel !== null) {
                if (idx === q.answer) cls += ' correct';
                else if (idx === sel) cls += ' wrong';
              }
              return `
                <button class="${cls}" data-vqopt="${idx}" ${sel !== null ? 'disabled' : ''}>
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(isBlankMode ? opt.word : opt.meaning)}</span>
                </button>
              `;
            })
            .join('')}
          ${
            sel !== null
              ? `<div class="explain-box">
                   <strong>${sel === q.answer ? '✅ 정답입니다!' : '❌ 오답! 틀린 단어장에 자동 저장되었습니다.'}</strong>
                   <div style="margin-top:6px;"><b>${esc(q.target.word)}</b> (${esc(q.target.pos || '어휘')}): ${esc(q.target.meaning)}</div>
                   ${q.target.example ? `<div class="subtext" style="margin-top:4px;">예문: ${esc(q.target.example)} (${esc(q.target.exampleKo)})</div>` : ''}
                   <button class="btn btn-primary btn-sm" id="btn-vq-next" style="margin-top:10px;">다음 문제 →</button>
                 </div>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="subtabs no-swipe">
        <button class="subtab-btn ${ui.vocabMode === 'sheet' ? 'active' : ''}" data-vmode="sheet">📜 전체 쭉 외우기</button>
        <button class="subtab-btn ${ui.vocabMode === 'day' ? 'active' : ''}" data-vmode="day">📅 Day별 (1~30)</button>
        <button class="subtab-btn ${ui.vocabMode === 'flashcard' ? 'active' : ''}" data-vmode="flashcard">🃏 플래시카드</button>
        <button class="subtab-btn ${ui.vocabMode === 'quiz' ? 'active' : ''}" data-vmode="quiz">🎯 영→한 퀴즈</button>
        <button class="subtab-btn ${ui.vocabMode === 'blank' ? 'active' : ''}" data-vmode="blank">✍️ 빈칸·한→영</button>
      </div>
      ${renderTTSBar(ui.vocabMode === 'flashcard')}
      ${
        ui.vocabMode !== 'day'
          ? `<div class="chip-row no-swipe" style="margin-bottom:10px;">
               ${filterOpts.map((f) => `<button class="chip ${ui.vocabFilter === f.id ? 'active' : ''}" data-vfilter="${esc(f.id)}">${esc(f.label)}</button>`).join('')}
             </div>`
          : ''
      }
      ${bodyHtml}
    `;
  }

  function prepareVocabQuiz(isBlankMode, pool, isExampleBlank) {
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractorPool = pool.length >= 8 ? pool.filter((v) => v.id !== target.id && v.word.toLowerCase() !== target.word.toLowerCase()) : window.Store.getUnifiedVocab().filter((v) => v.id !== target.id);
    const shuffled = [];
    const usedIdx = new Set();
    while (shuffled.length < 3 && usedIdx.size < distractorPool.length) {
      const r = Math.floor(Math.random() * distractorPool.length);
      if (!usedIdx.has(r)) {
        usedIdx.add(r);
        shuffled.push(distractorPool[r]);
      }
    }
    const options = [...shuffled, target].sort(() => Math.random() - 0.5);
    const answer = options.findIndex((o) => o.id === target.id);
    let maskedExample = '';
    if (isBlankMode && isExampleBlank && target.example) {
      const rootWord = target.word.split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      maskedExample = target.example.replace(new RegExp(rootWord + '[a-z]*', 'i'), '_____');
    }
    const obj = { target, options, answer, maskedExample, isExampleBlank: !!isExampleBlank };
    if (isBlankMode) {
      ui.vbCurrent = obj;
      ui.vbSelected = null;
    } else {
      ui.vqCurrent = obj;
      ui.vqSelected = null;
    }
  }

  // =========================================================================
  // 3. 기초 문법 & RC 실전 렌더링
  // =========================================================================
  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimerBar(defaultSec, label) {
    return `
      <div class="timer-bar">
        <div>
          <span style="font-size:12.5px;color:var(--text-muted);">${label}</span>
          <div class="timer-clock ${ui.timerSec <= 30 ? 'urgent' : ''}" id="rc-timer-display">${formatTimer(ui.timerSec)}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-sm ${ui.timerRunning ? 'btn-warning' : 'btn-primary'}" id="btn-timer-toggle">
            ${ui.timerRunning ? '일시정지' : '타이머 시작'}
          </button>
          <button class="btn btn-sm btn-outline" id="btn-timer-reset" data-sec="${defaultSec}">리셋</button>
        </div>
      </div>
    `;
  }

  function renderRCExplain(q, userSel, partLabel) {
    const isCorrect = userSel === q.answer;
    const kwBtns = (q.keyWords || [])
      .map((w) => `<button class="btn btn-soft btn-sm" data-quick-save-word="${esc(w)}">+ '${esc(w)}' 단어장 저장</button>`)
      .join(' ');
    return `
      <div class="explain-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong>${isCorrect ? '✅ 정답입니다!' : `❌ 오답 (정답: ${String.fromCharCode(65 + q.answer)})`}</strong>
          <span class="tag">${esc(partLabel)}</span>
        </div>
        ${q.chunked ? `<div class="chunk-line">✂️ 끊어 읽기: ${esc(q.chunked)}</div>` : ''}
        ${q.evidence ? `<div class="chunk-line">🔎 근거 문장: ${esc(q.evidence)}</div>` : ''}
        ${q.translation ? `<div style="margin-bottom:6px;"><b>📖 직독직해:</b> ${esc(q.translation)}</div>` : ''}
        <div style="margin-bottom:6px;"><b>💡 정답 근거:</b> ${esc(q.reason)}</div>
        ${q.wrongReasons ? `<div class="subtext" style="margin-bottom:8px;"><b>🚫 오답 소거:</b> ${esc(q.wrongReasons)}</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          ${kwBtns}
          <button class="btn btn-outline btn-sm" data-save-wrong-rc="${esc(q.id || '')}">📒 오답노트에 저장</button>
        </div>
      </div>
    `;
  }


  // =========================================================================
  // 3B. 🏁 실전 4분 미니 모의고사 (Part 5 + 전치사·짝꿍 + 문법 10문항 혼합)
  // =========================================================================
  function stopMockTimer() {
    if (ui.mockInterval) {
      clearInterval(ui.mockInterval);
      ui.mockInterval = null;
    }
  }

  function startMiniMock() {
    stopMockTimer();
    const pool = [];
    // Part 5 (20문항)
    (window.RC_PART5 || []).forEach((q) => {
      pool.push({
        id: 'mk_' + q.id,
        part: 'Part 5',
        category: q.category,
        sentence: q.sentence,
        options: q.options,
        answer: q.answer,
        chunked: q.chunked,
        translation: q.translation,
        reason: q.reason,
        wrongReasons: q.wrongReasons || ''
      });
    });
    // 전치사·짝꿍 (96문항 중 랜덤 풀)
    (window.TOEIC_PAIRS || []).forEach((p) => {
      pool.push({
        id: 'mk_' + p.id,
        part: '짝꿍·전치사',
        category: p.cat,
        sentence: p.quizSentence,
        options: p.quizOptions,
        answer: p.quizAnswer,
        chunked: `핵심 짝꿍: ${p.full} (${p.meaning})`,
        translation: `${p.example} — ${p.exampleKo}`,
        reason: p.trap,
        wrongReasons: ''
      });
    });
    // 기초문법 확인퀴즈 (40문항)
    (window.GRAMMAR_LESSONS || []).forEach((l) => {
      (l.quizzes || []).forEach((q) => {
        pool.push({
          id: 'mk_' + q.id,
          part: '기초문법',
          category: l.title,
          sentence: q.sentence,
          options: q.options,
          answer: q.answer,
          chunked: q.chunked,
          translation: q.translation,
          reason: q.reason,
          wrongReasons: q.wrongReasons || ''
        });
      });
    });

    // 균형 있게 10문항 추출 (Part 5 4개 + 짝꿍 4개 + 문법 2개)
    const pickN = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
    const chosen = [
      ...pickN(pool.filter((x) => x.part === 'Part 5'), 4),
      ...pickN(pool.filter((x) => x.part === '짝꿍·전치사'), 4),
      ...pickN(pool.filter((x) => x.part === '기초문법'), 2)
    ].sort(() => Math.random() - 0.5);

    ui.mockQuestions = chosen;
    ui.mockAnswers = {};
    ui.mockIndex = 0;
    ui.mockSecLeft = 240;
    ui.mockActive = true;
    ui.mockSubmitted = false;

    ui.mockInterval = setInterval(() => {
      ui.mockSecLeft = Math.max(0, ui.mockSecLeft - 1);
      const el = document.getElementById('mock-timer-display');
      if (el) {
        el.textContent = formatTimer(ui.mockSecLeft);
        el.classList.toggle('urgent', ui.mockSecLeft <= 30);
      }
      if (ui.mockSecLeft === 0) {
        submitMiniMock(true);
      }
    }, 1000);
    render();
  }

  function submitMiniMock(isTimeout) {
    stopMockTimer();
    if (ui.mockSubmitted) return;
    ui.mockSubmitted = true;
    const total = ui.mockQuestions.length;
    let correct = 0;
    ui.mockQuestions.forEach((q) => {
      const sel = ui.mockAnswers[q.id];
      const ok = sel === q.answer;
      window.Store.logActivity('quiz', 1);
      window.Store.recordStat('reading', ok);
      if (ok) correct += 1;
      else {
        window.Store.addWrongNote({
          part: '4분 모의고사 (' + q.part + ')',
          category: q.category,
          question: q.sentence,
          options: q.options,
          answer: q.answer,
          userAnswer: sel,
          chunked: q.chunked,
          translation: q.translation,
          reason: q.reason,
          wrongReasons: q.wrongReasons,
          tag: q.part === '짝꿍·전치사' ? '단어 모름' : '문법 헷갈림'
        });
      }
    });
    const used = 240 - ui.mockSecLeft;
    window.Store.saveMockResult(correct, total, used);
    toast(isTimeout ? `⏰ 시간 종료! 자동 채점 결과: ${correct}/${total}` : `🏁 채점 완료! ${correct}/${total}점 (오답 자동 저장됨)`);
    render();
  }

  function renderMiniMock() {
    const history = window.Store.get().mockHistory || [];

    if (!ui.mockActive) {
      return `
        <div class="card" style="text-align:center;padding:24px 16px;">
          <div style="font-size:38px;margin-bottom:6px;">🏁</div>
          <h3 style="margin:0 0 6px;font-size:19px;">실전 4분 미니 모의고사 (10문항)</h3>
          <p class="subtext" style="margin:0 0 14px;">
            실제 토익 Part 5 제한 속도(1문항당 24초)에 맞춰<br/>
            <b>Part 5(4문항) + 전치사·짝꿍(4문항) + 기초문법(2문항)</b> 10문항을 랜덤 출제합니다.<br/>
            틀린 문제는 채점 즉시 오답노트에 자동 저장됩니다.
          </p>
          <button class="btn btn-primary" id="btn-start-mock">▶ 지금 4분 타임어택 시작하기</button>
        </div>
        ${
          history.length
            ? `<div class="card">
                 <div class="card-title"><span>📈 최근 미니 모의고사 기록</span><span class="subtext">최근 ${history.length}회</span></div>
                 ${history
                   .slice(0, 6)
                   .map(
                     (h) => `
                       <div class="word-row" style="padding:8px 4px;">
                         <div>
                           <strong>${h.score} / ${h.total}점</strong>
                           <span class="subtext" style="margin-left:8px;">소요 ${formatTimer(h.secUsed || 0)}</span>
                         </div>
                         <span class="tag ${h.score >= 8 ? 'tag-success' : h.score >= 6 ? 'tag-warning' : 'tag-danger'}">${esc(h.date)}</span>
                       </div>
                     `
                   )
                   .join('')}
               </div>`
            : ''
        }
      `;
    }

    const qs = ui.mockQuestions;
    const answeredCount = Object.keys(ui.mockAnswers).length;

    if (ui.mockSubmitted) {
      const score = qs.filter((q) => ui.mockAnswers[q.id] === q.answer).length;
      const used = 240 - ui.mockSecLeft;
      const comment =
        score >= 9 ? '🔥 완벽합니다! RC 800+ 페이스로 아주 빠르고 정확해요!' :
        score >= 7 ? '👍 좋습니다! 600점은 안정권, 오답 2~3개만 잡으면 800점대!' :
        score >= 5 ? '💪 기본기가 잡히고 있어요! 틀린 짝꿍·문법만 오답노트에서 바로 복습하세요.' :
        '🌱 좋은 워밍업이었어요! 🔥핵심 탭의 [짝꿍·전치사 96]과 [기초문법 10강]을 먼저 보고 다시 도전해 봐요!';

      return `
        <div class="card" style="text-align:center;border:1.5px solid var(--accent);">
          <div style="font-size:13px;color:var(--text-muted);">4분 미니 모의고사 결과</div>
          <div style="font-size:36px;font-weight:900;color:var(--accent);margin:4px 0;">${score} / ${qs.length}점</div>
          <div class="subtext" style="margin-bottom:8px;">소요 시간: ${formatTimer(used)} (문항당 평균 ${Math.round(used / qs.length)}초)</div>
          <div style="font-size:14px;font-weight:600;margin-bottom:14px;">${comment}</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btn-start-mock">🔄 새 10문항 다시 도전</button>
            <button class="btn btn-outline btn-sm" id="btn-exit-mock">기록 화면으로</button>
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span>📋 전 문항 해설 리뷰 (오답은 오답노트 자동 저장)</span></div>
          ${qs
            .map((q, idx) => {
              const sel = ui.mockAnswers[q.id];
              const ok = sel === q.answer;
              return `
                <div style="padding:12px 0;border-bottom:1px solid var(--border);">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <strong>Q${idx + 1}. ${ok ? '✅ 정답' : '❌ 오답'}</strong>
                    <span class="tag">${esc(q.part)} · ${esc(q.category)}</span>
                  </div>
                  <div style="font-weight:600;font-size:14.5px;margin-bottom:6px;">${esc(q.sentence)}</div>
                  <div class="explain-box" style="margin-top:4px;">
                    <div><b>정답:</b> (${String.fromCharCode(65 + q.answer)}) ${esc(q.options[q.answer])} ${sel !== undefined && !ok ? `<span style="color:var(--danger);margin-left:6px;">내 답: (${String.fromCharCode(65 + sel)}) ${esc(q.options[sel])}</span>` : sel === undefined ? `<span style="color:var(--danger);margin-left:6px;">미선택</span>` : ''}</div>
                    ${q.chunked ? `<div class="chunk-line" style="margin-top:4px;">✂️ ${esc(q.chunked)}</div>` : ''}
                    ${q.translation ? `<div>📖 ${esc(q.translation)}</div>` : ''}
                    <div style="margin-top:3px;">💡 ${esc(q.reason)}</div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    // 진행 중
    const cur = qs[ui.mockIndex];
    const sel = ui.mockAnswers[cur.id];
    return `
      <div class="timer-bar">
        <div>
          <span style="font-size:12px;color:var(--text-muted);">남은 시간 (응답 ${answeredCount}/${qs.length})</span>
          <div class="timer-clock ${ui.mockSecLeft <= 30 ? 'urgent' : ''}" id="mock-timer-display">${formatTimer(ui.mockSecLeft)}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-primary btn-sm" id="btn-submit-mock">제출·채점</button>
          <button class="btn btn-outline btn-sm" id="btn-exit-mock">중단</button>
        </div>
      </div>

      <div class="omr-grid">
        ${qs
          .map((q, idx) => {
            const isCur = idx === ui.mockIndex;
            const isAns = ui.mockAnswers[q.id] !== undefined;
            return `<button class="omr-btn ${isCur ? 'current' : isAns ? 'answered' : ''}" data-mock-jump="${idx}">${idx + 1}</button>`;
          })
          .join('')}
      </div>

      <div class="card">
        <div class="card-title">
          <span>문제 ${ui.mockIndex + 1} / ${qs.length}</span>
          <span class="tag">${esc(cur.part)} · ${esc(cur.category)}</span>
        </div>
        <div class="quiz-sentence">${esc(cur.sentence)}</div>
        ${cur.options
          .map((opt, idx) => {
            const isPicked = sel === idx;
            return `
              <button class="option-btn ${isPicked ? 'correct' : ''}" style="${isPicked ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}" data-mock-opt="${idx}">
                <span class="opt-letter" style="${isPicked ? 'background:var(--accent);color:#fff;' : ''}">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(opt)}</span>
              </button>
            `;
          })
          .join('')}
        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button class="btn btn-outline btn-sm" id="btn-mock-prev" ${ui.mockIndex === 0 ? 'disabled' : ''}>← 이전</button>
          ${
            ui.mockIndex + 1 < qs.length
              ? `<button class="btn btn-primary btn-sm" id="btn-mock-next">다음 문제 →</button>`
              : `<button class="btn btn-success btn-sm" id="btn-submit-mock2">🏁 제출하고 채점하기</button>`
          }
        </div>
      </div>
    `;
  }

  function renderRC() {
    const s = window.Store.get();
    let content = '';

    if (ui.rcSub === 'grammar') {
      const lessons = window.GRAMMAR_LESSONS || [];
      if (!ui.activeLessonId) {
        const doneCount = Object.keys(s.grammarDone).length;
        content = `
          <div class="card">
            <div class="card-title">
              <span>📘 노베이스 기초 문법 10강</span>
              <span class="tag">${doneCount} / ${lessons.length} 완료</span>
            </div>
            <p class="subtext" style="margin:0 0 12px;">1강부터 순서대로 읽고 각 강의 끝의 확인 퀴즈 4문항을 풀어보세요.</p>
            ${lessons
              .map(
                (l) => `
                  <div class="mission-item" style="cursor:pointer;" data-open-lesson="${l.id}">
                    <div class="mission-check" style="${s.grammarDone[l.id] ? 'background:var(--success);border-color:var(--success);color:#fff;' : ''}">
                      ${s.grammarDone[l.id] ? '✓' : l.order}
                    </div>
                    <div style="flex:1;">
                      <div style="font-weight:700;font-size:15px;">${esc(l.title)}</div>
                      <div class="subtext">${esc(l.subtitle)}</div>
                    </div>
                    <span class="tag">${esc(l.badge)}</span>
                  </div>
                `
              )
              .join('')}
          </div>
        `;
      } else {
        const lesson = lessons.find((l) => l.id === ui.activeLessonId) || lessons[0];
        content = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <button class="btn btn-outline btn-sm" id="btn-back-lessons">← 목차로 돌아가기</button>
            <button class="btn btn-sm ${s.grammarDone[lesson.id] ? 'btn-success' : 'btn-soft'}" id="btn-mark-lesson-done" data-lid="${lesson.id}">
              ${s.grammarDone[lesson.id] ? '✓ 학습 완료됨' : '이 강의 완료 체크'}
            </button>
          </div>
          <div class="card">
            <span class="tag" style="margin-bottom:6px;">${esc(lesson.badge)}</span>
            <h2 style="margin:4px 0 6px;font-size:20px;">${lesson.order}강. ${esc(lesson.title)}</h2>
            <p style="margin:0 0 12px;font-size:14.5px;color:var(--text-sub);">${esc(lesson.summary)}</p>
            ${lesson.keyRules
              .map(
                (r, idx) => `
                  <div style="background:var(--bg-soft);border-radius:12px;padding:12px;margin-bottom:8px;">
                    <div style="font-weight:800;font-size:14.5px;color:var(--accent);">${idx + 1}. ${esc(r.rule)}</div>
                    <div style="font-weight:700;margin:5px 0;font-size:14.5px;">예) ${esc(r.example)}</div>
                    <div class="subtext" style="color:var(--text-sub);">${esc(r.explain)}</div>
                  </div>
                `
              )
              .join('')}
            <div class="explain-box" style="margin-top:10px;">
              <strong>🔥 노베이스 치트키 팁</strong>
              <div style="margin-top:4px;">${esc(lesson.tips)}</div>
            </div>
          </div>

          <div class="card">
            <div class="card-title"><span>📝 확인 퀴즈 (${lesson.quizzes.length}문항)</span></div>
            ${lesson.quizzes
              .map((q, qIdx) => {
                const userSel = ui.lessonAnswers[q.id];
                const answered = userSel !== undefined;
                return `
                  <div style="padding-bottom:16px;margin-bottom:16px;border-bottom:1px solid var(--border);">
                    <div style="font-weight:700;margin-bottom:6px;">Q${qIdx + 1}.</div>
                    <div class="quiz-sentence">${esc(q.sentence)}</div>
                    ${q.options
                      .map((opt, oIdx) => {
                        let cls = 'option-btn';
                        if (answered) {
                          if (oIdx === q.answer) cls += ' correct';
                          else if (oIdx === userSel) cls += ' wrong';
                        }
                        return `
                          <button class="${cls}" data-gq-id="${q.id}" data-gq-idx="${oIdx}" ${answered ? 'disabled' : ''}>
                            <span class="opt-letter">${String.fromCharCode(65 + oIdx)}</span>
                            <span>${esc(opt)}</span>
                          </button>
                        `;
                      })
                      .join('')}
                    ${answered ? renderRCExplain(q, userSel, lesson.title) : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }
    } else if (ui.rcSub === 'part5') {
      const allP5 = window.RC_PART5 || [];
      const cats = ['전체', ...Array.from(new Set(allP5.map((q) => q.category)))];
      const pool = ui.p5Category === '전체' ? allP5 : allP5.filter((q) => q.category === ui.p5Category);
      if (ui.p5Index >= pool.length) ui.p5Index = 0;
      const q = pool[ui.p5Index];
      const userSel = ui.p5Answers[q.id];
      const answered = userSel !== undefined;

      content = `
        ${renderTimerBar(600, 'Part 5 실전 타이머 (권장: 1문제당 25초)')}
        <div class="chip-row no-swipe" style="margin-bottom:12px;">
          ${cats.map((c) => `<button class="chip ${ui.p5Category === c ? 'active' : ''}" data-p5cat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <div class="card">
          <div class="card-title">
            <span>Part 5 · 문제 ${ui.p5Index + 1} / ${pool.length}</span>
            <span class="tag">${esc(q.category)}</span>
          </div>
          <div class="quiz-sentence">${esc(q.sentence)}</div>
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (answered) {
                if (idx === q.answer) cls += ' correct';
                else if (idx === userSel) cls += ' wrong';
              }
              return `
                <button class="${cls}" data-p5opt="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            })
            .join('')}
          ${answered ? renderRCExplain(q, userSel, 'Part 5 · ' + q.category) : ''}
          <div style="display:flex;justify-content:space-between;margin-top:14px;">
            <button class="btn btn-outline btn-sm" id="btn-p5-prev" ${ui.p5Index === 0 ? 'disabled' : ''}>← 이전</button>
            <button class="btn btn-primary btn-sm" id="btn-p5-next">${ui.p5Index + 1 < pool.length ? '다음 문제 →' : '처음으로'}</button>
          </div>
        </div>
      `;
    } else if (ui.rcSub === 'part6') {
      const passages = window.RC_PART6 || [];
      const p = passages[ui.p6Index] || passages[0];
      content = `
        ${renderTimerBar(480, 'Part 6 장문 빈칸 타이머 (권장: 1지문당 2분 30초)')}
        <div class="chip-row no-swipe" style="margin-bottom:12px;">
          ${passages.map((item, i) => `<button class="chip ${ui.p6Index === i ? 'active' : ''}" data-p6idx="${i}">지문 ${i + 1} (${esc(item.type)})</button>`).join('')}
        </div>
        <div class="card">
          <div class="card-title"><span>${esc(p.title)}</span><span class="tag">${esc(p.type)}</span></div>
          <div class="subtext" style="margin-bottom:8px;">${esc(p.header)}</div>
          <div class="passage-box">${esc(p.passage)}</div>
          ${p.questions
            .map((q) => {
              const userSel = ui.p6Answers[q.id];
              const answered = userSel !== undefined;
              return `
                <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
                  <div style="font-weight:800;margin-bottom:8px;">빈칸 [${q.num}]</div>
                  ${q.options
                    .map((opt, idx) => {
                      let cls = 'option-btn';
                      if (answered) {
                        if (idx === q.answer) cls += ' correct';
                        else if (idx === userSel) cls += ' wrong';
                      }
                      return `
                        <button class="${cls}" data-p6qid="${q.id}" data-p6opt="${idx}" ${answered ? 'disabled' : ''}>
                          <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                          <span>${esc(opt)}</span>
                        </button>
                      `;
                    })
                    .join('')}
                  ${answered ? renderRCExplain(q, userSel, 'Part 6') : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (ui.rcSub === 'mock') {
      content = renderMiniMock();
    } else {
      const passages = window.RC_PART7 || [];
      const p = passages[ui.p7Index] || passages[0];
      content = `
        ${renderTimerBar(720, 'Part 7 독해 타이머 (권장: 단일 지문당 3분)')}
        <div class="chip-row no-swipe" style="margin-bottom:12px;">
          ${passages.map((item, i) => `<button class="chip ${ui.p7Index === i ? 'active' : ''}" data-p7idx="${i}">지문 ${i + 1} (${esc(item.type)})</button>`).join('')}
        </div>
        <div class="card">
          <div class="card-title">
            <span>${esc(p.title)}</span>
            <button class="btn btn-soft btn-sm" id="btn-p7-trans">${ui.p7ShowTrans ? '해석 숨기기' : '전체 해석 보기'}</button>
          </div>
          <div class="passage-box">${esc(p.passage)}</div>
          ${ui.p7ShowTrans ? `<div class="explain-box" style="margin-top:0;margin-bottom:12px;"><strong>📖 지문 해석</strong><div style="margin-top:4px;">${esc(p.translation)}</div></div>` : ''}
          ${p.questions
            .map((q, qIdx) => {
              const userSel = ui.p7Answers[q.id];
              const answered = userSel !== undefined;
              return `
                <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
                  <div style="font-weight:800;margin-bottom:8px;">Q${qIdx + 1}. ${esc(q.question)}</div>
                  ${q.options
                    .map((opt, idx) => {
                      let cls = 'option-btn';
                      if (answered) {
                        if (idx === q.answer) cls += ' correct';
                        else if (idx === userSel) cls += ' wrong';
                      }
                      return `
                        <button class="${cls}" data-p7qid="${q.id}" data-p7opt="${idx}" ${answered ? 'disabled' : ''}>
                          <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                          <span>${esc(opt)}</span>
                        </button>
                      `;
                    })
                    .join('')}
                  ${answered ? renderRCExplain(q, userSel, 'Part 7 독해') : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    return `
      <div class="subtabs no-swipe">
        <button class="subtab-btn ${ui.rcSub === 'grammar' ? 'active' : ''}" data-rcsub="grammar">📘 기초 문법 10강</button>
        <button class="subtab-btn ${ui.rcSub === 'part5' ? 'active' : ''}" data-rcsub="part5">📝 Part 5</button>
        <button class="subtab-btn ${ui.rcSub === 'part6' ? 'active' : ''}" data-rcsub="part6">📄 Part 6</button>
        <button class="subtab-btn ${ui.rcSub === 'part7' ? 'active' : ''}" data-rcsub="part7">📰 Part 7</button>
        <button class="subtab-btn ${ui.rcSub === 'mock' ? 'active' : ''}" data-rcsub="mock">🏁 4분 모의고사</button>
      </div>
      ${content}
    `;
  }

  // =========================================================================
  // 4. LC 리스닝 & 패러프레이징 훈련 렌더링
  // =========================================================================
  function ensureParaRound() {
    if (ui.paraRound) return;
    const pool = [...(window.LC_PARAPHRASE || [])].sort(() => Math.random() - 0.5).slice(0, 5);
    const left = pool.map((p) => ({ id: p.id, text: p.script }));
    const right = [...pool].sort(() => Math.random() - 0.5).map((p) => ({ id: p.id, text: p.choice, meaning: p.meaning }));
    ui.paraRound = { left, right, pool };
    ui.paraLeftSel = null;
    ui.paraRightSel = null;
    ui.paraMatchedIds = [];
  }

  function renderLC() {
    let content = '';

    if (ui.lcSub === 'part1') {
      const items = window.LC_PART1 || [];
      const cur = items[ui.lc1Index] || items[0];
      const answered = ui.lc1Answer !== null;

      content = `
        <div class="card">
          <div class="card-title">
            <span>🎧 Part 1 묘사 표현 (${ui.lc1Index + 1}/${items.length})</span>
            <span class="tag">${esc(cur.sceneTag)}</span>
          </div>
          <div class="passage-box" style="font-weight:600;">
            🖼️ 상황 장면: ${esc(cur.sceneDesc)}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="btn btn-primary btn-sm" id="btn-lc1-playall">▶ A~D 전체 듣기</button>
            <button class="btn btn-outline btn-sm" id="btn-lc-stop">⏹ 정지</button>
            <button class="btn btn-soft btn-sm" id="btn-lc1-script">${ui.lc1ShowScript || answered ? '스크립트 숨기기' : '스크립트 보기'}</button>
          </div>
          ${cur.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (answered) {
                if (idx === cur.answer) cls += ' correct';
                else if (idx === ui.lc1Answer) cls += ' wrong';
              }
              return `
                <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;">
                  <button class="${cls}" style="margin-bottom:0;flex:1;" data-lc1opt="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${ui.lc1ShowScript || answered ? esc(opt) : `보기 ${String.fromCharCode(65 + idx)} (먼저 귀로 듣고 선택하세요)`}</span>
                  </button>
                  <button class="icon-btn" data-speak-text="${esc(opt)}" title="보기 듣기">🔊</button>
                </div>
              `;
            })
            .join('')}
          ${
            answered
              ? `<div class="explain-box">
                   <strong>${ui.lc1Answer === cur.answer ? '✅ 정답!' : `❌ 오답 (정답: ${String.fromCharCode(65 + cur.answer)})`}</strong>
                   <div class="chunk-line" style="margin-top:6px;">⭐ 핵심 표현: ${esc(cur.keyExpr)}</div>
                   <div>${esc(cur.explain)}</div>
                 </div>`
              : ''
          }
          <div style="display:flex;justify-content:space-between;margin-top:12px;">
            <button class="btn btn-outline btn-sm" id="btn-lc1-prev" ${ui.lc1Index === 0 ? 'disabled' : ''}>← 이전</button>
            <button class="btn btn-primary btn-sm" id="btn-lc1-next">${ui.lc1Index + 1 < items.length ? '다음 문제 →' : '처음으로'}</button>
          </div>
        </div>
      `;
    } else if (ui.lcSub === 'part2') {
      const items = window.LC_PART2 || [];
      const cur = items[ui.lc2Index] || items[0];
      const answered = ui.lc2Answer !== null;

      content = `
        <div class="card">
          <div class="card-title">
            <span>🎯 Part 2 의문사 & 우회 답변 (${ui.lc2Index + 1}/${items.length})</span>
            <span class="tag">${esc(cur.type)}</span>
          </div>
          <p class="subtext" style="margin:0 0 10px;">질문의 <b>맨 앞 1~2단어(의문사)</b>에 집중해서 듣고 가장 자연스러운 응답을 고르세요.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="btn btn-primary btn-sm" id="btn-lc2-playall">▶ 질문 + A~C 듣기</button>
            <button class="btn btn-soft btn-sm" id="btn-lc2-playq">🔊 질문만 다시 듣기</button>
            <button class="btn btn-outline btn-sm" id="btn-lc-stop">⏹ 정지</button>
            <button class="btn btn-outline btn-sm" id="btn-lc2-hint">${ui.lc2ShowHint ? `첫 단어: ${esc(cur.firstWord)}` : '💡 첫 단어 힌트'}</button>
            <button class="btn btn-outline btn-sm" id="btn-lc2-script">${ui.lc2ShowScript || answered ? '스크립트 숨기기' : '스크립트 보기'}</button>
          </div>
          ${
            ui.lc2ShowScript || answered
              ? `<div class="quiz-sentence">Q. ${esc(cur.question)}</div>`
              : `<div class="quiz-sentence" style="text-align:center;color:var(--text-muted);">🎧 [재생 버튼을 눌러 질문을 들으세요]</div>`
          }
          ${cur.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (answered) {
                if (idx === cur.answer) cls += ' correct';
                else if (idx === ui.lc2Answer) cls += ' wrong';
              }
              return `
                <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;">
                  <button class="${cls}" style="margin-bottom:0;flex:1;" data-lc2opt="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${ui.lc2ShowScript || answered ? esc(opt) : `응답 ${String.fromCharCode(65 + idx)}`}</span>
                  </button>
                  <button class="icon-btn" data-speak-text="${esc(opt)}" title="응답 듣기">🔊</button>
                </div>
              `;
            })
            .join('')}
          ${
            answered
              ? `<div class="explain-box">
                   <strong>${ui.lc2Answer === cur.answer ? '✅ 정답!' : `❌ 오답 (정답: ${String.fromCharCode(65 + cur.answer)})`}</strong>
                   <div class="tag" style="margin-left:6px;">패턴: ${esc(cur.pattern)}</div>
                   <div style="margin-top:6px;"><b>📖 해석:</b> ${esc(cur.translation)}</div>
                   <div style="margin-top:4px;"><b>💡 풀이 전략:</b> ${esc(cur.explain)}</div>
                 </div>`
              : ''
          }
          <div style="display:flex;justify-content:space-between;margin-top:12px;">
            <button class="btn btn-outline btn-sm" id="btn-lc2-prev" ${ui.lc2Index === 0 ? 'disabled' : ''}>← 이전</button>
            <button class="btn btn-primary btn-sm" id="btn-lc2-next">${ui.lc2Index + 1 < items.length ? '다음 문제 →' : '처음으로'}</button>
          </div>
        </div>
      `;
    } else if (ui.lcSub === 'part34') {
      const sets = window.LC_PART34 || [];
      const cur = sets[ui.lc34Index] || sets[0];

      content = `
        <div class="chip-row no-swipe" style="margin-bottom:12px;">
          ${sets.map((s, i) => `<button class="chip ${ui.lc34Index === i ? 'active' : ''}" data-lc34idx="${i}">${i + 1}. ${esc(s.part)}</button>`).join('')}
        </div>
        <div class="card">
          <div class="card-title">
            <span>${esc(cur.title)}</span>
            <span class="tag">${esc(cur.topic)}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="btn btn-primary btn-sm" id="btn-lc34-play">▶ 대화/지문 전체 듣기</button>
            <button class="btn btn-outline btn-sm" id="btn-lc-stop">⏹ 정지</button>
            <button class="btn btn-soft btn-sm" id="btn-lc34-script">${ui.lc34ShowScript ? '스크립트 가리기' : '스크립트·해석 보기'}</button>
          </div>
          ${
            ui.lc34ShowScript
              ? `<div class="passage-box">${cur.lines
                  .map((l) => `<div><b>${l.speaker === 'W' ? '👩 여자' : '👨 남자'}:</b> ${esc(l.text)}</div>`)
                  .join('<div style="height:6px;"></div>')}</div>
                 <div class="explain-box" style="margin-top:0;margin-bottom:14px;"><strong>📖 해석</strong><div style="white-space:pre-line;margin-top:4px;">${esc(cur.translation)}</div></div>`
              : `<div class="passage-box" style="text-align:center;color:var(--text-muted);">🎧 스크립트가 숨겨져 있습니다. 먼저 2번 듣고 아래 받아쓰기와 문제를 풀어보세요!</div>`
          }

          <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:10px;">
            <div class="card-title" style="font-size:15px;"><span>✍️ 핵심 단어 빈칸 받아쓰기</span></div>
            ${cur.dictation
              .map((d, dIdx) => {
                const key = `${cur.id}_d_${dIdx}`;
                const val = ui.lc34DictationInputs[key] || '';
                const ok = ui.lc34DictationChecked && val.trim().toLowerCase() === d.answer.toLowerCase();
                return `
                  <div style="background:var(--bg-soft);padding:10px 12px;border-radius:10px;margin-bottom:8px;">
                    <div style="font-size:14px;font-weight:600;margin-bottom:6px;">${dIdx + 1}. ${esc(d.sentence)}</div>
                    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                      <input type="text" data-dict-key="${key}" value="${esc(val)}" placeholder="힌트: ${esc(d.hint)}" style="flex:1;min-width:140px;padding:7px 10px;" />
                      ${
                        ui.lc34DictationChecked
                          ? `<span class="tag ${ok ? 'tag-success' : 'tag-danger'}">${ok ? '정답!' : `정답: ${esc(d.answer)}`}</span>`
                          : ''
                      }
                    </div>
                  </div>
                `;
              })
              .join('')}
            <button class="btn btn-soft btn-sm" id="btn-check-dictation">받아쓰기 채점하기</button>
          </div>

          <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:14px;">
            <div class="card-title" style="font-size:15px;"><span>❓ 내용 이해 문제</span></div>
            ${cur.questions
              .map((q, qIdx) => {
                const qKey = `${cur.id}_q_${qIdx}`;
                const userSel = ui.lc34Answers[qKey];
                const answered = userSel !== undefined;
                return `
                  <div style="margin-bottom:14px;">
                    <div style="font-weight:700;margin-bottom:6px;">Q${qIdx + 1}. ${esc(q.question)}</div>
                    ${q.options
                      .map((opt, oIdx) => {
                        let cls = 'option-btn';
                        if (answered) {
                          if (oIdx === q.answer) cls += ' correct';
                          else if (oIdx === userSel) cls += ' wrong';
                        }
                        return `
                          <button class="${cls}" data-lc34q="${qKey}" data-lc34opt="${oIdx}" ${answered ? 'disabled' : ''}>
                            <span class="opt-letter">${String.fromCharCode(65 + oIdx)}</span>
                            <span>${esc(opt)}</span>
                          </button>
                        `;
                      })
                      .join('')}
                    ${
                      answered
                        ? `<div class="explain-box"><b>${userSel === q.answer ? '✅ 정답!' : '❌ 오답'}</b> — ${esc(q.reason)}</div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    } else {
      // 패러프레이징 훈련
      const pairs = window.LC_PARAPHRASE || [];
      let pBody = '';

      if (ui.paraMode === 'match') {
        ensureParaRound();
        const done = ui.paraMatchedIds.length === ui.paraRound.left.length;
        pBody = `
          <div class="card">
            <div class="card-title">
              <span>🔁 동의 표현(패러프레이징) 짝 맞추기</span>
              <button class="btn btn-soft btn-sm" id="btn-para-newround">새 5쌍 뽑기</button>
            </div>
            <p class="subtext" style="margin:0 0 12px;">왼쪽(들리는 표현)과 오른쪽(보기 선택지 표현)을 하나씩 눌러 짝을 맞추세요!</p>
            <div class="match-grid">
              <div style="display:flex;flex-direction:column;gap:8px;">
                <div class="subtext" style="text-align:center;font-weight:700;">🎧 음원(스크립트)</div>
                ${ui.paraRound.left
                  .map((item) => {
                    const matched = ui.paraMatchedIds.includes(item.id);
                    const sel = ui.paraLeftSel === item.id;
                    const shake = ui.paraWrongFlash && ui.paraWrongFlash.left === item.id;
                    return `<button class="match-card ${matched ? 'matched' : ''} ${sel ? 'selected' : ''} ${shake ? 'shake' : ''}" data-para-left="${item.id}">${esc(item.text)}</button>`;
                  })
                  .join('')}
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                <div class="subtext" style="text-align:center;font-weight:700;">📄 문제지(보기)</div>
                ${ui.paraRound.right
                  .map((item) => {
                    const matched = ui.paraMatchedIds.includes(item.id);
                    const sel = ui.paraRightSel === item.id;
                    const shake = ui.paraWrongFlash && ui.paraWrongFlash.right === item.id;
                    return `<button class="match-card ${matched ? 'matched' : ''} ${sel ? 'selected' : ''} ${shake ? 'shake' : ''}" data-para-right="${item.id}">${esc(item.text)}</button>`;
                  })
                  .join('')}
              </div>
            </div>
            ${
              done
                ? `<div class="explain-box" style="text-align:center;">
                     <strong>🎉 5쌍 모두 매칭 완료!</strong>
                     <div style="margin-top:8px;"><button class="btn btn-primary btn-sm" id="btn-para-newround2">다음 5쌍 도전 →</button></div>
                   </div>`
                : ''
            }
          </div>
        `;
      } else if (ui.paraMode === 'quiz') {
        const cur = pairs[ui.paraQuizIdx % pairs.length];
        const others = pairs.filter((p) => p.id !== cur.id).sort(() => Math.random() - 0.5).slice(0, 3);
        // 고정 보기 순서 유지를 위해 캐시
        if (!ui._paraQuizCache || ui._paraQuizCache.id !== cur.id) {
          const opts = [...others, cur].sort(() => Math.random() - 0.5);
          ui._paraQuizCache = { id: cur.id, opts, answer: opts.findIndex((o) => o.id === cur.id) };
        }
        const cache = ui._paraQuizCache;
        const answered = ui.paraQuizSel !== null;
        pBody = `
          <div class="card">
            <div class="card-title">
              <span>🎯 패러프레이징 4지선다 (${(ui.paraQuizIdx % pairs.length) + 1}/${pairs.length})</span>
              <button class="btn btn-soft btn-sm" data-speak-text="${esc(cur.script)}">🔊 듣기</button>
            </div>
            <div class="quiz-sentence" style="text-align:center;">
              <div class="subtext">음원에서 이렇게 들렸다면?</div>
              <div style="font-size:20px;font-weight:800;margin-top:4px;">"${esc(cur.script)}"</div>
            </div>
            ${cache.opts
              .map((o, idx) => {
                let cls = 'option-btn';
                if (answered) {
                  if (idx === cache.answer) cls += ' correct';
                  else if (idx === ui.paraQuizSel) cls += ' wrong';
                }
                return `
                  <button class="${cls}" data-pqopt="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${esc(o.choice)}</span>
                  </button>
                `;
              })
              .join('')}
            ${
              answered
                ? `<div class="explain-box">
                     <strong>${ui.paraQuizSel === cache.answer ? '✅ 정답!' : '❌ 오답!'}</strong>
                     <div style="margin-top:4px;"><b>${esc(cur.script)}</b> ↔ <b>${esc(cur.choice)}</b> (${esc(cur.meaning)})</div>
                     <button class="btn btn-primary btn-sm" id="btn-pq-next" style="margin-top:8px;">다음 문제 →</button>
                   </div>`
                : ''
            }
          </div>
        `;
      } else {
        pBody = `
          <div class="card">
            <div class="card-title"><span>📋 필수 패러프레이징 28쌍 총정리</span></div>
            ${pairs
              .map(
                (p) => `
                  <div class="word-row">
                    <div>
                      <div style="font-weight:700;font-size:14px;">${esc(p.script)} → <span style="color:var(--accent);">${esc(p.choice)}</span></div>
                      <div class="subtext">${esc(p.meaning)} · ${esc(p.category)}</div>
                    </div>
                    <button class="icon-btn" data-speak-text="${esc(p.script + '. ' + p.choice)}">🔊</button>
                  </div>
                `
              )
              .join('')}
          </div>
        `;
      }

      content = `
        <div class="chip-row no-swipe" style="margin-bottom:10px;">
          <button class="chip ${ui.paraMode === 'match' ? 'active' : ''}" data-paramode="match">🃏 매칭 게임</button>
          <button class="chip ${ui.paraMode === 'quiz' ? 'active' : ''}" data-paramode="quiz">🎯 4지선다 퀴즈</button>
          <button class="chip ${ui.paraMode === 'table' ? 'active' : ''}" data-paramode="table">📋 28쌍 정리표</button>
        </div>
        ${pBody}
      `;
    }

    return `
      <div class="subtabs no-swipe">
        <button class="subtab-btn ${ui.lcSub === 'part1' ? 'active' : ''}" data-lcsub="part1">🖼️ Part 1</button>
        <button class="subtab-btn ${ui.lcSub === 'part2' ? 'active' : ''}" data-lcsub="part2">💬 Part 2</button>
        <button class="subtab-btn ${ui.lcSub === 'part34' ? 'active' : ''}" data-lcsub="part34">🎧 Part 3·4 받아쓰기</button>
        <button class="subtab-btn ${ui.lcSub === 'paraphrase' ? 'active' : ''}" data-lcsub="paraphrase">🔁 패러프레이징</button>
      </div>
      ${renderTTSBar(false)}
      ${content}
    `;
  }

  // =========================================================================
  // 5. 오답노트 & AI 1:1 튜터 렌더링
  // =========================================================================
  function renderAIQuizCards(msgId, quizzes) {
    if (!Array.isArray(quizzes) || !quizzes.length) return '';
    return `
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">
        ${quizzes
          .map((q, qIdx) => {
            const key = `${msgId}_${qIdx}`;
            const sel = ui.aiQuizAnswers[key];
            const answered = sel !== undefined;
            return `
              <div style="background:var(--bg-soft);border:1px solid var(--border);border-radius:12px;padding:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:13.5px;">AI 생성 문제 #${qIdx + 1}</strong>
                  <span class="tag">${esc(q.category || '맞춤 연습')}</span>
                </div>
                <div style="font-weight:600;margin-bottom:8px;font-size:14.5px;">${esc(q.sentence)}</div>
                ${(q.options || [])
                  .map((opt, oIdx) => {
                    let cls = 'option-btn';
                    if (answered) {
                      if (oIdx === q.answer) cls += ' correct';
                      else if (oIdx === sel) cls += ' wrong';
                    }
                    return `
                      <button class="${cls}" style="padding:9px 11px;font-size:13.5px;" data-aiq-msg="${msgId}" data-aiq-idx="${qIdx}" data-aiq-opt="${oIdx}" ${answered ? 'disabled' : ''}>
                        <span class="opt-letter">${String.fromCharCode(65 + oIdx)}</span>
                        <span>${esc(opt)}</span>
                      </button>
                    `;
                  })
                  .join('')}
                ${
                  answered
                    ? `<div class="explain-box" style="background:var(--bg-elev);margin-top:8px;">
                         <strong>${sel === q.answer ? '✅ 정답!' : `❌ 오답 (정답: ${String.fromCharCode(65 + q.answer)})`}</strong>
                         ${q.chunked ? `<div class="chunk-line" style="margin-top:4px;">✂️ ${esc(q.chunked)}</div>` : ''}
                         ${q.translation ? `<div>📖 ${esc(q.translation)}</div>` : ''}
                         <div style="margin-top:3px;">💡 ${esc(q.reason || '')}</div>
                         ${q.wrongReasons ? `<div class="subtext" style="margin-top:3px;">🚫 ${esc(q.wrongReasons)}</div>` : ''}
                       </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderAI() {
    const s = window.Store.get();
    const activeWrongCount = s.wrongNotes.filter((n) => !n.mastered).length;
    let body = '';

    if (ui.aiSub === 'chat') {
      const hasKey = s.ai.provider === 'openai' ? !!s.ai.openaiKey : !!s.ai.geminiKey;
      const quickPrompts = [
        '전치사 vs 접속사 Part 5 문제 5개 만들어줘',
        '8품사 자리 찾기 기초 문제 3개 내줘',
        '수동태 vs 능동태 구분법 노베이스 눈높이로 설명해줘',
        '토익 600점 필수 숙어 5개 알려줘'
      ];

      body = `
        ${
          !hasKey
            ? `<div class="card" style="background:var(--warning-soft);border-color:var(--warning);padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                 <div style="font-size:13px;">🔑 <b>API 키 미설정:</b> 설정에서 Gemini 또는 OpenAI 호환 API 키를 입력하면 바로 쓸 수 있습니다.</div>
                 <button class="btn btn-primary btn-sm" id="btn-open-ai-settings" style="flex-shrink:0;">키 입력</button>
               </div>`
            : ''
        }
        <div class="chat-wrap">
          <div class="chip-row no-swipe" style="margin-bottom:8px;flex-shrink:0;">
            ${quickPrompts.map((p) => `<button class="chip" data-quick-prompt="${esc(p)}">✨ ${esc(p)}</button>`).join('')}
            ${s.chatHistory.length ? `<button class="chip" id="btn-clear-chat" style="color:var(--danger);">🗑️ 대화 비우기</button>` : ''}
          </div>
          <div class="chat-messages" id="chat-messages">
            ${
              !s.chatHistory.length
                ? `<div class="msg-bubble assistant">안녕하세요! 노베이스 전용 1:1 토익 튜터입니다 👋

아래처럼 활용해 보세요:
1. 모르는 영어 문장을 붙여넣거나 📷 문제집 사진을 올리면 [끊어 읽기 + 직독직해 + 핵심 문법 + 오답 소거]로 쉽게 풀어드려요.
2. 해설 속 중요 단어는 버튼 한 번으로 내 단어장에 바로 저장할 수 있어요.
3. "전치사 vs 접속사 Part 5 문제 5개 만들어줘"라고 말하면 바로 풀 수 있는 퀴즈 카드를 만들어 드립니다!</div>`
                : s.chatHistory
                    .map((m) => {
                      const vocabBtns = (m.vocabItems || [])
                        .map(
                          (v, vi) =>
                            `<button class="btn btn-soft btn-sm" data-save-ai-vocab="${m.id}" data-vidx="${vi}">+ ${esc(v.word)} (${esc(v.meaning)})</button>`
                        )
                        .join('');
                      return `
                        <div class="msg-bubble ${m.role}">
                          ${m.imageDataUrl ? `<img class="msg-img" src="${m.imageDataUrl}" alt="첨부 문제 사진" />` : ''}
                          <div>${esc(m.text)}</div>
                          ${m.modelUsed ? `<div class="subtext" style="font-size:11px;margin-top:6px;">⚡ ${esc(m.modelUsed)}${m.switched ? ' (혼잡 자동 우회됨)' : ''}</div>` : ''}
                          ${vocabBtns ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">${vocabBtns}</div>` : ''}
                          ${renderAIQuizCards(m.id, m.quizItems)}
                        </div>
                      `;
                    })
                    .join('')
            }
            ${
              ui.aiLoading
                ? `<div class="msg-bubble assistant"><span style="font-weight:700;">⏳ ${esc(ui.aiStatusMsg || '튜터가 해설을 작성하고 있습니다...')}</span></div>`
                : ''
            }
          </div>

          <div class="chat-composer">
            ${
              ui.pendingImage
                ? `<div class="img-preview-bar">
                     <img src="${ui.pendingImage.dataUrl}" alt="미리보기" />
                     <div style="flex:1;">문제 사진 첨부됨 (${ui.pendingImage.width}×${ui.pendingImage.height}, ${ui.pendingImage.sizeKB}KB 압축 완료)</div>
                     <button class="btn btn-outline btn-sm" id="btn-remove-img">삭제</button>
                   </div>`
                : ''
            }
            <div class="composer-row">
              <input type="file" id="input-chat-img" accept="image/*" style="display:none;" />
              <button class="icon-btn" id="btn-attach-img" title="문제집 사진 첨부">📷</button>
              <textarea id="input-chat-text" rows="1" placeholder="영어 문장, 문법 질문, 또는 'Part 5 문제 5개 만들어줘' 입력..."></textarea>
              <button class="btn btn-primary btn-sm" id="btn-send-chat" ${ui.aiLoading ? 'disabled' : ''} style="height:40px;padding:0 14px;">전송</button>
            </div>
          </div>
        </div>
      `;
    } else {
      // 오답노트
      const notes = s.wrongNotes.filter((n) => {
        if (ui.wrongTagFilter === '전체') return !n.mastered;
        if (ui.wrongTagFilter === '마스터 완료') return n.mastered;
        return !n.mastered && n.tag === ui.wrongTagFilter;
      });
      const filterChips = ['전체', ...WRONG_TAGS, '마스터 완료'];

      body = `
        <div class="chip-row no-swipe" style="margin-bottom:12px;">
          ${filterChips
            .map((t) => `<button class="chip ${ui.wrongTagFilter === t ? 'active' : ''}" data-wtag-filter="${esc(t)}">${esc(t)}</button>`)
            .join('')}
        </div>
        ${
          !notes.length
            ? `<div class="card" style="text-align:center;padding:30px 16px;">
                 <div style="font-size:32px;margin-bottom:6px;">✨</div>
                 <strong>해당 조건의 오답이 없습니다.</strong>
                 <p class="subtext">문법·RC·LC·AI 퀴즈에서 틀린 문제는 이곳에 자동으로 쌓입니다.</p>
               </div>`
            : notes
                .map((n) => {
                  const isRetry = ui.wrongRetryId === n.id;
                  return `
                    <div class="card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                        <div style="display:flex;gap:6px;align-items:center;">
                          <span class="tag">${esc(n.part)}</span>
                          <span class="tag tag-warning">${esc(n.category)}</span>
                        </div>
                        <select data-change-wtag="${n.id}" style="padding:4px 8px;font-size:12px;width:auto;">
                          ${WRONG_TAGS.map((t) => `<option value="${esc(t)}" ${n.tag === t ? 'selected' : ''}>원인: ${esc(t)}</option>`).join('')}
                        </select>
                      </div>
                      <div class="quiz-sentence" style="font-size:15px;">${esc(n.question)}</div>
                      ${
                        isRetry && n.options && n.options.length
                          ? `<div>
                               ${n.options
                                 .map((opt, idx) => {
                                   let cls = 'option-btn';
                                   if (ui.wrongRetrySel !== null) {
                                     if (idx === n.answer) cls += ' correct';
                                     else if (idx === ui.wrongRetrySel) cls += ' wrong';
                                   }
                                   return `
                                     <button class="${cls}" data-wretry-opt="${idx}" ${ui.wrongRetrySel !== null ? 'disabled' : ''}>
                                       <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                                       <span>${esc(opt)}</span>
                                     </button>
                                   `;
                                 })
                                 .join('')}
                               ${
                                 ui.wrongRetrySel !== null
                                   ? `<div class="explain-box">
                                        <strong>${ui.wrongRetrySel === n.answer ? '✅ 이제 완벽히 맞혔습니다! 마스터 처리할까요?' : '❌ 아직 헷갈리네요. 해설을 다시 확인해 보세요.'}</strong>
                                        ${n.chunked ? `<div class="chunk-line" style="margin-top:4px;">✂️ ${esc(n.chunked)}</div>` : ''}
                                        ${n.translation ? `<div>📖 ${esc(n.translation)}</div>` : ''}
                                        <div style="margin-top:3px;">💡 ${esc(n.reason)}</div>
                                      </div>`
                                   : ''
                               }
                             </div>`
                          : `<details style="margin-bottom:10px;">
                               <summary style="cursor:pointer;font-size:13.5px;font-weight:700;color:var(--accent);">정답 및 해설 펼쳐보기</summary>
                               <div class="explain-box">
                                 <div><b>정답:</b> ${n.options && n.options[n.answer] ? `${String.fromCharCode(65 + n.answer)}) ${esc(n.options[n.answer])}` : esc(n.answer)}</div>
                                 ${n.chunked ? `<div class="chunk-line" style="margin-top:4px;">✂️ ${esc(n.chunked)}</div>` : ''}
                                 ${n.translation ? `<div>📖 ${esc(n.translation)}</div>` : ''}
                                 <div style="margin-top:3px;">💡 ${esc(n.reason)}</div>
                                 ${n.wrongReasons ? `<div class="subtext" style="margin-top:3px;">🚫 ${esc(n.wrongReasons)}</div>` : ''}
                               </div>
                             </details>`
                      }
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${n.options && n.options.length ? `<button class="btn btn-soft btn-sm" data-start-wretry="${n.id}">${isRetry ? '재풀이 닫기' : '🔄 다시 풀기'}</button>` : ''}
                        <button class="btn btn-sm ${n.mastered ? 'btn-outline' : 'btn-success'}" data-toggle-master="${n.id}">${n.mastered ? '미완료로 복구' : '✓ 마스터 완료'}</button>
                        <button class="btn btn-outline btn-sm" data-ask-ai-wrong="${n.id}">🤖 AI에게 질문</button>
                        <button class="btn btn-outline btn-sm" data-del-wrong="${n.id}" style="margin-left:auto;color:var(--danger);">삭제</button>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      `;
    }

    return `
      <div class="subtabs no-swipe">
        <button class="subtab-btn ${ui.aiSub === 'chat' ? 'active' : ''}" data-aisub="chat">🤖 AI 1:1 튜터</button>
        <button class="subtab-btn ${ui.aiSub === 'wrong' ? 'active' : ''}" data-aisub="wrong">📒 오답노트 (${activeWrongCount})</button>
      </div>
      ${body}
    `;
  }

  // =========================================================================
  // 이벤트 바인딩 (현재 렌더링된 뷰)
  // =========================================================================
  function bindStudyListDelegates(containerId, sentinelId, getListFn, limitKey, maskKey) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // 이벤트 위임: 수천 개 행에도 리스너 1개만 등록 (성능 최적화 + 스크롤 위치 유지!)
    container.onclick = (e) => {
      const peekEl = e.target.closest('[data-peek]');
      if (peekEl) {
        peekEl.classList.toggle('revealed');
        return;
      }
      const speakBtn = e.target.closest('[data-speak-word]');
      if (speakBtn) {
        const clean = speakBtn.dataset.speakWord.replace(/\(.*?\)/g, '').replace(/\+명사/g, '').trim();
        TTS.speak(clean);
        return;
      }
      const starBtn = e.target.closest('[data-toggle-star]');
      if (starBtn) {
        const id = starBtn.dataset.toggleStar;
        const on = window.Store.toggleBookmark(id);
        starBtn.classList.toggle('on-star', on);
        starBtn.textContent = on ? '★' : '☆';
        toast(on ? '⭐ 별표 단어에 추가했습니다.' : '별표를 해제했습니다.');
        return;
      }
      const knowBtn = e.target.closest('[data-quick-know]');
      if (knowBtn) {
        const id = knowBtn.dataset.quickKnow;
        const res = window.Store.setQuickStatus(id, 'known');
        const row = knowBtn.closest('.word-row');
        const isKnown = res?.status === 'known';
        knowBtn.classList.toggle('on-know', isKnown);
        row?.classList.toggle('row-known', isKnown);
        row?.classList.remove('row-wrong');
        row?.querySelector('[data-quick-wrong]')?.classList.remove('on-wrong');
        return;
      }
      const wrongBtn = e.target.closest('[data-quick-wrong]');
      if (wrongBtn) {
        const id = wrongBtn.dataset.quickWrong;
        const res = window.Store.setQuickStatus(id, 'wrong');
        const row = wrongBtn.closest('.word-row');
        const isWrong = res?.status === 'wrong';
        wrongBtn.classList.toggle('on-wrong', isWrong);
        row?.classList.toggle('row-wrong', isWrong);
        row?.classList.remove('row-known');
        row?.querySelector('[data-quick-know]')?.classList.remove('on-know');
        return;
      }
      const delBtn = e.target.closest('[data-del-vocab]');
      if (delBtn) {
        window.Store.deleteCustomWord(delBtn.dataset.delVocab);
        toast('단어를 삭제했습니다.');
        render();
      }
    };

    // 자동 무한 스크롤 (IntersectionObserver)
    const sentinel = document.getElementById(sentinelId);
    if (sentinel && 'IntersectionObserver' in window) {
      scrollObserver = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          const full = getListFn();
          const curLen = ui[limitKey];
          if (curLen >= full.length) return;
          const nextLen = Math.min(full.length, curLen + 80);
          const chunk = full.slice(curLen, nextLen);
          const html = chunk.map((v, idx) => renderStudyRowHTML(v, curLen + idx, ui[maskKey])).join('');
          container.insertAdjacentHTML('beforeend', html);
          ui[limitKey] = nextLen;
          const lbl = document.getElementById(limitKey === 'coreListLimit' ? 'core-count-label' : 'vocab-count-label');
          if (lbl) lbl.textContent = `표시 중: ${nextLen.toLocaleString()} / ${full.length.toLocaleString()}개`;
          if (nextLen >= full.length) {
            sentinel.textContent = '✨ 모든 단어를 표시했습니다!';
          }
        },
        { rootMargin: '260px' }
      );
      scrollObserver.observe(sentinel);
    }
  }

  function bindAudioPlayerControls() {
    const btnStop = document.getElementById('btn-audio-stop');
    if (btnStop) btnStop.onclick = () => { stopAudioLoop(); render(); };
    const btnPrev = document.getElementById('btn-audio-prev');
    if (btnPrev) {
      btnPrev.onclick = () => {
        if (!ui.audioActive) return;
        clearTimeout(audioTimer);
        TTS.stop();
        ui.audioIndex = Math.max(0, ui.audioIndex - 1);
        playAudioStep();
      };
    }
    const btnNext = document.getElementById('btn-audio-next');
    if (btnNext) {
      btnNext.onclick = () => {
        if (!ui.audioActive) return;
        clearTimeout(audioTimer);
        TTS.stop();
        ui.audioIndex = Math.min(ui.audioList.length - 1, ui.audioIndex + 1);
        playAudioStep();
      };
    }
  }

  function bindCurrentViewEvents() {
    // 공통 TTS 컨트롤
    const selAcc = document.getElementById('sel-tts-accent');
    if (selAcc) {
      selAcc.onchange = (e) => {
        window.Store.get().tts.accent = e.target.value;
        window.Store.save();
        toast('발음 억양이 변경되었습니다.');
      };
    }
    const selRate = document.getElementById('sel-tts-rate');
    if (selRate) {
      selRate.onchange = (e) => {
        window.Store.get().tts.rate = parseFloat(e.target.value);
        window.Store.save();
      };
    }
    const btnAuto = document.getElementById('btn-toggle-autoplay');
    if (btnAuto) {
      btnAuto.onclick = () => {
        ui.fcAutoPlay = !ui.fcAutoPlay;
        render();
      };
    }

    bindAudioPlayerControls();

    // 공통 이동 버튼
    document.querySelectorAll('[data-goto]').forEach((b) => {
      b.onclick = () => {
        const t = b.dataset.goto;
        const sub = b.dataset.sub;
        if (t === 'core' && sub) ui.coreMode = sub;
        if (t === 'vocab' && sub) ui.vocabMode = sub;
        if (t === 'rc' && sub) ui.rcSub = sub;
        if (t === 'lc' && sub) ui.lcSub = sub;
        setTab(t);
      };
    });

    // 홈 이벤트
    if (ui.tab === 'home') {
      const btnDiag = document.getElementById('btn-open-diag');
      if (btnDiag) btnDiag.onclick = openDiagnosticModal;
      const btnGoal = document.getElementById('btn-open-goal');
      if (btnGoal) btnGoal.onclick = () => openSettingsModal('goal');
      const btnDday = document.getElementById('btn-dday-edit');
      if (btnDday) btnDday.onclick = () => openSettingsModal('goal');
      const btnScoreCalc = document.getElementById('btn-open-score-calc');
      if (btnScoreCalc) btnScoreCalc.onclick = openScoreCalcModal;

      document.querySelectorAll('[data-mission]').forEach((btn) => {
        btn.onclick = () => {
          const s = window.Store.get();
          const t = window.Store.todayStr();
          if (!s.manualMissions[t]) s.manualMissions[t] = {};
          const k = btn.dataset.mission;
          s.manualMissions[t][k] = !s.manualMissions[t][k];
          window.Store.save();
          render();
        };
      });
    }

    // 🔥 핵심보카 탭 이벤트
    if (ui.tab === 'core') {
      document.querySelectorAll('[data-cmode]').forEach((b) => {
        b.onclick = () => {
          stopAudioLoop(true);
          ui.coreMode = b.dataset.cmode;
          ui.coreFcFlipped = false;
          ui.coreQuizCurrent = null;
          render();
        };
      });
      document.querySelectorAll('[data-cfilter]').forEach((b) => {
        b.onclick = () => {
          stopAudioLoop(true);
          ui.coreFilter = b.dataset.cfilter;
          ui.coreShuffleIds = null;
          ui.coreListLimit = 80;
          ui.coreFcIndex = 0;
          ui.coreFcFlipped = false;
          ui.coreQuizCurrent = null;
          render();
        };
      });
      document.querySelectorAll('[data-core-mask]').forEach((b) => {
        b.onclick = () => { ui.coreMask = b.dataset.coreMask; render(); };
      });
      const btnShuffle = document.getElementById('btn-core-shuffle');
      if (btnShuffle) {
        btnShuffle.onclick = () => {
          ui.coreShuffled = !ui.coreShuffled;
          ui.coreShuffleIds = null;
          ui.coreFcIndex = 0;
          toast(ui.coreShuffled ? '🔀 순서를 무작위로 섞었습니다.' : '원래 순서로 정렬했습니다.');
          render();
        };
      }
      const btnAudio = document.getElementById('btn-core-audio');
      if (btnAudio) {
        btnAudio.onclick = () => {
          if (ui.audioActive && ui.audioScope === 'core') {
            stopAudioLoop();
            render();
          } else {
            startAudioLoop('core', getCoreFilteredList(), 0);
          }
        };
      }
      const btnExpand = document.getElementById('btn-core-expand-all');
      if (btnExpand) {
        btnExpand.onclick = () => {
          ui.coreListLimit = getCoreFilteredList().length;
          render();
        };
      }

      // 디바운스 검색 (부분 DOM 업데이트로 포커스/한글 조합 완벽 유지)
      const coreSearch = document.getElementById('input-core-search');
      if (coreSearch) {
        coreSearch.oninput = (e) => {
          ui.coreSearch = e.target.value;
          clearTimeout(searchDebounceTimer);
          searchDebounceTimer = setTimeout(() => {
            ui.coreListLimit = 80;
            const list = getCoreFilteredList();
            const shown = list.slice(0, ui.coreListLimit);
            const cont = document.getElementById('core-list-container');
            const lbl = document.getElementById('core-count-label');
            if (cont) {
              cont.innerHTML = shown.length
                ? shown.map((v, i) => renderStudyRowHTML(v, i, ui.coreMask)).join('')
                : `<div style="text-align:center;padding:28px 10px;" class="subtext">검색 결과가 없습니다.</div>`;
            }
            if (lbl) lbl.textContent = `표시 중: ${shown.length.toLocaleString()} / ${list.length.toLocaleString()}개`;
          }, 150);
        };
      }

      if (ui.coreMode === 'pairs') {
        document.querySelectorAll('[data-pmode]').forEach((b) => {
          b.onclick = () => {
            stopAudioLoop(true);
            ui.pairMode = b.dataset.pmode;
            ui.pairQuizCurrent = null;
            ui.pairQuizSelected = null;
            render();
          };
        });
        document.querySelectorAll('[data-pfilter]').forEach((b) => {
          b.onclick = () => {
            stopAudioLoop(true);
            ui.pairFilter = b.dataset.pfilter;
            ui.pairShuffleIds = null;
            ui.pairQuizCurrent = null;
            ui.pairQuizSelected = null;
            render();
          };
        });
        document.querySelectorAll('[data-pair-mask]').forEach((b) => {
          b.onclick = () => { ui.pairMask = b.dataset.pairMask; render(); };
        });
        const btnPShuf = document.getElementById('btn-pair-shuffle');
        if (btnPShuf) {
          btnPShuf.onclick = () => {
            ui.pairShuffled = !ui.pairShuffled;
            ui.pairShuffleIds = null;
            toast(ui.pairShuffled ? '🔀 짝꿍 순서를 섞었습니다.' : '원래 순서로 정렬했습니다.');
            render();
          };
        }
        const btnPAudio = document.getElementById('btn-pair-audio');
        if (btnPAudio) {
          btnPAudio.onclick = () => {
            if (ui.audioActive && ui.audioScope === 'pairs') {
              stopAudioLoop();
              render();
            } else {
              const items = getFilteredPairs().map((p) => ({
                id: p.id,
                word: p.cat === '전치사 금지 타동사' ? p.head : `${p.head} ${p.pair}`.replace(/❌/g, ''),
                meaning: p.meaning
              }));
              startAudioLoop('pairs', items, 0);
            }
          };
        }
        const pairSearchEl = document.getElementById('input-pair-search');
        if (pairSearchEl) {
          pairSearchEl.oninput = (e) => {
            ui.pairSearch = e.target.value;
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
              const list = getFilteredPairs();
              const cont = document.getElementById('pair-list-container');
              const lbl = document.getElementById('pair-count-label');
              if (cont) {
                cont.innerHTML = list.length
                  ? list.map((p, i) => renderPairRowHTML(p, i, ui.pairMask)).join('')
                  : `<div style="text-align:center;padding:28px 10px;" class="subtext">검색 결과가 없습니다.</div>`;
              }
              if (lbl) lbl.textContent = `총 ${list.length}개 고정 짝꿍 (한 번에 모두 표시)`;
            }, 150);
          };
        }
        const pairCont = document.getElementById('pair-list-container');
        if (pairCont) {
          pairCont.onclick = (e) => {
            const peekEl = e.target.closest('[data-peek]');
            if (peekEl) { peekEl.classList.toggle('revealed'); return; }
            const spBtn = e.target.closest('[data-speak-pair]');
            if (spBtn) { TTS.speak(spBtn.dataset.speakPair); return; }
            const stBtn = e.target.closest('[data-pair-star]');
            if (stBtn) {
              const on = window.Store.togglePairBookmark(stBtn.dataset.pairStar);
              stBtn.classList.toggle('on-star', on);
              stBtn.textContent = on ? '★' : '☆';
              toast(on ? '⭐ 별표 짝꿍에 추가했습니다.' : '별표를 해제했습니다.');
              return;
            }
            const knBtn = e.target.closest('[data-pair-know]');
            if (knBtn) {
              const res = window.Store.setPairStatus(knBtn.dataset.pairKnow, 'known');
              const row = knBtn.closest('.pair-row');
              const on = res?.status === 'known';
              knBtn.classList.toggle('on-know', on);
              row?.classList.toggle('row-known', on);
              row?.classList.remove('row-wrong');
              row?.querySelector('[data-pair-wrong]')?.classList.remove('on-wrong');
              return;
            }
            const wrBtn = e.target.closest('[data-pair-wrong]');
            if (wrBtn) {
              const res = window.Store.setPairStatus(wrBtn.dataset.pairWrong, 'wrong');
              const row = wrBtn.closest('.pair-row');
              const on = res?.status === 'wrong';
              wrBtn.classList.toggle('on-wrong', on);
              row?.classList.toggle('row-wrong', on);
              row?.classList.remove('row-known');
              row?.querySelector('[data-pair-know]')?.classList.remove('on-know');
              return;
            }
          };
        }
        // 짝꿍 1초 퀴즈 이벤트
        const btnPQSp = document.getElementById('btn-pair-qspeak');
        if (btnPQSp && ui.pairQuizCurrent) {
          btnPQSp.onclick = () => TTS.speak(ui.pairQuizCurrent.example);
        }
        document.querySelectorAll('[data-pair-qopt]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.pairQopt);
            ui.pairQuizSelected = idx;
            const p = ui.pairQuizCurrent;
            const ok = idx === p.quizAnswer;
            window.Store.setPairStatus(p.id, ok ? 'known' : 'wrong');
            if (!ok) {
              window.Store.addWrongNote({
                part: '전치사·짝꿍',
                category: p.cat,
                question: p.quizSentence,
                options: p.quizOptions,
                answer: p.quizAnswer,
                userAnswer: idx,
                chunked: `고정 짝꿍: ${p.full} (${p.meaning})`,
                translation: `${p.example} — ${p.exampleKo}`,
                reason: p.trap,
                tag: '단어 모름'
              });
            }
            render();
          };
        });
        const btnPQNext = document.getElementById('btn-pair-qnext');
        if (btnPQNext) {
          btnPQNext.onclick = () => {
            ui.pairQuizCurrent = null;
            ui.pairQuizSelected = null;
            render();
          };
        }
      } else if (ui.coreMode === 'cheat') {
        document.querySelectorAll('[data-cheat-id]').forEach((b) => {
          b.onclick = () => { ui.cheatGuideId = b.dataset.cheatId; render(); };
        });
        const btnSc2 = document.getElementById('btn-open-score-calc2');
        if (btnSc2) btnSc2.onclick = openScoreCalcModal;
      } else if (ui.coreMode === 'sheet') {
        bindStudyListDelegates('core-list-container', 'core-scroll-sentinel', getCoreFilteredList, 'coreListLimit', 'coreMask');
      } else if (ui.coreMode === 'flashcard') {
        const list = getCoreFilteredList();
        const fcCard = document.getElementById('fc-card');
        if (fcCard && list[ui.coreFcIndex]) {
          const curCard = list[ui.coreFcIndex];
          if (ui.fcAutoPlay && !ui.coreFcFlipped) TTS.speak(curCard.word.replace(/\(.*?\)/g, ''));
          fcCard.onclick = (e) => {
            if (e.target.closest('button')) return;
            ui.coreFcFlipped = !ui.coreFcFlipped;
            render();
          };
          bindFlashcardSwipe(fcCard, () => handleCoreSRS(curCard.id, 'know'), () => handleCoreSRS(curCard.id, 'dontknow'));
          const btnSp = document.getElementById('btn-fc-speak');
          if (btnSp) btnSp.onclick = (e) => { e.stopPropagation(); TTS.speak(curCard.word.replace(/\(.*?\)/g, '')); };
          const btnSpEx = document.getElementById('btn-fc-speak-ex');
          if (btnSpEx) btnSpEx.onclick = (e) => { e.stopPropagation(); TTS.speak(curCard.example); };
          const btnStar = document.getElementById('btn-fc-star');
          if (btnStar) btnStar.onclick = (e) => { e.stopPropagation(); window.Store.toggleBookmark(curCard.id); render(); };
          const btnAi = document.getElementById('btn-fc-ask-ai');
          if (btnAi) {
            btnAi.onclick = (e) => {
              e.stopPropagation();
              ui.tab = 'ai'; ui.aiSub = 'chat'; render();
              sendAiMessage(`토익 핵심 표현 "${curCard.word}" (${curCard.meaning})의 쉬운 토익 예문 2개와 끊어 읽기, 실전 포인트를 알려줘.`);
            };
          }
        }
        document.querySelectorAll('[data-core-srs]').forEach((b) => {
          b.onclick = () => handleCoreSRS(b.dataset.wid, b.dataset.coreSrs);
        });
      } else if (ui.coreMode === 'quiz') {
        const btnDir = document.getElementById('btn-core-qdir');
        if (btnDir) btnDir.onclick = () => { ui.coreQuizDir = ui.coreQuizDir === 'en2ko' ? 'ko2en' : 'en2ko'; ui.coreQuizCurrent = null; render(); };
        const btnSp = document.getElementById('btn-core-qspeak');
        if (btnSp && ui.coreQuizCurrent) btnSp.onclick = () => TTS.speak(ui.coreQuizCurrent.target.word.replace(/\(.*?\)/g, ''));
        document.querySelectorAll('[data-cqopt]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.cqopt);
            ui.coreQuizSelected = idx;
            window.Store.reviewVocab(ui.coreQuizCurrent.target.id, idx === ui.coreQuizCurrent.answer ? 'know' : 'dontknow');
            render();
          };
        });
        const btnNext = document.getElementById('btn-core-qnext');
        if (btnNext) btnNext.onclick = () => { ui.coreQuizCurrent = null; render(); };
      }
    }

    // 📚 전체 통합 단어장 탭 이벤트
    if (ui.tab === 'vocab') {
      document.querySelectorAll('[data-vmode]').forEach((b) => {
        b.onclick = () => {
          stopAudioLoop(true);
          ui.vocabMode = b.dataset.vmode;
          ui.vocabListLimit = 80;
          ui.fcFlipped = false;
          ui.vqCurrent = null;
          ui.vbCurrent = null;
          render();
        };
      });
      document.querySelectorAll('[data-vfilter]').forEach((b) => {
        b.onclick = () => {
          stopAudioLoop(true);
          ui.vocabFilter = b.dataset.vfilter;
          ui.vocabShuffleIds = null;
          ui.vocabListLimit = 80;
          ui.fcIndex = 0;
          ui.fcFlipped = false;
          ui.vqCurrent = null;
          ui.vbCurrent = null;
          render();
        };
      });
      document.querySelectorAll('[data-vocab-mask]').forEach((b) => {
        b.onclick = () => { ui.vocabMask = b.dataset.vocabMask; render(); };
      });
      const btnVShuffle = document.getElementById('btn-vocab-shuffle');
      if (btnVShuffle) {
        btnVShuffle.onclick = () => {
          ui.vocabShuffled = !ui.vocabShuffled;
          ui.vocabShuffleIds = null;
          ui.fcIndex = 0;
          toast(ui.vocabShuffled ? '🔀 단어 순서를 섞었습니다.' : '원래 순서로 정렬했습니다.');
          render();
        };
      }
      const btnVAudio = document.getElementById('btn-vocab-audio');
      if (btnVAudio) {
        btnVAudio.onclick = () => {
          if (ui.audioActive && ui.audioScope === 'vocab') {
            stopAudioLoop();
            render();
          } else {
            startAudioLoop('vocab', getFilteredVocab(), 0);
          }
        };
      }
      const btnVExpand = document.getElementById('btn-vocab-expand-all');
      if (btnVExpand) {
        btnVExpand.onclick = () => {
          ui.vocabListLimit = getFilteredVocab().length;
          render();
        };
      }

      // Day 바 이벤트
      const selDay = document.getElementById('sel-vocab-day');
      if (selDay) {
        selDay.onchange = (e) => {
          ui.vocabDay = Number(e.target.value);
          ui.vocabListLimit = 80;
          ui.vocabShuffleIds = null;
          render();
        };
      }
      const btnDayPrev = document.getElementById('btn-day-prev');
      if (btnDayPrev) btnDayPrev.onclick = () => { ui.vocabDay = ui.vocabDay <= 1 ? 30 : ui.vocabDay - 1; ui.vocabListLimit = 80; render(); };
      const btnDayNext = document.getElementById('btn-day-next');
      if (btnDayNext) btnDayNext.onclick = () => { ui.vocabDay = ui.vocabDay >= 30 ? 1 : ui.vocabDay + 1; ui.vocabListLimit = 80; render(); };
      document.querySelectorAll('[data-dayfilter]').forEach((b) => {
        b.onclick = () => { ui.vocabDayFilter = b.dataset.dayfilter; ui.vocabListLimit = 80; render(); };
      });

      // 디바운스 검색 (부분 DOM 업데이트)
      const searchEl = document.getElementById('input-vocab-search');
      if (searchEl) {
        searchEl.oninput = (e) => {
          ui.vocabSearch = e.target.value;
          clearTimeout(searchDebounceTimer);
          searchDebounceTimer = setTimeout(() => {
            ui.vocabListLimit = 80;
            const list = getFilteredVocab();
            const shown = list.slice(0, ui.vocabListLimit);
            const cont = document.getElementById('vocab-list-container');
            const lbl = document.getElementById('vocab-count-label');
            if (cont) {
              cont.innerHTML = shown.length
                ? shown.map((v, i) => renderStudyRowHTML(v, i, ui.vocabMask)).join('')
                : `<div style="text-align:center;padding:28px 10px;" class="subtext">검색 결과가 없습니다.</div>`;
            }
            if (lbl) lbl.textContent = `표시 중: ${shown.length.toLocaleString()} / ${list.length.toLocaleString()}개`;
          }, 150);
        };
      }
      const btnAdd = document.getElementById('btn-open-add-vocab');
      if (btnAdd) btnAdd.onclick = openAddVocabModal;

      if (ui.vocabMode === 'sheet' || ui.vocabMode === 'day') {
        bindStudyListDelegates('vocab-list-container', 'vocab-scroll-sentinel', getFilteredVocab, 'vocabListLimit', 'vocabMask');
      } else if (ui.vocabMode === 'flashcard') {
        const list = getFilteredVocab();
        const fcCard = document.getElementById('fc-card');
        if (fcCard && list[ui.fcIndex]) {
          const curCard = list[ui.fcIndex];
          if (ui.fcAutoPlay && !ui.fcFlipped) TTS.speak(curCard.word.replace(/\(.*?\)/g, ''));
          fcCard.onclick = (e) => {
            if (e.target.closest('button')) return;
            ui.fcFlipped = !ui.fcFlipped;
            render();
          };
          bindFlashcardSwipe(fcCard, () => handleSRS(curCard.id, 'know'), () => handleSRS(curCard.id, 'dontknow'));
          const btnSp = document.getElementById('btn-fc-speak');
          if (btnSp) btnSp.onclick = (e) => { e.stopPropagation(); TTS.speak(curCard.word.replace(/\(.*?\)/g, '')); };
          const btnSpEx = document.getElementById('btn-fc-speak-ex');
          if (btnSpEx) btnSpEx.onclick = (e) => { e.stopPropagation(); TTS.speak(curCard.example); };
          const btnStar = document.getElementById('btn-fc-star');
          if (btnStar) btnStar.onclick = (e) => { e.stopPropagation(); window.Store.toggleBookmark(curCard.id); render(); };
          const btnFcAi = document.getElementById('btn-fc-ask-ai');
          if (btnFcAi) {
            btnFcAi.onclick = (e) => {
              e.stopPropagation();
              ui.tab = 'ai'; ui.aiSub = 'chat'; render();
              sendAiMessage(`토익 단어 "${curCard.word}" (${curCard.meaning})의 노베이스용 쉬운 토익 예문 2개와 끊어 읽기, 자주 같이 나오는 짝꿍 표현을 알려줘.`);
            };
          }
        }
        document.querySelectorAll('[data-srs]').forEach((b) => {
          b.onclick = () => handleSRS(b.dataset.wid, b.dataset.srs);
        });
      } else {
        const btnVqSp = document.getElementById('btn-vq-speak');
        if (btnVqSp) {
          btnVqSp.onclick = () => {
            const q = ui.vocabMode === 'blank' ? ui.vbCurrent : ui.vqCurrent;
            if (q) TTS.speak(ui.vocabMode === 'blank' && q.isExampleBlank && q.target.example ? q.target.example : q.target.word.replace(/\(.*?\)/g, ''));
          };
        }
        document.querySelectorAll('[data-vqopt]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.vqopt);
            const isBlank = ui.vocabMode === 'blank';
            const q = isBlank ? ui.vbCurrent : ui.vqCurrent;
            if (isBlank) ui.vbSelected = idx;
            else ui.vqSelected = idx;
            window.Store.reviewVocab(q.target.id, idx === q.answer ? 'know' : 'dontknow');
            render();
          };
        });
        const btnVqNext = document.getElementById('btn-vq-next');
        if (btnVqNext) {
          btnVqNext.onclick = () => {
            if (ui.vocabMode === 'blank') ui.vbCurrent = null;
            else ui.vqCurrent = null;
            render();
          };
        }
        const btnBlankToggle = document.getElementById('btn-toggle-blank-type');
        if (btnBlankToggle) {
          btnBlankToggle.onclick = () => {
            ui.vbForceExample = !ui.vbForceExample;
            ui.vbCurrent = null;
            render();
          };
        }
      }
    }

    // RC/문법 탭 이벤트
    if (ui.tab === 'rc') {
      document.querySelectorAll('[data-rcsub]').forEach((b) => {
        b.onclick = () => {
          ui.rcSub = b.dataset.rcsub;
          stopTimer();
          stopMockTimer();
          ui.timerSec = ui.rcSub === 'part5' ? 600 : ui.rcSub === 'part6' ? 480 : 720;
          render();
        };
      });

      const btnTT = document.getElementById('btn-timer-toggle');
      if (btnTT) btnTT.onclick = toggleTimer;
      const btnTR = document.getElementById('btn-timer-reset');
      if (btnTR) {
        btnTR.onclick = () => {
          stopTimer();
          ui.timerSec = Number(btnTR.dataset.sec || 600);
          render();
        };
      }

      document.querySelectorAll('[data-open-lesson]').forEach((el) => {
        el.onclick = () => {
          ui.activeLessonId = el.dataset.openLesson;
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
      });
      const btnBackL = document.getElementById('btn-back-lessons');
      if (btnBackL) btnBackL.onclick = () => { ui.activeLessonId = null; render(); };

      const btnDoneL = document.getElementById('btn-mark-lesson-done');
      if (btnDoneL) {
        btnDoneL.onclick = () => {
          const lid = btnDoneL.dataset.lid;
          const s = window.Store.get();
          if (s.grammarDone[lid]) delete s.grammarDone[lid];
          else {
            s.grammarDone[lid] = true;
            window.Store.logActivity('grammar', 1);
            toast('강의 학습을 완료했습니다! 🎉');
          }
          window.Store.save();
          render();
        };
      }

      // 문법 확인 퀴즈
      document.querySelectorAll('[data-gq-id]').forEach((b) => {
        b.onclick = () => {
          const qid = b.dataset.gqId;
          const opt = Number(b.dataset.gqIdx);
          ui.lessonAnswers[qid] = opt;
          const lesson = (window.GRAMMAR_LESSONS || []).find((l) => l.id === ui.activeLessonId);
          const q = lesson?.quizzes.find((x) => x.id === qid);
          if (q) {
            const ok = opt === q.answer;
            window.Store.logActivity('quiz', 1);
            window.Store.recordStat('grammar', ok);
            if (!ok) {
              window.Store.addWrongNote({
                part: '기초 문법',
                category: lesson.title,
                question: q.sentence,
                options: q.options,
                answer: q.answer,
                userAnswer: opt,
                chunked: q.chunked,
                translation: q.translation,
                reason: q.reason,
                wrongReasons: q.wrongReasons,
                tag: '문법 헷갈림'
              });
            }
            // 모든 퀴즈를 풀었으면 자동으로 강의 완료 기록
            if (lesson.quizzes.every((x) => ui.lessonAnswers[x.id] !== undefined)) {
              const s = window.Store.get();
              if (!s.grammarDone[lesson.id]) {
                s.grammarDone[lesson.id] = true;
                window.Store.logActivity('grammar', 1);
              }
            }
            window.Store.save();
          }
          render();
        };
      });

      // Part 5
      document.querySelectorAll('[data-p5cat]').forEach((b) => {
        b.onclick = () => { ui.p5Category = b.dataset.p5cat; ui.p5Index = 0; render(); };
      });
      document.querySelectorAll('[data-p5opt]').forEach((b) => {
        b.onclick = () => {
          const allP5 = window.RC_PART5 || [];
          const pool = ui.p5Category === '전체' ? allP5 : allP5.filter((q) => q.category === ui.p5Category);
          const q = pool[ui.p5Index];
          const opt = Number(b.dataset.p5opt);
          ui.p5Answers[q.id] = opt;
          const ok = opt === q.answer;
          window.Store.logActivity('quiz', 1);
          window.Store.recordStat(q.category === '어휘' ? 'vocab' : 'grammar', ok);
          window.Store.recordStat('reading', ok);
          if (!ok) {
            window.Store.addWrongNote({
              part: 'RC Part 5',
              category: q.category,
              question: q.sentence,
              options: q.options,
              answer: q.answer,
              userAnswer: opt,
              chunked: q.chunked,
              translation: q.translation,
              reason: q.reason,
              wrongReasons: q.wrongReasons,
              tag: q.category === '어휘' ? '단어 모름' : '문법 헷갈림'
            });
          }
          window.Store.save();
          render();
        };
      });
      const btnP5P = document.getElementById('btn-p5-prev');
      if (btnP5P) btnP5P.onclick = () => { ui.p5Index = Math.max(0, ui.p5Index - 1); render(); };
      const btnP5N = document.getElementById('btn-p5-next');
      if (btnP5N) {
        btnP5N.onclick = () => {
          const allP5 = window.RC_PART5 || [];
          const pool = ui.p5Category === '전체' ? allP5 : allP5.filter((q) => q.category === ui.p5Category);
          ui.p5Index = (ui.p5Index + 1) % pool.length;
          render();
        };
      }

      // Part 6
      document.querySelectorAll('[data-p6idx]').forEach((b) => {
        b.onclick = () => { ui.p6Index = Number(b.dataset.p6idx); render(); };
      });
      document.querySelectorAll('[data-p6qid]').forEach((b) => {
        b.onclick = () => {
          const qid = b.dataset.p6qid;
          const opt = Number(b.dataset.p6opt);
          ui.p6Answers[qid] = opt;
          const p = window.RC_PART6[ui.p6Index];
          const q = p.questions.find((x) => x.id === qid);
          if (q) {
            const ok = opt === q.answer;
            window.Store.logActivity('quiz', 1);
            window.Store.recordStat('reading', ok);
            if (!ok) {
              window.Store.addWrongNote({
                part: 'RC Part 6',
                category: p.title,
                question: `[${p.title}] 빈칸 [${q.num}]`,
                options: q.options,
                answer: q.answer,
                userAnswer: opt,
                chunked: q.chunked,
                translation: q.translation,
                reason: q.reason,
                wrongReasons: q.wrongReasons,
                tag: '해석 실패'
              });
            }
            window.Store.save();
          }
          render();
        };
      });

      // Part 7
      document.querySelectorAll('[data-p7idx]').forEach((b) => {
        b.onclick = () => { ui.p7Index = Number(b.dataset.p7idx); ui.p7ShowTrans = false; render(); };
      });
      const btnP7T = document.getElementById('btn-p7-trans');
      if (btnP7T) btnP7T.onclick = () => { ui.p7ShowTrans = !ui.p7ShowTrans; render(); };
      document.querySelectorAll('[data-p7qid]').forEach((b) => {
        b.onclick = () => {
          const qid = b.dataset.p7qid;
          const opt = Number(b.dataset.p7opt);
          ui.p7Answers[qid] = opt;
          const p = window.RC_PART7[ui.p7Index];
          const q = p.questions.find((x) => x.id === qid);
          if (q) {
            const ok = opt === q.answer;
            window.Store.logActivity('quiz', 1);
            window.Store.recordStat('reading', ok);
            if (!ok) {
              window.Store.addWrongNote({
                part: 'RC Part 7',
                category: p.type,
                question: q.question,
                options: q.options,
                answer: q.answer,
                userAnswer: opt,
                chunked: q.evidence,
                translation: '',
                reason: q.reason,
                wrongReasons: q.wrongReasons,
                tag: '해석 실패'
              });
            }
            window.Store.save();
          }
          render();
        };
      });

      // 🏁 4분 미니 모의고사 이벤트
      const btnStartMock = document.getElementById('btn-start-mock');
      if (btnStartMock) btnStartMock.onclick = startMiniMock;
      const btnExitMock = document.getElementById('btn-exit-mock');
      if (btnExitMock) btnExitMock.onclick = () => { stopMockTimer(); ui.mockActive = false; ui.mockSubmitted = false; render(); };
      const btnSubMock = document.getElementById('btn-submit-mock');
      if (btnSubMock) btnSubMock.onclick = () => submitMiniMock(false);
      const btnSubMock2 = document.getElementById('btn-submit-mock2');
      if (btnSubMock2) btnSubMock2.onclick = () => submitMiniMock(false);
      document.querySelectorAll('[data-mock-jump]').forEach((b) => {
        b.onclick = () => { ui.mockIndex = Number(b.dataset.mockJump); render(); };
      });
      document.querySelectorAll('[data-mock-opt]').forEach((b) => {
        b.onclick = () => {
          const cur = ui.mockQuestions[ui.mockIndex];
          if (!cur) return;
          ui.mockAnswers[cur.id] = Number(b.dataset.mockOpt);
          render();
        };
      });
      const btnMockP = document.getElementById('btn-mock-prev');
      if (btnMockP) btnMockP.onclick = () => { ui.mockIndex = Math.max(0, ui.mockIndex - 1); render(); };
      const btnMockN = document.getElementById('btn-mock-next');
      if (btnMockN) btnMockN.onclick = () => { ui.mockIndex = Math.min(ui.mockQuestions.length - 1, ui.mockIndex + 1); render(); };

      // RC 해설 속 원클릭 단어장 저장
      document.querySelectorAll('[data-quick-save-word]').forEach((b) => {
        b.onclick = () => {
          const w = b.dataset.quickSaveWord;
          const res = window.Store.addCustomWord({ word: w, meaning: 'RC 해설에서 저장한 핵심 단어' });
          toast(res === 'exists' ? `'${w}'을 오늘 복습 큐에 올렸습니다!` : `'${w}'을 내 단어장에 저장했습니다!`);
        };
      });
      document.querySelectorAll('[data-save-wrong-rc]').forEach((b) => {
        b.onclick = () => {
          const qid = b.dataset.saveWrongRc;
          let found = null, part = 'RC';
          if (ui.rcSub === 'grammar') {
            const l = (window.GRAMMAR_LESSONS || []).find((x) => x.id === ui.activeLessonId);
            found = l?.quizzes.find((x) => x.id === qid);
            part = '기초 문법';
          } else if (ui.rcSub === 'part5') {
            found = (window.RC_PART5 || []).find((x) => x.id === qid);
            part = 'RC Part 5';
          } else if (ui.rcSub === 'part6') {
            const p = window.RC_PART6[ui.p6Index];
            found = p?.questions.find((x) => x.id === qid);
            part = 'RC Part 6';
          } else if (ui.rcSub === 'part7') {
            const p = window.RC_PART7[ui.p7Index];
            found = p?.questions.find((x) => x.id === qid);
            part = 'RC Part 7';
          }
          if (found) {
            window.Store.addWrongNote({
              part,
              category: found.category || part,
              question: found.sentence || found.question || ('빈칸 [' + found.num + ']'),
              options: found.options || [],
              answer: found.answer,
              chunked: found.chunked || found.evidence || '',
              translation: found.translation || '',
              reason: found.reason || '',
              wrongReasons: found.wrongReasons || '',
              tag: '문법 헷갈림'
            });
            updateChrome();
            toast('오답노트에 저장했습니다! (오답/AI 탭에서 복습)');
          }
        };
      });
    }

    // LC 탭 이벤트
    if (ui.tab === 'lc') {
      document.querySelectorAll('[data-lcsub]').forEach((b) => {
        b.onclick = () => { TTS.stop(); ui.lcSub = b.dataset.lcsub; render(); };
      });
      const btnStop = document.getElementById('btn-lc-stop');
      if (btnStop) btnStop.onclick = () => TTS.stop();
      document.querySelectorAll('[data-speak-text]').forEach((b) => {
        b.onclick = () => TTS.speak(b.dataset.speakText);
      });

      // Part 1
      const lc1 = (window.LC_PART1 || [])[ui.lc1Index];
      const btnLc1Play = document.getElementById('btn-lc1-playall');
      if (btnLc1Play && lc1) {
        btnLc1Play.onclick = () => {
          const seq = lc1.options.map((t, i) => ({
            text: `${String.fromCharCode(65 + i)}. ${t}`,
            pauseMs: 650
          }));
          TTS.speakSequence(seq);
        };
      }
      const btnLc1Scr = document.getElementById('btn-lc1-script');
      if (btnLc1Scr) btnLc1Scr.onclick = () => { ui.lc1ShowScript = !ui.lc1ShowScript; render(); };
      document.querySelectorAll('[data-lc1opt]').forEach((b) => {
        b.onclick = () => {
          const opt = Number(b.dataset.lc1opt);
          ui.lc1Answer = opt;
          const ok = opt === lc1.answer;
          window.Store.logActivity('lc', 1);
          window.Store.recordStat('listening', ok);
          if (!ok) {
            window.Store.addWrongNote({
              part: 'LC Part 1',
              category: lc1.sceneTag,
              question: `[장면] ${lc1.sceneDesc}`,
              options: lc1.options,
              answer: lc1.answer,
              userAnswer: opt,
              chunked: lc1.keyExpr,
              reason: lc1.explain,
              tag: '발음 못 들음'
            });
          }
          window.Store.save();
          render();
        };
      });
      const btnLc1P = document.getElementById('btn-lc1-prev');
      if (btnLc1P) btnLc1P.onclick = () => { TTS.stop(); ui.lc1Index = Math.max(0, ui.lc1Index - 1); ui.lc1Answer = null; ui.lc1ShowScript = false; render(); };
      const btnLc1N = document.getElementById('btn-lc1-next');
      if (btnLc1N) btnLc1N.onclick = () => { TTS.stop(); ui.lc1Index = (ui.lc1Index + 1) % window.LC_PART1.length; ui.lc1Answer = null; ui.lc1ShowScript = false; render(); };

      // Part 2
      const lc2 = (window.LC_PART2 || [])[ui.lc2Index];
      const btnLc2Play = document.getElementById('btn-lc2-playall');
      if (btnLc2Play && lc2) {
        btnLc2Play.onclick = () => {
          const seq = [
            { text: lc2.question, speaker: 'W', pauseMs: 800 },
            ...lc2.options.map((t, i) => ({ text: `${String.fromCharCode(65 + i)}. ${t}`, speaker: 'M', pauseMs: 600 }))
          ];
          TTS.speakSequence(seq);
        };
      }
      const btnLc2Q = document.getElementById('btn-lc2-playq');
      if (btnLc2Q && lc2) btnLc2Q.onclick = () => TTS.speak(lc2.question, { preferFemale: true });
      const btnLc2H = document.getElementById('btn-lc2-hint');
      if (btnLc2H) btnLc2H.onclick = () => { ui.lc2ShowHint = !ui.lc2ShowHint; render(); };
      const btnLc2S = document.getElementById('btn-lc2-script');
      if (btnLc2S) btnLc2S.onclick = () => { ui.lc2ShowScript = !ui.lc2ShowScript; render(); };
      document.querySelectorAll('[data-lc2opt]').forEach((b) => {
        b.onclick = () => {
          const opt = Number(b.dataset.lc2opt);
          ui.lc2Answer = opt;
          const ok = opt === lc2.answer;
          window.Store.logActivity('lc', 1);
          window.Store.recordStat('listening', ok);
          if (!ok) {
            window.Store.addWrongNote({
              part: 'LC Part 2',
              category: lc2.type,
              question: lc2.question,
              options: lc2.options,
              answer: lc2.answer,
              userAnswer: opt,
              translation: lc2.translation,
              reason: lc2.explain,
              tag: '발음 못 들음'
            });
          }
          window.Store.save();
          render();
        };
      });
      const btnLc2P = document.getElementById('btn-lc2-prev');
      if (btnLc2P) btnLc2P.onclick = () => { TTS.stop(); ui.lc2Index = Math.max(0, ui.lc2Index - 1); ui.lc2Answer = null; ui.lc2ShowHint = false; ui.lc2ShowScript = false; render(); };
      const btnLc2N = document.getElementById('btn-lc2-next');
      if (btnLc2N) btnLc2N.onclick = () => { TTS.stop(); ui.lc2Index = (ui.lc2Index + 1) % window.LC_PART2.length; ui.lc2Answer = null; ui.lc2ShowHint = false; ui.lc2ShowScript = false; render(); };

      // Part 3·4
      document.querySelectorAll('[data-lc34idx]').forEach((b) => {
        b.onclick = () => { TTS.stop(); ui.lc34Index = Number(b.dataset.lc34idx); ui.lc34ShowScript = false; ui.lc34DictationChecked = false; render(); };
      });
      const lc34 = (window.LC_PART34 || [])[ui.lc34Index];
      const btn34Play = document.getElementById('btn-lc34-play');
      if (btn34Play && lc34) {
        btn34Play.onclick = () => {
          TTS.speakSequence(lc34.lines.map((l) => ({ text: l.text, speaker: l.speaker, pauseMs: 500 })));
        };
      }
      const btn34Scr = document.getElementById('btn-lc34-script');
      if (btn34Scr) btn34Scr.onclick = () => { ui.lc34ShowScript = !ui.lc34ShowScript; render(); };
      document.querySelectorAll('[data-dict-key]').forEach((inp) => {
        inp.oninput = (e) => { ui.lc34DictationInputs[inp.dataset.dictKey] = e.target.value; };
      });
      const btnDict = document.getElementById('btn-check-dictation');
      if (btnDict) {
        btnDict.onclick = () => {
          ui.lc34DictationChecked = true;
          window.Store.logActivity('lc', 1);
          window.Store.save();
          render();
        };
      }
      document.querySelectorAll('[data-lc34q]').forEach((b) => {
        b.onclick = () => {
          const qKey = b.dataset.lc34q;
          const opt = Number(b.dataset.lc34opt);
          ui.lc34Answers[qKey] = opt;
          const qIdx = Number(qKey.split('_q_')[1]);
          const q = lc34.questions[qIdx];
          if (q) {
            const ok = opt === q.answer;
            window.Store.logActivity('lc', 1);
            window.Store.recordStat('listening', ok);
            if (!ok) {
              window.Store.addWrongNote({
                part: lc34.part,
                category: lc34.topic,
                question: q.question,
                options: q.options,
                answer: q.answer,
                userAnswer: opt,
                reason: q.reason,
                tag: '발음 못 들음'
              });
            }
            window.Store.save();
          }
          render();
        };
      });

      // 패러프레이징
      document.querySelectorAll('[data-paramode]').forEach((b) => {
        b.onclick = () => { ui.paraMode = b.dataset.paramode; render(); };
      });
      const resetPara = () => { ui.paraRound = null; ensureParaRound(); render(); };
      const btnPR1 = document.getElementById('btn-para-newround');
      if (btnPR1) btnPR1.onclick = resetPara;
      const btnPR2 = document.getElementById('btn-para-newround2');
      if (btnPR2) btnPR2.onclick = resetPara;

      document.querySelectorAll('[data-para-left]').forEach((b) => {
        b.onclick = () => {
          ui.paraLeftSel = b.dataset.paraLeft;
          checkParaMatch();
        };
      });
      document.querySelectorAll('[data-para-right]').forEach((b) => {
        b.onclick = () => {
          ui.paraRightSel = b.dataset.paraRight;
          checkParaMatch();
        };
      });

      document.querySelectorAll('[data-pqopt]').forEach((b) => {
        b.onclick = () => {
          const opt = Number(b.dataset.pqopt);
          ui.paraQuizSel = opt;
          const ok = opt === ui._paraQuizCache.answer;
          window.Store.logActivity('lc', 1);
          window.Store.recordStat('listening', ok);
          window.Store.save();
          render();
        };
      });
      const btnPqN = document.getElementById('btn-pq-next');
      if (btnPqN) {
        btnPqN.onclick = () => {
          ui.paraQuizIdx += 1;
          ui.paraQuizSel = null;
          ui._paraQuizCache = null;
          render();
        };
      }
    }

    // 오답/AI 탭 이벤트
    if (ui.tab === 'ai') {
      document.querySelectorAll('[data-aisub]').forEach((b) => {
        b.onclick = () => { ui.aiSub = b.dataset.aisub; render(); };
      });

      const btnAiSet = document.getElementById('btn-open-ai-settings');
      if (btnAiSet) btnAiSet.onclick = () => openSettingsModal('ai');

      // 채팅 스크롤 맨 아래로
      const msgBox = document.getElementById('chat-messages');
      if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

      const btnClearChat = document.getElementById('btn-clear-chat');
      if (btnClearChat) {
        btnClearChat.onclick = () => {
          if (confirm('AI 대화 기록을 모두 비울까요?')) {
            window.Store.get().chatHistory = [];
            window.Store.save();
            render();
          }
        };
      }

      document.querySelectorAll('[data-quick-prompt]').forEach((b) => {
        b.onclick = () => sendAiMessage(b.dataset.quickPrompt);
      });

      const btnAttach = document.getElementById('btn-attach-img');
      const fileInp = document.getElementById('input-chat-img');
      if (btnAttach && fileInp) {
        btnAttach.onclick = () => fileInp.click();
        fileInp.onchange = async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            toast('사진 압축 중...');
            ui.pendingImage = await window.AITutor.compressImage(f, 1280, 0.78);
            toast(`사진 첨부 완료 (${ui.pendingImage.sizeKB}KB)`);
            render();
          } catch (err) {
            toast(err.message || '사진 처리 실패');
          }
        };
      }
      const btnRmImg = document.getElementById('btn-remove-img');
      if (btnRmImg) btnRmImg.onclick = () => { ui.pendingImage = null; render(); };

      const txtInp = document.getElementById('input-chat-text');
      const btnSend = document.getElementById('btn-send-chat');
      if (btnSend && txtInp) {
        btnSend.onclick = () => sendAiMessage(txtInp.value);
        txtInp.onkeydown = (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendAiMessage(txtInp.value);
          }
        };
      }

      // AI 응답 단어 원클릭 저장
      document.querySelectorAll('[data-save-ai-vocab]').forEach((b) => {
        b.onclick = () => {
          const msg = window.Store.get().chatHistory.find((m) => m.id === b.dataset.saveAiVocab);
          const v = msg?.vocabItems?.[Number(b.dataset.vidx)];
          if (!v) return;
          const res = window.Store.addCustomWord(v);
          toast(res === 'exists' ? `'${v.word}'을 오늘 복습 큐에 올렸습니다!` : `'${v.word}'을 내 단어장에 저장했습니다!`);
        };
      });

      // AI 생성 퀴즈 풀이
      document.querySelectorAll('[data-aiq-msg]').forEach((b) => {
        b.onclick = () => {
          const msgId = b.dataset.aiqMsg;
          const qIdx = Number(b.dataset.aiqIdx);
          const opt = Number(b.dataset.aiqOpt);
          const key = `${msgId}_${qIdx}`;
          ui.aiQuizAnswers[key] = opt;
          const msg = window.Store.get().chatHistory.find((m) => m.id === msgId);
          const q = msg?.quizItems?.[qIdx];
          if (q) {
            const ok = opt === q.answer;
            window.Store.logActivity('quiz', 1);
            window.Store.recordStat('grammar', ok);
            if (!ok) {
              window.Store.addWrongNote({
                part: 'AI 맞춤 문제',
                category: q.category || 'AI 생성',
                question: q.sentence,
                options: q.options,
                answer: q.answer,
                userAnswer: opt,
                chunked: q.chunked,
                translation: q.translation,
                reason: q.reason,
                wrongReasons: q.wrongReasons,
                tag: '문법 헷갈림'
              });
              toast('오답노트에 자동 저장되었습니다!');
            }
            window.Store.save();
          }
          render();
        };
      });

      // 오답노트 이벤트
      document.querySelectorAll('[data-wtag-filter]').forEach((b) => {
        b.onclick = () => { ui.wrongTagFilter = b.dataset.wtagFilter; render(); };
      });
      document.querySelectorAll('[data-change-wtag]').forEach((sel) => {
        sel.onchange = (e) => {
          window.Store.updateWrongNote(sel.dataset.changeWtag, { tag: e.target.value });
          toast('오답 원인 태그가 변경되었습니다.');
        };
      });
      document.querySelectorAll('[data-start-wretry]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.startWretry;
          ui.wrongRetryId = ui.wrongRetryId === id ? null : id;
          ui.wrongRetrySel = null;
          render();
        };
      });
      document.querySelectorAll('[data-wretry-opt]').forEach((b) => {
        b.onclick = () => {
          ui.wrongRetrySel = Number(b.dataset.wretryOpt);
          render();
        };
      });
      document.querySelectorAll('[data-toggle-master]').forEach((b) => {
        b.onclick = () => {
          const note = window.Store.get().wrongNotes.find((n) => n.id === b.dataset.toggleMaster);
          if (!note) return;
          window.Store.updateWrongNote(note.id, { mastered: !note.mastered });
          toast(note.mastered ? '마스터 완료 처리되었습니다! 🎉' : '다시 복습 목록으로 이동했습니다.');
          render();
        };
      });
      document.querySelectorAll('[data-del-wrong]').forEach((b) => {
        b.onclick = () => {
          window.Store.deleteWrongNote(b.dataset.delWrong);
          toast('오답을 삭제했습니다.');
          render();
        };
      });
      document.querySelectorAll('[data-ask-ai-wrong]').forEach((b) => {
        b.onclick = () => {
          const note = window.Store.get().wrongNotes.find((n) => n.id === b.dataset.askAiWrong);
          if (!note) return;
          ui.aiSub = 'chat';
          render();
          const prompt = `제가 틀린 토익 문제인데 노베이스 눈높이로 더 쉽게 설명하고 비슷한 연습문제 2개만 더 내주세요:\n문제: ${note.question}\n보기: ${(note.options || []).join(' / ')}`;
          sendAiMessage(prompt);
        };
      });
    }
  }

  function bindFlashcardSwipe(fcCard, onRight, onLeft) {
    let sx = 0, dx = 0;
    fcCard.addEventListener('touchstart', (e) => {
      sx = e.touches[0].clientX;
      dx = 0;
    }, { passive: true });
    fcCard.addEventListener('touchmove', (e) => {
      dx = e.touches[0].clientX - sx;
      if (Math.abs(dx) > 16) {
        fcCard.style.transform = `translateX(${dx * 0.45}px) rotate(${dx * 0.03}deg)`;
        fcCard.classList.toggle('swipe-right', dx > 45);
        fcCard.classList.toggle('swipe-left', dx < -45);
      }
    }, { passive: true });
    fcCard.addEventListener('touchend', () => {
      fcCard.style.transform = '';
      fcCard.classList.remove('swipe-right', 'swipe-left');
      if (dx > 75) onRight();
      else if (dx < -75) onLeft();
    });
  }

  function handleCoreSRS(wordId, rating) {
    window.Store.reviewVocab(wordId, rating);
    ui.coreFcFlipped = false;
    const nextList = getCoreFilteredList();
    if (ui.coreFilter === 'unlearned') {
      if (ui.coreFcIndex >= nextList.length) ui.coreFcIndex = 0;
    } else {
      ui.coreFcIndex = nextList.length ? (ui.coreFcIndex + 1) % nextList.length : 0;
    }
    toast(rating === 'know' ? '암기 완료! 👍' : rating === 'unsure' ? '내일 다시 복습할게요.' : '오답에 저장했습니다.');
    render();
  }

  function handleSRS(wordId, rating) {
    window.Store.reviewVocab(wordId, rating);
    ui.fcFlipped = false;
    const nextList = getFilteredVocab();
    if (ui.vocabFilter === 'due' || ui.vocabFilter === 'unlearned') {
      if (ui.fcIndex >= nextList.length) ui.fcIndex = 0;
    } else {
      ui.fcIndex = nextList.length ? (ui.fcIndex + 1) % nextList.length : 0;
    }
    toast(rating === 'know' ? '암기 간격이 늘어났습니다! 👍' : rating === 'unsure' ? '내일 다시 복습할게요.' : '틀린 단어에 저장! 오늘 다시 나와요.');
    render();
  }

  function checkParaMatch() {
    if (!ui.paraLeftSel || !ui.paraRightSel) {
      render();
      return;
    }
    if (ui.paraLeftSel === ui.paraRightSel) {
      ui.paraMatchedIds.push(ui.paraLeftSel);
      ui.paraLeftSel = null;
      ui.paraRightSel = null;
      window.Store.logActivity('lc', 1);
      window.Store.recordStat('listening', true);
      window.Store.save();
      render();
    } else {
      ui.paraWrongFlash = { left: ui.paraLeftSel, right: ui.paraRightSel };
      render();
      setTimeout(() => {
        ui.paraWrongFlash = null;
        ui.paraLeftSel = null;
        ui.paraRightSel = null;
        render();
      }, 450);
    }
  }

  function toggleTimer() {
    if (ui.timerRunning) {
      stopTimer();
      render();
      return;
    }
    ui.timerRunning = true;
    ui.timerInterval = setInterval(() => {
      ui.timerSec = Math.max(0, ui.timerSec - 1);
      const el = document.getElementById('rc-timer-display');
      if (el) {
        el.textContent = formatTimer(ui.timerSec);
        el.classList.toggle('urgent', ui.timerSec <= 30);
      }
      if (ui.timerSec === 0) {
        stopTimer();
        toast('⏰ 제한 시간이 종료되었습니다!');
        render();
      }
    }, 1000);
    render();
  }

  function stopTimer() {
    ui.timerRunning = false;
    if (ui.timerInterval) {
      clearInterval(ui.timerInterval);
      ui.timerInterval = null;
    }
  }

  async function sendAiMessage(text) {
    const clean = (text || '').trim();
    if (!clean && !ui.pendingImage) return;
    if (ui.aiLoading) return;

    const s = window.Store.get();
    const userMsg = {
      id: 'm_' + Date.now(),
      role: 'user',
      text: clean || '📷 첨부한 문제 사진을 노베이스 기준으로 해설해 주세요.',
      rawText: clean || '첨부한 문제 사진을 해설해 주세요.',
      imageDataUrl: ui.pendingImage?.dataUrl
    };
    const imgToSend = ui.pendingImage;
    ui.pendingImage = null;
    s.chatHistory.push(userMsg);
    ui.aiLoading = true;
    ui.aiStatusMsg = 'AI 튜터 연결 중...';
    window.Store.save();
    render();

    try {
      const res = await window.AITutor.sendMessage(
        s.chatHistory.slice(0, -1),
        clean,
        imgToSend,
        (st) => {
          ui.aiStatusMsg = st;
          render();
        }
      );
      s.chatHistory.push({
        id: 'm_' + Date.now() + '_a',
        role: 'assistant',
        text: res.displayText || '아래 생성된 문제를 바로 풀어보세요!',
        rawText: res.rawText,
        vocabItems: res.vocabItems,
        quizItems: res.quizItems,
        modelUsed: res.modelUsed,
        switched: res.switched
      });
      if (s.chatHistory.length > 40) s.chatHistory = s.chatHistory.slice(-40);
      window.Store.save();
    } catch (err) {
      s.chatHistory.push({
        id: 'm_' + Date.now() + '_e',
        role: 'assistant',
        text: `⚠️ 오류가 발생했습니다:\n${err.message}\n\n[해결 팁] 우측 상단 ⚙️ 설정에서 API 키와 모델을 확인하거나 '빠른 응답 모드'를 켜보세요.`
      });
    } finally {
      ui.aiLoading = false;
      ui.aiStatusMsg = '';
      render();
    }
  }

  // =========================================================================
  // 바텀 시트 모달 시스템 (설정 / 단어 추가 / 10문항 레벨 진단)
  // =========================================================================
  function openModal(title, bodyHtml, onBind) {
    const back = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!back || !titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    back.classList.add('open');
    if (typeof onBind === 'function') onBind(bodyEl);
  }

  function closeModal() {
    const back = document.getElementById('modal-backdrop');
    if (back) back.classList.remove('open');
  }

  // 1) 10문항 초간단 레벨 진단 모달
  function openDiagnosticModal() {
    ui.diagStep = 0;
    ui.diagAnswers = {};
    renderDiagStep();
  }

  function renderDiagStep() {
    const quiz = window.DIAGNOSTIC_QUIZ || [];
    if (ui.diagStep < quiz.length) {
      const q = quiz[ui.diagStep];
      openModal(
        `🧭 노베이스 레벨 진단 (${ui.diagStep + 1}/${quiz.length})`,
        `
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${((ui.diagStep + 1) / quiz.length) * 100}%"></div>
          </div>
          <span class="tag" style="margin-bottom:8px;">영역: ${esc(q.skill)}</span>
          <div class="quiz-sentence">${esc(q.sentence)}</div>
          ${q.options
            .map(
              (opt, idx) => `
                <button class="option-btn" data-diag-opt="${idx}">
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `
            )
            .join('')}
          <div style="text-align:right;margin-top:8px;">
            <button class="btn btn-outline btn-sm" id="btn-diag-skip">모르겠어요 (건너뛰기)</button>
          </div>
        `,
        (box) => {
          box.querySelectorAll('[data-diag-opt]').forEach((b) => {
            b.onclick = () => {
              ui.diagAnswers[q.id] = Number(b.dataset.diagOpt);
              ui.diagStep += 1;
              renderDiagStep();
            };
          });
          box.querySelector('#btn-diag-skip').onclick = () => {
            ui.diagAnswers[q.id] = -1;
            ui.diagStep += 1;
            renderDiagStep();
          };
        }
      );
    } else {
      let score = 0;
      const weakSet = new Set();
      quiz.forEach((q) => {
        if (ui.diagAnswers[q.id] === q.answer) score += 1;
        else weakSet.add(q.skill);
      });
      const levelLabel =
        score <= 3 ? '완전 노베이스 (기초 1강 + 500 기초 단어 추천)' :
        score <= 6 ? '기초 다지기 (문법 5~8강 + 600 핵심 단어 추천)' :
        score <= 8 ? '중급 도약 (Part 5·6 실전 + 패러프레이징 집중)' :
        '800+ 도전 가능 (고득점 어휘 + 시간 단축 훈련)';
      const weakSkills = Array.from(weakSet);

      const s = window.Store.get();
      s.profile.onboardingDone = true;
      s.profile.diagnosticResult = { score, levelLabel, weakSkills, date: window.Store.todayStr() };
      window.Store.save();

      openModal(
        '🎉 레벨 진단 결과',
        `
          <div style="text-align:center;padding:12px 0;">
            <div style="font-size:38px;font-weight:900;color:var(--accent);">${score} / ${quiz.length}점</div>
            <div style="font-weight:700;font-size:15.5px;margin-top:6px;">${esc(levelLabel)}</div>
          </div>
          <div class="explain-box" style="margin-bottom:14px;">
            <b>🎯 우선 보강 추천 영역:</b> ${esc(weakSkills.join(', ') || '모든 기초 영역이 탄탄합니다!')}
          </div>
          <button class="btn btn-primary btn-block" id="btn-diag-finish">학습 시작하기</button>
        `,
        (box) => {
          box.querySelector('#btn-diag-finish').onclick = () => {
            closeModal();
            render();
          };
        }
      );
    }
  }


  // 4) 토익 점수 환산기 & 목표 로드맵 모달
  function estimateToeicScaled(correct, isLC) {
    const c = Math.max(0, Math.min(100, Number(correct) || 0));
    let raw;
    if (isLC) {
      if (c >= 93) raw = 495;
      else if (c <= 6) raw = 5;
      else raw = Math.round(((c - 6) / 87) * 490 + 5);
    } else {
      if (c >= 97) raw = 495;
      else if (c <= 10) raw = 5;
      else raw = Math.round(((c - 10) / 87) * 490 + 5);
    }
    return Math.min(495, Math.max(5, Math.round(raw / 5) * 5));
  }

  function openScoreCalcModal() {
    const s = window.Store.get();
    let lcCnt = 65;
    let rcCnt = 58;
    const g1 = s.profile.step1Goal || 600;
    const g2 = s.profile.finalGoal || 800;

    const getGoalHtml = (total) => {
      const diff1 = g1 - total;
      const diff2 = g2 - total;
      return `
        <div style="font-size:13.5px;margin-bottom:6px;">
          • 1단계 ${g1}점: <b>${diff1 <= 0 ? '🎉 달성!' : `${diff1}점 부족 (약 ${Math.ceil(diff1 / 5)}문제 추가 정답 필요)`}</b>
        </div>
        <div style="font-size:13.5px;margin-bottom:10px;">
          • 최종 ${g2}점: <b>${diff2 <= 0 ? '🎉 달성!' : `${diff2}점 부족 (약 ${Math.ceil(diff2 / 5)}문제 추가 정답 필요)`}</b>
        </div>
      `;
    };

    const lcInit = estimateToeicScaled(lcCnt, true);
    const rcInit = estimateToeicScaled(rcCnt, false);
    const totInit = lcInit + rcInit;

    openModal(
      '🧮 토익 점수 환산기 & 목표 분석',
      `
        <div class="score-calc-big">
          <div style="font-size:12.5px;opacity:0.9;">예상 환산 총점 (참고용 표준 환산표 기준)</div>
          <div id="calc-total" style="font-size:38px;font-weight:900;line-height:1.15;margin:4px 0;">${totInit}점</div>
          <div id="calc-sub" style="font-size:13.5px;opacity:0.92;">LC ${lcInit}점 (${lcCnt}/100개) + RC ${rcInit}점 (${rcCnt}/100개)</div>
        </div>
        <div class="card" style="padding:12px;">
          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:700;margin-bottom:4px;">
              <span>🎧 LC 맞힌 개수</span>
              <span id="calc-lc-lbl" style="color:var(--accent);">${lcCnt} / 100개 → ${lcInit}점</span>
            </div>
            <input type="range" id="rng-lc" min="0" max="100" value="${lcCnt}" style="width:100%;padding:0;border:none;background:transparent;" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:700;margin-bottom:4px;">
              <span>✍️ RC 맞힌 개수</span>
              <span id="calc-rc-lbl" style="color:var(--accent);">${rcCnt} / 100개 → ${rcInit}점</span>
            </div>
            <input type="range" id="rng-rc" min="0" max="100" value="${rcCnt}" style="width:100%;padding:0;border:none;background:transparent;" />
          </div>
        </div>
        <div class="card" style="padding:12px;margin-bottom:0;">
          <div style="font-weight:800;font-size:14px;margin-bottom:8px;">🎯 내 목표(${g1} → ${g2}점) 대비 분석</div>
          <div id="calc-goal-box">${getGoalHtml(totInit)}</div>
          <div class="explain-box" style="margin-top:0;">
            <b>📌 점수대별 현실 합격 컷 가이드</b><br/>
            • <b>600점 컷:</b> LC 65개(335점) + RC 58개(270점) = 약 605점<br/>
            • <b>700점 컷:</b> LC 75개(390점) + RC 67개(325점) = 약 715점<br/>
            • <b>800점 컷:</b> LC 84개(445점) + RC 76개(375점) = 약 820점<br/>
            <span class="subtext">※ LC가 RC보다 점수가 빠르게 오르므로 LC 400+를 먼저 확보하는 게 가장 유리합니다!</span>
          </div>
        </div>
      `,
      (box) => {
        const rLc = box.querySelector('#rng-lc');
        const rRc = box.querySelector('#rng-rc');
        const update = () => {
          lcCnt = Number(rLc.value);
          rcCnt = Number(rRc.value);
          const ls = estimateToeicScaled(lcCnt, true);
          const rs = estimateToeicScaled(rcCnt, false);
          const tot = ls + rs;
          box.querySelector('#calc-total').textContent = `${tot}점`;
          box.querySelector('#calc-sub').textContent = `LC ${ls}점 (${lcCnt}/100개) + RC ${rs}점 (${rcCnt}/100개)`;
          box.querySelector('#calc-lc-lbl').textContent = `${lcCnt} / 100개 → ${ls}점`;
          box.querySelector('#calc-rc-lbl').textContent = `${rcCnt} / 100개 → ${rs}점`;
          box.querySelector('#calc-goal-box').innerHTML = getGoalHtml(tot);
        };
        rLc.oninput = update;
        rRc.oninput = update;
      }
    );
  }

  // 2) 단어 직접 추가 & CSV/텍스트 일괄 추가 모달
  function openAddVocabModal() {
    openModal(
      '➕ 단어 추가 / 일괄 등록',
      `
        <div class="card" style="padding:12px;margin-bottom:12px;">
          <div style="font-weight:700;margin-bottom:8px;">1개씩 추가하기</div>
          <div class="grid-2">
            <div class="form-group"><label>영단어 *</label><input id="av-word" placeholder="예: mandatory" /></div>
            <div class="form-group"><label>품사</label><input id="av-pos" placeholder="예: 형용사" /></div>
          </div>
          <div class="form-group"><label>뜻 *</label><input id="av-meaning" placeholder="예: 의무적인, 필수의" /></div>
          <div class="form-group"><label>예문 (선택)</label><input id="av-ex" placeholder="예: Attendance is mandatory." /></div>
          <div class="form-group"><label>예문 해석 (선택)</label><input id="av-exko" placeholder="예: 참석은 의무입니다." /></div>
          <button class="btn btn-primary btn-block btn-sm" id="btn-av-save">단어장에 추가</button>
        </div>
        <div class="card" style="padding:12px;margin-bottom:0;">
          <div style="font-weight:700;margin-bottom:6px;">CSV / 텍스트 일괄 추가</div>
          <p class="subtext" style="margin:0 0 8px;">한 줄에 하나씩 <b>영단어,뜻,품사,예문</b> 형식으로 붙여넣으세요 (품사·예문 생략 가능).</p>
          <textarea id="av-bulk" rows="5" placeholder="submit,제출하다,동사,Submit the form.&#10;postpone,연기하다,동사&#10;invoice,청구서"></textarea>
          <button class="btn btn-soft btn-block btn-sm" id="btn-av-bulk-save" style="margin-top:8px;">일괄 등록하기</button>
        </div>
      `,
      (box) => {
        box.querySelector('#btn-av-save').onclick = () => {
          const word = box.querySelector('#av-word').value.trim();
          const meaning = box.querySelector('#av-meaning').value.trim();
          if (!word || !meaning) return toast('영단어와 뜻을 입력해 주세요.');
          window.Store.addCustomWord({
            word,
            pos: box.querySelector('#av-pos').value.trim() || '표현',
            meaning,
            example: box.querySelector('#av-ex').value.trim(),
            exampleKo: box.querySelector('#av-exko').value.trim()
          });
          toast(`'${word}' 추가 완료!`);
          closeModal();
          render();
        };
        box.querySelector('#btn-av-bulk-save').onclick = () => {
          const lines = box.querySelector('#av-bulk').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          let added = 0;
          lines.forEach((line) => {
            const parts = line.split(/[,\t]/).map((p) => p.trim());
            if (parts[0] && parts[1]) {
              window.Store.addCustomWord({
                word: parts[0],
                meaning: parts[1],
                pos: parts[2] || '표현',
                example: parts[3] || '',
                exampleKo: parts[4] || ''
              });
              added += 1;
            }
          });
          toast(`${added}개 단어를 일괄 등록했습니다!`);
          closeModal();
          render();
        };
      }
    );
  }

  // 3) 설정 바텀 시트 모달 (목표 / 테마 / AI API / Firebase 동기화 / 1줄 설정 코드 / JSON 백업)
  function openSettingsModal(focusSection) {
    const s = window.Store.get();
    const installed = isStandaloneMode();
    openModal(
      `⚙️ 설정 · 앱 설치 · 동기화 (${APP_VERSION})`,
      `
        <div class="card" style="padding:12px;border:1.5px solid var(--accent);background:var(--accent-soft);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:14.5px;color:var(--accent);">📲 앱 설치 &amp; 자동 업데이트</strong>
            <span class="tag">${installed ? '설치된 앱 실행 중' : '웹 브라우저'} · ${APP_VERSION}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              installed
                ? `<button class="btn btn-outline btn-sm" id="btn-settings-install" style="flex:1;">📱 다른 기기(폰/PC) 설치 방법</button>`
                : `<button class="btn btn-primary btn-sm" id="btn-settings-install" style="flex:1;">📲 이 기기에 앱으로 설치하기</button>`
            }
            <button class="btn btn-outline btn-sm" id="btn-force-update" style="flex:1;">🔄 최신 버전 강제 확인</button>
          </div>
          <div class="subtext" style="margin-top:6px;color:var(--text-sub);">
            GitHub Pages(또는 같은 Netlify 사이트)에 새 버전을 덮어쓰면 앱을 다시 켤 때 자동으로 최신 버전이 반영됩니다.
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <div style="font-weight:800;margin-bottom:10px;">🎯 학습 목표 &amp; 시험 D-Day</div>
          <div class="grid-2">
            <div class="form-group"><label>1단계 목표 점수</label><input type="number" id="st-s1" value="${s.profile.step1Goal}" step="10" min="300" max="990" /></div>
            <div class="form-group"><label>최종 목표 점수</label><input type="number" id="st-final" value="${s.profile.finalGoal}" step="10" min="400" max="990" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>목표 시험일 (미정이면 비움)</label><input type="date" id="st-date" value="${esc(s.profile.examDate)}" /></div>
            <div class="form-group"><label>하루 공부 시간</label><input type="text" id="st-hours" value="${esc(s.profile.dailyHours)}" placeholder="예: 1~2시간" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>일일 목표 단어 수</label><input type="number" id="st-dv" value="${s.profile.dailyVocabTarget}" min="5" max="200" /></div>
            <div class="form-group"><label>일일 목표 문제 수</label><input type="number" id="st-dq" value="${s.profile.dailyQuizTarget}" min="3" max="100" /></div>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <div style="font-weight:800;margin-bottom:10px;">🎨 화면 테마 & 포인트 컬러</div>
          <div class="grid-2">
            <div class="form-group">
              <label>테마 모드</label>
              <select id="st-theme">
                <option value="system" ${s.ui.theme === 'system' ? 'selected' : ''}>시스템 자동</option>
                <option value="light" ${s.ui.theme === 'light' ? 'selected' : ''}>라이트 모드</option>
                <option value="dark" ${s.ui.theme === 'dark' ? 'selected' : ''}>다크 모드</option>
              </select>
            </div>
            <div class="form-group">
              <label>포인트 컬러</label>
              <select id="st-accent">
                <option value="indigo" ${s.ui.accent === 'indigo' ? 'selected' : ''}>인디고 (기본)</option>
                <option value="emerald" ${s.ui.accent === 'emerald' ? 'selected' : ''}>에메랄드 그린</option>
                <option value="sky" ${s.ui.accent === 'sky' ? 'selected' : ''}>스카이 블루</option>
                <option value="coral" ${s.ui.accent === 'coral' ? 'selected' : ''}>코랄 로즈</option>
                <option value="amber" ${s.ui.accent === 'amber' ? 'selected' : ''}>앰버 골드</option>
              </select>
            </div>
          </div>
        </div>

        <div class="card" style="padding:12px;" id="sec-ai-settings">
          <div style="font-weight:800;margin-bottom:10px;">🤖 AI 튜터 API 설정</div>
          <div class="form-group">
            <label>AI 제공자</label>
            <select id="st-provider">
              <option value="gemini" ${s.ai.provider === 'gemini' ? 'selected' : ''}>Google Gemini API (503 자동 모델 우회 지원)</option>
              <option value="openai" ${s.ai.provider === 'openai' ? 'selected' : ''}>OpenAI 호환 API</option>
            </select>
          </div>
          <div id="box-gemini-cfg" style="display:${s.ai.provider === 'openai' ? 'none' : 'block'};">
            <div class="form-group"><label>Gemini API 키</label><input type="password" id="st-gkey" value="${esc(s.ai.geminiKey)}" placeholder="AIza..." /></div>
            <div class="form-group">
              <label>기본 모델 (혼잡/503 시 자동으로 하위 모델 우회)</label>
              <select id="st-gmodel">
                <option value="gemini-2.5-flash" ${s.ai.geminiModel === 'gemini-2.5-flash' ? 'selected' : ''}>gemini-2.5-flash (추천 균형형)</option>
                <option value="gemini-2.5-flash-lite" ${s.ai.geminiModel === 'gemini-2.5-flash-lite' ? 'selected' : ''}>gemini-2.5-flash-lite (초고속)</option>
                <option value="gemini-2.0-flash" ${s.ai.geminiModel === 'gemini-2.0-flash' ? 'selected' : ''}>gemini-2.0-flash (안정형)</option>
              </select>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;margin-bottom:6px;cursor:pointer;">
              <input type="checkbox" id="st-fast" ${s.ai.fastMode ? 'checked' : ''} style="width:auto;" />
              <span>⚡ 빠른 응답 모드 (Flash-Lite 우선 사용)</span>
            </label>
          </div>
          <div id="box-openai-cfg" style="display:${s.ai.provider === 'openai' ? 'block' : 'none'};">
            <div class="form-group"><label>API 키</label><input type="password" id="st-okey" value="${esc(s.ai.openaiKey)}" placeholder="sk-..." /></div>
            <div class="form-group"><label>Base URL</label><input type="text" id="st-ourl" value="${esc(s.ai.openaiBaseUrl)}" placeholder="https://api.openai.com/v1" /></div>
            <div class="form-group"><label>모델명</label><input type="text" id="st-omodel" value="${esc(s.ai.openaiModel)}" placeholder="gpt-4o-mini" /></div>
          </div>
        </div>

        <div class="card" style="padding:12px;" id="sec-sync-settings">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;">
            <span style="font-weight:800;">☁️ PC↔모바일 실시간 동기화</span>
            <button class="btn btn-soft btn-sm" id="btn-force-sync">🔄 지금 동기화</button>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;margin-bottom:10px;cursor:pointer;">
            <input type="checkbox" id="st-sync-on" ${s.sync.enabled ? 'checked' : ''} style="width:auto;" />
            <span>Firebase Firestore 실시간 동기화 켜기</span>
          </label>
          <div class="form-group"><label>나만의 Sync ID (PC와 폰에 동일하게 입력)</label><input type="text" id="st-sync-id" value="${esc(s.sync.syncId)}" placeholder="예: my-toeic-800-secret" /></div>
          <div class="form-group"><label>Firebase Config JSON</label><textarea id="st-fb-cfg" rows="3" placeholder='{"apiKey":"...","authDomain":"...","projectId":"..."}'>${esc(s.sync.firebaseConfig)}</textarea></div>
          <details style="font-size:12.5px;color:var(--text-sub);">
            <summary style="cursor:pointer;font-weight:700;color:var(--accent);">💡 PC↔휴대폰 10초 연동 방법 보기</summary>
            <div style="margin-top:6px;line-height:1.6;">
              1. 기존에 일정관리앱 등에서 쓰던 Firebase 프로젝트의 <b>Config JSON</b>을 그대로 붙여넣고(새로 안 만들어도 됨!), 나만의 <b>Sync ID</b>를 적은 뒤 저장하세요.<br/>
              2. 아래 <b>[📋 내 설정 코드 복사]</b> 버튼을 눌러 카톡으로 폰에 보낸 뒤, 폰 앱 설정에 붙여넣고 적용하면 PC↔폰 학습 기록·단어 진도·오답노트가 실시간 연동됩니다!
            </div>
          </details>
        </div>

        <button class="btn btn-primary btn-block" id="btn-save-settings" style="margin-bottom:12px;">설정 저장 및 적용</button>

        <div class="card" style="padding:12px;">
          <div style="font-weight:800;margin-bottom:6px;">📲 PC↔폰 5초 설정 이동 코드 (1줄 복사/붙여넣기)</div>
          <p class="subtext" style="margin:0 0 8px;">API 키, Firebase 설정, 테마, 목표 점수를 텍스트 1줄로 다른 기기에 옮깁니다.</p>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <button class="btn btn-soft btn-sm" id="btn-copy-cfgcode" style="flex:1;">📋 내 설정 코드 복사</button>
          </div>
          <div style="display:flex;gap:6px;">
            <input type="text" id="inp-cfgcode" placeholder="TZERO1:... 코드 붙여넣기" style="flex:1;" />
            <button class="btn btn-outline btn-sm" id="btn-apply-cfgcode">적용</button>
          </div>
        </div>

        <div class="card" style="padding:12px;margin-bottom:0;">
          <div style="font-weight:800;margin-bottom:8px;">💾 전체 학습 데이터 백업 / 복원 (JSON)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" id="btn-export-json" style="flex:1;">⬇️ JSON 백업 다운로드</button>
            <button class="btn btn-outline btn-sm" id="btn-import-json" style="flex:1;">⬆️ JSON 복원</button>
            <input type="file" id="file-import-json" accept="application/json,.json" style="display:none;" />
          </div>
          <button class="btn btn-outline btn-sm btn-block" id="btn-reset-all" style="margin-top:8px;color:var(--danger);">⚠️ 전체 데이터 초기화</button>
        </div>
      `,
      (box) => {
        const prov = box.querySelector('#st-provider');
        prov.onchange = () => {
          const isOpen = prov.value === 'openai';
          box.querySelector('#box-gemini-cfg').style.display = isOpen ? 'none' : 'block';
          box.querySelector('#box-openai-cfg').style.display = isOpen ? 'block' : 'none';
        };

        box.querySelector('#btn-save-settings').onclick = () => {
          const st = window.Store.get();
          st.profile.step1Goal = Number(box.querySelector('#st-s1').value) || 600;
          st.profile.finalGoal = Number(box.querySelector('#st-final').value) || 800;
          st.profile.examDate = box.querySelector('#st-date').value;
          st.profile.dailyHours = box.querySelector('#st-hours').value.trim() || '1~2시간';
          st.profile.dailyVocabTarget = Math.max(5, Number(box.querySelector('#st-dv').value) || 20);
          st.profile.dailyQuizTarget = Math.max(3, Number(box.querySelector('#st-dq').value) || 10);

          st.ui.theme = box.querySelector('#st-theme').value;
          st.ui.accent = box.querySelector('#st-accent').value;

          st.ai.provider = prov.value;
          st.ai.geminiKey = box.querySelector('#st-gkey').value.trim();
          st.ai.geminiModel = box.querySelector('#st-gmodel').value;
          st.ai.fastMode = box.querySelector('#st-fast').checked;
          st.ai.openaiKey = box.querySelector('#st-okey').value.trim();
          st.ai.openaiBaseUrl = box.querySelector('#st-ourl').value.trim() || 'https://api.openai.com/v1';
          st.ai.openaiModel = box.querySelector('#st-omodel').value.trim() || 'gpt-4o-mini';

          st.sync.enabled = box.querySelector('#st-sync-on').checked;
          st.sync.syncId = box.querySelector('#st-sync-id').value.trim();
          st.sync.firebaseConfig = box.querySelector('#st-fb-cfg').value.trim();

          window.Store.save();
          applyTheme();
          if (st.sync.enabled) {
            window.Store.initFirebaseSync(() => {
              applyTheme();
              render();
            });
          } else {
            window.Store.initFirebaseSync();
          }
          toast('설정이 저장되었습니다!');
          closeModal();
          render();
        };

        box.querySelector('#btn-copy-cfgcode').onclick = async () => {
          const code = window.Store.exportConfigCode();
          try {
            await navigator.clipboard.writeText(code);
            toast('1줄 설정 코드가 클립보드에 복사되었습니다!');
          } catch (_) {
            prompt('아래 설정 코드를 전체 복사하세요:', code);
          }
        };

        box.querySelector('#btn-apply-cfgcode').onclick = () => {
          try {
            window.Store.importConfigCode(box.querySelector('#inp-cfgcode').value);
            applyTheme();
            toast('설정을 성공적으로 불러왔습니다!');
            closeModal();
            render();
          } catch (e) {
            toast(e.message || '설정 코드 적용 실패');
          }
        };

        box.querySelector('#btn-export-json').onclick = () => {
          const blob = new Blob([window.Store.exportFullBackup()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `toeic-zero-backup-${window.Store.todayStr()}.json`;
          a.click();
          URL.revokeObjectURL(url);
          toast('JSON 백업 파일이 다운로드되었습니다.');
        };

        const fileImp = box.querySelector('#file-import-json');
        box.querySelector('#btn-import-json').onclick = () => fileImp.click();
        fileImp.onchange = (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              window.Store.importFullBackup(reader.result);
              applyTheme();
              toast('백업 데이터를 복원했습니다!');
              closeModal();
              render();
            } catch (err) {
              toast(err.message || '복원 실패');
            }
          };
          reader.readAsText(f);
        };

        box.querySelector('#btn-reset-all').onclick = () => {
          if (confirm('정말 모든 학습 기록과 설정을 초기화할까요? (되돌릴 수 없습니다)')) {
            window.Store.resetAll();
            applyTheme();
            toast('모든 데이터가 초기화되었습니다.');
            closeModal();
            render();
          }
        };

        const btnSetInst = box.querySelector('#btn-settings-install');
        if (btnSetInst) {
          btnSetInst.onclick = () => {
            closeModal();
            triggerPwaInstall();
          };
        }
        const btnForceUpd = box.querySelector('#btn-force-update');
        if (btnForceUpd) {
          btnForceUpd.onclick = () => forceCheckAppUpdate();
        }
        const btnForceSync = box.querySelector('#btn-force-sync');
        if (btnForceSync) {
          btnForceSync.onclick = async () => {
            try {
              toast('클라우드 동기화 확인 중...');
              const res = await window.Store.forceSyncNow(() => {
                applyTheme();
                render();
              });
              toast(res === 'pulled' ? '☁️ 최신 클라우드 데이터를 불러왔습니다!' : '☁️ 현재 데이터를 클라우드에 저장했습니다!');
            } catch (err) {
              toast(err.message || '동기화 실패: 설정 저장 후 다시 시도하세요.');
            }
          };
        }

        if (focusSection === 'ai') {
          setTimeout(() => {
            box.querySelector('#sec-ai-settings')?.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        } else if (focusSection === 'sync') {
          setTimeout(() => {
            box.querySelector('#sec-sync-settings')?.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        }
      }
    );
  }

  // =========================================================================
  // 모바일 좌우 스와이프 탭 전환 (가로 스크롤 영역 충돌 완벽 방지)
  // =========================================================================
  function initSwipeNav() {
    let startX = 0, startY = 0, tracking = false;
    const main = document.getElementById('app-main');
    if (!main) return;

    function isInsideHorizontalScroll(el) {
      let node = el;
      while (node && node !== main) {
        if (node.classList && (node.classList.contains('no-swipe') || node.classList.contains('flashcard-stage'))) {
          return true;
        }
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)) return true;
        const style = window.getComputedStyle(node);
        if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 4) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    }

    main.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (isInsideHorizontalScroll(e.target)) {
        tracking = false;
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    main.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const idx = TABS.indexOf(ui.tab);
        if (dx < 0 && idx < TABS.length - 1) setTab(TABS[idx + 1]);
        else if (dx > 0 && idx > 0) setTab(TABS[idx - 1]);
      }
    }, { passive: true });
  }

  // =========================================================================
  // 모바일 가상 키보드 대응 (visualViewport)
  // =========================================================================
  function initVisualViewport() {
    if (!window.visualViewport) return;
    const updateVV = () => {
      const vv = window.visualViewport;
      document.documentElement.style.setProperty('--vv-height', vv.height + 'px');
      const kbOpen = window.innerHeight - vv.height > 140;
      document.body.classList.toggle('keyboard-open', kbOpen);
      if (kbOpen && ui.tab === 'ai' && ui.aiSub === 'chat') {
        const msgBox = document.getElementById('chat-messages');
        if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
      }
    };
    window.visualViewport.addEventListener('resize', updateVV);
    window.visualViewport.addEventListener('scroll', updateVV);
  }

  // =========================================================================
  // PC 키보드 단축키 & 맨 위로 플로팅 버튼 & 초기화
  // =========================================================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (document.getElementById('modal-backdrop')?.classList.contains('open')) return;

      const isCoreFC = ui.tab === 'core' && ui.coreMode === 'flashcard';
      const isVocabFC = ui.tab === 'vocab' && ui.vocabMode === 'flashcard';
      if (!isCoreFC && !isVocabFC) return;

      const list = isCoreFC ? getCoreFilteredList() : getFilteredVocab();
      const idx = isCoreFC ? ui.coreFcIndex : ui.fcIndex;
      const card = list[idx];
      if (!card) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isCoreFC) ui.coreFcFlipped = !ui.coreFcFlipped;
        else ui.fcFlipped = !ui.fcFlipped;
        render();
      } else if (e.key === '1') {
        isCoreFC ? handleCoreSRS(card.id, 'dontknow') : handleSRS(card.id, 'dontknow');
      } else if (e.key === '2') {
        isCoreFC ? handleCoreSRS(card.id, 'unsure') : handleSRS(card.id, 'unsure');
      } else if (e.key === '3') {
        isCoreFC ? handleCoreSRS(card.id, 'know') : handleSRS(card.id, 'know');
      } else if (e.key.toLowerCase() === 's') {
        TTS.speak(card.word.replace(/\(.*?\)/g, ''));
      } else if (e.key.toLowerCase() === 'b') {
        const on = window.Store.toggleBookmark(card.id);
        toast(on ? '⭐ 별표 추가' : '별표 해제');
        render();
      }
    });
  }

  function initScrollTopBtn() {
    const btn = document.getElementById('btn-scroll-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('show', window.scrollY > 360);
    }, { passive: true });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  }


  // =========================================================================
  // PWA 앱 설치 버튼 & 실시간 자동 업데이트 엔진 (v6)
  // =========================================================================
  function isStandaloneMode() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function getActivePrompt() {
    return deferredInstallPrompt || window.__pwaDeferredPrompt || null;
  }

  function updateInstallButtonUI() {
    const btn = document.getElementById('btn-install-pwa');
    if (!btn) return;
    if (isStandaloneMode()) {
      btn.style.display = 'none';
      return;
    }
    const promptObj = getActivePrompt();
    btn.style.display = 'inline-flex';
    btn.classList.toggle('ready', !!promptObj);
    btn.innerHTML = promptObj ? '📲 <span>바로 설치</span>' : '📲 <span>앱 설치</span>';
  }

  async function triggerPwaInstall() {
    const promptObj = getActivePrompt();
    if (promptObj) {
      try {
        promptObj.prompt();
        const choice = await promptObj.userChoice;
        if (choice && choice.outcome === 'accepted') {
          toast('🎉 토익 제로 앱 설치를 시작합니다!');
        }
        deferredInstallPrompt = null;
        window.__pwaDeferredPrompt = null;
        updateInstallButtonUI();
        return;
      } catch (e) {
        console.warn('Install prompt error:', e);
      }
    }
    openInstallGuideModal();
  }

  async function runPwaDiagnostics() {
    const checks = {
      https: window.location.protocol === 'https:' || window.location.hostname === 'localhost',
      sw: !!(window.__pwaDiag?.swOk || (navigator.serviceWorker && navigator.serviceWorker.controller)),
      swErr: window.__pwaDiag?.swErr || '',
      manifest: false,
      icon192: false,
      icon512: false
    };
    try {
      const rm = await fetch('./manifest.json', { cache: 'no-cache' });
      checks.manifest = rm.ok;
    } catch (_) {}
    try {
      const r1 = await fetch('./icons/icon-192.png', { cache: 'no-cache' });
      checks.icon192 = r1.ok;
    } catch (_) {}
    try {
      const r2 = await fetch('./icons/icon-512.png', { cache: 'no-cache' });
      checks.icon512 = r2.ok;
    } catch (_) {}
    return checks;
  }

  function openInstallGuideModal() {
    const ua = navigator.userAgent || '';
    const isKakao = /KAKAOTALK/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isInstalled = isStandaloneMode();
    const curUrl = window.location.href;

    let guideHtml = '';
    if (isKakao) {
      guideHtml = `
        <div class="explain-box" style="border-left-color:var(--danger);margin-top:0;margin-bottom:12px;">
          <strong>⚠️ 카카오톡 내부 브라우저에서는 앱 설치가 차단됩니다!</strong>
          <div style="margin-top:6px;">
            1. 화면 우측 하단 <b>⋮</b> 버튼 → <b>다른 브라우저로 열기 (Chrome / 삼성 인터넷)</b>를 눌러주세요.<br/>
            2. 열린 브라우저 상단의 <b>📲 바로 설치</b> 버튼을 누르면 즉시 앱으로 설치됩니다.
          </div>
        </div>
      `;
    } else if (isInstalled) {
      guideHtml = `
        <div class="explain-box" style="border-left-color:var(--success);margin-top:0;margin-bottom:12px;">
          <strong>✅ 이미 이 기기에 앱으로 설치되어 실행 중입니다! (${APP_VERSION})</strong>
          <div style="margin-top:6px;">
            다른 기기(휴대폰 또는 PC)에도 설치하려면 아래 <b>[주소 복사]</b> 버튼을 눌러 카톡으로 보낸 뒤 크롬/사파리에서 열어 <b>📲 바로 설치</b>를 누르세요.
          </div>
        </div>
      `;
    } else if (isIOS) {
      guideHtml = `
        <div class="explain-box" style="margin-top:0;margin-bottom:12px;">
          <strong>📱 아이폰 / 아이패드 (Safari) 설치 방법</strong>
          <div style="margin-top:6px;">
            1. Safari 하단 가운데 <b>공유 버튼 (□↑)</b>을 누릅니다.<br/>
            2. 아래로 내려 <b>홈 화면에 추가</b> → 우측 상단 <b>추가</b>를 누르세요.
          </div>
        </div>
      `;
    } else if (isAndroid) {
      guideHtml = `
        <div class="explain-box" style="margin-top:0;margin-bottom:12px;">
          <strong>📱 안드로이드 (Chrome / 삼성 인터넷) 설치 안내</strong>
          <div style="margin-top:6px;">
            • <b>시크릿 탭</b>에서는 앱 설치가 차단됩니다. 일반 탭으로 열어 주세요.<br/>
            • <b>Chrome:</b> 우측 상단 <b>⋮</b> → <b>홈 화면에 추가 → 설치</b><br/>
            • <b>삼성 인터넷:</b> 주소창 오른쪽 <b>설치(↓)</b> 아이콘 클릭
          </div>
        </div>
      `;
    } else {
      guideHtml = `
        <div class="explain-box" style="margin-top:0;margin-bottom:12px;">
          <strong>💻 PC에서 '바로 설치' 팝업이 안 뜰 때 확인 사항</strong>
          <div style="margin-top:6px;">
            1. <b>시크릿 모드(Ctrl+Shift+N)</b>에서는 브라우저가 앱 설치 팝업을 차단합니다. <b>일반 크롬 창</b>(구글 로그인 없는 로컬 프로필 가능)에서 열어 주세요.<br/>
            2. 이미 설치된 경우 팝업이 안 뜹니다. 주소창 오른쪽에 <b>앱에서 열기</b> 아이콘이 있는지 확인하세요.<br/>
            3. 일반 창에서도 팝업이 안 뜨면 주소창 오른쪽 끝 <b>설치(모니터+화살표)</b> 아이콘을 클릭하거나, <b>⋮ → 전송, 저장 및 공유 → 앱으로 페이지 설치</b>를 누르세요.
          </div>
        </div>
      `;
    }

    openModal(
      `📲 PC · 휴대폰 앱 설치 안내 (${APP_VERSION})`,
      `
        ${guideHtml}
        <div class="card" style="padding:11px 12px;margin-bottom:10px;">
          <div style="font-weight:700;font-size:13px;margin-bottom:6px;">🔍 PWA 설치 조건 실시간 점검</div>
          <div id="pwa-diag-box" class="subtext">점검 중...</div>
        </div>
        <div class="card" style="padding:12px;margin-bottom:10px;">
          <div style="font-weight:700;font-size:13.5px;margin-bottom:6px;">🔗 현재 앱 주소 (휴대폰으로 보내기)</div>
          <div style="display:flex;gap:6px;">
            <input type="text" id="inp-cur-url" value="${esc(curUrl)}" readonly style="flex:1;font-size:13px;" />
            <button class="btn btn-primary btn-sm" id="btn-copy-app-url">복사</button>
          </div>
        </div>
        <div class="subtext">
          💡 <b>업데이트 자동 반영:</b> GitHub 저장소에 새 버전 파일을 덮어쓰면 1~2분 뒤 PC·휴대폰 앱을 다시 켤 때 자동으로 최신 버전이 반영됩니다.
        </div>
      `,
      (box) => {
        const btnCopy = box.querySelector('#btn-copy-app-url');
        if (btnCopy) {
          btnCopy.onclick = async () => {
            try {
              await navigator.clipboard.writeText(curUrl);
              toast('앱 주소가 복사되었습니다! 카톡으로 폰에 보내세요.');
            } catch (_) {
              const inp = box.querySelector('#inp-cur-url');
              inp?.select();
              document.execCommand?.('copy');
              toast('주소를 복사했습니다.');
            }
          };
        }
        runPwaDiagnostics().then((d) => {
          const el = box.querySelector('#pwa-diag-box');
          if (!el) return;
          const ok = (b) => (b ? '✅ 정상' : '❌ 누락/차단');
          let warn = '';
          if (!d.icon192 || !d.icon512) {
            warn = `<div style="color:var(--danger);margin-top:6px;font-weight:700;">⚠️ icons 폴더의 아이콘 파일이 서버에 없습니다! GitHub 저장소에 icons 폴더를 포함해 다시 업로드해 주세요.</div>`;
          } else if (!d.sw) {
            warn = `<div style="color:var(--danger);margin-top:6px;font-weight:700;">⚠️ 서비스 워커 등록 실패${d.swErr ? ': ' + esc(d.swErr) : ''}. 시크릿 모드인지 확인하거나 새로고침해 주세요.</div>`;
          } else if (!getActivePrompt() && !isInstalled) {
            warn = `<div style="color:var(--accent);margin-top:6px;font-weight:600;">✅ 설치 조건은 모두 정상입니다! 시크릿 모드가 아닌 일반 창에서 새로고침하면 바로 설치 팝업이 활성화됩니다.</div>`;
          }
          el.innerHTML = `
            <div>• HTTPS 보안 주소: ${ok(d.https)}</div>
            <div>• manifest.json: ${ok(d.manifest)}</div>
            <div>• 앱 아이콘(192/512): ${ok(d.icon192 && d.icon512)}</div>
            <div>• 서비스 워커(sw.js): ${ok(d.sw)}</div>
            ${warn}
          `;
        });
      }
    );
  }

  function showUpdateBanner(reg) {
    const banner = document.getElementById('update-banner');
    const btn = document.getElementById('btn-apply-update');
    if (banner) banner.style.display = 'flex';
    if (btn) {
      btn.onclick = () => {
        if (reg && reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else {
          window.location.reload();
        }
      };
    }
  }

  async function forceCheckAppUpdate() {
    toast('🔄 최신 버전 확인 및 캐시 정리 중...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      sessionStorage.setItem('tzero_just_updated', '1');
      setTimeout(() => window.location.reload(), 350);
    } catch (e) {
      window.location.reload();
    }
  }

  function wireSwRegistration(reg) {
    if (!reg) return;
    swRegistration = reg;
    if (reg.waiting) {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      showUpdateBanner(reg);
    }
    reg.addEventListener('updatefound', () => {
      const newWorker = reg.installing;
      if (!newWorker) return;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          newWorker.postMessage({ type: 'SKIP_WAITING' });
          showUpdateBanner(reg);
        }
      });
    });
    reg.update().catch(() => {});
  }

  function initPwaAndAutoUpdate() {
    // <head>에서 미리 잡아둔 beforeinstallprompt 회수
    if (window.__pwaDeferredPrompt) {
      deferredInstallPrompt = window.__pwaDeferredPrompt;
    }
    window.__onPwaPromptReady = (e) => {
      deferredInstallPrompt = e;
      updateInstallButtonUI();
    };

    const btnInstall = document.getElementById('btn-install-pwa');
    if (btnInstall) btnInstall.onclick = triggerPwaInstall;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      window.__pwaDeferredPrompt = e;
      updateInstallButtonUI();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      window.__pwaDeferredPrompt = null;
      updateInstallButtonUI();
      toast('🎉 토익 제로 앱이 설치되었습니다!');
    });

    updateInstallButtonUI();

    if (sessionStorage.getItem('tzero_just_updated') === '1') {
      sessionStorage.removeItem('tzero_just_updated');
      setTimeout(() => toast(`✨ 토익 제로 ${APP_VERSION} 최신 버전이 반영되었습니다!`), 400);
    }

    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swRefreshing) return;
      swRefreshing = true;
      sessionStorage.setItem('tzero_just_updated', '1');
      window.location.reload();
    });

    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'SW_UPDATED') {
        if (!swRefreshing && event.data.version && event.data.version !== APP_VERSION) {
          swRefreshing = true;
          sessionStorage.setItem('tzero_just_updated', '1');
          window.location.reload();
        }
      }
    });

    if (window.__pwaSwReg) {
      wireSwRegistration(window.__pwaSwReg);
    } else {
      window.__onPwaSwReady = (reg) => wireSwRegistration(reg);
    }

    const checkUpdate = () => {
      if (swRegistration) swRegistration.update().catch(() => {});
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkUpdate();
    });
    window.addEventListener('focus', checkUpdate);
    setInterval(checkUpdate, 15 * 60 * 1000);
  }

  function init() {
    applyTheme();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.onclick = () => setTab(btn.dataset.tab);
    });

    const btnSettings = document.getElementById('btn-open-settings');
    if (btnSettings) btnSettings.onclick = () => openSettingsModal();

    const syncPill = document.getElementById('sync-pill');
    if (syncPill) syncPill.onclick = () => openSettingsModal('sync');

    const btnThemeQuick = document.getElementById('btn-quick-theme');
    if (btnThemeQuick) {
      btnThemeQuick.onclick = () => {
        const s = window.Store.get();
        const cur = document.documentElement.getAttribute('data-theme');
        s.ui.theme = cur === 'dark' ? 'light' : 'dark';
        window.Store.save();
        applyTheme();
      };
    }

    const back = document.getElementById('modal-backdrop');
    if (back) {
      back.onclick = (e) => {
        if (e.target === back) closeModal();
      };
    }
    const btnCloseModal = document.getElementById('btn-close-modal');
    if (btnCloseModal) btnCloseModal.onclick = closeModal;

    window.Store.onSyncChange((st) => {
      const pill = document.getElementById('sync-pill');
      const txt = document.getElementById('sync-pill-text');
      if (!pill || !txt) return;
      pill.className = 'sync-pill ' + st.status;
      txt.textContent = st.message;
    });

    if (window.Store.get().sync.enabled) {
      window.Store.initFirebaseSync(() => {
        applyTheme();
        render();
      });
    }

    initSwipeNav();
    initVisualViewport();
    initKeyboardShortcuts();
    initScrollTopBtn();
    render();

    initPwaAndAutoUpdate();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
