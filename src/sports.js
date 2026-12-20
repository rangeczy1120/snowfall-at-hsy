import * as T from 'three'

// The outdoor track and gym follow the two different axes on the site plan.
export function sports(api) {
  const {PI, sin, cos} = Math
  const shell=0xe7e3da, chalk=0xf6f5ed, steel=0x6e7c82, dark=0x344853
  const cobalt=0x24659f, ochre=0xf5a737, snow='snow', red='brick'
  const alpha=.163
  function local(x,z,a) {
    const c=cos(a), s=sin(a)
    const X=(u,v)=>x+u*c+v*s, Z=(u,v)=>z+v*c-u*s
    return {
      X,Z,
      b:(u,y,v,w,h,d,m,angle=0)=>api.box(X(u,v),y,Z(u,v),w,h,d,m,a+angle),
      post:(u,y,v,r,h,m,n=12)=>api.cyl(X(u,v),y,Z(u,v),r,r,h,m,n),
      rod:(u,y,v,U,Y,V,d,m)=>api.beam(X(u,v),y,Z(u,v),X(U,V),Y,Z(U,V),d,d,m),
      block:(u,v,w,d)=>api.wall(X(u,v),Z(u,v),w,d,a),
      name:(txt,u,y,v,w,h,f,b,r)=>api.sign(txt,X(u,v),y,Z(u,v),w,h,f,b,a+r),
      tree:(u,v,h)=>api.tree(X(u,v),Z(u,v),h),
      pos:(wx,wz)=>[(wx-x)*c-(wz-z)*s,(wx-x)*s+(wz-z)*c],
      // Draw all inlaid lines in the same surface as their substrate.
      // This keeps the lane lines legible from ground level and from above.
      surface(w,h,y,key,shader,paint) {
        const mat=api.climate.paint(paint,0xffffff), original=mat.onBeforeCompile
        mat.customProgramCacheKey=()=>key
        mat.onBeforeCompile=sh=>{
          original(sh)
          sh.vertexShader='varying vec2 court;\n'+sh.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n court=vec2(position.x,-position.y);')
          sh.fragmentShader=`varying vec2 court;
            float stroke(float d,float t) {
              float px=max(.002,fwidth(d)*.59);
              return 1.-smoothstep(max(t-px,0.),t+px,abs(d));
            }
            float rectangle(vec2 p,vec2 a) {
              vec2 q=abs(p)-a;
              return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
            }
            `+sh.fragmentShader.replace('#include <color_fragment>',shader)
        }
        const geo=new T.PlaneGeometry(w,h)
        const mesh=new T.Mesh(geo,mat)
        mesh.rotation.order='YXZ'
        mesh.rotation.set(-PI/2,a,0)
        mesh.position.set(x,y,z)
        mesh.userData.moving=true // planar inset only receives shadows
        api.scene.add(mesh)
      }
    }
  }

  const field=local(255.6,-106.5,alpha)
  field.surface(108,178,.061,'field',`
    vec2 q=abs(court);
    float r=length(vec2(q.x,max(q.y-40.5,0.)));
    bool straight=court.x<0. && q.x>35.4 && q.x<46.7 && q.y<54.5;
    if (r>48.15 && !straight) discard;
    vec3 base=vec3(.50,.108,.074);
    if ((r>35.4 && r<45.16) || straight) {
      float offset=straight?q.x-35.4:r-35.4;
      float n=abs(mod(offset+.61,1.22)-.61);
      float line=stroke(n,.033);
      if (straight && offset>9.79) line=0.;
      if (straight && offset<=9.8) {
        line=max(line,stroke(q.y-38.6,.067));
        float lane=floor(offset/1.22);
        line=max(line,stroke(court.y+39.8-3.9*lane,.036));
      }
      base=mix(vec3(.019,.28,.603),vec3(.92),line*.92);
    }
    if(q.x<32.2 && q.y<50.8) {
      float stripe=mod(floor(court.y/4.98),2.);
      base=mix(vec3(.039,.198,.084),vec3(.184,.362,.057),stripe);
      float line=stroke(rectangle(court,vec2(31.,49.)),.074);
      line=max(line,stroke(court.y,.076)*step(q.x,31.));
      line=max(line,stroke(length(court)-9.15,.073));
      line=max(line,stroke(rectangle(vec2(q.x,q.y-40.75),vec2(20.16,8.25)),.072));
      line=max(line,stroke(rectangle(vec2(q.x,q.y-46.25),vec2(9.16,2.75)),.072));
      float penalty=length(vec2(q.x,q.y-38.));
      line=max(line,stroke(penalty-9.15,.072)*step(q.y,32.5));
      line=max(line,step(min(length(court),penalty),.211));
      line=max(line,stroke(length(q-vec2(31.,49.))-1.,.064)*step(q.x,31.)*step(q.y,49.));
      base=mix(base,vec3(.946),line);
    }
    diffuseColor.rgb=base;
  `,'track')

  function goals() {
    const {b,rod,block}=field
    for(const t of [-1,1]) {
      const line=t*49, back=line+t*1.9
      b(0,2.51,line,7.46,.136,.146,chalk)
      b(0,2.596,line,7.46,.055,.161,snow)
      b(0,.117,back,7.449,.114,.101,chalk)
      b(0,2.045,back,7.423,.071,.078,chalk)
      for(const s of [-1,1]){
        const x=s*3.66
        b(x,1.303,line,.134,2.473,.14,chalk)
        b(x,1.054,back,.081,2.036,.088,chalk)
        rod(x,2.51,line,x,2.045,back,.089,chalk)
        rod(x,.118,line,x,.118,back,.089,chalk)
        block(x,(line+back)/2,.149,1.945)
        for(let j=1;j<8;j++) rod(x,2.51-.465*j/8,line+1.9*t*j/8,x,.14,line+1.9*t*j/8,.019,shell)
        for(let j=1;j<=8;j++) rod(x,2.51*j/9,line,x,2.045*j/9,back,.019,shell)
      }
      for(let j=1;j<30;j++) {
        const x=7.32*(j/30-.5)
        b(x,1.072,back,.019,1.929,.019,shell)
        rod(x,2.51,line,x,2.045,back,.019,shell)
      }
      for(let j=1;j<9;j++) b(0,2.045*j/9,back,7.329,.019,.019,shell)
      block(0,back,7.4,.131)
      for(const s of [-1,1]){
        const x=s*31,z=t*49
        b(x,.834,z,.042,1.55,.042,chalk)
        b(x+.218,1.472,z,.454,.307,.023,0xe34c2f)
      }
    }
    b(0,.504,53.873,6.03,.941,2.557,0x2856a6)
    b(0,1.014,53.881,6.098,.13,2.604,snow)
    block(0,53.873,6.087,2.597)
    for(let i=0;i<13;i++){
      const z=(i-6)*6.26
      b(48.16,.467,z,.462,.93,6.254,i%3===1?ochre:cobalt)
      b(48.16,.961,z,.553,.096,6.259,snow)
    }
    block(48.16,0,.451,81.294)
  }
  goals()

  // Western grandstand. Stadium access is through the tunnel under the
  // timekeeper's box. Sides step down towards the two ends of the track.
  function grandstand() {
    const {b,post,block,rod,name}=field
    b(-63,.012,0,30,.052,119,'paving')
    for(const t of [-1,1]) {
      b(-63,2.016,t*7.355,22,4.038,5.993,red)
      block(-63,t*7.355,22,5.993)
      b(-63,4.338,0,22.124,.621,20.811,shell)
      b(-63,4.749,0,22.251,.22,20.904,snow)
      for (let i=0;i<=5;i++) {
        const x=-53.09-i*3.872
        b(x,1.978,t*4.344,.558,4.012,.574,shell)
        b(x,2.034,t*5.565,.989,4.104,1.541,red)
        b(x,3.81,0,.517,.556,8.664,shell)
        if(i<5) b(x-1.913,3.936,0,.479,.144,1.972,'lit')
      }
      for (let i=0;i<4;i++) {
        const z=t*(16.434+i*11.886), rows=15-2*i-(i===3?2:0)
        const hue=i%2?ochre:cobalt
        const rise=.539, depth=1.138, start=-52.259
        for(let j=0;j<rows;j++) {
          const y=.683+rise*j, x=start-depth*j
          b(x,y/2,z,depth+.009,y,11.863,shell)
          b(x+.089,y+.027,z,.762,.169,10.044,hue)
          b(x-.209,y+.268,z,.151,.549,10.051,hue)
          b(x-.206,y+.581,z,.183,.086,10.056,snow)
          for (const s of [-1,1]) {
            b(x+.279,y-.114,z+s*5.482,.576,.282,.801,0xaaa7a0)
            b(x+.279,y+.046,z+s*5.482,.611,.073,.812,snow)
          }
          for(let jz=0;jz<10;jz++) {
            b(x-.205,y+.304,z+(jz-4.5)*.99,.185,.469,.044,0x929595)
          }
        }
        const x0=start-rows*depth+.527
        b(x0-1,rows*rise*.5,z,2.057,rows*rise,11.874,red)
        b(x0-1,rows*rise+.139,z,2.12,.294,11.876,shell)
        b(x0-1.475,rows*rise+.83,z,.083,.072,11.88,steel)
        b(x0-1.475,rows*rise+1.26,z,.102,.092,11.88,steel)
        for (let j=-2;j<=2;j++) {
          b(x0-1.475,rows*rise+.706,z+2.547*j,.078,1.102,.079,steel)
          b(x0-2.071,rows*rise*.502,z+2.547*j,.375,rows*rise+.673,.4,shell)
        }
        const length=rows*depth+2.276
        block(-51.671-length/2,z,length,11.829)
      }
      // Thin steel frames and tensile canopy with high points, both wings.
      for(let i=0;i<=8;i++){
        const z=t*(10.5+i*5.937), h=13.915-5.099*(i/8)**1.58
        const x=-70.632+i*.989
        post(x,h*.5,z,.201,h,shell)
        rod(x,h-2.111,z,x+3.038,h,z,.151,steel)
        if(i===8) continue
        const next=z+t*5.937, y=13.915-5.099*((i+1)/8)**1.58
        const apex=[x+2.534,(h+y)/2+1.441,(z+next)/2]
        const corners=[[x-1.21,h,z],[x+6.434,h-.22,z],[x+7.423,y-.22,next],[x-.221,y,next]]
        for(let k=0;k<4;k++){
          roofFace(corners[k],corners[(k+1)%4],apex)
          rod(...corners[k],...apex,.069,shell)
        }
        rod(...corners[0],...corners[3],.127,steel)
        rod(...corners[1],...corners[2],.127,shell)
      }
      b(-63.693,6.908,t*9.75,17.512,4.482,.651,shell)
      for(let j=0;j<4;j++) post(-69.576,10.363,t*(1.342+j*2.274),.173,11.081,shell)
    }
    // Balcony with press windows, a scoreboard and a taller folded canopy.
    b(-64.84,6.749,0,14.891,4.04,18.852,red)
    b(-57.346,6.395,0,.328,2.542,17.442,'glass')
    b(-72.297,6.395,0,.328,2.542,17.442,'glass')
    for(const x of [-57.18,-72.44])for(let j=-4;j<=4;j++) b(x,6.371,j*2.096,.274,2.881,.253,shell)
    b(-63.437,8.597,0,18.835,.677,20.723,shell)
    for(let j=0;j<5;j++) {
      const x=-55.412-j*1.05
      b(x,9.065+.437*j,0,1.096,.446,18.608,ochre)
      b(x-.399,9.318+.437*j,0,.097,.419,18.613,ochre)
      b(x-.399,9.56+.437*j,0,.128,.072,18.692,snow)
    }
    b(-65.205,11.232,0,9.975,4.837,11.348,shell)
    b(-60.138,11.748,0,.227,3.065,7.663,0x253544)
    name('华师一附中',-60.014,11.782,0,6.713,1.033,'#f8c271',null,PI/2)
    name('室外田径场',-74.158,4.316,0,6.264,.563,'#273c50',null,-PI/2)
    for(let j=-2;j<=2;j++) {
      const z=j*5.409
      for(const x of [-56.33,-70.039]) post(x,12.254,z,.173,7.366,shell)
      rod(-72.551,15.847,z,-52.141,15.847,z,.157,steel)
      if(j===2) continue
      for(let k=0;k<3;k++) {
        const x=-72.551+6.8033*k
        const a=[x,15.932,z],c=[x+6.8033,15.932,z+5.409],p=[x+3.401,17.515,z+2.7045]
        const u=[c[0],a[1],a[2]],v=[a[0],a[1],c[2]]
        roofFace(a,u,p);roofFace(u,c,p);roofFace(c,v,p);roofFace(v,a,p)
        rod(...a,...v,.122,shell)
        if(k===2) rod(...u,...c,.122,shell)
      }
    }
  }
  const fabric=[]
  function roofFace(...triangle) {
    for(const [x,y,z] of triangle) fabric.push(field.X(x,z),y,field.Z(x,z))
  }
  grandstand()
  const skin=new T.BufferGeometry()
  skin.setAttribute('position',new T.Float32BufferAttribute(fabric,3))
  skin.computeVertexNormals()
  api.scene.add(new T.Mesh(skin,new T.MeshLambertMaterial({color:0xf2eee3,side:T.DoubleSide})))
  // The gym is at a slight angle to the courts. Open doors at both ends.
  const gym=local(166,62,.114)
  const {b,block,rod}=gym
  const timber=0xc69a74
  b(0,.004,0,50,.09,102,timber)
  for(const s of [-1,1]){
    b(24.9*s,6.25,0,.42,12.5,102,red)
    block(24.9*s,0,.42,102)
    for(let j=0;j<16;j++){
      const v=-47.7+j*6.36
      b(24.91*s,7.2,v,.49,7.21,5.38,'glass')
      b(24.91*s,7.2,v,.58,7.28,.16,steel)
      b(24.91*s,6.5,v,.58,.16,5.4,shell)
      b(24.91*s,6.2,v+3.16,.74,12.4,.67,shell)
    }
    for(const t of [-1,1]){
      b(14*t,6.18,51*s,22,12.36,.49,red)
      block(14*t,51*s,22,.49)
      for(let k=0;k<4;k++){
        b((6+k*5.2)*t,6.61,51*s,4.46,8.27,.57,'glass')
        b((6+k*5.2)*t,6.61,51*s,.14,8.27,.61,shell)
      }
    }
    b(0,8.22,51*s,6.13,8.36,.57,red)
    b(0,4.26,52*s,12.6,.26,3.2,'snow')
    gym.name('体 育 馆',0,8.6,51.34*s,5.6,1.47,'#f7c464',null,s===1?0:PI)
    for(let j=0;j<3;j++){
      const x=s*(4.3+j*8.6),y=15.9-.0055*x*x
      b(x,y-1.87,0,8.69,3.83,103,shell)
      b(x,y+.16,0,8.73,.25,103.1,snow)
      for(let k=-4;k<=4;k++)b(x,y-3.879,11*k,3.05,.24,.67,'lit')
    }
    for(let i=-1;i<=1;i++){
      const v=i*31
      b(0,.061,v+s*14,16,.018,.12,chalk)
      b(8*s,.061,v,.12,.018,28,chalk)
      b(0,.061,v,16,.017,.12,chalk)
      b(0,1.87,v+s*14.38,.18,3.74,.24,steel)
      rod(0,2.45,v+s*14.38,0,3.22,v+s*12.43,.177,steel)
      b(0,3.48,v+s*12.43,1.83,1.08,.11,chalk)
      b(0,3.07,v+s*12.12,.48,.039,.51,0xc85d24)
      block(0,v+s*14.38,.21,.26)
    }
  }
}
