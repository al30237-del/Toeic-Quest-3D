// 3D world controller: renderer, camera, exploration input, NPCs and followers, battle choreography,
// HUD refresh and adaptive quality. Scenes come from Zones; characters from Rig and Creatures.
const World=(()=>{
 const T=THREE,keys=new Set(),ray=new T.Raycaster(),UP=new T.Vector3(0,1,0),plane=new T.Plane(UP,0);
 let renderer,camera,host,mode,zone,hero,heroKey,foe,foeKey,bunny,frame,last=0,time=0,disabled=false;
 let pos=new T.Vector3(0,0,8),yaw=Math.PI,camYaw=0,camYawT=0,camDist=0,camPitch=.52,route=[],pending=null,autoRun=false,lookT=new T.Vector3();
 const stick={x:0,y:0,id:null,cx:0,cy:0};
 const ptr=new Map();let drag=null,pinch=0;
 const fight={b:null,fb:null,armed:false,energy:0,hp:0,phase:null,shake:0,lunge:0,lungeT:0,foeDead:false};
 const Q={ratio:1.75,slow:0,acc:0,n:0,shadows:true,checked:0};
 const portraits={},portraitQ=[];
 let stepAcc=0,hudT=0,interactTarget=null,waveCD=0,lastMode=null;
 const goal=()=>{
  const list=STAGES.filter(t=>(t.chapter||1)===ui.chapter);
  return list.find(t=>t.id===ui.area)||list.find(t=>!S.clears[t.id])||list.at(-1)
 };
 function init(){
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=T.SRGBColorSpace;
  camera=new T.PerspectiveCamera(45,1,.1,260);
  const el=renderer.domElement;
  el.addEventListener('pointerdown',e=>{
   ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);drag=null;return}
   drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,id:e.pointerId};
   try{el.setPointerCapture(e.pointerId)}catch{}
  });
  el.addEventListener('pointermove',e=>{
   if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)camDist=T.MathUtils.clamp(camDist*pinch/d,5.5,19);pinch=d;return}
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>9)drag.moved=true;
   if(drag.moved&&(mode==='play'||mode==='showcase')){camYawT-=dx*.009;camYaw=camYawT;camPitch=T.MathUtils.clamp(camPitch+dy*.004,.28,1.1)}
   drag.x=e.clientX;drag.y=e.clientY;
  });
  const up=e=>{
   const d=drag;ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;
   if(d&&d.id===e.pointerId){drag=null;if(!d.moved)tap(e)}
  };
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=null});
  el.addEventListener('wheel',e=>{if(mode!=='play')return;e.preventDefault();camDist=T.MathUtils.clamp(camDist*(1+e.deltaY*.0012),5.5,19)},{passive:false});
  Quest.onNotice=notice;
 }
 // ---------- input ----------
 function rayAt(e){const r=host.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);return ray.ray}
 function tap(e){
  if(mode!=='play'||ui.sheet||!host)return;
  if(ui.dialog){Quest.next();refreshHud();return}
  const r=rayAt(e),hitNear=(p,y,rad)=>r.distanceToPoint(new T.Vector3(p.x,y,p.z))<rad;
  for(const n of zone.npcs)if(!n.follow&&hitNear(n.pos,.9,.75))return goTo(n.pos,{type:'npc',n},1.3);
  for(const it of zone.items||[])if(Quest.itemActive(it.def)&&hitNear(it.group.position,.55,.6))return goTo(it.group.position,{type:'item',it},1);
  for(const c of zone.chests)if(!Quest.chestOpen(c.def.id)&&hitNear(c.group.position,.4,.65))return goTo(c.group.position,{type:'chest',c},1.1);
  const gem=zone.relicRoot.visible&&zone.relics.find(g=>g.visible&&r.distanceToPoint(g.position)<.6);
  if(gem)return goTo(gem.position,null,0);
  if(foe&&hitNear(foe.root.position,.7,1.1))return goTo(zone.approach,null,0);
  const p=r.intersectPlane(plane,new T.Vector3());
  if(p){goTo(p,null,0);Fx.ring(p,'#ffffff',.55,.45,.04,.18)}
 }
 function goTo(p,act,stopAt){
  const dest=p.clone();dest.y=0;
  if(stopAt){const d=dest.clone().sub(pos);d.y=0;const len=d.length();if(len>stopAt)dest.copy(pos).addScaledVector(d.normalize(),len-stopAt);else dest.copy(pos)}
  route=zone.path(pos,dest);pending=act;autoRun=false;
 }
 function nearGate(){return foe&&(pos.distanceTo(foe.root.position)<2.6||pos.distanceTo(zone.gate.pos)<3.3)}
 function nearest(){
  let best=null,bd=2.3;
  let bs=9;const tryIt=(p,it,r=2.3,w=1)=>{const d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<r&&d*w<bs){bs=d*w;best=it}};
  for(const n of zone.npcs)if(!n.follow)tryIt(n.pos,{type:'npc',n,label:'對話：'+n.def.name},2.3,n.def.creature&&!Quest.markerFor(n.id)?1.8:1);
  for(const c of zone.chests)if(!Quest.chestOpen(c.def.id))tryIt(c.group.position,{type:'chest',c,label:c.def.gold?'打開黃金寶箱':'打開寶箱'},1.9);
  for(const it of zone.items||[])if(Quest.itemActive(it.def))tryIt(it.def,{type:'item',it,label:'撿起：'+it.def.name},1.9,.6);
  for(const o of zone.Z.props||[]){if(o.t==='board')tryIt({x:o.x,z:o.z},{type:'board',label:'查看告示板'},2.2);if(o.t==='dummy')tryIt({x:o.x,z:o.z},{type:'dummy',p:o,label:'練習攻擊'},2)}
  return best;
 }
 function act(it){
  if(!it)return;
  route=[];pending=null;keys.clear();
  if(it.type==='npc'){faceTo(it.n.pos);it.n.char.root.rotation.y=Math.atan2(pos.x-it.n.pos.x,pos.z-it.n.pos.z);Quest.talk(it.n.id);queuePortrait(it.n.id);refreshHud()}
  else if(it.type==='chest'){
   faceTo(it.c.group.position);hero.anim.play('pickup');
   if(Quest.openChest(it.c.def)){it.c.openT=time;Sound.fx('chest');setTimeout(()=>{Fx.coins(it.c.group.position.clone().add(new T.Vector3(0,.7,0)),22);Fx.beam(it.c.group.position,'#ffe28a',4,1.4,.5);Sound.fx('coin')},350);refreshHud()}
  }
  else if(it.type==='item'){faceTo(it.it.def);hero.anim.play('pickup');if(Quest.collect(it.it.def)){const p=it.it.group.position.clone();Fx.burst(p,'#fff1a0',26,2.2);Fx.ring(p.clone().setY(0),'#ffe28a',1.2,.5);Sound.fx('pickup')}refreshHud()}
  else if(it.type==='board'){Quest.board();Sound.fx('open');refreshHud()}
  else if(it.type==='dummy'){const p=new T.Vector3(it.p.x,1.2,it.p.z);faceTo(p);attackFx(p,()=>{Fx.hitSpark(p,'#ffd97a',Math.random()<.3);Sound.fx('hit')})}
 }
 function faceTo(p){yaw=Math.atan2(p.x-pos.x,p.z-pos.z)}
 function interact(){
  if(mode!=='play'||ui.sheet||!host?.isConnected)return;
  if(ui.dialog){Quest.next();refreshHud();return}
  if(nearGate()){keys.clear();route=[];ui.sheet=goal();render();return}
  const it=nearest();
  if(it)return act(it);
  route=zone.path(pos,zone.approach);pending=null;autoRun=true;
 }
 function control(action){
  if(action==='camera'){camYawT+=Math.PI/4;Sound.fx('ui')}
  if(action==='homecam'){camYawT=camYaw=0;pos.copy(zone?.spawn||new T.Vector3(0,0,8));route=[];pending=null;yaw=Math.PI}
  if(action==='gate')interact();
  if(action==='interact'){const it=interactTarget;if(it)act(it);else interact()}
  if(action==='sound'){const m=Sound.toggle();const b=document.querySelector('[data-act=sound]');if(b)b.textContent=m?'🔇':'🔊'}
 }
 window.addEventListener('keydown',e=>{
  if(mode!=='play'||ui.sheet||!host?.isConnected||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.target?.matches?.('input,textarea,select'))return;
  const k=e.key.toLowerCase();
  if(ui.dialog){if(k==='e'||k===' '||k==='enter'){e.preventDefault();if(!ui.dialog.quiz||ui.dialog.quiz.result){Quest.next();refreshHud()}}if(k==='escape'){ui.dialog=null;refreshHud()}return}
  if(k==='e'||k===' '){if(k===' ')e.preventDefault();if(k==='e'||interactTarget)interact()}
  if(k==='shift')keys.add('shift');
  if(['a','d','w','s','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);route=[];pending=null;autoRun=false}
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>keys.clear());
 function bindStick(){
  const s=host?.querySelector('.stick');if(!s||s.bound)return;s.bound=true;
  const knob=s.firstElementChild,move=e=>{const dx=e.clientX-stick.cx,dy=e.clientY-stick.cy,l=Math.min(44,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);stick.x=Math.cos(a)*l/44;stick.y=Math.sin(a)*l/44;knob.style.transform=`translate(${stick.x*34}px,${stick.y*34}px)`};
  s.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const r=s.getBoundingClientRect();stick.cx=r.left+r.width/2;stick.cy=r.top+r.height/2;stick.id=e.pointerId;try{s.setPointerCapture(e.pointerId)}catch{};move(e);route=[];pending=null;autoRun=false});
  s.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)move(e)});
  const end=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;knob.style.transform=''};
  s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end);
 }
 // ---------- characters ----------
 function heroLook(id){return {...Rig.HERO_LOOKS[id],id}}
 function ensureHero(id){
  const eq=mode==='lobby'?{}:S.profile.eq,key=id+JSON.stringify(eq);
  if(heroKey!==key){
   const keep=hero?.root.parent;hero?.root.removeFromParent();
   if(!hero||hero.look.id!==id)hero=Rig.make(heroLook(id));
   Rig.equip(hero,{weapon:eq.weapon,armor:eq.armor,accessory:eq.accessory});heroKey=key;
   bunny?.root.removeFromParent();bunny=id==='archer'?Rig.bunny():null;
   if(bunny)bunny.root.position.copy(pos).add(new T.Vector3(.8,0,.6));
  }
 }
 function ensureFoe(stage){
  if(foeKey!==stage.id){foe?.root.removeFromParent();foe=Creatures.make(stage);foeKey=stage.id;foe.root.scale.setScalar(stage.boss?1.25:1)}
 }
 function setFollower(id,prev){
  for(const n of zone?.npcs||[]){
   if(n.id===id){n.follow=true}
   else if(n.id===prev||(!id&&n.follow)){n.follow=false;const p=NPCS.pipi.pos;n.home.set(p[0]+1.1,0,p[1]+.6);n.pos.copy(n.home)}
  }
  refreshHud();
 }
 function syncFollowers(){
  const f=S.world?.follow;
  for(const n of zone.npcs){n.follow=n.id===f;if(n.id==='mochi'&&Quest.state('pipi')?.d&&!n.follow){const p=NPCS.pipi.pos;n.home.set(p[0]+1.1,0,p[1]+.6)}}
 }
 // ---------- mount ----------
 function mount(){
  const next=document.getElementById('viewport');
  if(!next){cancelAnimationFrame(frame);host=null;keys.clear();route=[];return}
  if(disabled){next.insertAdjacentHTML('beforeend','<span class="no3d">平面模式</span>');return}
  try{if(!renderer)init()}catch(err){disabled=true;next.insertAdjacentHTML('beforeend','<span class="no3d">此環境不支援 WebGL，已切換平面模式</span>');return}
  const m=ui.battle?'fight':!S.profile.characterId?'lobby':next.classList.contains('showcase')?'showcase':'play';
  const stage=ui.battle?.stage||goal();
  const z=Zones.get(stage.id);
  const sceneChanged=zone!==z;
  if(mode!==m){keys.clear();route=[];pending=null;if(m==='play'&&mode!=='fight'){camYawT=camYaw=0;if(mode==='lobby'||!mode)pos.copy(z.spawn),yaw=Math.PI}}
  if(sceneChanged){
   if(zone)Fx.clearEmitters(zone);
   zone=z;Fx.attach(zone.scene);for(const e of zone.emitters||[])Fx.emitter({...e,owner:zone});
   if(m==='play')pos.copy(zone.spawn),yaw=Math.PI;
   for(const k in portraits)delete portraits[k];
  }
  lastMode=mode;mode=m;host=next;host.querySelector('svg')?.remove();
  host.prepend(renderer.domElement);
  ensureHero(mode==='lobby'?previewHero:S.profile.characterId);
  ensureFoe(stage);
  if(hero.root.parent!==zone.scene)zone.scene.add(hero.root);
  if(bunny&&bunny.root.parent!==zone.scene)zone.scene.add(bunny.root);
  if(foe.root.parent!==zone.scene)zone.scene.add(foe.root);
  syncFollowers();
  hero.setCombat(mode==='fight');
  if(mode==='fight'&&fight.b!==ui.battle)startFight();
  if(mode!=='fight'&&fight.b){fight.b=null;hero.anim.stop();foe.play('idle')}
  if(mode==='play'&&lastMode!=='play')Quest.check();
  Sound.play(mode==='fight'?'battle':zone.Z.music||'field');
  bindStick();
  const sb=host.querySelector('[data-act=sound]');if(sb)sb.textContent=Sound.muted?'🔇':'🔊';
  cancelAnimationFrame(frame);last=performance.now();draw(last);
 }
 function startFight(){
  const b=ui.battle;Object.assign(fight,{b,fb:b.feedback,armed:b.armed,energy:b.energy,hp:b.playerHp,phase:b.phase,shake:0,lunge:0,foeDead:false});
  hero.anim.stop();foe.play('spawn');setTimeout(()=>Sound.fx('roar'),250);
 }
 // ---------- battle choreography ----------
 function foeCenter(){return foe.root.position.clone().add(new T.Vector3(0,(foe.height||1.2)*.55*foe.root.scale.y,0))}
 function heroCenter(){return hero.root.position.clone().add(new T.Vector3(0,1,0))}
 function attackFx(target,onHit,power=1){
  const style=hero.style,glow=hero.glow||'#9ffcff';
  if(style==='slash'){
   hero.anim.play('attack_slash',{at:.36,event:()=>{Sound.fx('slash');const p=target.clone();Fx.slash(p,yaw,glow,.3,1.1*power);onHit()}});fight.lungeT=time;
  }else if(style==='shoot'){
   hero.anim.play('attack_shoot',{at:.48,event:()=>{Sound.fx('shoot');const from=hero.weaponTip?hero.weaponTip.getWorldPosition(new T.Vector3()):heroCenter();Fx.shoot(from,target,{kind:'arrow',color:glow,dur:.22,onHit})}});
  }else{
   hero.anim.play('attack_cast',{at:.42,event:()=>{Sound.fx('cast');const from=hero.weaponTip?hero.weaponTip.getWorldPosition(new T.Vector3()):heroCenter();Fx.burst(from,glow,10,1.2);Fx.shoot(from,target,{kind:power>1?'star':'orb',color:glow,dur:.32,onHit})}});
  }
 }
 function battleWatch(){
  const b=ui.battle;if(!b||fight.b!==b)return;
  // skill activation
  if(b.armed&&!fight.armed){skillFx(false)}
  if(!b.armed&&fight.energy===3&&b.energy===0&&b.playerHp>fight.hp){skillFx(true)}
  fight.armed=b.armed;fight.energy=b.energy;
  if(b.feedback&&b.feedback!==fight.fb){
   const f=b.feedback,dead=b.monsterHp<=0,lost=b.playerHp<=0,skill=!!(f.note&&f.note.includes(character().skill.name+' 發動'));
   if(f.correct){
    Sound.fx('correct');
    attackFx(foeCenter(),()=>{
     foe.play(dead?'die':'hit');Fx.hitSpark(foeCenter(),f.crit?'#ffdf6a':hero.glow||'#ffd97a',f.crit||skill);Sound.fx(f.crit||skill?'crit':'hit');fight.shake=f.crit||skill?.35:.18;
     if(skill)skillImpact();
     if(dead){setTimeout(()=>{Fx.burst(foeCenter(),'#ffffff',50,4);Fx.coins(foe.root.position.clone().add(new T.Vector3(0,.6,0)),26);Sound.fx('coin')},700);fight.foeDead=true}
    },skill?1.6:1);
   }else{
    Sound.fx('wrong');
    setTimeout(()=>{foe.play('attack');setTimeout(()=>{
     hero.anim.play(lost?'defeat':'hit',{face:'hurt'});Sound.fx('hurt');fight.shake=.25;
     Fx.hitSpark(heroCenter(),'#ff6a6a',false);
    },330)},150);
   }
   fight.fb=b.feedback;
  }
  if(b.phase!==fight.phase){
   if(b.phase==='victory'){hero.anim.play('victory',{face:'happy'});Sound.fx('victory');Fx.coins(heroCenter().add(new T.Vector3(0,.8,0)),30);Fx.ring(hero.root.position,'#ffe28a',2.4,.9);foe.root.visible=false}
   if(b.phase==='defeat'){hero.anim.play('defeat',{face:'hurt'});Sound.fx('defeat');foe.play('happy')}
   if(b.phase==='question'&&fight.phase!=='question'&&!hero.anim.action?.startsWith('attack'))hero.anim.stop();
   fight.phase=b.phase;
  }
  fight.hp=b.playerHp;
 }
 function skillFx(heal){
  const c=character(),p=hero.root.position.clone(),glow=hero.glow;
  hero.anim.play('skill',{face:'happy'});Sound.fx(heal?'heal':'skill');
  Fx.circle(p,c.id==='mage'?'#c8a8ff':c.id==='knight'?'#9dffb0':'#ffd08a',1.6,1.6);
  if(heal)Fx.heal(p,'#9dffb0');
  else{Fx.beam(p,glow,4,1.2,.7);for(let i=0;i<4;i++)setTimeout(()=>Fx.emit({pos:p.clone().add(new T.Vector3(0,1,0)),count:20,ring:.8,vel:[0,2.2,0],vs:.3,life:1,size:.18,size2:.02,color:'#ffffff',color2:glow,additive:true}),i*150)}
 }
 function skillImpact(){
  const c=character().id,f=foeCenter();
  if(c==='mage'){for(let i=0;i<6;i++)setTimeout(()=>{const s=f.clone().add(new T.Vector3((Math.random()-.5)*2,5,(Math.random()-.5)*1.5));Fx.shoot(s,f.clone().add(new T.Vector3((Math.random()-.5)*.6,-.3,0)),{kind:'star',color:'#d9c2ff',dur:.28,onHit:p=>Fx.burst(p,'#d9c2ff',14,2)})},i*90)}
  else if(c==='archer'){Fx.ring(f,'#ffe0a0',2.6,.5,-f.y+.05,.15);Fx.emit({pos:f,count:40,spread:.1,vel:[0,0,0],vs:0,radial:5,life:.5,size:.2,size2:.02,color:'#fff4d0',color2:'#ffb05a',additive:true})}
  else{Fx.ring(f,'#bfe6ff',2.2,.5,-f.y+.05,.2)}
 }
 // ---------- portraits for dialogue ----------
 function queuePortrait(id){if(!portraits[id]&&!portraitQ.includes(id))portraitQ.push(id)}
 function capturePortrait(id){
  const n=zone.npcs.find(x=>x.id===id);if(!n)return;
  const pc=new T.PerspectiveCamera(30,camera.aspect,.1,60),h=(n.char.height||1.7)*(n.char.critter?.9:.78),fw=new T.Vector3(Math.sin(n.char.root.rotation.y),0,Math.cos(n.char.root.rotation.y));
  const target=n.pos.clone().add(new T.Vector3(0,h,0));pc.position.copy(target).addScaledVector(fw,n.char.critter?1.4:2.1).add(new T.Vector3(0,.12,0));pc.lookAt(target);
  n.label.visible=n.mark.visible=false;hero.root.visible=false;if(bunny)bunny.root.visible=false;
  renderer.render(zone.scene,pc);hero.root.visible=true;if(bunny)bunny.root.visible=true;
  const src=renderer.domElement,s=Math.min(src.width,src.height),c=document.createElement('canvas');c.width=c.height=160;
  c.getContext('2d').drawImage(src,(src.width-s)/2,(src.height-s)/2,s,s,0,0,160,160);
  try{portraits[id]=c.toDataURL('image/jpeg',.85)}catch{portraits[id]=''}
  if(ui.dialog?.npc===id)Hud.refresh();
 }
 // ---------- notices ----------
 function notice(text,big){
  const note=host?.isConnected&&host.querySelector('.found');
  if(!note||mode!=='play'){ui.toast=text.split('\n')[0];clearTimeout(toastTimer);toastTimer=setTimeout(()=>{ui.toast=null;document.querySelector('.toast')?.remove()},3400);return}
  note.hidden=false;note.innerHTML=text.split('\n').map((l,i)=>i?'<small>'+esc(l)+'</small>':'<b>'+esc(l)+'</b>').join('');
  clearTimeout(note.timer);note.timer=setTimeout(()=>note.hidden=true,big?6500:4200);
 }
 function refreshHud(){
  if(!host?.isConnected)return;Hud.refresh();
  const header=document.querySelector('.world>.panel');if(header)header.outerHTML=headerHtml();
 }
 // ---------- frame ----------
 function quality(dt){
  Q.acc+=dt;Q.n++;
  if(Q.acc>1.2){const avg=Q.acc/Q.n;Q.acc=0;Q.n=0;Q.checked++;
   if(avg>.18&&(Q.ratio>.75||Q.shadows)){Q.ratio=.75;if(Q.shadows){Q.shadows=false;renderer.shadowMap.enabled=false;zone.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
   else if(avg>.045&&Q.ratio>.75){Q.ratio=Math.max(.75,Q.ratio-.25)}
   else if(avg>.06&&Q.shadows&&Q.checked>3){Q.shadows=false;renderer.shadowMap.enabled=false;zone.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
   else if(avg<.022&&Q.ratio<1.75&&Q.checked%4===0)Q.ratio=Math.min(1.75,Q.ratio+.25);
  }
 }
 function draw(now){
  if(!host?.isConnected)return;
  const rawDt=Math.max(0,(now-last)/1000),dt=Math.min(rawDt,.1);last=now;time+=dt;
  const w=host.clientWidth,h=host.clientHeight;
  if(w*h===0){frame=requestAnimationFrame(draw);return}
  quality(rawDt);
  const ratio=Math.min(devicePixelRatio||1,Q.ratio,Math.sqrt(2300000/(w*h)));
  if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio)){
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  const stage=ui.battle?.stage||goal();
  let speed=0;
  if(mode==='play'){
   const held=(a,b)=>Number(keys.has(a)||keys.has(b));
   const v=new T.Vector3(held('d','arrowright')-held('a','arrowleft')+stick.x,0,held('s','arrowdown')-held('w','arrowup')+stick.y);
   const manual=v.lengthSq()>.01;
   let run=keys.has('shift')||autoRun,mag=manual?Math.min(1,v.length()):1;
   if(manual)v.applyAxisAngle(UP,camYaw);
   else if(route.length){v.subVectors(route[0],pos);v.y=0;if(v.length()<.18){route.shift();if(!route.length){v.set(0,0,0);autoRun=false;const p=pending;pending=null;if(p)act(p)}}}
   if(ui.dialog||ui.sheet)v.set(0,0,0);
   if(v.lengthSq()>1e-4){
    speed=(run?5.4:3.7)*mag;
    const want=Math.atan2(v.x,v.z);let d=want-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*14);
    pos.addScaledVector(v.normalize(),Math.min(speed*dt,route.length&&!manual?pos.distanceTo(route[0])+.01:99));
    zone.collide(pos,.32);
    stepAcc+=speed*dt;if(stepAcc>1.05){stepAcc=0;Sound.fx('step');Fx.emit({pos:pos.clone().add(new T.Vector3(0,.05,0)),count:3,spread:.12,vel:[0,.4,0],vs:.25,life:.5,size:.16,size2:.35,color:'#e8dcc4',color2:'#cbbfa8',additive:false,drag:2})}
   }
   pos.y=zone.groundY(pos.x,pos.z);
   hero.root.position.copy(pos);hero.root.rotation.y=yaw;
   // foe waits at the gate
   foe.root.visible=true;foe.root.position.copy(zone.foePos);foe.root.rotation.y=Math.atan2(pos.x-zone.foePos.x,pos.z-zone.foePos.z)*.6;
   // camera
   camYaw+=(Math.atan2(Math.sin(camYawT-camYaw),Math.cos(camYawT-camYaw)))*Math.min(1,dt*6);
   const portrait=w/h<.9;
   if(!camDist)camDist=zone.legacy?8:portrait?13:10.5;
   let tgt=pos.clone().add(new T.Vector3(-Math.sin(camYaw)*1.6,1.05,-Math.cos(camYaw)*1.6)),dist=camDist,pitch=camPitch;
   if(ui.dialog){const n=zone.npcs.find(x=>x.id===ui.dialog.npc);if(n){tgt.lerp(n.pos.clone().add(new T.Vector3(0,1.1,0)),.5);dist=Math.min(dist,portrait?8:6.5);pitch=.38}}
   if(zone.legacy){tgt=new T.Vector3(pos.x*.7,.95,pos.z*.69-.55);dist=portrait?Math.min(14,8.45/(w/h)):7.4;pitch=.66}
   lookT.lerp(tgt,Math.min(1,dt*8));if(lookT.lengthSq()===0)lookT.copy(tgt);
   const cp=lookT.clone().add(new T.Vector3(Math.sin(camYaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(camYaw)*Math.cos(pitch)*dist));
   if(zone.occluder){const dv=cp.clone().sub(lookT),full=dv.length();dv.divideScalar(full);
    for(let s=.9;s<full;s+=.3){if(zone.occluder(lookT.x+dv.x*s,lookT.y+dv.y*s,lookT.z+dv.z*s)){cp.copy(lookT).addScaledVector(dv,Math.max(2.4,s-.45));break}}}
   camera.position.lerp(cp,Math.min(1,dt*7));if(camera.position.distanceTo(cp)>25)camera.position.copy(cp);
   camera.lookAt(lookT);
   // interactions
   const near=nearGate();
   const gateBtn=host.querySelector('[data-act=gate]');if(gateBtn)gateBtn.hidden=!near||!!ui.dialog;
   interactTarget=near||ui.dialog?null:nearest();
   const ib=host.querySelector('[data-act=interact]');
   if(ib){ib.hidden=!interactTarget;if(interactTarget){const s=ib.querySelector('span');if(s.textContent!==interactTarget.label)s.textContent=interactTarget.label}}
   Relics.update(zone,stage,pos,time,(p,word)=>{hero.anim.play('pickup');Fx.burst(p,'#ffe195',30,2.6);Fx.ring(p.clone().setY(0),'#ffd36b',1.4,.6);Sound.fx('pickup')});
   updateNpcs(dt);
   hudT-=dt;if(hudT<0){hudT=.1;Hud.minimap(zone,pos,yaw,camYaw,foe.root)}
   // ambience
   let water=0;for(const s of zone.ctx.sounds.water){const d=s.y<-1.5?Math.abs(s.x-pos.x):s.y<0?Math.abs(s.z-pos.z):s.distanceTo(pos);water=Math.max(water,1-Math.min(1,d/12))}
   Sound.setAmbient({water,birds:zone.Z.ambience?.birds??.5,wind:zone.Z.ambience?.wind??.3});
  }else if(mode==='lobby'||mode==='showcase'){
   const base=zone.legacy?new T.Vector3(-.47,0,1.42):zone.spawn.clone().add(new T.Vector3(0,0,-3.2));
   hero.root.position.copy(base);
   if(mode==='lobby'){hero.root.rotation.y=.26;foe.root.visible=true;foe.root.position.copy(base).add(new T.Vector3(1.55,0,-.55));foe.root.rotation.y=-.42;
    camera.position.copy(base).add(new T.Vector3(Math.sin(time*.21)*.65+1.0,1.48,4.45+Math.max(0,1-camera.aspect)*2.5));camera.lookAt(base.clone().add(new T.Vector3(.5,1.02,0)))}
   else{hero.root.rotation.y=Math.sin(time*.4)*.55+camYaw*0;foe.root.visible=false;
    camera.position.copy(base).add(new T.Vector3(Math.sin(-camYaw)*3.05,1.22,Math.cos(-camYaw)*3.05));camera.lookAt(base.clone().add(new T.Vector3(0,.98,0)))}
   if(!hero.anim.loop&&Math.random()<.002)hero.anim.play('wave'),setTimeout(()=>hero.anim.stop(),1800);
   updateNpcs(dt,true);
  }else if(mode==='fight'){
   battleWatch();
   const A=zone.arena;
   const hp=new T.Vector3(A.hero[0],0,A.hero[1]),fp=new T.Vector3(A.foe[0],0,A.foe[1]);
   foe.root.visible=!(ui.battle.phase==='victory');
   const dir=fp.clone().sub(hp);dir.y=0;const len=dir.length();dir.normalize();
   // lunge for melee
   let lunge=0;if(hero.anim.action==='attack_slash'){const k=(time-fight.lungeT)/.75;lunge=k<.3?k/.3:k<.6?1:Math.max(0,1-(k-.6)/.4);lunge*=len*.55}
   const side=new T.Vector3(-dir.z,0,dir.x);if(side.z<0)side.negate();
   const hf=dir.clone().multiplyScalar(.8).addScaledVector(side,.5),ff=dir.clone().multiplyScalar(-.8).addScaledVector(side,.5);
   hero.root.position.copy(hp).addScaledVector(dir,lunge);yaw=Math.atan2(hf.x,hf.z);hero.root.rotation.y=yaw;
   foe.root.position.copy(fp);foe.root.rotation.y=Math.atan2(ff.x,ff.z);
   if(A.legacy){camera.position.set(0,2.08,4.92+Math.max(0,2.05-camera.aspect)*1.57);camera.lookAt(0,1.18,1)}
   else{
    const mid=hp.clone().add(fp).multiplyScalar(.5);let perp=new T.Vector3(-dir.z,0,dir.x);if(perp.z<0)perp.negate();
    const dist=5.3+Math.max(0,1.9-camera.aspect)*2.4;
    camera.position.copy(mid).addScaledVector(perp,dist).add(new T.Vector3(0,1.75,0)).addScaledVector(dir,-.4);camera.lookAt(mid.clone().add(new T.Vector3(0,.95,0)));
   }
   if(fight.shake>0){fight.shake=Math.max(0,fight.shake-dt);const s=fight.shake*.25;camera.position.add(new T.Vector3((Math.random()-.5)*s,(Math.random()-.5)*s,0))}
   if(bunny)bunny.root.visible=true;
   updateNpcs(dt,true);
  }
  // companions
  if(bunny){
   const behind=hero.root.position.clone().add(new T.Vector3(Math.sin(hero.root.rotation.y+2.3)*.9,0,Math.cos(hero.root.rotation.y+2.3)*.9));
   const d=behind.clone().sub(bunny.root.position);d.y=0;const dl=d.length();
   if(dl>.15){bunny.root.position.addScaledVector(d.normalize(),Math.min(dl,dt*(dl>2?6:3.5)));bunny.root.rotation.y=Math.atan2(d.x,d.z)}
   if(dl>3.5)bunny.root.position.copy(behind);
   const hop=dl>.2?Math.abs(Math.sin(time*11)):Math.abs(Math.sin(time*2.5))*.3;bunny.root.position.y=hero.root.position.y+hop*.18;
   bunny.ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.1+.15*Math.sin(time*6+i)));
  }
  hero.anim.update(dt,speed);
  foe.update(dt);
  zone.update(time,dt,mode==='play'?pos:hero.root.position);
  for(const it of zone.items||[]){const on=Quest.itemActive(it.def);it.group.visible=it.halo.visible=on;if(on){it.group.position.y=.55+.08*Math.sin(time*2.5+it.def.x);it.group.rotation.y=time*.8;it.halo.position.y=it.group.position.y}}
  // chests
  for(const c of zone.chests){const open=Quest.chestOpen(c.def.id);const k=c.openT>0?Math.min(1,(time-c.openT)/.6):open?1:0;c.lid.rotation.x=-k*1.9;c.glow.material.opacity=open?Math.max(0,.9-(time-c.openT)*.4)*(c.openT>0?1:0):(c.def.gold?.55:.25)+.1*Math.sin(time*3)}
  Fx.update(dt,camera,h*ratio);
  if(portraitQ.length&&mode==='play')capturePortrait(portraitQ.shift());
  renderer.render(zone.scene,camera);
  frame=requestAnimationFrame(draw);
 }
 function updateNpcs(dt,still){
  waveCD-=dt;
  for(const n of zone.npcs){
   const c=n.char;let sp=0;
   const toHero=hero.root.position.clone().sub(n.pos);toHero.y=0;const dh=toHero.length();
   if(n.follow&&!still){
    const behind=hero.root.position.clone().add(new T.Vector3(Math.sin(yaw+Math.PI)*1.1,0,Math.cos(yaw+Math.PI)*1.1));
    const d=behind.sub(n.pos);d.y=0;const dl=d.length();
    if(dl>.3){sp=Math.min(dl*3,5);n.pos.addScaledVector(d.normalize(),sp*dt);c.root.rotation.y=Math.atan2(d.x,d.z)}
    if(dl>5)n.pos.copy(hero.root.position).add(new T.Vector3(.8,0,.8));
   }else if(ui.dialog?.npc===n.id){
    turn(n,Math.atan2(toHero.x,toHero.z),dt*6);if(c.anim&&c.anim.loop!=='talk')c.anim.play('talk');
   }else{
    if(c.anim?.loop==='talk')c.anim.stop();
    if(dh<3.4&&mode==='play'){turn(n,Math.atan2(toHero.x,toHero.z),dt*3);n.target=null;
     if(!n.waved&&waveCD<0&&c.anim){n.waved=true;waveCD=4;c.anim.play('wave');setTimeout(()=>c.anim.loop==='wave'&&c.anim.stop(),1500)}}
    else{
     if(dh>6)n.waved=false;
     const wr=n.def.wander||0;
     if(wr>0){
      if(!n.target){n.wait-=dt;if(n.wait<0){const a=Math.random()*Math.PI*2,r=Math.random()*wr;n.target=n.home.clone().add(new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r));n.wait=2+Math.random()*4}}
      else{const d=n.target.clone().sub(n.pos);d.y=0;const dl=d.length();if(dl<.1)n.target=null;else{sp=c.critter?.9:1;n.pos.addScaledVector(d.normalize(),Math.min(dl,sp*dt));turn(n,Math.atan2(d.x,d.z),dt*5)}}
     }else{if(n.pos.distanceTo(n.home)>.05){const d=n.home.clone().sub(n.pos);n.pos.addScaledVector(d.normalize(),Math.min(d.length(),dt))}turn(n,n.face,dt*2)}
    }
   }
   if(c.anim)c.anim.update(dt,sp);
   else if(c.critter){c.tail.rotation.z=Math.sin(time*(sp?8:3))*.5;c.root.position.y=sp?Math.abs(Math.sin(time*12))*.05:0}
   const m=Quest.markerFor(n.id);n.mark.visible=!!m&&mode==='play';
   if(m){const tex=Tex.marker(m,m==='?'?'#8ff0ff':'#ffd34a');if(n.mark.material.map!==tex){n.mark.material.map=tex;n.mark.material.needsUpdate=true}n.mark.position.y=(c.height||1.8)+1.05+Math.sin(time*3)*.08}
   n.label.visible=mode==='play'&&dh<9;
  }
 }
 function turn(n,a,k){let d=a-n.char.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.char.root.rotation.y+=d*Math.min(1,k)}
 // Small hooks for automated tests and future tools (teleport, state snapshot, fps).
 let fpsN=0,fpsT=0;
 return {mount,goal,control,refreshHud,follow:setFollower,portrait:id=>portraits[id],notice,get zone(){return zone},
  teleport(x,z){pos.set(x,0,z);route=[];pending=null;zone?.collide(pos);if(mode==='play'&&zone&&hero){hero.root.position.copy(pos);Relics.update(zone,goal(),pos,time)}},
  info:()=>({x:+pos.x.toFixed(2),z:+pos.z.toFixed(2),mode,near:interactTarget?.label||'',gate:!!(foe&&nearGate()),ratio:Q.ratio,shadows:Q.shadows,heroAction:hero?.anim.action||'',heroYaw:hero?+hero.root.rotation.y.toFixed(2):0,heroPos:hero?hero.root.position.toArray().map(v=>+v.toFixed(2)):0,cam:camera?camera.position.toArray().map(v=>+v.toFixed(2)):0,foeState:foe?.state||'',frames:time})};
})();
