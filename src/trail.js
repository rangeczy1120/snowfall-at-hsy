import * as T from 'three';
// [seconds, x, z, bearing to the left of north, elevation]. Each turn eases
// around the planters and captures a deliberate view of the next landmark.
const route=[
 [0,0,154,0,4],[2,.55,153,-3,4],[5,8.5,146,-14,3],[7,10.55,140,-3,3],
 [10,10.55,129,2,4],[13,10.35,118,6,3],[19,6.32,95,3,2],[25,6.21,70,4,2],
 [32,6.17,41,8,3],[37,0,23,0,6],[39,.32,22,1,7],[43,12.2,17,24,5],
 [47,21,7,42,4],[50,21,-4,14,5],[53,15,-13,16,8],[57,2,-23,6,8],
 [61,0,-38,0,10],[63,.54,-42,-9,10],[67,6,-56,-26,11],[70,6.4,-67,7,12],
 [74,1,-80,2,21],[77,0,-88,0,23],[81,0,-97,0,10],[85,0,-108,0,6],
 [89,0,-120,0,7],[92,0,-127,0,14]
];
export const duration=route.at(-1)[0];
export function routeAt(t){
  let i=0;
  while(i<route.length-2 && route[i+1][0]<t)i++;
  const a=route[Math.max(0,i-1)],b=route[i],c=route[i+1],d=route[Math.min(route.length-1,i+2)];
  const span=c[0]-b[0],u=Math.min(1,Math.max(0,(t-b[0])/span));
  function sample(k){
    const m0=span*(c[k]-a[k])/(c[0]-a[0]),m1=span*(d[k]-b[k])/(d[0]-b[0]);
    return b[k]+u*(m0+u*(3*(c[k]-b[k])-2*m0-m1+u*(-2*(c[k]-b[k])+m0+m1)));
  }
  return [sample(1),sample(2),sample(3)*Math.PI/180,sample(4)*Math.PI/180];
}

export function footsteps(scene){
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=160;
  const g=canvas.getContext('2d');g.fillStyle='#51647c';
  g.beginPath();g.ellipse(48,57,29,47,0,0,2*Math.PI);g.fill();
  g.beginPath();g.roundRect(24,102,48,41,14);g.fill();
  g.globalCompositeOperation='destination-out';
  for(let j=0;j<7;j++){
    g.strokeStyle='rgba(0,0,0,.63)';g.lineWidth=4;g.beginPath();
    g.moveTo(14,16+j*18);g.lineTo(48,27+j*18);g.lineTo(82,16+j*18);g.stroke();
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.27});
  const marks=new T.InstancedMesh(new T.PlaneGeometry(.153,.323).rotateX(-Math.PI/2),material,96);
  marks.frustumCulled=false;marks.count=0;scene.add(marks);
  let i=0,context,volume,sample,muted=true;
  function toggle(){
    if(!context){
      context=new AudioContext();
      volume=context.createGain();volume.connect(context.destination);volume.gain.value=0;
      sample=context.createBuffer(1,context.sampleRate*4,context.sampleRate);
      const d=sample.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
      const wind=context.createBufferSource(),f=context.createBiquadFilter(),level=context.createGain();
      wind.buffer=sample;wind.loop=true;f.type='lowpass';f.frequency.value=460;f.Q.value=.34;
      level.gain.value=.26;wind.connect(f).connect(level).connect(volume);wind.start();
      const lfo=context.createOscillator(),sweep=context.createGain();
      lfo.frequency.value=.128;sweep.gain.value=130;lfo.connect(sweep).connect(f.frequency);lfo.start();
    }
    context.resume();muted=!muted;volume.gain.setTargetAtTime(muted?0:.53,context.currentTime,.1);
    return !muted;
  }
  function step(x,z,angle,y){
    const s=i%2===0?1:-1;
    if(y<.08 && !(Math.abs(x)<9.7&&z< -97&&z> -118)){
      const m=new T.Matrix4().makeRotationY(angle-s*.081);
      m.setPosition(x+s*.104*Math.cos(angle),.063+y,z-s*.104*Math.sin(angle));
      marks.setMatrixAt(i%96,m);marks.count=Math.min(i+1,96);marks.instanceMatrix.needsUpdate=true;i++;
    }
    if(muted)return;
    const t=context.currentTime;
    for(const [freq,vol,delay] of [[260,.68,0],[1960,.106,.027]]){
      const a=context.createBufferSource(),b=context.createBiquadFilter(),v=context.createGain();
      b.type='bandpass';b.frequency.value=freq*(.89+Math.random()*.2);b.Q.value=.8;
      a.buffer=sample;a.playbackRate.value=.92+Math.random()*.16;
      a.connect(b).connect(v).connect(volume);
      v.gain.setValueAtTime(.001,t+delay);v.gain.linearRampToValueAtTime(vol,t+delay+.019);
      v.gain.exponentialRampToValueAtTime(.001,t+delay+.26);a.start(t+delay,Math.random()*2,.28);
    }
  }
  return {toggle,step,focus(v){if(context&&!muted)volume.gain.setTargetAtTime(v?.53:0,context.currentTime,.05)}};
}
