// Builds explorable scenes from data/zones.js: terrain, sky and day cycle, grass, water, props, NPCs,
// chests and crystals, plus collision and grid navigation. Stages without zone data use the legacy valley.
const Zones=(()=>{
 const T=THREE;
 const cache=new Map();
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
 function vnoise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  return (hash(ix,iz)*(1-u)+hash(ix+1,iz)*u)*(1-v)+(hash(ix,iz+1)*(1-u)+hash(ix+1,iz+1)*u)*v}
 function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l)):0;return Math.hypot(px-ax-dx*t,pz-az-dz*t)}
 const lowQ=()=>matchMedia('(pointer:coarse)').matches||innerWidth<700;
 function get(id){
  if(ZONES[id]){if(!cache.has(id))cache.set(id,build(id,ZONES[id]));return cache.get(id)}
  const night=(STAGES.find(s=>s.id===id)?.chapter||1)>1,key='legacy'+night;
  if(!cache.has(key))cache.set(key,legacy(night));
  const z=cache.get(key);z.update.theme?.(id);z.stageId=id;return z;
 }
 function build(id,Z){
  const scene=new T.Scene(),root=new T.Group(),stat=new T.Group(),far=new T.Group(),dyn=new T.Group();
  scene.add(root);root.add(stat,far,dyn);
  const ctx={colliders:[],lights:[],emitters:[],anim:[],halos:[],map:[],spots:{},sounds:{water:[]},bridges:[],gate:null,dummy:null};
  const P={root,stat,far,dyn};
  const low=lowQ();
  // ---- sky, fog, lights ----
  const sky=Z.sky,skyU={top:{value:new T.Color(sky.top)},low:{value:new T.Color(sky.low)},sunDir:{value:new T.Vector3(-.4,.6,-.7).normalize()},sunCol:{value:new T.Color('#fff4d0')}};
  const dome=new T.Mesh(new T.SphereGeometry(140,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
   vertexShader:'varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vd;uniform vec3 top,low,sunDir,sunCol;void main(){float y=vd.y;vec3 c=mix(low,top,smoothstep(-.05,.55,y));float s=max(0.,dot(vd,sunDir));c+=sunCol*(pow(s,350.)*2.5+pow(s,8.)*.35);c=mix(c,low*1.05,smoothstep(.1,-.15,y)*.6);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}));
  scene.add(dome);
  if(sky.stars){const g=new T.BufferGeometry(),v=[];for(let i=0;i<900;i++){const u=Math.random()*6.283,w=Math.acos(Math.random()*.9);v.push(Math.cos(u)*Math.sin(w)*130,Math.cos(w)*130,Math.sin(u)*Math.sin(w)*130)}
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));const st=new T.Points(g,new T.PointsMaterial({color:'#ffffff',size:1.3,sizeAttenuation:false,fog:false,transparent:true,opacity:.9,depthWrite:false}));scene.add(st);ctx.anim.push(t=>st.rotation.y=t*.004)}
  scene.fog=new T.Fog(sky.fog,30,95);
  const hemi=new T.HemisphereLight(sky.hemi,sky.ground,1.45);scene.add(hemi);
  const sun=new T.DirectionalLight(sky.sun,2.4);sun.castShadow=true;
  const sc=sun.shadow.camera;Object.assign(sc,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});
  sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
  scene.add(sun,sun.target);
  const fill=new T.DirectionalLight(sky.night?'#a4c4ff':'#ffe8f2',.44);fill.position.set(8,7,11);scene.add(fill);
  const points=ctx.lights;
  // ---- terrain ----
  const paths=Z.paths||[],river=Z.river,plaza=Z.ground.plaza;
  const pathF=(x,z)=>{let d=99;for(const pl of paths)for(let i=0;i<pl.length-1;i++)d=Math.min(d,segDist(x,z,pl[i][0],pl[i][1],pl[i+1][0],pl[i+1][1]));return 1-smooth(.75,1.55,d+vnoise(x*1.3,z*1.3)*.35)};
  const rv=river&&river.axis==='x',rc=river?(rv?river.x:river.z):0;
  const riverF=(x,z)=>river?1-smooth(river.width*.5-.2,river.width*.5+1.2,Math.abs((rv?x:z)-rc-Math.sin((rv?z:x)*.18)*.6)):0;
  const heightAt=(x,z)=>{const r=Math.hypot(x,z);let h=smooth(Z.bounds+1,Z.bounds+14,r)*(3+vnoise(x*.12,z*.12)*7)+vnoise(x*.4,z*.4)*.12*smooth(6,12,r);
   h-=riverF(x,z)*1.1;return h};
  const SZ=96,SEG=low?110:160;
  const tg=new T.PlaneGeometry(SZ,SZ,SEG,SEG);tg.rotateX(-Math.PI/2);
  const pos=tg.attributes.position,cols=new Float32Array(pos.count*3);
  const cg=new T.Color(Z.ground.grass),cg2=new T.Color(Z.ground.grass2),cp=new T.Color(Z.ground.path),cb=new T.Color('#9b8a6a'),tmp=new T.Color();
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,heightAt(x,z));
   tmp.copy(cg).lerp(cg2,vnoise(x*.25,z*.25)*.9).lerp(new T.Color('#a8c860'),Math.max(0,vnoise(x*.7+9,z*.7)-.6)*1.2);
   tmp.lerp(cp,pathF(x,z)*.92);tmp.lerp(cb,riverF(x,z));
   cols[i*3]=tmp.r;cols[i*3+1]=tmp.g;cols[i*3+2]=tmp.b;
  }
  tg.setAttribute('color',new T.BufferAttribute(cols,3));tg.computeVertexNormals();
  const ground=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,map:Tex.grass(),roughness:1}));ground.receiveShadow=true;root.add(ground);
  // cobbled plaza
  if(plaza){
   const ct=(plaza.tex==='tile'?Tex.tile(plaza.a,plaza.b):plaza.tex==='metal'?Tex.metal():plaza.tex==='stone'?Tex.stone():Tex.cobble()).clone();ct.needsUpdate=true;ct.repeat.set(plaza.r*.9,plaza.r*.9);
   const pm=new T.Mesh(new T.CircleGeometry(plaza.r,48),new T.MeshStandardMaterial({map:ct,roughness:.9}));pm.rotation.x=-Math.PI/2;pm.position.set(plaza.x,.02,plaza.z);pm.receiveShadow=true;root.add(pm);
   const rim=new T.Mesh(new T.RingGeometry(plaza.r,plaza.r+.35,48),new T.MeshStandardMaterial({map:Tex.stone(),color:'#c8c0b0'}));rim.rotation.x=-Math.PI/2;rim.position.set(plaza.x,.03,plaza.z);rim.receiveShadow=true;root.add(rim);
  }
  // river
  if(river){
   const rg=new T.PlaneGeometry(140,river.width+1.6,140,1);rg.rotateX(-Math.PI/2);const rp=rg.attributes.position;for(let i=0;i<rp.count;i++)rp.setZ(i,rp.getZ(i)+Math.sin(rp.getX(i)*.18)*.6);
   if(rv)rg.rotateY(Math.PI/2);
   const rm=new T.Mesh(rg,river.lava?Water.lava():Water.material(river.c1||'#5cc4e0',river.c2||'#1f6f9e'));rm.position.set(rv?rc:0,river.lava?-.25:-.32,rv?0:rc);root.add(rm);
   const edges=[-60,...river.gaps.flat(),60];
   for(let i=0;i<edges.length;i+=2){const a=edges[i],b=edges[i+1];ctx.colliders.push(rv?{type:'b',x:rc,z:(a+b)/2,hw:river.width/2+.1,hd:(b-a)/2,rot:0}:{type:'b',x:(a+b)/2,z:rc,hw:(b-a)/2,hd:river.width/2+.1,rot:0})}
   if(!river.lava)ctx.sounds.water.push(rv?new T.Vector3(rc,-2,0):new T.Vector3(0,-1,rc));
   ctx.map.push({type:'river',z:rc,w:river.width,axis:rv?'x':'z',color:river.lava?'#ff6a20':river.c1});
   if(river.lava){for(let k=-2;k<=2;k++)ctx.lights.push({pos:rv?new T.Vector3(rc,1,k*7):new T.Vector3(k*7,1,rc),color:'#ff6a20',intensity:5,dist:9,flick:true});
    ctx.emitters.push({pos:rv?new T.Vector3(rc,0,0):new T.Vector3(0,0,rc),rate:14,count:1,spread:rv?river.width*.35:16,spreadZ:rv?16:river.width*.35,spreadY:.02,vel:[0,1.6,0],vs:.3,life:1.1,size:.14,size2:.02,color:'#ffe080',color2:'#ff4010',additive:true,drag:.4,wobble:.4});}
   else ctx.emitters.push({pos:rv?new T.Vector3(rc,-.2,0):new T.Vector3(0,-.2,rc),rate:5,count:1,spread:rv?1:8,spreadY:.05,vel:rv?[0,.05,.4]:[.4,.05,0],vs:.1,life:1.6,size:.18,size2:.02,color:'#ffffff',color2:'#bfefff',additive:true,drag:.5});
  }
  // ---- props ----
  for(const o of Z.props)Props.B[o.t]?.(ctx,P,o);
  // forest ring (decorative, outside the walkable circle)
  if(Z.forest){let seed=91;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<(low?Z.forest.count*.6:Z.forest.count);i++){const a=rnd()*Math.PI*2,r=Z.forest.inner+rnd()*(Z.forest.outer-Z.forest.inner),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(river&&Math.abs(z-river.z)<3)continue;if(Math.abs(x)<4&&z<-20&&z>-30)continue;
    const kinds=Z.forest.kinds||['pine','tree'],kd=kinds[rnd()<.55?0:1%kinds.length]||kinds[0];Props.B[kd]({...ctx,colliders:[],map:[],emitters:[],lights:[],halos:[]},P,{x,z,s:.9+rnd()*.8,y:heightAt(x,z),pal:Z.forest.pal,c:Z.forest.c});
   }
   stat.children.forEach(g=>{if(Math.hypot(g.position.x,g.position.z)>Z.forest.inner-.5)g.position.y=heightAt(g.position.x,g.position.z)-.05});
  }
  // ---- grass blades with wind ----
  const windU={value:0};
  {
   const bg=new T.BufferGeometry(),v=[],c=[];
   for(let k=0;k<3;k++){const a=k*Math.PI/3+k*.4,ca=Math.cos(a),sa=Math.sin(a),w=.045,h=.26+k*.05,lean=(k-1)*.06;
    v.push(-w*ca,0,-w*sa, w*ca,0,w*sa, lean*sa,h,lean*ca);c.push(.82,.9,.68, .82,.9,.68, 1.08,1.08,.9)}
   bg.setAttribute('position',new T.Float32BufferAttribute(v,3));bg.setAttribute('color',new T.Float32BufferAttribute(c,3));bg.computeVertexNormals();
   const gm=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
   gm.onBeforeCompile=s=>{s.uniforms.time=windU;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);float sway=sin(time*1.8+wp.x*.45+wp.z*.35)*.5+sin(time*3.1+wp.z*.9)*.2;transformed.x+=sway*.16*position.y;transformed.z+=cos(time*1.5+wp.x*.4)*.08*position.y;`);
    s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=vec3(0.,1.,0.);')};
   const N=Z.ground.blades===false?0:Math.round((low?2200:5200)*(Z.ground.blades||1)),im=new T.InstancedMesh(bg,gm,N),m4=new T.Matrix4(),q=new T.Quaternion(),col=new T.Color();let n=0,tries=0;
   while(n<N&&tries++<N*6){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*(Z.bounds+3),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(pathF(x,z)>.25||riverF(x,z)>.05||(plaza&&Math.hypot(x-plaza.x,z-plaza.z)<plaza.r+.4)||blocked(x,z,.2))continue;
    q.setFromAxisAngle(new T.Vector3(0,1,0),Math.random()*6);const s=.6+Math.random()*.55;m4.compose(new T.Vector3(x,heightAt(x,z),z),q,new T.Vector3(s,s*(.7+Math.random()*.45),s));im.setMatrixAt(n,m4);
    col.set(Z.ground.grass).lerp(new T.Color(Z.ground.grass2),Math.random()).offsetHSL(0,0,.06+Math.random()*.08);im.setColorAt(n,col);n++}
   im.count=n;im.receiveShadow=true;root.add(im);
   // flowers
   const fg=new T.IcosahedronGeometry(1,0),fm=new T.MeshStandardMaterial({roughness:.6,emissive:new T.Color('#222'),emissiveIntensity:.3}),FN=(low?250:500)+(Z.ground.meadows||[]).length*(low?60:130),fi=new T.InstancedMesh(fg,fm,FN);let f=0;tries=0;
   const fc=['#ff7aa2','#ffd34a','#ffffff','#b48cff','#7fd0ff'];
   while(f<FN&&tries++<FN*8){const x=(Math.random()-.5)*2*Z.bounds,z=(Math.random()-.5)*2*Z.bounds;if(Math.hypot(x,z)>Z.bounds||pathF(x,z)>.2||riverF(x,z)>.05||blocked(x,z,.3)||(plaza&&Math.hypot(x-plaza.x,z-plaza.z)<plaza.r+.5))continue;
    if(Z.ground.flowers===false)break;const cl=vnoise(x*.3,z*.3)>.5?2:5;for(let k=0;k<cl&&f<FN*.6;k++){m4.compose(new T.Vector3(x+(Math.random()-.5)*.8,.12+heightAt(x,z),z+(Math.random()-.5)*.8),q,new T.Vector3(.055,.045,.055));fi.setMatrixAt(f,m4);fi.setColorAt(f,col.set(fc[(f>>2)%fc.length]));f++}}
   for(const m of Z.ground.meadows||[]){const cs=m.c||fc;for(let k=0;k<(low?60:130)&&f<FN;k++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*m.r,x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r;if(blocked(x,z,.2)||pathF(x,z)>.3)continue;
     const sc=.05+Math.random()*.04;m4.compose(new T.Vector3(x,.1+Math.random()*.15,z),q,new T.Vector3(sc,sc*.8,sc));fi.setMatrixAt(f,m4);fi.setColorAt(f,col.set(cs[k%cs.length]));f++}}
   fi.count=f;root.add(fi);
  }
  function blocked(x,z,r){for(const c of ctx.colliders){if(c.type==='c'){if(Math.hypot(x-c.x,z-c.z)<c.r+r)return true}else{const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.rot),sn=Math.sin(c.rot),lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;if(Math.abs(lx)<c.hw+r&&Math.abs(lz)<c.hd+r)return true}}return false}
  // batch static props into instanced meshes, keeping materials shared
  Art.batch(stat);Art.batch(far);
  far.traverse(o=>{o.castShadow=false});
  // ---- chests ----
  const chests=(Z.chests||[]).map(def=>{const o=Props.B.chest(ctx,{stat:dyn,root},def);return {def,...o,openT:-1}});
  const items=(Z.items||[]).map(def=>({def,...Props.B.item(ctx,{root},def)}));
  // ---- relic crystals (save index = array position) ----
  const relicRoot=new T.Group();root.add(relicRoot);
  const relics=Z.relics.map(([x,z],i)=>{const g=new T.Group();g.position.set(x,.75,z);relicRoot.add(g);
   Art.crystal(g,'#ffb322',0,0,0,.23,.434);Art.crystal(g,'#fff699',0,.09,.037,.17,.269,true);
   Art.ring(g,'#ffed91',0,0,0,.338,.039,true).rotation.x=1.2;Art.ring(g,'#fffab1',0,-.65,0,.336,.04,true).rotation.x=Math.PI/2;
   const h=Props.halo(ctx,g,0,0,0,'#ffd36b',1.4,.7);return g});
  // ---- NPCs ----
  const npcs=(Z.npcs||[]).map(id=>{
   const def=NPCS[id];let char,anim;
   if(def.creature){const c=Rig[def.creature]();char={root:c.root,tail:c.tail,anim:null,height:def.creature==='sheep'?.75:.5,critter:true}}
   else char=Rig.make({...def.look},{weapons:false});
   char.root.position.set(def.pos[0],0,def.pos[1]);char.root.rotation.y=def.face||0;dyn.add(char.root);
   const label=new T.Sprite(new T.SpriteMaterial({map:Tex.label(def.name),transparent:true,depthWrite:false}));label.scale.set(1.9,.36,1);label.position.y=(char.height||1.8)+.55;char.root.add(label);
   const mark=new T.Sprite(new T.SpriteMaterial({map:Tex.marker('!','#ffd34a'),transparent:true,depthWrite:false}));mark.scale.setScalar(.6);mark.position.y=(char.height||1.8)+1.05;char.root.add(mark);mark.visible=false;
   return {id,def,char,home:new T.Vector3(def.pos[0],0,def.pos[1]),pos:char.root.position,target:null,wait:Math.random()*4,label,mark,face:def.face||0};
  });
  // ---- nav grid ----
  const CELL=.5,EXT=Z.bounds+1,GN=Math.ceil(EXT*2/CELL);
  const grid=new Uint8Array(GN*GN);
  const toCell=v=>Math.max(0,Math.min(GN-1,Math.floor((v+EXT)/CELL))),toWorld=i=>i*CELL-EXT+CELL/2;
  function rebuildGrid(){for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=toWorld(i),z=toWorld(j);grid[j*GN+i]=(Math.hypot(x,z)>Z.bounds-.4||blocked(x,z,.38))?1:0}}
  rebuildGrid();
  function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/(CELL*.5));for(let k=1;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(grid[toCell(z)*GN+toCell(x)])return false}return true}
  function nearestFree(i,j){if(!grid[j*GN+i])return [i,j];for(let r=1;r<12;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<GN&&b<GN&&!grid[b*GN+a])return [a,b]}return [i,j]}
  function path(from,to){
   if(los(from.x,from.z,to.x,to.z))return [to.clone()];
   let [si,sj]=nearestFree(toCell(from.x),toCell(from.z)),[ti,tj]=nearestFree(toCell(to.x),toCell(to.z));
   const start=sj*GN+si,goal=tj*GN+ti,g=new Float32Array(GN*GN).fill(1e9),came=new Int32Array(GN*GN).fill(-1),open=[start],inOpen=new Uint8Array(GN*GN);g[start]=0;inOpen[start]=1;
   const hh=k=>{const dx=Math.abs(k%GN-ti),dz=Math.abs((k/GN|0)-tj);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
   const f=new Float32Array(GN*GN).fill(1e9);f[start]=hh(start);let iter=0;
   while(open.length&&iter++<9000){
    let bi=0;for(let k=1;k<open.length;k++)if(f[open[k]]<f[open[bi]])bi=k;
    const cur=open[bi];open[bi]=open[open.length-1];open.pop();inOpen[cur]=0;
    if(cur===goal)break;
    const ci=cur%GN,cj=cur/GN|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=GN||nj>=GN)continue;const nk=nj*GN+ni;if(grid[nk])continue;
     if(di&&dj&&(grid[cj*GN+ni]||grid[nj*GN+ci]))continue;
     const ng=g[cur]+(di&&dj?1.414:1);if(ng<g[nk]){g[nk]=ng;f[nk]=ng+hh(nk);came[nk]=cur;if(!inOpen[nk]){open.push(nk);inOpen[nk]=1}}}
   }
   if(came[goal]<0&&goal!==start)return [to.clone()];
   const cells=[];for(let k=goal;k>=0&&k!==start;k=came[k])cells.push(k);cells.reverse();
   const pts=cells.map(k=>new T.Vector3(toWorld(k%GN),0,toWorld(k/GN|0)));pts.push(to.clone());
   // string pulling
   const out=[];let ax=from.x,az=from.z,i=0;
   while(i<pts.length){let j=pts.length-1;while(j>i&&!los(ax,az,pts[j].x,pts[j].z))j--;out.push(pts[j]);ax=pts[j].x;az=pts[j].z;i=j+1}
   return out;
  }
  // ---- collision ----
  function collide(p,r=.32,ignore){
   for(let pass=0;pass<2;pass++){
    for(const c of ctx.colliders){
     if(c.type==='c'){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-5){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m}}
     else{const dx=p.x-c.x,dz=p.z-c.z,cs=Math.cos(c.rot),sn=Math.sin(c.rot);let lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;const ox=c.hw+r-Math.abs(lx),oz=c.hd+r-Math.abs(lz);
      if(ox>0&&oz>0){if(ox<oz)lx+=Math.sign(lx||1)*ox;else lz+=Math.sign(lz||1)*oz;p.x=c.x+lx*cs+lz*sn;p.z=c.z-lx*sn+lz*cs}}
    }
    for(const n of npcs){if(n===ignore||n.follow)continue;const dx=p.x-n.pos.x,dz=p.z-n.pos.z,d=Math.hypot(dx,dz),m=(n.char.critter?.3:.42)+r;if(d<m&&d>1e-5){p.x=n.pos.x+dx/d*m;p.z=n.pos.z+dz/d*m}}
   }
   const d=Math.hypot(p.x,p.z);if(d>Z.bounds-.3){p.x*=(Z.bounds-.3)/d;p.z*=(Z.bounds-.3)/d}
   return p;
  }
  function occluder(x,y,z){for(const c of ctx.colliders){if(!c.h||y>c.h)continue;if(c.type==='c'){if(Math.hypot(x-c.x,z-c.z)<c.r+.25)return true}else{const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.rot),sn=Math.sin(c.rot);if(Math.abs(dx*cs-dz*sn)<c.hw+.25&&Math.abs(dx*sn+dz*cs)<c.hd+.25)return true}}return false}
  function groundY(x,z){for(const b of ctx.bridges){const ddx=x-b.x,ddz=z-b.z,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),dx=ddx*cs-ddz*sn,dz=ddx*sn+ddz*cs;if(Math.abs(dx)<b.hw+.2&&Math.abs(dz)<b.hd){if(b.flat)return b.flat;const t=dz/b.len;return .4+.4*Math.cos(t*Math.PI)}}return Math.max(0,heightAt(x,z)*0+0)}
  // ---- day cycle and animation ----
  const zone={id,Z,scene,root,ctx,chests,items,relics,relicRoot,npcs,path,collide,groundY,occluder,heightAt,points,sun,hemi,dome,
   gate:ctx.gate,spawn:new T.Vector3(Z.spawn[0],0,Z.spawn[1]),approach:new T.Vector3(...[Z.gate.approach[0],0,Z.gate.approach[1]]),
   foePos:new T.Vector3(Z.gate.foe[0],0,Z.gate.foe[1]),arena:Z.arena,grid:{grid,GN,EXT,CELL},
   colliderFoe:null,day:0,
   update(t,dt,focus){
    windU.value=t;Water.update(t);
    for(const f of ctx.anim)f(t,dt);
    // gentle day cycle: midday to golden hour and back every four minutes
    const ph=.5-.5*Math.cos(t*Math.PI*2/240);zone.day=ph;
    const el=T.MathUtils.lerp(1.05,.32,ph),az=-.75+ph*.35;
    const dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
    skyU.sunDir.value.copy(dir);
    sun.position.copy(focus).addScaledVector(dir,30);sun.target.position.copy(focus);
    const dusk=new T.Color(sky.night?'#8a70d8':'#ffb070');sun.color.set(sky.sun).lerp(dusk,ph*.8);sun.intensity=(sky.night?1.7:2.7)-ph*.7;
    hemi.intensity=(sky.night?1.25:1.5)-ph*.35;
    skyU.low.value.set(sky.low).lerp(new T.Color(sky.night?'#9a70c8':'#ffb48a'),ph*.6);skyU.top.value.set(sky.top).lerp(new T.Color(sky.night?'#100c30':'#5a78c8'),ph*.5);
    scene.fog.color.set(sky.fog).lerp(new T.Color(sky.night?'#6a58a8':'#f0c8a8'),ph*.5);
    Props.windowMat().emissiveIntensity=.35+ph*1.3;for(const m of Props.shroomList)m.emissiveIntensity=.22+ph*.9+.06*Math.sin(t*2);Props.lampMat().emissiveIntensity=1.2+ph*1.6;
    for(const h of ctx.halos)if(h.userData.base===undefined)h.userData.base=h.material.opacity;
    for(const h of ctx.halos)if(h.userData.base>0)h.material.opacity=h.userData.base*(.7+ph*.6)*(.92+.08*Math.sin(t*7+h.position.x));
   }
  };
  // a few real point lights, flickering
  for(const l of points){const pl=new T.PointLight(l.color,l.intensity,l.dist,1.6);pl.position.copy(l.pos);scene.add(pl);l.obj=pl}
  ctx.anim.push((t)=>{for(const l of points)l.obj.intensity=l.intensity*(l.flick?.75+.2*Math.sin(t*17)+.12*Math.sin(t*31+1):.9+.1*Math.sin(t*9+l.pos.x))*(l.gate?1:1+zone.day*.5)});
  zone.emitters=ctx.emitters;
  return zone;
 }
 // Legacy star-gate valley shared by stages without hand-authored zones.
 function legacy(night){
  const scene=new T.Scene(),update=makeValley(scene,night);
  const spots=[[-3,1.6],[3.25,2.35],[-2.94,-1.52]];
  const relicRoot=new T.Group();scene.add(relicRoot);const ctx={halos:[]};
  const relics=spots.map(([x,z])=>{const g=new T.Group();g.position.set(x,.69,z);relicRoot.add(g);
   Art.crystal(g,'#ffb322',0,0,0,.23,.434);Art.crystal(g,'#fff699',0,.09,.037,.17,.269,true);Art.ring(g,'#ffed91',0,0,0,.338,.039,true).rotation.x=1.2;Art.ring(g,'#fffab1',0,-.593,0,.336,.04,true).rotation.x=Math.PI/2;
   Props.halo(ctx,g,0,0,0,'#ffd36b',1.2,.6);return g});
  scene.traverse(o=>{if(o.isLight&&o.isDirectionalLight){o.shadow.mapSize.set(1024,1024)}});
  const collide=p=>{p.x=T.MathUtils.clamp(p.x,-4,4);p.z=T.MathUtils.clamp(p.z,-3.15,5);const dx=p.x-1,dz=p.z+1.6,d=Math.hypot(dx,dz);if(d<.95&&d>1e-4){p.x=1+dx/d*.95;p.z=-1.6+dz/d*.95}return p};
  return {id:'legacy',legacy:true,scene,update:Object.assign((t)=>update(t),{theme:update.theme}),chests:[],relics,relicRoot,npcs:[],ctx:{...ctx,emitters:[],colliders:[],map:[],sounds:{water:[]}},
   path:(a,b)=>[b.clone()],collide,groundY:()=>0,spawn:new T.Vector3(0,0,2.6),approach:new T.Vector3(0,0,-2.3),foePos:new T.Vector3(1,0,-1.6),
   gate:{pos:new T.Vector3(0,0,-3.5)},arena:{hero:[-1.2,1],foe:[1.24,.85],legacy:true},Z:{bounds:6,music:'field',name:'',ambience:{birds:.4,wind:.5}},emitters:[],day:0};
 }
 return {get};
})();
