// Explorable zones, villagers and quests for every remaining main stage. Helpers keep each zone short:
// guardian() builds the standard "collect crystals, defeat the guardian, report back" quest,
// quizQuest() a dialogue quiz, collectQuest() a lost-item hunt. Crystal order is save data: only append.
(()=>{
 const H=Math.PI/2;
 const zone=(id,o)=>{ZONES[id]={bounds:23,spawn:[0,9],gate:{x:0,z:-15,foe:[0,-11.6],approach:[0,-9.4],glow:o.glow},arena:{hero:[-1.3,-9.3],foe:[2.7,-10.1]},
  forest:{inner:24.5,outer:34,count:90},...o,props:[{t:'gate',x:0,z:-15,glow:o.glow},...o.props,{t:'mountains',n:22,r:62},...(o.clouds===false?[]:[{t:'clouds',n:o.clouds||8}])]}};
 function guardian(z,npc,def,q){
  NPCS[npc]={...def,script:[
   {when:'new:'+npc,say:q.intro,choices:[{t:q.accept||'交給我吧',do:'start:'+npc},{t:'晚點再說'}]},
   {when:'at:'+npc+':0',say:q.hint},
   {when:'at:'+npc+':1',say:q.ready,do:'advance:'+npc},
   {when:'at:'+npc+':2',say:q.fight},
   {when:'at:'+npc+':3',say:q.thanks,do:'advance:'+npc},
   ...(q.extra||[]),
   {when:'always',say:q.after}]};
  QUESTS.push({id:npc,name:q.name,giver:npc,zone:z,steps:[
   {type:'relics',stage:z,count:3,text:q.relicText||'收集這裡的 3 顆單字水晶'},
   {type:'talk',npc,text:'回報'+def.name},
   {type:'clear',stage:z,text:q.clearText},
   {type:'talk',npc,text:'向'+def.name+'報告勝利'}],reward:{xp:q.xp,coins:q.coins,note:q.note}});
 }
 function quizQuest(z,npc,def,q){
  NPCS[npc]={...def,script:[
   {when:'new:'+q.id,say:q.intro,choices:[{t:q.accept||'開始挑戰',do:'start:'+q.id+'&quiz:'+q.id},{t:'下次吧'}]},
   {when:'at:'+q.id+':0',say:['要再試一次嗎？'],choices:[{t:'開始',do:'quiz:'+q.id},{t:'晚點'}]},
   {when:'done:'+q.id,say:q.after},
   {when:'always',say:q.after}]};
  QUESTS.push({id:q.id,name:q.name,giver:npc,zone:z,steps:[{type:'quiz',npc,mode:q.mode,categories:q.cats,count:q.count,text:q.text}],reward:{xp:q.xp,coins:q.coins,item:q.item,note:q.note}});
 }
 function collectQuest(z,npc,def,q){
  NPCS[npc]={...def,script:[
   {when:'new:'+q.id,say:q.intro,choices:[{t:'我幫你找',do:'start:'+q.id},{t:'等一下'}]},
   {when:'at:'+q.id+':0',say:q.hint},
   {when:'at:'+q.id+':1',say:q.thanks,do:'advance:'+q.id},
   {when:'always',say:q.after}]};
  QUESTS.push({id:q.id,name:q.name,giver:npc,zone:z,steps:[{type:'collect',items:ZONES[z].items.map(i=>i.id),text:q.text},{type:'talk',npc,text:'把東西交給'+def.name}],reward:{xp:q.xp,coins:q.coins,item:q.item,note:q.note}});
 }
 const chests=(p,list,gold)=>list.map(([x,z,coins,xp,word],i)=>({id:p+'-c'+(i+1),x,z,rot:(i*1.3)%3,coins,xp,word:!!word})).concat(gold?[{id:p+'-c'+(list.length+1),x:gold[0],z:gold[1],rot:-.6,coins:gold[2],xp:gold[3],gold:true,requires:gold[4]}]:[]);

 // ================= 辦公室森林 =================
 zone('forest',{name:'辦公室森林 · 綠蔭辦公區',music:'field',glow:'#52ffaa',
  relics:[[-11,-3],[9.5,-7.5],[-6,13]],
  sky:{top:'#3f8ab0',low:'#cfeedd',fog:'#9fd8c4',sun:'#f7ffcf',hemi:'#f0fff0',ground:'#3a5a40'},
  ground:{grass:'#4f9a5e',grass2:'#3a7a4e',path:'#c8b48e',plaza:{x:7,z:1,r:4.2,tex:'stone'},blades:.8,map:'#3f7a4a'},
  paths:[[[0,23],[0,-13.5]],[[0,1],[7,1]],[[0,-4],[-6,-6],[-10,-6]],[[0,10],[-5,12]]],
  river:{axis:'x',x:-15,width:2.4,gaps:[[-7,-5]]},
  props:[
   {t:'desk',x:5,z:-.6,rot:0},{t:'desk',x:7.4,z:-.6,rot:0},{t:'desk',x:9.8,z:-.6,rot:0,screen:'#ffd36b'},{t:'desk',x:5,z:3,rot:Math.PI},{t:'desk',x:7.4,z:3,rot:Math.PI,screen:'#59ffb0'},{t:'desk',x:9.8,z:3,rot:Math.PI},
   {t:'shelf',x:12.4,z:1,rot:-H},{t:'cooler',x:4,z:5},{t:'plant',x:11.6,z:4.6,s:1.2},{t:'plant',x:4,z:-2.4},
   {t:'shelf',x:-6,z:-9,rot:0},{t:'shelf',x:-8,z:-9,rot:0},{t:'desk',x:-7,z:-6.6,rot:Math.PI,screen:'#ff9ad0'},
   {t:'bridge',x:-15,z:-6,rot:H,len:4,w:2},
   {t:'board',x:-3,z:4.4,rot:.6},{t:'lamp',x:-1.9,z:4.4,light:true},{t:'lamp',x:1.9,z:12},{t:'lamp',x:-1.9,z:-2},
   {t:'tree',x:-7,z:2,s:1.6,pal:['#2f6a3a','#3f8a4a','#5aa858','#2a5a34']},{t:'tree',x:-10,z:8,s:1.8,pal:['#2f6a3a','#3f8a4a','#5aa858']},{t:'tree',x:13,z:9,s:1.7,pal:['#2f6a3a','#3f8a4a','#5aa858']},
   {t:'tree',x:7,z:10,s:1.4},{t:'tree',x:13,z:-6,s:1.8,pal:['#2f6a3a','#3f8a4a','#5aa858']},{t:'tree',x:-4,z:-12,s:1.5},{t:'tree',x:6,z:-13,s:1.6,pal:['#2f6a3a','#3f8a4a','#5aa858']},
   {t:'pine',x:-11,z:-12,s:1.6},{t:'pine',x:11,z:-13,s:1.5},{t:'pine',x:-18,z:4,s:1.5},{t:'pine',x:18,z:3,s:1.6},{t:'pine',x:-3,z:18,s:1.4},{t:'pine',x:9,z:17,s:1.5},{t:'pine',x:16,z:14,s:1.4},
   {t:'bush',x:3,z:7},{t:'bush',x:-4,z:7.5,flowers:'#ffffff'},{t:'bush',x:5,z:-8},{t:'rock',x:-13,z:14,s:1.3},{t:'rock',x:15,z:-1,s:1.2}],
  forest:{inner:24.5,outer:34,count:130,pal:['#2f6a3a','#3f8a4a','#5aa858']},
  chests:chests('f',[[-13,1.5,55,18,1],[15,6,60,20],[-9,-14,55,18,1],[11.5,12.5,50,16]],[12.5,-10,180,60,'ken']),
  items:[{id:'f-report',kind:'map',x:-12.2,z:9,name:'季度報告',word:'report',zh:'報告',example:'Please finish the report by Friday.'},
   {id:'f-invoice',kind:'ticket',x:9,z:-4.4,name:'發票',word:'invoice',zh:'發票；請款單',example:'We sent the invoice yesterday.'},
   {id:'f-contract',kind:'passport',x:-17.5,z:-9,name:'合約',word:'contract',zh:'合約',example:'Both sides signed the contract.'}],
  npcs:['ken','emma'],ambience:{birds:1,wind:.4}});
 guardian('forest','ken',{name:'肯恩',title:'辦公室經理',pos:[3.4,1.2],face:-1.2,wander:.5,
  look:{skin:'#f0caa6',hair:'#3a2a20',hairStyle:'short',eye:'#3a4a6a',outfit:'tunic',main:'#3a4a6a',second:'#f4f6fa',trim:'#d9483b',glasses:true}},
  {name:'森林的截止期限',intro:[['Good morning, team!','早安，夥伴！'],'文件哥布林把季度報表藏起來了，整個辦公室都停擺。','先收集森林裡的三顆單字水晶，再去星門前找它算帳！'],
   hint:['水晶在河邊、辦公區後面和南邊的樹叢。'],ready:[['Great progress!','進度很棒！'],'去吧，哥布林就在北邊星門。'],fight:['文件哥布林躲在星門前，靠近按 E 挑戰。'],
   thanks:[['Mission accomplished!','任務完成！'],'報表回來了！東北角的黃金寶箱是你的獎金。'],after:[['Time is money.','時間就是金錢。'],'下一站是機場天空島，記得準備旅行單字。'],
   clearText:'擊敗文件哥布林',xp:70,coins:90,note:'東北角的黃金寶箱解鎖了'});
 collectQuest('forest','emma',{name:'艾瑪',title:'行政秘書',pos:[-3.4,-1],face:.8,wander:.6,
  look:{skin:'#ffe0c8',hair:'#c86a3a',hairStyle:'bun',eye:'#4a7a3a',outfit:'dress',main:'#4f9e8a',second:'#ffffff',trim:'#ffd36b',lash:true,prop:'book'}},
  {id:'emma',name:'散落的文件',intro:[['Where are my files?','我的文件呢？'],'一陣風把報告、發票和合約吹進森林了！','可以幫我找回來嗎？'],hint:['一份在西北的樹林裡，一份在辦公區北邊，還有一份飄到河對岸了。'],
   thanks:[['You saved my day!','你救了我一天！'],'report、invoice、contract 都齊了，這是謝禮。'],after:[['Keep your desk tidy!','保持桌面整潔！'],'商務英文裡，deadline 是截止期限。'],
   text:'找回艾瑪的報告、發票和合約',xp:45,coins:55});

 // ================= 機場天空島 =================
 zone('sky',{name:'機場天空島 · 雲端航站',music:'meadow',glow:'#82baff',clouds:16,
  relics:[[-10,-6],[13.5,8],[-12.5,10]],
  sky:{top:'#3a8ae8',low:'#e8f4ff',fog:'#d0e8fa',sun:'#fff7e8',hemi:'#ffffff',ground:'#8aa8c8'},
  ground:{grass:'#9ed47e',grass2:'#7fc06a',path:'#d8dce4',plaza:{x:-6,z:1,r:4.6,tex:'tile',a:'#f4f6fa',b:'#d8e0ea'},blades:.7,map:'#8ec474'},
  paths:[[[0,23],[0,-13.5]],[[0,1],[-6,1]],[[0,5],[7,5]]],
  props:[
   {t:'runway',x:9,z:0,w:5,len:40},{t:'plane',x:9,z:-3,rot:0,c:'#3f7ac8'},{t:'windsock',x:13,z:-12},
   {t:'house',x:-12,z:-2,rot:H,w:5,d:4,h:3,roof:'#3f7ac8',wall:'#eef4fa',shutter:'#3f7ac8'},{t:'tower',x:-8,z:-10,rot:0},
   {t:'luggage',x:4.5,z:6.6,rot:.3},{t:'luggage',x:-3.6,z:-3.2,rot:-.4,seed:2},{t:'luggage',x:13.5,z:4,rot:1.2,seed:4},
   {t:'sign',x:2.4,z:13,rot:-.3,arrows:[1,2]},{t:'lamp',x:-1.9,z:4.4,light:true},{t:'lamp',x:-1.9,z:-2},{t:'lamp',x:1.9,z:13},
   {t:'flowerbed',x:-6,z:6.4,w:3,d:.8,c:['#7fd0ff','#ffffff','#ffd34a']},{t:'flowerbed',x:-6,z:-4.4,w:3,d:.8,c:['#ff7aa2','#ffffff']},
   {t:'island',x:-30,y:6,z:-20,s:1.4},{t:'island',x:28,y:10,z:-26,s:1.1},{t:'island',x:-24,y:12,z:18,s:.9},{t:'island',x:34,y:4,z:14,s:1.6},
   {t:'tree',x:-15,z:12,s:1.1},{t:'tree',x:-4,z:16,s:1},{t:'tree',x:4,z:18,s:1.2},{t:'bush',x:3.6,z:10},{t:'bush',x:-15,z:-12},{t:'rock',x:-17,z:5,s:1.2}],
  forest:{inner:25,outer:31,count:40},
  chests:chests('s',[[-16,-6,60,20,1],[15,12,65,22],[-4,-14,60,20,1],[-14.5,15,55,18]],[14.5,-14,190,65,'lilian']),
  npcs:['lilian','jack'],ambience:{birds:.5,wind:.9}});
 guardian('sky','lilian',{name:'莉莉安',title:'機長',pos:[3.4,-1],face:-1.4,wander:.4,
  look:{skin:'#ffe0c8',hair:'#2a2a3a',hairStyle:'bun',eye:'#3a5ab0',outfit:'tunic',main:'#2a3a6a',second:'#ffffff',trim:'#ffd36b',hat:'cap',lash:true}},
  {name:'起飛許可',intro:[['Welcome aboard!','歡迎登機！'],'貓頭鷹機長占據了登機門，所有班機都不能起飛。','收集島上的三顆單字水晶，取得起飛許可吧！'],
   hint:['水晶在航站西側、控制塔附近，還有東邊跑道旁。'],ready:[['Cleared for takeoff!','准許起飛！'],'現在去登機門前挑戰貓頭鷹機長。'],fight:['貓頭鷹機長在北邊星門，祝你一路順風。'],
   thanks:[['Thank you for flying with us!','感謝您的搭乘！'],'航班恢復了！跑道盡頭的黃金寶箱送你。'],after:[['Fasten your seat belt.','請繫好安全帶。'],'下一站是會議城堡，那裡有強大的龍。'],
   clearText:'擊敗貓頭鷹機長',xp:80,coins:100,note:'跑道盡頭的黃金寶箱解鎖了'});
 quizQuest('sky','jack',{name:'傑克',title:'地勤人員',pos:[-3.4,3],face:1.2,wander:.5,
  look:{skin:'#e8b890',hair:'#f2c14e',hairStyle:'spiky',eye:'#3a6a8a',outfit:'tunic',main:'#ff9a3a',second:'#3a3a48',trim:'#ffffff',hat:'cap'}},
  {id:'jack',name:'登機廣播測驗',mode:'zh2en',cats:['旅行交通'],count:3,intro:[['Attention, please.','各位旅客請注意。'],'我在練習機場廣播，看到中文你能選出英文嗎？','答對三題就幫你升等艙位！'],
   after:[['Have a nice flight!','祝您飛行愉快！'],'boarding pass 是登機證，gate 是登機門。'],text:'答對傑克的 3 題中翻英旅行單字',xp:45,coins:50});

 // ================= 會議城堡 =================
 zone('castle',{name:'會議城堡 · 星輝中庭',music:'village',glow:'#f593f9',
  relics:[[-11,-8],[11,-3],[-8,12]],
  sky:{top:'#7a6ac8',low:'#ffd0e0',fog:'#efc0d4',sun:'#ffd7c6',hemi:'#fff0f8',ground:'#7a6a8a'},
  ground:{grass:'#8ab866',grass2:'#6a9a56',path:'#d8d0e8',plaza:{x:0,z:-1,r:8.5,tex:'tile',a:'#efe8f8',b:'#d4c8e8'},blades:.5,map:'#7a9a6a'},
  paths:[[[0,23],[0,-13.5]],[[-14,-1],[14,-1]]],
  props:[
   {t:'wall',pts:[[-17,-17],[-17,15]],h:3.2},{t:'wall',pts:[[17,-17],[17,15]],h:3.2},{t:'wall',pts:[[-17,15],[-2.4,15]],h:3.2},{t:'wall',pts:[[2.4,15],[17,15]],h:3.2},
   {t:'wall',pts:[[-17,-17.5],[-4.4,-17.5]],h:3.2},{t:'wall',pts:[[4.4,-17.5],[17,-17.5]],h:3.2},
   {t:'keep',x:-17,z:-17,r:1.8,h:7,roof:'#7a4fb0',flag:'#ffd36b'},{t:'keep',x:17,z:-17,r:1.8,h:7,roof:'#7a4fb0',flag:'#ffd36b'},{t:'keep',x:-17,z:15,r:1.6,h:6,roof:'#b84f8a'},{t:'keep',x:17,z:15,r:1.6,h:6,roof:'#b84f8a'},
   {t:'keep',x:-3.4,z:15,r:1.1,h:5,roof:'#7a4fb0'},{t:'keep',x:3.4,z:15,r:1.1,h:5,roof:'#7a4fb0'},
   {t:'table',x:-9,z:4,rot:0,len:4.4},{t:'table',x:9,z:4,rot:0,len:4.4},{t:'table',x:-9,z:-6,rot:0,len:3.4},
   {t:'banner',x:-5,z:-12,c:'#7a4fb0'},{t:'banner',x:5,z:-12,c:'#7a4fb0'},{t:'banner',x:-5,z:9,c:'#b84f8a'},{t:'banner',x:5,z:9,c:'#b84f8a'},
   {t:'fountain',x:-9,z:-1.2},{t:'flowerbed',x:11,z:-6,w:3,d:.9,c:['#ff7aa2','#ffffff','#b48cff']},{t:'flowerbed',x:13,z:10,w:3,d:.9,c:['#ffd34a','#ffffff']},
   {t:'lamp',x:-1.9,z:5,light:true},{t:'lamp',x:-1.9,z:-4},{t:'lamp',x:1.9,z:12},{t:'lamp',x:12,z:1},
   {t:'tree',x:-13,z:10,s:1.1,pal:['#b84f8a','#e070a8','#ffa0c8']},{t:'tree',x:13,z:-12,s:1.1,pal:['#b84f8a','#e070a8','#ffa0c8']},{t:'tree',x:-13,z:-12,s:1,pal:['#b84f8a','#e070a8','#ffa0c8']},{t:'bush',x:6,z:12.6},{t:'bush',x:-6,z:12.6,flowers:'#ff7aa2'}],
  forest:{inner:24.5,outer:34,count:80},
  chests:chests('c',[[-14.6,-14,70,24,1],[14.6,12.4,75,25],[-14.6,12.4,70,24,1],[14.6,-9,65,22]],[13.2,-15,240,80,'grey']),
  npcs:['grey','rose'],ambience:{birds:.6,wind:.4}});
 guardian('castle','grey',{name:'葛雷',title:'騎士隊長',pos:[3.4,-1.6],face:-1.4,wander:.3,
  look:{skin:'#f0c8a0',hair:'#8a8a90',hairStyle:'short',eye:'#3a4a5a',outfit:'armor',main:'#5a4a8a',second:'#d8e4f2',trim:'#ffd36b',cape:'#7a4fb0',beard:'#8a8a90',scale:1.1}},
  {name:'城堡防衛戰',intro:[['Halt! Who goes there?','站住！來者何人？'],'水晶會議龍盤踞在塔頂，牠是城堡最強的守衛。','先收集中庭的三顆單字水晶，讓自己強大起來！'],
   hint:['水晶在西邊會議桌旁、東側花圃附近，還有南邊城牆下。'],ready:[['You are ready, brave one.','你準備好了，勇者。'],'龍生命降到一半會狂怒，記得善用技能！'],fight:['水晶會議龍在北邊星門，祝你凱旋。'],
   thanks:[['Long live the hero!','勇者萬歲！'],'你守住了城堡！東北塔下的黃金寶箱是王室的謝禮。'],after:[['A new land awaits.','新大陸在等著你。'],'第二章的月光港灣，就在星門另一端。'],
   clearText:'擊敗水晶會議龍（BOSS）',xp:110,coins:140,note:'東北塔下的黃金寶箱解鎖了'});
 quizQuest('castle','rose',{name:'蘿絲',title:'書記官',pos:[-3.4,3],face:1.2,wander:.4,
  look:{skin:'#ffe4cc',hair:'#f4d070',hairStyle:'long',eye:'#8a4fd0',outfit:'dress',main:'#b84f8a',second:'#fff0f8',trim:'#ffd36b',glasses:true,prop:'book',lash:true}},
  {id:'rose',name:'會議記錄',mode:'en2zh',cats:['會議溝通','財務行銷'],count:3,intro:[['Let us begin the meeting.','會議開始。'],'我在整理會議記錄，幫我確認三個英文單字的意思好嗎？'],
   after:[['The meeting is adjourned.','會議結束。'],'agenda 是議程，minutes 在會議裡是會議記錄喔。'],text:'答對蘿絲的 3 題會議與財務單字',xp:55,coins:60});

 // ================= 月光港灣 =================
 const nightSky=(top,low,fog,sun)=>({top,low,fog,sun,hemi:'#c8d0ff',ground:'#3a3a68',night:true,stars:true});
 zone('harbor',{name:'月光港灣 · 貝殼碼頭',music:'field',glow:'#e475ff',
  relics:[[-11,-6],[8.5,10.5],[-7,13]],
  sky:nightSky('#15133d','#c28ee9','#8174b3','#cbd6ff'),
  ground:{grass:'#5a6a8a',grass2:'#4a5a7a',path:'#d8c8a8',plaza:{x:-5,z:1,r:4,tex:'cobble'},blades:false,flowers:false,map:'#4a5a7a'},
  paths:[[[0,23],[0,-13.5]],[[0,0],[10,0]],[[0,9],[10,9]],[[0,1],[-5,1]]],
  river:{axis:'x',x:16.5,width:11,gaps:[[-1.3,1.3],[7.7,10.3]],c1:'#3a6ab0',c2:'#14285a'},
  props:[
   {t:'dock',x:14,z:0,rot:H,len:8,w:2.4},{t:'dock',x:14,z:9,rot:H,len:7,w:2.4},
   {t:'boat',x:15,z:-4.5,rot:.1,c:'#f4ead2'},{t:'boat',x:17,z:5,rot:-.2,s:1.2,c:'#ff9ad0'},{t:'boat',x:15.5,z:14,rot:.3,c:'#9fd8ff'},
   {t:'lighthouse',x:13.5,z:-13},
   {t:'house',x:-12,z:-1,rot:H,w:4,d:3.4,roof:'#3f5a9a',wall:'#e8e0f0'},{t:'house',x:-11,z:9,rot:H,w:4,d:3.4,roof:'#5a3f9a',wall:'#e8e0f0'},{t:'house',x:-7,z:-10,rot:0,w:4.4,d:3.4,roof:'#3f7a9a',wall:'#f0e8f0'},
   {t:'crates',x:8,z:3.6,rot:.4},{t:'crates',x:7,z:-4,rot:1},{t:'net',x:5,z:-7,rot:.3},{t:'net',x:6,z:12.6,rot:-.2},{t:'hay',x:-4,z:-5,rot:.5},
   {t:'lamp',x:-1.9,z:4.4,light:true},{t:'lamp',x:1.9,z:-3,rot:Math.PI,light:true},{t:'lamp',x:1.9,z:12},{t:'lamp',x:9.6,z:-1.8,light:true},{t:'lamp',x:9.6,z:7.2},
   {t:'pine',x:-14,z:-13,s:1.3,pal:['#2a3a6a','#3a4a8a','#4a5aa0']},{t:'pine',x:-17,z:4,s:1.4,pal:['#2a3a6a','#3a4a8a','#4a5aa0']},{t:'pine',x:-14,z:16,s:1.2,pal:['#2a3a6a','#3a4a8a','#4a5aa0']},
   {t:'rock',x:-2,z:-15.5,s:1.4,c:'#6a6a90'},{t:'rock',x:4,z:17,s:1.2,c:'#6a6a90'},{t:'bush',x:-3.6,z:9,c:'#3a5a7a'}],
  forest:{inner:24.5,outer:33,count:80,pal:['#2a3a6a','#3a4a8a','#4a5aa0']},
  chests:chests('h',[[-15.5,-6,80,26,1],[10.6,-9,85,28],[-15,13,80,26,1],[9.8,15,75,24]],[-15,-14,260,90,'mori']),
  items:[{id:'h-receipt',kind:'ticket',x:-15,z:4.6,name:'收據',word:'receipt',zh:'收據',example:'Keep the receipt in case you need a refund.'},
   {id:'h-schedule',kind:'map',x:6,z:-10.4,name:'船班時刻表',word:'schedule',zh:'時刻表；行程',example:'The ferry schedule changes in winter.'},
   {id:'h-luggage',kind:'passport',x:16.2,z:9,name:'行李吊牌',word:'luggage',zh:'行李',example:'Please put your luggage on the scale.'}],
  npcs:['mori','kai'],ambience:{birds:.2,wind:.8}});
 guardian('harbor','mori',{name:'莫里',title:'老船長',pos:[3.4,-1.4],face:-1.4,wander:.3,
  look:{skin:'#e0b090',hair:'#f4f2ee',hairStyle:'elder',eye:'#3a5a7a',outfit:'tunic',main:'#2a3a6a',second:'#f4f2ee',trim:'#ffd36b',hat:'cap',beard:'#f4f2ee',prop:'stick',scale:1.05}},
  {name:'月夜的航線',intro:[['Ahoy, traveler!','嘿，旅人！'],'寄居蟹船長把所有船票藏進貝殼裡，船都開不了。','港灣裡有三顆單字水晶，收集它們再去找那隻螃蟹！'],
   hint:['水晶在西邊漁屋旁、東南碼頭邊，還有南邊沙灘。'],ready:[['Fair winds!','一帆風順！'],'寄居蟹船長在北邊星門，聽力和拼字能打破牠的殼。'],fight:['螃蟹在星門前橫著走，小心牠的大鉗子。'],
   thanks:[['The sea is calm again.','大海又恢復平靜了。'],'船票回來了！燈塔旁西北角的黃金寶箱送你。'],after:[['Every port has a story.','每個港口都有故事。'],'下一站水晶礦坑，帶上財務單字。'],
   clearText:'擊敗寄居蟹船長',xp:120,coins:150,note:'西北角的黃金寶箱解鎖了'});
 collectQuest('harbor','kai',{name:'小海',title:'漁夫',pos:[-3.4,4],face:1,wander:.6,
  look:{skin:'#e8b890',hair:'#3a6aa0',hairStyle:'spiky',eye:'#2f6a8a',outfit:'tunic',main:'#3f8ab0',second:'#f6e7c8',trim:'#ff9a3a',hat:'kerchief',scale:.95}},
  {id:'kai',name:'被浪捲走的東西',intro:[['The waves took my things!','浪把我的東西捲走了！'],'收據、船班時刻表和行李吊牌都不見了。','它們會在月光下發亮，幫我找找吧！'],hint:['一個在西邊屋後，一個在燈塔南邊，還有一個漂到北碼頭盡頭。'],
   thanks:[['You are a lifesaver!','你是我的救星！'],'receipt、schedule、luggage，一個都沒少！'],after:[['Catch of the day!','今日漁獲！'],'ferry 是渡輪，port 是港口。'],
   text:'找回小海的收據、時刻表和行李吊牌',xp:60,coins:70});

 // ================= 水晶礦坑 =================
 zone('crystal',{name:'水晶礦坑 · 紫光坑道',music:'field',glow:'#63eeff',
  relics:[[-10,-7],[11,-2],[-12,9]],
  sky:nightSky('#141a40','#5a6ac8','#5a70b0','#c1eeff'),
  ground:{grass:'#4a5a7a',grass2:'#3a4a6a',path:'#8a8aa8',plaza:{x:0,z:1,r:4.4,tex:'stone'},blades:false,flowers:false,map:'#3a4a6a'},
  paths:[[[0,23],[0,-13.5]],[[0,2],[9,4],[13,4]],[[0,-3],[-8,-4]]],
  props:[
   {t:'rails',pts:[[13,6],[7,6],[3,10],[3,17]]},{t:'rails',pts:[[-14,-4],[-6,-2]]},{t:'cart',x:9,z:6,rot:H},{t:'cart',x:-11,z:-3.4,rot:-1.3},
   {t:'cave',x:14,z:5.5,rot:-H},{t:'cave',x:-8,z:-15,rot:0},
   {t:'crystals',x:-6,z:4,s:1.4,c:'#9df2ff'},{t:'crystals',x:6,z:-6,s:1.6,c:'#c89dff'},{t:'crystals',x:-13,z:2,s:1.2,c:'#ff9ad8'},{t:'crystals',x:12,z:-9,s:1.8,c:'#9df2ff'},
   {t:'crystals',x:-5,z:-11,s:1.2,c:'#c89dff'},{t:'crystals',x:8,z:13,s:1.4,c:'#9dffb0'},{t:'crystals',x:-8,z:15,s:1.6,c:'#9df2ff'},{t:'crystals',x:15,z:12,s:1.2,c:'#ff9ad8'},{t:'crystals',x:4,z:-12,s:1,c:'#ffd37a'},
   {t:'pool',x:-9,z:9,r:2.4,c:'#7fe8ff'},{t:'crates',x:5,z:3,rot:.6},{t:'anvil',x:-3.6,z:-6},
   {t:'lamp',x:-1.9,z:5,light:true},{t:'lamp',x:-1.9,z:-4,light:true},{t:'lamp',x:1.9,z:13},{t:'lamp',x:10,z:1.6,light:true},
   {t:'rock',x:-16,z:-6,s:1.8,c:'#5a5a78'},{t:'rock',x:16,z:-3,s:1.6,c:'#5a5a78'},{t:'rock',x:-3,z:17,s:1.4,c:'#5a5a78'},{t:'rock',x:15,z:-14,s:1.5,c:'#5a5a78'}],
  forest:{inner:24,outer:33,count:90,kinds:['rock','crystals'],c:'#6a6a90'},
  chests:chests('x',[[-15,-11,85,28,1],[15.5,9,90,30],[-15.6,12,85,28,1],[6,16.4,80,26]],[15,-11.6,280,95,'duke']),
  npcs:['duke','bella'],ambience:{birds:0,wind:.6}});
 guardian('crystal','duke',{name:'杜克',title:'礦工頭',pos:[3.4,-1.4],face:-1.4,wander:.3,
  look:{skin:'#e8b890',hair:'#5a3424',hairStyle:'short',eye:'#3a2a20',outfit:'apron',main:'#6a5a4a',second:'#8a6a3a',trim:'#ffd36b',hat:'cap',beard:'#5a3424',prop:'hammer',scale:1.12}},
  {name:'閃耀的礦脈',intro:[['Watch your step!','小心腳下！'],'紫水晶精靈偷走了礦坑的帳本，工人都領不到薪水。','坑道裡有三顆單字水晶，收集起來再去找精靈！'],
   hint:['水晶在西邊礦車旁、東邊坑道口，還有發光的水池附近。'],ready:[['You struck gold!','你挖到金礦了！'],'精靈就在北邊星門前。'],fight:['紫水晶精靈在星門前閃閃發光。'],
   thanks:[['Payday at last!','終於發薪水了！'],'帳本拿回來了！東北角的黃金寶箱是礦坑的分紅。'],after:[['Hard work pays off.','努力會有回報。'],'下一站齒輪科技塔，AI 守衛等著你。'],
   clearText:'擊敗紫水晶精靈',xp:130,coins:160,note:'東北角的黃金寶箱解鎖了'});
 quizQuest('crystal','bella',{name:'貝拉',title:'礦坑會計',pos:[-3.4,3],face:1.2,wander:.4,
  look:{skin:'#ffe0c8',hair:'#8a4fd0',hairStyle:'bob',eye:'#4a5ad0',outfit:'dress',main:'#4a5aa0',second:'#f4f0ff',trim:'#ffd36b',glasses:true,prop:'book',lash:true}},
  {id:'bella',name:'礦坑帳本',mode:'en2zh',cats:['財務行銷','商務辦公'],count:3,intro:[['Let us check the numbers.','我們來核對數字。'],'帳本上有些英文看不懂，幫我翻成中文吧！'],
   after:[['Balanced books!','帳目平衡！'],'budget 是預算，profit 是利潤。'],text:'答對貝拉的 3 題財務與商務單字',xp:60,coins:70});

 // ================= 齒輪科技塔 =================
 zone('techtower',{name:'齒輪科技塔 · 伺服器平台',music:'field',glow:'#ffdb59',
  relics:[[-11,-5],[11,-6],[10,11]],
  sky:nightSky('#1a2040','#6673a7','#6673a7','#d2eaff'),
  ground:{grass:'#5a6478',grass2:'#4a5468',path:'#9aa4b8',plaza:{x:0,z:0,r:9,tex:'metal'},blades:false,flowers:false,map:'#4a5468'},
  paths:[[[0,23],[0,-13.5]]],
  props:[
   {t:'machine',x:-8,z:-2,rot:H,screen:'#59ffb0'},{t:'machine',x:-8,z:3,rot:H,screen:'#7fd0ff'},{t:'machine',x:8,z:-2,rot:-H,screen:'#ffd36b'},{t:'machine',x:8,z:3,rot:-H,screen:'#ff9ad0'},
   {t:'coil',x:-5,z:-9},{t:'coil',x:5,z:-9},{t:'coil',x:-12,z:12},{t:'coil',x:12,z:4},
   {t:'gear',x:-14,y:5,z:-12,s:2.4,rot:.5,speed:.3},{t:'gear',x:-10.5,y:3,z:-13.5,s:1.4,rot:.5,speed:.5,dir:-1},{t:'gear',x:14,y:6,z:-10,s:2.8,rot:-.6,speed:.25},{t:'gear',x:15,y:2.5,z:8,s:1.2,rot:-H,speed:.6},
   {t:'gear',x:-14,y:1.3,z:6,s:1,rot:H,speed:.8},
   {t:'pipe',pts:[[-16,.3,-8],[-16,4,-8],[-10,4,-8],[-10,.3,-8]]},{t:'pipe',pts:[[16,.3,0],[16,5,0],[16,5,9],[12,5,9]],c:'#c8a050'},{t:'pipe',pts:[[-6,.2,14],[-6,3,14],[6,3,14],[6,.2,14]]},
   {t:'desk',x:5,z:9,rot:Math.PI,screen:'#59ffb0',chair:'#3a3a48'},{t:'shelf',x:-13,z:2,rot:H},
   {t:'lamp',x:-1.9,z:5,light:true},{t:'lamp',x:1.9,z:12},{t:'lamp',x:-1.9,z:-3,light:true},
   {t:'crates',x:-5,z:10,rot:.5},{t:'rock',x:-16,z:-15,s:1.4,c:'#5a6478'}],
  forest:{inner:24,outer:32,count:40,kinds:['rock','rock'],c:'#4a5468'},
  chests:chests('t',[[-15,-4,95,30,1],[15.5,-3,100,32],[-15,15,95,30,1],[15,15,90,30]],[13,-14.5,320,110,'noah']),
  npcs:['noah','amy'],ambience:{birds:0,wind:.5}});
 guardian('techtower','noah',{name:'諾亞',title:'首席工程師',pos:[3.4,-1.4],face:-1.4,wander:.3,
  look:{skin:'#f0caa6',hair:'#2a2a3a',hairStyle:'spiky',eye:'#2f8a9a',outfit:'tunic',main:'#3a4a5a',second:'#59ffb0',trim:'#ffd36b',glasses:true}},
  {name:'重新開機',intro:[['System error detected.','偵測到系統錯誤。'],'AI 守衛機器人失控，把塔頂伺服器整個鎖住了。','收集平台上的三顆單字水晶，取得管理員權限！'],
   hint:['水晶在西側機台旁、東側機台旁，還有東南角的辦公桌附近。'],ready:[['Access granted.','權限已開通。'],'守衛機器人有護盾，用聽力或拼字答對才能破盾。'],fight:['AI 守衛機器人在北邊星門前巡邏。'],
   thanks:[['System restored!','系統已恢復！'],'伺服器重新上線！東北角的黃金寶箱是研發獎金。'],after:[['Innovation never sleeps.','創新永不停歇。'],'熔岩工廠的生產線也需要你。'],
   clearText:'擊敗 AI 守衛機器人（BOSS）',xp:150,coins:180,note:'東北角的黃金寶箱解鎖了'});
 quizQuest('techtower','amy',{name:'艾蜜',title:'AI 研究員',pos:[-3.4,3],face:1.2,wander:.4,
  look:{skin:'#ffe4cc',hair:'#59d0c8',hairStyle:'bob',eye:'#3a8a9a',outfit:'dress',main:'#f4f6fa',second:'#3a4a5a',trim:'#59ffb0',glasses:true,lash:true}},
  {id:'amy',name:'程式碼除錯',mode:'zh2en',cats:['科技創新'],count:3,intro:[['Let us debug together.','一起來除錯吧。'],'程式的註解變成中文了，幫我找回正確的英文單字！'],
   after:[['Bug fixed!','錯誤修好了！'],'software 是軟體，database 是資料庫。'],text:'答對艾蜜的 3 題科技單字',xp:65,coins:75});

 // ================= 熔岩工廠 =================
 zone('volcano',{name:'熔岩工廠 · 火山生產線',music:'field',glow:'#ff6e2b',
  relics:[[-10,-7],[11,-4],[-9,13]],
  sky:{top:'#3a1a2a',low:'#d87366',fog:'#a85a50',sun:'#ff997a',hemi:'#ffc0a0',ground:'#3a2020',night:true,stars:false},
  ground:{grass:'#6a4a48',grass2:'#5a3a3a',path:'#8a6a5a',plaza:{x:0,z:-2,r:5,tex:'metal'},blades:false,flowers:false,map:'#5a3a3a'},
  paths:[[[0,23],[0,-13.5]],[[0,-2],[-9,-2]],[[0,-3],[9,-3]]],
  river:{z:6,width:3,gaps:[[-1.25,1.25]],lava:true},
  props:[
   {t:'bridge',x:0,z:6,rot:0,len:4.6,w:2.4},
   {t:'chimney',x:-13,z:-11,h:8},{t:'chimney',x:13,z:-12,h:9},{t:'chimney',x:-14,z:-2,h:6},
   {t:'machine',x:-8,z:-6,rot:0,screen:'#ff9a3a'},{t:'machine',x:8,z:-7,rot:0,screen:'#ffd36b'},{t:'machine',x:11,z:1,rot:-H,screen:'#ff6a20'},
   {t:'anvil',x:-5,z:1},{t:'anvil',x:5,z:1.4},{t:'vent',x:-12,z:12},{t:'vent',x:12,z:12},{t:'vent',x:6,z:-12},{t:'vent',x:-6,z:16},
   {t:'pool',x:9,z:14,r:2.2,lava:true},{t:'pool',x:-13,z:4,r:1.8,lava:true},
   {t:'gear',x:-10,y:3,z:-14,s:1.8,rot:.2,speed:.4},{t:'pipe',pts:[[-16,.3,-6],[-16,4,-6],[-11,4,-6],[-11,.3,-6]],c:'#8a6a5a'},
   {t:'crates',x:4,z:-9,rot:.3},{t:'crates',x:13,z:-4,rot:1},
   {t:'lamp',x:-1.9,z:2,light:true},{t:'lamp',x:1.9,z:12},{t:'lamp',x:-1.9,z:-5},
   {t:'rock',x:-16,z:9,s:1.8,c:'#3a2a2a'},{t:'rock',x:16,z:6,s:1.6,c:'#3a2a2a'},{t:'rock',x:4,z:17,s:1.4,c:'#3a2a2a'},{t:'rock',x:-4,z:-16,s:1.3,c:'#3a2a2a'}],
  forest:{inner:24,outer:33,count:80,kinds:['rock','rock'],c:'#3a2a2a'},
  chests:chests('v',[[-16,-6,105,34,1],[15.5,-8,110,36],[-15,15,105,34,1],[15,16,100,32]],[-15.5,-14.6,350,120,'rex']),
  npcs:['rex','fia'],ambience:{birds:0,wind:.7}});
 guardian('volcano','rex',{name:'雷克斯',title:'工頭',pos:[3.4,-1.4],face:-1.4,wander:.3,
  look:{skin:'#d8a080',hair:'#2a1a1a',hairStyle:'short',eye:'#3a2a20',outfit:'apron',main:'#5a4a4a',second:'#ff9a3a',trim:'#ffd36b',beard:'#2a1a1a',prop:'hammer',scale:1.15}},
  {name:'生產線危機',intro:[['Safety first!','安全第一！'],'火焰工廠長在生產線上搗亂，整座工廠快要過熱了。','收集工廠裡的三顆單字水晶，再去星門前冷卻它！'],
   hint:['水晶在西邊機台、東邊煙囪附近，還有熔岩河南岸。'],ready:[['Production back on track!','生產線恢復正常！'],'工廠長就在北邊星門。'],fight:['火焰工廠長在星門前噴火，小心！'],
   thanks:[['Great teamwork!','團隊合作萬歲！'],'工廠冷卻下來了！西北角的黃金寶箱是年終獎金。'],after:[['Keep the line running.','保持生產線運轉。'],'最後的戰場是星海王座，深海魔王在等你。'],
   clearText:'擊敗火焰工廠長',xp:160,coins:190,note:'西北角的黃金寶箱解鎖了'});
 quizQuest('volcano','fia',{name:'菲雅',title:'生產線組長',pos:[-3.4,-1],face:1.2,wander:.4,
  look:{skin:'#ffdcc0',hair:'#ff6a3a',hairStyle:'bun',eye:'#b0602a',outfit:'apron',main:'#c8603a',second:'#3a3440',trim:'#ffd36b',hat:'kerchief',lash:true}},
  {id:'fia',name:'工廠廣播',mode:'listening',cats:['會議溝通','科技創新'],count:3,intro:[['Can you hear me?','聽得到我嗎？'],'機器太吵了，我只能用廣播。聽單字，選出意思！'],
   after:[['Loud and clear!','聽得很清楚！'],'schedule a meeting 是安排會議。'],text:'聽菲雅廣播的 3 個單字',xp:70,coins:80});

 // ================= 星海王座 =================
 zone('throne',{name:'星海王座 · 月亮宮殿',music:'village',glow:'#ffc445',
  relics:[[-10,-6],[10,-6],[-9,11]],
  sky:nightSky('#0c0828','#9960ca','#8564ba','#ffe2fd'),
  ground:{grass:'#4a3a7a',grass2:'#3a2a6a',path:'#e8e0ff',plaza:{x:0,z:-3,r:10,tex:'tile',a:'#f0e8ff',b:'#c8b8f0'},blades:false,flowers:false,map:'#3a2a6a'},
  paths:[[[0,23],[0,-13.5]]],
  props:[
   ...[-6,-2,2,6].flatMap(z=>[{t:'column',x:-3.4,z:z,h:5,orb:'#ffe0a0'},{t:'column',x:3.4,z:z,h:5,orb:'#c8a8ff'}]),{t:'column',x:-6,z:-11,h:6,orb:'#ffe0a0'},{t:'column',x:7,z:-11.5,h:6,orb:'#c8a8ff'},
   {t:'throne',x:-11,z:-1,rot:H},{t:'pool',x:10,z:-1,r:2.8,c:'#8a6aff'},{t:'pool',x:-9,z:11,r:2,c:'#6ad0ff'},
   {t:'banner',x:-6,z:-13,c:'#ffd36b'},{t:'banner',x:6,z:-13,c:'#ffd36b'},{t:'banner',x:-7,z:6,c:'#5a2a8a'},{t:'banner',x:7,z:6,c:'#5a2a8a'},
   {t:'keep',x:-15,z:-14,r:1.6,h:8,roof:'#5a2a8a',flag:'#ffd36b',c:'#e8e0ff'},{t:'keep',x:15,z:-14,r:1.6,h:8,roof:'#5a2a8a',flag:'#ffd36b',c:'#e8e0ff'},
   {t:'crystals',x:13,z:9,s:1.4,c:'#c8a8ff'},{t:'crystals',x:-14,z:4,s:1.2,c:'#ffe0a0'},{t:'crystals',x:14,z:-8,s:1.2,c:'#9ff8ff'},
   {t:'starsea',n:260,c:'#d8c8ff'},{t:'lamp',x:-1.9,z:9,light:true},{t:'lamp',x:1.9,z:14}],
  forest:{inner:24,outer:32,count:60,kinds:['crystals','crystals'],c:'#c8a8ff'},
  chests:chests('k',[[-15.5,-7,120,40,1],[15.5,4,125,42],[-15,15,120,40,1],[13,15,115,38]],[0,-18.6,500,160,'selene']),
  npcs:['selene','owen'],ambience:{birds:0,wind:.3}});
 ZONES.throne.chests.at(-1).x=11;ZONES.throne.chests.at(-1).z=-15.5;
 guardian('throne','selene',{name:'瑟蕾娜',title:'月之巫女',pos:[1.9,1.4],face:-1.2,wander:.2,
  look:{skin:'#fff0e8',hair:'#f4f2ff',hairStyle:'long',eye:'#8a4fd0',outfit:'robe',main:'#e8e0ff',second:'#5a2a8a',trim:'#ffd36b',lash:true,prop:'stick'}},
  {name:'最終決戰',intro:[['The stars have chosen you.','群星選中了你。'],'深海星海魔王在宮殿深處，牠會在生命剩一半時回復並狂怒。','收集宮殿裡最後的三顆單字水晶，喚醒星門的力量！'],
   hint:['水晶在王座附近、星光水池旁，還有西南的小水池。'],ready:[['Your words shine like stars.','你的單字像星星一樣閃耀。'],'去吧，這是最後一戰！'],fight:['深海星海魔王就在星門前。'],
   thanks:[['You are a true hero!','你是真正的勇者！'],'月亮宮殿重獲光明！東北塔下的黃金寶箱，是星海最珍貴的寶藏。'],after:[['Congratulations, hero!','恭喜你，勇者！'],'你已經完成全部章節。每天回來複習單字卡，讓單字永遠閃耀！'],
   clearText:'擊敗深海星海魔王（最終 BOSS）',xp:200,coins:260,note:'東北塔下的黃金寶箱解鎖了'});
 quizQuest('throne','owen',{name:'歐文',title:'星象師',pos:[-1.9,3],face:1,wander:.3,
  look:{skin:'#f0caa6',hair:'#3a2a6a',hairStyle:'long',eye:'#ffd36b',outfit:'robe',main:'#3a2a6a',second:'#ffd36b',trim:'#e8e0ff',hat:'wizard',beard:'#c8c0d8',prop:'book'}},
  {id:'owen',name:'星座的試煉',mode:'en2zh',count:4,intro:[['Read the stars.','解讀星象。'],'每顆星星都代表一個單字，綜合所有學過的單字，答對四題！'],
   after:[['The stars smile upon you.','星星對你微笑。'],'你的英文已經像星海一樣遼闊了。'],text:'答對歐文的 4 題綜合單字',xp:90,coins:100});
})();
