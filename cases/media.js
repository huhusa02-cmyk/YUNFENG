'use strict';

// Only the incoming screen fades. The previous screen stays opaque and
// the physical frame never participates in a slide transition.
function installCarousel(device,signal){
  const shots=all('.study-screen img',device),dots=all('.study-dots button',device);
  const hold=3200,fade=600;
  let index=0,target=0,timer=0,start=0,remaining=hold,animation=null;
  let visible=false,hover=false,focused=false,manual=false,ready=false,requested=0;
  const paused=()=>signal.aborted||!visible||document.hidden||!!$('.study-viewer[open]');
  function mark(current){
    dots.forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));
  }
  function settle(next){
    animation?.cancel();animation=null;
    shots.forEach((el,i)=>{
      el.style.opacity=i===next?'1':'0';
      el.style.zIndex='';
    });
    index=target=next;manual=false;remaining=hold;
    mark(next);
  }
  function sync(){
    // Manual selection is available even while hovering, in keyboard focus
    // and with reduced motion. Only keyboard focus pauses the automatic loop.
    const blocked=paused()||(!manual&&(hover||focused||lowMotion.matches));
    if(blocked){
      if(timer){clearTimeout(timer);timer=0;remaining=Math.max(0,remaining-(performance.now()-start))}
      if(animation?.playState==='running')animation.pause();
      return;
    }
    if(animation){if(animation.playState==='paused')animation.play();return}
    if(timer||!ready)return;
    start=performance.now();
    timer=setTimeout(()=>select((index+1)%shots.length,false),remaining);
  }
  function select(next,byUser){
    clearTimeout(timer);timer=0;
    manual=byUser;
    if(animation&&target===next){sync();return}
    if(animation)settle(target);
    if(index===next||lowMotion.matches||!device.animate){settle(next);sync();return}
    manual=byUser;target=next;mark(target);
    const over=shots[next];
    over.style.zIndex='1';
    const inFlight=animation=over.animate([{opacity:0},{opacity:1}],{duration:fade,easing:'ease-in-out',fill:'forwards'});
    inFlight.onfinish=()=>{
      if(signal.aborted||animation!==inFlight)return;
      settle(next);sync();
    };
    sync();
  }
  const loads=shots.map(image=>image.decode().then(()=>true,()=>!!image.naturalWidth));
  Promise.all(loads).then(done=>{ready=done.every(Boolean);sync()});
  dots.forEach((dot,i)=>dot.addEventListener('click',async()=>{
    const token=++requested;
    if(await loads[i]&&token===requested&&!signal.aborted)select(i,true);
  },{signal}));
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer.observe(device);
  device.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;sync()}},{signal});
  device.addEventListener('pointerleave',()=>{hover=false;sync()},{signal});
  device.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');sync()},{signal});
  device.addEventListener('focusout',()=>{focused=false;sync()},{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  document.addEventListener('study:viewer',sync,{signal});
  lowMotion.addEventListener('change',()=>{if(lowMotion.matches)settle(0);sync()},{signal});
  signal.addEventListener('abort',()=>{observer.disconnect();clearTimeout(timer);animation?.cancel()},{once:true});
}


// The page keeps its captions, callouts and arrows. The lightbox for an app
// screen contains just that screen and, where present, its original bezel.
function screenDetail(selected,zoom){
  if(zoom==='problem'){
    const screen=selected.cloneNode(true);
    screen.removeAttribute('style');
    return screen;
  }
  if(zoom==='solution'){
    const phone=document.createElement('div');
    phone.className='example-phone';
    for(const part of selected.children){
      if(part.matches('.phone-case,.phone-display'))phone.append(part.cloneNode(true));
    }
    return phone;
  }
  const art=selected.firstElementChild.cloneNode(true);
  if(art.classList.contains('work-device'))$('.device-tag',art)?.remove();
  // Bare screens can have an outer stroke exported beyond the layout box.
  // Fit the entire export in the viewer and leave the source crop untouched.
  if(art.dataset.fullRatio){
    art.style.aspectRatio=art.dataset.fullRatio;
    $('.work-display',art).style.cssText='inset:0';
  }
  // Charts keep all of their text, paths, legends and language layers.
  return art;
}


function loadOriginals(sheet){
  for(const preview of all('img',sheet)){
    preview.loading='eager';
    if(preview.dataset.preview)preview.src=preview.dataset.preview;
    if(!preview.dataset.original)continue;
    // Keep the decoded preview in place until the original is ready.
    const full=new Image();
    full.alt=preview.alt;
    full.draggable=false;
    full.src=preview.dataset.original;
    full.decode().then(()=>{
      if(preview.isConnected)preview.replaceWith(full);
    }).catch(()=>{}); // Keep the preview if the full image cannot be decoded.
  }
}

// Do not turn a slide of the scrollable three-phone row into a tap.
function bindZoomTrigger(button,show,signal){
  let down=null;
  const strip=button.closest('.board-scroll,.ds-samples');
  button.addEventListener('pointerdown',e=>{
    down={x:e.clientX,y:e.clientY,left:strip?.scrollLeft||0,top:scrollY,cancelled:!e.isPrimary};
  },{signal,passive:true});
  button.addEventListener('pointercancel',()=>{if(down)down.cancelled=true},{signal});
  button.addEventListener('click',e=>{
    const start=down;
    down=null;
    if(e.detail&&start&&(start.cancelled||Math.abs(scrollY-start.top)>6||
        Math.abs((strip?.scrollLeft||0)-start.left)>6||Math.hypot(e.clientX-start.x,e.clientY-start.y)>8))return;
    show(button,e);
  },{signal});
}

function installViewer(main,signal){
  const triggers=all('[data-zoom]',main);
  if(!triggers.length)return;
  const overlay=document.createElement('dialog');
  overlay.className='study-viewer';
  overlay.innerHTML=`<button class="viewer-close glass glass-action" type="button" autofocus>${icon('close')}</button>
    <button class="viewer-prev glass glass-action" type="button" hidden>${studyArt.back}</button>
    <button class="viewer-next glass glass-action" type="button" hidden>${studyArt.back}</button>
    <div class="viewer-window"><div class="viewer-plane"></div></div>`;
  const close=$('.viewer-close',overlay),prev=$('.viewer-prev',overlay),next=$('.viewer-next',overlay);
  const stage=$('.viewer-window',overlay),plane=$('.viewer-plane',overlay);
  const buttons=[close,prev,next];
  buttons.forEach(addPressFeedback);
  document.body.append(overlay);

  let analysis=null,trigger,group=[],current=0,closing=false;
  let previousOverflow,origin,area,fitWidth,aspect,x=0,y=0,scale=1,frame=0;
  let dragged=false,backdropDown=false,swiping=false;
  const points=new Map();
  const canSwitch=()=>group.length>1&&scale===1;
  const notify=()=>document.dispatchEvent(new Event('study:viewer'));
  function clearGesture(){
    points.clear();
    dragged=backdropDown=swiping=false;
  }
  function paint(){
    frame=0;
    const {left,top,right,bottom,cx,cy}=area;
    const w=scale*fitWidth,h=w/aspect;
    // The original image edges can always be brought into the usable area.
    x=clip(x,Math.min(0,right-cx-w/2),Math.max(0,left-cx+w/2));
    y=clip(y,Math.min(0,bottom-cy-h/2),Math.max(0,top-cy+h/2));
    if(scale===1)x=y=0;
    plane.style.width=w+'px';
    plane.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
    overlay.classList.toggle('magnified',scale>1);
    analysis?.update(w);
  }
  function render(){if(!frame)frame=requestAnimationFrame(paint)}
  function reset(){
    cancelAnimationFrame(frame);
    for(const motion of plane.getAnimations())motion.cancel();
    clearGesture();
    scale=1;x=y=0;
    const w=overlay.clientWidth,h=overlay.clientHeight;
    const css=getComputedStyle(overlay);
    const l=parseFloat(css.paddingLeft),r=w-parseFloat(css.paddingRight);
    const t=parseFloat(css.paddingTop),b=h-parseFloat(css.paddingBottom);
    // Keep fractional insets and ignore button hover/press transforms.
    const controlInset=(button,edge)=>parseFloat(getComputedStyle(button)[edge])+
      (edge==='top'?button.offsetHeight:button.offsetWidth)+8;
    const rightControl=w-controlInset(close,'right');
    const underClose=controlInset(close,'top');
    plane.style.width='1014px';
    aspect=1014/plane.getBoundingClientRect().height;
    function box(left,top,right,bottom){
      const width=Math.min(right-left,(bottom-top)*aspect);
      const height=width/aspect;
      const cx=clip(w/2,left+width/2,right-width/2);
      const cy=clip(h/2,top+height/2,bottom-height/2);
      return {left,top,right,bottom,width,cx,cy};
    }
    if(group.length>1){
      area=box(Math.max(l,controlInset(prev,'left')),t,Math.min(r,rightControl,w-controlInset(next,'right')),b);
    }else{
      // A single image may use the full height alongside Close if it
      // stays centered. Otherwise fit it below the control, without a
      // one-sided offset on narrow phones.
      const beside=box(l,t,Math.min(r,rightControl),b),below=box(l,Math.max(t,underClose),r,b);
      area=beside.width>below.width&&beside.cx===w/2?beside:below;
    }
    const {left,top,right,bottom,cx,cy,width}=area;
    fitWidth=width;
    stage.style.inset=`${top}px ${w-right}px ${h-bottom}px ${left}px`;
    plane.style.left=(cx-left)+'px';
    plane.style.top=(cy-top)+'px';
    paint();
  }
  function zoomAt(newScale,px,py,panX=0,panY=0){
    const limit=analysis?Math.max(10,23412/(fitWidth*Math.max(1,devicePixelRatio))):10;
    const target=clip(newScale,1,limit),ratio=target/scale;
    x=ratio*x+(px-area.cx)*(1-ratio)+panX;
    y=ratio*y+(py-area.cy)*(1-ratio)+panY;
    scale=target;
    render();
  }
  function display(){
    const selected=group[current];
    const {zoom}=trigger.dataset;
    const figure=screenDetail(selected,zoom);
    overlay.setAttribute('aria-label',selected.dataset.caption||selected.getAttribute('aria-label')||trigger.getAttribute('aria-label'));
    plane.replaceChildren(figure);
    if(zoom==='analysis')analysis=analysisPyramid(figure,stage);
    else if(zoom!=='flow')loadOriginals(figure);
    reset();
  }
  function change(delta){
    if(group.length<2||closing)return;
    current=(current+delta+group.length)%group.length;
    display();
  }
  function show(btn,e){
    if(overlay.open)return;
    trigger=btn;closing=false;
    const {zoom}=btn.dataset;
    // Each featured problem card has one shared hit area over one or two
    // screens. Resolve the pointer against the actual transformed rectangles.
    if(zoom==='problem'){
      group=all('.early-screen',btn);
      const index=group.findIndex(el=>{
        const r=el.getBoundingClientRect();
        return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
      });
      current=Math.max(0,index);
    }else{
      const row=zoom==='solution'?btn.closest('.study-row'):btn.closest('[data-gallery]');
      group=row?all('[data-zoom]',row):[btn];
      current=group.indexOf(btn);
    }
    // Keep the artwork as the reading anchor even if the panel's padding
    // changes across a breakpoint (notably the two gold flowcharts).
    const source=zoom==='problem'||zoom==='solution'?group[current]:btn.firstElementChild;
    const rect=source.getBoundingClientRect();
    const strip=btn.closest('.board-scroll,.ds-samples');
    origin={y:scrollY,w:innerWidth,h:innerHeight,source,strip,left:strip?.scrollLeft,
      relativeY:(rect.top+rect.height/2)/innerHeight};
    previousOverflow=root.style.overflow;
    root.style.overflow='hidden';
    prev.hidden=next.hidden=group.length<2;
    close.setAttribute('aria-label',local('关闭','Close'));
    prev.setAttribute('aria-label',local('上一张','Previous screen'));
    next.setAttribute('aria-label',local('下一张','Next screen'));
    overlay.setAttribute('aria-description',local('加减键缩放，0 复位。放大后方向键移动。','Use plus or minus to zoom, 0 to reset and arrows to pan when zoomed.'));
    overlay.showModal();
    notify();
    display();
    close.focus({preventScroll:true});
    if(!lowMotion.matches){
      const from=`translate(${rect.left+rect.width/2-area.cx}px,${rect.top+rect.height/2-area.cy}px) translate(-50%,-50%) scale(${rect.width/fitWidth})`;
      plane.animate([{transform:from},{transform:plane.style.transform}],{duration:250,easing:'cubic-bezier(.2,.72,.19,1)'});
      overlay.animate([{opacity:0},{opacity:1}],250);
    }
  }
  prev.addEventListener('click',()=>change(-1));
  next.addEventListener('click',()=>change(1));
  function finish(restore=true){
    if(!overlay.open)return;
    cancelAnimationFrame(frame);frame=0;
    clearGesture();
    group=[];
    analysis?.destroy();analysis=null;
    overlay.close();plane.replaceChildren();
    root.style.overflow=previousOverflow;
    if(restore){
      const {source,strip,w,h,left,relativeY}=origin;
      const resized=w!==innerWidth||h!==innerHeight;
      let top=origin.y;
      if(resized){
        // A rotation can reflow sections above the image. Retain the same
        // reading anchor instead of returning to an unrelated pixel offset.
        const rect=source.getBoundingClientRect();
        top=scrollY+rect.top+rect.height/2-relativeY*innerHeight;
        if(strip){
          const bounds=strip.getBoundingClientRect();
          if(rect.left<bounds.left||rect.right>bounds.right)
            strip.scrollLeft+=rect.left+rect.width/2-bounds.left-bounds.width/2;
        }
      }else if(strip&&strip.scrollLeft!==left){
        // Reassigning an unchanged offset can start another snap on touch.
        strip.scrollTo({left,behavior:'instant'});
      }
      scrollTo({top,behavior:'instant'});
      trigger.focus({preventScroll:true});
    }
    notify();
  }
  function dismiss(){
    if(!overlay.open||closing)return;
    closing=true;
    if(lowMotion.matches){finish();return}
    const fade=overlay.animate([{opacity:1},{opacity:0}],{duration:230,easing:'ease-out'});
    fade.onfinish=()=>finish();
  }
  function center(){
    const [p,q]=points.values();
    return q?[(p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1])]:[p[0],p[1],0];
  }
  for(const btn of triggers)bindZoomTrigger(btn,show,signal);
  overlay.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  overlay.addEventListener('click',e=>{
    // Consume the click before closing. A synchronous close on touch-up can
    // otherwise send the click through to the underlying card in reduced motion.
    if(backdropDown&&(e.target===overlay||plane.contains(e.target)))dismiss();
    backdropDown=false;
  });
  close.addEventListener('click',dismiss);
  overlay.addEventListener('keydown',e=>{
    if(e.key==='Tab'){
      e.preventDefault();
      const stops=buttons.filter(button=>!button.hidden);
      const i=stops.indexOf(document.activeElement)+(e.shiftKey?-1:1);
      stops[(i+stops.length)%stops.length].focus({preventScroll:true});
      return;
    }
    const {cx,cy}=area;
    switch(e.key){
      case '=':case '+':zoomAt(scale*1.4,cx,cy);break;
      case '-':zoomAt(scale/1.4,cx,cy);break;
      case '0':reset();break;
      case 'ArrowLeft':case 'ArrowRight':{
        const dir=e.key==='ArrowLeft'?-1:1;
        if(canSwitch())change(dir);
        else{x-=54*dir;render()}
        break;
      }
      case 'ArrowUp':y+=54;render();break;
      case 'ArrowDown':y-=54;render();break;
      default:return;
    }
    e.preventDefault();
  });
  overlay.addEventListener('wheel',e=>{
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode?16:1);
    zoomAt(scale*Math.exp(-clip(delta,-120,120)*(e.ctrlKey?.012:.003)),e.clientX,e.clientY);
  },{passive:false});
  overlay.addEventListener('pointerdown',e=>{
    // A press on the close button released elsewhere is a cancelled click.
    backdropDown=false;
    if(closing||e.button!==0||points.size>=2||(!points.size&&e.target.closest('button')))return;
    const touch=e.pointerType==='touch';
    // Touch hit slop can redirect taps just outside a phone to its nearest edge.
    const hit=touch?document.elementFromPoint(e.clientX,e.clientY):e.target;
    backdropDown=!points.size&&hit===overlay;
    if(backdropDown&&!touch)return;
    if(points.size===0)dragged=false;
    swiping=points.size===0&&touch&&canSwitch();
    points.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);
    if(points.size>1)dragged=true;
    plane.setPointerCapture(e.pointerId);
  });
  plane.addEventListener('pointermove',e=>{
    const point=points.get(e.pointerId);
    if(!point)return;
    const [px,py,d]=center();
    point[0]=e.clientX;point[1]=e.clientY;
    const [nx,ny,nd]=center();
    if(Math.hypot(e.clientX-point[2],e.clientY-point[3])>4)dragged=true;
    if(dragged&&!swiping)zoomAt(d>0?scale*nd/d:scale,px,py,nx-px,ny-py);
  });
  plane.addEventListener('pointerup',e=>{
    const point=points.get(e.pointerId);
    if(!point)return;
    const dx=e.clientX-point[2],dy=e.clientY-point[3];
    const swipe=swiping&&Math.abs(dx)>44&&Math.abs(dx)>1.35*Math.abs(dy);
    if(dragged||swipe||points.size>1)backdropDown=false;
    if(swipe)change(dx<0?1:-1);
    else if(!dragged&&points.size===1&&!backdropDown)zoomAt(scale>1.001?1:2.35,e.clientX,e.clientY);
    points.delete(e.pointerId);
  });
  plane.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
  plane.addEventListener('pointercancel',e=>points.delete(e.pointerId));
  addEventListener('resize',()=>{if(overlay.open&&!closing)reset()},{signal});
  signal.addEventListener('abort',()=>{finish(false);overlay.remove()},{once:true});
}

// The supplied analysis is 23,412 x 5,294. Keep the first view small and
// decode the native, lossless detail only in the visible part of the chart.
function analysisPyramid(figure,viewport){
  const art=$('.analysis-image',figure),base=$('img',art);
  base.loading='eager';
  if(base.dataset.preview)base.src=base.dataset.preview;
  const prefix='cases/activation/analysis-';
  let medium,grid,observer;
  function release(){
    observer?.disconnect();
    grid?.remove();
    grid=observer=null;
  }
  function detailed(){
    grid=document.createElement('span');
    grid.className='analysis-tiles';
    grid.ariaHidden='true';
    art.append(grid);
    observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting){target.replaceChildren();continue}
        if(target.childElementCount)continue;
        const image=new Image();
        image.alt='';image.draggable=false;image.decoding='async';
        image.src=prefix+target.dataset.tile+'.webp';
        target.append(image);
        // Keep the underlying image visible until the decoded pixels are ready.
        image.decode().then(()=>{
          if(image.isConnected)image.classList.add('ready');
        }).catch(()=>{});
      }
    },{root:viewport,rootMargin:'100px'});
    for(let i=0;i<12;i++){
      const tile=document.createElement('span');
      tile.dataset.tile=i;
      grid.append(tile);observer.observe(tile);
    }
  }
  return {
    update(width){
      const pixels=width*devicePixelRatio;
      if(pixels>2880&&!medium){
        const image=medium=new Image();
        image.alt='';image.draggable=false;
        image.src=prefix+'medium.webp';
        image.decode().then(()=>{
          if(image===medium&&base.isConnected)base.replaceWith(image);
        }).catch(()=>{});
      }
      if(pixels>7600&&!grid&&window.IntersectionObserver)detailed();
      else if(pixels<6400&&grid)release();
    },
    destroy(){medium=null;release()}
  };
}
