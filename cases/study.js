'use strict';
const dashboardDemoLabel='Open dashboard demo (in Chinese, simulated data)';
(() => {
  const main=$('#study'),back=$('.study-back'),logo=$('.logo'),rail=$('.scroll-rail');
  const originalColor=$('meta[name="theme-color"]').content;
  const langLabels={
    device: [['激活流程，三张手机界面。聚焦暂停','Activation screens. Focus to pause.'],
             ['入金流程，三张手机界面。聚焦暂停','Deposit screens. Focus to pause.']],
    dashboard:['查看看板 ↗（新标签页）',dashboardDemoLabel+' (opens in a new tab)'],
    analysis:['放大查看从注册到首次交易的分析图与说明','Enlarge the registration-to-first-trade analysis and notes'],
    flow:['放大查看用户路径','Enlarge user flow']
  };
  let current='',sceneLoaded=false,controller=null,reading=null,homeLang=en;
  const savedPositions=new Map();
  const routeKey=()=>studyKey();
  const moreOrder=portfolio.cards.map(card=>card.id).filter(id=>moreStudyIds.includes(id));
  const findEntry=id=>cards.find(el=>el.hash==='#'+id);
  function following(key){
    const index=moreOrder.indexOf(key);
    return index<0?(key==='activation'?'deposit':'activation'):moreOrder[(index+1)%moreOrder.length];
  }
  const isLinkClick=e=>!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey;
  function setTitle(){
    document.title=current ?
      local(...(moreStudyIds.includes(current)?moreStudies[current].title:studies[current].headings[0][1]))+' — YUNFENG.DESIGN' :
      homeTitle();
    const more=moreStudyIds.includes(current)&&moreStudies[current];
    back.setAttribute('aria-label',more?local('返回更多作品','Back to more work'):local('返回精选作品','Back to selected work'));
    if(more){
      labelMoreWork(main,more);
      return;
    }
    all('[data-local-label]',main).forEach(el=>{
      const key=el.dataset.localLabel;
      const labels=key==='device'?langLabels.device[current==='activation'?0:1]:langLabels[key];
      el.setAttribute('aria-label',local(...labels));
    });
    all('.study-dots button',main).forEach((button,i)=>{
      button.setAttribute('aria-label',local(`查看第 ${i+1} 张手机界面`,`Show screen ${i+1}`));
    });
    all('.problem-open',main).forEach(button=>{
      const title=local(...studies[current].problems[button.dataset.issue].at(-2));
      button.setAttribute('aria-label',local('放大查看','Enlarge')+' '+title);
    });
    all('[data-zoom="solution"]',main).forEach(button=>{
      const {board,screen}=button.dataset;
      const study=studies[current],phone=study.boards[board].phones[screen];
      const title=local(...(phone.label||study.stages[screen][0]));
      button.setAttribute('aria-label',local('放大查看 ','Enlarge ')+title);
    });
    const flowButton=$('[data-zoom="flow"]',main);
    if(flowButton)flowButton.setAttribute('aria-description',local(...studies[current].legend));
  }

  // Load the shared renderer only near an end of the home page.
  // A direct project visit or restoration into the grid needs neither mesh.
  let sceneObserver;
  function loadScene(){
    if(sceneLoaded||current)return;
    sceneLoaded=true;
    // Hand visibility to the canvas without exposing its fallback gradient
    // between script insertion and the renderer's first visible paint.
    if(root.classList.contains('scene-pending')){
      $('.top-bg').style.visibility='hidden';
      root.classList.remove('scene-pending');
    }
    sceneObserver?.disconnect();
    for(const src of ['assets/scene.js?v=056','hero.js?v=058']){
      const script=document.createElement('script');
      script.async=false;script.src=src;
      script.onerror=()=>{window.yunfengIntro?.prepare([]);window.yunfengIntro?.skip()};
      document.body.append(script);
    }
  }
  function ensureScene(landing=false){
    if(sceneLoaded)return;
    if(!current&&(scrollY<innerHeight*.75||location.hash==='#contact')&&
       !middleSection(location.hash)){
      loadScene();return;
    }
    window.yunfengIntro?.prepare([]);
    window.yunfengIntro?.skip();
    if(sceneObserver)return;
    sceneObserver=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))loadScene();
    },{rootMargin:Math.round(innerHeight*.7)+'px 0px'});
    const watchEnds=()=>{
      if(sceneLoaded)return;
      sceneObserver.observe($('#home'));
      sceneObserver.observe($('#contact'));
    };
    // Native fragment jumps and font reflow are not user scrolls. Wait for
    // the intro to unlock, then measure after the browser restores its anchor.
    if(landing)Promise.resolve(window.yunfengIntro?.opened).then(()=>afterLanding(()=>{
      if(sceneLoaded)return;
      // On a deep link, keep the normal prefetch distance for the first
      // movement, without warming either mesh behind an opaque section.
      if(!current&&(scrollY<innerHeight*.75||$('#contact').getBoundingClientRect().top<innerHeight)){
        loadScene();return;
      }
      const start=()=>{
        stop();
        removeEventListener('resize',start);
        removeEventListener('portfolio:view',start);
        watchEnds();
      };
      const landingY=scrollY;
      const stop=onPageScroll(()=>{if(scrollY!==landingY)start()});
      addEventListener('resize',start);
      addEventListener('portfolio:view',start);
    }));
    else watchEnds();
    for(const node of all('a[href="#home"],a[href="#contact"]')){
      node.addEventListener('pointerenter',loadScene,{passive:true});
      node.addEventListener('focus',loadScene);
    }
  }

  // A late request must never replace a newer project or a return to the grid.
  const failure=$('.study-error'),retry=$('.study-retry'),dismiss=$('.study-error-close');
  let lastIntent=0,retryAction=null,returnFocus=null;
  function clearFailure(){
    if(!retryAction)return;
    failure.hidden=true;
    retryAction=null;
    $('#announce').textContent='';
  }
  function cancelRequest(){
    ++lastIntent;
    clearFailure();
  }
  function labelFailure(){
    $('span',failure).textContent=local('项目暂时无法加载。','Unable to load this project.');
    retry.textContent=local('重试','Retry');
    dismiss.setAttribute('aria-label',local('关闭提示','Dismiss message'));
    $('#announce').textContent=local('项目暂时无法加载，请重试。','Unable to load this project. Please retry.');
  }
  function missingStudy(again){
    retryAction=again;
    failure.hidden=false;
    labelFailure();
    retry.focus({preventScroll:true});
    if(!current)afterLanding(()=>{
      const active=document.activeElement;
      if(retryAction===again&&(active===document.body||active===returnFocus||active.matches('#work,#more'))){
        retry.focus({preventScroll:true});
      }
    });
  }
  retry.addEventListener('click',()=>retryAction?.());
  dismiss.addEventListener('click',()=>{
    cancelRequest();
    returnFocus?.focus({preventScroll:true});
  });
  addEventListener('portfolio:section',cancelRequest);

  async function requestStudy(key,commit,pending){
    const intent=++lastIntent;
    if(!retryAction)returnFocus=document.activeElement;
    clearFailure();
    if(!studiesReady(key)){
      const ready=await (pending||prepareStudies(key));
      if(intent!==lastIntent)return;
      if(!ready){
        // Direct links and browser history can name a project before it loads.
        // A failed click, in contrast, has not changed the address at all.
        if(routeKey()===key){
          if(current){
            history.replaceState({...history.state,study:current},'','#'+current);
          }else{
            const section=moreStudyIds.includes(key)?'#more':'#work';
            history.replaceState({lang:en?'en':'zh'},'',section);
            showHome('work',null,key);
            returnFocus=findEntry(key);
          }
        }
        missingStudy(()=>requestStudy(key,commit));
        return;
      }
    }
    commit();
  }
  function restoreStudy(key,position=0,initial=false){
    const state=history.state;
    requestStudy(key,()=>{
      const resuming=routeKey()!==key;
      if(resuming){
        history.replaceState({...state,lang:en?'en':'zh',study:key},'','#'+key);
      }
      showStudy(key,position,initial&&!resuming);
    },initial?initialRequest:null);
  }
  function showStudy(key,position=0,initial=false) {
    if(current===key)return;
    if(!current)homeLang=en;
    unmount();
    current=key;
    controller=new AbortController();
    const {signal}=controller;
    releaseNav();releaseAll();manual.hidden=true;
    cards.forEach(card=>card.reset());
    root.dataset.study=key;
    // Classic WebKit scrollbars can move a 768px viewport across the 760px
    // breakpoint while a dialog locks scrolling. Keep reading margins stable.
    const syncWidth=()=>root.classList.toggle('study-compact',innerWidth<=760);
    syncWidth();
    addEventListener('resize',syncWidth,{signal});
    main.innerHTML=studyMarkup(key);
    main.hidden=false;
    back.innerHTML=studyArt.back;
    nextStudy.href='#'+following(key);
    nextStudy.inert=true;
    const flowLink=$('.study-flow-link',main);
    if(flowLink)addPressFeedback(flowLink);
    rail.setAttribute('aria-controls',main.id);
    $('meta[name="theme-color"]').content='#0a0a0b';
    setTitle();
    window.scrollTo({top:position,behavior:'instant'});
    if(!initial)main.focus({preventScroll:true});
    dispatchEvent(new Event('portfolio:view'));
    scrollUpdate();syncRail.show();
    loadWorkPreviews(main,signal);
    if(moreStudyIds.includes(key)){
      if(key==='design-system')installAlertDemo(main,signal);
    }else{
      const light=$('.study-light',main);
      const mountLight=()=>headerLight(light,signal);
      if(typeof headerLight==='function')mountLight();
      else featuredLightScript().addEventListener('load',mountLight,{signal,once:true});
      installCarousel($('.study-device',main),signal);
    }
    installViewer(main,signal);
    revealStudy(main,signal);
  }

  function unmount(){
    if(!current)return;
    savedPositions.set(current,scrollY);
    controller.abort();
    main.hidden=true;
    main.replaceChildren();
    reading=null;
  }
  function showHome(where,state,failedKey){
    const key=current||failedKey,changed=en!==homeLang;
    if(!key)return;
    unmount();current='';
    delete root.dataset.study;
    root.classList.remove('study-compact');
    rail.setAttribute('aria-controls','portfolio');
    $('meta[name="theme-color"]').content=originalColor;
    const restored=!!(state?.origin&&findEntry(state.card));
    const target=findEntry(restored?state.card:key);
    // The category also survives a hard reload on a subsequent project.
    if(restored&&state.filter!==category&&portfolio.filterOptions[state.filter]){
      category=state.filter;
      all('button',filters).forEach((el,i)=>el.setAttribute('aria-pressed',i===category));
      arrange();
    }
    setTitle();layout();
    if(where==='top'){
      window.scrollTo({top:0,behavior:'instant'});
      logo.focus({preventScroll:true});
    }else if(restored){
      const useAnchor=changed||state.entryLang!==root.lang||Math.abs(state.width-innerWidth)>1;
      const y=useAnchor?scrollY+target.getBoundingClientRect().top-state.cardTop:state.y;
      const restore=()=>{
        if(current)return;
        window.scrollTo({top:y,behavior:'instant'});
        target.focus({preventScroll:true});
      };
      restore();
      // A browser may restore the old fragment or the pre-resize position
      // after popstate. Correct only those jumps. Do not undo a new scroll
      // (e.g. pressing End immediately after returning to the portfolio).
      const settledY=scrollY,fragment=document.getElementById(location.hash.slice(1));
      // A smooth native fragment jump can begin after our restoration check.
      // Let it finish in this traversal, before the next frame checks the saved card.
      const behavior=root.style.scrollBehavior;
      if(fragment)root.style.scrollBehavior='auto';
      requestAnimationFrame(()=>{
        if(fragment)root.style.scrollBehavior=behavior;
        if(current)return;
        if(Math.abs(scrollY-settledY)<1){
          if(document.activeElement===fragment)target.focus({preventScroll:true});
          return;
        }
        if(useAnchor&&Math.abs(scrollY-state.y)<1){restore();return}
        if(!fragment)return;
        const top=fragment.getBoundingClientRect().top;
        const margin=parseFloat(getComputedStyle(fragment).scrollMarginTop)||0;
        if(Math.abs(top-margin)<1||Math.abs(top)<1)restore();
      });
    }else{
      const section=$(moreStudyIds.includes(key)?'#more':'#work');
      const align=()=>{if(!current)section.scrollIntoView({behavior:'instant',block:'start'})};
      align();requestAnimationFrame(align);
      target?.focus({preventScroll:true});
    }
    scrollUpdate();syncRail.show();
    dispatchEvent(new Event('portfolio:view'));
    ensureScene();
  }
  // Same document routing keeps the actual playing <audio> and all home state.
  function navigate(key,el){
    requestStudy(key,()=>{
      if(current||el.hidden)return;
      const lang=en?'en':'zh';
      const base={origin:true,card:key,lang,entryLang:root.lang,filter:category,
        y:scrollY,width:innerWidth,cardTop:el.getBoundingClientRect().top};
      history.replaceState(base,'');
      history.pushState({study:key,lang,viaCard:true},'','#'+key);
      showStudy(key);
    });
  }
  function home(where){
    cancelRequest();
    if(where==='work'&&history.state?.viaCard){history.back();return}
    const section=moreStudyIds.includes(current)?'#more':'#work';
    history.replaceState({lang:en?'en':'zh'},'',where==='top'?'#home':section);
    showHome(where);
  }
  for(const list of [feature,collection])list.addEventListener('click',e=>{
    const link=e.target.closest('a.hit');
    if(!link||!isLinkClick(e)||!studyKey(link.hash))return;
    e.preventDefault();
    navigate(studyKey(link.hash),link);
  });
  back.addEventListener('click',()=>home('work'));
  nextStudy.addEventListener('click',e=>{
    if(!current||nextStudy.inert||!isLinkClick(e))return;
    e.preventDefault();
    const key=nextStudy.hash.slice(1);
    // Moving between studies keeps a single return path to the selected card.
    requestStudy(key,()=>{
      history.replaceState({study:key,lang:en?'en':'zh',viaCard:history.state?.viaCard},'','#'+key);
      showStudy(key);
    });
  });
  logo.addEventListener('click',e=>{
    if(!current||!isLinkClick(e))return;
    e.preventDefault();home('top');
  });
  function syncLocation(){
    cancelRequest();
    syncLanguageUrl();
    const key=routeKey();
    if(key){
      if(current!==key)restoreStudy(key,savedPositions.get(key)||0);
    }else if(current)showHome(location.hash==='#home'&&!history.state?.origin?'top':'work',history.state);
    else if(root.dataset.study){delete root.dataset.study;ensureScene()}
  }
  addEventListener('popstate',syncLocation);
  addEventListener('hashchange',syncLocation);
  // Language changes preserve the current section, including mid-page case entry.
  $('.language').addEventListener('click',()=>{
    if(!current)return;
    const chapters=all('[data-chapter]',main);
    const anchor=chapters.reverse().find(el=>el.getBoundingClientRect().top<=innerHeight*.25);
    reading=anchor&&[anchor,anchor.getBoundingClientRect().top];
  },true);
  addEventListener('portfolio:language',()=>{
    if(retryAction)labelFailure();
    if(current&&reading){
      const [section,y]=reading;
      scrollBy({top:section.getBoundingClientRect().top-y,behavior:'instant'});
      reading=null;
    }
    setTitle();
    scrollUpdate();syncRail.show();
  });
  // Restore before setting up intersection observers on a mid-study reload.
  addEventListener('pagehide',()=>{
    if(current)history.replaceState({...history.state,study:current,lang:en?'en':'zh',readingY:scrollY},'');
  });
  if(routeKey()){
    const resume=history.state?.study===routeKey()&&performance.getEntriesByType('navigation')[0]?.type==='reload';
    restoreStudy(routeKey(),resume?history.state.readingY||0:0,true);
  }else ensureScene(!firstScene);
})();

function revealStudy(main,signal){
  if(lowMotion.matches||!window.IntersectionObserver||!main.animate)return;
  const groups=all('[data-reveal],.study-stats,.activation-funnel>.case-art,.deposit-progress',main);
  const animations=new Set(),frames=new Set();
  const ease='cubic-bezier(.20,.72,.19,1)';
  function play(el,frames,duration,delay=0){
    const motion=el.animate(frames,{duration,easing:ease,delay,fill:'backwards'});
    animations.add(motion);
    motion.onfinish=()=>animations.delete(motion);
  }
  function count(stat,start,delay){
    const el=$('[data-value]',stat),number=parseFloat(el.dataset.value);
    const dir=$('.study-arrow',stat).classList.contains('down')?-1:1;
    const arrow=$('.study-arrow',stat);
    play(arrow,[{transform:`translateY(${dir*6}px)`,opacity:0},{transform:'none',opacity:1}],560,delay);
    play($('h3',stat),[{opacity:0},{opacity:1}],500,delay);
    const label=$('p',stat);
    if(label)play(label,[{opacity:0},{opacity:1}],500,delay+760);
    const t0=start+delay;
    let id;
    function update(now){
      frames.delete(id);
      const time=clip((now-t0)/1200);
      const value=(number*(1-Math.pow(1-time,3))).toFixed(2);
      if(el.textContent!==value)el.textContent=value;
      if(time<1)frames.add(id=requestAnimationFrame(update));
    }
    update(start);
  }
  function show(el){
    observer.unobserve(el);
    el.classList.remove('waiting-entry');
    if(el.matches('.study-stats')){
      const now=performance.now();
      all('.study-stat',el).forEach((stat,i)=>count(stat,now,120*i));
    }else if(el.matches('.deposit-progress')){
      el.classList.add('progress-running');
    }else if(el.matches('.case-art')){
      all('.funnel-stage',el).forEach((stage,i)=>play(stage,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],550,i*80));
    }else{
      const offset=el.style.getPropertyValue('--rise');
      const delay=parseInt(el.style.getPropertyValue('--delay'))||0;
      play(el,[{opacity:0,transform:'translateY('+offset+')'},{opacity:1,transform:'none'}],600,delay);
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting)show(entry.target);
  },{threshold:0});
  for(const el of groups){el.classList.add('waiting-entry');observer.observe(el)}
  function end(){
    observer.disconnect();
    for(const anim of animations)anim.cancel();
    for(const frame of frames)cancelAnimationFrame(frame);
    groups.forEach(el=>el.classList.remove('waiting-entry','progress-running'));
    all('[data-value]',main).forEach(el=>el.textContent=el.dataset.value);
  }
  signal.addEventListener('abort',end,{once:true});
  lowMotion.addEventListener('change',e=>{if(e.matches)end()},{signal});
}
