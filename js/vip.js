/* ============================================================
   Loki · VIP 官方外挂
   仅管理员在 vip_grants 表特许的登录用户可见
   开关存本机 localStorage；资格判定在服务端表，前端无法自授
   ============================================================ */
(function(){
  'use strict';

  const GM = (location.pathname.match(/(loki-arena|loki-jump|rune-match|loki-express)/)||[])[1];
  const GAME = {'loki-arena':'arena','loki-jump':'jump','rune-match':'rune','loki-express':'express'}[GM] || 'home';

  const DEFS = {
    arena:[
      {k:'god',  n:'无敌模式', d:'HP 锁定不掉血'},
      {k:'ammo', n:'无限弹药', d:'弹匣不消耗 / 免换弹'},
      {k:'dmg',  n:'双倍伤害', d:'命中伤害 ×2'},
      {k:'aim',  n:'自动瞄准', d:'未命中时锁定视野内最近敌人'}
    ],
    jump:[
      {k:'soft',  n:'低重力',  d:'下落更缓，容错更高'},
      {k:'safe',  n:'不坠落',  d:'掉出屏幕自动弹回'},
      {k:'boost', n:'分数 ×2', d:'结算得分加成'}
    ],
    rune:[
      {k:'moves', n:'无限步数', d:'步数不再减少'},
      {k:'combo', n:'连击 ×2', d:'连击倍率加倍'},
      {k:'hint',  n:'常驻提示', d:'高亮一步可消除的交换'}
    ],
    express:[
      {k:'nofoul',  n:'免罚超速', d:'超速与急刹不扣分'},
      {k:'autostop',n:'自动对标', d:'进站自动减速精确停稳'},
      {k:'boost',   n:'分数 ×2', d:'结算得分加成'}
    ]
  };

  const STORE = 'loki_cheats_v1';
  let state = {};
  try{ state = JSON.parse(localStorage.getItem(STORE)||'{}')||{}; }catch(e){ state = {}; }
  state[GAME] = state[GAME] || {};

  let vip = false, subs = [], panel = null;
  const save = ()=>{ try{ localStorage.setItem(STORE, JSON.stringify(state)); }catch(e){} };

  /* ---------- 对外 API ---------- */
  const LokiCheats = {
    game:GAME,
    on(k){ return vip && !!state[GAME][k]; },
    all(){ return vip ? {...state[GAME]} : {}; },
    subscribe(fn){ subs.push(fn); },
    defs:DEFS[GAME]||[]
  };
  window.LokiCheats = LokiCheats;

  function notify(){
    subs.forEach(fn=>{ try{ fn(LokiCheats.all()); }catch(e){} });
  }

  function set(k, val, quiet){
    state[GAME][k] = val; save();
    if(!quiet && window.LokiAuth?.toast){
      const d = (DEFS[GAME]||[]).find(x=>x.k===k);
      LokiAuth.toast('⚡ '+(d?d.n:k)+' '+(val?'已开启':'已关闭'));
    }
    notify();
    if(panel) renderBody();
  }

  /* ---------- 面板 ---------- */
  function buildPanel(){
    if(GAME==='home' || panel) return;
    panel = document.createElement('div');
    panel.className = 'vip-panel collapsed';
    panel.innerHTML = `
      <div class="vip-head">
        <span>⚡ VIP · 官方外挂</span>
        <button type="button" class="vip-fold" aria-label="展开/收起">＋</button>
      </div>
      <div class="vip-body"></div>`;
    document.body.appendChild(panel);
    panel.querySelector('.vip-head').addEventListener('click',()=>{
      panel.classList.toggle('collapsed');
      panel.querySelector('.vip-fold').textContent = panel.classList.contains('collapsed')?'＋':'−';
    });
    renderBody();
  }

  function renderBody(){
    if(!panel) return;
    const body = panel.querySelector('.vip-body');
    const name = window.LokiVip?.user?.name || 'VIP';
    body.innerHTML = `
      <div class="vip-who">ADMIN GRANTED · 👤 ${name}</div>
      ${(DEFS[GAME]||[]).map((d,i)=>`
        <label class="vip-row">
          <span class="vip-txt"><b>${d.n}</b><small>${d.d} · [${i+1}]</small></span>
          <input type="checkbox" data-k="${d.k}" ${state[GAME][d.k]?'checked':''}>
        </label>`).join('')}
      <div class="vip-foot">官方许可 · 开关仅存本机 · 数字键快捷切换</div>`;
    body.querySelectorAll('input[data-k]').forEach(inp=>{
      inp.addEventListener('change',()=>set(inp.dataset.k, inp.checked));
    });
  }

  function dropPanel(){
    if(panel){ panel.remove(); panel=null; }
    document.querySelector('.vip-badge')?.remove();
  }

  /* ---------- 首页 VIP 徽章 ---------- */
  function badge(){
    const btn = document.querySelector('.btn-login');
    if(!btn || document.querySelector('.vip-badge')) return;
    const b = document.createElement('span');
    b.className='vip-badge';b.textContent='⚡ VIP';b.title='管理员特许登录用户';
    btn.parentNode.insertBefore(b,btn);
  }

  /* ---------- 资格事件 ---------- */
  function apply(enabled){
    if(!document.body) return;   // DOM 未就绪时交给 DOMContentLoaded 补一次
    vip = !!enabled;
    if(vip){
      badge(); buildPanel();
      if(GAME==='home'){
        document.getElementById('vipZone')?.removeAttribute('hidden');
        document.querySelectorAll('#vipZone .reveal').forEach(e=>e.classList.add('in'));
      }
    } else {
      dropPanel();
      document.getElementById('vipZone')?.setAttribute('hidden','');
    }
    notify();
  }

  document.addEventListener('loki:vip', e=>apply(e.detail?.enabled));
  document.addEventListener('DOMContentLoaded',()=>apply(!!window.LokiVip?.enabled));

  /* ---------- 数字键快捷切换 ---------- */
  addEventListener('keydown',e=>{
    if(!vip || GAME==='home') return;
    if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const i = parseInt(e.key,10)-1;
    const defs = DEFS[GAME]||[];
    if(i>=0 && i<defs.length){ e.preventDefault(); set(defs[i].k, !state[GAME][defs[i].k]); }
  });
})();
