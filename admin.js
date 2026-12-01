'use strict';
/* لوحة مكتب دار ڤيو | DarView — بيئة بناء داخلية فقط.
   طبقتا حماية:
   ١) بوابة جهاز: كلمة سر يضبطها المالك نفسه على جهازه — تُحفظ تجزئتها SHA-256 فقط في localStorage
      (نفس نمط تطبيق «برنامج عبدالمنعم الاحترافي»). هذه البوابة قفل جهاز لا بديل عن مصادقة الخادم.
   ٢) مصادقة الخادم القائمة: كلمة المرور الإدارية تُكتب هنا وتُرسل Basic Auth إلى /api/admin/orders،
      وتُحفظ في sessionStorage فقط (تُمسح بإغلاق المتصفح) — لا تُخزَّن على الجهاز ولا في أي ملف. */
(function(){
  var HKEY='dv_pin_hash_v1', UKEY='dv_unlocked_v1', SKEY='dv_admin_basic_v1';
  var gate=document.getElementById('lockGate');
  var panel=document.getElementById('officePanel');

  function sha(t){
    if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
      return crypto.subtle.digest('SHA-256',new TextEncoder().encode('dv:'+t)).then(function(b){
        return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
      });
    }
    var h=0; for(var i=0;i<t.length;i++){ h=(h*31 + t.charCodeAt(i))>>>0; } return Promise.resolve('w'+h);
  }
  function unlocked(){
    gate.classList.remove('on'); document.body.style.overflow='';
    panel.hidden=false;
    try{ if(sessionStorage.getItem(SKEY)) loadOrders(); }catch(e){}
  }
  function lock(mode){
    panel.hidden=true;
    gate.classList.add('on'); document.body.style.overflow='hidden';
    var pin=document.getElementById('lockPin'), pin2=document.getElementById('lockPin2'),
        btn=document.getElementById('lockBtn'), err=document.getElementById('lockErr'),
        title=document.getElementById('lockTitle'), msg=document.getElementById('lockMsg'),
        forgot=document.getElementById('lockForgot');
    pin.value=''; pin2.value=''; err.textContent='';
    if(mode==='setup'){
      title.textContent='أهلًا بيك في لوحة مكتب دار ڤيو 👋';
      msg.textContent='أول مرة بس: اختر كلمة سر (أرقام) تقفل بيها اللوحة على الجهاز ده — انت اللي بتختارها، ومحدش غيرك يعرفها.';
      pin2.hidden=false; forgot.hidden=true; btn.textContent='احفظ وافتح اللوحة';
    } else {
      title.textContent='لوحة المكتب مقفولة 🔒';
      msg.textContent='اكتب كلمة السر بتاعتك عشان تفتح اللوحة.';
      pin2.hidden=true; forgot.hidden=false; btn.textContent='افتح اللوحة';
    }
    btn.onclick=function(){
      var v=pin.value.trim();
      if(v.length<4){ err.textContent='كلمة السر لازم تكون ٤ أرقام على الأقل.'; return; }
      if(mode==='setup'){
        if(v!==pin2.value.trim()){ err.textContent='الكلمتين مش زي بعض — اكتبهم تاني.'; return; }
        sha(v).then(function(h){ try{ localStorage.setItem(HKEY,h); localStorage.setItem(UKEY,'1'); }catch(e){} unlocked(); });
      } else {
        sha(v).then(function(h){
          var saved=null; try{ saved=localStorage.getItem(HKEY); }catch(e){}
          if(h===saved){
            try{
              if(document.getElementById('lockRemember').checked){ localStorage.setItem(UKEY,'1'); }
              else { localStorage.removeItem(UKEY); sessionStorage.setItem(UKEY,'1'); }
            }catch(e){}
            unlocked();
          } else { err.textContent='كلمة السر مش صح — حاول تاني.'; }
        });
      }
    };
    forgot.onclick=function(){
      if(confirm('إعادة الضبط هتمسح قفل الجهاز ده بس (كلمة سر اللوحة). كلمة سر الخادم والطلبات المسجلة لا تتأثر. متأكد؟')){
        try{ localStorage.removeItem(HKEY); localStorage.removeItem(UKEY); sessionStorage.removeItem(UKEY); }catch(e){}
        lock('setup');
      }
    };
    pin.onkeydown=function(e){ if(e.key==='Enter'){ btn.click(); } };
  }

  /* ===== قائمة الطلبات من واجهة الإدارة القائمة ===== */
  function el(tag, cls, text){ var n=document.createElement(tag); if(cls) n.className=cls; if(text!=null) n.textContent=text; return n; }
  function field(parent, label, value){
    if(value==null||value==='') return;
    var d=el('div'); d.appendChild(el('b',null,label+': ')); d.appendChild(document.createTextNode(String(value)));
    parent.appendChild(d);
  }
  function renderOrders(orders){
    var wrap=document.getElementById('ordersWrap');
    wrap.textContent='';
    if(!orders.length){ wrap.appendChild(el('p','orders-empty','لا طلبات مسجلة بعد في هذه البيئة.')); return; }
    orders.slice().reverse().forEach(function(o){
      var card=el('div','order-card');
      card.appendChild(el('h3',null,(o.orderId||'')+' — '+(o.status||'')));
      var g=el('div','order-grid');
      field(g,'نوع الطلب',o.reqType); field(g,'نوع الوحدة',o.unitType);
      field(g,'المساحة',o.area); field(g,'الغرف',o.rooms); field(g,'الحمامات',o.baths);
      field(g,'المدينة',o.city); field(g,'الحي',o.district); field(g,'حالة الوحدة',o.unitState);
      field(g,'النمط',o.style); field(g,'الميزانية',o.budget); field(g,'الغرض',o.purpose);
      field(g,'العميل',o.clientName); field(g,'التواصل',(o.contactMethod||'')+(o.contactValue?' — '+o.contactValue:''));
      field(g,'حالة الدفع',o.paymentStatus);
      field(g,'أُنشئ',o.createdAt?new Date(o.createdAt).toLocaleString('ar-EG'):'');
      card.appendChild(g);
      var names=[];
      (o.files||[]).forEach(function(f){ names.push(f.name); });
      (o.refFiles||[]).forEach(function(f){ names.push(f.name+' (مرجعية)'); });
      if(names.length) card.appendChild(el('div','order-files','ملفات: '+names.join('، ')));
      if(o.missing&&o.missing.length) card.appendChild(el('div','order-files','نواقص: '+o.missing.join('، ')));
      wrap.appendChild(card);
    });
  }
  function loadOrders(){
    var creds=null; try{ creds=sessionStorage.getItem(SKEY); }catch(e){}
    var err=document.getElementById('loadErr'); err.textContent='';
    if(!creds){ err.textContent='اكتب كلمة مرور الخادم أولًا.'; return; }
    fetch('/api/admin/orders',{ headers:{ 'Authorization':'Basic '+creds } })
      .then(function(r){ if(r.status===401) throw new Error('كلمة مرور الخادم غير صحيحة.'); if(!r.ok) throw new Error('تعذر جلب الطلبات ('+r.status+').'); return r.json(); })
      .then(function(list){ document.getElementById('serverPassBox').hidden=true; renderOrders(list); })
      .catch(function(e){ err.textContent=e.message||'تعذر جلب الطلبات.'; });
  }
  document.getElementById('loadBtn').addEventListener('click',function(){
    var p=document.getElementById('serverPass').value;
    if(!p){ document.getElementById('loadErr').textContent='اكتب كلمة مرور الخادم أولًا.'; return; }
    try{ sessionStorage.setItem(SKEY, btoa(unescape(encodeURIComponent('admin:'+p)))); }catch(e){}
    document.getElementById('serverPass').value='';
    loadOrders();
  });
  document.getElementById('refreshBtn').addEventListener('click',loadOrders);
  document.getElementById('updBtn').addEventListener('click',function(){ if(window.darviewDoUpdate) window.darviewDoUpdate(); else location.reload(); });
  document.getElementById('lockNowBtn').addEventListener('click',function(){
    try{ localStorage.removeItem(UKEY); sessionStorage.removeItem(UKEY); }catch(e){}
    lock('enter');
  });

  var has=false, un=false;
  try{ has=!!localStorage.getItem(HKEY); un=(localStorage.getItem(UKEY)==='1')||(sessionStorage.getItem(UKEY)==='1'); }catch(e){}
  if(!has){ lock('setup'); }
  else if(!un){ lock('enter'); }
  else { unlocked(); }
})();
