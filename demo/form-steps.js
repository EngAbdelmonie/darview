'use strict';
/* دار ڤيو — نموذج الخطوات الخمس (المرحلة ١): تنقّل + تحقق مرحلي + مراجعة أخيرة + زر واتساب العائم.
   يعيد استخدام collect / missingBasic-موزّعة / orderText / fileMeta / saveDraft / CONFIG من app.js — لا يغيّر أي التزام قانوني. */
(function(){
  var steps = Array.prototype.slice.call(document.querySelectorAll('.form-step'));
  if(!steps.length) return;
  var label = document.getElementById('stepLabel'),
      nameEl = document.getElementById('stepName'),
      fill = document.getElementById('progressFill'),
      prevBtn = document.getElementById('prevStepBtn'),
      nextBtn = document.getElementById('nextStepBtn');
  var NAMES = ['نوع الطلب والوحدة','المدخلات والملفات','الذوق والميزانية والغرض','الموعد والتواصل','مراجعة وتأكيد'];
  var AR = ['١','٢','٣','٤','٥'];
  var current = 1;
  var restored = window.__dvRestoredStep || 1;
  if(restored >= 1 && restored <= 5) current = restored;

  /* نفس بنود missingBasic في app.js موزّعة على الخطوات (الخطوة ١ والخطوة ٤ فقط لهما بيانات أساسية) */
  function stepMissing(step, d){
    var m = [];
    if(step === 1){
      if(!d.reqType) m.push({label:'نوع الطلب', id:null});
      if(d.reqType === 'ديكور فراغ واحد' && !d.singleSpace) m.push({label:'تحديد الفراغ المطلوب تصميمه', id:'singleSpace'});
      if(!d.unitType) m.push({label:'نوع الوحدة', id:'unitType'});
      if(!d.area) m.push({label:'المساحة التقريبية', id:'area'});
      if(!d.city) m.push({label:'المدينة', id:'city'});
    }
    if(step === 4){
      if(!d.clientName) m.push({label:'الاسم', id:'clientName'});
      if(!d.contactMethod) m.push({label:'وسيلة التواصل المفضلة', id:'contactMethod'});
      if(!d.contactValue) m.push({label:'بيان التواصل (رقم/بريد)', id:'contactValue'});
    }
    return m;
  }
  function clearMarks(stepEl){
    stepEl.classList.remove('step-invalid');
    Array.prototype.forEach.call(stepEl.querySelectorAll('.missing-field'), function(el){ el.classList.remove('missing-field'); });
    var err = stepEl.querySelector('.step-error');
    if(err){ err.hidden = true; err.textContent = ''; }
  }
  function validate(step){
    var stepEl = steps[step - 1];
    clearMarks(stepEl);
    var miss = stepMissing(step, collect());
    if(!miss.length) return true;
    stepEl.classList.add('step-invalid');
    miss.forEach(function(x){
      if(x.id){ var f = document.getElementById(x.id); if(f) f.classList.add('missing-field'); }
    });
    var err = stepEl.querySelector('.step-error');
    if(err){
      err.textContent = 'لسه ناقص: ' + miss.map(function(x){ return x.label; }).join('، ') + ' — كمّلهم عشان نكمل للخطوة اللي بعدها.';
      err.hidden = false;
    }
    var first = stepEl.querySelector('.missing-field');
    if(first && first.focus) first.focus();
    return false;
  }
  function buildReview(){
    var box = document.getElementById('review-box');
    if(!box) return;
    var temp = {
      orderId: '—', createdAt: new Date().toISOString(), status: 'مراجعة قبل الإرسال',
      data: collect(),
      files: fileMeta(document.getElementById('files')),
      refFiles: fileMeta(document.getElementById('refFiles')),
      missing: []
    };
    /* نفس نص الطلب الكامل في app.js بعد حذف سطور الترويسة (رقم/تاريخ/حالة) */
    box.textContent = orderText(temp).split('\n').slice(4).join('\n');
  }
  function show(step, focusFirst){
    current = step;
    window.__dvStep = step;
    steps.forEach(function(el, i){ el.hidden = (i !== step - 1); });
    if(label) label.textContent = 'خطوة ' + AR[step - 1] + ' من ٥';
    if(nameEl) nameEl.textContent = NAMES[step - 1];
    if(fill) fill.style.width = (step / 5 * 100) + '%';
    if(prevBtn) prevBtn.disabled = (step === 1);
    if(nextBtn) nextBtn.hidden = (step === 5);
    if(step === 5) buildReview();
    if(typeof saveDraft === 'function') saveDraft();
    if(focusFirst){
      var f = steps[step - 1].querySelector('input, select, textarea');
      if(f && f.focus) f.focus({preventScroll: true});
    }
  }
  if(nextBtn) nextBtn.addEventListener('click', function(){
    if(validate(current)){
      show(current + 1, true);
      steps[current - 1].scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  });
  if(prevBtn) prevBtn.addEventListener('click', function(){
    if(current > 1){ clearMarks(steps[current - 1]); show(current - 1, true); }
  });
  /* مسح إبراز أي حقل فور تعبئته */
  steps.forEach(function(stepEl){
    function wipe(e){ if(e.target && e.target.classList) e.target.classList.remove('missing-field'); }
    stepEl.addEventListener('input', wipe);
    stepEl.addEventListener('change', wipe);
  });
  show(current, false);

  /* زر واتساب العائم + شريط إجراء الهاتف — لا يظهران إطلاقًا قبل ضبط رقم الاستقبال في CONFIG (app.js) */
  if(typeof CONFIG !== 'undefined' && CONFIG.WHATSAPP){
    var link = 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent('عندي وحدة وعايز أعرف خطوات التصميم');
    var fl = document.getElementById('waFloat'),
        bar = document.getElementById('mobileBar'),
        wb = document.getElementById('waBarBtn');
    if(fl){ fl.href = link; fl.hidden = false; }
    if(wb){ wb.href = link; }
    if(bar){ bar.hidden = false; document.body.classList.add('has-mobile-bar'); }
  }
})();
