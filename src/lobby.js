function selectHtml(){
 return `<main class="lobby"><section class="intro"><div class="brand">✦　TOEIC QUEST</div>
 <h1>英語冒險者</h1><p>選擇你的旅伴，穿越星門，挑戰魔物。</p>
 <div class="picker">${CHARACTERS.map(c=>`<button data-act="preview" data-id="${c.id}" aria-pressed="${previewHero===c.id}"><img src="${c.img}" alt=""><strong>${c.name}</strong><small>${c.title}</small></button>`).join("")}</div>
 <div class="bio"></div>
 <label for="hero-name">冒險者名字</label><input id="hero-name" maxlength="12" class="field" placeholder="留空使用角色名字">
 <button class="start" data-act="pick-char" data-id="${previewHero}">開始冒險　→</button>
 <button class="load" data-act="import-save">從 JSON 存檔繼續</button>
 <small class="status">${saveStatus}</small></section>
 <div class="vista" id="viewport"><span class="place">Ⅰ　 星光大陸　 /　 星語村</span></div></main>`;
}
function preview(id){
 previewHero=id;
 const c=CHARACTERS.find(h=>h.id===id);
 document.querySelectorAll('[data-act=preview]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===id)));
 document.querySelector('[data-act=pick-char]').dataset.id=id;
 document.querySelector('.bio').innerHTML='<b>✦ '+c.skill.name+'</b>　'+c.skill.desc+'<br>'+c.bonus;
 World.mount();
}
function journeyHtml(){
 const done=STAGES.filter(s=>S.clears[s.id]).length;
 return `<div class="panel journal"><strong>旅程進度　${done} / ${STAGES.length}</strong><progress value="${done}" max="${STAGES.length}"></progress>累積答對 ${S.stats.totalCorrect} 題　勝利 ${S.stats.battlesWon} 場</div>`;
}
function adventureHtml(){
 const stage=World.goal();
 return `<section class="explore" id="viewport"><div class="location"><div class="eyebrow">✦　${CHAPTERS.find(c=>c.id===ui.chapter).name}</div><h2>${esc(ZONES[stage.id]?.name||stage.name)}</h2><span>${stage.subtitle}</span><div class="relics">${Relics.count(stage)}</div></div><div class="found" hidden role="status"></div>
 <div class="controls"><button data-act="camera" aria-label="旋轉鏡頭">⟳ 視角</button><button data-act="homecam">定位</button><button data-act="sound" aria-label="音樂與音效開關">🔊</button></div>
 ${Hud.exploreHtml()}
 <button hidden data-act="gate" class="gate">E　進入星門</button><div class="guide"><span>WASD／搖桿移動　拖曳旋轉視角　點地面前往　E 對話、開寶箱、前往星門</span><button class="start" data-act="stage" data-id="${stage.id}">挑戰 ${stage.monsterName}　→</button></div></section>`;
}

function headerHtml(){
  const p=S.profile,c=character(),need=xpNeeded(p.level);
  const pct=Math.min(100,Math.round(p.xp/need*100));
  return '<div class="panel" style="padding:12px 14px;display:flex;gap:12px;align-items:center;margin-bottom:14px">'
  +'<img src="'+c.img+'" alt="'+esc(c.name)+'" style="width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:top;border:2.5px solid '+c.color+';flex-shrink:0" />'
  +'<div style="flex:1;min-width:0">'
  +'<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span class="font-game" style="font-size:18px;font-weight:900">'+esc(p.name)+'</span>'
  +'<span class="chip chip-on" style="padding:2px 9px;min-height:0;font-size:12px">Lv.'+p.level+'</span>'
  +'<span class="dim tiny">'+esc(c.title)+'</span></div>'
  +'<div class="bar-track" style="height:11px;margin-top:7px"><div class="bar-fill bar-xp" style="width:'+pct+'%"></div></div>'
  +'<div class="faint tiny" style="margin-top:3px">經驗 '+p.xp+' / '+need+'</div>'
  +'</div>'
  +'<div style="text-align:center;flex-shrink:0"><div style="font-size:12px">金幣</div><div id="wallet" class="font-game gold" style="font-weight:900">'+p.coins+'</div></div>'
  +'</div>';
}

function navHtml(){
  const mistakeCount=Object.keys(S.mistakes).length;
  const {due,fresh}=dueCards();
  const dueCount=Math.min(due.length+fresh.length,20);
  const items=[["map","🗺️","地圖",0],["cards","🃏","單字卡",dueCount],["words","📚","單字庫",0],["mistakes","📕","錯題本",mistakeCount],["character","🧙","角色",0]];
  return '<nav class="bottom-nav" aria-label="主要選單"><div class="bottom-nav-inner">'
  +items.map(([id,icon,label,badge])=>
    '<button type="button" class="nav-btn'+(ui.tab===id?" on":"")+'" data-act="tab" data-id="'+id+'" '+(ui.tab===id?'aria-current="page"':"")+'>'
    +(badge?'<span class="nav-badge">'+badge+'</span>':"")
    +'<span style="font-size:21px;line-height:1">'+icon+'</span>'+label+'</button>').join("")
  +'</div></nav>';
}
