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

  /* ---- 贺新年：ᛚ 符文烟花粒子 ---- */
  function nyFireworks(){
    const box=document.getElementById('nySpark');
    if(!box) return;
    const n=window.innerWidth<640?14:26;
    let html='';
    for(let i=0;i<n;i++){
      const left=Math.random()*100;
      const size=10+Math.random()*18;
      const dur=7+Math.random()*9;
      const delay=-(Math.random()*dur);
      html+=`<span class="${Math.random()<.3?'blue':''}" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">ᛚ</span>`;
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

  /* ---- 登录态：由 supabase.js 的 loki:auth 事件驱动 ---- */
  function authState(u){
    const btn=document.querySelector('.btn-login');
    if(!btn) return;
    const user = u===undefined ? (window.LokiAuth && window.LokiAuth.user) : u;
    btn.textContent = user ? ('👤 '+(user.name||'我的')) : '登录';
    btn.onclick = user
      ? ()=>{window.LokiAuth && window.LokiAuth.signOut && window.LokiAuth.signOut();}
      : ()=>{location.href='/auth/login.html';};
  }

  document.addEventListener('loki:auth', e=>authState(e.detail));

  document.addEventListener('DOMContentLoaded',()=>{
    buildRain();nyFireworks();reveal();navHighlight();authState();
    window.addEventListener('resize',()=>{clearTimeout(window.__rt);window.__rt=setTimeout(buildRain,300);});
  });
})();
