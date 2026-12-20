const STAGES = [
  {
    "id": "village",
    "name": "新手村廣場",
    "subtitle": "史萊姆在噴泉邊搗蛋",
    "monsterName": "單字史萊姆",
    "monster": "slime",
    "monsterColor": "#5fd6b5",
    "monsterHp": 60,
    "monsterAtk": 8,
    "categories": [],
    "poolType": "main",
    "bonusXp": 20,
    "bonusCoins": 30,
    "pos": {
      "left": "50%",
      "top": "86%"
    },
    "recommend": "全部單字 · 適合熱身"
  },
  {
    "id": "meadow",
    "name": "星光草原",
    "subtitle": "蘑菇怪守著旅行者的背包",
    "monsterName": "旅行蘑菇怪",
    "monster": "mushroom",
    "monsterColor": "#f2708a",
    "monsterHp": 90,
    "monsterAtk": 10,
    "categories": [
      "日常生活",
      "旅行交通"
    ],
    "poolType": "main",
    "bonusXp": 30,
    "bonusCoins": 45,
    "pos": {
      "left": "26%",
      "top": "63%"
    },
    "recommend": "日常生活＋旅行交通"
  },
  {
    "id": "forest",
    "name": "辦公室森林",
    "subtitle": "文件哥布林把報表藏起來了",
    "monsterName": "文件哥布林",
    "monster": "goblin",
    "monsterColor": "#8fd14f",
    "monsterHp": 120,
    "monsterAtk": 13,
    "categories": [
      "商務辦公"
    ],
    "poolType": "main",
    "bonusXp": 45,
    "bonusCoins": 65,
    "pos": {
      "left": "72%",
      "top": "52%"
    },
    "recommend": "商務辦公單字"
  },
  {
    "id": "sky",
    "name": "機場天空島",
    "subtitle": "貓頭鷹機長在登機門等你",
    "monsterName": "貓頭鷹機長",
    "monster": "owl",
    "monsterColor": "#7cc7ff",
    "monsterHp": 150,
    "monsterAtk": 16,
    "categories": [
      "旅行交通"
    ],
    "poolType": "main",
    "bonusXp": 60,
    "bonusCoins": 85,
    "pos": {
      "left": "24%",
      "top": "30%"
    },
    "recommend": "旅行交通單字"
  },
  {
    "id": "castle",
    "name": "會議城堡",
    "subtitle": "水晶龍盤踞在會議室頂端",
    "monsterName": "水晶會議龍",
    "monster": "dragon",
    "monsterColor": "#b79cff",
    "monsterHp": 190,
    "monsterAtk": 20,
    "categories": [
      "會議溝通",
      "財務行銷"
    ],
    "poolType": "main",
    "boss": true,
    "trait": {
      "name": "狂怒",
      "desc": "生命降到一半以下時進入狂怒，反擊傷害 +40%。",
      "enrage": true
    },
    "bonusXp": 90,
    "bonusCoins": 130,
    "pos": {
      "left": "58%",
      "top": "13%"
    },
    "recommend": "會議溝通＋財務行銷 · BOSS 戰"
  },
  {
    "id": "harbor",
    "name": "月光港灣",
    "subtitle": "寄居蟹船長把船票藏進貝殼裡",
    "monsterName": "寄居蟹船長",
    "monster": "crab",
    "monsterColor": "#f2784b",
    "monsterHp": 215,
    "monsterAtk": 22,
    "categories": [
      "旅行交通",
      "日常生活"
    ],
    "poolType": "main",
    "chapter": 2,
    "bonusXp": 110,
    "bonusCoins": 160,
    "pos": {
      "left": "46%",
      "top": "85%"
    },
    "recommend": "旅行交通＋日常生活"
  },
  {
    "id": "crystal",
    "name": "水晶礦坑",
    "subtitle": "紫水晶精靈守著礦坑的帳本",
    "monsterName": "紫水晶精靈",
    "monster": "crystal",
    "monsterColor": "#a678ff",
    "monsterHp": 245,
    "monsterAtk": 24,
    "categories": [
      "財務行銷",
      "商務辦公"
    ],
    "poolType": "main",
    "chapter": 2,
    "bonusXp": 130,
    "bonusCoins": 190,
    "pos": {
      "left": "58%",
      "top": "63%"
    },
    "recommend": "財務行銷＋商務辦公"
  },
  {
    "id": "techtower",
    "name": "齒輪科技塔",
    "subtitle": "AI 守衛機器人封鎖了塔頂的伺服器",
    "monsterName": "AI 守衛機器人",
    "monster": "robot",
    "monsterColor": "#5fb8d6",
    "monsterHp": 285,
    "monsterAtk": 26,
    "categories": [
      "科技創新"
    ],
    "poolType": "main",
    "chapter": 2,
    "boss": true,
    "trait": {
      "name": "能量護盾（2 層）",
      "desc": "護盾存在時，英翻中／中翻英傷害減半；用聽力或拼字答對可以打破一層護盾。",
      "shield": 2
    },
    "bonusXp": 170,
    "bonusCoins": 250,
    "pos": {
      "left": "68%",
      "top": "39%"
    },
    "recommend": "科技創新單字 · BOSS 戰"
  },
  {
    "id": "volcano",
    "name": "熔岩工廠",
    "subtitle": "火焰小惡魔在生產線上搗亂",
    "monsterName": "火焰工廠長",
    "monster": "imp",
    "monsterColor": "#e85447",
    "monsterHp": 305,
    "monsterAtk": 27,
    "categories": [
      "會議溝通",
      "科技創新"
    ],
    "poolType": "main",
    "chapter": 2,
    "bonusXp": 190,
    "bonusCoins": 280,
    "pos": {
      "left": "28%",
      "top": "30%"
    },
    "recommend": "會議溝通＋科技創新"
  },
  {
    "id": "throne",
    "name": "星海王座",
    "subtitle": "深海魔王在月亮宮殿等著最終決戰",
    "monsterName": "深海星海魔王",
    "monster": "kraken",
    "monsterColor": "#4b6fd6",
    "monsterHp": 365,
    "monsterAtk": 30,
    "categories": [],
    "poolType": "main",
    "chapter": 2,
    "boss": true,
    "trait": {
      "name": "深海護盾＋第二階段",
      "desc": "有 2 層護盾（聽力／拼字可打破）；生命降到一半時回復 40 點並進入狂怒，反擊傷害 +40%。",
      "shield": 2,
      "enrage": true,
      "healOnce": 40
    },
    "bonusXp": 260,
    "bonusCoins": 400,
    "pos": {
      "left": "57%",
      "top": "12%"
    },
    "recommend": "全部單字 · 最終 BOSS 戰"
  }
];
