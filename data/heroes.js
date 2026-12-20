const CHARACTERS = [
  {
    "id": "mage",
    "name": "露娜",
    "title": "星詠魔法師",
    "img": "assets/mage.webp",
    "bonus": "經驗值 +20%",
    "desc": "用星光魔法把單字刻進記憶裡，升級速度最快。",
    "color": "#b79cff",
    "skill": {
      "name": "星光術",
      "desc": "下一次命中造成雙倍傷害",
      "power": 2,
      "heal": 0,
      "pierce": false
    }
  },
  {
    "id": "knight",
    "name": "凱爾",
    "title": "銀星騎士",
    "img": "assets/knight.webp",
    "bonus": "生命 +20、防禦 +3",
    "desc": "盾牌擋下怪獸的攻擊，答錯也不怕，適合穩穩推進。",
    "color": "#5fd6b5",
    "skill": {
      "name": "聖盾祈禱",
      "desc": "立即回復最大生命的 35%",
      "power": 1,
      "heal": 0.35,
      "pierce": false
    }
  },
  {
    "id": "archer",
    "name": "小桃",
    "title": "兔兔弓箭手",
    "img": "assets/archer.webp",
    "bonus": "攻擊 +4、爆擊率提高",
    "desc": "和兔兔夥伴一起瞄準弱點，答對時常常打出爆擊。",
    "color": "#f2a65a",
    "skill": {
      "name": "穿雲箭",
      "desc": "下一次命中造成 1.7 倍傷害並擊破所有護盾",
      "power": 1.7,
      "heal": 0,
      "pierce": true
    }
  }
];
