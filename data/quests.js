// Quests are lists of steps. Progress is saved as S.world.quests[id] = {s: step, d: done}.
// Step types: talk (finish by talking to npc), relics (collect crystals of a stage), clear (win a stage),
// quiz (answer English questions in dialogue), carry (bring a follower to an npc).
const QUESTS=[
 {id:'elder',name:'村長的請託',giver:'elder',zone:'village',
  steps:[
   {type:'relics',stage:'village',count:3,text:'收集村裡的 3 顆單字水晶'},
   {type:'talk',npc:'elder',text:'回報村長艾德'},
   {type:'clear',stage:'village',text:'擊敗星門前的單字史萊姆'},
   {type:'talk',npc:'elder',text:'向村長報告勝利'}
  ],reward:{xp:40,coins:60,note:'村長給你一把金鑰匙，可以打開風車旁的黃金寶箱'}},
 {id:'mira',name:'米菈的單字市集',giver:'mira',zone:'village',
  steps:[{type:'quiz',npc:'mira',mode:'en2zh',count:3,text:'答對米菈的 3 題英翻中'}],
  reward:{xp:30,coins:45}},
 {id:'borg',name:'鐵匠的拼寫試煉',giver:'borg',zone:'village',
  steps:[{type:'quiz',npc:'borg',mode:'zh2en',count:3,text:'答對博格的 3 題中翻英'}],
  reward:{xp:35,coins:40}},
 {id:'pipi',name:'迷路的小貓麻糬',giver:'pipi',zone:'village',
  steps:[{type:'talk',npc:'mochi',text:'到風車附近找到小貓麻糬'},{type:'carry',npc:'pipi',follower:'mochi',text:'帶麻糬回去給皮皮'}],
  reward:{xp:25,coins:20,item:'a1',note:'皮皮把舊斗篷送給你'}},
 {id:'nova',name:'圖書館的例句',giver:'nova',zone:'village',
  steps:[{type:'quiz',npc:'nova',mode:'listening',count:2,text:'聽諾娃唸的 2 個單字'}],
  reward:{xp:30,coins:30}},
 {id:'aria',name:'草原的守護',giver:'aria',zone:'meadow',
  steps:[
   {type:'relics',stage:'meadow',count:3,text:'收集草原上的 3 顆單字水晶'},
   {type:'talk',npc:'aria',text:'回報吟遊詩人艾莉亞'},
   {type:'clear',stage:'meadow',text:'擊退星門前的旅行蘑菇怪'},
   {type:'talk',npc:'aria',text:'向艾莉亞報告勝利'}
  ],reward:{xp:60,coins:80,note:'艾莉亞的祝福打開了東北角的黃金寶箱'}},
 {id:'lulu',name:'旅人的失物',giver:'lulu',zone:'meadow',
  steps:[{type:'collect',items:['m-map','m-ticket','m-passport'],text:'找回露露的地圖、車票和護照'},{type:'talk',npc:'lulu',text:'把失物還給露露'}],
  reward:{xp:40,coins:50,item:'c1',note:'露露送你幸運鈴鐺'}},
 {id:'tom',name:'數羊英文課',giver:'tom',zone:'meadow',
  steps:[{type:'quiz',npc:'tom',mode:'en2zh',categories:['日常生活','旅行交通'],count:3,text:'答對湯姆的 3 題日常與旅行單字'}],
  reward:{xp:35,coins:40}},
 {id:'song',name:'旅人之歌',giver:'aria',zone:'meadow',
  steps:[{type:'quiz',npc:'aria',mode:'listening',categories:['旅行交通'],count:2,text:'聽艾莉亞唱的 2 個旅行單字'}],
  reward:{xp:35,coins:35}}
];
