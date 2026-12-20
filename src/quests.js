// Quest, dialogue and chest state. Saved inside the v1 save as the optional S.world object:
// {chests:[ids], quests:{id:{s:step,d:done}}, follow:'npc id'|undefined}. Old saves simply start empty.
const Quest=(()=>{
 let notify=()=>{};
 const W=()=>(S.world??={chests:[],quests:{}});
 const st=id=>W().quests[id];
 const got=id=>(W().got||[]).includes(id);
 const def=id=>QUESTS.find(q=>q.id===id);
 function relicCount(stage){return (S.relics||[]).filter(k=>k.startsWith(stage+'-')).length}
 function stepDone(q,step){
  if(!step)return false;
  if(step.type==='relics')return relicCount(step.stage)>=step.count;
  if(step.type==='clear')return (S.clears[step.stage]||0)>0;
  if(step.type==='collect')return step.items.every(i=>got(i));
  return false;
 }
 // conditions: new:q at:q:n done:q ready:q follow:id always
 function test(cond){
  return cond.split('&').every(c=>{
   const [k,a,b]=c.split(':');
   if(k==='always')return true;
   if(k==='new')return !st(a);
   if(k==='at')return !!st(a)&&!st(a).d&&st(a).s===Number(b);
   if(k==='done')return !!st(a)?.d;
   if(k==='follow')return W().follow===a;
   return false;
  });
 }
 function start(id){if(st(id))return;W().quests[id]={s:0,d:false};Sound.fx('quest');notify('📜 接受任務：'+def(id).name);check()}
 function advance(id){
  const s=st(id),q=def(id);if(!s||s.d)return;
  s.s++;
  if(s.s>=q.steps.length){complete(id);return}
  notify('📜 '+q.name+'：'+q.steps[s.s].text);Sound.fx('open');check();
 }
 function complete(id){
  const s=st(id),q=def(id),r=q.reward||{};s.d=true;s.s=q.steps.length;
  let extra='';
  if(r.item){const item=EQUIPMENT.find(e=>e.id===r.item);if(item&&!S.profile.owned.includes(item.id)){S.profile.owned.push(item.id);if(!S.profile.eq[item.slot])S.profile.eq[item.slot]=item.id;extra='　獲得「'+item.name+'」'}else{extra='　金幣 +20';grant(0,20)}}
  const lv=grant(r.xp||0,r.coins||0);
  Sound.fx(lv?'levelup':'quest');
  notify('🏆 任務完成：'+q.name+'　經驗 +'+(r.xp||0)+'　金幣 +'+(r.coins||0)+extra+(r.note?'\n'+r.note:'')+(lv?'　🎉 升級！':''),true);
  persist();World.refreshHud?.();
 }
 // auto-complete relic and clear steps
 function check(){
  let changed=false;
  for(const q of QUESTS){const s=st(q.id);if(!s||s.d)continue;const step=q.steps[s.s];if(stepDone(q,step)){s.s++;changed=true;if(s.s>=q.steps.length)complete(q.id);else{notify('📜 '+q.name+'：'+q.steps[s.s].text);Sound.fx('open')}}}
  if(changed){persist();World.refreshHud?.()}
  return changed;
 }
 function active(zone){return QUESTS.filter(q=>(!zone||q.zone===zone)&&st(q.id)&&!st(q.id).d).map(q=>({q,step:q.steps[st(q.id).s],s:st(q.id)}))}
 // marker shown above an npc: '!' new quest, '?' something to report, '' none
 function markerFor(npcId){
  for(const q of QUESTS){
   const s=st(q.id);
   if(!s&&q.giver===npcId)return '!';
   if(s&&!s.d){const step=q.steps[s.s];if((step.type==='talk'||step.type==='quiz')&&step.npc===npcId)return '?';if(step.type==='carry'&&step.npc===npcId&&W().follow===step.follower)return '?'}
  }
  return '';
 }
 // ---------------- dialogue ----------------
 function talk(npcId){
  const npc=NPCS[npcId];if(!npc)return;
  check();
  const entry=npc.script.find(e=>test(e.when||'always'))||{say:['……']};
  ui.dialog={npc:npcId,lines:entry.say.slice(),i:0,entry,quiz:null};
  Sound.fx('talk');
 }
 function board(){
  const tip=BOARD_TIPS[(Date.now()/9000|0)%BOARD_TIPS.length];
  const zid=World.zone?.id,list=QUESTS.filter(q=>q.zone===zid);
  const lines=[tip,'任務一覽：'+list.map(q=>(st(q.id)?.d?'✔':st(q.id)?'▶':'・')+q.name).join('　')];
  ui.dialog={npc:'board',name:'告示板',title:'村莊公告',lines,i:0,entry:{},quiz:null};
 }
 function next(){
  const d=ui.dialog;if(!d)return;
  if(d.quiz){if(d.quiz.result)nextQuestion();return}
  if(d.i<d.lines.length-1){d.i++;Sound.fx('talk');return}
  if(d.entry.choices)return;
  finish(d.entry.do);
 }
 function choose(i){const d=ui.dialog;const c=d?.entry.choices?.[i];if(!c)return;Sound.fx('ui');finish(c.do)}
 function finish(actions){
  ui.dialog=null;
  if(!actions)return World.refreshHud?.();
  for(const a of actions.split('&')){
   const [k,v]=a.split(':');
   if(k==='start')start(v);
   else if(k==='advance')advance(v);
   else if(k==='quiz')openQuiz(v);
   else if(k==='pickup'){W().follow=v;World.follow?.(v)}
   else if(k==='deliver'){const f=W().follow;delete W().follow;World.follow?.(null,f);advance(v)}
   else if(k==='tab'){ui.tab=v;ui.sheet=null;setTimeout(()=>{render();window.scrollTo({top:0})},0)}
  }
  persist();World.refreshHud?.();
 }
 function openQuiz(id){
  const q=def(id),s=st(id);if(!s||s.d)return;const step=q.steps[s.s];if(step.type!=='quiz')return;
  if(S.words.length<2){notify('單字庫太少，先新增一些單字吧');return}
  ui.dialog={npc:step.npc,lines:[],i:0,entry:{},quiz:{quest:id,mode:step.mode,categories:step.categories,need:step.count,got:0,q:null,result:null,reveal:false}};
  nextQuestion();
 }
 function nextQuestion(){
  const z=ui.dialog.quiz;z.result=null;z.reveal=false;
  const pool=z.categories?S.words.filter(w=>z.categories.includes(w.category)):S.words,src=pool.length>=4?pool:S.words;
  const word=src[Math.floor(Math.random()*src.length)];
  const key=w=>(z.mode==='zh2en'?w.word:w.meaning).trim().toLowerCase(),seen=new Set([key(word)]),opts=[word];
  for(const w of shuffle(S.words)){if(opts.length>=4)break;if(seen.has(key(w)))continue;seen.add(key(w));opts.push(w)}
  z.q={word,options:shuffle(opts)};
  if(z.mode==='listening')setTimeout(()=>speak(word.word,.85),250);
 }
 function answer(wordId){
  const z=ui.dialog?.quiz;if(!z||z.result)return;
  const right=Number(wordId)===z.q.word.id;
  recordWordAnswer(z.q.word,z.mode==='listening'?'listening':z.mode,right);
  z.result=right?'right':'wrong';
  Sound.fx(right?'correct':'wrong');
  if(right){z.got++;if(z.got>=z.need){const id=z.quest;setTimeout(()=>{if(ui.dialog?.quiz===z){ui.dialog=null;advance(id);persist();World.refreshHud?.()}},1100)}}
  persist();
 }
 // ---------------- chests ----------------
 function itemActive(d){const q=QUESTS.find(q=>q.steps.some(s=>s.type==='collect'&&s.items.includes(d.id)));if(!q||got(d.id))return false;const s=st(q.id);if(!s||s.d)return false;const step=q.steps[s.s];return step.type==='collect'&&step.items.includes(d.id)}
 function collect(d){if(!itemActive(d))return false;(W().got??=[]).push(d.id);const lv=grant(3,5);speak(d.word,.85);
  notify('✨ 找到了：'+d.name+'\n📖 '+d.word+'　'+d.zh+(d.example?'\n'+d.example:'')+'\n經驗 +3　金幣 +5'+(lv?'　🎉 升級！':''),true);persist();check();return true}
 function itemIds(){return Object.values(ZONES).flatMap(z=>(z.items||[]).map(i=>({id:i.id})))}
 function chestOpen(id){return W().chests.includes(id)}
 function openChest(defn){
  if(chestOpen(defn.id))return null;
  if(defn.requires&&!st(defn.requires)?.d){notify('🔒 寶箱上了金鎖，似乎需要村長的鑰匙');Sound.fx('wrong');return null}
  W().chests.push(defn.id);
  const lv=grant(defn.xp||0,defn.coins||0);
  let word='';
  if(defn.word&&S.words.length){const w=S.words[Math.floor(Math.random()*S.words.length)];word='\n📖 '+w.word+'　'+w.meaning+(w.example?'\n'+w.example:'')}
  persist();
  notify('🎁 打開寶箱！金幣 +'+(defn.coins||0)+'　經驗 +'+(defn.xp||0)+(lv?'　🎉 升級！':'')+word,true);
  return true;
 }
 function chestIds(){return Object.values(ZONES).flatMap(z=>(z.chests||[]).map(c=>({id:c.id})))}
 return {set onNotice(f){notify=f},itemActive,collect,itemIds,got,talk,board,next,choose,answer,check,active,markerFor,openChest,chestOpen,chestIds,test,state:st,def,relicCount,
  reveal(){if(ui.dialog?.quiz)ui.dialog.quiz.reveal=true}};
})();
