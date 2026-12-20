const ACHIEVEMENTS = [
  {
    "id": "first-win",
    "name": "初戰告捷",
    "desc": "贏得第 1 場戰鬥",
    "icon": "swords",
    "metric": "battlesWon",
    "target": 1,
    "rewardCoins": 50,
    "rewardXp": 30
  },
  {
    "id": "wins-10",
    "name": "常勝將軍",
    "desc": "累計贏得 10 場戰鬥",
    "icon": "trophy",
    "metric": "battlesWon",
    "target": 10,
    "rewardCoins": 150,
    "rewardXp": 80
  },
  {
    "id": "castle",
    "name": "城堡征服者",
    "desc": "通關會議城堡，打敗水晶會議龍",
    "icon": "crown",
    "metric": "castleClears",
    "target": 1,
    "rewardCoins": 200,
    "rewardXp": 120
  },
  {
    "id": "answered-100",
    "name": "百題斬",
    "desc": "累計答題 100 題",
    "icon": "target",
    "metric": "totalAnswered",
    "target": 100,
    "rewardCoins": 100,
    "rewardXp": 60
  },
  {
    "id": "answered-300",
    "name": "三百題達人",
    "desc": "累計答題 300 題",
    "icon": "flame",
    "metric": "totalAnswered",
    "target": 300,
    "rewardCoins": 250,
    "rewardXp": 140
  },
  {
    "id": "correct-100",
    "name": "神射手",
    "desc": "累計答對 100 題",
    "icon": "sparkles",
    "metric": "totalCorrect",
    "target": 100,
    "rewardCoins": 150,
    "rewardXp": 80
  },
  {
    "id": "listening-20",
    "name": "聽力高手",
    "desc": "聽力題答對 20 題",
    "icon": "headphones",
    "metric": "listeningCorrect",
    "target": 20,
    "rewardCoins": 120,
    "rewardXp": 70
  },
  {
    "id": "listening-50",
    "name": "聽力大師",
    "desc": "聽力題答對 50 題",
    "icon": "ear",
    "metric": "listeningCorrect",
    "target": 50,
    "rewardCoins": 250,
    "rewardXp": 140
  },
  {
    "id": "grammar-20",
    "name": "文法學者",
    "desc": "文法題答對 20 題",
    "icon": "book",
    "metric": "grammarCorrect",
    "target": 20,
    "rewardCoins": 120,
    "rewardXp": 70
  },
  {
    "id": "grammar-top",
    "name": "文法之塔登頂",
    "desc": "通關文法之塔三樓",
    "icon": "graduation",
    "metric": "grammar3Clears",
    "target": 1,
    "rewardCoins": 250,
    "rewardXp": 140
  },
  {
    "id": "cards-20",
    "name": "記憶工匠",
    "desc": "複習過 20 個不同的單字卡",
    "icon": "layers",
    "metric": "cardsDistinct",
    "target": 20,
    "rewardCoins": 100,
    "rewardXp": 60
  },
  {
    "id": "cards-100",
    "name": "記憶大師",
    "desc": "單字卡累計複習 100 次",
    "icon": "gem",
    "metric": "cardReviewsTotal",
    "target": 100,
    "rewardCoins": 250,
    "rewardXp": 140
  },
  {
    "id": "spelling-20",
    "name": "拼字達人",
    "desc": "拼字題答對 20 題",
    "icon": "spellcheck",
    "metric": "spellingCorrect",
    "target": 20,
    "rewardCoins": 120,
    "rewardXp": 70
  },
  {
    "id": "words-40",
    "name": "單字收藏家",
    "desc": "單字庫累積 60 個單字",
    "icon": "library",
    "metric": "wordsCount",
    "target": 60,
    "rewardCoins": 150,
    "rewardXp": 80
  },
  {
    "id": "custom-10",
    "name": "自訂大師",
    "desc": "自己新增或匯入 10 個單字",
    "icon": "hammer",
    "metric": "customWords",
    "target": 10,
    "rewardCoins": 120,
    "rewardXp": 70
  },
  {
    "id": "level-5",
    "name": "星光冒險者",
    "desc": "冒險者等級達到 Lv.5",
    "icon": "star",
    "metric": "level",
    "target": 5,
    "rewardCoins": 100,
    "rewardXp": 60
  },
  {
    "id": "level-10",
    "name": "傳說冒險者",
    "desc": "冒險者等級達到 Lv.10",
    "icon": "wand",
    "metric": "level",
    "target": 10,
    "rewardCoins": 300,
    "rewardXp": 160
  },
  {
    "id": "equip-5",
    "name": "裝備收藏家",
    "desc": "擁有 5 件裝備",
    "icon": "shield",
    "metric": "equipmentOwned",
    "target": 5,
    "rewardCoins": 150,
    "rewardXp": 80
  },
  {
    "id": "daily-10",
    "name": "每日任務達人",
    "desc": "累計領取 10 次每日任務獎勵",
    "icon": "calendar",
    "metric": "dailyClaimsTotal",
    "target": 10,
    "rewardCoins": 150,
    "rewardXp": 80
  },
  {
    "id": "harbor",
    "name": "月海開拓者",
    "desc": "抵達月海新大陸並通關月光港灣",
    "icon": "sparkles",
    "metric": "harborClears",
    "target": 1,
    "rewardCoins": 200,
    "rewardXp": 120
  },
  {
    "id": "techtower",
    "name": "破盾者",
    "desc": "打破 AI 守衛機器人的護盾，通關齒輪科技塔",
    "icon": "shield",
    "metric": "techtowerClears",
    "target": 1,
    "rewardCoins": 300,
    "rewardXp": 160
  },
  {
    "id": "throne",
    "name": "星海霸主",
    "desc": "打敗深海星海魔王，通關星海王座",
    "icon": "crown",
    "metric": "throneClears",
    "target": 1,
    "rewardCoins": 500,
    "rewardXp": 260
  }
];
