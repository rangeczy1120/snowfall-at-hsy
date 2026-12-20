import * as T from 'three';
import {weather} from './winter.js';

export function makeKit(scene, renderer) {
  let seed=19500901;
  const rand=()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const climate=weather(scene,renderer,rand);
  const {shade,paint}=climate;
  const callbacks=[], floors=[], walls=[], grid=new Map();
  const kit={scene,rand,climate,shade,walls,tick:f=>callbacks.push(f),floor:f=>floors.push(f)};
  const paints={ solid:paint('solid',0xffffff),glass:paint('glass',0x587c91),lit:paint('lit',0xf1bd77),
    brick:paint('brick',0xb75b3c),snow:paint('snow',0xf0f5fa),ice:paint('ice',0xc7dfeb),
    ground:paint('ground',0xf5ffff),paving:paint('paving',0xb9afa5),rock:paint('rock',0x7e8895),
    track:paint('track',0xffffff)};
  const cache=new Map(), colors=new Map(), white=new T.Color(0xffffff), mx=new T.Matrix4();
  const mat=c=>{
    if(c?.isMaterial) return c;
    if(paints[c]) return paints[c];
    if(!cache.has(c)) cache.set(c,new T.MeshLambertMaterial({color:c}));
    return cache.get(c);
  };
  const groups=new Map(),geoms=new Map();
  geoms.set('box',new T.BoxGeometry(1,1,1));
  geoms.set('sphere',new T.IcosahedronGeometry(1,1));
  const lump=new T.IcosahedronGeometry(1,1), lp=lump.attributes.position;
  for(let i=0;i<lp.count;i++){
    let x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),k=.91+.146*Math.sin(53*x+z*43+y*63.77);
    lp.setXYZ(i,x*k,y*k,z*k);
  }
  lump.computeVertexNormals();geoms.set('lump',lump);
  const v=new T.Vector3(), u=new T.Vector3(0,1,0), rot=new T.Quaternion(), sc=new T.Vector3(), eu=new T.Euler();
  function place(geo,x,y,z,w,h,d,color,ry=0,rx=0,rz=0,q=null) {
    if(!Number.isFinite(x+y+z+w+h+d+ry+rx+rz))throw Error('Invalid '+geo+' at '+[x,y,z,w,h,d]);
    if(!w||!d||!h)return;
    let m=paints.solid, tint=white;
    if(color?.isMaterial) m=color;
    else if(paints[color]) m=paints[color];
    else {
      if(!colors.has(color)) colors.set(color,new T.Color(color));
      tint=colors.get(color);
    }
    const cell=(geo==='box'&&m===paints.solid||geo==='lump'||geo==='sphere')?55:118;
    const id=geo+' '+m.id+' '+Math.floor((x+cell/2)/cell)+' '+Math.floor((z+cell/2)/cell);
    if(!groups.has(id)) groups.set(id,{geo,m,transforms:[],tints:[]});
    const batch=groups.get(id);
    mx.compose(v.set(x,y,z),q || rot.setFromEuler(eu.set(rx,ry,rz)),sc.set(Math.abs(w),Math.abs(h),Math.abs(d)));
    mx.toArray(batch.transforms,batch.transforms.length);tint.toArray(batch.tints,batch.tints.length);
  }
  function box(x,y,z,w,h,d,c,ry,rx,rz){place('box',x,y,z,w,h,d,c,ry,rx,rz)}
  function ball(x,y,z,w,h,d,c){place('sphere',x,y,z,w,h,d,c)}
  function cyl(x,y,z,rt,rb,h,c,n=16,ry=0){
    const r=Math.max(rt,rb);if(!r)return;
    const a=Math.round(rt/r*100)/100,b=Math.round(rb/r*100)/100;
    const name='c'+a+','+b+','+n;
    if(!geoms.has(name)) geoms.set(name,new T.CylinderGeometry(a,b,1,n));
    place(name,x,y,z,r,h,r,c,ry);
  }
  const dir=new T.Vector3();
  function beam(x,y,z,X,Y,Z,w,d,c) {
    dir.set(X-x,Y-y,Z-z);const length=dir.length();if(length<1e-6)return;
    place('box',(x+X)/2,(y+Y)/2,(z+Z)/2,w,length,d,c,0,0,0,rot.setFromUnitVectors(u,dir.normalize()));
  }
  function wall(x,z,w,d,ry=0) {
    const a={x,z,w:w/2,d:d/2,s:Math.sin(ry),c:Math.cos(ry)};
    const dx=Math.abs(a.c*a.w)+Math.abs(a.s*a.d)+1,dz=Math.abs(a.c*a.d)+Math.abs(a.s*a.w)+1;
    walls.push(a);
    for(let i=Math.floor((x-dx)/12);i<=Math.floor((x+dx)/12);i++)
      for(let j=Math.floor((z-dz)/12);j<=Math.floor((z+dz)/12);j++){
        const key=i*1000+j;
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(a);
      }
    shade(x,z,w,d,ry,.32);
  }
  function constrain(p,r=.342) {
    const list=grid.get(Math.floor(p.x/12)*1000+Math.floor(p.z/12));
    if(!list)return;
    for(let pass=0;pass<2;pass++)for(const a of list) {
      const dx=p.x-a.x,dz=p.z-a.z, u=dx*a.c-dz*a.s,v=dx*a.s+dz*a.c;
      const m=a.w+r-Math.abs(u),n=a.d+r-Math.abs(v);
      if(m<=0||n<=0)continue;
      const du=m<n?(u<0?-m:m):0,dv=m<n?0:(v<0?-n:n);
      p.x+=du*a.c+dv*a.s;p.z+=dv*a.c-du*a.s;
    }
  }
  function height(x,z){
    let top=0;
    for(const f of floors){const y=f(x,z);if(y>top)top=y}
    return top;
  }
  const signs=new Map();
  function sign(text,x,y,z,w,h,fg,bg,ry=0,font='bold 80px "KaiTi",serif') {
    const key=[text,w,h,fg,bg,font].join('|');
    if(!signs.has(key)){
      const cv=document.createElement('canvas');cv.width=Math.min(2048,Math.max(128,Math.ceil(w/h*196)));cv.height=224;
      const ctx=cv.getContext('2d');
      if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height)}
      ctx.font=font;ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=fg;
      const size=parseFloat(font.match(/([0-9.]+)px/)?.[1]||80);
      const scale=Math.min(cv.height*.9/size,cv.width*.97/ctx.measureText(text).width);
      ctx.translate(cv.width/2,cv.height*.52);ctx.scale(scale,scale);
      ctx.shadowColor='rgba(38,26,19,.46)';ctx.shadowBlur=2;ctx.shadowOffsetY=1.8;
      ctx.fillText(text,0,0);
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      signs.set(key,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.04,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
    }
    const s=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(key));
    s.position.set(x,y,z);s.rotation.y=ry;s.name=text;s.renderOrder=4;scene.add(s);
  }
  const bark=[0x544940,0x544134,0x493c35,0x645849],green=[0x354e44,0x435950,0x39524b,0x2a4844,0x394e3a];
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  // Leaf sprays are crossed in space. Their crown follows the terminal branches.
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const g=cv.getContext('2d');g.lineCap='round';
  for(let i=0;i<43;i++){
    const a=rand()*6.283,r=40+rand()*70,ex=128+r*Math.sin(a),ey=128+r*Math.cos(a);
    g.lineWidth=1.5;g.strokeStyle='#393530';g.beginPath();g.moveTo(128,146);g.lineTo(ex,ey);g.stroke();
    for(let j=0;j<67;j++){
      let p=rand()**.55,cx=128+(ex-128)*p+(rand()-.5)*45, cy=135+(ey-135)*p+(rand()-.5)*33;
      g.fillStyle=rand()<.42-cy/830?pick(['#f3f8ff','#d1e4ec','#b8cad8']):pick(['#4a6053','#688075','#324940','#4b6458']);
      g.beginPath();g.ellipse(cx,cy,rand()*7+1,rand()*2.3+1,a+rand()*3,0,Math.PI*2);g.fill();
    }
  }
  const leaves=new T.CanvasTexture(cv);leaves.colorSpace=T.SRGBColorSpace;
  const leafMat=new T.MeshLambertMaterial({map:leaves,alphaTest:.43,side:T.DoubleSide});
  geoms.set('spray',new T.PlaneGeometry(1,1));
  function tree(x,z,h=9,type='broad') {
    const r=h*.023,wood=pick(bark),a0=rand()*6.28;
    const distant=Math.abs(x)>131||z<-182||z>163;
    wall(x,z,2*r,2*r);shade(x,z,h*.42,h*.42,0,.26);
    cyl(x,h*.27,z,r*.57,r*1.05,h*.54,wood,8);
    cyl(x,.56,z,r*.95+.014,r*1.05+.012,1.12,0xd5d7cf,8);
    if(type==='pine'){
      for(let i=0;i<6;i++){
        const base=.16+i*.121,w=(.247-.031*i)*h;
        cyl(x,(base+.14)*h,z,.02,w,h*.28,pick(green),9,a0+i);
        cyl(x,(base+.183)*h,z,.02,w*.9,h*.257,'snow',9,a0+i);
      }
      return;
    }
    const count=type==='bare'?7:distant?4:6;
    for(let i=0;i<count;i++){
      const a=a0+i*2.4,p=.4+rand()*.36;
      const reach=h*(.15+rand()*.16)*(i===0?.18:1);
      const X=x+Math.cos(a)*reach,Z=z+Math.sin(a)*reach,Y=h*(.57+i*.046+rand()*.11);
      const x1=x+(X-x)*p,z1=z+(Z-z)*p, y1=h*.49+i*.019*h;
      beam(x,h*(.29+i*.023),z,x1,y1,z1,r*.91,r*.91,wood);
      beam(x1,y1,z1,X,Y,Z,r*.53,r*.53,wood);
      if(type==='bare'){
        const branch=(px,py,pz,theta,l,depth)=>{
          const ex=px+Math.cos(theta)*l,ez=pz+Math.sin(theta)*l,ey=py+l*(.64+rand()*1.21);
          const d=.009+depth*.011;
          beam(px,py,pz,ex,ey,ez,d,d,wood);
          if(depth===2)beam(px,py+d*.58,pz,ex,ey+d*.58,ez,d*.9,d*.38,'snow');
          if(depth>0)for(const s of [-1,1])branch(ex,ey,ez,theta+s*(.4+rand()*1.32),l*.63,depth-1);
        };
        branch(x1,y1,z1,a+1.3,h*.128,distant?1:2);branch(X,Y,Z,a,h*.083,distant?1:2);
        continue;
      }
      const w=h*(.18+rand()*.073);
      place('lump',X,Y,Z,w*.92,w*.73,w*.91,pick(green),a);
      place('lump',X,Y+w*.38,Z,w*.914,w*.638,w*.933,'snow',a);
      if(!distant){
        for(let j=0;j<5;j++){
          const theta=a+j*1.25664;
          place('spray',X+.71*w*Math.sin(theta),Y,Z+.71*w*Math.cos(theta),
            2.15*w,1.99*w,1,leafMat,theta,.23*Math.sin(theta),.24*Math.cos(theta));
        }
        place('spray',X,Y-w*.58,Z,2.07*w,2.17*w,1,leafMat,a,1.4);
      }
    }
  }
  function shrub(x,z,w=1,h=1,d=1){
    place('lump',x,h*.45,z,w*.61,h*.57,d*.61,pick(green));
    ball(x,h*.76,z,w*.505,h*.305,d*.515,'snow');
    if(Math.abs(x)<100&&Math.abs(z)<100){
      for(let i=0;i<4;i++){
        const a=i*1.570796;
        place('spray',x+Math.sin(a)*w*.4,h*.5,z+Math.cos(a)*d*.4,
          (i%2?d:w)*1.13,h,1,leafMat,a,.09);
      }
    }
    shade(x,z,w*.85,d*.85,0,.22);
  }
  const lampMat=new T.MeshBasicMaterial({color:0xffedc6});
  function lamp(x,z,h=4){
    climate.lightPool(x,z,h*1.3);
    cyl(x,h*.45,z,.055,.095,h*.9,0x4d5358,10);
    cyl(x,.19,z,.134,.187,.38,0x444851,10);
    cyl(x,h-.27,z,.15,.12,.55,lampMat,10);
    cyl(x,h+.02,z,.105,.225,.11,0x515660,10);
    cyl(x,h+.09,z,.04,.22,.11,'snow',10);
    for(let j=0;j<5;j++)cyl(x+.144*Math.sin(1.257*j),h-.27,z+.144*Math.cos(1.257*j),.014,.014,.55,0x424448,5);
  }
  function finish() {
    for(const item of groups.values()){
      let {geo,m,transforms,tints}=item;
      const mesh=new T.InstancedMesh(geoms.get(geo),m,transforms.length/16);
      mesh.instanceMatrix.array.set(transforms);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3);
      mesh.name='campus · '+geo;mesh.computeBoundingSphere();scene.add(mesh);
    }
    groups.clear();
    scene.traverse(o=>{
      if(!o.isMesh||o.material.isShaderMaterial||o.material.transparent)return;
      o.receiveShadow=true;
      if(!o.userData.moving && ![paints.ground,paints.paving,paints.rock,paints.ice,paints.track].includes(o.material))o.castShadow=true;
      if(!o.userData.moving&&!o.isSkinnedMesh){o.updateMatrix();o.matrixAutoUpdate=false}
    });
  }
  return Object.assign(kit,{mat,box,ball,beam,cyl,sign,tree,shrub,lamp,wall,height,constrain,finish,callbacks,paints});
}
