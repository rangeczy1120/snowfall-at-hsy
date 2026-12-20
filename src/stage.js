import * as T from 'three';
import {makeKit} from './kit.js';
import {teaching} from './teaching.js';
import {science} from './science.js';
import {entrance} from './entrance.js';
import {grounds} from './grounds.js';
import {sports} from './sports.js';
import {afterglow} from './afterglow.js';

export function stage(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.085,960);
 const api=makeKit(scene,renderer);
 entrance(api);teaching(api);science(api);grounds(api);sports(api);
 api.finish();
 const glow=afterglow(renderer,api.climate.eve);
 renderer.info.autoReset=false;
 camera.rotation.order='YXZ';
 let pixelRatio=1, t=0;
 function resize(f=1){
   pixelRatio=Math.min(devicePixelRatio,1.75,Math.sqrt(2850000/(innerWidth*innerHeight)))*f;
   renderer.setPixelRatio(pixelRatio);renderer.setSize(innerWidth,innerHeight,false);
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 }
 resize();
 function render(dt){
   t+=dt;
   api.climate.update(dt,canvas.height);for(const cb of api.callbacks)cb(t);
   renderer.info.reset();
   renderer.render(scene,camera);
   glow(camera);
 }
 return {api,camera,scene,renderer,resize,render};
}
