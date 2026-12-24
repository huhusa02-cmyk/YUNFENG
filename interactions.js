'use strict';
const $=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const root=document.documentElement, lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const clip=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const icon=name=>'<svg class="ic" aria-hidden="true"><use href="#'+name+'"/></svg>';
const assets=name=>"assets/"+name;
const feature=$('.featured'), collection=$('.collection'), nav=$('.nav'), filters=$('.filters');
const sections=['home','work','about','contact'].map(id=>$('#'+id));
const projects=[...portfolio.featured,...portfolio.cards.filter(p=>!p.deferred)];
let projectMotion;
let en=false,category=0,cards=[];
const anim=(el,frames,duration,easing='cubic-bezier(.22,.75,.2,1)')=> {
 if(!lowMotion.matches&&el.animate)return el.animate(frames,{duration,easing});
};
const local=(cn,us)=>en?us:cn;
const details=project=>en?english.projects[project.id]:[project.title,project.description];
const cover=i=>projects[i].images.map(file=>'<img alt="" decoding="async" data-cover="'+assets(file)+'">').join('');
function observeCovers(){
 const images=all('img[data-cover]');
 let observer;
 function load(img){
  if(!img.dataset.cover)return;
  observer?.unobserve(img);
  img.src=img.dataset.cover;
  const card=img.closest('a.hit');
  if(card&&$('.study-error').hidden)prepareStudies(studyKey(card.hash));
  delete img.dataset.cover;
 }
 function watch(ahead){
  observer?.disconnect();
  observer=new IntersectionObserver(changes=>{
   for(const change of changes)if(change.isIntersecting)load(change.target);
  },{rootMargin:ahead+'px 0px'});
  for(const img of images)if(img.dataset.cover)observer.observe(img);
 }
 // Keep the empty box at its final size. On movement prefetch the next row
 // without competing with the first 3D frame on an untouched landing page.
 watch(0);
 function approach(){
  if(root.dataset.study)return;
  stop();
  watch(Math.max(360,Math.round(innerHeight*.8)));
  removeEventListener('portfolio:view',approach);
 }
 const stop=onPageScroll(approach);
 addEventListener('portfolio:view',approach);
 for(const link of all('a[href="#work"]')){
  const prime=()=>{if(!root.dataset.study)all('img[data-cover]',feature).forEach(load)};
  link.addEventListener('pointerenter',prime,{passive:true});
  link.addEventListener('focus',prime);
  link.addEventListener('pointerdown',prime,{passive:true});
 }
}
function createProjects(){
 cards=projects.map((p,i)=>{
  if(p.pending){
   const node=document.createElement('article');
   node.className='hit';
   node.dataset.pending='';
   node.innerHTML='<span class="card-zoom"><span class="card"><span class="card-face" aria-hidden="true"></span><span class="pending-copy"><span class="name"></span></span></span></span>';
   node.reset=()=>{};
   collection.append(node);
   return node;
  }
  const featured=i<portfolio.featured.length;
  const linked=featured||moreStudyIds.includes(p.id);
  const node=document.createElement(linked?'a':'button');
  if(linked)node.href='#'+p.id;
  else node.type='button';
  node.className='hit';
  node.innerHTML='<span class="card-zoom"><span class="card"><span class="card-face" aria-hidden="true"></span><span class="media"><span class="cover-plane"><span class="cover-surface"><span class="cover-zoom">'+cover(i)+'</span></span></span></span><span class="copy-area"><span class="name"></span><span class="desc"></span></span><span class="glare"></span><span class="edge-echo" aria-hidden="true"></span><span class="edge-violet" aria-hidden="true"></span></span></span>';
  (i<2?feature:collection).append(node);
  addTilt(node);
  addPressFeedback(node);
  return node;
 });
}
// Keep even a short tap visible. Keyboard activation and pointer input
// share a single downstroke, including Enter's synthetic click.
const held=new Set();
function addPressFeedback(node){
 let started=0,timer;
 const reset=node.reset;
 function press(){
  clearTimeout(timer);
  held.add(clear);
  started=performance.now();
  node.classList.add('pressed');
 }
 function clear(){
  clearTimeout(timer);
  held.delete(clear);
  node.classList.remove('pressed');
 }
 function release(){
  if(!held.has(clear))return;
  const left=100-(performance.now()-started);
  clearTimeout(timer);
  if(left>0)timer=setTimeout(clear,left);else clear();
 }
 const activation=e=>e.key==='Enter'||(e.key===' '&&node.tagName==='BUTTON');
 node.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)press()});
 node.addEventListener('pointerup',release);
 node.addEventListener('pointerleave',e=>{if(e.buttons)clear()});
 node.addEventListener('pointercancel',clear);
 node.addEventListener('blur',clear);
 node.addEventListener('keydown',e=>{if(activation(e)&&!e.repeat)press()});
 node.addEventListener('keyup',e=>{if(activation(e))release()});
 node.addEventListener('click',e=>{
  if(e.detail===0&&!held.has(clear)){press();release()}
 });
 if(node.matches('.hit'))node.reset=()=>{clear();reset?.()};
}
all('.nav a,.contact .pill,.study-back').forEach(addPressFeedback);
const releaseAll=()=>{for(const clear of held)clear()};
addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',releaseAll);
// The button is the stable hit target. The scroll lens, card zoom and
// clipped cover zoom each have their own element.
function installCardHover(){
 let active=null,frame=0,last=0,angle=0,goal=0,box;
 let point=null,scrollTop=window.scrollY,blockedUntil=0;
 const originals=new Map();
 const experimental=()=>root.dataset.hover!=='original';
 const blocked=()=>window.scrollY!==scrollTop||performance.now()<blockedUntil;
 const px=x=>x.toFixed(3)+'px';
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function clear(){
  if(!active)return;
  active.classList.remove('edge-hot');
  // Keep the projected echo attached for the duration of the exit fade.
  const pane=box.pane;
  pane.edgeTimer=setTimeout(()=>{pane.reprojectEdge=null;pane.style.removeProperty('--echo-cut')},230);
  active=null;
  cancelAnimationFrame(frame);frame=0;
 }
 // Solve the ray/corner-circle intersection. Both the point and the surface
 // normal are continuous as the light travels from a flat side into a bend.
 function draw(){
  const {w,h,r,pane}=box;
  const u=Math.cos(angle)*w*.5,v=Math.sin(angle)*h*.5;
  const a=Math.abs(u),b=Math.abs(v),ex=w*.5,ey=h*.5;
  const right=a*ey>b*ex;
  let t=right?ex/a:ey/b,nx=right?1:0,ny=right?0:1;
  if(r>0&&a*t>ex-r&&b*t>ey-r){
   const cx=ex-r,cy=ey-r,dd=a*a+b*b,dot=a*cx+b*cy;
   t=(dot+Math.sqrt(Math.max(0,r*r*dd-(a*cy-b*cx)**2)))/dd;
   nx=clip((t*a-cx)/r);ny=clip((t*b-cy)/r);
  }
  nx*=Math.sign(u);ny*=Math.sign(v);
  const x=ex+u*t,y=ey+v*t;
  const bend=clip(2*Math.abs(nx*ny)),p=pane.style;
  // At corners keep the hotspot short and bright. The reflection lags
  // slightly in the direction of travel without running a second animation.
  const beam=clip(w*.34,98,175)*(1-.24*bend);
  const offset=8+3*Math.cos(2*angle)-clip(wrap(goal-angle)*22,-6,6);
  // Outer reach and inner feather are independent multipliers of the
  // original profile. The 1px stroke and 2px return keep the same paths.
  p.setProperty('--beam',px(beam*(box.featured?1.50:1)));
  p.setProperty('--soft-beam',px(beam*.72*(box.featured?1.30:1)));
  p.setProperty('--shine-strength',(.93+.07*bend).toFixed(3));
  p.setProperty('--fringe-x',px(nx*.8));p.setProperty('--fringe-y',px(ny*.8));
  box.x=x;box.y=y;box.fx=x-ny*offset-2*nx;box.fy=y+nx*offset-2*ny;
  place(box);
 }
 function place(box){
  const {x,y,fx,fy,pane}=box,p=pane.style,project=pane.edgeProjection;
  p.setProperty('--edge-x',px(project?project(x,y):x));
  p.setProperty('--edge-y',px(y));
  p.setProperty('--echo-x',px(project?project(fx,fy):fx-2));
  p.setProperty('--echo-y',px(project?fy:fy-2));
 }
 function mapLens(box){
  const {w,h,r,pane}=box,p=pane.style,project=pane.edgeProjection;
  if(project&&['b','d'].includes(root.dataset.hover)){
   const path=i=>roundedProjection(w,h,r,i,project);
   p.setProperty('--echo-cut','path(evenodd,"'+path(2)+path(3)+'")');
  }else p.removeProperty('--echo-cut');
  place(box);
 }
 function follow(now){
  frame=0;
  if(!active)return;
  const delta=wrap(goal-angle);
  if(Math.abs(delta)<.0005||lowMotion.matches)angle=goal;
  else{
   angle+=delta*(1-Math.exp(-clip(now-last,1,64)/38));
   frame=requestAnimationFrame(follow);
  }
  last=now;draw();
 }
 function light(node,e){
  if(blocked()||node.hidden)return;
  const fresh=active!==node;
  if(fresh){
   clear();
   const bounds=node.getBoundingClientRect();
   if(!bounds.width||!bounds.height)return;
   const pane=$('.card',node);
   clearTimeout(pane.edgeTimer);
   box={featured:node.parentElement===feature,left:bounds.left,top:bounds.top,w:bounds.width,h:bounds.height,
        r:parseFloat(getComputedStyle(node).borderTopLeftRadius)||0,pane};
  }
  const x=(e.clientX-box.left)/box.w-.5,y=(e.clientY-box.top)/box.h-.5;
  if(Math.hypot(x,y)>.04)goal=Math.atan2(y,x);
  else if(fresh)goal=-Math.PI/2;
  if(fresh){
   active=node;angle=goal;draw();
   const current=box;
   current.pane.reprojectEdge=()=>mapLens(current);
   if(current.pane.edgeProjection)mapLens(current);
   node.classList.add('edge-hot');
  }else if(!frame){
   last=performance.now()-8;frame=requestAnimationFrame(follow);
  }
 }
 for(const node of cards){
  if(node.hasAttribute('data-pending'))continue;
  const original=node.onpointermove,leave=node.onpointerleave,reset=node.reset;
  originals.set(node,{original,leave});
  node.onpointerenter=e=>{if(!experimental()&&!blocked())original(e)};
  node.onpointermove=e=>{
   if(!experimental()){if(!blocked()&&point?.moved)original(e);return}
   if(e.pointerType==='touch'||e.buttons||!point?.moved)return;
   light(node,e);
  };
  node.onpointerleave=node.onpointercancel=()=>{
   if(active===node)clear();
   if(node.classList.contains('hot'))leave();
  };
  node.reset=()=>{if(active===node)clear();reset()};
 }
 // Scroll can dispatch pointerenter underneath a stationary mouse. Require
 // a real change in client coordinates after the last scroll event.
 addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const moved=!point||e.clientX!==point.clientX||e.clientY!==point.clientY;
  point={clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,moved};
 },{passive:true,capture:true});
 function suspend(){
  scrollTop=window.scrollY;
  blockedUntil=performance.now()+130;
  clear();
  if(!experimental())for(const [node,{leave}] of originals)if(node.classList.contains('hot'))leave();
 }
 onPageScroll(()=>{if(!root.dataset.study)suspend()});
 addEventListener('resize',suspend,{passive:true});
 const forget=()=>{clear();point=null};
 addEventListener('blur',forget);
 document.addEventListener('visibilitychange',forget);
 document.addEventListener('cardhoverchange',e=>{
  const mode=e.detail;
  if(!['original','a','b','c','d'].includes(mode)||mode===root.dataset.hover)return;
  const previous=active;
  if(!experimental())for(const {leave} of originals.values())leave();
  if(mode==='original')clear();
  root.dataset.hover=mode;
  if(!point||blocked())return;
  const node=document.elementFromPoint(point.clientX,point.clientY)?.closest('.hit');
  if(!originals.has(node)){clear();return}
  if(!experimental())originals.get(node).original(point);
  else if(previous!==node)light(node,point);
  else if(active)mapLens(box);
 });
}
function addTilt(node){
 let x=0,y=0,tx=0,ty=0,level=0,target=0,last=0,frame=0;
 const pane=$('.card',node);
 const start=()=>{if(!frame){last=performance.now()-16;frame=requestAnimationFrame(paint)}};
 function paint(now){
  frame=0;
  const dt=clip(now-last,4,50); last=now;
  const follow=1-Math.exp(-dt/63),ease=1-Math.exp(-dt/(target===0?94:65));
  x+=(tx-x)*follow;y+=(ty-y)*follow;level+=(target-level)*ease;
  const done=Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(target-level)<.002;
  if(done){x=tx;y=ty;level=target}
  const k=lowMotion.matches?0:level;
  const p=pane.style;
  p.setProperty('--mx',(50+x*50).toFixed(2)+'%');
  p.setProperty('--my',(50+y*50).toFixed(2)+'%');
  p.setProperty('--dx',(x*14*k).toFixed(2)+'px');
  p.setProperty('--dy',((y*12+6)*k).toFixed(2)+'px');
  if(!done)frame=requestAnimationFrame(paint);
 }
 function steer(e){
  if(e.pointerType==='touch')return;
  const b=node.getBoundingClientRect();
  if(!b.width)return;
  tx=clip((e.clientX-b.left)/b.width)*2-1;ty=clip((e.clientY-b.top)/b.height)*2-1;
  target=1;node.classList.add('hot');start();
 }
 function release(){
  tx=ty=target=0;node.classList.remove('hot');
  if(level||frame)start();
 }
 node.reset=release;
 node.onpointerenter=steer;node.onpointermove=steer;node.onpointerleave=release;node.onpointercancel=release;
}
window.addEventListener('blur',()=>cards.forEach(c=>c.reset()));
// Use the home-state metrics for every selection, in both languages.
// Reading unscaled widths also keeps a press from shrinking the landing slot.
const navLinks=all('a',nav);
function fitNavLinks(){
 nav.classList.add('measuring');
 const widths=navLinks.map(link=>getComputedStyle(link).width);
 navLinks.forEach((link,i)=>link.style.setProperty('--slot-width',widths[i]));
 nav.classList.remove('measuring');
}
function updateSlide(group,smooth=true){
 if(root.dataset.study)return;
 if(group===nav&&!smooth)fitNavLinks();
 const item=$('[aria-current],[aria-pressed=true]',group),el=$('.slide',group);
 const prev=el.getBoundingClientRect(),parent=group.getBoundingClientRect();
 let x=item.offsetLeft,y=item.offsetTop,w=item.offsetWidth,h=item.offsetHeight;
 if(group===nav){
  const target=item.getBoundingClientRect(),style=getComputedStyle(item);
  w=parseFloat(style.width);h=parseFloat(style.height);
  x=target.left-parent.left+(target.width-w)/2;
  y=target.top-parent.top+(target.height-h)/2;
 }
 const old=prev.left-parent.left,delta=x-old;
 el.getAnimations().forEach(a=>a.cancel());
 Object.assign(el.style,{left:x+'px',width:w+'px',top:y+'px',height:h+'px'});
 if(smooth&&prev.width>0&&Math.abs(delta)>1){
  if(group===nav){
   // Read the moving pill before cancelling its previous flight. The
   // pressed link's scale must never influence the destination geometry.
   const extra=Math.min(Math.abs(delta)*.065,w*.08,7);
   const pose=(left,width)=>'translateX('+(left-x)+'px) scaleX('+width/w+')';
   anim(el,[
    {transform:pose(old,prev.width)},
    {offset:.5,transform:pose((old+x-extra)/2,(prev.width+w)/2+extra)},
    {transform:'translateX(0) scaleX(1)'}
   ],350,'cubic-bezier(.22,.68,.25,1)');
   return;
  }
  const extension=Math.min(Math.abs(delta)*.23,32);
  const mid=(w+prev.width)/2+extension;
  anim(el,[{left:old+'px',width:prev.width+'px'},{offset:.46,left:(old+x)/2-extension/2+'px',width:mid+'px'},{left:x+'px',width:w+'px'}],320,'cubic-bezier(.25,.72,.28,1.06)');
 }
}
function choose(part){
 if(navLinks[part].hasAttribute('aria-current'))return;
 navLinks.forEach((a,i)=>i===part?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 updateSlide(nav);
}
function arrange(type='instant'){
 let count=0;
 for(let i=portfolio.featured.length;i<cards.length;i++){
  const card=cards[i];
  card.reset();
  card.hidden=category!==0&&projects[i].category!==portfolio.filterOptions[category];
  if(!card.hidden)count++;
 }
 $('#results').textContent=local('已显示 '+count+' 个作品',count+' projects shown');
 if(type!=='filter')updateSlide(filters,false);
 projectMotion?.refresh();
 queue();
}
// Keep each slot in place. Only cross-fade the cards that actually change.
const gallery=collection.parentElement;
let lastSwap=[];
function clearSwap(){
 for(const motion of lastSwap)motion.cancel();
 lastSwap=[];
 gallery.querySelector('.outgoing')?.remove();
}
function filterCollection(){
 const oldHeight=gallery.getBoundingClientRect().height;
 clearSwap();
 finishEntry(filters);
 if(lowMotion.matches||!collection.animate){
  arrange('filter');projectMotion?.skipFilterEntry();return;
 }
 const old=cards.slice(2).filter(el=>!el.hidden);
 const outgoing=document.createElement('div');
 outgoing.className='collection deck outgoing';
 outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;
 // Use layout boxes so a two-line description keeps its original row height.
 const bounds=old.map(el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]);
 arrange('filter');
 projectMotion?.skipFilterEntry();
 const next=cards.slice(2).filter(el=>!el.hidden);
 const {height:newHeight,top:galleryTop}=gallery.getBoundingClientRect();
 const ease='cubic-bezier(.22,.67,.26,1)';
 const transition=(el,frames,duration,delay=0)=>{
  const motion=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
  lastSwap.push(motion);
  return motion;
 };
 old.forEach((el,i)=>{
  if(el===next[i])return;
  const [x,y,w,h]=bounds[i];
  if(galleryTop+y>innerHeight+80||galleryTop+y+h< -80)return;
  const ghost=el.cloneNode(true);
  ghost.hidden=false;ghost.classList.remove('hot','edge-hot','pressed','curved');
  ghost.removeAttribute('style');
  for(const child of ghost.querySelectorAll('.media,.name,.desc'))child.removeAttribute('style');
  ghost.querySelector('.card').removeAttribute('style');
  Object.assign(ghost.style,{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  outgoing.append(ghost);
 });
 gallery.append(outgoing);
 const exit=transition(outgoing,[{opacity:1},{opacity:0}],175);
 exit.onfinish=()=>outgoing.remove();
 next.forEach((el,i)=>{
  if(el===old[i])return;
  transition(el,[{opacity:0},{opacity:1}],270,28+Math.min(i,3)*25);
 });
 if(Math.abs(oldHeight-newHeight)>1){
  transition(gallery,[{height:oldHeight+'px'},{height:newHeight+'px'}],280,80);
 }
}
all('button',filters).forEach((btn,i)=>btn.onclick=()=>{
 if(category===i)return;
 category=i;
 all('button',filters).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 updateSlide(filters);
 filterCollection();
});
function language(useEnglish,preservePosition=false){
 if(entryObserver){
  for(const el of [...entries.keys()])if(el.closest('[data-en],.bio,.roles,.language'))finishEntry(el);
 }
 clearSwap();
 // Only a manual language switch has a reading position to preserve.
 // On first render the cards and the fragment's scroll position are still settling.
 const anchor=preservePosition&&!root.dataset.study
  ? [...sections,$('#more'),$('#experience')].reverse().find(e=>e.getBoundingClientRect().top<=135&&e.getBoundingClientRect().bottom>135)||sections[0]
  : null;
 const prev=anchor?.getBoundingClientRect().top,bottom=anchor&&innerHeight+scrollY>=document.body.scrollHeight-2;
 // The cards above About reflow even when its top is still on screen.
 if(anchor?.id==='about'&&!bottom){
  // Let only one anchor drive this reflow, including in WebKit.
  const previousAnchor=root.style.overflowAnchor;
  root.style.overflowAnchor='none';
  try{
   renderLanguage(useEnglish);
   // Keep the current reading offset without accumulating fractional pixels.
   const delta=Math.round(anchor.getBoundingClientRect().top)-Math.round(prev);
   if(delta)window.scrollBy({top:delta,behavior:'instant'});
   projectMotion?.syncScroll();
  }finally{
   root.style.overflowAnchor=previousAnchor;
  }
  return;
 }
 renderLanguage(useEnglish);
 if(anchor&&(bottom||prev<0))window.scrollBy({top:bottom?document.body.scrollHeight:anchor.getBoundingClientRect().top-prev,behavior:'instant'});
}
function renderLanguage(useEnglish){
 en=useEnglish;
 root.lang=local('zh-Hans','en');
 document.title=homeTitle();
 $('.scroll-rail').ariaLabel=local('页面滚动条','Page scroll');
 all('[data-en]').forEach(el=>{
  if(!el.dataset.zh)el.dataset.zh=el.innerHTML;
  const value=en?el.dataset.en.replaceAll('|','<br>'):el.dataset.zh;
  el.innerHTML=el.matches('.contact h2')?value.split('<br>').map(s=>'<span>'+s+'</span>').join(' '):value;
 });
 nav.ariaLabel=local('主导航','Main navigation');filters.ariaLabel=local('作品分类','Filter projects');
 $('.nav-cv').setAttribute('aria-label',local('下载简历','Download CV'));
 all('.language button').forEach(b=>b.setAttribute('aria-pressed',(b.lang==='en')===en));
 cards.forEach((card,i)=>{
  const [name,desc]=details(projects[i]);
  $('.name',card).textContent=name;
  if(projects[i].pending)return;
  $('.desc',card).textContent=desc;
  card.setAttribute('aria-label',name);
 });
 const bio=en?english:portfolio;
 $('.bio').innerHTML=bio.about.map(s=>'<p>'+s+'</p>').join('')+'<ul>'+bio.skills.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
 $('.roles').innerHTML=portfolio.experience.map((j,i)=>'<div class="job"><div><h3>'+local(j.employer,english.names[i])+'</h3><span class="role">'+local(j.role,english.roles[i])+'</span></div><span class="dates">'+j.referenceDates.join(' - ')+'</span></div>').join('');
 all('.copy').forEach(btn=>btn.setAttribute('aria-label',local('复制邮箱 ','Copy address ')+portfolio.email));
 all('.confirmation').forEach(el=>el.textContent='Copied!');
 arrange();updateSlide(nav,false);fitIntro();
 if(entryObserver&&$('#contact').getBoundingClientRect().top>innerHeight)registerContact();
}
// Keep stale query parameters on older history entries from undoing a switch.
function syncLanguageUrl(){
 const url=new URL(location.href);
 const lang=en?'en':'zh';
 url.searchParams.set('lang',lang);
 history.replaceState({...history.state,lang},'',url);
}
all('.language button').forEach(btn=>btn.onclick=()=>{
 const english=btn.lang==='en';
 try{localStorage.setItem(localeKey,english?'en':'zh')}catch{}
 if(en!==english){
  language(english,true);
  dispatchEvent(new Event('portfolio:language'));
 }
 syncLanguageUrl();
});
const statusbar=$('.status'),position=$('.position'),coordinates=$('.status .xy'),nextStudy=$('.study-next');
let pending=false,previous='',destination=null,navTimer,navEnd=0;
// Read section positions together. Only change UI when its displayed value changes.
const experience=$('#experience'),positionLabel=$('span',position);
// Share the page's scroll frame. The thumb length changes only with layout.
function setupScrollRail(){
 const rail=$('.scroll-rail'),track=$('svg',rail),thumb=$('.rail-thumb',rail);
 const desktop=matchMedia('(min-width:64rem)');
 const start=6,length=188;
 let hideTimer,drag=null,thumbSize=0,offset=0,limit=0,lastPercent=-1;
 function show(delay=2000){
  clearTimeout(hideTimer);
  if(!rail.classList.contains('shown'))rail.classList.add('shown');
  if(!drag)hideTimer=setTimeout(()=>rail.classList.remove('shown'),delay);
 }
 function sync(y,max,vh,percent){
  if(!desktop.matches)return;
  limit=max;
  if(rail.hidden!==(max<=0))rail.hidden=max<=0;
  if(!max)return;
  const size=Math.max(20,length*vh/(vh+max));
  if(size!==thumbSize){
   thumbSize=size;
   thumb.setAttribute('d','M16 '+start+'V'+(start+size));
  }
  const next=(length-size)*y/max;
  if(next!==offset){
   offset=next;
   thumb.style.transform='translateY('+offset+'px)';
  }
  if(lastPercent!==percent){
   lastPercent=percent;
   rail.setAttribute('aria-valuenow',String(percent));
  }
 }
 function seek(top,instant=false){
  releaseNav();
  window.scrollTo({top:clip(top,0,limit),behavior:instant||lowMotion.matches?'instant':'smooth'});
  show();
 }
 track.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!limit)return;
  e.preventDefault();
  const localY=e.clientY-track.getBoundingClientRect().top-start;
  if(localY<offset-3||localY>offset+thumbSize+3){
   seek(limit*localY/length);return;
  }
  drag={id:e.pointerId,y:e.clientY,top:scrollY};
  track.setPointerCapture(e.pointerId);
  rail.classList.add('dragging');
  seek(drag.top,true);
 });
 track.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||length<=thumbSize)return;
  seek(drag.top+(e.clientY-drag.y)*limit/(length-thumbSize),true);
 });
 track.addEventListener('lostpointercapture',()=>{
  drag=null;rail.classList.remove('dragging');show();
 });
 rail.addEventListener('keydown',e=>{
  const target={Home:0,End:limit,PageUp:scrollY-innerHeight,PageDown:scrollY+innerHeight,
   ArrowUp:scrollY-40,ArrowDown:scrollY+40}[e.key];
  if(typeof target!=='number'||e.altKey||e.metaKey||e.ctrlKey)return;
  e.preventDefault();seek(target,e.key.startsWith('Arrow'));
 });
 rail.addEventListener('pointerleave',()=>show());
 desktop.addEventListener('change',()=>{if(desktop.matches){show(3000);queue()}});
 onPageScroll(()=>{if(desktop.matches&&!drag)show()});
 new ResizeObserver(queue).observe(document.body);
 show(3000);
 sync.show=show;
 return sync;
}
const syncRail=setupScrollRail();
let lastPart=-1,wasScrolled,wasAtEnd,endOpacity;
function scrollUpdate(){
 pending=false;
 const vh=window.innerHeight,max=Math.max(0,document.body.scrollHeight-vh),y=clip(scrollY,0,max);
 const progress=Math.round(y/max*100)||0;
 if(root.dataset.study){
  syncRail(y,max,vh,progress);
  const nearEnd=(max>0||moreStudyIds.includes(root.dataset.study))&&max-y<Math.min(180,vh*.2);
  if(nextStudy.inert===nearEnd)nextStudy.inert=!nearEnd;
  return;
 }
 const toEnd=max-y;
 const part=toEnd<10||sections[3].offsetTop-y<vh*.44?3:sections[2].offsetTop-y<vh*.42?2:sections[1].offsetTop-y<vh*.47?1:0;
 syncRail(y,max,vh,progress);
 // Keep a direct jump pinned to its target while other sections pass.
 choose(destination??part);
 if(wasScrolled!==(y>48))document.body.classList.toggle('scrolled',wasScrolled=y>48);
 if(wasAtEnd!==(toEnd<=72))statusbar.classList.toggle('at-end',wasAtEnd=toEnd<=72);
 const end=clip(toEnd/120);
 if(end!==endOpacity)experience.style.opacity=endOpacity=end;
 const segment=y<32?'SCROLL':['INTRO','WORK','ABOUT','CONTACT'][part];
 if(part!==lastPart){
  lastPart=part;
  position.classList.toggle('back',part===3);
  position.setAttribute('href','#'+sections[(part+1)%4].id);
 }
 const label=positionLabel;
 const nextLabel=segment+(y<32?'':'  '+progress+'%');
 if(label.textContent!==nextLabel){finishEntry(label);label.textContent=nextLabel}
 if(previous&&previous!==segment)anim(label,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],210);
 previous=segment;
}
function queue(){if(!pending){pending=true;requestAnimationFrame(scrollUpdate)}}
onPageScroll(()=>{if(!pending)scrollUpdate()});
function fitIntro(){
 if(root.dataset.study)return;
 const art=$('.sculpture');
 const start=$('.service').getBoundingClientRect().bottom;
 const heroTop=sections[0].getBoundingClientRect().top;
 if(innerWidth>700){
  art.style.removeProperty('--art');
  art.style.removeProperty('top');
  art.style.setProperty('--intro-edge',Math.ceil(start-heroTop+14)+'px');
  return;
 }
 // Reserve the space between the last line of the bio and the headline.
 const room=$('.pitch').getBoundingClientRect().top-start;
 art.style.setProperty('--art',Math.min(innerWidth*1.4,Math.max(160,(room-20)/.425))+'px');
 art.style.top=(start-heroTop+room*.5)+'px';
}
function layout(){clearSwap();fitIntro();updateSlide(nav,false);updateSlide(filters,false);queue()}
addEventListener('resize',layout);document.fonts.ready.then(layout);
if(window.ResizeObserver)new ResizeObserver(fitIntro).observe($('.service'));
function releaseNav(){
 if(destination===null)return;
 destination=null;clearTimeout(navTimer);queue();
}
// Pin long and reversed trips to the latest destination. An idle fallback
// handles a browser interruption or a layout change during the trip.
function awaitNavEnd(){
 if(destination===null)return;
 clearTimeout(navTimer);
 navTimer=setTimeout(releaseNav,800);
}
onPageScroll(awaitNavEnd);
addEventListener('scrollend',()=>{
 // A superseded smooth scroll can emit a late scrollend.
 if(destination!==null&&Math.abs(scrollY-navEnd)<2)releaseNav();
});
addEventListener('wheel',releaseNav,{passive:true});
addEventListener('touchmove',releaseNav,{passive:true});
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
 if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key)||
    (e.key===' '&&!e.target.closest?.('button,input,textarea,select')))releaseNav();
});
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if(root.dataset.study||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const el=$(a.getAttribute('href')),part=sections.indexOf(el);
 if(part<0)return;
 const bottom=document.body.scrollHeight-innerHeight;
 const atEnd=el.id==='contact'&&bottom-el.offsetTop<=8;
 const margin=parseFloat(getComputedStyle(el).scrollMarginTop)||0;
 navEnd=atEnd?bottom:clip(el.offsetTop-margin,0,bottom);
 e.preventDefault();
 // Leave the browser's entry and card restoration data intact on section clicks.
 if(location.hash!==a.hash)history.replaceState(history.state,'',a.hash);
 dispatchEvent(new Event('portfolio:section'));
 destination=part;choose(destination);
 awaitNavEnd();
 if(atEnd){
  window.scrollTo({top:document.body.scrollHeight,behavior:lowMotion.matches?'instant':'smooth'});
 }else el.scrollIntoView({behavior:lowMotion.matches?'instant':'smooth',block:'start'});
}));
function showCoordinates(x,y){
 const fmt=n=>String(Math.round(n)).padStart(4,'0');
 const text=fmt(x)+' X '+fmt(y)+' Y';
 if(coordinates.textContent!==text)coordinates.textContent=text;
}
showCoordinates(innerWidth/2,innerHeight/2);
addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch')showCoordinates(e.clientX,e.clientY);
},{passive:true});
// One left-to-right transit takes 2.6 s. Offsetting six copies by one sixth
// keeps the rim and equator stationary while the longitude lines turn.
const longitudeGroup=$('#meridians'),svgNS='http://www.w3.org/2000/svg';
function svgNode(tag,attributes){
 const node=document.createElementNS(svgNS,tag);
 for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
 return node;
}
function syncGlobe(){
 longitudeGroup.replaceChildren();
 if(lowMotion.matches){
  longitudeGroup.append(svgNode('path',{d:'M0 -11V11 M0 -11A11 11 0 1 0 0 11A11 11 0 1 0 0 -11'}));
  return;
 }
 const duration=2600,count=6;
 for(let i=0;i<count;i++){
  const arc=svgNode('g',{});
  arc.append(svgNode('animateTransform',{
   attributeName:'transform',type:'scale',dur:duration+'ms',
   repeatCount:'indefinite',values:'1 1;-1 1',keyTimes:'0;1',
   calcMode:'spline',keySplines:'0.42 0 0.58 1',begin:(-duration*i/count)+'ms'
  }),svgNode('path',{d:'M0 11C-12.1503 11 -22 6.0751 -22 0C-22 -6.07513 -12.1503 -11 0 -11'}));
  longitudeGroup.append(arc);
 }
}
lowMotion.addEventListener('change',syncGlobe);
syncGlobe();
const manual=$('.manual');
$('.round',manual).onclick=()=>manual.hidden=true;
// The address and success state share a grid cell so the hit target never moves.
const copyTimers=new WeakMap();
async function copyMail(event){
 const btn=event.currentTarget;
 let ok=false;
 try{await navigator.clipboard.writeText(portfolio.email);ok=true}catch{
  const tmp=document.createElement('textarea');
  tmp.style='position:fixed;top:0;left:-999px';tmp.value=portfolio.email;
  document.body.append(tmp);tmp.select();
  try{ok=document.execCommand('copy')}catch{}
  tmp.remove();
  btn.focus({preventScroll:true});
 }
 clearTimeout(copyTimers.get(btn));
 if(!ok){
  btn.classList.remove('copied');
  manual.hidden=false;$('span',manual).textContent=local('请复制邮箱','Copy address');
  $('input',manual).value=portfolio.email;$('input',manual).select();return
 }
 manual.hidden=true;
 btn.classList.add('copied');
 $('#announce').textContent=local('邮箱已复制','Email address copied');
 copyTimers.set(btn,setTimeout(()=>{
  btn.classList.remove('copied');
  if(!$('.copied'))$('#announce').textContent='';
 },1500));
}
all('.copy').forEach(b=>b.addEventListener('click',copyMail));
// In the standalone HTML, use one short, local URL for both embedded CV links.
// The packaged website keeps its direct PDF links.
const cvSource=$('.nav-cv').href;
if(cvSource.startsWith('data:application/pdf;base64,') && URL.createObjectURL){
 const bytes=Uint8Array.from(atob(cvSource.split(',')[1]),c=>c.charCodeAt(0));
 const cvURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
 for(const link of all('a.download'))link.href=cvURL;
}
// Mouse and touch must not leave the keyboard focus ring on downloaded links.
document.addEventListener('pointerdown',()=>root.classList.remove('keyboard'),true);
document.addEventListener('keydown',e=>{if(e.key==='Tab')root.classList.add('keyboard')},true);
addEventListener('keydown',e=>{
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!root.dataset.study&&e.key==='Escape')manual.hidden=true;
});
// Text cadence and longitude timing follow haoqi.design. Preserve the portfolio's
// orange accent, resolved glyph widths and accessible text throughout the reveal.
const entries=new Map(),running=new Set();
const symbols='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*+-=?/<>[]{}';
let entryObserver,entryTimer,entryReady=false;
function finishEntry(el){
 const state=entries.get(el);
 if(!state)return;
 entries.delete(el);
 entryObserver?.unobserve(el);
 running.delete(state);
 el.classList.remove('entry-pending');
 if(state.nodes)el.textContent=state.text;
 state.motion?.cancel();
 if(!running.size&&entryTimer){clearInterval(entryTimer);entryTimer=null}
}
function drawEntry(state,elapsed){
 const {el,text,step,reverse,tint}=state;
 if(!el.isConnected||elapsed>=(text.length+3)*step){finishEntry(el);return}
 if(elapsed<0)return;
 if(!state.nodes){
  const line=document.createElement('span');
  state.nodes=Array.from(text,c=>{
   if(/\s/.test(c)){line.append(c);return null}
   const cell=document.createElement('i');
   cell.className='decode-char';cell.textContent=c;
   if(/[Iijl1.!,’]/.test(c))cell.style.setProperty('--fit','.48');
   line.append(cell);
   return cell;
  });
  el.replaceChildren(line);
  el.classList.remove('entry-pending');
 }
 state.nodes.forEach((cell,index)=>{
  if(!cell)return;
  const age=elapsed-(reverse?state.nodes.length-index-1:index)*step;
  if(age<0){if(!cell.style.opacity)cell.style.opacity='0';return}
  if(age<4*step){
   if(cell.style.opacity)cell.style.removeProperty('opacity');
   cell.dataset.shape=symbols[Math.floor(Math.random()*symbols.length)];
   if(tint)cell.dataset.step=age<2*step?'1':'2';
  }else if(cell.hasAttribute('data-shape')||cell.style.opacity){
   cell.removeAttribute('data-step');cell.removeAttribute('data-shape');cell.style.removeProperty('opacity');
  }
 });
}
function tickEntries(){
 const now=performance.now();
 for(const state of running)drawEntry(state,now-state.start);
}
function syncEntryTimer(){
 // A study hides the portfolio, but keeps the shared header and status.
 // Complete any outgoing home text and let the remaining glyphs settle.
 if(root.dataset.study){
  for(const {el} of running)if(el.closest('#portfolio,.nav,.position'))finishEntry(el);
 }
 if(document.hidden||!running.size){
  clearInterval(entryTimer);entryTimer=null;
 }else if(!entryTimer)entryTimer=setInterval(tickEntries,40);
}
document.addEventListener('visibilitychange',syncEntryTimer);
addEventListener('portfolio:view',syncEntryTimer);
function startEntry(state,now=performance.now()){
 const {el,delay,step}=state;
 if(!entryReady||!state.seen||state.started)return;
 state.started=true;
 entryObserver.unobserve(el);
 if(!step){
  state.motion=el.animate([{opacity:0},{opacity:1}],{duration:state.duration,delay,easing:'ease',fill:'backwards'});
  el.classList.remove('entry-pending');
  state.motion.onfinish=()=>entries.delete(el);
  return;
 }
 state.text=el.textContent;
 state.start=now+delay;
 running.add(state);
 syncEntryTimer();
}
function observeEntry(el,delay,step=0,tint=false,reverse=false,duration=300){
 if(!el||!entryObserver||lowMotion.matches||entries.has(el))return;
 entries.set(el,{el,delay,step,tint,reverse,duration});
 el.classList.add('entry-pending');
 entryObserver.observe(el);
}
function registerContact(){
 all('.contact h2>span').forEach((el,i)=>observeEntry(el,300,80,true,i===1));
}
function setupEntries(){
 if(lowMotion.matches||!window.IntersectionObserver||!document.body.animate)return;
 entryObserver=new IntersectionObserver(items=>{
  for(const item of items){
   const state=entries.get(item.target);
   if(!state)continue;
   state.seen=item.isIntersecting&&item.intersectionRatio>=.1;
   startEntry(state);
  }
 },{threshold:.1});
 const decode=(selector,step,tint=false)=>all(selector).forEach(el=>observeEntry(el,300,step,tint));
 // All fixed header text shares one clock, including the alternate mobile
 // label. Resizing mid-entry must not start a second decoder.
 const header=all('.logo>span,.language button,.language>i,.sound .mono,.nav-cv>span');
 for(const el of header){
  observeEntry(el,0,el.matches('.language>i')?0:80);
  entryObserver.unobserve(el);
 }
 // Start on a paint, not on a timer that could have elapsed during GPU
 // warm-up. Even a one-glyph label or arrow gets its first decoded frame.
 function startHeader(){
  const now=performance.now();
  for(const el of header){
   const state=entries.get(el);
   if(!state||state.started)continue;
   state.seen=true;
   startEntry(state,now);
   if(state.step)drawEntry(state,0);
  }
 }
 decode('.nav a',80);
 decode('.city>span,.position>span:first-child',40);
 decode('.intro p:not(.service)>span',10,true);
 // Keep the English reveal continuous without flattening the two intro fields.
 const [intro,focus]=all('.intro .service>span');
 observeEntry(intro,300,10,true);
 observeEntry(focus,300+(en?intro.textContent.length*10:0),10,true);
 all('h1>span').forEach((el,i)=>observeEntry(el,300+200*i,80,true));
 observeEntry($('.globe'),600);
 observeEntry($('.position .cv-arrow'),300);
 // Only text gets scrambled. Gallery filters and cards retain opacity-only transitions.
 decode('#work h2,#more h2,.split h2',80,true);
 all('.filters,.bio,.job').forEach(el=>observeEntry(el,60));
 registerContact();
 observeEntry($('.contact .actions'),450);
 function arm(){
  if(document.hidden||entryReady)return;
  entryReady=true;
  const now=performance.now();
  for(const state of entries.values())startEntry(state,now);
  setTimeout(()=>requestAnimationFrame(startHeader),300);
 }
 function schedule(){
  if(document.hidden||entryReady||window.yunfengIntro?.waiting)return;
  setTimeout(arm,100);
 }
 Promise.all([document.fonts.ready,window.yunfengIntro?.opened]).then(schedule);
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('focusin',e=>{
  for(let el=e.target;el;el=el.parentElement)finishEntry(el);
 });
 lowMotion.addEventListener('change',()=>{
  if(lowMotion.matches)for(const el of entries.keys())finishEntry(el);
 });
}
// Local music track for the portfolio preview, sourced from haoqi.design/bgm.mp3.
// Start each visit enabled. A blocked autoplay request waits for one user gesture.
function setupSound(){
 const button=$('.sound'),label=$('.sound .mono'),track=$('#bgm');
 const marks=['|','/','-','\\'];
 let enabled=true,waiting=false,phase=0,timer=0,serial=0;
 track.volume=.35;
 const text=()=>'SOUND['+(enabled?marks[phase]:'·')+']';
 function rotate(){
  clearInterval(timer);
  if(!entries.has(label))label.textContent=text();
  if(enabled&&!lowMotion.matches&&!document.hidden){
   timer=setInterval(()=>{
    phase=(phase+1)%marks.length;
    if(!entries.has(label))label.textContent=text();
   },130);
  }
 }
 function reflect(animate=false){
  button.setAttribute('aria-pressed',String(enabled));
  button.setAttribute('aria-label',waiting?'Sound on, click to start music':enabled?'Sound on, click to pause':'Sound off, click to play');
  if(waiting)button.title=local('点击页面开始播放音乐','Click anywhere to start music');
  else button.removeAttribute('title');
  if(animate)finishEntry(label);
  rotate();
  if(animate)observeEntry(label,100,80);
 }
 function start(animate=false){
  const attempt=++serial;
  enabled=true;waiting=false;
  reflect(animate);
  track.play().catch(error=>{
   if(attempt!==serial)return;
   waiting=error.name==='NotAllowedError';
   enabled=waiting;
   reflect();
   if(!waiting&&error.name!=='AbortError')$('#announce').textContent=local('音乐暂时无法播放','Music is unavailable.');
  });
 }
 function toggle(){
  if(waiting||!enabled){start(true);return}
  ++serial;enabled=false;waiting=false;
  track.pause();reflect(true);
 }
 function resume(e){
  if(waiting&&!button.contains(e.target))start();
 }
 button.onclick=toggle;
 document.addEventListener('pointerdown',resume,{passive:true});
 document.addEventListener('click',resume);
 addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||
     e.target.matches('input,textarea,select,[contenteditable]'))return;
  if(e.key.toLowerCase()==='s'){e.preventDefault();toggle()}
  else resume(e);
 });
 track.addEventListener('pause',()=>{
  if(track.paused&&enabled&&!waiting){++serial;enabled=false;reflect()}
 });
 lowMotion.addEventListener('change',rotate);
 document.addEventListener('visibilitychange',rotate);
 start();
}
createProjects();
if(!initialStudy&&location.hash&&location.hash!=='#home')afterLanding(observeCovers);
else observeCovers();
installCardHover();language(initialLocale==='en');
root.classList.remove('loading-translation');
scrollUpdate();setupSound();setupEntries();
projectMotion=createProjectMotion(cards,lowMotion);
root.classList.add('ready');
