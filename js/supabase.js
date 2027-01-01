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
  }

  // 顶部登录按钮：路径用绝对路径，子页面也能正确跳转
  function syncButton(user){
    const btn=document.querySelector('.btn-login');
    if(!btn) return;
    btn.textContent = user ? ('👤 '+user.name) : '登录';
    btn.onclick = user ? signOut : ()=>location.href='/auth/login.html';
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

  LokiAuth.signInWithGitHub=signInWithGitHub;
  LokiAuth.signOut=signOut;
  init();
})();
