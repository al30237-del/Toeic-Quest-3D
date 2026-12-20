const BUILTIN_WORDS = [
  [
    "schedule",
    "行程；安排",
    "名詞／動詞",
    "/ˈskedʒuːl/",
    "The meeting is scheduled for Monday morning.",
    "會議安排在星期一早上。",
    "商務辦公"
  ],
  [
    "department",
    "部門",
    "名詞",
    "/dɪˈpɑːrtmənt/",
    "She works in the marketing department.",
    "她在行銷部門工作。",
    "商務辦公"
  ],
  [
    "available",
    "可取得的；有空的",
    "形容詞",
    "/əˈveɪləbl/",
    "The manager is not available right now.",
    "經理現在沒空。",
    "商務辦公"
  ],
  [
    "confirm",
    "確認",
    "動詞",
    "/kənˈfɜːrm/",
    "Please confirm your reservation by email.",
    "請用電子郵件確認您的預訂。",
    "商務辦公"
  ],
  [
    "invoice",
    "發票；請款單",
    "名詞",
    "/ˈɪnvɔɪs/",
    "We sent the invoice to the client yesterday.",
    "我們昨天把發票寄給客戶了。",
    "財務行銷"
  ],
  [
    "budget",
    "預算",
    "名詞",
    "/ˈbʌdʒɪt/",
    "The project is over budget.",
    "這個專案超出預算了。",
    "財務行銷"
  ],
  [
    "deadline",
    "截止期限",
    "名詞",
    "/ˈdedlaɪn/",
    "The deadline for the report is Friday.",
    "報告的截止期限是星期五。",
    "商務辦公"
  ],
  [
    "participate",
    "參加；參與",
    "動詞",
    "/pɑːrˈtɪsɪpeɪt/",
    "All employees must participate in the training.",
    "所有員工都必須參加訓練。",
    "會議溝通"
  ],
  [
    "require",
    "需要；要求",
    "動詞",
    "/rɪˈkwaɪər/",
    "This job requires two years of experience.",
    "這份工作需要兩年經驗。",
    "商務辦公"
  ],
  [
    "experience",
    "經驗；經歷",
    "名詞",
    "/ɪkˈspɪriəns/",
    "He has a lot of experience in sales.",
    "他在業務方面經驗豐富。",
    "商務辦公"
  ],
  [
    "convenient",
    "方便的",
    "形容詞",
    "/kənˈviːniənt/",
    "The hotel is convenient for the airport.",
    "這間飯店去機場很方便。",
    "旅行交通"
  ],
  [
    "reserve",
    "預訂",
    "動詞",
    "/rɪˈzɜːrv/",
    "I reserved a table for two at seven.",
    "我預訂了七點的兩人桌。",
    "旅行交通"
  ],
  [
    "passenger",
    "乘客",
    "名詞",
    "/ˈpæsɪndʒər/",
    "Passengers must show their boarding passes.",
    "乘客必須出示登機證。",
    "旅行交通"
  ],
  [
    "luggage",
    "行李",
    "名詞",
    "/ˈlʌɡɪdʒ/",
    "Please pick up your luggage at baggage claim.",
    "請在行李提領處領取您的行李。",
    "旅行交通"
  ],
  [
    "announcement",
    "公告；宣布",
    "名詞",
    "/əˈnaʊnsmənt/",
    "The company made an important announcement.",
    "公司發布了一項重要公告。",
    "會議溝通"
  ],
  [
    "colleague",
    "同事",
    "名詞",
    "/ˈkɑːliːɡ/",
    "My colleague helped me finish the report.",
    "我的同事幫我完成了報告。",
    "會議溝通"
  ],
  [
    "improve",
    "改善；進步",
    "動詞",
    "/ɪmˈpruːv/",
    "Reading every day will improve your English.",
    "每天閱讀會讓你的英文進步。",
    "日常生活"
  ],
  [
    "opportunity",
    "機會",
    "名詞",
    "/ˌɑːpərˈtuːnəti/",
    "This is a great opportunity to learn.",
    "這是一個學習的好機會。",
    "日常生活"
  ],
  [
    "responsible",
    "負責的；有責任的",
    "形容詞",
    "/rɪˈspɑːnsəbl/",
    "She is responsible for training new staff.",
    "她負責訓練新員工。",
    "會議溝通"
  ],
  [
    "equipment",
    "設備；器材",
    "名詞",
    "/ɪˈkwɪpmənt/",
    "The office bought new computer equipment.",
    "辦公室買了新的電腦設備。",
    "商務辦公"
  ],
  [
    "software",
    "軟體",
    "名詞",
    "/ˈsɔːftwer/",
    "Please update the software before Friday.",
    "請在星期五前更新軟體。",
    "科技創新"
  ],
  [
    "database",
    "資料庫",
    "名詞",
    "/ˈdeɪtəbeɪs/",
    "Customer information is stored in a database.",
    "顧客資料儲存在資料庫裡。",
    "科技創新"
  ],
  [
    "password",
    "密碼",
    "名詞",
    "/ˈpæswɜːrd/",
    "Do not share your password with anyone.",
    "不要把密碼告訴任何人。",
    "科技創新"
  ],
  [
    "device",
    "裝置；設備",
    "名詞",
    "/dɪˈvaɪs/",
    "This device can connect to the internet.",
    "這個裝置可以連上網路。",
    "科技創新"
  ],
  [
    "update",
    "更新",
    "名詞／動詞",
    "/ˌʌpˈdeɪt/",
    "The app received an update yesterday.",
    "這個應用程式昨天收到更新。",
    "科技創新"
  ],
  [
    "install",
    "安裝",
    "動詞",
    "/ɪnˈstɔːl/",
    "We installed new computers in the office.",
    "我們在辦公室安裝了新電腦。",
    "科技創新"
  ],
  [
    "access",
    "存取；使用權",
    "名詞／動詞",
    "/ˈækses/",
    "Only managers have access to this file.",
    "只有經理可以存取這個檔案。",
    "科技創新"
  ],
  [
    "innovation",
    "創新",
    "名詞",
    "/ˌɪnəˈveɪʃn/",
    "Innovation helps companies grow faster.",
    "創新能幫助公司成長得更快。",
    "科技創新"
  ],
  [
    "profit",
    "利潤",
    "名詞",
    "/ˈprɑːfɪt/",
    "The company made a profit last year.",
    "這家公司去年有獲利。",
    "財務行銷"
  ],
  [
    "discount",
    "折扣",
    "名詞",
    "/ˈdɪskaʊnt/",
    "Members receive a ten percent discount.",
    "會員可享九折優惠。",
    "財務行銷"
  ],
  [
    "customer",
    "顧客",
    "名詞",
    "/ˈkʌstəmər/",
    "The customer asked for a refund.",
    "這位顧客要求退款。",
    "財務行銷"
  ],
  [
    "advertise",
    "宣傳；登廣告",
    "動詞",
    "/ˈædvərtaɪz/",
    "They advertise the product on social media.",
    "他們在社群媒體上宣傳產品。",
    "財務行銷"
  ],
  [
    "agenda",
    "議程",
    "名詞",
    "/əˈdʒendə/",
    "Please check the agenda before the meeting.",
    "開會前請先看議程。",
    "會議溝通"
  ],
  [
    "attend",
    "出席；參加",
    "動詞",
    "/əˈtend/",
    "She will attend the conference in Taipei.",
    "她將出席在台北的研討會。",
    "會議溝通"
  ],
  [
    "discuss",
    "討論",
    "動詞",
    "/dɪˈskʌs/",
    "We need to discuss the new plan.",
    "我們需要討論新計畫。",
    "會議溝通"
  ],
  [
    "presentation",
    "簡報；報告",
    "名詞",
    "/ˌpreznˈteɪʃn/",
    "His presentation was clear and short.",
    "他的簡報清楚又簡短。",
    "會議溝通"
  ],
  [
    "departure",
    "出發；離境",
    "名詞",
    "/dɪˈpɑːrtʃər/",
    "The departure time is nine in the morning.",
    "出發時間是早上九點。",
    "旅行交通"
  ],
  [
    "arrival",
    "抵達",
    "名詞",
    "/əˈraɪvl/",
    "We waited for the arrival of the train.",
    "我們等著火車抵達。",
    "旅行交通"
  ],
  [
    "destination",
    "目的地",
    "名詞",
    "/ˌdestɪˈneɪʃn/",
    "Our final destination is the harbor.",
    "我們的最終目的地是港灣。",
    "旅行交通"
  ],
  [
    "refund",
    "退款",
    "名詞",
    "/ˈriːfʌnd/",
    "You can get a full refund within seven days.",
    "七天內可以全額退款。",
    "旅行交通"
  ]
];
