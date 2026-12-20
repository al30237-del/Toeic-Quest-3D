// Themed prop sets for chapters beyond the village and meadow. Same contract as src/props.js.
(()=>{
 const T=THREE,{B,mat,M,grp,halo,wp,box,cyl,sph,ico,cone}=Props;
 const glowM=c=>new T.MeshBasicMaterial({color:c});
 const tor=(t=.1,n=24)=>new T.TorusGeometry(1,t,8,n);
 const oct=new T.OctahedronGeometry(1);
 const col=(ctx,o,hw,hd,h,rot)=>ctx.colliders.push({type:'b',x:o.x,z:o.z,hw,hd,rot:rot??o.rot??0,h});
 const ccol=(ctx,o,r,h)=>ctx.colliders.push({type:'c',x:o.x,z:o.z,r,h});
 const mp=(ctx,o,w,d,color,type='house')=>ctx.map.push({type,x:o.x,z:o.z,w,d,rot:o.rot||0,color});
 // ---- office forest ----
 B.desk=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#c89a6a',{map:Tex.wood()}),dark=mat('#3a3a48');
  M(g,box(),wood,0,.75,0,1.6,.08,.8);for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])M(g,box(),dark,sx*.72,.37,sz*.32,.06,.74,.06);
  M(g,box(),dark,0,1.12,-.2,.7,.45,.04);M(g,box(),glowM(o.screen||'#7fd0ff'),0,1.12,-.17,.62,.38,.01);M(g,box(),dark,0,.86,-.2,.08,.18,.08);
  for(let i=0;i<3;i++)M(g,box(),mat('#fffdf4'),.5,.8+i*.03,.1,.3,.02,.4,0,i*.2,0);M(g,cyl(1,10),mat('#d9483b'),-.55,.85,.15,.06,.12,.06);
  M(g,cyl(1,12),dark,0,.45,.75,.25,.06,.25);M(g,box(),mat(o.chair||'#3f7ac8'),0,.75,.95,.45,.5,.08);M(g,box(),mat(o.chair||'#3f7ac8'),0,.5,.75,.45,.08,.42);
  col(ctx,o,.85,.5,1.4);};
 B.shelf=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38',{map:Tex.wood()});M(g,box(),wood,0,1.1,0,1.8,2.2,.5);
  const cs=['#d9483b','#3f7ac8','#ffd34a','#4f9e4f','#8a4fd0','#fff4d6'];for(let r=0;r<4;r++)for(let i=0;i<7;i++)M(g,box(),mat(cs[(i+r*2)%6]),-.7+i*.22,.38+r*.5,.18,.16,.34+((i*r)%3)*.04,.3);
  col(ctx,o,.95,.3,2.4);mp(ctx,o,1.8,.5,'#8a5a38')};
 B.cooler=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z);M(g,box(),mat('#e8eef4'),0,.5,0,.4,1,.4);M(g,cyl(1,14),mat('#7fd0ff',{transparent:true,opacity:.7}),0,1.25,0,.17,.5,.17);ccol(ctx,o,.3)};
 B.plant=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z),k=o.s||1;M(g,cyl(.8,12),mat('#c86a3a'),0,.3*k,0,.3*k,.6*k,.3*k);for(let i=0;i<6;i++)M(g,sph(8),mat('#3f9e55',{flatShading:true}),Math.cos(i)*.2*k,(.8+(i%3)*.25)*k,Math.sin(i)*.2*k,.3*k,.38*k,.12*k,0,i,0);ccol(ctx,o,.35*k)};
 // ---- airport sky island ----
 B.plane=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),w=mat('#f4f6fa',{metalness:.3,roughness:.4}),c=mat(o.c||'#3f7ac8');
  M(g,cyl(1,20),w,0,1.5,0,.75,7,.75,Math.PI/2);M(g,sph(16),w,0,1.5,3.5,.75,.75,1.2);M(g,cone(16),w,0,1.7,-4.2,.75,1.6,.6,-Math.PI/2);
  M(g,box(),w,0,1.3,.2,8.5,.15,1.6);M(g,box(),c,0,3,-4.3,.12,1.8,1.2);M(g,box(),w,0,2.1,-4.4,3,.1,.8);
  for(let i=-3;i<=2;i++)M(g,box(),glowM('#9fd8ff'),.76,1.7,i*.9,.02,.25,.35);M(g,box(),c,0,1.5,0,1.52,.18,7.2,0,0,0);
  for(const s of [-1,1]){M(g,cyl(1,12),mat('#8a93a0'),s*2.2,1,.6,.32,1.2,.32,Math.PI/2);M(g,box(),mat('#3a3a48'),s*.6,.4,-1,.1,.8,.1)}M(g,box(),mat('#3a3a48'),0,.4,2.6,.1,.8,.1);
  col(ctx,o,1,4.2,3.4);ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:4.3,hd:.9,rot:o.rot||0,h:1.6});mp(ctx,o,8.5,8.4,'#f4f6fa','plane')};
 B.runway=(ctx,p,o)=>{const g=grp(p.root,o.x,.025,o.z,o.rot||0);const m=new T.Mesh(new T.PlaneGeometry(o.w||5,o.len||30),mat('#4a4e5a',{roughness:.95}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;g.add(m);
  for(let i=0;i<12;i++){const s=new T.Mesh(new T.PlaneGeometry(.25,1.4),glowM('#fff4d6'));s.rotation.x=-Math.PI/2;s.position.set(0,.01,-(o.len||30)/2+1.5+i*2.5);g.add(s)}
  for(const sx of [-1,1])for(let i=0;i<10;i++){const l=new T.Mesh(sph(6),glowM(sx>0?'#7fd0ff':'#ffd36b'));l.scale.setScalar(.08);l.position.set(sx*(o.w||5)/2,.05,-(o.len||30)/2+i*3.2);g.add(l)}};
 B.windsock=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z);M(g,cyl(1,6),mat('#e8eef4'),0,1.5,0,.05,3,.05);const s=grp(p.root,o.x,2.8,o.z);
  for(let i=0;i<4;i++)M(s,cyl(.8,10),mat(i%2?'#ffffff':'#ff6a3a'),.25+i*.32,0,0,.2-i*.03,.32,.2-i*.03,0,0,Math.PI/2);ctx.anim.push(t=>s.rotation.y=Math.sin(t*.6)*.6+.4);ccol(ctx,o,.2)};
 B.luggage=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),cs=['#d9483b','#3f7ac8','#ffd34a','#4f9e4f','#8a4fd0'];M(g,box(),mat('#8a93a0'),0,.3,0,1.6,.08,.9);
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])M(g,cyl(1,8),mat('#2a2a30'),sx*.65,.12,sz*.35,.1,.06,.1,0,0,Math.PI/2);
  for(let i=0;i<5;i++)M(g,box(),mat(cs[(i+(o.seed||0))%5]),-.5+(i%3)*.5,.55+(i>2?.4:0),(i%2-.5)*.4,.42,.4,.26,0,i*.3,0);ccol(ctx,o,.9,1.3)};
 B.island=(ctx,p,o)=>{const g=grp(p.far,o.x,o.y||8,o.z),k=o.s||1;M(g,cone(7),mat('#8a6a4a',{flatShading:true}),0,-1.8*k,0,2.4*k,3.6*k,2.4*k,Math.PI,0,0);M(g,cyl(1,7),mat('#7fbf5e',{flatShading:true}),0,0,0,2.5*k,.4*k,2.5*k);
  M(g,ico(1),mat('#4f9e4f',{flatShading:true}),.6*k,1*k,0,.9*k);M(g,cyl(1,6),mat('#6b4632'),.6*k,.4*k,0,.12*k,.8*k,.12*k);const sp=.4+Math.random()*.4;ctx.anim.push(t=>g.position.y=(o.y||8)+Math.sin(t*sp+o.x)*.4)};
 // ---- castle ----
 B.wall=(ctx,p,o)=>{const pts=o.pts,st=mat('#ffffff',{map:Tex.stone(),color:o.c||'#c8c0d8'});
  for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],len=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bz-az,bx-ax),cx=(ax+bx)/2,cz=(az+bz)/2,h=o.h||3;
   M(p.stat,box(),st,cx,h/2,cz,len,h,.8,0,-ang,0);const n=Math.floor(len/1.1);for(let k=0;k<n;k++){const t=(k+.5)/n;M(p.stat,box(),st,ax+(bx-ax)*t,h+.3,az+(bz-az)*t,.55,.6,.85,0,-ang,0)}
   ctx.colliders.push({type:'b',x:cx,z:cz,hw:len/2,hd:.45,rot:-ang,h:h+.6});ctx.map.push({type:'house',x:cx,z:cz,w:len,d:.8,rot:-ang,color:'#a8a0b8'})}};
 B.keep=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z),st=mat('#ffffff',{map:Tex.stone(),color:o.c||'#d0c8e0'}),r=o.r||1.6,h=o.h||6;
  M(g,cyl(1,16),st,0,h/2,0,r,h,r);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;M(g,box(),st,Math.cos(a)*r,h+.3,Math.sin(a)*r,.5,.6,.5,0,-a,0)}
  M(g,cone(16),mat('#ffffff',{map:Tex.roof(o.roof||'#7a4fb0')}),0,h+1.8,0,r*1.15,2.8,r*1.15);M(g,box(),glowM('#ffe0a0'),0,h*.6,r-.02,.4,.7,.1);
  M(g,cyl(1,6),mat('#6b4632'),0,h+3.6,0,.04,1,.04);const f=M(g,box(),mat(o.flag||'#d9483b',{side:T.DoubleSide}),.35,h+3.8,0,.7,.45,.02);ctx.anim.push(t=>f.rotation.y=Math.sin(t*3+o.x)*.3);
  ccol(ctx,o,r+.1,h+3);ctx.map.push({type:'tower',x:o.x,z:o.z,r})};
 B.banner=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0);M(g,cyl(1,6),mat('#3a3440'),0,1.6,0,.05,3.2,.05);M(g,box(),mat('#ffd36b'),0,3.1,0,1,.06,.06);
  const b=M(g,box(),mat(o.c||'#7a4fb0',{side:T.DoubleSide}),0,2.3,.02,.9,1.5,.02);M(g,oct,mat('#ffd36b'),0,2.4,.05,.18,.26,.02);ctx.anim.push(t=>b.rotation.x=Math.sin(t*2+o.x)*.08);ccol(ctx,o,.2)};
 B.table=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#7a4c30',{map:Tex.wood()}),L=o.len||4;
  M(g,box(),wood,0,.8,0,L,.12,1.4);for(const sx of [-1,1])M(g,box(),wood,sx*(L/2-.3),.4,0,.18,.8,1);M(g,box(),mat('#7a4fb0'),0,.87,0,L-.2,.02,.5);
  for(let i=0;i<Math.floor(L/1.1);i++)for(const sz of [-1,1]){const x=-L/2+.6+i*1.1;M(g,box(),wood,x,.5,sz*1,.45,.08,.45);M(g,box(),wood,x,.85,sz*1.22,.45,.7,.08)}
  M(g,cyl(1,10),glowM('#ffe0a0'),0,1.05,0,.06,.3,.06);col(ctx,o,L/2+.1,1.3,1.2)};
 // ---- harbor ----
 B.dock=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),wood=mat('#8a5a38',{map:Tex.wood()}),L=o.len||8,W=o.w||2.4;
  for(let i=0;i<L/.5;i++)M(g,box(),wood,0,.18,-L/2+.25+i*.5,W,.08,.46);for(const sx of [-1,1])for(let i=0;i<=L/2;i++)M(g,cyl(1,8),mat('#5a3a26'),sx*W/2,0,-L/2+i*2,.12,1.4,.12);
  for(const sx of [-1,1])ctx.colliders.push({type:'b',x:o.x+Math.cos(o.rot||0)*sx*(W/2+.1),z:o.z-Math.sin(o.rot||0)*sx*(W/2+.1),hw:.08,hd:L/2,rot:o.rot||0});
  const ex=o.x+Math.sin(o.rot||0)*(L/2+.1),ez=o.z+Math.cos(o.rot||0)*(L/2+.1);ctx.colliders.push({type:'b',x:ex,z:ez,hw:W/2+.2,hd:.1,rot:o.rot||0});
  ctx.bridges.push({x:o.x,z:o.z,hw:W/2,hd:L/2,rot:o.rot||0,len:L,flat:.22})};
 B.boat=(ctx,p,o)=>{const g=grp(p.root,o.x,0,o.z,o.rot||0),wood=mat('#a8774c',{map:Tex.wood()}),k=o.s||1;
  const hull=new T.Mesh(new T.CylinderGeometry(1,.7,1,16,1,false,0,Math.PI),wood);hull.scale.set(1*k,.7*k,3*k);hull.rotation.set(Math.PI/2,0,Math.PI);hull.position.y=.1;hull.castShadow=true;g.add(hull);
  M(g,cyl(1,6),mat('#6b4632'),0,1.6*k,0,.06,3*k,.06);const sail=M(g,box(),mat(o.c||'#fff4e0',{side:T.DoubleSide}),0,2*k,.5*k,.04,1.8*k,1.4*k);
  ctx.anim.push(t=>{g.position.y=Math.sin(t*1.3+o.x)*.08-.1;g.rotation.z=Math.sin(t*1.1+o.z)*.05});ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:1*k,hd:1.6*k,rot:o.rot||0,h:1})};
 B.lighthouse=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z);for(let i=0;i<6;i++)M(g,cyl(.92,16),mat(i%2?'#d9483b':'#fff6ee'),0,.6+i*1.1,0,1.3-i*.09,1.1,1.3-i*.09);
  M(g,cyl(1,12),glowM('#fff0a0'),0,7.4,0,.6,.9,.6);M(g,cone(12),mat('#3a3440'),0,8.3,0,.8,.9,.8);const pos=wp(g,0,7.4,0);halo(ctx,p.root,pos.x,pos.y,pos.z,'#fff0a0',4,.8);
  const beam=new T.Mesh(new T.ConeGeometry(1.2,14,16,1,true),new T.MeshBasicMaterial({color:'#fff4c0',transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  beam.rotation.z=Math.PI/2;beam.position.x=7;const piv=grp(p.root,pos.x,pos.y,pos.z);piv.add(beam);ctx.anim.push(t=>piv.rotation.y=t*.6);
  ctx.lights.push({pos:pos.clone(),color:'#fff0a0',intensity:8,dist:10});ccol(ctx,o,1.4,8);ctx.map.push({type:'tower',x:o.x,z:o.z,r:1.3})};
 B.net=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0);for(const sx of [-1,1])M(g,cyl(1,6),mat('#6b4632'),sx*1,1,0,.05,2,.05);
  const n=M(g,box(),mat('#c8b890',{transparent:true,opacity:.75}),0,1.2,0,2,1.4,.02);for(let i=0;i<3;i++)M(g,sph(8),mat('#ff9a3a'),-.6+i*.6,.8+(i%2)*.4,.05,.08);col(ctx,o,1.1,.15,2)};
 // ---- crystal mine ----
 B.crystals=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,Math.random()*6),k=o.s||1,c=o.c||'#9df2ff';const m=new T.MeshStandardMaterial({color:c,emissive:new T.Color(c),emissiveIntensity:.55,roughness:.2,metalness:.1,flatShading:true});
  for(let i=0;i<6;i++){const a=i*1.1,r=i?.35*k:0;M(g,oct,m,Math.cos(a)*r,(i?.5:.9)*k,Math.sin(a)*r,(i?.18:.3)*k,(i?.6:1.1)*k,(i?.18:.3)*k,Math.sin(a)*.4,0,Math.cos(a)*.4)}
  const pp=wp(g,0,.8*k,0);halo(ctx,p.root,pp.x,pp.y,pp.z,c,2.4*k,.5);ccol(ctx,o,.55*k,1.6*k);ctx.map.push({type:'tree',x:o.x,z:o.z,r:.6*k,color:c})};
 B.rails=(ctx,p,o)=>{const pts=o.pts;for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],len=Math.hypot(bx-ax,bz-az),ang=Math.atan2(bz-az,bx-ax);
  for(let k=0;k<len/.6;k++){const t=k*.6/len;M(p.stat,box(),mat('#6b4632'),ax+(bx-ax)*t,.04,az+(bz-az)*t,.12,.06,1,0,-ang,0)}
  for(const s of [-.35,.35])M(p.stat,box(),mat('#8a93a0',{metalness:.6}),(ax+bx)/2-Math.sin(-ang)*s*0+Math.sin(ang)*-s,.09,(az+bz)/2+Math.cos(ang)*s,len,.05,.05,0,-ang,0)}};
 B.cart=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0);M(g,box(),mat('#6a6e7a',{metalness:.5,map:Tex.metal()}),0,.6,0,1,.6,.7);for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])M(g,cyl(1,10),mat('#3a3440'),sx*.38,.22,sz*.37,.18,.06,.18,Math.PI/2,0,0);
  for(let i=0;i<4;i++)M(g,oct,glowM(['#9df2ff','#c89dff','#ffd37a','#9dffb0'][i]),-.25+i*.17,1,(i%2-.5)*.2,.08,.16,.08);col(ctx,o,.55,.4,1.2)};
 B.cave=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),r=mat('#5a5a78',{flatShading:true});for(let i=0;i<7;i++){const a=Math.PI*i/6;M(g,ico(0),r,Math.cos(a)*2.4,Math.sin(a)*2.6,0,.9,.9,.9,i,i,0)}
  M(g,box(),glowM('#0a0a1a'),0,1.3,-.4,3.4,2.6,.1);ctx.colliders.push({type:'b',x:o.x,z:o.z,hw:3,hd:.6,rot:o.rot||0,h:3.5})};
 // ---- tech tower ----
 B.gear=(ctx,p,o)=>{const g=grp(p.root,o.x,o.y||2,o.z,o.rot||0),k=o.s||1,m=mat(o.c||'#c8a050',{metalness:.7,roughness:.35});
  const rot=grp(g);M(rot,cyl(1,24),m,0,0,0,1*k,.25,1*k,Math.PI/2);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;M(rot,box(),m,Math.cos(a)*1.1*k,Math.sin(a)*1.1*k,0,.3*k,.3*k,.25,0,0,a)}
  M(rot,cyl(1,12),mat('#3a3440'),0,0,0,.3*k,.3,.3*k,Math.PI/2);const sp=(o.speed||.5)*(o.dir||1);ctx.anim.push((t,dt)=>rot.rotation.z+=dt*sp);if(!o.y||o.y<2.5)ccol(ctx,o,1.1*k,3)};
 B.pipe=(ctx,p,o)=>{const pts=o.pts,m=mat(o.c||'#8a93a0',{metalness:.6,roughness:.4});for(let i=0;i<pts.length-1;i++){const a=new T.Vector3(...pts[i]),b=new T.Vector3(...pts[i+1]),mid=a.clone().add(b).multiplyScalar(.5),len=a.distanceTo(b);
  const m2=new T.Mesh(cyl(1,12),m);m2.scale.set(.18,len,.18);m2.position.copy(mid);m2.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());m2.castShadow=true;p.stat.add(m2);M(p.stat,sph(10),m,b.x,b.y,b.z,.22)}};
 B.machine=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),m=mat('#ffffff',{map:Tex.metal(),metalness:.5,roughness:.4});M(g,box(),m,0,1,0,1.8,2,1.2);M(g,box(),glowM(o.screen||'#59ffb0'),0,1.4,.61,1.1,.6,.02);
  for(let i=0;i<3;i++)M(g,sph(8),glowM(['#ff5a5a','#ffd34a','#59ffb0'][i]),-.5+i*.5,.6,.62,.07);M(g,cyl(1,10),m,.6,2.3,0,.15,.6,.15);
  ctx.emitters.push({pos:wp(g,.6,2.7,0),rate:3,count:1,spread:.05,vel:[0,.8,0],vs:.1,life:2,size:.3,size2:1,color:'#d8e4f0',color2:'#a8b0c0',additive:false,drag:.3,fadeIn:.2,wobble:.15});col(ctx,o,1,.7,2.4);mp(ctx,o,1.8,1.2,'#8a93a0')};
 B.coil=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z);M(g,cyl(1,12),mat('#3a3440'),0,.3,0,.6,.6,.6);for(let i=0;i<6;i++)M(g,tor(.08),mat('#c8a050',{metalness:.7}),0,.8+i*.3,0,.35,.35,.35,Math.PI/2);
  M(g,sph(14),glowM('#7fd0ff'),0,2.8,0,.35);const pos=wp(g,0,2.8,0);halo(ctx,p.root,pos.x,pos.y,pos.z,'#7fd0ff',2.4,.7);
  ctx.emitters.push({pos,rate:10,count:1,spread:.2,vel:[0,0,0],vs:1.4,life:.3,size:.12,size2:.02,color:'#ffffff',color2:'#7fd0ff',additive:true,drag:2});ccol(ctx,o,.7,3)};
 // ---- volcano factory ----
 B.chimney=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z),h=o.h||7;M(g,cyl(.8,14),mat('#ffffff',{map:Tex.stone(),color:'#7a5a5a'}),0,h/2,0,.9,h,.9);M(g,cyl(1,14),mat('#3a2a2a'),0,h,0,.75,.3,.75);
  for(let i=0;i<3;i++)M(g,tor(.08),mat('#d9483b'),0,1.5+i*1.6,0,.82,.82,.82,Math.PI/2);
  ctx.emitters.push({pos:wp(g,0,h+.3,0),rate:6,count:1,spread:.2,vel:[.2,1.2,0],vs:.2,life:4,size:.8,size2:2.6,color:'#5a4a4a',color2:'#8a7a7a',additive:false,drag:.15,fadeIn:.1,wobble:.3});ccol(ctx,o,1,h)};
 B.anvil=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),m=mat('#3a3440',{metalness:.6});M(g,box(),mat('#6b4632'),0,.35,0,.6,.7,.6);M(g,box(),m,0,.85,0,.9,.3,.4);M(g,cone(4),m,.6,.85,0,.15,.5,.15,0,0,-Math.PI/2);
  ctx.emitters.push({pos:wp(g,0,1.1,0),rate:2,count:3,spread:.05,vel:[0,2,0],vs:1.2,g:6,life:.6,size:.08,size2:.02,color:'#fff0a0',color2:'#ff6020',additive:true});ccol(ctx,o,.6)};
 B.vent=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;M(g,ico(0),mat('#3a2a2a',{flatShading:true}),Math.cos(a)*.6,.2,Math.sin(a)*.6,.4,.3,.4,i,i,0)}
  const pos=wp(g,0,.3,0);M(g,cyl(1,12),glowM('#ff6a20'),0,.12,0,.45,.05,.45);halo(ctx,p.root,pos.x,pos.y+.3,pos.z,'#ff6a20',2,.6);
  ctx.emitters.push({pos,rate:12,count:1,spread:.2,vel:[0,2.4,0],vs:.3,life:1,size:.3,size2:.05,color:'#ffd060',color2:'#ff3010',additive:true,drag:.4,wobble:.3});
  ctx.emitters.push({pos:pos.clone().setY(1.5),rate:2,count:1,spread:.2,vel:[0,.8,0],vs:.1,life:3,size:.6,size2:1.8,color:'#4a3a3a',color2:'#7a6a6a',additive:false,drag:.2,fadeIn:.2});ccol(ctx,o,.9)};
 B.pool=(ctx,p,o)=>{const r=o.r||2.5,m=new T.Mesh(new T.CircleGeometry(r,36),o.lava?Water.lava():Water.material(o.c||'#6fd0d8','#2a7f9a'));m.rotation.x=-Math.PI/2;m.position.set(o.x,.04,o.z);p.root.add(m);
  const rim=new T.Mesh(new T.RingGeometry(r-.05,r+.5,36),mat(o.lava?'#2a1a1a':'#c8c0d8',{roughness:1}));rim.rotation.x=-Math.PI/2;rim.position.set(o.x,.03,o.z);p.root.add(rim);
  if(o.lava){halo(ctx,p.root,o.x,.6,o.z,'#ff6020',r*2.2,.45);ctx.lights.push({pos:new T.Vector3(o.x,1.2,o.z),color:'#ff6a20',intensity:6,dist:r*3,flick:true});
   ctx.emitters.push({pos:new T.Vector3(o.x,.2,o.z),rate:6,count:1,spread:r*.7,spreadY:.02,vel:[0,1.4,0],vs:.3,life:1.2,size:.12,size2:.02,color:'#ffe080',color2:'#ff4010',additive:true,drag:.4,wobble:.5})}
  else ctx.sounds.water.push(new T.Vector3(o.x,0,o.z));
  ccol(ctx,o,r+.25);ctx.map.push({type:'water',x:o.x,z:o.z,r,color:o.lava?'#ff6a20':null})};
 // ---- star-sea throne ----
 B.column=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z),m=mat('#ffffff',{map:Tex.tile('#f4f0ff','#e0d8f4'),color:o.c||'#f0ecff'}),h=o.h||4.5;
  M(g,box(),m,0,.2,0,.9,.4,.9);M(g,cyl(1,16),m,0,h/2,0,.32,h,.32);M(g,box(),m,0,h,0,.85,.3,.85);M(g,box(),mat('#ffd36b',{metalness:.6}),0,h-.2,0,.7,.08,.7);
  if(o.orb){const s=M(g,sph(14),glowM(o.orb),0,h+.6,0,.25);const pos=wp(g,0,h+.6,0);halo(ctx,p.root,pos.x,pos.y,pos.z,o.orb,1.8,.7);ctx.anim.push(t=>s.position.y=h+.6+Math.sin(t*2+o.x)*.12)}ccol(ctx,o,.5,h)};
 B.throne=(ctx,p,o)=>{const g=grp(p.stat,o.x,0,o.z,o.rot||0),gold=mat('#ffd36b',{metalness:.7,roughness:.3}),vel=mat('#5a2a8a');
  for(let i=0;i<3;i++)M(g,box(),mat('#ffffff',{map:Tex.tile('#e8e0ff','#c8b8f0')}),0,.15+i*.3,-i*.4,4-i*.6,.3,3-i*.8);
  M(g,box(),gold,0,1.6,-1,1.6,.25,1.1);M(g,box(),vel,0,1.8,-1,1.3,.15,.9);M(g,box(),gold,0,2.9,-1.5,1.6,2.4,.25);M(g,box(),vel,0,2.8,-1.4,1.2,1.9,.05);
  for(const sx of [-1,1])M(g,box(),gold,sx*.8,2.1,-1,.2,.8,1);for(let i=0;i<5;i++)M(g,cone(4),gold,-.6+i*.3,4.25,-1.5,.08,.35,.08);
  M(g,oct,glowM('#9ff8ff'),0,3.9,-1.35,.2,.3,.08);col(ctx,o,2,1.5,3.5);mp(ctx,o,4,3,'#c8b8f0')};
 B.starsea=(ctx,p,o)=>{const n=o.n||220,g=new T.BufferGeometry(),v=[];for(let i=0;i<n;i++){const a=Math.random()*6.28,r=8+Math.random()*30;v.push(Math.cos(a)*r,1+Math.random()*12,Math.sin(a)*r)}
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));const pts=new T.Points(g,new T.PointsMaterial({map:Tex.spark(),size:.5,color:o.c||'#d8c8ff',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.root.add(pts);ctx.anim.push(t=>pts.rotation.y=t*.02)};
})();
