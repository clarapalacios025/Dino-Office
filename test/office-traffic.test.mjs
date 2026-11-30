import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const base=new URL('../',import.meta.url);
const ctx=new Proxy({},{get:()=>()=>{}});
const element=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},append(){},addEventListener(){},getContext:()=>ctx,getBoundingClientRect:()=>({width:1200,height:900}),querySelector:()=>element()});
globalThis.document={createElement:element,getElementById:element,querySelector:element,querySelectorAll:()=>[],hidden:false};globalThis.matchMedia=()=>({matches:false});globalThis.devicePixelRatio=1;globalThis.ResizeObserver=class{observe(){}};globalThis.IntersectionObserver=class{observe(){}};
let callback;globalThis.requestAnimationFrame=fn=>callback=fn;
const strip=file=>fs.readFileSync(new URL(file,base),'utf8').replace(/^import .*;$/gm,'').replaceAll('export function','function');const dinoSource=strip('public/kawaii-dino.js')+'\n'+strip('public/dinos.js');const createDinoModel=new Function('THREE',dinoSource+';return createDinoModel;')(THREE);
let source=fs.readFileSync(new URL('public/office.js',base),'utf8').replace(/^import .*;$/gm,'').replace('export function mountOffice','function mountOffice');
source=source.replace('new THREE.WebGLRenderer({canvas,alpha:false,antialias:true})',`({setPixelRatio(){},setClearColor(){},shadowMap:{},capabilities:{getMaxAnisotropy:()=>1},setSize(){},render(){}})`);
source=source.replace('return {setJob(next)', 'return {actors,paths,planRoute,canOccupy,workPositions,meetingSpots,updateTraffic,collisionShapes,setJob(next)');
const mount=new Function('THREE','createDinoModel',source+';return mountOffice;')(THREE,createDinoModel);

const office=mount(element());
let frame=0;
const scenarios=[
 {name:'opposite directions at office doorway',starts:[[-6.355,-4.4],[-6.355,-2],[8,5]],goals:[[-6.355,-1.5],[-6.355,-3.35],[8,5]]},
 {name:'opposite directions in hallway',starts:[[-2,-1.2],[2,-1.2],[8,5]],goals:[[3,-1.2],[-3,-1.2],[8,5]]},
 {name:'paused dino gives way',starts:[[-2,-1.2],[0,-1.2],[8,5]],goals:[[3,-1.2],[0,-1.2],[8,5]],paused:1},
 {name:'three dinos at junction',starts:[[-3,-1.2],[3,-1.2],[0,1]],goals:[[3,-1.2],[-3,-1.2],[0,-2.5]]}
];
for(const scenario of scenarios)test(scenario.name,()=>{
 let minGap=Infinity,yields=0;
 office.actors.forEach((actor,i)=>{
   Object.assign(actor,{navKey:'',navRetry:false,pause:scenario.paused===i?1000:0,yieldTo:null,yieldPosition:null,trafficRetry:0,stuckFor:0,progressTime:0,progressDistance:Infinity,progressIndex:-1,route:0});
   actor.root.position.set(scenario.starts[i][0],.05,scenario.starts[i][1]);
   actor.destination=new THREE.Vector3(scenario.goals[i][0],.05,scenario.goals[i][1]);
   office.paths[i]=[actor.destination.clone()];
 });
 for(let n=0;n<1200;n++){
   callback(++frame*50);
   for(let i=0;i<3;i++){
     const a=office.actors[i];if(a.yieldTo)yields++;
     if(!a.yieldTo&&Math.hypot(a.root.position.x-scenario.goals[i][0],a.root.position.z-scenario.goals[i][1])<.065){a.pause=1000;}
     for(let j=i+1;j<3;j++){
       const b=office.actors[j];minGap=Math.min(minGap,Math.hypot(a.root.position.x-b.root.position.x,a.root.position.z-b.root.position.z));
     }
   }
   if(office.actors.every((a,i)=>!a.yieldTo&&Math.hypot(a.root.position.x-scenario.goals[i][0],a.root.position.z-scenario.goals[i][1])<.065))break;
 }
 assert.ok(office.actors.every((a,i)=>!a.yieldTo&&Math.hypot(a.root.position.x-scenario.goals[i][0],a.root.position.z-scenario.goals[i][1])<.065),'Every dino resumes its original destination after giving way');
 assert.ok(yields>0,'A dino steps aside');
 assert.ok(minGap>=1.36-1e-6,'Dinosaurs remain separated throughout the encounter');
});

test('all three dinos keep circulating through the furnished office',()=>{
  const natural=mount(element());
  let minimumGap=Infinity;
  for(let n=0;n<3600;n++){
    callback(n*50);
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
      const a=natural.actors[i],b=natural.actors[j];
      minimumGap=Math.min(minimumGap,Math.hypot(a.root.position.x-b.root.position.x,a.root.position.z-b.root.position.z));
    }
  }
  assert.ok(natural.actors.every(a=>a.route>8),'Every dino completes a circuit instead of remaining blocked');
  assert.ok(minimumGap>=1.36-1e-6,'Dinos do not overlap during normal wandering');
});
