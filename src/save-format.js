function exportSave(){
  const data={app:"toeic-quest-file",version:1,savedAt:new Date().toISOString(),nextWordId,state:S};
  downloadFile("toeic-quest-save-"+todayKey()+".json",JSON.stringify(data,null,2),"application/json");
  toast("存檔已匯出，下次開啟匯入就能繼續 💾");
}
function importSaveData(data,silent=false){
  const check=v=>{if(!v)throw Error("bad save")};
  const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
  const num=v=>Number.isSafeInteger(v)&&v>=0;
  const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&addDays(v,0)===v;
  const subset=(list,items)=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(id=>items.some(t=>t.id===id));
  check(data?.app==="toeic-quest-file"&&data.version===1&&obj(data.state));
  const {profile:p,words,mistakes,cardReviews,clears,achClaimed,stats,daily}=data.state;
  check([p,mistakes,cardReviews,clears,stats,daily].every(obj)&&Array.isArray(words));
  check(CHARACTERS.some(c=>c.id===p.characterId)&&typeof p.name==="string"&&p.name.trim()&&p.name.length<=12);
  check(num(p.level)&&p.level>0&&Number.isSafeInteger(xpNeeded(p.level))&&num(p.xp)&&p.xp<xpNeeded(p.level)&&num(p.coins));
  check(subset(p.owned,EQUIPMENT)&&obj(p.eq)&&Object.keys(SLOT_NAMES).every(k=>p.eq[k]===null||(p.owned.includes(p.eq[k])&&EQUIPMENT.some(t=>t.slot===k&&t.id===p.eq[k]))));
  const ids=new Set(),names=new Set();let maxId=0;
  for(const w of words){
    check(obj(w)&&num(w.id)&&w.id>0&&!ids.has(String(w.id))&&["word","meaning","pos","phonetic","example","exampleZh","category"].every(k=>typeof w[k]==="string"));
    const name=w.word.trim().toLowerCase();
    check(name&&!names.has(name)&&w.meaning.trim()&&["custom","builtin"].includes(w.source)&&num(w.correctCount)&&num(w.wrongCount));
    names.add(name);ids.add(String(w.id));maxId=Math.max(maxId,w.id);
  }
  const next=data.nextWordId??maxId+1;
  check(num(next)&&next>maxId&&next<Number.MAX_SAFE_INTEGER);
  for(const [k,m] of Object.entries(mistakes))check(ids.has(k)&&obj(m)&&num(m.wrongCount)&&m.wrongCount>0&&[0,1].includes(m.streak));
  for(const [k,v] of Object.entries(cardReviews))check(ids.has(k)&&obj(v)&&num(v.count)&&v.count>0&&num(v.box)&&v.box<=5&&validDate(v.due));
  for(const [k,v] of Object.entries(clears))check([...STAGES,...SPECIAL_STAGES,...GRAMMAR_STAGES].some(t=>t.id===k)&&num(v));
  check(subset(achClaimed,ACHIEVEMENTS)&&subset(daily.claimed,DAILY_TASKS)&&validDate(daily.date));
  check("totalAnswered totalCorrect listeningCorrect grammarCorrect grammarAnswered spellingCorrect battlesWon battlesPlayed dailyClaimsTotal".split(" ").every(k=>num(stats[k])));
  check("answered correct listening spelling cards wins".split(" ").every(k=>num(daily[k])));
  check(stats.totalCorrect<=stats.totalAnswered&&stats.battlesWon<=stats.battlesPlayed&&stats.grammarCorrect<=stats.grammarAnswered&&daily.correct<=daily.answered);
  if(data.state.relics!==undefined)check(subset(data.state.relics,Relics.ids()));
  const wd=data.state.world;
  if(wd!==undefined){
    check(obj(wd)&&subset(wd.chests,Quest.chestIds())&&(wd.got===undefined||subset(wd.got,Quest.itemIds()))&&obj(wd.quests)&&(wd.follow===undefined||Object.hasOwn(NPCS,wd.follow)));
    for(const [k,v] of Object.entries(wd.quests))check(QUESTS.some(q=>q.id===k)&&obj(v)&&num(v.s)&&v.s<=QUESTS.find(q=>q.id===k).steps.length&&typeof v.d==="boolean");
  }
  S=data.state;
  nextWordId=next;
  ui={tab:"map",chapter:currentChapter(),sheet:null,toast:null,wordSearch:"",wordCat:"全部",editingId:null,showAdd:false,showBatch:false,cardDeck:null,cardIdx:0,cardFlipped:false,cardDone:0,cardMsg:"",battle:null,confirmReset:false};
  ensureDaily();
  render();
  if(!silent)toast("存檔匯入成功，歡迎回來，"+S.profile.name+"！🎉");
}
