'use strict';
/* دار ڤيو — طبقة إعادة التصميم (٢٠٢٦-١٢-٠٨): أسعار بطاقات الدرجات من مصدر الأسعار الواحد DV_DATA،
   متزامنة مع سوق الحاسبة عبر جسر calc.js (window.DV_setMarket / حدث dv-market).
   قاعدة العرض: تُعرض أسعار السوق المختار فقط في كل لحظة — لا تظهر أسعار السوقين معًا أبدًا. */
(function(){
  var prices = window.DV_DATA && window.DV_DATA.prices;
  if(!prices || !prices.EG) return;
  var TIER_REQ = { '1':'مخطط هندسي (توزيع وفرش)', '2':'تصميم شقة/فيلا', '3':'تشطيبات' };
  var T = function(ar,en){ return window.DV_T ? window.DV_T(ar,en) : ar; };
  var market = 'EG';
  try { var saved = localStorage.getItem('dv_demo_market_v1'); if(saved === 'SA' || saved === 'EG') market = saved; } catch(e){}

  function fmt(n, m){
    return new Intl.NumberFormat((window.DV_LANG && window.DV_LANG() === 'en') ? 'en-US' : (m === 'SA' ? 'ar-SA' : 'ar-EG')).format(n);
  }
  function render(){
    var data = prices[market];
    if(!data) return;
    Object.keys(TIER_REQ).forEach(function(k){
      var t = data.tiers[TIER_REQ[k]];
      var amt = document.querySelector('[data-tier-amt="' + k + '"]');
      if(amt && t) amt.textContent = fmt(t.price, market);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-tier-cur]'), function(c){
      c.textContent = T(data.currency, data.currencyEn) + (market === 'SA' ? T(' — شامل الضريبة',' — incl. tax') : '');
    });
    var hp = document.querySelector('[data-hero-price]');
    var hc = document.querySelector('[data-hero-cur]');
    var t1 = data.tiers[TIER_REQ['1']];
    if(hp && t1) hp.textContent = fmt(t1.price, market);
    if(hc) hc.textContent = T(data.currency, data.currencyEn) + (market === 'SA' ? T(' شامل الضريبة',' incl. tax') : '');
    var t4 = document.querySelector('[data-tier4-line]');
    if(t4){
      t4.textContent = market === 'EG'
        ? T('ترقية فوق العرض الكامل (لمصر) — يُحدَّد سعرها في محضر الفهم','An upgrade above the Full Presentation (Egypt) — priced in the understanding record')
        : T('غير متاحة في الخليج حاليًا — متاحة لمصر ترقيةً فوق العرض الكامل','Not currently available in the Gulf — available in Egypt as an upgrade above the Full Presentation');
    }
    Array.prototype.forEach.call(document.querySelectorAll('#tiersMarketSwitch button'), function(b){
      b.classList.toggle('on', b.getAttribute('data-market') === market);
    });
  }
  function setMarket(m, fromCalc){
    if(m !== 'EG' && m !== 'SA') return;
    market = m;
    try { localStorage.setItem('dv_demo_market_v1', m); } catch(e){}
    render();
    if(!fromCalc && typeof window.DV_setMarket === 'function') window.DV_setMarket(m);
    if(!fromCalc){ try { document.dispatchEvent(new CustomEvent('dv-market', {detail: m})); } catch(e){} }
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tiersMarketSwitch button'), function(b){
    b.addEventListener('click', function(){ setMarket(b.getAttribute('data-market'), false); });
  });
  document.addEventListener('dv-market', function(ev){
    if(ev && ev.detail && ev.detail !== market) setMarket(ev.detail, true);
  });
  /* مزامنة أولية: إن كانت الحاسبة قد فعّلت سوقًا محفوظًا، نتبعه؛ وإلا نفرض سوقنا المحفوظ عليها */
  if(typeof window.DV_getMarket === 'function'){
    var cm = window.DV_getMarket();
    if(cm && cm !== market){ market = cm; }
    else if(cm !== market){ /* لا شيء */ }
    render();
    if(window.DV_getMarket() !== market && typeof window.DV_setMarket === 'function') window.DV_setMarket(market);
  } else {
    render();
  }
  document.addEventListener('dv-lang', render);
})();

/* تنقّل الجوال المدمج: زر «المزيد» يفتح/يغلق اللوحة المنسدلة */
(function () {
  var btn = document.getElementById('navMore');
  var drop = document.getElementById('navDrop');
  if (!btn || !drop) return;
  btn.addEventListener('click', function () {
    var open = drop.hidden;
    drop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  drop.addEventListener('click', function (e) {
    if (e.target.closest('a')) { drop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('click', function (e) {
    if (!drop.hidden && !e.target.closest('.site-header')) { drop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });
})();
