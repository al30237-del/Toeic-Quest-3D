// Villagers. look uses the same schema as hero looks in src/rig.js. Dialogue lines are either Chinese text
// or [English, Chinese] pairs; English lines get a pronunciation button.
// script entries are checked in order; the first whose `when` matches is used.
//   when: new:quest | at:quest:step | done:quest | ready:quest | follow:id | always (joined with &)
//   do:   start:quest | advance:quest | quiz:quest | pickup:id | deliver:quest | tab:name
const NPCS={
 aria:{name:'艾莉亞',title:'吟遊詩人',pos:[-3.6,-8.6],face:-.6,wander:.6,
  look:{skin:'#ffe2cc',hair:'#c86bff',hairStyle:'long',eye:'#8a4fd0',outfit:'dress',main:'#8a4fd0',second:'#fff0f8',trim:'#ffd36b',prop:'book',lash:true},
  script:[
   {when:'new:aria',say:[['Welcome to the Starlight Meadow.','歡迎來到星光草原。'],'古老的巨石陣會在黃昏發光，但星門前的蘑菇怪把旅人都嚇跑了。','草原上藏著三顆單字水晶，收集它們，再去擊退蘑菇怪吧！'],choices:[{t:'我來幫忙',do:'start:aria'},{t:'先看看風景'}]},
   {when:'at:aria:0',say:['水晶在池塘西邊、星門附近，還有瞭望塔旁的花叢。']},
   {when:'at:aria:1',say:[['Your words are shining!','你的單字在發光！'],'現在你準備好面對蘑菇怪了。'],do:'advance:aria'},
   {when:'at:aria:2',say:['旅行蘑菇怪就在北邊星門前，小心它的孢子！']},
   {when:'at:aria:3',say:[['A song for the hero!','為勇者獻上一首歌！'],'星門安全了。我把巨石的祝福封在東北角的黃金寶箱裡，拿去吧。'],do:'advance:aria'},
   {when:'done:aria&new:song',say:['想聽聽旅人之歌嗎？我會唱兩個單字，你告訴我意思。'],choices:[{t:'唱給我聽',do:'start:song&quiz:song'},{t:'下次吧'}]},
   {when:'at:song:0',say:['要再聽一次嗎？'],choices:[{t:'好啊',do:'quiz:song'},{t:'不用了'}]},
   {when:'always',say:[['Every journey begins with a single word.','每段旅程都從一個單字開始。'],'下一站是辦公室森林，記得帶上商務單字喔。']}
  ]},
 lulu:{name:'露露',title:'背包旅人',pos:[6.6,5.9],face:2.3,wander:.4,
  look:{skin:'#ffdcc0',hair:'#f2b84e',hairStyle:'bob',eye:'#2f8a9a',outfit:'tunic',main:'#3f8a8a',second:'#f6e7c8',trim:'#c86a3a',hat:'cap',prop:'stick',lash:true},
  script:[
   {when:'new:lulu',say:[['Oh no, my bag!','糟糕，我的包包！'],'蘑菇怪嚇到我，背包裡的東西全掉在草原上了。','地圖、火車票和護照……沒有它們我就不能旅行了！'],choices:[{t:'我幫你找',do:'start:lulu'},{t:'等等再說'}]},
   {when:'at:lulu:0',say:['發亮的東西就是我的失物！一個在池塘邊，一個在羊圈裡，還有一個在巨石附近。']},
   {when:'at:lulu:1',say:[['Thank you so much!','太感謝你了！'],'map、ticket、passport，都回來了！這個幸運鈴鐺送你。'],do:'advance:lulu'},
   {when:'done:lulu',say:[['Have a nice trip!','祝你旅途愉快！'],'旅行時記得：check in 是報到，boarding 是登機。']}
  ]},
 tom:{name:'湯姆',title:'牧羊人',pos:[-9.2,4],face:.4,wander:.5,
  look:{skin:'#f0c8a0',hair:'#7a4a2e',hairStyle:'short',eye:'#4a6a3a',outfit:'tunic',main:'#7a9a4a',second:'#e8dcc0',trim:'#8a5a3a',hat:'kerchief',prop:'stick',scale:1.05},
  script:[
   {when:'new:tom',say:[['Counting sheep makes me sleepy.','數羊會讓我想睡覺。'],'我們來換個方式：我說英文，你說中文意思。','答對三題，我就分你一些羊毛換來的金幣。'],choices:[{t:'來吧',do:'start:tom&quiz:tom'},{t:'改天'}]},
   {when:'at:tom:0',say:['羊兒都在等你喔。'],choices:[{t:'開始',do:'quiz:tom'},{t:'晚點'}]},
   {when:'done:tom',say:[['The sheep like you!','羊兒很喜歡你！'],'sheep 單數複數都是 sheep，很特別吧？']}
  ]},
 sheep1:{name:'綿綿',title:'綿羊',pos:[-10,9],face:1,wander:1.4,creature:'sheep',script:[{when:'always',say:['咩～',['Sheep','綿羊'],'綿綿專心地吃著草。']}]},
 sheep2:{name:'雲朵',title:'綿羊',pos:[-7.6,10.6],face:-2,wander:1.2,creature:'sheep',script:[{when:'always',say:['咩咩！',['Lamb','小羊'],'雲朵用頭蹭了蹭你。']}]},
 sheep3:{name:'棉花',title:'綿羊',pos:[-11.2,7.4],face:2.5,wander:1.2,creature:'sheep',script:[{when:'always',say:['咩……zzz',['Wool','羊毛'],'棉花打了個大哈欠。']}]},
 elder:{name:'艾德村長',title:'星語村村長',pos:[-7,-1.6],face:1.2,wander:.8,
  look:{skin:'#f6d2b0',hair:'#f4f2ee',hairStyle:'elder',eye:'#5a6a4a',outfit:'robe',main:'#4f7a4a',second:'#e8dcc0',trim:'#d4a64a',beard:'#f4f2ee',prop:'stick',boot:'#4a3628',scale:1.02,brow:'#e8e4dc'},
  script:[
   {when:'new:elder',say:[['Welcome to Starword Village!','歡迎來到星語村！'],'星門最近不太安分，一隻單字史萊姆跑了出來。','村子裡散落著三顆單字水晶，先把它們收集起來，你會變得更強。'],
    choices:[{t:'交給我吧！',do:'start:elder'},{t:'我先逛逛'}]},
   {when:'at:elder:0',say:['水晶發出金色光芒，在房子附近和攤位後面找找看。','收集到的單字會自動記錄喔。']},
   {when:'at:elder:1',say:[['Excellent work!','做得好！'],'你已經能感覺到單字的力量了吧？','現在去星門前，打倒那隻史萊姆！'],do:'advance:elder'},
   {when:'at:elder:2',say:['史萊姆就在北邊的星門前。','靠近星門按 E，或點右下角的挑戰按鈕。']},
   {when:'at:elder:3',say:[['You did it, hero!','你辦到了，勇者！'],'星門恢復平靜了。這把金鑰匙送你，風車旁的黃金寶箱就交給你了。'],do:'advance:elder'},
   {when:'done:elder',say:[['The road ahead is long.','前方的路還很長。'],'星光草原就在星門另一端，準備好就出發吧。']}
  ]},
 mira:{name:'米菈',title:'旅行商人',pos:[3.8,-3.9],face:-2.4,wander:0,
  look:{skin:'#ffe0c4',hair:'#8a4a2e',hairStyle:'bun',eye:'#b0602a',outfit:'apron',main:'#e08a3a',second:'#fff4e0',trim:'#c0392b',hat:'kerchief',prop:'basket',lash:true},
  script:[
   {when:'new:mira',say:[['Hello, customer!','哈囉，客人！'],'我從港口帶了很多商品，不過我只賣給懂單字的人。','回答我三個英文單字的意思，我就給你折扣金幣！'],choices:[{t:'來挑戰吧',do:'start:mira&quiz:mira'},{t:'下次吧'}]},
   {when:'at:mira:0',say:['準備好再挑戰一次了嗎？'],choices:[{t:'開始答題',do:'quiz:mira'},{t:'再想想'}]},
   {when:'done:mira',say:[['Thank you for shopping!','謝謝光臨！'],'想買裝備的話，打開「角色」頁就能看到我的商品。'],choices:[{t:'看看裝備',do:'tab:character'},{t:'謝謝'}]}
  ]},
 borg:{name:'博格',title:'鐵匠',pos:[7.6,-1],face:-1.6,wander:0,
  look:{skin:'#e8b890',hair:'#5a3424',hairStyle:'short',eye:'#3a2a20',outfit:'apron',main:'#6a5a4a',second:'#8a5a3a',trim:'#c8a050',beard:'#5a3424',prop:'hammer',scale:1.12,brow:'#3a2014'},
  script:[
   {when:'new:borg',say:[['Strong words make strong swords.','強大的字彙打造強大的劍。'],'我打鐵靠的是精準。看到中文，你要選出正確的英文。','答對三題，我請你喝杯熱可可。'],choices:[{t:'接受試煉',do:'start:borg&quiz:borg'},{t:'先不要'}]},
   {when:'at:borg:0',say:['爐火還熱著，再來一次吧。'],choices:[{t:'開始試煉',do:'quiz:borg'},{t:'晚點'}]},
   {when:'done:borg',say:[['Keep your blade sharp!','讓你的劍保持鋒利！'],'村子南邊的訓練木樁可以試試你的身手。']}
  ]},
 pipi:{name:'皮皮',title:'村裡的小孩',pos:[-3.6,5.2],face:.6,wander:1.4,
  look:{skin:'#ffe2c8',hair:'#3a2a20',hairStyle:'short',eye:'#3a6ab0',outfit:'tunic',main:'#3f7ac8',second:'#ffd34a',trim:'#d9483b',hat:'cap',scale:.78},
  script:[
   {when:'follow:mochi&at:pipi:1',say:[['Mochi! You came back!','麻糬！你回來了！'],'謝謝你，大哥哥大姊姊！這件舊斗篷送給你。'],do:'deliver:pipi'},
   {when:'new:pipi',say:[['Have you seen my cat?','你有看到我的貓嗎？'],'我的小貓麻糬不見了……它最喜歡風車那邊。','可以幫我找找嗎？'],choices:[{t:'包在我身上',do:'start:pipi'},{t:'等一下喔'}]},
   {when:'at:pipi:0',say:['麻糬是橘色的，脖子上有金色鈴鐺。','風車在村子東北邊！']},
   {when:'at:pipi:1',say:['你找到麻糬了嗎？要帶它回來喔！']},
   {when:'done:pipi',say:[['Mochi says meow!','麻糬說喵！'],'你知道嗎？cat 是貓，kitten 是小貓喔。']}
  ]},
 nova:{name:'諾娃',title:'圖書館員',pos:[-6.2,-7.6],face:.2,wander:.6,
  look:{skin:'#ffe4cc',hair:'#2e3456',hairStyle:'long',eye:'#4a5ad0',outfit:'dress',main:'#3f5ab0',second:'#e8eeff',trim:'#ffd36b',glasses:true,prop:'book',lash:true},
  script:[
   {when:'new:nova',say:[['Listen carefully.','仔細聽。'],'圖書館的書會說話喔。我唸兩個單字，你選出它們的意思。','聽不到的話可以按「顯示單字」。'],choices:[{t:'我準備好了',do:'start:nova&quiz:nova'},{t:'改天'}]},
   {when:'at:nova:0',say:['要再聽一次嗎？'],choices:[{t:'開始',do:'quiz:nova'},{t:'不用了'}]},
   {when:'done:nova',say:[['Reading opens doors.','閱讀能打開許多扇門。'],'每天複習單字卡，記憶會更牢固喔。'],choices:[{t:'去複習單字卡',do:'tab:cards'},{t:'好的'}]}
  ]},
 mochi:{name:'麻糬',title:'皮皮的貓',pos:[12.4,-8.6],face:2.6,wander:1.6,creature:'cat',
  script:[
   {when:'at:pipi:0',say:['喵～','麻糬蹭了蹭你的腳，願意跟你走了。'],do:'advance:pipi&pickup:mochi'},
   {when:'follow:mochi',say:['喵！（麻糬乖乖跟在你身後）']},
   {when:'always',say:['喵？','麻糬懶洋洋地伸了個懶腰。']}
  ]}
};
// Notice board tips, shown in rotation.
const BOARD_TIPS=[
 ['Practice makes perfect.','熟能生巧。每天完成每日任務可以拿金幣。'],
 ['Mistakes help you learn.','錯誤幫助你學習。答錯的單字會進入錯題本。'],
 ['Knowledge is power.','知識就是力量。每答對三題就能使用一次職業技能。']
];
