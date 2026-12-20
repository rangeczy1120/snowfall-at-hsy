// Generate the hemisphere's optical data offline. R is cloud coverage,
// G is the amount of sunlight scattered along the ray, B is high cirrus.
// The three fields are colour graded in the live scene and drift independently.
const {chromium} = require('playwright-core');
const fs = require('node:fs');

async function bake() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']
  });
  try {
    const page=await browser.newPage();
    page.on('console', m=>console.log(m.text().slice(0,300)));
    const program=fs.readFileSync('work/clouds.frag','utf8');
    const width=Number(process.argv[2] || 6144);
    const url=await page.evaluate(({width,program})=>{
      const canvas=document.createElement('canvas');
      canvas.width=width;
      canvas.height=width/4;
      const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false});
      const compile=(type,source)=>{
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        return shader;
      };
      const pass=gl.createProgram();
      gl.attachShader(pass,compile(gl.VERTEX_SHADER,`#version 300 es
        void main(){
          vec2 p=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.);
          gl_Position=vec4(p,0.,1.);
        }`));
      gl.attachShader(pass,compile(gl.FRAGMENT_SHADER,program));
      gl.linkProgram(pass);
      if(!gl.getProgramParameter(pass,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pass));
      gl.useProgram(pass);
      const random=new Uint8Array(128*128*128);
      let seed=391220;
      for(let j=0;j<random.length;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        random[j]=seed>>>24;
      }
      const volume=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_3D,volume);
      gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,128,128,128,0,gl.RED,gl.UNSIGNED_BYTE,random);
      gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.uniform2f(gl.getUniformLocation(pass,'size'),canvas.width,canvas.height);
      gl.uniform1i(gl.getUniformLocation(pass,'field'),0);
      gl.viewport(0,0,width,canvas.height);
      gl.disable(gl.DITHER);
      gl.enable(gl.SCISSOR_TEST);
      for(let y=0;y<canvas.height;y+=64){
        gl.scissor(0,y,width,64);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.readPixels(0,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      }
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL failure');
      return canvas.toDataURL('image/webp',.985);
    },{width,program});
    const data=Buffer.from(url.split(',')[1],'base64');
    fs.writeFileSync('src/clouds.webp',data);
    console.log('Hemisphere',width,width/4,data.length);
  } finally {await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
