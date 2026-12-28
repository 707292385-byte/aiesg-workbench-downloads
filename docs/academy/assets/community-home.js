'use strict';
// Shared homepage for the standalone site and HaloWork's embedded community.
window.HaloCommunityHome = function({embedded, standards, projectTools, pageHref, reportPageHref, escapeHtml: esc, cardPublisher, readNews}) {
  const el = id => document.getElementById(id);
  const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const button = (id, style, html, title) =>
    '<button class="'+style+'" data-item="'+esc(id)+'" title="'+esc(title)+'">'+html+'</button>';
  function link(url, label) {
    if (!url) return '';
    const external = /^https:\/\//i.test(url);
    if (!external && !/^[a-z-]+\.html(?:\?|$)/.test(url)) return '';
    const extra = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return '<a href="'+esc(url)+'"'+extra+'>'+esc(label)+icon(external?'up':'chev')+'</a>';
  }
  const names = {
    msci:['MSCI','ESG 评级方法论'], csa:['S&P Global','CSA 可持续评估'],
    ecovadis:['EcoVadis','可持续评级方法学'], guozheng:['国证 ESG','评价体系与指标'],
    gri:['GRI','可持续发展报告标准'], ifrs:['ISSB','IFRS S1 和 S2 准则'],
    sasb:['SASB','行业可持续会计标准'], ashare:['A 股','可持续发展报告指引']
  };
  const aiTitles = {
    'esg-research':'用智能体完成一份可溯源的 ESG 调研报告',
    prompt:'写提示词，如何说清目标、材料和要求？', 'feishu-setup':'连接飞书，让智能体帮你创建应用',
    codex:'用 Codex 处理项目文件与代码', ima:'用腾讯 ima 整理个人知识库', context:'上下文如何影响 AI 的回答？'
  };
  const tools = {reports:['报告下载',0],materiality:['重要性评估',2],todo:['待办清单',3],research:['企业调研',4]};
  const topics = [['方法与知识','全部知识'],['资讯与动态','全部资讯'],['方法与工具','全部工具'],
    ['AI 入门与实践','全部文章'],['优秀案例','全部案例'],['交流活动','全部活动']];
  const showcase = window.HaloShowcase || {cases:[],events:[]};
  const articles = window.AIPracticeData?.articles || [];
  const articleOrder = Object.keys(aiTitles);
  const priority = article => articleOrder.includes(article.id) ? articleOrder.indexOf(article.id) : articleOrder.length;
  const orgAliases = {'中国上市公司协会':'中上协','上海证券交易所':'上交所'};
  const groups = [
    standards.map(x=>({...x,kind:x.type,text:x.summary||x.detail,keywords:names[x.id]?.join(' '),url:pageHref('standard.html',{id:x.id})})),
    [],
    projectTools.map(x=>({...x,kind:x.status,keywords:tools[x.key]?.[0],text:x.description})),
    articles.filter(x=>x.id).sort((a,b)=>priority(a)-priority(b))
      .map(x=>({title:x.title,id:x.id,kind:x.kind,text:x.summary,keywords:aiTitles[x.id],url:pageHref('ai.html',{id:x.id})})),
    showcase.cases.map(x=>({...x,keywords:['优秀披露案例库',x.publisher,orgAliases[x.publisher],x.pillar,x.topic,x.short,x.number&&('案例'+x.number)].join(' '),url:x.url+'#page='+x.page})),
    showcase.events.map(x=>({...x,keywords:'行业交流 '+(orgAliases[x.host]||'')}))
  ];
  const modal=el('panel'), list=el('body'), terms=el('terms'), foot=el('foot');
  let screen='', parent=null, origin=null, research=false, loadState='loading';
  const color = {'研究洞察':'#4167ac','国内政策':'#11765f','国际监管':'#9c5321','国际标准':'#674ba5','供应链ESG':'#35628f'};
  const newsTime = x=>x.date?.slice(5,10).replace('-','/')||'';
  const shorter = s=>s.split(/[：，。]/u)[0];
  const newsItem = (x,insight)=>({
    title:x.title,kind:insight?'研究洞察':x.category||'资讯', insight,
    text:x.summary||x.content?.find(b=>b.type==='lead')?.text||'', source:cardPublisher(x), date:x.date||'',
    url:insight?x.url:pageHref('observation.html',{id:x.id}),keywords:x.category,
    headline:x.shortTitle||window.HaloHeadlines?.[x.id]?.[0]||x.title,
    compact:x.compactTitle||window.HaloHeadlines?.[x.id]?.[1]
  });
  function newsMessage(){
    if(loadState==='error')return '<p class="load">资讯暂时无法读取 <button data-retry>重新加载</button></p>';
    return '<p class="load">'+(loadState==='loading'?'正在读取资讯…':'暂无相关资讯')+'</p>';
  }
  async function refreshNews() {
    loadState='loading';
    updateNews();
    try{
      const {observations,insights}=await readNews();
      groups[1]=observations.filter(x=>x.id).map(x=>newsItem(x,false))
        .concat(insights.map(x=>newsItem(x,true)))
        .sort((x,y)=>y.date.localeCompare(x.date));
      loadState='ready';
    }catch(error){
      loadState='error';
      console.warn('无法读取社区资讯',error);
    }
    updateNews();
  }
  function updateNews(){
    const rows=[];
    for(const [i,x] of groups[1].entries()){
      if(research&&!x.insight)continue;
      const short=x.compact||shorter(x.headline);
      const html='<span class="kind" style="--ink:'+(color[x.kind]||'#536278')+'">'+esc(x.kind)+'</span>'+
        '<span class="headline"><span class="wide">'+esc(x.headline)+'</span><span class="short">'+esc(short.length>=9?short:x.headline)+'</span></span>'+
        '<time datetime="'+esc(x.date)+'">'+esc(newsTime(x))+'</time>';
      rows.push(button('1-'+i,'row',html,x.title));
      if(rows.length===5)break;
    }
    el('headlines').innerHTML=rows.join('')||newsMessage();
    if(modal.open && (screen==='find'||screen==='1'))renderList(screen);
  }
  function covers(mode){
    const ids=mode?['gri','ifrs','sasb','ashare']:['msci','csa','ecovadis','guozheng'];
    el('covers').innerHTML=ids.map((id,index)=>{
      const i=groups[0].findIndex(x=>x.id===id);
      if(i<0)return '';
      const [title,desc]=names[id];
      return button('0-'+i,'cover c'+index,coverArt(index)+'<strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span>',groups[0][i].title);
    }).join('');
  }
  function featured(){
    covers(0);
    el('toolset').innerHTML=Object.entries(tools).map(([key,[name,picture]])=>{
      const i=groups[2].findIndex(x=>x.key===key);
      return i<0?'':button('2-'+i,'',tool(picture)+'<span>'+esc(name)+'</span>',groups[2][i].title);
    }).join('');
    el('lessons').innerHTML=groups[3].slice(0,3).map((x,i)=>button('3-'+i,'lesson',
      '<span>'+esc(aiTitles[x.id]||x.title)+'</span>'+icon('chev'),x.title)).join('');
    function entry(id,art,title,meta){
      return button(id,'entry',art+'<span class="summary"><b>'+esc(title)+'</b><small>'+esc(meta)+'</small></span>',title);
    }
    el('examples').innerHTML=groups[4].map((x,i)=>({x,i})).sort((a,b)=>Number(!!b.x.featured)-Number(!!a.x.featured))
      .slice(0,4).map(({x,i},position)=>entry('4-'+i,booklet(position),x.short||x.title,x.company+' · '+(x.topic||x.kind))).join('');
    el('events').innerHTML=groups[5].map((x,i)=>({x,i})).sort((a,b)=>Number(!!b.x.featured)-Number(!!a.x.featured))
      .slice(0,2).map(({x,i})=>entry('5-'+i,skyline(x.city==='深圳'),x.short||x.title,
        (x.reviewDate?'发布于 ':'')+x.date.replaceAll('-','.')+' · '+x.city+' · '+x.kind)).join('');
    for(const index of [4,5]){
      document.querySelector('.more[data-panel="'+index+'"]').hidden=!groups[index].length;
    }
    for(const [id,label] of [['lessons','文章'],['examples','案例'],['events','活动']]){
      if(!el(id).childElementCount)el(id).innerHTML='<p class="load">暂无'+label+'</p>';
    }
  }
  const dateLabel=x=>(x.reviewDate?'回顾发布于 ':'')+x.date;
  function metadata(g,x){
    if(g===1)return [x.kind,x.date].filter(Boolean).join(' · ');
    if(g===4)return x.company+' · '+x.kind;
    if(g===5)return x.city+' · '+dateLabel(x);
    return x.kind;
  }
  function result(g,x,i){
    return button(g+'-'+i,'result','<span><small>'+esc(metadata(g,x))+'</small><b>'+esc(x.title)+'</b></span>'+icon('chev'),x.title);
  }
  function actions(g,x){
    if(g===2){
      const url=x.key==='reports'?reportPageHref():x.tool&&pageHref(x.tool);
      return link(url,x.key==='reports'?'查询与下载报告':'打开评估工具')+
        (x.key==='reports'?'<button data-open-report-download>下载便携版</button>':'')+
        link(x.help,'访问 HaloWork')+link(x.download,'下载安装')+link(x.skillDownload,'获取技能')+
        link(x.repo,'查看项目')+link(x.guide,'部署指南')+link(x.skill,'查看调研技能');
    }
    if(g===4){
      if(x.publisher){
        const pages='书页 '+x.printed+' · PDF '+x.page+'–'+x.lastPage;
        return '<div class="source">'+link(x.url,x.report)+'<small>'+esc(orgAliases[x.publisher]||x.publisher)+' · '+esc(x.year)+' · 案例 '+esc(x.number)+' <span class="pages">· '+esc(pages)+'</span></small></div>';
      }
      const title=x.report.includes(x.company.slice(0,2))?x.report:x.company+' '+x.report;
      return '<div class="source">'+link(x.url,title)+'<small>'+esc(x.section)+' · 报告第 '+esc(x.printed)+' 页 · PDF 第 '+esc(x.page)+' 页</small></div>';
    }
    return link(x.url,['阅读方法详情','查看原文','','阅读全文','','查看主办方回顾'][g]);
  }
  function details(g,i){
    const x=groups[g][i];
    let meta=metadata(g,x),extra='';
    if(g===4){
      meta=x.company+' · '+x.industry+' · '+x.kind;
      extra='<h4>'+(x.publisher?'披露参考':'披露亮点')+'</h4><p>'+esc(x.hint)+'</p>';
    }
    if(g===5)meta=x.kind+' · '+dateLabel(x)+' · '+x.city;
    if(x.host||x.source)extra+='<div class="by">'+(x.host?'主办方　':'')+esc(x.host||x.source)+'</div>';
    if(x.features)extra+='<ul>'+x.features.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>';
    el('title').textContent=topics[g][0];
    const body=g===4?x.text.split('\n').map(t=>'<p>'+esc(t)+'</p>').join(''):'<p>'+esc(x.text)+'</p>';
    list.innerHTML='<article><small>'+esc(meta)+'</small><h3>'+esc(x.title)+'</h3>'+body+extra+'</article>';
    foot.innerHTML=actions(g,x);
  }
  const caseTabs=el('case-tabs');
  const caseGroups=['',...new Set(groups[4].map(x=>x.pillar).filter(Boolean))];
  let caseGroup=0;
  const globalPlaceholder=terms.placeholder;
  function renderCaseTabs(){
    caseTabs.innerHTML=caseGroups.map((group,i)=>{
      const count=groups[4].filter(x=>!group||x.pillar===group).length;
      return '<button data-pillar="'+i+'" aria-pressed="'+(i===caseGroup)+'">'+esc(group||'全部')+' '+count+'</button>';
    }).join('');
    caseTabs.hidden=caseGroups.length<2;
  }
  function search(){
    const words=terms.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let html='';
    groups.forEach((group,g)=>{
      if(screen==='4'&&g!==4)return;
      const rows=group.map((x,i)=>{
        if(screen==='4'&&caseGroup&&x.pillar!==caseGroups[caseGroup])return '';
        const match=[topics[g][0],x.kind,x.title,x.headline,x.compact,x.text,x.keywords,x.host,x.company,x.industry,x.report,x.year,x.date,x.city,x.source,x.section,x.hint]
          .join(' ').toLowerCase();
        return words.every(word=>match.includes(word))?result(g,x,i):'';
      }).join('');
      if(rows)html+=(screen==='4'?'':'<h3>'+topics[g][0]+'</h3>')+rows;
    });
    list.innerHTML=html||'<p class="empty">没有匹配的内容，换个关键词试试。</p>';
    list.scrollTop=0;
  }
  function renderList(view){
    if(view==='find'||view==='4'){
      el('title').textContent=view==='4'?topics[4][1]:'搜索社区内容';
      if(view==='4')renderCaseTabs();
      search();
    }else if(view==='menu'){
      el('title').textContent='更多入口';
      list.innerHTML='<div class="menu">'+document.querySelector('nav .author').outerHTML+
        document.querySelector('nav .work').outerHTML+'<button data-contact>联系 Xiao〇'+icon('chev')+'</button></div>';
    }else{
      const g=Number(view);
      el('title').textContent=topics[g][1];
      list.innerHTML=groups[g].map((x,i)=>result(g,x,i)).join('')||
        (g===1?newsMessage():'<p class="empty">暂无内容</p>');
      if(g===0)foot.innerHTML=link(pageHref('index.html'),'进入知识学堂');
      if(g===1)foot.innerHTML=link(pageHref('observations.html'),'更多资讯')+link(pageHref('insights.html'),'研究洞察');
      if(g===3)foot.innerHTML=link(pageHref('ai.html'),'进入 AI 学堂');
    }
  }
  function show(next,restore){
    const item=next.includes('-');
    parent=item&&modal.open?{screen,scroll:list.scrollTop,item:next}:null;
    screen=next;
    el('back').hidden=!parent;
    caseTabs.hidden=true;
    el('query').hidden=next!=='find'&&next!=='4';
    terms.placeholder=next==='4'?'搜索企业、行业或议题':globalPlaceholder;
    terms.setAttribute('aria-label',next==='4'?'搜索优秀案例':'搜索社区内容');
    foot.replaceChildren();
    if(item)details(...next.split('-').map(Number));
    else{
      if(!restore&&(next==='find'||next==='4')){
        terms.value='';
        caseGroup=0;
      }
      renderList(next);
    }
    foot.hidden=!foot.childElementCount;
    if(!modal.open){origin=document.activeElement;modal.showModal()}
    list.scrollTop=restore?.scroll||0;
    const selected=restore&&list.querySelector('[data-item="'+restore.item+'"]');
    (selected || (next==='find'?terms:el('close'))).focus({preventScroll:true});
  }
  function back(){
    if(parent)show(parent.screen,parent);
    else modal.close();
  }
  function toggle(btn,attr,action){
    for(const node of btn.parentElement.children)node.setAttribute('aria-pressed',String(node===btn));
    action(Number(btn.dataset[attr]));
  }
  const contact=el('contact');
  document.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn)return;
    if(btn.dataset.mode!=null)toggle(btn,'mode',covers);
    if(btn.dataset.news!=null)toggle(btn,'news',v=>{research=Boolean(v);updateNews()});
    if(btn.dataset.pillar!=null)toggle(btn,'pillar',i=>{caseGroup=i;search()});
    if(btn.dataset.item)show(btn.dataset.item);
    if(btn.dataset.panel)show(btn.dataset.panel);
    if(btn.id==='find')show('find');
    if(btn.id==='close')modal.close();
    if(btn.id==='back')back();
    if(btn.hasAttribute('data-contact'))contact.showModal();
    if(btn.hasAttribute('data-close-contact'))contact.close();
    if(btn.hasAttribute('data-retry'))refreshNews();
  });
  terms.addEventListener('input',search);
  modal.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.isComposing||event.defaultPrevented)return;
    event.preventDefault();
    if(!event.repeat)back();
  });
  modal.addEventListener('cancel',event=>{event.preventDefault();back()});
  modal.addEventListener('close',()=>{
    if(modal.open)return;
    screen='';
    parent=null;
    origin?.focus({preventScroll:true});
  });
  for(const dialog of [modal,contact]){
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
    });
  }
  document.addEventListener('keydown',event=>{
    if(!document.querySelector('dialog[open]')&&!event.isComposing&&(event.key==='/'||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'))){
      event.preventDefault();
      show('find');
    }
  });
  document.body.classList.toggle('embedded-home', embedded);
  el('co-reports').href=reportPageHref();
  document.querySelector('.author').href=pageHref('profile.html');
  document.querySelector('[data-profile]').href=pageHref('profile.html');
  featured();
  refreshNews();
  function coverArt(j){
   const palette=[['#245dec','#7ab3ff'],['#008978','#40ceb0'],['#da6027','#ffb25b'],['#6651c2','#bc99fe']][j];
   let lines='';
   for(let i=0;i<=32;i++){
    const t=i/32,S=Math.sin,C=Math.cos,pi=Math.PI;
    let shape='';
    if(j===0)shape='<path d="M '+(2+33*t)+' 138 C '+(54+25*t)+' '+(100-99*t)+' '+(122-32*t)+' '+(143-162*t)+' 198 '+(-8+114*t)+'"/>';
    if(j===1)shape='<path d="M '+(8+76*t)+' 143 C '+(92+8*t)+' '+(83-48*t)+' '+(54+22*t)+' '+(5+28*t)+' '+(110+31*t)+' '+(32+82*t)+' Q '+(152+16*t)+' '+(50+92*t)+' 201 '+(-18+80*t)+'"/>';
    if(j===2){
     let a=t*pi*1.05;
     shape='<ellipse cx="'+(125+24*S(a-1.2))+'" cy="'+(91-20*C(a-1.2))+'" rx="'+(58+8*S(a))+'" ry="'+(17+13*S(a))+'" transform="rotate('+(-71+122*t)+' '+(125+24*S(a-1.2))+' '+(91-20*C(a-1.2))+')"/>';
    }
    if(j===3)shape='<path d="M '+(17+15*t)+' 145 L '+(76+65*t)+' '+(74-62*t)+' L '+(114+54*t)+' '+(93-53*t)+' L 194 '+(20+31*t)+'"/>';
    lines+=shape
   }
   return '<svg class="print" aria-hidden="true" viewBox="0 0 174 124" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="ink'+j+'" x1="0" y1="1" x2=".92" y2=".15"><stop stop-color="'+palette[1]+'" stop-opacity=".16"/><stop offset=".46" stop-color="'+palette[0]+'" stop-opacity=".90"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient></defs><g stroke="url(#ink'+j+')" fill="none" stroke-width="'+(j===2?'1.08':'1.21')+'">'+lines+'</g></svg>'
  }
  function tool(i){
   const paint=[['#71b4ff','#326bdf'],[],['#45d3bd','#02947d'],['#a797fb','#7550d7'],['#ffbd69','#ee7820']][i];
   const symbol=[
    '<path fill="url(#tool0)" d="M14 5h17l11 11v25a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6"/><path d="M31 5v8a3 3 0 0 0 3 3h8" fill="#fff" opacity=".65"/><path d="M25 20v14m-6-6 6 6 6-6m-13 11h14" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>','',
    '<rect x="5" y="6" width="40" height="40" rx="11" fill="url(#tool2)"/><path d="M18 14v24m-6-8h26" fill="none" stroke="white" stroke-width="2" opacity=".85"/><circle cx="29.5" cy="20.5" r="5.5" fill="white"/><circle cx="24.5" cy="35" r="2.8" fill="white" opacity=".66"/><circle cx="13.5" cy="24" r="2.4" fill="white" opacity=".72"/>',
    '<rect x="8" y="4" width="34" height="43" rx="9" fill="url(#tool3)"/><rect x="17" y="3" width="16" height="7" rx="3.5" fill="#ded6ff"/><path d="m16 24 6 6 12-13m-17 19h16" stroke="white" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.2" fill="none"/>',
    '<path d="M4 16a6 6 0 0 1 6-6h9l5 5h16q6 0 6 6v16q0 6-6 6H10q-6 0-6-6Z" fill="#f7a435"/><rect x="9" y="17" width="32" height="19" rx="3" fill="#fff2d7"/><rect x="3" y="20" width="44" height="24" rx="6" fill="url(#tool4)"/><circle cx="23" cy="30" r="5.4" fill="none" stroke="white" stroke-width="2.8"/><path d="m27 34 5 5" stroke="white" stroke-width="3" stroke-linecap="round"/>'
   ][i]
   return '<svg class="toolart" aria-hidden="true" viewBox="0 0 50 50"><defs><linearGradient id="tool'+i+'" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="'+paint[0]+'"/><stop offset="1" stop-color="'+paint[1]+'"/></linearGradient></defs>'+symbol+'</svg>'
  }
  function booklet(i){
   const art=[
    '<rect width="40" height="50" fill="#ccf3f2"/><circle cx="30" cy="21" r="6" fill="#fffade"/><path d="M0 34 10 22 18 29 29 19 40 30V50H0Z" fill="#5dc5c4"/><path d="M0 27 16 38 40 23V50H0Z" fill="#139795"/><path d="M0 46 20 32 40 40V50H0Z" fill="#00636a"/><path d="M16 34 29 19 21 33 40 30" fill="#9ce0da"/>',
    '<rect width="40" height="50" fill="#dae7ff"/><path fill="#93baff" d="M0 39 11 22 27 44V50H0Z"/><path fill="#7798e2" d="M16 27 34 14 40 21V50H16Z"/><path fill="#4368c1" d="M16 27 34 14 31 47 16 50Z"/><path fill="#203e9e" d="M0 47 22 28 40 37V50H0Z"/><path d="M22 28 21 50H0V47Z" fill="#4165ce"/><path d="M18 27 17 31M21 25 20 30M24 23 23 28M27 21 26 29M30 19 29 30" stroke="#b9d7ff" stroke-width=".65"/>',
    '<rect width="40" height="50" fill="#ffebd1"/><path fill="#ffc479" d="M0 45V31L12 24 27 33 40 24V50H0Z"/><path d="M17 24 29 17 40 24 29 31Z" fill="#ffae59"/><path d="m17 24 12 7v15L17 38Z" fill="#f58a37"/><path d="m29 31 11-7v14l-11 8Z" fill="#e86527"/><path d="M0 41 12 33 25 41 12 49Z" fill="#ffab58"/><path fill="#d74d24" d="M0 41 12 49 25 41 40 50H0Z"/><path d="M23 21 34 28V34M5 37 18 45V50" fill="none" stroke="#ffe6b2" stroke-width="2"/>',
    '<rect width="40" height="50" fill="#deefff"/><circle cx="30" cy="20" r="6" fill="#ffcf67"/><path d="M0 33Q16 17 40 27V50H0Z" fill="#a6d381"/><path d="M0 25Q27 26 40 40V50H0Z" fill="#62b489"/><path d="M0 43Q22 28 40 29V50H0Z" fill="#288269"/><path d="M0 48Q18 36 40 37V50H0Z" fill="#075d54"/><path d="M8 43Q28 32 40 33M16 47Q28 40 40 41M3 31Q15 30 23 34" fill="none" stroke="#c6e999" stroke-width=".9"/>'
   ][i];
   return '<svg aria-hidden="true" class="book" viewBox="0 0 40 50">'+art+'<path d="M3 0v50" stroke="#203442" opacity=".13"/><path d="M7 7h18m-18 4h12" stroke="#193654" opacity=".58" stroke-width="1.5"/></svg>'
  }
  function skyline(shenzhen){
   const bg=shenzhen?'#e2f5f0':'#e5ecff',mid=shenzhen?'#7fc9b5':'#93b4ec',dark=shenzhen?'#288877':'#4a70bf';
   const art=shenzhen?
    '<circle cx="18" cy="14" r="7" fill="#ffce7a"/><path fill="'+mid+'" d="M0 34 9 29 16 29V21H22V27H28V18H34V30H43V24H52V30H58V15H64V29L72 24V44H0Z"/><path fill="'+dark+'" d="M0 38Q5 30 15 28L10 38H24V23L30 20V36H35L39 11 42 3 45 12 49 36H52V24L57 21V36H62V29H68V38H72V40H0Z"/><path fill="none" stroke="'+mid+'" d="M42 8V39M27 25V38M4 42H34M43 42H69"/>':
    '<circle cx="51" cy="13" r="7" fill="#ffca7a"/><path fill="'+mid+'" d="M0 32H7V26H13V19H19V31H28V25H33V32H40V20H48V30H54V26H58V18H64V32H72V44H0Z"/><path fill="'+dark+'" d="m5 38 5-2V23L8 18H21L18 24V36H25V30H30V36H34V16L47 20 54 36H49L44 27H39V36H58V30H62V25H67V38L72 39H0Z"/><path fill="'+mid+'" d="M38 20 45 23 47 27 38 24Z"/><path stroke="'+mid+'" fill="none" d="M3 41H30M35 41H66M14 21V37M36 19V36"/>';
   return '<svg class="skyline" viewBox="0 0 72 44" aria-hidden="true"><rect width="72" height="44" fill="'+bg+'"/>'+art+'</svg>'
  }
};
