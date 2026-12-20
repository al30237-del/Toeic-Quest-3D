// Reusable scenery and character geometry. Local +Z points towards the viewer.
const Art=(()=>{
 const T=THREE, materials=new Map(), shapes=new Map();
 const shape=(key,make)=>{if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)};
 function paint(c,bright=false){
  const id=c+":"+bright;
  if(!materials.has(id))materials.set(id,bright?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.8}));
  return materials.get(id);
 }
 function at(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(p,x=0,y=0,z=0)=>at(p,new T.Group(),x,y,z);
 function piece(p,g,c,x,y,z,w,h,d,lit=false){
  const m=at(p,new T.Mesh(g,paint(c,lit)),x,y,z);
  m.scale.set(w,h,d);m.castShadow=!lit;m.receiveShadow=true;return m;
 }
 const orb=(p,c,x,y,z,w,h=w,d=w,lit=false)=>piece(p,shape("orb",()=>new T.SphereGeometry(1,20,14)),c,x,y,z,w,h,d,lit);
 const rock=(p,c,x,y,z,w,h=w,d=w)=>piece(p,shape("rock",()=>new T.DodecahedronGeometry(1)),c,x,y,z,w,h,d);
 const box=(p,c,x,y,z,w,h,d)=>piece(p,shape("box",()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
 const tube=(p,c,x,y,z,r,h,top=1,n=12,lit=false)=>piece(p,shape('c'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n)),c,x,y,z,r,h,r,lit);
 const ring=(p,c,x,y,z,r,thick,lit=false)=>piece(p,shape('r'+thick,()=>new T.TorusGeometry(1,thick,8,48)),c,x,y,z,r,r,r,lit);
 function crystal(p,c,x,y,z,r,h,lit=false){
  return piece(p,shape('gem',()=>new T.OctahedronGeometry()),c,x,y,z,r,h,r,lit)
 }
 // Batch static geometry per material, retaining shadows.
 function batch(parent){
  parent.updateWorldMatrix(true,true);
  const inverse=parent.matrixWorld.clone().invert(),sets=new Map();
  parent.traverse(m=>{
   if(!m.isMesh)return;
   const k=m.geometry.uuid+m.material.uuid;
   if(!sets.has(k))sets.set(k,[]);
   sets.get(k).push(m)
  });
  parent.clear();
  for(const set of sets.values()){
   const first=set[0],b=new T.InstancedMesh(first.geometry,first.material,set.length);
   set.forEach((m,i)=>b.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld)));
   b.castShadow=first.castShadow;b.receiveShadow=true;parent.add(b)
  }
 }
 const gold='#ffbd55',dark='#211e39',cream='#fff3da';
 function hero(p,id){
  const root=group(p),body=group(root),mage=id==='mage',knight=id==='knight';
  const coat=mage?'#6953d2':knight?'#396bb1':'#358f81',hair=mage?'#b892fc':knight?'#f1bc67':'#ff8669';
  const boots=[];
  for(let i of [-1,1]){
   boots.push(orb(root,'#472840',i*.16,.14,.035,.145,.145,.195));
   orb(body,coat,i*.31,.63,0,.145,.245,.15).rotation.z=i*.32;
   orb(body,'#ffd3a4',i*.39,.48,.09,.108);
  }
  tube(body,coat,0,.53,0,.39,.54,.65);
  tube(body,gold,0,.292,0,.399,.047,.96);
  tube(body,'#48264a',0,.56,0,.331,.1,.96);
  orb(body,gold,0,.56,.329,.07);
  orb(body,knight?'#c63e46':coat,0,.59,-.218,.416,.48,.208);
  ring(body,gold,0,.837,0,.32,.18).rotation.x=Math.PI/2;
  orb(body,hair,0,1.24,-.07,.53,.55,.5);
  orb(body,'#ffd2a3',0,1.196,.09,.467,.45,.424);
  for(let side of [-1,1]){
   orb(body,hair,side*.41,1.245,.22,.117,.31,.155);
   orb(body,dark,side*.173,1.165,.492,.05,.088,.026);
   orb(body,'#ffffff',side*.173+.009,1.204,.516,.017);
   orb(body,'#f18e83',side*.288,1.072,.41,.06,.028,.025);
   orb(body,hair,side*.158,1.51,.354,.237,.131,.116).rotation.z=side*.43;
  }
  orb(body,'#923d4f',0,1.047,.49,.041,.016,.012);
  if(mage){
   const hat=group(body,0,1.6,-.02);hat.rotation.z=-.12;
   tube(hat,'#3f3382',0,0,0,.744,.074,.95,32);tube(hat,gold,0,-.032,0,.748,.023,1,32);
   tube(hat,coat,0,.285,0,.524,.58,.42,24);
   tube(hat,'#352268',0,.119,0,.47,.12,.88,24);
   tube(hat,coat,.11,.673,0,.249,.48,0,20).rotation.z=-.61;
   crystal(hat,gold,0,.157,.47,.11,.16);orb(hat,gold,.27,.864,0,.073);
   const wand=group(body,.44,.52,.15);wand.rotation.z=-.17;
   tube(wand,'#864634',0,.16,0,.04,1.25);
   ring(wand,gold,0,.86,0,.174,.17);crystal(wand,'#99fffb',0,.86,0,.083,.155,true)
  }else if(knight){
   orb(body,'#7794b6',0,1.532,-.054,.57,.343,.55);
   tube(body,gold,0,1.48,-.03,.56,.069,1,24);
   orb(body,'#e4445b',0,1.895,-.11,.1,.18,.39);
   box(body,'#dbeeff',.49,.88,.22,.125,.83,.08);
   crystal(body,'#dbeeff',.49,1.29,.22,.09,.17);
   box(body,gold,.49,.539,.22,.39,.071,.112);
   orb(body,'#325bae',-.41,.634,.238,.307,.372,.112);
   ring(body,gold,-.41,.634,.291,.285,.102);crystal(body,gold,-.41,.634,.356,.11,.215);
  }else{
   for(let i of [-1,1]){
    orb(body,cream,i*.23,1.96,-.06,.14,.462,.102).rotation.z=-i*.28;
    orb(body,'#f99799',i*.23,1.96,.013,.081,.36,.049).rotation.z=-i*.28;
   }
   ring(body,'#ac6433',.56,.725,.13,.4,.087).scale.x=.17;
   box(body,gold,.56,.727,.13,.021,.8,.02);
   orb(body,coat,0,1.54,0,.53,.24,.48);
  }
  return {root,body,boots}
 }
 function monster(p,s){
  const m=group(p),c=s.monsterColor,type=s.monster;
  orb(m,c,0,.53,0,.74,.59,.65);
  for(let i of [-1,1]){
   orb(m,dark,i*.209,.543,.618,.062,.109,.038);
   orb(m,cream,i*.214,.586,.65,.022);
   orb(m,'#ff9395',i*.362,.428,.555,.081,.036,.02);
   if(['dragon','imp','goblin','owl','kraken'].includes(type)){
    tube(m,gold,i*.4,1,0,.176,.578,0,7).rotation.z=-i*.5;
    for(let j=0;j<3;j++)orb(m,c,i*(.72+j*.147),.59+j*.16,-.166,.34,.152,.12).rotation.z=i*.69;
   }
   if(['crab','kraken','robot'].includes(type)){
    orb(m,c,i*.812,.386,0,.245,.29,.269);
    for(let j=0;j<3;j++)orb(m,c,i*(.38+j*.208),.115,.42-j*.25,.145,.138,.323)
   }
  }
  orb(m,dark,0,.406,.64,.078,.033,.02);
  if(type==='mushroom'){
   orb(m,'#d94253',0,1.045,0,.925,.473,.795);
   for(let i=-1;i<=1;i++)orb(m,cream,.49*i,1.222,.71-Math.abs(i)*.15,.128,.112,.078)
  }else if(type==='robot')box(m,'#405c75',0,.93,0,1.17,.353,.896);
  else if(type==='crystal'){for(let i=-1;i<=1;i++)crystal(m,'#94f2ff',i*.33,1,0,.195,.67-.2*Math.abs(i)).rotation.z=-i*.38}
  else if(s.boss){
   tube(m,gold,0,1.13,0,.292,.21,1.3);
   for(let i=0;i<6;i++)tube(m,gold,.31*Math.sin(i*1.047),1.299,.31*Math.cos(i*1.047),.104,.22,0);
  }else{orb(m,'#aff694',-.145,1.155,0,.261,.064,.128).rotation.z=-.43;orb(m,'#77c656',.13,1.14,0,.2,.05,.119).rotation.z=.41}
  orb(m,'#ffffff',-.372,.858,.347,.128,.056,.042).rotation.z=.53;
  return m;
 }
 return {group,orb,rock,box,tube,ring,crystal,batch,hero,monster}
})();
