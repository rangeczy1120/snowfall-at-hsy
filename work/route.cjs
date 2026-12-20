const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
 try{
  const p=await b.newPage({viewport:{width:1120,height:630}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.goto(pathToFileURL(path.resolve('雪落华师一.html')).href+'?check=1');
  await p.waitForFunction(()=>window.walkReady);
  await p.waitForTimeout(850);
  await p.click('#tour');
  await p.evaluate(()=>{
    const summary=window.trace={start:performance.now(),maximum:0,names:[],samples:0,stamps:[]};
    const watch=()=>{
     const {pos,w,get}=campusTest,s=get(),label=document.getElementById('place').textContent;
     if(!summary.names.includes(label))summary.names.push(label);
     summary.maximum=Math.max(summary.maximum,w.camera.position.y);summary.samples++;
     if(summary.stamps.length<=Math.floor(s.elapsed/5))summary.stamps.push([Math.round(s.elapsed),pos.x.toFixed(1),pos.z.toFixed(1)]);
     if(s.auto)requestAnimationFrame(watch);
     else {summary.last=[pos.x,pos.z];summary.length=(performance.now()-summary.start)/1000;summary.fps=summary.samples/summary.length;summary.done=true}
    };watch();
  });
  await p.waitForFunction(()=>window.trace.done,null,{timeout:180000});
  const result=await p.evaluate(()=>window.trace);
  console.log(JSON.stringify(result));assert(result.maximum>3.8&&result.names.includes('科教中心')&&result.last[1]===-127);assert.deepEqual(errors,[]);
  console.log('REAL TIME WALK PASSED');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
