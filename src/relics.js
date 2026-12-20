// Word crystals. Pickups are saved as "stageId-index"; the index is the position in the zone's relic list
// (or the legacy valley's three spots), so existing saves keep working. Only append new spots.
const Relics=(()=>{
 const LEGACY=3;
 const total=stage=>ZONES[stage.id]?.relics.length||LEGACY;
 function update(zone,stage,pos,time,onPick){
  zone.relicRoot.visible=stageUnlocked(stage)&&!!S.words.length;
  if(!zone.relicRoot.visible)return;
  const keys=S.relics||[];
  zone.relics.forEach((gem,i)=>{
   const id=stage.id+'-'+i;
   gem.visible=!keys.includes(id);
   if(!gem.visible)return;
   gem.position.y=.78+.07*Math.sin(time*3+i);
   gem.rotation.y=time*1.6;
   if(!ui.sheet&&!ui.dialog&&Math.hypot(gem.position.x-pos.x,gem.position.z-pos.z)<.7){
    const pool=stagePool(stage),word=pool[(STAGES.indexOf(stage)*3+i)%pool.length];
    (S.relics??=[]).push(id);gem.visible=false;
    const leveled=grant(5,8);persist();
    const label=document.querySelector('.relics');if(label)label.textContent=count(stage);
    const header=document.querySelector('.world>.panel');if(header)header.outerHTML=headerHtml();
    const note=document.querySelector('.found');
    if(note){note.hidden=false;note.innerHTML='<b>'+esc(word.word)+'</b>　'+esc(word.meaning)+'<small>✦ 經驗 +5　金幣 +8'+(leveled?'　🎉 升級！':'')+'</small>';
     clearTimeout(note.timer);note.timer=setTimeout(()=>note.hidden=true,4300)}
    speak(word.word,.85);
    onPick?.(gem.position.clone(),word);
    Quest.check();
   }
  });
 }
 function count(stage){
  const n=total(stage);
  return '◆ 單字水晶　'+Array.from({length:n},(_,i)=>i).filter(i=>S.relics?.includes(stage.id+'-'+i)).length+' / '+n;
 }
 return {update,count,total,ids:()=>STAGES.flatMap(s=>Array.from({length:total(s)},(_,i)=>({id:s.id+'-'+i})))};
})();
