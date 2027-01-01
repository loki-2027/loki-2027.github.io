/* ============================================================
   Loki · Supabase Auth 封装
   —— 填好下面两个值即启用 GitHub 登录；留空则安全降级，不报错
   ⚠️ 只放 anon public key，绝不放 service_role key
   ============================================================ */
(function(){
  'use strict';

  const SUPABASE_URL    = '';   // ← 例：https://xxxx.supabase.co
  const SUPABASE_ANON_KEY = ''; // ← anon public key

  const LokiAuth = { user:null, client:null, ready:false };

  // 未配置：安全降级
  if(!SUPABASE_URL || !SUPABASE_ANON_KEY){
    console.info('[Loki] Supabase 未配置，登录为占位模式。');
    LokiAuth.enabled = false;
    window.LokiAuth = LokiAuth;
    return;
  }

  // 动态加载 Supabase JS（不阻塞首屏）
  const CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  LokiAuth.enabled = true;

  async function init(){
    try{
      const { createClient } = await import(CDN);
      LokiAuth.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      LokiAuth.ready = true;
      const { data:{ session } } = await LokiAuth.client.auth.getSession();
      setUser(session?.user||null);
      LokiAuth.client.auth.onAuthStateChange((_e,sess)=>setUser(sess?.user||null));
    }catch(err){ console.warn('[Loki] Supabase 初始化失败',err); }
  }

  function setUser(u){
    LokiAuth.user = u ? { id:u.id, name:u.user_metadata?.user_name||u.user_metadata?.full_name||'旅人', avatar:u.user_metadata?.avatar_url||'' } : null;
    document.dispatchEvent(new CustomEvent('loki:auth',{detail:LokiAuth.user}));
    // 同步顶部按钮
    const btn=document.querySelector('.btn-login');
    if(btn){
      btn.textContent = LokiAuth.user ? ('👤 '+LokiAuth.user.name) : '登录';
      btn.onclick = LokiAuth.user ? signOut : ()=>location.href='login.html';
    }
  }

  // GitHub 登录（主入口）
  async function signInWithGitHub(){
    if(!LokiAuth.ready){ toast('登录服务尚未就绪，请稍后重试'); return; }
    const { error } = await LokiAuth.client.auth.signInWithOAuth({
      provider:'github',
      options:{ redirectTo: location.origin + location.pathname.replace(/[^/]*$/,'') + 'callback.html' }
    });
    if(error){ toast('登录连接失败：'+error.message+'（建议稍后重试）'); }
  }
  async function signOut(){ await LokiAuth.client.auth.signOut(); location.reload(); }
  function toast(msg){
    let t=document.getElementById('loki-toast');
    if(!t){t=document.createElement('div');t.id='loki-toast';
      t.style.cssText='position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:#111a30;border:1px solid rgba(0,240,255,.4);color:#e6edff;padding:12px 22px;border-radius:12px;z-index:999;font-size:.9rem;box-shadow:0 0 24px rgba(0,240,255,.4)';
      document.body.appendChild(t);}
    t.textContent=msg;t.style.opacity='1';
    clearTimeout(t.__t);t.__t=setTimeout(()=>t.style.opacity='0',3600);
  }

  LokiAuth.signInWithGitHub=signInWithGitHub;
  LokiAuth.signOut=signOut;
  window.LokiAuth=LokiAuth;
  init();
})();
