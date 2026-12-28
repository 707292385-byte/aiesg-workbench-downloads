'use strict';
if (new URLSearchParams(location.search).get('embed')==='1') {
  for (const link of document.querySelectorAll('a[href^="community.html"]')) link.search='?embed=1';
  if (window.parent!==window) window.parent.postMessage({type:'aiesg-community-navigation',page:'event.html'},'*');
}
const signup=document.getElementById('signup');
document.querySelector('.mobile a').addEventListener('click',event=>{
  event.preventDefault();
  signup.scrollIntoView();
  signup.querySelector('a.primary').focus({preventScroll:true});
});
if ('IntersectionObserver' in window) {
  const mobile=document.querySelector('.mobile');
  new IntersectionObserver(([entry])=>{
    mobile.hidden=entry.isIntersecting;
  },{rootMargin:'0px 0px -80px 0px'}).observe(signup);
}

const flow=document.querySelector('#flow');
for(let i=0;i<32;i++){
 const ring=document.createElementNS(flow.namespaceURI,'ellipse');
 ring.setAttribute('cx',230+3.7*i);
 ring.setAttribute('cy',94+0.9*i);
 ring.setAttribute('rx',152-0.66*i);
 ring.setAttribute('ry',60+0.68*i);
 ring.setAttribute('opacity',.8);
 ring.setAttribute('transform','rotate('+(-49+i*2.55)+' '+(230+3.7*i)+' '+(94+0.9*i)+')');
 flow.appendChild(ring);
}
