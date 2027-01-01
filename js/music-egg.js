/* ============================================================
   Loki · VIP 音乐彩蛋 ——《调查中》
   仅 VIP 特许登录用户触发：进站 3 秒后淡入循环播放
   · 浏览器自动播放策略：若被拦截，等首次交互（点击/按键/触摸）补播
   · 右下角音符按钮可随时静音/恢复，选择记忆本机
   · 音频文件需自行放入 assets/audio/investigation.mp3
   ============================================================ */
(function(){
  'use strict';

  const SRC   = 'assets/audio/investigation.mp3';
  const DELAY = 3000;    // 进站延迟（毫秒）
  const FADE  = 2000;    // 淡入时长（毫秒）
  const VOL   = 0.55;    // 目标音量 0~1
  const STORE = 'loki_music_egg_v1';

  let audio=null, vip=false, started=false, wantPlay=true;
  try{ const s=JSON.parse(localStorage.getItem(STORE)||'{}'); if(s.muted===true) wantPlay=false; }catch(e){}

  const save = ()=>{ try{ localStorage.setItem(STORE, JSON.stringify({muted:!wantPlay})); }catch(e){} };

  function ensureAudio(){
    if(audio) return audio;
    audio = new Audio(SRC);
    audio.loop = true;
    audio.volume = 0;
    audio.preload = 'auto';
    return audio;
  }

  function fadeIn(){
    const a = ensureAudio();
    let t0 = null;
    a.volume = 0;
    const step = ts=>{
      if(!t0) t0 = ts;
      const p = Math.min((ts - t0)/FADE, 1);
      a.volume = Math.min(VOL*p, 1).toFixed(3);
      if(p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function armGesture(){
    const h = ()=>{
      if(!vip || !wantPlay) return;
      ensureAudio().play().then(()=>{ started=true; fadeIn(); updateBtn(); }).catch(()=>{});
      clear();
    };
    const clear = ()=>['click','keydown','touchstart'].forEach(ev=>document.removeEventListener(ev,h));
    ['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,h,{once:true}));
  }

  function play(){
    if(!vip || !wantPlay || started) return;
    const a = ensureAudio();
    const pr = a.play();
    if(pr && pr.then){
      pr.then(()=>{ started=true; fadeIn(); updateBtn(); })
        .catch(()=>armGesture());   // 被自动播放策略拦下 → 等首次交互
    }
  }

  /* ---- 右下角控制按钮 ---- */
  let btn=null;
  function updateBtn(){
    if(!btn) return;
    btn.textContent = wantPlay ? '🎵' : '🔇';
    btn.classList.toggle('off', !wantPlay);
    btn.title = wantPlay ? '调查中 · 播放中（点击静音）' : '音乐已静音（点击开启）';
  }
  function buildBtn(){
    if(btn) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'music-egg';
    updateBtn();
    btn.addEventListener('click', ()=>{
      const a = ensureAudio();
      if(wantPlay){ wantPlay=false; a.pause(); }
      else { wantPlay=true; a.play().then(()=>{started=true;fadeIn();}).catch(()=>{}); }
      updateBtn(); save();
    });
    document.body.appendChild(btn);
  }

  function startSequence(){
    if(!vip) return;
    buildBtn();
    setTimeout(play, DELAY);
  }

  function apply(enabled){
    vip = !!enabled;
    if(vip){ startSequence(); }
    else { if(audio) audio.pause(); if(btn){ btn.remove(); btn=null; } started=false; }
  }

  document.addEventListener('loki:vip', e=>apply(e.detail && e.detail.enabled));
  document.addEventListener('DOMContentLoaded', ()=>apply(!!(window.LokiVip && window.LokiVip.enabled)));
})();
