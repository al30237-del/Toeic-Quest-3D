// Seeded landscape. All coordinates in world units; gate faces positive Z.
function makeValley(scene,night){
 const T=THREE,{group,rock,box,tube,ring,crystal,batch,orb}=Art;
 let seed=1928;
 const random=()=>((seed=seed*16807%2147483647)/2147483647),choose=a=>a[Math.floor(random()*a.length)];
 const land=group(scene),stone=['#758595','#8994a4','#afb2ae'],leaf=night?['#475889','#49669d','#5488a5']:['#207569','#268570','#56a975'],gold='#ecb25d',glow=night?'#febaff':'#9bffff';
 const sky=new T.SphereGeometry(95,32,16),sunset=night?'#c28ee9':'#ffe4ad';
 const dome=new T.Mesh(sky,new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{top:{value:new T.Color(night?'#15133d':'#439ddd')},low:{value:new T.Color(sunset)}},
 vertexShader:'varying float vy; void main(){vy=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float vy;uniform vec3 top,low;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(-0.13,0.48,vy)),1.);\n#include <colorspace_fragment>\n}'}));
 scene.add(dome);
 scene.fog=new T.FogExp2(night?0x8174b3:0xb4dbea,.039);
 scene.add(new T.HemisphereLight(night?0xa7bbff:0xfff6ee,0x959bc9,night?1.35:1.84));
 const sun=new T.DirectionalLight(night?0xcbd6ff:0xffe2b1,night?1.57:2.19);
 sun.position.set(-6,12,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:40});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.026;sun.shadow.bias=-.00035;scene.add(sun);
 orb(land,night?'#fff3cc':'#fff9da',9,8,-33,3,3,3,true);
 for(let i=0;i<35;i++){
  const a=i*2.4,r=22+random()*22,x=Math.sin(a)*r,z=Math.cos(a)*r,h=7+random()*14;
  tube(land,choose(['#576c9f','#6982b0','#6b94ac']),x,h*.5-8,z,6+random()*7,h,0,7);
  if(h>14)tube(land,'#edf2ff',x,h*.92-8,z,1.9,h*.17,0,7)
 }
 for(let i=0;i<14;i++){
  let x=random()*62-31,y=4+random()*6,z=-17-random()*14;
  for(let j=0;j<5;j++)rock(land,'#fff5ee',x+j*1.6,y+random()*.5,z,2.2,.58+random(),1.4);
 }
 tube(land,night?'#404d82':'#38947e',0,-.26,0,10,.5,1,64);
 tube(land,'#536179',0,-1.77,0,8,2.5,1.23,20);
 tube(land,night?'#414977':'#80b663',0,-.098,0,9.96,.196,1,64);
 tube(land,'#358bb7',0,-2,0,65,.12,1,64);
 function pine(x,z,k){
  const t=group(land,x,0,z);t.scale.setScalar(k);
  tube(t,'#714f48',0,.65,0,.155,1.3,.7,8);
  for(let j=0;j<3;j++)tube(t,leaf[j],0,1.33+.62*j,0,1.03-.183*j,1.7-.128*j,0,9).rotation.y=j*.27;
 }
 for(let i=0;i<42;i++){
  let a=i*2.4,r=7.5+random()*2.2,x=r*Math.cos(a),z=r*Math.sin(a);
  if(z>4&&Math.abs(x)<5||z<-4&&Math.abs(x)<2.9)continue;
  pine(x,z,.67+random()*1.05);
  rock(land,choose(stone),x*.91,.26,z*.9,.79,.55+random(),.88)
 }
 for(let i=0;i<165;i++){
  const x=(random()-.5)*11,z=random()*11-5.5;
  if(Math.abs(x)<1.65||Math.hypot(x,z)<2)continue;
  for(let j=0;j<4;j++)tube(land,choose(night?['#699bc9','#5a8eab']:['#8dce57','#4d984c','#c7df73']),x+random()*.32,.109,z+random()*.31,.047,.16+random()*.31,0,4).rotation.z=random()-.5;
  if(i%2)for(let j=0;j<3;j++)rock(land,choose(['#ffce53','#ff93b9','#f6edff']),x+random()*.37,.22+random()*.1,z+random()*.3,.065,.06,.063)
 }
 for(let i=-6;i<=8;i++)for(let j=-1;j<=1;j++){
  const tile=tube(land,choose(night?['#73749f','#7279a1']:['#cab998','#dbc6a2','#d5bd98']),j*.878+Math.sin(i)*.12,.006,i*.83,.56,.064,1,6);
  tile.rotation.y=.5+random()*.13
 }
 for(let i=0;i<3;i++)tube(land,stone[i],0,.035+i*.085,-3.72,2.45-.18*i,.09,1,28);
 const rune=group(scene,0,2.24,-3.83);
 ring(land,'#44516c',0,2.24,-3.93,2,.135);
 ring(land,gold,0,2.24,-3.73,2,.056);
 ring(land,glow,0,2.24,-3.68,1.813,.021,true);
 ring(rune,glow,0,0,.06,1.596,.009,true);
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12;
  const b=box(land,j%3?'#8293ad':'#a4b2bf',2.14*Math.sin(a),2.24+2.14*Math.cos(a),-3.92,.53,.631,.57);
  b.rotation.z=-a;
  crystal(land,j%3?glow:gold,2.15*Math.sin(a),2.24+2.15*Math.cos(a),-3.607,.059,.147,true).rotation.z=-a;
  if(j%3===0)crystal(rune,glow,1.59*Math.sin(a),1.59*Math.cos(a),.06,.055,.152,true).rotation.z=-a;
 }
 const vortex=new T.Mesh(new T.CircleGeometry(1.82,64),new T.ShaderMaterial({
  uniforms:{time:{value:0},tint:{value:new T.Color(night?'#df70ff':'#37fce7')}},
  vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;
  void main(){float d=length(v);float a=atan(v.y,v.x);float f=sin(27.*d+3.*a-time*2.+2.*sin(6.*a+time-8.*d));gl_FragColor=vec4(vec3(.025,.046,.20)+tint*(pow(d,4.)+.18*d*(1.+f)+.1),1.);
  #include <colorspace_fragment>
  }`}));
 vortex.position.set(0,2.24,-3.85);scene.add(vortex);
 const lamp=new T.PointLight(glow,13,6);lamp.position.set(0,1.9,-2.96);scene.add(lamp);
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=side*(2.65+i*.92),z=-3.55+i*.65,h=2.6-i*.56;
   box(land,'#68788f',x,h/2,z,.59,h,.59);
   for(let y of [.2,h-.22,h])box(land,y===h-.22?gold:'#a4adbd',x,y,z,.76,.156,.76);
   crystal(land,glow,x,h+.41,z,.208,.422,true)
  }
  for(let j=0;j<2;j++){
   const x=side*2.22,z=1+j*3.85;
   tube(land,'#6b4034',x,.47,z,.101,.94);
   box(land,'#654332',x,.96,z,.445,.084,.445);
   orb(land,'#fff0a3',x,1.17,z,.18,.226,.18,true);
   tube(land,'#493752',x,1.47,z,.341,.24,.1,4);
   crystal(land,gold,x,1.639,z,.079,.145);
  }
  for(let j=0;j<9;j++){
   let x=side*(4.5+random()*1.9),z=random()*8-4;
   rock(land,choose(leaf),x,.43,z,.83,.52,.78);
   if(j%3===0)crystal(land,night?'#d092ff':'#78f5ef',x,1,z,.36,.987).rotation.z=side*.375
  }
 }
 batch(land);
 // Soft emissive halos for the lanterns and rotating runes.
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.25,'rgba(255,255,255,.4)');gradient.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const texture=new T.CanvasTexture(canvas);
 function halo(x,y,z,c,size){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.76}));
  sprite.scale.set(size,size,1);sprite.position.set(x,y,z);scene.add(sprite)
 }
 for(const i of [-1,1]){
  for(const z of [1,4.85])halo(i*2.22,1.18,z+.12,'#ffad3e',1.65);
  for(let j=0;j<3;j++)halo(i*(2.65+j*.92),3.01-j*.56,-3.35+j*.65,glow,1.9)
 }
 halo(0,2.2,-3.3,glow,4.24);
 const particles=new T.BufferGeometry(),points=[];
 for(let i=0;i<180;i++)points.push(random()*19-9.5,random()*6,random()*13-8);
 particles.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const sparks=new T.Points(particles,new T.PointsMaterial({size:.046,color:0xffeea2,transparent:true,opacity:.87}));scene.add(sparks);
 const animate=time=>{rune.rotation.z=time*.22;vortex.material.uniforms.time.value=time;sparks.position.y=.22*Math.sin(time);sparks.rotation.y=time*.038}
 // Reuse geometry and shadow maps across stages. Change foliage, sky, and light together.
 const grasses=night?'#414977':'#80b663';
 const colored=land.children.map(mesh=>({mesh,base:'#'+mesh.material.color.getHexString()}));
 for(const {mesh} of colored)mesh.material=mesh.material.clone();
 animate.theme=id=>{
  const zone=BIOMES[id]||BIOMES[night?'harbor':'village'];
  for(const {mesh,base} of colored){
   const idx=leaf.indexOf(base);
   mesh.material.color.set(base===grasses?zone.ground:idx>=0?zone.leaves[idx]:base)
  }
  scene.fog.color.set(zone.fog);skyColor(zone);
  vortex.material.uniforms.tint.value.set(zone.portal);
  lamp.color.set(zone.portal);sun.color.set(zone.light);
 };
 function skyColor(zone){dome.material.uniforms.low.value.set(zone.fog)}
 return animate;
}
