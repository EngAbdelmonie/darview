/* ============================================================
   دار ڤيو — طبقة الوضع التجريبي (Demo)
   نسخة مطابقة للموقع الحقيقي، لكن:
   - كل الطلبات وهمية: أرقامها تبدأ بـ DV-DEMO وتُحفظ في مفاتيح تخزين منفصلة.
   - لا يُرسل أي شيء فعليًا: أزرار واتساب/البريد تعرض «محاكاة» للنص الذي كان سيُرسل.
   - سيناريوهات عملاء جاهزة تُشغَّل تلقائيًا من أول ضغطة حتى تأكيد الاستلام.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var running = false, stopFlag = false;

  /* ---------- محاكاة الإرسال (يستدعيها app.js المعدّل في نسخة الديمو) ---------- */
  window.DV_DEMO_SEND = function (channel, text, order) {
    var box = $('demoSendBox'), pre = $('demoSendText'), ch = $('demoSendChannel');
    if (!box) return;
    ch.textContent = 'محاكاة إرسال عبر ' + channel + ' — طلب ' + (order ? order.orderId : '');
    pre.textContent = text;
    box.hidden = false;
  };

  /* ---------- أدوات الملء ---------- */
  function fire(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function setText(id, val) { var el = $(id); if (el && val != null) { el.value = val; fire(el); } }
  function setSelectText(id, subs) {
    var el = $(id); if (!el) return;
    subs = Array.isArray(subs) ? subs : [subs];
    for (var i = 0; i < el.options.length; i++) {
      var t = (el.options[i].text || '') + '|' + (el.options[i].value || '');
      for (var j = 0; j < subs.length; j++) if (t.indexOf(subs[j]) >= 0) { el.selectedIndex = i; fire(el); return; }
    }
  }
  function setSelectValue(id, val) { var el = $(id); if (el) { el.value = val; fire(el); } }
  function setRadio(name, sub) {
    var rs = document.querySelectorAll('input[name="' + name + '"]');
    for (var i = 0; i < rs.length; i++) {
      if ((rs[i].value || '').indexOf(sub) >= 0) { rs[i].click(); return; }
    }
    if (rs.length) rs[0].click();
  }
  function checkKind(sub) {
    var cs = document.querySelectorAll('.inputKind');
    for (var i = 0; i < cs.length; i++) if ((cs[i].value || '').indexOf(sub) >= 0 && !cs[i].checked) cs[i].click();
  }
  function scrollTo(el) { try { if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }

  /* ---------- السرد ---------- */
  var narrateEl, narrateText;
  async function say(text, ms) {
    if (narrateEl) { narrateEl.hidden = false; narrateText.textContent = text; }
    await sleep(ms || 900);
    if (stopFlag) throw new Error('stopped');
  }

  /* ---------- السيناريوهات ---------- */
  var SCENARIOS = [
    {
      id: 'eg-apartment', title: 'شقة على الطوب — القاهرة الجديدة',
      who: 'عميل مصر • تصميم كامل (الدرجة الثانية)', market: 'EG',
      calcReq: 'تصميم شقة/فيلا', area: 120, expectEGP: 18900, expectText: '١٨٬٩٠٠ جنيه — الدرجة الثانية',
      quiz: [0, 0, 1, 0, 1],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '120'); setText('rooms', '3'); setText('baths', '2');
        setText('city', 'القاهرة الجديدة'); setText('district', 'التجمع الخامس'); setText('floor', '3');
        setSelectText('unitState', ['طوب', 'محارة', 'قائمة']);
        setText('singleSpace', ''); setText('colors', 'أبيض وبيج ولمسات خشبية');
        setText('measurements', 'شقة ١٢٠م: ريسبشن قطعتين + ٣ غرف + مطبخ + ٢ حمام — أبعاد تقريبية من مخطط المطور.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'أحمد سامي — عميل تجريبي'); setText('country', 'مصر');
        setText('targetDate', '2027-03-01'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '0100 000 0000');
        checkKind('مخطط');
      }
    },
    {
      id: 'sa-villa', title: 'فيلا كبيرة — الرياض (فوق سقف الدرجة)',
      who: 'عميل السعودية • العرض الكامل (الدرجة الثالثة) • مساحة تتجاوز السقف', market: 'SA',
      calcReq: 'تشطيبات', area: 350, expectSAR: 5900, expectText: '٥٬٩٠٠ ريال شامل الضريبة (٣٬٩٠٠ + زيادة ١٠٠م × ٢٠)',
      quiz: [1, 1, 0, 1, 0],
      fill: function () {
        setSelectText('unitType', ['فيلا']); setText('area', '350'); setText('rooms', '5'); setText('baths', '4');
        setText('city', 'الرياض'); setText('district', 'حي النرجس'); setText('floor', 'أرضي + أول');
        setSelectText('unitState', ['عظم', 'طوب', 'قائمة']);
        setText('colors', 'رمادي دافئ وأبيض عاجي');
        setText('measurements', 'فيلا ٣٥٠م دورين: مجلس + صالة عائلية + ٤ غرف نوم + غرفة خادمة — مخطط معماري PDF متاح.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'خالد العتيبي — عميل تجريبي'); setText('country', 'السعودية');
        setText('targetDate', '2027-04-15'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '+966 50 000 0000');
        checkKind('مخطط');
      }
    },
    {
      id: 'eg-room', title: 'غرفة معيشة واحدة — مدينة نصر',
      who: 'عميل مصر • ديكور فراغ واحد (الدرجة الثانية)', market: 'EG',
      calcReq: 'ديكور فراغ واحد', area: 45, expectEGP: 18900, expectText: '١٨٬٩٠٠ جنيه — فراغ واحد بدرجة التصميم',
      quiz: [2, 0, 0, 2, 0],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '45'); setText('rooms', '1'); setText('baths', '1');
        setText('city', 'مدينة نصر'); setText('district', 'الحي الثامن'); setText('floor', '5');
        setSelectText('unitState', ['قائمة', 'سكن', 'طوب']);
        setText('singleSpace', 'غرفة المعيشة'); setText('colors', 'أخضر زيتوني وبيج');
        setText('measurements', 'غرفة معيشة ٥×٤م تقريبًا، شباك واحد كبير على الشارع.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'منى حسن — عميلة تجريبية'); setText('country', 'مصر');
        setText('targetDate', '2027-02-10'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '0100 000 0001');
      }
    },
    {
      id: 'eg-cafe', title: 'مقهى تجاري — مصر الجديدة',
      who: 'عميل مصر • وحدة تجارية • العرض الكامل (الدرجة الثالثة)', market: 'EG',
      calcReq: 'تشطيبات', area: 180, expectEGP: 24900, expectText: '٢٤٬٩٠٠ جنيه — الدرجة الثالثة',
      quiz: [1, 2, 1, 1, 2],
      fill: function () {
        setSelectText('unitType', ['مقهى', 'تجاري', 'مطعم', 'محل']); setText('area', '180'); setText('rooms', ''); setText('baths', '2');
        setText('city', 'القاهرة'); setText('district', 'مصر الجديدة'); setText('floor', 'أرضي');
        setSelectText('unitState', ['طوب', 'قائمة', 'محارة']);
        setText('colors', 'هوية بصرية: بني غامق ونحاسي');
        setText('measurements', 'محل ١٨٠م بواجهة ٩م على شارع رئيسي — صالة + بار تحضير + مخزن + ٢ حمام.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'شركة روف كافيه — عميل تجريبي'); setText('country', 'مصر');
        setText('targetDate', '2027-05-01'); setSelectText('contactMethod', ['بريد', 'واتساب']); setText('contactValue', 'demo@roofcafe.example');
        checkKind('صور');
      }
    },
    {
      id: 'sa-apartment', title: 'شقة ١٢٠م — جدة (داخل سقف الدرجة)',
      who: 'عميل السعودية • العرض الكامل (الدرجة الثالثة) • سعر ثابت داخل السقف', market: 'SA',
      calcReq: 'تشطيبات', area: 120, expectSAR: 3900, expectText: '٣٬٩٠٠ ريال شامل الضريبة — سعر ثابت',
      quiz: [0, 1, 2, 0, 0],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '120'); setText('rooms', '3'); setText('baths', '2');
        setText('city', 'جدة'); setText('district', 'حي الروضة'); setText('floor', '2');
        setSelectText('unitState', ['قائمة', 'طوب', 'محارة']);
        setText('colors', 'أبيض وسماوي فاتح');
        setText('measurements', 'شقة ١٢٠م في عمارة سكنية — صور حالية للوحدة متاحة.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'سارة الأحمدي — عميلة تجريبية'); setText('country', 'السعودية');
        setText('targetDate', '2027-03-20'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '+966 55 000 0000');
        checkKind('صور');
      }
    },
    {
      id: 'eg-plan', title: 'مخطط توزيع فقط — الجيزة (أسرع درجة)',
      who: 'عميل مصر • الدرجة الأولى — المخطط • تسليم ٣–٤ أيام عمل', market: 'EG',
      calcReq: 'مخطط هندسي (توزيع وفرش)', area: 90, expectEGP: 5400, expectText: '٥٬٤٠٠ جنيه — الدرجة الأولى',
      quiz: null,
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '90'); setText('rooms', '2'); setText('baths', '1');
        setText('city', 'الجيزة'); setText('district', 'الهرم'); setText('floor', '4');
        setSelectText('unitState', ['طوب', 'قائمة', 'محارة']);
        setText('colors', '');
        setText('measurements', 'شقة ٩٠م: ريسبشن + غرفتين + مطبخ + حمام — كروكي يدوي متاح.');
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', 'محمود علي — عميل تجريبي'); setText('country', 'مصر');
        setText('targetDate', '2027-01-25'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '0100 000 0002');
        checkKind('كروكي');
      }
    }
  ];

  /* ---------- تشغيل السيناريو ---------- */
  async function runScenario(sc, full) {
    if (running) return;
    running = true; stopFlag = false;
    try {
      await say('🎬 بدء سيناريو: ' + sc.title + ' — ' + sc.who, 1200);
      /* ١) الحاسبة: السوق + الدرجة + المساحة */
      var sw = document.querySelector('.calc-market-btn[data-market="' + sc.market + '"]');
      if (sw) sw.click();
      setSelectValue('calcReqType', sc.calcReq);
      var rng = $('calcAreaRange'), num = $('calcAreaNum');
      if (rng) { rng.value = sc.area; fire(rng); }
      if (num) { num.value = sc.area; fire(num); }
      scrollTo($('calc'));
      await say('🧮 الحاسبة: السوق ' + (sc.market === 'SA' ? 'السعودية' : 'مصر') + ' — السعر المعروض الآن: ' + (($('calcPrice') || {}).textContent || ''), 1600);
      var startBtn = $('calcStartBtn');
      if (startBtn) { startBtn.click(); await say('➡️ ضغطنا «ابدأ بهذا السعر» — الحاسبة ملأت نوع الطلب والوحدة والمساحة في النموذج تلقائيًا.', 1300); }
      /* ٢) اختبار الذوق */
      if (sc.quiz) {
        scrollTo($('quiz')); await sleep(500);
        for (var q = 0; q < sc.quiz.length; q++) {
          var opts = $('quizOpts') ? $('quizOpts').querySelectorAll('button') : [];
          if (!opts.length) break;
          opts[Math.min(sc.quiz[q], opts.length - 1)].click();
          await say('🎨 اختبار الذوق: إجابة السؤال ' + (q + 1) + ' من ' + sc.quiz.length, 800);
        }
        var apply = $('quizApply');
        if (apply && !apply.hidden) { apply.click(); await say('🎨 طبّقنا ملف الذوق الناتج على خانة «النمط المفضل» في النموذج.', 1100); }
      }
      /* ٣) ملء النموذج */
      sc.fill();
      if (window.__dvSaveDraft) { try { window.__dvSaveDraft(); } catch (e) {} }
      scrollTo($('intake'));
      await say('📝 اتملأ نموذج الطلب كاملًا ببيانات العميل التجريبي — بنمشي دلوقتي في الخطوات الخمس.', 1400);
      if (!full) { await say('✅ انتهى الملء التلقائي — تقدر تكمل بنفسك من هنا، أو شغّل «تشغيل كامل» لأي سيناريو.', 1600); return; }
      /* ٤) المشي في الخطوات */
      for (var s = 0; s < 6; s++) {
        var next = $('nextStepBtn');
        if (!next || next.hidden) break;
        var lbl = $('stepLabel');
        next.click();
        await say('👣 ' + (lbl ? lbl.textContent : 'الخطوة التالية'), 1000);
        var err = document.querySelector('.form-step:not([hidden]) .step-error');
        if (err && !err.hidden && err.textContent) { await say('⛔ توقف عند تحقق: ' + err.textContent, 2200); return; }
      }
      /* ٥) الإرسال + محضر الفهم */
      var submit = $('submitBtn');
      if (submit) { submit.click(); await sleep(900); }
      var res = $('submit-result');
      var oid = '';
      if (res && res.textContent) { var m = res.textContent.match(/DV-DEMO-\d+-\d+/); if (m) oid = m[0]; }
      if (!oid) { await say('⛔ لم يظهر رقم طلب تجريبي — راجع النموذج يدويًا.', 2200); return; }
      await say('📄 اتولّد الطلب ' + oid + ' وظهر محضر الفهم بالسعر والموعد — بنسجّل إقرار القراءة دلوقتي.', 1600);
      var ack = $('ackBox');
      if (ack && !ack.checked) ack.click();
      await sleep(700);
      var pay = $('payBtn');
      if (pay && !pay.hidden) { pay.click(); await sleep(700); }
      scrollTo($('receipt'));
      await say('🏁 اكتمل السيناريو: الطلب ' + oid + ' اتأكد استلامه (بدون أي دفع فعلي). جرّب أزرار الإرسال تحت الطلب — هتشوف محاكاة للنص اللي كان هيوصل فعليًا.', 3000);
      var wa = $('waBtn');
      if (wa && !wa.hidden) { wa.click(); }
    } catch (e) {
      if (e.message !== 'stopped') console.error(e);
    } finally {
      running = false;
      setTimeout(function () { if (narrateEl && !running) narrateEl.hidden = true; }, 4500);
    }
  }

  /* ---------- بناء الواجهة ---------- */
  function build() {
    var banner = document.createElement('div');
    banner.className = 'demo-banner';
    banner.innerHTML = '🧪 وضع تجريبي — هذه نسخة محاكاة كاملة من موقع دار ڤيو<small>كل العملاء والطلبات هنا وهميون للتجربة فقط — لا يُرسل أي شيء ولا يُدفع أي مبلغ فعليًا</small>';
    document.body.insertBefore(banner, document.body.firstChild);

    var fab = document.createElement('button');
    fab.className = 'demo-fab'; fab.textContent = '🎛️ سيناريوهات التجربة';
    document.body.appendChild(fab);

    var panel = document.createElement('div');
    panel.className = 'demo-panel'; panel.hidden = true;
    var cards = SCENARIOS.map(function (sc, i) {
      return '<div class="demo-card"><h3>' + (i + 1) + '. ' + sc.title + '</h3><p>' + sc.who + '</p>' +
        '<p class="demo-expect">النتيجة المتوقعة: ' + sc.expectText + '</p>' +
        '<div class="demo-actions"><button class="demo-run" data-run="' + i + '">▶ تشغيل كامل</button>' +
        '<button class="demo-fill" data-fill="' + i + '">✍️ ملء فقط</button></div></div>';
    }).join('');
    panel.innerHTML = '<div class="demo-sheet"><button class="demo-close" type="button">إغلاق ✕</button>' +
      '<h2>سيناريوهات عملاء جاهزة</h2><p class="demo-sub">كل سيناريو رحلة كاملة من الحاسبة واختبار الذوق لحد تأكيد الاستلام — ببيانات وهمية معلنة. «تشغيل كامل» ينفّذ الرحلة قدامك خطوة بخطوة، و«ملء فقط» يجهّز كل حاجة ويوقف عند النموذج عشان تكمل بإيدك.</p>' +
      '<div class="demo-grid">' + cards + '</div>' +
      '<div class="demo-tools"><button type="button" id="demoReset">🧹 مسح كل بيانات التجربة من هذا الجهاز</button></div></div>';
    document.body.appendChild(panel);

    narrateEl = document.createElement('div');
    narrateEl.className = 'demo-narrate'; narrateEl.hidden = true;
    narrateEl.innerHTML = '<span class="demo-dot"></span><span id="demoNarrateText"></span><button type="button">إيقاف</button>';
    document.body.appendChild(narrateEl);
    narrateText = $('demoNarrateText');
    narrateEl.querySelector('button').addEventListener('click', function () { stopFlag = true; narrateEl.hidden = true; });

    var modal = document.createElement('div');
    modal.className = 'demo-modal'; modal.id = 'demoSendBox'; modal.hidden = true;
    modal.innerHTML = '<div class="demo-modal-box"><h3 id="demoSendChannel">محاكاة إرسال</h3>' +
      '<p class="demo-note">في التشغيل الفعلي كان هذا النص سيُرسل الآن. في الوضع التجريبي لم يُرسل أي شيء لأي حد.</p>' +
      '<pre id="demoSendText"></pre><button type="button" id="demoSendClose">تمام، فهمت</button></div>';
    document.body.appendChild(modal);
    $('demoSendClose').addEventListener('click', function () { modal.hidden = true; });

    fab.addEventListener('click', function () { panel.hidden = false; });
    panel.querySelector('.demo-close').addEventListener('click', function () { panel.hidden = true; });
    panel.addEventListener('click', function (e) { if (e.target === panel) panel.hidden = true; });
    panel.addEventListener('click', function (e) {
      var r = e.target.getAttribute && e.target.getAttribute('data-run');
      var f = e.target.getAttribute && e.target.getAttribute('data-fill');
      if (r !== null && r !== undefined) { panel.hidden = true; runScenario(SCENARIOS[+r], true); }
      if (f !== null && f !== undefined) { panel.hidden = true; runScenario(SCENARIOS[+f], false); }
    });
    var reset = panel.querySelector('#demoReset');
    if (reset) reset.addEventListener('click', function () {
      ['dv_demo_orders_v1', 'dv-demo-draft-v1', 'dv_demo_quiz_v1', 'dv_demo_lang', 'dv_demo_market_v1'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      location.reload();
    });

    /* اعتراض زر واتساب العائم وشريط الموبايل في الديمو: محاكاة بدل فتح محادثة حقيقية */
    ['waFloat', 'waBarBtn'].forEach(function (id) {
      var b = $(id);
      if (b) b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        window.DV_DEMO_SEND('واتساب (الزر العائم)', 'عندي وحدة وعايز أعرف خطوات التصميم — (رسالة البداية الجاهزة في التشغيل الفعلي)', null);
      }, true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
