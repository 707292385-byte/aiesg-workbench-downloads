'use strict';

window.HaloCommunityProfile = function ({ embedded, forms, pageHref, reportPageHref }) {
  const services = {
    "project": {
      "detail": "从项目启动到报告交付，可以一起完成以下工作。",
      "items": [
        "对照披露标准，识别重要议题和信息缺口",
        "编制报告框架、资料清单和项目计划",
        "撰写报告，核对数据和引用依据"
      ]
    },
    "consulting": {
      "detail": "带着一条评级指标、一项披露要求或一个具体问题来讨论。",
      "items": [
        "回到标准原文，确认适用条件和统计口径",
        "结合企业现状，梳理需要补充的证明材料",
        "对照公开案例，讨论披露方式"
      ]
    },
    "ai-practice": {
      "detail": "选择一项日常任务，一起练习如何用 AI 完成它。",
      "items": [
        "明确调研范围、资料来源和交付格式",
        "使用 AI 检索、归纳资料，生成工作草稿",
        "回到原文核实关键数据，整理可复用的步骤"
      ]
    },
    "business": {
      "detail": "面向企业、专业机构和内容创作者，讨论合作主题、受众和形式。",
      "items": [
        "共创专题文章、行业案例与实务课程",
        "策划企业培训或主题分享",
        "体验产品，交流在项目中的应用与改进建议"
      ]
    }
  };
  const service = document.querySelector('#service');
  const form = document.querySelector('#form');
  const frame = form.querySelector('.frame');
  const title = form.querySelector('h2');
  document.body.classList.toggle('embed',embedded);
  document.querySelectorAll('[data-page]').forEach(link=>{
    const url = new URL(link.getAttribute('href'), location.href);
    const page = url.pathname.split('/').pop();
    link.href = page === 'reports.html' ? reportPageHref() : pageHref(page, Object.fromEntries(url.searchParams));
  });
  for (const card of document.querySelectorAll('[data-service]')){
    const info=services[card.dataset.service];
    card.addEventListener('click',()=>{
      const art=card.querySelector('img').cloneNode();
      service.querySelector('.scene').replaceChildren(art);
      service.className=card.dataset.service;
      service.querySelector('h2').textContent=card.querySelector('.name').textContent;
      service.querySelector('p').textContent=info.detail;
      service.querySelector('ul').replaceChildren(...info.items.map(text=>{
        const li=document.createElement('li');
        li.textContent=text;
        return li;
      }));
      service.showModal();
      service.scrollTop=0;
    });
  }
  for(const dialog of [service,form]){
    dialog.querySelector('.dismiss').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    });
  }
  function openForm(kind){
    title.textContent=kind==='contact'?'联系与合作':'向我提问';
    form.querySelector('a').href=forms[kind];
    const iframe=document.createElement('iframe');
    const status=document.createElement('p');
    status.textContent='正在打开表单…';
    iframe.title=title.textContent;
    iframe.referrerPolicy='no-referrer';
    iframe.src=forms[kind];
    iframe.addEventListener('load',()=>status.remove(),{once:true});
    frame.replaceChildren(status,iframe);
    form.showModal();
  }
  form.addEventListener('close',()=>{if(!form.open)frame.replaceChildren()});
  document.querySelectorAll('[data-form]').forEach(trigger=>trigger.addEventListener('click',()=>openForm(trigger.dataset.form)));
  if (new URLSearchParams(location.search).get('open-form') === 'question') openForm('question');
};
