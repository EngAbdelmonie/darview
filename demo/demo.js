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
  var T = function (ar, en) { return window.DV_T ? window.DV_T(ar, en) : ar; };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var running = false, stopFlag = false;

  /* ---------- محاكاة الإرسال (يستدعيها app.js المعدّل في نسخة الديمو) ---------- */
  window.DV_DEMO_SEND = function (channel, text, order) {
    var box = $('demoSendBox'), pre = $('demoSendText'), ch = $('demoSendChannel');
    if (!box) return;
    ch.textContent = T('محاكاة إرسال عبر ' + channel + ' — طلب ' + (order ? order.orderId : ''), 'Simulated send via ' + (channel === 'واتساب' ? 'WhatsApp' : channel === 'البريد الإلكتروني' ? 'email' : channel === 'واتساب (الزر العائم)' ? 'WhatsApp (floating button)' : channel) + ' — order ' + (order ? order.orderId : ''));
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
      id: 'eg-apartment', title: 'شقة على الطوب — القاهرة الجديدة', titleEn: 'Bare-brick apartment — New Cairo',
      who: 'عميل مصر • تصميم كامل (الدرجة الثانية)', whoEn: 'Egypt client • Full design (Tier 2)', market: 'EG',
      calcReq: 'تصميم شقة/فيلا', area: 120, expectEGP: 18900, expectText: '١٨٬٩٠٠ جنيه — الدرجة الثانية', expectTextEn: 'EGP 18,900 — Tier 2',
      quiz: [0, 0, 1, 0, 1],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '120'); setText('rooms', '3'); setText('baths', '2');
        setText('city', T('القاهرة الجديدة','New Cairo')); setText('district', T('التجمع الخامس','Fifth Settlement')); setText('floor', '3');
        setSelectText('unitState', ['طوب', 'محارة', 'قائمة']);
        setText('singleSpace', ''); setText('colors', T('أبيض وبيج ولمسات خشبية','White, beige and wood touches'));
        setText('measurements', T('شقة ١٢٠م: ريسبشن قطعتين + ٣ غرف + مطبخ + ٢ حمام — أبعاد تقريبية من مخطط المطور.','120 m² apartment: two-piece reception + 3 rooms + kitchen + 2 bathrooms — approximate dimensions from the developer plan.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('أحمد سامي — عميل تجريبي','Ahmed Samy — demo client')); setText('country', T('مصر','Egypt'));
        setText('targetDate', '2027-03-01'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '0100 000 0000');
        checkKind('مخطط');
      }
    },
    {
      id: 'sa-villa', title: 'فيلا كبيرة — الرياض (فوق سقف الدرجة)', titleEn: 'Large villa — Riyadh (above the tier cap)',
      who: 'عميل الخليج • العرض الكامل (الدرجة الثالثة) • مساحة تتجاوز السقف', whoEn: 'Gulf client • Full Presentation (Tier 3) • area above the cap', market: 'SA',
      calcReq: 'تشطيبات', area: 350, expectSAR: 5900, expectText: '٥٬٩٠٠ ريال شامل الضريبة (٣٬٩٠٠ + زيادة ١٠٠م × ٢٠)', expectTextEn: 'SAR 5,900 incl. tax (3,900 + extra 100 m² × 20)',
      quiz: [1, 1, 0, 1, 0],
      fill: function () {
        setSelectText('unitType', ['فيلا']); setText('area', '350'); setText('rooms', '5'); setText('baths', '4');
        setText('city', T('الرياض','Riyadh')); setText('district', T('حي النرجس','Al-Narjes district')); setText('floor', T('أرضي + أول','Ground + first'));
        setSelectText('unitState', ['عظم', 'طوب', 'قائمة']);
        setText('colors', T('رمادي دافئ وأبيض عاجي','Warm grey and ivory white'));
        setText('measurements', T('فيلا ٣٥٠م دورين: مجلس + صالة عائلية + ٤ غرف نوم + غرفة خادمة — مخطط معماري PDF متاح.','350 m² two-floor villa: majlis + family hall + 4 bedrooms + maid room — architectural PDF plan available.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('خالد العتيبي — عميل تجريبي','Khaled Al-Otaibi — demo client')); setText('country', T('السعودية','Saudi Arabia'));
        setText('targetDate', '2027-04-15'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '+966 50 000 0000');
        checkKind('مخطط');
      }
    },
    {
      id: 'eg-room', title: 'غرفة معيشة واحدة — مدينة نصر', titleEn: 'Single living room — Nasr City',
      who: 'عميل مصر • ديكور فراغ واحد (الدرجة الثانية)', whoEn: 'Egypt client • Single-space decor (Tier 2)', market: 'EG',
      calcReq: 'ديكور فراغ واحد', area: 45, expectEGP: 18900, expectText: '١٨٬٩٠٠ جنيه — فراغ واحد بدرجة التصميم', expectTextEn: 'EGP 18,900 — one space at the Design tier',
      quiz: [2, 0, 0, 2, 0],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '45'); setText('rooms', '1'); setText('baths', '1');
        setText('city', T('مدينة نصر','Nasr City')); setText('district', T('الحي الثامن','District 8')); setText('floor', '5');
        setSelectText('unitState', ['قائمة', 'سكن', 'طوب']);
        setText('singleSpace', T('غرفة المعيشة','Living room')); setText('colors', T('أخضر زيتوني وبيج','Olive green and beige'));
        setText('measurements', T('غرفة معيشة ٥×٤م تقريبًا، شباك واحد كبير على الشارع.','Living room about 5×4 m, one large window on the street.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('منى حسن — عميلة تجريبية','Mona Hassan — demo client')); setText('country', T('مصر','Egypt'));
        setText('targetDate', '2027-02-10'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '0100 000 0001');
      }
    },
    {
      id: 'eg-cafe', title: 'مقهى تجاري — مصر الجديدة', titleEn: 'Commercial café — Heliopolis',
      who: 'عميل مصر • وحدة تجارية • العرض الكامل (الدرجة الثالثة)', whoEn: 'Egypt client • Commercial unit • Full Presentation (Tier 3)', market: 'EG',
      calcReq: 'تشطيبات', area: 180, expectEGP: 24900, expectText: '٢٤٬٩٠٠ جنيه — الدرجة الثالثة', expectTextEn: 'EGP 24,900 — Tier 3',
      quiz: [1, 2, 1, 1, 2],
      fill: function () {
        setSelectText('unitType', ['مقهى', 'تجاري', 'مطعم', 'محل']); setText('area', '180'); setText('rooms', ''); setText('baths', '2');
        setText('city', T('القاهرة','Cairo')); setText('district', T('مصر الجديدة','Heliopolis')); setText('floor', T('أرضي','Ground floor'));
        setSelectText('unitState', ['طوب', 'قائمة', 'محارة']);
        setText('colors', T('هوية بصرية: بني غامق ونحاسي','Brand identity: dark brown and brass'));
        setText('measurements', T('محل ١٨٠م بواجهة ٩م على شارع رئيسي — صالة + بار تحضير + مخزن + ٢ حمام.','180 m² shop with a 9 m frontage on a main street — hall + preparation bar + store + 2 bathrooms.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('شركة روف كافيه — عميل تجريبي','Roof Café Co. — demo client')); setText('country', T('مصر','Egypt'));
        setText('targetDate', '2027-05-01'); setSelectText('contactMethod', ['بريد', 'واتساب']); setText('contactValue', 'demo@roofcafe.example');
        checkKind('صور');
      }
    },
    {
      id: 'sa-apartment', title: 'شقة ١٢٠م — جدة (داخل سقف الدرجة)', titleEn: '120 m² apartment — Jeddah (within the tier cap)',
      who: 'عميل الخليج • العرض الكامل (الدرجة الثالثة) • سعر ثابت داخل السقف', whoEn: 'Gulf client • Full Presentation (Tier 3) • flat price within the cap', market: 'SA',
      calcReq: 'تشطيبات', area: 120, expectSAR: 3900, expectText: '٣٬٩٠٠ ريال شامل الضريبة — سعر ثابت', expectTextEn: 'SAR 3,900 incl. tax — flat price',
      quiz: [0, 1, 2, 0, 0],
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '120'); setText('rooms', '3'); setText('baths', '2');
        setText('city', T('جدة','Jeddah')); setText('district', T('حي الروضة','Al-Rawdah district')); setText('floor', '2');
        setSelectText('unitState', ['قائمة', 'طوب', 'محارة']);
        setText('colors', T('أبيض وسماوي فاتح','White and light sky blue'));
        setText('measurements', T('شقة ١٢٠م في عمارة سكنية — صور حالية للوحدة متاحة.','120 m² apartment in a residential building — current photos of the unit available.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('سارة الأحمدي — عميلة تجريبية','Sara Al-Ahmadi — demo client')); setText('country', T('السعودية','Saudi Arabia'));
        setText('targetDate', '2027-03-20'); setSelectText('contactMethod', ['واتساب']); setText('contactValue', '+966 55 000 0000');
        checkKind('صور');
      }
    },
    {
      id: 'eg-plan', title: 'مخطط توزيع فقط — الجيزة (أسرع درجة)', titleEn: 'Layout plan only — Giza (fastest tier)',
      who: 'عميل مصر • الدرجة الأولى — المخطط • تسليم ٣–٤ أيام عمل', whoEn: 'Egypt client • Tier 1 — The Layout • delivery 3–4 business days', market: 'EG',
      calcReq: 'مخطط هندسي (توزيع وفرش)', area: 90, expectEGP: 5400, expectText: '٥٬٤٠٠ جنيه — الدرجة الأولى', expectTextEn: 'EGP 5,400 — Tier 1',
      quiz: null,
      fill: function () {
        setSelectText('unitType', ['شقة']); setText('area', '90'); setText('rooms', '2'); setText('baths', '1');
        setText('city', T('الجيزة','Giza')); setText('district', T('الهرم','Haram')); setText('floor', '4');
        setSelectText('unitState', ['طوب', 'قائمة', 'محارة']);
        setText('colors', '');
        setText('measurements', T('شقة ٩٠م: ريسبشن + غرفتين + مطبخ + حمام — كروكي يدوي متاح.','90 m² apartment: reception + two rooms + kitchen + bathroom — hand sketch available.'));
        setRadio('budget', ''); setRadio('purpose', '');
        setText('clientName', T('محمود علي — عميل تجريبي','Mahmoud Ali — demo client')); setText('country', T('مصر','Egypt'));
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
      await say(T('🎬 بدء سيناريو: ' + sc.title + ' — ' + sc.who, '🎬 Starting scenario: ' + sc.titleEn + ' — ' + sc.whoEn), 1200);
      /* ١) الحاسبة: السوق + الدرجة + المساحة */
      var sw = document.querySelector('.calc-market-btn[data-market="' + sc.market + '"]');
      if (sw) sw.click();
      setSelectValue('calcReqType', sc.calcReq);
      var rng = $('calcAreaRange'), num = $('calcAreaNum');
      if (rng) { rng.value = sc.area; fire(rng); }
      if (num) { num.value = sc.area; fire(num); }
      scrollTo($('calc'));
      await say(T('🧮 الحاسبة: السوق ' + (sc.market === 'SA' ? 'الخليج' : 'مصر') + ' — السعر المعروض الآن: ', '🧮 Calculator: market ' + (sc.market === 'SA' ? 'Gulf' : 'Egypt') + ' — price now shown: ') + (($('calcPrice') || {}).textContent || ''), 1600);
      var startBtn = $('calcStartBtn');
      if (startBtn) { startBtn.click(); await say(T('➡️ ضغطنا «ابدأ بهذا السعر» — الحاسبة ملأت نوع الطلب والوحدة والمساحة في النموذج تلقائيًا.','➡️ We pressed “Start with this price” — the calculator filled the request type, unit and area into the form automatically.'), 1300); }
      /* ٢) اختبار الذوق */
      if (sc.quiz) {
        scrollTo($('quiz')); await sleep(500);
        for (var q = 0; q < sc.quiz.length; q++) {
          var opts = $('quizOpts') ? $('quizOpts').querySelectorAll('button') : [];
          if (!opts.length) break;
          opts[Math.min(sc.quiz[q], opts.length - 1)].click();
          await say(T('🎨 اختبار الذوق: إجابة السؤال ' + (q + 1) + ' من ' + sc.quiz.length, '🎨 Style quiz: answering question ' + (q + 1) + ' of ' + sc.quiz.length), 800);
        }
        var apply = $('quizApply');
        if (apply && !apply.hidden) { apply.click(); await say(T('🎨 طبّقنا ملف الذوق الناتج على خانة «النمط المفضل» في النموذج.','🎨 We applied the resulting style profile to the “Preferred style” field in the form.'), 1100); }
      }
      /* ٣) ملء النموذج */
      sc.fill();
      if (window.__dvSaveDraft) { try { window.__dvSaveDraft(); } catch (e) {} }
      scrollTo($('intake'));
      await say(T('📝 اتملأ نموذج الطلب كاملًا ببيانات العميل التجريبي — بنمشي دلوقتي في الخطوات الخمس.','📝 The order form is fully filled with the demo client details — now we walk through the five steps.'), 1400);
      if (!full) { await say(T('✅ انتهى الملء التلقائي — تقدر تكمل بنفسك من هنا، أو شغّل «تشغيل كامل» لأي سيناريو.','✅ Auto-fill finished — you can continue yourself from here, or run “Full run” for any scenario.'), 1600); return; }
      /* ٤) المشي في الخطوات */
      for (var s = 0; s < 6; s++) {
        var next = $('nextStepBtn');
        if (!next || next.hidden) break;
        var lbl = $('stepLabel');
        next.click();
        await say('👣 ' + (lbl ? lbl.textContent : T('الخطوة التالية','Next step')), 1000);
        var err = document.querySelector('.form-step:not([hidden]) .step-error');
        if (err && !err.hidden && err.textContent) { await say(T('⛔ توقف عند تحقق: ','⛔ Stopped at validation: ') + err.textContent, 2200); return; }
      }
      /* ٥) الإرسال + محضر الفهم */
      var submit = $('submitBtn');
      if (submit) { submit.click(); await sleep(900); }
      var res = $('submit-result');
      var oid = '';
      if (res && res.textContent) { var m = res.textContent.match(/DV-DEMO-\d+-\d+/); if (m) oid = m[0]; }
      if (!oid) { await say(T('⛔ لم يظهر رقم طلب تجريبي — راجع النموذج يدويًا.','⛔ No demo order number appeared — review the form manually.'), 2200); return; }
      await say(T('📄 اتولّد الطلب ' + oid + ' وظهر محضر الفهم بالسعر والموعد — بنسجّل إقرار القراءة دلوقتي.','📄 Order ' + oid + ' was generated and the understanding record appeared with the price and date — now we record the reading acknowledgement.'), 1600);
      var ack = $('ackBox');
      if (ack && !ack.checked) ack.click();
      await sleep(700);
      var pay = $('payBtn');
      if (pay && !pay.hidden) { pay.click(); await sleep(700); }
      scrollTo($('receipt'));
      await say(T('🏁 اكتمل السيناريو: الطلب ' + oid + ' اتأكد استلامه (بدون أي دفع فعلي). جرّب أزرار الإرسال تحت الطلب — هتشوف محاكاة للنص اللي كان هيوصل فعليًا.','🏁 Scenario complete: order ' + oid + ' receipt confirmed (with no actual payment). Try the send buttons under the order — you will see a simulation of the text that would actually arrive.'), 3000);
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
    ['.demo-banner', '.demo-fab', '.demo-panel', '.demo-narrate', '.demo-modal'].forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) { el.remove(); });
    });
    var banner = document.createElement('div');
    banner.className = 'demo-banner';
    banner.innerHTML = T('🧪 وضع تجريبي — هذه نسخة محاكاة كاملة من موقع دار ڤيو<small>كل العملاء والطلبات هنا وهميون للتجربة فقط — لا يُرسل أي شيء ولا يُدفع أي مبلغ فعليًا</small>', '🧪 Demo mode — this is a full simulation of the DarView website<small>All clients and orders here are fictitious, for trial only — nothing is sent and no amount is actually paid</small>');
    document.body.insertBefore(banner, document.body.firstChild);

    var fab = document.createElement('button');
    fab.className = 'demo-fab'; fab.textContent = T('🎛️ سيناريوهات التجربة','🎛️ Demo scenarios');
    document.body.appendChild(fab);

    var panel = document.createElement('div');
    panel.className = 'demo-panel'; panel.hidden = true;
    var cards = SCENARIOS.map(function (sc, i) {
      return '<div class="demo-card"><h3>' + (i + 1) + '. ' + T(sc.title, sc.titleEn) + '</h3><p>' + T(sc.who, sc.whoEn) + '</p>' +
        '<p class="demo-expect">' + T('النتيجة المتوقعة: ','Expected result: ') + T(sc.expectText, sc.expectTextEn) + '</p>' +
        '<div class="demo-actions"><button class="demo-run" data-run="' + i + '">' + T('▶ تشغيل كامل','▶ Full run') + '</button>' +
        '<button class="demo-fill" data-fill="' + i + '">' + T('✍️ ملء فقط','✍️ Fill only') + '</button></div></div>';
    }).join('');
    panel.innerHTML = '<div class="demo-sheet"><button class="demo-close" type="button">' + T('إغلاق ✕','Close ✕') + '</button>' +
      '<h2>' + T('سيناريوهات عملاء جاهزة','Ready-made client scenarios') + '</h2><p class="demo-sub">' + T('كل سيناريو رحلة كاملة من الحاسبة واختبار الذوق لحد تأكيد الاستلام — ببيانات وهمية معلنة. «تشغيل كامل» ينفّذ الرحلة قدامك خطوة بخطوة، و«ملء فقط» يجهّز كل حاجة ويوقف عند النموذج عشان تكمل بإيدك.','Each scenario is a complete journey from the calculator and style quiz to receipt confirmation — with declared fictitious data. “Full run” executes the journey in front of you step by step, and “Fill only” prepares everything and stops at the form so you can continue by hand.') + '</p>' +
      '<div class="demo-grid">' + cards + '</div>' +
      '<div class="demo-tools"><button type="button" id="demoReset">' + T('🧹 مسح كل بيانات التجربة من هذا الجهاز','🧹 Clear all demo data from this device') + '</button></div></div>';
    document.body.appendChild(panel);

    narrateEl = document.createElement('div');
    narrateEl.className = 'demo-narrate'; narrateEl.hidden = true;
    narrateEl.innerHTML = '<span class="demo-dot"></span><span id="demoNarrateText"></span><button type="button">' + T('إيقاف','Stop') + '</button>';
    document.body.appendChild(narrateEl);
    narrateText = $('demoNarrateText');
    narrateEl.querySelector('button').addEventListener('click', function () { stopFlag = true; narrateEl.hidden = true; });

    var modal = document.createElement('div');
    modal.className = 'demo-modal'; modal.id = 'demoSendBox'; modal.hidden = true;
    modal.innerHTML = '<div class="demo-modal-box"><h3 id="demoSendChannel">' + T('محاكاة إرسال','Send simulation') + '</h3>' +
      '<p class="demo-note">' + T('في التشغيل الفعلي كان هذا النص سيُرسل الآن. في الوضع التجريبي لم يُرسل أي شيء لأي حد.','In live operation this text would be sent now. In demo mode nothing was sent to anyone.') + '</p>' +
      '<pre id="demoSendText"></pre><button type="button" id="demoSendClose">' + T('تمام، فهمت','OK, understood') + '</button></div>';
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
        window.DV_DEMO_SEND('واتساب (الزر العائم)', T('عندي وحدة وعايز أعرف خطوات التصميم — (رسالة البداية الجاهزة في التشغيل الفعلي)','I have a unit and want to know the design steps — (the ready-made opening message in live operation)'), null);
      }, true);
    });
  }

  document.addEventListener('dv-lang', function () {
    ['.demo-banner', '.demo-fab', '.demo-panel', '.demo-narrate', '.demo-modal'].forEach(function (sel) {
      var el = document.querySelector(sel); if (el) el.remove();
    });
    build();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
