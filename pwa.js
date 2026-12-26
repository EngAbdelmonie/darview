/* ===== طبقة PWA — دار ڤيو | DarView =====
   تسجيل عامل الخدمة + تحديث بضغطة واحدة (زر «🔄 تحديث الآن») + كشف سلبي للنسخ الجديدة.
   نفس آلية تطبيق «إنجليزي تخصصي» وتطبيق «برنامج عبدالمنعم الاحترافي» — مكيّفة مع خادم قناة الاستقبال.
   لا إعادة تحميل تلقائية أبدًا: التحديث يظهر كشريط، والتفعيل بيد المستخدم. */
(function(){
'use strict';
var RELOAD_FLAG='dvUpdReloading', DONE_FLAG='dvUpdDone';
var SW_URL=new URL('sw.js',(document.currentScript&&document.currentScript.src)||location.href).href;
var reg=null, updateReady=false, updating=false, reloading=false, banner=null;
function T(ar,en){ return window.DV_T ? window.DV_T(ar,en) : ar; }

function say(text){
  var t=document.createElement('div'); t.className='pwa-toast'; t.textContent=text; document.body.appendChild(t);
  setTimeout(function(){ t.classList.add('show'); },30);
  setTimeout(function(){ t.classList.remove('show'); setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); },400); },2600);
}

function guardedReload(){
  if(reloading) return;
  try{ if(sessionStorage.getItem(RELOAD_FLAG)) return; sessionStorage.setItem(RELOAD_FLAG,'1'); sessionStorage.setItem(DONE_FLAG,'1'); }catch(e){}
  reloading=true; location.reload();
}

/* عند بدء التطبيق: لو رجعنا من تحديث ناجح، رحّب مرة واحدة ونظّف الأعلام */
try{
  if(sessionStorage.getItem(DONE_FLAG)){ sessionStorage.removeItem(DONE_FLAG); sessionStorage.removeItem(RELOAD_FLAG);
    setTimeout(function(){ say(T('تم التحديث لأحدث نسخة ✓','Updated to the latest version ✓')); },900);
  } else { sessionStorage.removeItem(RELOAD_FLAG); }
}catch(e){}

function showBanner(){
  if(banner||document.getElementById('dvUpdBanner')) return;
  banner=document.createElement('div'); banner.id='dvUpdBanner'; banner.className='pwa-upd-banner'; banner.setAttribute('dir', T('rtl','ltr'));
  var msg=document.createElement('span'); msg.className='pwa-upd-msg'; msg.textContent=T('✨ فيه نسخة جديدة جاهزة','✨ A new version is ready');
  var go=document.createElement('button'); go.type='button'; go.className='pwa-upd-go'; go.textContent=T('🔄 حدّث الآن','🔄 Update now');
  go.addEventListener('click',function(){ window.darviewDoUpdate(); });
  var x=document.createElement('button'); x.type='button'; x.className='pwa-upd-x'; x.setAttribute('aria-label',T('إغلاق','Close')); x.textContent='✕';
  x.addEventListener('click',function(){ window.darviewUpdHideBanner(); });
  banner.appendChild(msg); banner.appendChild(go); banner.appendChild(x);
  document.body.appendChild(banner);
}
window.darviewUpdHideBanner=function(){ if(banner){ if(banner.parentNode) banner.parentNode.removeChild(banner); banner=null; } };

function markReady(){ updateReady=true; showBanner(); }

function trackWorker(w){
  if(!w) return;
  w.addEventListener('statechange',function(){
    if(w.state==='installed' && navigator.serviceWorker.controller) markReady();
    else if(w.state==='activated' && navigator.serviceWorker.controller) updateReady=true;
  });
}

function applyWorker(w){
  try{ w.postMessage({type:'SKIP_WAITING'}); }catch(e){}
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(reloading){ clearInterval(iv); return; }
    if(w.state==='activated'||w.state==='activating'){ clearInterval(iv); guardedReload(); }
    else if(w.state==='redundant'){ clearInterval(iv); updating=false; say(T('التحديث ما كمّلش — جرّب تاني','The update did not complete — try again')); }
    else if(tries>15){ clearInterval(iv); updating=false; say(T('التحديث بياخد وقت — جرّب تاني كمان شوية','The update is taking a while — try again shortly')); }
  },700);
}

if('serviceWorker' in navigator){
  var hadController=!!navigator.serviceWorker.controller; /* وجود متحكّم عند الفتح = التطبيق مثبّت أصلًا؛ بدونه فأول controllerchange مجرد تفعيل أول تثبيت لا تحديث */
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(updating) guardedReload();
    else if(hadController) updateReady=true;
  });
  window.addEventListener('load',function(){
    navigator.serviceWorker.register(SW_URL).then(function(r){ reg=r; passiveCheck(); }).catch(function(){});
  });
}

window.darviewDoUpdate=function(){
  window.darviewUpdHideBanner();
  if(!('serviceWorker' in navigator) || !navigator.serviceWorker.controller){ location.reload(); return; }
  if(updateReady){ updating=true; guardedReload(); return; }
  if(updating) return;
  updating=true;
  say(T('🔄 بندوّر على تحديث…','🔄 Checking for updates…'));
  navigator.serviceWorker.getRegistration().then(function(r){
    if(!r){ updating=false; location.reload(); return; }
    reg=r;
    if(r.waiting){ applyWorker(r.waiting); return; }
    var foundNew=false, applied=false;
    function watchNew(w){ if(!w) return; w.addEventListener('statechange',function(){
      if(!applied && (w.state==='installed'||w.state==='activating'||w.state==='activated')){ applied=true; applyWorker(w); } }); }
    function onFound(){ foundNew=true; watchNew(r.installing); }
    r.addEventListener('updatefound',onFound);
    r.update().then(function(){
      setTimeout(function(){
        r.removeEventListener('updatefound',onFound);
        if(applied) return;
        if(r.waiting){ applied=true; applyWorker(r.waiting); return; }
        if(r.installing){ watchNew(r.installing); return; }
        if(!foundNew){ updating=false; say(T('أنت على أحدث نسخة ✓','You are on the latest version ✓')); }
      },800);
    }).catch(function(){ updating=false; say(T('أنت على أحدث نسخة ✓','You are on the latest version ✓')); });
  }).catch(function(){ updating=false; location.reload(); });
};

/* كشف سلبي عند كل فتح: فحص تحديث + مراقبة أي عامل جديد — بلا إعادة تحميل تلقائية أبدًا */
function passiveCheck(){
  if(!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.getRegistration().then(function(r){
    if(!r) return; reg=r;
    if(r.waiting && navigator.serviceWorker.controller) markReady();
    r.addEventListener('updatefound',function(){ trackWorker(r.installing); });
    if(r.installing) trackWorker(r.installing);
    r.update().catch(function(){});
  }).catch(function(){});
}
if(document.readyState==='complete') passiveCheck(); else window.addEventListener('load',passiveCheck);
})();
