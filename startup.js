// One loading bar. Either visible word can own the initial dot wipe.
// Each word starts the same camera push once, on its own clock.
(function(){
 'use strict';
 const layer=document.getElementById('startup'),fill=layer.querySelector('.load-fill');
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 if(!document.documentElement.dataset.study)layer.hidden=false;
 if(still.matches)fill.style.transition='none';
 let open,started=null,frames=0,fontTime=null,decoded=false,queued=false;
 let skip=!!(location.hash&&location.hash!=='#home')||scrollY>1,mask=null;
 let heyVisible=false,heyStarted=null;
 const opened=new Promise(resolve=>{open=resolve});
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 // Solve x(t) for cubic-bezier(.66,0,.01,1), then evaluate y(t).
 function ease(x){
   if(x<=0||x>=1)return smooth(x);
   let lo=0,hi=1;
   for(let i=0;i<16;i++){
     const t=(lo+hi)*.5;
     if(((2.95*t-3.93)*t+1.98)*t<x)lo=t;else hi=t;
   }
   return smooth((lo+hi)*.5);
 }
 const pushDuration=1200;
 const cameraPush=(now,start)=>start===null?1:1-ease((now-start)/pushDuration);
 function remove(){
   if(mask)mask.width=mask.height=1;
   mask=null;layer.remove();
 }
 function reveal(now){
   if(started!==null)return;
   clearTimeout(watchdog);
   started=now;
   if(still.matches)fill.style.transition='none';
   fill.style.transform='scaleX(1)';
   open();
   const revealHey=heyVisible&&!still.matches;
   if(revealHey){skip=true;heyStarted=now}
   if(!revealHey&&(skip||still.matches||scrollY>1)){
     skip=true;
     // Away from both words, finish the bar over the requested section.
     // There is no camera move and no forced scroll back to the top.
     if(still.matches){setTimeout(remove,100);return}
     layer.classList.add('direct');
     setTimeout(remove,520);
     return;
   }
   const finish=setTimeout(remove,1250);
   setTimeout(()=>layer.classList.add('fading'),250);
   mask=document.createElement('canvas');
   const ctx=mask.getContext('2d');
   if(!ctx){clearTimeout(finish);remove();return}
   layer.prepend(mask);
   const wipe=dotWipe(ctx);
   function step(frame){
     if(!mask)return;
     const age=frame-started;
     const leftScene=revealHey?!heyVisible:scrollY>1;
     if(age>=800||still.matches||leftScene){
       if(still.matches||leftScene)skip=true;
       clearTimeout(finish);remove();return;
     }
     wipe(ease(age/800));
     layer.style.background='transparent';
     requestAnimationFrame(step);
   }
   step(now);
 }
 function ready(){
   if(queued||started!==null||fontTime===null||!decoded||frames<5)return;
   queued=true;
   // Let the half-way checkpoint register on a warm local cache.
   const remaining=Math.max(0,420-(performance.now()-fontTime));
   setTimeout(()=>requestAnimationFrame(reveal),remaining);
 }
 function skipCamera(){
   if(started!==null)return;
   // The renderer parks between sections. Waiting for five more hero
   // frames there would stall the loader, but fonts and images still count.
   skip=true;frames=5;ready();
 }
 function dismiss(){
   skip=true;
   clearTimeout(watchdog);
   if(started===null){started=performance.now();open()}
   remove();
 }
 // If a resource is unavailable, keep all navigation and copy accessible.
 const watchdog=setTimeout(dismiss,7000);
 window.yunfengIntro={
   opened,
   get waiting(){return started===null},
   contact(visible){
     heyVisible=visible;
     // A static visit also counts as an entrance if motion is enabled later.
     if(visible&&still.matches)heyStarted=performance.now()-pushDuration;
   },
   camera(now,isHey=false){
     if(still.matches)return 0;
     if(isHey){
       // Do not spend the footer entrance while the user reads the rest
       // of the site, or while the page loader still covers the artwork.
       if(heyVisible&&started!==null&&heyStarted===null)heyStarted=now;
       return cameraPush(now,heyStarted);
     }
     if(skip)return 0;
     return cameraPush(now,started);
   },
   prepare(images){
     Promise.allSettled(images.map(image=>image.decode?.())).then(()=>{decoded=true;ready()});
   },
   painted(singleFrame){
     if(started!==null||frames>=5)return;
     frames+=singleFrame?5:1;
     ready();
   },
   skip:skipCamera
 };
 if(document.documentElement.dataset.study){dismiss();return}
 // Request faces explicitly because this script runs before the first heading.
 const fonts=document.fonts;
 const faces=fonts?[
   fonts.load('16px Departure','SCROLL'),
   fonts.load('600 16px "TikTok Sans"','YUNFENG'),
   fonts.load('14px "Fusion Pixel 12px Mono zh-Hans"','中文')
 ]:[];
 Promise.allSettled(faces).then(()=>requestAnimationFrame(()=>{
   if(started!==null)return;
   fontTime=performance.now();fill.style.transform='scaleX(.5)';ready();
 }));
 addEventListener('pagehide',dismiss,{once:true});

 // Cache the feathered circle sizes once, then only draw the moving band.
 // Using a temporary 2D surface also works without WebGL and frees it at 800ms.
 function dotWipe(ctx){
   const atlas=document.createElement('canvas'),count=100;
   let width=0,height=0,size=0,radii,reach;
   function resize(w,h,n){
     width=ctx.canvas.width=w;height=ctx.canvas.height=h;
     ctx.fillStyle='#191b1b';ctx.imageSmoothingEnabled=false;
     const scale=2/Math.min(w,h);
     reach=.5*Math.hypot(w,h)*scale;
     radii=new Float32Array(Math.ceil(w/n)*Math.ceil(h/n));
     let i=0;
     for(let y=h-n;y>-n;y-=n)for(let x=0;x<w;x+=n){
       radii[i++]=Math.hypot(x+.5*(n-w),y+.5*(n-h))*scale;
     }
     if(n===size)return;
     size=atlas.width=n;atlas.height=(count+1)*n;
     const pen=atlas.getContext('2d'),image=pen.createImageData(n,atlas.height);
     const dist=(x,y)=>Math.hypot(x+.5-n*.5,y+.5-n*.5)/n;
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const d=dist(x,y);
       const aa=Math.max(.0001,1.5*(Math.abs(d-dist(x^1,y))+Math.abs(d-dist(x,y^1))));
       let j=4*(y*n+x);
       for(let k=0;k<=count;k++,j+=4*n*n){
         image.data[j]=25;image.data[j+1]=image.data[j+2]=27;
         image.data[j+3]=255*smooth((.8*k/count-d)/aa);
       }
     }
     pen.putImageData(image,0,0);
   }
   return progress=>{
     const dpr=Math.min(2,Math.max(1,devicePixelRatio));
     const n=2*Math.round(8*dpr),w=Math.max(1,Math.round(innerWidth*n/16)),h=Math.max(1,Math.round(innerHeight*n/16));
     if(w!==width||h!==height||n!==size)resize(w,h,n);
     const hole=reach*progress,fade=Math.max(.8,hole*.12),solid=smooth(1-progress/.08);
     if(solid===1){ctx.fillRect(0,0,w,h);return}
     ctx.clearRect(0,0,w,h);
     let i=0;
     for(let y=h-n;y>-n;y-=n){
       let run=-1;
       for(let x=0;x<w;x+=n){
         const f=smooth((radii[i++]-hole)/fade);
         const k=Math.round(count*(solid+(1-solid)*f));
         if(k===count){if(run<0)run=x;continue}
         if(run>=0){ctx.fillRect(run,y,x-run,n);run=-1}
         if(k)ctx.drawImage(atlas,0,n*k,n,n,x,y,n,n);
       }
       if(run>=0)ctx.fillRect(run,y,w-run,n);
     }
   };
 }
})();
