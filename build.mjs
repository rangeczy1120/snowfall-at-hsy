import {build} from 'esbuild';
import fs from 'node:fs';
const output=await build({
 entryPoints:['src/main.js'],minify:true,bundle:true,write:false,format:'iife',
 target:['chrome105','safari16'],loader:{'.webp':'dataurl'},legalComments:'inline',charset:'utf8'
});
const licenses=fs.readFileSync('node_modules/three/LICENSE','utf8');
const source=output.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const page=fs.readFileSync('src/page.html','utf8')
 .replace('/*STYLE*/',()=>fs.readFileSync('src/style.css','utf8'))
 .replace('/*SCRIPT*/',()=> '/* Three.js\n'+licenses+'*/\n'+source);
fs.writeFileSync('雪落华师一.html',page);
console.log('雪落华师一.html · '+Math.round(Buffer.byteLength(page)/1024)+' KiB');
