const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
(async()=>{
  const exe=process.env.BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser=await chromium.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({offline:true,viewport:{width:1600,height:900}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|INVALID_OPERATION/.test(m.text()))errors.push(m.text())});
    p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
    const file=pathToFileURL(path.resolve('雪落华师一.html')).href;
    const dir='work/dusk-check/live';
    fs.mkdirSync(dir,{recursive:true});
    const still=async name=>p.screenshot({path:dir+'/'+name+'.jpg',quality:96});
    await p.goto(file+'#sunset');
    await p.waitForFunction(()=>window.walkReady&&document.body.classList.contains('dusk'));
    assert.equal(await p.locator('#place').textContent(),'晚霞观景');
    await p.waitForTimeout(2400);
    await still('entry');
    const sample=async()=>p.evaluate(()=>new Promise(resolve=>{
      const start=performance.now();
      let count=0;
      const next=now=>{
        if(now-start<3200){count++;requestAnimationFrame(next)}
        else{
          const canvas=document.getElementById('view');
          resolve({fps:Math.round(1000*count/(now-start)),resolution:[canvas.width,canvas.height],error:canvas.getContext('webgl2').getError()});
        }
      };
      requestAnimationFrame(next);
    }));
    console.log('Direct sunset link',await sample());
    await p.keyboard.press('l');
    await p.keyboard.press('1');
    await p.waitForTimeout(2100);
    assert(!await p.evaluate(()=>document.body.classList.contains('dusk')));
    console.log('Day',await sample());
    await p.keyboard.press('m');await still('map');
    await p.click('#more .sunsetStop');
    await p.waitForTimeout(2550);
    assert(await p.evaluate(()=>document.body.classList.contains('dusk')));
    assert.equal(await p.locator('#place').textContent(),'晚霞观景');
    await still('spot');
    await p.keyboard.press('m');await p.click('#more .sunsetStop');await p.waitForTimeout(700);
    assert(await p.evaluate(()=>document.body.classList.contains('dusk')));
    await p.keyboard.press('3');await p.keyboard.press('h');
    await p.waitForTimeout(1200);
    await still('square');
    await p.keyboard.press('h');await p.setViewportSize({width:390,height:844});
    await p.click('#atlas');await p.click('#more .sunsetStop');
    await p.waitForTimeout(1250);await still('mobile');
    await p.setViewportSize({width:1366,height:768});
    await p.keyboard.press('1');await p.waitForTimeout(1100);await still('gate');
    assert.deepEqual(errors,[]);
    console.log('PASS offline sunset, day, repeated map jump, viewport resize and shortcuts.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
