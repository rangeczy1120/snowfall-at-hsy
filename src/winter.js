import * as T from 'three';
import {atmosphere, eveningSun, sunsetUniforms, sunEffects} from './sunset.js';

// Seamlessly tiled noise. Separate bands for wisps, wind-blown drifts and ice grains.
function noiseMap(rand) {
  const n=512, data=new Uint8Array(n*n*4);
  const noise = f => {
    const a=Float32Array.from({length:f*f},rand);
    return (u,v)=>{
      const x=Math.floor(u), y=Math.floor(v), i=(x+1)%f, j=(y+1)%f;
      let p=u-x,q=v-y;p=p*p*(3-2*p);q=q*q*(3-2*q);
      return (a[x+y*f]*(1-p)+a[i+y*f]*p)*(1-q)+(a[x+j*f]*(1-p)+a[i+j*f]*p)*q;
    }
  };
  const layers=[4,8,16,32,64,128,256].map(noise);
  for(let i=0;i<n*n;i++){
    let t=0, s=0;
    for(let j=0;j<7;j++){
      let scale=(4<<j)/n, f=layers[j]((i%n)*scale,Math.floor(i/n)*scale);
      t+=f*(.59**j);if(j>2)s+=f*(.62**(j-3));
    }
    data[4*i]=t*108;data[4*i+1]=s*115;data[4*i+2]=rand()*255;data[4*i+3]=255;
  }
  const map=new T.DataTexture(data,n,n);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true; map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true;
  return map;
}

export function weather(scene,renderer,rand) {
  const grain={value:noiseMap(rand)}, eve={value:0}, clock={value:0};
  const sunset = sunsetUniforms();
  const sunDir=new T.Vector3(-.81,.73,.51).normalize();
  const sky = new T.Mesh(new T.SphereGeometry(780,40,20),new T.ShaderMaterial({
    side:T.BackSide,fog:false,depthWrite:false, uniforms:{grain,eve,clock,solar:{value:sunDir},...sunset},
    vertexShader:`varying vec3 d;
      void main(){d=position; gl_Position = projectionMatrix * viewMatrix * vec4(position+cameraPosition,1.0);}`,
    fragmentShader:`
      varying vec3 d;
      uniform vec3 solar;
      uniform sampler2D grain;
      ${atmosphere}
      ${sunEffects}
      void main(){
        vec3 ray=normalize(d);
        float y=max(0.,ray.y);
        vec2 uv=ray.xz/(y+.18)*.085 + vec2(clock*.0006,0.);
        float f=texture2D(grain,uv).r*.76 + texture2D(grain,uv*3.6).r*.24;
        float band=smoothstep(.26,.73,f)*smoothstep(.0,.15,y);
        float cosine=max(0.,dot(solar,ray));
        vec3 horizon=vec3(.885,.92,.946);
        vec3 upper=vec3(.38,.595,.78);
        vec3 col=mix(horizon,upper,1.-exp(-y*2.75));
        col=mix(col,vec3(1.,.985,.98),band*.86);
        col+=vec3(1.,.73,.42)*(.20*pow(cosine,9.)+.24*pow(cosine,125.)+.76*smoothstep(.9992,.99965,cosine));
        if(eve>.0001){
          vec3 dusk=sunAndRays(ray,twilight(ray,0.));
          float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
          col=mix(col,dusk+dither/255.,eve);
        }
        gl_FragColor=vec4(col,1.);
      }`
  }));
  sky.renderOrder=-100; sky.frustumCulled=false; scene.add(sky);
  const hemi = new T.HemisphereLight(0xd1e5ff,0xe0d4cf,2.42), sun=new T.DirectionalLight(0xffedd5,1.92);
  sun.position.copy(sunDir).multiplyScalar(480);sun.target.position.set(0,0,-24);sun.position.add(sun.target.position);
  sun.castShadow=true;
  const m=Math.min(4096, renderer.capabilities.maxTextureSize);
  sun.shadow.mapSize.set(m,m);
  Object.assign(sun.shadow.camera,{left:-245,right:245,top:205,bottom:-205,near:80,far:870});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.000054;sun.shadow.normalBias=.056;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  scene.add(hemi,sun,sun.target);scene.fog=new T.FogExp2(0xe2ebf1,.00455);
  const occlusion=document.createElement('canvas');occlusion.width=occlusion.height=2048;
  const g=occlusion.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2048,2048);
  g.translate(1024,1024);g.scale(3.2,3.2);g.translate(-48,38);
  function shade(x,z,w,d,angle=0,strength=.24){
    g.save();g.translate(x,z);g.rotate(-angle);
    for(let i=0;i<6;i++){
      const b=.12+i*.29;
      g.fillStyle='rgba(15,23,28,'+(strength/(i+3.2))+')';
      g.beginPath();g.roundRect(-w/2-b,-d/2-b,w+2*b,d+2*b,b);g.fill();
    }
    g.restore();
  }
  const ao={value:new T.CanvasTexture(occlusion)};ao.value.flipY=false;
  // Pool the glow beneath each lamp into one inexpensive ground texture.
  const pools=document.createElement('canvas');
  pools.width=pools.height=1024;
  const lamps=pools.getContext('2d');
  lamps.fillStyle='black';
  lamps.fillRect(0,0,1024,1024);
  lamps.translate(512,512);
  lamps.scale(1.6,1.6);
  lamps.translate(-48,38);
  lamps.globalCompositeOperation='lighter';
  const lightMap={value:new T.CanvasTexture(pools)};
  lightMap.value.flipY=false;
  function lightPool(x,z,radius){
    const falloff=lamps.createRadialGradient(x,z,0,x,z,radius);
    falloff.addColorStop(0,'#fff');
    falloff.addColorStop(.4,'#777');
    falloff.addColorStop(1,'#000');
    lamps.fillStyle=falloff;
    lamps.fillRect(x-radius,z-radius,radius*2,radius*2);
  }
  function paint(type, color,opts={}) {
    const mat=new T.MeshLambertMaterial({color,...opts});
    mat.customProgramCacheKey=()=>type;
    mat.onBeforeCompile = sh =>{
      Object.assign(sh.uniforms,{grain,ao,eve,clock,lightMap,...sunset});
      sh.vertexShader='varying vec3 wp; varying vec3 wn;\n'+sh.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 localWorld=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          localWorld=instanceMatrix*localWorld;
        #endif
        wp=(modelMatrix*localWorld).xyz;
        wn=inverseTransformDirection(transformedNormal,viewMatrix);
      `);
      sh.fragmentShader='varying vec3 wp; varying vec3 wn; uniform sampler2D grain,ao,lightMap;\n'+atmosphere+sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 V=normalize(cameraPosition-wp);
        vec3 N=normalize(wn);
        vec2 surf=abs(N.y)>.7 ? wp.xz : vec2(abs(N.x)>.7?wp.z:wp.x,wp.y);
        vec3 grit=texture2D(grain,surf*.135).rgb;
        float foot=texture2D(ao,(wp.xz-vec2(48.,-38.))/640.+.5).r;
        float occ=mix(.48+.52*foot,1.,smoothstep(.0,1.55,wp.y));
        diffuseColor.rgb*=.936+.088*grit.g+.04*grit.b;
        ${type==='brick'?`
           vec2 st=surf*vec2(3.9,10.5);
           st.x+=.5*mod(floor(st.y),2.);
           vec2 edge=abs(fract(st)-.5);
           vec2 joint=smoothstep(vec2(.465,.435),vec2(.505,.495),edge);
           float tile=texture2D(grain,(floor(st)+.5)/512.).b;
           diffuseColor.rgb*=.84+.28*tile+.065*grit.r;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.315,.25),max(joint.x,joint.y)*.39*(1.-smoothstep(12.,39.,length(wp-cameraPosition))));
        `:''}
        ${type==='glass'?`
           float k=reflect(-V,N).y;
           float shine=smoothstep(-.15,.6,k);
           float skyline=smoothstep(.07,.10,k-.22*texture2D(grain,vec2(surf.x*.002,.1)).g);
           vec3 refl=mix(vec3(.04,.093,.13),vec3(.31,.48,.60),shine*.58+skyline*.42);
           float edge=pow(1.-abs(dot(V,N)),2.);
           diffuseColor.rgb=mix(refl,diffuseColor.rgb,.23)*(.81+.23*grit.r);
           totalEmissiveRadiance+=refl*(.13+.5*edge);
           if(eve>.001){
             vec3 bounce=reflect(-V,N);
             vec3 reflected=twilight(bounce,2.1);
             float highlight=pow(max(dot(bounce,west),0.),630.);
             float visibleSky=smoothstep(-.02,.28,k+.022*grit.g);
             vec3 eveningRefl=pow(max(reflected,vec3(0.)),vec3(2.2))*(.34+.28*edge);
             totalEmissiveRadiance=mix(totalEmissiveRadiance,
               visibleSky*(eveningRefl+vec3(1.,.55,.19)*highlight),eve);
             diffuseColor.rgb*=1.-.65*eve;
           }
        `:''}
        ${type==='ground'||type==='paving'||type==='rock'||type==='track'?`
           vec3 wind=texture2D(grain,wp.xz/37.).rgb;
           float powder=wind.r*.66+grit.r*.28+grit.g*.13+wind.g*.08-.06;
           float coat=smoothstep(.26,.73,powder);
           ${type==='paving'||type==='rock'?`
            vec2 st=wp.xz*vec2(.96,1.34);
            ${type==='rock'?'st.x+=mod(floor(st.y),2.)*.5;':''}
            vec2 gap=smoothstep(vec2(.476),vec2(.5),abs(fract(st)-.5));
            float mortar=max(gap.x,gap.y)*(1.-smoothstep(10.,41.,length(cameraPosition-wp)));
            float tile=texture2D(grain,(floor(st)+.5)/512.).b;
            diffuseColor.rgb*=.77+.24*tile+.12*grit.r-.27*mortar;
            ${type==='paving'?`
              vec2 grid=abs(fract(vec2(wp.x,wp.z+61.6)/8.25+.5)-.5);
              vec2 edgeAA=clamp(fwidth(wp.xz)/16.5,.00001,.05);
              vec2 gridLine=1.-smoothstep(vec2(.031)-edgeAA,vec2(.031)+edgeAA,grid);
              float seam=max(gridLine.x,gridLine.y);
              float redGrid=seam*step(wp.z,-24.)*step(-103.,wp.z)*step(abs(wp.x),63.);
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.136,.105),redGrid);
              powder-=.128*redGrid;
            `:''}
            coat=smoothstep(.34,.69,powder);
           `:''}
           vec3 crystals=texture2D(grain,wp.xz*.52).rgb;
           vec3 snow=vec3(.82,.88,.94)*(.84+.135*grit.r+.082*grit.g+.045*grit.b+.073*crystals.g+.068*crystals.b);
           snow+=smoothstep(.91,1.,crystals.b)*.33;
           diffuseColor.rgb=mix(diffuseColor.rgb,snow,${type==='ground'?'1.':type==='track'?'.16+coat*.65':'.16+coat*.79'});
           vec3 snowRay=reflect(-V,N);
           float sheen=pow(max(0.,dot(west,snowRay)),19.);
           float frost=.58+.63*grit.g+.35*crystals.r;
           totalEmissiveRadiance+=eve*vec3(.185,.064,.025)*sheen*frost*foot;
           // Low sun catches the facets of wind-polished patches. A narrow
           // horizontal lobe and a broad vertical one make a broken streak
           // that changes direction with the eye over the snow.
           if(eve>.001 && sheen>.004 && N.y>.8){
             float across=dot(snowRay.xz,vec2(west.z,-west.x));
             float ripple=(grit.r-.5)*.173+(crystals.g-.5)*.12;
             float width=.04+.11*wind.r;
             float offset=(across+ripple)/width;
             float strip=exp(-offset*offset-8.*pow(abs(snowRay.y-west.y),2.));
             float facets=smoothstep(.41,.77,crystals.r*.38+grit.g*.24+wind.r*.38);
             float shimmer=pow(crystals.b,12.)*.33;
             float gold=strip*(.028+.31*facets+shimmer)*sheen;
             totalEmissiveRadiance+=eve*vec3(1.,.438,.146)*gold*foot*foot;
           }
           float pool=texture2D(lightMap,(wp.xz-vec2(48.,-38.))/640.+.5).r;
           totalEmissiveRadiance+=eve*pool*foot*vec3(.488,.173,.047);
           occ*=foot;
        `:''}
        ${type==='ice'?`
           float edge=pow(1.-max(dot(N,V),0.),3.);
           float f=texture2D(grain,wp.xz*.047).r;
           diffuseColor.rgb=mix(vec3(.124,.235,.302),vec3(.53,.72,.83),edge+f*.4);
           diffuseColor.rgb+=smoothstep(.64,.76,grit.r)*.14+.07*grit.g;
           if(eve>.001){
             vec3 normalIce=normalize(N+vec3(grit.r-.5,0.,grit.g-.5)*.083);
             vec3 skyRay=reflect(-V,normalIce);
             vec3 light=twilight(skyRay,2.8);
             float glint=pow(max(0.,dot(west,skyRay)),338.);
             diffuseColor.rgb*=1.-.61*eve;
             totalEmissiveRadiance+=eve*(light*light*(.36+.42*edge)+vec3(1.1,.64,.21)*glint);
           }
        `:''}
        ${type==='snow'?`diffuseColor.rgb*=.88+.2*grit.r+.053*grit.b;`:''}
        ${type==='city'?`
           vec2 unit=vec2(surf.x*.40,(wp.y-2.)/3.97);
           vec2 inset=abs(fract(unit)-.5);
           float pane=(1.-smoothstep(.30,.39,inset.x))*(1.-smoothstep(.22,.31,inset.y));
           float occupancy=texture2D(grain,(floor(unit)+.5)/512.).b;
           totalEmissiveRadiance+=eve*vec3(1.,.55,.241)*pane*smoothstep(.58,.87,occupancy);
        `:''}
        ${type==='lit'?`totalEmissiveRadiance+=vec3(1.,.51,.169)*(.26+eve*.45);`:''}
        diffuseColor.rgb*=occ;
      `).replace('#include <fog_fragment>',`
        vec3 unfogged=gl_FragColor.rgb;
        #include <fog_fragment>
        #ifdef USE_FOG
          vec3 horizon=horizonTint(-V);
          float scatter=pow(max(dot(-V,west),0.),10.);
          vec3 haze=mix(vec3(.48,.383,.626),horizon,.36+.56*scatter);
          float distanceFog=1.-exp(-pow(.87*fogDensity*length(wp-cameraPosition),2.));
          distanceFog*=1.-.24*smoothstep(6.,65.,wp.y);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(unfogged,haze,distanceFog),eve);
          gl_FragColor.rgb+=eve*vec3(.202,.082,.046)*scatter*(1.-exp(-.006*length(wp-cameraPosition)));
        #endif
      `);
    };
    return mat;
  }
  const flakes=new T.BufferGeometry(), arr=[], speed=[];
  for(let i=0;i<11500;i++){
    arr.push(rand()*48,rand()*25,rand()*48);speed.push(.45+rand()*.74,rand(),rand()*6.28);
  }
  flakes.setAttribute('position',new T.Float32BufferAttribute(arr,3));flakes.setAttribute('speed',new T.Float32BufferAttribute(speed,3));
  const scale={value:1};
  const flakeMat=new T.ShaderMaterial({
    uniforms:{clock,scale,eve},transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 speed;uniform float clock,scale;varying float alpha;
    void main(){
      float t=clock*speed.x;
      vec3 p=position+vec3(t*.71+.68*sin(speed.z+t),-t*1.35,.47*sin(speed.z+t*.68)+.32*t);
      vec3 span=vec3(48.,25.,48.);
      p=mod(p-cameraPosition+span*.5,span)-span*.5;
      vec4 v=viewMatrix*vec4(cameraPosition+p,1.);
      float d=-v.z;
      alpha=(.40+.55*speed.y)*smoothstep(.18,1.8,d)*(1.-smoothstep(16.,24.,length(p)))*smoothstep(-cameraPosition.y,.35-cameraPosition.y,p.y);
      vec3 w=p+cameraPosition;
      float X=abs(w.x);
      vec2 gym=mat2(.9935,-.1138,.1138,.9935)*(w.xz-vec2(166.,62.));
      if((abs(gym.x)<24.8 && abs(gym.y)<50.8 && w.y<16.) ||
         (X<10. && w.z< -98. && w.z> -118. && w.y<15.) ||
         (X>10. && X<30. && w.z<134. && w.z>124. && w.y<5.7) ||
         (w.y<16.5 && ((X>40. && X<89. && w.z< -22. && w.z> -34.) ||
          (X>32. && X<107. && w.z< -54. && w.z> -67.) ||
          (X>56. && X<111. && w.z< -85. && w.z> -97.) ||
          length(vec2(X-43.06,w.z+44.))<8.36 || length(vec2(X-66.07,w.z+76.))<7.76 ||
          length(vec2(X-64.55,w.z+54.94))<4.23 || length(vec2(X-81.74,w.z+85.94))<4.23)))alpha=0.;
      gl_PointSize=clamp((.012+speed.y*.037)*scale/max(d,.28),1.55,11.*scale/750.);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`varying float alpha; uniform float eve;
      void main(){
        float r=length((gl_PointCoord-.5)*vec2(1.12,.9));
        gl_FragColor=vec4(mix(vec3(1.,.995,.99),vec3(1.,.901,.845),eve),alpha*(1.-smoothstep(.13,.5,r)));
      }`
  });
  const snow=new T.Points(flakes,flakeMat);snow.frustumCulled=false;snow.renderOrder=100;scene.add(snow);
  let night=0, intensity=1;
  const daySky=new T.Color(0xd1e5ff),nightSky=new T.Color(0x8594d2),dayFloor=new T.Color(0xe0d4cf),nightFloor=new T.Color(0x8e7794),dayFog=new T.Color(0xe2ebf1),nightFog=new T.Color(0xd28a91);
  const daySun=new T.Color(0xffedd5),amberSun=new T.Color(0xff9554);
  let usingSunsetShadow=false;
  function setSnow(level){ intensity=level;flakes.setDrawRange(0,[0,7000,11500][level]);snow.visible=level>0; }
  setSnow(1);
  function update(dt,h){
    const u=1-Math.exp(-dt*3.8);
    eve.value+=(night-eve.value)*u;clock.value+=dt;scale.value=h;
    hemi.color.copy(daySky).lerp(nightSky,eve.value);hemi.groundColor.copy(dayFloor).lerp(nightFloor,eve.value);
    // The architecture is static. Refresh the cached shadow map once at
    // the darkest point of each transition, when the key light changes.
    const dusk=eve.value>.52;
    if(usingSunsetShadow!==dusk){
      usingSunsetShadow=dusk;
      sun.position.copy(dusk?eveningSun:sunDir).multiplyScalar(480).add(sun.target.position);
      renderer.shadowMap.needsUpdate=true;
    }
    sun.color.copy(daySun).lerp(amberSun,eve.value);
    sun.intensity=1.92-.22*eve.value-1.43*Math.sin(Math.PI*eve.value);
    scene.fog.color.copy(dayFog).lerp(nightFog,eve.value);scene.fog.density+=(.00425+intensity*.00048-scene.fog.density)*u;
  }
  return {paint,shade,lightPool,update,setSnow,night(v){night=v},sun,grain,eve};
}
