// Skeletal chibi characters: a bone hierarchy, toon materials with ink outlines, swappable faces,
// procedural animation clips with cross-fading, and data-driven equipment looks.
const Rig=(()=>{
 const T=THREE,geos=new Map();
 const geo=(k,make)=>{if(!geos.has(k))geos.set(k,make());return geos.get(k)};
 const sphere=()=>geo('s',()=>new T.SphereGeometry(1,20,14));
 const capsule=()=>geo('cap',()=>new T.CapsuleGeometry(1,1,5,10));
 const cone=n=>geo('cone'+n,()=>new T.ConeGeometry(1,1,n||16));
 const cyl=(top=1,n=14)=>geo('cyl'+top+n,()=>new T.CylinderGeometry(top,1,1,n));
 const torus=t=>geo('tor'+t,()=>new T.TorusGeometry(1,t,8,22));
 const boxg=()=>geo('box',()=>new T.BoxGeometry(1,1,1));
 const lathe=(k,pts,seg=18)=>geo('l'+k,()=>{const p=pts[0][1]>pts.at(-1)[1]?[...pts].reverse():pts;return new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),seg)});
 // Sculpted tapered hair lock (teardrop strand) with lightweight 10 segments.
 const lockGeo=()=>lathe('hlock',[[0,-1],[.3,-.72],[.64,-.22],[.86,.26],[.8,.68],[.46,.94],[0,1]],10);
 const outlineMats=new Map();
 function outline(color='#3a233b'){
  if(!outlineMats.has(color))outlineMats.set(color,new T.ShaderMaterial({side:T.BackSide,
   uniforms:{color:{value:new T.Color(color)}},
   vertexShader:'void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);mv.xyz+=n*clamp(-mv.z*.0022,.0045,.036);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 color;void main(){gl_FragColor=vec4(color,1.);\n#include <colorspace_fragment>\n}'}));
  return outlineMats.get(color);
 }
 const toon=(c,extra={})=>new T.MeshToonMaterial({color:c,gradientMap:Tex.ramp(),...extra});
 // Hero looks. Equipment changes materials and adds pieces; the class keeps its silhouette.
 const HERO_LOOKS={
  mage:{skin:'#ffe2c8',hair:'#a884f5',hairStyle:'long',eye:'#6b46dc',outfit:'robe',main:'#5842c6',second:'#2e2272',trim:'#ffc956',hat:'wizard',weapon:'staff',lash:true},
  knight:{skin:'#ffddc2',hair:'#f0b84e',hairStyle:'spiky',eye:'#2b6ec0',outfit:'armor',main:'#3b6fbe',second:'#dce8f6',trim:'#ffc956',hat:'helm',cape:'#d2404d',weapon:'sword',shield:true},
  archer:{skin:'#ffe0c6',hair:'#f48266',hairStyle:'bob',eye:'#289a74',outfit:'tunic',main:'#2b9882',second:'#f8ecd6',trim:'#ba6834',hat:'bunny',weapon:'bow',quiver:true,lash:true}
 };
 const WEAPON_THEMES={
  none:{metal:'#e6effa',gem:'#9ffcff',wood:'#8f573b',glow:'#8ff8ff',size:1},
  w1:{metal:'#ffd670',gem:'#fff3a8',wood:'#7f4fa4',glow:'#fff2a0',size:.98,star:true},
  w2:{metal:'#dff0ff',gem:'#9fd6ff',wood:'#42608e',glow:'#a8dcff',size:1.15,moon:true},
  w3:{metal:'#ffd290',gem:'#ffa4dc',wood:'#f6f2ff',glow:'#ffc6ec',size:1.25,crystal:true},
  w4:{metal:'#52407a',gem:'#cb72ff',wood:'#291f42',glow:'#d990ff',size:1.35,dark:true}
 };
 const ARMOR_THEMES={
  a1:{cloak:'#5e8249',hood:true},
  a2:{main:'#a4bad4',second:'#f2f7fd',trim:'#ffd670',pauldron:'#e6effa'},
  a3:{main:'#c23844',second:'#ffdfb2',trim:'#ffd354',pauldron:'#962230',scales:true},
  a4:{main:'#32b0ae',second:'#ffd6e0',trim:'#fff2f6',pauldron:'#ffa4ba',shell:true}
 };

 function ribbon(parent,part,mat,x,y,z,s=1,rx=0,ry=0,rz=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);parent.add(g);
  for(const sx of [-1,1]){
   part(g,cone(10),mat,sx*.065,0,0,.055,.11,.028,0,0,sx*1.45,true);
   part(g,boxg(),mat,sx*.035,-.065,-.005,.028,.09,.012,0,0,sx*.22,true);
  }
  part(g,sphere(),mat,0,0,.008,.032,.032,.024,0,0,0,true);
  return g;
 }

 function make(look,opts={}){
  const root=new T.Group(),B={},meshes=[],ink=opts.ink||'#3a233b',lines=opts.outline!==false;
  const hairCol=new T.Color(look.hair||'#7a5a4a');
  const hairHiCol=hairCol.clone().lerp(new T.Color('#ffffff'),.58);
  const mats={
   skin:toon(look.skin),
   hair:toon(look.hair),
   hairHi:new T.MeshBasicMaterial({color:hairHiCol,transparent:true,opacity:.62}),
   main:toon(look.main||'#557'),
   second:toon(look.second||'#eee'),
   trim:toon(look.trim||'#fc6',{emissive:new T.Color(look.trim||'#fc6').multiplyScalar(.12)}),
   dark:toon('#3f2c39'),
   boot:toon(look.boot||'#633f36'),
   white:toon('#ffffff'),
   pink:toon('#ffa6b6'),
   cape:toon(look.cape||'#d64552',{side:T.DoubleSide}),
   hat:toon(look.main||'#557'),
   hat2:toon(look.second||'#eee')
  };
  const bone=(name,parent,x,y,z)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);B[name]=g;return g};
  function part(parent,g,mat,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,noLine){
   const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);
   m.castShadow=!noLine;m.receiveShadow=false;parent.add(m);meshes.push(m);
   if(lines&&!noLine){const o=new T.Mesh(g,outline(ink));o.castShadow=false;m.add(o)}
   return m;
  }
  const s=look.scale||1;
  root.scale.setScalar(s);
  // Soft ground contact shadow so characters feel grounded and cute.
  const blob=new T.Mesh(geo('cblob',()=>new T.CircleGeometry(1,24)),new T.MeshBasicMaterial({color:'#181024',transparent:true,opacity:.22,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=.018;blob.scale.setScalar(.42);root.add(blob);
  const hips=bone('hips',root,0,.58,0),spine=bone('spine',hips,0,.05,0),chest=bone('chest',spine,0,.19,0);
  const neck=bone('neck',chest,0,.19,0),head=bone('head',neck,0,.03,0);
  // Subtle cute neck
  part(neck,cyl(.85,12),mats.skin,0,.02,0,.075,.09,.075,0,0,0,true);
  // Legs & cute rounded boots with cuffs
  for(const [k,sx] of [['L',1],['R',-1]]){
   const th=bone('th'+k,hips,sx*.105,-.03,0),sh=bone('sh'+k,th,0,-.25,0),ft=bone('ft'+k,sh,0,-.25,0);
   part(th,capsule(),look.outfit==='armor'?mats.second:mats.dark,0,-.12,0,.082,.11,.082);
   part(sh,capsule(),mats.boot,0,-.13,0,.078,.1,.078);
   // Cute boot cuff + gold buckle
   part(sh,torus(.28),look.outfit==='armor'?mats.trim:mats.white,0,-.04,0,.082,.082,.082,Math.PI/2,0,0,true);
   part(ft,sphere(),mats.boot,0,-.015,.048,.094,.068,.138);
   part(ft,cyl(1,14),mats.dark,0,-.06,.042,.092,.024,.132,0,0,0,true);
   part(ft,sphere(),mats.trim,0,.03,.145,.024,.02,.016,0,0,0,true);
  }
  // Torso & layered cute outfit
  const robe=look.outfit==='robe',dress=look.outfit==='dress'||look.outfit==='apron';
  part(spine,lathe('torso',[[0,-.1],[.19,-.08],[.22,.05],[.2,.19],[.16,.31],[.1,.38],[0,.4]]),mats.main,0,-.02,0,1,1,.86);
  part(hips,sphere(),mats.main,0,.02,0,.21,.13,.18);
  if(robe||dress){
   const pts=robe?[[.19,.12],[.25,0],[.34,-.28],[.43,-.51],[0,-.52]]:[[.19,.1],[.27,-.04],[.36,-.31],[0,-.32]];
   B.skirt=new T.Group();hips.add(B.skirt);
   part(B.skirt,lathe(robe?'robe':'dress',pts),mats.main,0,0,0,1,1,.92);
   // Inner lace petticoat peek
   part(B.skirt,torus(.13),mats.white,0,robe?-.505:-.305,0,robe?.425:.355,robe?.425:.355,.28,Math.PI/2,0,0,true);
   part(B.skirt,torus(.1),mats.trim,0,robe?-.475:-.275,0,robe?.41:.34,robe?.41:.34,.25,Math.PI/2,0,0,true);
   if(look.outfit==='apron'){
    part(B.skirt,boxg(),mats.second,0,-.14,.27,.29,.34,.028,-.18);
    part(B.skirt,boxg(),mats.white,0,-.22,.3,.14,.1,.02,-.18,0,0,true);
   }
  }else{
   part(hips,lathe('tunic',[[.2,.08],[.26,-.02],[.31,-.18],[0,-.19]]),look.outfit==='armor'?mats.second:mats.main,0,0,0,1,1,.92);
   part(hips,torus(.1),mats.trim,0,-.17,0,.3,.3,.25,Math.PI/2,0,0,true);
  }
  // Waist belt + cute buckle / bow
  part(spine,torus(.21),mats.trim,0,0,0,.21,.21,.28,Math.PI/2,0,0,true);
  if(look.lash&&!look.beard){
   ribbon(spine,part,mats.trim,0,.01,.21,.95);
  }else{
   part(spine,boxg(),mats.trim,0,0,.205,.08,.07,.03,0,0,0,true);
   part(spine,sphere(),mats.second,0,0,.218,.025,.025,.018,0,0,0,true);
  }
  if(look.outfit==='armor'){
   part(chest,sphere(),mats.second,0,.02,.04,.235,.195,.195);
   part(chest,boxg(),mats.trim,0,.04,.21,.035,.13,.02,0,0,0,true);
   part(chest,boxg(),mats.trim,0,.065,.21,.1,.032,.02,0,0,0,true);
   part(chest,sphere(),mats.main,0,.065,.222,.026,.026,.016,0,0,0,true);
  }
  if(look.outfit==='tunic'){
   part(chest,lathe('collar',[[0,.09],[.2,.07],[.25,-.02],[0,-.04]]),mats.second,0,.11,0,1,1,.92);
   ribbon(chest,part,mats.trim,0,.09,.195,.75);
   // Cute side pouch
   part(hips,boxg(),mats.boot,-.22,-.04,.06,.09,.1,.07,0,.2,.15);
   part(hips,sphere(),mats.trim,-.23,-.02,.1,.02,.02,.015,0,0,0,true);
  }
  if(look.outfit==='robe'){
   part(chest,lathe('mantle',[[0,.11],[.19,.09],[.29,-.04],[.27,-.11],[0,-.11]]),mats.second,0,.11,0,1,1,.95);
   part(chest,torus(.08),mats.trim,0,.01,0,.275,.275,.25,Math.PI/2,0,0,true);
   // Star brooch on mantle
   part(chest,geo('star',()=>new T.OctahedronGeometry(1)),mats.trim,0,.08,.215,.055,.07,.028,0,0,0,true);
   part(chest,sphere(),new T.MeshBasicMaterial({color:'#aef8ff'}),0,.08,.235,.022,.022,.014,0,0,0,true);
  }
  if(dress){
   part(chest,lathe('dcollar',[[0,.08],[.19,.06],[.24,-.02],[0,-.03]]),mats.white,0,.11,0,1,1,.92);
   ribbon(chest,part,mats.trim,0,.085,.19,.75);
  }
  // Arms with puff shoulders & cute hands
  for(const [k,sx] of [['L',1],['R',-1]]){
   const sho=bone('sho'+k,chest,sx*.195,.13,0),ua=bone('ua'+k,sho,0,0,0),fa=bone('fa'+k,ua,0,-.21,0),hd=bone('hd'+k,fa,0,-.19,0);
   part(sho,sphere(),robe||dress?mats.second:mats.main,0,.01,0,robe||dress?.105:.092);
   if(look.outfit==='armor')part(sho,sphere(),mats.second,sx*.02,.03,0,.115,.075,.115,0,0,-sx*.25);
   part(ua,capsule(),mats.main,0,-.1,0,.062,.092,.062);
   part(fa,capsule(),robe?mats.main:mats.skin,0,-.095,0,.056,.085,.056);
   if(robe){
    part(fa,cyl(1.45,14),mats.second,0,-.155,0,.082,.055,.082);
    part(fa,torus(.16),mats.trim,0,-.178,0,.082,.082,.082,Math.PI/2,0,0,true);
   }else if(look.outfit==='armor'){
    part(fa,cyl(1.1,12),mats.second,0,-.11,0,.066,.09,.066);
    part(fa,torus(.18),mats.trim,0,-.155,0,.066,.066,.066,Math.PI/2,0,0,true);
   }else{
    part(fa,torus(.22),mats.white,0,-.02,0,.06,.06,.06,Math.PI/2,0,0,true);
   }
   part(hd,sphere(),mats.skin,0,-.02,0,.064,.066,.058);
   B['slot'+k]=bone('slot'+k,hd,0,-.04,.02);
  }
  // Cute rounded chibi head (balanced Nendoroid proportion)
  const R=.435;
  B.headMesh=part(head,sphere(),mats.skin,0,R*.88,0,R,R*.95,R*.93);
  const faceGeo=geo('face3',()=>new T.SphereGeometry(1,28,18,Math.PI/2-.92,1.84,.96,1.24));
  const faceMat=new T.MeshBasicMaterial({map:Tex.face(look.eye,'open',look),transparent:true,depthWrite:false});
  const face=new T.Mesh(faceGeo,faceMat);face.position.set(0,R*.88,.006);face.scale.set(R*1.015,R*.965,R*.945);face.renderOrder=2;head.add(face);
  // Cute small ears
  for(const sx of [-1,1]){
   part(head,sphere(),mats.skin,sx*R*.97,R*.82,-.03,.064,.086,.052);
   part(head,sphere(),mats.pink,sx*R*.97,R*.82,.004,.032,.046,.022,0,0,0,true);
  }
  hair(look,head,part,mats,R,B);
  hat(look,head,part,mats,R,B);
  if(look.cape){
   B.cape=new T.Group();B.cape.position.set(0,.28,-.19);chest.add(B.cape);
   const capeGeo=geo('cape',()=>{const g=new T.PlaneGeometry(.48,.66,8,10);g.translate(0,-.33,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.9*Math.abs(y),x=p.getX(i)*k;p.setX(i,x);p.setZ(i,-.1*Math.pow(Math.abs(y),1.3)+1.1*x*x-.02*Math.sin(x*30)*Math.abs(y))};g.computeVertexNormals();return g});
   part(B.cape,capeGeo,mats.cape,0,0,0,1,1,1,0,0,0);
   // Gold clasps on cape shoulders
   for(const sx of [-1,1])part(chest,sphere(),mats.trim,sx*.16,.16,.11,.034,.034,.024,0,0,0,true);
  }
  if(look.beard)part(head,sphere(),toon(look.beard),0,R*.38,R*.62,.2,.23,.12,.3);
  if(look.quiver){
   const q=new T.Group();q.position.set(.12,.14,-.22);q.rotation.z=-.48;chest.add(q);
   part(q,cyl(1.08,14),mats.trim,0,0,0,.072,.35,.072);
   part(q,torus(.18),mats.second,0,.14,0,.076,.076,.076,Math.PI/2,0,0,true);
   const fcols=['#ffffff','#ff9eb5','#ffe08a'];
   for(let i=0;i<3;i++){
    part(q,cyl(1,6),mats.boot,(i-1)*.026,.2,0,.008,.12,.008,0,0,0,true);
    part(q,cone(4),toon(fcols[i]),(i-1)*.026,.27,0,.026,.065,.02,0,0,0,true);
   }
   B.back=q;
  }
  // Props held in hands (NPCs)
  const prop={};
  if(look.prop==='stick'){const g=new T.Group();B.slotR.add(g);g.rotation.x=.2;part(g,cyl(1,8),mats.boot,0,-.2,0,.025,1.05,.025);part(g,sphere(),mats.trim,0,.33,0,.052);prop.stick=g}
  if(look.prop==='hammer'){const g=new T.Group();B.slotR.add(g);g.rotation.x=1.1;part(g,cyl(1,8),mats.boot,0,.12,0,.03,.5,.03);part(g,boxg(),toon('#9aa8b8'),0,.38,0,.2,.12,.12);part(g,boxg(),mats.trim,0,.38,0,.21,.03,.13,0,0,0,true);prop.hammer=g}
  if(look.prop==='book'){const g=new T.Group();B.slotL.add(g);g.rotation.set(-1.2,0,.2);part(g,boxg(),toon('#7e45a8'),0,0,.05,.18,.24,.05);part(g,boxg(),mats.white,0,0,.05,.16,.22,.055,0,0,0,true);part(g,sphere(),mats.trim,0,0,.078,.025,.025,.01,0,0,0,true);prop.book=g}
  if(look.prop==='basket'){const g=new T.Group();B.slotL.add(g);part(g,cyl(1.2,12),toon('#cf9f5d'),0,-.08,.08,.11,.1,.11);part(g,torus(.1),toon('#a6793f'),0,.02,.08,.11,.11,.11,0,0,0);for(let i=0;i<3;i++)part(g,sphere(),toon(['#ff6262','#ffd342','#82db60'][i]),(i-1)*.05,.0,.08,.042);prop.basket=g}
  const char={root,B,mats,meshes,look,face,faceMat,R,equipGroup:null,anim:null,height:1.8*s};
  char.anim=Animator(char);
  char.setFace=state=>{const t=Tex.face(look.eye,state,look);if(faceMat.map!==t){faceMat.map=t;faceMat.needsUpdate=true}};
  char.setCombat=on=>{if(char.bow){char.bow.visible=on;char.bowBack.visible=!on}};
  if(opts.weapons!==false&&look.weapon)equip(char,{});
  return char;
 }

 function hair(look,head,part,mats,R,B){
  const y=R*.88,h=mats.hair;
  if(look.hairStyle==='bald'){part(head,sphere(),h,0,y-.02,-.06,R*1.0,R*.6,R*.9);return}
  // Main hair cap (fuller, soft dome)
  part(head,sphere(),h,0,y+.06,-.07,R*1.07,R*1.02,R*1.03);
  // Subtle anime halo shine on upper hair crown
  if(!look.beard&&!look.hat){
   part(head,torus(.045),mats.hairHi,0,y+R*.56,-.02,R*.78,R*.78,R*.24,Math.PI/2-.2,0,0,true);
  }
  // Full, cute parted bangs (soft swept cushions framing forehead, clean without noisy inner outlines)
  for(const sx of [-1,1]){
   part(head,sphere(),h,sx*R*.4,y+R*.53,R*.69,R*.52,R*.34,R*.34,-.24,sx*.3,-sx*.32,true);
   part(head,sphere(),h,sx*R*.74,y+R*.34,R*.46,R*.34,R*.42,R*.32,-.1,sx*.58,-sx*.22,true);
  }
  // Soft center accent lock
  part(head,lockGeo(),h,0,y+R*.58,R*.87,.09,.15,.065,-.32,0,.04,true);
  // Soft cheek-framing side locks (clean silhouette, no inner black lines crowding the cheeks)
  if(look.hairStyle==='long'||look.hairStyle==='bob'||look.hairStyle==='bun'){
   for(const sx of [-1,1]){
    part(head,lockGeo(),h,sx*R*.86,y-.14,.2,.095,.25,.085,.1,sx*.12,sx*.1,true);
   }
  }
  if(look.hairStyle==='long'){
   // Flowing layered back hair
   part(head,sphere(),h,0,y-.16,-.22,R*.96,R*1.06,R*.56);
   for(const sx of [-1,1]){
    part(head,lockGeo(),h,sx*R*.58,y-.44,-.26,.16,.34,.13,.1,sx*.15,sx*.08,true);
    part(head,lockGeo(),h,sx*R*.92,y-.34,.08,.095,.28,.082,.05,0,sx*.06);
   }
   part(head,lockGeo(),h,0,y-.46,-.32,.19,.34,.13,.12,0,0,true);
   if(look.lash&&!look.hat)ribbon(head,part,mats.trim,R*.62,y+R*.72,.14,.85,-.2,.4,-.35);
  }else if(look.hairStyle==='bob'){
   // Fluffy inward-curled bob
   for(const sx of [-1,1]){
    part(head,sphere(),h,sx*R*.84,y-.12,-.02,.17,.28,.26,0,0,sx*.18);
   }
   part(head,sphere(),h,0,y-.08,-.2,R*.98,R*.82,R*.62);
  }else if(look.hairStyle==='spiky'){
   // Only add crown spikes if not wearing a closed helmet (prevents clipping!)
   if(look.hat!=='helm'){
    for(let i=0;i<6;i++){
     const a=i/6*Math.PI*2+.2;
     part(head,lockGeo(),h,Math.sin(a)*R*.55,y+R*.74,Math.cos(a)*R*.5-.08,.12,.25,.11,Math.cos(a)*.7-.25,0,-Math.sin(a)*.7);
    }
   }
   for(const sx of [-1,1])part(head,lockGeo(),h,sx*R*.9,y-.1,.1,.095,.2,.095,.05,0,sx*.18);
  }else if(look.hairStyle==='bun'){
   part(head,sphere(),h,0,y+R*1.04,-.12,.22,.2,.22);
   part(head,torus(.28),mats.trim,0,y+R*.9,-.1,.16,.16,.16,1.3,0,0,true);
   ribbon(head,part,mats.trim,0,y+R*.9,.08,.95,-.3,0,0);
  }else if(look.hairStyle==='short'){
   for(const sx of [-1,1])part(head,lockGeo(),h,sx*R*.88,y-.08,.04,.095,.2,.11,0,0,sx*.14);
  }else if(look.hairStyle==='elder'){
   for(const sx of [-1,1])part(head,sphere(),h,sx*R*.88,y-.04,-.04,.14,.22,.24);
  }
  // Cute bouncing ahoge (top hair sprout) when no full-covering hat
  if(!look.hat||look.hat==='kerchief'){
   const ah=new T.Group();ah.position.set(0,y+R*.98,.06);head.add(ah);B.ahoge=ah;
   part(ah,lockGeo(),h,.03,.11,0,.042,.13,.038,.15,0,-.45);
  }
 }

 function hat(look,head,part,mats,R,B){
  const y=R*.88;
  if(look.hat==='wizard'){
   const g=new T.Group();g.position.set(0,y+R*.66,-.04);g.rotation.z=-.1;head.add(g);B.hat=g;
   part(g,cyl(.94,28),mats.hat2,0,0,0,.82,.055,.82);
   part(g,torus(.038),mats.trim,0,.022,0,.81,.81,.81,Math.PI/2,0,0,true);
   part(g,cone(24),mats.hat,0,.34,0,.46,.68,.46);
   part(g,cyl(.88,24),mats.trim,0,.065,0,.47,.085,.47,0,0,0,true);
   ribbon(g,part,mats.pink,.41,.08,.16,.8,0,1.2,0);
   const tip=new T.Group();tip.position.set(0,.61,0);tip.rotation.z=-.72;g.add(tip);
   part(tip,cone(16),mats.hat,0,.15,0,.2,.35,.2);
   part(tip,geo('star',()=>new T.OctahedronGeometry(1)),new T.MeshBasicMaterial({color:'#fff3a8'}),0,.35,0,.07,.09,.07,0,0,0,true);
   part(g,geo('star',()=>new T.OctahedronGeometry(1)),mats.trim,0,.16,.43,.08,.105,.04,0,0,0,true);
   part(g,sphere(),new T.MeshBasicMaterial({color:'#aef8ff'}),0,.16,.46,.03,.03,.02,0,0,0,true);
  }else if(look.hat==='helm'){
   // Open-front cute knight helm showing golden bangs + mini side wings + red plume
   part(head,sphere(),mats.second,0,y+.22,-.07,R*1.12,R*.72,R*1.08);
   part(head,torus(.075),mats.trim,0,y+.22,-.02,R*1.07,R*1.07,R*1.07,Math.PI/2,0,0,true);
   part(head,sphere(),toon('#e8485f'),0,y+R*1.0,-.1,.085,.22,.38);
   part(head,sphere(),toon('#ff7285'),0,y+R*1.08,-.16,.055,.13,.22,0,0,0,true);
   part(head,geo('star',()=>new T.OctahedronGeometry(1)),mats.trim,0,y+R*.62,R*.88,.06,.14,.04,-.4,0,0,true);
   for(const sx of [-1,1]){
    const wg=new T.Group();wg.position.set(sx*R*1.08,y+R*.34,-.04);wg.rotation.set(.15,sx*.2,-sx*.35);head.add(wg);
    part(wg,sphere(),mats.white,sx*.07,.06,-.02,.12,.05,.025,0,0,sx*.4);
    part(wg,sphere(),mats.white,sx*.06,.0,-.03,.1,.042,.022,0,0,sx*.15,true);
   }
  }else if(look.hat==='bunny'){
   part(head,sphere(),mats.second,0,y+.07,-.09,R*1.12,R*1.06,R*1.02);
   part(head,torus(.13),mats.white,0,y+.03,.04,R*.99,R*1.01,R*.88,0,0,0);
   for(const sx of [-1,1])part(head,sphere(),mats.white,sx*R*.78,y-R*.44,.32,.075);
   for(const [k,sx] of [['L',1],['R',-1]]){
    const e=new T.Group();e.position.set(sx*.19,y+R*.92,-.04);e.rotation.z=-sx*.22;head.add(e);B['ear'+k]=e;
    part(e,sphere(),mats.second,0,.25,0,.105,.29,.075);
    part(e,sphere(),mats.pink,0,.25,.038,.062,.21,.04,0,0,0,true);
   }
   ribbon(head,part,mats.pink,-.24,y+R*.88,.14,.9,-.15,.2,.25);
  }else if(look.hat==='cap'){
   part(head,sphere(),mats.second,0,y+.16,-.03,R*1.08,R*.66,R*1.05);
   part(head,cyl(1,18),mats.second,0,y+.14,R*.6,.24,.032,.2);
   part(head,sphere(),mats.trim,0,y+R*.82,-.03,.055);
  }else if(look.hat==='kerchief'){
   part(head,sphere(),mats.second,0,y+.12,-.04,R*1.08,R*.74,R*1.05);
   ribbon(head,part,mats.second,R*.72,y+R*.18,-.22,.85,0,1.2,0);
  }
  if(look.glasses){
   for(const sx of [-1,1])part(head,torus(.1),toon('#4a3228'),sx*.14,y+.01,R*.96,.082,.082,.082,0,0,0,true);
   part(head,boxg(),toon('#4a3228'),0,y+.02,R*.97,.11,.016,.016,0,0,0,true);
  }
 }

 // ---------- equipment ----------
 function equip(char,eq){
  if(char.equipGroup)for(const g of char.equipGroup)g.removeFromParent();
  const list=[];char.equipGroup=list;
  const look=char.look,B=char.B,mats=char.mats;
  const w=WEAPON_THEMES[eq.weapon]||WEAPON_THEMES.none,a=ARMOR_THEMES[eq.armor],acc=eq.accessory;
  const base=HERO_LOOKS[look.id]||look;
  for(const k of ['main','second','trim'])mats[k].color.set((a&&a[k])||base[k]||look[k]);
  const add=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);list.push(g);return g};
  const P=(parent,g,mat,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,noLine)=>{const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=!noLine;parent.add(m);if(!noLine){m.add(new T.Mesh(g,outline()))}return m};
  const metal=toon(w.metal,{emissive:new T.Color(w.metal).multiplyScalar(.1)}),gem=new T.MeshBasicMaterial({color:w.gem}),wood=toon(w.wood);
  char.weaponTip=null;char.style=look.weapon==='sword'?'slash':look.weapon==='bow'?'shoot':'cast';char.glow=w.glow;
  if(look.weapon==='staff'){
   const g=add(B.slotR,0,0,.02);g.rotation.x=.18;const k=w.size;
   P(g,cyl(.78,12),wood,0,.14*k,0,.028,1.18*k,.028);
   // Decorative gold rings + ribbon under head
   P(g,torus(.22),metal,0,.55*k,0,.042,.042,.042,Math.PI/2,0,0,true);
   P(g,torus(.17),metal,0,.74*k,0,.12*k,.12*k,.12*k,0,0,0);
   P(g,torus(.1),metal,0,.74*k,0,.165*k,.165*k,.165*k,0,Math.PI/3,0,true);
   const tip=new T.Group();tip.position.y=.74*k;g.add(tip);char.weaponTip=tip;
   P(tip,geo('oct',()=>new T.OctahedronGeometry(1)),gem,0,0,0,.075*k,w.crystal?.22:.13,.075*k,0,0,0,true);
   const halo=new T.Sprite(new T.SpriteMaterial({map:Tex.glow(),color:w.glow,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false}));
   halo.scale.setScalar(.36*k);tip.add(halo);
   if(w.star)for(let i=0;i<5;i++){const an=i*Math.PI*2/5;P(tip,cone(4),metal,Math.sin(an)*.11,Math.cos(an)*.11,0,.026,.075,.02,0,0,-an,true)}
   if(w.moon)P(tip,torus(.22),metal,0,0,0,.16,.16,.16,0,0,.8,true);
   if(w.dark)for(const sx of [-1,1])P(tip,cone(5),metal,sx*.1,-.04,0,.032,.18,.032,0,0,-sx*.6);
  }else if(look.weapon==='sword'){
   const g=add(B.slotR,0,0,.03);g.rotation.x=.75;const k=w.size;
   P(g,cyl(1,10),wood,0,-.04,0,.03,.15,.03);
   P(g,sphere(),metal,0,-.12,0,.042);
   P(g,boxg(),metal,0,.05,0,.22*k,.04,.065);
   for(const sx of [-1,1])P(g,sphere(),metal,sx*.11*k,.05,0,.03,.03,.03,0,0,0,true);
   const bladeMat=toon(w.dark?'#3d2c5e':'#eef7ff',{emissive:new T.Color(w.glow).multiplyScalar(.28)});
   P(g,boxg(),bladeMat,0,.37*k,0,.078*k,.6*k,.02);
   P(g,boxg(),metal,0,.35*k,0,.022*k,.52*k,.026,0,0,0,true);
   P(g,cone(4),bladeMat,0,.7*k,0,.056*k,.12*k,.015,0,Math.PI/4,0,true);
   P(g,sphere(),gem,0,.05,.04,.035,.035,.022,0,0,0,true);
   const tip=new T.Group();tip.position.y=.62*k;g.add(tip);char.weaponTip=tip;
   if(look.shield){
    const s=add(B.faL,0,-.12,.08);s.rotation.set(0,0,0);
    P(s,geo('shield',()=>new T.CylinderGeometry(1,1,1,6)),toon((a&&a.main)||'#3664be'),0,0,.02,.21,.038,.25,Math.PI/2,0,0);
    P(s,torus(.12),metal,0,0,.046,.2,.2,.2,0,0,0,true);
    P(s,geo('oct',()=>new T.OctahedronGeometry(1)),toon(w.metal),0,0,.062,.065,.1,.032,0,0,0,true);
    P(s,sphere(),gem,0,0,.075,.028,.028,.018,0,0,0,true);
   }
  }else if(look.weapon==='bow'){
   const holder=add(B.slotL,0,0,.02);
   const g=new T.Group();holder.add(g);
   const arc=geo('bow',()=>new T.TorusGeometry(.35,.024,8,28,Math.PI*1.12));
   const m=P(g,arc,wood,-.08,0,0,1,1,1,0,Math.PI/2,-Math.PI*.56);
   m.rotation.set(0,Math.PI/2,-Math.PI*.56);
   P(g,cyl(1,4),new T.MeshBasicMaterial({color:'#fff6dc'}),.0,0,0,.005,.64,.005,Math.PI/2,0,0,true);
   P(g,sphere(),metal,-.01,0,0,.042,.042,.042,0,0,0,true);
   P(g,sphere(),gem,-.01,0,.028,.026,.026,.026,0,0,0,true);
   char.bow=holder;char.weaponTip=holder;
   const back=add(B.back||B.chest,0,0,-.04);char.bowBack=back;
   const g2=g.clone(true);back.add(g2);g2.rotation.set(0,0,.9);g2.position.set(-.06,-.05,-.05);
   char.setCombat(false);
  }
  // Armor overlays
  if(a){
   if(a.pauldron){for(const k of ['L','R']){const p=add(B['sho'+k]);P(p,sphere(),toon(a.pauldron),0,.035,0,.135,.085,.135);if(a.shell)for(let i=0;i<3;i++)P(p,cone(6),toon(a.trim),(i-1)*.05*(k==='L'?1:-1),.085,0,.025,.06,.025,0,0,0,true)}}
   if(a.cloak){const c=add(B.chest,0,.28,-.16);const g=geo('cloak',()=>{const g=new T.PlaneGeometry(.64,.78,6,8);g.translate(0,-.39,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,-.08*Math.pow(Math.abs(y),1.3)-.1*Math.abs(p.getX(i)))};g.computeVertexNormals();return g});
    P(c,g,toon(a.cloak,{side:T.DoubleSide}),0,0,0,1,1,1);char.cloak=c;
    if(a.hood&&!look.hat)P(add(B.head,0,char.R*.86,-.05),sphere(),toon(a.cloak),0,.04,-.04,char.R*1.15,char.R*1.1,char.R*1.07)}
   if(a.scales)for(let i=0;i<5;i++)P(add(B.spine),sphere(),toon(a.trim),(i-2)*.08,.12,.2-.02*Math.abs(i-2),.03,.04,.015,0,0,0,true);
  }
  // Accessories
  if(acc==='c1'){const g=add(B.chest,0,.14,.195);P(g,sphere(),toon('#ffd652',{emissive:new T.Color('#553300')}),0,0,0,.055);P(g,torus(.2),toon('#d64552'),0,.055,0,.042,.042,.042,Math.PI/2,0,0,true)}
  if(acc==='c2'){const g=add(char.root,0,1.62,0);char.orbit=g;P(g,geo('oct',()=>new T.OctahedronGeometry(1)),new T.MeshBasicMaterial({color:'#9cf8ff'}),.58,0,0,.065,.11,.065,0,0,0,true);
   const sp=new T.Sprite(new T.SpriteMaterial({map:Tex.glow(),color:'#9cf8ff',transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));sp.position.set(.58,0,0);sp.scale.setScalar(.32);g.add(sp)}
  if(acc==='c3'){const g=add(B.hips,.21,.0,.13);P(g,sphere(),toon('#fff8f2'),0,0,0,.055);for(const sx of [-1,1])P(g,sphere(),toon('#fff8f2'),sx*.022,.075,0,.018,.045,.014,0,0,0,true);P(g,sphere(),toon('#ffa6b6'),0,.01,.048,.014,.012,.01,0,0,0,true)}
  if(acc==='c4'){const y=char.R*(look.hat==='wizard'?1.78:1.68);const g=add(B.head,0,y,0);
   P(g,torus(.13),toon('#ffe8f4',{emissive:new T.Color('#4a2038')}),0,0,0,.22,.22,.22,Math.PI/2,0,0,true);
   for(let i=0;i<6;i++){const an=i*Math.PI/3;P(g,geo('oct',()=>new T.OctahedronGeometry(1)),new T.MeshBasicMaterial({color:'#fff8d6'}),Math.sin(an)*.22,.05,Math.cos(an)*.22,.032,.055,.032,0,0,0,true)}}
  return char;
 }

 // ---------- animation ----------
 const lerp=(a,b,t)=>a+(b-a)*t;
 const sin=Math.sin,cos=Math.cos,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const CLIPS={
  idle:(t,c)=>({chest:[.032*sin(t*2),0,0],head:[.025*sin(t*2+1),.16*sin(t*.42),.025*sin(t*1.1)],uaL:[.05*sin(t*2),0,.14+.025*sin(t*2)],uaR:[-.05*sin(t*2),0,-.14-.025*sin(t*2)],faL:[-.16,0,0],faR:[-.24,0,0],hipsY:.01*sin(t*2)}),
  walk:(t,c,sp)=>{const p=t*10.8;const k=Math.min(1,sp);return{thL:[-.62*sin(p)*k,0,0],thR:[.62*sin(p)*k,0,0],shL:[Math.max(0,cos(p))*.92*k,0,0],shR:[Math.max(0,-cos(p))*.92*k,0,0],ftL:[-.2*sin(p)*k,0,0],ftR:[.2*sin(p)*k,0,0],
   uaL:[.58*sin(p)*k,0,.14],uaR:[-.58*sin(p)*k,0,-.14],faL:[-.36,0,0],faR:[-.46,0,0],chest:[.06,.13*sin(p)*k,0],spine:[.04,0,0],head:[-.04,-.09*sin(p)*k,.03*sin(p)*k],hipsY:-.03*k+.05*Math.abs(sin(p))*k,hipsZ:.0}},
  attack_slash:(t,c,_,ph)=>{const a=ph<.3?ease(ph/.3):1,b=ph<.3?0:ph<.5?ease((ph-.3)/.2):1,r=ph>.7?ease((ph-.7)/.3):0;
   return{uaR:[lerp(lerp(0,-2.7,a),-.3,b)*(1-r),lerp(0,-.5,a)*(1-r),-.3*(1-r)],faR:[-.5*(1-r),0,0],chest:[.1*b,lerp(.55*a,-.6,b)*(1-r),0],spine:[.25*b*(1-r),0,0],uaL:[-.4*a,0,.5*a*(1-r)],thL:[-.5*b*(1-r),0,0],shL:[.3*b*(1-r),0,0],thR:[.3*b*(1-r),0,0],hipsZ:.25*b*(1-r)}},
  attack_cast:(t,c,_,ph)=>{const a=ph<.35?ease(ph/.35):1,b=ph<.35?0:ph<.5?ease((ph-.35)/.15):1,r=ph>.72?ease((ph-.72)/.28):0;
   return{uaR:[lerp(-2.4*a,-1.5,b)*(1-r),0,-.2*(1-r)],faR:[-.3*(1-r),0,0],uaL:[-1.1*b*(1-r),0,.6*a*(1-r)],faL:[-.5,0,0],chest:[lerp(-.15*a,.15,b)*(1-r),.2*(1-r),0],head:[-.1*a*(1-r),0,0],hipsY:.05*a*(1-r),thL:[-.3*b*(1-r),0,0]}},
  attack_shoot:(t,c,_,ph)=>{const a=ph<.4?ease(ph/.4):1,rel=ph>.45?1:0,r=ph>.72?ease((ph-.72)/.28):0;
   return{uaL:[-1.55*a*(1-r),-.1,.15],faL:[-.05,0,0],uaR:[-1.5*a*(1-r),.35*a*(1-r),-.2*a*(1-r)],faR:[(-1.9*a+1.5*rel*a)*(1-r),0,0],chest:[0,-.75*a*(1-r),0],head:[0,.7*a*(1-r),0],thL:[-.25*a*(1-r),0,0],thR:[.2*a*(1-r),0,0],spine:[-.06*rel*(1-r),0,0]}},
  hit:(t,c,_,ph)=>{const a=sin(Math.min(1,ph)*Math.PI);return{spine:[-.45*a,0,.1*a],head:[-.35*a,0,0],uaL:[-.5*a,0,.9*a],uaR:[-.5*a,0,-.9*a],hipsZ:-.18*a,thL:[-.2*a,0,0]}},
  skill:(t,c,_,ph)=>{const a=ph<.25?ease(ph/.25):1,r=ph>.8?ease((ph-.8)/.2):0,k=a*(1-r);return{uaL:[-.4*k,0,2.5*k],uaR:[-.4*k,0,-2.5*k],faL:[-.2,0,0],faR:[-.2,0,0],spine:[-.25*k,0,0],head:[-.35*k,0,0],hipsY:.18*k+.03*sin(t*6)*k,thL:[.2*k,0,0],thR:[.2*k,0,0],shL:[.5*k,0,0],shR:[.5*k,0,0]}},
  victory:(t,c,_,ph)=>{const j=ph<.5?sin(ph/.5*Math.PI):0,a=Math.min(1,ph*3);return{uaR:[-2.9*a,0,-.2],faR:[-.1,0,0],uaL:[-.2,0,.5*a],head:[-.15*a,0,0],hipsY:.35*j+.02*sin(t*4),shL:[.6*j,0,0],shR:[.6*j,0,0],thL:[-.4*j,0,0],thR:[-.4*j,0,0],chest:[-.1*a,0,0]}},
  defeat:(t,c,_,ph)=>{const a=ease(Math.min(1,ph*1.6));return{hipsY:-.27*a,thL:[-1.5*a,0,.1],shL:[2.3*a,0,0],thR:[-.3*a,0,-.1],shR:[1.9*a,0,0],ftR:[-.6*a,0,0],spine:[.55*a,0,0],head:[.45*a,0,0],uaL:[-.3*a,0,.3],uaR:[-.3*a,0,-.3],faL:[-.8*a,0,0],faR:[-.8*a,0,0]}},
  talk:(t)=>({uaR:[-.7+.2*sin(t*3),.3,-.2],faR:[-1.1+.25*sin(t*4),0,0],head:[.06*sin(t*5),.1*sin(t*1.3),.06*sin(t*2)],chest:[0,.08*sin(t*1.3),0]}),
  wave:(t)=>({uaR:[-.3,0,-2.6],faR:[0,0,-.4+.5*sin(t*9)],head:[0,0,.12],chest:[0,0,.05]}),
  pickup:(t,c,_,ph)=>{const a=sin(Math.min(1,ph)*Math.PI);return{spine:[.6*a,0,0],chest:[.3*a,0,0],uaL:[-1*a,0,.2],uaR:[-1*a,0,-.2],hipsY:-.12*a,thL:[-.7*a,0,0],thR:[-.7*a,0,0],shL:[1.2*a,0,0],shR:[1.2*a,0,0]}},
  sit:()=>({hipsY:-.3,thL:[-1.5,0,.1],thR:[-1.5,0,-.1],shL:[1.5,0,0],shR:[1.5,0,0]})
 };
 const DUR={attack_slash:.75,attack_cast:.85,attack_shoot:.8,hit:.42,skill:1.15,pickup:.6,victory:1.2,defeat:1.2};
 const HOLD={victory:1,defeat:1};
 const BONES='hips spine chest neck head thL thR shL shR ftL ftR uaL uaR faL faR'.split(' ');
 function Animator(char){
  let t=Math.random()*10,speed=0,action=null,actT=0,actW=0,loop=null,loopW=0,blink=2+Math.random()*3,faceHold=0;
  const pose={};
  function play(name,o={}){
   if(CLIPS[name]&&!DUR[name]){loop=name;return}
   action={name,o};actT=0;if(o.face)char.setFace(o.face),faceHold=DUR[name]||1;
  }
  function stop(){action=null;loop=null}
  function update(dt,moveSpeed=0){
   t+=dt;speed+=(moveSpeed-speed)*Math.min(1,dt*10);
   for(const b of BONES)(pose[b]||(pose[b]=[0,0,0])).fill(0);
   let hipsY=0,hipsZ=0;
   const acc=(p,w)=>{for(const k in p){if(k==='hipsY'){hipsY+=p[k]*w;continue}if(k==='hipsZ'){hipsZ+=p[k]*w;continue}const d=pose[k];if(!d)continue;d[0]+=p[k][0]*w;d[1]+=p[k][1]*w;d[2]+=p[k][2]*w}};
   const wk=Math.min(1,speed/1.2);
   acc(CLIPS.idle(t,char),1-wk);if(wk>0)acc(CLIPS.walk(t*(.8+speed*.12),char,Math.min(1.25,speed/3)),wk);
   loopW+=((loop&&!action?1:0)-loopW)*Math.min(1,dt*6);
   if(loop&&loopW>.01){const lp=CLIPS[loop](t,char,0,0);blend(lp,loopW)}
   if(action){
    const d=DUR[action.name]||.8;actT+=dt;const ph=actT/d;
    if(ph>=1&&!HOLD[action.name]){const cb=action.o.onEnd;action=null;cb?.()}
    else{
     actW=Math.min(1,actW+dt*12);
     const p=CLIPS[action.name](t,char,0,HOLD[action.name]?Math.min(ph,1):ph);
     if(action.o.event&&!action.fired&&ph>=action.o.at){action.fired=true;action.o.event()}
     blend(p,actW);
    }
   }else actW=0;
   function blend(p,w){
    for(const b of BONES){const d=pose[b],src=p[b]||[0,0,0];for(let i=0;i<3;i++)d[i]=lerp(d[i],src[i],w)}
    hipsY=lerp(hipsY,p.hipsY||0,w);hipsZ=lerp(hipsZ,p.hipsZ||0,w);
   }
   const B=char.B;
   for(const b of BONES)if(B[b])B[b].rotation.set(pose[b][0],pose[b][1],pose[b][2]);
   B.hips.position.y=.58+hipsY;B.hips.position.z=hipsZ;
   if(B.skirt)B.skirt.rotation.x=(pose.thL[0]+pose.thR[0])*.2;
   if(B.cape)B.cape.rotation.x=.15+speed*.12+.04*sin(t*3);
   if(char.cloak)char.cloak.rotation.x=.12+speed*.12+.04*sin(t*3+1);
   if(char.orbit){char.orbit.rotation.y=t*2;char.orbit.position.y=1.62+.06*sin(t*3)}
   // Secondary cute jiggle for bunny ears and ahoge!
   if(B.earL&&B.earR){
    const wob=.08*sin(t*3.2)+speed*.045*sin(t*11);
    B.earL.rotation.z=-.22+wob;B.earR.rotation.z=.22-wob;
    B.earL.rotation.x=-.08-speed*.05;B.earR.rotation.x=-.08-speed*.05;
   }
   if(B.ahoge){B.ahoge.rotation.z=.12*sin(t*3.5)+speed*.06*sin(t*10)}
   // Blinking and expression reset
   faceHold-=dt;blink-=dt;
   if(faceHold<=0){
    if(action&&HOLD[action.name]){}
    else if(blink<0){char.setFace('blink');if(blink<-.12)blink=2+Math.random()*3.5}
    else char.setFace(char.talking&&sin(t*14)>0?'talk':'open');
   }
  }
  return {play,stop,update,get action(){return action?.name},get loop(){return loop}};
 }

 // Cute plush small companions.
 function bunny(){
  const g=new T.Group(),w=toon('#fffaf4'),p=toon('#ff9eb0'),ink=toon('#362038'),o=outline();
  const P=(ge,m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,noLine)=>{const me=new T.Mesh(ge,m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.rotation.set(rx,ry,rz);me.castShadow=true;if(!noLine)me.add(new T.Mesh(ge,o));g.add(me);return me};
  const body=P(sphere(),w,0,.17,0,.185,.16,.21);
  const head=P(sphere(),w,0,.33,.13,.15,.14,.14);
  const ears=[-1,1].map(s=>{
   const eg=new T.Group();eg.position.set(s*.065,.46,.1);g.add(eg);
   const outer=new T.Mesh(sphere(),w);outer.position.set(0,.1,0);outer.scale.set(.042,.12,.034);outer.castShadow=true;outer.add(new T.Mesh(sphere(),o));eg.add(outer);
   const inner=new T.Mesh(sphere(),p);inner.position.set(0,.1,.02);inner.scale.set(.024,.085,.018);eg.add(inner);
   return eg;
  });
  for(const s of [-1,1]){
   P(sphere(),ink,s*.058,.35,.262,.022,.028,.012,0,0,0,true);
   P(sphere(),toon('#ffffff'),s*.058-.006,.36,.272,.008,.01,.006,0,0,0,true);
   P(sphere(),p,s*.098,.31,.245,.026,.016,.012,0,0,0,true);
  }
  P(sphere(),p,0,.318,.272,.016,.012,.01,0,0,0,true);
  // Cute red scarf + fluffy cotton tail
  P(torus(.22),toon('#e85264'),0,.24,.09,.12,.12,.12,Math.PI/2+.2,0,0,true);
  P(sphere(),w,0,.18,-.21,.065,.065,.065);
  return {root:g,ears,body,head};
 }
 function cat(){
  const g=new T.Group(),c=toon('#f7ba6e'),d=toon('#fff7eb'),p=toon('#ff9eb0'),ink=toon('#362038'),o=outline();
  const P=(ge,m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,noLine)=>{const me=new T.Mesh(ge,m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.rotation.set(rx,ry,rz);me.castShadow=true;if(!noLine)me.add(new T.Mesh(ge,o));g.add(me);return me};
  P(sphere(),c,0,.17,0,.145,.13,.23);
  P(sphere(),d,0,.14,.04,.1,.09,.16,0,0,0,true);
  P(sphere(),c,0,.33,.16,.16,.145,.138);
  P(sphere(),d,0,.29,.275,.075,.055,.042,0,0,0,true);
  // Cute tabby forehead stripes
  for(const sx of [-.03,0,.03])P(boxg(),toon('#c97a32'),sx,.43,.245,.014,.042,.014,0,0,0,true);
  for(const s of [-1,1]){
   P(cone(6),c,s*.085,.465,.15,.052,.092,.036,0,0,-s*.18);
   P(cone(6),p,s*.085,.458,.172,.028,.055,.02,0,0,-s*.18,true);
   P(sphere(),ink,s*.058,.35,.292,.022,.028,.012,0,0,0,true);
   P(sphere(),toon('#ffffff'),s*.058-.006,.36,.302,.008,.01,.006,0,0,0,true);
   P(sphere(),p,s*.1,.31,.272,.024,.014,.01,0,0,0,true);
   P(capsule(),c,s*.075,.055,.12,.038,.032,.038);
   P(capsule(),c,s*.075,.055,-.12,.038,.032,.038);
   P(sphere(),d,s*.075,.02,.13,.032,.02,.036,0,0,0,true);
  }
  P(sphere(),p,0,.312,.312,.015,.011,.01,0,0,0,true);
  // Red collar + shiny golden bell
  P(torus(.22),toon('#e04856'),0,.24,.15,.11,.11,.11,Math.PI/2+.25,0,0,true);
  P(sphere(),toon('#ffd652',{emissive:new T.Color('#553300')}),0,.225,.285,.032,.032,.032,0,0,0,true);
  const tail=new T.Group();tail.position.set(0,.2,-.2);g.add(tail);
  const tm=new T.Mesh(capsule(),c);tm.scale.set(.034,.13,.034);tm.position.set(0,.13,-.035);tm.rotation.x=-.42;tm.add(new T.Mesh(capsule(),o));tail.add(tm);
  return {root:g,tail};
 }
 function sheep(){
  const g=new T.Group(),w=toon('#fffaf2'),d=toon('#453740'),p=toon('#ffa6b6'),o=outline();
  const P=(ge,m,x,y,z,sx,sy=sx,sz=sx,noLine)=>{const me=new T.Mesh(ge,m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.castShadow=true;if(!noLine)me.add(new T.Mesh(ge,o));g.add(me);return me};
  for(const [x,y,z,s] of [[0,.42,0,.31],[.15,.49,.16,.21],[-.15,.49,.16,.21],[.15,.47,-.16,.21],[-.15,.47,-.16,.21],[0,.58,0,.22],[0,.45,-.22,.18]])P(sphere(),w,x,y,z,s,s*.92,s*1.08);
  P(sphere(),d,0,.5,.35,.14,.13,.15);
  for(const s of [-1,1]){
   P(sphere(),d,s*.14,.55,.32,.075,.035,.045);
   P(sphere(),toon('#ffffff'),s*.052,.53,.492,.024,.028,.012,true);
   P(sphere(),toon('#24182a'),s*.052,.528,.502,.014,.018,.008,true);
   P(sphere(),p,s*.09,.48,.46,.024,.014,.012,true);
   P(capsule(),d,s*.12,.13,.15,.038,.07,.038);
   P(capsule(),d,s*.12,.13,-.15,.038,.07,.038);
  }
  P(sphere(),w,0,.62,.32,.11,.075,.09);
  const tail=new T.Group();tail.position.set(0,.45,-.33);g.add(tail);const t=new T.Mesh(sphere(),w);t.scale.setScalar(.08);tail.add(t);
  return {root:g,tail};
 }
 return {make,equip,bunny,cat,sheep,HERO_LOOKS,toon,outline,sphere,capsule,cone,cyl,torus,boxg,geo};
})();
