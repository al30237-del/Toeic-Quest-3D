function dailyHtml(){
  return '<section class="panel" style="padding:16px;margin-top:14px"><h2 style="margin:0 0 4px;font-size:18px">📅 每日任務</h2>'
  +'<p class="faint tiny" style="margin:0 0 10px">台灣時間每天重置</p>'
  +DAILY_TASKS.map(t=>{
    const prog=Math.min(dailyProgress(t.id),t.target),done=prog>=t.target,claimed=S.daily.claimed.includes(t.id);
    return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--border)">'
    +'<div style="flex:1;min-width:0"><div style="font-weight:700" class="small">'+esc(t.name)+'</div>'
    +'<div class="bar-track" style="height:8px;margin-top:5px"><div class="bar-fill bar-hp" style="width:'+Math.round(prog/t.target*100)+'%"></div></div></div>'
    +'<div class="dim tiny" style="flex-shrink:0">'+prog+'/'+t.target+'<br>🪙'+t.rewardCoins+' · 經驗'+t.rewardXp+'</div>'
    +(claimed?'<span class="mint small" style="font-weight:900;flex-shrink:0">已領取</span>'
      :'<button type="button" class="btn-gold" data-act="claim-daily" data-id="'+t.id+'" '+(done?"":"disabled")+' style="padding:8px 14px;flex-shrink:0">領取</button>')
    +'</div>';}).join("")
  +'</section>';
}

function mapHtml(){
  const ch=CHAPTERS.find(c=>c.id===ui.chapter)||CHAPTERS[0];
  const stages=STAGES.filter(s=>(s.chapter||1)===ch.id);
  const openChapter=c=>stageUnlocked(STAGES.find(t=>(t.chapter||1)===c.id));
  const m=metrics();
  const badgesOn=ACHIEVEMENTS.filter(a=>m[a.metric]>=a.target).length;
  const badgesClaimable=ACHIEVEMENTS.filter(a=>m[a.metric]>=a.target&&!S.achClaimed.includes(a.id)).length;
  let h='<div class="dashboard"><section class="atlas"><div class="eyebrow">WORLD MAP　／　世界地圖</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px" role="tablist" aria-label="選擇地圖章節">'
    +CHAPTERS.map(c=>{
      const list=STAGES.filter(s=>(s.chapter||1)===c.id);
      const done=list.filter(s=>(S.clears[s.id]||0)>0).length;
      const locked=!openChapter(c);
      return '<button type="button" role="tab" aria-selected="'+(ui.chapter===c.id)+'" class="panel" data-act="chapter" data-id="'+c.id+'" style="padding:12px;text-align:left;'+(ui.chapter===c.id?"border-color:var(--accent)":"opacity:.75")+'">'
      +'<span class="font-game" style="font-weight:900;display:block">'+(locked?"🔒 ":"")+esc(c.name)+'</span>'
      +'<span class="dim tiny">'+(locked?"通關前一章後解鎖":"已通關 "+done+" / "+list.length+" 關")+'</span></button>';}).join("")
    +'</div>';
  h+='<div class="map-box"><img src="'+ch.img+'" alt="'+esc(ch.alt)+'" style="aspect-ratio:'+ch.aspect+';object-fit:cover" />'
    +stages.map((s,i)=>{
      const unlocked=stageUnlocked(s),cleared=(S.clears[s.id]||0)>0;
      const num=STAGES.indexOf(s)+1;
      return '<button type="button" class="node '+(cleared?"done":unlocked?"anim-node":"locked")+'" style="left:'+s.pos.left+';top:'+s.pos.top+'" data-act="stage" data-id="'+s.id+'" '
        +'aria-label="關卡：'+esc(s.name)+(s.boss?"（BOSS 戰）":"")+(cleared?"（已通關）":unlocked?"":"（尚未解鎖，先通關上一關）")+'">'
        +(unlocked?(cleared?"✓":num):"🔒")+'</button>'
        +'<span class="node-label" style="left:'+s.pos.left+';top:calc('+s.pos.top+' + 30px)">'+esc(s.name)+(s.boss?" 👑":"")+'</span>';
    }).join("")
    +'</div>';
  if(!openChapter(ch))h+='<p class="dim small" style="text-align:center;margin:12px 0 0">🔒 請先完成前一章。</p>';

  h+='</section><aside class="quests"><div class="eyebrow">ADVENTURES　／　冒險委託</div>';
  const customCount=S.words.filter(w=>w.source==="custom").length;
  const mistakeCount=Object.keys(S.mistakes).length;
  const specials=[
    {...SPECIAL_STAGES[0],icon:"🎁",count:customCount,empty:"先去單字庫新增單字"},
    {...SPECIAL_STAGES[2],icon:"🎧",count:S.words.length,empty:""},
    {...SPECIAL_STAGES[1],icon:"🦇",count:mistakeCount,empty:"目前沒有錯題，太棒了"}
  ];
  h+='<h2 style="font-size:18px;margin:20px 0 10px">✦ 特別副本</h2><div style="display:grid;gap:10px">'
    +specials.map(s=>'<button type="button" class="panel" data-act="stage" data-id="'+s.id+'" style="padding:14px;text-align:left;display:flex;gap:12px;align-items:center">'
      +'<span style="font-size:30px">'+s.icon+'</span><span style="flex:1">'
      +'<span class="font-game" style="font-weight:900;font-size:16px;display:block">'+esc(s.name)+'</span>'
      +'<span class="dim small">'+esc(s.subtitle)+' · '+(s.count?("共 "+s.count+" 個單字"):esc(s.empty))+'</span></span>'
      +'<span class="gold" style="font-weight:900">›</span></button>').join("")
    +'</div>';

  h+='<h2 style="font-size:18px;margin:20px 0 10px">🏰 文法之塔</h2><div style="display:grid;gap:10px">'
    +GRAMMAR_STAGES.map((g,i)=>{
      const unlocked=i===0||(S.clears[GRAMMAR_STAGES[i-1].id]||0)>0;
      const cleared=(S.clears[g.id]||0)>0;
      return '<button type="button" class="panel" data-act="grammar" data-id="'+g.id+'" style="padding:14px;text-align:left;display:flex;gap:12px;align-items:center;'+(unlocked?"":"opacity:.6")+'">'
      +'<span style="font-size:30px">'+(unlocked?(cleared?"✅":"📖"):"🔒")+'</span><span style="flex:1">'
      +'<span class="font-game" style="font-weight:900;font-size:16px;display:block">'+esc(g.name)+'</span>'
      +'<span class="dim small">'+esc(g.topic)+' · '+g.questions.length+' 題 · 守衛：'+esc(g.monsterName)+(unlocked?"":"（先通關上一層）")+'</span></span>'
      +'<span class="gold" style="font-weight:900">›</span></button>';}).join("")
    +'</div>';

  h+='<button type="button" class="panel" data-act="tab" data-id="character" style="width:100%;padding:14px;text-align:left;display:flex;gap:12px;align-items:center;margin-top:14px">'
    +'<span style="font-size:30px">🏅</span><span style="flex:1"><span class="font-game" style="font-weight:900;font-size:16px;display:block">成就徽章 '+badgesOn+' / '+ACHIEVEMENTS.length+'</span>'
    +'<span class="dim small">'+(badgesClaimable?("有 "+badgesClaimable+" 枚可以領獎勵！"):"完成挑戰收集徽章，領金幣和經驗")+'</span></span>'
    +'<span class="gold" style="font-weight:900">›</span></button>';

  h+='</aside><aside class="missions"><div class="eyebrow">JOURNAL　／　今日紀錄</div>'+journeyHtml()+dailyHtml()+'</aside></div>';
  return h;
}

function sheetHtml(){
  if(!ui.sheet)return"";
  const s=ui.sheet;
  const pool=s.grammar?s.questions.length:stagePool(s).length;
  const clears=S.clears[s.id]||0;
  const unlocked=canEnter(s);
  return '<div class="sheet-backdrop" data-act="close-sheet"><div class="sheet panel anim-pop" role="dialog" aria-label="'+esc(s.name)+'">'
  +'<div style="text-align:center"><div class="anim-floaty">'+monsterSvg(s.monster,s.monsterColor,false,150)+'</div>'
  +'<h2 style="margin:2px 0 2px;font-size:23px">'+esc(s.name)+(s.boss?' <span class="rose">BOSS</span>':"")+'</h2>'
  +'<p class="dim" style="margin:0">'+esc(s.subtitle)+'</p>'
  +'<p style="margin:10px 0 0;font-weight:900">守衛：'+esc(s.monsterName)+' · 生命 '+s.monsterHp+' · 攻擊 '+s.monsterAtk+'</p>'
  +(s.recommend?'<p class="dim small" style="margin:4px 0 0">'+esc(s.recommend)+'</p>':"")
  +(s.topic?'<p class="dim small" style="margin:4px 0 0">主題：'+esc(s.topic)+' · 共 '+s.questions.length+' 題</p>':"")
  +(s.trait?'<div class="notice" style="margin-top:12px;text-align:left">⚠️ <b>'+esc(s.trait.name)+'</b>：'+esc(s.trait.desc)+'</div>':"")
  +(clears?'<p class="mint" style="font-weight:900;margin:10px 0 0">已通關 '+clears+' 次</p>':"")
  +'<p class="gold small" style="font-weight:900;margin:10px 0 0">勝利寶箱：經驗 +'+s.bonusXp+' · 金幣 +'+s.bonusCoins+'</p>'
  +'</div>'
  +(pool===0
    ?'<p class="dim" style="text-align:center;line-height:1.7">這裡目前沒有單字可以出題。<br>'+(s.poolType==="custom"?"先到「單字庫」新增或匯入你自己的單字吧！":"太棒了，目前沒有錯題！")+'</p>'
    :!unlocked
    ?'<p class="dim" style="text-align:center">🔒 先通關上一關才能挑戰這裡。</p>'
    :'<button type="button" class="btn-gold font-game" data-act="start-battle" style="width:100%;padding:15px;font-size:18px;margin-top:16px">⚔️ 開始戰鬥</button>')
  +(STAGES.includes(s)&&unlocked?'<button class="btn-soft visit" data-act="visit">前往探索　'+Relics.count(s)+'</button>':"")
  +'<button type="button" class="btn-soft" data-act="close-sheet" style="width:100%;padding:12px;margin-top:10px">返回地圖</button>'
  +'</div></div>';
}


/* ---------------- Battle ---------------- */
