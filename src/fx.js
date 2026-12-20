// Pooled GPU particles plus short-lived mesh effects (rings, beams, slashes, projectiles, magic circles).
const Fx=(()=>{
 const T=THREE,N=1800;
 let scene=null,px=600;
 function makePool(additive,tex){
  const g=new T.BufferGeometry();
  const pos=new Float32Array(N*3),col=new Float32Array(N*3),size=new Float32Array(N),alpha=new Float32Array(N),rot=new Float32Array(N);
  g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('color',new T.BufferAttribute(col,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('size',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage));
  g.setAttribute('alpha',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));
  g.setAttribute('rot',new T.BufferAttribute(rot,1).setUsage(T.DynamicDrawUsage));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
   uniforms:{map:{value:tex},px:{value:600}},
   vertexShader:`attribute float size,alpha,rot;attribute vec3 color;varying vec3 vc;varying float va,vr;uniform float px;
   void main(){vc=color;va=alpha;vr=rot;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*px/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform sampler2D map;varying vec3 vc;varying float va,vr;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vr),s=sin(vr);p=mat2(c,-s,s,c)*p+.5;vec4 t=texture2D(map,p);gl_FragColor=vec4(vc*t.rgb,t.a*va);if(gl_FragColor.a<.004)discard;
   #include <colorspace_fragment>
   }`});
  const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;
  const parts=[];for(let i=0;i<N;i++)parts.push({life:0});
  return {pts,parts,pos,col,size,alpha,rot,g,next:0};
 }
 let add=null,norm=null;
 const effects=[],emitters=[];
 function init(){if(add)return;add=makePool(true,Tex.glow());norm=makePool(false,Tex.smoke())}
 function attach(s){init();scene=s;s.add(add.pts);s.add(norm.pts);for(const e of effects)e.obj&&s.add(e.obj)}
 const tmp=new T.Color(),tmp2=new T.Color();
 // spawn particles. o: pos, count, spread, vel[x,y,z], vs (velocity spread), g (gravity), life, size, size2, color, color2, drag, additive, ring, spin
 function emit(o){
  init();const pool=o.additive===false?norm:add,n=o.count||10;
  tmp.set(o.color||'#ffffff');tmp2.set(o.color2||o.color||'#ffffff');
  for(let k=0;k<n;k++){
   const p=pool.parts[pool.next];pool.next=(pool.next+1)%N;
   const sp=o.spread??.1,a=Math.random()*Math.PI*2,r=o.ring?o.ring:0;
   p.x=o.pos.x+(r?Math.cos(a)*r:(Math.random()-.5)*2*sp);p.y=o.pos.y+(Math.random()-.5)*2*(o.spreadY??sp)*(r?.2:1);p.z=o.pos.z+(r?Math.sin(a)*r:(Math.random()-.5)*2*(o.spreadZ??sp));
   const v=o.vel||[0,1,0],vs=o.vs??1;
   p.vx=v[0]+(Math.random()-.5)*2*vs+(o.radial?Math.cos(a)*o.radial:0);p.vy=v[1]+(Math.random()-.5)*2*vs*(o.vsY??1);p.vz=v[2]+(Math.random()-.5)*2*vs+(o.radial?Math.sin(a)*o.radial:0);
   p.g=o.g??0;p.drag=o.drag??1.2;p.max=p.life=(o.life||1)*(.6+Math.random()*.6);
   p.s1=(o.size||.2)*(.7+Math.random()*.6);p.s2=o.size2??p.s1*.2;p.c1=tmp.clone();p.c2=tmp2.clone();p.rot=Math.random()*6;p.spin=(o.spin??0)*(Math.random()-.5);p.fade=o.fadeIn||0;p.wob=o.wobble||0;p.t=Math.random()*9;
  }
 }
 function stepPool(pool,dt){
  for(let i=0;i<N;i++){
   const p=pool.parts[i];
   if(p.life<=0){pool.alpha[i]=0;pool.size[i]=0;continue}
   p.life-=dt;const k=1-Math.max(0,p.life)/p.max;
   const d=Math.exp(-p.drag*dt);p.vx*=d;p.vz*=d;p.vy=p.vy*d-p.g*dt;
   p.t+=dt;p.x+=(p.vx+(p.wob?Math.sin(p.t*2.3)*p.wob:0))*dt;p.y+=p.vy*dt;p.z+=(p.vz+(p.wob?Math.cos(p.t*1.7)*p.wob:0))*dt;p.rot+=p.spin*dt;
   pool.pos[i*3]=p.x;pool.pos[i*3+1]=p.y;pool.pos[i*3+2]=p.z;
   tmp.copy(p.c1).lerp(p.c2,k);pool.col[i*3]=tmp.r;pool.col[i*3+1]=tmp.g;pool.col[i*3+2]=tmp.b;
   pool.size[i]=p.s1+(p.s2-p.s1)*k;pool.rot[i]=p.rot;
   pool.alpha[i]=Math.min(1,(1-k)*2.2)*(p.fade?Math.min(1,k/p.fade):1);
  }
  for(const a of ['position','color','size','alpha','rot'])pool.g.attributes[a].needsUpdate=true;
 }
 // continuous emitters registered by zones
 function emitter(o){const e={...o,acc:0};emitters.push(e);return e}
 function clearEmitters(owner){for(let i=emitters.length-1;i>=0;i--)if(emitters[i].owner===owner)emitters.splice(i,1)}
 // timed mesh effect helper
 function timed(obj,dur,fn,onEnd){scene&&obj&&scene.add(obj);const e={obj,t:0,dur,fn,onEnd};effects.push(e);return e}
 const basic=(c,o=1,side=T.FrontSide,map=null)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side,map});
 function ring(pos,color='#9ffcff',r=1.6,dur=.6,y=.05,thick=.08){
  const m=new T.Mesh(new T.RingGeometry(1-thick,1,48),basic(color,1,T.DoubleSide));m.rotation.x=-Math.PI/2;m.position.set(pos.x,pos.y+y,pos.z);
  timed(m,dur,(k)=>{m.scale.setScalar(.2+r*Math.sqrt(k));m.material.opacity=1-k});
 }
 function beam(pos,color='#fff2a0',h=5,dur=1.2,r=.45){
  const m=new T.Mesh(new T.CylinderGeometry(r,r*.7,h,20,1,true),basic(color,.5,T.DoubleSide,beamTex()));m.position.set(pos.x,pos.y+h/2,pos.z);
  timed(m,dur,(k)=>{m.material.opacity=.55*Math.sin(k*Math.PI);m.scale.set(1-k*.5,1,1-k*.5);m.rotation.y+=.02});
 }
 let bt=null;
 function beamTex(){if(bt)return bt;const [c,x]=Tex.canvas(64,128);const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#000');g.addColorStop(.6,'#666');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,64,128);for(let i=0;i<10;i++){x.fillStyle='rgba(255,255,255,.25)';x.fillRect(i*6.4,0,2,128)}bt=new T.CanvasTexture(c);return bt}
 function circle(pos,color='#9ffcff',r=1.4,dur=1.4){
  const m=new T.Mesh(new T.PlaneGeometry(2,2),basic('#ffffff',1,T.DoubleSide,Tex.rune(color)));m.rotation.x=-Math.PI/2;m.position.set(pos.x,pos.y+.04,pos.z);
  timed(m,dur,(k,dt)=>{m.rotation.z+=dt*1.6;const s=r*Math.min(1,k*5);m.scale.set(s,s,s);m.material.opacity=k<.8?1:(1-k)/.2});
 }
 function slash(pos,yaw,color='#cfeaff',dur=.32,size=1.1){
  const arcTex=Tex.glow();
  const g=new T.RingGeometry(.42,1,40,1,-.9,2.1);
  const m=new T.Mesh(g,basic(color,1,T.DoubleSide));m.position.copy(pos);m.rotation.set(0,yaw,0);
  const holder=new T.Group();holder.add(m);m.rotation.set(Math.PI/2-.35,0,0);holder.position.copy(pos);holder.rotation.y=yaw;m.position.set(0,0,0);
  timed(holder,dur,(k)=>{m.rotation.z=-1.6+k*3.2;m.material.opacity=1-k;holder.scale.setScalar(size*(.8+k*.4))});
 }
 // projectile from a to b. kind: orb | arrow | star
 function shoot(a,b,{color='#9ffcff',kind='orb',dur=.35,onHit}={}){
  let obj;
  if(kind==='arrow'){obj=new T.Group();const shaft=new T.Mesh(new T.CylinderGeometry(.012,.012,.55,5),new T.MeshBasicMaterial({color:'#fff4d6'}));shaft.rotation.x=Math.PI/2;obj.add(shaft);
   const head=new T.Mesh(new T.ConeGeometry(.04,.12,5),new T.MeshBasicMaterial({color}));head.rotation.x=Math.PI/2;head.position.z=.32;obj.add(head);
   const glow=new T.Sprite(new T.SpriteMaterial({map:Tex.glow(),color,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.setScalar(.5);glow.position.z=.3;obj.add(glow)}
  else{obj=new T.Sprite(new T.SpriteMaterial({map:kind==='star'?Tex.spark():Tex.glow(),color,blending:T.AdditiveBlending,depthWrite:false}));obj.scale.setScalar(kind==='star'?.9:.7)}
  const from=a.clone(),to=b.clone();obj.position.copy(from);if(kind==='arrow')obj.lookAt(to);
  timed(obj,dur,(k)=>{obj.position.lerpVectors(from,to,k);obj.position.y+=Math.sin(k*Math.PI)*(kind==='arrow'?.15:.35);
   if(kind!=='arrow')obj.material.rotation=k*8;
   emit({pos:obj.position,count:kind==='arrow'?1:3,spread:.04,vel:[0,0,0],vs:.25,life:.35,size:kind==='arrow'?.12:.22,color,additive:true});
  },()=>onHit?.(to));
 }
 function burst(pos,color='#ffe195',n=24,power=2.6){
  emit({pos,count:n,spread:.08,vel:[0,power*.4,0],vs:power,g:5,life:.7,size:.16,size2:.02,color:'#ffffff',color2:color,additive:true,drag:2});
  emit({pos,count:Math.ceil(n/3),spread:.1,vel:[0,0,0],vs:.3,life:.35,size:.9,size2:.1,color,additive:true});
 }
 function hitSpark(pos,color='#ffd97a',crit){
  burst(pos,color,crit?40:22,crit?4:3);ring(pos,color,crit?1.4:.9,.35,0,.12);
  if(crit){const s=new T.Sprite(new T.SpriteMaterial({map:Tex.spark(),color,blending:T.AdditiveBlending,depthWrite:false}));s.position.copy(pos);timed(s,.4,(k)=>{s.scale.setScalar(.5+k*2.4);s.material.opacity=1-k;s.material.rotation=k*2})}
 }
 function coins(pos,n=16){
  emit({pos,count:n,spread:.15,vel:[0,4.5,0],vs:1.6,vsY:.4,g:9,life:1.1,size:.15,size2:.12,color:'#ffe066',color2:'#ffb020',additive:true,drag:.6,spin:8});
  emit({pos,count:12,spread:.2,vel:[0,1.2,0],vs:.6,life:1.2,size:.4,size2:.05,color:'#fff8c0',additive:true,wobble:.4});
 }
 function heal(pos,color='#9dffb0'){
  for(let i=0;i<3;i++)setTimeout(()=>emit({pos,count:14,ring:.55,spread:.1,vel:[0,1.6,0],vs:.15,life:1.2,size:.2,size2:.02,color:'#ffffff',color2:color,additive:true,drag:.4}),i*160);
  ring(pos,color,1.6,.8);beam(pos,color,2.4,1,.6);
 }
 function update(dt,camera,height){
  if(!add)return;
  px=height/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)));add.pts.material.uniforms.px.value=norm.pts.material.uniforms.px.value=px;
  for(const e of emitters){
   if(e.active===false)continue;
   e.acc+=dt*e.rate;
   while(e.acc>=1){e.acc-=1;emit(e)}
  }
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i];e.t+=dt;const k=Math.min(1,e.t/e.dur);e.fn?.(k,dt);
   if(k>=1){effects.splice(i,1);e.obj?.removeFromParent();e.obj?.traverse?.(o=>{o.geometry?.dispose?.();if(o.material&&!o.material.map?.isCanvasTexture)o.material.dispose?.()});e.onEnd?.()}
  }
  stepPool(add,dt);stepPool(norm,dt);
 }
 return {attach,emit,emitter,clearEmitters,ring,beam,circle,slash,shoot,burst,hitSpark,coins,heal,timed,update};
})();
