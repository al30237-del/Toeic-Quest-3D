// Toon monsters with idle, attack, hit, death and spawn motions. One builder per monster type in data/stages.js.
const Creatures=(()=>{
 const T=THREE,{toon,outline,sphere,capsule,cone,cyl,torus,boxg,geo}=Rig;
 const oct=()=>geo('oct',()=>new T.OctahedronGeometry(1));
 function make(stage){
  const root=new T.Group(),body=new T.Group();root.add(body);
  const c=stage.monsterColor||'#5fd6b5',type=stage.monster||'slime',flash=[],limbs={};
  const base=toon(c),dark=toon(new T.Color(c).multiplyScalar(.6)),light=toon(new T.Color(c).lerp(new T.Color('#fff'),.45)),gold=toon('#ffc552',{emissive:new T.Color('#4a2a00')}),cream=toon('#fff3da'),ink=toon('#2a1830');
  flash.push(base,dark,light);
  const P=(parent,g,m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,noLine)=>{const me=new T.Mesh(g,m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.rotation.set(rx,ry,rz);me.castShadow=true;parent.add(me);if(!noLine)me.add(new T.Mesh(g,outline('#362038')));return me};
  const faceMat=new T.MeshBasicMaterial({map:Tex.critter('open'),transparent:true,depthWrite:false});
  const face=(parent,x,y,z,r,sy=r,sz=r)=>{const f=new T.Mesh(geo('cface',()=>new T.SphereGeometry(1,28,16,Math.PI/2-.8,1.6,1.05,1.05)),faceMat);f.position.set(x,y,z);f.scale.set(r*1.015,sy*1.015,sz*1.015);f.renderOrder=2;parent.add(f);return f};
  const shine=(parent,x,y,z,s)=>P(parent,sphere(),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),x,y,z,s,s*.55,s*.3,0,0,.6,true);
  let height=1.2;
  if(type==='slime'){
   const jelly=new T.MeshToonMaterial({color:c,gradientMap:Tex.ramp(),transparent:true,opacity:.92,emissive:new T.Color(c).multiplyScalar(.16)});flash.push(jelly);
   const b=P(body,sphere(),jelly,0,.5,0,.8,.64,.72);limbs.blob=b;
   P(body,sphere(),light,0,.38,0,.62,.36,.56,0,0,0,true);
   P(body,sphere(),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.26}),0,.52,-.04,.46,.3,.42,0,0,0,true);
   face(body,0,.5,.01,.8,.64,.72);shine(body,-.36,.84,.4,.17);shine(body,-.18,.96,.28,.08);
   const leaf=new T.Group();leaf.position.set(0,1.12,0);body.add(leaf);limbs.leaf=leaf;
   P(leaf,cyl(1,8),toon('#6ea63e'),0,.06,0,.022,.14,.022);
   P(leaf,sphere(),toon('#a4ee72'),-.13,.13,0,.16,.042,.09,0,0,-.5);P(leaf,sphere(),toon('#7fd05a'),.11,.12,0,.13,.038,.08,0,0,.45);
   if(stage.boss||/王/.test(stage.monsterName))crown(body,1.15,.34);
   height=1.18;
  }else if(type==='mushroom'){
   P(body,capsule(),cream,0,.45,0,.33,.26,.31);face(body,0,.5,.01,.37,.39,.34);
   P(body,torus(.18),toon('#e85a6a'),0,.28,.02,.28,.28,.28,Math.PI/2,0,0,true);
   const cap=P(body,sphere(),base,0,.96,0,.75,.44,.7);limbs.cap=cap;
   P(body,cyl(1,24),cream,0,.82,0,.65,.045,.62,0,0,0,true);
   for(let i=0;i<7;i++){const a=i*.9;P(body,sphere(),cream,Math.sin(a)*.44*(i%2?.6:1),1.2-(i%2?.02:.1),Math.cos(a)*.44*(i%2?.6:1),.11,.055,.11,0,0,0,true)}
   shine(body,-.34,1.22,.34,.14);
   for(const s of [-1,1]){limbs['arm'+s]=P(body,capsule(),cream,s*.39,.45,0,.075,.105,.075,0,0,s*.6);P(body,sphere(),cream,s*.16,.08,.04,.125,.085,.145)}
   P(body,sphere(),toon('#7a4a2e'),.46,.42,-.25,.19,.21,.16);
   height=1.42;
  }else if(type==='goblin'){
   P(body,sphere(),base,0,.45,0,.42,.4,.36);face(body,0,.92,0,.4,.38,.38);P(body,sphere(),base,0,.92,0,.4,.38,.38);
   for(const s of [-1,1]){P(body,cone(6),base,s*.46,1.02,0,.1,.32,.06,0,0,-s*1.2);limbs['arm'+s]=P(body,capsule(),base,s*.42,.5,0,.08,.14,.08,0,0,s*.5);P(body,sphere(),dark,s*.15,.06,.04,.12,.08,.16)}
   P(body,boxg(),toon('#fff8e8'),.5,.5,.22,.3,.38,.03,0,-.4,-.2);P(body,boxg(),toon('#7e9bd6'),.48,.5,.25,.22,.03,.031,0,-.4,-.2,true);
   P(body,lathe(),toon('#4a3a7a'),0,1.2,0,.42,.3,.42);
   height=1.45;
  }else if(type==='owl'){
   P(body,sphere(),base,0,.62,0,.55,.6,.5);P(body,sphere(),cream,0,.5,.25,.38,.42,.3);face(body,0,.82,.02,.5,.42,.48);
   for(const s of [-1,1]){limbs['wing'+s]=P(body,sphere(),dark,s*.55,.6,-.05,.14,.4,.3,0,0,s*.25);P(body,cone(6),base,s*.28,1.18,0,.08,.2,.06,0,0,-s*.3);P(body,sphere(),gold,s*.15,.06,.1,.08,.05,.12)}
   P(body,cone(4),gold,0,.72,.5,.06,.12,.06,1.5,0,0);P(body,cyl(1,20),toon('#2b3f6b'),0,1.18,0,.36,.12,.36);P(body,cyl(1,20),toon('#2b3f6b'),0,1.12,.12,.4,.02,.46,0,0,0,true);P(body,sphere(),gold,0,1.2,.36,.06,.06,.02,0,0,0,true);
   height=1.4;
  }else if(type==='dragon'||type==='imp'){
   const big=type==='dragon';
   P(body,sphere(),base,0,.6,0,.55,.55,.5);P(body,sphere(),light,0,.5,.25,.36,.4,.28,0,0,0,true);
   P(body,sphere(),base,0,1.15,.1,.42,.38,.4);face(body,0,1.15,.1,.42,.38,.4);
   P(body,sphere(),light,0,1.04,.44,.18,.1,.1,0,0,0,true);
   for(const s of [-1,1]){
    P(body,cone(8),gold,s*.22,1.5,0,.07,.25,.07,-.3,0,-s*.4);
    const w=new T.Group();w.position.set(s*.4,.85,-.25);body.add(w);limbs['wing'+s]=w;
    for(let i=0;i<3;i++)P(w,sphere(),dark,s*(.25+i*.2),.15-i*.08,0,.22,.1,.05,0,0,s*(.5-i*.25));
    P(body,sphere(),dark,s*.22,.08,.1,.14,.09,.18);limbs['arm'+s]=P(body,capsule(),base,s*.45,.6,.1,.08,.1,.08,0,0,s*.6);
   }
   const tail=new T.Group();tail.position.set(0,.4,-.45);body.add(tail);limbs.tail=tail;
   P(tail,cone(10),base,0,0,-.25,.16,.5,.16,-1.4);P(tail,oct(),gold,0,.06,-.55,.08,.12,.05,-1.4,0,0,true);
   if(stage.boss)crown(body,1.56,.26);
   if(big)root.userData.scale=1.15;
   if(type==='dragon')for(let i=-1;i<=1;i++)P(body,oct(),toon('#d7c4ff',{emissive:new T.Color('#3a2a66')}),i*.14,1.0,-.35+Math.abs(i)*.05,.07,.18,.07,-.5,0,i*.4,true);
   height=1.7;
  }else if(type==='crab'||type==='kraken'){
   const k=type==='kraken';
   P(body,sphere(),base,0,.55,0,.65,.45,.55);face(body,0,.6,.05,.6,.42,.52);shine(body,-.3,.9,.3,.12);
   if(k){for(let i=0;i<6;i++){const a=i/6*Math.PI*2,t=new T.Group();t.position.set(Math.sin(a)*.5,.25,Math.cos(a)*.42);t.rotation.y=a;body.add(t);limbs['t'+i]=t;P(t,capsule(),dark,0,-.05,.18,.08,.22,.08,1.2)}
    P(body,sphere(),base,0,1.05,-.1,.4,.5,.38);crown(body,1.45,.3)}
   else for(const s of [-1,1]){const cl=new T.Group();cl.position.set(s*.75,.5,.2);body.add(cl);limbs['arm'+s]=cl;P(cl,sphere(),dark,0,0,0,.22,.18,.2);P(cl,cone(6),dark,s*.05,.2,.05,.08,.2,.08,0,0,-s*.4);
    for(let j=0;j<3;j++)P(body,capsule(),dark,s*(.45+j*.1),.15,.1-j*.2,.04,.12,.04,0,0,s*1)}
   for(const s of [-1,1])P(body,capsule(),dark,s*.2,1.0,.2,.03,.1,.03,0,0,s*.2);
   height=k?1.6:1.1;
  }else if(type==='crystal'){
   P(body,sphere(),base,0,.5,0,.5,.5,.45);face(body,0,.5,0,.5,.5,.45);
   const m=new T.MeshToonMaterial({color:'#9df2ff',gradientMap:Tex.ramp(),emissive:new T.Color('#2a5a7a')});flash.push(m);
   for(let i=0;i<5;i++){const a=(i-2)*.42;P(body,oct(),m,Math.sin(a)*.35,1.0+Math.cos(a)*.15,-.1,.13,.42-Math.abs(i-2)*.08,.13,0,0,-a)}
   for(const s of [-1,1]){limbs['arm'+s]=P(body,oct(),m,s*.55,.45,0,.12,.25,.12,0,0,s*.4)}
   height=1.5;
  }else if(type==='robot'||type==='golem'){
   const rb=type==='robot',mat=rb?base:toon('#c9a05a');flash.push(mat);
   P(body,boxg(),mat,0,.55,0,.75,.65,.55);P(body,boxg(),rb?toon('#405c75'):dark,0,1.12,0,.6,.45,.5);
   face(body,0,1.12,.02,.36,.3,.28);P(body,sphere(),toon(rb?'#cfefff':'#ffe2a3'),0,1.12,.12,.32,.25,.15,0,0,0,true);
   for(const s of [-1,1]){limbs['arm'+s]=P(body,boxg(),mat,s*.52,.55,0,.2,.5,.22);P(body,boxg(),dark,s*.2,.12,.03,.24,.22,.3)}
   if(rb){P(body,cyl(1,8),gold,0,1.45,0,.02,.2,.02);const bulb=P(body,sphere(),new T.MeshBasicMaterial({color:'#ffdb59'}),0,1.58,0,.06,.06,.06,0,0,0,true);limbs.bulb=bulb}
   else for(let i=0;i<3;i++)P(body,oct(),toon('#ffcf6a',{emissive:new T.Color('#553300')}),(i-1)*.2,.6,.28,.06,.09,.04,0,0,0,true);
   if(stage.boss)crown(body,1.38,.28);
   height=1.6;
  }else if(type==='bat'){
   P(body,sphere(),base,0,.9,0,.42,.38,.38);face(body,0,.9,.02,.42,.38,.38);
   for(const s of [-1,1]){const w=new T.Group();w.position.set(s*.35,.95,0);body.add(w);limbs['wing'+s]=w;
    P(w,sphere(),dark,s*.35,0,0,.38,.08,.22,0,0,s*.2);P(body,cone(4),base,s*.18,1.3,0,.08,.18,.06,0,0,-s*.2)}
   height=1.4;
  }else{
   P(body,sphere(),base,0,.53,0,.74,.59,.65);face(body,0,.53,0,.74,.59,.65);height=1.1;
  }
  body.traverse(o=>{if(o.isMesh&&o.material!==faceMat&&!o.material.isShaderMaterial)o.material=o.material});
  function crown(parent,y,s){const g=new T.Group();g.position.y=y;parent.add(g);P(g,cyl(1.25,16),gold,0,0,0,s,.14,s);for(let i=0;i<6;i++){const a=i*Math.PI/3;P(g,cone(5),gold,Math.sin(a)*s*1.05,.14,Math.cos(a)*s*1.05,.05,.14,.05,0,0,0,true)}}
  function lathe(){return geo('goblinhat',()=>new T.ConeGeometry(1,1.2,16))}
  // ---- motion state ----
  let t=Math.random()*5,state='idle',st=0,dead=false;
  const shadow=new T.Mesh(geo('blob',()=>new T.CircleGeometry(1,24)),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.25,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;shadow.scale.setScalar(.6);root.add(shadow);
  function play(name){state=name;st=0;if(name==='hit'){faceMat.map=Tex.critter('hurt')}if(name==='die')dead=true;if(name==='spawn'||name==='idle')dead=false}
  function update(dt){
   t+=dt;st+=dt;
   let y=0,sq=1,lean=0,lunge=0,spin=0,scale=1,fl=0;
   const bounce=Math.abs(Math.sin(t*2.6));
   if(type==='bat'||type==='owl'&&state!=='die'){y=.12+.08*Math.sin(t*3)}else y=bounce*.08;
   sq=1+Math.sin(t*5.2)*.05;
   if(state==='attack'){const p=Math.min(1,st/.7);const w=p<.35?-Math.sin(p/.35*Math.PI/2)*.3:Math.sin((p-.35)/.65*Math.PI);lunge=w*.9;lean=w*.35;sq=1+(p<.35?.15:-.1)*Math.sin(p*Math.PI);if(p>=1)play('idle')}
   if(state==='hit'){const p=Math.min(1,st/.45);lunge=-Math.sin(p*Math.PI)*.35;lean=-Math.sin(p*Math.PI)*.3;sq=1-Math.sin(p*Math.PI*2)*.12;fl=1-p;if(p>=1){faceMat.map=Tex.critter('open');play('idle')}}
   if(state==='die'){const p=Math.min(1,st/1.1);faceMat.map=Tex.critter('hurt');spin=p*p*6;scale=Math.max(.001,1-p*p);y=Math.sin(Math.min(1,p*1.6)*Math.PI)*.6;fl=.6*(1-p)}
   if(state==='spawn'){const p=Math.min(1,st/.6);scale=p<.7?p/.7*1.1:1.1-(p-.7)/.3*.1;if(p>=1)play('idle')}
   if(state==='happy'){y=Math.abs(Math.sin(st*7))*.3;faceMat.map=Tex.critter('happy')}
   if(state==='idle'&&Math.sin(t*.7)>.985)faceMat.map=Tex.critter('blink');else if(state==='idle')faceMat.map=Tex.critter('open');
   body.position.set(0,y,lunge);body.rotation.set(lean,spin,0);
   body.scale.set(scale/Math.sqrt(sq),scale*sq,scale/Math.sqrt(sq));
   shadow.scale.setScalar(.65*(1-Math.min(.5,y*.6))*Math.max(.001,scale));shadow.material.opacity=.25*Math.max(0,scale);
   for(const m of flash){m.emissive??=new T.Color();m.userData.e??=m.emissive.clone();m.emissive.copy(m.userData.e).lerp(new T.Color('#ffffff'),fl*.85)}
   for(const s of [-1,1]){
    const w=limbs['wing'+s];if(w)w.rotation.z=s*(.2+Math.sin(t*(type==='bat'?14:5))*.35+(state==='attack'?.5:0));
    const a=limbs['arm'+s];if(a)a.rotation.x=state==='attack'?-Math.sin(Math.min(1,st/.7)*Math.PI)*1.5:Math.sin(t*3+s)*.15;
   }
   if(limbs.tail)limbs.tail.rotation.y=Math.sin(t*2.2)*.5;
   if(limbs.leaf)limbs.leaf.rotation.z=Math.sin(t*3)*.25;
   if(limbs.bulb)limbs.bulb.material.color.setHSL(.14,1,.5+.25*Math.sin(t*6));
   for(let i=0;i<6;i++){const tt=limbs['t'+i];if(tt)tt.rotation.x=Math.sin(t*3+i)*.35}
  }
  root.userData.height=height;
  return {root,body,play,update,height,get state(){return state},get dead(){return dead},type};
 }
 return {make};
})();
