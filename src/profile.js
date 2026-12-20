function mistakesHtml(){
  const list=S.words.filter(w=>S.mistakes[w.id]);
  let h='<h2 style="font-size:21px;margin:2px 0 6px">📕 錯題本</h2>'
  +'<p class="dim small" style="margin:0 0 14px;line-height:1.7">答錯的單字會自動收進來，之後連續答對 2 次就畢業離開錯題本。</p>';
  if(!list.length){
    return h+'<div class="panel" style="padding:28px 18px;text-align:center"><div style="font-size:50px">🌟</div>'
    +'<p class="dim" style="line-height:1.7">目前沒有錯題，太厲害了！<br>去地圖挑戰更難的關卡吧。</p>'
    +'<button type="button" class="btn-gold" data-act="tab" data-id="map" style="padding:13px 26px;margin-top:8px">前往地圖</button></div>';
  }
  h+='<button type="button" class="btn-gold font-game" data-act="stage" data-id="mistake" style="width:100%;padding:15px;font-size:16px;margin-bottom:14px">🦇 開始錯題試煉（'+list.length+' 個單字）</button>'
  +'<div style="display:grid;gap:10px">'
  +list.map(w=>{const m=S.mistakes[w.id];return '<div class="panel" style="padding:13px 14px">'
    +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="font-game" style="font-size:19px;font-weight:900">'+esc(w.word)+'</span>'
    +'<button type="button" class="btn-soft" data-act="speak" data-text="'+esc(w.word)+'" aria-label="聆聽 '+esc(w.word)+' 發音" style="padding:4px 10px;min-height:32px">🔊</button>'
    +'<span class="dim tiny">'+esc(w.phonetic)+' · '+esc(w.pos)+' · '+esc(w.category)+'</span></div>'
    +'<div style="font-weight:900;margin-top:5px">'+esc(w.meaning)+'</div>'
    +(w.example?'<div class="dim small" style="margin-top:4px;line-height:1.6">'+esc(w.example)+'<br>'+esc(w.exampleZh)+'</div>':"")
    +'<div class="faint tiny" style="margin-top:6px">答錯 '+m.wrongCount+' 次 · 目前連對 '+m.streak+' / 2 次</div>'
    +'</div>';}).join("")
  +'</div>';
  return h;
}

/* ---------------- Character / shop / achievements ---------------- */
function characterHtml(){
  const p=S.profile,c=character(),stats=playerStats(),b=equipBonus(),m=metrics();
  const acc=S.stats.totalAnswered?Math.round(S.stats.totalCorrect/S.stats.totalAnswered*100):0;
  let h='<div class="panel" style="padding:18px;text-align:center">'
  +'<div class="showcase" id="viewport" style="border-color:'+c.color+'"><img src="'+c.img+'" alt="'+esc(c.name)+'・'+esc(c.title)+'" /><span class="showcase-tip">拖曳旋轉　裝備會改變外觀</span></div>'
  +'<h2 style="margin:10px 0 2px;font-size:24px">'+esc(p.name)+'</h2>'
  +'<p class="dim" style="margin:0">'+esc(c.name)+' · '+esc(c.title)+' · Lv.'+p.level+'</p>'
  +'<p class="gold small" style="font-weight:900;margin:8px 0 0">✦ '+esc(c.bonus)+'</p>'
  +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:16px">'
  +[["❤️ 生命",stats.maxHp],["⚔️ 攻擊",stats.atk],["🛡️ 防禦",stats.def],["🪙 金幣",p.coins]].map(([k,v])=>
    '<div class="chip" style="border-radius:14px;padding:10px 2px"><div class="tiny dim">'+k+'</div><div class="font-game" style="font-size:18px;font-weight:900">'+v+'</div></div>').join("")
  +'</div>'
  +'<div class="dim small" style="margin-top:14px;line-height:1.9;text-align:left">'
  +'答題 '+S.stats.totalAnswered+' 題 · 答對 '+S.stats.totalCorrect+' 題 · 正確率 <b class="gold">'+acc+'%</b><br>'
  +'🎧 聽力答對 '+S.stats.listeningCorrect+' 題 · 🔤 拼字答對 '+S.stats.spellingCorrect+' 題 · 📖 文法答對 '+S.stats.grammarCorrect+' / '+S.stats.grammarAnswered+' 題<br>'
  +'⚔️ 戰鬥勝利 '+S.stats.battlesWon+' / '+S.stats.battlesPlayed+' 場 · 🃏 單字卡複習 '+m.cardReviewsTotal+' 次'
  +'</div></div>';

  h+='<h2 style="font-size:19px;margin:22px 0 10px">🛒 裝備商店</h2>'
  +'<p class="dim small" style="margin:0 0 12px">目前裝備加成：攻擊 +'+b.atk+' · 防禦 +'+b.def+' · 生命 +'+b.hp+'（每種部位同時裝備一件）</p>'
  +["weapon","armor","accessory"].map(slot=>
    '<h3 style="font-size:15px;margin:14px 0 8px" class="dim">'+SLOT_NAMES[slot]+'</h3><div style="display:grid;gap:9px">'
    +EQUIPMENT.filter(e=>e.slot===slot).map(e=>{
      const owned=p.owned.includes(e.id),equipped=p.eq[slot]===e.id;
      return '<div class="panel" style="padding:12px 14px;display:flex;gap:12px;align-items:center">'
      +'<span style="font-size:30px">'+(EQUIP_ICONS[e.icon]||"✨")+'</span>'
      +'<span style="flex:1;min-width:0"><span class="font-game" style="font-weight:900;display:block">'+esc(e.name)+(equipped?' <span class="mint small">· 裝備中</span>':"")+'</span>'
      +'<span class="dim small">'+esc(e.desc)+'</span></span>'
      +(owned
        ?'<button type="button" class="'+(equipped?"btn-soft":"btn-gold")+'" data-act="equip" data-id="'+e.id+'" style="padding:10px 16px;flex-shrink:0">'+(equipped?"卸下":"裝備")+'</button>'
        :'<button type="button" class="btn-gold" data-act="buy" data-id="'+e.id+'" '+(p.coins>=e.price?"":"disabled")+' style="padding:10px 14px;flex-shrink:0">🪙 '+e.price+'</button>')
      +'</div>';}).join("")
    +'</div>').join("");

  const claimable=ACHIEVEMENTS.filter(a=>m[a.metric]>=a.target&&!S.achClaimed.includes(a.id)).length;
  h+='<h2 style="font-size:19px;margin:24px 0 6px">🏅 成就徽章</h2>'
  +'<p class="dim small" style="margin:0 0 12px">已達成 '+ACHIEVEMENTS.filter(a=>m[a.metric]>=a.target).length+' / '+ACHIEVEMENTS.length+' 枚'
  +(claimable?' · <b class="gold">有 '+claimable+' 枚可以領獎勵</b>':"")+'</p>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
  +ACHIEVEMENTS.map(a=>{
    const prog=Math.min(m[a.metric],a.target),unlocked=m[a.metric]>=a.target,claimed=S.achClaimed.includes(a.id);
    return '<div class="panel" style="padding:14px 12px;text-align:center;'+(unlocked?"":"opacity:.72")+'">'
    +'<div class="badge-medal '+(unlocked?"badge-medal-on":"badge-medal-off")+'" style="width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:27px;margin:0 auto">'+(ACH_ICONS[a.icon]||"🏅")+'</div>'
    +'<div class="font-game" style="font-weight:900;margin-top:9px">'+esc(a.name)+'</div>'
    +'<div class="dim tiny" style="line-height:1.55;margin-top:3px;min-height:32px">'+esc(a.desc)+'</div>'
    +'<div class="bar-track" style="height:8px;margin-top:8px"><div class="bar-fill bar-xp" style="width:'+Math.round(prog/a.target*100)+'%"></div></div>'
    +'<div class="faint tiny" style="margin-top:4px">'+prog+' / '+a.target+' · 🪙'+a.rewardCoins+' · 經驗'+a.rewardXp+'</div>'
    +(claimed?'<div class="mint small" style="font-weight:900;margin-top:9px">已領取 ✓</div>'
      :'<button type="button" class="btn-gold" data-act="claim-ach" data-id="'+a.id+'" '+(unlocked?"":"disabled")+' style="width:100%;padding:9px;margin-top:9px">領取獎勵</button>')
    +'</div>';}).join("")
  +'</div>';

  h+=dailyHtml();

  h+='<section class="panel" style="padding:16px;margin-top:14px"><h2 style="margin:0 0 8px;font-size:18px">💾 進度與備份</h2>'
  +'<p class="dim small" style="line-height:1.75;margin:0 0 12px">進度會自動保存在這個瀏覽器。換裝置、移動檔案或清除瀏覽資料前，請先匯出 JSON。</p>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
  +'<button type="button" class="btn-gold" data-act="export-save" style="padding:13px">📤 匯出存檔</button>'
  +'<button type="button" class="btn-soft" data-act="import-save" style="padding:13px">📂 匯入存檔</button>'
  +'</div>'
  +(ui.confirmReset
    ?'<div style="margin-top:14px;display:flex;gap:10px;align-items:center"><span class="small" style="flex:1;font-weight:700">確定要重新開始嗎？目前進度會消失。</span>'
     +'<button type="button" class="btn-rose" data-act="reset-yes" style="padding:10px 14px">確定重置</button>'
     +'<button type="button" class="btn-soft" data-act="reset-no" style="padding:10px 14px">取消</button></div>'
    :'<button type="button" class="btn-soft" data-act="reset" style="width:100%;padding:11px;margin-top:12px;color:var(--rose)">重新開始新冒險</button>')
  +'</section>';
  return h;
}
