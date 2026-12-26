/* DarView — المرحلة ٤: اختبار ذوق بصري من ٥ أسئلة بالصور.
   النتيجة تُعبّأ في حقل «الأسلوب» بالنموذج (select#style) وتحفظ المسودة بآليتها الحالية.
   كل الصور نماذج توضيحية موسومة كذلك في الصفحة.
   ثنائي اللغة (قانون المالك ٢٠٢٦-١٢-١٠): الوضع الإنجليزي كله إنجليزي. */
(function () {
  'use strict';
  var T = function (ar, en) { return window.DV_T ? window.DV_T(ar, en) : ar; };
  var QUESTIONS = [
    { q: 'أي غرفة معيشة أقرب لقلبك؟', qEn: 'Which living room appeals to you most?', opts: [
      { img: (window.DV_BASE||'')+'images/demo/living-after.webp', alt: 'غرفة معيشة مودرن دافئة', altEn: 'Warm modern living room', label: 'مودرن دافئ ومريح', labelEn: 'Warm, comfortable modern', style: 'مودرن', tag: 'مودرن دافئ', tagEn: 'Warm modern' },
      { img: (window.DV_BASE||'')+'images/demo/villa-neoclassic.webp', alt: 'غرفة نوم نيوكلاسيك فخمة', altEn: 'Luxurious neoclassic bedroom', label: 'فخامة كلاسيكية حديثة', labelEn: 'Modern classic luxury', style: 'نيوكلاسيك', tag: 'نيوكلاسيك فاخر', tagEn: 'Luxurious neoclassic' } ] },
    { q: 'أي لوحة ألوان تريح عينك أكثر؟', qEn: 'Which color palette rests your eyes most?', opts: [
      { img: (window.DV_BASE||'')+'images/quiz/scandi.webp', alt: 'فراغ فاتح بألوان منعشة', altEn: 'Bright space with refreshing colors', label: 'فاتحة ومنعشة', labelEn: 'Light and refreshing', tag: 'ألوان فاتحة منعشة', tagEn: 'light, refreshing colors' },
      { img: (window.DV_BASE||'')+'images/quiz/moody.webp', alt: 'فراغ داكن فاخر', altEn: 'Dark, luxurious space', label: 'داكنة ودرامية', labelEn: 'Dark and dramatic', tag: 'ألوان داكنة درامية', tagEn: 'dark, dramatic colors' } ] },
    { q: 'تحب الفراغ يكون إحساسه إيه؟', qEn: 'How should the space feel?', opts: [
      { img: (window.DV_BASE||'')+'images/quiz/minimal.webp', alt: 'فراغ بسيط ومرتب', altEn: 'Simple, tidy space', label: 'بسيط ومرتب بلا زحمة', labelEn: 'Simple and tidy, uncluttered', tag: 'بساطة مرتبة', tagEn: 'tidy simplicity' },
      { img: (window.DV_BASE||'')+'images/quiz/cozy.webp', alt: 'فراغ دافئ غني بالتفاصيل', altEn: 'Warm space rich in detail', label: 'دافئ وغني بالتفاصيل', labelEn: 'Warm and rich in detail', tag: 'دفء وغنى بالتفاصيل', tagEn: 'warmth and rich detail' } ] },
    { q: 'أي خامات تجذبك أكثر؟', qEn: 'Which materials attract you most?', opts: [
      { img: (window.DV_BASE||'')+'images/demo/apartment-modern.webp', alt: 'مطبخ بخامات خشبية فاتحة', altEn: 'Kitchen with light wood materials', label: 'خشب طبيعي فاتح', labelEn: 'Light natural wood', tag: 'خامات خشبية طبيعية', tagEn: 'natural wood materials' },
      { img: (window.DV_BASE||'')+'images/quiz/moody.webp', alt: 'فراغ برخام ولمسات معدنية', altEn: 'Space with marble and metal touches', label: 'رخام ولمسات معدنية', labelEn: 'Marble and metal touches', tag: 'رخام ولمسات معدنية', tagEn: 'marble and metal touches' } ] },
    { q: 'إضاءتك المفضلة؟', qEn: 'Your preferred lighting?', opts: [
      { img: (window.DV_BASE||'')+'images/quiz/scandi.webp', alt: 'فراغ بإضاءة طبيعية نهارية', altEn: 'Space with natural daylight', label: 'طبيعية نهارية واسعة', labelEn: 'Wide natural daylight', tag: 'إضاءة طبيعية', tagEn: 'natural lighting' },
      { img: (window.DV_BASE||'')+'images/demo/living-after.webp', alt: 'فراغ بإضاءة مخفية دافئة', altEn: 'Space with warm concealed lighting', label: 'مخفية دافئة ومسائية', labelEn: 'Warm concealed evening light', tag: 'إضاءة مخفية دافئة', tagEn: 'warm concealed lighting' } ] }
  ];
  var box = document.getElementById('quizBox');
  var result = document.getElementById('quizResult');
  if (!box || !result) return;
  var qEl = document.getElementById('quizQ');
  var optsEl = document.getElementById('quizOpts');
  var progEl = document.getElementById('quizProgress');
  var backBtn = document.getElementById('quizBack');
  var answers = [];
  var step = 0;

  function render() {
    var item = QUESTIONS[step];
    progEl.textContent = T('سؤال ' + (step + 1) + ' من ' + QUESTIONS.length,
                           'Question ' + (step + 1) + ' of ' + QUESTIONS.length);
    qEl.textContent = T(item.q, item.qEn);
    optsEl.innerHTML = '';
    item.opts.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-opt' + (answers[step] === i ? ' chosen' : '');
      var img = document.createElement('img');
      img.src = opt.img; img.alt = T(opt.alt, opt.altEn); img.loading = 'lazy'; img.width = 1200; img.height = 675;
      var span = document.createElement('span');
      span.textContent = T(opt.label, opt.labelEn);
      b.appendChild(img); b.appendChild(span);
      b.addEventListener('click', function () {
        answers[step] = i;
        if (step < QUESTIONS.length - 1) { step++; render(); }
        else showResult();
      });
      optsEl.appendChild(b);
    });
    backBtn.hidden = step === 0;
  }
  backBtn.addEventListener('click', function () { if (step > 0) { step--; render(); } });

  function chosenTags() { return answers.map(function (a, i) { return QUESTIONS[i].opts[a]; }); }
  function showResult() {
    var picks = chosenTags();
    var profile = T(picks[0].tag, picks[0].tagEn);
    var desc = T('ذوقك يميل إلى ' + picks.map(function (p) { return p.tag; }).join('، ') +
      '. هنصمم وحدتك على الأسلوب ده، وهنأكده معاك في مكالمة التوضيح قبل أي تنفيذ.',
      'Your taste leans toward ' + picks.map(function (p) { return p.tagEn; }).join(', ') +
      '. We will design your unit in this style and confirm it with you on the clarification call before any execution.');
    document.getElementById('quizProfile').textContent = profile;
    document.getElementById('quizDesc').textContent = desc;
    box.hidden = true;
    result.hidden = false;
    try { localStorage.setItem('dv_quiz_profile_v1', JSON.stringify({ profile: profile, desc: desc })); } catch (e) {}
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  document.getElementById('quizRestart').addEventListener('click', function () {
    answers = []; step = 0;
    result.hidden = true; box.hidden = false;
    render();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.getElementById('quizApply').addEventListener('click', function () {
    var picks = chosenTags();
    var styleSel = document.getElementById('style');
    if (styleSel && picks[0].style) {
      styleSel.value = picks[0].style;
      styleSel.dispatchEvent(new Event('change', { bubbles: true }));
      styleSel.dispatchEvent(new Event('input', { bubbles: true }));
    }
    var intake = document.getElementById('intake');
    if (intake) intake.scrollIntoView({ behavior: 'smooth' });
    else { try { localStorage.setItem('dv_prefill', JSON.stringify({ style: picks[0].style || '' })); } catch (e) {}
      location.href = '../order/'; }
  });
  document.addEventListener('dv-lang', function () {
    if (!result.hidden && answers.length === QUESTIONS.length) {
      var keep = result.hidden; showResult(); result.hidden = keep;
    } else render();
  });
  render();
})();
