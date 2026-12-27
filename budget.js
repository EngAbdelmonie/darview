'use strict';
/* دار ڤيو — حاسبة الميزانية الشاملة (دراسة QC-2026-2098، اختبار شهية 14 يومًا من 2026-12-27).
   ثلاث طبقات لا تختلط: أتعاب معتمدة من DV_DATA فقط + احتياطي معلن يختاره العميل +
   ظرف أثاث وخامات بنسب تخطيطية. نموذج توضيحي: لا أسعار منتجات ولا ادعاء شراء. */
(function(){
  var prices = window.DV_DATA && window.DV_DATA.prices;
  var root = document.getElementById('budgetCalc');
  if(!prices || !prices.EG || !root) return;
  var T = function(ar,en){ return window.DV_T ? window.DV_T(ar,en) : ar; };
  var CATS = [
    ['كنبة رئيسية','Main sofa',28,1],['تخزين ووحدة تلفاز','Storage and TV unit',12,1],
    ['دهان ومعالجة حائط','Paint and wall treatment',10,2],['ستائر','Curtains',9,2],
    ['سجادة','Rug',8,2],['إضاءة','Lighting',8,2],['احتياطي تبديل قطعة','Swap reserve',8,3],
    ['طاولة وسط وجانبية','Coffee and side tables',7,3],['ديكور ولوحات','Decor and art',6,3],
    ['نباتات وإكسسوار','Plants and accessories',4,3]
  ];
  var TIERKEYS = ['مخطط هندسي (توزيع وفرش)','تصميم شقة/فيلا','تشطيبات'];
  var market = (window.DV_getMarket && window.DV_getMarket()) || 'EG';
  var el = {};
  ['bTitle','bNote','bBudgetLabel','bBudget','bTierLabel','bTier','bReserveLabel','bReserve','bOut','bWa'].forEach(function(id){ el[id]=document.getElementById(id); });
  function locale(){ return (window.DV_LANG && window.DV_LANG()==='en') ? 'en-US' : (market==='SA'?'ar-SA':'ar-EG'); }
  function fmt(n){ return new Intl.NumberFormat(locale()).format(Math.round(n)); }
  function cur(){ return T(prices[market].currency, prices[market].currencyEn); }
  function fee(){
    var t = prices[market].tiers[TIERKEYS[parseInt(el.bTier.value,10)||0]];
    return t ? t.price : 0;
  }
  function render(){
    el.bTitle.textContent = T('ميزانيتك أولًا، وقائمتك حقيقية','Your budget first, your list real');
    el.bNote.textContent = T('نموذج توضيحي: اكتب ميزانيتك الشاملة، ونوزعها على أتعابنا المعتمدة واحتياطي معلن وظرف أثاث وخامات بنسب تخطيطية. أسعار القطع نفسها تُسعّر من مصادر بيع حقيقية وقت التنفيذ، بلا أسعار مخترعة وبلا ادعاء شراء.',
      'Illustrative model: enter your all-in budget and we split it into our approved fee, a declared reserve, and a furniture and materials envelope by planning percentages. Item prices themselves are priced from real sellers at execution, with no invented prices and no claim of purchase.');
    el.bBudgetLabel.textContent = T('ميزانيتك الشاملة','Your all-in budget') + ' (' + cur() + ')';
    el.bTierLabel.textContent = T('درجة التصميم','Design tier');
    el.bReserveLabel.textContent = T('احتياطي نقل وتركيب وفروق أسعار','Reserve for delivery, installation and price differences') + ' %';
    var tierNames = [T('الدرجة الأولى — المخطط','Tier 1 — The Layout'),T('الدرجة الثانية — التصميم','Tier 2 — The Design'),T('الدرجة الثالثة — العرض الكامل','Tier 3 — The Full Presentation')];
    Array.prototype.forEach.call(el.bTier.options, function(o,i){ o.textContent = tierNames[i]; });
    var budget = parseFloat(el.bBudget.value) || 0;
    var reservePct = Math.min(50, Math.max(0, parseFloat(el.bReserve.value) || 0));
    var reserve = budget * reservePct / 100;
    var f = fee();
    var envelope = budget - reserve - f;
    var html = '';
    function row(label, val, strong){
      return '<div class="b-row'+(strong?' b-strong':'')+'"><span>'+label+'</span><strong>'+fmt(val)+' '+cur()+'</strong></div>';
    }
    html += row(T('ميزانيتك الشاملة','Your all-in budget'), budget, true);
    html += row(T('أتعاب دار ڤيو المعتمدة','DarView approved fee'), f);
    html += row(T('الاحتياطي المعلن','Declared reserve')+' ('+fmt(reservePct)+'%)', reserve);
    html += row(T('ظرف الأثاث والخامات','Furniture and materials envelope'), envelope, true);
    if(envelope < 0){
      html += '<p class="warn">'+T('ميزانيتك أقل من الأتعاب والاحتياطي معًا، فلا يتبقى ظرف أثاث. جرّب درجة أخف أو احتياطيًا أقل أو ميزانية أكبر، وكلمنا واتساب ونرتبها معاك.',
        'Your budget is below the fee plus reserve, leaving no furniture envelope. Try a lighter tier, a smaller reserve, or a larger budget, and message us on WhatsApp and we will sort it with you.')+'</p>';
    } else {
      html += '<div class="b-cats">';
      var allocated = 0;
      CATS.forEach(function(c,i){
        var v = (i === CATS.length-1) ? envelope - allocated : Math.round(envelope * c[2] / 100);
        allocated += v;
        html += '<div class="b-row"><span>'+T(c[0],c[1])+' · '+fmt(c[2])+'% · '+T('أولوية','Priority')+' '+fmt(c[3])+'</span><strong>'+fmt(v)+' '+cur()+'</strong></div>';
      });
      html += '</div><p class="calc-note">'+T('النسب ظرف تخطيط لا أسعار منتجات، والمجموع مضبوط على ظرفك بالضبط. قائمة الشراء الكاملة بمواصفة ومقاس وأولوية وحالة عندي أو أشتري أو أبدّل تأتي مع درجتك.',
        'The percentages are a planning envelope, not product prices, and they sum exactly to your envelope. The full shopping list with spec, size, priority and owned, buy or swap status comes with your tier.')+'</p>';
    }
    el.bOut.innerHTML = html;
    var msg = T('أنا جاي من حاسبة ميزانية دار ڤيو، ميزانيتي الشاملة ','I came from the DarView budget calculator, my all-in budget is ')
      + fmt(budget)+' '+cur()+'، '+tierNames[parseInt(el.bTier.value,10)||0]
      + T('، وظرف الأثاث والخامات ',' and the furniture and materials envelope is ')+fmt(Math.max(0,envelope))+' '+cur();
    el.bWa.href = 'https://wa.me/201156307605?text=' + encodeURIComponent(msg);
    el.bWa.textContent = T('ابعت ميزانيتك واتساب','Send your budget on WhatsApp');
  }
  ['input','change'].forEach(function(ev){
    el.bBudget.addEventListener(ev, render);
    el.bTier.addEventListener(ev, render);
    el.bReserve.addEventListener(ev, render);
  });
  document.addEventListener('dv-lang', render);
  document.addEventListener('dv-market', function(e){ if(e.detail==='EG'||e.detail==='SA'){ market=e.detail; render(); } });
  render();
})();
