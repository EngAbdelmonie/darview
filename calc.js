'use strict';
/* دار ڤيو — حاسبة سعر التصميم الفورية + آلية تبديل السوق (المرحلة ٢).
   الأسعار تُقرأ من DV_DATA (data.js) — مصدر الأسعار الواحد الذي يقرأ منه محضر الفهم أيضًا.
   أسعار مصر ثابتة للوحدة الواحدة في كل درجة: لا تتغير بالمساحة إطلاقًا، والمنزلق لتجهيز بيانات الطلب فقط.
   تبديل السوق: تُبنى أزرار مصر/السعودية تلقائيًا لأن DV_DATA.prices.SA مضبوطة بالأسعار المعتمدة
   (٢٠٢٦-١٢-٠٧)؛ أسعار السعودية شاملة الضريبة وثابتة حتى سقف مساحة لكل درجة (cap) وما زاد يُحسب
   بسعر المتر (perM) — وتتبدل الأسعار والعملة بصيغ Intl.NumberFormat الخاصة بكل سوق. */
(function(){
  var prices = window.DV_DATA && window.DV_DATA.prices;
  if(!prices || !prices.EG) return;
  var reqSel = document.getElementById('calcReqType'),
      unitSel = document.getElementById('calcUnitType'),
      rangeEl = document.getElementById('calcAreaRange'),
      numEl = document.getElementById('calcAreaNum'),
      tierEl = document.getElementById('calcTier'),
      priceEl = document.getElementById('calcPrice'),
      etaEl = document.getElementById('calcEta'),
      noteEl = document.getElementById('calcNote'),
      capEl = document.getElementById('calcCap'),
      fixedEl = document.getElementById('calcFixedLine'),
      areaNoteEl = document.getElementById('calcAreaNote'),
      tier4El = document.getElementById('calcTier4'),
      startBtn = document.getElementById('calcStartBtn'),
      switchBox = document.getElementById('calcMarketSwitch');
  if(!reqSel || !priceEl || !startBtn) return;

  var T = function(ar,en){ return window.DV_T ? window.DV_T(ar,en) : ar; };
  var market = 'EG';
  try { var savedMarket = localStorage.getItem('dv_market_v1'); if(savedMarket === 'SA' || savedMarket === 'EG') market = savedMarket; } catch(e){}
  function locale(){ return (window.DV_LANG && window.DV_LANG() === 'en') ? 'en-US' : (market === 'SA' ? 'ar-SA' : 'ar-EG'); }
  function cur(){ return T(prices[market].currency, prices[market].currencyEn); }
  /* جسر السوق المشترك (إعادة التصميم): بطاقات الدرجات في redesign.js تتبع سوق الحاسبة وتقوده أيضًا */
  function applyMarket(m, silent){
    if(m !== 'EG' && m !== 'SA') return;
    market = m;
    try { localStorage.setItem('dv_market_v1', m); } catch(e){}
    if(switchBox){
      Array.prototype.forEach.call(switchBox.querySelectorAll('.calc-market-btn'), function(x){
        x.classList.toggle('active', x.getAttribute('data-market') === market);
      });
    }
    render();
    if(!silent){
      try { document.dispatchEvent(new CustomEvent('dv-market', {detail: market})); } catch(e){}
    }
  }
  window.DV_getMarket = function(){ return market; };
  window.DV_setMarket = function(m){ applyMarket(m, true); };
  function fmtPrice(n){ return new Intl.NumberFormat(locale()).format(n); }
  function areaVal(){
    var v = parseInt(numEl && numEl.value, 10);
    return isNaN(v) ? 120 : v;
  }

  function render(){
    var tiers = prices[market].tiers;
    var t = tiers[reqSel.value] || tiers['تصميم شقة/فيلا'];
    if(!t) return;
    tierEl.textContent = T(t.tier, t.tierEn);
    /* سقف المساحة (السعودية): السعر ثابت حتى السقف، وما زاد يُحسب بسعر المتر — مصر بلا سقف إطلاقًا */
    var total = t.price, area = areaVal(), over = 0;
    if(t.cap && area > t.cap){ over = area - t.cap; total = t.price + over * t.perM; }
    priceEl.textContent = fmtPrice(total) + ' ' + cur() + (market === 'SA' ? T(' — شامل الضريبة',' — incl. tax') : '');
    etaEl.textContent = T(t.eta, t.etaEn);
    if(t.note){ noteEl.textContent = T('تنبيه: ','Note: ') + T(t.note, t.noteEn); noteEl.hidden = false; }
    else { noteEl.textContent = ''; noteEl.hidden = true; }
    if(capEl){
      if(t.cap){
        capEl.hidden = false;
        capEl.textContent = over > 0
          ? T('حساب المساحة: السعر الثابت ' + fmtPrice(t.price) + ' ' + cur() + ' حتى ' + fmtPrice(t.cap) + ' م²، ومساحتك ' + fmtPrice(area) + ' م² — الزيادة ' + fmtPrice(over) + ' م² × ' + fmtPrice(t.perM) + ' ' + cur() + '/م² = ' + fmtPrice(over * t.perM) + ' ' + cur() + ' مضافة.',
              'Area calculation: the flat price is ' + fmtPrice(t.price) + ' ' + cur() + ' up to ' + fmtPrice(t.cap) + ' m², and your area is ' + fmtPrice(area) + ' m² — the extra ' + fmtPrice(over) + ' m² × ' + fmtPrice(t.perM) + ' ' + cur() + '/m² = ' + fmtPrice(over * t.perM) + ' ' + cur() + ' added.')
          : T('مساحتك ' + fmtPrice(area) + ' م² داخل السقف: السعر الثابت لهذه الدرجة يسري لمساحة حتى ' + fmtPrice(t.cap) + ' م²، فلا زيادة على السعر — وما زاد عن السقف يُحسب بـ ' + fmtPrice(t.perM) + ' ' + cur() + ' للمتر.',
              'Your area of ' + fmtPrice(area) + ' m² is within the cap: this tier\u2019s flat price covers an area up to ' + fmtPrice(t.cap) + ' m², so nothing is added — anything above the cap is charged at ' + fmtPrice(t.perM) + ' ' + cur() + ' per m².');
      } else { capEl.textContent = ''; capEl.hidden = true; }
    }
    if(fixedEl){
      fixedEl.textContent = market === 'SA'
        ? T('السعر شامل الضريبة، والدفع على ٣ مراحل مرتبطة بالاعتماد: ٥٠٪ عند البدء، و٣٠٪ عند اعتماد التصميم، و٢٠٪ عند تسليم الملفات — والسعر النهائي يُثبَّت في محضر فهم مكتوب بالريال قبل أي دفع.',
            'Price includes tax, paid in 3 approval-linked stages: 50% at start, 30% on design approval, and 20% on file delivery — the final price is fixed in a written understanding record in SAR before any payment.')
        : T('سعر ثابت لوحدتك بهذه الدرجة مهما كانت المساحة ضمن النطاق المعتاد — والسعر النهائي يُثبَّت في محضر الفهم قبل أي دفع.',
            'A flat price for your unit at this tier, whatever its area within the usual range — the final price is fixed in the understanding record before any payment.');
    }
    if(areaNoteEl){
      areaNoteEl.textContent = market === 'SA'
        ? T('المساحة لا تغيّر السعر حتى سقف الدرجة الموضح في النتيجة — وما زاد عن السقف يُحسب بسعر المتر المعلن.',
            'Area does not change the price up to the tier cap shown in the result — anything above the cap is charged at the announced per-m² rate.')
        : T('المساحة لتجهيز بيانات طلبك بس — سعر الدرجة عندنا ثابت للوحدة ولا يتغير بالمساحة.',
            'Area is only for preparing your order details — our tier price is flat per unit and never changes with area.');
    }
    /* تنبيه الدرجة الرابعة يظهر فقط حين تنطبق: فوق الدرجة الثالثة (العرض الكامل) وفي سوق مصر */
    tier4El.hidden = !(market === 'EG' && t.tier.indexOf('الدرجة الثالثة') === 0);
  }

  /* آلية تبديل السوق — خاملة تمامًا الآن لأن prices.SA فارغة؛ تُبنى الأزرار فقط عند توفر أسعار معتمدة */
  if(prices.SA && switchBox){
    switchBox.hidden = false;
    [['EG','مصر','Egypt'],['SA','الخليج','Gulf']].forEach(function(pair){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost calc-market-btn' + (pair[0] === market ? ' active' : '');
      b.textContent = T(pair[1], pair[2]); b.setAttribute('data-label-ar', pair[1]); b.setAttribute('data-label-en', pair[2]);
      b.setAttribute('data-market', pair[0]);
      b.addEventListener('click', function(){ applyMarket(pair[0], false); });
      switchBox.appendChild(b);
    });
  }

  reqSel.addEventListener('change', render);
  reqSel.addEventListener('input', render);
  if(rangeEl && numEl){
    rangeEl.addEventListener('input', function(){ numEl.value = rangeEl.value; render(); });
    numEl.addEventListener('input', function(){
      var v = parseInt(numEl.value, 10);
      if(!isNaN(v)) rangeEl.value = Math.min(1000, Math.max(30, v));
      render();
    });
    numEl.addEventListener('change', function(){
      var v = parseInt(numEl.value, 10);
      if(isNaN(v)) v = 120;
      v = Math.min(1000, Math.max(30, v));
      numEl.value = v; rangeEl.value = v;
    });
  }

  function fire(el){
    ['input','change'].forEach(function(type){
      var ev;
      try{ ev = new Event(type, {bubbles:true}); }
      catch(e){ ev = document.createEvent('Event'); ev.initEvent(type, true, false); }
      el.dispatchEvent(ev);
    });
  }
  /* زر البدء: يعبّئ النموذج (نوع الطلب + نوع الوحدة + المساحة) ويحفظ المسودة بآلية الموقع الحالية ثم يمرّر لقسم النموذج.
     ملاحظة موثقة: form-steps.js لا يصدّر واجهة عامة للذهاب إلى خطوة بعينها (دالة العرض داخلية)،
     لذا لا تُفرض الخطوة ١ برمجيًا — تبقى خطوة المستخدم الحالية كما هي، والتمرير فقط هو ما يحدث. */
  startBtn.addEventListener('click', function(){
    var radios = document.querySelectorAll('input[name="reqType"]');
    Array.prototype.forEach.call(radios, function(r){
      var on = (r.value === reqSel.value);
      if(on && !r.checked){ r.checked = true; fire(r); }
      else if(!on && r.checked){ r.checked = false; }
    });
    var ut = document.getElementById('unitType');
    if(ut && unitSel){ ut.value = unitSel.value; fire(ut); }
    var ar = document.getElementById('area');
    if(ar && numEl){ ar.value = numEl.value; fire(ar); }
    if(typeof saveDraft === 'function') saveDraft();
    var intake = document.getElementById('intake');
    if(intake) intake.scrollIntoView({behavior:'smooth', block:'start'});
    else { try{ localStorage.setItem('dv_prefill', JSON.stringify({reqType:reqSel.value, unitType:unitSel?unitSel.value:'', area:numEl?numEl.value:''})); }catch(e){}
      location.href = '../order/'; }
  });

  document.addEventListener('dv-lang', function(){
    if(switchBox) Array.prototype.forEach.call(switchBox.querySelectorAll('.calc-market-btn'), function(b){ b.textContent = T(b.getAttribute('data-label-ar'), b.getAttribute('data-label-en')); });
    render();
  });
  render();
})();
