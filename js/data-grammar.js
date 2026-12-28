// 노베이스 기초 문법 10강 + 확인 퀴즈 40문항
window.GRAMMAR_LESSONS = [
  {
    "id": "g01",
    "order": 1,
    "title": "8품사와 자리 찾기",
    "subtitle": "명사·동사·형용사·부사만 잡아도 Part 5 절반이 풀립니다",
    "badge": "필수 1강",
    "summary": "토익 Part 5에서 가장 많이 나오는 유형은 '빈칸 자리에 어떤 품사가 들어가야 하는가?'입니다. 단어 뜻을 다 몰라도 앞뒤 단어(관사, 전치사, be동사 등)만 보고 3초 만에 정답을 고를 수 있습니다.",
    "keyRules": [
      {
        "rule": "명사 자리: 관사(a/an/the), 소유격(my/our), 전치사(in/of/for) 뒤",
        "example": "the [approval] of the manager (관리자의 승인)",
        "explain": "a/an/the 뒤에는 반드시 명사가 옵니다. -tion, -ment, -ance, -ity로 끝나면 대부분 명사입니다."
      },
      {
        "rule": "형용사 자리: 명사 앞 또는 be동사(is/are/was) 뒤 보어 자리",
        "example": "an [efficient] system / The system is [efficient].",
        "explain": "명사를 꾸며주거나 주어의 상태를 설명합니다. -ive, -al, -ful, -able로 끝나면 형용사입니다."
      },
      {
        "rule": "부사 자리: 동사, 형용사, 다른 부사, 문장 전체를 수식 (없어도 문장이 성립!)",
        "example": "She [promptly] replied to the email. (그녀는 신속하게 답장했다)",
        "explain": "형용사 + ly 형태가 많습니다. 문장에서 부사를 빼도 뼈대가 완벽하면 빈칸은 부사 자리입니다."
      },
      {
        "rule": "동사 자리: 주어 바로 뒤, 문장에 반드시 1개는 있어야 하는 핵심!",
        "example": "The company [provides] free lunch.",
        "explain": "문장을 볼 때 가장 먼저 주어(S)와 동사(V)를 찾는 습관을 들이세요."
      }
    ],
    "tips": "초스피드 공식: [관사 + 부사 + 형용사 + 명사] 순서를 외워두세요! 예: a (관사) very (부사) useful (형용사) guide (명사)",
    "quizzes": [
      {
        "id": "gq01_1",
        "sentence": "The marketing team submitted a _____ proposal yesterday.",
        "options": [
          "detail",
          "detailed",
          "detailing",
          "details"
        ],
        "answer": 1,
        "chunked": "[S] The marketing team / [V] submitted / [O] a detailed proposal / yesterday.",
        "translation": "마케팅 팀은 / 제출했다 / 상세한 제안서를 / 어제.",
        "reason": "관사(a)와 명사(proposal) 사이는 명사를 꾸며주는 '형용사' 자리입니다. detailed(상세한)가 과거분사형 형용사로 정답입니다.",
        "wrongReasons": "A) detail은 명사/동사 | C) detailing은 '상세히 설명하는' 능동 의미로 제안서와 어색함 | D) details는 복수명사/동사",
        "keyWords": [
          "submit",
          "proposal"
        ]
      },
      {
        "id": "gq01_2",
        "sentence": "Please review the safety manual _____ before operating the machine.",
        "options": [
          "care",
          "careful",
          "carefully",
          "carefulness"
        ],
        "answer": 2,
        "chunked": "Please [V] review / [O] the safety manual / carefully / before operating the machine.",
        "translation": "검토해 주세요 / 안전 매뉴얼을 / 주의 깊게 / 기계를 작동하기 전에.",
        "reason": "review(동사) + the safety manual(목적어)로 문장 뼈대가 이미 완성되었습니다. 동사를 꾸미는 '부사' carefully가 정답입니다.",
        "wrongReasons": "A) care 명사/동사 | B) careful 형용사(동사 수식 불가) | D) carefulness 명사",
        "keyWords": [
          "review",
          "necessary"
        ]
      },
      {
        "id": "gq01_3",
        "sentence": "All guests must show their _____ at the front desk.",
        "options": [
          "identify",
          "identified",
          "identifiable",
          "identification"
        ],
        "answer": 3,
        "chunked": "[S] All guests / [V] must show / [O] their identification / at the front desk.",
        "translation": "모든 손님은 / 보여주어야 한다 / 그들의 신분증을 / 프런트 데스크에서.",
        "reason": "소유격(their) 뒤에는 반드시 '명사'가 와야 합니다. -tion으로 끝나는 명사 identification(신분증)이 정답입니다.",
        "wrongReasons": "A) identify 동사 | B) identified 과거분사/형용사 | C) identifiable 형용사",
        "keyWords": [
          "require",
          "confirm"
        ]
      },
      {
        "id": "gq01_4",
        "sentence": "The newly hired technician is very _____ and dependable.",
        "options": [
          "efficiency",
          "efficient",
          "efficiently",
          "efficiencies"
        ],
        "answer": 1,
        "chunked": "[S] The newly hired technician / [V] is / [C] very efficient and dependable.",
        "translation": "새로 고용된 기술자는 / ~이다 / 매우 효율적이고 믿을 만하다.",
        "reason": "be동사(is) 뒤 보어 자리이며, 부사 very의 수식을 받고 and 뒤의 형용사 dependable과 병렬 구조를 이루므로 형용사 efficient가 정답입니다.",
        "wrongReasons": "A) efficiency 명사 | C) efficiently 부사 | D) efficiencies 복수명사",
        "keyWords": [
          "efficient",
          "reliable"
        ]
      }
    ]
  },
  {
    "id": "g02",
    "order": 2,
    "title": "문장의 5형식과 자동사·타동사",
    "subtitle": "영어 문장의 뼈대 5가지만 알면 긴 문장도 쉽게 끊어 읽습니다",
    "badge": "필수 2강",
    "summary": "영어의 모든 문장은 5가지 뼈대 중 하나입니다. 특히 '목적어(을/를)'가 바로 필요한 타동사와, 전치사가 필요한 자동사를 구분하는 것이 토익의 핵심 포인트입니다.",
    "keyRules": [
      {
        "rule": "1형식 (S + V) — 자동사: 목적어 없이 완전함",
        "example": "The train [arrived] (at the station).",
        "explain": "arrive, work, happen, occur는 뒤에 바로 명사가 올 수 없고 전치사(at, in 등)가 필요합니다."
      },
      {
        "rule": "2형식 (S + V + C) — 보어에 형용사!",
        "example": "The store [remains] [open] until 9 p.m.",
        "explain": "be, become, remain, seem, look 뒤에는 부사가 아니라 '형용사'가 옵니다."
      },
      {
        "rule": "3형식 (S + V + O) — 전치사 없이 바로 명사!",
        "example": "We [discussed] the budget. (discuss about X)",
        "explain": "attend, discuss, reach, mention, enter는 한국어로 '~에/~에 대해'로 해석돼도 전치사를 쓰지 않습니다!"
      },
      {
        "rule": "5형식 (S + V + O + OC) — 목적어 + 형용사/to부정사",
        "example": "This tool [makes] the work [easier]. / We [asked] him [to wait].",
        "explain": "make/keep/find + 목적어 + 형용사! 그리고 ask/allow/require/encourage + 목적어 + to부정사!"
      }
    ],
    "tips": "토익 단골 함정: 'attend to the meeting' (X) -> 'attend the meeting' (O), 'discuss about the plan' (X) -> 'discuss the plan' (O)",
    "quizzes": [
      {
        "id": "gq02_1",
        "sentence": "The new software makes data analysis much _____.",
        "options": [
          "easy",
          "easily",
          "easiness",
          "ease"
        ],
        "answer": 0,
        "chunked": "[S] The new software / [V] makes / [O] data analysis / [OC] much easy.",
        "translation": "새 소프트웨어는 / 만든다 / 데이터 분석을 / 훨씬 쉽게.",
        "reason": "5형식 동사 make + 목적어(data analysis) + 목적격보어 자리입니다. 우리말로 '쉽게'라고 해석돼도 보어 자리에는 부사가 아닌 형용사 easy가 정답입니다.",
        "wrongReasons": "B) easily 부사(보어 불가) | C) easiness 명사 | D) ease 명사/동사",
        "keyWords": [
          "improve",
          "efficient"
        ]
      },
      {
        "id": "gq02_2",
        "sentence": "Over fifty clients will _____ the product launch next week.",
        "options": [
          "attend",
          "attend to",
          "attend at",
          "attending"
        ],
        "answer": 0,
        "chunked": "[S] Over fifty clients / [V] will attend / [O] the product launch / next week.",
        "translation": "50명 이상의 고객이 / 참석할 것이다 / 제품 출시 행사에 / 다음 주에.",
        "reason": "attend(~에 참석하다)는 전치사 없이 목적어를 바로 받는 3형식 타동사입니다. 조동사 will 뒤에는 동사원형이 옵니다.",
        "wrongReasons": "B) attend to는 '~을 처리하다/돌보다' 뜻 | C) attend at은 비문 | D) will 뒤에 -ing 단독 불가",
        "keyWords": [
          "attend",
          "schedule"
        ]
      },
      {
        "id": "gq02_3",
        "sentence": "The manager asked all employees _____ the survey by Friday.",
        "options": [
          "complete",
          "completing",
          "to complete",
          "completed"
        ],
        "answer": 2,
        "chunked": "[S] The manager / [V] asked / [O] all employees / [OC] to complete the survey / by Friday.",
        "translation": "관리자는 / 요청했다 / 모든 직원들에게 / 설문을 완료하라고 / 금요일까지.",
        "reason": "ask + 목적어 + to부정사 (목적어에게 ~하라고 요청하다) 5형식 필수 패턴입니다.",
        "wrongReasons": "A) 동사원형 불가 | B) -ing 불가 | D) 직원들이 직접 완료하는 능동이므로 과거분사 불가",
        "keyWords": [
          "employee",
          "deadline"
        ]
      },
      {
        "id": "gq02_4",
        "sentence": "Despite the holiday, the customer service center remains _____.",
        "options": [
          "open",
          "openly",
          "opening",
          "openness"
        ],
        "answer": 0,
        "chunked": "Despite the holiday, / [S] the customer service center / [V] remains / [C] open.",
        "translation": "공휴일에도 불구하고 / 고객 서비스 센터는 / 유지된다 / 열린 상태로.",
        "reason": "2형식 동사 remain 뒤에는 주어의 상태를 설명하는 형용사 보어가 옵니다. open은 형용사로 '열려 있는' 뜻입니다.",
        "wrongReasons": "B) openly 부사 | C) opening 명사/현재분사 | D) openness 명사",
        "keyWords": [
          "despite",
          "available"
        ]
      }
    ]
  },
  {
    "id": "g03",
    "order": 3,
    "title": "주어-동사 수일치",
    "subtitle": "주어가 단수면 동사에 -s! 거품(전치사구) 걷어내기 훈련",
    "badge": "필수 3강",
    "summary": "주어가 3인칭 단수(he, she, it, 단수명사)이면 현재형 동사에 -s/-es를 붙이고, 복수면 동사원형을 씁니다. 토익은 주어와 동사 사이에 긴 전치사구를 끼워 넣어 헷갈리게 만듭니다.",
    "keyRules": [
      {
        "rule": "전치사구(of/in/for/with + 명사)는 괄호로 묶어 지우세요!",
        "example": "The list (of invited guests) [is] on the desk.",
        "explain": "동사 앞의 guests가 아니라 맨 앞 핵심 주어인 The list(단수)에 맞춰 is를 씁니다."
      },
      {
        "rule": "each / every + 단수명사 -> 무조건 단수 동사!",
        "example": "Every employee [receives] a bonus.",
        "explain": "의미는 '모든'이지만 문법적으로는 한 명씩 가리키므로 단수 취급합니다."
      },
      {
        "rule": "A number of(많은) = 복수 vs The number of(~의 수) = 단수",
        "example": "A number of items [are] on sale. / The number of orders [is] rising.",
        "explain": "토익 초빈출 단골 공식! A는 복수, The는 단수!"
      },
      {
        "rule": "동명사(-ing) 주어나 불가산명사(equipment, information) -> 단수 취급",
        "example": "Checking emails [takes] time. / New equipment [was] installed.",
        "explain": "information, equipment, furniture, luggage, advice는 셀 수 없는 단수 명사입니다."
      }
    ],
    "tips": "주어와 동사가 멀리 떨어져 있을수록 '전치사부터 동사 앞까지'를 눈으로 지우고 진짜 주어 1단어만 찾으세요.",
    "quizzes": [
      {
        "id": "gq03_1",
        "sentence": "The list of recommended hotels _____ attached to this email.",
        "options": [
          "is",
          "are",
          "were",
          "be"
        ],
        "answer": 0,
        "chunked": "[S] The list (of recommended hotels) / [V] is attached / to this email.",
        "translation": "목록이 (추천 호텔들의) / 첨부되어 있다 / 이 이메일에.",
        "reason": "(of recommended hotels)는 수식어구이고 진짜 주어는 단수 명사 The list입니다. 따라서 단수 동사 is가 정답입니다.",
        "wrongReasons": "B) are 복수 | C) were 복수 과거 | D) be 동사원형(정동사 불가)",
        "keyWords": [
          "hotel",
          "include"
        ]
      },
      {
        "id": "gq03_2",
        "sentence": "Every applicant for the internship _____ required to submit a portfolio.",
        "options": [
          "are",
          "is",
          "were",
          "have"
        ],
        "answer": 1,
        "chunked": "[S] Every applicant (for the internship) / [V] is required / to submit a portfolio.",
        "translation": "모든 지원자는 (인턴십의) / 요구된다 / 포트폴리오를 제출하도록.",
        "reason": "Every + 단수명사(applicant)는 항상 단수 취급하므로 단수 be동사 is가 정답입니다.",
        "wrongReasons": "A) are 복수 | C) were 복수 | D) have는 뒤의 required와 만나 능동(완료)이 되어 해석이 어색함",
        "keyWords": [
          "applicant",
          "submit"
        ]
      },
      {
        "id": "gq03_3",
        "sentence": "The number of online subscribers _____ increased steadily this year.",
        "options": [
          "have",
          "has",
          "are",
          "were"
        ],
        "answer": 1,
        "chunked": "[S] The number (of online subscribers) / [V] has increased / steadily / this year.",
        "translation": "온라인 구독자의 수는 / 증가해 왔다 / 꾸준히 / 올해.",
        "reason": "'The number of + 복수명사'는 '~의 수'라는 뜻으로 핵심 주어가 number(단수)입니다. 현재완료 단수 has가 정답입니다.",
        "wrongReasons": "A) have 복수 | C) are + increased는 수동태가 되어 자동사 increase와 어색함 | D) were 복수",
        "keyWords": [
          "revenue",
          "substantially"
        ]
      },
      {
        "id": "gq03_4",
        "sentence": "All office equipment in the branch _____ regularly inspected.",
        "options": [
          "is",
          "are",
          "have",
          "being"
        ],
        "answer": 0,
        "chunked": "[S] All office equipment (in the branch) / [V] is regularly inspected.",
        "translation": "지점의 모든 사무 장비는 / 정기적으로 점검된다.",
        "reason": "equipment(장비)는 대표적인 불가산 명사로 항상 단수 취급합니다. 따라서 is가 정답입니다.",
        "wrongReasons": "B) are 복수 | C) have 복수 능동 | D) being은 정동사가 될 수 없음",
        "keyWords": [
          "equipment",
          "maintenance"
        ]
      }
    ]
  },
  {
    "id": "g04",
    "order": 4,
    "title": "동사의 시제 (과거·현재·미래·완료)",
    "subtitle": "문장 속 '시간 힌트 단어'만 찾으면 시제는 공짜 점수!",
    "badge": "필수 4강",
    "summary": "시제 문제는 문장 맨 앞이나 맨 뒤에 숨어 있는 시간 표현(yesterday, next week, since, by next month 등)을 찾는 게임입니다.",
    "keyRules": [
      {
        "rule": "단순 과거: yesterday, last week, ~ ago, in 2020",
        "example": "We [launched] the app last month.",
        "explain": "명백한 과거 시점이 있으면 무조건 단순 과거를 씁니다 (현재완료 have p.p. 불가!)."
      },
      {
        "rule": "현재완료 (have/has + p.p.): since(과거시점), for + 기간, over the past ~ years",
        "example": "Ms. Kim [has worked] here since 2022.",
        "explain": "과거에 시작해서 지금까지 이어지는 상태나 경험을 나타냅니다."
      },
      {
        "rule": "단순 미래 (will + 동사원형): tomorrow, next ~, soon, upcoming",
        "example": "The CEO [will visit] the Busan branch next Tuesday.",
        "explain": "미래 시점 표현이 보이면 will 또는 be going to를 선택합니다."
      },
      {
        "rule": "시간·조건 부사절 (when, if, once, until, as soon as)에서는 미래 대신 '현재 시제'!",
        "example": "Once the package [arrives], please call me. (will arrive X)",
        "explain": "토익 1순위 함정! if/when/once 절 안에는 미래 내용이라도 will을 쓰지 않고 현재형을 씁니다."
      }
    ],
    "tips": "시간 힌트 짝꿍 암기: last/ago -> 과거 | since/for+기간 -> have p.p. | by+미래시점 -> will have p.p. | if/when절 -> 현재형!",
    "quizzes": [
      {
        "id": "gq04_1",
        "sentence": "Our company _____ a new customer support center in Seoul last year.",
        "options": [
          "opens",
          "opened",
          "will open",
          "has opened"
        ],
        "answer": 1,
        "chunked": "[S] Our company / [V] opened / [O] a new customer support center / in Seoul / last year.",
        "translation": "우리 회사는 / 열었다 / 새 고객 지원 센터를 / 서울에 / 작년에.",
        "reason": "문장 끝에 명백한 과거 시점 'last year(작년에)'가 있으므로 단순 과거 시제 opened가 정답입니다.",
        "wrongReasons": "A) opens 현재 | C) will open 미래 | D) has opened 현재완료는 명백한 과거 시점(last year)과 함께 못 씀",
        "keyWords": [
          "company",
          "customer"
        ]
      },
      {
        "id": "gq04_2",
        "sentence": "Mr. Choi _____ as the head of engineering since 2021.",
        "options": [
          "serves",
          "served",
          "has served",
          "will serve"
        ],
        "answer": 2,
        "chunked": "[S] Mr. Choi / [V] has served / as the head of engineering / since 2021.",
        "translation": "최 씨는 / 근무해 왔다 / 엔지니어링 부서장으로 / 2021년 이래로.",
        "reason": "'since + 과거 시점(2021)'은 과거부터 현재까지 계속됨을 뜻하므로 현재완료(has + p.p.)가 정답입니다.",
        "wrongReasons": "A) 단순 현재 부적절 | B) 단순 과거는 현재까지의 계속을 못 나타냄 | D) 미래 부적절",
        "keyWords": [
          "department",
          "manager"
        ]
      },
      {
        "id": "gq04_3",
        "sentence": "Please notify the reception desk once the delivery truck _____.",
        "options": [
          "arrive",
          "arrives",
          "will arrive",
          "arriving"
        ],
        "answer": 1,
        "chunked": "Please [V] notify / [O] the reception desk / once [S] the delivery truck [V] arrives.",
        "translation": "알려 주세요 / 안내 데스크에 / 배송 트럭이 도착하자마자.",
        "reason": "시간 부사절 접속사 once(일단 ~하면) 뒤에서는 미래의 일이라도 현재 시제를 씁니다. 주어가 단수(truck)이므로 arrives가 정답입니다.",
        "wrongReasons": "A) 단수 주어 수일치 오류 | C) 시간 부사절에 will 사용 불가 | D) 정동사 아님",
        "keyWords": [
          "notify",
          "arrive"
        ]
      },
      {
        "id": "gq04_4",
        "sentence": "By the end of next month, the team _____ all safety inspections.",
        "options": [
          "completed",
          "completes",
          "will have completed",
          "has completed"
        ],
        "answer": 2,
        "chunked": "By the end of next month, / [S] the team / [V] will have completed / [O] all safety inspections.",
        "translation": "다음 달 말까지 / 팀은 / 완료했을 것이다 / 모든 안전 점검을.",
        "reason": "'By + 미래 시점(the end of next month)'은 미래 특정 시점까지의 완료를 뜻하므로 미래완료(will have p.p.)가 정답입니다.",
        "wrongReasons": "A) 과거 | B) 현재 | D) 현재완료는 미래 시점과 호응 불가",
        "keyWords": [
          "deadline",
          "finish"
        ]
      }
    ]
  },
  {
    "id": "g05",
    "order": 5,
    "title": "능동태 vs 수동태",
    "subtitle": "빈칸 뒤에 목적어(명사)가 있나 없나만 봐도 90% 해결!",
    "badge": "필수 5강",
    "summary": "주어가 직접 동작을 하면 능동태, 동작을 당하면 수동태(be + p.p.)입니다. 토익에서는 빈칸 바로 뒤에 목적어(명사)가 있으면 능동태, 없고 전치사나 마침표가 나오면 수동태인 경우가 압도적으로 많습니다.",
    "keyRules": [
      {
        "rule": "초간단 1초 공식: 빈칸 뒤 명사(목적어) 있음 -> 능동 / 없음(전치사·부사·마침표) -> 수동!",
        "example": "The staff [cleaned] the hall. (뒤에 명사) vs The hall [was cleaned] by the staff. (뒤에 전치사)",
        "explain": "타동사는 목적어가 있어야 완성되므로, 목적어가 앞으로 빠져나간 수동태 뒤에는 명사가 없습니다."
      },
      {
        "rule": "수동태 형태: be동사 + p.p. / 조동사(will/must/can) + be + p.p.",
        "example": "All invoices must [be paid] within 30 days.",
        "explain": "조동사 뒤 수동태는 반드시 'be + p.p.' 형태여야 합니다."
      },
      {
        "rule": "수동태 불가 자동사 주의! (happen, occur, take place, arrive, exist)",
        "example": "The accident [occurred] yesterday. (was occurred X)",
        "explain": "자동사는 원래 목적어가 없으므로 절대로 수동태로 쓰지 않습니다."
      },
      {
        "rule": "감정 동사: 사물 주어 -> -ing(놀라운), 사람 주어 -> -ed(놀란)",
        "example": "The news was [surprising]. / We were [surprised] at the news.",
        "explain": "please/satisfy/interest/excite 등 감정 유발 동사는 주어가 사람이면 p.p.(수동)를 씁니다."
      }
    ],
    "tips": "주의! 4형식(give/offer/send)과 5형식(name/call/consider)은 수동태가 되어도 뒤에 명사 1개가 남을 수 있으니 '주어가 동작을 하는지 당하는지' 해석으로 마지막 1초 검증하세요.",
    "quizzes": [
      {
        "id": "gq05_1",
        "sentence": "The annual budget report will _____ to all department heads tomorrow.",
        "options": [
          "distribute",
          "distributing",
          "be distributed",
          "been distributed"
        ],
        "answer": 2,
        "chunked": "[S] The annual budget report / [V] will be distributed / to all department heads / tomorrow.",
        "translation": "연간 예산 보고서는 / 배포될 것이다 / 모든 부서장들에게 / 내일.",
        "reason": "주어(보고서)는 배포되는 대상이고 뒤에 목적어 없이 전치사 to가 바로 왔습니다. 조동사 will 뒤 수동태 'be distributed'가 정답입니다.",
        "wrongReasons": "A) 능동태(뒤에 목적어 없음) | B) will 뒤 -ing 불가 | D) will 뒤 been 단독 불가",
        "keyWords": [
          "distribute",
          "budget"
        ]
      },
      {
        "id": "gq05_2",
        "sentence": "The maintenance crew _____ the broken elevator early this morning.",
        "options": [
          "repaired",
          "was repaired",
          "repairing",
          "be repaired"
        ],
        "answer": 0,
        "chunked": "[S] The maintenance crew / [V] repaired / [O] the broken elevator / early this morning.",
        "translation": "유지보수 팀이 / 수리했다 / 고장 난 엘리베이터를 / 오늘 아침 일찍.",
        "reason": "빈칸 뒤에 목적어(the broken elevator)가 있고, 주어(유지보수 팀)가 직접 수리한 것이므로 능동태 과거형 repaired가 정답입니다.",
        "wrongReasons": "B) 수동태 부적절 | C) 정동사 아님 | D) 조동사 없이 be 불가",
        "keyWords": [
          "maintenance",
          "rectify"
        ]
      },
      {
        "id": "gq05_3",
        "sentence": "A minor power outage _____ in the downtown office last night.",
        "options": [
          "was occurred",
          "occurred",
          "is occurring",
          "occurs"
        ],
        "answer": 1,
        "chunked": "[S] A minor power outage / [V] occurred / in the downtown office / last night.",
        "translation": "작은 정전이 / 발생했다 / 시내 사무실에서 / 어젯밤에.",
        "reason": "occur(발생하다)는 대표적인 자동사로 수동태(was occurred)를 절대 쓰지 않습니다. last night(과거)에 맞춰 occurred가 정답입니다.",
        "wrongReasons": "A) 자동사 수동태 불가 | C) 과거 시점과 불일치 | D) 현재 시제 불일치",
        "keyWords": [
          "office",
          "temporarily"
        ]
      },
      {
        "id": "gq05_4",
        "sentence": "Customers were very _____ with the fast delivery service.",
        "options": [
          "satisfy",
          "satisfying",
          "satisfied",
          "satisfaction"
        ],
        "answer": 2,
        "chunked": "[S] Customers / [V] were / [C] very satisfied / with the fast delivery service.",
        "translation": "고객들은 / 매우 만족했다 / 빠른 배송 서비스에.",
        "reason": "사람 주어(Customers)가 만족감을 '느낀' 것이므로 과거분사형 형용사 satisfied가 정답입니다 (be satisfied with).",
        "wrongReasons": "A) 동사원형 | B) satisfying은 '만족감을 주는(사물)' | D) 명사",
        "keyWords": [
          "customer",
          "deliver"
        ]
      }
    ]
  },
  {
    "id": "g06",
    "order": 6,
    "title": "to부정사와 동명사 (-ing)",
    "subtitle": "동사 변신술! '미래 느낌은 to, 과거·반복·전치사 뒤는 -ing'",
    "badge": "필수 6강",
    "summary": "동사 앞에 to를 붙이거나(to부정사) 뒤에 -ing를 붙이면(동명사) 명사·형용사·부사처럼 쓸 수 있습니다. 토익은 특정 동사 뒤에 to를 쓰는지 -ing를 쓰는지, 그리고 전치사 뒤 -ing 규칙을 아주 자주 묻습니다.",
    "keyRules": [
      {
        "rule": "to부정사만 목적어로 쓰는 동사 (미래/계획 느낌)",
        "example": "decide / plan / hope / expect / agree / refuse / fail + to V",
        "explain": "We decided [to postpone] the event. (앞으로 할 일을 결정/계획/기대)"
      },
      {
        "rule": "동명사(-ing)만 목적어로 쓰는 동사 (피하기/끝내기/고려)",
        "example": "enjoy / finish / avoid / consider / suggest / postpone / recommend + V-ing",
        "explain": "We are considering [hiring] more staff. (고려/제안/연기/완료는 -ing!)"
      },
      {
        "rule": "전치사 뒤에는 무조건 동명사(-ing)! (전치사 to 주의!)",
        "example": "Thank you for [attending]. / look forward to [meeting] you!",
        "explain": "look forward to(~을 고대하다), be dedicated to(~에 헌신하다), prior to(~이전에)의 to는 전치사이므로 뒤에 -ing가 옵니다!"
      },
      {
        "rule": "문장 앞 '~하기 위해서' 목적 표현 -> To + 동사원형",
        "example": "[To apply] for the job, send your resume.",
        "explain": "콤마 앞 목적을 나타낼 때 To V(in order to V)를 씁니다."
      }
    ],
    "tips": "토익 0순위 함정: 'look forward to + 동사원형'은 무조건 오답! 'look forward to + 명사 / V-ing'가 정답입니다.",
    "quizzes": [
      {
        "id": "gq06_1",
        "sentence": "The management team is considering _____ a second factory in Busan.",
        "options": [
          "build",
          "to build",
          "building",
          "built"
        ],
        "answer": 2,
        "chunked": "[S] The management team / [V] is considering / [O] building a second factory / in Busan.",
        "translation": "경영진은 / 고려하고 있다 / 두 번째 공장을 짓는 것을 / 부산에.",
        "reason": "동사 consider(고려하다)는 목적어로 동명사(-ing)만 취하는 대표적인 토익 빈출 동사입니다.",
        "wrongReasons": "A) 동사원형 불가 | B) consider는 to부정사 목적어 불가 | D) 과거분사 불가",
        "keyWords": [
          "facility",
          "decide"
        ]
      },
      {
        "id": "gq06_2",
        "sentence": "We look forward to _____ with your company on this project.",
        "options": [
          "collaborate",
          "collaborating",
          "collaborated",
          "collaboration to"
        ],
        "answer": 1,
        "chunked": "[S] We / [V] look forward to / [O] collaborating with your company / on this project.",
        "translation": "우리는 / 고대합니다 / 귀사와 협업하는 것을 / 이 프로젝트에서.",
        "reason": "look forward to에서 to는 전치사이므로 뒤에 반드시 명사나 동명사(-ing)가 와야 합니다.",
        "wrongReasons": "A) 동사원형 함정 오답 | C) 과거분사 불가 | D) 명사 뒤에 불필요한 to 중복",
        "keyWords": [
          "collaborate",
          "company"
        ]
      },
      {
        "id": "gq06_3",
        "sentence": "_____ a complimentary ticket, please register online before May 5.",
        "options": [
          "Receive",
          "Received",
          "To receive",
          "Receiving to"
        ],
        "answer": 2,
        "chunked": "To receive a complimentary ticket, / please [V] register online / before May 5.",
        "translation": "무료 티켓을 받기 위해서 / 온라인으로 등록해 주세요 / 5월 5일 전에.",
        "reason": "콤마 앞에서 '~하기 위해서(목적)'를 나타낼 때는 to부정사(To receive)를 씁니다.",
        "wrongReasons": "A) 명령문 동사가 콤마로 연결될 수 없음 | B) 수동 분사구문 해석 어색 | D) 문법 오류",
        "keyWords": [
          "complimentary",
          "ticket"
        ]
      },
      {
        "id": "gq06_4",
        "sentence": "The board agreed _____ the proposed merger next quarter.",
        "options": [
          "approve",
          "approving",
          "to approve",
          "approved"
        ],
        "answer": 2,
        "chunked": "[S] The board / [V] agreed / [O] to approve the proposed merger / next quarter.",
        "translation": "이사회는 / 합의했다 / 제안된 합병을 승인하기로 / 다음 분기에.",
        "reason": "동사 agree(동의/합의하다)는 미래 행동에 대한 합의이므로 목적어로 to부정사(to approve)를 취합니다.",
        "wrongReasons": "A) 동사원형 불가 | B) 동명사 불가 | D) 과거분사 불가",
        "keyWords": [
          "agree",
          "approve"
        ]
      }
    ]
  },
  {
    "id": "g07",
    "order": 7,
    "title": "분사 (현재분사 -ing vs 과거분사 -ed)",
    "subtitle": "동사를 형용사로! '직접 하면 -ing, 당하거나 완료되면 -ed'",
    "badge": "필수 7강",
    "summary": "분사는 동사에 -ing나 -ed를 붙여 형용사처럼 명사를 꾸며주는 말입니다. 토익에서는 명사 앞/뒤 빈칸에서 현재분사(-ing)와 과거분사(-ed) 중 고르는 문제가 매달 출제됩니다.",
    "keyRules": [
      {
        "rule": "명사 앞 분사: 명사가 동작을 '직접 하면 -ing', '당하면 -ed'",
        "example": "an [updated] schedule (수정된 일정) / a [leading] company (선도하는 회사)",
        "explain": "일정은 스스로 수정하는 게 아니라 수정'되는' 것이므로 updated!"
      },
      {
        "rule": "명사 뒤 분사(후치 수식): 뒤에 목적어가 있으면 -ing, 없으면(전치사/마침표) -ed!",
        "example": "the email [sent] by Mr. Park (목적어 없음 -> p.p.) / employees [attending] the seminar (목적어 있음 -> -ing)",
        "explain": "수동태 공식과 똑같습니다! 명사 뒤에서 꾸밀 때 목적어 유무로 3초 판별!"
      },
      {
        "rule": "토익 단골 과거분사 형용사 암기",
        "example": "attached(첨부된), enclosed(동봉된), revised(수정된), qualified(자격있는), scheduled(예정된)",
        "explain": "비즈니스 문서에서 사물 명사 앞은 대부분 과거분사(p.p.)가 정답입니다."
      },
      {
        "rule": "토익 단골 현재분사 형용사 암기",
        "example": "leading(선도하는), growing(성장하는), challenging(어려운), lasting(지속되는), existing(기존의)",
        "explain": "이 단어들은 아예 일반 형용사처럼 통째로 외워두면 빠릅니다."
      }
    ],
    "tips": "명사 앞 빈칸에서 '-ing vs -ed'가 보기에 같이 나오면, 뒤 명사와 '하는/되는' 관계를 따져보세요. 예: '제출되는 보고서' -> submitted report!",
    "quizzes": [
      {
        "id": "gq07_1",
        "sentence": "Please review the _____ contract and sign on the last page.",
        "options": [
          "attach",
          "attaching",
          "attached",
          "attachment"
        ],
        "answer": 2,
        "chunked": "Please [V] review / [O] the attached contract / and [V] sign / on the last page.",
        "translation": "검토해 주세요 / 첨부된 계약서를 / 그리고 서명해 주세요 / 마지막 페이지에.",
        "reason": "계약서(contract)는 이메일에 '첨부된' 수동 관계이므로 과거분사 attached가 정답입니다.",
        "wrongReasons": "A) 동사원형 | B) attaching은 능동('첨부하는') | D) attachment는 명사로 계약서 수식 어색",
        "keyWords": [
          "contract",
          "revise"
        ]
      },
      {
        "id": "gq07_2",
        "sentence": "All applicants _____ the training session must bring a laptop.",
        "options": [
          "attend",
          "attending",
          "attended",
          "attendance"
        ],
        "answer": 1,
        "chunked": "[S] All applicants (attending the training session) / [V] must bring / [O] a laptop.",
        "translation": "모든 지원자들은 (교육 세션에 참석하는) / 가져와야 한다 / 노트북을.",
        "reason": "문장에 이미 본동사(must bring)가 있으므로 빈칸은 분사 자리입니다. 뒤에 목적어(the training session)가 있고 지원자들이 직접 참석하므로 현재분사 attending이 정답입니다.",
        "wrongReasons": "A) 동사가 2개가 됨 | C) 뒤에 목적어가 있으므로 과거분사 불가 | D) 명사 불가",
        "keyWords": [
          "applicant",
          "attend"
        ]
      },
      {
        "id": "gq07_3",
        "sentence": "The report _____ by the research team contains valuable insights.",
        "options": [
          "preparing",
          "prepared",
          "prepare",
          "prepares"
        ],
        "answer": 1,
        "chunked": "[S] The report (prepared by the research team) / [V] contains / [O] valuable insights.",
        "translation": "보고서는 (연구팀에 의해 준비된) / 담고 있다 / 귀중한 통찰을.",
        "reason": "본동사는 contains이고 빈칸은 report를 뒤에서 꾸미는 분사 자리입니다. 뒤에 목적어 없이 'by the research team'이 왔으므로 과거분사 prepared가 정답입니다.",
        "wrongReasons": "A) 능동 현재분사 불가 | C,D) 동사가 중복됨",
        "keyWords": [
          "report",
          "prepare"
        ]
      },
      {
        "id": "gq07_4",
        "sentence": "GreenTech is one of the _____ providers of solar panels in Asia.",
        "options": [
          "lead",
          "leading",
          "led",
          "leader"
        ],
        "answer": 1,
        "chunked": "[S] GreenTech / [V] is / [C] one of the leading providers (of solar panels) / in Asia.",
        "translation": "그린테크는 / ~이다 / 선도하는 공급업체들 중 하나 / 태양광 패널의 / 아시아에서.",
        "reason": "공급업체(providers)가 업계를 '선도하는' 능동 관계이므로 관용적 현재분사 형용사 leading이 정답입니다.",
        "wrongReasons": "A) 동사/명사 | C) led는 '이끌려지는' | D) leader 명사 중복 어색",
        "keyWords": [
          "provide",
          "efficient"
        ]
      }
    ]
  },
  {
    "id": "g08",
    "order": 8,
    "title": "접속사 vs 전치사 (토익 최빈출!)",
    "subtitle": "뜻은 똑같아도 뒤 모양이 다릅니다! [동사 있음=접속사, 명사만=전치사]",
    "badge": "핵심 8강",
    "summary": "토익 Part 5에서 매 시험 2~3문제씩 무조건 나오는 효자 파트입니다. '비록 ~일지라도', '~때문에', '~동안에'처럼 뜻은 같지만 품사가 다른 짝꿍들을 구분하기만 하면 됩니다.",
    "keyRules": [
      {
        "rule": "판별 공식: 빈칸 뒤에 [주어 + 동사]가 있으면 접속사! [명사(구)]만 있으면 전치사!",
        "example": "[Because] it rained (동사 있음) vs [Because of] the rain (명사만)",
        "explain": "해석보다 먼저 빈칸 뒤에 '동사'가 있는지 눈으로 확인하세요."
      },
      {
        "rule": "~에도 불구하고: [접속사] although / though / even though  vs  [전치사] despite / in spite of",
        "example": "[Although] the price rose, sales grew. / [Despite] the price hike, sales grew.",
        "explain": "토익 역대 최다 출제 1위 짝꿍! despite of라는 표현은 세상에 없습니다!"
      },
      {
        "rule": "~때문에: [접속사] because / since / as  vs  [전치사] because of / due to / owing to",
        "example": "[Due to] bad weather, the flight was delayed.",
        "explain": "due to 뒤에는 반드시 명사가 옵니다."
      },
      {
        "rule": "~동안에: [접속사] while  vs  [전치사] during / for",
        "example": "[During] the meeting (명사) / [While] we were meeting (주어+동사)",
        "explain": "during 뒤에는 특정 기간 명사(the vacation), while 뒤에는 주어+동사(또는 분사)가 옵니다."
      }
    ],
    "tips": "접속부사(however, therefore, moreover) 함정 주의! 이들은 문장 두 개를 연결하는 접속사가 아니라 그냥 '부사'입니다. 마침표(.)나 세미콜론(;) 뒤 콤마(,) 앞에서만 씁니다.",
    "quizzes": [
      {
        "id": "gq08_1",
        "sentence": "_____ the heavy traffic, Ms. Han arrived at the airport on time.",
        "options": [
          "Although",
          "Despite",
          "Even though",
          "Because"
        ],
        "answer": 1,
        "chunked": "Despite the heavy traffic, / [S] Ms. Han / [V] arrived / at the airport / on time.",
        "translation": "심한 교통 체증에도 불구하고 / 한 씨는 / 도착했다 / 공항에 / 정각에.",
        "reason": "빈칸 뒤에 동사 없이 명사구(the heavy traffic)만 있으므로 전치사가 필요합니다. '~에도 불구하고' 뜻의 전치사 Despite가 정답입니다.",
        "wrongReasons": "A,C,D) 모두 접속사이므로 뒤에 주어+동사가 와야 함",
        "keyWords": [
          "despite",
          "arrive"
        ]
      },
      {
        "id": "gq08_2",
        "sentence": "Please keep your mobile phone silent _____ the presentation.",
        "options": [
          "while",
          "during",
          "when",
          "since"
        ],
        "answer": 1,
        "chunked": "Please [V] keep / [O] your mobile phone / [OC] silent / during the presentation.",
        "translation": "유지해 주세요 / 휴대폰을 / 무음으로 / 발표 동안에.",
        "reason": "빈칸 뒤에 명사(the presentation)만 왔으므로 전치사 during이 정답입니다.",
        "wrongReasons": "A,C,D) while, when, since는 접속사로 뒤에 주어+동사가 필요함",
        "keyWords": [
          "during",
          "while"
        ]
      },
      {
        "id": "gq08_3",
        "sentence": "The outdoor concert was postponed _____ it started to rain heavily.",
        "options": [
          "due to",
          "because of",
          "because",
          "despite"
        ],
        "answer": 2,
        "chunked": "[S] The outdoor concert / [V] was postponed / because [S] it [V] started to rain heavily.",
        "translation": "야외 콘서트는 / 연기되었다 / 비가 심하게 내리기 시작했기 때문에.",
        "reason": "빈칸 뒤에 주어(it) + 동사(started)가 왔으므로 접속사 자리입니다. 이유를 나타내는 접속사 because가 정답입니다.",
        "wrongReasons": "A,B,D) due to, because of, despite는 모두 전치사",
        "keyWords": [
          "postpone",
          "because"
        ]
      },
      {
        "id": "gq08_4",
        "sentence": "You cannot enter the laboratory _____ you have a security pass.",
        "options": [
          "without",
          "unless",
          "except",
          "despite"
        ],
        "answer": 1,
        "chunked": "[S] You / [V] cannot enter / [O] the laboratory / unless [S] you [V] have a security pass.",
        "translation": "당신은 / 들어갈 수 없다 / 실험실에 / 보안 출입증이 없다면.",
        "reason": "빈칸 뒤에 주어(you) + 동사(have)가 있으므로 접속사가 필요합니다. '만약 ~하지 않으면' 뜻의 조건 접속사 unless가 정답입니다.",
        "wrongReasons": "A,C,D) without, except, despite는 모두 전치사",
        "keyWords": [
          "unless",
          "without"
        ]
      }
    ]
  },
  {
    "id": "g09",
    "order": 9,
    "title": "관계대명사와 관계부사",
    "subtitle": "앞 명사를 길게 설명해 주는 연결고리! 사람=who, 사물=which",
    "badge": "핵심 9강",
    "summary": "관계사는 앞의 명사(선행사)를 뒤에서 문장으로 자세히 꾸며줄 때 쓰는 다리입니다. 앞 명사가 사람인지 사물인지, 그리고 빈칸 뒷문장이 불완전한지 완전한지만 확인하면 됩니다.",
    "keyRules": [
      {
        "rule": "주격 관계대명사 (빈칸 바로 뒤에 동사!): 사람=who / 사물=which",
        "example": "the employee [who] won the award / the report [which] explains the plan",
        "explain": "빈칸 뒤에 주어가 빠져 있고 바로 동사가 나오면 주격 who/which입니다."
      },
      {
        "rule": "소유격 관계대명사 whose (빈칸 뒤에 관사 없는 명사!)",
        "example": "a candidate [whose] experience matches our needs",
        "explain": "앞 명사의 ~ (후보자의 경력)라고 자연스럽게 연결되면 사람·사물 상관없이 whose!"
      },
      {
        "rule": "관계부사 where / when (뒷문장이 주어·동사·목적어까지 '완전'!)",
        "example": "the hotel [where] we stayed / the day [when] the store opened",
        "explain": "뒤가 완전하면 which가 아니라 where(장소)나 when(시간)을 씁니다."
      },
      {
        "rule": "선행사 없는 what ('~하는 것') — 앞에 꾸밀 명사가 없음!",
        "example": "Please tell me [what] you need.",
        "explain": "앞에 명사가 없고 뒷문장도 불완전하면 무조건 what!"
      }
    ],
    "tips": "콤마(,) 뒤에는 관계대명사 that을 쓸 수 없습니다! (', that' 보이면 즉시 소거 -> ', which' 선택)",
    "quizzes": [
      {
        "id": "gq09_1",
        "sentence": "We are hiring a designer _____ has at least three years of experience.",
        "options": [
          "which",
          "who",
          "whose",
          "what"
        ],
        "answer": 1,
        "chunked": "[S] We / [V] are hiring / [O] a designer (who has at least three years of experience).",
        "translation": "우리는 / 고용하고 있다 / 디자이너를 / 최소 3년의 경력을 가진.",
        "reason": "앞 선행사(a designer)가 사람이고 빈칸 바로 뒤에 동사(has)가 왔으므로 주격 관계대명사 who가 정답입니다.",
        "wrongReasons": "A) which는 사물 | C) whose 뒤에는 명사가 와야 함 | D) what은 앞에 선행사가 없어야 함",
        "keyWords": [
          "hire",
          "experience"
        ]
      },
      {
        "id": "gq09_2",
        "sentence": "The firm prefers candidates _____ resumes show strong leadership skills.",
        "options": [
          "who",
          "whom",
          "whose",
          "which"
        ],
        "answer": 2,
        "chunked": "[S] The firm / [V] prefers / [O] candidates (whose resumes show strong leadership skills).",
        "translation": "회사는 / 선호한다 / 후보자들을 / (그들의) 이력서가 강한 리더십을 보여주는.",
        "reason": "'후보자들의 이력서(candidates' resumes)'처럼 소유격 관계이고 빈칸 뒤에 관사 없는 명사 resumes가 왔으므로 whose가 정답입니다.",
        "wrongReasons": "A,B,D) 명사 resumes 앞에 소유격 역할을 할 수 없음",
        "keyWords": [
          "candidate",
          "qualified"
        ]
      },
      {
        "id": "gq09_3",
        "sentence": "This is the conference hall _____ the international summit will be held.",
        "options": [
          "which",
          "where",
          "who",
          "what"
        ],
        "answer": 1,
        "chunked": "[S] This / [V] is / [C] the conference hall (where the international summit will be held).",
        "translation": "여기가 / 회의장입니다 / 국제 정상회의가 열릴.",
        "reason": "선행사가 장소(conference hall)이고, 뒷문장 'the international summit will be held(수동태)'가 빠진 성분 없이 완전하므로 관계부사 where가 정답입니다.",
        "wrongReasons": "A) which는 뒷문장이 불완전해야 함 | C) 사람용 | D) 선행사 불가",
        "keyWords": [
          "accommodate",
          "schedule"
        ]
      },
      {
        "id": "gq09_4",
        "sentence": "The branch opened in March, _____ doubled our regional sales.",
        "options": [
          "that",
          "which",
          "who",
          "where"
        ],
        "answer": 1,
        "chunked": "[S] The branch / [V] opened in March, / which doubled our regional sales.",
        "translation": "지점이 / 3월에 문을 열었고 / 그리고 그것은 우리 지역 매출을 두 배로 늘렸다.",
        "reason": "콤마(,) 뒤에서 앞 절 전체를 받아 설명하는 계속적 용법이며, 콤마 뒤에는 that을 쓸 수 없으므로 which가 정답입니다.",
        "wrongReasons": "A) 콤마 뒤 that 절대 불가 | C) 사람용 | D) 뒤에 주어가 빠진 불완전한 절이므로 where 불가",
        "keyWords": [
          "revenue",
          "company"
        ]
      }
    ]
  },
  {
    "id": "g10",
    "order": 10,
    "title": "비교급·최상급 & 가정법 기초",
    "subtitle": "than 보면 비교급, the ~ of/in 보면 최상급! 점수 굳히기 필수 패턴",
    "badge": "실전 10강",
    "summary": "600점에서 800점으로 도약할 때 꼭 나오는 비교 표현과 가정법(도치 포함)의 핵심 짝꿍 공식만 추려 정리했습니다.",
    "keyRules": [
      {
        "rule": "비교급 짝꿍: more / -er ... than + 강조 부사(much, far, even, significantly)",
        "example": "This model is [much more efficient] than the old one.",
        "explain": "비교급 앞을 강조할 때 'very'는 절대 못 쓰고 much/far/even을 씁니다!"
      },
      {
        "rule": "최상급 짝꿍: the + most / -est (+ in 장소 / of 범위 / ever)",
        "example": "It was [the most successful] campaign of the year.",
        "explain": "앞에 the가 있고 범위(of/in)가 보이면 최상급 자리입니다."
      },
      {
        "rule": "원급 비교: as + 형용사/부사 원급 + as",
        "example": "Please reply [as promptly as] possible.",
        "explain": "as ~ as 사이에는 비교급이나 최상급이 아닌 '원래 형태(원급)'가 들어갑니다."
      },
      {
        "rule": "토익 가정법 1순위: Should + 주어 + 동사원형 (If 주어 should ~ 의 도치!)",
        "example": "[Should] you have any questions, please contact us.",
        "explain": "문장 맨 앞에 Should가 나오고 콤마 뒤 명령문이 나오면 '만약 ~하신다면'이라는 정중한 조건문입니다."
      }
    ],
    "tips": "비교급 강조 'very (X) -> much / far / significantly (O)'와 문두 'Should you have ~ (만약 ~있으시면)'는 800점 단골 치트키입니다!",
    "quizzes": [
      {
        "id": "gq10_1",
        "sentence": "The upgraded battery lasts _____ longer than the previous version.",
        "options": [
          "very",
          "much",
          "many",
          "more"
        ],
        "answer": 1,
        "chunked": "[S] The upgraded battery / [V] lasts / much longer than the previous version.",
        "translation": "업그레이드된 배터리는 / 지속된다 / 이전 버전보다 훨씬 더 오래.",
        "reason": "비교급(longer)을 강조할 때는 very가 아니라 much, far, even, significantly를 사용합니다.",
        "wrongReasons": "A) very는 비교급 수식 불가 | C) many는 복수명사 수식 | D) longer에 이미 비교급이 있어 more 중복 불가",
        "keyWords": [
          "improve",
          "substantially"
        ]
      },
      {
        "id": "gq10_2",
        "sentence": "Please return the signed agreement as _____ as possible.",
        "options": [
          "quick",
          "quickly",
          "quicker",
          "quickest"
        ],
        "answer": 1,
        "chunked": "Please [V] return / [O] the signed agreement / as quickly as possible.",
        "translation": "반송해 주세요 / 서명된 계약서를 / 가능한 한 빨리.",
        "reason": "as ~ as 사이에는 원급이 들어가며, 동사 return을 꾸며주므로 부사 원급 quickly가 정답입니다.",
        "wrongReasons": "A) 형용사는 동사 수식 불가 | C) 비교급 불가 | D) 최상급 불가",
        "keyWords": [
          "agreement",
          "promptly"
        ]
      },
      {
        "id": "gq10_3",
        "sentence": "_____ you require further assistance, please call our support line.",
        "options": [
          "Should",
          "Would",
          "Might",
          "Could"
        ],
        "answer": 0,
        "chunked": "Should [S] you [V] require / [O] further assistance, / please [V] call our support line.",
        "translation": "만약 당신이 추가 도움이 필요하시다면 / 저희 지원 라인으로 전화해 주세요.",
        "reason": "'If you should require ~'에서 If가 생략되고 Should가 문장 맨 앞으로 도치된 토익 초빈출 정중한 조건 표현입니다.",
        "wrongReasons": "B,C,D) If 생략 도치 구문에서 미래/정중한 조건에는 Should만 가능",
        "keyWords": [
          "require",
          "contact"
        ]
      },
      {
        "id": "gq10_4",
        "sentence": "Ms. Seo received the _____ rating among all sales representatives.",
        "options": [
          "high",
          "higher",
          "highest",
          "highly"
        ],
        "answer": 2,
        "chunked": "[S] Ms. Seo / [V] received / [O] the highest rating / among all sales representatives.",
        "translation": "서 씨는 / 받았다 / 가장 높은 평가를 / 모든 영업 사원들 중에서.",
        "reason": "정관사 the와 범위 표현 'among all ~'이 있으므로 최상급 highest가 정답입니다.",
        "wrongReasons": "A) 원급 | B) 비교급(than 필요) | D) 부사",
        "keyWords": [
          "promote",
          "efficient"
        ]
      }
    ]
  }
];
