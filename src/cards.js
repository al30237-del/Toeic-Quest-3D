function cardsHtml(){
  const {due,fresh}=dueCards();
  if(!ui.cardDeck){
    return '<h2 style="font-size:21px;margin:2px 0 6px">🃏 單字卡複習</h2>'
    +'<p class="dim" style="line-height:1.7;margin:0 0 14px">'
    +(due.length?("今天有 "+due.length+" 張到期"+(fresh.length?"，還有 "+fresh.length+" 個新單字等你認識":"")+"。")
                :(fresh.length?("有 "+fresh.length+" 個新單字等你認識。"):"今天的單字卡都複習完了，太棒了！"))
    +'依熟練度安排下次複習，錯題會優先出現。</p>'
    +'<div style="display:grid;gap:10px">'
    +'<button type="button" class="btn-gold font-game" data-act="card-start" data-id="today" '+(due.length+fresh.length?"":"disabled")+' style="padding:16px;font-size:17px">📅 今日複習（'+Math.min(due.length+fresh.length,20)+' 張）</button>'
    +'<button type="button" class="btn-soft" data-act="card-start" data-id="mistakes" '+(Object.keys(S.mistakes).length?"":"disabled")+' style="padding:14px">📕 只複習錯題（'+Object.keys(S.mistakes).length+' 張）</button>'
    +'<button type="button" class="btn-soft" data-act="card-start" data-id="all" style="padding:14px">🌟 全部單字隨機複習（'+Math.min(S.words.length,20)+' 張）</button>'
    +'</div>'
    +'<p class="faint small" style="line-height:1.7;margin-top:14px">複習排程：還不熟 → 今天再看；有點吃力 → 明天；記住了 → 依熟練度 1～45 天後；太簡單 → 3～60 天後。</p>';
  }
  const deck=ui.cardDeck;
  if(ui.cardIdx>=deck.length){
    return '<div class="panel anim-pop" style="padding:28px 18px;text-align:center;margin-top:10px">'
    +'<div style="font-size:54px">🌸</div><h2 style="font-size:24px;margin:8px 0">複習完成！</h2>'
    +'<p class="dim" style="line-height:1.7">這次複習了 '+ui.cardDone+' 張單字卡。<br>記憶的種子已經種下，明天再來澆水吧。</p>'
    +'<button type="button" class="btn-gold font-game" data-act="card-exit" style="width:100%;padding:15px;font-size:16px;margin-top:14px">回到單字卡首頁</button></div>';
  }
  const w=deck[ui.cardIdx];
  const r=S.cardReviews[w.id];
  return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'
  +'<button type="button" class="btn-soft" data-act="card-exit" style="padding:8px 13px">← 結束</button>'
  +'<div style="flex:1"><div class="bar-track" style="height:10px"><div class="bar-fill bar-xp" style="width:'+Math.round(ui.cardIdx/deck.length*100)+'%"></div></div></div>'
  +'<span class="dim small" style="font-weight:900">'+(ui.cardIdx+1)+' / '+deck.length+'</span></div>'
  +(ui.cardMsg?'<p class="mint small" style="font-weight:900;text-align:center;margin:0 0 10px">'+esc(ui.cardMsg)+'</p>':"")
  +'<div class="flip-scene"><button type="button" class="flip-inner '+(ui.cardFlipped?"flip-flipped":"")+'" data-act="card-flip" style="width:100%;text-align:center" aria-label="翻面">'
  +'<span class="flip-face panel" style="min-height:300px;flex-direction:column;align-items:center;justify-content:center;padding:26px 18px">'
  +(S.mistakes[w.id]?'<span class="chip" style="border-color:var(--rose);color:var(--rose);margin-bottom:12px">📕 錯題</span>':"")
  +'<span class="font-game" style="font-size:42px;font-weight:900;display:block">'+esc(w.word)+'</span>'
  +'<span class="dim" style="margin-top:8px">'+esc(w.phonetic)+' · '+esc(w.pos)+'</span>'
  +'<span class="faint small" style="margin-top:22px">點一下卡片翻面看意思</span>'
  +'</span>'
  +'<span class="flip-face flip-back panel" style="flex-direction:column;align-items:center;justify-content:center;padding:26px 18px;text-align:center">'
  +'<span class="font-game" style="font-size:30px;font-weight:900;display:block">'+esc(w.word)+'</span>'
  +'<span style="font-size:23px;font-weight:900;margin-top:8px;display:block">'+esc(w.meaning)+'</span>'
  +(w.example?'<span style="margin-top:14px;line-height:1.65;display:block">'+esc(w.example)+'<br><span class="dim">'+esc(w.exampleZh)+'</span></span>':"")
  +'<span class="faint tiny" style="margin-top:14px;display:block">分類：'+esc(w.category)+(r?" · 熟練度 Lv."+r.box+" · 已複習 "+r.count+" 次":" · 新單字")+'</span>'
  +'</span></button></div>'
  +'<button type="button" class="btn-soft" data-act="speak" data-text="'+esc(w.word)+'" style="width:100%;padding:12px;margin-top:12px">🔊 聽發音</button>'
  +(ui.cardFlipped
    ?'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px">'
     +[["again","😵 還不熟"],["hard","🤔 有點吃力"],["good","😊 記住了"],["easy","🌟 太簡單"]].map(([g,label])=>
       '<button type="button" class="btn-soft" data-act="card-grade" data-id="'+g+'" style="padding:13px 2px;font-size:13px">'+label+'</button>').join("")
     +'</div>'
    :'<p class="faint small" style="text-align:center;margin-top:14px">先在心裡想想意思，再翻面評分</p>');
}
function gradeCard(grade){
  const w=ui.cardDeck[ui.cardIdx];if(!w)return;
  ensureDaily();
  const prev=S.cardReviews[w.id];
  const prevBox=prev?prev.box:0;
  const goodIntervals=[1,3,7,14,30,45],easyIntervals=[3,7,14,30,45,60];
  let box=prevBox,interval=0;
  if(grade==="again"){box=0;interval=0;}
  else if(grade==="hard"){box=Math.max(0,prevBox-1);interval=1;}
  else if(grade==="good"){box=Math.min(5,prevBox+1);interval=goodIntervals[box];}
  else{box=Math.min(5,prevBox+2);interval=easyIntervals[box];}
  S.cardReviews[w.id]={box,due:addDays(todayKey(),interval),count:(prev?prev.count:0)+1};
  S.daily.cards++;
  const xp=S.profile.characterId==="mage"?5:4;
  const leveled=grant(xp,3);
  ui.cardMsg=w.word+" 下次複習："+(interval===0?"今天稍後再看一次":interval+" 天後")+" · 經驗 +"+xp+" · 金幣 +3"+(leveled?" · 🎉 升級了！":"");
  ui.cardDone++;ui.cardIdx++;ui.cardFlipped=false;
  render();
}

/* ---------------- Words manager ---------------- */
