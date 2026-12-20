import {stage} from './stage.js';
import {atlas,placeName,spots,sunsetSpot} from './map.js';
import {routeAt,duration,footsteps} from './trail.js';

const $=id=>document.getElementById(id);
const icons={
  map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3m11.4 11.4L20 20M4 20l2.3-2.3M17.7 6.3 20 4"/>',
  moon:'<path d="M20.5 15.5A9.5 9.5 0 0 1 8.6 3.1 9.6 9.6 0 1 0 20.5 15.5Z"/><path d="m17 1 .89 3.1L21 5l-3.11.89L17 9l-.89-3.11L13 5l3.11-.9Z"/>',
  snow:'<path d="M12 1v22M9 3.6 12 6l3-2.4M9 20.4l3-2.4 3 2.4M2.5 6.5l19 11m-18.1-7 3.4-1.5-.3-3.7M17.5 18.7l-.3-3.7 3.4-1.5M2.5 17.5l19-11m-18.1 7L6.8 15l-.3 3.7M17.5 5.3 17.2 9l3.4 1.5"/>',
  full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  exit:'<path d="M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m-5 0 5-5"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
  help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.55 9.2a2.5 2.5 0 1 1 4.2 1.9Q12 12.4 12 13.5v.3M12 17v.05"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  air:'<path d="m3 10 9-7 9 7-9 6Zm0 5 9 7 9-7"/>',
  play:'<path d="M6 4v16l14-8Z" fill="currentColor"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  walk:'<circle cx="14" cy="4" r="2"/><path d="m5 12 3-4 5-1-2 7 5 3 1 5M6 22l4-5 1-4m2-5 3 4h4"/>'
};
function icon(button,k){
  button.querySelector('svg')?.remove();
  button.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>');
}
document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon));
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
let timer;
function message(s){
  $('toast').textContent=s;$('toast').classList.add('active');
  clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('active'),2350);
}
function app(){
 const canvas=$('view'), w=stage(canvas);
 const {camera,api,scene}=w, steps=footsteps(scene);
 const openDialog=()=>document.querySelector('dialog[open]');
 const pos={x:0,z:154},keys=new Set(),stick={x:0,y:0};
 let yaw=0,pitch=0,air=0,level=1,night=false,auto=false,elapsed=0,stepDist=0,walk=0,bob=0,ground=0;
 let groundView=[0,154,0,.065],aimFov=65,drag=null,stickID=null,scale=1;
 let ratioWait=0,frames=0,lastTime=performance.now(),activeTime=0,recent=false,intervalID,frameCost=0;
 let vX=0,vZ=0;
 const drawMap=atlas(jump);
 const near=(s)=>keys.has(s)?1:0;
 function blurMotion(){
   keys.clear();stick.x=stick.y=vX=vZ=0;drag=null;stickID=null;
   $('joystick').firstElementChild.style.transform='none';
 }
 function changeMode(){
   $('mode').textContent=auto?'中轴导览':air?'空中俯瞰':'步行漫游';
   $('air').title=air?'返回地面 (V)':'切换鸟瞰 (V)';icon($('air'),air?'walk':'air');
   $('tour').querySelector('span').textContent=auto?'结束导览':'中轴导览';
   icon($('tour'),auto?'stop':'play');document.body.classList.toggle('auto',auto);
   $('tourbar').style.transform='scaleX(0)';
   updateKeys();
 }
 function updateKeys(){
   if(auto)$('keys').innerHTML='<span>移动或转动视角，即可自由漫游</span>';
   else if(air)$('keys').innerHTML='<span><kbd>W A S D</kbd> 移动</span><span><kbd>Q E</kbd> 降低 / 升高</span><span><kbd>V</kbd> 返回地面</span>';
   else if(document.pointerLockElement)$('keys').innerHTML='<span><kbd>W A S D</kbd> 行走</span><span><kbd>Shift</kbd> 加速</span><span><kbd>Esc</kbd> 释放鼠标</span>';
   else $('keys').innerHTML='<span><kbd>W A S D</kbd> 行走</span><span><kbd>Shift</kbd> 加速</span><span>拖动环视</span><span>单击锁定鼠标</span>';
   $('keys').style.opacity=1;
   clearTimeout(intervalID);if(!auto)intervalID=setTimeout(()=>{if(recent)$('keys').style.opacity=.0},7400);
 }
 function stopTour(){
   if(!auto)return;
   auto=false;changeMode();
 }
 function curtain(){
   $('veil').style.transition='none';$('veil').style.opacity=.92;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{$('veil').style.transition='';$('veil').style.opacity=0}));
 }
 function locate(x,z,a,p,y=0) {
   blurMotion();pos.x=x;pos.z=z;yaw=a;pitch=p;air=y;
   if(!air)api.constrain(pos);
   ground=api.height(pos.x,pos.z);
   bob=walk=stepDist=0;
   aimFov=camera.fov=innerWidth/innerHeight<.92 ? 92:65;camera.updateProjectionMatrix();
   changeMode();orient();
 }
 function jump(i){
   openDialog()?.close();stopTour();
   if(i===sunsetSpot && !night)changeHour();
   const [,x,z,a,p,,,h]=spots[i];
   if(h && !air)groundView=[pos.x,pos.z,yaw,pitch];
   // Keep both the sculpture and the disk in a narrow portrait view.
   const angle=i===sunsetSpot && innerWidth/innerHeight<.65 ? a+.119 : a;
   locate(x,z,angle,p,h);curtain();
 }
 function tour(){
   if(auto){stopTour();return}
   jump(0);auto=true;elapsed=0;changeMode();
 }
 function fly(){
   stopTour();curtain();
   if(air){locate(...groundView);return}
   groundView=[pos.x,pos.z,yaw,pitch];
   locate(pos.x+Math.sin(yaw)*28,pos.z+Math.cos(yaw)*28,yaw,-.63,54);
   message('鸟瞰 · Q 降低，E 升高，V 返回');
 }
 function changeSnow(){
   level=(level+1)%3;api.climate.setSnow(level);
   $('snow').style.opacity=level===0?.43:1;
   $('snow').style.color=level===2?'#1c73a5':'';
   message(['雪停了','小雪','大雪'][level]);
 }
 function changeHour(){
   night=!night;api.climate.night(+night);
   document.body.classList.toggle('dusk',night);
   icon($('day'),night?'moon':'sun');message(night?'暮色':'清晨');
 }
 function sound(){
   const on=steps.toggle();icon($('sound'),on?'sound':'mute');message(on?'已开启风声和脚步声':'已静音');
 }
 function full(){
   if(document.fullscreenElement)document.exitFullscreen();
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>message('此浏览器不支持全屏'));
   else message('此浏览器不支持全屏');
 }
 function panel(name){
   if(openDialog()){openDialog().close();return}
   if(document.pointerLockElement)document.exitPointerLock();
   blurMotion();drawMap(pos.x,pos.z,yaw);$(name).showModal();
 }
 function clean(){
   const h=$('hud').classList.toggle('hide');document.body.classList.toggle('clean',h);
   if(h)message('按 H 显示界面');
 }
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>openDialog()?.close());
 document.querySelectorAll('dialog').forEach(d=>{
   d.addEventListener('click',e=>{if(e.target===d)d.close()});
   d.addEventListener('close',()=>{document.activeElement?.blur();lastTime=performance.now()});
 });
 const actions={atlas:()=>panel('mapDialog'),snow:changeSnow,day:changeHour,sound,screen:full,help:()=>panel('helpDialog'),air:fly,tour};
 for(const [id,fn] of Object.entries(actions))$(id).onclick=e=>{e.currentTarget.blur();fn()};
 const shortcuts={KeyM:actions.atlas,KeyN:changeSnow,KeyL:changeHour,KeyB:sound,KeyF:full,KeyV:fly,KeyH:clean,KeyT:tour,Slash:actions.help,Digit1:()=>jump(0),Digit2:()=>jump(1),Digit3:()=>jump(2),Digit4:()=>jump(3)};
 const motion=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyQ','KeyE'];
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(openDialog()){
     if(e.code==='KeyM'||e.code==='Slash'){e.preventDefault();openDialog().close()}
     return;
   }
   if(e.code==='Escape'){
     if(document.body.classList.contains('clean'))clean();
     if(auto)stopTour();
     return;
   }
   if(shortcuts[e.code]){
      e.preventDefault();if(!e.repeat)shortcuts[e.code]();return;
   }
   if(motion.includes(e.code)){
     if(!e.repeat)stopTour();keys.add(e.code);e.preventDefault();recent=true;
   }
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{blurMotion();steps.focus(false)});
 window.addEventListener('focus',()=>{steps.focus(true);lastTime=performance.now()});
 document.addEventListener('visibilitychange',()=>{lastTime=performance.now();blurMotion()});
 document.addEventListener('fullscreenchange',()=>icon($('screen'),document.fullscreenElement?'exit':'full'));
 document.addEventListener('pointerlockchange',()=>{drag=null;updateKeys()});
 document.addEventListener('pointerlockerror',()=>message('按住并拖动画面也可以环视'));
 function look(dx,dy,amount){
   if(!dx&&!dy)return;
   stopTour();recent=true;yaw-=dx*amount;
   pitch=clamp(pitch-dy*amount,-1.46,1.44);
 }
 document.addEventListener('mousemove',e=>{
   if(document.pointerLockElement===canvas&&!openDialog())look(e.movementX,e.movementY,.00205);
 });
 canvas.addEventListener('pointerdown',e=>{
   if(openDialog()||document.pointerLockElement||drag||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};
 });
 canvas.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id||document.pointerLockElement)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
   look(dx,dy,e.pointerType==='touch'?.0055:.0038);
 });
 canvas.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const moved=drag.m;drag=null;
   if(e.pointerType==='mouse'&&moved<4&&!auto&&canvas.requestPointerLock){
     try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
   }
 });
 canvas.addEventListener('pointercancel',()=>{drag=null});
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();
   if(air){air=clamp(air+e.deltaY*.046,35,147);return}
   aimFov=clamp(aimFov+e.deltaY*.039,36,98);
 },{passive:false});
 const joystick=$('joystick');
 function joy(e){
   if(stickID!==e.pointerId)return;
   const r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   const n=Math.max(r.width*.34,Math.hypot(x,y));
   stick.x=x/n;stick.y=-y/n;
   joystick.firstElementChild.style.transform='translate('+stick.x*r.width*.31+'px,'+(-stick.y*r.height*.31)+'px)';
 }
 joystick.onpointerdown=e=>{stopTour();stickID=e.pointerId;joystick.setPointerCapture(stickID);joy(e)};
 joystick.onpointermove=joy;
 joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=e=>{
    if(e.pointerId===stickID){stickID=null;stick.x=stick.y=0;joystick.firstElementChild.style.transform='none'}
 };
 function orient(){
   camera.position.set(pos.x,air||1.7+ground+bob,pos.z);
   camera.rotation.set(pitch,yaw,0,'YXZ');
   $('place').textContent=air?(Math.abs(pos.x)<116&&pos.z<60&&pos.z> -118?'教学区全景':'校园上空'):placeName(pos.x,pos.z);
   $('needle').style.transform='rotate('+yaw+'rad)';
   const compass=document.querySelector('.compass span');
   compass.textContent=['北','东北','东','东南','南','西南','西','西北'][((Math.round(-yaw*4/Math.PI)%8)+8)%8];
 }
 function advance(dt) {
   let beforeX=pos.x,beforeZ=pos.z;
   if(auto){
     elapsed=Math.min(duration,elapsed+dt);
     [pos.x,pos.z,yaw,pitch]=routeAt(elapsed);
     $('tourbar').style.transform='scaleX('+elapsed/duration+')';
     if(elapsed===duration){stopTour();message('已到艺术中心，可继续自由漫游')}
   }else{
     let f=near('KeyW')+near('ArrowUp')-near('KeyS')-near('ArrowDown')+stick.y;
     let r=near('KeyD')+near('ArrowRight')-near('KeyA')-near('ArrowLeft')+stick.x;
     const fast=near('ShiftLeft')||near('ShiftRight');
     const speed=(air?(fast?39:20):(fast?8.45:stickID!=null?5.6:3.72))/Math.max(1,Math.hypot(f,r));
     const u=1-Math.exp(-dt*17);
     vX+=(speed*(r*Math.cos(yaw)-f*Math.sin(yaw))-vX)*u;
     vZ+=(speed*(-r*Math.sin(yaw)-f*Math.cos(yaw))-vZ)*u;
     const substeps=Math.max(1,Math.ceil(dt*Math.hypot(vX,vZ)/.21));
     for(let i=0;i<substeps;i++){
       pos.x+=vX*dt/substeps;pos.z+=vZ*dt/substeps;
       if(!air)api.constrain(pos);
     }
     if(air){
       pos.x=clamp(pos.x,-195,366);pos.z=clamp(pos.z,-250,194);
       air=clamp(air+dt*(near('KeyE')-near('KeyQ'))*20,35,147);
     }else if(pos.z>138.52&&pos.z<139.1&&Math.abs(pos.x)<8.9&&f>.15){
       if(activeTime>ratioWait){message('从校名石左右两侧进入校园');ratioWait=activeTime+6}
     }
   }
   const d=Math.hypot(pos.x-beforeX,pos.z-beforeZ);
   if(!air){
     ground+=(api.height(pos.x,pos.z)-ground)*(1-Math.exp(-dt*21));
     walk+=d;stepDist+=d;
     const stride=d/dt>5.7?1.43:.91;
     bob+=((d>.0002?.021*Math.sin(walk*6.65):0)-bob)*(1-Math.exp(-dt*21));
     if(stepDist>stride){steps.step(pos.x,pos.z,Math.atan2(beforeX-pos.x,beforeZ-pos.z),ground);stepDist%=stride}
   }
   if(Math.abs(camera.fov-aimFov)>.01){
     camera.fov+=(aimFov-camera.fov)*(1-Math.exp(-dt*13));camera.updateProjectionMatrix();
   }
   orient();
 }
 function frame(){
   requestAnimationFrame(frame);
   const now=performance.now(),delta=(now-lastTime)/1000;lastTime=now;
   if(document.hidden||openDialog())return;
   const dt=clamp(delta,.001,.14);
   activeTime+=dt;advance(dt);w.render(dt);
   if(frames>=15)frameCost+=Math.min(120,delta*1000);
   frames++;
   if(frames===3)$('loading').classList.add('fade');
   if(frames===5)window.walkReady=true;
   if(frames%60===0){
     const avg=frameCost/60;
     if(avg>46&&scale>.68&&innerWidth>900){
       scale=Math.max(.66,scale-.17);w.resize(scale);
     }
     frameCost=0;
   }
 }
 window.addEventListener('resize',()=>w.resize(scale));
 function followLink(){
   const index=location.hash==='#sunset'?sunsetSpot:Number(location.hash.slice(1));
   if(Number.isInteger(index)&&index>0&&index<spots.length)jump(index);
 }
 locate(...spots[0].slice(1,5));followLink();
 window.addEventListener('hashchange',followLink);
 if(location.search.includes('check'))window.campusTest={w,pos,routeAt,duration,spots,jump,advance,locate,orient,tour,stopTour,get:()=>({auto,air,yaw,pitch,elapsed,ground,level,night,frames,scale})};
 frame();
}
try{app()}catch(err){
  $('loading').innerHTML='<div>无法开启三维场景</div><small>请使用支持 WebGL 2 的新版 Chrome 或 Edge，并开启图形加速。</small>';
  console.error(err);throw err;
}
