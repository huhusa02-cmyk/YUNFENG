(async function runGlass(){
'use strict';
// Both ends share one texture library. Local review uses an embedded copy.
const stickerURLs=[
  "assets/stickers/Bull.webp",
  "assets/stickers/Bear.webp",
  "assets/stickers/BTC.webp",
  "assets/stickers/ETH.webp",
  "assets/stickers/USDT.webp",
  "assets/stickers/USD.webp",
  "assets/stickers/K3.webp",
  "assets/stickers/Smile-Original.webp",
  "assets/stickers/Bolt.webp",
  "assets/stickers/Star.webp",
  "assets/stickers/Nib.webp",
  "assets/stickers/Hand-Blue.webp",
  "assets/stickers/ChatGPT.webp"
];
function createGPU(gl){
 const full=`
 out vec2 uv;
 void main(){
   uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   gl_Position=vec4(uv*2.-1.,0.,1.);
 }`;
 const helpers=`
 precision highp float;
 precision highp sampler2D;
 out vec4 frag;
 vec3 toLinear(vec3 c) {
   return mix(c/12.92,pow(max((c+.055)/1.055,vec3(0.)),vec3(2.4)),step(.04045,c));
 }
 vec3 toDisplay(vec3 c) {
   return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
 }
 `;
 function program(vert,fragment){
  const id=gl.createProgram(),locs=new Map();
  for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,helpers+(vert===full?'in vec2 uv;\n':'')+fragment]]){
   const sh=gl.createShader(type);
   gl.shaderSource(sh,'#version 300 es\n'+src);gl.compileShader(sh);
   gl.attachShader(id,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(id);
  if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(id));
  return{id,u(name){
   if(!locs.has(name))locs.set(name,gl.getUniformLocation(id,name));
   return locs.get(name);
  }};
 }
 const screen=gl.createVertexArray();
 function quad(){gl.bindVertexArray(screen);gl.drawArrays(gl.TRIANGLES,0,3)}
 function tex(id,slot=0){
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,id);
 }
 function image(){
  const t=gl.createTexture();tex(t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return t;
 }
 function target(depth=false){
  const texture=image(),fbo=gl.createFramebuffer(),z=depth?gl.createRenderbuffer():null;
  let w=0,h=0;
  function use(){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,w,h)}
  function size(a,b){
   if(w===a&&h===b)return;
   w=a;h=b;tex(texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   use();gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
   if(z){
    gl.bindRenderbuffer(gl.RENDERBUFFER,z);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Invalid render target');
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);tex(null);
  }
  return {use,size,texture};
 }
 function model(data,count,triangles,refine=false){
  const raw=decodeMesh(data);
  if(raw.byteLength!==count*24+triangles*6)throw Error('Incomplete mesh');
  let vertices=new Float32Array(raw.buffer,0,count*6);
  let index=new Uint16Array(raw.buffer,count*24,triangles*3);
  if(refine){
    const curved=curveMidpoints(vertices,index,count);
    vertices=curved.vertices;index=curved.index;count=vertices.length/6;
  }
  const type=index instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(let i=0;i<2;i++){
   gl.enableVertexAttribArray(i);
   gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,i*count*12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const size=index.length;
  return ()=>{gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,size,type,0)};
 }
 return {gl,full,program,quad,tex,image,target,model};
}
// Insert shared cubic midpoints only where a curved edge deviates visibly
// from its chord. Original vertices, ends, profile and spacing stay fixed.
function curveMidpoints(data,faces,n){
 const xyz=data.subarray(0,n*3),normals=data.subarray(n*3);
 const p=new Float32Array((n+faces.length)*3),v=new Float32Array(p.length);
 p.set(xyz);v.set(normals);
 let count=n,offset=0;
 const edges=new Map(),out=new Uint32Array(4*faces.length);
 // The letter export has UV seams and several coincident pole vertices.
 // Weld matching positions with identical lighting before adding edges.
 const welded=new Uint32Array(n),lookup=new Map();
 for(let i=0;i<n;i++){
   const j=i*3,key=p[j]*17+p[j+1]*31+p[j+2]*71;
   const a=lookup.get(key),b=a*3;
   if(a!==undefined&&p[b]===p[j]&&p[b+1]===p[j+1]&&p[b+2]===p[j+2]&&
      v[b]*v[j]+v[b+1]*v[j+1]+v[b+2]*v[j+2]>.999999)welded[i]=a;
   else {welded[i]=i;lookup.set(key,i)}
 }
 function split(a,b){
   const key=a<b?a*n+b:b*n+a;
   const old=edges.get(key);if(old!==undefined)return old;
   const i=a*3,j=b*3;
   const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2];
   const u=x*v[i]+y*v[i+1]+z*v[i+2],w=x*v[j]+y*v[j+1]+z*v[j+2];
   if(Math.abs(w-u)<.006){edges.set(key,-1);return -1}
   const k=count*3;
   const s=1/Math.max(1.e-6,Math.hypot(v[i]+v[j],v[i+1]+v[j+1],v[i+2]+v[j+2]));
   for(let t=0;t<3;t++){
     p[k+t]=.5*(p[i+t]+p[j+t])+.125*(w*v[j+t]-u*v[i+t]);
     v[k+t]=s*(v[i+t]+v[j+t]);
   }
   edges.set(key,count);return count++;
 }
 function triangle(a,b,c){out[offset++]=a;out[offset++]=b;out[offset++]=c}
 function partial(a,b,c,ab,bc){
   triangle(a,ab,c);
   if(bc>=0){triangle(ab,b,bc);triangle(ab,bc,c)}
   else triangle(ab,b,c);
 }
 for(let i=0;i<faces.length;i+=3){
   const a=welded[faces[i]],b=welded[faces[i+1]],c=welded[faces[i+2]];
   if(a===b||b===c||c===a)continue;
   const ab=split(a,b),bc=split(b,c),ca=split(c,a);
   if(ab<0&&bc<0&&ca<0)triangle(a,b,c);
   else if(ab>=0&&ca<0)partial(a,b,c,ab,bc);
   else if(bc>=0&&ab<0)partial(b,c,a,bc,ca);
   else if(ca>=0&&bc<0)partial(c,a,b,ca,ab);
   else{
     triangle(a,ab,ca);triangle(ab,b,bc);
     triangle(ca,bc,c);triangle(ab,bc,ca);
   }
 }
 const vertices=new Float32Array(count*6);
 vertices.set(p.subarray(0,count*3));
 vertices.set(v.subarray(0,count*3),count*3);
 return {vertices,index:out.slice(0,offset)};
}

// Decode the larger contact mesh only when its first frame is needed.
// Each plane is byte-shuffled after a delta on the original 32-bit words.
// Reconstruct the Float32 bit pattern and the triangle order without rounding.
let inflateScript;
async function inflateMesh(bytes){
 if(typeof DecompressionStream==='function'){
  try{
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
   return new Uint8Array(await new Response(stream).arrayBuffer());
  }catch{} // Older implementations can lack this format.
 }
 if(!inflateScript)inflateScript=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='assets/inflate-compat.js';
  script.onload=()=>resolve(window.yunfengInflate);
  script.onerror=reject;
  document.head.append(script);
 });
 return (await inflateScript)(bytes);
}
async function unpackMesh(data,count,triangles){
 const src=await inflateMesh(decodeMesh(data));
 const split=count*24,indices=triangles*3,n=count*6;
 if(src.length!==split+indices*2)throw Error('Incomplete 3D data');
 const raw=new Uint8Array(src.length);
 const words=new Uint32Array(raw.buffer,0,n);
 for(let axis=0;axis<3;axis++){
  let total=0;
  for(let j=axis*2*count,i=axis,end=j+2*count;j<end;j++,i+=3){
   const delta=src[j]|(src[j+n]<<8)|(src[j+n*2]<<16)|(src[j+n*3]<<24);
   words[i]=total=(total+delta)>>>0;
  }
 }
 const faces=new Uint16Array(raw.buffer,split);
 for(let i=0,total=0;i<indices;i++){
  total=(total+src[split+i]+(src[split+i+indices]<<8))&65535;
  faces[i]=total;
 }
 return [raw,count,triangles];
}

function decodeMesh(data){
 if(data instanceof Uint8Array)return data;
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
 const binary=atob(data),raw=new Uint8Array(binary.length);
 for(let i=0;i<raw.length;i++)raw[i]=binary.charCodeAt(i);
 return raw;
}

// Static dark-mode constants. All compositing before the canvas is linear light.
// Passes 1–3 only move a monochrome mask, so they can be combined analytically.
// #11100F -> #351B10. Both renderers use the same display-space endpoints.
const backdrop={low:[17,16,15],high:[53,27,16]};
// The original light field follows the sculpture.
const lightProfile={facets:.625*1.10,power:.021,rx:10.5,ry:5.25};
function ambientLight(cam){
 const {eye,basis:b,word,lens,principal,cover}=cam;
 const x=word[0]-eye[0],y=word[1]-eye[1],z=word[2]-eye[2];
 const depth=Math.max(1,-(x*b[6]+y*b[7]+z*b[8]));
 const kx=.5*lens[0]/depth,ky=.5*lens[1]/depth;
 const profile=lightProfile;
 const cx=.5*(1+principal[0])+kx*(x*b[0]+y*b[1]+z*b[2]);
 const cy=.5*(1+principal[1])+ky*(x*b[3]+y*b[4]+z*b[5]);
 return {cx,cy,rx:Math.min(.495,kx*profile.rx),ry:Math.min(.46,ky*profile.ry),
         power:profile.power*(1-cover),facets:profile.facets};
}
function createAmber(gpu){
 const{gl,program,target,full,tex,quad}=gpu;
 const mask=target(), facets=target(), finished=target();
 const falloff=program(full,`
 uniform float aspect,time;
 uniform vec2 pointer;
 void main(){
   vec2 p=uv;
   p.x=clamp(p.x+.118*sin((2.*uv.y-1.+pointer.y)*7.+.25*time),0.,1.);
   vec2 d=(p-pointer)*vec2(aspect,1.);
   float a=1.-smoothstep(0.,.25,length(d));
   float phase=a+time*.05;
   vec2 rotated=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*d;
   vec2 q=mix(p,pointer+rotated,.5*a);
   float radius=length((clamp(q,0.,1.)-pointer)*vec2(.54*aspect,.46));
   frag=vec4(vec3(1.-smoothstep(.0885,.2655,radius)),1.);
 }`);
 const shard=program(full,`
 uniform float aspect,time;
 uniform vec2 anchor;
 uniform float facetsWeight;
 uniform sampler2D source;
 vec2 seed(vec2 k){
   vec2 hash=fract(sin(mat2(127.1,269.5,311.7,183.3)*k)*43758.5453);
   return .5+.5*sin(5.+.2*time+6.2831*hash);
 }
 void main(){
   vec2 p=16.*(uv-anchor)*vec2(aspect,1.);
   p=vec2(p.x+p.y,.1*(p.y-p.x))*.70710678;
   vec2 cell=floor(p),local=fract(p),chosen=vec2(.5);
   float near1=16.,near2=16.;
   for(int y=-1;y<=1;++y)for(int x=-1;x<=1;++x){
     vec2 off=vec2(x,y),c=seed(cell+off);
     float d=length(c+off-local);
     if(d<near1){near2=near1;near1=d;chosen=c;}
     else near2=min(near2,d);
   }
   float f=smoothstep(0.,.02,near1)*smoothstep(0.,.04,near2-near1);
   vec4 fractured=texture(source,uv+.36*f*(chosen-.5));
   frag=mix(texture(source,uv),fractured,facetsWeight);
 }`);
 const blur=program(full,`
 uniform vec4 pool;
 uniform float ambient;
 uniform float aspect;
 uniform sampler2D source;
 uniform vec3 darkOrange,litOrange;
 uniform vec3 taps[32];
 float randomAngle(vec2 px){
   vec2 k=mod(floor(px),128.);
   return fract(52.982*fract(dot(k,vec2(.06711056,.00583715))));
 }
 void main(){
   float phase=(randomAngle(gl_FragCoord.xy)*6.283185-.5)*.01;
   float a=-6.283185*phase;
   mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec2 stepUV=.003*3.125*.754*.5*vec2(1./aspect,1.);
   float sum=0.;
   for(int i=0;i<32;i++){
     vec2 ray=spin*taps[i].xy;
     sum+=texture(source,uv+stepUV*ray*(1.+taps[i].z*phase)).r;
   }
   // Edge intensity −.82, so even the brightest centre is only 18% of the key.
   // At this range the 9th power in bokeh weighting contributes <0.000001.
   // Precombine the two constant palette endpoints. The original dark
   // composite is affine in the vignette field. Use portfolio hues at each end.
   vec3 outColor=mix(darkOrange,litOrange,sum/32.);
   // Soft finite support keeps the edges of the page dark.
   vec2 dist=(uv-pool.xy)/pool.zw;
   float rolloff=max(0.,1.-dot(dist,dist));
   outColor += vec3(.78, .158, .031) * ambient * rolloff * rolloff;
   frag=vec4(toDisplay(outColor),1.);
 }`);
 const spiral=[];
 for(let r=1,i=0;i<32;i++){
  const theta=i*2.39996323, amp=.025*(1+Math.sin(.1*theta));
  r+=1/r;
  const dist=(r-1)*(1+amp*Math.sin(.7*theta));
  spiral.push(dist*Math.cos(theta),dist*Math.sin(theta),amp*Math.cos(.7*theta));
 }
 gl.useProgram(blur.id);
 gl.uniform3fv(blur.u('taps[0]'),spiral);
 const lin=hex=>hex.map(x=>x<=10?x/3294.6:Math.pow((x/255+.055)/1.055,2.4));
 const warm=[lin(backdrop.low),lin(backdrop.high)];
 let initialized=false;
 let ratio;
 function resize(w,h){
  const nw=Math.max(1,Math.floor(.3*w)),nh=Math.max(1,Math.floor(.3*h));
  ratio=nw/nh;
  for(const target of [mask,facets,finished])target.size(nw,nh);
 }
 function update(t,x,y,small,cam){
  const field=ambientLight(cam);
  if(!initialized){
   initialized=true;
   gl.useProgram(shard.id);gl.uniform1f(shard.u('facetsWeight'),field.facets);
   gl.useProgram(blur.id);
   gl.uniform3fv(blur.u('darkOrange'),warm[0]);
   gl.uniform3fv(blur.u('litOrange'),warm[1]);
  }
  gl.useProgram(blur.id);
  gl.uniform4f(blur.u('pool'),field.cx,field.cy,field.rx,field.ry);
  gl.uniform1f(blur.u('ambient'),field.power);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  for(const [p,out,src] of [[falloff,mask,null],[shard,facets,mask],[blur,finished,facets]]){
   out.use();
   gl.useProgram(p.id);
   gl.uniform1f(p.u('aspect'),ratio);
   if(p!==blur)gl.uniform1f(p.u('time'),t);
   if(p===falloff)gl.uniform2f(p.u('pointer'),x,y);
   if(p===shard)gl.uniform2f(p.u('anchor'),.5,small?-.1:.5);
   if(src)tex(src.texture,0);
   quad();
  }
 }
 return{resize,update,texture:finished.texture};
}

// RG16F velocity in grid cells per second. On devices without float targets,
// pack fractional bits into BA instead. The B offset tags the packed format.
const flowReadGLSL = `
vec2 readFlow(vec4 s) {
  if (s.b < .49) return s.xy;
  return ((s.xy * 255. - 128.) * 128. + s.zw * 255. - vec2(128.,0.)) / 16.;
}`;

const flowGLSL = flowReadGLSL + `
vec3 applyFlow(vec2 p) {
  vec2 offset = readFlow(texture(velocity,p)) / vec2(textureSize(velocity,0));
  if(any(isnan(offset))||any(isinf(offset)))return litScene(p);
  float speed = length(offset);
  if (speed * length(offset * resolution) < .3) return litScene(p);

  // The four exposures of the moving contour have different spectral weights.
  vec3 channel = vec3(0.,.5,1.);
  vec3 radiance = vec3(0.), weights = vec3(0.);
  for (int i=0; i<4; ++i) {
    float t = float(i) / 3.;
    vec3 w = max(cos((t-channel)*1.570796),vec3(0.));
    vec2 point = clamp(p - offset * (speed * (.09 + .30*t)),0.,1.);
    vec3 c = litScene(point);
    radiance += w * c*c;
    weights += w;
  }
  vec3 sheen = cos((.6 + .4*sin(2.*speed) - channel)*vec3(.6,1.,.5)*3.14159);
  // Preserve spectral separation at the contour, but grade the push light
  // to the same orange as the scene instead of a cobalt flash.
  vec3 glint=vec3(sheen.b, .16*sheen.b+.24*max(sheen.g,0.), .065*max(sheen.r,0.));
  vec3 movingColor=sqrt(max(vec3(0.),radiance/weights + .25*smoothstep(.2,.8,speed)*glint));
  return movingColor;
}`;

function makeFlow(gl) {
  const rg = !!gl.getExtension('EXT_color_buffer_float');
  const half = rg || !!gl.getExtension('EXT_color_buffer_half_float');
  const vao = gl.createVertexArray(), program = gl.createProgram();
  function attach(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, '#version 300 es\n' + src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `
    out vec2 p;
    void main() {
      p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(2.*p-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision highp float;
    uniform highp sampler2D field, sourceVelocity;
    uniform vec2 cell;
    uniform vec4 impulse;
    uniform float stepTime;
    uniform int stage;
    in vec2 p;
    out vec4 result;
    ${flowReadGLSL}
    vec2 sampleAt(vec2 q) { return readFlow(texture(field,q)); }
    vec2 stepField() {
      vec2 center = sampleAt(p);
      if (stage == 0) {
        vec2 r = (p-impulse.xy) * vec2(cell.y/cell.x,1.);
        return clamp(center,-1000.,1000.) + impulse.zw * exp(-dot(r,r)/.003);
      }
      if (stage == 4)
        return sampleAt(p - center*cell*stepTime) / (1. + 3.*stepTime);

      vec2 e = sampleAt(p + vec2(cell.x,0.)), w = sampleAt(p - vec2(cell.x,0.));
      vec2 n = sampleAt(p + vec2(0.,cell.y)), s = sampleAt(p - vec2(0.,cell.y));
      if (stage == 1) {
        // First Jacobi iteration starts from zero. Keep divergence in G.
        float div = .5 * (e.x - w.x + n.y - s.y);
        return vec2(-.25*div, div);
      }
      if (stage == 2) return vec2(.25*(e.x+w.x+n.x+s.x-center.y),center.y);
      return readFlow(texture(sourceVelocity,p)) - vec2(e.x-w.x,n.x-s.x);
    }
    void main() {
      vec2 v = stepField();
      if(any(isnan(v))||any(isinf(v)))v=vec2(0.);
      ${half ? 'result = vec4(v,0.,1.);' : `
        vec2 bits = clamp(floor(v*16.+16384.5),0.,32767.);
        result = vec4(floor(bits/128.),mod(bits,128.)+vec2(128.,0.))/255.;
      `}
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const loc = name => gl.getUniformLocation(program, name);
  const stage = loc('stage'), cell = loc('cell'), force = loc('impulse'), time = loc('stepTime');
  gl.useProgram(program);
  gl.uniform1i(loc('field'), 0);
  gl.uniform1i(loc('sourceVelocity'), 1);

  const targets = Array.from({length:4}, () => ({tex: gl.createTexture(), fbo:gl.createFramebuffer()}));
  const [velocity, splat, a, b] = targets;
  const zero = new Float32Array(half ? [0,0,0,0] : [128/255,128/255,128/255,0]);
  let w = 0, h = 0, x, y, dx = 0, dy = 0, ttl = 0;
  function clear() {
    gl.bindFramebuffer(gl.FRAMEBUFFER,velocity.fbo);
    gl.clearBufferfv(gl.COLOR,0,zero);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function resize(width,height,dpr) {
    // Grid size is independent of display DPI.
    const scale = Math.min(160/Math.max(1,Math.min(width,height)), 640/Math.max(1,width,height));
    const nw = Math.max(1,Math.round(width*scale)), nh = Math.max(1,Math.round(height*scale));
    if (nw === w && nh === h) return;
    w = nw; h = nh; x = y = undefined; dx = dy = ttl = 0;
    gl.activeTexture(gl.TEXTURE0);
    for (const t of targets) {
      gl.bindTexture(gl.TEXTURE_2D,t.tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,rg?gl.RG16F:half?gl.RGBA16F:gl.RGBA8,w,h,0,rg?gl.RG:gl.RGBA,half?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Flow target unavailable');
    }
    gl.bindTexture(gl.TEXTURE_2D,null);
    clear();
  }
  function push(u,v) {
    if (x !== undefined && (u !== x || v !== y)) {
      dx += u-x; dy += v-y;
      ttl = .65;
    }
    x = u; y = v;
  }
  function pass(index, input, output) {
    gl.uniform1i(stage,index);
    gl.bindTexture(gl.TEXTURE_2D,input.tex);
    gl.bindFramebuffer(gl.FRAMEBUFFER,output.fbo);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function update(dt) {
    if (ttl <= 0 || !w) return;
    if (dx === 0 && dy === 0) ttl -= dt;
    if (ttl <= 0) { clear(); return; }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.viewport(0,0,w,h);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(cell,1/w,1/h);
    gl.uniform1f(time,.016);
    const k = 3000;
    gl.uniform4f(force,x,y,k*dx,k*dy);
    dx = dy = 0;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,velocity.tex);
    gl.activeTexture(gl.TEXTURE0);
    pass(0,velocity,splat);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,splat.tex);
    gl.activeTexture(gl.TEXTURE0);
    pass(1,splat,a);
    pass(2,a,b);
    pass(2,b,a);
    pass(2,a,b);
    pass(3,b,a);
    pass(4,a,velocity);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindVertexArray(null);
    // The next target sets its own viewport immediately.
  }
  return {resize,push,update,leave(){x=y=undefined;dx=dy=0},
          reset(){x=y=undefined;dx=dy=ttl=0;if(w&&!gl.isContextLost())clear()},
          texture:velocity.tex,get active(){return ttl>0;}};
}

// All normal, view and lighting vectors share one world coordinate system.
// Final 036 optics: reflection width, polish, rim gain, shadow neutralization.
const orangeLift=2.19;
const glassOptics=[.344,1,1.10,.055];
const innerReturn=.80;
const floorReturn=.35;
// Independent of the surface lighting. The central ray is always refracted
// in full. Dispersion scales only the red and blue offsets from that ray.
const printOptics={
 dispersion:.32, transmission:[.41,.212,.084], floor:.54, edgeLoss:.84
};

// Decode only the visible word. Keep one set of buffers for context recovery
// and the canvas renderer. The footer is requested on approach or intent.
const homeMesh=Promise.all([
 unpackMesh(yunfengScene.meshes[0],24020,45612),
 unpackMesh(yunfengScene.meshes[1],681,940)
]);
let worldMeshes,heyGeometry,footerLoad;
function ensureFooter(){
 if(footerLoad)return footerLoad;
 footerLoad=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='assets/hey.js?v=056';
  script.onload=()=>resolve(window.yunfengContactMesh);
  script.onerror=reject;
  document.head.append(script);
 }).then(async data=>{
  heyGeometry={...data,mesh:await unpackMesh(...data.mesh)};
  delete window.yunfengContactMesh;
  if(isHey)resize();
 }).catch(()=>{
  footerLoad=null;
  if(isHey)intro?.skip();
 });
 return footerLoad;
}

function glassPass(gpu,backgroundMap){
 const {gl,program,tex,model}=gpu;
 const letters=model(...worldMeshes[0],true);
 const cursor=model(...worldMeshes[1]);
 let hey;
 const pass=program(`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 uniform mat3 basis;
 uniform vec3 eye,center;
 uniform mat3 turn;
 uniform vec2 lens,principal;
 uniform float size,invHeight;
 uniform vec3 inkFrame;
 centroid out vec3 outward,toEye;
 out float level;
 out vec2 localXY;
 void main(){
  vec3 offset=center+turn*(position*size)-eye;
  vec3 cam=offset*basis;
  float z=-cam.z;
  gl_Position=vec4(cam.xy*lens+principal*z,1.02531646*z-2.02531646,z);
  outward=normalize(turn*normal);
  toEye=-normalize(offset);
  // Register both hand-written paths to the same h and e. The y extends
  // below the baseline, where it picks up the existing floor reflection.
  localXY=position.xy*inkFrame.z+inkFrame.xy;
  level=clamp(localXY.y*invHeight+.5,0.,1.);
 }`,`
 uniform sampler2D plate,glassBackdrop;
 uniform vec3 light;
 uniform vec2 resolution,origin;
 uniform bool pointerMesh;
 centroid in vec3 outward,toEye;
 in float level;
 in vec2 localXY;
 uniform float lift;
 uniform vec4 optics;

 vec3 transmit(vec2 p,vec3 V,vec3 N){
   vec2 red=refract(-V,N,1./1.15).xy;
   vec2 green=refract(-V,N,1./1.18).xy;
   vec2 blue=refract(-V,N,1./1.22).xy;
   if(!pointerMesh){
     red=mix(green,red,${printOptics.dispersion});
     blue=mix(green,blue,${printOptics.dispersion});
   }
   float grain=fract(43758.5453*sin(dot(p,vec2(12.9898,78.233))));
   vec3 color=vec3(0.);
   for(int i=0;i<3;i++){
     float d=(.72+.025*grain+float(i)/30.)*.14;
     color+=vec3(texture(plate,p+red*d).r,texture(plate,p+green*d).g,texture(plate,p+blue*d).b);
   }
   vec3 transmitted=toLinear(color/3.);
   if(pointerMesh)return transmitted;
   // Sample the live background before paper is drawn. Only the difference
   // between the print and this field transmits through the tinted volume.
   vec3 field=toLinear(texture(glassBackdrop,p+green*.1072).rgb);
   float edge=clamp(1.-abs(dot(N,V)),0.,1.);
   float path=mix(${printOptics.floor},1.,smoothstep(.06,.50,level))
              *(1.-${printOptics.edgeLoss}*smoothstep(.27,.98,edge));
   return mix(field,transmitted,vec3(${printOptics.transmission.join(',')})*path);
 }
 // Soft regions in the mesh's own XY plane, including both turns of h.
 // Only the amber reflection passes through these masks, never the glints.
 float insideTurn(vec2 centre,vec2 radii){
   vec2 d=(localXY-centre)/radii;
   return 1.-smoothstep(.45,1.40,dot(d,d));
 }
 float cavities(){
   return max(max(insideTurn(vec2(-4.48,1.52),vec2(.71,.64)),
                  insideTurn(vec2(-4.51,-.98),vec2(.85,.84))),
              max(insideTurn(vec2(-1.99,-.90),vec2(.84,.79)),
                  insideTurn(vec2(5.26,-1.06),vec2(1.08,.99))));
 }
 // These regions are anchored to the mesh, so they turn with the
 // lettering. Follow the two slanted inner loops and the outgoing o.
 float localReflection(float inside){
   float y=localXY.y;
   float line=localXY.x-.37*clamp(y,-1.10,1.91);
   float gap=min(abs(line-.42),abs(line-2.59));
   float loops=(1.-smoothstep(.51,1.08,gap))*smoothstep(-1.60,-.72,y)
                 *(1.-smoothstep(1.96,2.57,y));
   float tail=smoothstep(4.80,5.62,localXY.x)*smoothstep(-1.07,-.53,y);
   return max(max(loops,tail),.62*inside);
 }
 void main(){
   vec3 N=normalize(outward),V=normalize(toEye);
   vec2 p=(gl_FragCoord.xy+origin)/resolution;
   vec3 base=transmit(p,V,N);
   float edge=clamp(1.-abs(dot(N,V)),0.,1.);
   float reflection=pow(clamp(abs(dot(N,normalize(V+light))),0.,1.),100.);
   float diffuse=max(0.,dot(N,-light));
   float side=smoothstep(-.5,.5,dot(N,normalize(vec3(-1.,1.,-1.))));
   float rim=.72*edge*edge*edge*side;
   if(pointerMesh){
     // Keep the corner cursor's brighter lacquer as in the previous preview.
     float grey=dot(base,vec3(.2125,.7154,.0721));
     vec3 c=clamp(.588*mix(vec3(grey),base,1.2)+.01,0.,1.);
     vec3 hard=vec3(1.,.236+.764*c.g,.08*c.b);
     vec3 arrow=mix(c,hard,.4+.6*edge);
     float dye=1.-smoothstep(.085,.36,max(c.g,c.b));
     arrow.r=mix(arrow.r,1.-pow(max(0.,1.-arrow.r),4.15),dye);
     // Wide flat bevels can face the source all at once. Limit the
     // mirror finish to the three rounded ends of the actual cursor.
     float corners=min(length(localXY-vec2(-.957,.957)),
          min(length(localXY-vec2(-.205,-.956)),length(localXY-vec2(.956,.205))));
     float polished=1.-smoothstep(.195,.32,corners);
     float gloss=mix(.38,1.025,polished);
     frag=vec4(toDisplay(arrow+rim+gloss*reflection+.06*diffuse),1.);
     return;
   }
   // A white or vivid sticker may bend the light behind a stroke, but it
   // cannot change the orange pigment, reflection or thickness of the stroke.
   const float amber=1.;
   float viewCos=1.-edge;
   vec3 toward=normalize(dot(light,V)*V-light);
   float facing=dot(N,toward);
   float warmKey=smoothstep(.13,.82,facing)*(1.-smoothstep(.48,.875,edge));
   vec3 R=reflect(-V,N);
   float alignKey=max(dot(N,normalize(V+light)),0.);
   float broad=pow(alignKey,19.);
   float weight=1.-smoothstep(.36,.70,reflection);
   // Tighten the wide reflection without moving its peak or changing
   // the bright core used by the six-ray diffraction pass.
   broad=mix(broad,pow(alignKey,19.+13.*optics.y),weight);
   // Only the tight central reflection reaches the diffraction pass.
   float hot=smoothstep(.52,.83,reflection);
   float core=1.2*reflection+.06*diffuse;
   float density=(.19+1.34*level)*(1.+.45*edge);
   float bevel=edge*edge;
   float body=amber*density*(.84+.48*edge)*(1.-.21*bevel);
   float skylight=smoothstep(-.08,.97,dot(R,vec3(-.25,.93,.27)));
   float reverse=smoothstep(.13,.84,-facing);
   float gold=(.16+.84*amber)*(.43+.57*viewCos);
   float glaze=warmKey*gold*(1.07+.40*level);
   float bounce=bevel*(1.-side)*(.37+.55*reverse)*(1.-.62*bevel);
   float key=(.91*reflection+.10*broad)*(1.-.5*smoothstep(.5,1.,edge));
   float lower=1.-smoothstep(.10,.39,level);
   float left=smoothstep(.13,.88,-N.x+.27*N.y);
   float strip=.97*left*(1.-smoothstep(.104,.378,viewCos));
   float feather=left*pow(edge,4.);
   float shoulder=pow(skylight,7.)*(1.-.93*warmKey);
   vec3 resin=base*mix(vec3(.92),vec3(1.09,.78,.67),amber)
              +vec3(.151,.0135,.0005)*body;
   float crown=smoothstep(.04,.68,level);
   float window=pow(smoothstep(.24,1.,dot(R,vec3(-.65,.43,.625))),1.75);
   vec3 honey=vec3(1.,.152,.002)*(.283*window+.116*crown)*crown*amber;
   vec3 sun=vec3(.90,.130,.0025)*glaze+honey;
   if(lift>0.){
     // Move mid-tones from copper towards tangerine in linear light.
     // Keep the transmitted artwork, floor and bright caustics separate.
     // The white specular core feeds the diffraction pass. Leave it at
     // exactly the original intensity even when the orange gets richer.
     float cavity=cavities();
     float inside=cavity*weight*smoothstep(.04,.7,warmKey);
     float focus=optics.x*weight*localReflection(cavity);
     float compact=smoothstep(.13+.24*focus,.82,facing)*
                   (1.-smoothstep(.48-.025*focus,.875-.06*focus,edge));
     // The full-strength part of the source stays at 1. Only its skirts
     // contract. The orange mid-tone and floor response use the old key.
     float refinedGlaze=compact*gold*(1.07+.40*level);
     sun+=vec3(.90,.130,.0025)*(refinedGlaze-glaze);
     sun+=vec3(1.,.152,.002)*.283*(pow(window,1.+.34*focus)-window)*crown*amber;
     float mid=body*weight*(1.-lower)*(1.-.86*warmKey)*(1.-.83*inside);
     // Make the shorter letters pick up orange as well as the tall loops.
     mid*=1.+.47*(1.-smoothstep(.37,.76,level));
     resin+=vec3(.079,.026,0.)*mid*lift;
     sun*=mix(1.,${innerReturn},inside);
     // A rounded falloff instead of a white band of constant intensity.
     strip=mix(strip,left*optics.z*.58*pow(1.-smoothstep(0.,.59,viewCos),1.73),weight);
   }
   vec3 floorColor=toLinear(vec3(144.,67.,45.)/255.);
   vec3 floorSource=normalize(floorColor)*.65;
   vec3 lowerLight=floorSource*${floorReturn}*min(1.,glaze*1.24);
   vec3 bounceLight=vec3(.57,.168,.053)*bounce*mix(1.,${floorReturn},lower);
   vec3 diffused=resin+mix(sun,lowerLight,lower)+bounceLight
                +vec3(.96,.937,.924)*(.022*shoulder+.064*feather);
   // The reflected softbox is a broad, continuous lobe behind the rim.
   // No added point lights. Neutralize just the lower, shaded resin.
   if(optics.y>0.){
     float polished=pow(skylight,10.+7.*optics.y)*(1.-.93*warmKey);
     // A curved shoulder from a soft area light follows the reflected
     // view vector. Reduce the width across it for the polished option.
     float sideBox=pow(max(0.,dot(R,vec3(-.897,.432,.09))),6.);
     float across=R.z-.09;
     float silk=sideBox*exp2(-mix(6.,13.,optics.y)*across*across);
     float gloss=.058*optics.y*polished+.122*optics.y*optics.y*silk*(1.-.88*lower);
     diffused+=vec3(1.,.955,.87)*gloss*weight*amber;
     float lum=dot(diffused,vec3(.2126,.7152,.0722));
     float shade=lower*amber*weight*(1.-smoothstep(.055,.22,lum));
     diffused=mix(diffused,vec3(lum),shade*optics.w);
   }
   vec3 glancing=toLinear(vec3(255.,236.,228.)/255.);
   vec3 highlight=mix(vec3(1.,.975,.936)*key,vec3(core),hot);
   vec3 result=mix(diffused,glancing,strip)+highlight;
   // Finish B on the lettering only, before diffraction and flow.
   vec3 rgb = toDisplay(result);
   const float bold = 1.0;
   float hi = smoothstep(.43, .89, level);
   float tip = smoothstep(.76, .985, level);
   float foot = 1. - smoothstep(.13, .415, level);
   float flare = smoothstep(.085, .355, rgb.b);
   float star = 1. - smoothstep(.45, .91, rgb.b);
   float goldMask = star * smoothstep(.045, .27, rgb.r - rgb.b) * (1. - hot);
   float sunny = clamp(glaze * .5 + .32 * skylight + .25 * warmKey, 0., 1.);
   float warmth = clamp(hi + .16 * sunny, 0., 1.);
   float hue = (rgb.g - rgb.b) / max(.01, rgb.r - rgb.b);
   float sh = clamp((.68 * tip + .34 * hi) * flare, 0., 1.);
   float amberEdge = smoothstep(.12, .225, rgb.b) * (1. - foot);

   float addHue = -.018 * foot + .062 * hi + .054 * tip
                + .192 * sh + .047 * flare * (1. - foot);
   addHue += bold * (.104 * hi + .036 * tip + .042 * sunny * (1. - foot) + .025 * foot);
   addHue += .014 * (1. - bold) * hi
           + (1. - .86 * bold) * amberEdge * (.046 + .030 * (1. - hi))
           + .041 * warmKey * hi * (1. - tip);
   float wanted = min(mix(.642, .757, bold), hue + addHue);
   float red = rgb.r + (.035 + .045 * warmth - .043 * foot) * (1. - .37 * flare)
             + bold * (.031 + .041 * warmth + .020 * sunny);
   red = min(red + .042 * amberEdge * (1. - hi), 1.);
   float blue = max(.002, rgb.b * (.85 - .076 * hi - .091 * tip) + .001
                  + bold * (.030 * hi + .024 * tip + .012 * sunny));
   blue = mix(max(.002, blue - .033 * amberEdge * hi * (1. - bold)), rgb.b, .69 * foot);
   float green = mix(blue, red, wanted);
   vec3 lit = vec3(red, green, blue);
   rgb = mix(rgb, lit, goldMask);
   frag = vec4(rgb, 1.);
 }`);
 const u=pass.u;
 function object(center,orientation,scale,isCursor,isHey=false){
   gl.uniform3fv(u('center'),center);gl.uniformMatrix3fv(u('turn'),false,orientation);
   gl.uniform1f(u('size'),scale);gl.uniform1f(u('invHeight'),isCursor?1/2.5:1/5.34324);
   gl.uniform1i(u('pointerMesh'),+isCursor);
   if(isHey){
     gl.uniform3f(u('inkFrame'),...heyGeometry.inkOffset,heyGeometry.unit);
     // 101,376 triangles in the approved mesh. Keep its original topology.
     if(!hey)hey=model(...heyGeometry.mesh);
     hey();
   }else{
     gl.uniform3f(u('inkFrame'),0,0,1);
     (isCursor?cursor:letters)();
   }
 }
 return (cam,plate,x,y,w,h)=>{
   gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
   gl.useProgram(pass.id);
   tex(plate,0);
   tex(backgroundMap,1);
   gl.uniform1i(u('glassBackdrop'),1);
   gl.uniform1f(u('lift'),orangeLift);
   gl.uniform4fv(u('optics'),glassOptics);
   gl.uniform2f(u('resolution'),w,h);
   gl.uniform2f(u('origin'),x,y);
   gl.uniformMatrix3fv(u('basis'),false,cam.basis);
   gl.uniform2fv(u('lens'),cam.lens);gl.uniform2fv(u('principal'),cam.principal);
   gl.uniform3fv(u('eye'),cam.eye);gl.uniform3fv(u('light'),cam.light);
   object(cam.word,cam.wordTurn,cam.wordScale,false,cam.isHey);
   if(!cam.isHey)object(cam.arrow,cam.arrowTurn,cam.arrowScale,true);
   gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
 };
}

// Lens diffraction. Measure the finished glass (lettering and cursor) once,
// after the MSAA tiles have been resolved. All lighting is in linear RGB.
const starGain=.22*.7;
const starThreshold=.98;
const starGate=.08;
function rayLength(cssWidth,mobile){
 return Math.max(1,12*8*cssWidth/1920*(mobile?2:1));
}
function makeStarField(gpu){
 const {gl,program,tex,target}=gpu;
 const stars=target(),vao=gl.createVertexArray();
 const pointLimit=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
 const pass=program(`
 precision highp sampler2D;
 uniform sampler2D picture;
 uniform ivec2 corner;
 uniform int columns;
 uniform bool fine;
 uniform float radius,diameter;
 flat out vec2 diffraction;
 float luminanceWeight(vec4 pixel){
   // Background and unlit paper cannot create floating glints. Decode
   // the resolved sRGB colour, then gate the brightest part of its luma.
   if(pixel.a>.001||pixel.g<.985)return 0.;
   vec3 rgb=pow((pixel.rgb+.055)/1.055,vec3(2.4));
   float y=dot(rgb,vec3(.2126,.7152,.0722));
   float t=smoothstep(${starThreshold},1.,y);
   float peak=t*t;
   return peak*max(0.,peak-${starGate})/(1.-${starGate});
 }
 void main(){
   ivec2 base=corner+8*ivec2(gl_VertexID%columns,gl_VertexID/columns);
   vec2 dimensions=vec2(textureSize(picture,0));
   vec2 reciprocal=1./dimensions;
   vec3 total=vec3(0.);
   // A bilinear tap at the junction of four texels measures a 2x2 group.
   for(int i=0;i<16;i++){
     vec2 off=vec2(ivec2(i&3,i>>2)*2+1);
     vec2 coords=(vec2(base)+off)*reciprocal;
     if(max(coords.x,coords.y)>1.)continue;
     vec4 sample4=textureLod(picture,coords,0.);
     float w=luminanceWeight(sample4);
     // Isolated, sub-pixel highlights on the small cursor should survive
     // downsampling even at 1x. Keep the 8x8 energy integral unchanged.
     if(fine&&sample4.g>.38&&w<.985){
       ivec2 p=base+ivec2(off)-1;
       float singles=luminanceWeight(texelFetch(picture,p,0))
          +luminanceWeight(texelFetch(picture,p+ivec2(1,0),0))
          +luminanceWeight(texelFetch(picture,p+ivec2(0,1),0))
          +luminanceWeight(texelFetch(picture,p+ivec2(1),0));
       w=mix(w,.25*singles,.84);
     }
     total+=vec3(off,1.)*w;
   }
   if(total.z<=0.){
     diffraction=vec2(0.);gl_PointSize=1.;
     gl_Position=vec4(4.,4.,0.,1.);return;
   }
   float energy=4.*total.z;
   vec2 center=vec2(base)+total.xy/total.z;
   gl_Position=vec4(center*reciprocal*2.-1.,0.,1.);
   gl_PointSize=diameter;
   diffraction=vec2(radius,energy)/(2.75+1.1*sqrt(energy));
 }`,`
 flat in vec2 diffraction;
 void main(){
   vec2 q=abs(gl_PointCoord*2.-1.);
   float r=length(q);
   float distance=min(q.x,abs(dot(q,vec2(.5,-.866025404))))*diffraction.x;
   float falloff=1.+2.64*r;
   float beam=exp2(-6.*distance*distance)*(1.-smoothstep(.72,1.,r));
   float value=float(${starGain})*diffraction.y*beam/(falloff*falloff);
   // Amber has much higher luminance than blue at equal RGB peak.
   // Keep the rays white at the centre and match the dim tail luminance.
   vec3 tint=mix(vec3(1.),vec3(.252,.0282,.001015),sqrt(min(1.,1.5*r)));
   frag=vec4(tint*value,1.);
 }`);
 function size(w,h,width,mobile){
   const reach=rayLength(width,mobile);
   const scale=Math.min(.5,pointLimit/(2*reach));
   stars.size(Math.max(1,Math.floor(w*scale)),Math.max(1,Math.floor(h*scale)));
   gl.useProgram(pass.id);
   gl.uniform1i(pass.u('fine'),+(w<=2700));
   gl.uniform1f(pass.u('radius'),reach);
   gl.uniform1f(pass.u('diameter'),2*reach*scale);
 }
 function render(picture,[left,bottom,right,top]){
   stars.use();
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   const x=left&~7,y=bottom&~7;
   const columns=Math.ceil((right-x)/8),rows=Math.ceil((top-y)/8);
   if(columns<1||rows<1)return;
   gl.useProgram(pass.id);gl.bindVertexArray(vao);tex(picture);
   gl.uniform2i(pass.u('corner'),x,y);
   gl.uniform1i(pass.u('columns'),columns);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   gl.drawArrays(gl.POINTS,0,columns*rows);gl.disable(gl.BLEND);
 }
 return {size,render,texture:stars.texture};
}

// Both render paths read the same sticker positions and decoded images.
// Keep the asset library independent from the number of visible pieces.
const cutouts=stickerURLs.map(()=>new Image());
let loadingStickers=false;
function requestStickers(){
 if(loadingStickers||reduced.matches||document.hidden||document.documentElement.dataset.study)return;
 loadingStickers=true;
 const load=urls=>cutouts.forEach((img,i)=>{
  img.decoding='async';
  img.fetchPriority='low';
  img.src=urls[i];
 });
 if(location.protocol!=='file:'){load(stickerURLs);return}
 const pack=document.createElement('script');
 pack.src='assets/stickers-local.js';
 pack.onload=()=>load(localStickerURLs);
 pack.onerror=()=>load(stickerURLs);
 document.head.appendChild(pack);
}
function makeLayers(gpu){
 const {gl,program,tex,image}=gpu;
 const sprite=program(`
 uniform vec2 center,extent,rotation;
 uniform float ratio;
 out vec2 uv;
 void main(){
   uv=vec2(gl_VertexID&1,gl_VertexID>>1);
   vec2 q=(uv-.5)*2.*vec2(ratio,1.);
   vec2 p=vec2(q.x*rotation.x-q.y*rotation.y,q.x*rotation.y+q.y*rotation.x);
   gl_Position=vec4(center+p*extent,0.,1.);
 }`,`
 in vec2 uv;
 uniform sampler2D source;
 uniform float opacity;
 void main(){
   frag=texture(source,vec2(uv.x,1.-uv.y))*opacity;
 }`);
 const vao=gl.createVertexArray();
 // Decode without blocking shader setup. Stage at most one mipmap chain
 // per visible frame. The same texture is used by both refraction passes.
 const uploads=[];
 const images=cutouts.map(img=>{
   const layer={id:image(),ready:false,aspect:1};
   function upload(){
    if(!img.naturalWidth||gl.isContextLost())return;
    tex(layer.id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    // Filter premultiplied pixels so the transparent margins do not darken
    // the curved paper edges on smaller screens or during rotation.
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}
    finally{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    layer.ready=true;layer.aspect=img.naturalWidth/img.naturalHeight;
   }
   function ready(){
    const queue=()=>uploads.push(upload);
    if(img.decode)img.decode().then(queue,queue);
    else queue();
   }
   if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true});
   return layer;
 });
 function draw(cam){
   if(!cam.pieces.length)return;
   gl.useProgram(sprite.id);gl.bindVertexArray(vao);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   for(const p of cam.pieces){
     const layer=images[p.id];
     if(!layer.ready||p.alpha<.003)continue;
     tex(layer.id);
     gl.uniform2f(sprite.u('center'),p.x,p.y);
     gl.uniform2f(sprite.u('extent'),p.sx,p.sy);
     gl.uniform2f(sprite.u('rotation'),Math.cos(p.angle),Math.sin(p.angle));
     gl.uniform1f(sprite.u('ratio'),layer.aspect);
     gl.uniform1f(sprite.u('opacity'),p.alpha);
     gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   }
   gl.disable(gl.BLEND);
 }
 draw.prepare=()=>{if(uploads.length)uploads.shift()()};
 return draw;
}
// One stream for both glass words. Only the part inside the camera is drawn.
// The first batch starts above the view. Each piece restarts independently
// after 48 units, using the narrower launch region shared with clicks.
function makeRain(count=cutouts.length){
 const library=cutouts.length;
 const particles=[],visible=[],used=new Set();
 const random=(lo,hi)=>lo+(hi-lo)*Math.random();
 let clock=0,queued=0;
 function shuffle(){
   // Start with independent draws, then distribute distinct artwork when
   // the library can supply a full batch. This preserves the RNG sequence.
   const picks=Array.from({length:count},()=>Math.floor(Math.random()*library));
   if(count>library)return picks;
   const ids=Array.from({length:library},(_,id)=>id);
   for(let i=library-1;i>0;--i){
     const j=Math.floor(Math.random()*(i+1));
     [ids[i],ids[j]]=[ids[j],ids[i]];
   }
   return ids.slice(0,count);
 }
 function start(p,initial=false){
   const height=initial?24+24*Math.random():24+(2*Math.random()-1)*8;
   p.y0=p.yWorld=p.oy+height;
   p.xWorld=p.ox+(Math.random()-.5)*(initial?32:24);
   p.z=(Math.random()-.5)*4-6;
   p.speed=1.8*(.6+.8*Math.random());
   p.angle=Math.random()*Math.PI*2;p.spin=(Math.random()-.5)*.8*2;
   p.phase=Math.random()*Math.PI*2;p.drift=.3+Math.random()*1.8;
   p.at=null;p.alpha=1;
   return p;
 }
 for(const id of shuffle())particles.push(start({id,ox:0,oy:0,oneShot:false},true));
 function burst([x,y]){
   // Clicks get their own staggered set. They never restart the ambient cycle.
   const batch=shuffle();
   let delay=.05*Math.random();
   for(const id of batch){
     particles.push({id,ox:x,oy:y-24,oneShot:true,at:clock+delay});
     delay+=random(.04,.08);
   }
   if(particles.length>count+384){
     const clicks=particles.splice(count);
     clicks.sort((a,b)=>(b.at??0)-(a.at??0));
     particles.push(...clicks.slice(0,384));
   }
 }
 function update(cam,delta,ambient=true){
   visible.length=0;
   if(!cam.motion)return visible;
   const dt=Math.min(.1,delta);
   clock+=dt;
   const b=cam.basis,e=cam.eye;
   used.clear();
   for(let i=0;i<count;i++)if(particles[i].at===null)used.add(particles[i].id);
   let live=0;
   for(let i=0;i<particles.length;i++){
     const p=particles[i];
     if(!ambient&&!p.oneShot){particles[live++]=p;continue}
     if(p.at!==null){
       if(p.at>clock){particles[live++]=p;continue}
       start(p);
     }
     p.yWorld-=p.speed*dt;
     p.xWorld+=Math.sin(clock*.3+p.phase)*p.drift*dt;
     p.angle+=p.spin*dt;
     const d=(p.y0-p.yWorld)/48;
     if(p.yWorld<p.y0-48){
       if(!p.oneShot){
         used.delete(p.id);
         const free=[];
         for(let j=0;j<library;j++)if(!used.has(j))free.push(j);
         p.id=free.length?free[Math.floor(Math.random()*free.length)]:Math.floor(Math.random()*library);
         p.at=queued=Math.max(queued,clock)+random(.04,.08);
         particles[live++]=p;
       }
       continue;
     }
     particles[live++]=p;
     const radius=1.4*Math.max(0,Math.min(1,d/.05,(1-d)/.1));
     const x=p.xWorld-e[0],y=p.yWorld-e[1],z=p.z-e[2];
     const k=-1/(x*b[6]+y*b[7]+z*b[8]);
     const dx=cam.rainLens[0]*k,dy=cam.rainLens[1]*k;
     p.x=(x*b[0]+y*b[1]+z*b[2])*dx;
     p.y=(x*b[3]+y*b[4]+z*b[5])*dy;
     p.sx=radius*dx;p.sy=radius*dy;
     // Cull only planes that cannot reach the viewport, including the corners
     // of the rotated transparent bitmap. Their clocks continue off screen.
     const img=cutouts[p.id];
     const diagonal=Math.hypot(1,(img.naturalWidth||1)/(img.naturalHeight||1));
     if(Math.abs(p.y)>1+p.sy*diagonal||Math.abs(p.x)>1+p.sx*diagonal)continue;
     visible.push(p);
   }
   particles.length=live;
   return visible.sort((a,b)=>a.z-b.z);
 }
 return {burst,update};
}

// Render only the bounded model area with four coverage samples per pixel.
// A single, reusable tile keeps depth and multisample storage off the rest
// of a Retina screen. Alpha after resolve is the coverage of the silhouette.
function makeContour(gpu,paint){
 const {gl,program,full,quad,tex,target}=gpu;
 const resolve=target(),ms=gl.createFramebuffer();
 const rgba=gl.createRenderbuffer(),depth=gl.createRenderbuffer();
 const samplesFor=format=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);
 const depthCounts=samplesFor(gl.DEPTH_COMPONENT24);
 const counts=samplesFor(gl.RGBA8).filter(n=>n<=4&&depthCounts.includes(n));
 const samples=Math.max(0,...counts);
 const put=program(full,`
 uniform sampler2D layer;
 uniform vec2 start;
 void main(){
   frag=texelFetch(layer,ivec2(gl_FragCoord.xy-start),0);
 }`);
 let w=0,h=0,tileW=1,tileH=1;
 function size(a,b){
   if(a===w&&b===h)return;
   w=a;h=b;
   tileW=Math.min(w,Math.ceil(.90*w/16)*16);
   tileH=Math.max(1,Math.min(h,Math.ceil(.41*w/16)*16,Math.floor(3700000/tileW)));
   resolve.size(tileW,tileH);
   gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
   for(const [buf,format,slot] of [[rgba,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
     gl.bindRenderbuffer(gl.RENDERBUFFER,buf);
     gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,tileW,tileH);
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,buf);
   }
   gl.bindRenderbuffer(gl.RENDERBUFFER,null);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cannot allocate model tile');
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 // Project all eight corners after the scroll-driven turn.
 function bounds(cam){
   let left=w,right=0,bottom=h,top=0;
   const b=cam.basis;
   function include(center,m,k,xr,yr,zr){
     for(let i=0;i<8;i++){
       const a=(i&1?xr:-xr)*k,d=(i&2?yr:-yr)*k,c=(i&4?zr:-zr)*k;
       const x=center[0]+m[0]*a+m[3]*d+m[6]*c-cam.eye[0];
       const y=center[1]+m[1]*a+m[4]*d+m[7]*c-cam.eye[1];
       const z=center[2]+m[2]*a+m[5]*d+m[8]*c-cam.eye[2];
       const f=-1/(x*b[6]+y*b[7]+z*b[8]);
       const u=.5*w*(1+cam.principal[0]+cam.lens[0]*f*(x*b[0]+y*b[1]+z*b[2]));
       const v=.5*h*(1+cam.principal[1]+cam.lens[1]*f*(x*b[3]+y*b[4]+z*b[5]));
       left=Math.min(left,u);right=Math.max(right,u);
       bottom=Math.min(bottom,v);top=Math.max(top,v);
     }
   }
   if(cam.isHey)include(cam.word,cam.wordTurn,cam.wordScale,...heyGeometry.bounds);
   else{
     include(cam.word,cam.wordTurn,cam.wordScale,7.74,2.70,1.85);
     include(cam.arrow,cam.arrowTurn,cam.arrowScale,1.28,1.28,.28);
   }
   return [Math.max(0,Math.floor(left)-2),Math.max(0,Math.floor(bottom)-2),
           Math.min(w,Math.ceil(right)+2),Math.min(h,Math.ceil(top)+2)];
 }
 function draw(cam,plate,output){
   const [left,bottom,right,top]=bounds(cam);
   for(let y=bottom;y<top;y+=tileH)for(let x=left;x<right;x+=tileW){
     const a=Math.min(tileW,right-x),b=Math.min(tileH,top-y);
     gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
     gl.viewport(-x,-y,w,h);
     gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,a,b);
     paint(cam,plate,x,y,w,h);
     gl.disable(gl.SCISSOR_TEST);
     resolve.use();
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);
     gl.blitFramebuffer(0,0,a,b,0,0,a,b,gl.COLOR_BUFFER_BIT,gl.NEAREST);
     gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
     output();
     gl.viewport(x,y,a,b);
     gl.useProgram(put.id);tex(resolve.texture);
     gl.uniform2f(put.u('start'),x,y);
     // The completed frame uses inverse mesh coverage in alpha. Paper and
     // background stay at 1, opaque glass at 0. RGB blending is unchanged.
     gl.enable(gl.BLEND);
     gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
     quad();gl.disable(gl.BLEND);
   }
   gl.viewport(0,0,w,h);
   return [left,bottom,right,top];
 }
 return {size,draw,samples};
}

// Native display grid, independent of the lower resolution refraction map.
function makeRenderer(canvas,gl){
 const gpu=createGPU(gl),{program,full,target,quad,tex}=gpu;
 const lightfield=createAmber(gpu),flow=makeFlow(gl),layer=makeLayers(gpu);
 const contour=makeContour(gpu,glassPass(gpu,lightfield.texture));
 const under=target(),scene=target(),stars=makeStarField(gpu);
 const back=program(full,`
 uniform sampler2D field;
 void main(){frag=texture(field,uv);}
 `);
 const post=program(full,`
 uniform sampler2D scene,velocity,starMap;
 uniform vec2 resolution,grid;
 uniform float cover;
 uniform bool moving;
 // The rays live behind the same fluid distortion and scroll dots as
 // the lettering. Leave all unlit pixels at their exact display values.
 vec3 litScene(vec2 p){
   vec3 color=texture(scene,p).rgb;
   vec3 added=texture(starMap,p).rgb;
   if(added.r<=0.)return color;
   return toDisplay(min(vec3(1.),toLinear(color)+added));
 }
 ${flowGLSL}
 void main(){
   vec3 c=moving?applyFlow(uv):litScene(uv);
   if(cover>0.){
     vec2 cell=fract(uv*grid)-.5;
     float d=length(cell);
     float feather=max(.0001,1.5*fwidth(d));
     float radius=.9*cover;
     float k=1.-smoothstep(radius-feather,radius,d);
     // Dark ink in the foreground. Ease into the site's paper only once
     // the cells touch. Blend in linear light before the final conversion.
     vec3 ink=mix(vec3(15.,17.,17.),vec3(9.,9.,11.),smoothstep(.84,.999,cover))/255.;
     c=toDisplay(mix(toLinear(c),toLinear(ink),k));
   }
   frag=vec4(c,1.);
 }
 `);
 gl.useProgram(post.id);gl.uniform1i(post.u('velocity'),1);gl.uniform1i(post.u('starMap'),2);
 const limit=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE));
 let w=1,h=1,latest=-Infinity,cssWidth=0,cssHeight=0,density=0,hadPieces=false;
 function resize(width,height,dpr){
   if(width===cssWidth&&height===cssHeight&&dpr===density)return;
   cssWidth=width;cssHeight=height;density=dpr;
   const scale=Math.min(dpr,limit/width,limit/height,Math.sqrt(18000000/(width*height)));
   w=Math.max(1,Math.round(width*scale));h=Math.max(1,Math.round(height*scale));
   if(canvas.width!==w)canvas.width=w;
   if(canvas.height!==h)canvas.height=h;
   w=gl.drawingBufferWidth;h=gl.drawingBufferHeight;
   if(!w||!h||gl.isContextLost())throw Error('WebGL surface unavailable');
   gl.useProgram(post.id);
   gl.uniform2f(post.u('grid'),width/4,height/4);
   gl.uniform2f(post.u('resolution'),w,h);
   flow.resize(width,height,dpr);
   lightfield.resize(width,height);
   under.size(Math.max(1,w>>1),Math.max(1,h>>1));
   scene.size(w,h);
   contour.size(w,h);stars.size(w,h,width,width<1024);
   latest=-Infinity;
 }
 function screen(){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)}
 function background(cam){
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
   gl.useProgram(back.id);
   tex(lightfield.texture);quad();
   layer(cam);
 }
 function draw(cam,t,dt){
   if(cam.motion)layer.prepare();
   const changed=t-latest>=.031||cam.refresh;
   if(changed){
    lightfield.update(t,cam.bx,cam.by,cam.small,cam);
    latest=t;
   }
   if(dt>0)flow.update(dt);
   // The refraction plate has no animated input between light updates
   // when no cutouts are visible. Erase the last cutout once on exit.
   const hasPieces=cam.pieces.length>0;
   if(changed||hadPieces||hasPieces){under.use();background(cam)}
   hadPieces=hasPieces;
   scene.use();background(cam);
   const area=contour.draw(cam,under.texture,scene.use);
   stars.render(scene.texture,area);
   screen();gl.useProgram(post.id);
   tex(scene.texture);tex(flow.texture,1);tex(stars.texture,2);
   gl.uniform1f(post.u('cover'),cam.cover);
   gl.uniform1i(post.u('moving'),+flow.active);
   quad();
 }
 return {draw,resize,push:flow.push,leave:flow.leave,resetFlow:flow.reset,get active(){return flow.active}};
}

// Fallback for file previews with WebGL2 unavailable. Project and depth-test
// the same meshes. One refracted sample per channel and a local velocity
// impulse keep the cost of drawing the backup surface low.
function makeCanvasRenderer(surface,refresh){
 const canvas=document.createElement('canvas');
 const display=surface.getContext('2d',{alpha:false});
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 const saturation=x=>Math.min(1,Math.max(x,0));
 function smooth(x){x=saturation(x);return x*x*(3-2*x)}
 const srgb=new Uint8ClampedArray(4097);
 const linear=new Float32Array(256);
 for(let j=0;j<=4096;j++){
   const c=j/4096;
   srgb[j]=255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);
 }
 for(let j=0;j<256;j++)linear[j]=j<=10?j/3294.6:((j/255+.055)/1.055)**2.4;
 const floorScale=floorReturn*.65/Math.hypot(linear[144],linear[67],linear[45]);
 const colour=v=>srgb[(saturation(v)*4096)|0];
 function readMesh([data,count,tris]){
  const mem=decodeMesh(data).buffer;
  return {count,pos:new Float32Array(mem,0,count*3),norm:new Float32Array(mem,count*12,count*3),
          triangles:new Uint16Array(mem,count*24,tris*3),
          attrs:Array.from({length:12},()=>new Float32Array(count))};
 }
 const meshes=worldMeshes.map(readMesh);
 let hey;
 let w=0,h=0,depth,coverage,seeds,lit,output,fieldImage;
 const field=document.createElement('canvas'),fc=field.getContext('2d');
 let ux,uy,dx=0,dy=0;
 function upload(img){
  const layer={img};
  function load(){
   layer.ready=!!img.naturalWidth;layer.aspect=img.naturalWidth/img.naturalHeight;refresh();
  }
  if(img.complete&&img.naturalWidth)load();else img.addEventListener('load',load,{once:true});
  return layer;
 }
 function paint(layer,{x,y,sx,sy,angle,alpha}){
  if(!layer.ready||sx<=0)return;
  if(alpha<.003)return;
  const ww=w*sx*layer.aspect,hh=h*sy;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate((1+x)*.5*w,(1-y)*.5*h);ctx.rotate(-angle);
  ctx.drawImage(layer.img,-ww/2,-hh/2,ww,hh);ctx.restore();
 }
 const images=cutouts.map(upload);
 function resize(width,height,dpr){
  // Keep the lightweight rasterizer separate from the final, crisp dots.
  const density=Math.min(dpr,Math.sqrt(18000000/(width*height)),8192/Math.max(width,height));
  const sw=Math.max(1,Math.round(density*width)),sh=Math.max(1,Math.round(density*height));
  if(surface.width!==sw)surface.width=sw;
  if(surface.height!==sh)surface.height=sh;
  const scale=Math.min(dpr,Math.sqrt(680000/(width*height)));
  const W=Math.max(1,Math.round(width*scale)),H=Math.max(1,Math.round(height*scale));
  if(w===W&&h===H)return;
  canvas.width=w=W;canvas.height=h=H;
  depth=new Float32Array(w*h);coverage=new Uint8Array(w*h);
  seeds=new Uint8Array(w*h);lit=new Uint8Array(Math.ceil(w/4)*Math.ceil(h/4));
  output=ctx.createImageData(w,h);
  field.width=Math.max(8,Math.ceil(w/12));field.height=Math.max(8,Math.ceil(h/12));
  fieldImage=fc.createImageData(field.width,field.height);
 }
 function lightfield(cam,t){
  const a=field.width,b=field.height,p=fieldImage.data,profile=ambientLight(cam);
  const {low,high}=backdrop;
  for(let j=0,i=0;j<b;j++){
   const v=1-(j+.5)/b,shift=.118*Math.sin((2*v-1+cam.by)*7+t*.25);
   for(let col=0;col<a;col++,i+=4){
    const u=(col+.5)/a,q=((u-.5)*a/b+v-.5)*23;
    const step=.15*Math.sin(q+.2*t+.45*Math.sin(4*q+.15*t));
    const x=(u-cam.bx+shift+step)*.54*a/b,y=(v-cam.by+.09*Math.cos(2*q+.29*t))*.46;
    const k=saturation((.2655-Math.sqrt(x*x+y*y))/.177);
    const f=k*k*(3-2*k);
    const soft=smooth((.2655-Math.hypot((u-cam.bx+shift)*.54*a/b,(v-cam.by)*.46))/.177);
    const light=soft+(f-soft)*profile.facets;
    const distance=((u-profile.cx)/profile.rx)**2+((v-profile.cy)/profile.ry)**2;
    const glow=profile.power*Math.max(0,1-distance)**2;
    const cr=Math.round(low[0]+(high[0]-low[0])*light);
    const cg=Math.round(low[1]+(high[1]-low[1])*light);
    const cb=Math.round(low[2]+(high[2]-low[2])*light);
    p[i]=glow?colour(linear[cr]+.78*glow):cr;
    p[i+1]=glow?colour(linear[cg]+.158*glow):cg;
    p[i+2]=glow?colour(linear[cb]+.031*glow):cb;
    p[i+3]=255;
   }
  }
  fc.putImageData(fieldImage,0,0);ctx.drawImage(field,0,0,w,h);
 }
 // Display-space equivalent of finish B in glassPass. Write directly to the
 // clamped pixel buffer so this inner loop does not allocate RGB arrays.
 const smoothstep=(a,b,x)=>smooth((x-a)/(b-a));
 const mix=(a,b,t)=>a+(b-a)*t;
 function finishGlass(buf,off,r,g,b,level,glaze,sky,warmKey,hot){
  const bold=1;
  const hi=smoothstep(.43,.89,level);
  const tip=smoothstep(.76,.985,level);
  const foot=1-smoothstep(.13,.415,level);
  const flare=smoothstep(.085,.355,b);
  const star=1-smoothstep(.45,.91,b);
  const goldMask=star*smoothstep(.045,.27,r-b)*(1-hot);
  const sunny=saturation(glaze*.5+.32*sky+.25*warmKey);
  const warmth=saturation(hi+.16*sunny);
  const hue=(g-b)/Math.max(.01,r-b);
  const sh=saturation((.68*tip+.34*hi)*flare);
  const amberEdge=smoothstep(.12,.225,b)*(1-foot);

  let addHue=-.018*foot+.062*hi+.054*tip
             +.192*sh+.047*flare*(1-foot);
  addHue+=bold*(.104*hi+.036*tip+.042*sunny*(1-foot)+.025*foot);
  addHue+=.014*(1-bold)*hi
          +(1-.86*bold)*amberEdge*(.046+.030*(1-hi))
          +.041*warmKey*hi*(1-tip);
  const wanted=Math.min(mix(.642,.757,bold),hue+addHue);
  let red=r+(.035+.045*warmth-.043*foot)*(1-.37*flare)
           +bold*(.031+.041*warmth+.020*sunny);
  red=Math.min(red+.042*amberEdge*(1-hi),1);
  let blue=Math.max(.002,b*(.85-.076*hi-.091*tip)+.001
                          +bold*(.030*hi+.024*tip+.012*sunny));
  blue=mix(Math.max(.002,blue-.033*amberEdge*hi*(1-bold)),b,.69*foot);
  const green=mix(blue,red,wanted);
  buf[off]=255*mix(r,red,goldMask);
  buf[off+1]=255*mix(g,green,goldMask);
  buf[off+2]=255*mix(b,blue,goldMask);
 }
 function renderMesh(mesh,cam,isArrow,plate,bare){
  const {pos,norm,triangles:id,attrs,count}=mesh;
  const [X,Y,Z,Nx,Ny,Nz,U,V,H,F,D,T]=attrs;
  const {basis:b,eye,light:L}=cam,center=isArrow?cam.arrow:cam.word;
  const scale=isArrow?cam.arrowScale:cam.wordScale;
  const unit=cam.isHey?heyGeometry.unit:1;
  const [ix,iy]=cam.isHey?heyGeometry.inkOffset:[0,0];
  const M=isArrow?cam.arrowTurn:cam.wordTurn;
  const px=(cam.principal[0]+1)*.5*w-.5,py=(1-cam.principal[1])*.5*h-.5;
  const focal=cam.lens[0]*w*.5,buf=output.data;
  const push=ux!==undefined&&(Math.abs(dx)+Math.abs(dy)>.001);
  for(let i=0,k=0;i<count;i++,k+=3){
   const a=pos[k],b0=pos[k+1],c=pos[k+2];
   const x=(M[0]*a+M[3]*b0+M[6]*c)*scale+center[0]-eye[0];
   const y=(M[1]*a+M[4]*b0+M[7]*c)*scale+center[1]-eye[1];
   const z=(M[2]*a+M[5]*b0+M[8]*c)*scale+center[2]-eye[2];
   const inv=Z[i]=-1/(b[6]*x+b[7]*y+b[8]*z);
   X[i]=px+focal*inv*(b[0]*x+b[1]*y+b[2]*z);
   Y[i]=py-focal*inv*(b[3]*x+b[4]*y+b[5]*z);
   if(push){
    const a=(X[i]-ux*w)/h,r=(Y[i]-(1-uy)*h)/h,g=Math.exp(-(a*a+r*r)/.005);
    X[i]+=dx*w*g;Y[i]-=dy*h*g;
   }
   const u=norm[k],v=norm[k+1],q=norm[k+2];
   const nx=Nx[i]=M[0]*u+M[3]*v+M[6]*q;
   const ny=Ny[i]=M[1]*u+M[4]*v+M[7]*q;
   const nz=Nz[i]=M[2]*u+M[5]*v+M[8]*q;
   const iv=-1/Math.sqrt(x*x+y*y+z*z),vx=U[i]=x*iv,vy=V[i]=y*iv,vz=z*iv;
   const lx=vx+L[0],ly=vy+L[1],lz=vz+L[2];
   H[i]=(nx*lx+ny*ly+nz*lz)/Math.sqrt(lx*lx+ly*ly+lz*lz+1e-10);
   F[i]=nx*vx+ny*vy+nz*vz;
   D[i]=-nx*L[0]-ny*L[1]-nz*L[2];
   T[i]=isArrow?1:saturation(.5+(unit*pos[k+1]+iy)/5.34324);
  }
  const dist=.107,iorR=1/1.15,iorG=1/1.18,iorB=1/1.22,lift=orangeLift;
  const {dispersion,transmission,floor,edgeLoss}=printOptics;
  const split=isArrow?1:dispersion;
  const [narrow,polish,rimGain,neutral]=glassOptics;
  function insideTurn(x,y,rx,ry){
   return 1-smooth(((x/rx)**2+(y/ry)**2-.45)/.95);
  }
  function ray(view,eta){
   return eta*view-Math.sqrt(1-eta*eta*(1-view*view));
  }
  function sample(col,row,u,v){
   const x=Math.max(0,Math.min(w-1,Math.round(col+dist*w*u)));
   const y=Math.max(0,Math.min(h-1,Math.round(row-dist*h*v)));
   return 4*(x+y*w);
  }
  for(let tri=0;tri<id.length;tri+=3){
   const a=id[tri],b=id[tri+1],c=id[tri+2],x=X[a],y=Y[a];
   const u=X[b]-x,v=Y[b]-y,p=X[c]-x,q=Y[c]-y;
   const det=u*q-p*v;if(det>=-1e-7)continue;
   const minX=Math.max(0,Math.ceil(Math.min(x,X[b],X[c])-.375)),maxX=Math.min(w-1,Math.floor(Math.max(x,X[b],X[c])+.375));
   const minY=Math.max(0,Math.ceil(Math.min(y,Y[b],Y[c])-.375)),maxY=Math.min(h-1,Math.floor(Math.max(y,Y[b],Y[c])+.375));
   const inv=1/det;
   // Two pairs of opposite sample positions in barycentric coordinates.
   // The inside test is shared by all four samples away from an edge.
   const l0=inv*(q-3*p)/8,m0=inv*(3*u-v)/8,n0=-l0-m0;
   const l1=inv*(3*q+p)/8,m1=inv*(-u-3*v)/8,n1=-l1-m1;
   const el=Math.max(Math.abs(l0),Math.abs(l1)),em=Math.max(Math.abs(m0),Math.abs(m1)),en=Math.max(Math.abs(n0),Math.abs(n1));
   for(let row=minY;row<=maxY;row++)for(let col=minX;col<=maxX;col++){
    let l=((col-x)*q-(row-y)*p)*inv,m=((row-y)*u-(col-x)*v)*inv,n=1-l-m;
    if(l < -el||m < -em||n < -en)continue;
    const f=row*w+col;
    let interior=true;
    if(l<el||m<em||n<en){
     const bits=(l>=l0&&m>=m0&&n>=n0?1:0)|(l>=-l0&&m>=-m0&&n>=-n0?2:0)
              |(l>=l1&&m>=m1&&n>=n1?4:0)|(l>=-l1&&m>=-m1&&n>=-n1?8:0);
     // A slim triangle can contain the pixel centre between all four
     // sample locations. Still depth-test it against the back of the loop.
     coverage[f]|=bits;
     if(l<0||m<0||n<0){
      if(!bits||depth[f]>0)continue;
      interior=false;
      // Shade one occupied sample, never extrapolate beyond a curved tip.
      if(bits&1){l-=l0;m-=m0}else if(bits&2){l+=l0;m+=m0}
      else if(bits&4){l-=l1;m-=m1}else {l+=l1;m+=m1}
      n=1-l-m;
     }
    }else coverage[f]=15;
    const z=Z[a]*n+Z[b]*l+Z[c]*m;
    if((interior?depth[f]:-depth[f])>=z)continue;
    depth[f]=interior?z:-z;
    let nx=Nx[a]*n+Nx[b]*l+Nx[c]*m,ny=Ny[a]*n+Ny[b]*l+Ny[c]*m,nz=Nz[a]*n+Nz[b]*l+Nz[c]*m;
    const k=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-10);nx*=k;ny*=k;nz*=k;
    const fx=U[a]*n+U[b]*l+U[c]*m,fy=V[a]*n+V[b]*l+V[c]*m;
    const view=saturation(Math.abs(F[a]*n+F[b]*l+F[c]*m)*k),edge=1-view;
    const level=T[a]*n+T[b]*l+T[c]*m;
    const gr=ray(view,iorG),gx=gr*nx-iorG*fx,gy=gr*ny-iorG*fy;
    const ig=sample(col,row,gx,gy);
    const rr=ray(view,iorR),bb=ray(view,iorB);
    const ir=sample(col,row,gx+split*(rr*nx-iorR*fx-gx),gy+split*(rr*ny-iorR*fy-gy));
    const ib=sample(col,row,gx+split*(bb*nx-iorB*fx-gx),gy+split*(bb*ny-iorB*fy-gy));
    let r=linear[plate[ir]],g=linear[plate[ig+1]],blue=linear[plate[ib+2]];
    if(!isArrow){
      // Same central ray and independent print transmission as glassPass.
      const path=(floor+(1-floor)*smooth((level-.06)/.44))*(1-edgeLoss*smooth((edge-.27)/.71));
      const fr=linear[bare[ig]],fg=linear[bare[ig+1]],fb=linear[bare[ig+2]];
      r=fr+(r-fr)*transmission[0]*path;
      g=fg+(g-fg)*transmission[1]*path;
      blue=fb+(blue-fb)*transmission[2]*path;
    }
    const spec=saturation(Math.abs(H[a]*n+H[b]*l+H[c]*m)*k)**100;
    const diff=Math.max(0,(D[a]*n+D[b]*l+D[c]*m)*k);
    const side=smooth(.5+.57735027*(ny-nx-nz));
    const rim=.72*edge*edge*edge*side;
    const off=4*f;buf[off+3]=255;
    if(isArrow){
      const adjust=.01-.1176*(r*.2125+g*.7154+blue*.0721);
      const R=saturation(.7056*r+adjust),G=saturation(.7056*g+adjust),B=saturation(.7056*blue+adjust);
      const px=pos[a*3]*n+pos[b*3]*l+pos[c*3]*m;
      const py=pos[a*3+1]*n+pos[b*3+1]*l+pos[c*3+1]*m;
      const corners=Math.min(Math.hypot(px+.957,py-.957),
                  Math.hypot(px+.205,py+.956),Math.hypot(px-.956,py-.205));
      const glow=(1.025-.645*smooth((corners-.195)/.125))*spec+.06*diff+rim;
      const weight=.4+.6*edge;
      const red=R+weight*(1-R);
      const mix=smooth((.36-Math.max(G,B))/.275);
      buf[off]=colour(red+mix*(1-(1-red)**4.15-red)+glow);
      buf[off+1]=colour(G+weight*(1-G)*.236+glow);
      buf[off+2]=colour(B-weight*B*.92+glow);
      continue;
    }
    // Project the moving orange source on the plane normal to the eye.
    // Keep the same smooth hemispherical reflections as in the GPU path.
    const amber=1;
    const fz=Math.sqrt(Math.max(0,1-fx*fx-fy*fy));
    const lv=L[0]*fx+L[1]*fy+L[2]*fz;
    const facing=(lv*view-nx*L[0]-ny*L[1]-nz*L[2])/Math.sqrt(Math.max(.00001,1-lv*lv));
    const warmKey=smooth((facing-.13)/.69)*(1-smooth((edge-.48)/.395));
    const bevel=edge*edge;
    const body=amber*(.19+1.34*level)*(1+.45*edge)*(.84+.48*edge)*(1-.21*bevel);
    const rx=2*view*nx-fx,ry=2*view*ny-fy,rz=2*view*nz-fz;
    const sky=smooth((-.25*rx+.93*ry+.27*rz+.08)/1.05);
    const hot=smooth((spec-.52)/.31),core=1.2*spec+.06*diff;
    const polishWeight=1-smooth((spec-.36)/.34);
    const broad=H[a]*n+H[b]*l+H[c]*m>0?
      (1-polishWeight)*spec**.19+polishWeight*spec**(.19+.13*polish):0;
    const reverse=smooth((-facing-.13)/.71);
    const glaze=warmKey*(.16+.84*amber)*(.43+.57*view)*(1.07+.40*level);
    const bounce=bevel*(1-side)*(.37+.55*reverse)*(1-.62*bevel);
    const key=(.91*spec+.10*broad)*(1-.5*smooth(2*edge-1))*(1-hot);
    const lower=1-smooth((level-.10)/.29);
    const left=smooth((.27*ny-nx-.13)/.75);
    const weight=polishWeight;
    const strip=left*((1-weight)*.97*(1-smooth((view-.104)/.274))+weight*rimGain*.58*(1-smooth(view/.59))**1.73);
    const feather=left*bevel*bevel;
    const shoulder=sky**7*(1-.93*warmKey);
    const fill=.022*shoulder+.064*feather;
    let inside=0,focus=0;
    if(lift){
     const px=(pos[3*a]*n+pos[3*b]*l+pos[3*c]*m)*unit+ix;
     const py=cam.isHey?(pos[3*a+1]*n+pos[3*b+1]*l+pos[3*c+1]*m)*unit+iy:(level-.5)*5.34324;
     const cavity=Math.max(insideTurn(px+4.48,py-1.52,.71,.64),insideTurn(px+4.51,py+.98,.85,.84),
                     insideTurn(px+1.99,py+.90,.84,.79),insideTurn(px-5.26,py+1.06,1.08,.99));
     inside=weight*smooth((warmKey-.04)/.66)*cavity;
     if(narrow){
       const line=px-.37*Math.max(-1.10,Math.min(1.91,py));
       const gap=Math.min(Math.abs(line-.42),Math.abs(line-2.59));
       const loops=(1-smooth((gap-.51)/.57))*smooth((py+1.60)/.88)*(1-smooth((py-1.96)/.61));
       const tail=smooth((px-4.80)/.82)*smooth((py+1.07)/.54);
       focus=narrow*weight*Math.max(loops,tail,.62*cavity);
     }
    }
    const mid=body*weight*(1-lower)*(1-.86*warmKey)*(1-.83*inside)*lift*(1+.47*(1-smooth((level-.37)/.39)));
    const amount=(1-lower)*(1-(1-innerReturn)*inside);
    const compact=smooth((facing-.13-.24*focus)/(.69-.24*focus))*
                  (1-smooth((edge-.48+.025*focus)/(.395-.035*focus)));
    const sun=compact*(.16+.84*amber)*(.43+.57*view)*(1.07+.40*level)*amount;
    const crown=smooth((level-.04)/.64);
    const amberWindow=smooth((-.65*rx+.43*ry+.625*rz-.24)/.76)**(1.75*(1+.34*focus));
    const honey=(.283*amberWindow+.116*crown)*crown*amber*amount;
    const ground=lower*floorScale*Math.min(1,glaze*1.24);
    const reflected=bounce*(1-(1-floorReturn)*lower);
    let red=r*(.92+.17*amber)+.151*body+.079*mid+.90*sun+honey+linear[144]*ground+.57*reflected+.96*fill;
    let green=g*(.92-.14*amber)+.0135*body+.026*mid+.13*sun+.152*honey+linear[67]*ground+.168*reflected+.937*fill;
    let indigo=blue*(.92-.25*amber)+.0005*body+.0025*sun+.002*honey+linear[45]*ground+.053*reflected+.924*fill;
    if(polish){
     const sideBox=Math.max(0,-.897*rx+.432*ry+.09*rz)**6;
     const silk=sideBox*2**(-(6+7*polish)*(rz-.09)**2);
     const gloss=(.058*polish*sky**(10+7*polish)*(1-.93*warmKey)+.122*polish**2*silk*(1-.88*lower))*weight*amber;
     red+=gloss;green+=.955*gloss;indigo+=.87*gloss;
     const lum=.2126*red+.7152*green+.0722*indigo;
     const shade=lower*amber*weight*(1-smooth((lum-.055)/.165))*neutral;
     red+=(lum-red)*shade;green+=(lum-green)*shade;indigo+=(lum-indigo)*shade;
    }
    finishGlass(buf,off,
      colour(red*(1-strip)+strip+key+hot*core)/255,
      colour(green*(1-strip)+linear[236]*strip+.975*key+hot*core)/255,
      colour(indigo*(1-strip)+linear[228]*strip+.936*key+hot*core)/255,
      level,glaze,sky,warmKey,hot);
   }
  }
 }
 const fraction=new Float32Array(16);
 for(let i=1;i<=15;i++)fraction[i]=fraction[i>>1]+(i&1)*.25;
 function resolveEdges(src){
   const dst=output.data;
   for(let i=0;i<coverage.length;i++){
     const k=coverage[i];
     if(k===0)continue;
     if(k===15){
       const j=i*4;
       if(dst[j+1]>=251){
         const y=.2126*linear[dst[j]]+.7152*linear[dst[j+1]]+.0722*linear[dst[j+2]];
         const peak=smooth((y-starThreshold)/(1-starThreshold))**2;
         if(peak>starGate){
           seeds[i]=Math.round(255*peak*(peak-starGate)/(1-starGate));
           lit[(Math.floor(i/w)>>2)*Math.ceil(w/4)+((i%w)>>2)]=1;
         }
       }
       continue;
     }
     const t=fraction[k],j=i*4;
     dst[j]=src[j]+(dst[j]-src[j])*t;
     dst[j+1]=src[j+1]+(dst[j+1]-src[j+1])*t;
     dst[j+2]=src[j+2]+(dst[j+2]-src[j+2])*t;
   }
 }
 // Run the same diffraction pattern on the small software raster, before
 // scaling and before the scroll mask. Only occupied light cells are visited.
 function addRays(cssWidth){
   // A fallback pixel represents a group of four native display samples.
   const radius=rayLength(cssWidth,cssWidth<1024)*w/(2*cssWidth),invR=1/radius;
   const buf=output.data,cols=Math.ceil(w/4);
   for(let tile=0;tile<lit.length;tile++){
     if(!lit[tile])continue;
     const left=4*(tile%cols),top=4*Math.floor(tile/cols);
     let total=0,mx=0,my=0;
     for(let y=top;y<top+4&&y<h;y++)for(let x=left;x<left+4&&x<w;x++){
       const p=y*w+x,v=seeds[p];
       total+=v;mx+=v*x;my+=v*y;
     }
     if(!total)continue;
     const sx=mx/total,sy=my/total,power=4*total/255;
     const sigma=2.75+1.1*Math.sqrt(power);
     const amplitude=starGain*power/sigma;
     const minX=Math.max(0,Math.ceil(sx-radius)),maxX=Math.min(w-1,Math.floor(sx+radius));
     const minY=Math.max(0,Math.ceil(sy-radius)),maxY=Math.min(h-1,Math.floor(sy+radius));
     for(let y=minY;y<=maxY;y++){
       const dy=Math.abs(y-sy);
       for(let x=minX;x<=maxX;x++){
         const dx=Math.abs(x-sx);
         const distance=Math.min(dx,Math.abs(.5*dx-.8660254*dy))*2/sigma;
         if(distance>1.36)continue;
         const r=Math.sqrt(dx*dx+dy*dy)*invR;
         if(r>=1)continue;
         const fade=1+2.64*r;
         const beam=amplitude*2**(-6*distance*distance)*smooth((1-r)/.28)/(fade*fade);
         if(beam<.00196)continue;
         const tone=Math.sqrt(Math.min(1,1.5*r)),p=4*(y*w+x);
         buf[p]=colour(linear[buf[p]]+beam*(1-.748*tone));
         buf[p+1]=colour(linear[buf[p+1]]+beam*(1-.9718*tone));
         buf[p+2]=colour(linear[buf[p+2]]+beam*(1-.998985*tone));
       }
     }
   }
 }
 const dots=document.createElement('canvas'),ink=dots.getContext('2d');
 let dotData;
 function cover(amount,width,height){
   if(!amount)return;
   const ratio=surface.width/width,step=ratio<1.25?4:8;
   if(dots.width!==step){
     dots.width=dots.height=step;
     dotData=ink.createImageData(step,step);
   }
   const shade=smooth((amount-.84)/.159),pixels=dotData.data;
   const distance=(x,y)=>Math.hypot(x+.5-step*.5,y+.5-step*.5)/step;
   for(let y=0,i=0;y<step;y++)for(let x=0;x<step;x++,i+=4){
     const d=distance(x,y);
     const aa=1.5*(Math.abs(d-distance(x^1,y))+Math.abs(d-distance(x,y^1)));
     const k=smooth((.9*amount-d)/Math.max(.0001,aa));
     pixels[i]=15-6*shade;pixels[i+1]=17-8*shade;pixels[i+2]=17-6*shade;
     // Canvas2D blends display values. Approximate the linear-light falloff.
     pixels[i+3]=255*(1-Math.sqrt(1-k));
   }
   ink.putImageData(dotData,0,0);
   const pattern=display.createPattern(dots,'repeat');
   pattern.setTransform(new DOMMatrix().translate(0,surface.height).scale(4*ratio/step,-4*surface.height/(height*step)));
   display.fillStyle=pattern;display.fillRect(0,0,surface.width,surface.height);
 }
 function draw(cam,t,dt){
  lightfield(cam,t);
  const bare=ctx.getImageData(0,0,w,h).data;
  for(const p of cam.pieces)paint(images[p.id],p);
  const plate=cam.pieces.length?ctx.getImageData(0,0,w,h).data:bare;
  output.data.set(plate);depth.fill(0);coverage.fill(0);lit.fill(0);seeds.fill(0);
  if(cam.isHey){
   if(!hey)hey=readMesh(heyGeometry.mesh);
   renderMesh(hey,cam,false,plate,bare);
  }else{
   renderMesh(meshes[0],cam,false,plate,bare);renderMesh(meshes[1],cam,true,plate);
  }
  resolveEdges(plate);addRays(cam.width);
  ctx.putImageData(output,0,0);
  display.drawImage(canvas,0,0,surface.width,surface.height);
  cover(cam.cover,cam.width,cam.height);
  dx*=Math.exp(-14*dt);dy*=Math.exp(-14*dt);
 }
 function push(x,y){
  if(ux!==undefined){
   dx=Math.max(-.08,Math.min(.08,dx+.72*(x-ux)));
   dy=Math.max(-.08,Math.min(.08,dy+.72*(y-uy)));
  }
  ux=x;uy=y;
 }
 return {draw,resize,push,software:true,leave(){ux=uy=undefined;dx=dy=0}};
}

const stage=document.querySelector('.top-bg'),surface=stage.querySelector('canvas');
const hero=document.getElementById('home');
const intro=window.yunfengIntro;
const art=hero.querySelector('.sculpture'),cursor=art.querySelector('.cursor');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const coarse=matchMedia('(hover:none) and (pointer:coarse)');
const input={x:0,y:0,inside:false};
let rain=null,rainPaused=false,clicksPaused=false,rainStarted=false;
const unit=(x,y,z)=>{const w=1/(Math.hypot(x,y,z)||1);return [x*w,y*w,z*w]};
const baseAngle=Math.atan2(9,4);
let canvas=surface,engine,context,raf=0,last=0,t=0,theta=baseAngle,dirty=true,layout=true;
let width=0,height=0,cx=0,cy=0,focal=0,rainFocal=0,ax=0,ay=0,as=1;
let mx=0,my=0,bx=0,by=0,contact=null,cam=null;
let backup=null,software=null,restore=false,activeUntil=0;
const rad=Math.PI/180;
const clamp01=n=>Math.min(1,Math.max(0,n));
// The resting pose is also the first pose. Only scrolling changes the turn.
let angle=4,spin=0,parked=false,scrolled=0;
function request(){if(!raf&&!parked&&!document.hidden)raf=requestAnimationFrame(render)}
// Rz(tilt) · Ry(angle) · Rz(-tilt) rotates geometry and normals around
// one local axis. Only the cursor has a tilted axis, at 45 degrees.
function orientation(deg,diagonal){
 const c=Math.cos(deg*rad),s=Math.sin(deg*rad);
 if(!diagonal)return [c,0,-s,0,1,0,s,0,c];
 const a=.5*(1+c),b=.5*(c-1),d=s*Math.SQRT1_2;
 return [a,b,-d,b,a,-d,d,d,c];
}
// One surface and one persistent rain clock. Pause under the opaque middle
// sections and resume with the same particles when either end comes into view.
const footerSection=document.getElementById('contact');
const slot=footerSection.querySelector('.hey-slot');
const footerIntent=new AbortController();
const approach=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting)||document.documentElement.dataset.study)return;
 approach.disconnect();
 footerIntent.abort();
 ensureFooter();
},{rootMargin:'180% 0px'});
for(const a of document.querySelectorAll('a[href="#contact"]')){
 for(const type of ['focus','pointerenter','pointerdown']){
  a.addEventListener(type,ensureFooter,{passive:true,signal:footerIntent.signal});
 }
}
let isHey=false,progress=0,dock,entryY=0,footerReached=false;
// Both slots live in the normal document flow. Re-measure on layout
// changes, then project their document coordinates from the scroll offset.
let bannerY=null,bannerHeight=0,dockY=null;
function readRainCover(h,footerTop){
 if(bannerY===null){
   const banner=hero.getBoundingClientRect();
   bannerY=banner.top+scrollY;bannerHeight=banner.height;
 }
 const top=bannerY-scrollY;
 rainStarted=top+bannerHeight*.5<=h;
 const fade=clamp01((h-top-bannerHeight)/Math.max(1,h*.75))*clamp01(footerTop/h);
 // Separate thresholds prevent a slow scroll near a boundary from rapidly
 // starting and stopping the clock or firing a click under the covering layer.
 rainPaused=rainPaused?fade>.965:fade>=.985;
 clicksPaused=clicksPaused?fade>.82:fade>=.90;
}
let footerY=null;
function readScroll(){
 // Suspend the existing canvas while the case replaces the home document.
 if(document.documentElement.dataset.study){
   if(!parked){parked=true;leave();pause()}
   return;
 }
 scrolled=Math.max(0,window.scrollY);
 const h=height||innerHeight,beyond=scrolled>=.75*h;
 if(beyond&&footerY===null)footerY=footerSection.getBoundingClientRect().top+scrolled;
 const top=beyond?footerY-scrolled:h;
 // No layout reads, writes or animation requests in the covered middle.
 if(beyond&&top>=h&&parked)return;
 readRainCover(h,top);
 let incoming=0;
 if(beyond){
   if(top<h){
     // Some screens reach the page end before the section reaches the top.
     const left=document.body.scrollHeight-scrolled;
     const reach=Math.min(h,Math.max(1,left-top));
     const p=left-h<=1?1:clamp01((h-top)/reach);
     incoming=p*p*(3-2*p);
     // End the transition above the first row of the contact section.
     // The preceding section fades out over its last 120 px of scrolling.
     const remaining=clamp01((left-h)/120);
     const buffer=Math.max(128,h*.2,innerWidth*.16);
     entryY=(Math.max(0,top)+buffer)*remaining-buffer;
   }
 }
 const next=incoming>0;
 if(next&&!heyGeometry)ensureFooter();
 if(!next)intro?.contact(false);
 if(beyond&&!next){
   intro?.skip();
   if(!parked){
     parked=true;
     engine?.resetFlow?.();
     stage.style.visibility='hidden';
     leave();pause();
   }
   return;
 }
 if(parked||next!==isHey){
   // Never present the other end's last drawing buffer during a direct jump.
   stage.style.visibility='hidden';
   if(isHey!==next){
     engine?.resetFlow?.();leave();
     mx=my=bx=by=0;theta=baseAngle;
     isHey=next;
     layout=true;
   }
   parked=false;
   angle=4+86*(next?footerTravel(incoming):clamp01(scrolled/h));
   spin=next?0:720*clamp01(scrolled/h);
   t=Math.max(t,1.2);
   dirty=true;
 }
 progress=incoming;
 if(isHey){
   if(dockY===null){
     const box=slot.getBoundingClientRect();
     dockY=box.top+scrollY;
     dock={width:box.width,height:box.height,left:box.left};
   }
   dock.top=dockY-scrollY;
   dock.bottom=dock.top+dock.height;
   // The background may already be fading in before the word is visible.
   // Start the push only once the centre of the actual 3D slot enters.
   intro?.contact(dock.top+.5*dock.height<=h&&dock.bottom>0);
   if(progress>=1)footerReached=true;
   stage.style.opacity=String(progress);
   // The camera's optical centre follows the live slot, even in still mode.
   dirty=true;
 }else if(reduced.matches){
   stage.style.opacity=String(1-clamp01(scrolled/(.75*h)));
   if(!dirty&&cam)return;
 }else if(stage.style.opacity)stage.style.removeProperty('opacity');
 if(!reduced.matches)activeUntil=performance.now()+340;
 requestStickers();
 request();
}
// Stay front-on for the entrance. From the first full view onward, keep
// the existing scroll-driven retreat and turn when leaving the section.
function footerTravel(amount){return footerReached ? .75*(1-amount) : 0}
function refresh(){dirty=true;request()}
function pause(){cancelAnimationFrame(raf);raf=last=0}
// Changes to canvas.width or height clear the drawing buffer immediately.
// Queue them here and always repaint in the same animation frame.
function resize(){
 footerY=bannerY=dockY=null;
 layout=dirty=true;
 // Re-evaluate the visibility boundary even when the canvas is parked.
 height=stage.clientHeight||innerHeight;
 readScroll();
}
function fit(){
 const scene=stage.getBoundingClientRect(),a=art.getBoundingClientRect(),top=hero.getBoundingClientRect().top;
 const arrow=cursor.getBoundingClientRect();
 if(!(scene.width&&scene.height&&a.width))return false;
 width=scene.width;height=scene.height;cx=.5*width;
 const desktop=width>=1024&&height>=560;
 const width3D=desktop?Math.min(width,height*1.97):a.width;
 cy=desktop?.5*height:a.top-top+.5*a.height;
 focal=width3D*.86602540378;
 // Use the reference camera's 60°/38° horizontal fields of view for the
 // particles even where the portfolio's longer mobile copy narrows the word.
 rainFocal=.5*width/Math.tan((width>=1024?30:19)*rad);
 ax=(arrow.left+arrow.width*.5-scene.left-width*.5)*27/focal;
 ay=(cy-arrow.top+top-.5*arrow.height)*27/focal;
 as=arrow.width*.90*27/(2.5*focal);
 if(desktop){ax=11.6;ay=-4.2;as=1}
 contact=null;
 return true;
}
function plane(x,y,view,onRain=false){
 const f=onRain?rainFocal:focal;
 const u=(x-(onRain?.5*width:cx))/f,v=((onRain?.5*height:cy)-y)/f;
 const {eye,basis:b}=view;
 const depth=eye[2]/(b[8]-u*b[2]-v*b[5]);
 return [eye[0]+(u*b[0]+v*b[3]-b[6])*depth,eye[1]+(u*b[1]+v*b[4]-b[7])*depth];
}
function useCanvas(){
 if(!backup){
   backup=document.createElement('canvas');
   software=makeCanvasRenderer(backup,refresh);
 }
 engine=software;canvas=backup;
 context=null;restore=false;layout=dirty=true;
}
function useWebGL(yieldOnColdStart=false){
 // A retained buffer keeps the last completed image when the tab is paused.
 const before=performance.now();
 if(!context)context=surface.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
 if(!context||context.isContextLost()){useCanvas();return}
 // Creating a first browser context can occupy an entire frame by itself.
 if(yieldOnColdStart&&performance.now()-before>6){request();return}
 engine=makeRenderer(surface,context);canvas=surface;layout=dirty=true;restore=false;
}
function paint(cam,t,dt){
 if(restore)useWebGL();
 if(context?.isContextLost())useCanvas();
 if(layout){
   const dpr=Math.min(Math.max(1,devicePixelRatio),2);
   engine.resize(width,height,dpr);
 }
 engine.draw(cam,t,dt);
 if(context?.isContextLost())throw Error('WebGL context lost');
 // Swap only after the replacement surface has a complete first frame.
 if(engine.software){
   if(!backup.isConnected)stage.append(backup);
   surface.style.visibility='hidden';
 }else if(backup){
   surface.style.removeProperty('visibility');
   backup.remove();backup=software=null;
 }
 layout=dirty=false;
}
function render(now){
 raf=0;
 if(parked||document.hidden||!worldMeshes||(isHey&&!heyGeometry))return;
 if(layout&&!fit())return;
 if(!engine){
  try{useWebGL(true)}catch(err){console.warn('Using the software renderer:',err.message);useCanvas()}
  if(!engine)return;
 }
 const motion=!reduced.matches,small=coarse.matches;
 const active=motion&&input.inside;
 const elapsed=last?Math.max(0,now-last):16.667;
 const interacting=now<activeUntil||engine.active||t<1.3;
 const interval=engine.software?32:interacting?7:15;
 if(!dirty&&elapsed<interval){request();return}
 const step=Math.min(.1,.001*elapsed),dt=Math.min(.05,step);last=now;
 // The camera retreats by eight units as the first screen passes. The
 // layer becomes fully covered when one quarter of the banner remains.
 if(isHey){
   // At z=22 and yaw 4°, the approved geometry projects to 0.62618
   // focal lengths. Frame it uniformly, independently of the sticker lens.
   focal=dock.width/.6261799694;
   cx=dock.left+.5*dock.width;
   cy=dock.top+.5*dock.height;
 }
 const travel=motion?(isHey?footerTravel(progress):clamp01(scrolled/height)):0;
 const cover=clamp01(travel/.75);
 const damping=1-Math.exp(-6*step);
 angle=motion?angle+(4+86*travel-angle)*damping:4;
 spin=motion?spin+(720*travel-spin)*damping:0;
 if(motion)t+=dt;
 const follow=1-Math.pow(active?.82:.95,dt*60);
 const followBg=1-Math.pow(active?.90:.95,dt*60);
 mx+=((active?input.x:0)-mx)*follow;my+=((active?input.y:0)-my)*follow;
 bx+=((active?input.x:0)-bx)*followBg;by+=((active?input.y:0)-by)*followBg;
 if(!motion)mx=my=bx=by=0;
 const z=24+8*cover+(motion?8*(1-cover)*(intro?.camera(now,isHey)??0):0);
 const eye=[-1.4*mx,-.84*my,z];
 const back=unit(eye[0]*1.12,eye[1]*1.12,z),right=unit(back[2],0,-back[0]);
 const up=[back[1]*right[2],back[2]*right[0]-back[0]*right[2],-back[1]*right[0]];
 const basis=[...right,...up,...back];
 const [px,py]=plane((input.x+1)*.5*width,(1-input.y)*.5*height,{eye,basis});
 const target=active?(px*px+py*py>1e-6?Math.atan2(-py,-px):theta):baseAngle;
 const delta=target-theta;
 theta=motion?theta+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-6*dt)):baseAngle;
 const light=unit(Math.cos(theta),Math.sin(theta),.5/Math.sqrt(97));
 const float=motion&&!small?.18*Math.sin(1.2*t)+.06*Math.sin(.6*t):0;
 // Follow 72% of the page movement at each mesh's own camera depth.
 const lift=depth=>isHey?0:.72*travel*height*Math.hypot(eye[0],eye[1],z-depth)/focal;
 cam={eye,basis,rainLens:[2*rainFocal/width,2*rainFocal/height],lens:[2*focal/width,2*focal/height],principal:[isHey?2*cx/width-1:0,1.-2*cy/height],light,width,
      isHey,cover:isHey?0:cover,
      word:[isHey?0:-.1,float+lift(2),2],wordScale:isHey?heyGeometry.unit:1,wordTurn:orientation(angle,false),
      arrow:[ax,ay+float+lift(-3),-3],arrowScale:as,arrowTurn:orientation(spin,true),
      motion,small,refresh:dirty,bx:small?.5:.5+bx*.5,by:small?-.1:.5+by*.5};
 cam.height=height;
 // Start only once the texture set is available. No simulated time at
 // startup or on a direct visit to #contact, independent of download time.
 if(!rain&&motion&&loadingStickers&&cutouts.every(img=>img.complete&&img.naturalWidth))rain=makeRain();
 cam.pieces=motion&&rain&&!rainPaused?rain.update(cam,step,rainStarted):[];
 // Ease the incoming sheet of stickers across the margin between sections.
 // Do this on draw copies: no glyph masks and no change to particle state.
 if(isHey&&progress<1){
   cam.pieces=cam.pieces.map(p=>{
     const y=.5*(1-p.y)*height;
     const s=clamp01((y-entryY+24)/Math.max(72,.5*height*p.sy));
     return s===1?p:{...p,alpha:p.alpha*s*s*(3-2*s)};
   });
 }
 try{paint(cam,t,dt)}catch(err){
   if(engine.software&&!restore)throw err;
   if(!context?.isContextLost())console.warn('Using the software renderer:',err.message);
   useCanvas();paint(cam,t,dt);
 }
 if(stage.style.visibility)stage.style.removeProperty('visibility');
 if(intro?.waiting)intro.painted(!motion);
 if(motion)request();
}
function move(e){
 if(parked||!cam||!e.isPrimary||reduced.matches)return;
 const x=e.clientX,y=e.clientY;
 if(contact?.id===e.pointerId&&Math.hypot(x-contact.x,y-contact.y)>(e.pointerType==='touch'?10:4))contact.moved=true;
 input.x=Math.max(-1,Math.min(1,x*2/width-1));
 input.y=Math.max(-1,Math.min(1,1-y*2/height));
 input.inside=true;activeUntil=performance.now()+680;
 engine.push(.5+.5*input.x,.5+.5*input.y);request();
}
function canBurst(){
 return rain&&!parked&&cam&&cam.isHey===isHey&&innerWidth>=1024&&!reduced.matches&&!clicksPaused;
}
function down(e){
 if(!canBurst()||!e.isPrimary||e.button!==0)return;
 if(e.target.closest('button,nav,a,input,.scroll-rail,.section'))return;
 if(!isHey&&e.target.closest('.contact'))return;
 if(isHey&&e.clientY<entryY)return;
 contact={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,moved:false};
 move(e);
}
function up(e){
 const start=contact;
 if(!start||start.id!==e.pointerId)return;
 contact=null;
 if(canBurst()&&!start.moved&&e.timeStamp-start.t<=600&&getSelection()?.isCollapsed!==false){
   rain.burst(plane(e.clientX,e.clientY,cam,true));
 }
 if(e.pointerType==='touch')leave();
 request();
}
function leave(){
 input.x=input.y=0;input.inside=false;contact=null;engine?.leave?.();request();
}
surface.addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 if(!engine?.software)useCanvas();
 pause();resize();
});
surface.addEventListener('webglcontextrestored',()=>{restore=true;resize()});
addEventListener('pointermove',move,{passive:true});
addEventListener('pointerdown',down);
addEventListener('pointerup',up,{passive:true});
addEventListener('pointercancel',leave);
document.documentElement.addEventListener('pointerleave',leave);
addEventListener('blur',leave);
addEventListener('resize',resize);
onPageScroll(readScroll);
addEventListener('portfolio:view',resize);
const fitScene=new ResizeObserver(resize);
for(const el of [stage,art,hero,hero.querySelector('.service')])fitScene.observe(el);
// The filter, translated copy and responsive layout can all move the footer
// without a window resize. They should never wake the hero in the middle.
const footerFit=new ResizeObserver(()=>{footerY=dockY=null;if(scrolled>=.75*(height||innerHeight))readScroll()});
for(const el of [slot,footerSection,document.getElementById('portfolio')])footerFit.observe(el);
document.fonts.ready.then(resize);
document.querySelectorAll('.language button').forEach(b=>b.addEventListener('click',resize));
reduced.addEventListener('change',()=>{
 stage.style.removeProperty('opacity');engine?.resetFlow?.();leave();resize();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){leave();pause()}else resize()});
addEventListener('pagehide',pause);
addEventListener('pageshow',resize);
// Neither the offscreen gallery nor texture downloads gate the entry wipe.
intro?.prepare([]);
approach.observe(footerSection);
if(location.hash==='#contact')ensureFooter();
resize();
worldMeshes=await homeMesh;
yunfengScene.meshes.length=0;
resize();
})().catch(error=>{
 console.warn('3D scene unavailable:',error);
 window.yunfengIntro?.skip();
});
