const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  const p=await b.newPage({viewport:{width:1600,height:900},offline:true});
  p.on('pageerror',e=>console.error(e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await p.goto(pathToFileURL(path.resolve('雪落华师一.html')).href);
  await p.waitForFunction(()=>window.walkReady);await p.waitForTimeout(950);
  assert(await p.evaluate(()=>!window.campusTest && document.getElementById('place').textContent==='南大门'));
  const start=await p.evaluate(()=>document.getElementById('needle').style.transform);
  await p.mouse.click(600,350);await p.waitForTimeout(100);
  const lock=await p.evaluate(()=>document.pointerLockElement?.id);
  console.log('Mouse pointer locked:',lock);
  if(lock){
    await p.mouse.move(895,365,{steps:5});await p.waitForTimeout(300);
    const end=await p.evaluate(()=>document.getElementById('needle').style.transform);
    console.log('Rotation',start,end);
    await p.evaluate(()=>document.exitPointerLock());
  }
  await p.keyboard.press('f');await p.waitForTimeout(450);
  const fullscreen=await p.evaluate(()=>!!document.fullscreenElement);console.log('Fullscreen',fullscreen);
  if(fullscreen)await p.keyboard.press('f');
  await p.keyboard.press('m');await p.click('#mapArea [data-spot="8"]');await p.waitForTimeout(880);
  console.log('Jump',await p.evaluate(()=>document.getElementById('place').textContent));
  assert(await p.evaluate(()=>document.getElementById('place').textContent==='5 号教学楼'));
  await p.keyboard.press('m');await p.click('#more [data-spot="18"]');await p.waitForTimeout(800);
  await p.keyboard.press('h');await p.waitForTimeout(2800);
  await p.screenshot({path:'work/validation/教学区鸟瞰.jpg',quality:96});
  console.log('STANDALONE OFFLINE PASSED');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
