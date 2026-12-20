const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const exe=[process.env.BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(x=>x&&fs.existsSync(x));
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
 const dir='work/validation';fs.mkdirSync(dir,{recursive:true});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[],external=[];
 page.on('console',m=>{if(m.type()==='error') errors.push(m.text());console.log(m.text().slice(0,1300))});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 page.on('request',r=>{if(r.url().startsWith('http'))external.push(r.url())});
 page.setDefaultTimeout(45000);
 const url=pathToFileURL(path.resolve('雪落华师一.html')).href+'?check=1';
 const photo=async(name,delay=320)=>{await page.waitForTimeout(delay);await page.screenshot({path:dir+'/'+name+'.jpg',quality:91,timeout:30000})};
 await page.goto(url);
 await page.waitForFunction(()=>window.walkReady);
 await photo('home',900);
 const report=await page.evaluate(()=>{
   const {w,pos,spots,duration,routeAt}=campusTest;
   const gl=w.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
   const res={device:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'GL',calls:w.renderer.info.render.calls,triangles:w.renderer.info.render.triangles,obstacles:w.api.walls.length,intersections:[],stations:[],passages:[],maxRise:0};
   function dev(x,z,r=.342){
     const actual={x,z};w.api.constrain(actual,r);return Math.hypot(actual.x-x,actual.z-z);
   }
   for(let i=0;i<spots.length;i++){
     let [name,x,z,,,,,h]=spots[i];
     res.stations.push([name,x,z,h?0:+dev(x,z).toFixed(3)]);
   }
   for(let j=0;j<=duration*50;j++){
     const [x,z]=routeAt(j/50);
     const d=dev(x,z);
     res.maxRise=Math.max(res.maxRise,w.api.height(x,z));
     if(d>.001&&(res.intersections.length===0||res.intersections.at(-1)[0]<j/50-.3)) res.intersections.push([j/50,+x.toFixed(2),+z.toFixed(2),+d.toFixed(2)]);
   }
   function passage(x0,z0,x1,z1){
     const p={x:x0,z:z0};let n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.1);
     for(let i=0;i<n;i++){
       p.x+=(x1-x0)/n;p.z+=(z1-z0)/n;w.api.constrain(p);
     }
     res.passages.push([x0,z0,x1,z1,+Math.hypot(p.x-x1,p.z-z1).toFixed(2)]);
   }
   for(const side of [-1,1]){
     passage(10.55*side,145,10.55*side,119);
     passage(6.35*side,95,6.35*side,38);
     passage(0,-44,116*side,-44);passage(0,-76,116*side,-76);
     passage(64.55*side,-43,64.55*side,-78);passage(81.74*side,-74,81.74*side,-103);
     passage(0,-17,98*side,-17);
   }
   passage(0,-70,0,-129);
   return res;
 });
 console.log('Scene',JSON.stringify(report));
 fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));
 await page.keyboard.press('m');await photo('map',500);
 await page.click('#mainStops button[data-spot="1"]');
 await photo('hua',900);
 await page.keyboard.down('w');await page.waitForTimeout(950);await page.keyboard.up('w');
 const advanced=await page.evaluate(()=>campusTest.pos.z<22.78);
 assert(advanced,'W walking');
 await page.mouse.move(620,270);await page.mouse.down();await page.mouse.move(726,284,{steps:4});await page.mouse.up();
 console.log('Turn',await page.evaluate(()=>campusTest.get().yaw));
 assert(await page.evaluate(()=>campusTest.get().yaw<-.02),'pointer drag');
 await page.keyboard.press('3');await page.keyboard.press('n');await page.keyboard.press('l');await page.keyboard.press('b');
 await page.waitForTimeout(1000);
 assert(await page.evaluate(()=>campusTest.get().night&&campusTest.get().level===2),'snow and light');
 await photo('dusk',1100);
 await page.keyboard.press('l');await page.keyboard.press('n');await page.keyboard.press('n');await page.keyboard.press('b');
 await page.keyboard.press('v');assert(await page.evaluate(()=>campusTest.get().air>0),'aerial');
 await page.keyboard.press('v');assert(await page.evaluate(()=>!campusTest.get().air),'walk');
 await page.keyboard.press('t');await page.waitForTimeout(500);
 assert(await page.evaluate(()=>campusTest.get().auto),'autowalk');
 await page.keyboard.press('a');assert(await page.evaluate(()=>!campusTest.get().auto),'interrupt');
 await page.keyboard.press('h');
 await page.evaluate(()=>document.getElementById('toast').classList.remove('active'));
 for(const i of [18,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]){
    await page.evaluate(j=>campusTest.jump(j),i);
    await page.waitForFunction(()=>document.getElementById('veil').style.opacity==='0');
    assert(await page.evaluate(j=>document.getElementById('place').textContent===campusTest.spots[j][0],i),'location name #'+i);
    await photo('stop'+i,490);
 }
 await page.keyboard.press('h');await page.keyboard.press('1');
 await page.setViewportSize({width:390,height:844});await photo('mobile',850);
 await page.keyboard.press('m');await photo('mobilemap',500);
 console.log('Final',JSON.stringify(await page.evaluate(()=>campusTest.get())));
 console.log('Errors',errors.length,'Network',external.length);
 assert.equal(errors.length,0);assert.equal(external.length,0);
 assert.equal(report.intersections.length,0);assert(report.maxRise>2);
 assert(report.stations.every(r=>r.at(-1)===0));
 assert(report.passages.every(r=>r.at(-1)<.05));
 console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
