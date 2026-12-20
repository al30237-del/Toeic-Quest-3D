const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1180,height:780},offline:true}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,200));errors.push(e.text())}});
 const ev=s=>p.evaluate(s),ok=async s=>assert(await ev(s),s),btn=(a,id)=>p.locator('[data-act="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).first(),click=(a,id)=>btn(a,id).click();
 p.setDefaultTimeout(16000);
 await p.goto(pathToFileURL(process.argv[2]||path.join(__dirname,'../index.html')).href);
 console.log(browser.version());await ok('document.querySelector("#viewport canvas").width>100');
 await click('preview','archer');await click('preview','knight');await click('preview','mage');
 await p.fill('#hero-name','星星');await click('pick-char');
 await ok('S.profile.name==="星星"');await click('camera');await click('homecam');
 await p.keyboard.down('d');await p.waitForFunction('S.relics?.length===1');await p.keyboard.up('d');
 await ok('S.profile.coins===108&&S.profile.xp===5');await p.reload();await ok('S.relics[0]==="village-1"');console.log('crystal and restore OK');
 await p.keyboard.down('w');await p.waitForTimeout(345);await p.keyboard.up('w');
 await click('homecam');await p.keyboard.down('e');await p.keyboard.up('e');await btn('gate').waitFor({state:'visible'});await click('gate');await click('start-battle');
 await ok('ui.battle.stage.id==="village"&&!document.querySelector(".arena svg")');
 await ev('Math.random=()=>0.45');
 for(let i=0;i<4;i++){
  if(i===3){await click('skill');await ok('ui.battle.armed');await p.fill('#spell-input',await ev('ui.battle.questions[3].word.word'));await p.press('#spell-input','Enter')}
  else await click('answer-word',await ev('ui.battle.questions[ui.battle.qi].word.id'));
  await ok('ui.battle.feedback.correct');await click('battle-next')
 }
 await ok('ui.battle.phase==="victory"&&S.clears.village===1');await click('battle-quit');
 await p.reload();await ok('S.clears.village===1&&S.profile.name==="星星"');
 console.log('3D gate, skill, victory, storage OK');
 for(const id of ['cards','words','mistakes','character'])await click('tab',id);
 const event=p.waitForEvent('download');await click('export-save');const file=await (await event).path();
 await click('reset');await click('reset-yes');await ok('!S.profile.characterId');
 await click('import-save');await p.setInputFiles('#file-input',file);await p.waitForFunction('S.clears.village===1');
 await click('chapter','2');await click('stage','throne');assert.equal(await btn('start-battle').count(),0);
 await ev('ui.sheet=null;ui.chapter=1;render()');
 await p.setViewportSize({width:360,height:800});await p.waitForTimeout(500);
 await ok('document.documentElement.scrollWidth<=360');await click('homecam');
 if(process.env.CAPTURE)await p.screenshot({path:'work/mobile.jpg'});
 await click('stage','village');await click('visit');await ok('World.goal().id==="village"');
 await ev('ui.tab="map";render()');
 console.log('tabs, export/import, reset, lock, mobile OK');
 await ev(`for(const id of ["knight","archer"]){
  S.profile.characterId=id;startBattle(STAGES[0]);let b=ui.battle;b.energy=3;b.playerHp=22;b.shield=2;activateSkill();
  if(id==="knight"&&b.playerHp<=22)throw Error("heal");
  if(id==="archer"){battleAnswer(true,"");if(b.shield!==0)throw Error("pierce")}
 }
 ui.battle=null;render()`);
 await ev(`for(const stage of [...STAGES,...GRAMMAR_STAGES.map(t=>({...t,grammar:true}))]){
 startBattle(stage);let n=0;
 while(ui.battle?.phase==="question"&&n++<80){
 const b=ui.battle,q=b.questions[b.qi];
 if(b.grammar)document.querySelectorAll('[data-act=answer-grammar]')[q.options.findIndex(o=>o.right)].click();
 else if(q.mode==="spelling"){document.querySelector('#spell-input').value=q.word.word;document.querySelector('#spell-form').requestSubmit()}
 else document.querySelector('[data-act=answer-word][data-id="'+q.word.id+'"]').click();
 document.querySelector('[data-act=battle-next]').click()
 }
 if(!S.clears[stage.id])throw Error(stage.id);
 document.querySelector('[data-act=battle-quit]').click()
 }`);
 await p.reload();await ok('S.stats.battlesWon===14&&ui.chapter===2');assert.deepEqual(errors,[]);
 console.log('13 stages OK; no page errors');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
