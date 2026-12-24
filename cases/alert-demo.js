'use strict';
// Copy from the five Idle instances of Alert · Properties. Edits belong to
// an individual mounted demo, never to the library defaults or page HTML.
const alertPresets={
  neutral:['Your funds password is different from your sign-in password.',
           'You can change your funds password in your security settings.','Review'],
  warning:['This amount exceeds your limit. Verify your identity to withdraw more.',
           'You can also enter a smaller amount within your current limit.','Verify'],
  error:['We couldn’t verify your ID. Upload a clearer photo of your document.',
         'Make sure all four corners of your ID are visible and in focus.','Retry'],
  info:['Your withdrawal account is under review. We’ll let you know when it’s ready.',
        'You can track the status of your application in your profile.','View status'],
  success:['Your identity has been verified. You can now use your trading account.',
           'You can review your new withdrawal limit in your account settings.','Details']
};

function alertMarkup(pair){
  function picker(name,values){
    return `<div class="ds-field ds-picker">
      <label for="ds-${name}" lang="en">${name}</label>
      <button type="button" role="combobox" class="ds-choice" aria-expanded="false" aria-controls="ds-${name}-list"
        aria-haspopup="listbox" id="ds-${name}" data-prop="${name}">
        <span lang="en"></span>${systemIcon('chevron')}
      </button>
      <div class="ds-options" id="ds-${name}-list" role="listbox" hidden>
        ${values.map(v=>`<div id="ds-option-${v}" role="option" lang="en" data-value="${v}">${v}${systemIcon('check')}</div>`).join('')}
      </div>
    </div>`;
  }
  function toggle(id,label){
    return `<div class="ds-field ds-switch">
       <label for="ds-${id}" lang="en">${label}</label>
       <button type="button" role="switch" id="ds-${id}" data-prop="${id}"></button>
     </div>`;
  }
  function example(kind,title){
    const link=kind==='link',action=kind==='button';
    const tag=link?'button':'div';
    return `<div class="ds-example" data-example="${kind}" role="group" aria-labelledby="ds-title-${kind}">
      <div class="ds-example-name"><span lang="en" id="ds-title-${kind}">${systemIcon('instance')}${title}</span>
        <span class="ds-result" role="status"></span></div>
      <${tag} class="ds-alert" ${link?'type="button"':''} lang="en">
        <span class="ds-leading">${systemIcon('warning',20)}</span>
        <span class="ds-alert-copy">
          <span class="ds-message"></span><span class="ds-description"></span>
          ${action?`<button type="button" class="ds-action"><span></span>${systemIcon('action',20)}</button>`:''}
          ${link?'<span class="ds-measure" aria-hidden="true"></span>':''}
        </span>
        ${link?systemIcon('arrow',20):`<button class="ds-close" type="button" hidden>${systemIcon('close',20)}</button>`}
      </${tag}>
      ${link?'':`<button type="button" class="ds-restore" hidden>${pair(['恢复示例','Restore example'])}</button>`}
    </div>`;
  }
  return `<div class="ds-demo" role="group" aria-labelledby="ds-abstract" data-size="lg" data-tone="warning">
    <div class="ds-top">
      <div class="ds-demo-title">
        <span lang="en">Alert</span>
        <div class="ds-tip" hidden>
          <span aria-hidden="true" class="ds-wave">👋</span>${pair(['试试切换','Try another style'])}
          <button class="ds-dismiss" type="button">${systemIcon('dismiss')}</button>
          ${systemIcon('tip',14,7)}
        </div>
      </div>
      ${picker('style',Object.keys(alertPresets))}
      ${picker('size',['sm','md','lg'])}
    </div>
    <div class="ds-previews">
      <div class="ds-examples">
        ${example('read','Read only') + example('button','Button') + example('link','Link')}
      </div>
    </div>
    <div class="ds-editors">
      ${['edit text','description','button label'].map((name,i)=>`<div class="ds-field">
        <label for="ds-edit-${i}" lang="en">${name}</label>
        ${i===2?`<input type="text" id="ds-edit-2" spellcheck="false" autocomplete="off">`:
          `<textarea rows="2" id="ds-edit-${i}" spellcheck="false" autocomplete="off" aria-describedby="ds-limit"></textarea>`}
      </div>`).join('')}
      ${toggle('left','left icon')}
      ${toggle('close','close icon')}
      <div id="ds-limit" role="status"></div>
    </div>
  </div>`;
}

// The acknowledgement survives route changes, including when storage is blocked.
const alertTipKey='yunfeng.alertTip.dismissed';
let alertTipDismissed=false;
function installAlertTip(panel,signal){
  const tip=$('.ds-tip',panel);
  try{alertTipDismissed ||= sessionStorage.getItem(alertTipKey)==='1'}catch{}
  if(alertTipDismissed)return;
  tip.hidden=false;
  let observer;
  function dismiss(focusStyle=false){
    if(tip.hidden)return;
    tip.hidden=true;
    observer?.disconnect();
    alertTipDismissed=true;
    try{sessionStorage.setItem(alertTipKey,'1')}catch{}
    if(focusStyle)$('#ds-style',panel).focus({preventScroll:true});
  }
  // Pause the current cycle offscreen. CSS also pauses on hover and focus.
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      tip.classList.toggle('ds-in-view',entries[entries.length-1].isIntersecting);
    });
    observer.observe(tip);
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  }else tip.classList.add('ds-in-view');
  $('.ds-dismiss',tip).addEventListener('click',e=>dismiss(!e.detail),{signal});
  // Do not intercept the event. The first click still opens the requested menu.
  panel.addEventListener('click',e=>{
    if(e.target.closest('button:enabled,textarea:enabled,input:enabled,.ds-alert')&&!tip.contains(e.target))dismiss();
  },{capture:true,signal});
  panel.addEventListener('input',()=>dismiss(),{signal});
  panel.addEventListener('keydown',e=>{
    if(e.target.matches('.ds-choice')&&['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(e.key))dismiss();
  },{capture:true,signal});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||tip.hidden||e.defaultPrevented||e.isComposing||$('.study-viewer[open]'))return;
    const bounds=tip.getBoundingClientRect();
    if(bounds.bottom<0||bounds.top>innerHeight)return;
    e.preventDefault();dismiss(true);
  },{signal});
}

function installAlertDemo(main,signal){
  const panel=$('.ds-demo',main);
  const fields=all('.ds-editors textarea,.ds-editors input',panel);
  const examples=all('.ds-example',panel),pickers=all('.ds-choice',panel);
  const switches=all('[role="switch"]',panel),limit=$('#ds-limit',panel);
  const state={style:'warning',size:'lg',left:true,close:false};
  const drafts=Object.fromEntries(Object.entries(alertPresets).map(([key,list])=>[key,list.slice()]));
  const content=()=>drafts[state.style];
  const timers=new Map();
  function notice(target,words){
    clearTimeout(timers.get(target));
    target.textContent=words?local(...words):'';
    if(words)timers.set(target,setTimeout(()=>{target.textContent='';timers.delete(target)},1800));
    else timers.delete(target);
  }
  function labels(){
    const names={
      style:['样式 style','style'],size:['尺寸 size','size'],left:['左侧图标 left icon','left icon'],
      close:['关闭图标 close icon','close icon'],0:['编辑正文 edit text','edit text'],1:['描述 description','description'],2:['编辑动作文字 button label','button label']
    };
    for(const node of [...pickers,...switches,...fields]){
      const name=local(...names[node.dataset.prop??fields.indexOf(node)]);
      node.setAttribute('aria-label',name);
      if(node.matches('.ds-choice'))node.nextElementSibling.setAttribute('aria-label',name);
    }
    $('.ds-dismiss',panel).setAttribute('aria-label',local('关闭引导','Dismiss tip'));
    for(const group of examples){
      const title=$('.ds-example-name>span',group).textContent;
      $('.ds-close',group)?.setAttribute('aria-label',local(`关闭 ${title} 示例`,`Dismiss ${title} example`));
      $('.ds-restore',group)?.setAttribute('aria-label',local(`恢复 ${title} 示例`,`Restore ${title} example`));
      notice($('.ds-result',group));
    }
    notice(limit);
  }

  // Link has the narrowest text column in every configuration. Measure its
  // actual font and available width, including explicit breaks and pasted text.
  const probe=$('.ds-measure',panel);
  function fits(value,index,scale=1){
    if(value.length>2048||value.split('\n').length>2)return false;
    probe.style.fontWeight=index===0?'500':'400';
    probe.style.fontSize=scale+'em';
    probe.textContent=value+(value.endsWith('\n')?'\u200b':'');
    return probe.offsetHeight<=parseFloat(getComputedStyle(probe).lineHeight)*2+.5;
  }
  function fitExisting(){
    // A previously valid draft can become wider after an icon or size change.
    // Keep the draft intact and within its two reserved lines.
    for(let i=0;i<2;i++){
      const value=content()[i];
      let scale=1;
      while(scale>.7&&!fits(value,i,scale))scale-=.025;
      panel.style.setProperty(i?'--ds-desc-scale':'--ds-text-scale',scale+'em');
    }
    probe.textContent='';
  }
  function restore(group){
    $('.ds-alert',group).hidden=false;
    const undo=$('.ds-restore',group);
    if(undo)undo.hidden=true;
    notice($('.ds-result',group));
  }
  function render(){
    panel.dataset.tone=state.style;
    panel.dataset.size=state.size;
    fields[1].disabled=state.size!=='lg';
    fields.forEach((field,index)=>{
      if(field.value!==content()[index])field.value=content()[index];
    });
    const locked=state.style==='warning'||state.style==='error';
    if(locked)state.close=false;
    for(const btn of switches){
      btn.disabled=btn.dataset.prop==='close'&&locked;
      btn.setAttribute('aria-checked',state[btn.dataset.prop]);
    }
    for(const btn of pickers){
      const value=state[btn.dataset.prop];
      $('span',btn).textContent=value;
      for(const option of btn.nextElementSibling.children){
        option.setAttribute('aria-selected',option.dataset.value===value);
      }
    }
    const [text,description,action]=content();
    for(const group of examples){
      restore(group);
      const leading=$('.ds-leading',group);
      leading.hidden=!state.left;
      $('use',leading).setAttribute('href',systemIconHref(state.style));
      const close=$('.ds-close',group);
      if(close)close.hidden=!state.close;
      $('.ds-message',group).textContent=text;
      const sub=$('.ds-description',group);
      sub.hidden=state.size!=='lg'||!description;
      sub.textContent=description;
    }
    $('.ds-action span',panel).textContent=action;
    notice(limit);
    fitExisting();
  }

  let open=null;
  function hideList(){
    if(!open)return;
    open.setAttribute('aria-expanded','false');
    open.removeAttribute('aria-activedescendant');
    open.nextElementSibling.hidden=true;
    open=null;
  }
  function highlight(option){
    for(const el of open.nextElementSibling.children)el.classList.toggle('ds-current',el===option);
    open.setAttribute('aria-activedescendant',option.id);
  }
  function showList(btn){
    hideList();
    open=btn;
    btn.setAttribute('aria-expanded','true');
    const options=btn.nextElementSibling;
    options.hidden=false;
    highlight($('[aria-selected=true]',options));
  }
  function choose(option){
    const btn=open;
    state[btn.dataset.prop]=option.dataset.value;
    hideList();
    render();
    btn.focus({preventScroll:true});
  }
  for(const btn of pickers){
    const list=btn.nextElementSibling;
    btn.addEventListener('click',()=>open===btn?hideList():showList(btn),{signal});
    // Touch browsers dispatch a compatibility mousedown before click. Keep
    // focus on the combobox so the page can't close its menu mid-selection.
    list.addEventListener('mousedown',e=>e.preventDefault(),{signal});
    list.addEventListener('pointermove',e=>{
      const option=e.target.closest('[role=option]');
      if(open===btn&&option&&e.pointerType!=='touch')highlight(option);
    },{signal});
    list.addEventListener('click',e=>{
      const option=e.target.closest('[role=option]');
      if(open===btn&&option)choose(option);
    },{signal});
    btn.addEventListener('keydown',e=>{
      if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
      const key=e.key;
      if(key==='Tab'){hideList();return}
      if(!['Enter',' ','ArrowUp','ArrowDown','Home','End'].includes(key))return;
      e.preventDefault();
      if(key==='Enter'||key===' '){
        if(!open)showList(btn);
        else choose($('.ds-current',list));
        return;
      }
      if(!open)showList(btn);
      const items=Array.from(list.children);
      const next=items.indexOf($('.ds-current',list))+(key==='ArrowDown'?1:-1);
      highlight(items[key==='Home'?0:key==='End'?items.length-1:clip(next,0,items.length-1)]);
    },{signal});
  }
  function outside(e){
    if(open&&!open.parentElement.contains(e.target))hideList();
  }
  document.addEventListener('pointerdown',outside,{signal});
  document.addEventListener('focusin',outside,{signal});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open&&!e.isComposing){
      const trigger=open;
      e.preventDefault();hideList();trigger.focus({preventScroll:true});
    }
  },{signal});
  for(const toggle of switches)toggle.addEventListener('click',()=>{
    const prop=toggle.dataset.prop;
    state[prop]=!state[prop];
    render();
  },{signal});

  fields.forEach((field,index)=>{
    let composing=false;
    function update(){
      if(index<2&&!fits(field.value,index)){
        field.value=content()[index];
        probe.textContent='';
        notice(limit,['最多两行，已保留上次输入。','Two lines maximum. Your previous text was kept.']);
        return;
      }
      if(content()[index]===field.value)return;
      content()[index]=field.value;
      render();
    }
    field.addEventListener('compositionstart',()=>{composing=true},{signal});
    field.addEventListener('compositionend',()=>{composing=false;update()},{signal});
    field.addEventListener('input',e=>{if(!composing&&!e.isComposing)update()},{signal});
  });
  for(const group of examples){
    const result=$('.ds-result',group);
    const isLink=group.dataset.example==='link';
    const action=$(isLink?'.ds-alert':'.ds-action',group);
    if(action)action.addEventListener('click',()=>notice(result,isLink?
      ['整条提示可点','The whole alert is clickable']:['仅文字按钮可点','Only the text button is clickable']),{signal});
    if(isLink)continue;
    const undo=$('.ds-restore',group),close=$('.ds-close',group);
    close.addEventListener('click',e=>{
      $('.ds-alert',group).hidden=true;
      notice(result);
      undo.hidden=false;
      if(!e.detail)undo.focus({preventScroll:true});
    },{signal});
    undo.addEventListener('click',e=>{
      restore(group);
      if(!e.detail)close.focus({preventScroll:true});
      fitExisting();
    },{signal});
  }
  labels();
  render();
  installAlertTip(panel,signal);
  addEventListener('portfolio:language',labels,{signal});
  const resize=new ResizeObserver(fitExisting);
  resize.observe($('.ds-examples',panel));
  document.fonts.ready.then(()=>{if(!signal.aborted)fitExisting()});
  signal.addEventListener('abort',()=>{
    resize.disconnect();
    for(const timer of timers.values())clearTimeout(timer);
  },{once:true});
}
