const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild'),fs=require('fs');
(async()=>{
const js=buildSync({stdin:{contents:`import {stage} from './src/stage.js'; window.world=stage(document.querySelector('canvas'));window.draw=(x,y,z,a,p)=>{const w=world;w.camera.position.set(x,y,z);w.camera.rotation.set(p,a,0,'YXZ');w.render(.1);return w.renderer.info.render;};draw(0,1.7,154,0,.074);`,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-first-run','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--ignore-gpu-blocklist']});
try{
const p=await browser.newPage({viewport:{width:1152,height:648}});
p.on('console',msg=>console.log(msg.text().slice(0,2000)));p.on('pageerror',e=>console.error(e.stack));
await p.setContent('<body style="margin:0"><canvas style="width:100vw;height:100vh"></canvas></body>');await p.addScriptTag({content:js});
console.log(await p.evaluate(()=>[world.scene.children.length,world.api.walls.length,world.renderer.info.render]));
for (const [i,view] of Object.entries([[0,1.69,154,0,.065],[0,1.7,23,0,.106],[0,1.69,-26,0,.128],[10,62,32,.087,-.555],[6.25,1.69,75,0,.06],[62,1.7,-41,-.19,.39]])){
console.log(i,await p.evaluate(v=>draw(...v),view));
await p.waitForTimeout(100);await p.screenshot({path:'work/test'+i+'.jpg',quality:90});
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
