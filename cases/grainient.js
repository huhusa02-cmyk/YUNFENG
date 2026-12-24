'use strict';
// Grainient, adapted to the site's vanilla WebGL renderer. The fixed masks are
// evaluated in undistorted coordinates. No light or grain can escape a mask.
function headerLight(element,signal){
  const canvas=element.firstElementChild;
  const hero=element.parentElement;
  let previousFade=-1;
  function fade(height){
    const ratio=clip(scrollY/Math.max(1,height));
    if(previousFade!==ratio){previousFade=ratio;element.style.opacity=1-ratio*ratio*(3-2*ratio)}
    return ratio;
  }
  function fallbackLight(){
    // Same lifecycle as the shader. Only the light inside the two CSS
    // masks moves, and it rests while offscreen or behind the viewer.
    element.classList.remove('live');
    let height=hero.offsetHeight;
    const sync=()=>{
      const ratio=fade(height);
      element.classList.toggle('still',ratio>=1||lowMotion.matches||document.hidden||!!$('.study-viewer[open]'));
    };
    const move=(x,y)=>{
      element.style.setProperty('--light-x',x+'%');
      element.style.setProperty('--light-y',y+'%');
    };
    const opts={passive:true,signal};
    hero.addEventListener('pointermove',e=>{
      if(element.classList.contains('still')||e.pointerType==='touch')return;
      move((e.clientX/innerWidth-.5)*10,((e.clientY+scrollY)/hero.offsetHeight-.5)*8);
    },opts);
    hero.addEventListener('pointerleave',()=>move(0,0),opts);
    onPageScroll(sync,signal);
    document.addEventListener('study:viewer',sync,opts);
    document.addEventListener('visibilitychange',sync,opts);
    lowMotion.addEventListener('change',sync,opts);
    const observer=new ResizeObserver(()=>{height=hero.offsetHeight;sync()});
    observer.observe(hero);
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
    sync();
  }
  const constrained=navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
  if(constrained)return fallbackLight();
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,depth:false,
    stencil:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl)return fallbackLight();
  const vertex=`#version 300 es
  out vec2 uv;
  void main(){
    vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    gl_Position=vec4(p*2.-1.,0.,1.);
    uv=vec2(p.x,1.-p.y);
  }`;
  const fragment=`#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 color;
  uniform vec2 pointer;
  uniform float time;
  uniform float compact;
  uniform float extent;
  float hash(vec2 v){
    vec3 s=fract(v.xyx*vec3(.1099,.1067,.1211));
    s+=dot(s,s.yzx+33.33);
    return fract((s.x+s.y)*s.z);
  }
  float band(float lo,float hi,float x){return smoothstep(lo,hi,x);}
  void main(){
    vec2 p=vec2(uv.x,uv.y*extent);
    vec2 q=p-vec2(.87,.10);
    float hi=1.-band(.10,1.,length(vec2(q.x/.656,(q.y-q.x*.44)/.404)));
    hi*=band(.269,.64,p.x)*(1.-band(.325,.518,p.y));
    hi*=1.-(1.-band(.47,.635,p.x))*band(.128,.271,p.y);
    hi*=1.-.29*band(.924,1.,p.x)*band(.04,.22,p.y);
    float lo=1.-band(.03,1.,length((p-vec2(.03,.99))/vec2(.287,.441)));
    lo*=(1.-band(1.045,1.295,p.y))*(1.-band(.09,.257,p.x));
    lo*=1.-band(.04,.118,p.x)*(1.-band(.817,.937,p.y));
    if(compact>.5){
      hi*=band(.46,.89,p.x)*(1.-band(.025,.111,p.y));
      lo*=.86*(1.-band(.015,.23,p.x));
    }
    if(max(hi,lo)<.001){color=vec4(0);return;}
    // Move the internal folds and the warm/cool boundary. The undistorted
    // masks above keep both the title and the middle of the page untouched.
    vec2 d=p*vec2(4.2,3.35);
    d+=.12*pointer;
    d+=.21*vec2(sin(d.y*1.9+time),sin(d.x*2.2-time));
    d.y+=.16*sin(d.x*2.8+time+.42*sin(d.y*3.-time));
    d.x+=.18*cos(d.y*2.1+time);
    float wave=d.y-d.x*.54;
    float gleam=.5+.5*sin(wave*2.1+1.32*sin(d.x*2.6-time)+time);
    float fold=.053*sin(time+d.x*2.2)+.038*cos(d.y*2.4-time);
    float rim=1.-band(-.21,.101,q.y-.55*q.x+fold+.015*pointer.y);
    float cool=band(.48,.93,p.x)*rim;
    vec3 top=mix(vec3(66.,26.,16.),vec3(115.,50.,17.),gleam);
    top=mix(top,vec3(72.,42.,77.)*(.84+.30*gleam),cool);
    top=mix(top,vec3(48.,27.,53.),(1.-band(.36,.78,p.x))*.87);
    vec3 base=mix(vec3(25.,15.,11.),vec3(48.,24.,12.),gleam);
    float noise=(hash(gl_FragCoord.xy)-.5)*3.15;
    color=vec4((mix(base,top,step(lo,hi))+noise)/255.,max(hi,lo));
  }`;
  const program=gl.createProgram();
  const shaders=[];
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);shaders.push(shader);
  }
  gl.linkProgram(program);
  for(const shader of shaders)gl.deleteShader(shader);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return fallbackLight()}
  gl.useProgram(program);
  const uniforms={};
  for(const key of ['time','pointer','compact','extent'])uniforms[key]=gl.getUniformLocation(program,key);
  let active=true,lost=false,handle=0,elapsed=0,previous=0,extent=1.3,limit=860,compact=0;
  let px=0,py=0,tx=0,ty=0;
  function draw(){
    gl.uniform1f(uniforms.time,elapsed*2*Math.PI/11200);
    gl.uniform1f(uniforms.compact,compact);
    gl.uniform1f(uniforms.extent,extent);
    gl.uniform2f(uniforms.pointer,px,py);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function tick(now){
    handle=0;
    if(!previous||now-previous>=1000/26){
      const dt=previous?Math.min(100,now-previous):0;
      elapsed+=dt;previous=now;
      const follow=1-Math.exp(-dt/420);
      px+=(tx-px)*follow;py+=(ty-py)*follow;
      draw();
    }
    handle=requestAnimationFrame(tick);
  }
  function sync(){
    if(lost)return;
    const ratio=fade(limit);
    const running=!document.hidden&&!signal.aborted&&!lost&&ratio<1&&!lowMotion.matches&&!document.querySelector('.study-viewer[open]');
    if(!running){
      if(handle)cancelAnimationFrame(handle);
      handle=previous=0;
    }else if(!handle)handle=requestAnimationFrame(tick);
    active=running;
  }
  function resize(){
    if(lost)return;
    limit=hero.offsetHeight;
    const {clientWidth:w,clientHeight:h}=element;
    if(!w||!h||!limit)return;
    compact=w<=760?1:0;
    const scale=Math.min(devicePixelRatio||1,1,Math.sqrt(910000/(w*h)));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    extent=h/limit;
    gl.viewport(0,0,canvas.width,canvas.height);
    sync();
    // A static buffer also needs its frame after a resize below the fold.
    if(lowMotion.matches||scrollY<limit)draw();
    element.classList.add('live');
  }
  canvas.addEventListener('webglcontextlost',()=>{
    lost=true;active=false;cancelAnimationFrame(handle);observer.disconnect();fallbackLight();
  },{signal,once:true});
  const observer=new ResizeObserver(resize);
  observer.observe(hero);
  const opts={passive:true,signal};
  onPageScroll(sync,signal);
  document.addEventListener('study:viewer',sync,opts);
  document.addEventListener('visibilitychange',sync,opts);
  lowMotion.addEventListener('change',()=>{sync();if(!lost&&lowMotion.matches)draw()},{signal});
  hero.addEventListener('pointermove',e=>{
    if(!active||e.pointerType==='touch')return;
    tx=e.clientX/innerWidth*2-1;ty=(e.clientY+scrollY)/limit*2-1;
  },opts);
  hero.addEventListener('pointerleave',()=>{tx=ty=0},opts);
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(handle);observer.disconnect();
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  },{once:true});
  resize();
}
