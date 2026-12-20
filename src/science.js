import * as THREE from 'three';

// The main facade is a circular arc, with its two tangents meeting the
// teaching-block bridges near (+/-70, -118). Local +z faces out of a wall.
export function science(api) {
  const { scene, box, cyl, ball, beam, wall, sign, tree, lamp, rand, floor, tick } = api;
  const { sin, cos, PI, sqrt } = Math;
  const sides = [-1,1], snow = 'snow', glass = 'glass', tile = 'brick';
  const alabaster = 0xe4e2da, steel = 0xa5b1b3, trim = 0xd4dbdc, joint = 0x445561;
  const dark = 0x293d47, granite = 0xafa69b, ashlar = 0xbebcb4, gold = '#ffcf67';
  const deck = 2.16, storey = 4.10, roof = deck + 6 * storey;
  const radius = 126, centerZ = -222.8;
  const pane = () => rand() < .15 ? 'lit' : (rand() < .68 ? glass : 0x526b77);

  function frame(x, z, a) {
    const s = sin(a), c = cos(a);
    const X = (u,v) => x + u*c + v*s;
    const Z = (u,v) => z + v*c - u*s;
    return {
      X, Z, a,
      b(u,y,v,w,h,d,m) { box(X(u,v),y,Z(u,v),w,h,d,m,a); },
      block(u,v,w,d) { wall(X(u,v),Z(u,v),w,d,a); },
      label(t,u,y,v,w,h,fg=gold,bg=null) { sign(t,X(u,v),y,Z(u,v),w,h,fg,bg,a); },
      rod(u,y,v,U,Y,V,r,m) { beam(X(u,v),y,Z(u,v),X(U,V),Y,Z(U,V),r,r,m); },
      post(u,y,v,r,h,m) { cyl(X(u,v),y,Z(u,v),r,r,h,m,12); },
      local(px,pz) { return [(px-x)*c-(pz-z)*s, (px-x)*s+(pz-z)*c]; }
    };
  }
  function radial(a,r=radius,x=0,z=centerZ) { return frame(x+r*sin(a),z+r*cos(a),a); }

  function hedge(x,y,z,w,d,h,leaf=0x435743) {
    ball(x,y+h*.45,z,w*.52,h*.55,d*.52,leaf);
    ball(x-.035*w,y+h*.76,z,w*.46,h*.33,d*.45,snow);
  }

  function steps(f, width, rise, run, n, rail=true) {
    const { b,rod } = f;
    const dy = rise/n, dz = run/n;
    for(let i=0;i<n;i++){
      const height = (n-i)*dy, z = (i+.5)*dz;
      b(0,height/2,z,width,height,dz+.002,granite);
      b(0,height-.015,z+dz*.44,width+.024,.032,dz*.21,alabaster);
      for(const s of sides) b(s*(width/2-.22),height+.03,z,.46,.064,dz+.009,snow);
    }
    if(rail) for(const s of sides) {
      const x=s*(width/2-.16);
      for(let i=0;i<=5;i++) {
        const v = (i+.15)/5.3;
        f.post(x,rise*(1-v)+.43,run*v,.042,1.05,steel);
      }
      for(const y of [.45,1]) rod(x,y+rise,0,x,y,run,.075,steel);
    }
    floor((x,z)=>{
      const [u,v] = f.local(x,z);
      if(Math.abs(u)<=width/2+.04 && v>=-.08 && v<=run) return rise*(1-v/run);
    });
  }

  // Recessed classroom windows, with a dark soffit and a light dusting on the sill.
  function windowBay(f, x,y,z,w,h,lights=true) {
    const { b } = f;
    b(x,y,z-.055,w,h,.09,lights ? pane() : glass);
    b(x,y+h/2-.07,z+.06,w,.135,.26,dark);
    b(x,y-h/2+.035,z+.22,w,.07,.57,trim);
    b(x,y-h/2+.082,z+.445,w-.05,.03,.17,snow);
    b(x,y+h*.22,z+.024,w,.065,.055,joint);
    b(x,y,z+.036,.082,h,.056,joint);
    for(const s of sides) b(x+s*w*.306,y,z+.035,.055,h,.05,joint);
  }

  // The science centre has four storeys of brick, two screened storeys,
  // and a crown of uncovered steel ribs. Its rear follows a tighter radius.
  function scienceWings() {
    const start=Math.asin(20.4/radius), end=Math.asin(77.5/radius);
    const count=12, pitch=(end-start)/count;
    const r = radius*cos(pitch/2), width=2*radius*sin(pitch/2);
    const rearR=r-18.65, rearW=2*rearR*Math.tan(pitch/2);
    for(const s of sides) {
      for(let j=0;j<count;j++) {
        const angle=s*(start+(j+.5)*pitch);
        const f=radial(angle,r), { b,block }=f;
        const back=radial(angle+PI, -rearR);
        block(0,-9.35,width-.15,18.85);
        b(0,roof/2-.22,-9.55,width-.12,roof-.44,17.89,0x875043);
        b(0,deck*.5,-.1,width+.02,deck,.93,0x817a70);
        b(0,deck+.22,-.175,width+.012,.48,.61,tile);

        for(let k=0;k<4;k++){
          const y=deck+storey*k, pier=k===0?.74:1.24, w=width-pier;
          b(0,y+.475,-.185,width+.012,.95,.61,tile);
          b(0,y+3.736,-.185,width+.012,.73,.61,tile);
          for(const u of sides) b(u*(width*.5-pier*.25),y+2.16,-.185,pier*.5+.009,2.436,.61,tile);
          windowBay(f,0,y+2.16,-.42,w+.01,2.44);
          if(j%3===1 && k===1){
            b(w*.31,y+1.32,-.13,.83,.57,.45,0xd7d6c7);
            b(w*.31,y+1.32,.11,.71,.44,.04,0x838d90);
          }
        }
        // Sun screens are set back from the white exposed concrete grid.
        for(let k=4;k<6;k++){
          const y=deck+k*storey;
          b(0,y+2,-.345,width-.09,storey,.14,0x485158);
          for(let e=0;e<7;e++) b(0,y+.58+e*.48,-.102,width-.08,.105,.26,0x808588);
          for(const u of [-.33,0,.33]) b(width*u,y+2,-.16,.07,storey,.18,steel);
          b(0,y+.105,.025,width+.05,.31,.58,alabaster);
          b(0,y+.29,.23,width,.058,.28,snow);
          b(width*.5,y+2.06,0,.26,storey,.49,alabaster);
        }
        const { b:B }=back;
        B(0,roof/2-.24,-.2,rearW+.025,roof-.48,.36,tile);
        for(let k=0;k<6;k++){
          const y=deck+k*storey;
          B(0,y+2.16,.045,rearW-.72,2.23,.13,pane());
          B(0,y+2.16,.15,.11,2.23,.08,trim);
          B(0,y+2.68,.143,rearW-.72,.095,.09,trim);
          B(0,y+.22,.08,rearW+.02,.19,.27,alabaster);
        }
        b(0,roof-.18,-9.16,width+.1,.42,19.27,alabaster);
        b(0,roof+.09,-9.16,width+.15,.18,19.36,snow);
        for(const offset of [-16,-4,2.85]) {
          b(0,roof+3.35,offset,width*(1+offset/r)+.09,.18,.19,steel);
          b(0,roof+3.466,offset,width*(1+offset/r)+.09,.067,.186,snow);
        }
        for(const u of [-.25,.25]){
          const spoke=radial(angle+u*pitch);
          spoke.b(0,roof+3.35,-6.54,.175,.205,18.95,alabaster);
          spoke.b(0,roof+3.5,-6.54,.165,.093,18.95,snow);
        }
        b(width*.5,roof+1.75,-.05,.25,3.29,.28,trim);
        b(width*.5,roof+1.75,-15.55,.23,3.28,.23,steel);
        if(j===count-1) {
          b(s*(width*.5-.025),roof*.50,-9.29,.22,roof,18.84,tile);
          b(s*width*.5,roof*.50,-.25,.35,roof,.59,alabaster);
        }

        // Low terraced planting beds at the foot of each curved wing.
        if(j<count-1) {
          b(0,.36,3.22,width*1.058,.72,6.3,ashlar);
          b(0,.763,3.22,width*1.059,.115,6.32,snow);
          b(0,1.05,1.91,width*1.034,.68,3.59,0x525849);
          b(0,1.43,1.91,width*1.035,.10,3.58,snow);
          block(0,3.22,width*1.04,6.3);
          for(const i of [-1,1]) {
            hedge(f.X(i*width*.26,2.1),1.41,f.Z(i*width*.26,2.1),3.06,2.5,.91,j%2?0x41483d:0x533e44);
          }
          hedge(f.X(0,4.61),.81,f.Z(0,4.61),5.0,1.61,.69,j%2?0x513f46:0x54583c);
        }
      }
    }
  }

  function atrium() {
    const front=-98.55, rear=-117.1, middle=(front+rear)/2, d=front-rear, w=18.4;
    box(0,deck/2,middle,w,deck,d,ashlar);
    box(0,deck-.04,middle,w,.08,d,alabaster);
    for(let i=-5;i<=5;i++) box(i*1.54,deck+.005,middle,.021,.012,d,steel);
    for(let i=-5;i<=5;i++) box(0,deck+.005,middle+i*1.54,w,.012,.021,steel);
    floor((x,z)=>{ if(Math.abs(x)<=w*.5+.1 && z>=rear && z<=front) return deck; });
    steps(frame(0,front,0),w,deck,6.15,14);
    steps(frame(0,rear,PI),w,deck,5.8,14);

    for(const s of sides) {
      const X = s*9.2;
      // Recessed glazed return walls on the two sides of the open passage.
      box(s*13.35,roof*.5,middle,8.3,roof,d-2,0x868c8e);
      wall(s*14,middle-.2,9.6,d);
      box(X,roof*.5,middle,.24,roof,d,glass);
      for(let bay=-5;bay<=5;bay++) {
        box(X-s*.15,roof*.5,middle+bay*d/10,.09,roof,.082,steel);
      }
      for(let i=0;i<6;i++) {
        const y=deck+storey*i;
        box(X-s*.135,y+.412,middle,.102,.825,d,trim);
        box(X-s*.15,y+3.34,middle,.125,.06,d,joint);
        box(X-s*.15,y+1.15,middle,.125,.062,d,joint);
      }
      for(const z of [middle-4.5,middle+4.5]) {
        box(X-s*.21,deck+1.34,z,.14,2.68,3.66,dark);
        for(const e of sides) {
          box(X-s*.29,deck+1.34,z+e*.86,.055,2.55,1.62,glass);
          box(X-s*.36,deck+1.3,z+e*.17,.074,.8,.046,alabaster);
        }
        box(X-s*.53,deck+2.76,z,.96,.105,4.12,steel);
      }
      // Two stone-clad fins, exposed lift lobbies, dark end screens.
      for(const side of sides) {
        const face=side===1?front:rear;
        const f=frame(0,face,side===1?0:PI), {b,post,label}=f;
        const m=side*s;
        b(11.53*m,roof*.5,-2.35,4.8,roof,.25,glass);
        b(11.53*m,roof*.5,-.46,4.64,roof,.13,glass);
        for(let i=0;i<6;i++) {
          const y=deck+i*storey;
          b(11.53*m,y+.25,-.64,4.76,.65,1.38,trim);
          b(11.53*m,y+.624,-.1,4.74,.085,.42,snow);
          b(11.53*m,y+3.3,-.28,4.66,.082,.18,joint);
          b(11.53*m,y+1.32,-.06,4.61,.079,.085,steel);
          for(const k of [-1,0,1]) b((11.53+k*1.12)*m,y+2.2,-.319,.069,3.63,.117,joint);
        }
        post(9.27*m,15.25,.25,.35,30.5,trim);
        for(let i=0;i<9;i++) post(9.27*m,deck+i*3.23,.25,.365,.045,steel);
        b(11.53*m,roof+1.42,-.72,4.57,2.86,.18,glass);
        b(11.53*m,roof+2.8,-.46,4.64,.41,.97,trim);
        b(11.53*m,roof+3.05,-.46,4.65,.106,1.01,snow);
        b(16.03*m,16.46,.48,4.23,32.92,.39,0xb5b5ad);
        for(const k of [-1.54,-.55,.55,1.54]){
          b((16.03+k)*m,16.5,.67,.949,32.82,.19,ashlar);
        }
        for(let k=1;k<16;k++) b(16.03*m,2.05*k,.776,4.19,.035,.032,0x888e8f);
        b(16.03*m,17.05,.88,.38,34.1,.68,alabaster);
        b(16.03*m,33.02,.52,4.26,.17,.84,snow);
        post(16.03*m,34.62,.76,.044,3.35,steel);
        if(side===1) {
          b(19.26*m,roof/2,-.2,2.45,roof,.55,0x49515b);
          for(let i=0;i<6;i++) b(19.26*m,deck+i*storey,.12,2.49,.18,.22,alabaster);
          for(let k=-2;k<=2;k++) b((19.26+k*.43)*m,roof/2,.117,.075,roof,.22,steel);
          b(20.46*m,roof/2,.184,.14,roof,.35,alabaster);
          b(11.54*m,8.26,.168,4.86,3.55,.25,joint);
          label(s===1?'科 教 中 心':'厚 德 广 场',11.54*m,8.55,.31,4.46,1.44,'#8a2632','#d3e8ef');
          label('华 中 师 大 一 附 中',11.54*m,7.34,.315,4.46,.96,'#fff0c2','#a92233');
          // Close the change of tangent between the straight crown and the
          // opening rib at the beginning of the circular wings.
          f.rod(20.24*m,roof+3.35,2.13,20.96*m,roof+3.35,2.97,.21,steel);
          b(20.73*m,roof+1.61,0,.22,3.6,.26,trim);
        } else {
          post(12.06*m,14.89,1.18,.38,29.78,trim);
          for(let i=0;i<7;i++){
            b(11.57*m,deck+storey*i+.15,.61,4.73,.5,1.73,trim);
            b(11.57*m,deck+storey*i+.455,.85,4.77,.09,1.37,snow);
          }
          f.block(11.55*m,.63,4.79,1.56);
          lamp(f.X(11.57*m,3.15), f.Z(11.57*m,3.15),4.1);
        }
      }
      box(s*16.03,16.41,middle,4.11,32.82,d+.98,ashlar);
      box(s*16.03,32.92,middle,4.18,.2,d+1.14,snow);
      box(s*16.03,33.5,middle,.35,1.3,d+1.23,trim);
      box(s*11.55,roof+2.04,middle,4.79,2.93,d,trim);
      box(s*11.55,roof+3.58,middle,4.87,.18,d+.08,snow);
      // Lamp-sized pots and stacked evergreen topiary by the stair rail.
      box(s*15,.47,-95.33,11.65,.94,6.06,ashlar);
      box(s*15,.98,-95.33,11.71,.1,6.1,snow);
      wall(s*15,-95.46,11.61,6.32);
      for(let k=0;k<3;k++) {
        box(s*15,1.15+k*.32,-93.35-2*k,11.53,.36+k*.63,1.94,0x413b33);
        for(let j=0;j<4;j++) hedge(s*(10.84+2.76*j),1.29+k*.63,-93.35-2*k,3.05,2.36,.93,k===0?0x453b40:0x435546);
      }
      for(let j=0;j<5;j++) hedge(s*10.6,2.53+j*.55,-97.4,1.9-j*.29,1.9-j*.29,.74);
      for(let i=0;i<3;i++){
        const x=s*(14.8+i*3.33), z=-91.68;
        cyl(x,10.88,z,.048,.108,21.76,steel,12);
        ball(x,21.89,z,.13,.13,.13,alabaster);
        box(x+.6,20.93,z,1.16,1.45,.039,[0xf8c835,0xda2a2a,0x59aece][i],.24);
      }
    }

    // The double-height suspended corridor sits over the southern opening.
    const top=roof+1.02, low=deck+storey*3.31, bridgeZ=front-3.36;
    box(0,(top+low)/2,bridgeZ,w,top-low,5.41,glass);
    box(0,low,bridgeZ,w,.41,5.78,trim);
    for(let i=-4;i<=4;i++) {
      box(i*1.945,low-.19,bridgeZ,.155,.34,5.59,alabaster);
      box(i*1.945,(low+top)*.5,bridgeZ,.071,top-low,5.59,joint);
    }
    for(let i=0;i<2;i++) {
      const y=low+i*4.08;
      box(0,y+.53,bridgeZ,w,.95,5.62,trim);
      box(0,y+2.89,bridgeZ,w,.081,5.56,joint);
      box(0,y+1.51,bridgeZ,w,.073,5.56,joint);
    }
    box(0,top-1.91,bridgeZ,w,3.96,5.66,alabaster);
    box(0,top+.14,bridgeZ,w,.22,5.72,snow);
    for(let i=-4;i<=4;i++) box(i*2.035,top-1.93,bridgeZ,.049,3.8,5.71,steel);
    sign('科 教 中 心',0,top-1.95,bridgeZ+2.912,9.76,2.44,'#99611f',null);

    // The oculus is open to the sky. Each rib stops at the circular cut-out.
    const rr=5.4, crown=roof+3.35;
    for(const s of sides) for(const a of sides) {
      const x=s*rr*.83, z=middle+a*rr*.562;
      cyl(x,(crown+deck)*.5,z,.424,.5,crown-deck,trim,16);
      for(let j=0;j<=10;j++) cyl(x,deck+j*2.48,z,.522-j*.007,.522-j*.007,.045,steel,16);
      wall(x,z,1.09,1.09);
      cyl(x,deck+.19,z,1.01,1.1,.38,0x756660,16);
      cyl(x,deck+.42,z,1.05,1.02,.09,snow,16);
    }
    for(let j=0;j<36;j++) {
      const f=radial(j*PI/18,rr,0,middle);
      f.b(0,crown,0,.986,.39,.24,steel);
      f.b(0,crown+.25,0,.989,.12,.24,snow);
    }
    for(let j=-9;j<=9;j++) {
      const x=j*2.2, cut=sqrt(Math.max(0,rr*rr-x*x));
      const r=11.38-(Math.abs(x)/20)**2;
      for(const s of sides) box(x,crown,middle+s*(r+cut)/2,.15,.25,r-cut,alabaster);
    }
    for(const s of sides) {
      box(0,crown,middle+11.4*s,40.9,.22,.23,steel);
      box(0,crown+.15,middle+11.4*s,40.9,.074,.23,snow);
    }
  }

  function canvasMap(w,h,fn) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    fn(c.getContext('2d'));
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }

  function squareFlag() {
    const z=-61.6, height=17.8;
    box(0,.164,z,6.42,.32,6.42,0x28303a);
    box(0,.34,z,6.41,.046,6.41,0x616771);
    box(0,.41,z,4.16,.145,4.16,0x473f40);
    box(0,.50,z,4.15,.057,4.15,0x6b5554);
    box(0,.665,z,.56,.31,.56,0x733931);
    box(0,.814,z,.58,.04,.58,snow);
    for(const s of sides) {
      box(0,.088,z+s*3.4,1.89,.163,.42,joint);
      box(0,.174,z+s*3.46,1.91,.029,.37,snow);
      box(0,.362,z+s*2.28,1.82,.09,.42,joint);
      box(s*3.087,.38,z,.205,.048,6.28,snow);
      for(const q of sides) box(2.04*q,.38,z+3.088*s,2.116,.048,.195,snow);
    }
    for(let k=0;k<4;k++){
      const angle=k*PI*.5, f=frame(3.02*sin(angle),z+3.02*cos(angle),angle);
      for(let j=0;j<6;j++) {
        const u=(j-3)*3.02/3, v=(j-2)*3.02/3;
        if(k%2===0 && j===3) continue;
        f.post(u,.951,0,.039,1.187,steel);
        f.post(u,.424,0,.069,.156,dark);
        f.post(u,1.466,0,.062,.043,0xb29262);
        ball(f.X(u,0),1.56,f.Z(u,0),.079,.079,.079,trim);
        if(k%2===0 && j===2) continue;
        for(const y of [.98,1.32]) {
          f.rod(u,y,0,(u+v)/2,y-.16,0,.022,steel);
          f.rod((u+v)/2,y-.16,0,v,y,0,.022,steel);
        }
      }
    }
    wall(0,z,6.46,6.46);
    cyl(0,(height+.81)*.5,z,.063,.128,height-.81,steel,16);
    ball(0,height+.08,z,.116,.116,.116,trim);
    for(let i=1;i<=5;i++) cyl(0,.81+i*2.9,z,.136-i*.011,.136-i*.011,.041,joint,12);

    // Thirty by twenty construction grid. Each small star points at the large one.
    const map=canvasMap(768,512,c=>{
      c.scale(25.6,25.6);
      c.fillStyle='#dc0920'; c.fillRect(0,0,30,20);
      c.fillStyle='#ffe44c';
      function star(x,y,r,a) {
        c.beginPath();
        for(let k=0;k<10;k++) {
          const angle=a+k*PI/5, size=(k%2 ? .381966 : 1)*r;
          c.lineTo(x+size*cos(angle),y+size*sin(angle));
        }
        c.closePath(); c.fill();
      }
      star(5,5,3,-PI/2);
      for(const [x,y] of [[10,2],[12,4],[12,7],[10,9]]) star(x,y,1,Math.atan2(5-y,5-x));
    });
    const geo=new THREE.PlaneGeometry(1,1,32,14), pos=geo.attributes.position;
    const flag=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide}));
    flag.castShadow=false; flag.userData.moving=true;
    flag.position.set(.06,height-.18,z);
    const update=t=>{
      for(let i=0;i<pos.count;i++) {
        const u=geo.attributes.uv.getX(i), v=1-geo.attributes.uv.getY(i);
        const a=9.5*u-3.1*t+.8*v, b=18.4*u-5*t-.92*v;
        pos.setXYZ(i,u*(3.55+.068*sin(a)),-v*2.56-u*(.34+.145*cos(a)+.061*cos(b)),
          u*(.84+.36*sin(a)+.146*sin(b)+.25*cos(t*1.4)));
      }
      pos.needsUpdate=true;
      geo.computeVertexNormals();
    };
    update(0);
    tick(update);
    scene.add(flag);
  }

  function glassDoors(f,x,y,z,w,h) {
    const {b}=f;
    b(x,y+h/2,z,w,h,.24,joint);
    for(let j=0;j<6;j++) {
      const u=x+w*(j-2.5)/6;
      b(u,y+h/2,z+.13,w/6-.068,h-.14,.09,glass);
      b(u,y+h*.74,z+.19,w/6,.085,.055,steel);
      b(u,y+.14,z+.19,w/6,.21,.055,steel);
      if(j===2||j===3) b(x+(j===3?1:-1)*.15,y+1.3,z+.24,.06,.91,.096,alabaster);
    }
    b(x,y+h+.1,z+1.25,w+.66,.17,3.02,steel);
    b(x,y+h+.241,z+1.25,w+.72,.115,3.06,snow);
    for(let j=-2;j<=2;j++){
      f.rod(x+j*w*.24,y+h-.065,z,x+j*w*.24,y+h-.065,z+2.67,.103,joint);
      f.rod(x+j*w*.24,y+h+1.25,z,x+j*w*.24,y+h+.13,z+2.52,.046,trim);
    }
  }

  // The concert hall and history gallery share a drum. The slatted crown
  // and the five bright bands are visible through the science centre.
  function artCentre() {
    const r=36, cz=-182, height=19.7;
    box(0,height/2,-182,41.9,height,52,tile);
    box(0,height+.145,-182,42.16,.29,52.24,snow);
    wall(0,-182,42,52);
    for(const s of sides) {
      const count=15, delta=1.27/count;
      for(let j=0;j<count;j++) {
        const a=(j-(count-1)/2)*delta+(s===1?0:PI);
        const f=radial(a,r*cos(delta/2),0,cz+(s===1?0:6));
        const { b,block }=f;
        const w=2*r*sin(delta/2);
        b(0,height/2,-5.5,w+.03,height,11,tile);
        b(0,height+.122,-5.5,w+.095,.26,11.08,snow);
        b(0,height-1.5,.07,w+.02,3.06,.28,alabaster);
        b(0,.24,.08,w+.025,.48,.22,ashlar);
        for(let k=0;k<5;k++) b(0,height-2.7+.36*k,.217,w-.076,.114,.063,0xbec2c1);
        block(0,-5.4,w,10.81);
        const p = Math.abs(j-7);
        if(s===1) {
          if(p<=4){
            for(let k=0;k<5;k++) b(0,6+1.94*k,.15,w+.05,.28,.24,alabaster);
            b(0,2.49,.17,w+.02,4.2,.28,p>=2&&j<7?0x823e4a:glass);
            for(const u of [-1,0,1]) b(w*.333*u,2.49,.34,.085,4.4,.066,trim);
            b(0,3.79,.34,w,.091,.085,trim);
          } else if(p===5) {
            b(0,7.1,.096,1.91,13.6,.27,glass);
            b(0,7.1,.264,.1,13.6,.062,trim);
            for(let k=0;k<8;k++) b(0,1.42+1.675*k,.264,1.95,.095,.063,trim);
          }
        } else if(p>=3 && p<=6) {
          b(0,7.16,.046,.79,13.04,.19,glass);
          b(0,4.92,.188,.89,.44,.09,tile);
        }
      }
    }
    const face=frame(0,-145.54,0);
    glassDoors(face,0,0,0,9.54,4.65);
    face.label('校 史 馆',0,3.99,.26,3.58,.83,gold,'#2c3435');
    for(let i=0;i<4;i++) {
      const f=radial((i-1.5)*.097,r+.19,0,cz);
      f.label('艺术中心'[i],0,15.28,0,2.16,2.29);
    }
    const north=frame(0,-212.22,PI);
    glassDoors(north,0,0,0,14,4.63);
    north.b(0,8.37,-.125,14,7.56,.28,glass);
    for(let i=-5;i<=5;i++) north.b(1.38*i,8.37,.065,.08,7.64,.106,trim);
    for(let j=0;j<=4;j++) north.b(0,4.8+1.81*j,.066,14,.13,.102,trim);

    // Side buildings are set back behind the curved hall and linked by open colonnades.
    for(const s of sides) {
      const bx=s*40;
      box(bx,7.46,-191.6,40,14.92,38.7,tile);
      box(bx,14.82,-191.6,40.46,.42,39.1,trim);
      box(bx,15.14,-191.6,40.49,.24,39.19,snow);
      wall(bx,-191.6,40,38.7);
      for(const f of [frame(bx,-172.23,0),frame(bx,-210.99,PI),frame(s*60.01,-191.6,s*PI*.5)]) {
        for(let k=0;k<3;k++) {
          f.b(0,1.03+4.71*k,.064,38.74,.3,.18,trim);
          for(let j=-3;j<=3;j++) {
            f.b(j*5.1,2.96+4.71*k,.07,4.15,2.41,.16,pane());
            f.b(j*5.1,2.96+4.71*k,.18,.105,2.41,.09,trim);
          }
        }
      }
      for(let k=0;k<8;k++) {
        const x=(23+4.85*k)*s;
        box(x,2.14,-169.07,.66,4.28,.66,alabaster);
        wall(x,-169.07,.66,.66);
      }
      box(bx,4.22,-170.52,40,.47,4.26,alabaster);
      box(bx,4.535,-170.52,40.14,.18,4.39,snow);
      for(const z of [-139,-148,-158]){
        tree(s*(z===-139?20:27),z,7+rand()*3,z===-148?'pine':'broad');
        lamp(s*14.22,z-1,4.6);
      }
      for(let i=0;i<5;i++) {
        const x=s*(10.3+2.51*i), z=-144.5-i*.58;
        hedge(x,0,z,3.1,2.7,1.37,i%2?0x533a42:0x455541);
      }
      for(let k=0;k<3;k++) {
        const x=s*(6.12+k*.72), z=-217.5-k*5.7;
        box(x,.22,z,2.17,.44,1.58,0x83878a);
        for(const e of sides) {
          box(x+e*.69,.658,z,1.46,.245,1.78,ashlar,0,0,e*.245);
          box(x+e*.69,.814,z,1.45,.088,1.76,snow,0,0,e*.245);
          for(let l=0;l<5;l++) box(x+e*.67,.872,z-.56+l*.254,.87,.01,.029,0x949da1,0,0,e*.245);
        }
        wall(x,z,2.87,1.78);
        tree(x+s*6.9,z-1,9.6,'broad');
      }
    }
    box(0,.013,-136.75,37.27,.062,28.46,'rock');
    box(0,.01,-226.5,28,.061,30,'rock');
    for(const s of sides) {
      box(36.5*s,.01,-153.5,29.87,.06,33.52,'rock');
      box(37*s,.008,-216.8,49,.057,12.5,'rock');
    }
    cyl(0,.19,-135.76,4.68,4.81,.36,0x85746b,40);
    cyl(0,.407,-135.76,4.72,4.78,.101,snow,40);
    for(let i=0;i<18;i++) {
      const a=i*PI/9;
      hedge(sin(a)*3.59,.43,-135.76+cos(a)*3.59,1.66,1.6,.72,i%3?0x694c47:0x385343);
    }
    hedge(0,.404,-135.76,6.04,6.06,1.01,0x485342);
    wall(0,-135.76,8.56,5.2); wall(0,-135.76,5.2,8.56);
    sundial();
  }

  function dialTexture(clock) {
    return canvasMap(512,512,c=>{
      c.translate(256,256);
      c.fillStyle=clock?'#763933':'#d1d1c6';
      c.fillRect(-256,-256,512,512);
      c.lineWidth=4;
      c.strokeStyle=clock?'#f0eedd':'#697176';
      for(const r of clock?[247]:[32,125,184,244]) {
        c.beginPath(); c.arc(0,0,r,0,2*PI); c.stroke();
      }
      for(let i=0;i<120;i++) {
        if(!clock || i%10===0) {
          c.beginPath();
          c.lineWidth=clock?10:i%10===0?3:1.5;
          c.moveTo(0,-236);c.lineTo(0,clock?-191:i%10===0?-127:-215);c.stroke();
        }
        c.rotate(PI/60);
      }
      if(clock) {
        c.lineWidth=12;c.lineCap='round';
        c.beginPath();c.moveTo(-115,-58);c.lineTo(0,0);c.lineTo(145,-95);c.stroke();
      }
    });
  }

  function sundial() {
    const z=-225.71;
    cyl(0,.13,z,.92,1.01,.26,granite,32);
    box(0,.37,z,1.73,.24,1.63,ashlar);
    cyl(0,.62,z,.55,.72,.45,alabaster,24);
    const g=new THREE.Group();
    g.position.set(0,1.48,z);
    g.rotation.order='YXZ'; g.rotation.y=PI; g.rotation.x=-.65;
    const drum=new THREE.Mesh(new THREE.CylinderGeometry(.96,1,.19,48),api.mat(ashlar));
    drum.rotation.x=PI/2;
    g.add(drum);
    const face=new THREE.Mesh(new THREE.CircleGeometry(.91,48),
      new THREE.MeshLambertMaterial({map:dialTexture(false)}));
    face.position.z=.101;
    g.add(face);
    const pin=new THREE.Mesh(new THREE.CylinderGeometry(.014,.031,.76,10),api.mat(joint));
    pin.rotation.x=PI/2;
    pin.position.z=.456;
    g.add(pin);scene.add(g);
    wall(0,z,2.03,1.95);
  }

  function administration() {
    const x=-80.8,z=-145.4,r=14.5,n=24,angle=-.601, h=19.1;
    const w=2*r*sin(PI/n), rc=r*cos(PI/n);
    const coreRotation=angle-PI/n;
    cyl(x,h*.5,z,r,r,h,tile,n,coreRotation);
    cyl(x,h+.1,z,r+.19,r+.37,.29,alabaster,n,coreRotation);
    cyl(x,h+.35,z,r+.28,r+.32,.24,snow,n,coreRotation);
    for(let j=0;j<4;j++) wall(x,z,26.85,12.24,j*PI/4);
    for(let i=0;i<n;i++) {
      const a=angle+i*2*PI/n, f=radial(a,rc,x,z);
      for(let k=0;k<4;k++) {
        const y=3.17+k*3.91;
        f.b(0,y+1.91,.082,w+.03,2.31,.21,pane());
        f.b(0,y+1.91,.247,.069,2.31,.136,steel);
        f.b(0,y+2.47,.242,w+.02,.088,.116,steel);
        if(i<2||i===n-1) f.b(0,y+.16,.106,w+.06,1.22,.3,k===3?tile:alabaster);
      }
      f.b(w*.5,h*.5,.23,.36,h,.56,tile);
      f.b(0,h+2.46,-.1,w+.065,.14,.15,trim);
      f.b(0,h+2.46,2.78,w*1.213,.14,.19,trim);
      f.b(0,h+2.475,1.51,.12,.14,3.56,alabaster);
      f.b(0,h+1.29,.2,.13,2.46,.19,trim);
    }
    const f=radial(angle,r+.46,x,z);
    const stair=radial(angle,r+1.47,x,z);
    glassDoors(f,0,2.98,0,8.22,3.31);
    f.b(0,1.486,.42,11.84,2.97,1.2,granite);
    f.label('行 政 楼',0,15.17,.19,5.14,1.24);
    f.label('华中师大一附中',0,6.42,2.81,7.97,.78,'#f84c47','#34393c');
    steps(stair,11.72,2.97,7.66,18);
    floor((px,pz)=>{
      const [u,v]=f.local(px,pz);
      if(Math.abs(u)<5.91 && v>=-2.22&&v<=1.05) return 2.97;
    });
    f.block(0,-.38,11.73,.65);
    box(-86,.012,-119,24.82,.058,22.43,'rock',-.31);
    for(const s of sides) {
      tree(f.X(s*9.43,6.64),f.Z(s*9.43,6.64),10.6,'pine');
      lamp(f.X(s*7.42,9.62),f.Z(s*7.42,9.62),4.7);
    }

    // Slender red clock tower and the open metal lattice seen from Boya Lake.
    const tx=-92,tz=-150;
    box(tx,16.96,tz,8.04,33.92,5.38,tile);
    box(tx,34.08,tz,8.18,.32,5.42,snow);
    wall(tx,tz,8.13,5.5);
    for(const s of sides) {
      box(tx+s*3.88,17.02,tz+2.87,.21,34.04,.26,trim);
      box(tx+s*4.25,17.03,tz,.18,34.06,4.65,steel);
    }
    for(let i=0;i<6;i++) {
      box(tx-3.66+i*1.46,36.14,tz,.118,4.35,.124,steel);
      box(tx,34.53+i*.67,tz,7.48,.114,.135,steel);
    }
    const clock=new THREE.Mesh(new THREE.CircleGeometry(2.52,48),
      new THREE.MeshLambertMaterial({map:dialTexture(true)}));
    clock.position.set(tx,28.94,tz+2.715);
    scene.add(clock);
  }

  function library() {
    const f=frame(85.8,-136.7,.548), { b,block,label }=f;
    b(0,9.33,0,29.74,18.66,29.82,tile);
    b(0,18.68,0,30.03,.37,30.09,trim);
    b(0,19,0,30.12,.36,30.14,snow);
    block(0,0,29.82,29.84);
    for(const s of sides) {
      const side=frame(f.X(s*14.89,0),f.Z(s*14.89,0),f.a+s*PI/2);
      for(let j=0;j<5;j++) {
        const v=s*(2.68+j*2.53);
        for(let k=0;k<4;k++) {
          const y=5.46+k*3.68;
          b(v,y,15,2.22,2.01,.21,pane());
          b(v,y+.99,15.11,2.28,.16,.15,alabaster);
          b(v,y,15.15,.067,2.03,.07,trim);
          side.b(v,y,.11,2.32,2.01,.24,glass);
          side.b(v,y,.248,.091,2.04,.105,trim);
        }
      }
      for(let j=1;j<7;j++) b(2.06*s*j,9.48,-15.17,.171,15.51,.16,alabaster);
    }
    b(0,9.48,-15.02,26.75,15.48,.21,glass);
    for(let j=0;j<9;j++) {
      const u=-14.73+3.68*j;
      b(u,20.34,13.46,.18,2.62,.18,trim);
      b(u,21.66,2.18,.2,.15,30.52,trim);
    }
    for(let j=0;j<4;j++) b(0,21.68,17.31-j*9.07,29.82,.174,.155,trim);
    b(10.85,10.64,15.87,7.77,21.28,2.34,tile);
    b(10.85,21.42,15.87,7.88,.24,2.52,snow);
    block(10.85,15.87,7.77,2.34);
    for(let i=0;i<3;i++) label('图书馆'[i],10.85,16.85-i*2.44,17.11,2.23,2.13);
    const entry=frame(f.X(0,15.16),f.Z(0,15.16),f.a);
    glassDoors(entry,0,3.46,0,8.4,3.47);
    steps(entry,10.87,3.46,8.93,21);
    b(0,.012,22.08,33.04,.06,17.54,'rock');
    for(const s of sides) {
      lamp(f.X(s*7.62,23),f.Z(s*7.62,23),4.8);
      tree(f.X(s*12.65,20.27),f.Z(s*12.65,20.27),s===1?7.82:11.48,'broad');
      for(let j=0;j<4;j++) hedge(f.X(8.32*s,18.7+j*2.12),.04,f.Z(8.32*s,18.7+j*2.12),2.55,2.43,.94);
    }
  }

  scienceWings();
  atrium();
  squareFlag();
  artCentre();
  administration();
  library();
}

