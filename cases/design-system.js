'use strict';
// Project copy stays live in both languages. App screens and component examples
// retain their English product text and annotations from the source file.
// External <use> references are blocked on file: URLs. Keep this sprite
// in the lazy design-system bundle and mount it once per document.
function mountSystemIcons(){
  if(document.getElementById('yf-ds-symbols'))return;
  document.body.insertAdjacentHTML('beforeend',`<svg class="symbols" id="yf-ds-symbols" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <symbol id="yf-ds-instance" viewBox="0 0 16 16"><g fill="#bc8aff" color="#bc8aff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M8 0.5L15.5 8L8 15.5L0.5 8L8 0.5ZM8 2.5L2.5 8L8 13.5L13.5 8L8 2.5Z"/></g></symbol>
    <symbol id="yf-ds-collection" viewBox="0 0 14 14"><path fill="#bc8aff" d="M7 0L10.0625 3.0625L7 6.125L3.9375 3.0625ZM3.0625 3.9375L6.125 7L3.0625 10.0625L0 7ZM10.9375 3.9375L14 7L10.9375 10.0625L7.875 7ZM7 7.875L10.0625 10.9375L7 14L3.9375 10.9375Z"/></symbol>
    <symbol id="yf-ds-tip" viewBox="0 0 14 7"><g fill="currentColor"><path  fill-rule="nonzero" clip-rule="nonzero" d="M0 0L14 0L8.4 5.6C7.6 6.4 6.4 6.4 5.6 5.6L0 0Z"/></g></symbol>
    <symbol id="yf-ds-dismiss" viewBox="0 0 16 16"><g fill="#000000" color="#000000"><path  fill-rule="nonzero" clip-rule="nonzero" d="M12.72087 4.03375L8.75407 8.00054L12.72087 11.96734L11.96696 12.72125L8.00016 8.75445L4.03337 12.72125L3.27946 11.96734L7.24561 7.99989L3.27881 4.03309L4.03271 3.27919L7.99951 7.24599L11.96696 3.27919L12.72087 4.03375Z"/></g></symbol>
    <symbol id="yf-ds-chevron" viewBox="0 0 16 16"><g fill="#ededed" color="#ededed"><path  fill-rule="nonzero" clip-rule="nonzero" d="M3.5 6.5L4.5 5.5L8 9L11.5 5.5L12.5 6.5L8 11L3.5 6.5Z"/></g></symbol>
    <symbol id="yf-ds-action" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.79583 9.99923L7.08333 6.28673L8.14383 5.22623L12.91683 9.99923L8.14383 14.77223L7.08333 13.71174L10.79583 9.99923Z"/></g></g></symbol>
    <symbol id="yf-ds-arrow" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M17.4625 9.99923L13.75 13.71174L14.8105 14.77223L19.5835 9.99923L14.8105 5.22623L13.75 6.28673L17.4625 9.99923Z"/></g></g></symbol>
    <symbol id="yf-ds-rule" viewBox="0 0 17 17"><g fill="#eeeef0" color="#eeeef0"><path  fill-rule="nonzero" clip-rule="nonzero" d="M0 8.5C0 3.80558 3.80558 0 8.5 0L8.5 0C13.19442 0 17 3.80558 17 8.5L17 8.5C17 13.19442 13.19442 17 8.5 17L8.5 17C3.80558 17 0 13.19442 0 8.5L0 8.5Z"/></g><g transform="matrix(1 0 0 1 2 2)"><g transform="matrix(1 0 0 1 0 0)"><g fill="#1a1a1e" color="#1a1a1e"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.3357 3.27742L7.11268 6.50044L10.3357 9.72346L9.72316 10.33601L6.50013 7.11299L3.27711 10.33601L2.66456 9.72346L5.88706 6.49991L2.66403 3.27689L3.27658 2.66434L6.49961 5.88736L9.72316 2.66434L10.3357 3.27742Z"/></g></g></g></symbol>
    <symbol id="yf-ds-neutral" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10 17.5C5.85775 17.5 2.5 14.14225 2.5 10C2.5 5.85775 5.85775 2.5 10 2.5C14.14225 2.5 17.5 5.85775 17.5 10C17.5 14.14225 14.14225 17.5 10 17.5Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#000000" color="#000000"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.25 9.25L9.25 13.75L10.75 13.75L10.75 9.25L9.25 9.25ZM9.25 6.25L9.25 7.75L10.75 7.75L10.75 6.25L9.25 6.25Z"/></g></g></symbol>
    <symbol id="yf-ds-warning" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#ec9a00" color="#ec9a00"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10 17.5C5.85775 17.5 2.5 14.14225 2.5 10C2.5 5.85775 5.85775 2.5 10 2.5C14.14225 2.5 17.5 5.85775 17.5 10C17.5 14.14225 14.14225 17.5 10 17.5Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.25 12.25L9.25 13.75L10.75 13.75L10.75 12.25L9.25 12.25ZM9.25 6.25L9.25 10.75L10.75 10.75L10.75 6.25L9.25 6.25Z"/></g></g></symbol>
    <symbol id="yf-ds-error" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#e2003f" color="#e2003f"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10 17.5C5.85775 17.5 2.5 14.14225 2.5 10C2.5 5.85775 5.85775 2.5 10 2.5C14.14225 2.5 17.5 5.85775 17.5 10C17.5 14.14225 14.14225 17.5 10 17.5Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.25008 12.25L9.25008 13.75L10.75008 13.75L10.75008 12.25L9.25008 12.25ZM9.25008 6.25L9.25008 10.75L10.75008 10.75L10.75008 6.25L9.25008 6.25Z"/></g></g></symbol>
    <symbol id="yf-ds-info" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#2e90fa" color="#2e90fa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10 17.5C5.85775 17.5 2.5 14.14225 2.5 10C2.5 5.85775 5.85775 2.5 10 2.5C14.14225 2.5 17.5 5.85775 17.5 10C17.5 14.14225 14.14225 17.5 10 17.5Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.25008 9.25L9.25008 13.75L10.75008 13.75L10.75008 9.25L9.25008 9.25ZM9.25008 6.25L9.25008 7.75L10.75008 7.75L10.75008 6.25L9.25008 6.25Z"/></g></g></symbol>
    <symbol id="yf-ds-success" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#00a108" color="#00a108"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10 17.5C5.85775 17.5 2.5 14.14225 2.5 10C2.5 5.85775 5.85775 2.5 10 2.5C14.14225 2.5 17.5 5.85775 17.5 10C17.5 14.14225 14.14225 17.5 10 17.5Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.2523 13.4342L14.5548 8.13095L13.4943 7.07045L9.2523 11.3132L7.13055 9.19145L6.07005 10.25195L9.2523 13.4342Z"/></g></g></symbol>
    <symbol id="yf-ds-neutral-key" viewBox="0 0 21 21"><g transform="matrix(1 0 0 1 0 0)"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.5 18.375C6.15064 18.375 2.625 14.84936 2.625 10.5C2.625 6.15064 6.15064 2.625 10.5 2.625C14.84936 2.625 18.375 6.15064 18.375 10.5C18.375 14.84936 14.84936 18.375 10.5 18.375Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#000000" color="#000000"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.7125 9.7125L9.7125 14.4375L11.2875 14.4375L11.2875 9.7125L9.7125 9.7125ZM9.7125 6.5625L9.7125 8.1375L11.2875 8.1375L11.2875 6.5625L9.7125 6.5625Z"/></g></g></symbol>
    <symbol id="yf-ds-warning-key" viewBox="0 0 21 21"><g transform="matrix(1 0 0 1 0 0)"><g fill="#ec9a00" color="#ec9a00"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.5 18.375C6.15064 18.375 2.625 14.84936 2.625 10.5C2.625 6.15064 6.15064 2.625 10.5 2.625C14.84936 2.625 18.375 6.15064 18.375 10.5C18.375 14.84936 14.84936 18.375 10.5 18.375Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.7125 12.8625L9.7125 14.4375L11.2875 14.4375L11.2875 12.8625L9.7125 12.8625ZM9.7125 6.5625L9.7125 11.2875L11.2875 11.2875L11.2875 6.5625L9.7125 6.5625Z"/></g></g></symbol>
    <symbol id="yf-ds-error-key" viewBox="0 0 21 21"><g transform="matrix(1 0 0 1 0 0)"><g fill="#e2003f" color="#e2003f"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.5 18.375C6.15064 18.375 2.625 14.84936 2.625 10.5C2.625 6.15064 6.15064 2.625 10.5 2.625C14.84936 2.625 18.375 6.15064 18.375 10.5C18.375 14.84936 14.84936 18.375 10.5 18.375Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.71259 12.8625L9.71259 14.4375L11.28759 14.4375L11.28759 12.8625L9.71259 12.8625ZM9.71259 6.5625L9.71259 11.2875L11.28759 11.2875L11.28759 6.5625L9.71259 6.5625Z"/></g></g></symbol>
    <symbol id="yf-ds-info-key" viewBox="0 0 21 21"><g transform="matrix(1 0 0 1 0 0)"><g fill="#2e90fa" color="#2e90fa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.5 18.375C6.15064 18.375 2.625 14.84936 2.625 10.5C2.625 6.15064 6.15064 2.625 10.5 2.625C14.84936 2.625 18.375 6.15064 18.375 10.5C18.375 14.84936 14.84936 18.375 10.5 18.375Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.71259 9.7125L9.71259 14.4375L11.28759 14.4375L11.28759 9.7125L9.71259 9.7125ZM9.71259 6.5625L9.71259 8.1375L11.28759 8.1375L11.28759 6.5625L9.71259 6.5625Z"/></g></g></symbol>
    <symbol id="yf-ds-success-key" viewBox="0 0 21 21"><g transform="matrix(1 0 0 1 0 0)"><g fill="#00a108" color="#00a108"><path  fill-rule="nonzero" clip-rule="nonzero" d="M10.5 18.375C6.15064 18.375 2.625 14.84936 2.625 10.5C2.625 6.15064 6.15064 2.625 10.5 2.625C14.84936 2.625 18.375 6.15064 18.375 10.5C18.375 14.84936 14.84936 18.375 10.5 18.375Z"/></g></g><g transform="matrix(1 0 0 1 0 0)"><g fill="#ffffff" color="#ffffff"><path  fill-rule="nonzero" clip-rule="nonzero" d="M9.71492 14.10591L15.28254 8.5375L14.16901 7.42397L9.71492 11.87886L7.48708 9.65102L6.37355 10.76455L9.71492 14.10591Z"/></g></g></symbol>
    <symbol id="yf-ds-close" viewBox="0 0 20 20"><g transform="matrix(1 0 0 1 0 0)"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M15.90108 5.04218L10.94258 10.00067L15.90108 14.95917L14.9587 15.90156L10.0002 10.94306L5.04171 15.90156L4.09932 14.95917L9.05701 9.99987L4.09851 5.04137L5.04089 4.09898L9.99939 9.05748L14.9587 4.09898L15.90108 5.04218Z"/></g></g></symbol>
    <symbol id="yf-ds-check" viewBox="0 0 16 16"><g fill="#fafafa" color="#fafafa"><path  fill-rule="nonzero" clip-rule="nonzero" d="M2.47 8.53C1.76 7.82 2.82 6.76 3.53 7.47L6 9.94L12.47 3.47C13.18 2.76 14.24 3.82 13.53 4.53L6.53 11.53C6.24 11.82 5.76 11.82 5.47 11.53L2.47 8.53Z"/></g></symbol>
  </svg>`);
}
const systemIconHref=name=>'#yf-ds-'+name;
function systemIcon(name,size=16,height=size){
  return `<svg aria-hidden="true" width="${size}" height="${height}" focusable="false"><use href="${systemIconHref(name)}"/></svg>`;
}

function designSystemContent(item,{pair,reveal,heading,flowLink,picture,attr}){
  mountSystemIcons();
  const layouts=[
    ['布局一','单行文字＋右侧按钮','Single line, button on the right',1],
    ['布局二','多行文字＋右侧按钮','Multiple lines, button on the right',2],
    ['布局三','单行文字＋按钮和箭头','Single line, button and arrow',1],
    ['布局四','单行或双行文字＋右侧箭头','One or two lines, arrow on the right',2],
    ['布局五','多行文字，无操作','Multiple lines, no action',3],
    ['布局六','单行文字＋操作和关闭','Single line, action and close',1],
    ['布局七','多行文字＋操作和关闭','Multiple lines, action and close',1]
  ];
  const issues=[
    [
      ['右侧按钮挤占正文空间','A button on the right leaves less room for text'],
      ['短提示和按钮可以并排放。审核提示较长，右侧的「Check status」\n挤占了正文空间，换成其他语言时更容易折行。',
       'A short notice fits next to a button. In the longer review notice, “Check status” leaves little room for the message, especially in translation.']
    ],[
      ['该点按钮，还是点整条提示？','Tap the button or the whole alert?'],
      ['办卡提示同时出现「Apply now」和箭头，审核提示却只有箭头。\n用户很难判断哪里可以点。',
       'The card application prompt shows both “Apply now” and an arrow. The review notice shows just an arrow. It’s hard to tell where to tap.']
    ],[
      ['操作和关闭靠得太近','The action and close buttons are too close'],
      ['「Enable now」紧挨着关闭按钮，容易误触。\n地址验证页把「Upgrade now」放在正文下方，两个操作更容易区分。',
       '“Enable now” sits next to the close button, making it easy to tap the wrong one. On the address verification screen, “Upgrade now” sits below the message, clearly separating the two actions.']
    ],[
      ['同一风险，警示程度不一致','The same risk gets different levels of emphasis'],
      ['更换手机号后，提现可能受限 48 小时。同一句提示，一处用灰色表示说明，另一处用黄色表示警告。',
       'Withdrawals may be restricted for 48 hours after a phone number change. One screen shows this as a grey notice, another as a yellow warning.']
    ]
  ];
  const meanings=[
    ['neutral',['灰色','Grey'],['普通说明','General information'],['补充背景或使用规则，无需立即处理。','Provide context or explain a rule that requires no immediate action.'],'Your funds password is different from your sign-in password.'],
    ['warning',['黄色','Yellow'],['风险提醒','Warning'],['继续操作可能带来风险，需要提前告知。','Warn users of a risk before they proceed.'],'The wrong network may cause loss of funds.'],
    ['error',['红色','Red'],['错误或受限','Error or restriction'],['用户操作失败，或当前功能受限。','An action failed or a feature is restricted.'],'Trading is disabled for this account.'],
    ['info',['蓝色','Blue'],['状态通知','Status update'],['告知当前进度或下一步要做的事。','Show progress or explain what to do next.'],'Your withdrawal account is under review.'],
    ['success',['绿色','Green'],['操作成功','Success'],['操作成功后，需要在当前页面保留结果。','Keep the result visible on the page after a successful action.'],'Your identity has been verified.']
  ];
  const rules=[
    [['只读','Read only'],['用户只需看懂提示，没有下一步操作。','Users only need to read the message. No action is required.'],['选择网络时，提醒用户选错网络可能导致资产丢失。','When users select a network, warn them that choosing the wrong one could lead to a loss of funds.']],
    [['文字按钮','Button'],['需要指明下一步操作时，把按钮放在正文下方。只有按钮可点击。','To specify the next step, place a text button below the message. Only the button is clickable.'],['出金超限，点击「Verify」提高限额。','When a withdrawal exceeds the limit, tap “Verify” to increase it.']],
    [['整条跳转','Link'],['从提示内容就能看出去向时，整条提示都可点击，右侧只留箭头。','When the message makes the destination clear, make the whole alert clickable and show just an arrow on the right.'],['点击内转额度提示，进入身份认证。','Tap the internal transfer limit notice to open identity verification.']]
  ];
  // Preview IDs follow the original exports. Keep both sizes under one label.
  const components=[
    ['Amount Input',[1,552,759.17737]],
    ['Account Selector',[2,232,101.82544]],
    ['Method Selector',[3,232,258.03491]],
    ['List Clickable-small',[6,232,286.31042]],
    ['List Menu Group',[7,232,242.18015]],
    ['Dropdown Chip',[4,108,203.29411,40],[8,108,228.70589,48]],
    ['Clickable',[5,107.04425,152.92035,40],[9,108.95575,172.0354,48]]
  ];
  function step(number,title,body){
    return `<header class="ds-step" ${reveal()}>
        <div lang="en">Step 0${number}</div><h3>${pair(title)}</h3>${body?`<p>${pair(body)}</p>`:''}
      </header>`;
  }
  function sub(id,title,body){
    return `<header class="ds-sub" ${reveal()}><h4 id="ds-${id}">${pair(title)}</h4><p>${pair(body)}</p></header>`;
  }
  function phone(n){
    return `<button ${attr} data-kind="phone" data-index="${n-1}">
        <span class="ds-screen ${n>11?'ds-framed':''}">${picture(n)}</span>
      </button>`;
  }
  function audit(){
    let n=0;
    return layouts.map(([label,description,eng,count],i)=>`<section class="ds-layout">
        <h4>${pair([label,'Layout '+(i+1)])}</h4><div>${pair([description,eng])}</div>
        <div class="ds-samples" style="--phones:${count}">${Array.from({length:count},()=>phone(++n)).join('')}</div>
      </section>`).join('');
  }
  function table(id,columns,rows){
    return `<table class="ds-table ds-${id}" aria-labelledby="ds-${id}">
       <thead><tr>${columns.map(v=>`<th scope="col">${pair(v)}</th>`).join('')}</tr></thead>
       <tbody>${rows.map(([name,...rest])=>`<tr><th scope="row">${name}</th>${rest.map((text,i)=>
         `<td><span class="ds-key" aria-hidden="true">${pair(columns[i+1])}</span>${text}</td>`).join('')}</tr>`).join('')}</tbody>
     </table>`;
  }
  function component(n){
    const [name,...variants]=components[n-1];
    const widths=variants.map(([,w])=>`minmax(0,${w}fr)`).join(' ');
    return `<figure class="ds-component" ${reveal()}>
      <figcaption lang="en">${systemIcon('collection',14)}${name}</figcaption>
      <div class="ds-variants" style="grid-template-columns:${widths}">
        ${variants.map(([id,w,h,size])=>`<button ${attr} data-kind="component" data-component="${name}${size?'-'+size:''}">
          <span class="ds-art" style="aspect-ratio:${w}/${h}">${picture('other-'+id,{vector:true})}</span>
        </button>`).join('')}
      </div>
    </figure>`;
  }

  return `<section class="study-width ds-block ds-first" data-chapter="audit">
    ${heading(['组件设计流程\n以 Alert 组件为例','Designing a component\nThe Alert example'])}
    ${step(1,['梳理现状','Reviewing existing alerts'],
      ['我收集了各业务线的 20 张设计稿，按内容和操作方式梳理后发现，光是 Alert 就有 7 种布局。',
       'I reviewed 20 designs from different product teams. Grouping alerts by content and interaction revealed seven layouts for this component alone.'])}
    <div class="ds-audit" data-gallery ${reveal(100)}>${audit()}</div>
  </section>
  <section class="study-width ds-block" data-chapter="issues">
    ${step(2,['提炼核心问题','Identifying the main problems'])}
    <div class="ds-issues">${issues.map(([title,body],i)=>`<article ${reveal((i%2)*75)}>
       <div>${picture('issue-'+(i+1),{previewOnly:true})}</div>
       <h4>${pair(title)}</h4><p>${pair(body)}</p>
     </article>`).join('')}</div>
  </section>
  <section class="study-width ds-block" data-chapter="system">
    ${step(3,['搭建组件并制定规范','Building the component and defining the rules'])}
    <section data-chapter="demo">
      ${sub('abstract',['组件抽象','A reusable component'],
        ['将 7 种布局归为 3 类交互，按语义和尺寸划分变体，通过可配置的文案属性实现业务解耦。',
         'I grouped the seven layouts into three interaction patterns, with variants for meaning and size. Editable text lets teams adapt the component to different products.'])}
      ${alertMarkup(pair)}
    </section>
    <section data-chapter="meaning">
      ${sub('meaning',['语义','Meaning'],['定义 5 种提示语义，统一对应的颜色和图标。','Each of the five alert meanings has a consistent colour and icon.'])}
      ${table('meaning',[['颜色','Colour'],['含义','Meaning'],['使用场景','When to use it'],['提示示例','Example alert']],
        meanings.map(([type,hue,name,use,example])=>[
          `<span class="ds-swatch" data-tone="${type}">${systemIcon(type+'-key',21)}${pair(hue)}</span>`,
          pair(name),pair(use),`<span lang="en">${example}</span>`]))}
    </section>
    <section data-chapter="rules">
      ${sub('rules',['使用规范','Usage guidelines'],
        ['明确各交互类型的适用场景、点击范围及关闭条件。','Choose an interaction pattern, define the tap target and decide whether the alert can be dismissed.'])}
      ${table('rules',[['交互类型','Interaction'],['如何选择','How to choose'],['应用示例','Example']],rules.map(row=>row.map(v=>pair(v))))}
      <div class="ds-note">
        <h4>${systemIcon('rule',17)}${pair(['关闭按钮','Close button'])}</h4>
        <p>${pair(['只有可以稍后处理的提醒才允许关闭。关闭按钮放在右上角，与正文下方的操作分开。整条跳转的提示和未解除的风险、错误都不能关闭。',
          'Only alerts that users can act on later can be dismissed. Put the close button in the top right, away from the action below the message. Alerts that act as links and unresolved warnings or errors cannot be dismissed.'])}</p>
      </div>
    </section>
  </section>
  <section class="study-width ds-block" data-chapter="validation">
    ${step(4,['场景验证','Validating the alerts in context'],
      ['我和各业务线设计师在实际页面中核对提示内容、点击范围和关闭方式，确认仅需配置属性即可覆盖现有场景。Alert 已通过评审并纳入设计系统。',
       'Designers from each product team and I checked the messages, tap targets and dismissal behaviour on real screens. Configuring the properties covered every existing case. Alert passed review and became part of the design system.'])}
    <div class="ds-scenes" data-gallery ${reveal(110)}>${[12,13,14,15].map(phone).join('')}</div>
  </section>
  <section class="study-width ds-block ds-library" data-chapter="components">
    <div class="ds-library-title">
      <h3 ${reveal()}>${pair(['更多组件','More components'])}</h3>${flowLink()}
    </div>
    <div class="ds-library-grid" data-gallery>
      ${component(1)}
      <div class="ds-library-col">${component(2)}${component(3)}${component(4)}</div>
      <div class="ds-library-col">${component(5)}${component(6)}${component(7)}</div>
    </div>
  </section>`;
}
