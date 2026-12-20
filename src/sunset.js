import * as T from 'three';
import cloudsUrl from './clouds.webp';

// The sky and its reflections sample the same hemisphere. Optical data are
// integrated in work/clouds.frag and embedded by esbuild for offline use.
export const eveningSun = new T.Vector3(-.9,.21,.38).normalize();

export function sunsetUniforms() {
  const atlas = new T.TextureLoader().load(cloudsUrl);
  atlas.wrapS = T.RepeatWrapping;
  atlas.anisotropy = 4;
  return { cloudMap:{value:atlas}, west:{value:eveningSun} };
}

// All sky colours are display-referred. Materials convert reflected light
// back to linear radiance before combining it with their own illumination.
export const atmosphere = `
uniform vec3 west;
uniform sampler2D cloudMap;
uniform float eve, clock;

vec2 hemisphere(vec3 ray) {
  float longitude=atan(ray.x,-ray.z)*.159154943+.5;
  float latitude=asin(clamp(ray.y,0.,1.))*.636619772;
  return vec2(longitude,latitude);
}

vec3 horizonTint(vec3 ray) {
  float backlight=clamp(dot(ray,west)*.5+.5,0.,1.);
  return mix(vec3(.92,.53,.62),vec3(1.,.757,.451),backlight);
}

vec3 twilight(vec3 ray, float blur) {
  float elevation=max(0.,ray.y);
  float towardsSun=clamp(.5+.5*dot(ray,west),0.,1.);
  float distanceToSun=length(ray-west);
  float aureole=exp(-distanceToSun*2.8);
  float low=1.-smoothstep(.015,.68,elevation);

  vec3 atmosphereTop=mix(vec3(.044,.091,.242),vec3(.185,.39,.733),1.-smoothstep(.39,.915,elevation));
  vec3 atmosphereMiddle=mix(vec3(.48,.368,.69),vec3(.745,.428,.58),towardsSun);
  vec3 sky=mix(atmosphereTop,atmosphereMiddle,1.-smoothstep(.19,.53,elevation));
  vec3 rose=mix(vec3(.97,.464,.566),vec3(1.,.592,.357),towardsSun);
  sky=mix(sky,rose,1.-smoothstep(.111,.414,elevation));
  sky=mix(sky,horizonTint(ray),1.-smoothstep(.0,.175,elevation));
  sky+=vec3(.36,.163,.053)*aureole;

  // Advect the two layers at different speeds. Multiplying by ray height
  // preserves the perspective of cloud motion towards the horizon.
  vec2 wind=vec2(.277*sin(clock*.0056),.172*sin(clock*.0037));
  vec3 lowRay=normalize(ray+vec3(wind.x,0.,wind.y)*elevation);
  vec3 highRay=normalize(ray+vec3(wind.x*.42,0.,-wind.y*.3)*elevation);
  vec2 uv=hemisphere(lowRay);
  vec2 highUV=hemisphere(highRay);
  vec2 clouds=textureLod(cloudMap,uv,blur).rg;
  float veil=textureLod(cloudMap,highUV,blur).b;
  float fibers=smoothstep(.18,.94,veil)*smoothstep(.055,.22,elevation);
  vec3 cirrus=mix(vec3(.95,.342,.521),vec3(1.,.815,.521),low*.76+aureole*.49);
  sky=mix(sky,cirrus,fibers*(.68-.47*elevation));
  sky+=vec3(.11,.072,.052)*pow(fibers,3.);

  // Optical depth and the fraction illuminated by the low sun determine
  // the colour of the shaded core, coral underside and thin gold edge.
  float cover=clamp(clouds.r,0.,1.);
  float scattering=clamp(clouds.g/max(.04,cover),0.,1.);
  float bright=smoothstep(.023,.88,scattering);
  vec3 shadow=mix(vec3(.131,.129,.325),vec3(.52,.231,.405),low);
  shadow+=vec3(.415,.158,.054)*aureole;
  vec3 core=mix(shadow,vec3(.976,.283,.395),smoothstep(.0,.61,bright)*.875);
  vec3 rim=mix(vec3(1.,.47,.454),vec3(1.,.861,.452),min(1.,low*.73+aureole*.82));
  vec3 lit=mix(core,rim,smoothstep(.25,1.,bright));
  lit+=vec3(.235,.124,.056)*aureole;
  sky=mix(sky,lit,cover*.984);
  sky=mix(horizonTint(ray),sky,smoothstep(.005,.113,elevation));
  return sky;
}
`;

export const sunEffects = `
vec3 sunAndRays(vec3 ray,vec3 sky){
  float radius=length(ray-west);
  vec3 right=normalize(cross(west,vec3(0.,1.,0.)));
  vec3 up=cross(right,west);
  vec2 delta=vec2(dot(right,ray),dot(up,ray));
  float angle=atan(delta.y,delta.x);
  float beams=texture2D(grain,vec2(.51,.53)+.327*vec2(cos(angle),sin(angle))).r;
  float shafts=smoothstep(.17,.77,beams)*exp(-radius*3.83)*smoothstep(.034,.24,radius);
  sky+=vec3(.141,.081,.033)*shafts;
  sky+=vec3(.11,.172,.044)*exp(-3.9*radius);
  sky+=vec3(.155,.165,.147)*exp(-14.*radius);
  sky+=vec3(.175,.16,.079)*exp(-abs(delta.y)*120.-abs(delta.x)*6.)*max(0.,dot(ray,west));
  float disc=1.-smoothstep(.026,.028,radius);
  sky=mix(sky,vec3(1.,.999,.935),disc);
  return sky;
}
`;
