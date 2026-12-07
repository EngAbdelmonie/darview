/* DarView — المرحلة ٤: اختبار ذوق بصري من ٥ أسئلة بالصور.
   النتيجة تُعبّأ في حقل «الأسلوب» بالنموذج (select#style) وتحفظ المسودة بآليتها الحالية.
   كل الصور نماذج توضيحية موسومة كذلك في الصفحة. */
(function () {
  'use strict';
  var QUESTIONS = [
    { q: 'أي غرفة معيشة أقرب لقلبك؟', opts: [
      { img: 'images/demo/living-after.webp', alt: 'غرفة معيشة مودرن دافئة', label: 'مودرن دافئ ومريح', style: 'مودرن', tag: 'مودرن دافئ' },
      { img: 'images/demo/villa-neoclassic.webp', alt: 'غرفة نوم نيوكلاسيك فخمة', label: 'فخامة كلاسيكية حديثة', style: 'نيوكلاسيك', tag: 'نيوكلاسيك فاخر' } ] },
    { q: 'أي لوحة ألوان تريح عينك أكثر؟', opts: [
      { img: 'images/quiz/scandi.webp', alt: 'فراغ فاتح بألوان منعشة', label: 'فاتحة ومنعشة', tag: 'ألوان فاتحة منعشة' },
      { img: 'images/quiz/moody.webp', alt: 'فراغ داكن فاخر', label: 'داكنة ودرامية', tag: 'ألوان داكنة درامية' } ] },
    { q: 'تحب الفراغ يكون إحساسه إيه؟', opts: [
      { img: 'images/quiz/minimal.webp', alt: 'فراغ بسيط ومرتب', label: 'بسيط ومرتب بلا زحمة', tag: 'بساطة مرتبة' },
      { img: 'images/quiz/cozy.webp', alt: 'فراغ دافئ غني بالتفاصيل', label: 'دافئ وغني بالتفاصيل', tag: 'دفء وغنى بالتفاصيل' } ] },
    { q: 'أي خامات تجذبك أكثر؟', opts: [
      { img: 'images/demo/apartment-modern.webp', alt: 'مطبخ بخامات خشبية فاتحة', label: 'خشب طبيعي فاتح', tag: 'خامات خشبية طبيعية' },
      { img: 'images/quiz/moody.webp', alt: 'فراغ برخام ولمسات معدنية', label: 'رخام ولمسات معدنية', tag: 'رخام ولمسات معدنية' } ] },
    { q: 'إضاءتك المفضلة؟', opts: [
      { img: 'images/quiz/scandi.webp', alt: 'فراغ بإضاءة طبيعية نهارية', label: 'طبيعية نهارية واسعة', tag: 'إضاءة طبيعية' },
      { img: 'images/demo/living-after.webp', alt: 'فراغ بإضاءة مخفية دافئة', label: 'مخفية دافئة ومسائية', tag: 'إضاءة مخفية دافئة' } ] }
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
    progEl.textContent = 'سؤال ' + (step + 1) + ' من ' + QUESTIONS.length;
    qEl.textContent = item.q;
    optsEl.innerHTML = '';
    item.opts.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-opt' + (answers[step] === i ? ' chosen' : '');
      var img = document.createElement('img');
      img.src = opt.img; img.alt = opt.alt; img.loading = 'lazy'; img.width = 1200; img.height = 675;
      var span = document.createElement('span');
      span.textContent = opt.label;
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
    var profile = picks[0].tag;
    var desc = 'ذوقك يميل إلى ' + picks.map(function (p) { return p.tag; }).join('، ') +
      '. هنصمم وحدتك على الأسلوب ده، وهنأكده معاك في مكالمة التوضيح قبل أي تنفيذ.';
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
  });
  render();
})();
