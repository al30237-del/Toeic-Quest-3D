// Procedural canvas textures. Everything is generated at runtime so the game stays offline and the build needs no new asset types.
const Tex=(()=>{
 const T=THREE,cache=new Map();
 const once=(key,make)=>{if(!cache.has(key))cache.set(key,make());return cache.get(key)};
 function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
 function wrap(c,repeat=1,srgb=true){
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);
  if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 let seed=7;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 // Soft value noise speckle used under every surface for material depth.
 function speckle(ctx,w,h,count,colors,min,max,alpha=.35){
  for(let i=0;i<count;i++){
   ctx.globalAlpha=alpha*rnd();ctx.fillStyle=colors[i%colors.length];
   const r=min+rnd()*(max-min);ctx.beginPath();ctx.ellipse(rnd()*w,rnd()*h,r,r*(.5+rnd()*.6),rnd()*3,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
 }
 const grass=()=>once('grass',()=>{
  const [c,x]=canvas(256);x.fillStyle='#ffffff';x.fillRect(0,0,256,256);
  speckle(x,256,256,900,['#d8e6c8','#f1f7e8','#c2d6b0','#ffffff'],1,5,.6);
  for(let i=0;i<500;i++){x.strokeStyle=rnd()<.5?'#c8dab6':'#f4ffe6';x.globalAlpha=.5;x.lineWidth=1;const px=rnd()*256,py=rnd()*256;x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd()*4-2,py-4-rnd()*6);x.stroke()}
  x.globalAlpha=1;return wrap(c,18);
 });
 const cobble=()=>once('cobble',()=>{
  const [c,x]=canvas(256);x.fillStyle='#8f8478';x.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=0;col<6;col++){
   const w=40+rnd()*8,h=28+rnd()*6,px=col*44+(row%2)*22+rnd()*4,py=row*32+rnd()*3;
   const g=x.createLinearGradient(px,py,px,py+h);const tone=190+rnd()*40|0;
   g.addColorStop(0,`rgb(${tone},${tone-8},${tone-22})`);g.addColorStop(1,`rgb(${tone-45},${tone-50},${tone-60})`);
   x.fillStyle=g;x.beginPath();x.roundRect(px%256,py,w,h,9);x.fill();
   if(px+w>256){x.beginPath();x.roundRect(px%256-256,py,w,h,9);x.fill()}
  }
  speckle(x,256,256,400,['#5c544b','#d9d0c0'],1,3,.3);return wrap(c,1);
 });
 const wood=()=>once('wood',()=>{
  const [c,x]=canvas(128,256);x.fillStyle='#a8774c';x.fillRect(0,0,128,256);
  for(let i=0;i<4;i++){
   x.fillStyle=['#b4845a','#9c6c44','#a97a50','#91623d'][i];x.fillRect(i*32,0,31,256);
   x.strokeStyle='#6d4528';x.globalAlpha=.35;for(let k=0;k<6;k++){x.beginPath();const ox=i*32+4+rnd()*24;x.moveTo(ox,0);x.bezierCurveTo(ox+6,80,ox-6,170,ox+3,256);x.stroke()}
   x.globalAlpha=1;x.fillStyle='#4b2e1b';x.fillRect(i*32+31,0,1,256);
  }
  return wrap(c,1);
 });
 const roof=(tint='#c4523f')=>once('roof'+tint,()=>{
  const [c,x]=canvas(256);x.fillStyle='#3a1f1a';x.fillRect(0,0,256,256);
  const base=new T.Color(tint);
  for(let row=0;row<8;row++)for(let col=0;col<9;col++){
   const px=col*30+(row%2)*15-15,py=row*32,k=.8+rnd()*.35;
   const col1=base.clone().multiplyScalar(k*1.08),col2=base.clone().multiplyScalar(k*.62);
   const g=x.createLinearGradient(0,py,0,py+32);g.addColorStop(0,'#'+col2.getHexString());g.addColorStop(.25,'#'+col1.getHexString());g.addColorStop(1,'#'+col2.getHexString());
   x.fillStyle=g;x.beginPath();x.roundRect(px+1,py,28,34,[0,0,13,13]);x.fill();
  }
  return wrap(c,1);
 });
 const plaster=()=>once('plaster',()=>{
  const [c,x]=canvas(256);x.fillStyle='#f3e6cf';x.fillRect(0,0,256,256);
  speckle(x,256,256,700,['#e2d2b6','#fff8ea','#d8c6a6'],2,9,.45);return wrap(c,1);
 });
 const stone=()=>once('stone',()=>{
  const [c,x]=canvas(256);x.fillStyle='#8a8f98';x.fillRect(0,0,256,256);
  for(let row=0;row<6;row++)for(let col=0;col<4;col++){
   const px=col*64+(row%2)*32,py=row*43,t=150+rnd()*50|0;
   x.fillStyle=`rgb(${t},${t+4},${t+12})`;x.beginPath();x.roundRect(px%256+2,py+2,60,39,6);x.fill();
   if(px+64>256){x.beginPath();x.roundRect(px%256-254,py+2,60,39,6);x.fill()}
  }
  speckle(x,256,256,500,['#666a73','#c9ced6'],1,4,.35);return wrap(c,1);
 });
 const dirt=()=>once('dirt',()=>{
  const [c,x]=canvas(256);x.fillStyle='#ffffff';x.fillRect(0,0,256,256);
  speckle(x,256,256,1200,['#e8dccb','#fff','#d6c4ab','#f3ead9'],1,4,.7);return wrap(c,22);
 });
 const tile=(a='#e8e2f0',b='#c8c0d8')=>once('tile'+a+b,()=>{
  const [c,x]=canvas(256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?a:b;x.fillRect(i*64,j*64,64,64);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=2;x.strokeRect(i*64+1,j*64+1,62,62)}
  speckle(x,256,256,300,['#ffffff','#000000'],1,3,.08);return wrap(c,1)});
 const metal=()=>once('metal',()=>{
  const [c,x]=canvas(256);x.fillStyle='#8a93a0';x.fillRect(0,0,256,256);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const t=128+((i*3+j*5)%4)*10;x.fillStyle=`rgb(${t},${t+6},${t+16})`;x.fillRect(i*64+2,j*64+2,60,60);x.fillStyle='#5a6270';for(const [u,v] of [[6,6],[56,6],[6,56],[56,56]]){x.beginPath();x.arc(i*64+u,j*64+v,2.5,0,7);x.fill()}}
  return wrap(c,1)});
 // Toon ramp for characters: warm anime shading with clear depth and no washout.
 const ramp=()=>once('ramp',()=>{
  const data=new Uint8Array([118,110,132,255, 178,172,190,255, 228,225,235,255, 255,255,255,255]);
  const t=new T.DataTexture(data,4,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;
 });
 const glow=()=>once('glow',()=>{
  const [c,x]=canvas(64);const g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.22,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);return t;
 });
 const spark=()=>once('spark',()=>{
  const [c,x]=canvas(64);x.translate(32,32);
  const g=x.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'#fff');g.addColorStop(.15,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;for(let i=0;i<4;i++){x.rotate(Math.PI/4);x.beginPath();x.ellipse(0,0,30,3.4,0,0,7);x.fill()}
  x.beginPath();x.arc(0,0,9,0,7);x.fill();return new T.CanvasTexture(c);
 });
 const smoke=()=>once('smoke',()=>{
  const [c,x]=canvas(64);
  for(let i=0;i<7;i++){const g=x.createRadialGradient(32+rnd()*14-7,32+rnd()*14-7,0,32,32,24);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  return new T.CanvasTexture(c);
 });
 // Magic circle used by skills and the quest board.
 const rune=(color='#9ffcff')=>once('rune'+color,()=>{
  const [c,x]=canvas(256);x.translate(128,128);x.strokeStyle=color;x.fillStyle=color;x.shadowColor=color;x.shadowBlur=10;
  for(const [r,w] of [[120,4],[104,2],[70,3],[52,1.5]]){x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
  x.lineWidth=2;for(let k=0;k<2;k++){x.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI*2/3+k*Math.PI/3;x[i?'lineTo':'moveTo'](Math.sin(a)*104,Math.cos(a)*104)}x.stroke()}
  x.font='bold 14px serif';x.textAlign='center';const glyph='ΛΣΩΔΨΞΦΓΠΘ';
  for(let i=0;i<20;i++){x.save();x.rotate(i*Math.PI/10);x.fillText(glyph[i%glyph.length],0,-108+18);x.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 });
 // Floating quest markers and labels.
 function marker(symbol,color){
  return once('mark'+symbol+color,()=>{
   const [c,x]=canvas(128);x.font='900 100px "Microsoft JhengHei",sans-serif';x.textAlign='center';x.textBaseline='middle';
   x.shadowColor='rgba(255,220,130,.75)';x.shadowBlur=14;
   x.lineWidth=16;x.strokeStyle='#351c12';x.lineJoin='round';x.strokeText(symbol,64,66);
   x.shadowBlur=0;
   const g=x.createLinearGradient(0,16,0,112);g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#fff7cc');g.addColorStop(.68,color);g.addColorStop(1,'#c66f14');
   x.fillStyle=g;x.fillText(symbol,64,66);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
  });
 }
 function label(text,color='#fff7e0'){
  return once('label'+text+color,()=>{
   const [c,x]=canvas(512,96);x.font='800 44px "Microsoft JhengHei","Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';
   const w=Math.min(496,x.measureText(text).width+68);
   const g=x.createLinearGradient(0,10,0,86);g.addColorStop(0,'rgba(18,36,58,.86)');g.addColorStop(1,'rgba(8,20,36,.84)');
   x.fillStyle=g;x.beginPath();x.roundRect(256-w/2,10,w,76,38);x.fill();
   x.strokeStyle='rgba(255,222,152,.82)';x.lineWidth=3.5;x.stroke();
   x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1.5;x.beginPath();x.roundRect(256-w/2+4,14,w-8,68,34);x.stroke();
   x.fillStyle='rgba(0,0,0,.45)';x.fillText(text,256,52);
   x.fillStyle=color;x.fillText(text,256,49);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
  });
 }
 // Cute anime chibi face (384x384). Big sparkling eyes, soft blush, expressive mouth.
 function face(eye='#5a3ea8',state='open',opts={}){
  return once(['face',eye,state,opts.brow||'',opts.beard?1:0,opts.lash?1:0,opts.stern?1:0].join('|'),()=>{
   const [c,x]=canvas(384);x.lineCap='round';x.lineJoin='round';
   const ink='#321d36',browCol=opts.brow||'#6b4436';
   for(const s of [-1,1]){
    const cx=192+s*76,cy=202;
    // Brows
    x.strokeStyle=browCol;x.lineWidth=6;x.beginPath();
    if(state==='hurt'){
     x.moveTo(cx-20*s,cy-82);x.quadraticCurveTo(cx,cy-76,cx+24*s,cy-64);
    }else if(state==='happy'){
     x.moveTo(cx-24,cy-78);x.quadraticCurveTo(cx,cy-90,cx+24,cy-78);
    }else{
     x.moveTo(cx-24,cy-72+(opts.stern?s*7:0));x.quadraticCurveTo(cx,cy-84,cx+24,cy-72-(opts.stern?s*7:0));
    }
    x.stroke();
    if(state==='blink'){
     x.strokeStyle=ink;x.lineWidth=10;x.beginPath();x.moveTo(cx-38,cy+8);x.quadraticCurveTo(cx,cy+26,cx+38,cy+8);x.stroke();
     if(opts.lash){x.lineWidth=5;x.beginPath();x.moveTo(cx+s*34,cy+10);x.lineTo(cx+s*46,cy+2);x.stroke()}
     continue;
    }
    if(state==='happy'){
     x.strokeStyle=ink;x.lineWidth=11;x.beginPath();x.moveTo(cx-38,cy+12);x.quadraticCurveTo(cx,cy-30,cx+38,cy+12);x.stroke();
     if(opts.lash){x.lineWidth=5;x.beginPath();x.moveTo(cx+s*34,cy+6);x.lineTo(cx+s*46,cy-4);x.stroke()}
     continue;
    }
    if(state==='hurt'){
     x.strokeStyle=ink;x.lineWidth=10;x.beginPath();
     x.moveTo(cx-28*s,cy-20);x.lineTo(cx+22*s,cy);x.lineTo(cx-28*s,cy+20);x.stroke();
     x.fillStyle='rgba(145,220,255,.9)';x.beginPath();x.ellipse(cx+s*36,cy+24,9,13,-s*.35,0,7);x.fill();
     x.fillStyle='#ffffff';x.beginPath();x.arc(cx+s*34,cy+20,3,0,7);x.fill();
     continue;
    }
    // Large sparkling anime eye
    x.save();
    x.beginPath();x.ellipse(cx,cy+2,44,54,0,0,7);x.clip();
    const sg=x.createLinearGradient(0,cy-52,0,cy+52);
    sg.addColorStop(0,'#dfe4f5');sg.addColorStop(.26,'#ffffff');sg.addColorStop(1,'#ffffff');
    x.fillStyle=sg;x.fillRect(cx-48,cy-56,96,112);
    const col=new T.Color(eye);
    const deep='#'+col.clone().multiplyScalar(.34).getHexString();
    const mid=eye;
    const bright='#'+col.clone().lerp(new T.Color('#ffffff'),.58).getHexString();
    const glowC='#'+col.clone().lerp(new T.Color('#fff5ff'),.78).getHexString();
    const ix=cx+s*2,iy=cy+5;
    const ig=x.createLinearGradient(0,iy-48,0,iy+48);
    ig.addColorStop(0,deep);ig.addColorStop(.44,mid);ig.addColorStop(.8,bright);ig.addColorStop(1,glowC);
    x.fillStyle=ig;x.beginPath();x.ellipse(ix,iy,37,48,0,0,7);x.fill();
    x.strokeStyle=deep;x.lineWidth=3.5;x.stroke();
    // Crescent bottom glow
    const cg=x.createRadialGradient(ix,iy+26,2,ix,iy+26,26);
    cg.addColorStop(0,'rgba(255,255,255,.88)');cg.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=cg;x.beginPath();x.ellipse(ix,iy+24,25,16,0,0,7);x.fill();
    // Deep pupil
    x.fillStyle=ink;x.beginPath();x.ellipse(ix,iy+3,17,23,0,0,7);x.fill();
    // Upper lid shadow inside eye
    x.fillStyle='rgba(40,20,54,.26)';x.beginPath();x.ellipse(cx,cy-38,50,24,0,0,7);x.fill();
    x.restore();
    // Crisp kawaii eye highlights
    x.fillStyle='#ffffff';
    x.beginPath();x.ellipse(cx-14,cy-16,13,16,-.32,0,7);x.fill();
    x.beginPath();x.arc(cx+16,cy+20,7,0,7);x.fill();
    x.beginPath();x.arc(cx+13,cy-22,4,0,7);x.fill();
    // Thick curved upper lash line
    x.strokeStyle=ink;x.lineWidth=12;x.beginPath();
    x.moveTo(cx-46,cy-22);x.quadraticCurveTo(cx,cy-66,cx+46,cy-24);x.stroke();
    // Double eyelid hint
    x.strokeStyle='rgba(120,70,82,.4)';x.lineWidth=3;x.beginPath();
    x.moveTo(cx-30,cy-48);x.quadraticCurveTo(cx,cy-66,cx+30,cy-48);x.stroke();
    if(opts.lash){
     x.strokeStyle=ink;x.lineWidth=6;
     x.beginPath();x.moveTo(cx+s*38,cy-26);x.lineTo(cx+s*54,cy-37);x.stroke();
     x.lineWidth=4.5;
     x.beginPath();x.moveTo(cx+s*42,cy-14);x.lineTo(cx+s*55,cy-20);x.stroke();
    }
   }
   // Warm rosy chibi blush right under outer eyes
   for(const s of [-1,1]){
    const bx=192+s*112,by=266;
    const g=x.createRadialGradient(bx,by,2,bx,by,40);
    g.addColorStop(0,'rgba(255,116,142,.68)');g.addColorStop(.58,'rgba(255,142,162,.28)');g.addColorStop(1,'rgba(255,142,162,0)');
    x.fillStyle=g;x.beginPath();x.ellipse(bx,by,42,26,0,0,7);x.fill();
    x.strokeStyle='rgba(255,96,128,.45)';x.lineWidth=3;
    for(const dx of [-8,5]){x.beginPath();x.moveTo(bx+dx-4,by+6);x.lineTo(bx+dx+4,by-5);x.stroke()}
   }
   // Cute small mouth
   x.strokeStyle='#9a394c';x.lineWidth=5.5;
   if(state==='happy'||state==='talk'){
    const mh=state==='happy'?34:28;
    x.fillStyle='#c94a5e';x.beginPath();x.moveTo(168,274);x.quadraticCurveTo(192,274+mh,216,274);x.quadraticCurveTo(192,280,168,274);x.closePath();x.fill();
    x.save();x.clip();
    x.fillStyle='#ff96a6';x.beginPath();x.ellipse(192,274+mh*.72,18,10,0,0,7);x.fill();
    x.restore();
    x.stroke();
   }else if(state==='hurt'){
    x.beginPath();x.moveTo(170,288);x.quadraticCurveTo(181,276,192,284);x.quadraticCurveTo(203,276,214,288);x.stroke();
   }else{
    x.beginPath();
    if(opts.lash){x.moveTo(174,276);x.quadraticCurveTo(183,286,192,280);x.quadraticCurveTo(201,286,210,276)}
    else{x.moveTo(174,278);x.quadraticCurveTo(192,290,210,278)}
    x.stroke();
   }
   if(opts.beard){
    x.fillStyle=opts.beard;
    x.beginPath();x.moveTo(106,246);x.quadraticCurveTo(192,380,278,246);x.quadraticCurveTo(238,298,192,292);x.quadraticCurveTo(146,298,106,246);x.fill();
    x.beginPath();x.ellipse(156,260,32,12,.28,0,7);x.ellipse(228,260,32,12,-.28,0,7);x.fill();
   }
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
  });
 }
 // Cute critter face (slime, mushroom, owl, etc.) at 384x384.
 function critter(state='open'){
  return once('critter'+state,()=>{
   const [c,x]=canvas(384);x.lineCap='round';x.lineJoin='round';const ink='#2a1a38';
   for(const s of [-1,1]){
    const cx=192+s*72,cy=168;
    if(state==='hurt'){
     x.strokeStyle=ink;x.lineWidth=13;x.beginPath();
     x.moveTo(cx-20,cy-18);x.lineTo(cx+20,cy+18);x.moveTo(cx+20,cy-18);x.lineTo(cx-20,cy+18);x.stroke();continue;
    }
    if(state==='blink'||state==='happy'){
     x.strokeStyle=ink;x.lineWidth=13;x.beginPath();
     x.moveTo(cx-26,cy+6);x.quadraticCurveTo(cx,cy+(state==='happy'?-24:18),cx+26,cy+6);x.stroke();continue;
    }
    x.fillStyle=ink;x.beginPath();x.ellipse(cx,cy,25,34,0,0,7);x.fill();
    x.fillStyle='#5c4578';x.beginPath();x.ellipse(cx,cy+12,14,9,0,0,7);x.fill();
    x.fillStyle='#ffffff';
    x.beginPath();x.ellipse(cx-8,cy-12,9.5,13,-.2,0,7);x.fill();
    x.beginPath();x.arc(cx+9,cy+14,5,0,7);x.fill();
   }
   for(const s of [-1,1]){
    const bx=192+s*118,by=220;
    const g=x.createRadialGradient(bx,by,2,bx,by,34);
    g.addColorStop(0,'rgba(255,118,154,.68)');g.addColorStop(1,'rgba(255,118,154,0)');
    x.fillStyle=g;x.beginPath();x.ellipse(bx,by,35,20,0,0,7);x.fill();
   }
   x.strokeStyle=ink;x.lineWidth=9;x.beginPath();
   if(state==='hurt'){x.moveTo(164,242);x.quadraticCurveTo(192,220,220,242)}
   else{x.moveTo(166,220);x.quadraticCurveTo(179,239,192,224);x.quadraticCurveTo(205,239,218,220)}
   x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
  });
 }
 return {tile,metal,grass,cobble,wood,roof,plaster,stone,dirt,ramp,glow,spark,smoke,rune,marker,label,face,critter,canvas,rnd};
})();
