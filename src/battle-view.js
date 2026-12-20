function afterBattleRender(){
  const b=ui.battle;if(!b)return;
  if(b.phase==="question"&&!b.grammar){
    const q=b.questions[b.qi];
    if(q&&q.mode==="listening"&&b.spokenFor!==b.answered){
      b.spokenFor=b.answered;
      setTimeout(()=>{if(ui.battle===b&&b.phase==="question"&&q===b.questions[b.qi]&&q.mode==="listening")
        speak(q.listenKind==="sentence"?q.word.example:q.word.word,q.listenKind==="sentence"?0.8:0.85,()=>useText(b,q))},350);
    }
    if(q&&q.mode==="spelling"){
      const input=document.getElementById("spell-input");
      if(input)input.focus();
    }
  }
}
function blankExample(word){
  if(!word.example)return"";
  const re=new RegExp(word.word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
  return word.example.replace(re,"＿＿＿＿");
}
function battleHtml(){
  const b=ui.battle,s=b.stage,c=character();
  const enraged=battleEnraged(b);
  const mPct=Math.max(0,Math.round(b.monsterHp/s.monsterHp*100));
  const pPct=Math.max(0,Math.round(b.playerHp/b.maxHp*100));
  let h='<div class="wrap duel"><section class="fieldside">';
  h+='<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'
    +'<button type="button" class="btn-soft" data-act="battle-exit" aria-label="離開戰鬥" style="padding:8px 13px">← 離開</button>'
    +'<div style="flex:1"><div class="font-game" style="font-weight:900;font-size:17px">'+esc(s.name)+(s.boss?' <span class="rose">BOSS</span>':"")+'</div>'
    +'<div class="faint tiny">'+esc(s.monsterName)+'</div></div>'
    +(b.combo>=2?'<span class="chip chip-on">🔥 '+b.combo+' 連擊</span>':"")
    +'</div>';
  if(b.confirmExit){
    h+='<div class="panel anim-pop" style="padding:14px;margin-bottom:12px;display:flex;gap:10px;align-items:center">'
      +'<span style="flex:1;font-weight:700" class="small">要離開這場戰鬥嗎？已答的題目會保留紀錄。</span>'
      +'<button type="button" class="btn-soft" data-act="battle-stay" style="padding:9px 14px">繼續戰鬥</button>'
      +'<button type="button" class="btn-rose" data-act="battle-quit" style="padding:9px 14px">離開</button></div>';
  }
  // monster
  h+='<div class="panel" style="padding:14px 16px;position:relative;overflow:hidden">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
    +'<span class="font-game" style="font-weight:900">'+esc(s.monsterName)+'</span>'
    +'<span style="display:flex;gap:6px">'
    +(b.shield>0?'<span class="chip chip-on" style="padding:3px 9px;min-height:0;font-size:12px">🛡️ 護盾 ×'+b.shield+'</span>':"")
    +(enraged?'<span class="chip" style="padding:3px 9px;min-height:0;font-size:12px;border-color:var(--rose);color:var(--rose)">🔥 狂怒中</span>':"")
    +'</span></div>'
    +'<div class="bar-track" style="height:14px;margin-top:8px"><div class="bar-fill bar-monster" style="width:'+mPct+'%"></div></div>'
    +'<div class="dim tiny" style="margin-top:3px">生命 '+b.monsterHp+' / '+s.monsterHp+'</div>'
    +(s.trait&&b.shield>0?'<div class="gold tiny" style="margin-top:6px;font-weight:700">⚠️ '+esc(s.trait.desc)+'</div>':"")
    +'<div style="position:relative"><div class="arena" id="viewport">'
    +monsterSvg(s.monster,s.monsterColor,b.phase==="feedback"&&b.feedback&&b.feedback.correct,185)+'</div>'
    +(b.phase==="feedback"&&b.feedback&&b.feedback.damage?'<span class="anim-dmg font-game" style="position:absolute;top:2px;right:6px;font-size:29px;font-weight:900;color:#ffd97a;text-shadow:0 2px 6px rgba(0,0,0,.7)">-'+b.feedback.damage+(b.feedback.crit?" 爆擊!":"")+'</span>':"")
    +'</div></div>';
  // player
  h+='<div class="panel" style="padding:12px 16px;margin-top:12px;display:flex;gap:12px;align-items:center">'
    +'<img src="'+c.img+'" alt="'+esc(c.name)+'" class="'+(b.shakePlayer&&b.phase==="feedback"?"anim-shake":"")+'" style="width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:top;border:2.5px solid '+c.color+';flex-shrink:0" />'
    +'<div style="flex:1"><div style="display:flex;justify-content:space-between"><span class="font-game" style="font-weight:900">'+esc(S.profile.name)+' Lv.'+S.profile.level+'</span>'
    +(b.phase==="feedback"&&b.feedback&&b.feedback.monsterDamage?'<span class="anim-dmg font-game rose" style="font-weight:900;font-size:19px">-'+b.feedback.monsterDamage+'</span>':"")
    +'</div>'
    +'<div class="bar-track" style="height:13px;margin-top:6px"><div class="bar-fill '+(pPct<=30?"bar-hp-low":"bar-hp")+'" style="width:'+pPct+'%"></div></div>'
    +'<div class="dim tiny" style="margin-top:3px">生命 '+b.playerHp+' / '+b.maxHp+' · 已答 '+b.answered+' 題 · 答對 '+b.correctCount+' 題</div>'
    +'</div></div>';

  h+='</section><section class="quizside">';
  if(b.phase==="victory" ||b.phase==="defeat"){
    const won=b.phase==="victory";
    h+='<div class="panel anim-pop" style="padding:24px 18px;margin-top:14px;text-align:center">'
      +'<div style="font-size:58px" class="'+(won?"anim-chest":"")+'">'+(won?"🎁":"💫")+'</div>'
      +'<h2 style="font-size:26px;margin:6px 0">'+(won?"勝利！寶箱開啟":"戰敗了…")+'</h2>'
      +'<p class="dim" style="line-height:1.7;margin:0">'+(won
        ?"你打敗了"+esc(s.monsterName)+"！<br>獲得經驗 +"+b.chest.xp+" · 金幣 +"+b.chest.coins+(b.chest.leveled?"<br><b class='gold'>🎉 升級了！現在 Lv."+S.profile.level+"</b>":"")
        :"沒關係，答錯的單字都進了錯題本，複習後再來挑戰！")
      +'<br>本場答對 '+b.correctCount+' / '+b.answered+' 題</p>'
      +'<button type="button" class="btn-gold font-game" data-act="battle-quit" style="width:100%;padding:15px;font-size:17px;margin-top:18px">回到地圖</button>'
      +'<button type="button" class="btn-soft" data-act="battle-again" style="width:100%;padding:12px;margin-top:10px">再挑戰一次</button>'
      +'</div>';
    return h+'</section></div>';
  }

  const q=b.questions[b.qi];
  if(b.phase==="question"){
    h+=skillHtml(b);
    if(b.grammar){
      h+='<div class="panel" style="padding:18px 16px;margin-top:14px">'
        +'<div class="faint tiny" style="font-weight:900">第 '+(b.answered+1)+' 回合 · 文法挑戰 · '+esc(q.gq.topic)+'</div>'
        +'<p class="font-game" style="font-size:20px;font-weight:700;line-height:1.6;margin:12px 0 16px">'+esc(q.gq.sentence)+'</p>'
        +'<div style="display:grid;gap:10px">'
        +q.options.map((o,i)=>'<button type="button" class="opt-btn" data-act="answer-grammar" data-i="'+i+'">'+esc(o.t)+'</button>').join("")
        +'</div></div>';
    }else{
      const w=q.word;
      const modeName={en2zh:"英翻中",zh2en:"中翻英",listening:"聽力挑戰",spelling:"拼字挑戰"}[q.mode];
      h+='<div class="panel" style="padding:18px 16px;margin-top:14px">'
        +'<div class="faint tiny" style="font-weight:900">第 '+(b.answered+1)+' 回合 · '+modeName+'</div>';
      if(q.mode==="listening"){
        h+='<p class="dim" style="margin:12px 0 4px">'+(q.listenKind==="sentence"?"聽例句，選出正確的中文意思":"聽單字發音，選出正確的中文意思")+'</p>'
          +'<div style="display:flex;gap:10px;margin:12px 0 16px">'
          +'<button type="button" class="btn-gold" data-act="listen-play" style="flex:1;padding:14px;font-size:16px">🔊 播放</button>'
          +'<button type="button" class="btn-soft" data-act="listen-slow" style="flex:1;padding:14px">🐢 慢速播放</button></div><button class="btn-soft" data-act="text-mode" style="padding:10px;margin-bottom:12px">聽不到？改用文字題（不計聽力）</button>'
          +'<div style="display:grid;gap:10px">'
          +q.options.map(o=>'<button type="button" class="opt-btn" data-act="answer-word" data-id="'+o.id+'">'+esc(o.meaning)+'</button>').join("")
          +'</div>';
      }else if(q.mode==="en2zh"){
        if(q.textFallback)h+='<p class="gold">已改為文字題，本題不計聽力。</p>';
        h+='<div style="display:flex;align-items:center;gap:10px;margin:10px 0 4px;flex-wrap:wrap">'
          +'<span class="font-game" style="font-size:32px;font-weight:900">'+esc(w.word)+'</span>'
          +'<button type="button" class="btn-soft" data-act="speak" data-text="'+esc(w.word)+'" aria-label="聆聽 '+esc(w.word)+' 發音" style="padding:7px 12px">🔊</button>'
          +'<span class="dim small">'+esc(w.phonetic)+' · '+esc(w.pos)+'</span></div>'
          +'<p class="dim small" style="margin:0 0 14px">這個單字是什麼意思？</p>'
          +'<div style="display:grid;gap:10px">'
          +q.options.map(o=>'<button type="button" class="opt-btn" data-act="answer-word" data-id="'+o.id+'">'+esc(o.meaning)+'</button>').join("")
          +'</div>';
      }else if(q.mode==="zh2en"){
        h+='<div class="font-game" style="font-size:27px;font-weight:900;margin:12px 0 4px">'+esc(w.meaning)+'</div>'
          +'<p class="dim small" style="margin:0 0 14px">英文怎麼說？（'+esc(w.pos)+'）</p>'
          +'<div style="display:grid;gap:10px">'
          +q.options.map(o=>'<button type="button" class="opt-btn font-game" data-act="answer-word" data-id="'+o.id+'">'+esc(o.word)+'</button>').join("")
          +'</div>';
      }else{ // spelling
        h+='<div class="font-game" style="font-size:27px;font-weight:900;margin:12px 0 4px">'+esc(w.meaning)+'</div>'
          +'<p class="dim small" style="margin:0">'+esc(w.pos)+(w.phonetic?" · "+esc(w.phonetic):"")+'</p>'
          +(w.example?'<p class="dim" style="margin:10px 0 0;line-height:1.6">'+esc(blankExample(w))+'</p>':"")
          +(b.hint?'<p class="gold small" style="font-weight:900;margin:10px 0 0">提示：'+esc(w.word[0])+" ＿ ".repeat(Math.max(0,w.word.length-1))+'（共 '+w.word.length+' 個字母）</p>'
                  :'<button type="button" class="btn-soft" data-act="spell-hint" style="padding:8px 14px;margin-top:12px">💡 提示</button>')
          +'<form id="spell-form" style="display:flex;gap:10px;margin-top:14px">'
          +'<input id="spell-input" class="field font-game" style="flex:1;font-size:19px" placeholder="type the word…" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(b.spelling)+'" />'
          +'<button type="submit" class="btn-gold font-game" style="padding:12px 20px;font-size:16px">攻擊</button></form>';
      }
      h+='</div>';
    }
  }else{ // feedback
    const f=b.feedback;
    h+='<div class="panel anim-pop" style="padding:18px 16px;margin-top:14px;border-color:'+(f.correct?"#3ecf8e":"var(--rose)")+'">'
      +'<div class="font-game" style="font-size:20px;font-weight:900;color:'+(f.correct?"#7bf0c0":"var(--rose)")+'">'
      +(f.correct?("✨ 答對了！"+(f.crit?"爆擊！":"")+"造成 "+f.damage+" 點傷害"):("💥 答錯了，怪獸反擊 "+f.monsterDamage+" 點"))
      +'</div>'
      +(f.note?'<p class="gold" style="font-weight:900;margin:8px 0 0">'+esc(f.note)+'</p>':"")
      +(f.correct?'<p class="dim small" style="margin:8px 0 0">獲得經驗 +'+f.xp+' · 金幣 +'+f.coins+(f.leveled?' · <b class="gold">🎉 升級了！Lv.'+S.profile.level+'</b>':"")+'</p>':"");
    if(b.grammar){
      const gq=q.gq;
      h+='<div style="margin-top:14px;line-height:1.75">'
        +'<p style="margin:0" class="font-game"><b>'+esc(gq.sentence.replace("___",gq.options[gq.answer]))+'</b></p>'
        +'<p class="dim" style="margin:4px 0 0">'+esc(gq.translation)+'</p>'
        +'<p style="margin:8px 0 0">📖 <b>解析：</b>'+esc(gq.explanation)+'</p>'
        +(!f.correct?'<p class="rose small" style="margin:6px 0 0">你的答案：'+esc(f.yourAnswer)+'</p>':"")
        +'</div>';
    }else{
      const w=q.word;
      h+='<div style="margin-top:14px;line-height:1.75">'
        +'<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="font-game" style="font-size:26px;font-weight:900">'+esc(w.word)+'</span>'
        +'<button type="button" class="btn-soft" data-act="speak" data-text="'+esc(w.word)+'" aria-label="聆聽 '+esc(w.word)+' 發音" style="padding:6px 11px">🔊</button>'
        +'<span class="dim small">'+esc(w.phonetic)+' · '+esc(w.pos)+'</span></div>'
        +'<p style="margin:4px 0 0;font-size:18px;font-weight:900">'+esc(w.meaning)+'</p>'
        +(w.example?'<p style="margin:8px 0 0">'+esc(w.example)+'</p><p class="dim" style="margin:2px 0 0">'+esc(w.exampleZh)+'</p>':"")
        +(!f.correct?'<p class="rose small" style="margin:8px 0 0">你的答案：'+esc(f.yourAnswer)+'（已加入錯題本，連對 2 次畢業）</p>':"")
        +'</div>';
    }
    h+='<button type="button" class="btn-gold font-game" data-act="battle-next" style="width:100%;padding:15px;font-size:17px;margin-top:16px">'
      +(b.monsterHp<=0?"🎁 開啟寶箱":b.playerHp<=0?"查看結果":"下一回合 →")+'</button></div>';
  }
  h+='</section></div>';
  return h;
}


/* ---------------- Flashcards ---------------- */
