
const $=id=>document.getElementById(id),T=window.THREE;
let save={coins:0,own:[0]};try{save=JSON.parse(localStorage.gali)||save}catch(e){}
const store=()=>{try{localStorage.gali=JSON.stringify(save)}catch(e){}};
const CARS=[['Laal Tiger',0,0xef4444,55,2],['Neel Jhor',10,0x2563eb,68,2.1],['Sobuj Raja',25,0x16a34a,76,2.4],['Sonali Rocket',50,0xfacc15,92,2.3]];
const R=Math.random,pick=a=>a[R()*a.length|0],road=()=>((R()*7|0)-3)*200;
let run=false,me,mesh,car=CARS[0],race=null,drift=0,score=0,nitro=100,mt=0,face='😎',ft=0,ac,osc,gain;
const say=t=>{$('msg').textContent=t;mt=2};
let sun,scene,cam,ren,curveRoad,traffic=[],rivals=[],coins=[],boxes=[],flag;
const mat=c=>new T.MeshLambertMaterial({color:c});
function canvasTex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
const noise=(base,rx,ry)=>canvasTex(128,128,g=>{g.fillStyle=base;g.fillRect(0,0,128,128);for(let i=0;i<2600;i++){g.fillStyle=R()<.5?'#0002':'#fff1';g.fillRect(R()*128,R()*128,2,2)}},rx,ry);
function box(w,h,d,m,x,y,z,p){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.receiveShadow=true;o.castShadow=h>1;o.position.set(x,y,z);(p||scene).add(o);return o}
const faces={};
function emoji(e){if(!faces[e]){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='48px serif';g.textAlign='center';g.fillText(e,32,50);faces[e]=new T.SpriteMaterial({map:new T.CanvasTexture(c)})}return faces[e]}
function makeCar(col){const g=new T.Group(),p=new T.MeshStandardMaterial({color:col,metalness:.6,roughness:.25}),glass=new T.MeshStandardMaterial({color:0x0f172a,metalness:.9,roughness:.05});
  const side=(pts,w,m)=>{const sh=new T.Shape();pts.forEach(([z,y],i)=>i?sh.lineTo(z,y):sh.moveTo(z,y));const q=new T.ExtrudeGeometry(sh,{depth:w,bevelSize:.2,bevelThickness:.25,bevelSegments:3});q.rotateY(-Math.PI/2);q.translate(w/2,0,0);const o=new T.Mesh(q,m);o.castShadow=true;g.add(o)};
  side([[-4,.8],[4,.8],[4.2,1.5],[2,2],[-2.8,2.1],[-4.1,1.9]],3.5,p);
  side([[-2.7,2],[1.8,1.9],[.4,3.1],[-1.7,3.1]],2.9,glass);
  box(3,.15,1.9,p,0,3.3,-.65,g);
  const tyre=new T.CylinderGeometry(.95,.95,.8,20),rim=new T.CylinderGeometry(.55,.55,.85,8),k=mat(0x111111),sil=new T.MeshStandardMaterial({color:0xd1d5db,metalness:1,roughness:.3});
  for(const x of[-1.9,1.9])for(const z of[-2.6,2.6])for(const[q,m]of[[tyre,k],[rim,sil]]){const o=new T.Mesh(q,m);o.rotation.z=Math.PI/2;o.position.set(x,.95,z);o.castShadow=true;g.add(o)}
  for(const x of[-1.2,1.2]){box(.9,.3,.2,new T.MeshBasicMaterial({color:0xfffbeb}),x,1.45,4.4,g);box(1,.3,.2,new T.MeshBasicMaterial({color:0xdc2626}),x,1.6,-4.35,g)}
  // Real-car detailing: bumpers, grille, mirrors, door seams, trim and badges.
  const trim=new T.MeshStandardMaterial({color:0x20252b,metalness:.65,roughness:.35});
  const chrome=new T.MeshStandardMaterial({color:0xcbd5e1,metalness:1,roughness:.18});
  const grille=new T.MeshStandardMaterial({color:0x080b10,metalness:.25,roughness:.6});
  box(2.7,.42,.35,trim,0,.72,4.35,g); box(2.7,.42,.35,trim,0,.72,-4.35,g);
  box(1.55,.38,.08,grille,0,1.22,4.22,g);
  for(let j=0;j<4;j++)box(1.45,.045,.09,chrome,0,1.08+j*.09,4.28,g);
  box(.55,.13,.08,chrome,0,1.7,4.26,g);
  for(const x of[-1.95,1.95]){
    box(.38,.25,.55,p, x,2.05,.7,g); // side mirror
    box(.08,.5,2.5,trim,x,1.25,.1,g); // door seam
    box(.08,.08,.55,chrome,x*1.02,1.7,-.35,g); // door handle
    box(.18,.22,.65,trim,x,1.2,3.15,g); // wheel arch accent
  }
  // Front and rear glass, sporty roof line and realistic lamp lenses.
  const lamp=new T.MeshStandardMaterial({color:0xfff3c4,emissive:0xffbb55,emissiveIntensity:.35});
  const tail=new T.MeshStandardMaterial({color:0xef233c,emissive:0x8b1020,emissiveIntensity:.25});
  for(const x of[-1.2,1.2]){
    box(.9,.3,.2,lamp,x,1.45,4.4,g);box(1,.3,.2,tail,x,1.6,-4.35,g);
    box(.75,.08,.08,chrome,x,1.3,4.28,g);
  }
  box(2.2,.12,.28,trim,0,3.25,-1.6,g); // rear spoiler
  // Sport-car styling: sculpted hood, angled windshields, side glass and aero kit.
  const hood=new T.MeshStandardMaterial({color:col,metalness:.72,roughness:.22});
  box(2.35,.12,1.45,hood,0,1.98,3.05,g);
  for(const x of[-.82,.82]){
    box(.12,.08,1.25,chrome,x,2.05,3.05,g);
    box(.55,.08,1.45,trim,x,1.02,4.45,g);
    box(.65,.1,.35,trim,x,1.02,-4.45,g);
    box(.16,.18,.5,chrome,x,1.02,-4.5,g);
  }
  const wind=new T.MeshStandardMaterial({color:0x172b3b,metalness:.65,roughness:.12});
  const pane=(w,h,d,x,y,z,rx,rz,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.x=rx;o.rotation.z=rz;o.castShadow=true;g.add(o);return o};
  pane(2.55,.12,1.15,0,2.62,2.05,-.62,0,wind);
  pane(2.45,.12,1.05,0,2.62,-2.25,.62,0,wind);
  for(const x of[-1.48,1.48]){
    pane(.75,.08,1.05,x,2.55,.05,0,x<0?-.12:.12,wind);
    box(.08,.08,1.75,trim,x,1.95,.05,g);
  }
  box(2.8,.12,.22,chrome,0,.58,4.55,g);
  box(2.8,.12,.22,trim,0,.58,-4.55,g);
  const brake=new T.MeshStandardMaterial({color:0x991b1b,metalness:.45,roughness:.5});
  for(const x of[-1.9,1.9])for(const z of[-2.6,2.6]){
    const disc=new T.Mesh(new T.CylinderGeometry(.38,.38,.12,20),brake);disc.rotation.z=Math.PI/2;disc.position.set(x*.83,.95,z);g.add(disc);
    const cap=new T.Mesh(new T.CylinderGeometry(.18,.18,.9,12),chrome);cap.rotation.z=Math.PI/2;cap.position.set(x,.95,z);g.add(cap);
  }
  g.face=new T.Sprite(emoji('😊'));g.face.scale.set(2.2,2.2,1);g.face.position.y=5.5;g.face.visible=false;g.add(g.face);scene.add(g);return g}
function build(){
  scene=new T.Scene();scene.fog=new T.Fog(0xd9c3ae,250,950);
  cam=new T.PerspectiveCamera(65,1,1,1500);ren=new T.WebGLRenderer({antialias:true});document.body.prepend(ren.domElement);ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
  const sky=canvasTex(512,256,g=>{const l=g.createLinearGradient(0,0,0,256);[[0,'#2f5d9b'],[.35,'#8fb3d9'],[.5,'#f3cfa6'],[.52,'#6b7258'],[1,'#3f4433']].forEach(a=>l.addColorStop(...a));g.fillStyle=l;g.fillRect(0,0,512,256);
    for(let i=0;i<220;i++){g.fillStyle='#ffffff14';g.beginPath();g.ellipse((i%20)*4+(i/20|0)*47,55+R()*35,10+R()*22,3+R()*6,0,0,7);g.fill()}});
  sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromEquirectangular(sky).texture;
  onresize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize();
  scene.add(new T.HemisphereLight(0xcfe3ff,0x4b4a36,.65));sun=new T.DirectionalLight(0xffdcae,1.35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.001;
  Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,far:400});scene.add(sun,sun.target);
  box(2000,1,2000,new T.MeshLambertMaterial({map:noise('#56702f',160,160)}),0,-.6,0);
  const av=new T.MeshLambertMaterial({map:noise('#3f4146',2,80)}),ah=new T.MeshLambertMaterial({map:noise('#3f4146',80,2)}),line=mat(0xe7dfc4);
  for(let i=-3;i<=3;i++){const p=i*200;box(30,.2,1230,av,p,0,0);box(1230,.22,30,ah,0,0,p);for(const e of[-13.5,13.5]){box(.4,.24,1200,line,p+e,0,0);box(1200,.26,.4,line,0,0,p+e)}box(.6,.24,1200,line,p,0,0);box(1200,.26,.6,line,0,0,p)}
  // Scenic curved highway: smooth spline road ribbon with shoulder, dashed center line.
  curveRoad=new T.CatmullRomCurve3([
    new T.Vector3(-80,0,-650),new T.Vector3(80,0,-450),new T.Vector3(210,0,-220),
    new T.Vector3(160,0,20),new T.Vector3(-80,0,230),new T.Vector3(-220,0,430),
    new T.Vector3(-100,0,650)
  ]);
  const roadRibbon=(width,y,material)=>{
    const verts=[],idx=[],steps=180;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curveRoad.getPoint(t),tan=curveRoad.getTangent(t),side=new T.Vector3(-tan.z,0,tan.x).normalize();
      verts.push(p.x+side.x*width/2,y,p.z+side.z*width/2,p.x-side.x*width/2,y,p.z-side.z*width/2);
      if(i<steps){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new T.Mesh(geo,material);m.receiveShadow=true;scene.add(m);return m;
  };
  roadRibbon(22,.08,mat(0x252a30));roadRibbon(28,.02,mat(0x77736b));
  // Mountain race scenery: ridge walls, layered peaks, tunnel portal, bridge and roadside structures.
  const rockMat=new T.MeshStandardMaterial({color:0x59616b,roughness:.95});
  const rockDark=new T.MeshStandardMaterial({color:0x303943,roughness:1});
  const mountainMat=new T.MeshStandardMaterial({color:0x657b66,roughness:1});
  const snowMat=new T.MeshStandardMaterial({color:0xdce6ed,roughness:.85});
  const bridgeMat=new T.MeshStandardMaterial({color:0x8a929b,metalness:.35,roughness:.65});
  const tunnelMat=new T.MeshStandardMaterial({color:0x242a32,roughness:.9});
  // Large distant peaks create a valley backdrop around the winding route.
  for(let i=0;i<22;i++){
    const side=i%2?1:-1,z=-720+i*70,x=side*(250+R()*220),h=110+R()*180;
    const peak=new T.Mesh(new T.ConeGeometry(95+R()*65,h,6),i%3===0?snowMat:mountainMat);
    peak.position.set(x,h/2-8,z);peak.rotation.y=R()*Math.PI;scene.add(peak);
    const ridge=new T.Mesh(new T.ConeGeometry(65+R()*55,h*.7,5),rockMat);
    ridge.position.set(x+side*95,h*.35,z+35);ridge.rotation.z=side*.12;scene.add(ridge);
  }
  // Rocky cut walls beside the sharp switchback sections.
  for(let i=0;i<12;i++){
    const p=curveRoad.getPoint(i/11),tan=curveRoad.getTangent(i/11),side=new T.Vector3(-tan.z,0,tan.x).normalize();
    for(const sign of[-1,1]){
      const h=18+R()*35,w=20+R()*12;
      const cliff=new T.Mesh(new T.BoxGeometry(w,h,28+R()*20),i%2?rockMat:rockDark);
      cliff.position.set(p.x+side.x*sign*38,h/2,p.z+side.z*sign*38);
      cliff.rotation.y=Math.atan2(tan.x,tan.z);scene.add(cliff);
      const green=new T.Mesh(new T.ConeGeometry(12+R()*9,20+R()*15,5),mountainMat);
      green.position.set(cliff.position.x+sign*9,h+8,cliff.position.z+8);scene.add(green);
    }
  }
  // Bridge deck across a mountain ravine, with pillars and guard rails.
  const bridgeZ=30;
  box(34,1.2,190,bridgeMat,40,18,bridgeZ,scene);
  box(.7,1.2,190,chrome,23,19,bridgeZ,scene);box(.7,1.2,190,chrome,57,19,bridgeZ,scene);
  for(let z=bridgeZ-80;z<=bridgeZ+80;z+=40){
    box(3,18,3,bridgeMat,25,8,z,scene);box(3,18,3,bridgeMat,55,8,z,scene);
  }
  // Tunnel portal and dark interior on a straight segment, with roof and side walls.
  box(34,22,55,rockDark,0,11,-340,scene);
  box(34,3,55,tunnelMat,0,23,-340,scene);
  box(3,20,55,tunnelMat,-17,10,-340,scene);box(3,20,55,tunnelMat,17,10,-340,scene);
  box(35,4,4,rockMat,0,22,-312,scene);
  for(const x of[-12,12])box(1,1,1,tunnelMat,x,3,-312,scene);
  // Roadside village-style buildings with roofs, windows, balconies and warm lights.
  const houseMat=[0xc8b69b,0xa7b5c4,0xb77d62,0xd8d0bd].map(c=>mat(c));
  for(let i=0;i<18;i++){
    const p=curveRoad.getPoint((i+1)/20),tan=curveRoad.getTangent((i+1)/20),side=new T.Vector3(-tan.z,0,tan.x).normalize(),sign=i%2?1:-1;
    const x=p.x+side.x*sign*(65+R()*22),z=p.z+side.z*sign*(65+R()*22),h=8+R()*10,w=10+R()*7;
    box(w,h,w,pick(houseMat),x,h/2,z,scene);
    const roof=new T.Mesh(new T.ConeGeometry(w*.85,5,4),mat(0x713f35));roof.position.set(x,h+2,z);roof.rotation.y=Math.PI/4;scene.add(roof);
    for(const dx of[-w*.25,w*.25])box(1.8,2,.15,mat(0x243b53),x+dx,h*.58,z+w/2+.08,scene);
    box(w+1,.5,w+1,mat(0x5b463b),x,h+4.5,z,scene);
  }
  // Roadside lamps along the bridge and tunnel approach.
  const lampMat=new T.MeshStandardMaterial({color:0xfff1b8,emissive:0xffc766,emissiveIntensity:.7});
  for(let i=0;i<8;i++){
    const p=curveRoad.getPoint(i/7),tan=curveRoad.getTangent(i/7),side=new T.Vector3(-tan.z,0,tan.x).normalize();
    const x=p.x+side.x*19,z=p.z+side.z*19;
    box(.35,7,.35,chrome,x,3.5,z,scene);box(1.8,.3,.8,lampMat,x,7,z,scene);
  }
  // Dashed yellow center stripe following the curve.
  for(let i=0;i<90;i+=2){const a=curveRoad.getPoint(i/90),b=curveRoad.getPoint((i+1)/90);
    const line=new T.Mesh(new T.BoxGeometry(.35,.08,Math.max(2,a.distanceTo(b)*.72)),mat(0xf4d35e));
    line.position.set((a.x+b.x)/2,.16,(a.z+b.z)/2);line.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);scene.add(line)}
  const roof=mat(0x6b7280),cols=['#b9a793','#8d99a6','#a4624c','#d6d3ce','#5f7385'].map(c=>{const m=new T.MeshLambertMaterial({map:canvasTex(128,128,g=>{g.fillStyle=c;g.fillRect(0,0,128,128);for(let y=8;y<128;y+=32)for(let x=8;x<128;x+=32){g.fillStyle=R()<.2?'#fcd98a':'#243447';g.fillRect(x,y,18,20);g.fillStyle='#fff3';g.fillRect(x,y,18,4)}},3,4)});return[m,m,roof,roof,m,m]});
  for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)for(const u of[60,140])for(const v of[60,140]){const x=i*200+u,z=j*200+v,h=15+R()*60;box(44,h,44,pick(cols),x,h/2,z);boxes.push([x,z,25])}
  const n=350,trunk=new T.InstancedMesh(new T.CylinderGeometry(1,1,6),mat(0x78350f),n),leaf=new T.InstancedMesh(new T.ConeGeometry(6,14,7),mat(0x166534),n),o=new T.Object3D();
  for(let k=0;k<n;){const x=R()*1400-700,z=R()*1400-700;if(Math.max(Math.abs(x),Math.abs(z))<420||[x,z].some(v=>Math.abs(v-Math.round(v/200)*200)<28))continue;
    o.position.set(x,3,z);o.updateMatrix();trunk.setMatrixAt(k,o.matrix);o.position.y=12;o.updateMatrix();leaf.setMatrixAt(k,o.matrix);boxes.push([x,z,3]);k++}
  trunk.castShadow=leaf.castShadow=true;scene.add(trunk,leaf);
  for(let k=0;k<20;k++){const a=k/20*6.283,m=new T.Mesh(new T.ConeGeometry(160,150+R()*120,5),mat(0x5b6b78));m.position.set(Math.sin(a)*900,60,Math.cos(a)*900);scene.add(m)}
  mesh=makeCar(car[2]);
  for(let k=0;k<14;k++){const t={m:makeCar(pick([0xffffff,0x14b8a6,0x9333ea,0x64748b])),type:pick(['😠','😊','😨']),x:road(),z:road(),tx:0,tz:0,dx:0,dz:0,hit:0};t.tx=t.x;t.tz=t.z;traffic.push(t)}
  const coin=new T.MeshBasicMaterial({color:0xfde047});
  for(let k=0;k<30;k++){const m=new T.Mesh(new T.TorusGeometry(2,.6,8,16),coin);scene.add(m);coins.push(m);placeCoin(m)}
  flag=new T.Mesh(new T.CylinderGeometry(12,12,60,20,1,true),new T.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.4,side:2}));scene.add(flag);flag.visible=false;
}
function placeCoin(m){const a=road(),b=R()*1200-600;R()<.5?m.position.set(a,3,b):m.position.set(b,3,a)}
function reset(){me={x:7,z:-300,a:0,va:0,v:0};mesh.children.slice(0,3).forEach((c,i)=>{if(i!=1)c.material.color.set(car[2])})}
function start(racing){run=true;$('menu').style.display='none';reset();rivals.forEach(r=>scene.remove(r.m));rivals=[];race=null;flag.visible=false;
  if(racing){const cp=[[0,-200],[200,0],[0,200],[-400,200],[-200,-400],[0,0]];race={cp,i:0,wait:3};flag.visible=true;
    rivals=[[0x111827,.62,-7,'Rafi'],[0xf472b6,.7,14,'Mitu'],[0xf97316,.78,-14,'Jamal']].map(d=>({m:makeCar(d[0]),x:d[2],z:-300,i:0,s:d[1],name:d[3]}))}
  if(!ac){try{ac=new AudioContext();osc=ac.createOscillator();gain=ac.createGain();osc.type='sawtooth';osc.connect(gain);gain.connect(ac.destination);osc.start()}catch(e){}}}
function menu(){run=false;$('menu').style.display='flex';$('cars').innerHTML='';if(gain)gain.gain.value=0;
  CARS.forEach((k,i)=>{const b=document.createElement('button'),own=save.own.includes(i);b.textContent=k[0]+' · '+Math.round(k[3]*3.6)+' km/h'+(own?'':' · 🪙'+k[1]);
    b.onclick=()=>{if(!own){if(save.coins<k[1]){b.textContent='Aro coin lagbe!';return}save.coins-=k[1];save.own.push(i);store();menu();return}car=k;start(false)};$('cars').append(b)})}
$('gb').onclick=menu;$('race').onclick=()=>start(true);
const key={};
for(const id of'LRGSND'){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key[id]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>key[id]=0}
const free=(x,z)=>Math.abs(x)<750&&Math.abs(z)<750&&!boxes.some(b=>Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[2]);
function update(dt){
  const curveCenter=curveRoad.getPoint(Math.max(0,Math.min(1,(me.z+650)/1300)));
  const onCurve=Math.hypot(me.x-curveCenter.x,me.z-curveCenter.z)<15;
  const onRoad=onCurve||[me.x,me.z].some(v=>Math.abs(v-Math.round(v/200)*200)<17&&Math.abs(v)<620);
  const boost=key.N&&nitro>0;nitro=Math.max(0,Math.min(100,nitro+(boost?-35:8)*dt));
  const max=car[3]*(onRoad?1:.6)*(boost?1.35:1);
  if(race&&race.wait>0){race.wait-=dt;say(race.wait>0?Math.ceil(race.wait):'GO!')}else{
  if(key.G||boost)me.v+=(boost?55:28)*dt;else me.v*=1-.5*dt;
  if(key.S)me.v-=60*dt;me.v=Math.max(-20,Math.min(me.v,Math.max(max,me.v-40*dt)));
  const turn=(key.L?1:0)-(key.R?1:0);
  me.a+=turn*car[4]*(key.D?1.5:1)*dt*Math.max(-1,Math.min(1,me.v/20));
  const diff=Math.atan2(Math.sin(me.a-me.va),Math.cos(me.a-me.va));me.va+=diff*Math.min(1,(key.D?1.8:9)*dt);
  if(Math.abs(diff)>.25&&me.v>20){drift+=me.v*dt;say('DRIFT '+(drift|0))}
  else if(drift){score+=drift|0;if(drift>60){save.coins+=drift/60|0;store();face='🤩';ft=2}drift=0}
  const nx=me.x+Math.sin(me.va)*me.v*dt,nz=me.z+Math.cos(me.va)*me.v*dt;
  if(free(nx,nz)){me.x=nx;me.z=nz}else{me.v*=-.3;drift=0;face='😵';ft=2}}
  mesh.position.set(me.x,0,me.z);mesh.rotation.y=me.a;mesh.face.visible=ft>0||boost;mesh.face.material=emoji(ft>0?face:boost?'🔥':'😎');
  for(const t of traffic){const d=Math.hypot(t.x-me.x,t.z-me.z),gx=t.tx+t.dz*7,gz=t.tz-t.dx*7,l=Math.hypot(gx-t.x,gz-t.z);
    let s=t.type=='😠'?32:20;if(t.type=='😊'&&d<22)s=0;if(t.type=='😨'&&d<45)s=6;t.hit-=dt;if(t.hit>0)s=0;
    if(l<2){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>Math.abs(t.tx+a*200)<=600&&Math.abs(t.tz+b*200)<=600&&!(a==-t.dx&&b==-t.dz));[t.dx,t.dz]=pick(o);t.tx+=t.dx*200;t.tz+=t.dz*200}
    else{const q=Math.min(l,s*dt)/l;t.x+=(gx-t.x)*q;t.z+=(gz-t.z)*q;t.m.rotation.y=Math.atan2(gx-t.x,gz-t.z)}
    t.m.position.set(t.x,0,t.z);t.m.face.visible=t.hit>0||d<22;t.m.face.material=emoji(t.hit>0?'🤬':t.type);
    if(d<6&&t.hit<=0){t.hit=2;me.v*=-.3;face='😬';ft=2;say('Dhaam! Dekhe chalan!')}}
  for(const c of coins){c.rotation.y+=3*dt;if(Math.hypot(c.position.x-me.x,c.position.z-me.z)<6){save.coins++;store();placeCoin(c);say('+1 coin')}}
  if(race){const[cx,cz]=race.cp[race.i];flag.position.set(cx,30,cz);
    if(Math.hypot(cx-me.x,cz-me.z)<18){race.i++;say('Checkpoint '+race.i+'/6')}
    for(const r of rivals){const p=race.cp[r.i];if(race.wait<=0){
        const gx=p[0],gz=Math.abs(r.x-p[0])>1?r.z:p[1],l=Math.hypot(gx-r.x,gz-r.z),q=Math.min(l,car[3]*r.s*dt)/(l||1);
        if(l>.1)r.m.rotation.y=Math.atan2(gx-r.x,gz-r.z);r.x+=(gx-r.x)*q;r.z+=(gz-r.z)*q;if(Math.hypot(p[0]-r.x,p[1]-r.z)<2)r.i++}
      r.m.position.set(r.x,0,r.z);r.m.face.visible=true;r.m.face.material=emoji(r.i>race.i?'😏':'😤');
      if(r.i>=6){say(r.name+' jite gelo! 😢');race=null;flag.visible=false;break}}
    if(race&&race.i>=6){save.coins+=30;store();say('🏆 Apni jitechen! +30');race=null;flag.visible=false}}
  if(osc){osc.frequency.value=50+(Math.abs(me.v)%23)*4+Math.abs(me.v);gain.gain.value=.03}
  mt-=dt;ft-=dt;if(mt<0)$('msg').textContent='';
}
function draw(){
  const b=me?me.a:0,x=me?me.x:0,z=me?me.z:-300;
  cam.position.lerp(new T.Vector3(x-Math.sin(b)*22,9,z-Math.cos(b)*22),.15);cam.lookAt(x+Math.sin(b)*10,3,z+Math.cos(b)*10);
  cam.fov=65+(me?Math.abs(me.v)*.28:0);cam.updateProjectionMatrix();sun.position.set(x+80,120,z+50);sun.target.position.set(x,0,z);ren.render(scene,cam);
  $('spd').innerHTML=Math.round(Math.abs(me.v)*3.6)+' <small>km/h</small>';
  $('hud').innerHTML='🪙 '+save.coins+'<br>Drift: '+score+'<br>N2O: '+(nitro|0)+'%';
  const g=$('map').getContext('2d');g.clearRect(0,0,100,100);
  const dot=(px,pz,c,s=4)=>{g.fillStyle=c;g.fillRect(50-(px-x)/8,50-(pz-z)/8,s,s)};
  g.strokeStyle='#f4d35e';g.lineWidth=2;g.beginPath();for(let i=0;i<=100;i++){const p=curveRoad.getPoint(i/100),px=50-(p.x-x)/8,pz=50-(p.z-z)/8;i?g.lineTo(px,pz):g.moveTo(px,pz)}g.stroke();
  traffic.forEach(t=>dot(t.x,t.z,'#94a3b8'));coins.forEach(c=>dot(c.position.x,c.position.z,'#fde047',3));rivals.forEach(r=>dot(r.x,r.z,'#f472b6',5));
  if(race)dot(...race.cp[race.i],'#22d3ee',8);dot(x,z,'#fff',6);
}
let last=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(run)update(dt);draw();requestAnimationFrame(loop)}
// settings + update (build.yml BUILD o REPO boshay)
const BUILD=Number('__BUILD__')||0, REPO='__REPO__';
let auto=true;try{auto=localStorage.auto!='0'}catch(e){}
const st=t=>$('st').textContent=t;
const label=()=>$('au').textContent='Auto update: '+(auto?'On':'Off');
$('os').onclick=()=>{$('set').style.display='flex'};
$('bk').onclick=()=>{$('set').style.display='none'};
$('au').onclick=()=>{auto=!auto;try{localStorage.auto=auto?'1':'0'}catch(e){}label()};
async function check(silent){
  if(!window.Android){st('Update sudhu APK app e kaj kore');return}
  st('Check hocche...');
  try{
    const res=await fetch('https://api.github.com/repos/'+REPO+'/releases/latest');
    if(!res.ok)throw 0;
    const r=await res.json(),v=Number(r.tag_name.slice(1)),a=r.assets.find(f=>f.name.endsWith('.apk'));
    if(v>BUILD&&a){$('set').style.display='flex';st('Notun version '+v+' download hocche...');Android.update(a.browser_download_url)}
    else st('Apnar app notun-i ache');
  }catch(e){st(silent?'':'Check kora gelo na. Internet dekhun')}
}
$('ck').onclick=()=>check();
$('ver').textContent='Version: '+BUILD;label();
if(T){build();reset();menu();requestAnimationFrame(loop)}else{$('cars').textContent='Internet on kore app abar khulun'}
if(auto&&window.Android)check(true);
