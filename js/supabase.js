/* ============================================================
   Loki · Supabase Auth 封装
   —— GitHub OAuth 主入口；其余 provider 灰显待开放
   ⚠️ 这里只放 publishable / anon 公钥（设计上可公开）
      service_role / secret key 绝不能出现在前端或仓库
   ============================================================ */
(function(){
  'use strict';

  const SUPABASE_URL = 'https://zmwlpfudzpghgzkzpqpy.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ODv3cV8sawiLkuskJ53JjQ_HsgXuEWi';

  const LokiAuth = { user:null, client:null, ready:false, enabled:true };
  window.LokiAuth = LokiAuth;

  // 依次尝试多个 ESM CDN，任一可用即可（大陆网络更稳）
  const CDNS = [
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm',
    'https://esm.sh/@supabase/supabase-js@2'
  ];

  async function loadSDK(){
    for(const u of CDNS){
      try{ return await import(u); }catch(e){ /* 换下一个 */ }
    }
    throw new Error('Supabase SDK 加载失败');
  }

  async function init(){
    try{
      const { createClient } = await loadSDK();
      LokiAuth.client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true }
      });
      LokiAuth.ready = true;
      const { data:{ session } } = await LokiAuth.client.auth.getSession();
      setUser(session?.user||null);
      LokiAuth.client.auth.onAuthStateChange((_e,sess)=>setUser(sess?.user||null));
      document.dispatchEvent(new CustomEvent('loki:ready'));
    }catch(err){
      console.warn('[Loki] Supabase 初始化失败',err);
      LokiAuth.enabled = false;
      document.dispatchEvent(new CustomEvent('loki:auth-error'));
    }
  }

  function setUser(u){
    LokiAuth.user = u ? {
      id:u.id,
      name:u.user_metadata?.user_name||u.user_metadata?.full_name||u.email?.split('@')[0]||'旅人',
      avatar:u.user_metadata?.avatar_url||''
    } : null;
    document.dispatchEvent(new CustomEvent('loki:auth',{detail:LokiAuth.user}));
    syncButton(LokiAuth.user);
    if(u) syncProfile(u);   // 静默同步，失败不影响登录
    checkVip(LokiAuth.user);
  }

  // 顶部登录按钮：路径用绝对路径，子页面也能正确跳转
  function syncButton(user){
    const btn=document.querySelector('.btn-login');
    if(!btn) return;
    btn.textContent = user ? ('👤 '+user.name) : '登录';
    btn.onclick = user ? signOut : ()=>location.href='/auth/login.html';
  }

  /* ============================================================
     VIP 资格：管理员在 vip_grants 表里特许，前端只读、不可自授
     表由 supabase-vip.sql 建立；无 insert/update 策略 → 客户端改不了
     ============================================================ */
  const LokiVip = { enabled:false, user:null };
  window.LokiVip = LokiVip;

  async function checkVip(u){
    const prev = LokiVip.enabled;
    LokiVip.user = u;
    LokiVip.enabled = false;
    if(u && LokiAuth.ready){
      try{
        const { data, error } = await LokiAuth.client
          .from('vip_grants').select('user_id,note')
          .eq('user_id', u.id).maybeSingle();
        LokiVip.enabled = !error && !!data;
        LokiVip.note = data?.note || '';
      }catch(e){ /* 表未建 / 网络问题：降级为非 VIP */ }
    }
    if(prev !== LokiVip.enabled || u)
      document.dispatchEvent(new CustomEvent('loki:vip',{detail:{enabled:LokiVip.enabled}}));
  }

  // 静默 upsert profile（profiles 表由 supabase-profiles.sql 建立）
  async function syncProfile(u){
    try{
      await LokiAuth.client.from('profiles').upsert({
        id:u.id,
        username:u.user_metadata?.user_name||u.user_metadata?.full_name||'旅人',
        avatar_url:u.user_metadata?.avatar_url||null
      },{ onConflict:'id' });
    }catch(e){ /* 表未建或 RLS 拦截：忽略，不打扰用户 */ }
  }

  function toast(msg){
    let t=document.getElementById('loki-toast');
    if(!t){
      t=document.createElement('div');t.id='loki-toast';
      t.style.cssText='position:fixed;left:50%;bottom:32px;transform:translateX(-50%);'+
        'background:var(--panel);border:1px solid var(--sky);color:var(--txt);'+
        'padding:12px 22px;border-radius:var(--radius);z-index:999;font-size:.9rem;'+
        'font-family:var(--mono);box-shadow:0 0 24px rgba(56,189,248,.35);transition:opacity .3s';
      document.body.appendChild(t);
    }
    t.textContent=msg;t.style.opacity='1';
    clearTimeout(t.__t);t.__t=setTimeout(()=>t.style.opacity='0',3800);
  }
  LokiAuth.toast=toast;

  // GitHub 登录（主入口）
  async function signInWithGitHub(){
    if(!LokiAuth.ready){ toast('登录服务尚未就绪，请稍后重试'); return; }
    const { error } = await LokiAuth.client.auth.signInWithOAuth({
      provider:'github',
      options:{ redirectTo: location.origin + '/auth/callback.html' }
    });
    if(error) toast('登录连接失败：'+error.message+'（建议稍后重试）');
  }

  async function signOut(){
    if(LokiAuth.client){ await LokiAuth.client.auth.signOut(); }
    location.href='/index.html';
  }

  /* ============================================================
     最高分云同步
     未登录：纯 localStorage，体验不变
     登录后：本地与云端取 max 合并，新纪录回写 profiles 表
     profiles 列由 supabase-profiles.sql 建立，secret 不进前端
     ============================================================ */
  const SCORE_COLS = { jump:'jump_best', rune:'rune_best', arena:'arena_best', express:'express_best' };
  const SCORE_KEYS = { jump:'loki_jump_best', rune:'loki_rune_best', arena:'loki_arena_best', express:'loki_express_best' };
  const localBest = g => +(localStorage.getItem(SCORE_KEYS[g])||0) || 0;

  const LokiScores = {
    // 读取并合并，返回应当展示的最高分
    async load(game){
      const local = localBest(game);
      if(!LokiAuth.ready || !LokiAuth.user) return local;
      try{
        const { data, error } = await LokiAuth.client
          .from('profiles').select(SCORE_COLS[game])
          .eq('id', LokiAuth.user.id).maybeSingle();
        if(error || !data) return local;
        const remote = +data[SCORE_COLS[game]] || 0;
        const merged = Math.max(local, remote);
        localStorage.setItem(SCORE_KEYS[game], merged);
        if(merged > remote) await this.save(game, merged); // 本地旧成绩补上云
        return merged;
      }catch(e){ return local; }
    },

    // 结算时调用：先存本地，再尽力写云（失败不影响游戏）
    async save(game, score){
      localStorage.setItem(SCORE_KEYS[game], score);
      if(!LokiAuth.ready || !LokiAuth.user) return;
      try{
        await LokiAuth.client.from('profiles').upsert({
          id: LokiAuth.user.id,
          username: LokiAuth.user.name,
          [SCORE_COLS[game]]: score
        }, { onConflict:'id' });
        document.dispatchEvent(new CustomEvent('loki:score',{detail:{game, saved:true}}));
      }catch(e){ /* 离线/RLS/表未建：静默降级为本地 */ }
    },

    // 页面接入：登录态就绪或变化时自动刷新，apply 收到合并后的最高分
    init(game, apply){
      let t;
      const refresh = async()=>{ const v = await this.load(game); apply(v); };
      const soon = ()=>{ clearTimeout(t); t = setTimeout(refresh, 150); };
      document.addEventListener('loki:ready', soon);
      document.addEventListener('loki:auth', soon);
      if(LokiAuth.ready) soon();
    }
  };
  window.LokiScores = LokiScores;

  LokiAuth.signInWithGitHub=signInWithGitHub;
  LokiAuth.signOut=signOut;
  init();
})();
