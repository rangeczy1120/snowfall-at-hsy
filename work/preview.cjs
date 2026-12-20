const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('fs');
const dusk=process.argv.includes('--dusk');
fs.mkdirSync('videos',{recursive:true});
const out=path.resolve('videos',dusk?'雪落华师一-晚霞漫游.mp4':'雪落华师一-漫游预览.mp4');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage({viewport:dusk?{width:1920,height:1080}:{width:1280,height:720},offline:true});
  p.on('console',msg=>console.log(msg.text().slice(0,500)));p.on('pageerror',e=>console.error(e.message));
  const data=[];
  await p.exposeFunction('chunk',part=>{data.push(Buffer.from(part,'base64'))});
  if(!process.argv.includes('--verify')){
   await p.goto(pathToFileURL(path.resolve('雪落华师一.html')).href+'?check=1');
   await p.waitForFunction(()=>window.walkReady);
   await p.evaluate(async dusk=>{
     document.getElementById('helpDialog').showModal();
     await new Promise(ok=>setTimeout(ok,500));
     const {camera,api,render,renderer}=campusTest.w;
     const canvas=renderer.domElement;
     api.climate.setSnow(dusk?1:2);
     campusTest.w.resize(1);
     if(dusk){
       api.climate.night(1);
       for(let i=0;i<8;i++)render(.35);
     }
     const shots=dusk?[
       [4.1,[-2.5,1.83,158,-.067,.101],[1,2.04,152,.039,.089]],
       [4,[17,1.75,38,1.64,.132],[13.5,1.92,35,1.793,.167]],
       [4,[1.8,1.83,26,.061,.122],[-1.7,2.04,21.3,-.06,.152]],
       [4,[0,1.81,-34,-1.28,.177],[0,2.62,-40,-1.119,.25]],
       [4,[0,1.82,-27,0,.135],[0,2.03,-39,0,.213]],
       [4,[58,42,-31,1.647,-.195],[46,36,-37,1.755,-.118]],
       [4,[288,2.3,-115,1.805,.163],[278,1.96,-106,1.692,.121]],
       [6.4,[19,1.83,-17.7,1.903,.142],[13.5,2.09,-14.2,2.02,.17]]
     ]:[
       [4.3,[-1.2,2,158,-.045,.071],[1.6,1.8,152,.062,.058]],
       [3.8,[6.25,1.71,81,.054,.069],[6.3,1.73,64,.079,.052]],
       [4,[1.5,1.85,28,.052,.092],[-1.45,1.78,21,-.069,.116]],
       [5,[11,59,52,.111,-.502],[-6,52,39,-.062,-.472]],
       [3.7,[-12,1.8,-23,.96,.208],[-22,1.8,-24,1.028,.242]],
       [3.8,[55,1.73,-40,-.53,.379],[60,1.8,-40,-.301,.424]],
       [4.9,[0,1.75,-29,0,.151],[0,1.76,-41,0,.225]],
       [5,[3,1.85,-73,.111,.363],[-.4,1.84,-83,-.021,.472]]
     ];
     function draw(t,dt){
       let f=0;
       while(t>shots[f][0] && f<shots.length-1){t-=shots[f][0];f++}
       let [dur,a,b]=shots[f],u=Math.min(1,t/dur);u=.5*u+.5*u*u*(3-2*u);
       const [x,y,z,yaw,pitch]=a.map((v,i)=>v*(1-u)+b[i]*u);
       if(!dusk&&f===6)api.climate.night(1);
       camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');render(dt);
     }
     const length=shots.reduce((s,v)=>s+v[0],0);
     draw(0,.016);
     const stream=canvas.captureStream(30);
     let codec='video/mp4;codecs=avc1.4D4028';
     const audio=new AudioContext();await audio.resume();
     const combined='video/mp4;codecs=avc1.4D4028,mp4a.40.2';
     if(MediaRecorder.isTypeSupported(combined)){
       const dest=audio.createMediaStreamDestination();
       const volume=audio.createGain();volume.gain.value=.5;volume.connect(dest);
       const t0=audio.currentTime+.05;
       const noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate);
       let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.19;
       const source=audio.createBufferSource();source.buffer=noise;source.loop=true;
       const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;filter.Q.value=.6;
       source.connect(filter).connect(volume);source.start();
       const osc=audio.createOscillator(),sweep=audio.createGain();osc.frequency.value=.145;sweep.gain.value=180;
       osc.connect(sweep).connect(filter.frequency);osc.start();
       function note(m,t,dur,level){
         const at=t0+t,hz=440*Math.pow(2,(m-69)/12);
         for(const [part,amp,decay] of [[1,1,1],[2,.21,.61],[3.003,.074,.27],[4.01,.053,.19]]){
           const o=audio.createOscillator(),g=audio.createGain();
           o.frequency.value=hz*part;
           g.gain.setValueAtTime(.00001,at);g.gain.linearRampToValueAtTime(level*amp,at+.017);
           g.gain.exponentialRampToValueAtTime(.00001,at+dur*decay);
           o.connect(g).connect(volume);o.start(at);o.stop(at+dur*decay+.1);
         }
       }
       [[50,57,64,66,69],[47,54,62,66,64],[43,50,59,62,66],[45,52,62,64,69],[42,49,57,64,66],[43,50,62,71,69],[45,52,61,64,62],[38,45,57,62,66]].forEach((ch,i)=>{
         for(let k=0;k<5;k++)note(ch[k],4*i+[0,.47,1.2,1.73,2.65][k],k<2?6.9:5.2,k<2?.123:.113);
       });
       volume.gain.setValueAtTime(.5,t0+length-2);volume.gain.linearRampToValueAtTime(.0001,t0+length-.05);
       stream.addTrack(dest.stream.getAudioTracks()[0]);codec=combined;
     }
     const recorder=new MediaRecorder(stream,{mimeType:codec,videoBitsPerSecond:dusk?13000000:7200000});
     const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
     const done=new Promise(ok=>recorder.onstop=ok);recorder.start(1000);
     const start=performance.now();let last=start;
     await new Promise(ok=>{
       function shot(now){
         draw((now-start)/1000,Math.max(.001,(now-last)/1000));last=now;
         if(now-start<length*1000)requestAnimationFrame(shot);else ok();
       }
       requestAnimationFrame(shot);
     });
     recorder.stop();await done;await audio.close();
     let blob=new Blob(chunks);console.log(codec+' · '+blob.size);
     for(let i=0;i<blob.size;i+=262144){
       const s=await new Promise(ok=>{const file=new FileReader();file.onload=()=>ok(file.result.split(',')[1]);file.readAsDataURL(blob.slice(i,i+262144))});
       await window.chunk(s);
     }
   },dusk);
   if(!data.length)throw Error('empty media');
   fs.writeFileSync(out,Buffer.concat(data));
  }
  await p.goto('about:blank');
  await p.setContent('<body style="margin:0"><input type="file" hidden><video muted playsinline autoplay></video></body>');
  await p.locator('input').setInputFiles(out);
  await p.evaluate(()=>{document.querySelector('video').src=URL.createObjectURL(document.querySelector('input').files[0])});
  await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  const {sheet,...metadata}=await p.evaluate(async()=>{
    const v=document.querySelector('video');v.pause();
    const c=document.createElement('canvas');c.width=320;c.height=180;
    const ctx=c.getContext('2d',{willReadFrequently:true});const samples=[];
    const contact=document.createElement('canvas');
    contact.width=1280;contact.height=720;
    const draw=contact.getContext('2d');
    for(const sec of [.35,3.85,4.3,7.93,8.34,11.82,12.32,15.9,16.36,19.9,20.48,23.89,24.45,27.9,28.5,34.25]){
     await new Promise(ok=>{v.onseeked=ok;v.currentTime=sec});
     ctx.drawImage(v,0,0,320,180);
     draw.drawImage(c,(samples.length%4)*320,Math.floor(samples.length/4)*180);
     const nums=ctx.getImageData(0,0,320,180).data;let avg=0;for(let j=1;j<nums.length;j+=4)avg+=nums[j];
     samples.push(+(avg/57600).toFixed(2));
    }
    return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,samples,audio:v.webkitAudioDecodedByteCount,error:v.error,sheet:contact.toDataURL('image/jpeg',.95).split(',')[1]};
  });
  console.log('verified',metadata);
  if(metadata.error || metadata.samples.some(x=>x<10) || metadata.duration<34.3)throw Error('Media validation failed');
  fs.writeFileSync('work/validation/'+(dusk?'dusk-':'')+'shots.jpg',Buffer.from(sheet,'base64'));
  await p.screenshot({path:dusk?'work/validation/dusk-video.jpg':'work/validation/video.jpg'});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
