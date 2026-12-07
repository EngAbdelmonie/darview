'use strict';
/* دار ڤيو — حاسبة سعر التصميم الفورية + آلية تبديل السوق (المرحلة ٢).
   الأسعار تُقرأ من DV_DATA (data.js) — مصدر الأسعار الواحد الذي يقرأ منه محضر الفهم أيضًا.
   أسعار مصر ثابتة للوحدة الواحدة في كل درجة: لا تتغير بالمساحة إطلاقًا، والمنزلق لتجهيز بيانات الطلب فقط.
   تبديل السوق: ما دام DV_DATA.prices.SA فارغًا (null) لا تُبنى أي أزرار تبديل ولا يظهر أي سعر بعملة أخرى
   في أي مكان؛ وعند ضبطه مستقبلًا بنفس البنية تُبنى أزرار مصر/السعودية هنا تلقائيًا وتتبدل الأسعار
   والعملة بصيغ Intl.NumberFormat الخاصة بكل سوق، دون أي تعديل في هذا الملف. */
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
      tier4El = document.getElementById('calcTier4'),
      startBtn = document.getElementById('calcStartBtn'),
      switchBox = document.getElementById('calcMarketSwitch');
  if(!reqSel || !priceEl || !startBtn) return;

  var market = 'EG';
  function locale(){ return market === 'SA' ? 'ar-SA' : 'ar-EG'; }
  function fmtPrice(n){ return new Intl.NumberFormat(locale()).format(n); }

  function render(){
    var tiers = prices[market].tiers;
    var t = tiers[reqSel.value] || tiers['تصميم شقة/فيلا'];
    if(!t) return;
    tierEl.textContent = t.tier;
    priceEl.textContent = fmtPrice(t.price) + ' ' + prices[market].currency;
    etaEl.textContent = t.eta;
    if(t.note){ noteEl.textContent = 'تنبيه: ' + t.note; noteEl.hidden = false; }
    else { noteEl.textContent = ''; noteEl.hidden = true; }
    /* تنبيه الدرجة الرابعة يظهر فقط حين تنطبق: فوق الدرجة الثالثة (العرض الكامل) وفي سوق مصر */
    tier4El.hidden = !(market === 'EG' && t.tier.indexOf('الدرجة الثالثة') === 0);
  }

  /* آلية تبديل السوق — خاملة تمامًا الآن لأن prices.SA فارغة؛ تُبنى الأزرار فقط عند توفر أسعار معتمدة */
  if(prices.SA && switchBox){
    switchBox.hidden = false;
    [['EG','مصر'],['SA','السعودية']].forEach(function(pair){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost calc-market-btn' + (pair[0] === market ? ' active' : '');
      b.textContent = pair[1];
      b.setAttribute('data-market', pair[0]);
      b.addEventListener('click', function(){
        market = pair[0];
        Array.prototype.forEach.call(switchBox.querySelectorAll('.calc-market-btn'), function(x){
          x.classList.toggle('active', x.getAttribute('data-market') === market);
        });
        render();
      });
      switchBox.appendChild(b);
    });
  }

  reqSel.addEventListener('change', render);
  reqSel.addEventListener('input', render);
  if(rangeEl && numEl){
    rangeEl.addEventListener('input', function(){ numEl.value = rangeEl.value; });
    numEl.addEventListener('input', function(){
      var v = parseInt(numEl.value, 10);
      if(!isNaN(v)) rangeEl.value = Math.min(1000, Math.max(30, v));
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
  });

  render();
})();
