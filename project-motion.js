'use strict';
// One passive listener owns viewport scroll work. A burst of native events
// results in one update per frame. Route-only subscribers leave on abort.
const onPageScroll=(()=>{
 const listeners=new Set();
 let frame=0;
 function flush(now){
  frame=0;
  for(const fn of listeners)fn(now);
 }
 addEventListener('scroll',()=>{
  if(!frame)frame=requestAnimationFrame(flush);
 },{passive:true});
 return (fn,signal)=>{
  if(signal?.aborted)return;
  listeners.add(fn);
  const stop=()=>listeners.delete(fn);
  signal?.addEventListener('abort',stop,{once:true});
  return stop;
 };
})();


// Project each border in viewport space, including the corner radii. A
// single perspective transform would always take a line to a straight line.
// Quadratic segments interpolate the lens function at both ends and the
// midpoint. Y stays in native page coordinates, even when scrolling fast.
function roundedProjection(width,height,radius,inset,project){
 const a=inset,b=width-a,c=height-a,r=Math.min(radius,width/2,height/2)-a;
 const point=(x,y)=>Math.round(x*100)/100+' '+Math.round(y*100)/100;
 let x=project(a+r,a),y=a,path='M'+point(x,y);
 function line(u,v){x=project(u,v);y=v;path+='L'+point(x,y)}
 function arcTo(u,v,m,n){
  const next=project(u,v);
  path+='Q'+point(2*project(m,n)-(x+next)/2,2*n-(y+v)/2)+' '+point(next,v);
  x=next;y=v;
 }
 function turn(cx,cy,start){
  const delta=Math.PI/6;
  for(let i=0;i<3;i++){
   const t=start+(i+1)*delta,mid=t-.5*delta;
   arcTo(cx+r*Math.cos(t),cy+r*Math.sin(t),cx+r*Math.cos(mid),cy+r*Math.sin(mid));
  }
 }
 function side(u,end){
  const start=y,count=Math.ceil(Math.abs(end-start)/48);
  for(let i=1;i<=count;i++){
   const v=start+(end-start)*i/count;
   arcTo(u,v,u,(y+v)/2);
  }
 }
 line(b-r,a);turn(b-r,a+r,-Math.PI/2);
 side(b,c-r);turn(b-r,c-r,0);
 line(a+r,c);turn(a+r,c-r,Math.PI/2);
 side(a,a+r);turn(a+r,a+r,Math.PI);
 return path+'Z';
}
function measureCardLens(node,rect){
 const card=node.querySelector('.card'),media=node.querySelector('.media');
 const style=getComputedStyle(card),cover=media&&getComputedStyle(media);
 const w=rect.width,h=rect.height,pad=parseFloat(style.paddingLeft);
 const radius=parseFloat(style.borderTopLeftRadius),corner=cover?parseFloat(cover.borderTopLeftRadius):0;
 const mw=cover?parseFloat(cover.width):w-2*pad,mh=cover?parseFloat(cover.height):0;
 const labels=[...node.querySelectorAll('.name,.desc')].map(label=>({
  label,top:label.offsetTop+label.offsetParent.offsetTop,height:label.offsetHeight
 }));
 return {w,h,pad,radius,corner,mw,mh,card,media,labels};
}
function projectCard(box,lens,reach){
 const {node,cx,card:geometry}=box;
 const {w,h,pad,radius,corner,mw,mh,card,media,labels}=geometry;
 const shift=cx*(lens(h/2)-1),d=cx-w/2;
 const project=(x,y)=>reach+(d+x)*lens(y)-d-shift;
 const frame=roundedProjection(w,h,radius,0,project);
 const inside=roundedProjection(w,h,radius,1,project);
 const image=media&&roundedProjection(mw,mh,corner,0,(x,y)=>project(x+pad,y+pad)-pad);
 // Keep the native button near the visible hit area. Negative insets are
 // paint-only, so card heights and grid track sizes never change.
 node.style.transform='translateX('+shift+'px)';
 card.style.setProperty('--reach',reach+'px');
 card.style.setProperty('--panel','path("'+frame+'")');
 card.style.setProperty('--stroke','path(evenodd,"'+frame+inside+'")');
 // The optional rim is painted in these same lens coordinates.
 card.edgeProjection=project;
 card.reprojectEdge?.();
 media?.style.setProperty('--window','path("'+image+'")');
 // Perspective for each continuous piece of content. The image covers
 // the curved window with the minimum extra width, without scaling type
 // vertically or making a second bitmap of the cover.
 function plane(top,height,cover){
  const s=lens(top),t=lens(top+height),a=1/s,b=1/t,p=(b-a)/height;
  const left=d+pad;
  let min=0,max=0;
  if(cover){
   for(let i=1;i<20;i++){
    const k=i/20,ratio=lens(top+k*height)/(s+(t-s)*k)-1;
    min=Math.min(min,left*ratio);
    max=Math.max(max,(left+mw)*ratio);
   }
  }
  const x=left+shift;
  return 'matrix3d('+(1+(max-min)/mw)+',0,0,0,'+(-x*p)+','+b+',0,'+p+
         ',0,0,1,0,'+(left+min-x*a)+',0,0,'+a+')';
 }
 media?.style.setProperty('--surface',plane(pad,mh,true));
 for(const {label,top,height} of labels)if(height)label.style.transform=plane(top,height,false);
 node.classList.add('curved');
 box.drawn=true;
}
function clearLens(box){
 if(!box.drawn)return;
 box.node.style.removeProperty('transform');
 box.drawn=false;
 if(!box.card)return;
 const {card,media,labels}=box.card;
 box.node.classList.remove('curved');
 card.edgeProjection=null;
 card.reprojectEdge?.();
 for(const prop of ['--reach','--panel','--stroke'])card.style.removeProperty(prop);
 for(const prop of ['--window','--surface'])media?.style.removeProperty(prop);
 for(const {label} of labels)label.style.removeProperty('transform');
}

// A common, continuous horizontal lens for cards and page typography.
function makeViewportLens(){
 const main=document.querySelector('main');
 const supported=CSS.supports('transform','matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)');
 const curves=CSS.supports('clip-path','path(evenodd,"M0 0 L1 0 L1 1 Z")');
 const selector=[
  '.intro','h1 > span','.actions','#work h2','.hit',
  '.more-head','.split h2','.bio p','.bio ul','.job',
  '.contact h2 > span','.at'
 ].join(',');
 let width=0,height=0,gutter=0,boxes=[],dirty=true,active=false;
 function reset(){
  if(!active)return;
  for(const box of boxes){
   clearLens(box);
  }
  active=false;
 }
 function measure(){
  // Cache the undistorted geometry once after a real layout change. All
  // measurements happen before transforms are written.
  reset();
  width=innerWidth;height=innerHeight;
  gutter=document.querySelector('.hero').getBoundingClientRect().left;
  const y=scrollY;
  boxes=[];
  for(const node of main.querySelectorAll(selector)){
   if(node.hidden||node.closest('.outgoing'))continue;
   const r=node.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   const card=curves&&node.matches('.hit')?measureCardLens(node,r):null;
   boxes.push({node,card,top:r.top+y,bottom:r.bottom+y,cx:r.left+(r.width-width)/2,cy:r.top+y+r.height/2,drawn:false});
  }
  dirty=false;
 }
 function invalidate(){dirty=true}
 const sizes=new ResizeObserver(invalidate);
 for(const el of main.querySelectorAll('section,.intro,.gallery,.roles'))sizes.observe(el);
 new MutationObserver(invalidate).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
 addEventListener('resize',invalidate);
 document.fonts.ready.then(invalidate);
 function profile(y,wide){
  const t=Math.abs(y*2/height-1);
  // Finite slopes at the outer edge prevent a snap when content enters.
  return wide?.8*Math.pow(t,1.45)+.2*t*t*t:t*t*(.6+.4*t*t*t);
 }
 function paint(v,mode){
  if(!v||!mode){reset();return}
  if(dirty||width!==innerWidth||height!==innerHeight)measure();
  const wide=mode===2;
  const amount=v*Math.min(wide?.085:.06,(gutter-4)*2/width);
  const y=scrollY;
  active=true;
  let rowY,scale;
  for(const box of boxes){
   const from=Math.max(0,box.top-y),to=Math.min(height,box.bottom-y);
   if(to-from<1){
    clearLens(box);
    continue;
   }
   if(box.card){
    const top=box.top-y;
    if(rowY!==top){
     const samples=new Map();
     rowY=top;
     scale=offset=>{
      let value=samples.get(offset);
      if(value===undefined){
       value=1/(1-amount*profile(Math.max(0,Math.min(height,top+offset)),wide));
       samples.set(offset,value);
      }
      return value;
     };
    }
    projectCard(box,scale,Math.ceil(.05*width)+2);
    continue;
   }
   const fy=profile(from,wide),ty=profile(to,wide);
   const bias=Math.max(0,(fy+ty-2*profile((from+to)/2,wide))*.25);
   const a=1-amount*Math.max(0,fy-bias),b=1-amount*Math.max(0,ty-bias);
   const l=from+y-box.cy,r=to+y-box.cy;
   const p=(b-a)/(r-l),q=a-p*l,d=box.cx;
   // x' = (x + d) / (q + p*y) - d. Keep the visible row's top and
   // bottom fixed in y, so adjacent cards and their labels meet precisely.
   box.node.style.transform='matrix3d(1,0,0,0,'+(-d*p)+','+(q+p*(l+r))+',0,'+p+',0,0,1,0,'+(d*(1-q))+','+(-p*l*r)+',0,'+q+')';
   box.drawn=true;
  }
 }
 return {supported,paint,invalidate};
}
function createProjectMotion(cards,motionPreference){
 const viewport=makeViewportLens();
 const lens=2;
 const views=cards.map((card,index)=>({
  card,index,media:card.querySelector('.media')||card,seen:false,inside:false,animations:[]
 }));
 const reduce=()=>motionPreference.matches;
 let frame=0,last=0,lastY=scrollY,velocity=0,travel=0;
 function refresh(){
  if(!frame&&!document.hidden&&!document.documentElement.dataset.study)frame=requestAnimationFrame(tick);
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=last=velocity=travel=0;
  lastY=scrollY;
  viewport.paint(0,lens);
 }
 function clean(v){
  for(const motion of v.animations)motion.cancel();
  v.animations.length=0;
 }
 function skipFilterEntry(){
  viewport.invalidate();
  // Category switches already dissolve. Avoid a second reveal.
  for(const v of views){
   if(v.index<2)continue;
   clean(v);
   v.seen=v.inside=!v.card.hidden;
  }
  refresh();
 }
 motionPreference.addEventListener('change',()=>{
  for(const v of views)clean(v);
  velocity=travel=0;lastY=scrollY;
  viewport.invalidate();refresh();
 });
 function enter(v,delay){
  if(reduce()||v.seen||!v.card.animate)return;
  const options={duration:430,delay,fill:'backwards',easing:'cubic-bezier(.2,.68,.22,1)'};
  const entry=v.card.animate([{opacity:0},{opacity:1}],options);
  v.animations.push(entry);
  entry.onfinish=()=>{const i=v.animations.indexOf(entry);if(i>=0)v.animations.splice(i,1)};
 }
 // The browser tracks visibility instead of reading every cover every frame.
 const byMedia=new Map(views.map(v=>[v.media,v]));
 const observer=new IntersectionObserver(changes=>{
  let order=0;
  for(const item of changes){
   const v=byMedia.get(item.target);
   if(v.card.hidden||!item.isIntersecting){
    if(v.inside)clean(v);
    v.inside=false;
   }else if(!v.inside){
    v.inside=true;enter(v,Math.min(order++,2)*48);v.seen=true;
   }
  }
 });
 for(const v of views)observer.observe(v.media);
 function tick(now){
  frame=0;
  if(document.hidden||document.documentElement.dataset.study||reduce()||!viewport.supported){stop();return}
  const dt=last?Math.max(1/240,Math.min(.1,(now-last)/1000)):1/60;
  // Trackpads can deliver one delta every two display frames. Smooth the
  // velocity signal, while leaving native scroll and touch momentum intact.
  const delta=Math.min(2,Math.abs(scrollY-lastY)/(800*dt));
  lastY=scrollY;last=now;
  travel+=(delta-travel)*(1-Math.exp(-dt/.022));
  const speed=Math.min(1,travel);
  // Keep the 25 ms attack. Let the lens settle with a 175 ms decay.
  const smoothing=speed>velocity ? .025 : .175;
  velocity+=(speed-velocity)*(1-Math.exp(-dt/smoothing));
  if(velocity<.007||reduce()||!viewport.supported)velocity=travel=0;
  viewport.paint(velocity,lens);
  if(velocity)refresh();
  else last=0;
 }
 addEventListener('portfolio:view',()=>{stop();viewport.invalidate();refresh()});
 document.addEventListener('visibilitychange',()=>{stop();if(!document.hidden)refresh()});
 onPageScroll(now=>{
  if(!frame&&!reduce()&&viewport.supported&&!document.documentElement.dataset.study)tick(now);
 });
 addEventListener('resize',refresh);
 addEventListener('pageshow',refresh);
 document.fonts.ready.then(refresh);
 viewport.invalidate();refresh();
 return {
  refresh(){viewport.invalidate();refresh()},skipFilterEntry,
  // A language reflow moves the document without any user scroll velocity.
  syncScroll(){lastY=scrollY}
 };
}
