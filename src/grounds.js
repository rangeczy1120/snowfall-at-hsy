import * as T from 'three';
const {PI,sin,cos,sqrt,abs}=Math;
const tau=2*PI;
export function grounds(api){
 const {box,wall,scene,cyl,ball,beam,tree,shrub,lamp,sign,rand,mat,paints,shade}=api;
 const sides=[-1,1];
 function slab(x,z,w,d,top,c,ry=0){box(x,top-.087,z,w,.174,d,c,ry)}
 function tile(points,c,y){
   const poly=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
   const geo=new T.ShapeGeometry(poly);geo.rotateX(-PI/2);geo.translate(0,y,0);
   const mesh=new T.Mesh(geo,mat(c));scene.add(mesh);return mesh;
 }
 function strip(x,z,r,w,y,a,b,c,n=60){
   const points=[];
   for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;points.push([x+(r+w/2)*sin(t),z-(r+w/2)*cos(t)])}
   for(let i=n;i>=0;i--){const t=a+(b-a)*i/n;points.push([x+(r-w/2)*sin(t),z-(r-w/2)*cos(t)])}
   tile(points,c,y);
 }
 function line(x,z,X,Z,w,h,c,base=0,solid=false){
   const a=Math.atan2(z-Z,X-x), l=Math.hypot(x-X,z-Z);
   box((x+X)/2,base+h/2,(z+Z)/2,l+.016,h,w,c,a);
   if(solid)wall((x+X)/2,(z+Z)/2,l,w,a);
 }
 function arcWall(x,z,r,w,h,a,b,c,n=20,block=true,cap=true){
   for(let i=0;i<n;i++){
     const t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;
     const p=[x+r*sin(t),z-r*cos(t),x+r*sin(u),z-r*cos(u)];
     line(...p,w,h,c,0,block);if(cap)line(...p,w+.016,.054,'snow',h);
   }
 }
 function pond(pts,y=.044){
   const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),true);
   const p=curve.getSpacedPoints(74);
   tile(p.map(v=>[v.x,v.z]),'ice',y);
   for(let i=0;i<p.length-1;i++){
     const a=p[i],b=p[i+1];
     line(a.x,a.z,b.x,b.z,.33,.23,0x836f66,0,true);
     line(a.x,a.z,b.x,b.z,.38,.084,'snow',.23);
     if(rand()<.36)ball(a.x,.19,a.z,.53,.17,.51,'snow');
   }
 }
 slab(55,-35,1250,1150,0,'ground');
 slab(0,-69,231,99,.022,'paving');
 slab(0,-2,80,53,.025,'paving');
 slab(0,67,31,66,.024,'paving');
 slab(0,119,66,54,.02,'paving');
 slab(0,152,446,17,.026,'rock');
 slab(0,31,37,20,.017,'paving');
 strip(0,-85,118,10,.038,PI/2,PI*1.5,'rock',128);
 for(const d of [-4.55,4.55])strip(0,-85,118+d,.29,.048,PI/2,PI*1.5,0xd1cdcc,128);
 for(const s of sides) {
   // Two pools flank the fan-shaped terrace and the central forecourt.
   pond([[33,-10],[40,-5],[55,-3],[66,-8],[78,-9],[85,-5],[73,2],[59,10],[43,16],[31,15],[34,3]].map(([x,z])=>[x*s,z]));
   for(let i=0;i<7;i++){
     const x=42+i*7, z=-9.6-abs(x-51)*.12;
     if(i%2===0)tree(s*x,z,6.2+rand()*2.2,i===4?'bare':'broad');
     shrub(s*(x+2),z+1.2,3,1.25,2.6);
   }
   for(let i=0;i<8;i++)shrub(s*(39+i*5.85),-18.9,5.6,1.23,2.1);
   tree(31*s,-10.2,9.2,'broad');
   tree(34.1*s,-8.9,6.9,'broad');
   slab(123*s,-91,12,52,.029,'rock');
   for(let i=0;i<15;i++){
     const a=.265+i*.091;
     const x=sin(a)*126,z=-85+cos(a)*126;
     tree(x*s,z,6.15+3.45*rand(),i%5===3?'pine':i%3?'bare':'broad');
     if(i%2===0)lamp((x-1.5)*s,z+1,4.9);
   }
   for(let i=0;i<7;i++)tree((19+rand()*5)*s,46+i*7.8,7+rand()*3,i%3===2?'pine':i%2?'bare':'broad');
   for(let i=0;i<9;i++)tree((39+10*i)*s,121+rand()*6,7+rand()*4,i%3?'bare':'broad');
   for(let i=0;i<6;i++){
     const x=s*(33+i*16.6);
     lamp(x,135.2,5.1);tree(x,131,8+rand()*2.5,i%2===1?'pine':'bare');
   }
   // Perimeter fence beside the gatehouses.
   slab(86*s,133,115,.58,.64,0x9c6551);
   wall(86*s,133,115,.58);
   box(86*s,.684,133,115,.085,.62,'snow');
   for(let j=0;j<29;j++){
     const x=s*(29+j*4);
     box(x,1.12,133,.64,2.27,.7,'brick');
     box(x,2.34,133,.78,.18,.83,'snow');
     for(let i=1;i<13;i++) box(x+i*.302*s,1.33,133,.041,1.3,.047,0x48555c);
   }
   for(let y of [.82,1.74,1.94])box(86*s,y,133,115,.055,.074,0x354453);
   for(let i=0;i<7;i++){
     const t=(i<3?.411+i*.09:.933+(i-3)*.091)*s;
     arcWall(0,3,27.7,2.2,.46,t-.04,t+.04,0xad9179,3);
     shrub(27.7*sin(t),3-27.7*cos(t),2.8,1.1+rand()*.34,2.5);
   }
   arcWall(0,3,30.65,1.6,.45,.98*s,1.895*s,0xad9179,15);
   for(let j=0;j<8;j++){
     const t=(1.03+j*.113)*s;
     shrub(30.65*sin(t),3-30.65*cos(t),2.41,.86,2.41);
   }
   for(const a of [.942,1.44,1.88])lamp(s*28*sin(a),3-28*cos(a),4.76);
   // Red courtyard lanterns with a cluster of small frosted globes.
   for(const [x,z] of [[29,-50],[34,-70],[37,-90]]){
     const xx=x*s;
     wall(xx,z,.55,.55);
     cyl(xx,.25,z,.22,.31,.51,0x932321,8);
     for(let j=0;j<5;j++){
       const a=j*tau/5, dx=sin(a),dz=cos(a);
       cyl(xx+.128*dx,3.19,z+.128*dz,.06,.073,6.25,0xc52321,7);
       beam(xx+.12*dx,5.94,z+.12*dz,xx+.65*dx,6.74,z+.65*dz,.075,.075,0xb01e1f);
       cyl(xx+.55*dx,6.68,z+.55*dz,.122,.085,.66,0xd52a27,9);
       ball(xx+.55*dx,7.06,z+.55*dz,.152,.179,.152,0xffdd9b);
     }
     for(const h of [.8,5.95,6.66,6.84])cyl(xx,h,z,h>6.5?.67:.213,h>6.5?.67:.213,.072,h>6.5?0xbf2429:0xf0bc56,16);
     ball(xx,7.19,z,.23,.25,.23,'snow');
   }
   for(let i=0;i<4;i++){
     const x=s*(42.8+i*4.4),z=-85.5+rand()*7;
     tree(x,z,6.75+rand()*2,'bare');
     for(const a of [0,2.1,4.2])beam(x,2.42,z,x+sin(a),0,z+cos(a),.061,.061,0x987059);
   }
 }
 strip(0,3,24,.96,.045,-1.96,1.96,0x7c8894);
 strip(0,3,16.35,.36,.044,-1.72,1.72,0x9c6a61);
 for(const s of sides)for(let j=0;j<4;j++){
   const a=(.44+j*.41)*s;
   strip(0,3,20.3,7.2,.047,a-.008,a+.008,0xb09285,3);
 }
 // The inlaid circles in the paving sit behind the calligraphic monument.
 for(const x of [-7.2,0,7.2]){
   const r=x?2.73:3.23,z=x?-9.1:-10.85;
   for(const k of [1,.86,.58,.17])strip(x,z,r*k,k===.86?.36:.18,.051,0,tau,0x9c7369,44);
 }
 for(let i=0;i<6;i++){
   const r=25.2+i*.55;
   strip(0,3,r,.543,.054+.058*Math.min(i,5-i),-.345,.345,i%2?0xd5c9b9:'paving',32);
 }
 api.floor((x,z)=>abs(x)<9&&z<-21&&z>-26?.172*Math.max(0,1-abs(z+23.5)/2.5):0);
 // Sports courts along the southern avenue.
 function court(x,z){
   // Thin red and mineral blue paint under snow.
   const floor=paints.track;const base=new T.Mesh(new T.PlaneGeometry(15.6,29),floor);
   const attr=new T.InstancedMesh(base.geometry,floor,1);
   attr.setMatrixAt(0,new T.Matrix4().makeRotationX(-PI/2).setPosition(x,.024,z));attr.setColorAt(0,new T.Color(0x995854));scene.add(attr);
   for(const s of sides){
     slab(x+s*7.3,z,.089,28,.035,0xe5ebee);
     slab(x,z+s*13.85,14.61,.097,.036,0xe5ebee);
     const b=z+s*12.88;
     strip(x,b,6.51,.09,.038,s<0?PI/2:-PI/2,s<0?1.5*PI:PI/2,0xe6ebef,32);
     box(x,1.69,z+s*14.1,.21,3.38,.19,0x246553);wall(x,z+s*14.1,.29,.28);
     beam(x,2.04,z+s*14.1,x,3.34,b,.13,.16,0x246553);
     box(x,3.42,b,1.81,1.05,.08,0xc6dce1);
     box(x,3.976,b,1.85,.065,.15,'snow');
     box(x,3.07,b-s*.245,.48,.036,.45,0xa44220);
     cyl(x,2.903,b-s*.25,.21,.136,.28,0xe5ebef,10);
   }
   slab(x,z,14.6,.099,.036,0xdfe6e9);strip(x,z,1.8,.087,.036,0,tau,0xdfe6e9,32);
 }
 for(const s of sides){
   for(const x of [55,72,89])for(const z of [66,97])court(s*x,z);
   for(let i=0;i<12;i++){
     const x=s*(29+i*6.6);
     tree(x,115,7+rand()*2.45,i%2?'bare':'broad');
   }
 }
 // Lakeside garden to the west. Snowy coping, timber pergola and a white arch bridge.
 pond([[-106,-8],[-144,4],[-165,-5],[-164,-28],[-178,-43],[-149,-51],[-132,-38],[-114,-20]]);
 pond([[-144,-59],[-166,-56],[-170,-79],[-160,-107],[-151,-135],[-148,-165],[-139,-179],[-116,-178],[-124,-153],[-138,-122],[-143,-98],[-134,-81]]);
 slab(-140,-54,66,5,.032,'paving');
 for(let i=0;i<=14;i++){
   const z=-84, x=-153+(i-7)*2,y=.15+2.31*(1-((i-7)/7)**2);
   box(x,y/2,z,2.04,y,4.7,0xc9c5b8);box(x,y,z,2.09,.11,4.78,'snow');
   for(const s of sides){
     box(x,y+.61,z+2.23*s,.218,1.21,.25,0xf1ecdf);
     ball(x,y+1.26,z+2.23*s,.179,.188,.179,'snow');
     if(i>0)for(const h of [.43,.92])beam(x-2,h+.15+2.31*(1-((i-8)/7)**2),z+s*2.23,x,h+y,z+s*2.23,.152,.149,0xede6d7);
   }
 }
 api.floor((x,z)=>abs(z+84)<2.4&&abs(x+153)<15?.19+2.31*(1-((x+153)/14)**2):0);
 for(const x of [-137,-132,-127])for(const z of [-69,-64]){
   box(x,1.825,z,.33,3.65,.33,0x9a572c);wall(x,z,.36,.36);
   box(x,.4,z,.52,.82,.52,0x94765d);
 }
 for(const z of [-69,-64])box(-132,3.61,z,11.64,.34,.36,0xba6d39);
 for(let i=-8;i<=8;i++)for(const s of sides){
   const x=-132+i*.72;
   beam(x,4.76,-66.5,x,3.52,-66.5+s*3.06,.32,.26,0xb36c36);
   beam(x,4.865,-66.5,x,3.63,-66.5+s*3.06,.33,.09,'snow');
 }
 for(let j=0;j<24;j++){
   const x=-181+rand()*7,z=-211+j*9.7;
   tree(x,z,8+rand()*4,j%3?'bare':'pine');
   if(j%3===0)lamp(x+6,z);
 }
 for(let j=0;j<11;j++){
   tree(-112-rand()*7,-124-j*8.8,6+rand()*4,j%3?'pine':'bare');
 }
 // Stone walk between the courtyard and the athletics stand.
 slab(145,-68,42,135,.024,'paving');
 slab(158,1,75,11,.031,'rock');slab(161,1,.26,11,.038,0xe5ded3);
 slab(224,5,16,212,.029,'rock');slab(224,5,.18,212,.034,0xe5ded3);
 for(let i=0;i<12;i++){
    tree(134,-4-i*9,7.3+rand()*3.5,i%3===0?'bare':'broad');
    if(i%2===0)lamp(130,-6-i*9);
 }
 function residence(x,z,w,d,floors,red=false){
   const h=floors*3.6;
   box(x,h/2,z,w,h,d,red?'brick':0xd1d4d7);wall(x,z,w,d);
   box(x,h+.14,z,w+.47,.28,d+.47,'snow');
   for(const s of sides)for(let j=0;j<floors;j++){
     const y=2+j*3.6;
     for(let i=-w/2+2.4;i<w/2-1;i+=3.9){
       box(x+i,y,z+s*(d/2+.04),1.91,1.91,.13,rand()<.09?'lit':'glass');
       box(x+i,y,z+s*(d/2+.13),.085,1.93,.085,0xb8c3c6);
     }
     box(x,y+1.45,z+s*d/2,w+.4,.17,.75,'snow');
   }
 }
 for(let i=0;i<3;i++){
   let x=230+i*59, z=134+i*6;
   residence(x,z,48,11,6);residence(x,z-34,48,12,6);
   residence(x+19,z-17,10,24,6);
   for(let j=0;j<7;j++)tree(x-26+j*7,z-44,8,i%2?'broad':'bare');
 }
 residence(296,2,56,42,3,true);
 for(let j=0;j<11;j++){
   box(267.86,5.7,2+(j-5)*3.6,.19,6.75,2.8,'glass');
   box(267.76,5.6,2+(j-5)*3.6,.13,.13,2.81,0xdbd5cc);
 }
 sign('饮 食 中 心',267.65,9.7,2,13,1.65,'#f5c84a',null,-PI/2);
 slab(252,0,39,72,.02,'paving');
 for(let j=0;j<9;j++)tree(241,-28+j*7,6+rand()*3,j%2?'bare':'broad');
 for(let j=-8;j<11;j++){
   const x=j*19;
   tree(x,166,7+rand()*4,j%3?'broad':'bare');
   if(j%2)lamp(x,161,6.4);
 }
 // Distant, stepped skyline around the school.
 const distantWindows=api.climate.paint('city',0x607384);
 for(let j=0;j<85;j++){
   const a=tau*j/85, r=265+rand()*79,x=52+sin(a)*r*1.26,z=-40+cos(a)*r;
   // A lower stretch of the skyline keeps the winter sunset visible
   // between the sculpture and the western classrooms.
   const angle=Math.abs(Math.atan2(z+15,15.5-x)-.4);
   const h=24+rand()*(12+40*Math.min(1,Math.max(0,(angle-.095)*5))),w=15+rand()*23;
   box(x,h*.5,z,w,h,19,[0x90959f,0x9d908a,0x99a6b2,0xb2a698][j%4]);
   box(x,h+1.2,z,w*.76,2.4,16,0x909ca1);
   for(let i=0;i<5;i++)box(x+w*(i-2)*.187,h*.5,z,w*.099,h-3,19.3,distantWindows);
   for(let i=0;i<h-3;i+=3.97)box(x,i+2,z,w+.37,.97,19.6,0xb7b8b9);
 }
 // Perimeter limits coincide with the outer sidewalks.
 wall(-192,-38,1,424);wall(362,-38,1,424);wall(85,-245,554,1);wall(85,163,554,1);
}
