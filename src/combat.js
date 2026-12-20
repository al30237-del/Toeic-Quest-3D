function buildWordQuestions(stage){
  const pool=stagePool(stage);
  const modes=stage.kind==="listening"?["listening"]:["en2zh","listening","zh2en","spelling"];
  const qs=[];let round=0;
  while(qs.length<40&&pool.length){
    const batch=round===0?shuffle(pool):shuffle(pool);
    for(const word of batch){
      let mode=modes[qs.length%modes.length];
      const key=w=>(mode==="zh2en"?w.word:w.meaning).normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
      const seen=new Set([key(word)]),distractors=[];
      for(const other of shuffle(S.words)){
        if(seen.has(key(other)))continue;
        seen.add(key(other));distractors.push(other);
        if(distractors.length===3)break;
      }
      if(!distractors.length)mode="spelling";
      const listenKind=word.example&&qs.length%2===1?"sentence":"word";
      qs.push({word,mode,options:shuffle([word,...distractors]),listenKind});
      if(qs.length>=40)break;
    }
    round++;
  }
  return qs;
}
function canEnter(stage){
 const i=GRAMMAR_STAGES.findIndex(g=>g.id===stage.id);
 return i>=0 ? i===0||S.clears[GRAMMAR_STAGES[i-1].id]>0 : stageUnlocked(stage);
}
function startBattle(stage){
 window.scrollTo(0,0);ui.toast=null;
 if(!canEnter(stage))return toast("請先通關上一關");
 if(!stage.grammar&&!stagePool(stage).length){
   ui.battle=null;ui.sheet=null;ui.tab="map";
   return toast(stage.poolType==="mistake"?"錯題複習完成！":"請先新增單字");
 }
  const stats=playerStats();
  ui.sheet=null;
  ui.battle={
    stage,grammar:!!stage.grammar,
    questions:stage.grammar
      ? shuffle(stage.questions).map(q=>({gq:q,options:shuffle(q.options.map((t,i)=>({t,right:i===q.answer})))}))
      : buildWordQuestions(stage),
    qi:0,phase:"question",feedback:null,combo:0,answered:0,correctCount:0,
    monsterHp:stage.monsterHp,playerHp:stats.maxHp,maxHp:stats.maxHp,
    shield:(stage.trait&&stage.trait.shield)||0,phase2:false,confirmExit:false,
    energy:0,armed:false,hint:false,spelling:"",chest:null,shakeMonster:false,shakePlayer:false,spokenFor:-1
  };
  render();
}
function battleEnraged(b){
  return !!(b.stage.trait&&b.stage.trait.enrage)&&b.monsterHp>0&&(b.phase2||b.monsterHp<=b.stage.monsterHp/2);
}
function recordWordAnswer(word,mode,correct){
  ensureDaily();
  S.stats.totalAnswered++;S.daily.answered++;
  if(correct){S.stats.totalCorrect++;S.daily.correct++;}
  if(mode==="listening"&&correct){S.stats.listeningCorrect++;S.daily.listening++;}
  if(mode==="spelling"&&correct){S.stats.spellingCorrect++;S.daily.spelling++;}
  if(correct)word.correctCount++;else word.wrongCount++;
  const m=S.mistakes[word.id];
  if(!correct){
    if(m){m.wrongCount++;m.streak=0;}else S.mistakes[word.id]={wrongCount:1,streak:0};
  }else if(m){
    m.streak++;
    if(m.streak>=2)delete S.mistakes[word.id];
  }
  let xp=0,coins=0,leveled=false;
  if(correct){
    xp=mode==="spelling"?16:mode==="listening"?12:10;
    if(S.profile.characterId==="mage")xp=Math.round(xp*1.2);
    coins=mode==="spelling"?10:mode==="listening"?8:6;
    leveled=grant(xp,coins);
  }
  return{xp,coins,leveled};
}
function recordGrammarAnswer(correct){
  ensureDaily();
  S.stats.totalAnswered++;S.daily.answered++;S.stats.grammarAnswered++;
  if(correct){S.stats.totalCorrect++;S.daily.correct++;S.stats.grammarCorrect++;}
  let xp=0,coins=0,leveled=false;
  if(correct){xp=S.profile.characterId==="mage"?14:12;coins=8;leveled=grant(xp,coins);}
  return{xp,coins,leveled};
}
function battleAnswer(correct,yourAnswer){
  const b=ui.battle;if(!b||b.phase!=="question")return;
  const q=b.questions[b.qi];
  const stats=playerStats();
  const newCombo=correct?b.combo+1:0;
  const crit=correct&&Math.random()<stats.critRate;
  let damage=0,monsterDamage=0,note=null;
  const mode=b.grammar?"grammar":q.mode;
  if(correct){
    damage=Math.round((stats.atk+Math.min(newCombo-1,5)*2)*(0.9+Math.random()*0.3)*(crit?1.6:1));
    if(b.armed){
      const skill=character().skill;
      damage=Math.round(damage*skill.power);
      if(skill.pierce)b.shield=0;
      b.armed=false;note=skill.name+" 發動！";
    }
    b.energy=Math.min(3,b.energy+1);
    if(b.shield>0){
      if(mode==="listening"||mode==="spelling"){
        b.shield--;
        note=b.shield>0?("打破一層護盾！還剩 "+b.shield+" 層"):"護盾完全破碎！接下來可以全力攻擊了";
      }else{
        damage=Math.max(1,Math.ceil(damage/2));
        note="護盾擋下了一半傷害！用聽力或拼字答對可以破盾";
      }
    }
    let newHp=Math.max(0,b.monsterHp-damage);
    const heal=(b.stage.trait&&b.stage.trait.healOnce)||0;
    if(heal>0&&!b.phase2&&newHp>0&&newHp<=b.stage.monsterHp/2){
      newHp=Math.min(b.stage.monsterHp,newHp+heal);b.phase2=true;
      note=b.stage.monsterName+"進入第二階段，回復了 "+heal+" 點生命並開始狂怒！";
    }
    b.monsterHp=newHp;b.shakeMonster=true;b.shakePlayer=false;
  }else{
    monsterDamage=Math.max(4,Math.round((b.stage.monsterAtk-stats.def)*(0.85+Math.random()*0.4)));
    if(battleEnraged(b)){monsterDamage=Math.round(monsterDamage*1.4);note=b.stage.monsterName+"狂怒中，反擊傷害提高了！";}
    b.playerHp=Math.max(0,b.playerHp-monsterDamage);
    b.shakePlayer=true;b.shakeMonster=false;
  }
  b.combo=newCombo;b.answered++;if(correct)b.correctCount++;
  const reward=b.grammar?recordGrammarAnswer(correct):recordWordAnswer(q.word,q.mode,correct);
  b.feedback={correct,damage,monsterDamage,crit,yourAnswer,note,xp:reward.xp,coins:reward.coins,leveled:reward.leveled};
  b.phase="feedback";
  render();
}
function battleNext(){
  const b=ui.battle;if(!b)return;
  if(b.monsterHp<=0)return finishBattle(true);
  if(b.playerHp<=0)return finishBattle(false);
  if(b.stage.poolType==="mistake"&&!stagePool(b.stage).length){
    ui.battle=null;ui.tab="map";return toast("錯題複習完成！已保留答題獎勵");
  }
  b.qi++;
  if(b.qi>=b.questions.length){
    // recycle questions so long boss fights never run dry
    b.questions=b.grammar
      ? shuffle(b.stage.questions).map(q=>({gq:q,options:shuffle(q.options.map((t,i)=>({t,right:i===q.answer})))}))
      : buildWordQuestions(b.stage);
    b.qi=0;
  }
  if(b.stage.poolType==="mistake"&&!S.mistakes[b.questions[b.qi].word.id]){
    b.questions=buildWordQuestions(b.stage);b.qi=0;
  }
  b.feedback=null;b.phase="question";b.hint=false;b.spelling="";b.shakeMonster=false;b.shakePlayer=false;
  render();
}
function finishBattle(won){
  const b=ui.battle;if(!b||b.phase==="victory"||b.phase==="defeat")return;
  ensureDaily();
  S.stats.battlesPlayed++;
  let chest=null;
  if(won){
    S.stats.battlesWon++;S.daily.wins++;
    S.clears[b.stage.id]=(S.clears[b.stage.id]||0)+1;
    const leveled=grant(b.stage.bonusXp,b.stage.bonusCoins);
    chest={xp:b.stage.bonusXp,coins:b.stage.bonusCoins,leveled};
    const idx=STAGES.findIndex(t=>t.id===b.stage.id);
    if(idx>=0){ui.area=null;World.control("homecam")}
    if(idx>=0&&STAGES[idx+1])ui.chapter=STAGES[idx+1].chapter||1;
  }
  b.chest=chest;b.phase=won?"victory":"defeat";
  render();
}
