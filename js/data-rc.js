// 진단 테스트 10문항 + RC Part 5(20), Part 6(3지문 12문항), Part 7(4지문 12문항)
window.DIAGNOSTIC_QUIZ = [
  {
    "id": "diag1",
    "skill": "품사",
    "sentence": "Our team needs a _____ assistant to help with scheduling.",
    "options": [
      "rely",
      "reliable",
      "reliably",
      "reliability"
    ],
    "answer": 1,
    "explain": "관사(a)와 명사(assistant) 사이에는 명사를 꾸미는 형용사 reliable이 들어갑니다."
  },
  {
    "id": "diag2",
    "skill": "수일치",
    "sentence": "Every employee in the office _____ a personal computer.",
    "options": [
      "use",
      "uses",
      "using",
      "are using"
    ],
    "answer": 1,
    "explain": "Every + 단수명사(employee)는 단수 취급하므로 동사에 -s를 붙인 uses가 정답입니다."
  },
  {
    "id": "diag3",
    "skill": "전치사·접속사",
    "sentence": "The picnic was canceled _____ the sudden rainstorm.",
    "options": [
      "because",
      "although",
      "due to",
      "while"
    ],
    "answer": 2,
    "explain": "빈칸 뒤에 동사 없이 명사구(the sudden rainstorm)만 있으므로 전치사구 due to가 정답입니다."
  },
  {
    "id": "diag4",
    "skill": "시제",
    "sentence": "Ms. Kim _____ the marketing department two years ago.",
    "options": [
      "joins",
      "joined",
      "will join",
      "has joined"
    ],
    "answer": 1,
    "explain": "two years ago(2년 전)라는 명백한 과거 시점이 있으므로 단순 과거 joined가 정답입니다."
  },
  {
    "id": "diag5",
    "skill": "어휘",
    "sentence": "Please _____ your flight reservation before going to the airport.",
    "options": [
      "confirm",
      "retire",
      "fluctuate",
      "prohibit"
    ],
    "answer": 0,
    "explain": "공항 가기 전에 항공편 예약을 '확인/확정하다(confirm)'가 문맥상 자연스럽습니다."
  },
  {
    "id": "diag6",
    "skill": "수동태",
    "sentence": "All damaged products will _____ free of charge.",
    "options": [
      "replace",
      "replacing",
      "be replaced",
      "replaced"
    ],
    "answer": 2,
    "explain": "제품은 교체되는 대상이고 뒤에 목적어가 없으므로 조동사 뒤 수동태 be replaced가 정답입니다."
  },
  {
    "id": "diag7",
    "skill": "준동사",
    "sentence": "We are considering _____ a new branch in Gwangju.",
    "options": [
      "open",
      "to open",
      "opening",
      "opened"
    ],
    "answer": 2,
    "explain": "동사 consider(고려하다)는 목적어로 동명사(-ing)를 취합니다."
  },
  {
    "id": "diag8",
    "skill": "전치사·접속사",
    "sentence": "_____ the store is small, it offers a wide selection of books.",
    "options": [
      "Despite",
      "During",
      "Although",
      "Without"
    ],
    "answer": 2,
    "explain": "빈칸 뒤에 주어(the store)+동사(is)가 있으므로 양보 접속사 Although가 정답입니다."
  },
  {
    "id": "diag9",
    "skill": "관계사",
    "sentence": "The candidate _____ won the interview starts next Monday.",
    "options": [
      "which",
      "who",
      "whose",
      "where"
    ],
    "answer": 1,
    "explain": "선행사(The candidate)가 사람이고 뒤에 동사(won)가 바로 오므로 주격 관계대명사 who가 정답입니다."
  },
  {
    "id": "diag10",
    "skill": "어휘",
    "sentence": "Attendance at the fire safety seminar is _____ for all staff.",
    "options": [
      "mandatory",
      "obsolete",
      "adjacent",
      "tentative"
    ],
    "answer": 0,
    "explain": "전 직원에게 화재 안전 세미나 참석이 '의무적인(mandatory)'이라는 뜻이 가장 적절합니다."
  }
];

window.RC_PART5 = [
  {
    "id": "p5_01",
    "category": "품사",
    "sentence": "Please read the instructions _____ before assembling the desk.",
    "options": [
      "care",
      "careful",
      "carefully",
      "carefulness"
    ],
    "answer": 2,
    "chunked": "Please [V] read / [O] the instructions / carefully / before assembling the desk.",
    "translation": "지시사항을 읽어 주세요 / 주의 깊게 / 책상을 조립하기 전에.",
    "reason": "동사 read와 목적어 the instructions가 이미 완전하므로 동사를 수식하는 부사 carefully가 정답입니다.",
    "wrongReasons": "A) 명사/동사 | B) 형용사는 동사 수식 불가 | D) 명사",
    "keyWords": [
      "prepare",
      "necessary"
    ]
  },
  {
    "id": "p5_02",
    "category": "품사",
    "sentence": "The company announced a major _____ in its delivery network.",
    "options": [
      "expand",
      "expanding",
      "expansion",
      "expansive"
    ],
    "answer": 2,
    "chunked": "[S] The company / [V] announced / [O] a major expansion / in its delivery network.",
    "translation": "회사는 / 발표했다 / 대규모 확장을 / 배송 네트워크의.",
    "reason": "관사(a) + 형용사(major) 뒤에는 명사 자리입니다. -sion으로 끝나는 명사 expansion(확장)이 정답입니다.",
    "wrongReasons": "A) 동사 | B) 분사 | D) 형용사",
    "keyWords": [
      "deliver",
      "company"
    ]
  },
  {
    "id": "p5_03",
    "category": "수일치",
    "sentence": "A list of approved office suppliers _____ posted on the intranet.",
    "options": [
      "were",
      "are",
      "is",
      "have"
    ],
    "answer": 2,
    "chunked": "[S] A list (of approved office suppliers) / [V] is posted / on the intranet.",
    "translation": "승인된 사무용품 공급업체 목록이 / 게시되어 있다 / 사내망에.",
    "reason": "전치사구(of ~ suppliers)를 제외하면 진짜 주어는 단수 명사 A list입니다. 수동태 단수 is가 정답입니다.",
    "wrongReasons": "A,B) 복수 | D) have posted는 능동태(목록이 직접 게시할 수 없음)",
    "keyWords": [
      "approve",
      "office"
    ]
  },
  {
    "id": "p5_04",
    "category": "시제",
    "sentence": "Since 2020, TechnoCorp _____ over 300 eco-friendly patents.",
    "options": [
      "develops",
      "developed",
      "has developed",
      "will develop"
    ],
    "answer": 2,
    "chunked": "Since 2020, / [S] TechnoCorp / [V] has developed / [O] over 300 eco-friendly patents.",
    "translation": "2020년 이래로 / 테크노코프는 / 개발해 왔다 / 300개 이상의 친환경 특허를.",
    "reason": "'Since + 과거 연도'는 과거부터 현재까지의 계속·결과를 나타내므로 현재완료 has developed가 정답입니다.",
    "wrongReasons": "A) 단순 현재 | B) 단순 과거는 since와 부적합 | D) 미래 시제",
    "keyWords": [
      "improve",
      "efficient"
    ]
  },
  {
    "id": "p5_05",
    "category": "수동태",
    "sentence": "All travel expenses must _____ with original receipts.",
    "options": [
      "submit",
      "submitting",
      "be submitted",
      "submitted"
    ],
    "answer": 2,
    "chunked": "[S] All travel expenses / [V] must be submitted / with original receipts.",
    "translation": "모든 출장 경비는 / 제출되어야 한다 / 원본 영수증과 함께.",
    "reason": "경비(expenses)는 제출되는 대상이며 빈칸 뒤에 목적어 없이 전치사 with가 왔습니다. 조동사 뒤 수동태 be submitted가 정답입니다.",
    "wrongReasons": "A) 능동 동사원형 | B) -ing 불가 | D) 조동사 must 뒤 p.p. 단독 불가",
    "keyWords": [
      "expense",
      "receipt"
    ]
  },
  {
    "id": "p5_06",
    "category": "전치사·접속사",
    "sentence": "_____ the high cost of raw materials, we kept our retail prices unchanged.",
    "options": [
      "Although",
      "Even though",
      "Despite",
      "Because"
    ],
    "answer": 2,
    "chunked": "Despite the high cost (of raw materials), / [S] we / [V] kept / [O] our retail prices / [OC] unchanged.",
    "translation": "원자재의 높은 비용에도 불구하고 / 우리는 / 유지했다 / 소매 가격을 / 변동 없이.",
    "reason": "빈칸 뒤에 동사 없이 명사구(the high cost of raw materials)만 있으므로 전치사 Despite가 정답입니다.",
    "wrongReasons": "A,B,D) 모두 접속사로 뒤에 주어+동사가 필요함",
    "keyWords": [
      "despite",
      "price"
    ]
  },
  {
    "id": "p5_07",
    "category": "전치사·접속사",
    "sentence": "Visitors must sign in at the lobby _____ entering the main building.",
    "options": [
      "prior to",
      "while",
      "because",
      "unless"
    ],
    "answer": 0,
    "chunked": "[S] Visitors / [V] must sign in / at the lobby / prior to entering the main building.",
    "translation": "방문객들은 / 로비에서 서명해야 한다 / 본관에 들어가기 전에.",
    "reason": "'~이전에' 뜻의 전치사구 prior to 뒤에는 명사 또는 동명사(entering)가 자연스럽게 옵니다.",
    "wrongReasons": "B) while entering은 '들어가는 동안 서명'으로 문맥 어색 | C,D) 접속사로 의미·형태 부적절",
    "keyWords": [
      "prior to",
      "mandatory"
    ]
  },
  {
    "id": "p5_08",
    "category": "준동사",
    "sentence": "We apologize for the delay in _____ your warranty claim.",
    "options": [
      "process",
      "processed",
      "processing",
      "to process"
    ],
    "answer": 2,
    "chunked": "[S] We / [V] apologize / for the delay / in processing your warranty claim.",
    "translation": "우리는 사과드립니다 / 지연에 대해 / 귀하의 보증 청구를 처리하는 데 있어서의.",
    "reason": "전치사 in 뒤에는 명사나 동명사가 와야 합니다. 뒤에 목적어(your warranty claim)가 있으므로 동명사 processing이 정답입니다.",
    "wrongReasons": "A) 동사원형 | B) 과거분사(뒤에 목적어 있음) | D) 전치사 뒤 to부정사 불가",
    "keyWords": [
      "warranty",
      "promptly"
    ]
  },
  {
    "id": "p5_09",
    "category": "분사",
    "sentence": "Please attach your _____ resume when submitting the online form.",
    "options": [
      "update",
      "updating",
      "updated",
      "updates"
    ],
    "answer": 2,
    "chunked": "Please [V] attach / [O] your updated resume / when submitting the online form.",
    "translation": "첨부해 주세요 / 당신의 최신(업데이트된) 이력서를 / 온라인 양식을 제출할 때.",
    "reason": "이력서(resume)는 최신 내용으로 '업데이트된' 수동·완료 상태이므로 과거분사 updated가 정답입니다.",
    "wrongReasons": "A) 동사 | B) 능동 현재분사 | D) 동사/복수명사",
    "keyWords": [
      "submit",
      "revise"
    ]
  },
  {
    "id": "p5_10",
    "category": "관계사",
    "sentence": "Customers _____ purchase over 50 dollars receive free express shipping.",
    "options": [
      "which",
      "who",
      "whose",
      "whom"
    ],
    "answer": 1,
    "chunked": "[S] Customers (who purchase over 50 dollars) / [V] receive / [O] free express shipping.",
    "translation": "고객들은 (50달러 이상 구매하는) / 받는다 / 무료 빠른 배송을.",
    "reason": "선행사 Customers가 사람이고 빈칸 뒤에 바로 동사 purchase가 나오므로 주격 관계대명사 who가 정답입니다.",
    "wrongReasons": "A) 사물용 | C) 소유격 뒤에는 명사 필요 | D) 목적격 뒤에는 주어+동사 필요",
    "keyWords": [
      "customer",
      "shipment"
    ]
  },
  {
    "id": "p5_11",
    "category": "어휘",
    "sentence": "The board decided to _____ the product launch until next spring.",
    "options": [
      "postpone",
      "attend",
      "comply",
      "exceed"
    ],
    "answer": 0,
    "chunked": "[S] The board / [V] decided / [O] to postpone the product launch / until next spring.",
    "translation": "이사회는 / 결정했다 / 제품 출시를 연기하기로 / 내년 봄까지.",
    "reason": "'until next spring(내년 봄까지)'과 자연스럽게 어울리는 동사는 postpone(연기하다)입니다.",
    "wrongReasons": "B) 참석하다 | C) 준수하다(with 필요) | D) 초과하다",
    "keyWords": [
      "postpone",
      "until"
    ]
  },
  {
    "id": "p5_12",
    "category": "어휘",
    "sentence": "Full-time employees are _____ for paid parental leave after six months.",
    "options": [
      "eligible",
      "adjacent",
      "obsolete",
      "tentative"
    ],
    "answer": 0,
    "chunked": "[S] Full-time employees / [V] are / [C] eligible for paid parental leave / after six months.",
    "translation": "정규직 직원들은 / 자격이 있다 / 유급 육아 휴직을 받을 / 6개월 후에.",
    "reason": "'be eligible for ~ (~할 자격이 있다)'는 토익에서 매우 자주 나오는 필수 숙어입니다.",
    "wrongReasons": "B) 인접한(to와 짝꿍) | C) 구식의 | D) 잠정적인",
    "keyWords": [
      "eligible",
      "employee"
    ]
  },
  {
    "id": "p5_13",
    "category": "어휘",
    "sentence": "The hotel offers _____ shuttle service between the terminal and the lobby.",
    "options": [
      "complimentary",
      "confidential",
      "stringent",
      "unanimous"
    ],
    "answer": 0,
    "chunked": "[S] The hotel / [V] offers / [O] complimentary shuttle service / between the terminal and the lobby.",
    "translation": "그 호텔은 / 제공한다 / 무료 셔틀 서비스를 / 터미널과 로비 사이에.",
    "reason": "호텔이 투숙객에게 제공하는 '무료의(complimentary)' 셔틀 서비스가 문맥에 딱 맞습니다.",
    "wrongReasons": "B) 기밀의 | C) 엄격한 | D) 만장일치의",
    "keyWords": [
      "complimentary",
      "hotel"
    ]
  },
  {
    "id": "p5_14",
    "category": "시제",
    "sentence": "Once the technician _____ the router, internet access will be restored.",
    "options": [
      "replaces",
      "will replace",
      "replaced",
      "replacing"
    ],
    "answer": 0,
    "chunked": "Once [S] the technician [V] replaces [O] the router, / [S] internet access / [V] will be restored.",
    "translation": "기술자가 라우터를 교체하자마자 / 인터넷 접속이 / 복구될 것이다.",
    "reason": "시간 접속사 Once 절 안에서는 미래의 일이라도 현재 시제를 씁니다. 주어가 단수이므로 replaces가 정답입니다.",
    "wrongReasons": "B) 시간 부사절에 will 불가 | C) 주절이 미래이므로 시제 불일치 | D) 정동사 아님",
    "keyWords": [
      "maintenance",
      "equipment"
    ]
  },
  {
    "id": "p5_15",
    "category": "품사",
    "sentence": "The new inventory system is _____ faster than the old spreadsheet.",
    "options": [
      "substantial",
      "substantially",
      "substance",
      "substantiate"
    ],
    "answer": 1,
    "chunked": "[S] The new inventory system / [V] is / [C] substantially faster / than the old spreadsheet.",
    "translation": "새 재고 시스템은 / ~이다 / 상당히 더 빠르다 / 기존 스프레드시트보다.",
    "reason": "비교급 형용사 faster를 앞에서 꾸며주는 강조 부사 substantially(상당히)가 정답입니다.",
    "wrongReasons": "A) 형용사 | C) 명사 | D) 동사",
    "keyWords": [
      "inventory",
      "substantially"
    ]
  },
  {
    "id": "p5_16",
    "category": "어휘",
    "sentence": "All client financial records must remain strictly _____ at all times.",
    "options": [
      "confidential",
      "available",
      "lucrative",
      "preliminary"
    ],
    "answer": 0,
    "chunked": "[S] All client financial records / [V] must remain / [C] strictly confidential / at all times.",
    "translation": "모든 고객 재무 기록은 / 유지되어야 한다 / 엄격히 기밀로 / 항상.",
    "reason": "고객의 재무 기록(financial records)은 엄격히 기밀(confidential)로 유지해야 합니다.",
    "wrongReasons": "B) 이용 가능한 | C) 수익성 좋은 | D) 예비의",
    "keyWords": [
      "confidential",
      "mandatory"
    ]
  },
  {
    "id": "p5_17",
    "category": "어휘",
    "sentence": "The company will _____ employees for approved business dinner costs.",
    "options": [
      "reimburse",
      "curb",
      "fluctuate",
      "commence"
    ],
    "answer": 0,
    "chunked": "[S] The company / [V] will reimburse / [O] employees / for approved business dinner costs.",
    "translation": "회사는 / 비용을 환급해 줄 것이다 / 직원들에게 / 승인된 업무 저녁 식사 비용에 대해.",
    "reason": "'reimburse A for B (A에게 B 비용을 환급/상환하다)'는 토익 빈출 표현입니다.",
    "wrongReasons": "B) 억제하다 | C) 변동하다 | D) 시작하다",
    "keyWords": [
      "reimburse",
      "expense"
    ]
  },
  {
    "id": "p5_18",
    "category": "전치사·접속사",
    "sentence": "We will keep the discount offer active _____ the end of this week.",
    "options": [
      "until",
      "between",
      "without",
      "regarding"
    ],
    "answer": 0,
    "chunked": "[S] We / [V] will keep / [O] the discount offer / [OC] active / until the end of this week.",
    "translation": "우리는 / 할인 혜택을 활성 상태로 유지할 것이다 / 이번 주 말까지.",
    "reason": "특정 시점까지 상태가 계속 이어질 때 전치사 until(~까지 계속)을 사용합니다.",
    "wrongReasons": "B) ~사이에 | C) ~없이 | D) ~에 관하여",
    "keyWords": [
      "discount",
      "until"
    ]
  },
  {
    "id": "p5_19",
    "category": "분사",
    "sentence": "The seminar _____ by Dr. Han attracted more than 150 engineers.",
    "options": [
      "organizing",
      "organized",
      "organize",
      "organizes"
    ],
    "answer": 1,
    "chunked": "[S] The seminar (organized by Dr. Han) / [V] attracted / [O] more than 150 engineers.",
    "translation": "세미나는 (한 박사에 의해 기획된) / 끌어모았다 / 150명 이상의 엔지니어들을.",
    "reason": "본동사는 attracted이고, 세미나는 기획'된' 대상이며 뒤에 by Dr. Han이 왔으므로 과거분사 organized가 정답입니다.",
    "wrongReasons": "A) 능동 현재분사 불가 | C,D) 문장에 동사가 2개가 됨",
    "keyWords": [
      "attend",
      "schedule"
    ]
  },
  {
    "id": "p5_20",
    "category": "어휘",
    "sentence": "All manufacturing sites must _____ with local environmental regulations.",
    "options": [
      "comply",
      "negotiate",
      "expedite",
      "allocate"
    ],
    "answer": 0,
    "chunked": "[S] All manufacturing sites / [V] must comply / with local environmental regulations.",
    "translation": "모든 제조 현장은 / 준수해야 한다 / 지역 환경 규정을.",
    "reason": "'comply with + 규정/법률 (~을 준수하다)'는 토익 필수 짝꿍 표현입니다.",
    "wrongReasons": "B) 협상하다 | C) 신속 처리하다 | D) 할당하다",
    "keyWords": [
      "comply",
      "stringent"
    ]
  }
];

window.RC_PART6 = [
  {
    "id": "p6_1",
    "title": "지문 1. 사내 카페테리아 리모델링 안내 (이메일)",
    "type": "Email",
    "header": "To: All Staff | From: Facilities Management | Subject: Cafeteria Renovation",
    "passage": "Dear Team,\n\nPlease be advised that the second-floor cafeteria will close next Monday for a full [1]. During this period, workers will install new kitchen appliances and expand the seating area.\n\n[2], the first-floor break room will offer complimentary coffee, tea, and packaged sandwiches every morning. We have also arranged a 15 percent discount at two nearby cafes [3] to our building.\n\n[4] We appreciate your patience while we improve our workplace facilities.\n\nBest regards,\nFacilities Team",
    "questions": [
      {
        "id": "p6_1_q1",
        "num": 1,
        "options": [
          "renovate",
          "renovated",
          "renovation",
          "renovating"
        ],
        "answer": 2,
        "chunked": "will close next Monday / for a full renovation.",
        "translation": "다음 주 월요일에 문을 닫을 것입니다 / 전면 보수를 위해.",
        "reason": "관사(a) + 형용사(full) 뒤이므로 명사 renovation이 정답입니다.",
        "wrongReasons": "A) 동사 | B,D) 분사"
      },
      {
        "id": "p6_1_q2",
        "num": 2,
        "options": [
          "In the meantime",
          "Therefore",
          "Otherwise",
          "Instead of"
        ],
        "answer": 0,
        "chunked": "In the meantime, / the first-floor break room will offer complimentary coffee...",
        "translation": "그동안에 / 1층 휴게실에서는 무료 커피를 제공할 것입니다...",
        "reason": "공사 기간 동안 임시 대안을 안내하므로 '그동안에(In the meantime)'가 문맥상 자연스럽습니다.",
        "wrongReasons": "B) 그러므로(인과 어색) | C) 그렇지 않으면 | D) 전치사구로 콤마 앞 단독 부사 불가"
      },
      {
        "id": "p6_1_q3",
        "num": 3,
        "options": [
          "adjacent",
          "eligible",
          "mandatory",
          "confidential"
        ],
        "answer": 0,
        "chunked": "at two nearby cafes / adjacent to our building.",
        "translation": "근처 카페 두 곳에서 / 우리 건물 바로 옆에 있는.",
        "reason": "'adjacent to ~ (~에 인접한/바로 옆의)'는 전치사 to와 짝을 이루는 핵심 형용사입니다.",
        "wrongReasons": "B) 자격 있는(for) | C) 의무적인 | D) 기밀의"
      },
      {
        "id": "p6_1_q4",
        "num": 4,
        "options": [
          "The cafeteria is scheduled to reopen on May 15.",
          "Please submit your vacation request by Friday.",
          "Our sales figures increased sharply last quarter.",
          "All laptops must be returned to the IT desk."
        ],
        "answer": 0,
        "chunked": "[문장 삽입] The cafeteria is scheduled to reopen on May 15.",
        "translation": "카페테리아는 5월 15일에 재개장할 예정입니다.",
        "reason": "리모델링 폐쇄와 임시 대안 안내 뒤에 '언제 다시 문을 여는지(재개장 일정)'를 알려주는 A가 가장 자연스럽습니다.",
        "wrongReasons": "B) 휴가 신청 무관 | C) 매출 무관 | D) 노트북 반납 무관"
      }
    ]
  },
  {
    "id": "p6_2",
    "title": "지문 2. 온라인 주문 배송 지연 사과문 (고객 안내)",
    "type": "Notice",
    "header": "From: GreenHome Customer Care | Subject: Update on Order #4821",
    "passage": "Dear Ms. Jung,\n\nThank you for shopping with GreenHome. We are writing [1] your recent order for the ergonomic office chair.\n\n[2] an unexpected shortage at our supplier's warehouse, your shipment has been delayed by three business days. We sincerely apologize for any inconvenience this may cause.\n\n[3] To make up for the delay, we have added a 10-dollar credit to your account. Your chair is now packed and [4] by Thursday afternoon.\n\nSincerely,\nGreenHome Support",
    "questions": [
      {
        "id": "p6_2_q1",
        "num": 1,
        "options": [
          "regarding",
          "despite",
          "unless",
          "whereas"
        ],
        "answer": 0,
        "chunked": "We are writing / regarding your recent order...",
        "translation": "저희는 글을 쓰고 있습니다 / 귀하의 최근 주문에 관하여...",
        "reason": "이메일 도입부에서 '~에 관하여' 주제를 밝히는 전치사 regarding이 정답입니다.",
        "wrongReasons": "B) ~에도 불구하고 | C) ~하지 않으면 | D) ~인 반면에"
      },
      {
        "id": "p6_2_q2",
        "num": 2,
        "options": [
          "Because",
          "Although",
          "Due to",
          "While"
        ],
        "answer": 2,
        "chunked": "Due to an unexpected shortage / at our supplier's warehouse...",
        "translation": "예상치 못한 부족 때문에 / 공급업체 창고의...",
        "reason": "뒤에 동사 없이 명사구(an unexpected shortage)만 왔으므로 전치사구 Due to가 정답입니다.",
        "wrongReasons": "A,B,D) 모두 접속사로 뒤에 주어+동사가 필요함"
      },
      {
        "id": "p6_2_q3",
        "num": 3,
        "options": [
          "We are currently hiring new warehouse staff.",
          "Our team is working hard to expedite your delivery.",
          "Please visit our showroom to inspect our new sofas.",
          "The annual winter sale ended last Sunday."
        ],
        "answer": 1,
        "chunked": "[문장 삽입] Our team is working hard to expedite your delivery.",
        "translation": "저희 팀은 귀하의 배송을 신속히 처리하기 위해 열심히 노력하고 있습니다.",
        "reason": "배송 지연 사과 바로 뒤에 '배송을 빠르게 처리하려 노력 중이다'라고 이어지는 B가 자연스럽습니다.",
        "wrongReasons": "A) 채용 무관 | C) 쇼룸 방문 무관 | D) 겨울 세일 무관"
      },
      {
        "id": "p6_2_q4",
        "num": 4,
        "options": [
          "will arrive",
          "arrived",
          "arriving",
          "has arrived"
        ],
        "answer": 0,
        "chunked": "Your chair is now packed / and will arrive by Thursday afternoon.",
        "translation": "귀하의 의자는 이제 포장되었고 / 목요일 오후까지 도착할 것입니다.",
        "reason": "지금 포장이 끝났고 앞으로 목요일 오후까지 도착할 예정이므로 미래 시제 will arrive가 정답입니다.",
        "wrongReasons": "B) 과거 | C) 정동사 아님 | D) 이미 도착했다면 문맥 모순"
      }
    ]
  },
  {
    "id": "p6_3",
    "title": "지문 3. 신입 사원 오리엔테이션 공지 (사내 메모)",
    "type": "Memo",
    "header": "MEMO | To: Newly Hired Employees | Date: March 2",
    "passage": "Welcome to Hanbit Energy! We are thrilled to have you join our team. All new hires are required to [1] the orientation workshop this Friday at 9:30 a.m. in Conference Room B.\n\nDuring the morning session, HR managers will explain company policies, health benefits, and the payroll system. [2] Please bring a photo ID so that we can issue your building access card [3].\n\nLunch will be provided at noon. [4], you will meet your department supervisor and tour your work area.\n\nHuman Resources Department",
    "questions": [
      {
        "id": "p6_3_q1",
        "num": 1,
        "options": [
          "attend",
          "attend to",
          "attending",
          "attendance"
        ],
        "answer": 0,
        "chunked": "All new hires / are required / to attend the orientation workshop...",
        "translation": "모든 신입 사원은 / 요구된다 / 오리엔테이션 워크숍에 참석하도록...",
        "reason": "be required to + 동사원형 구조이며, attend는 전치사 없이 목적어를 바로 받는 타동사입니다.",
        "wrongReasons": "B) attend to는 '~을 처리하다' | C) 동명사 불가 | D) 명사 불가"
      },
      {
        "id": "p6_3_q2",
        "num": 2,
        "options": [
          "Attendance at this session is mandatory for all new staff.",
          "The parking garage will be closed for painting next week.",
          "Please submit your final tax forms by December 31.",
          "Our office moved to a new tower two years ago."
        ],
        "answer": 0,
        "chunked": "[문장 삽입] Attendance at this session is mandatory for all new staff.",
        "translation": "이 세션 참석은 모든 신입 직원에게 의무입니다.",
        "reason": "오전 세션 내용 설명 뒤에 참석이 필수임을 강조하고 신분증 지참을 안내하는 A가 가장 자연스럽습니다.",
        "wrongReasons": "B,C,D) 오리엔테이션 내용과 무관"
      },
      {
        "id": "p6_3_q3",
        "num": 3,
        "options": [
          "prompt",
          "promptly",
          "promptness",
          "prompted"
        ],
        "answer": 1,
        "chunked": "so that we can issue / your building access card / promptly.",
        "translation": "우리가 발급할 수 있도록 / 건물 출입 카드를 / 신속하게.",
        "reason": "동사 issue + 목적어(your building access card) 뒤에서 동사를 꾸미는 부사 promptly가 정답입니다.",
        "wrongReasons": "A) 형용사 | C) 명사 | D) 과거분사"
      },
      {
        "id": "p6_3_q4",
        "num": 4,
        "options": [
          "Subsequently",
          "However",
          "Despite",
          "Unless"
        ],
        "answer": 0,
        "chunked": "Lunch will be provided at noon. / Subsequently, / you will meet your department supervisor...",
        "translation": "점심이 정오에 제공될 것입니다. / 그 후에, / 부서 상사를 만나게 될 것입니다...",
        "reason": "점심 식사 이후에 이어지는 일정을 연결하므로 '그 후에(Subsequently)'가 정답입니다.",
        "wrongReasons": "B) 그러나(역접 어색) | C) 전치사 | D) 접속사"
      }
    ]
  }
];

window.RC_PART7 = [
  {
    "id": "p7_1",
    "title": "지문 1. 사내 세미나 일정 변경 이메일 (Single Passage)",
    "type": "Email",
    "passage": "From: Minjun Park <m.park@solartech.co.kr>\nTo: Engineering Team\nDate: April 14\nSubject: Change of Venue for Friday's Seminar\n\nHello everyone,\n\nThis is a quick reminder about our Smart Grid Technology Seminar scheduled for this Friday, April 18, at 2:00 p.m. Due to the high number of attendees—over 90 staff members have registered—we have moved the event from Room 302 to the Main Auditorium on the first floor.\n\nPlease note that the start time remains unchanged. Printed handouts will be distributed at the entrance, so you do not need to print the slides in advance. However, please bring your employee badge for attendance verification.\n\nIf you have any questions, feel free to reply to this email.\n\nBest,\nMinjun Park",
    "translation": "안녕하세요 여러분, 이번 금요일 4월 18일 오후 2시로 예정된 스마트 그리드 기술 세미나에 대한 간단한 알림입니다. 90명 넘는 직원이 등록하는 등 많은 참석자 수 때문에, 행사를 302호에서 1층 대강당(Main Auditorium)으로 옮겼습니다. 시작 시간은 변동이 없음을 참고하세요. 인쇄된 유인물이 입구에서 배포될 예정이니 슬라이드를 미리 출력하실 필요는 없습니다. 하지만 출석 확인을 위해 사원증을 지참해 주세요.",
    "questions": [
      {
        "id": "p7_1_q1",
        "question": "Why was the seminar moved to a different location?",
        "options": [
          "Room 302 is being renovated.",
          "More people registered than expected.",
          "The speaker requested a larger screen.",
          "The start time was moved earlier."
        ],
        "answer": 1,
        "evidence": "Due to the high number of attendees—over 90 staff members have registered—we have moved the event...",
        "reason": "90명 이상 등록한 '많은 참석자 수(high number of attendees)' 때문에 대강당으로 옮겼으므로 B(예상보다 많은 인원 등록)가 패러프레이징 정답입니다.",
        "wrongReasons": "A) 공사 언급 없음 | C) 스크린 요청 없음 | D) 시작 시간은 변동 없음(unchanged)"
      },
      {
        "id": "p7_1_q2",
        "question": "What are attendees asked to bring to the seminar?",
        "options": [
          "Printed presentation slides",
          "A laptop computer",
          "Their employee identification badge",
          "A registration fee"
        ],
        "answer": 2,
        "evidence": "However, please bring your employee badge for attendance verification.",
        "reason": "슬라이드는 미리 출력할 필요 없고(do not need to print), 출석 확인용 사원증(employee badge)을 지참하라고 명시되어 있습니다.",
        "wrongReasons": "A) 출력 불필요 | B,D) 본문 언급 없음"
      },
      {
        "id": "p7_1_q3",
        "question": "What is indicated about the seminar?",
        "options": [
          "It will begin at 2:00 p.m.",
          "It has been postponed until next week.",
          "Only managers are invited.",
          "Lunch will be served before it starts."
        ],
        "answer": 0,
        "evidence": "scheduled for this Friday, April 18, at 2:00 p.m. ... the start time remains unchanged.",
        "reason": "오후 2시로 예정되어 있고 시작 시간은 변하지 않았다(remains unchanged)고 했으므로 A가 정답입니다.",
        "wrongReasons": "B) 연기 안 됨 | C) 90명+ 직원 대상 | D) 점심 언급 없음"
      }
    ]
  },
  {
    "id": "p7_2",
    "title": "지문 2. 지역 도서관 이용 안내 공고 (Notice)",
    "type": "Notice",
    "passage": "GWANGJU CENTRAL LIBRARY — SUMMER HOURS NOTICE\n\nStarting June 1, Gwangju Central Library will extend its weekday operating hours to better serve students and working professionals. The library will be open from 8:00 a.m. to 10:00 p.m., Monday through Friday. Weekend hours will remain 9:00 a.m. to 6:00 p.m.\n\nIn addition, a new quiet study zone with 40 power-equipped desks has opened on the third floor. Seats in this zone must be reserved through our mobile app up to two days in advance. Library cardholders may reserve a seat for up to four hours per day at no cost.\n\nFor assistance with the mobile app, please visit the information desk on the first floor.",
    "translation": "광주 중앙 도서관 — 하절기 운영 시간 안내. 6월 1일부터 학생과 직장인들을 더 잘 지원하기 위해 평일 운영 시간을 연장합니다. 월~금 오전 8시부터 밤 10시까지 운영합니다. 주말 시간은 오전 9시~오후 6시로 유지됩니다. 또한 3층에 콘센트가 구비된 책상 40석 규모의 새 정숙 열람실이 문을 열었습니다. 좌석은 모바일 앱으로 최대 이틀 전부터 예약해야 합니다. 도서관 회원증 소지자는 하루 최대 4시간까지 무료로 예약할 수 있습니다.",
    "questions": [
      {
        "id": "p7_2_q1",
        "question": "What will change on June 1?",
        "options": [
          "Weekend closing times will be earlier.",
          "The library will stay open longer on weekdays.",
          "Membership fees will be introduced.",
          "The third floor will close for repairs."
        ],
        "answer": 1,
        "evidence": "Starting June 1, Gwangju Central Library will extend its weekday operating hours...",
        "reason": "'extend its weekday operating hours(평일 운영 시간 연장)' = 'stay open longer on weekdays(B)'로 패러프레이징되었습니다.",
        "wrongReasons": "A) 주말 시간 유지 | C) 무료 이용(at no cost) | D) 3층에 새 구역 오픈"
      },
      {
        "id": "p7_2_q2",
        "question": "How can visitors book a desk in the new quiet study zone?",
        "options": [
          "By calling the library",
          "By signing a sheet on the third floor",
          "By using a mobile application",
          "By emailing the front desk"
        ],
        "answer": 2,
        "evidence": "Seats in this zone must be reserved through our mobile app up to two days in advance.",
        "reason": "좌석은 반드시 모바일 앱(mobile app)을 통해 예약해야 한다고 명시되어 있습니다.",
        "wrongReasons": "A,B,D) 본문과 불일치"
      },
      {
        "id": "p7_2_q3",
        "question": "What is true about the quiet study zone?",
        "options": [
          "It is free for library cardholders.",
          "Seats can be booked for six hours a day.",
          "It is located on the first floor.",
          "Power outlets are not available."
        ],
        "answer": 0,
        "evidence": "Library cardholders may reserve a seat for up to four hours per day at no cost.",
        "reason": "'at no cost(무료로)' = 'free(A)'입니다. 핵심 패러프레이징!",
        "wrongReasons": "B) 최대 4시간 | C) 3층 위치 | D) 콘센트 구비(power-equipped)"
      }
    ]
  },
  {
    "id": "p7_3",
    "title": "지문 3. 사내 메신저 대화 (Text Message Chain)",
    "type": "Chat",
    "passage": "Jisoo Kim (10:12 AM): Hi Daniel, have you finished checking the printer in the design room? We need to print 30 color brochures before the client arrives at 1:00 PM.\n\nDaniel Lee (10:15 AM): I just looked at it. It is completely out of blue ink, and we do not have any spare cartridges in the supply closet.\n\nJisoo Kim (10:16 AM): Oh no! Can we order one with same-day delivery?\n\nDaniel Lee (10:18 AM): Same-day shipping takes at least four hours, so it will not get here in time. Instead, why don't I walk over to QuickPrint across the street? They can print and bind the brochures in 30 minutes.\n\nJisoo Kim (10:19 AM): That works! Please keep the receipt so accounting can reimburse you.",
    "translation": "지수(10:12): 대니얼, 디자인실 프린터 확인 끝났나요? 오후 1시에 고객이 오기 전에 컬러 브로슈어 30부를 출력해야 해요. / 대니얼(10:15): 방금 봤는데 파란 잉크가 완전히 떨어졌고 비품실에 여분 카트리지도 없어요. / 지수(10:16): 이런! 당일 배송으로 주문할 수 있을까요? / 대니얼(10:18): 당일 배송도 최소 4시간 걸려서 제때 못 와요. 대신 제가 길 건너 QuickPrint에 걸어가 볼까요? 거기선 30분 만에 출력하고 제본해 줘요. / 지수(10:19): 좋네요! 회계팀에서 환급해 드릴 수 있게 영수증 꼭 챙겨 주세요.",
    "questions": [
      {
        "id": "p7_3_q1",
        "question": "What problem does Daniel mention?",
        "options": [
          "The client canceled the afternoon meeting.",
          "The printer needs a new ink cartridge.",
          "QuickPrint is closed today.",
          "The brochure file has a typo."
        ],
        "answer": 1,
        "evidence": "It is completely out of blue ink, and we do not have any spare cartridges...",
        "reason": "파란 잉크가 다 떨어졌고 여분 카트리지가 없다는 것이 문제입니다.",
        "wrongReasons": "A,C,D) 본문 내용과 다름"
      },
      {
        "id": "p7_3_q2",
        "question": "Why does Daniel advise against ordering ink online?",
        "options": [
          "It is too expensive.",
          "The minimum order size is too large.",
          "It will arrive too late for the meeting.",
          "The website is currently down."
        ],
        "answer": 2,
        "evidence": "Same-day shipping takes at least four hours, so it will not get here in time.",
        "reason": "10시 18분 기준으로 4시간 이상 걸리면 오후 1시 고객 방문 전에 도착하지 못하기 때문(arrive too late)입니다.",
        "wrongReasons": "A,B,D) 언급 없음"
      },
      {
        "id": "p7_3_q3",
        "question": "At 10:19 AM, what does Jisoo mean when she writes, 'That works!'?",
        "options": [
          "The office printer is working again.",
          "She agrees with Daniel's suggestion to use QuickPrint.",
          "She will walk to the print shop herself.",
          "Accounting has already approved the budget."
        ],
        "answer": 1,
        "evidence": "why don't I walk over to QuickPrint across the street? ... That works!",
        "reason": "토익 Part 7 단골 '의도 파악' 문제! 대니얼이 길 건너 인쇄소에 가겠다고 제안하자 '좋아요/그렇게 하죠(동의)'라는 뜻으로 'That works!'라고 답했습니다.",
        "wrongReasons": "A) 프린터 고쳐지지 않음 | C) 대니얼이 감 | D) 사전 승인 언급 없음"
      }
    ]
  },
  {
    "id": "p7_4",
    "title": "지문 4. 친환경 카페 오픈 광고 (Advertisement)",
    "type": "Advertisement",
    "passage": "GRAND OPENING: VERDANT ROASTERS CAFE\n42 Green Street (Right next to Station Exit 3)\n\nJoin us this Saturday, October 11, as Verdant Roasters opens its newest branch! We serve 100% organic, fair-trade coffee beans roasted locally every week.\n\nOpening Weekend Specials (Oct 11–12):\n- First 50 customers each day receive a complimentary stainless-steel tumbler.\n- Bring your own reusable cup and enjoy a 20% discount on any beverage all month long.\n- Try our signature oat-milk latte and freshly baked pastries!\n\nHours: Daily 7:30 AM – 8:30 PM\nInterested in joining our team? We are hiring part-time baristas. Apply in person with a resume or visit www.verdantroasters.com/careers.",
    "translation": "그랜드 오픈: 버던트 로스터스 카페 (그린가 42번지, 3번 출구 바로 옆). 이번 토요일 10월 11일 새 지점 오픈에 함께하세요! 매주 지역에서 로스팅한 100% 유기농 공정무역 원두를 제공합니다. 오픈 주말 특별 혜택(10/11~12): 매일 선착순 50명에게 무료 스테인리스 텀블러 증정. 개인 다회용 컵 지참 시 한 달 내내 모든 음료 20% 할인. 파트타임 바리스타 채용 중: 이력서 지참 방문 지원 또는 웹사이트 지원.",
    "questions": [
      {
        "id": "p7_4_q1",
        "question": "Who is eligible to receive a free tumbler?",
        "options": [
          "Anyone who brings a reusable cup",
          "The first 50 visitors on Saturday and Sunday",
          "People who apply for a barista position",
          "Customers who buy pastries"
        ],
        "answer": 1,
        "evidence": "Opening Weekend Specials (Oct 11–12): First 50 customers each day receive a complimentary stainless-steel tumbler.",
        "reason": "'complimentary(무료의) = free', 오픈 주말(토·일) 매일 선착순 50명에게 증정합니다.",
        "wrongReasons": "A) 다회용 컵은 20% 할인 | C,D) 해당 없음"
      },
      {
        "id": "p7_4_q2",
        "question": "How can customers get a 20% price reduction on drinks?",
        "options": [
          "By visiting before 8:00 AM",
          "By ordering online",
          "By bringing their own cup",
          "By signing up for a newsletter"
        ],
        "answer": 2,
        "evidence": "Bring your own reusable cup and enjoy a 20% discount on any beverage...",
        "reason": "'price reduction = discount(할인)', 개인 다회용 컵(reusable cup)을 가져오면 됩니다.",
        "wrongReasons": "A,B,D) 언급 없음"
      },
      {
        "id": "p7_4_q3",
        "question": "What is mentioned about Verdant Roasters?",
        "options": [
          "It is closed on Sundays.",
          "It is currently looking for staff.",
          "It only accepts online job applications.",
          "It roasts coffee beans once a month."
        ],
        "answer": 1,
        "evidence": "We are hiring part-time baristas. Apply in person with a resume or visit...",
        "reason": "'hiring part-time baristas' = 'looking for staff(직원 채용 중)'입니다.",
        "wrongReasons": "A) 매일 운영(Daily) | C) 방문 지원(in person)도 가능 | D) 매주(every week) 로스팅"
      }
    ]
  }
];
