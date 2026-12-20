// Teaching court, in metres. The west bank is mirrored in the centreline,
// except for the inscriptions and the small gardens between the buildings.
export function teaching(api) {
  const F = 4.1, H = 4 * F, PI = Math.PI
  const snow = 'snow', brick = 'brick', glass = 'glass'
  const white = 0xe4e1d8, cream = 0xd2d0c7, concrete = 0xc3c4c4, shade = 0x92979b
  const metal = 0x6b777f, frame = 0x2d414b, sill = 0xcac6bd, trim = 0xf3ede1
  const copper = 0x8f4737, brown = 0x593d37, paving = 0xccc6bc
  const {rand} = api
  const courts = []
  const heights = [0, F, F * 2, F * 3]

  for (const side of [1, -1]) {
    const box = (x,y,z,w,h,d,c,a=0) => api.box(x*side,y,z,w,h,d,c,side*a)
    const cyl = (x,y,z,r,h,c,n=12) => api.cyl(side*x,y,z,r,r,h,c,n)
    const wall = (x,z,w,d,a=0) => api.wall(x*side,z,w,d,a*side)
    const tree = (x,z,h,t) => api.tree(x*side,z,h,t)
    const bush = (x,z,w,h,d) => api.shrub(x*side,z,w,h,d)
    const sign = (txt,x,y,z,w,h,fg,bg,a=0,font) => api.sign(txt,x*side,y,z,w,h,fg,bg,side*a,font)

    // Recessed aluminium casements, with varied panes, sills and upper lights.
    function windowBay(x,base,z,w,dir,inside=false) {
      const y = base + (inside ? 2.07 : 2.14)
      const h = inside ? 2.1 : 2.23
      const light = rand() < (inside ? 0.28 : 0.195)
      const pane = light ? 'lit' : rand() < .77 ? glass : 0x577588
      box(x,y,z+dir*.043,w+.19,h+.18,.135,frame)
      box(x,y,z+dir*.119,w,h,.04,pane)
      box(x,y+.48,z+dir*.16,w+.05,.078,.063,frame)
      for (const p of [-1,1]) box(x+p*w/6,y,z+dir*.157,.074,h,.07,frame)
      // Narrow curtains, deliberately grouped instead of identical lit squares.
      if (light || rand()<.25) {
        const s = rand()<.5 ? 1 : -1
        const cw = w * (.12+.15*rand())
        box(x+s*(w-cw)/2,y-.331,z+dir*.144,cw,h-.69,.006,light?0xd8b589:0x89999d)
      }
      box(x,base+.927,z+dir*.15,w+.34,.105,.35,sill)
      if (!inside) box(x,base+1.006,z+dir*.222,w+.31,.057,.229,snow)
    }

    function classrooms(x0,x1,z,bays,dir,inside=false,passage=null) {
      const w=x1-x0, d=w/bays, x=(x1+x0)/2
      if (!inside) {
        box(x,F*3.5,z+dir*.038,w,F-.085,.106,white)
        for (let i=0;i<9;i++) box(x,F*3+.23+.421*i,z+dir*.096,w,.021,.016,concrete)
      }
      for (const [k,base] of heights.entries()) {
        const line = z+dir*(k===3 && !inside ? .098 : .009)
        box(x,base+3.628,line,w,.36,.26,inside?concrete:trim)
        for(let i=0;i<bays;i++) {
          const cx=x0+d*(i+.5)
          if (passage!==null && !k && Math.abs(cx-passage)<4.375) continue
          windowBay(cx,base,line,d*(inside ? .631 : .55),dir,inside)
          if (k<3 && !inside && i) box(cx-d/2,base+2.11,z+dir*.049,.51,2.79,.136,white)
          if (k===3 && !inside && i && i%3===1) {
            const ax=cx-d/2
            box(ax,base+1.52,z+dir*.35,.96,.64,.52,concrete)
            box(ax,base+1.52,z+dir*.62,.60,.49,.052,metal)
            box(ax,base+1.89,z+dir*.36,1,.114,.56,snow)
            box(ax,base+1.133,z+dir*.3,.92,.12,.69,frame)
          }
        }
      }
    }

    // Open gallery facing the sculpture. The classroom wall sits behind
    // the red piers, leaving the ground floor arcade walkable.
    function gallery(x0,x1,z,bays) {
      const w=x1-x0, d=w/bays, cx=(x0+x1)/2
      for(let i=0;i<=bays;i++){
        const x=x0+d*i
        box(x,H/2,z-.465,.604,H,.835,brick)
        box(x,.233,z-.465,.68,.45,.915,copper)
        wall(x,z-.465,.61,.85)
      }
      for (const [k,base] of heights.entries()) {
        if (k) {
          box(cx,base-.153,z-1.295,w+.13,.311,2.64,cream)
          box(cx,base-.333,z-.239,w+.08,.28,.339,shade)
          box(cx,base-.552,z-.218,w+.085,.165,.332,white)
          box(cx,base+.85,z-.37,w,.055,.103,metal)
          box(cx,base+1.069,z-.358,w,.087,.122,white)
        }
        for(let i=0;i<bays;i++) {
          const x=x0+d*(i+.5)
          if(k) {
            box(x,base+.314,z-.379,d-.592,.617,.17,white)
            for(const t of [-1,1]){
              box(x+d*t/4,base+.31,z-.264,d*.5-.505,.428,.066,concrete)
              box(x+d*t/4,base+.646,z-.326,d*.5-.362,.082,.235,snow)
            }
            box(x,base+.57,z-.337,.084,1.14,.11,metal)
          }
          // Door and illuminated transom on the gallery side.
          const dx=x+d*.365
          box(dx,base+1.406,z-2.384,.952,2.81,.145,frame)
          box(dx,base+1.142,z-2.296,.827,2.28,.065,0x796458)
          box(dx,base+1.622,z-2.25,.54,.84,.039,glass)
          box(dx,base+2.55,z-2.25,.782,.383,.04,rand()<.15?'lit':glass)
          if (!k) box(dx-.326,base+1.014,z-2.23,.095,.211,.077,trim)
        }
      }
      box(cx,.063,z-1.226,w,.106,2.468,paving)
    }

    function roof(x0,x1,z0,z1) {
      const w=x1-x0, x=(x0+x1)/2, d=z0-z1,z=(z0+z1)/2
      box(x,H-.143,z,w+.97,.418,d+.92,white)
      box(x,H+.111,z,w+1.02,.105,d+.98,metal)
      box(x,H+.234,z,w+1.105,.19,d+1.075,snow)
      for(const s of [-1,1]){
        const zz = z+s*(d/2+.018)
        box(x,H+.381,zz,w+.15,.289,.24,concrete)
        box(x,H+.576,zz,w+.189,.126,.302,snow)
        box(x,H-.413,z+s*d/2,w+.15,.142,.373,shade)
        const xx=x+s*w/2
        box(xx,H+.381,z,.251,.299,d,concrete)
        box(xx,H+.576,z,.31,.126,d,snow)
      }
      // Raised winter-covered utility ducts on the flat roofs.
      for (const t of [-1,1]) {
        box(x,H+.474,z+t*.245,w*.84,.23,.247,shade)
        box(x,H+.614,z+t*.245,w*.84,.075,.279,snow)
      }
      for(let i=0;i<3;i++){
        const xx=x0+(i+.5)*w/3
        box(xx,H+.74,z-2.7,1.85,.86,1.58,concrete)
        box(xx,H+1.15,z-2.7,2.05,.19,1.78,snow)
        box(xx,H+.81,z-1.885,1.48,.38,.091,metal)
      }
      // The white brise-soleil has a visible gap between its blades.
      const count=Math.ceil((w-4)/1.01)
      for(let i=0;i<=count;i++){
        box(x0+2+(w-4)*i/count,H-.179,z0+1.135,.151,.167,2.18,white)
        box(x0+2+(w-4)*i/count,H-.057,z0+1.132,.171,.096,2.23,snow)
      }
      box(x,H-.164,z0+2.17,w-3.846,.19,.135,white)
      box(x,H-.02,z0+2.17,w-3.786,.104,.163,snow)
    }

    function endTower(x,z0,z1,id,stair) {
      const z=(z0+z1)/2,depth=z0-z1
      if(stair){
        // Projecting glass stairwell with continuous vertical glazing fins.
        box(x-.92,H*.5+.344,z,1.871,H+.69,depth-1.43,brick)
        box(x-1.925,H*.5+.28,z,1.404,H+.56,depth-3.41,glass)
        box(x-1.387,H+.442,z,3.29,.49,depth-.29,white)
        box(x-1.387,H+.774,z,3.355,.187,depth-.226,snow)
        wall(x-1.278,z,2.624,depth-1.451)
        for(let i=0;i<=4;i++){
          box(x-2.68,H*.5+.11,z+(i-2)*(depth-3.42)/4,.17,H+.22,.117,white)
        }
        for(let i=0;i<8;i++){
          box(x-2.003,.316+i*F/2,z,1.406,.131,depth-3.338,cream)
        }
        for (const t of [-1,1]){
          box(x-.983,H*.5,z+t*(depth/2-.931),2.078,H,.34,brick)
        }
      } else {
        box(x-.087,H-1.509,z,.214,2.52,depth,white)
        if(id===1||id===4) {
          for(let ix=0;ix<4;ix++) for(let iz=0;iz<4;iz++){
            box(x-.205,H-.93-.441*ix,z+(iz-1.5)*1.065,.043,.242,.298,shade)
          }
        } else {
          for(let i=0;i<8;i++) box(x-.2,H-.73-.236*i,z,.077,.049,depth,shade)
        }
        sign('①②③④⑤⑥'[id-1],x-.083,H-4.939,z,1.295,1.32,'#efbf6d',null,-PI/2,'bold 80px "Microsoft YaHei",sans-serif')
      }
      for (let j=1;j<=3;j++){
        if(!stair) box(x-.043,F*j-.155,z,.163,.162,depth+.115,white)
        box(x+2.714,F*j-.155,z0+.039,5.446,.169,.12,white)
      }
      for (const s of [-1,1]) box(x-.112,H/2,z+s*(depth/2-.368),.225,H,.146,cream)
      const top=stair?H-1.442:H-2.012
      sign(id+'号教学楼',x+2.662,top,z0+.092,4.269,.897,'#f6ce83',null)
    }

    // Cap the far end with a stack of open landings. Ground level is a
    // passage to the lake or to the track, rather than a sealed end wall.
    function landings(x0,x1,front,back) {
      const x=(x0+x1)/2,z=(front+back)/2,w=x1-x0,d=front-back
      for(let i=1;i<=3;i++) {
        const base=F*i
        box(x,base-.21,z,w+.6,.426,d+.632,white)
        box(x,base-.427,z,w+.43,.202,d+.39,shade)
        box(x,base+.419,z,.487,.84,d-.52,shade)
        for (const t of [-1,1]) {
          box(x,base+.272,z+t*d*.5,w,.55,.164,cream)
          box(x,base+.752,z+t*d*.5,w,.058,.09,metal)
          box(x,base+1.01,z+t*d*.5,w,.09,.156,white)
          box(x,base+.54,z+t*d*.5,.127,1.1,.103,metal)
        }
        box(x1,base+.29,z,.168,.587,d,cream)
        box(x1,base+.768,z,.117,.049,d,metal)
        box(x1,base+1.035,z,.135,.097,d,white)
      }
      for(const t of [-1,0,1]) {
        box(x1-.2,H/2,z+t*(d/2-.251),.51,H,.493,white)
        wall(x1-.2,z+t*(d/2-.251),.5,.493)
      }
      box(x0-.17,H*.5,z,.44,H,d+.113,brick)
      wall(x0-.17,z,.44,d)
    }

    function hall(n,x0,x1,front,back,axis,rooms) {
      const id = side>0?n:n+3, z=(front+back)/2, d=front-back
      const end = x1 - 5.9, width=end-x0, x=(x0+end)/2
      const galleryStart=x0+5.482, recess=2.45
      const closedStart=axis+4.07, galleryEnd=n===1 ? end : axis-4.07
      const passage=n!==1
      function plinth(a,b) {
        const center=(a+b)/2
        box(center,H/2,z-recess/2,b-a,H,d-recess,brick)
        wall(center,z-recess/2,b-a,d-recess)
        box(center,.271,z-recess/2,b-a+.048,.548,d-recess+.046,brown)
      }
      if (passage) {
        plinth(x0,axis-2.613)
        plinth(axis+2.613,end)
        box(axis,H/2+1.782,z-recess/2,5.224,H-3.564,d-recess,brick)
        box(axis,3.496,z-recess/2,5.278,.17,d-recess+.18,cream)
        for (const s of [-1,1]) {
          box(axis+2.61*s,1.762,z-recess/2,.153,3.537,d-recess+.018,white)
          box(axis+2.516*s,.405,z-recess/2,.106,.797,d-recess+.02,copper)
          box(axis+2.688*s,1.762,back-.081,.426,3.537,.253,cream)
          box(axis+2.688*s,1.762,front-2.432,.426,3.537,.253,cream)
        }
        for(let j=0;j<3;j++) {
          box(axis,3.395,back+1.76+3.292*j,1.485,.076,.271,metal)
          box(axis,3.349,back+1.76+3.292*j,1.401,.046,.211,'lit')
        }
        box(axis,H/2+1.981,front-2.354,7.95,H-3.962,.217,concrete)
        for(let j=1;j<=3;j++){
          windowBay(axis,j*F,front-2.237,4.866,1,true)
          for(const s of [-1,1]) box(axis+3.247*s,F*j+1.353,front-2.223,1.027,2.683,.121,metal)
        }
      } else plinth(x0,end)
      box(x0+2.746,H/2,front-recess/2,5.492,H,recess,brick)
      wall(x0+2.746,front-recess/2,5.492,recess)
      if(n!==1) {
        const length=end-closedStart
        box(end-length/2,H/2,front-recess/2,length,H,recess,brick)
        wall(end-length/2,front-recess/2,length,recess)
        box(end-length/2,.287,front+.073,length,.586,.173,brown)
        classrooms(closedStart,end,front,rooms,1)
      }
      const galleryBays=n===1?7:4
      classrooms(galleryStart,galleryEnd,front-recess,galleryBays,1,true)
      gallery(galleryStart,galleryEnd,front,galleryBays)
      classrooms(x0+1.473,end-.74,back,Math.round(width/4.786),-1,false,passage?axis:null)
      endTower(x0,front,back,id,n===2)
      landings(end,x1,front,back)
      roof(x0,x1,front,back)
    }

    hall(1,40,89,-22,-34,83.1,0)
    hall(2,32,107,-54,-67,64.55,7)
    hall(3,56,111,-85,-97,81.74,4)

    // A bridge's long axis follows the two points. +v looks inwards.
    function bridge(ax,az,bx,bz,width,outer=false) {
      const dist=Math.hypot(bx-ax,bz-az), angle=-Math.atan2(bz-az,bx-ax)
      const dx=(bx-ax)/dist, dz=(bz-az)/dist, l=width/2
      const X=(u,v)=>ax+u*dx-v*dz, Z=(u,v)=>az+u*dz+v*dx
      const slab=(u,h,v,w,y,d,c)=>box(X(u,v),h,Z(u,v),w,y,d,c,angle)
      const top=outer?2:4, n=3, step=dist/n, mid=dist/2
      for(let i=1;i<=top;i++) {
        const y=i*F
        slab(mid,y-.176,0,dist+.11,.367,width+.16,cream)
        for(const t of [-1,1]) {
          slab(mid,y-.389,t*(l-.173),dist+.14,.694,.475,white)
          slab(mid,y-.682,t*(l-.17),dist+.14,.085,.495,shade)
          if(i===top) {
            slab(mid,y+.141,t*l,dist+.13,.292,.225,white)
            slab(mid,y+.349,t*l,dist+.14,.141,.292,snow)
          } else if (outer && t===-1) {
            // The outside perimeter has a sheltered, windowed upper storey.
            slab(mid,y+.662,-l,dist,1.348,.31,brick)
            slab(mid,y+2.206,-l,dist,1.747,.15,glass)
            slab(mid,y+3.361,-l,dist,.627,.33,white)
            for(let j=1;j<2*n;j++) slab(j*step/2,y+2.088,-l,.288,2.029,.368,white)
            slab(mid,y+2.629,-l,dist,.061,.231,metal)
            slab(mid,y+1.302,-l,dist,.103,.451,snow)
          } else {
            slab(mid,y+.317,t*(l-.112),dist,.644,.148,concrete)
            slab(mid,y+.826,t*(l-.089),dist,.058,.082,metal)
            slab(mid,y+1.036,t*(l-.067),dist,.093,.129,white)
            for(let j=1;j<3*n;j++) slab(j*step/3,y+.553,t*(l-.056),.092,1.088,.131,metal)
          }
        }
      }
      slab(mid,top*F+.087,0,dist+.062,.13,width,snow)
      for(let i=0;i<=n;i++) {
        const u=.381+i*(dist-.762)/n
        for (const t of [-1,1]) {
          const v=t*(l-.222)
          slab(u,top*F/2,v,.57,top*F,.614,outer && t<0 ? brick : white)
          slab(u,.289,v,.645,.584,.69,shade)
          wall(X(u,v),Z(u,v),.598,.635,angle)
        }
      }
      // Recessed downlights at the soffit.
      for(let i=0;i<n;i++) {
        slab((i+.5)*step,F-.381,0,1.49,.073,.389,metal)
        slab((i+.5)*step,F-.429,0,1.32,.039,.265,'lit')
      }
    }

    function rotunda(x,z,r,steps,banner) {
      const segments=24, mid=PI/segments, l=2*r*Math.sin(mid)
      const crown=steps?3:4
      if(steps) {
        // Three low concentric treads join the square to the covered walk.
        for(let i=0;i<3;i++) {
          const h=.157*(i+1)
          cyl(x,h/2,z,r+(2-i)*.382,h,i===2?paving:cream,48)
        }
        courts.push([side*x,z,r])
      }
      for(let i=1;i<=crown;i++) {
        const base=F*i
        cyl(x,base-.28,z,r,.552,white,segments)
        cyl(x,base-.474,z,r+.047,.101,shade,segments)
        cyl(x,base-.187,z,r+.071,.103,concrete,segments)
        if(i===crown) {
          cyl(x,base+.18,z,r+.042,.378,cream,segments)
          cyl(x,base+.429,z,r+.105,.172,snow,segments)
        }
      }
      // Each straight run is tangent to the round floor plate.
      for(let i=0;i<segments;i++){
        const a=(2*i+1)*mid, c=Math.cos(a),s=Math.sin(a), angle=a-PI/2
        const chord=(rad,y,w,h,d,mat)=>box(x-rad*c,y,z+rad*s,w,h,d,mat,angle)
        // Leave the connections through to the main corridor clear.
        const crossing = steps ? Math.abs(r*c)<3.17 : s<.05
        if (crossing) continue
        const radius=r*Math.cos(mid)
        for (let k=1;k<crown;k++) {
          const base=k*F
          chord(radius-.107,base+.358,l+.015,.722,.126,concrete)
          chord(radius-.037,base+.388,l-.193,.484,.036,cream)
          chord(radius-.087,base+.837,l+.028,.048,.059,metal)
          chord(radius-.084,base+1.036,l+.031,.095,.131,white)
          chord(radius-.081,base+.583,.084,1.051,.106,metal)
        }
        if (banner && c>.49) {
          chord(radius+.177,7.841,l+.08,1.102,.101,0xc72426)
          chord(radius+.192,8.409,l+.08,.045,.096,snow)
          const text = '厚德博雅笃学敏行'
          const n=(i+4)%segments
          const rr=radius+.242
          sign(text[side===1?n:7-n],x-rr*c,7.859,z+rr*s,.829,.813,'#fff3d5',null,angle)
        }
      }
      for(let j=0;j<8;j++) {
        const a=(j+.5)*PI/4, c=Math.cos(a),s=Math.sin(a)
        if(!steps && s<0) continue
        const px=x-(r-.21)*c,pz=z+(r-.21)*s
        cyl(px,crown*F/2,pz,.257,crown*F,white)
        cyl(px,.565,pz,.301,1.13,shade)
        wall(px,pz,.54,.54)
      }
      if(steps) {
        for(const t of [-1,1]) {
          box(x,F/2,z+t*3.21,1.107,F,1.232,white)
          box(x,.927,z+t*3.21,1.249,1.018,1.376,brick)
          wall(x,z+t*3.21,1.25,1.377)
        }
        for(let i=-5;i<=5;i++) {
          const zz=i*1.194
          box(x,F-.572,z+zz,2*Math.sqrt((r-.28)**2-zz**2),.077,.156,metal)
        }
      }
    }

    bridge(43.06,-54,43.06,-34,5.77)
    bridge(66.07,-85,66.07,-67,5.55)
    bridge(70,-118.79,70,-97,5.27)
    bridge(104.2,-56,86.51,-29,4.93,true)
    bridge(108.37,-91,103.46,-63,4.93,true)
    rotunda(43.06,-44,8.36,true,true)
    rotunda(66.07,-76,7.76,true,false)
    rotunda(64.55,-54.94,4.23,false,false)
    rotunda(81.74,-85.94,4.23,false,false)

    function bed(x,z,w,d) {
      box(x,.134,z,w,.227,d,0x998b84)
      box(x,.261,z,w+.016,.082,d+.017,cream)
      box(x,.318,z,w-.155,.095,d-.152,snow)
    }
    function bench(x,z,dir) {
      for(const s of [-1,1]) {
        box(x+s*.882,.253,z,.138,.455,.632,frame)
        box(x+s*.882,.609,z-dir*.269,.082,.729,.113,metal)
      }
      for(let j=0;j<4;j++) box(x,.474,z-.206+j*.142,2.205,.092,.122,brown)
      for(let j=0;j<3;j++) box(x,.671+j*.131,z-dir*.272,2.205,.108,.088,0x926553)
      box(x,1.007,z-dir*.274,2.213,.086,.13,snow)
      box(x,.553,z-dir*.167,2.11,.089,.241,snow)
      wall(x,z,2.189,.619)
    }
    // The view from the sculpture includes a broad tree at each corner
    // and tightly clipped shrubs beneath the red arcade.
    bed(37.66,-19.581,5.511,3.761)
    tree(37.66,-19.581,13.37,'broad')
    for(const t of [-1,1]) bush(37.66+t*1.821,-19.385,1.504,1.065,1.563)
    bed(62.157,-20.431,39.711,2.149)
    for(let i=0;i<19;i++) {
      const x=43.538+i*2.069
      const h=1.151+rand()*.396
      api.ball(x*side,.324+h*.342,-20.432,1.096,h*.593,1.013,i%3===1?0x47584a:0x4c403b)
      api.ball(x*side,.324+h*.669,-20.432,.945,h*.334,.846,snow)
    }
    wall(62.157,-20.431,39.22,1.92)
    // Gardens and benches frame an uninterrupted east-west path
    // through each of the two colonnaded courtyards.
    bed(65.957,-35.884,33.05,2.349)
    bed(84.729,-52.231,29.452,2.193)
    bed(86.829,-68.793,27.21,2.139)
    bed(94.283,-83.309,16.39,1.943)
    for(let j=0;j<5;j++) {
      const x=52+j*6.86
      tree(x,-35.889,7.511+rand()*2.9,j%2?'bare':'broad')
      bush(x+1.673,-35.814,2.711,.982,1.688)
    }
    for(let j=0;j<4;j++) {
      const x=72.08+j*7.53
      tree(x,-52.179,6.951+rand()*2.66,j%2?'broad':'bare')
      bush(x+1.978,-52.258,3.23,1.21,1.58)
      const v=75.036+j*7.151
      tree(v,-68.824,7.128+rand()*2.425,j%2?'bare':'broad')
      bush(v+1.678,-68.689,2.97,1.099,1.498)
    }
    for(let j=0;j<3;j++) {
      const x=88.288+j*5.569
      tree(x,-83.231,7.242+rand()*1.933,j===1?'bare':'broad')
      bush(x+1.629,-83.431,2.383,.941,1.58)
    }
    // Low snow-covered planters on either side of the curved entrances.
    for(const [x,z,spread] of [[64.55,-49.614,4.643],[81.74,-81.164,4.744]]){
      // The rounded stair landing wraps the two centre columns, with
      // a clear central passage and two pockets for the sago palms.
      const front=x<70 ? -54.94:-85.94
      for(let j=0;j<6;j++){
        const rise=(j+1)*.143, run=6.91-j*.43
        box(x,rise/2,front+run/2-.19,10.76-j*.22,rise,run+.38,0xbfb3a3)
        box(x,rise-.026,front+run-.026,10.79-j*.22,.058,.083,0xe3ded1)
        for(const t of [-1,1]){
          box(x+t*(5.22-j*.11),rise+.032,front+run-.17,.32,.06,.33,snow)
        }
      }
      for(let j=0;j<6;j++){
        const h=.858-.143*j
        box(x,h/2,front-.56-j*.375,5.14,h,.376,concrete)
      }
      api.floor((wx,wz)=>{
        const v=wz-front, u=Math.abs(wx-side*x)
        if(v< -2.64||v>6.94||u>(v<-.37?2.55:5.32)) return
        return .858*Math.max(0,Math.min(1,(v+2.64)/2.27,(6.94-v)/2.45))
      })
      for(const t of [-1,1]){
        const cx=x+spread*t
        box(cx,.63,front+4.78,1.62,1.27,2.97,brick)
        box(cx,1.285,front+4.78,1.68,.089,3.01,snow)
        api.cycad(side*cx,1.34,front+4.98)
        wall(cx,front+4.78,1.7,3.02)
        api.lamp(side*(cx+t*2.149),z,3.873)
      }
    }
    for (const x of [57.152,73.444]) bench(x,-38.018,1)
    for (const x of [77.821,87.255]) bench(x,-50.162,-1)
    bench(88.714,-70.886,1)
    bench(94.871,-81.271,-1)

    // Three tree pits between the stepped ends of the second and third
    // buildings, as indicated on the plan. No obstacle on the centreline.
    for(const z of [-70.719,-81.402,-91.21]){
      const x=36.819
      bed(x,z,2.181,2.181)
      tree(x,z,7.488+rand()*1.624,'bare')
      for(const t of [-1,1]) {
        api.beam((x+t*.789)*side,.323,z+.478,x*side,2.463,z,.073,.073,brown)
        api.beam(x*side,.323,z-.752,x*side,2.463,z,.069,.069,brown)
      }
      for(let i=0;i<17;i++) {
        const a=rand()*2*PI,rad=.867+rand()*.924
        api.ball((x+Math.cos(a)*rad)*side,4.466+rand()*1.746,z+Math.sin(a)*rad,
          .241,.217,.225,i%2?0xb3554d:0x8b3741)
      }
    }
  }
  api.finishPalms()
  api.floor((x,z)=>{
    for(const [cx,cz,r] of courts) {
      const d=Math.hypot(x-cx,z-cz)
      if(d<r+.89) return .471*Math.min(1,(r+.89-d)/1.05)
    }
  })
}
