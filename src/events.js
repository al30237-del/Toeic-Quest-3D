/* ---------------- Events ---------------- */
let fileMode=null;
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-act]");
  if(!el)return;
  const act=el.dataset.act,id=el.dataset.id;
  if(act==="visit"&&STAGES.includes(ui.sheet)&&canEnter(ui.sheet)){
    ui.area=ui.sheet.id;ui.chapter=ui.sheet.chapter||1;ui.tab="map";ui.sheet=null;ui.dialog=null;World.control("homecam");render();window.scrollTo(0,0);return;
  }
  if(act==="preview"){preview(id);return}
  if(!/^(answer|dlg-answer|speak|listen|spell)/.test(act))Sound.fx("ui");
  if(["camera","homecam","gate","interact","sound"].includes(act)){World.control(act);return}
  if(act==="dlg-next"){Quest.next();World.refreshHud();return}
  if(act==="dlg-choose"){Quest.choose(Number(el.dataset.i));World.refreshHud();return}
  if(act==="dlg-answer"){Quest.answer(id);World.refreshHud();return}
  if(act==="dlg-close"){ui.dialog=null;World.refreshHud();return}
  if(act==="dlg-reveal"){Quest.reveal();World.refreshHud();return}
  if(act==="skill"){activateSkill();return;}
  if(act==="pick-char"){
    window.scrollTo(0,0);
    const nameInput=document.getElementById("hero-name");
    const name=nameInput?nameInput.value.trim():"";
    S.profile.characterId=id;
    S.profile.name=name||CHARACTERS.find(c=>c.id===id).name;
    ui.chapter=1;ui.tab="map";
    render();toast("冒險開始！先挑戰新手村廣場吧 ⚔️");
  }
  else if(act==="tab"){ui.tab=id;ui.sheet=null;ui.dialog=null;render();window.scrollTo({top:0});}
  else if(act==="chapter"){ui.area=null;ui.dialog=null;ui.chapter=Number(id);World.control("homecam");render();window.scrollTo(0,0);}
  else if(act==="stage"){
    const stage=STAGES.find(s=>s.id===id)||SPECIAL_STAGES.find(s=>s.id===id);
    if(stage){ui.sheet=stage;render();}
  }
  else if(act==="grammar"){
    const g=GRAMMAR_STAGES.find(x=>x.id===id);
    const idx=GRAMMAR_STAGES.indexOf(g);
    if(idx>0&&(S.clears[GRAMMAR_STAGES[idx-1].id]||0)===0){toast("🔒 先通關上一層文法之塔");return;}
    ui.sheet={...g,grammar:true};render();
  }
  else if(act==="close-sheet"){if(el.classList.contains("sheet-backdrop")&&e.target!==el)return;ui.sheet=null;render();}
  else if(act==="start-battle"){if(ui.sheet)startBattle(ui.sheet);}
  else if(act==="speak"){speak(el.dataset.text);}
  else if(act==="text-mode"){const b=ui.battle;useText(b,b.questions[b.qi]);}
  else if(act==="listen-play"||act==="listen-slow"){
    const b=ui.battle,q=b&&b.questions[b.qi];
    if(q)speak(q.listenKind==="sentence"?q.word.example:q.word.word,act==="listen-slow"?0.55:(q.listenKind==="sentence"?0.8:0.85),()=>useText(b,q));
  }
  else if(act==="answer-word"){
    const b=ui.battle,q=b.questions[b.qi];
    const chosen=S.words.find(w=>w.id===Number(id));
    const your=q.mode==="zh2en"?(chosen?chosen.word:""):(chosen?chosen.meaning:"");
    battleAnswer(Number(id)===q.word.id,your);
  }
  else if(act==="answer-grammar"){
    const b=ui.battle,q=b.questions[b.qi],o=q.options[Number(el.dataset.i)];
    battleAnswer(!!o.right,o.t);
  }
  else if(act==="spell-hint"){ui.battle.hint=true;render();}
  else if(act==="battle-next"){battleNext();}
  else if(act==="battle-exit"){ui.battle.confirmExit=true;render();}
  else if(act==="battle-stay"){ui.battle.confirmExit=false;render();}
  else if(act==="battle-quit"){const st=ui.battle.stage;if(ui.battle.phase==="victory"&&ZONES[st.id]&&Quest.active(st.id).length)ui.area=st.id;ui.battle=null;ui.tab="map";render();window.scrollTo({top:0});}
  else if(act==="battle-again"){const st=ui.battle.stage;startBattle(st);}
  else if(act==="claim-daily"){
    ensureDaily();
    const t=DAILY_TASKS.find(x=>x.id===id);
    if(t&&dailyProgress(id)>=t.target&&!S.daily.claimed.includes(id)){
      S.daily.claimed.push(id);S.stats.dailyClaimsTotal++;
      const leveled=grant(t.rewardXp,t.rewardCoins);
      render();toast("每日任務完成！經驗 +"+t.rewardXp+" · 金幣 +"+t.rewardCoins+(leveled?" · 🎉 升級了！":""));
    }
  }
  else if(act==="claim-ach"){
    const a=ACHIEVEMENTS.find(x=>x.id===id),m=metrics();
    if(a&&m[a.metric]>=a.target&&!S.achClaimed.includes(id)){
      S.achClaimed.push(id);
      const leveled=grant(a.rewardXp,a.rewardCoins);
      render();toast("🏅「"+a.name+"」獎勵領取！經驗 +"+a.rewardXp+" · 金幣 +"+a.rewardCoins+(leveled?" · 🎉 升級了！":""));
    }
  }
  else if(act==="buy"){
    const item=EQUIPMENT.find(x=>x.id===id);
    if(item&&!S.profile.owned.includes(id)&&S.profile.coins>=item.price){
      S.profile.coins-=item.price;S.profile.owned.push(id);S.profile.eq[item.slot]=id;
      render();toast("買下並裝備了「"+item.name+"」"+(EQUIP_ICONS[item.icon]||""));
    }
  }
  else if(act==="equip"){
    const item=EQUIPMENT.find(x=>x.id===id);
    if(item){S.profile.eq[item.slot]=S.profile.eq[item.slot]===id?null:id;render();}
  }
  else if(act==="card-start"){
    const {due,fresh}=dueCards();
    let deck=[];
    if(id==="today")deck=[...due,...fresh].slice(0,20);
    else if(id==="mistakes")deck=shuffle(S.words.filter(w=>S.mistakes[w.id])).slice(0,20);
    else deck=shuffle(S.words).slice(0,20);
    ui.cardDeck=deck;ui.cardIdx=0;ui.cardDone=0;ui.cardFlipped=false;ui.cardMsg="";
    render();window.scrollTo({top:0});
  }
  else if(act==="card-flip"){ui.cardFlipped=!ui.cardFlipped;render();}
  else if(act==="card-grade"){gradeCard(id);}
  else if(act==="card-exit"){ui.cardDeck=null;ui.cardMsg="";render();}
  else if(act==="word-add"){ui.showAdd=!ui.showAdd;ui.editingId=null;ui.showBatch=false;render();}
  else if(act==="word-batch"){ui.showBatch=!ui.showBatch;ui.showAdd=false;ui.editingId=null;render();}
  else if(act==="word-cancel"){ui.showAdd=false;ui.showBatch=false;ui.editingId=null;render();}
  else if(act==="word-edit"){ui.editingId=Number(id);ui.showAdd=false;ui.showBatch=false;render();window.scrollTo({top:0});}
  else if(act==="word-delete"){
    const w=S.words.find(x=>x.id===Number(id));
    if(w){
      if(!window.confirm("刪除「"+w.word+"」及其答題、錯題和單字卡紀錄？此操作無法復原。"))return;
      ui.cardDeck=null;
      S.words=S.words.filter(x=>x.id!==w.id);
      delete S.mistakes[w.id];delete S.cardReviews[w.id];
      if(ui.editingId===w.id)ui.editingId=null;
      render();toast("已刪除單字「"+w.word+"」");
    }
  }
  else if(act==="word-cat"){ui.wordCat=id;render();}
  else if(act==="csv-export"){exportCsv();}
  else if(act==="csv-import"){fileMode="csv";document.getElementById("file-input").click();}
  else if(act==="export-save"){exportSave();}
  else if(act==="import-save"){fileMode="save";document.getElementById("file-input").click();}
  else if(act==="reset"){ui.confirmReset=true;render();}
  else if(act==="reset-no"){ui.confirmReset=false;render();}
  else if(act==="reset-yes"){
    clearLocal();S=freshState();
    ui={tab:"map",chapter:1,sheet:null,toast:null,wordSearch:"",wordCat:"全部",editingId:null,showAdd:false,showBatch:false,cardDeck:null,cardIdx:0,cardFlipped:false,cardDone:0,cardMsg:"",battle:null,confirmReset:false};
    render();window.scrollTo({top:0});
  }
});
document.addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.target;
  if(form.id==="spell-form"){
    const input=document.getElementById("spell-input");
    const val=(input?input.value:"").trim();
    if(!val)return;
    const b=ui.battle,q=b.questions[b.qi];
    battleAnswer(val.toLowerCase()===q.word.word.toLowerCase(),val);
  }
  else if(form.id==="word-form"){
    const fd=new FormData(form);
    const data={word:String(fd.get("word")||"").trim(),meaning:String(fd.get("meaning")||"").trim(),
      pos:String(fd.get("pos")||"名詞"),phonetic:String(fd.get("phonetic")||"").trim(),
      example:String(fd.get("example")||"").trim(),exampleZh:String(fd.get("exampleZh")||"").trim(),
      category:String(fd.get("category")||"未分類")};
    if(!data.word||!data.meaning){toast("請填英文單字和中文意思");return;}
    if(ui.editingId){
      const w=S.words.find(x=>x.id===ui.editingId);
      const dup=S.words.some(x=>x.id!==ui.editingId&&x.word.toLowerCase()===data.word.toLowerCase());
      if(dup){toast("單字庫裡已經有「"+data.word+"」了");return;}
      if(w)Object.assign(w,data);
      ui.editingId=null;render();toast("已更新單字「"+data.word+"」✏️");
    }else{
      const {added}=addWords([data]);
      if(!added){toast("單字庫裡已經有「"+data.word+"」了");return;}
      ui.showAdd=false;render();toast("已新增「"+data.word+"」，立刻可以進戰鬥！🎁");
    }
  }
  else if(form.id==="batch-form"){
    const fd=new FormData(form);
    const rows=parseWordText(String(fd.get("batch")||""));
    if(!rows.length){toast("沒有讀到單字，請檢查格式");return;}
    const {added,skipped}=addWords(rows);
    ui.showBatch=false;render();
    toast("批次匯入完成：新增 "+added+" 個"+(skipped?"，略過 "+skipped+" 個（重複或格式不完整）":"")+" 🎁");
  }
});
document.addEventListener("input",e=>{
  if(e.target.id==="word-search"){
    ui.wordSearch=e.target.value;
    const pos=e.target.selectionStart;
    render();
    const input=document.getElementById("word-search");
    if(input){input.focus();try{input.setSelectionRange(pos,pos);}catch(err){}}
  }
  if(e.target.id==="spell-input"&&ui.battle)ui.battle.spelling=e.target.value;
});
document.getElementById("file-input").addEventListener("change",async e=>{
  const file=e.target.files&&e.target.files[0];
  e.target.value="";
  if(!file)return;
  try{
    const text=await file.text();
    if(fileMode==="save"){
      if(S.profile.characterId&&!confirm("匯入會取代目前進度。確定繼續？"))return;
      importSaveData(JSON.parse(text));
    }else{
      const rows=parseWordText(text);
      if(!rows.length){toast("CSV 裡沒有讀到單字，請檢查格式");return;}
      const {added,skipped}=addWords(rows);
      render();
      toast("CSV 匯入完成：新增 "+added+" 個單字"+(skipped?"，略過 "+skipped+" 個（重複或格式不完整）":"")+" 🎁");
    }
  }catch(err){
    toast(fileMode==="save"?"存檔格式、版本或資料有誤，請使用有效的 v1 存檔":"讀取檔案失敗，請確認是 CSV 格式");
  }
  fileMode=null;
});

boot();
