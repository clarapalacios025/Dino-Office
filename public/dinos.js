import * as THREE from '/vendor/three.js';
import {createKawaiiDino} from './kawaii-dino.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

export function mountDino(button,role){
  const canvas=button.querySelector('canvas');
  let renderer;
  try { renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true}); }
  catch { button.insertAdjacentHTML('beforeend','<span class="graphics-unavailable">3D view unavailable. Try Safari with graphics acceleration enabled.</span>'); return {setWorking(){}}; }
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(33,1,.1,40);
  camera.position.set(.15,1.6,6.6);camera.lookAt(0,1.2,0);
  scene.add(new THREE.HemisphereLight(0xfff8ef,0xa6ae9d,2));
  const key=new THREE.DirectionalLight(0xfff1e6,2.5);key.position.set(-3,5,5);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=4;key.shadow.camera.bottom=-2;key.shadow.normalBias=.04;key.shadow.radius=4;scene.add(key);
  const rim=new THREE.DirectionalLight(0xffffff,1.4);rim.position.set(3,3,-3);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xfff6f0,.6);fill.position.set(0,1,5);scene.add(fill);
  const {root,head,tail,feet,arms,prop,eyes}=createDinoModel(role);
  scene.add(root);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.ShadowMaterial({opacity:.13}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
  let pointer=0,working=false,mode='idle',started=0,previous=0,elapsed=0,visible=true;
  const offset=({frontend:0,backend:2.1,review:4.2})[role];
  const setMode=next=>{mode=next;started=elapsed;button.dataset.action=next;};
  button.addEventListener('pointermove',event=>{const bounds=button.getBoundingClientRect();pointer=(event.clientX-bounds.left)/bounds.width-.5;});
  button.addEventListener('pointerleave',()=>pointer=0);
  button.addEventListener('click',()=>{if(!reduced.matches)setMode('wave');});
  // Explicit controls work on touch, with a keyboard, and without precise hovering.
  const controls=button.parentElement.querySelector('.dino-controls');
  controls?.addEventListener('click',event=>{const control=event.target.closest('[data-motion]');if(!control)return;setMode(control.dataset.motion);});
  new IntersectionObserver(entries=>visible=entries[0].isIntersecting,{rootMargin:'100px'}).observe(button);
  const resize=()=>{const {width,height}=button.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.position.z=width/height<.8?8.0:5.7;camera.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(button);resize();
  const tick=timestamp=>{
    requestAnimationFrame(tick);
    const dt=Math.min((timestamp-previous)/1000,.05);previous=timestamp;
    if(document.hidden||!visible)return;
    elapsed+=dt;
    const t=elapsed+offset;const age=elapsed-started;
    if(mode!=='idle'&&age>({wave:3.4,walk:5,dance:5,spin:2.4}[mode]||3))setMode('idle');
    const automatic=Math.floor(t/7)%3===1;
    const walking=mode==='walk'||(mode==='idle'&&automatic&&!working);
    const waving=mode==='wave';const dancing=mode==='dance';
    if(!reduced.matches){
      const stride=Math.sin(t*(working?8:7));
      const wander=mode==='idle'?Math.sin(t*.65)*.08:walking?Math.sin(age*1.2)*.12:0;
      root.position.set(wander,walking?Math.abs(stride)*.10:dancing?Math.abs(Math.sin(age*9))*.18:Math.sin(t*2)*.045,0);
      root.rotation.y+=(-.34+pointer*.65+Math.sin(t*.65)*.09-root.rotation.y)*.09;
      if(mode==='spin')root.rotation.y=-.34+Math.min(age/2.1,1)*Math.PI*2;
      root.rotation.z=dancing?Math.sin(age*6)*.13:walking?stride*.045:Math.sin(t*1.5)*.018;
      head.rotation.z=Math.sin(t*(working?3.5:1.7))*(working?.09:.045);
      head.rotation.x=Math.sin(t*2)*.035;
      tail.rotation.y=Math.sin(t*(working?5:3.3))*.33;
      tail.rotation.z=Math.sin(t*2.3)*.10;
      feet.forEach((foot,i)=>{const step=Math.sin(t*7+i*Math.PI);foot.position.y=.46+(walking?Math.max(0,step)*.15:0);foot.rotation.x=walking?step*.4:0;});
      arms[0].rotation.z=role==='review'?.15:-.12;
      // Raised arms go out to the side (x/y tilt), not straight up, so the hand never covers the face.
      const raise=waving?Math.min(1,age*4)*Math.min(1,(3.4-age)*4):dancing?1:0;
      arms[1].rotation.z=waving?(1.3+Math.sin(age*11)*.25)*raise:dancing?1.0+Math.sin(age*9)*.35:walking?stride*.35:Math.sin(t*2.4)*.08;
      arms[1].rotation.y=.6*raise;
      arms[1].rotation.x=raise?-.3*raise:working?Math.sin(t*8)*.2:0;
      prop.rotation.z=(role==='frontend'?-.1:0)+Math.sin(t*2)*.045;
      const blinkPhase=(t%4.6);const blink=blinkPhase<.16?Math.max(.08,Math.abs(blinkPhase-.08)/.08):1;
      eyes.forEach(eye=>eye.scale.y=blink);
    }else{root.position.set(0,0,0);root.rotation.set(0,-.18,0);arms[1].rotation.set(0,0,0);eyes.forEach(eye=>eye.scale.y=1);}
    renderer.render(scene,camera);
  };
  requestAnimationFrame(tick);
  return {setWorking(value){working=value;},setMode};
}

// All three dinos use the kawaii model in mint green. The original model is in
// the repo's history on GitHub if it's ever needed.
export function createDinoModel(role){
  return createKawaiiDino({skinColor:0x7fd27a});
}
