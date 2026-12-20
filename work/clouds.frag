#version 300 es
precision highp float;
precision highp sampler3D;
uniform vec2 size;
uniform sampler3D field;
out vec4 result;
const float pi=3.14159265;
const vec3 light=vec3(-.921,-.115,.389);
float noise3(vec3 p){
  vec3 cell=floor(p);
  vec3 f=fract(p);
  return textureLod(field,(cell+f*f*(3.-2.*f)+.5)/128.,0.).r;
}
float fbm(vec3 p){
  float a=.49, v=0.;
  for(int i=0;i<7;i++){
    v+=a*noise3(p);
    p=p.zxy*2.13+vec3(3.17,4.9,1.3);
    a*=.52;
  }
  return v;
}
float curl(vec3 p){
  float v=0.,amp=.53;
  for(int i=0;i<6;i++){
    v+=amp*abs(noise3(p)*2.-1.);
    p=p.yzx*2.09+vec3(4.9,1.3,7.12);
    amp*=.52;
  }
  return v;
}
// A sheared sheet of altocumulus above a thinner broken deck.
float density(vec3 p){
  float h=(p.y-1.)/.28;
  vec3 q=vec3(p.x*.86+p.z*.29,p.y*1.92,p.z-.27*p.x);
  q.x+=.16*h;
  q+=vec3(18.14,5.12,9.41);
  vec3 warp=vec3(noise3(q*1.91),noise3(q.yzx*1.38),noise3(q.zxy*1.37))-.5;
  q+=.27*warp;
  float base=noise3(q*1.045)*.52+noise3(q*2.27)*.28+noise3(q*4.68)*.2;
  float ridge=1.-abs(h-.43)*1.93;
  float shape=base+.23*ridge-.684;
  if(shape<-.1)return 0.;
  float billow=curl(q*6.77);
  float detail=curl(q*28.43);
  float body=shape+.39*(.26-billow)+.19*(.304-detail);
  return smoothstep(-.05,.16,body)*smoothstep(0.,.16,h)*(1.-smoothstep(.71,1.,h));
}
float fiber(vec2 p) {
  vec3 q=vec3(p.x*.61+p.y*.16,p.y*1.6-p.x*.26,46.67);
  q.y+=.57*fbm(q*.77)+.21*fbm(q*2.3);
  q.x+=.31*fbm(q+11.);
  float veil=fbm(q*1.35);
  float strands=fbm(q*vec3(2.9,12.,1.));
  return smoothstep(.30,.723,veil*.59+strands*.41+.05);
}
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  float az=(uv.x-.5)*2.*pi, el=uv.y*.5*pi;
  vec3 dir=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
  vec3 travel=dir/sqrt(dir.y*dir.y+.009);
  travel.y=1.;
  vec3 toSun=normalize(vec3(-.90,.21,.38));
  float gap=smoothstep(.05,.28,distance(dir,toSun));
  float air=smoothstep(.015,.16,dir.y);
  float total=0., lit=0.;
  const int steps=88;
  float stepSize=.28/float(steps);
  float optical=stepSize*21./(.45+.55*dir.y);
  for(int i=0;i<steps;i++){
    vec3 p=(1.+stepSize*(float(i)+.5))*travel;
    float d=density(p)*gap;
    if(d>.001){
      float opacity=(1.-exp(-optical*d))*(1.-total);
      float shadow=.037*density(p+light*.028)+.082*density(p+light*.084)
        +.126*density(p+light*.18)+.23*density(p+light*.356)+.28*density(p+light*.686);
      float sun=exp(-shadow*9.5);
      lit+=opacity*sun;
      total+=opacity;
      if(total>.998)break;
    }
  }
  result=vec4(total*air,lit*air,fiber(travel.xz),1.);
}
