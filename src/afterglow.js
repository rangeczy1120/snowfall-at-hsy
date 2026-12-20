import * as T from 'three';
import {eveningSun} from './sunset.js';

// Keep the antialiased, display-referred campus render intact. Only the
// scattered light is integrated at quarter resolution on each axis.
export function afterglow(renderer, eve){
  const quad=new T.PlaneGeometry(2,2);
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const hot=new T.WebGLRenderTarget(1,1,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const glow=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uniforms={
    source:{value:null}, highlights:{value:hot.texture}, wash:{value:glow.texture},
    px:{value:new T.Vector2()}, sun:{value:new T.Vector3()}, eve
  };
  function pass(shader){
    const mesh=new T.Mesh(quad,new T.ShaderMaterial({
      uniforms,depthTest:false,depthWrite:false,
      vertexShader:`varying vec2 st;
        void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 st;
        uniform sampler2D source,highlights,wash;
        uniform vec3 sun;
        uniform vec2 px;
        uniform float eve;
      `+shader
    }));
    mesh.frustumCulled=false;
    return mesh;
  }
  const light=pass(`
    // Store only bright, warm sky and light sources. The foreground
    // objects occlude the sun in this same image, including fine twigs.
    vec4 extract(vec2 p){
      vec3 c=texture2D(source,p).rgb;
      float warmth=min(c.r,.22+c.g);
      float solar=smoothstep(.875,.996,c.r)*smoothstep(.689,.945,c.g);
      return vec4(c*smoothstep(.784,.999,warmth),solar);
    }
    void main(){
      gl_FragColor=.25*(extract(st-px)+extract(st+px)+
        extract(st+vec2(px.x,-px.y))+extract(st+vec2(-px.x,px.y)));
    }`);
  const scatter=pass(`
    vec3 halo(float level){
      vec2 d=px*exp2(level)*1.83;
      return .25*(textureLod(highlights,st+d,level).rgb+
        textureLod(highlights,st-d,level).rgb+
        textureLod(highlights,st+vec2(d.x,-d.y),level).rgb+
        textureLod(highlights,st+vec2(-d.x,d.y),level).rgb);
    }
    void main(){
      vec3 bloom=.47*halo(.8)+.32*halo(2.35)+.21*halo(3.95);
      float shafts=0.;
      if(sun.z>0.){
        vec2 v=st-sun.xy;
        float dist=length(vec2(v.x*px.y/px.x,v.y));
        if(dist<.59){
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          for(int i=0;i<32;i++){
            float k=(float(i)+jitter)/32.;
            vec2 offset=(.025+.975*k*k)*v;
            float r=dist*(.025+.975*k*k);
            shafts+=textureLod(highlights,sun.xy+offset,.15).a*exp(-r*8.);
          }
          shafts*=sun.z*(1.-smoothstep(.05,.59,dist))/32.;
        }
      }
      gl_FragColor=vec4(bloom,shafts);
    }`);
  const finish=pass(`
    void main(){
      vec3 base=texture2D(source,st).rgb;
      vec4 light=texture2D(wash,st);
      vec3 c=base+.075*base*(1.-base)*(2.*base-1.);
      vec3 haze=.17*light.rgb+vec3(.39,.208,.084)*light.a;
      c+=(1.-c)*haze;
      vec2 delta=st-.5;
      c*=1.-.125*dot(delta,delta);
      gl_FragColor=vec4(mix(base,c,eve),1.);
    }`);
  return function composite(camera){
    if(eve.value<.001)return;
    const {width:w,height:h}=renderer.domElement;
    let frame=uniforms.source.value;
    if(!frame || frame.image.width!==w || frame.image.height!==h){
      frame?.dispose();
      frame=uniforms.source.value=new T.FramebufferTexture(w,h);
      frame.magFilter=frame.minFilter=T.LinearFilter;
      uniforms.px.value.set(1/w,1/h);
      hot.setSize(Math.ceil(w/4),Math.ceil(h/4));
      glow.setSize(hot.width,hot.height);
    }
    const sun=uniforms.sun.value;
    sun.copy(eveningSun).multiplyScalar(500).add(camera.position).project(camera);
    const edge=Math.max(Math.abs(sun.x),Math.abs(sun.y));
    const visibility=sun.z<1 && sun.z>0 ? 1-T.MathUtils.smoothstep(edge,.89,1.03) : 0;
    sun.set(.5+.5*sun.x,.5+.5*sun.y,visibility);
    renderer.copyFramebufferToTexture(frame);
    renderer.setRenderTarget(hot); renderer.render(light,ortho);
    renderer.setRenderTarget(glow); renderer.render(scatter,ortho);
    renderer.setRenderTarget(null); renderer.render(finish,ortho);
  };
}
