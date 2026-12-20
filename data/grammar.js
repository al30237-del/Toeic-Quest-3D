const GRAMMAR_STAGES = [
  {
    "id": "grammar1",
    "name": "文法之塔 · 一樓",
    "subtitle": "詞性守衛擋在樓梯口",
    "topic": "詞性與動詞時態",
    "monsterName": "詞性史萊姆王",
    "monster": "slime",
    "monsterColor": "#5fd6b5",
    "monsterHp": 105,
    "monsterAtk": 10,
    "bonusXp": 45,
    "bonusCoins": 60,
    "questions": [
      {
        "id": "g1-1",
        "topic": "過去式",
        "sentence": "The manager ___ the report yesterday afternoon.",
        "options": [
          "reviews",
          "reviewed",
          "reviewing",
          "review"
        ],
        "answer": 1,
        "explanation": "yesterday 表示過去，動詞要用過去式 reviewed。",
        "translation": "經理昨天下午審閱了那份報告。"
      },
      {
        "id": "g1-2",
        "topic": "副詞",
        "sentence": "The new policy was ___ implemented last month.",
        "options": [
          "success",
          "successful",
          "successfully",
          "succeed"
        ],
        "answer": 2,
        "explanation": "修飾動詞 implemented 要用副詞 successfully（成功地）。",
        "translation": "新政策上個月已成功實施。"
      },
      {
        "id": "g1-3",
        "topic": "名詞",
        "sentence": "We need your ___ before Friday.",
        "options": [
          "approve",
          "approval",
          "approved",
          "approvingly"
        ],
        "answer": 1,
        "explanation": "your 後面接名詞 approval（核准）。",
        "translation": "我們需要在星期五之前得到你的核准。"
      },
      {
        "id": "g1-4",
        "topic": "現在完成式",
        "sentence": "I ___ at this company since 2020.",
        "options": [
          "work",
          "worked",
          "have worked",
          "am work"
        ],
        "answer": 2,
        "explanation": "since + 過去時間點，要用現在完成式 have worked。",
        "translation": "我從 2020 年就在這家公司工作了。"
      },
      {
        "id": "g1-5",
        "topic": "未來式",
        "sentence": "The meeting ___ at three o'clock tomorrow.",
        "options": [
          "began",
          "will begin",
          "begun",
          "beginning"
        ],
        "answer": 1,
        "explanation": "tomorrow 表示未來，用 will begin。",
        "translation": "會議明天三點開始。"
      },
      {
        "id": "g1-6",
        "topic": "助動詞",
        "sentence": "You ___ submit the application form by Friday.",
        "options": [
          "must",
          "musts",
          "must to",
          "musting"
        ],
        "answer": 0,
        "explanation": "must 後面直接接原形動詞 submit，不加 to。",
        "translation": "你必須在星期五之前繳交申請表。"
      },
      {
        "id": "g1-7",
        "topic": "主詞動詞一致",
        "sentence": "Each of the employees ___ a company badge.",
        "options": [
          "have",
          "has",
          "are having",
          "were"
        ],
        "answer": 1,
        "explanation": "Each 是單數主詞，動詞用 has。",
        "translation": "每位員工都有一張公司識別證。"
      },
      {
        "id": "g1-8",
        "topic": "不定詞",
        "sentence": "She decided ___ the job offer.",
        "options": [
          "accept",
          "accepting",
          "to accept",
          "accepted"
        ],
        "answer": 2,
        "explanation": "decide 後面接不定詞 to accept。",
        "translation": "她決定接受這份工作邀約。"
      },
      {
        "id": "g1-9",
        "topic": "動名詞",
        "sentence": "He finished ___ the report before lunch.",
        "options": [
          "write",
          "to write",
          "writing",
          "wrote"
        ],
        "answer": 2,
        "explanation": "finish 後面接動名詞 writing。",
        "translation": "他在午餐前寫完了報告。"
      },
      {
        "id": "g1-10",
        "topic": "形容詞",
        "sentence": "The instructions in the manual are very ___.",
        "options": [
          "detail",
          "detailed",
          "details",
          "detailing"
        ],
        "answer": 1,
        "explanation": "are 後面接形容詞 detailed（詳細的）。",
        "translation": "手冊裡的說明非常詳細。"
      }
    ]
  },
  {
    "id": "grammar2",
    "name": "文法之塔 · 二樓",
    "subtitle": "介系詞哥布林守著藏書室",
    "topic": "介系詞與連接詞",
    "monsterName": "介系詞哥布林",
    "monster": "goblin",
    "monsterColor": "#8fd14f",
    "monsterHp": 125,
    "monsterAtk": 13,
    "bonusXp": 60,
    "bonusCoins": 80,
    "questions": [
      {
        "id": "g2-1",
        "topic": "固定搭配",
        "sentence": "She is interested ___ learning new software.",
        "options": [
          "in",
          "on",
          "at",
          "for"
        ],
        "answer": 0,
        "explanation": "be interested in + 動名詞：對……有興趣。",
        "translation": "她對學習新軟體有興趣。"
      },
      {
        "id": "g2-2",
        "topic": "固定搭配",
        "sentence": "The schedule depends ___ the weather.",
        "options": [
          "in",
          "on",
          "with",
          "to"
        ],
        "answer": 1,
        "explanation": "depend on：取決於。",
        "translation": "行程取決於天氣。"
      },
      {
        "id": "g2-3",
        "topic": "時間介系詞",
        "sentence": "Please send the invoice ___ Friday at the latest.",
        "options": [
          "until",
          "by",
          "since",
          "during"
        ],
        "answer": 1,
        "explanation": "by + 時間表示「最遲在……之前」完成。",
        "translation": "請最遲在星期五之前寄出發票。"
      },
      {
        "id": "g2-4",
        "topic": "時間介系詞",
        "sentence": "Please turn off your phone ___ the meeting.",
        "options": [
          "during",
          "while",
          "since",
          "until"
        ],
        "answer": 0,
        "explanation": "during 後面接名詞 the meeting；while 後面接子句。",
        "translation": "會議期間請關閉手機。"
      },
      {
        "id": "g2-5",
        "topic": "原因",
        "sentence": "The flight was delayed ___ the heavy rain.",
        "options": [
          "because",
          "because of",
          "although",
          "so"
        ],
        "answer": 1,
        "explanation": "because of 後面接名詞片語 the heavy rain。",
        "translation": "班機因為大雨而延誤。"
      },
      {
        "id": "g2-6",
        "topic": "讓步",
        "sentence": "___ the product is expensive, many customers still buy it.",
        "options": [
          "Because",
          "Although",
          "Unless",
          "So"
        ],
        "answer": 1,
        "explanation": "前後語意相反，用 Although（雖然）。",
        "translation": "雖然這個產品很貴，許多顧客還是會買。"
      },
      {
        "id": "g2-7",
        "topic": "目的",
        "sentence": "He spoke slowly ___ everyone could understand.",
        "options": [
          "so that",
          "because of",
          "in spite of",
          "instead of"
        ],
        "answer": 0,
        "explanation": "so that + 子句表示目的：為了讓……。",
        "translation": "他說得很慢，好讓大家都能聽懂。"
      },
      {
        "id": "g2-8",
        "topic": "固定搭配",
        "sentence": "Ms. Lee is in charge ___ the marketing team.",
        "options": [
          "for",
          "of",
          "with",
          "to"
        ],
        "answer": 1,
        "explanation": "be in charge of：負責……。",
        "translation": "李小姐負責行銷團隊。"
      },
      {
        "id": "g2-9",
        "topic": "固定搭配",
        "sentence": "He applied ___ the position last week.",
        "options": [
          "to",
          "for",
          "in",
          "at"
        ],
        "answer": 1,
        "explanation": "apply for a position：申請職位。",
        "translation": "他上週申請了這個職位。"
      },
      {
        "id": "g2-10",
        "topic": "地點介系詞",
        "sentence": "The conference will be held ___ Taipei next month.",
        "options": [
          "on",
          "at",
          "in",
          "to"
        ],
        "answer": 2,
        "explanation": "城市前面用 in：in Taipei。",
        "translation": "會議下個月將在台北舉行。"
      }
    ]
  },
  {
    "id": "grammar3",
    "name": "文法之塔 · 三樓",
    "subtitle": "文法龍盤踞在塔頂",
    "topic": "被動語態、比較與關係子句",
    "monsterName": "文法水晶龍",
    "monster": "dragon",
    "monsterColor": "#b79cff",
    "monsterHp": 150,
    "monsterAtk": 16,
    "bonusXp": 85,
    "bonusCoins": 120,
    "questions": [
      {
        "id": "g3-1",
        "topic": "被動語態",
        "sentence": "The new office building ___ in 2019.",
        "options": [
          "built",
          "was built",
          "builds",
          "building"
        ],
        "answer": 1,
        "explanation": "建築物是「被」建造，用被動語態 was built。",
        "translation": "這棟新辦公大樓建於 2019 年。"
      },
      {
        "id": "g3-2",
        "topic": "比較級",
        "sentence": "This software is ___ than the old version.",
        "options": [
          "efficient",
          "more efficient",
          "most efficient",
          "efficiently"
        ],
        "answer": 1,
        "explanation": "than 前面用比較級 more efficient。",
        "translation": "這套軟體比舊版更有效率。"
      },
      {
        "id": "g3-3",
        "topic": "最高級",
        "sentence": "It is ___ popular product in our store.",
        "options": [
          "more",
          "the most",
          "most",
          "much"
        ],
        "answer": 1,
        "explanation": "最高級前面要加 the：the most popular。",
        "translation": "這是我們店裡最受歡迎的產品。"
      },
      {
        "id": "g3-4",
        "topic": "關係子句",
        "sentence": "The woman ___ called you is our new manager.",
        "options": [
          "which",
          "who",
          "whom",
          "whose"
        ],
        "answer": 1,
        "explanation": "先行詞是人 the woman，作主詞用 who。",
        "translation": "打電話給你的那位女士是我們的新經理。"
      },
      {
        "id": "g3-5",
        "topic": "關係子句",
        "sentence": "The report ___ he wrote was very detailed.",
        "options": [
          "who",
          "which",
          "whose",
          "whom"
        ],
        "answer": 1,
        "explanation": "先行詞是物 the report，用 which（也可省略）。",
        "translation": "他寫的那份報告非常詳細。"
      },
      {
        "id": "g3-6",
        "topic": "條件句",
        "sentence": "If it ___ tomorrow, we will cancel the picnic.",
        "options": [
          "rain",
          "rains",
          "will rain",
          "rained"
        ],
        "answer": 1,
        "explanation": "If 子句用現在式 rains，主句才用 will。",
        "translation": "如果明天下雨，我們就取消野餐。"
      },
      {
        "id": "g3-7",
        "topic": "條件句",
        "sentence": "You cannot enter ___ you have a ticket.",
        "options": [
          "if",
          "unless",
          "because",
          "although"
        ],
        "answer": 1,
        "explanation": "unless = if not：除非你有票，否則不能入場。",
        "translation": "除非你有票，否則不能入場。"
      },
      {
        "id": "g3-8",
        "topic": "對等連接詞",
        "sentence": "The job requires ___ experience ___ good communication skills.",
        "options": [
          "both / and",
          "either / nor",
          "neither / or",
          "not only / and"
        ],
        "answer": 0,
        "explanation": "both A and B：A 和 B 兩者都需要。",
        "translation": "這份工作需要經驗和良好的溝通技巧。"
      },
      {
        "id": "g3-9",
        "topic": "對等連接詞",
        "sentence": "You can contact us ___ by phone or by email.",
        "options": [
          "both",
          "either",
          "neither",
          "not only"
        ],
        "answer": 1,
        "explanation": "either A or B：A 或 B 擇一。",
        "translation": "你可以透過電話或電子郵件聯絡我們。"
      },
      {
        "id": "g3-10",
        "topic": "時間子句",
        "sentence": "I will call you as soon as I ___ at the hotel.",
        "options": [
          "arrive",
          "will arrive",
          "arrived",
          "arriving"
        ],
        "answer": 0,
        "explanation": "as soon as 子句用現在式 arrive 表示未來。",
        "translation": "我一到飯店就會打電話給你。"
      }
    ]
  }
];
