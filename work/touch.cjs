const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await p.goto(pathToFileURL(path.resolve('雪落华师一.html')).href+'?check=1');
  await p.waitForFunction(()=>window.walkReady);await p.waitForTimeout(1050);
  await p.screenshot({path:'work/validation/phone.jpg'});
  await p.tap('#atlas');await p.tap('#mainStops button[data-spot="1"]');await p.waitForTimeout(750);
  const cd=await p.context().newCDPSession(p);
  const send=(type,...touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
  const box=await p.locator('#joystick').boundingBox();
  assert(box);
  const l={x:box.x+box.width/2,y:box.y+box.height/2,id:1};
  const r={x:270,y:588,id:2};
  await send('touchStart',l);
  l.y-=32;await send('touchMove',l);await p.waitForTimeout(350);
  await send('touchStart',l,r);r.x-=58;await send('touchMove',l,r);
  await p.waitForTimeout(400);
  await send('touchEnd');
  const result=await p.evaluate(()=>[campusTest.pos, campusTest.get()]);
  console.log(result);assert(result[0].z<22&&result[1].yaw>.14);
  await p.tap('#tour');await p.waitForTimeout(600);assert(await p.evaluate(()=>campusTest.get().auto));
  await p.tap('#tour');await p.tap('#air');await p.waitForTimeout(600);assert(await p.evaluate(()=>campusTest.get().air>0));
  console.log('PASS touch walking, touch aim, map, tour and fly');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
