// Environment prop library. Each builder adds meshes to a group and registers colliders, lights,
// emitters and animations on the zone context so that zones can be described as plain data.
const Props=(()=>{
 const T=THREE,mats=new Map(),geos=new Map();
 const G=(k,make)=>{if(!geos.has(k))geos.set(k,make());return geos.get(k)};
 function mat(c,o={}){
  const k=c+JSON.stringify(o,(key,v)=>v&&v.isTexture?v.uuid:v);
  if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0,...o}));
  return mats.get(k);
 }
 const shared={};
 function windowMat(){return shared.win??=new T.MeshStandardMaterial({color:'#3a4a66',emissive:new T.Color('#ffc46a'),emissiveIntensity:.35,roughness:.3})}
 function lampMat(){return shared.lamp??=new T.MeshStandardMaterial({color:'#fff2c4',emissive:new T.Color('#ffb84d'),emissiveIntensity:1.6,roughness:.4})}
 const box=()=>G('box',()=>new T.BoxGeometry(1,1,1)),cyl=(t=1,n=16)=>G('cyl'+t+n,()=>new T.CylinderGeometry(t,1,1,n)),sph=(n=16)=>G('sph'+n,()=>new T.SphereGeometry(1,n,Math.max(8,n*.6|0))),
  ico=(d=1)=>G('ico'+d,()=>new T.IcosahedronGeometry(1,d)),cone=(n=12)=>G('cone'+n,()=>new T.ConeGeometry(1,1,n)),dode=()=>G('dode',()=>new T.DodecahedronGeometry(1,0)),tor=(t=.1,n=32)=>G('tor'+t+n,()=>new T.TorusGeometry(1,t,8,n));
 function M(parent,g,m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 }
 const grp=(p,x=0,y=0,z=0,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
 function halo(ctx,parent,x,y,z,color,size,op=.7){
  const s=new T.Sprite(new T.SpriteMaterial({map:Tex.glow(),color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:op}));
  s.position.set(x,y,z);s.scale.set(size,size,1);parent.add(s);ctx.halos.push(s);return s;
 }
 // world position of a local point
 const wp=(g,x,y,z)=>{g.updateWorldMatrix(true,false);return new T.Vector3(x,y,z).applyMatrix4(g.matrixWorld)};
 const B={};
 B.house=(ctx,p,o)=>{
  const w=o.w||4.2,d=o.d||3.6,h=o.h||2.5,g=grp(p.dyn?p.stat:p.stat,o.x,0,o.z,o.rot||0),wood=mat('#7a4c30',{map:Tex.wood()}),beam=mat('#5d3a26');
  const wall=mat('#ffffff',{map:Tex.plaster(),color:o.wall||'#f3e6cf'}),stoneM=mat('#ffffff',{map:Tex.stone()});
  M(g,box(),stoneM,0,.3,0,w+.2,.6,d+.2);
  M(g,box(),wall,0,.6+h/2,0,w,h,d);
  // timber frame
  for(const sx of [-1,1]){M(g,box(),beam,sx*w/2,.6+h/2,d/2+.02,.16,h,.06);M(g,box(),beam,sx*w/2,.6+h/2,-d/2-.02,.16,h,.06);M(g,box(),beam,w/2+.02,.6+h/2,sx*d/2,.06,h,.16);M(g,box(),beam,-w/2-.02,.6+h/2,sx*d/2,.06,h,.16)}
  M(g,box(),beam,0,.6+h,d/2+.03,w+.1,.16,.06);M(g,box(),beam,0,.6+h*.55,d/2+.03,w,.1,.05);
  for(const sx of [-1,1]){const b=M(g,box(),beam,sx*w*.3,.6+h*.28,d/2+.035,.09,h*.6,.04);b.rotation.z=sx*.55}
  // door
  M(g,box(),mat('#5a3420',{map:Tex.wood()}),o.doorX||0,.6+.75,d/2+.04,.9,1.5,.08);
  M(g,sph(12),mat('#ffd36b',{metalness:.6,roughness:.3}),(o.doorX||0)+.3,1.3,d/2+.1,.05);
  M(g,box(),beam,o.doorX||0,.6+1.55,d/2+.06,1.1,.12,.1);
  // windows with shutters
  const winX=[-w*.32,w*.32].filter(x=>Math.abs(x-(o.doorX||0))>.8);
  for(const x of winX){
   M(g,box(),windowMat(),x,.6+h*.55,d/2+.03,.7,.62,.04);
   M(g,box(),beam,x,.6+h*.55,d/2+.06,.06,.66,.03);M(g,box(),beam,x,.6+h*.55,d/2+.06,.74,.06,.03);
   for(const sx of [-1,1])M(g,box(),mat(o.shutter||'#3f7a6a'),x+sx*.5,.6+h*.55,d/2+.06,.26,.68,.04);
   M(g,box(),wood,x,.6+h*.55-.4,d/2+.18,.8,.14,.24);
   for(let i=0;i<4;i++)M(g,sph(8),mat(['#ff7aa2','#ffd34a','#ffffff','#b48cff'][i]),x-.28+i*.19,.6+h*.55-.28,d/2+.2,.08);
  }
  for(const sz of [-1,1])M(g,box(),windowMat(),w/2+.03,.6+h*.55,sz*d*.22,.04,.55,.55);
  // gable roof
  const roofM=mat('#ffffff',{map:Tex.roof(o.roof||'#c4523f')}),rh=o.roofH||1.7,half=w/2+.35,slope=Math.hypot(half,rh);
  for(const sx of [-1,1]){const r=M(g,box(),roofM,sx*half/2,.6+h+rh/2,0,slope+.1,.16,d+.7);r.rotation.z=-sx*Math.atan2(rh,half)}
  const tri=G('gable',()=>{const s=new T.Shape();s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(0,1);s.closePath();return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})});
  M(g,tri,wall,0,.6+h,-d/2,w/2,rh,d);
  M(g,box(),beam,0,.6+h+rh+.05,0,.22,.22,d+.75);
  // chimney with smoke
  const cx=w*.25,cz=-d*.15;M(g,box(),stoneM,cx,.6+h+rh*.75,cz,.5,rh*1.1,.5);M(g,box(),mat('#5a5048'),cx,.6+h+rh*1.32,cz,.6,.12,.6);
  ctx.emitters.push({pos:wp(g,cx,.6+h+rh*1.4,cz),rate:4,count:1,spread:.08,vel:[.15,.6,0],vs:.12,life:3.2,size:.5,size2:1.6,color:'#d8d4d0',color2:'#a8a8b0',additive:false,drag:.2,fadeIn:.15,wobble:.15});
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:w/2+.15,hd:d/2+.15,rot:o.rot||0,h:.9+h+rh});
  ctx.map.push({type:'house',x:o.x,z:o.z,w:w+.6,d:d+.6,rot:o.rot||0,color:o.roof||'#c4523f'});
  const doorW=wp(g,o.doorX||0,0,d/2+.9);ctx.spots[o.id||'door']=doorW;
  return g;
 };
 B.tree=(ctx,p,o)=>{
  const k=o.s||1,g=grp(p.stat,o.x,0,o.z,Math.random()*6);
  M(g,cyl(.7,8),mat('#6b4632'),0,.9*k,0,.18*k,1.8*k,.18*k);
  const pal=o.pal||['#3f8a4a','#4f9e4f','#6bb55a','#88c766'];
  const blobs=[[0,2.3,0,1.05],[.6,1.95,.2,.75],[-.55,2.0,-.15,.8],[.1,2.8,-.1,.7],[-.2,2.1,.55,.65],[.3,2.2,-.55,.7]];
  blobs.forEach(([x,y,z,r],i)=>M(g,ico(1),mat(pal[i%pal.length],{flatShading:true}),x*k,y*k,z*k,r*k));
  if(o.fruit)for(let i=0;i<5;i++){const a=i*1.3;M(g,sph(8),mat('#ff5a4a'),Math.sin(a)*.9*k,2.0*k+Math.cos(a*2)*.3,Math.cos(a)*.9*k,.09*k)}
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.35*k});ctx.map.push({type:'tree',x:o.x,z:o.z,r:1*k});
 };
 B.pine=(ctx,p,o)=>{
  const k=o.s||1,g=grp(p.stat,o.x,0,o.z,Math.random()*6);
  M(g,cyl(.7,7),mat('#5a3d30'),0,.6*k,0,.16*k,1.2*k,.16*k);
  const pal=o.pal||['#24604f','#2c735a','#3b8a66'];
  for(let j=0;j<4;j++)M(g,cone(9),mat(pal[j%3],{flatShading:true}),0,(1.3+j*.62)*k,0,(1.15-j*.22)*k,(1.4-j*.15)*k,(1.15-j*.22)*k,0,j*.4,0);
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.35*k});ctx.map.push({type:'tree',x:o.x,z:o.z,r:.9*k,dark:true});
 };
 B.bush=(ctx,p,o)=>{const k=o.s||1,g=grp(p.stat,o.x,0,o.z);for(let i=0;i<3;i++)M(g,ico(1),mat(o.c||['#4f9e4f','#5fae55','#3f8a4a'][i],{flatShading:true}),(i-1)*.35*k,.35*k,(i%2)*.2*k,.45*k);
  if(o.flowers)for(let i=0;i<6;i++)M(g,sph(6),mat(o.flowers),Math.cos(i)*.5*k,.6*k+Math.sin(i*3)*.1,Math.sin(i)*.3*k,.06);ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.55*k})};
 B.rock=(ctx,p,o)=>{const k=o.s||1;M(grp(p.stat,o.x,0,o.z),dode(),mat(o.c||'#9aa0a8',{flatShading:true}),0,.25*k,0,.6*k,.45*k,.5*k,Math.random(),Math.random()*3,0);ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.5*k})};
 B.lamp=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),iron=mat('#2f2a35',{metalness:.5,roughness:.5});
  M(g,cyl(1,8),iron,0,.1,0,.22,.2,.22);M(g,cyl(.7,8),iron,0,1.25,0,.06,2.3,.06);
  M(g,box(),iron,0,2.35,.18,.05,.05,.42);
  const l=grp(g,0,2.1,.36);M(l,cyl(1.2,6),iron,0,.32,0,.16,.06,.16);M(l,cyl(.7,6),lampMat(),0,.12,0,.13,.34,.13);M(l,cone(6),iron,0,.42,0,.2,.2,.2);
  const pos=wp(g,0,2.22,.36);halo(ctx,p.root,pos.x,pos.y,pos.z,'#ffb54a',1.5,.6);
  if(o.light)ctx.lights.push({pos,color:'#ffb76a',intensity:5,dist:7});
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.2});
 };
 B.fountain=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z),st=mat('#ffffff',{map:Tex.stone(),color:'#d9d6cf'}),trim=mat('#b9b2a5');
  M(g,cyl(1,32),st,0,.35,0,2.2,.7,2.2);M(g,tor(.12,40),trim,0,.72,0,2.18,2.18,2.18,Math.PI/2);
  M(g,cyl(.8,16),st,0,1.1,0,.32,1.6,.32);M(g,cyl(.6,24),st,0,1.6,0,1.1,.25,1.1);M(g,tor(.1,32),trim,0,1.72,0,1.08,1.08,1.08,Math.PI/2);
  M(g,cyl(.7,12),st,0,2.05,0,.16,.8,.16);M(g,sph(12),mat('#ffd36b',{metalness:.5,roughness:.3}),0,2.55,0,.2);
  const water=new T.Mesh(G('fw',()=>new T.CircleGeometry(2.05,40)),Water.material('#6fd3e8'));water.rotation.x=-Math.PI/2;water.position.set(o.x,.62,o.z);p.root.add(water);
  const w2=water.clone();w2.scale.setScalar(.5);w2.position.y=1.74;p.root.add(w2);
  const top=wp(g,0,2.6,0);
  ctx.emitters.push({pos:top,rate:38,count:1,spread:.05,vel:[0,3.2,0],vs:.9,vsY:.3,g:6,life:.9,size:.13,size2:.05,color:'#e8fbff',color2:'#7fd8f0',additive:true,drag:.3});
  ctx.emitters.push({pos:wp(g,0,.75,0),rate:10,count:1,ring:1.7,vel:[0,.4,0],vs:.1,life:.7,size:.25,size2:.4,color:'#ffffff',color2:'#bfefff',additive:false,drag:1});
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:2.35});ctx.map.push({type:'water',x:o.x,z:o.z,r:2.2});ctx.sounds.water.push(new T.Vector3(o.x,0,o.z));
 };
 B.well=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),st=mat('#ffffff',{map:Tex.stone()}),wood=mat('#7a4c30',{map:Tex.wood()});
  M(g,cyl(1,20),st,0,.45,0,.8,.9,.8);M(g,cyl(1,20),mat('#1c3550'),0,.85,0,.65,.04,.65);
  for(const sx of [-1,1])M(g,box(),wood,sx*.75,1.3,0,.12,1.7,.12);
  M(g,cyl(1,8),wood,0,1.75,0,.06,1.6,.06,0,0,Math.PI/2);
  for(const sx of [-1,1]){const r=M(g,box(),mat('#ffffff',{map:Tex.roof('#3f6e9a')}),sx*.45,2.25,0,1.05,.08,1.2);r.rotation.z=-sx*.7}
  M(g,cyl(1.1,10),wood,0,1.2,0,.17,.22,.17);
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.95});
 };
 B.stall=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38',{map:Tex.wood()});
  M(g,box(),wood,0,.5,0,2.2,1,1.1);M(g,box(),mat('#6a4028'),0,1.02,0,2.3,.06,1.2);
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])M(g,box(),wood,sx*1.05,1.3,sz*.55,.08,2.6,.08);
  const stripe=G('stripe'+o.c,()=>{const [c,x]=Tex.canvas(128,32);for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff6e6':(o.c||'#d9483b');x.fillRect(i*16,0,16,32)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t});
  const aw=M(g,box(),new T.MeshStandardMaterial({map:stripe,roughness:.9}),0,2.55,.15,2.5,.06,1.6);aw.rotation.x=.25;
  for(let i=0;i<5;i++)M(g,sph(8),mat(['#ff5a4a','#ffcf3a','#7bd65a','#ff9a3a','#c86bff'][(i+(o.seed||0))%5]),-.8+i*.4,1.13,.15,.13);
  M(g,box(),wood,.7,1.2,-.3,.4,.3,.3);M(g,box(),wood,-.7,1.2,-.3,.4,.3,.3);
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:1.2,hd:.65,rot:o.rot||0,h:2.9});ctx.map.push({type:'stall',x:o.x,z:o.z,w:2.3,d:1.2,rot:o.rot||0,color:o.c||'#d9483b'});
 };
 B.windmill=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wall=mat('#ffffff',{map:Tex.plaster(),color:'#efe2c8'}),stoneM=mat('#ffffff',{map:Tex.stone()});
  M(g,cyl(1,16),stoneM,0,.4,0,1.9,.8,1.9);M(g,cyl(.72,16),wall,0,3.2,0,1.75,5,1.75);
  M(g,cone(16),mat('#ffffff',{map:Tex.roof('#8a4a3a')}),0,6.5,0,1.75,1.8,1.75);
  M(g,box(),mat('#5a3420',{map:Tex.wood()}),0,1.6,1.74,.9,1.6,.1);
  for(const y of [2.8,4.2])M(g,box(),windowMat(),0,y,1.52,.5,.6,.1);
  const hub=grp(p.root,0,0,0);hub.position.copy(wp(g,0,5.2,1.55));hub.rotation.y=g.rotation.y;
  const rotor=grp(hub,0,0,0);
  const sail=mat('#f6efdf',{side:T.DoubleSide}),wood=mat('#6b4632');
  M(rotor,cyl(1,10),wood,0,0,.1,.22,.3,.22,Math.PI/2);
  for(let i=0;i<4;i++){const a=grp(rotor,0,0,.2);a.rotation.z=i*Math.PI/2;M(a,box(),wood,0,2,0,.12,4,.08);M(a,box(),sail,.38,2.3,0,.6,3.2,.02);for(let j=0;j<5;j++)M(a,box(),wood,.38,.9+j*.7,.02,.64,.04,.03)}
  ctx.anim.push((t,dt)=>rotor.rotation.z-=dt*.6);
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:2,h:7.5});ctx.map.push({type:'tower',x:o.x,z:o.z,r:1.9});
 };
 B.fence=(ctx,p,o)=>{
  const pts=o.pts,wood=mat('#9a6a44',{map:Tex.wood()});
  for(let i=0;i<pts.length-1;i++){
   const [ax,az]=pts[i],[bx,bz]=pts[i+1],len=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(len/1.4)),ang=Math.atan2(bz-az,bx-ax);
   for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;M(p.stat,box(),wood,x,.45,z,.12,.9,.12,0,-ang,0)}
   for(const y of [.35,.7])M(p.stat,box(),wood,(ax+bx)/2,y,(az+bz)/2,len,.08,.05,0,-ang,0);
   ctx.colliders.push({type:'b',x:(ax+bx)/2,z:(az+bz)/2,hw:len/2,hd:.12,rot:-ang});
  }
 };
 B.bridge=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38',{map:Tex.wood()}),len=o.len||5,wid=o.w||2.4;
  for(let i=0;i<12;i++){const t=i/11-.5,y=.35+.4*Math.cos(t*Math.PI);M(g,box(),wood,0,y,t*len,wid,.1,len/12+.02,Math.sin(t*Math.PI)*-.3,0,0)}
  for(const sx of [-1,1])for(let i=0;i<5;i++){const t=i/4-.5,y=.35+.4*Math.cos(t*Math.PI);M(g,box(),wood,sx*wid/2,y+.4,t*len,.1,.8,.1)}
  for(const sx of [-1,1]){const r=M(g,box(),wood,sx*wid/2,1.15,0,.08,.08,len*.98)}
  ctx.colliders.push({type:'b',x:o.x+Math.cos(o.rot||0)*(wid/2+.05),z:o.z-Math.sin(o.rot||0)*(wid/2+.05),hw:.08,hd:len/2,rot:o.rot||0});
  ctx.colliders.push({type:'b',x:o.x-Math.cos(o.rot||0)*(wid/2+.05),z:o.z+Math.sin(o.rot||0)*(wid/2+.05),hw:.08,hd:len/2,rot:o.rot||0});
  ctx.bridges.push({x:o.x,z:o.z,hw:wid/2,hd:len/2,rot:o.rot||0,len});
 };
 B.board=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#7a4c30',{map:Tex.wood()});
  for(const sx of [-1,1])M(g,box(),wood,sx*.85,1,0,.12,2,.12);
  M(g,box(),wood,0,1.35,0,1.9,1.1,.08);M(g,box(),mat('#5d3a26'),0,1.95,0,2.1,.12,.25);
  for(let i=0;i<4;i++)M(g,box(),mat(['#fff4d6','#ffe1a8','#e8f4ff','#ffd6e0'][i]),-.6+i*.4,1.35+(i%2?.12:-.1),.05,.32,.42,.01,0,0,(i-1.5)*.08);
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:1,hd:.2,rot:o.rot||0});
 };
 B.dummy=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38'),straw=mat('#e2c26a');
  M(g,cyl(1,8),wood,0,.8,0,.07,1.6,.07);M(g,cyl(1,12),straw,0,1.2,0,.28,.8,.28);M(g,sph(12),straw,0,1.8,0,.25);M(g,cyl(1,8),wood,0,1.25,0,.05,1.3,.05,0,0,Math.PI/2);
  M(g,tor(.25,16),mat('#d9483b'),0,1.2,0,.29,.29,.29,Math.PI/2);
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.4});ctx.dummy=g;
 };
 B.crates=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#a8774c',{map:Tex.wood()});M(g,box(),wood,0,.35,0,.7,.7,.7);M(g,box(),wood,.75,.3,.1,.6,.6,.6,0,.3,0);M(g,box(),wood,.3,1.0,.05,.55,.55,.55,0,.6,0);
  M(g,cyl(.9,12),mat('#8a5a38',{map:Tex.wood()}),-.7,.45,.2,.32,.9,.32);M(g,tor(.08,16),mat('#555'),-.7,.7,.2,.32,.32,.32,Math.PI/2);ctx.colliders.push({type:'c',x:o.x+.2,z:o.z,r:1})};
 B.hay=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0);M(g,cyl(1,14),mat('#e8c868'),0,.45,0,.6,1,.6,0,0,Math.PI/2);M(g,cyl(1,14),mat('#e8c868'),.9,.45,.3,.6,1,.6,0,.4,Math.PI/2);ctx.colliders.push({type:'c',x:o.x+.4,z:o.z,r:1})};
 B.sign=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#7a4c30',{map:Tex.wood()});M(g,box(),wood,0,.8,0,.1,1.6,.1);
  (o.arrows||['→']).forEach((_,i)=>M(g,box(),wood,.35,1.35-i*.32,0,.8,.24,.05,0,0,(i%2?-.08:.06)));ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.2})};
 B.flowerbed=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),w=o.w||2,d=o.d||.8;M(g,box(),mat('#ffffff',{map:Tex.stone()}),0,.12,0,w,.24,d);M(g,box(),mat('#5a3e2c'),0,.22,0,w-.12,.06,d-.12);
  for(let i=0;i<w*6;i++){const c=o.c||['#ff7aa2','#ffd34a','#ffffff','#b48cff','#ff9a3a'];M(g,sph(6),mat(c[i%c.length]),(Math.random()-.5)*(w-.3),.32+Math.random()*.12,(Math.random()-.5)*(d-.25),.07);M(g,cyl(1,4),mat('#4f9e4f'),(Math.random()-.5)*(w-.3),.3,(Math.random()-.5)*(d-.25),.02,.15,.02)}
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:w/2,hd:d/2,rot:o.rot||0})};
 // Star gate where the stage guardian waits.
 B.gate=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),stoneM=mat('#ffffff',{map:Tex.stone(),color:'#b8c2d2'}),gold=mat('#ecb25d',{metalness:.6,roughness:.35});
  const glow=o.glow||'#9bffff';
  for(let i=0;i<3;i++)M(g,cyl(1,32),stoneM,0,.08+i*.14,0,3-i*.3,.16,2.2-i*.2);
  const ring=grp(g,0,2.5,0);
  M(ring,tor(.09,56),mat('#44516c'),0,0,-.08,2.1,2.1,2.1);M(ring,tor(.035,56),gold,0,0,.1,2.1,2.1,2.1);
  const glowM=new T.MeshBasicMaterial({color:glow});
  for(let j=0;j<16;j++){const a=j*Math.PI/8;const b=M(ring,box(),j%2?stoneM:mat('#a4b2bf'),2.25*Math.sin(a),2.25*Math.cos(a),0,.55,.6,.6);b.rotation.z=-a;M(ring,G('oct',()=>new T.OctahedronGeometry(1)),glowM,2.25*Math.sin(a),2.25*Math.cos(a),.33,.07,.16,.07).rotation.z=-a}
  const vortex=new T.Mesh(G('vtx',()=>new T.CircleGeometry(1.95,64)),new T.ShaderMaterial({
   uniforms:{time:{value:0},tint:{value:new T.Color(glow)}},
   vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;void main(){float d=length(v),a=atan(v.y,v.x);float f=sin(24.*d+3.*a-time*2.2+2.*sin(5.*a+time-7.*d));vec3 c=vec3(.02,.04,.16)+tint*(pow(d,3.)*1.1+.2*d*(1.+f)+.12);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}));
  vortex.position.copy(wp(g,0,2.5,.02));vortex.rotation.y=o.rot||0;p.root.add(vortex);
  for(const sx of [-1,1]){M(g,box(),stoneM,sx*2.9,1.3,0,.6,2.6,.6);for(const y of [.2,2.35,2.6])M(g,box(),y===2.35?gold:mat('#a4adbd'),sx*2.9,y,0,.78,.16,.78);
   const c=M(g,G('oct',()=>new T.OctahedronGeometry(1)),glowM,sx*2.9,3.05,0,.2,.42,.2);ctx.anim.push((t)=>{c.rotation.y=t*1.4;c.position.y=3.05+.08*Math.sin(t*2+sx)})}
  const center=wp(g,0,2.5,.3);halo(ctx,p.root,center.x,center.y,center.z,glow,5,.55);
  for(const sx of [-1,1]){const c=wp(g,sx*2.9,3.05,0);halo(ctx,p.root,c.x,c.y,c.z,glow,1.6)}
  ctx.lights.push({pos:wp(g,0,1.8,1.2),color:glow,intensity:8,dist:7,gate:true});
  ctx.anim.push((t)=>{vortex.material.uniforms.time.value=t;ring.rotation.z=Math.sin(t*.3)*.04});
  ctx.emitters.push({pos:wp(g,0,2.5,.3),rate:14,count:1,spread:1.3,spreadY:1.3,vel:[0,.3,.6],vs:.25,life:1.6,size:.08,size2:.02,color:'#ffffff',color2:glow,additive:true,drag:.5});
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:3.3,hd:.45,rot:o.rot||0,h:4.8});
  ctx.map.push({type:'gate',x:o.x,z:o.z,w:6.4,d:1,rot:o.rot||0,color:glow});
  ctx.gate={pos:new T.Vector3(o.x,0,o.z),vortex,tint:vortex.material.uniforms.tint};
 };
 B.chest=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a4e2c',{map:Tex.wood()}),gold=mat(o.gold?'#ffe28a':'#e8b24a',{metalness:.7,roughness:.3});
  M(g,box(),wood,0,.28,0,.9,.56,.6);for(const sx of [-1,1])M(g,box(),gold,sx*.42,.28,0,.07,.58,.62);M(g,box(),gold,0,.08,0,.94,.06,.64);
  const lid=grp(g,0,.56,-.3);M(lid,G('lid',()=>new T.CylinderGeometry(.3,.3,1,16,1,false,0,Math.PI)),wood,0,0,.3,.3,.9,.3,0,0,Math.PI/2);
  for(const sx of [-1,1])M(lid,G('lidb',()=>new T.CylinderGeometry(.32,.32,1,16,1,false,0,Math.PI)),gold,sx*.42,0,.3,.32,.07,.32,0,0,Math.PI/2);
  M(g,box(),gold,0,.42,.31,.14,.18,.04);
  const glow=halo(ctx,p.root,0,0,0,o.gold?'#ffe28a':'#fff1b0',1.6,.0);glow.position.copy(wp(g,0,.7,0));
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:.5,hd:.35,rot:o.rot||0});
  return {group:g,lid,glow};
 };
 B.mountains=(ctx,p,o)=>{
  for(let i=0;i<o.n;i++){const a=i/o.n*Math.PI*2+.2,r=o.r+Math.sin(i*7.3)*8,x=Math.sin(a)*r,z=Math.cos(a)*r,h=10+Math.abs(Math.sin(i*3.1))*16;
   M(p.far,cone(7),mat(['#5f7aa6','#6a86b0','#7894b5'][i%3],{flatShading:true,fog:true}),x,h*.5-2,z,7+Math.abs(Math.cos(i))*6,h,7,0,i,0);
   if(h>18)M(p.far,cone(7),mat('#eef3ff',{flatShading:true}),x,h*.86-2,z,2.1,h*.3,2.1,0,i,0)}
 };
 B.clouds=(ctx,p,o)=>{
  const m=mat('#ffffff',{roughness:1,emissive:new T.Color('#ffffff'),emissiveIntensity:.25,flatShading:true});
  for(let i=0;i<o.n;i++){const c=grp(p.far,(Math.sin(i*2.7)*.5)*80,14+Math.sin(i*1.3)*4,-30-((i*13)%30));for(let j=0;j<5;j++)M(c,ico(1),m,j*1.7-3.4,Math.sin(j)*.4,Math.cos(j*2)*.6,1.4+Math.sin(j*3)*.5,1+Math.cos(j)*.3,1.2);
   const sp=.3+Math.random()*.4;ctx.anim.push((t,dt)=>{c.position.x+=dt*sp;if(c.position.x>60)c.position.x=-60})}
 };

 // ---- 星光草原 props ----
 const shroomList=[];
 function shroomMat(c){if(!shared['sh'+c]){shared['sh'+c]=new T.MeshStandardMaterial({color:c,emissive:new T.Color(c),emissiveIntensity:.25,roughness:.55});shroomList.push(shared['sh'+c])}return shared['sh'+c]}
 B.tent=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),cloth=mat(o.c||'#e8a04a',{side:T.DoubleSide}),cloth2=mat('#c86a3a',{side:T.DoubleSide}),wood=mat('#6b4632');
  for(const sx of [-1,1]){const r=M(g,box(),sx>0?cloth:cloth2,sx*.78,1.05,0,1.75,.05,2.8);r.rotation.z=-sx*.92}
  M(g,G('gable',()=>{const s=new T.Shape();s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(0,1);s.closePath();return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})}),cloth2,0,0,-1.4,1.3,1.9,.05);
  M(g,G('gable',()=>null),mat('#3a2418'),0,0,1.38,.55,1.2,.04);
  for(const z of [-1.45,1.45])M(g,cyl(1,6),wood,0,1.05,z,.04,2.1,.04);M(g,cyl(1,6),wood,0,2.06,0,.035,3.1,.035,Math.PI/2);
  M(g,box(),mat('#8a3a5a'),0,.04,2.1,1.2,.04,.8);
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:1.4,hd:1.55,rot:o.rot||0,h:2.2});ctx.map.push({type:'tent',x:o.x,z:o.z,w:2.6,d:2.9,rot:o.rot||0,color:o.c||'#e8a04a'});
 };
 B.campfire=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z),st=mat('#8a8a90',{flatShading:true}),wood=mat('#5a3a26');
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;M(g,dode(),st,Math.cos(a)*.6,.1,Math.sin(a)*.6,.16,.12,.16,i,i,0)}
  for(let i=0;i<4;i++){const l=M(g,cyl(1,7),wood,0,.18,0,.07,.9,.07,Math.PI/2-.4,i*Math.PI/4,0);}
  M(g,sph(10),new T.MeshBasicMaterial({color:'#ffb040'}),0,.22,0,.18,.12,.18);
  const pos=wp(g,0,.35,0);halo(ctx,p.root,pos.x,pos.y+.2,pos.z,'#ff9a3a',2.4,.8);
  ctx.emitters.push({pos,rate:26,count:1,spread:.16,spreadY:.03,vel:[0,1.4,0],vs:.25,life:.75,size:.34,size2:.05,color:'#fff0a0',color2:'#ff4a10',additive:true,drag:.6,wobble:.3});
  ctx.emitters.push({pos:pos.clone().setY(1.2),rate:3,count:1,spread:.1,vel:[.1,.7,0],vs:.1,life:3,size:.4,size2:1.4,color:'#9a9090',color2:'#c8c0c0',additive:false,drag:.2,fadeIn:.2,wobble:.2});
  ctx.emitters.push({pos,rate:4,count:1,spread:.1,vel:[0,2.2,0],vs:.5,life:1.4,size:.06,size2:.02,color:'#ffe080',color2:'#ff6020',additive:true,drag:.3,wobble:.6});
  ctx.lights.push({pos:pos.clone().setY(.9),color:'#ff9a4a',intensity:7,dist:8,flick:true});
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.75});ctx.map.push({type:'fire',x:o.x,z:o.z,r:.6});ctx.sounds.fire=pos;
 };
 B.wagon=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38',{map:Tex.wood()}),iron=mat('#3a3440',{metalness:.4});
  M(g,box(),wood,0,.85,0,1.5,.5,2.6);
  const cover=G('cover',()=>new T.CylinderGeometry(.8,.8,2.4,16,1,true,-Math.PI/2,Math.PI));
  M(g,cover,mat('#f4ead2',{side:T.DoubleSide}),0,1.1,0,1,1,1,Math.PI/2,0,0);
  for(const z of [-.9,0,.9])M(g,tor(.06,20),wood,0,1.1,z,.82,.82,.82);
  for(const sx of [-1,1])for(const z of [-.85,.85]){const w=grp(g,sx*.8,.45,z,0);M(w,tor(.1,20),iron,0,0,0,.42,.42,.42,0,Math.PI/2,0);for(let k=0;k<6;k++)M(w,box(),wood,0,0,0,.04,.8,.04,k*Math.PI/6,0,0)}
  M(g,box(),wood,0,.7,1.9,.08,.08,1.4,.2,0,0);
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:.95,hd:1.5,rot:o.rot||0,h:2});ctx.map.push({type:'wagon',x:o.x,z:o.z,w:1.6,d:2.8,rot:o.rot||0,color:'#f4ead2'});
 };
 B.shroom=(ctx,p,o)=>{
  const k=o.s||1,g=grp(p.stat,o.x,0,o.z,Math.random()*6),c=o.c||'#ff6f8f';
  M(g,cyl(.8,12),mat('#fff3dc'),0,.9*k,0,.25*k,1.8*k,.25*k,0,0,.08);
  M(g,G('cap',()=>new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2)),shroomMat(c),0,1.75*k,0,1.05*k,.65*k,1.05*k);
  M(g,cyl(1,24),mat('#f6e4c8'),0,1.76*k,0,1*k,.04,1*k);
  for(let i=0;i<7;i++){const a=i*2.1,r=(i%2?.45:.75)*k;M(g,sph(8),shroomMat('#fff7e0'),Math.cos(a)*r,1.75*k+Math.sqrt(Math.max(0,1-(r/k/1.05)**2))*.6*k,Math.sin(a)*r,.12*k,.05*k,.12*k)}
  const pp=wp(g,0,1.5*k,0);halo(ctx,p.root,pp.x,pp.y,pp.z,c,2.6*k,.35);
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:.35*k,h:2.4*k});ctx.map.push({type:'tree',x:o.x,z:o.z,r:1*k,color:c});ctx.shrooms=true;
 };
 B.stones=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z),st=mat('#ffffff',{map:Tex.stone(),color:'#b8b4c4'}),glowM=new T.MeshBasicMaterial({color:o.glow||'#ffd37a'});
  const n=o.n||7,r=o.r||3.2;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,h=1.8+((i*7)%3)*.35;
   M(g,box(),st,x,h/2,z,.7,h,.45,0,-a+Math.PI/2,(i%2?.05:-.04));
   M(g,box(),glowM,x-Math.cos(a)*.24,h*.6,z-Math.sin(a)*.24,.16,.32,.02,0,-a+Math.PI/2,0);
   ctx.colliders.push({type:'c',x:o.x+x,z:o.z+z,r:.45,h:h})}
  M(g,cyl(1,16),st,0,.3,0,.9,.6,.9);
  const disc=new T.Mesh(new T.PlaneGeometry(2.2,2.2),new T.MeshBasicMaterial({map:Tex.rune(o.glow||'#ffd37a'),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  disc.rotation.x=-Math.PI/2;disc.position.set(o.x,.62,o.z);p.root.add(disc);ctx.anim.push(t=>disc.rotation.z=t*.3);
  const big=new T.Mesh(new T.PlaneGeometry(2*r+1.6,2*r+1.6),new T.MeshBasicMaterial({map:Tex.rune(o.glow||'#ffd37a'),transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}));
  big.rotation.x=-Math.PI/2;big.position.set(o.x,.03,o.z);p.root.add(big);ctx.anim.push(t=>big.rotation.z=-t*.05);
  ctx.emitters.push({pos:new T.Vector3(o.x,.8,o.z),rate:6,count:1,spread:.5,vel:[0,.8,0],vs:.15,life:2.2,size:.12,size2:.02,color:'#ffffff',color2:o.glow||'#ffd37a',additive:true,drag:.3,wobble:.3});
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:1});ctx.map.push({type:'stones',x:o.x,z:o.z,r:r+.4});
 };
 B.pond=(ctx,p,o)=>{
  const r=o.r||3,water=new T.Mesh(new T.CircleGeometry(r,40),Water.material('#6fd0d8','#2a7f9a'));water.rotation.x=-Math.PI/2;water.position.set(o.x,.04,o.z);p.root.add(water);
  const rim=new T.Mesh(new T.RingGeometry(r-.05,r+.55,40),new T.MeshStandardMaterial({color:'#d8c79a',roughness:1}));rim.rotation.x=-Math.PI/2;rim.position.set(o.x,.025,o.z);rim.receiveShadow=true;p.root.add(rim);
  const g=grp(p.stat,o.x,0,o.z),pad=mat('#4f9e4f'),st=mat('#9aa0a8',{flatShading:true});
  for(let i=0;i<9;i++){const a=i*2.3,rr=r*(.35+((i*37)%50)/100);M(g,cyl(1,14),pad,Math.cos(a)*rr,.06,Math.sin(a)*rr,.32,.02,.32,0,a,0);if(i%3===0)M(g,sph(8),mat('#ff9ad0'),Math.cos(a)*rr,.12,Math.sin(a)*rr,.09)}
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2,rr=r+.25;if(i%2)M(g,dode(),st,Math.cos(a)*rr,.12,Math.sin(a)*rr,.25,.16,.22,i,i,0);else for(let k=0;k<3;k++)M(g,cyl(.5,5),mat('#6a9a3a'),Math.cos(a)*rr+k*.08,.4,Math.sin(a)*rr,.025,.8+k*.15,.025,0,0,(k-1)*.12)}
  ctx.colliders.push({type:'c',x:o.x,z:o.z,r:r+.2});ctx.map.push({type:'water',x:o.x,z:o.z,r});ctx.sounds.water.push(new T.Vector3(o.x,0,o.z));
  ctx.emitters.push({pos:new T.Vector3(o.x,.5,o.z),rate:2,count:1,spread:r*.8,spreadY:.3,vel:[0,.2,0],vs:.2,life:3,size:.1,size2:.02,color:'#e8fff0',color2:'#a0ffd0',additive:true,drag:.5,wobble:.5});
 };
 B.tower=(ctx,p,o)=>{
  const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#7a4c30',{map:Tex.wood()});
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])M(g,box(),wood,sx*.9,2.2,sz*.9,.18,4.4,.18,sz*.04,0,-sx*.04);
  for(const y of [1.3,2.8])for(const r of [0,Math.PI/2]){const b=grp(g,0,y,0,r);for(const s of [-1,1])M(b,box(),wood,0,0,s*.9,1.9,.1,.1)}
  M(g,box(),wood,0,4.4,0,2.4,.14,2.4);for(const r of [0,1,2,3]){const b=grp(g,0,0,0,r*Math.PI/2);M(b,box(),wood,0,4.8,1.15,2.4,.6,.08)}
  M(g,cone(4),mat('#ffffff',{map:Tex.roof('#b8542f')}),0,6.1,0,2.1,1.6,2.1,0,Math.PI/4,0);
  for(const s of [-1,1])for(const y of [0])M(g,box(),wood,1.15+s*0,y+2.2,s*.25,.06,4.4,.06);for(let k=0;k<10;k++)M(g,box(),wood,1.15,.3+k*.42,0,.06,.05,.55);
  M(g,box(),mat('#d9483b',{side:T.DoubleSide}),0,7.3,0,.03,.6,.9);M(g,cyl(1,6),wood,0,6.9,0,.03,1.2,.03);
  ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:1.1,hd:1.1,rot:o.rot||0,h:6.8});ctx.map.push({type:'tower',x:o.x,z:o.z,r:1.3});
 };
 // A lost item for collect quests.
 B.item=(ctx,p,o)=>{
  const g=grp(p.root,o.x,.55,o.z);let m;
  if(o.kind==='map'){M(g,box(),mat('#f4e2b0'),0,0,0,.42,.02,.3);M(g,box(),mat('#c0392b'),0,.02,0,.05,.025,.31);}
  else if(o.kind==='ticket'){M(g,box(),mat('#ffd34a',{emissive:new T.Color('#553300'),emissiveIntensity:.4}),0,0,0,.36,.02,.18);M(g,box(),mat('#d9483b'),-.1,.015,0,.04,.02,.19)}
  else{M(g,box(),mat('#2a3a7a'),0,0,0,.26,.05,.34);M(g,box(),mat('#ffd36b',{metalness:.6}),0,.03,0,.1,.01,.1)}
  g.rotation.x=-.5;
  const pos=wp(g,0,0,0);const h=halo(ctx,p.root,pos.x,pos.y,pos.z,'#fff1a0',1.3,.75);
  return {group:g,halo:h};
 };
 return {B,mat,M,grp,halo,wp,windowMat,lampMat,shroomMat,shroomList,box,cyl,sph,ico,cone};
})();
// Animated water surface shared by rivers, ponds and fountains.
const Water=(()=>{
 const T=THREE,list=[];
 function material(color='#58b8d8',deep='#1d6f9a'){
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
   uniforms:{...T.UniformsLib.fog,time:{value:0},c1:{value:new T.Color(color)},c2:{value:new T.Color(deep)}},
   vertexShader:`varying vec2 vUv;varying vec3 vW;
   #include <fog_pars_vertex>
   void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,
   fragmentShader:`uniform float time;uniform vec3 c1,c2;varying vec2 vUv;varying vec3 vW;
   #include <fog_pars_fragment>
   void main(){vec2 p=vW.xz*.9;float w=sin(p.x*2.1+time*1.3)*sin(p.y*1.7-time*1.1)+.5*sin((p.x+p.y)*3.7+time*2.);
   float spark=smoothstep(.92,1.,sin(p.x*6.+time*2.3+sin(p.y*5.+time))*sin(p.y*7.-time*1.7));
   vec3 col=mix(c2,c1,.55+.25*w)+vec3(spark)*.7;
   gl_FragColor=vec4(col,.86);
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`});
  list.push(m);return m;
 }
 function lava(){
  const m=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsLib.fog,time:{value:0}},
   vertexShader:`varying vec3 vW;
   #include <fog_pars_vertex>
   void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,
   fragmentShader:`uniform float time;varying vec3 vW;
   #include <fog_pars_fragment>
   void main(){vec2 p=vW.xz*.6;float n=sin(p.x*2.3+time*.7)*sin(p.y*2.1-time*.5)+.5*sin((p.x-p.y)*4.1+time*1.3)+.25*sin(p.x*9.+p.y*7.-time*2.);
   vec3 c=mix(vec3(.55,.06,.02),vec3(1.,.45,.05),smoothstep(-.6,.8,n));c=mix(c,vec3(1.,.9,.4),smoothstep(1.,1.45,n));gl_FragColor=vec4(c*1.25,1.);
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`});list.push(m);return m}
 function update(t){for(const m of list)m.uniforms.time.value=t}
 return {material,lava,update};
})();
