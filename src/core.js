function todayKey(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
function addDays(key,days){const d=new Date(key+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
function shuffle(a){const c=[...a];for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c;}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function useText(b,q){
 if(!b||ui.battle!==b||b.phase!=="question"||q!==b.questions[b.qi]||q.mode!=="listening")return;
 q.mode="en2zh";q.textFallback=true;window.speechSynthesis?.cancel();render();
}
function speak(text,rate,onFail){try{if(typeof Sound!=="undefined")Sound.duck();const s=window.speechSynthesis;if(!s)return onFail?.();s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=rate||0.85;u.onerror=e=>{if(!["canceled","interrupted"].includes(e.error))onFail?.()};s.speak(u);}catch(e){onFail?.()}}
const xpNeeded=lv=>80+(lv-1)*40;

let nextWordId=1;
function freshState(){
  nextWordId=1;
  return {
    profile:{characterId:null,name:"冒險者",level:1,xp:0,coins:100,owned:[],eq:{weapon:null,armor:null,accessory:null}},
    words:BUILTIN_WORDS.map(w=>({id:nextWordId++,word:w[0],meaning:w[1],pos:w[2],phonetic:w[3],example:w[4],exampleZh:w[5],category:w[6],source:"builtin",correctCount:0,wrongCount:0})),
    mistakes:{}, clears:{}, cardReviews:{}, achClaimed:[],
    stats:{totalAnswered:0,totalCorrect:0,listeningCorrect:0,grammarCorrect:0,grammarAnswered:0,spellingCorrect:0,battlesWon:0,battlesPlayed:0,dailyClaimsTotal:0},
    daily:{date:todayKey(),answered:0,correct:0,listening:0,spelling:0,cards:0,wins:0,claimed:[]}
  };
}
let S=freshState();
let ui={tab:"map",chapter:1,sheet:null,toast:null,wordSearch:"",wordCat:"全部",editingId:null,showAdd:false,showBatch:false,cardDeck:null,cardIdx:0,cardFlipped:false,cardDone:0,cardMsg:"",battle:null,confirmReset:false};
let toastTimer=null;
function toast(msg){ui.toast=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{ui.toast=null;document.querySelector(".toast")?.remove();},3400);render();}
function ensureDaily(){const t=todayKey();if(S.daily.date!==t)S.daily={date:t,answered:0,correct:0,listening:0,spelling:0,cards:0,wins:0,claimed:[]};}
function grant(xp,coins){
  let leveled=false;
  if(S.profile.characterId==="mage"&&xp>0&&coins>=0){/* mage bonus applied at answer sites */}
  S.profile.xp+=xp;S.profile.coins=Math.max(0,S.profile.coins+coins);
  while(S.profile.xp>=xpNeeded(S.profile.level)){S.profile.xp-=xpNeeded(S.profile.level);S.profile.level++;leveled=true;}
  return leveled;
}
function equipBonus(){const b={atk:0,def:0,hp:0};for(const slot of["weapon","armor","accessory"]){const it=EQUIPMENT.find(e=>e.id===S.profile.eq[slot]);if(it){b.atk+=it.atk;b.def+=it.def;b.hp+=it.hp;}}return b;}
function playerStats(){const b=equipBonus(),p=S.profile;return{
  maxHp:80+(p.level-1)*12+b.hp+(p.characterId==="knight"?20:0),
  atk:14+p.level+b.atk+(p.characterId==="archer"?4:0),
  def:b.def+(p.characterId==="knight"?3:0),
  critRate:p.characterId==="archer"?0.28:0.12};}
function character(){return CHARACTERS.find(c=>c.id===S.profile.characterId)||CHARACTERS[0];}
function stagePool(stage){
  if(stage.poolType==="custom")return S.words.filter(w=>w.source==="custom");
  if(stage.poolType==="mistake")return S.words.filter(w=>S.mistakes[w.id]);
  if(!stage.categories||stage.categories.length===0)return S.words;
  const f=S.words.filter(w=>stage.categories.includes(w.category));
  return f.length>=4?f:S.words;
}
function stageUnlocked(stage){
  const idx=STAGES.findIndex(s=>s.id===stage.id);
  if(idx<=0)return true;
  return (S.clears[STAGES[idx-1].id]||0)>0;
}
function metrics(){
  const reviews=Object.values(S.cardReviews);
  return{
    battlesWon:S.stats.battlesWon,castleClears:S.clears.castle||0,harborClears:S.clears.harbor||0,
    techtowerClears:S.clears.techtower||0,throneClears:S.clears.throne||0,grammar3Clears:S.clears.grammar3||0,
    totalAnswered:S.stats.totalAnswered,totalCorrect:S.stats.totalCorrect,
    listeningCorrect:S.stats.listeningCorrect,grammarCorrect:S.stats.grammarCorrect,
    spellingCorrect:S.stats.spellingCorrect,cardsDistinct:reviews.length,
    cardReviewsTotal:reviews.reduce((a,r)=>a+r.count,0),
    wordsCount:S.words.length,customWords:S.words.filter(w=>w.source==="custom").length,
    level:S.profile.level,equipmentOwned:S.profile.owned.length,dailyClaimsTotal:S.stats.dailyClaimsTotal};
}
function dailyProgress(id){
  const d=S.daily;
  return{answer10:d.answered,correct7:d.correct,listening3:d.listening,spelling3:d.spelling,card5:d.cards,win1:d.wins}[id]||0;
}
function dueCards(){
  const t=todayKey(),due=[],fresh=[];
  for(const w of S.words){const r=S.cardReviews[w.id];if(!r)fresh.push(w);else if(r.due<=t)due.push(w);}
  due.sort((a,b)=>(S.cardReviews[a.id].due).localeCompare(S.cardReviews[b.id].due)||Number(!!S.mistakes[b.id])-Number(!!S.mistakes[a.id]));
  return{due,fresh};
}

/* ---- original cute SVG monsters, recolored per stage ---- */
