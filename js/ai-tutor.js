// AI 1:1 토익 튜터 (Gemini API + 503/429 자동 모델 우회 + OpenAI 호환 API + 이미지 자동 압축 + 문제/단어 파싱)
(function () {
  const SYSTEM_PROMPT = `당신은 토익 완전 노베이스(기초 문법·어휘부터 시작하는 학습자)를 위한 친절하고 명쾌한 1:1 토익 전문 한국어 튜터입니다.

[절대 준수 규칙]
1. 답변이나 해설에 LaTeX 문법(달러 기호 $, 역슬래시, 중괄호 수식 등)을 절대 사용하지 말고 읽기 쉬운 일반 텍스트로만 작성하세요.
2. 사용자가 영어 문장이나 문제집 사진을 올리면 반드시 아래 순서로 노베이스 눈높이에서 쉽게 해설하세요:
   - [끊어 읽기] 주어[S], 동사[V], 목적어[O], 보어[C] 표시와 슬래시(/)로 끊어 읽기
   - [직독직해] 앞에서부터 순서대로 자연스러운 한국어 해석
   - [핵심 문법/정답 근거] 왜 이것이 정답인지 중학생도 이해할 수 있게 핵심 공식 1~2줄
   - [오답 소거법] 나머지 보기가 왜 틀렸는지 각각 짧고 명확하게
3. 설명에 중요한 토익 단어가 있다면 답변 맨 끝에 아래 형식의 JSON 블록을 최대 4개까지 추가하세요 (사용자가 버튼 한 번으로 단어장에 저장합니다):
<VOCAB_JSON>
[{"word":"despite","pos":"전치사","meaning":"~에도 불구하고","example":"Despite the rain, we went out.","exampleKo":"비에도 불구하고 우리는 나갔다."}]
</VOCAB_JSON>
4. 사용자가 "문제 만들어줘", "Part 5 문제 5개 내줘", "전치사 vs 접속사 연습문제"처럼 토익 문제 생성을 요청하면, 짧은 인사말 뒤에 반드시 아래 형식의 JSON 블록으로 문제를 출력하세요 (앱이 자동으로 풀 수 있는 퀴즈 카드로 변환합니다):
<QUIZ_JSON>
[
  {
    "category": "전치사·접속사",
    "sentence": "_____ the delay, the project finished on time.",
    "options": ["Although", "Despite", "Because", "While"],
    "answer": 1,
    "chunked": "Despite the delay, / [S] the project / [V] finished / on time.",
    "translation": "지연에도 불구하고 / 그 프로젝트는 / 끝났다 / 제때에.",
    "reason": "빈칸 뒤에 동사 없이 명사구(the delay)만 있으므로 전치사 Despite가 정답입니다.",
    "wrongReasons": "A,C,D) 모두 접속사로 뒤에 주어+동사가 필요합니다."
  }
]
</QUIZ_JSON>
- answer는 0(A), 1(B), 2(C), 3(D) 숫자 인덱스여야 합니다.
- JSON 문법 오류(후행 쉼표 등)가 없도록 유효한 JSON 배열만 출력하세요.`;

  // 이미지 자동 압축 (모바일 고용량 사진 -> 1280px JPEG 경량화)
  function compressImage(file, maxDim = 1280, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('이미지 디코딩에 실패했습니다.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          const base64 = dataUrl.split(',')[1];
          resolve({
            dataUrl,
            base64,
            mimeType: 'image/jpeg',
            width: w,
            height: h,
            sizeKB: Math.round((base64.length * 3) / 4 / 1024)
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getGeminiFallbackChain(preferred, fastMode) {
    const baseList = fastMode
      ? ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']
      : [preferred || 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    const seen = new Set();
    return baseList.filter((m) => {
      const clean = (m || '').trim();
      if (!clean || seen.has(clean)) return false;
      seen.add(clean);
      return true;
    });
  }

  async function callGemini(aiCfg, history, userText, imageObj, onStatus) {
    const apiKey = (aiCfg.geminiKey || '').trim();
    if (!apiKey) {
      throw new Error('설정에서 Gemini API 키를 먼저 입력해 주세요.');
    }

    const models = getGeminiFallbackChain(aiCfg.geminiModel, aiCfg.fastMode);
    const contents = [];

    // 최근 대화 최대 8개 포함
    const recent = (history || []).slice(-8);
    recent.forEach((msg) => {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.rawText || msg.text || '' }]
      });
    });

    const userParts = [];
    if (imageObj && imageObj.base64) {
      userParts.push({
        inline_data: {
          mime_type: imageObj.mimeType || 'image/jpeg',
          data: imageObj.base64
        }
      });
    }
    userParts.push({
      text: userText || '이 사진 속 토익 문제를 노베이스 눈높이에서 끊어 읽기, 직독직해, 정답 근거, 오답 소거법으로 쉽게 해설해 주세요.'
    });
    contents.push({ role: 'user', parts: userParts });

    const body = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048
      }
    };

    let lastError = null;
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      if (typeof onStatus === 'function') {
        onStatus(i === 0 ? `${model} 응답 생성 중...` : `서버 혼잡 감지 → ${model} 모델로 자동 우회 중...`);
      }
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
          if (!text) throw new Error('빈 응답이 반환되었습니다.');
          return { text, modelUsed: model, switched: i > 0 };
        }
        const errMsg = data?.error?.message || `HTTP ${res.status}`;
        const isRetryable = [429, 500, 502, 503, 504, 404].includes(res.status) || /overloaded|high demand|quota|unavailable|not found/i.test(errMsg);
        lastError = new Error(`[${model}] ${errMsg}`);
        if (!isRetryable) {
          throw lastError;
        }
      } catch (err) {
        lastError = err;
        if (i === models.length - 1) throw err;
      }
    }
    throw lastError || new Error('Gemini API 호출에 실패했습니다.');
  }

  async function callOpenAI(aiCfg, history, userText, imageObj, onStatus) {
    const apiKey = (aiCfg.openaiKey || '').trim();
    if (!apiKey) {
      throw new Error('설정에서 OpenAI 호환 API 키를 먼저 입력해 주세요.');
    }
    const baseUrl = (aiCfg.openaiBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const model = (aiCfg.openaiModel || 'gpt-4o-mini').trim();
    if (typeof onStatus === 'function') onStatus(`${model} 응답 생성 중...`);

    const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
    const recent = (history || []).slice(-8);
    recent.forEach((msg) => {
      messages.push({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.rawText || msg.text || ''
      });
    });

    if (imageObj && imageObj.dataUrl) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: userText || '이 사진 속 토익 문제를 노베이스 기준으로 쉽게 해설해 주세요.' },
          { type: 'image_url', image_url: { url: imageObj.dataUrl } }
        ]
      });
    } else {
      messages.push({ role: 'user', content: userText });
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 2048
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || `OpenAI 호환 API 오류 (HTTP ${res.status})`);
    }
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('응답 내용이 비어 있습니다.');
    return { text, modelUsed: model, switched: false };
  }

  function extractJsonBlock(text, tagName) {
    const regex = new RegExp(`<${tagName}>\\s*([\\s\\S]*?)\\s*</${tagName}>`, 'i');
    const match = text.match(regex);
    if (!match) return { items: [], cleaned: text };
    let items = [];
    try {
      let jsonStr = match[1].trim();
      jsonStr = jsonStr.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed)) items = parsed;
    } catch (e) {
      console.warn(`Failed to parse ${tagName}:`, e);
    }
    const cleaned = text.replace(regex, '').trim();
    return { items, cleaned };
  }

  function parseAiResponse(rawText) {
    // 혹시 모를 $ 기호(LaTeX) 정리 방어
    let text = (rawText || '').replace(/\$\$/g, '');
    const vRes = extractJsonBlock(text, 'VOCAB_JSON');
    const qRes = extractJsonBlock(vRes.cleaned, 'QUIZ_JSON');
    return {
      displayText: qRes.cleaned.trim(),
      vocabItems: vRes.items,
      quizItems: qRes.items
    };
  }

  async function sendMessage(history, userText, imageObj, onStatus) {
    const aiCfg = window.Store.get().ai;
    const res =
      aiCfg.provider === 'openai'
        ? await callOpenAI(aiCfg, history, userText, imageObj, onStatus)
        : await callGemini(aiCfg, history, userText, imageObj, onStatus);
    const parsed = parseAiResponse(res.text);
    return {
      rawText: res.text,
      displayText: parsed.displayText,
      vocabItems: parsed.vocabItems,
      quizItems: parsed.quizItems,
      modelUsed: res.modelUsed,
      switched: res.switched
    };
  }

  window.AITutor = {
    compressImage,
    sendMessage,
    parseAiResponse
  };
})();
