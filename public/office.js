import * as THREE from '/vendor/three.js';
import {createDinoModel} from './dinos.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const roles=['frontend','backend','review'];
const officeScale={x:1.55,z:1.55};
const staff={frontend:{name:'Pip',role:'Frontend',color:'#7eaa75',description:'Builds your screens, styling, and interactions.'},backend:{name:'Moss',role:'Backend',color:'#67965e',description:'Builds the logic, APIs, and data behind your project.'},review:{name:'Pebble',role:'Review',color:'#95aa62',description:'Reviews the combined changes and runs the relevant tests.'}};
export function mountOffice(host){
  const canvas=host.querySelector('canvas'),labels=document.getElementById('office-labels');let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:true});}catch{host.insertAdjacentHTML('beforeend','<p class="graphics-unavailable">3D office unavailable in this browser. Your task controls still work below.</p>');return {setJob(){}};}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x0d1620);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(29,1,.1,100);
  let azimuth=.30,elevation=.91,distance=48,targetAz=.30,targetElevation=.91,targetDistance=48;
  const target=new THREE.Vector3(0,.9,0),targetLook=target.clone();
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.7});
  const fabric=color=>{
    const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,128,128);
    for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){const n=(x*17+y*31)%13;ctx.fillStyle=n<6?'#ffffff13':'#00000010';ctx.fillRect(x,y,1,2);}
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2,2);
    return new THREE.MeshStandardMaterial({map:texture,roughness:.95,color:0xffffff});
  };
  const trim=mat(0xa5adae),metal=new THREE.MeshStandardMaterial({color:0xaab3b4,metalness:.65,roughness:.29});
  const upholstery=[fabric('#9faeb0'),fabric('#9faeb0'),fabric('#9faeb0')];
  const chairFabric=fabric('#536268');
  const roundedGeometry=(w,h,d)=>{
    const r=Math.min(.065,w*.15,h*.15,d*.15),shape=new THREE.Shape();
    shape.moveTo(-w/2+r,-h/2+r);shape.lineTo(w/2-r,-h/2+r);shape.lineTo(w/2-r,h/2-r);shape.lineTo(-w/2+r,h/2-r);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r});geometry.translate(0,0,-d/2+r);return geometry;
  };
  const white=mat(0xf2f2ee),wood=mat(0xba9770),dark=mat(0x364349),sage=mat(0xa7ba98),rose=mat(0xdbb8a6),butter=mat(0xe1d09c),screen=mat(0x354e43),green=mat(0x88ac6f);
  const box=(parent,material,x,y,z,w,h,d)=>{const mesh=new THREE.Mesh(roundedGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;};
  const ball=(parent,material,x,y,z,r,sx=1,sy=1,sz=1)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,24,20),material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;parent.add(mesh);return mesh;};
  const cylinder=(parent,material,x,y,z,r,h)=>{const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;};

  // Evening lighting for 5:02 PM in Hawthorne, NJ (sunset: 4:25 PM)
  // 37 minutes past sunset = full evening darkness with artificial indoor lighting
  scene.add(new THREE.HemisphereLight(0x0a1420,0x050810,.15));
  const sun=new THREE.DirectionalLight(0xffb366,.1);sun.position.set(-3,2,-2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.normalBias=.012;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun);
  const fill=new THREE.DirectionalLight(0xffffcc,.4);fill.position.set(6,8,-3);scene.add(fill);
  // Warm accent lights simulating task lighting at each workstation
  const deskLight=(x,z,intensity=.8)=>{const light=new THREE.PointLight(0xffdb99,intensity,15);light.position.set(x,2.2,z);scene.add(light);};
  deskLight(-4.8,1.5,.9);deskLight(-1.3,1.5,.9);deskLight(4.1,1.5,.8);
  const room=new THREE.Group();room.scale.set(officeScale.x,1,officeScale.z);scene.add(room);
  box(room,mat(0x596369),0,-.20,-.4,15.3,.35,10.9);
  box(room,wood,0,-.09,-.4,15.12,.10,10.72);
  // Quiet carpet tiles give the furniture a grounded, finished setting.
  const carpet=[fabric('#b6bebc'),fabric('#b0b9b7')];
  for(let x=0;x<10;x++)for(let z=0;z<8;z++)box(room,carpet[(x+z)%2],-6.75+x*1.5,.015,-5.05+z*1.3,1.495,.04,1.295);
  box(room,white,0,1.65,-5.6,15,3.3,.18);box(room,white,-7.45,1.65,-1.6,.18,3.3,8);
  box(room,trim,0,.12,-5.45,14.9,.19,.065);box(room,trim,-7.32,.12,-1.6,.065,.19,8);
  // A slim picture rail and ceiling-height window surrounds frame the room.
  box(room,mat(0xd4d9d6),0,3.25,-5.43,14.9,.055,.06);
  // Windows and a bulletin board on the back wall.
  for(const x of [-4.8,-1.3]){
    box(room,wood,x,1.95,-5.47,2.55,1.6,.10);box(room,mat(0xc5e1db),x,1.95,-5.39,2.36,1.42,.04);box(room,white,x,1.95,-5.35,.07,1.45,.04);box(room,white,x,1.95,-5.34,2.36,.07,.04);
  }
  for(const x of [-4.8,-1.3]){
    box(room,white,x,2.76,-5.28,2.7,.09,.18);
    for(let i=0;i<9;i++){const slat=box(room,mat(0xe0e4df),x,2.62-i*.145,-5.25,2.4,.035,.12);slat.rotation.x=-.22;}
    for(const side of [-1,1])box(room,mat(0xaab3b1),x+side*.90,1.98,-5.20,.008,1.42,.008);
    box(room,white,x,1.15,-5.25,2.7,.08,.32);
  }
  box(room,wood,4.1,1.9,-5.43,3,1.6,.12);box(room,mat(0xe6d9bd),4.1,1.9,-5.35,2.8,1.4,.04);
  for(let i=0;i<6;i++)box(room,[sage,rose,butter][i%3],3.3+(i%3)*.8,2.2-Math.floor(i/3)*.6,-5.28,.5,.38,.02);
  const workstationScreen=role=>{
    const c=document.createElement('canvas');c.width=512;c.height=320;const ctx=c.getContext('2d');
    ctx.fillStyle='#1e292e';ctx.fillRect(0,0,512,320);ctx.fillStyle='#35434a';ctx.fillRect(0,0,512,34);
    ctx.font='14px monospace';ctx.fillStyle='#d6dfdf';ctx.fillText(role==='frontend'?'Interface preview':role==='backend'?'server.js':'Review notes',18,23);
    if(role==='frontend'){
      ctx.fillStyle='#eef0ec';ctx.fillRect(14,48,484,258);ctx.fillStyle='#657f70';ctx.fillRect(14,48,484,38);
      ctx.fillStyle='#d5ddd5';ctx.fillRect(28,100,90,192);ctx.fillStyle='#b1bdb2';for(let i=0;i<5;i++)ctx.fillRect(38,114+i*25,60-(i%2)*14,5);
      ctx.fillStyle='#748c7d';ctx.fillRect(138,107,184,12);ctx.fillStyle='#c4cdc4';ctx.fillRect(138,131,315,6);ctx.fillRect(138,145,270,6);
      for(let i=0;i<3;i++){ctx.fillStyle=['#d4ded5','#d9d7cb','#cbd7da'][i];ctx.fillRect(138+i*110,172,96,75);ctx.fillStyle='#c2c9c2';ctx.fillRect(138+i*110,260,80,6);}
    }else{
      ctx.font='17px monospace';const rows=role==='backend'?['import { router } from "./routes";','','const app = createServer();','app.use(router);','','export default app;']:['REVIEW / WORKSPACE','','• Input validation','• Error handling','• Responsive layout','','Notes and checks'];
      rows.forEach((line,i)=>{ctx.fillStyle='#687b84';ctx.fillText(String(i+1).padStart(2,' '),14,69+i*29);ctx.fillStyle=i===0?'#94bba9':'#c9d3d5';ctx.fillText(line,55,69+i*29);});
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return new THREE.MeshBasicMaterial({map,toneMapped:false});
  };
  const workPositions={};const deskChairs={};const clickables=[];const keyboardKeys={};
  const makeChair=(x,z,color,rotation=0,parent=room)=>{
    const chair=new THREE.Group();chair.position.set(x,0,z);chair.rotation.y=rotation;parent.add(chair);
    cylinder(chair,metal,0,.38,0,.055,.52);
    for(let i=0;i<5;i++){const angle=i*Math.PI*2/5;const spoke=box(chair,metal,Math.sin(angle)*.18,.12,Math.cos(angle)*.18,.045,.055,.40);spoke.rotation.y=angle;const wheel=cylinder(chair,dark,Math.sin(angle)*.37,.075,Math.cos(angle)*.37,.067,.055);wheel.rotation.z=Math.PI/2;}
    const swivel=new THREE.Group();chair.add(swivel);chair.userData.swivel=swivel;swivel.rotation.y=rotation;chair.rotation.y=0;
    ball(swivel,color,0,.68,.015,.35,1,.24,.92);
    const back=ball(swivel,color,0,1.12,-.28,.35,.94,1.05,.25);back.rotation.x=-.08;
    ball(swivel,color,0,.94,-.18,.25,1,.30,.27);
    for(const side of [-1,1]){box(swivel,metal,side*.35,.83,.01,.04,.30,.05);box(swivel,dark,side*.35,.99,.0,.085,.05,.34);}
    box(swivel,metal,0,.70,-.21,.07,.50,.07);return chair;
  };
  const panel=(x,z,width,height,color,side=false)=>{
    const group=new THREE.Group();group.position.set(x,0,z);if(side)group.rotation.y=Math.PI/2;room.add(group);
    box(group,trim,0,height/2+.10,0,width+.045,height+.08,.095);
    box(group,color,0,height/2+.12,.062,width-.065,height-.08,.035);
    box(group,color,0,height/2+.12,-.062,width-.065,height-.08,.035);
    box(group,metal,0,.68,.087,width-.05,.018,.012);
    box(group,metal,0,.68,-.087,width-.05,.018,.012);
    box(group,metal,0,height+.16,0,width+.06,.035,.13);
    for(const edge of [-1,1]){box(group,metal,edge*width/2,height/2+.10,0,.035,height+.08,.12);box(group,metal,edge*width/2,.055,0,.19,.065,.24);}
  };
  const wallColliders=[];
  const partition=(x,z,width,depth)=>{
    box(room,white,x,1.48,z,width,2.96,depth);
    box(room,trim,x,2.98,z,width+.04,.08,depth+.04);
    wallColliders.push({kind:'box',x,z,halfX:width/2,halfZ:depth/2});
  };
  // Three private offices, a full-width corridor, and two shared rooms.
  for(const x of [-2.05,2.05])partition(x,-3.95,.16,3.3);
  for(const center of [-4.1,0,4.1]){
    partition(center-1.60,-2.35,.90,.16);
    partition(center+1.60,-2.35,.90,.16);
  }
  partition(-6.85,-2.35,1.2,.16);
  partition(6.85,-2.35,1.2,.16);
  partition(7.45,-.3,.18,10.6);
  // Lower foreground walls keep the shared rooms visible from the default camera.
  const lowPartition=(x,z,w,d)=>{
    const start=room.children.length;partition(x,z,w,d);
    room.children[start].scale.y=.40;room.children[start].position.y=.60;
    room.children[start+1].position.y=1.22;
  };
  lowPartition(-7.45,3.1,.18,4.2);
  for(const x of [-4.5,4.5]){
    lowPartition(x,.8,5.9,.16);
    lowPartition(x,5.0,5.9,.18);
  }
  // Two 2.5-unit-wide entrances face the central north/south hallway.
  for(const x of [-1.5,1.5]){
    lowPartition(x,1.25,.16,.9);
    lowPartition(x,4.6,.16,.8);
  }
  box(room,mat(0xcbd7cb),0,.045,-.75,14.65,.025,2.9);
  box(room,mat(0xcbd7cb),0,.045,2.9,2.85,.025,4.2);
  for(const [i,role] of roles.entries()){
    const x=(i-1)*4.1,color=[rose,sage,butter][i];



    const desk=box(room,white,x,1.08,-4.03,3.30,.075,1.24);desk.userData.place=role;clickables.push(desk);
    // The return makes each station a usable L-shaped desk, with an open entry aisle.
    box(room,white,x+1.12,1.08,-3.06,1.04,.075,.88);
    for(const [dx,dz] of [[-1.38,-4.43],[-1.38,-3.60],[1.37,-2.80]])box(room,metal,x+dx,.54,dz,.07,1.02,.07);
    box(room,mat(0xdde3df),x+1.12,.56,-3.70,.78,.98,.78);
    for(let j=0;j<3;j++){box(room,white,x+1.12,.89-j*.29,-3.293,.71,.255,.025);box(room,metal,x+1.12,.9-j*.29,-3.27,.24,.025,.025);}
    box(room,dark,x-.20,1.63,-4.22,1.15,.77,.075);
    const display=new THREE.Mesh(new THREE.PlaneGeometry(1.04,.65),workstationScreen(role));display.position.set(x-.20,1.63,-4.173);room.add(display);
    box(room,metal,x-.20,1.24,-4.22,.07,.27,.09);box(room,metal,x-.20,1.15,-4.16,.43,.035,.25);
    box(room,dark,x-.20,1.15,-3.66,.78,.045,.27);
    keyboardKeys[role]=[];
    for(let row=0;row<3;row++)for(let k=0;k<9;k++){
      const key=box(room,mat(0xa6b2aa),x-.51+k*.075,1.18,-3.74+row*.07,.048,.013,.042);
      keyboardKeys[role].push({mesh:key,baseY:key.position.y,phase:(row*9+k)*.47});
    }
    box(room,mat(0xd1d9d1),x+.63,1.145,-3.67,.33,.015,.36);ball(room,dark,x+.63,1.19,-3.67,.08, .75,.45,1.1);
    // Understated desk accessories: plant, lamp, notebook, and a pinboard.
    cylinder(room,mat(0xe7ded1),x+1.12,1.28,-4.29,.13,.29);ball(room,green,x+1.12,1.53,-4.29,.20, .9,1.25,.9);
    cylinder(room,metal,x-1.22,1.16,-4.3,.16,.04);box(room,metal,x-1.22,1.47,-4.3,.035,.61,.035);const shade=box(room,mat(0xb7c0b8),x-1.17,1.79,-4.23,.34,.09,.26);shade.rotation.z=-.15;
    box(room,[rose,sage,butter][i],x+1.1,1.153,-2.92,.53,.035,.36);box(room,white,x+1.1,1.175,-2.92,.48,.009,.31);
    for(let j=0;j<3;j++){box(room,[sage,butter,rose][j],x-.9+j*.36,1.53,-4.69,.25,.29,.016);}
    deskChairs[role]=makeChair(x,-3.12,chairFabric,0);workPositions[role]=new THREE.Vector3(x*officeScale.x,.05,-3.12*officeScale.z);
    const tag=document.createElement('button');tag.className='office-tag';tag.dataset.place=role;tag.textContent=`${staff[role].name} · ${staff[role].role}`;tag.style.setProperty('--staff',staff[role].color);labels.append(tag);
    desk.userData.tag=tag;
  }
  // A shared meeting table occupies a clear, open area between the cubicles and coffee corner.
  const meetingScale=.8;
  const meetingArea=new THREE.Group();meetingArea.position.set(-4.5,0,1.55);meetingArea.scale.set(meetingScale,1,meetingScale);room.add(meetingArea);
  const rug=box(meetingArea,fabric('#8d9b95'),0,.055,1.1,5.0,.035,3.5);
  const table=cylinder(meetingArea,wood,0,.91,1.1,1.28,.12);table.scale.z=.8;table.userData.place='meeting';clickables.push(table);cylinder(meetingArea,metal,0,.46,1.1,.10,.88);cylinder(meetingArea,metal,0,.10,1.1,.61,.06);
  const paper=box(meetingArea,white,.10,.951,1.1,.58,.012,.40);paper.rotation.y=.25;
  cylinder(meetingArea,rose,-.44,1.07,1.12,.10,.21);cylinder(meetingArea,sage,.50,1.07,1.25,.10,.21);
  const tableSeats=[];
  for(let i=0;i<3;i++){
    const angle=i*Math.PI*2/3,x=Math.cos(angle)*1.72,z=1.1+Math.sin(angle)*1.5,rotation=-angle-Math.PI/2;
    makeChair(x,z,chairFabric,rotation,meetingArea);tableSeats.push({position:new THREE.Vector3((meetingArea.position.x+x*meetingScale)*officeScale.x,.05,(meetingArea.position.z+z*meetingScale)*officeScale.z),rotation});
  }
  const meetingTag=document.createElement('button');meetingTag.className='office-tag meeting-tag';meetingTag.dataset.place='meeting';meetingTag.textContent='Meeting room';labels.append(meetingTag);
  // A little coffee nook, low storage, and plants make it feel like a lived-in office.
  const coffeeArea=new THREE.Group();coffeeArea.position.x=11.3;room.add(coffeeArea);
  box(coffeeArea,wood,-5.65,.58,2.55,1.5,1.12,2.7);
  box(coffeeArea,dark,-5.65,.09,2.55,1.32,.16,2.5);
  box(coffeeArea,white,-5.65,1.17,2.55,1.63,.12,2.83);
  for(const side of [-1,1]){box(coffeeArea,mat(0xe0d2bd),-5.65+side*.365,.64,3.913,.69,.89,.035);box(coffeeArea,metal,-5.65+side*.12,.73,3.94,.025,.22,.025);}
  // Espresso machine with display, spout, drip tray and a real little mug shape.
  box(coffeeArea,metal,-5.65,1.58,2.19,.64,.72,.62);box(coffeeArea,dark,-5.65,1.62,2.516,.51,.44,.022);
  box(coffeeArea,screen,-5.65,1.78,2.537,.30,.12,.012);cylinder(coffeeArea,metal,-5.65,1.51,2.57,.035,.13);
  box(coffeeArea,metal,-5.65,1.25,2.63,.52,.035,.28);
  cylinder(coffeeArea,white,-5.65,1.35,2.63,.088,.17);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.059,.018,8,24),white);handle.position.set(-5.54,1.35,2.63);handle.rotation.y=Math.PI/2;coffeeArea.add(handle);
  cylinder(coffeeArea,butter,-5.6,1.37,3.15,.10,.28);cylinder(coffeeArea,rose,-5.9,1.37,3.15,.10,.28);
  const plants=[[-6.75,-4.8],[6.75,-4.7],[6.8,4.35]];
  const leafShape=new THREE.Shape();leafShape.moveTo(0,0);leafShape.quadraticCurveTo(.23,.25,0,.62);leafShape.quadraticCurveTo(-.23,.25,0,0);
  const leafGeometry=new THREE.ExtrudeGeometry(leafShape,{depth:.008,bevelEnabled:false,steps:1});
  const leafMaterial=new THREE.MeshStandardMaterial({color:0x68846a,roughness:.65,side:THREE.DoubleSide});
  for(const [x,z] of plants){
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.28,.22,.44,40),mat(0xd5d1c5));pot.position.set(x,.25,z);pot.castShadow=true;room.add(pot);
    cylinder(room,mat(0x4a4036),x,.48,z,.235,.015);
    for(let i=0;i<7;i++){
      const angle=i*2.4,height=.53+(i%3)*.16;const direction=new THREE.Vector3(Math.sin(angle)*.24,height,Math.cos(angle)*.24);
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.014,.018,direction.length(),8),green);stem.position.set(x+direction.x/2,.48+direction.y/2,z+direction.z/2);stem.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());room.add(stem);
      const leaf=new THREE.Mesh(leafGeometry,leafMaterial);leaf.position.set(x+direction.x,.48+direction.y,z+direction.z);leaf.rotation.set(-.6,angle,Math.sin(angle)*.6);leaf.castShadow=true;room.add(leaf);
    }
  }
  // An analog wall clock, with a clean rim, complements the shared pinboard.
  const clockFace=cylinder(room,white,6.50,2.55,-5.38,.30,.05);clockFace.rotation.x=Math.PI/2;
  const clockRim=new THREE.Mesh(new THREE.TorusGeometry(.30,.025,10,48),metal);clockRim.position.set(6.50,2.55,-5.34);room.add(clockRim);
  box(room,dark,6.50,2.64,-5.32,.018,.18,.015);const hand=box(room,dark,6.58,2.51,-5.32,.16,.018,.015);hand.rotation.z=-.4;
  const meetingSpots=tableSeats.map(seat=>seat.position.clone());
  const worldPoint=(x,z)=>new THREE.Vector3(x*officeScale.x,.05,z*officeScale.z);
  const paths=roles.map((role,i)=>[
    workPositions[role].clone(),worldPoint((i-1)*4.1,-.8),
    worldPoint((i-1)*.9,-.6),worldPoint((i-1)*.9,3),meetingSpots[i],
    worldPoint((i-1)*.9,3),worldPoint(3.3,2+i*.7),worldPoint((i-1)*.9,-.6),
  ]);
  const collisionShapes=[
    ...wallColliders,
    {kind:'table',x:meetingArea.position.x,z:meetingArea.position.z+1.1*meetingScale,radius:1.28*meetingScale,radiusZ:1.28*.8*meetingScale},
    {kind:'box',x:coffeeArea.position.x-5.65,z:2.55,halfX:.815,halfZ:1.415},
    ...plants.map(([x,z])=>({kind:'circle',x,z,radius:.30})),
    ...tableSeats.map((seat,index)=>({kind:'chair',x:seat.position.x,z:seat.position.z,radius:.43*meetingScale*Math.max(officeScale.x,officeScale.z),role:roles[index],seat:'meeting'})),
    ...roles.map(role=>({kind:'chair',x:workPositions[role].x,z:workPositions[role].z,radius:.43*Math.max(officeScale.x,officeScale.z),role,seat:'desk'})),
  ];
  for(const [index,role] of roles.entries()){
    const x=(index-1)*4.1;
    collisionShapes.push({kind:'desk',x,z:-4.03,halfX:1.65,halfZ:.62,role});
  }
  for(const shape of collisionShapes){
    if(shape.kind==='chair'&&shape.seat==='meeting'||shape.kind==='chair'&&shape.seat==='desk')continue;
    shape.x*=officeScale.x;shape.z*=officeScale.z;
    if(shape.halfX!==undefined)shape.halfX*=officeScale.x;
    if(shape.halfZ!==undefined)shape.halfZ*=officeScale.z;
    if(shape.radius!==undefined)shape.radius*=Math.max(officeScale.x,officeScale.z);
    if(shape.radiusZ!==undefined)shape.radiusZ*=officeScale.z;
  }
  // Debug collision markers - semi-transparent outlines of walkable boundaries
  const debugMat=new THREE.MeshBasicMaterial({color:0x00ff00,transparent:true,opacity:.15,depthWrite:false,depthTest:false});
  for(const shape of collisionShapes){
    if(shape.kind==='box'){
      const geo=new THREE.BoxGeometry(shape.halfX*2,3,shape.halfZ*2);
      const mesh=new THREE.Mesh(geo,debugMat);mesh.position.set(shape.x,1.5,shape.z);scene.add(mesh);
    }else if(shape.kind==='table'){
      const geo=new THREE.CylinderGeometry(shape.radius,shape.radius,2,32);
      const mesh=new THREE.Mesh(geo,debugMat);mesh.position.set(shape.x,1,shape.z);scene.add(mesh);
    }else if(shape.kind==='circle'||shape.kind==='chair'){
      const geo=new THREE.CylinderGeometry(shape.radius,shape.radius,2,32);
      const mesh=new THREE.Mesh(geo,debugMat);mesh.position.set(shape.x,1,shape.z);scene.add(mesh);
    }
  }
  const actors=roles.map((role,i)=>{
    const model=createDinoModel(role);model.root.scale.setScalar(.62);model.root.position.copy(paths[i][0]);scene.add(model.root);
    const label=document.createElement('span');label.className='employee-tag';label.textContent=staff[role].name;labels.append(label);
    return {...model,role,index:i,label,route:0,waiting:1+i,pause:0,walk:0,collisionRadius:.68,destination:null,stuckFor:0,lastPosition:model.root.position.clone()};
  });
  const details=document.getElementById('office-detail');let selected=null;
  const selectPlace=place=>{
    selected=place;
    targetLook.set(place==='meeting'?meetingArea.position.x*officeScale.x:workPositions[place].x,1.0,place==='meeting'?(meetingArea.position.z+1.1*meetingScale)*officeScale.z:-3.5*officeScale.z);targetDistance=place==='meeting'?27:22;targetAz=.25;targetElevation=.70;
    if(place==='meeting'){details.innerHTML='<strong>Meeting room</strong><p>Pip, Moss, and Pebble meet here to hand off a task. When no task is running, they take little breaks and explore the office.</p>';}
    else{const person=staff[place];details.innerHTML=`<strong>${person.name}’s office · ${person.role}</strong><p>${person.description} Assign a project task below and the team will pass it through backend, frontend, and review.</p><button class="office-assign">Give the team a task ↓</button>`;}
    document.querySelectorAll('[data-place]').forEach(b=>b.classList.toggle('selected',b.dataset.place===place));
  };
  labels.addEventListener('click',e=>{const b=e.target.closest('[data-place]');if(b)selectPlace(b.dataset.place);});
  document.querySelectorAll('.office-places [data-place]').forEach(b=>b.addEventListener('click',()=>selectPlace(b.dataset.place)));
  details.addEventListener('click',e=>{if(e.target.closest('.office-assign')){document.getElementById('task-form').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});document.getElementById('task').focus({preventScroll:true});}});
  let dragging=false,dragDistance=0,lastX=0,lastY=0;
  canvas.style.touchAction='pan-y';canvas.addEventListener('pointerdown',e=>{dragging=true;dragDistance=0;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;dragDistance+=Math.abs(dx)+Math.abs(dy);targetAz-=dx*.006;targetElevation=Math.max(.40,Math.min(1.22,targetElevation+dy*.003));lastX=e.clientX;lastY=e.clientY;});
  canvas.addEventListener('pointerup',e=>{dragging=false;if(dragDistance>6)return;const rect=canvas.getBoundingClientRect();const pointer=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(clickables)[0];if(hit)selectPlace(hit.object.userData.place);});
  canvas.addEventListener('pointercancel',()=>dragging=false);
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();targetDistance=Math.max(23,Math.min(65,targetDistance+e.deltaY*.018));},{passive:false});
  document.getElementById('office-home').addEventListener('click',()=>{targetAz=.30;targetElevation=.91;targetDistance=48;targetLook.set(0,.9,0);});
  document.querySelector('.office-hint').textContent='Drag to turn · Pinch or Ctrl + scroll to zoom · Choose an office';
  const resize=()=>{const r=host.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(host);resize();
  let job=null,lastPhase='',handoffUntil=0,clock=0,last=0,visible=true;
  new IntersectionObserver(e=>visible=e[0].isIntersecting,{rootMargin:'150px'}).observe(host);
  const project=(element,position)=>{const point=position.clone().project(camera);element.style.left=`${(point.x*.5+.5)*100}%`;element.style.top=`${(-point.y*.5+.5)*100}%`;element.style.visibility=point.z<1?'visible':'hidden';};
  // Search walkable floor instead of drawing straight routes through walls.
  const planRoute=(actor,destination,avoidActors=false)=>{
    actor.navRetry=false;
    const step=.32,minX=-10.7,minZ=-7.4,cols=68,rows=47;
    const point=(x,z)=>x===ex&&z===ez?destination.clone():new THREE.Vector3(minX+x*step,.05,minZ+z*step);
    const cell=p=>[Math.max(0,Math.min(cols-1,Math.round((p.x-minX)/step))),Math.max(0,Math.min(rows-1,Math.round((p.z-minZ)/step)))];
    const [sx,sz]=cell(actor.root.position),[ex,ez]=cell(destination);
    const key=(x,z)=>z*cols+x,start=key(sx,sz),end=key(ex,ez);
    const open=[],cost=new Map([[start,0]]),parent=new Map(),closed=new Set();
    // A priority queue keeps hallway rerouting from blocking an animation frame.
    const push=(id,priority)=>{
      let i=open.length;open.push({id,priority});
      while(i>0){const p=(i-1)>>1;if(open[p].priority<=priority)break;open[i]=open[p];i=p;}
      open[i]={id,priority};
    };
    const pop=()=>{
      const first=open[0],last=open.pop();
      if(open.length){let i=0;while(i*2+1<open.length){let child=i*2+1;if(child+1<open.length&&open[child+1].priority<open[child].priority)child++;if(open[child].priority>=last.priority)break;open[i]=open[child];i=child;}open[i]=last;}
      return first.id;
    };
    push(start,0);
    const heuristic=id=>Math.hypot(id%cols-ex,Math.floor(id/cols)-ez);
    const walkable=(x,z)=>x>=0&&z>=0&&x<cols&&z<rows&&canOccupy(actor,point(x,z),destination,avoidActors);
    while(open.length){
      const id=pop();if(closed.has(id))continue;
      if(id===end){
        const route=[];let cursor=id;
        while(cursor!==start){route.push(point(cursor%cols,Math.floor(cursor/cols)));cursor=parent.get(cursor);}
        route.reverse();route.push(destination.clone());return route;
      }
      closed.add(id);const x=id%cols,z=Math.floor(id/cols);
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const nx=x+dx,nz=z+dz,next=key(nx,nz);
        if(!walkable(nx,nz)||closed.has(next))continue;
        if(dx&&dz&&(!walkable(x+dx,z)||!walkable(x,z+dz)))continue;
        const score=cost.get(id)+Math.hypot(dx,dz);
        if(score<(cost.get(next)??Infinity)){cost.set(next,score);parent.set(next,id);push(next,score+heuristic(next));}
      }
    }
    actor.navRetry=true;return [actor.root.position.clone()];
  };
  const distanceXZ=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const canOccupy=(actor,position,destination,includeActors=true)=>{
    const radius=actor.collisionRadius;
    actor.blockedBy='';
    if(position.x< -7.2*officeScale.x+radius||position.x>7.2*officeScale.x-radius||position.z< -5.0*officeScale.z+radius||position.z>4.95*officeScale.z-radius)return false;
    for(const shape of collisionShapes){
      const targetDistance=distanceXZ(destination,{x:shape.x,z:shape.z});
      const positionDistance=distanceXZ(position,{x:shape.x,z:shape.z});
      const ownsSeat=shape.kind==='chair'&&shape.role===actor.role;
      const ownTableSeat=shape.kind==='table'&&distanceXZ(position,meetingSpots[actor.index])<.65;
        const leavingDesk=shape.kind==='desk'&&shape.role===actor.role&&distanceXZ(actor.root.position,workPositions[actor.role])<shape.halfZ+radius+.2;
      const approachingDesk=shape.kind==='desk'&&shape.role===actor.role&&
          targetDistance<shape.halfZ+radius&&distanceXZ(position,destination)<radius+.2;
      if(ownsSeat||ownTableSeat||leavingDesk||approachingDesk)continue;
      if(shape.kind==='table'){
        const dx=(position.x-shape.x)/(shape.radius+radius+.05);
        const dz=(position.z-shape.z)/(shape.radiusZ+radius+.05);
        if(dx*dx+dz*dz<1){actor.blockedBy='table';return false;}
      }else if(shape.kind==='chair'||shape.kind==='circle'){
        if(positionDistance<shape.radius+radius){actor.blockedBy=`${shape.kind}:${shape.x.toFixed(1)},${shape.z.toFixed(1)}`;return false;}
      }else{
        const dx=Math.max(Math.abs(position.x-shape.x)-shape.halfX,0);
        const dz=Math.max(Math.abs(position.z-shape.z)-shape.halfZ,0);
        if(dx*dx+dz*dz<radius*radius){actor.blockedBy=`${shape.kind}:${shape.x.toFixed(1)},${shape.z.toFixed(1)}`;return false;}
      }
    }
    for(const other of includeActors?actors:[]){
      if(other===actor)continue;
      if(distanceXZ(position,other.root.position)<radius+other.collisionRadius){actor.blockedBy=`dino:${other.role}`;return false;}
    }
    return true;
  };
  const moveSafely=(actor,direction,step,destination)=>{
    const current=actor.root.position;
    const full=current.clone().addScaledVector(direction,step);
    if(canOccupy(actor,full,destination)){current.x=full.x;current.z=full.z;return true;}
    // Wait when blocked instead of shuffling sideways against another walker.
    // Passing is coordinated below, with a reserved place to step aside.
    return false;
  };
  const segmentDistance=(point,start,end)=>{
    const dx=end.x-start.x,dz=end.z-start.z,length=dx*dx+dz*dz;
    const t=length?Math.max(0,Math.min(1,((point.x-start.x)*dx+(point.z-start.z)*dz)/length)):0;
    return Math.hypot(point.x-start.x-t*dx,point.z-start.z-t*dz);
  };
  const reservePassingBay=(yielding,leader)=>{
    const start=leader.root.position;
    const leaderRoute=planRoute(leader,leader.goal);
    if(leader.navRetry)return false;
    const corridor=[start,...leaderRoute];
    const blocksRoute=point=>corridor.slice(1).some((end,index)=>segmentDistance(point,corridor[index],end)<1.65);
    const candidates=[];
    for(const radius of [1.6,2.4,3.2,4,6,8,10])for(let k=0;k<16;k++){
      const angle=k*Math.PI/8;
      const point=yielding.root.position.clone().add(new THREE.Vector3(Math.sin(angle)*radius,0,Math.cos(angle)*radius));
      if(blocksRoute(point)||!canOccupy(yielding,point,point))continue;
      if(actors.some(actor=>actor!==yielding&&actor.yieldPosition&&distanceXZ(point,actor.yieldPosition)<1.5))continue;
      candidates.push(point);
    }
    candidates.sort((a,b)=>distanceXZ(a,yielding.root.position)-distanceXZ(b,yielding.root.position));
    let found=false;
    for(const point of candidates){
      const route=planRoute(yielding,point,true);
      if(yielding.navRetry)continue;
      yielding.yieldTo=leader;yielding.yieldPosition=point;yielding.pause=0;
      yielding.navPath=route;yielding.navIndex=0;
      yielding.navKey=`${point.x.toFixed(2)}:${point.z.toFixed(2)}`;
      found=true;break;
    }
    yielding.navRetry=false;
    return found;
  };
  const updateTraffic=()=>{
    for(const actor of actors){
      if(actor.yieldTo){
        const leader=actor.yieldTo;
        if(leader.navRetry||distanceXZ(actor.root.position,leader.root.position)>3.2||
          distanceXZ(leader.root.position,leader.goal)<.12&&distanceXZ(actor.root.position,leader.root.position)>1.6){
          actor.yieldTo=null;actor.yieldPosition=null;actor.navKey='';actor.pause=0;
        }
      }
    }
    for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
      const a=actors[i],b=actors[j];
      if(a.yieldTo||b.yieldTo||clock<(a.trafficRetry||0)||clock<(b.trafficRetry||0))continue;
      if(distanceXZ(a.root.position,b.root.position)>3.2)continue;
      const movingA=distanceXZ(a.root.position,a.goal)>.12&&a.pause<=0&&!a.navRetry;
      const movingB=distanceXZ(b.root.position,b.goal)>.12&&b.pause<=0&&!b.navRetry;
      if(!movingA&&!movingB)continue;
      const next=a.navPath?.[a.navIndex]||a.goal,otherNext=b.navPath?.[b.navIndex]||b.goal;
      const inWay=(actor,other,target)=>segmentDistance(other.root.position,actor.root.position,target)<1.55;
      if(!(movingA&&inWay(a,b,next))&&!(movingB&&inWay(b,a,otherNext)))continue;
      // Stable priority prevents both dinos from repeatedly choosing the same gap.
      const leader=movingA&&(!movingB||a.index<b.index)?a:b;
      const yielding=leader===a?b:a;
      // Do not create a cycle where a leader is itself waiting for another dino.
      if(actors.some(actor=>actor.yieldTo===yielding))continue;
      const reserved=reservePassingBay(yielding,leader)||
        movingA&&movingB&&reservePassingBay(leader,yielding);
      if(!reserved){a.trafficRetry=b.trafficRetry=clock+1;}
    }
  };
  const tick=timestamp=>{
    requestAnimationFrame(tick);const dt=Math.min((timestamp-last)/1000,.05);last=timestamp;if(document.hidden||!visible)return;clock+=dt;
    const smoothing=reduced.matches?1:.09;target.lerp(targetLook,smoothing);azimuth+=(targetAz-azimuth)*smoothing;elevation+=(targetElevation-elevation)*smoothing;distance+=(targetDistance-distance)*smoothing;
    const radius=distance*Math.max(1,1.3/camera.aspect);camera.position.set(Math.sin(azimuth)*Math.cos(elevation)*radius,Math.sin(elevation)*radius,Math.cos(azimuth)*Math.cos(elevation)*radius);camera.lookAt(target);
    const current=job?.stages.find(stage=>stage.status==='running')?.role;
    for(const actor of actors){
      let destination,activity;
      if(job){
        const stage=job.stages.find(s=>s.role===actor.role);
        if(clock<handoffUntil){destination=meetingSpots[actor.index];activity='Team handoff';}
        else if(current===actor.role){destination=workPositions[actor.role];activity=actor.role==='review'?'Reviewing at computer':'Working at computer';}
        else {destination=meetingSpots[actor.index];activity=stage?.status==='done'?'Handoff sent':'Waiting for handoff';}
      }else{
        if(!actor.destination){const route=paths[actor.index][actor.route%paths[actor.index].length];actor.destination=route.clone();}
        destination=actor.destination;activity='Taking a break';
      }
      actor.goal=destination;actor.activity=activity;
    }
    updateTraffic();
    for(const actor of actors){
      const time=clock+actor.index*1.8;
      const destination=actor.yieldPosition||actor.goal;
      let activity=actor.yieldTo?'Giving way':actor.activity;
      let typing=false,moved=false;
      const navKey=`${destination.x.toFixed(2)}:${destination.z.toFixed(2)}`;
      if(actor.navKey!==navKey){actor.navKey=navKey;actor.navPath=planRoute(actor,destination,!!actor.yieldTo);actor.navIndex=0;}
      while(actor.navIndex<actor.navPath.length-1&&distanceXZ(actor.root.position,actor.navPath[actor.navIndex])<.08)actor.navIndex++;
      if(actor.navRetry){actor.retryAfter=(actor.retryAfter||0)+dt;if(actor.retryAfter>1){actor.navKey='retry';actor.navRetry=false;actor.retryAfter=0;}continue;}
      const navigationTarget=actor.navPath[actor.navIndex]||destination;
      actor.progressTime=(actor.progressTime||0)+dt;
      if(actor.progressTime>1.5){
        const remaining=distanceXZ(actor.root.position,navigationTarget);
        if(remaining>.09&&actor.progressIndex===actor.navIndex&&remaining>=(actor.progressDistance??Infinity)-.12){actor.navKey='reroute';}
        actor.progressIndex=actor.navIndex;actor.progressDistance=remaining;actor.progressTime=0;
      }
      const delta=navigationTarget.clone().sub(actor.root.position);delta.y=0;const moving=delta.length()>.065;
      const atComputer=!actor.yieldTo&&!!job&&current===actor.role&&clock>=handoffUntil&&distanceXZ(actor.root.position,workPositions[actor.role])<.09;
      const chair=deskChairs[actor.role].userData.swivel;
      const chairHeading=atComputer?Math.PI+(reduced.matches?0:Math.sin(time*1.5)*.035):0;
      const chairTurn=Math.atan2(Math.sin(chairHeading-chair.rotation.y),Math.cos(chairHeading-chair.rotation.y));
      chair.rotation.y+=chairTurn*(reduced.matches?1:Math.min(1,dt*4));
      typing=atComputer&&Math.abs(chairTurn)<.15;
      if(job)actor.pause=0;
      if(!reduced.matches){
        if(moving&&actor.pause<=0&&!atComputer){
          const distance=delta.length(),direction=delta.clone().normalize();
          const step=Math.min(distance,dt*1.05);
          const beforeX=actor.root.position.x,beforeZ=actor.root.position.z;
          moved=moveSafely(actor,direction,step,destination);
          const progress=Math.hypot(actor.root.position.x-beforeX,actor.root.position.z-beforeZ);
          if(progress>.002){actor.stuckFor=0;actor.lastPosition.copy(actor.root.position);}
          else{actor.stuckFor+=dt;if(actor.stuckFor>1.5){
            actor.navKey='repath';
            actor.pause=.5;
            actor.stuckFor=0;
          }}
          const heading=Math.atan2(direction.x,direction.z);const diff=Math.atan2(Math.sin(heading-actor.root.rotation.y),Math.cos(heading-actor.root.rotation.y));actor.root.rotation.y+=diff*.12;
        }
        else if(!job&&!moving&&!actor.yieldTo){actor.pause-=dt;if(actor.pause<=0){const seat=tableSeats[actor.index];const atSeat=Math.hypot(actor.root.position.x-seat.position.x,actor.root.position.z-seat.position.z)<.32;actor.route++;actor.destination=null;actor.pause=atSeat?11+actor.index*1.5:1.8+(actor.index*.8);}}
        if(!job&&moving&&actor.pause>0)actor.pause=Math.max(0,actor.pause-dt);
        actor.walk=moved&&actor.pause<=0?1:0;
        const seat=tableSeats[actor.index],atSeat=Math.hypot(actor.root.position.x-seat.position.x,actor.root.position.z-seat.position.z)<.32;
        const sitting=!job&&atSeat&&actor.pause>0,chatting=sitting&&Math.sin(time*1.15+actor.index*2.1)>.72;
        if(sitting){const diff=Math.atan2(Math.sin(seat.rotation-actor.root.rotation.y),Math.cos(seat.rotation-actor.root.rotation.y));actor.root.rotation.y+=diff*.12;}
        if(sitting)activity=chatting?'Chatting at table':'Sitting at table';
        actor.bodyY=actor.walk?Math.abs(Math.sin(time*8))*.045:typing?Math.sin(time*10)*.02:sitting?Math.sin(time*2.8+actor.index)*.025:Math.sin(time*2)*.015;
        const seatHeight=sitting||atComputer?.50:.05;actor.root.position.y+=(seatHeight+actor.bodyY-actor.root.position.y)*Math.min(1,dt*7);
        actor.feet.forEach((foot,i)=>{foot.rotation.x=Math.sin(time*8+i*Math.PI)*.38*actor.walk;foot.position.y=.46+Math.max(0,Math.sin(time*8+i*Math.PI))*.13*actor.walk;});
        actor.arms[0].rotation.z=typing?-.12+Math.sin(time*12)*.10:sitting?Math.sin(time*1.8+actor.index)*.20:Math.sin(time*8)*.25*actor.walk;
        actor.arms[1].rotation.z=typing?.12+Math.sin(time*12+Math.PI)*.10:sitting?Math.sin(time*1.8+actor.index+2)*.20:-Math.sin(time*8)*.25*actor.walk;
        actor.arms.forEach((arm,i)=>arm.rotation.x=typing?-.38+Math.sin(time*11+i*Math.PI)*.12:sitting?Math.sin(time*2.3+i+actor.index)*.08:0);
        actor.tail.rotation.y=Math.sin(time*(sitting?4:3))*(sitting?.40:.26);
        actor.head.rotation.x=typing?.09:0;
        actor.head.rotation.y=sitting?Math.sin(time*.75+actor.index*2)*.24:0;
        actor.head.rotation.z=sitting?Math.sin(time*2.2+actor.index)*.08+(chatting?.08:0):Math.sin(time*(current===actor.role?5:2))*.045;
        if(atComputer)actor.root.rotation.y=chair.rotation.y;
        const phase=time%4.5;actor.eyes.forEach(eye=>eye.scale.y=phase<.14?Math.max(.08,Math.abs(phase-.07)/.07):1);
      }
      for(const {mesh,baseY,phase} of keyboardKeys[actor.role]){
        mesh.position.y=baseY-(typing&&!reduced.matches&&Math.sin(time*13+phase)>.25?.018:0);
      }
      actor.label.textContent=`${staff[actor.role].name} · ${actor.walk?'Walking':activity}`;
      project(actor.label,actor.root.position.clone().add(new THREE.Vector3(0,2.25,0)));
    }
    roles.forEach(role=>{const desk=clickables.find(d=>d.userData.place===role);project(desk.userData.tag,new THREE.Vector3(workPositions[role].x,2.65,-4.65*officeScale.z));});project(meetingTag,new THREE.Vector3(meetingArea.position.x*officeScale.x,.12,(meetingArea.position.z+2.6*meetingScale)*officeScale.z));
    renderer.render(scene,camera);
  };
  requestAnimationFrame(tick);
  return {setJob(next){const current=next?.stages.find(stage=>stage.status==='running')?.role;const phase=next?.id+':'+current;if(next&&phase!==lastPhase){handoffUntil=clock+4;actors.forEach(a=>a.pause=0);}lastPhase=phase;job=next||null;document.getElementById('office-status').textContent=current?`${staff[current].name} is at their computer · ${staff[current].role}`:job?'The team is getting ready for a task':'No task running · The dinos are on a break';}};
}
