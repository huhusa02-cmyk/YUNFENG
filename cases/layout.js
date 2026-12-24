/* Common layout for featured and additional studies. Geometry is in design pixels.
   The language changes in place so the phone and scroll position survive. */
'use strict';
function dashboardPreview(images){
  return `<span class="dashboard-art">
    ${images}
    <span class="dashboard-open glass glass-action" aria-hidden="true">${studyArt.outLink}</span>
  </span>`;
}

// Coordinates are relative to the first screen, before the shared board inset.
function screenArrow([x,y,w,dashed=false]){
  return `<g transform="translate(${x} ${y})">
    <circle r="2.667" fill="#ededed"/>
    <path d="M0 0H${w}" stroke="#ededed" ${dashed?'stroke-dasharray="2 2"':''}/>
    <path d="M-3.182 -3.182 0 0 -3.182 3.182" transform="translate(${w})" stroke="#ededed" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function studyMarkup(key) {
  const more=moreStudyIds.includes(key);
  const item=more?moreStudies[key]:studies[key], activation=key==='activation';
  const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const line=s=>safe(s).replaceAll('\n','<br>');
  const pair=(texts,format=line)=>typeof texts==='string' ? format(texts) :
    `<span class="copy-zh" lang="zh-Hans">${format(texts[0])}</span><span class="copy-en" lang="en">${format(texts[1])}</span>`;
  const original=name=>/\/(?:previous|step)-\d+\.webp$/.test(name)?` data-original="cases/${name.slice(0,-5)}-full.webp"`:'';
  const visual=(name,alt,cls='',eager=false)=>`<img class="${cls}" ${eager?'src':'data-preview'}="cases/${name}"${original(name)} alt="${safe(alt)}" draggable="false" decoding="async" ${eager?'fetchpriority="high"':''}>`;
  const reveal=(delay=0,rise=12)=>`data-reveal style="--delay:${delay}ms;--rise:${rise}px"`;
  function heading(index){
    const [kicker,title]=item.headings[index],tag=index?'h2':'h1';
    const label=index?pair(title):
      `<span class="copy-zh title-zh" lang="zh-Hans"><span>${safe(title[0])}</span>${studyArt[key+'Title']}</span><span class="copy-en" lang="en">${safe(title[1])}</span>`;
    return `<div class="study-heading" ${reveal(70)}><div class="study-eyebrow" lang="en"><span>${safe(kicker)}</span></div>
      <${tag}>${label}</${tag}></div>`;
  }
  let arrowIndex=0;
  const arrow=direction=>`<span aria-hidden="true" class="study-arrow ${direction}">${studyArt.up.replaceAll('paint35579','metric-gradient-'+arrowIndex++)}</span>`;
  // Both locales show %. English assistive text distinguishes changes in points.
  const changeLabel=(direction,value)=>pair([
    (direction==='up'?'↑':'↓')+value+'%',
    (direction==='up'?'Up ':'Down ')+value+' percentage points'
  ]);
  function facts(){
    return item.facts.map(([term,...defs],i)=>`<div><dt>${pair(term)}</dt>
      ${defs.map(v=>`<dd>${i!==3 ? pair(v) :
        `${pair(v[0])}<span class="hero-stat"><span class="sr">${changeLabel(v[1],v[2])}</span>${arrow(v[1])}<span aria-hidden="true">${safe(v[2])}%</span></span>`}</dd>`).join('')}</div>`).join('');
  }
  function hero(){
    return `<section class="study-hero" data-chapter="hero">
      <div class="study-light" aria-hidden="true"><canvas></canvas></div>
      <div class="study-width study-lead">
        <div class="lead-copy">${heading(0)}
          <p ${reveal(160,0)}>${pair(item.intro)}</p>
          <dl class="study-facts" ${reveal(250)}>${facts()}</dl>
        </div>
        <figure class="study-device" tabindex="0" role="group" data-local-label="device" ${reveal(340,16)}>
          <div class="study-screen" aria-hidden="true">
            ${item.slides.map((name,i)=>`<img alt="" draggable="false" width="1179" height="2556" ${i?'fetchpriority="low"':'fetchpriority="high"'} src="cases/${key}/${name}.webp">`).join('')}
          </div>
          ${visual('iphone-orange.webp','','study-bezel',true)}
          <div class="study-dots">${item.slides.map((_,i)=>`<button type="button" aria-current="${i===0}"></button>`).join('')}</div>
        </figure>
      </div></section>`;
  }
  function background(){
    const summary=`${heading(1)}<p class="study-summary" ${reveal(155,0)}>${pair(item.context)}</p>`;
    if(activation){
      const note=value=>{const [title,body]=value.split('\n');return `<strong>${safe(title)}</strong>${safe(body)}`};
      return `${summary}<button type="button" class="study-panel study-zoom study-analysis" data-zoom="analysis" aria-haspopup="dialog" data-local-label="analysis" ${reveal(190)}>
        <span class="analysis-content"><span class="analysis-image">${visual('activation/analysis.webp','')}${studyArt.analysisLabels}</span>
          <span class="analysis-notes">${item.notes.map(t=>`<span>${pair(t,note)}</span>`).join('')}</span>
        </span></button>`;
    }
    return `<div>${summary}
      <div class="feedback-points">${item.notes.map(([title,text],i)=>`<div ${reveal(220+i*85,0)}><h3>${pair(title)}</h3><p>${pair(text)}</p></div>`).join('')}</div>
      </div>
      <a class="feedback-group" href="feedback-demo.html" target="_blank" rel="noopener noreferrer" data-local-label="dashboard" ${reveal(200)}>
        ${dashboardPreview(`<span class="dashboard-preview">${visual('deposit/freq.webp','')}</span>
          <span class="dashboard-preview">${visual('deposit/overview.webp','')}</span>`)}
      </a>`;
  }
  const percent=(n,total)=>Number((n/total*100).toFixed(5))+'%';
  function bounds([x,y,w,h],width,height){
    return `left:${percent(x,width)};top:${percent(y,height)};width:${percent(w,width)};height:${percent(h,height)}`;
  }
  function before({screens,mark,arrow}){
    const w=screens.length===2?280.667:132,h=screens.length===2?286.891:286;
    const images=screens.map(({img,box})=>`<span class="early-screen" style="${bounds(box,w,h)}">${visual(key+'/'+img,'')}</span>`).join('');
    return `<span class="early-examples ${screens.length===1?'single':''}" aria-hidden="true">
      ${images}${mark?`<span class="focus-zone" style="${bounds(mark,w,h)}"></span>`:''}
      ${arrow?`<span class="study-connector" style="${bounds([...arrow.slice(0,3),10],w,h)}">${studyArt.join}</span>`:''}</span>`;
  }
  function cards(kind) {
    const problem=kind==='problems';
    return `<div class="study-cards">${item[kind].map((parts,i)=>{
      const [title,body]=parts.slice(-2);
      return `<article class="study-panel study-card" ${reveal(i*90)}>
        ${problem?`<div class="issue-number">${parts[0]}</div>`:`<div class="lesson-icon">${studyArt[key+'Icons'][i]}</div>`}
        <h3>${pair(title)}</h3><p>${pair(body)}</p>
        ${problem?`<button type="button" class="problem-open" data-zoom="problem" data-issue="${i}" aria-haspopup="dialog">
          ${before(item.before[i])}</button>`:''}</article>`;
    }).join('')}</div>`;
  }
  function exampleDevice(p,i,index){
    const tag=p.tag?`<span class="device-tag" style="${bounds(p.placement,200,421.9)}">${pair(p.tag)}</span>`:'';
    return `<button type="button" class="example-phone" data-zoom="solution" data-board="${index}" data-screen="${i}" aria-haspopup="dialog" ${reveal(125+90*i,20)}>
      <span class="phone-case" aria-hidden="true"><span class="phone-rim"></span><span class="phone-rim lower"></span></span>
      <span class="phone-display" style="${bounds(p.crop,200,421.9)}">${visual(key+'/'+p.img,'')}</span>${tag}
      </button>`;
  }
  function board(index){
    const {phones}=item.boards[index];
    if(phones.length===4){
      return `<ol class="deposit-progress">${phones.map((p,i)=>`<li style="--stage:${i}">
        ${i<phones.length-1?'<span class="stage-track" aria-hidden="true"></span>':''}
        <div class="stage-caption">
          <span class="stage-node">${i===3?studyArt.done:''}</span>
          <h4>${pair(item.stages[i][0])}</h4><p>${pair(item.stages[i][1])}</p>
        </div>${exampleDevice(p,i,index)}</li>`).join('')}</ol>`;
    }
    return solutionBoard(item.boards[index],(p,i)=>`${exampleDevice(p,i,index)}
      <figcaption ${reveal(200+i*90,0)}>${pair(p.label)}</figcaption>`);
  }
  // Both families use a 740-unit drawing area. Keep the original triple's
  // 60-unit lead-in. Center a pair using only the two phones and their gap.
  function solutionBoard({phones,links=[],branch,strokes},device,more=false){
    const count=phones.length, inset=count===3?60:0, step=200+40;
    // The old verification sample has its own slim frame in the artwork.
    const firstWidth=phones[0].frame?.[0]??200;
    const width=inset+step*(count-1)+firstWidth;
    const frames=phones.map((p,i)=>`<figure style="--frame-x:${inset+step*i+(i?firstWidth-200:0)}${p.bare?';--frame-w:'+p.frame[0]+';align-self:center':''}">
      ${device(p,i)}</figure>`).join('');
    const arrows=strokes?`<svg class="case-art" viewBox="0 0 ${width} 421.9">
      <g transform="translate(${inset})">${strokes.map(screenArrow).join('')}</g>
    </svg>`:links.map(({y,dashed},i)=>{
      const gap=bounds([inset+step*i+200,y,40,10],width,421.9);
      return `<span class="study-connector" style="${gap}"><span ${more?'':reveal(270+i*90,0)}>
        <svg class="case-art" viewBox="0 0 40 10">
          <circle cx="8" cy="5" r="2.667" fill="#ededed"/>
          <path d="M8 5H34" stroke="#ededed" ${dashed?'stroke-dasharray="2 2"':''}/>
          <path d="M30.82 1.82 34 5 30.82 8.18" stroke="#ededed" stroke-linecap="round" stroke-linejoin="round"/>
        </svg></span></span>`;
    }).join('');
    const kind=more?'work-board'+(count===3?' wide-captions':''):'study-board';
    return `<div class="board-scroll solution-strip count-${count}${more?' work-scroll':''}" data-count="${count}" ${more?reveal(150,16):''}>
      <div class="solution-board ${kind}" style="--board-width:${width}" ${more?'data-gallery':''}>
        ${frames}<div class="board-links" aria-hidden="true">${arrows}${branch?withdrawalBranch:''}</div>
      </div></div>`;
  }
  function solutions(){
    return item.solutions.map(([issue,title,body],i)=>`<article class="study-row ${!activation&&i===2?'progress-row':''}" data-chapter="solution-${i+1}">
      <div class="solution-copy">
       <div class="issue-number" ${reveal()}>${pair(issue)}</div>
       <h3 ${reveal(65)}>${pair(title)}</h3>
       <p ${reveal(140,0)}>${pair(body)}</p>
      </div>${board(i)}</article>`).join('');
  }
  function flowLink(){
    const url=key==='design-system'?caseLinks.componentLibraryUrl:caseLinks[key+'FlowUrl'];
    const contents=studyArt.figmaMark+pair(item.link)+studyArt.figmaArrow;
    // No fragment or window action until that individual flow has a URL.
    const link=/^https:\/\//i.test(url)
      ? `<a class="study-flow-link" target="_blank" rel="noopener noreferrer" href="${safe(url)}">${contents}</a>`
      : `<button class="study-flow-link" type="button" aria-disabled="true">${contents}</button>`;
    return `<div class="flow-slot" ${reveal(115,6)}>${link}</div>`;
  }
  function flow(){
    return `${flowLink()}
      <button type="button" class="study-panel study-zoom" data-zoom="flow" data-local-label="flow" aria-haspopup="dialog" ${reveal(140)}>
        <span class="flow-content">${studyArt[key]}</span>
      </button><span class="sr">${pair(item.legend)}</span>`;
  }
  function metric([title,number,note],i){
    const direction=activation||i===2?'up':'down';
    return `<div class="study-stat" data-order="${i}">
      <h3>${pair(title)}</h3>
      <span class="sr">${changeLabel(direction,number)}</span>
      <div class="study-stat-value" aria-hidden="true">${arrow(direction)}<span class="count-holder"><span>${number}%</span><b><span data-value="${number}">${number}</span>%</b></span></div>
      ${note?`<p>${pair(note)}</p>`:''}
    </div>`;
  }
  function impact(){
    const results=`<div class="study-stats">${item.metrics.map(metric).join('')}</div>`;
    if(!activation)return heading(5)+results;
    return `<div class="activation-impact"><div>${heading(5)}${results}</div>
      <div class="activation-funnel"><div class="conversion" ${reveal(20,0)}>
        <strong>${item.conversion[0]}</strong><p>${pair(item.conversion[1])}</p>
      </div>${studyArt.funnel}<span class="sr">${pair(item.funnelLabel)}</span></div></div>`;
  }
  function validation(){
    const [title,body,...rows]=item.validation;
    return `<section class="study-width study-validation" data-chapter="validation">
      <div><h3 ${reveal()}>${pair(title)}</h3><p ${reveal(120,0)}>${pair(body)}</p></div>
      <dl>${[0,2].map(i=>`<div ${reveal(150+45*i)}><dt>${pair(rows[i])}</dt>
        <dd>${pair(rows[i+1],s=>safe(s).replace(/^([「“].*?[」”])/,'<em>$1</em>'))}</dd></div>`).join('')}</dl></section>`;
  }
  const section=(name,content)=>`<section class="study-width study-${name}" data-chapter="${name}">${content}</section>`;
  if(more)return moreMarkup(key,item,{safe,pair,reveal,bounds,flowLink,solutionBoard});
  return hero()+section('context',background())+section('problems',heading(2)+cards('problems'))+
    section('design',heading(3)+solutions())+section('flow',heading(4)+flow())+
    section('impact',impact())+(activation?validation():'')+section('reflections',heading(6)+cards('reflections'));
}
