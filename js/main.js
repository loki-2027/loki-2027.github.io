/* Loki · 主交互：雨丝 / 渐显 / 导航高亮 / 登录态 */
(function(){
  'use strict';

  /* ---- 雨丝氛围 ---- */
  function buildRain(){
    const box=document.getElementById('rain');
    if(!box) return;
    const n=window.innerWidth<640?18:38;
    let html='';
    for(let i=0;i<n;i++){
      const left=Math.random()*100;
      const dur=4+Math.random()*6;
      const delay=Math.random()*8;
      const op=.2+Math.random()*.5;
      html+=`<span style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;opacity:${op}"></span>`;
    }
    box.innerHTML=html;
  }

  /* ---- 滚动渐显 ---- */
  function reveal(){
    const els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return;}
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:.12});
    els.forEach(e=>io.observe(e));
  }

  /* ---- 导航高亮 ---- */
  function navHighlight(){
    const links=[...document.querySelectorAll('.nav-links a')];
    if(!links.length) return;
    const here=location.pathname.split('/').pop()||'index.html';
    links.forEach(a=>{
      const t=a.getAttribute('href');
      if(t && (t===here || (here===''&&t==='index.html'))) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  /* ---- 登录态（等 supabase.js 就绪） ---- */
  function authState(){
    const btn=document.querySelector('.btn-login');
    if(!btn) return;
    if(window.LokiAuth && window.LokiAuth.user){
      btn.textContent='👤 '+ (window.LokiAuth.user.name||'我的');
      btn.onclick=()=>{window.LokiAuth.signOut&&window.LokiAuth.signOut();};
    }
  }

  document.addEventListener('DOMContentLoaded',()=>{
    buildRain();reveal();navHighlight();authState();
    window.addEventListener('resize',()=>{clearTimeout(window.__rt);window.__rt=setTimeout(buildRain,300);});
  });
})();
