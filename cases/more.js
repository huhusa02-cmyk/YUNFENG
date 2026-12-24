'use strict';
// Additional case bodies. Navigation, language, entry motion and the modal
// all belong to the shared case-study shell.
function moreMarkup(key,item,{safe,pair,reveal,bounds,flowLink,solutionBoard}){
  const attr='type="button" data-zoom="work" aria-haspopup="dialog"';
  const percent=(n,d)=>Number((n*100/d).toFixed(5))+'%';
  function picture(n,{priority=false,previewOnly=false,vector=false}={}){
    const path=`cases/more/${key}/${n}`;
    const version=key==='verification'&&n===6?'?v=058':'';
    const src=priority?`src="${path}.webp${version}" fetchpriority="high"`:`data-preview="${path}.webp${version}"`;
    return `<img ${src} ${previewOnly?'':`data-original="${path}${vector?'.svg':'-full.webp'}${version}"`} decoding="async" alt="" draggable="false">`;
  }
  function heading(title,eyebrow='',level=2){
    const kicker=eyebrow?`<div class="study-eyebrow" lang="en"><span>${safe(eyebrow)}</span></div>`:'';
    const text=level===1&&key==='gold-position'
      ?pair(title,s=>safe(s).replace('合约','合约<wbr>'))
      :pair(title);
    return `<div class="study-heading" ${reveal(70)}>${kicker}<h${level}>${text}</h${level}></div>`;
  }
  function hero(){
    return `<section class="work-intro study-width" data-chapter="hero">
      ${heading(item.title,'MORE WORK  /  '+item.category,1)}
      <p ${reveal(160,0)}>${pair(item.intro)}</p>
    </section>`;
  }
  // These galleries are editorial stills. Keep their original reveal cadence
  // and thumbnail sizes, without adding a button or a path to the viewer.
  function gallery(desktop=false){
    const count=desktop?6:15,start=desktop?18:1;
    return `<section class="study-width work-grid ${desktop?'work-desktops':'work-phones'}"
        data-chapter="${desktop?'desktop':'mobile'}">
      ${Array.from({length:count},(_,i)=>`<figure data-kind="${desktop?'desktop':'mobile'}" data-index="${i}"
           ${reveal((i%(desktop?3:5))*65,16)}>
         <span class="work-image">${picture(start+i,{priority:!desktop&&i<2,previewOnly:true})}</span>
       </figure>`).join('')}</section>`;
  }
  function tablet(){
    return `<section class="study-width work-tablet" data-chapter="tablet">
      <figure data-kind="tablet" ${reveal(80)}>
        <span class="tablet-composition"><span>${picture(16,{previewOnly:true})}</span>${picture(17,{previewOnly:true})}</span>
      </figure></section>`;
  }
  function dashboards(){
    const views=['overview','riskcat','rawlist','freq'];
    return `<section class="study-width work-dashboards" data-chapter="dashboard">
      ${item.views.map((_,i)=>`<a class="feedback-group" data-kind="dashboard" data-index="${i}"
           href="feedback-demo.html?view=${views[i]}" target="_blank" rel="noopener noreferrer" ${reveal((i%2)*80)}>
         ${dashboardPreview(`<span class="dashboard-preview">${picture(i+1,{priority:i===0,previewOnly:true})}</span>`)}
       </a>`).join('')}</section>`;
  }
  function gold(){
    return goldGradients+item.flows.map((f,i)=>`<section class="study-width work-gold" data-chapter="perp-${i}">
      <div class="study-heading" ${reveal()}><h2>${pair(f.title)}</h2></div>
      <p ${reveal(90,0)}>${pair(f.body)}</p>
      <button ${attr} class="study-panel study-zoom" data-kind="gold" data-index="${i}" ${reveal(145)}>
        <span class="work-chart chart-${i+1}">${picture(i+1,{priority:!i})}${goldLabels[i]}</span>
      </button></section>`).join('');
  }
  function board(index){
    const group=workBoards[key][index],framed=!!item.chapters||index>0,device=framed?200:180;
    const height=framed?421.902:group.height;
    const rim=framed?'<span class="phone-case" aria-hidden="true"><span class="phone-rim"></span><span class="phone-rim lower"></span></span>':'';
    const deviceTag=p=>p.tag?`<span class="device-tag" style="${bounds(p.placement,device,height)}">${pair(p.tag)}</span>`:'';
    const screen=p=>`<button ${attr} data-kind="phone" data-index="${p.n-1}" class="work-target">
        <span class="work-device ${framed&&!p.bare?'framed':'bare'}" ${framed&&!p.bare?'':`data-full-ratio="${p.crop[2]}/${p.crop[3]}"`}>${p.bare?'':rim}
          <span class="work-display" style="${bounds(p.crop,...(p.frame||[device,height]))}">${picture(p.asset||p.n,{priority:!!item.chapters&&!index})}</span>
          ${deviceTag(p)}
        </span>
      </button>
      ${group.states?'':`<figcaption>${pair(item.screens[p.n-1])}</figcaption>`}`;
    if(key==='gold-position')return positionBoard(group,screen,index);
    if(group.states)return progressExamples(group,screen);
    if(framed)return solutionBoard(group,screen,true);
    const {inset:[left,right,w],width,phones,connectors}=group;
    const frames=phones.map(p=>`<figure style="width:${percent(device,width)};left:${percent(p.x,width)}">
      ${screen(p)}</figure>`).join('');
    const links=connectors?`<svg class="work-links case-art" aria-hidden="true" viewBox="0 0 ${width} ${height}">${connectors}</svg>`:'';
    return `<div class="board-scroll work-scroll" data-count="${phones.length}" ${reveal(150,16)}>
      <div class="work-inset" style="--left:${percent(left,w)};--right:${percent(right,w)}">
        <div class="work-board" data-gallery>
          ${frames}${links}
        </div>
      </div>
    </div>`;
  }
  // A status example and a gallery screen use the same viewer as a framed phone.
  // The gallery's 1px grey outlines are part of the export.
  function looseScreen(n,ratio='190/411'){
    return `<figure>
      <button ${attr} class="work-sheet" data-kind="phone" data-index="${n-1}">
        <span class="work-still" style="aspect-ratio:${ratio}">${picture(n)}</span>
      </button>
      <figcaption>${pair(item.screens[n-1])}</figcaption>
    </figure>`;
  }
  function progressExamples(group,screen){
    const states=group.states.map(n=>looseScreen(n,'172.386/'+(n===6?'58.211':'85.949'))).join('');
    return `<div class="board-scroll solution-strip work-scroll" data-count="2" ${reveal(150,16)}>
      <div class="work-board progress-examples" data-gallery>
        <figure>${screen(group.phones[0])}</figure>
        <div class="progress-states">${states}</div>
      </div>
    </div>`;
  }
  // Use the same phone, zoom target and per-row viewer as the other work.
  // The three-screen comparison is centred in a narrower part of the artboard.
  function positionBoard({phones,notes=[]},screen,index){
    const width=index?1080:780,offset=(1080-width)/2,height=421.902;
    const frames=phones.map(p=>`<figure style="width:${percent(200,width)};left:${percent(p.x-offset,width)}">
      ${screen(p)}</figure>`).join('');
    const labels=notes.map(({bar:[x,y,w,h],gap,y:baseline,text})=>
      `<span class="position-mark" style="${bounds([x-offset,y,w,h],width,height)}"></span>
       <span class="position-note" style="right:${percent(width-x+offset+gap,width)};top:${percent(baseline,height)}">${pair(text)}</span>`
    ).join('');
    const arrows=index?`<img class="position-arrows" src="cases/more/gold-position/flow-${index}.svg" alt="" width="1080" height="504" draggable="false">`:'';
    return `<div class="board-scroll position-scroll" data-count="${phones.length}" ${reveal(150,16)}>
      <div class="work-board position-board" data-gallery>
        ${frames}
        <div class="position-overlay" style="aspect-ratio:${width}/${height}">${arrows}${labels}</div>
      </div>
    </div>`;
  }
  function positionChapters(){
    return item.chapters.map(({title,body,rows},i)=>{
      const figures=rows?rows.map((label,j)=>`
        <h3 ${reveal(65)}>${pair(label)}</h3>${board(i+j)}`).join(''):board(i);
      return `<section class="study-width position-chapter" data-chapter="section-${i+1}">
        ${heading(title)}
        ${body?`<p ${reveal(140,0)}>${pair(body)}</p>`:''}
        ${figures}
      </section>`;
    }).join('');
  }
  function accountChapters(){
    const rows=item.chapters.map((chapter,i)=>`<article class="study-row" data-chapter="section-${i+1}">
      <div class="solution-copy">
        <h3 ${reveal(65)}>${pair(chapter.title)}</h3>
        <p ${reveal(140,0)}>${pair(chapter.body)}</p>
      </div>
      ${board(i)}
    </article>`).join('');
    return `<section class="study-width account-chapters">${rows}</section>`;
  }
  function verificationGallery(){
    const steps=`<svg viewBox="0 0 880 411" class="case-art verification-steps" aria-hidden="true">
       ${screenArrow([80,84.967,144])}
       <image x="190" y="151.295" width="40" height="10" href="cases/more/verification/step.png"/>
       <image x="420" y="113.67" width="40" height="10" href="cases/more/verification/step.png"/>
    </svg>`;
    return `<section class="study-width verification-gallery" data-chapter="designs">
      ${item.groups.map((group,i)=>`<article class="verification-group" data-chapter="designs-${i+1}">
        <h3 ${reveal(65)}>${pair(group.title)}</h3>
        <div class="board-scroll verification-row" ${reveal(140,16)}>
          <div class="work-board verification-images" style="--shots:${group.screens.length}" data-gallery>
            ${group.screens.map(n=>looseScreen(n)).join('')}
            ${i===0?steps:''}
          </div>
        </div>
      </article>`).join('')}
    </section>`;
  }
  function problems(){
    const notes=item.issues.map((issue,i)=>`<section ${reveal(55+i*75,0)}>
      <h3 class="issue-number">${pair(issue.title)}</h3><p>${pair(issue.body)}</p>
    </section>`).join('');
    return `<section class="study-width work-issues" data-chapter="issues">
        ${heading(['旧版问题','Issues in the previous design'])}
        <div class="work-before"><div class="work-notes">${notes}</div>${board(0)}</div>
      </section>`;
  }
  function solutions(){
    const rows=item.solutions.map((solution,i)=>`<article class="study-row" data-chapter="solution-${i+1}">
       <div class="solution-copy">
         <div class="issue-number" ${reveal()}>${pair(item.issues[i].title)}</div>
         <h3 ${reveal(65)}>${pair(solution.title)}</h3>
         <p ${reveal(140,0)}>${pair(solution.body)}</p>
       </div>
       ${board(i+1)}
     </article>`).join('');
    return `<section class="study-width work-design" data-chapter="design">
        ${heading(['新版设计方案','New design'])}${rows}</section>`;
  }
  function withdrawalFlow(){
    return `<section class="study-width study-flow" data-chapter="flow">
      ${heading(item.flowTitle,'USER FLOW')}
      ${flowLink()}
      <button ${attr} class="study-panel study-zoom" data-kind="routes" ${reveal(140)}>
        <span class="flow-content">${withdrawalDiagram}</span>
      </button>
    </section>`;
  }
  function body(){
    switch(key){
      case 'design-system':return designSystemContent(item,{pair,reveal,heading,flowLink,picture,attr});
      case 'gold-position':return positionChapters();
      case 'funding':return accountChapters();
      case 'verification':return accountChapters()+verificationGallery();
      case 'perpetual':return gold();
      case 'accounts':return problems()+solutions();
      case 'withdrawal':return problems()+solutions()+withdrawalFlow();
      case 'insights':return dashboards();
      case 'thinkbit':return gallery()+tablet()+gallery(true);
      default:return gallery();
    }
  }
  return `<div class="more-study">${hero()}${body()}</div>`;
}

function labelMoreWork(main,item){
  for(const link of all('[data-kind]',main)){
    const {kind,index}=link.dataset;
    const i=Number(index||0);
    const label={
      component:[link.dataset.component,link.dataset.component],
      dashboard:item.views?.[i],phone:item.screens?.[i],gold:item.flows?.[i].title,routes:item.flowTitle,
      tablet:['平板界面','Tablet view'],mobile:['手机界面 '+(i+1),'Mobile screen '+(i+1)],
      desktop:['桌面界面 '+(i+1),'Desktop screen '+(i+1)]
    }[kind];
    const title=local(...label);
    if(link.matches('figure')){
      link.setAttribute('aria-label',local(...item.title)+' · '+title);
      continue;
    }
    link.dataset.caption=title;
    link.setAttribute('aria-label',kind==='dashboard'
      ?local('在新标签页查看演示看板 · ',dashboardDemoLabel+' (opens in a new tab) · ')+title
      :local('放大查看 · ','Enlarge · ')+title);
  }
}

// A short preload margin avoids requesting the entire gallery on a mobile
// connection. Widths and heights are reserved by each Figma aspect ratio.
function loadWorkPreviews(main,signal){
  const images=all('img[data-preview]',main);
  if(!images.length)return;
  const load=el=>{
    const slot=el.closest('.work-before .work-scroll .work-device.bare');
    el.src=el.dataset.preview;
    delete el.dataset.preview;
    if(slot&&!el.complete){
      slot.classList.add('preview-pending');
      const clear=()=>slot.classList.remove('preview-pending');
      el.addEventListener('load',clear,{once:true,signal});
      el.addEventListener('error',clear,{once:true,signal});
    }
  };
  if(!window.IntersectionObserver){images.forEach(load);return}
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting){
      observer.unobserve(target);
      if(target.matches('img'))load(target);
      else all('img[data-preview]',target).forEach(load);
    }
  },{rootMargin:'320px 0px'});
  // Load an incoming strip together, including screens just beyond its scroll edge.
  const targets=new Set(images.map(el=>el.closest('.account-chapters .board-scroll,.verification-row,.position-scroll,.study-board,.work-scroll')||el));
  targets.forEach(el=>observer.observe(el));
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
