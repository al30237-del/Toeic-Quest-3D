// RPG feature test: dialogue, quests, quiz, chests, follower, battle choreography, saves and touch layout.
// Usage: node tests/features.cjs [index.html|TOEIC-QUEST-3D.html] [chrome|msedge]   (CAPTURE=dir saves screenshots)
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const file=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href,cap=process.env.CAPTURE;
if(cap)fs.mkdirSync(cap,{recursive:true});
(async()=>{
const browser=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const errors=[];
 const page=async(opts)=>{const p=await browser.newPage({offline:true,...opts});p.on('pageerror',e=>{console.log('pageerror',e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,200));errors.push(e.text())}});p.setDefaultTimeout(20000);return p};
 const p=await page({viewport:{width:1280,height:800}});
 const ev=s=>p.evaluate(s),ok=async(s,msg)=>assert(await ev(s),msg||s),shot=async(name,pg=p)=>{if(cap)await pg.screenshot({path:path.join(cap,name+'.jpg'),quality:72})};
 const click=(a,id)=>{const l=p.locator((a==='dlg-next'?'button':'')+'[data-act="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).first();return a==='dlg-next'?l.dispatchEvent('click'):l.click()};
 const wait=ms=>p.waitForTimeout(ms);
 const talkTo=async(x,z,label,id)=>{await ev(id?`(()=>{const n=World.zone.npcs.find(n=>n.id==='${id}');World.teleport(n.pos.x+1.1,n.pos.z+.9)})()`:`World.teleport(${x},${z})`);await p.waitForFunction(l=>World.info().near.includes(l),label);await p.keyboard.press('e');await p.waitForFunction('!!ui.dialog')};
 const finishLines=async()=>{for(let i=0;i<8&&await ev('!!ui.dialog&&!ui.dialog.quiz&&!(ui.dialog.i>=ui.dialog.lines.length-1&&ui.dialog.entry.choices)');i++)await click('dlg-next')};
 await p.goto(file);await wait(800);await shot('01-lobby');
 await click('preview','knight');await p.fill('#hero-name','測試騎士');await click('pick-char');await wait(900);
 await ok('World.info().mode==="play"');await shot('02-explore');
 // Elder: accept quest
 await talkTo(-5.4,-1,'艾德','elder');await wait(400);await shot('03-dialog-elder');
 await finishLines();await click('dlg-choose');await ok('S.world.quests.elder.s===0','elder quest started');
 // crystals -> auto advance
 for(const [x,z] of [[-9.2,2.6],[3.4,8],[7.4,-8.2]]){await ev(`World.teleport(${x},${z+0.3})`);await wait(250)}
 await p.waitForFunction('S.relics.length===3');await ok('S.world.quests.elder.s===1','relic step auto-completed');
 const coins0=await ev('S.profile.coins');
 await talkTo(-5.4,-1,'艾德','elder');await finishLines();if(await ev('!!ui.dialog'))await click('dlg-next');await ok('S.world.quests.elder.s===2');
 // Mira quiz
 await talkTo(3.2,-2.4,'米菈','mira');await finishLines();await click('dlg-choose');await ok('!!ui.dialog.quiz','quiz opened');await wait(300);await shot('04-quiz');
 for(let i=0;i<3;i++){await click('dlg-answer',String(await ev('ui.dialog.quiz.q.word.id')));if(i<2)await click('dlg-next')}
 await p.waitForFunction('S.world.quests.mira?.d===true');await ok('S.profile.coins>'+coins0,'quiz reward');
 // chests
 await ev('World.teleport(-12,-7.8)');await p.waitForFunction('World.info().near.includes("寶箱")');await p.keyboard.press('e');
 await ok('S.world.chests.includes("v-c1")');await wait(700);await shot('05-chest');
 await ev('World.teleport(9.2,-13.6)');await p.waitForFunction('World.info().near.includes("黃金")');await p.keyboard.press('e');await ok('!S.world.chests.includes("v-c5")','gold chest stays locked');
 // follower quest
 await talkTo(-3.6,6.6,'皮皮','pipi');await finishLines();await click('dlg-choose');await ok('S.world.quests.pipi.s===0');
 await talkTo(12.6,-7.4,'麻糬','mochi');await finishLines();if(await ev('!!ui.dialog'))await click('dlg-next');await ok('S.world.follow==="mochi"&&S.world.quests.pipi.s===1');
 await ev('World.teleport(-2.4,7)');await wait(1200);await shot('06-follower');
 await talkTo(-3.4,6.8,'皮皮','pipi');await finishLines();if(await ev('!!ui.dialog'))await click('dlg-next');
 await ok('S.world.quests.pipi.d&&!S.world.follow&&S.profile.owned.includes("a1")','cat delivered, cloak given');
 // battle with choreography
 await ev('World.teleport(0,-9.4)');await p.waitForFunction('World.info().gate');await p.keyboard.press('e');await click('start-battle');await wait(900);
 await ok('World.info().mode==="fight"');await shot('07-battle-start');
 await ev('Math.random=()=>0.45');
 await click('answer-word',String(await ev('ui.battle.questions[ui.battle.qi].word.id')));await wait(380);await shot('08-battle-attack');
 await p.waitForFunction('World.info().foeState!=="hit"');await click('battle-next');
 // wrong answer -> monster attacks
 const wrong=await ev('ui.battle.questions[ui.battle.qi].options.find(o=>o.id!==ui.battle.questions[ui.battle.qi].word.id)?.id');
 if(wrong&&await ev('ui.battle.questions[ui.battle.qi].mode!=="spelling"')){await click('answer-word',String(wrong));await wait(560);await shot('09-battle-hurt');await click('battle-next')}
 // skill (knight heal)
 await ev('ui.battle.energy=3;ui.battle.playerHp=30;render()');await click('skill');await wait(450);await shot('10-battle-skill');await ok('ui.battle.playerHp>30');
 let guard=0;while(await ev('ui.battle.phase!=="victory"')&&guard++<30){
  await ev(`(()=>{const b=ui.battle,q=b.questions[b.qi];if(b.phase!=="question")return;if(q.mode==="spelling"){document.querySelector('#spell-input').value=q.word.word;document.querySelector('#spell-form').requestSubmit()}else document.querySelector('[data-act=answer-word][data-id="'+q.word.id+'"]').click()})()`);
  await wait(150);if(await ev('ui.battle.phase==="feedback"&&ui.battle.monsterHp<=0'))await wait(900);await click('battle-next');
 }
 await wait(700);await shot('11-battle-victory');await ok('S.clears.village===1');
 await click('battle-quit');await wait(500);await ok('S.world.quests.elder.s===3','clear step auto-completed');
 await talkTo(-5.4,-1,'艾德','elder');await finishLines();if(await ev('!!ui.dialog'))await click('dlg-next');await ok('S.world.quests.elder.d');
 await ev('World.teleport(9.2,-13.6)');await p.waitForFunction('World.info().near.includes("黃金")');await p.keyboard.press('e');await ok('S.world.chests.includes("v-c5")','gold chest opens after quest');
 // persistence
 const before=await ev('JSON.stringify(S.world)');await p.reload();await wait(800);
 assert.equal(await ev('JSON.stringify(S.world)'),before,'world state persists');
 await ev('World.teleport(-12,-7.8)');await wait(300);await ok('!World.info().near.includes("打開寶箱")','opened chest cannot be reopened');
 await ev('World.teleport(3.4,8.3)');await wait(300);await ok('S.relics.length===3','crystals are not granted twice');
 // meadow zone: collect quest and category quiz
 await ev('ui.area="meadow";ui.chapter=1;render()');await wait(1500);await ok('World.zone.id==="meadow"','meadow zone loads');await shot('14-meadow');
 await talkTo(0,0,'露露','lulu');await finishLines();await click('dlg-choose');await ok('S.world.quests.lulu.s===0');
 for(const [id,x,z] of [['m-map',-13.6,-1],['m-ticket',-9,10.4],['m-passport',-4.4,-13.8]]){await ev(`World.teleport(${x+0.9},${z+0.6})`);await p.waitForFunction('World.info().near.includes("撿起")');await p.keyboard.press('e');await ok(`S.world.got.includes("${id}")`)}
 await ok('S.world.quests.lulu.s===1','collect step done');
 await talkTo(0,0,'露露','lulu');await finishLines();if(await ev('!!ui.dialog'))await click('dlg-next');await ok('S.world.quests.lulu.d&&S.profile.owned.includes("c1")','lulu reward');
 await talkTo(0,0,'湯姆','tom');await finishLines();await click('dlg-choose');await ok('["日常生活","旅行交通"].includes(ui.dialog.quiz.q.word.category)','quiz uses category');await shot('15-meadow-quiz');
 for(let i=0;i<3;i++){await click('dlg-answer',String(await ev('ui.dialog.quiz.q.word.id')));if(i<2)await click('dlg-next')}
 await p.waitForFunction('S.world.quests.tom?.d===true');
 // every remaining zone loads and its guardian gives a quest
 for(const [id,npc,name] of [['forest','ken','肯恩'],['sky','lilian','莉莉安'],['castle','grey','葛雷'],['harbor','mori','莫里'],['crystal','duke','杜克'],['techtower','noah','諾亞'],['volcano','rex','雷克斯'],['throne','selene','瑟蕾娜']]){
  await ev(`ui.area="${id}";ui.chapter=STAGES.find(s=>s.id==="${id}").chapter||1;ui.dialog=null;render()`);await wait(1200);await ok(`World.zone.id==="${id}"&&World.zone.npcs.length>=2&&World.zone.chests.length===5`,id+' zone');
  await talkTo(0,0,name,npc);await finishLines();await click('dlg-choose');await ok(`S.world.quests.${npc}.s===0`,id+' guardian quest');
 }
 await shot('16-throne');
 await ev('ui.area="forest";ui.chapter=1;render()');await wait(1200);
 for(const [iid,x,z] of [['f-report',-12.2,9],['f-invoice',9,-4.4]]){await talkTo(0,0,'艾瑪','emma').catch(()=>{});if(await ev('!!ui.dialog')){await finishLines();if(await ev('!!ui.dialog?.entry?.choices'))await click('dlg-choose');else if(await ev('!!ui.dialog'))await click('dlg-next')}break}
 await ok('S.world.quests.emma?.s===0','forest collect quest started');
 // character showcase with equipment
 await ev('S.profile.owned.push("w2","c4");S.profile.eq.weapon="w2";S.profile.eq.accessory="c4";ui.tab="character";render()');await wait(900);await shot('12-showcase');
 // save round trip and legacy import
 await ev('ui.tab="map";render()');
 const save=await ev('JSON.stringify({app:"toeic-quest-file",version:1,nextWordId,state:S})');
 await ev(`importSaveData(JSON.parse(${JSON.stringify(save)}))`);await ok('S.world.quests.pipi.d');
 const legacy=JSON.parse(save);delete legacy.state.world;delete legacy.state.relics;
 await ev(`importSaveData(${JSON.stringify(legacy)})`);await ok('(!S.world||!S.world.chests.length)&&S.clears.village===1','legacy save without world imports');
 const bad=JSON.parse(save);bad.state.world.chests=['nope'];
 await ev(`try{importSaveData(${JSON.stringify(bad)});window.__bad=false}catch{window.__bad=true}`);await ok('window.__bad','invalid world data rejected');
 // frame rate sample
 await ev('ui.tab="map";ui.dialog=null;render()');const f0=await ev('performance.now()'),n0=await ev('World.info().frames');await wait(3000);
 console.log('explore sim-time ratio (1 = realtime):',((await ev('World.info().frames'))-n0)/(((await ev('performance.now()'))-f0)/1000),'quality',JSON.stringify(await ev('({r:World.info().ratio,s:World.info().shadows})')));
 console.log('desktop features OK');
 // mage and archer attack styles
 for(const id of ['mage','archer']){
  await ev(`S.profile.characterId="${id}";S.profile.eq={weapon:null,armor:null,accessory:null};startBattle(STAGES[0])`);await wait(700);
  await ev(`(()=>{const q=ui.battle.questions[0];ui.battle.qi=0;if(q.mode==="spelling"){document.querySelector('#spell-input').value=q.word.word;document.querySelector('#spell-form').requestSubmit()}else document.querySelector('[data-act=answer-word][data-id="'+q.word.id+'"]').click()})()`);
  await wait(id==='mage'?520:470);await shot('13-attack-'+id);await ev('ui.battle=null;render()');
 }
 // mobile touch
 const m=await page({viewport:{width:360,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await m.goto(file);await m.waitForTimeout(900);await shot('20-m-lobby',m);
 await m.locator('[data-act=pick-char]').tap();await m.waitForTimeout(1200);
 assert(await m.evaluate('getComputedStyle(document.querySelector(".stick")).display!=="none"'),'joystick on touch');
 assert(await m.evaluate('document.documentElement.scrollWidth<=360'),'no horizontal overflow');
 await shot('21-m-explore',m);
 await m.evaluate('World.teleport(-3.6,6.6)');await m.waitForTimeout(500);await shot('22-m-interact',m);
 await m.locator('[data-act=interact]').tap();await m.waitForTimeout(500);assert(await m.evaluate('!!ui.dialog'));await shot('23-m-dialog',m);
 await m.evaluate('ui.dialog=null;startBattle(STAGES[0])');await m.waitForTimeout(900);await shot('24-m-battle',m);
 assert.deepEqual(errors,[]);console.log('mobile OK; no page errors');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
