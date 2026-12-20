// In-world HUD: minimap, quest tracker, interaction prompt, dialogue box and touch joystick.
const Hud=(()=>{
 const layers=new Map();
 function exploreHtml(){
  return `<canvas class="minimap" width="168" height="168" aria-label="小地圖"></canvas>
  <div class="tracker" aria-live="polite">${trackerHtml()}</div>
  <div class="stick" aria-hidden="true"><i></i></div>
  <button hidden data-act="interact" class="interact"><kbd>E</kbd><span></span></button>
  <div class="dlg-host">${dialogHtml()}</div>`;
 }
 function trackerHtml(){
  const zone=ZONES[World.goal?.()?.id]?World.goal().id:null;
  const list=Quest.active(zone);
  if(!zone)return '';
  const avail=QUESTS.filter(q=>q.zone===zone&&!Quest.state(q.id)).length,done=QUESTS.filter(q=>q.zone===zone&&Quest.state(q.id)?.d).length;
  return '<div class="tr-head">任務　<b>'+done+'</b>/'+QUESTS.filter(q=>q.zone===zone).length+'</div>'
   +list.slice(0,3).map(({q,step,s})=>{
    let prog='';if(step.type==='relics')prog=' '+Math.min(step.count,Quest.relicCount(step.stage))+'/'+step.count;if(step.type==='collect')prog=' '+step.items.filter(i=>Quest.got(i)).length+'/'+step.items.length;
    return '<div class="tr-q"><b>'+esc(q.name)+'</b><span>'+esc(step.text)+prog+'</span></div>'}).join('')
   +(list.length?'':avail?'<div class="tr-q"><span>找頭上有 <b class="gold">!</b> 的村民聊聊</span></div>':'<div class="tr-q"><span>這裡的委託都完成了！</span></div>');
 }
 function line(l){
  if(Array.isArray(l))return '<p class="dlg-en">'+esc(l[0])+' <button class="dlg-say" data-act="speak" data-text="'+esc(l[0])+'" aria-label="朗讀">🔊</button></p><p>'+esc(l[1])+'</p>';
  return '<p>'+esc(l)+'</p>';
 }
 function portrait(id){const src=World.portrait?.(id);return src?'<img src="'+src+'" alt="">':'<span>'+(id==='board'?'📜':'💬')+'</span>'}
 function dialogHtml(){
  const d=ui.dialog;if(!d)return '';
  const npc=NPCS[d.npc]||{name:d.name||'',title:d.title||''};
  let body='',actions='';
  if(d.quiz){
   const z=d.quiz,w=z.q.word;
   const prompt=z.mode==='zh2en'?'<p class="dlg-big">'+esc(w.meaning)+'</p><p class="dim">選出正確的英文（'+esc(w.pos)+'）</p>'
    :z.mode==='listening'?'<p class="dim">聽發音，選出正確的中文意思</p><p><button class="btn-gold dlg-play" data-act="speak" data-text="'+esc(w.word)+'">🔊 再聽一次</button> <button class="btn-soft dlg-play" data-act="dlg-reveal">顯示單字</button></p>'+(z.reveal?'<p class="dlg-big">'+esc(w.word)+'</p>':'')
    :'<p class="dlg-big">'+esc(w.word)+' <button class="dlg-say" data-act="speak" data-text="'+esc(w.word)+'" aria-label="朗讀">🔊</button></p><p class="dim">'+esc(w.phonetic||'')+' 這是什麼意思？</p>';
   body='<div class="dlg-quiz"><div class="dlg-count">'+'◆'.repeat(z.got)+'◇'.repeat(Math.max(0,z.need-z.got))+'</div>'+prompt+'</div>';
   actions='<div class="dlg-opts">'+z.q.options.map((o,i)=>{
    const cls=z.result?(o.id===w.id?' right':''):'';
    return '<button class="dlg-opt'+cls+'" data-act="dlg-answer" data-id="'+o.id+'" '+(z.result?'disabled':'')+'><i>'+'ABCD'[i]+'</i>'+esc(z.mode==='zh2en'?o.word:o.meaning)+'</button>'}).join('')+'</div>'
    +(z.result?'<p class="dlg-result '+z.result+'">'+(z.result==='right'?'答對了！':'正確答案是「'+esc(z.mode==='zh2en'?w.word:w.meaning)+'」')+'</p>'+(z.got>=z.need?'':'<button class="btn-gold dlg-next" data-act="dlg-next">下一題 ›</button>'):'');
  }else{
   body=line(d.lines[d.i]);
   const last=d.i>=d.lines.length-1;
   actions=last&&d.entry.choices?'<div class="dlg-choices">'+d.entry.choices.map((c,i)=>'<button class="'+(i?'btn-soft':'btn-gold')+'" data-act="dlg-choose" data-i="'+i+'">'+esc(c.t)+'</button>').join('')+'</div>'
    :'<button class="dlg-next" data-act="dlg-next">'+(last?'結束 ✕':'繼續 ▸')+'</button>';
  }
  return '<div class="dlg" role="dialog" aria-label="'+esc(npc.name)+'的對話"><div class="dlg-face">'+portrait(d.npc)+'</div><div class="dlg-main"><div class="dlg-name">'+esc(npc.name)+'<small>'+esc(npc.title||'')+'</small></div><div class="dlg-text" data-act="dlg-next">'+body+'</div>'+actions+'</div><button class="dlg-x" data-act="dlg-close" aria-label="關閉對話">✕</button></div>';
 }
 function refresh(){
  const t=document.querySelector('#viewport .tracker');if(t)t.innerHTML=trackerHtml();
  const d=document.querySelector('#viewport .dlg-host');if(d)d.innerHTML=dialogHtml();
  const r=document.querySelector('.relics');const g=World.goal?.();if(r&&g)r.textContent=Relics.count(g);
 }
 // ---- minimap ----
 function staticLayer(zone){
  if(layers.has(zone.id))return layers.get(zone.id);
  const c=document.createElement('canvas');c.width=c.height=336;const x=c.getContext('2d'),R=zone.Z.bounds+2,k=168/R;
  const P=(v)=>168+v*k;
  x.fillStyle=zone.Z.ground.map||'#5f9a4c';x.beginPath();x.arc(168,168,168,0,7);x.fill();
  const g=x.createRadialGradient(168,168,100,168,168,168);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,30,20,.45)');x.fillStyle=g;x.fill();
  x.lineCap='round';x.strokeStyle='#d8c39a';x.lineWidth=2.4*k;
  for(const pl of zone.Z.paths||[]){x.beginPath();pl.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](P(a),P(b)));x.stroke()}
  const pz=zone.Z.ground.plaza;if(pz){x.fillStyle='#cbbfa8';x.beginPath();x.arc(P(pz.x),P(pz.z),pz.r*k,0,7);x.fill()}
  for(const m of zone.ctx.map){
   x.save();
   if(m.type==='river'){x.fillStyle=m.color||'#4aa8d8';if(m.axis==='x')x.fillRect(P(m.z-m.w/2),0,m.w*k,336);else x.fillRect(0,P(m.z-m.w/2),336,m.w*k)}
   else if(m.type==='water'){x.fillStyle=m.color||'#6fd3e8';x.beginPath();x.arc(P(m.x),P(m.z),m.r*k,0,7);x.fill()}
   else if(m.type==='tree'){x.fillStyle=m.color||(m.dark?'#2f6a4a':'#3f8a44');x.beginPath();x.arc(P(m.x),P(m.z),m.r*k*.8,0,7);x.fill()}
   else if(m.type==='stones'){x.strokeStyle='#d8cfe8';x.lineWidth=3;x.beginPath();x.arc(P(m.x),P(m.z),m.r*k,0,7);x.stroke()}
   else if(m.type==='fire'){x.fillStyle='#ff8a3a';x.beginPath();x.arc(P(m.x),P(m.z),4,0,7);x.fill()}
   else if(m.type==='tower'){x.fillStyle='#efe2c8';x.beginPath();x.arc(P(m.x),P(m.z),m.r*k,0,7);x.fill();x.strokeStyle='#6b4632';x.lineWidth=2;x.stroke()}
   else if(m.w){x.translate(P(m.x),P(m.z));x.rotate(-m.rot);x.fillStyle=m.type==='gate'?'#8fb0d0':m.color;x.fillRect(-m.w*k/2,-m.d*k/2,m.w*k,m.d*k);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(-m.w*k/2,-m.d*k/2,m.w*k,m.d*k)}
   x.restore();
  }
  const out={c,k,R};layers.set(zone.id,out);return out;
 }
 function minimap(zone,hero,yaw,camYaw,foe){
  const cv=document.querySelector('#viewport .minimap');if(!cv||!zone||zone.legacy){if(cv)cv.hidden=true;return}
  cv.hidden=false;const x=cv.getContext('2d'),L=staticLayer(zone),s=168/336,k=L.k*s,P=v=>84+v*k;
  x.clearRect(0,0,168,168);x.save();x.beginPath();x.arc(84,84,82,0,7);x.clip();x.drawImage(L.c,0,0,168,168);
  const dot=(px,pz,c,r=4,stroke='#fff')=>{x.fillStyle=c;x.beginPath();x.arc(P(px),P(pz),r,0,7);x.fill();x.lineWidth=1.5;x.strokeStyle=stroke;x.stroke()};
  zone.relics.forEach(g=>{if(g.visible&&zone.relicRoot.visible){x.fillStyle='#ffd34a';x.save();x.translate(P(g.position.x),P(g.position.z));x.rotate(Math.PI/4);x.fillRect(-3.5,-3.5,7,7);x.restore()}});
  for(const it of zone.items||[])if(Quest.itemActive(it.def))dot(it.def.x,it.def.z,'#ffffff',3,'#c08020');
  for(const c of zone.chests)if(!Quest.chestOpen(c.def.id))dot(c.def.x,c.def.z,c.def.gold?'#ffe28a':'#c8803a',3.5,'#3a2010');
  if(foe&&foe.visible)dot(foe.position.x,foe.position.z,'#ff5a6a',5);
  for(const n of zone.npcs){const m=Quest.markerFor(n.id);dot(n.pos.x,n.pos.z,m?'#ffd34a':'#9fe8ff',m?4.5:3.2,'#163040');if(m){x.fillStyle='#2a1607';x.font='bold 8px sans-serif';x.textAlign='center';x.fillText(m,P(n.pos.x),P(n.pos.z)+3)}}
  // camera wedge and player arrow
  x.save();x.translate(P(hero.x),P(hero.z));
  x.rotate(-camYaw);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(0,0);x.arc(0,0,26,-Math.PI/2-.55,-Math.PI/2+.55);x.closePath();x.fill();x.restore();
  x.save();x.translate(P(hero.x),P(hero.z));x.rotate(-yaw+Math.PI);
  x.fillStyle='#ffef9a';x.strokeStyle='#3a2010';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(0,2.5);x.lineTo(-5,5);x.closePath();x.fill();x.stroke();x.restore();
  x.restore();
  x.strokeStyle='#e8c27a';x.lineWidth=3;x.beginPath();x.arc(84,84,82,0,7);x.stroke();
  x.fillStyle='#e8c27a';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText('N',84,13);
 }
 return {exploreHtml,trackerHtml,dialogHtml,refresh,minimap};
})();
