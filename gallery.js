/* DarView — المرحلة ٣: منزلق قبل/بعد + معرض بفلاتر ولايت‌بوكس + جولة بانورامية.
   كل الصور هنا «نماذج توضيحية» مولّدة لعرض الأسلوب — موسومة كذلك في الصفحة نفسها. */
(function () {
  'use strict';
  var BASE = window.DV_BASE || (document.currentScript ? document.currentScript.src.replace(/gallery\.js.*$/, '') : '');
  var T = function (ar, en) { return window.DV_T ? window.DV_T(ar, en) : ar; };

  /* ١) منزلق قبل/بعد */
  var wrap = document.getElementById('baWrap');
  var range = document.getElementById('baRange');
  if (wrap && range) {
    var setPos = function (v) { wrap.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', function () { setPos(range.value); });
    setPos(range.value);
  }

  /* ٢) فلاتر المعرض */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.work-filters .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.work-card'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.toggle('active', c === chip); });
      var f = chip.getAttribute('data-filter');
      cards.forEach(function (card) {
        card.style.display = (f === 'all' || card.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  });

  /* ٣) لايت‌بوكس */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  function openLb(card) {
    var img = card.querySelector('img');
    if (!img || !lb) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    var cap = card.querySelector('figcaption');
    lbCap.textContent = cap ? cap.textContent : '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    if (!lb) return;
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
  }
  cards.forEach(function (card) {
    card.addEventListener('click', function () { openLb(card); });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter') openLb(card); });
  });
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ٤) الجولة: Pannellum ذاتي الاستضافة إن توفّر، وإلا عارض سحب بانورامي صادق التسمية */
  var pano = document.getElementById('pano');
  var panoImg = document.getElementById('panoImg');
  var note = document.getElementById('tourNote');
  function dragPan() {
    if (!pano || !panoImg) return;
    pano.classList.add('drag-mode');
    var x = 0, startX = 0, startPos = 0, dragging = false;
    function maxShift() { return Math.max(0, panoImg.offsetWidth - pano.clientWidth); }
    function apply() { panoImg.style.transform = 'translateX(' + x + 'px)'; }
    function down(clientX) { dragging = true; startX = clientX; startPos = x; }
    function move(clientX) {
      if (!dragging) return;
      x = Math.min(0, Math.max(-maxShift(), startPos + (clientX - startX)));
      apply();
    }
    function up() { dragging = false; }
    pano.addEventListener('mousedown', function (e) { down(e.clientX); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); });
    window.addEventListener('mouseup', up);
    pano.addEventListener('touchstart', function (e) { down(e.touches[0].clientX); }, { passive: true });
    pano.addEventListener('touchmove', function (e) { move(e.touches[0].clientX); }, { passive: true });
    pano.addEventListener('touchend', up);
    x = -Math.round(maxShift() / 2); apply();
    if (note) note.textContent = T('معاينة بانورامية — اسحب يمينًا ويسارًا للتجول داخل الفراغ.', 'Panorama preview — drag left and right to tour the space.');
  }
  function loadPannellum() {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = BASE+'vendor/pannellum/pannellum.css';
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = BASE+'vendor/pannellum/pannellum.js';
    s.onload = function () {
      try {
        pano.innerHTML = '';
        window.pannellum.viewer('pano', {
          type: 'equirectangular',
          panorama: BASE+'images/demo/pano-living.jpg',
          autoLoad: false,
          showZoomCtrl: true,
          showFullscreenCtrl: false,
          strings: { loadButtonLabel: T('ابدأ الجولة ٣٦٠°','Start the 360° tour'), loadingLabel: T('جارٍ التحميل…','Loading…') }
        });
        if (note) note.textContent = T('جولة ٣٦٠° تفاعلية — اضغط «ابدأ الجولة» ثم اسحب للتجول، وقرّب بعجلة الفأرة أو إصبعيك.', 'Interactive 360° tour — press “Start the tour”, then drag to look around and zoom with your mouse wheel or two fingers.');
      } catch (e) { dragPan(); }
    };
    s.onerror = function () { dragPan(); };
    document.head.appendChild(s);
  }
  document.addEventListener('dv-lang', function () {
    if (!note) return;
    if (pano && pano.classList.contains('drag-mode')) note.textContent = T('معاينة بانورامية — اسحب يمينًا ويسارًا للتجول داخل الفراغ.', 'Panorama preview — drag left and right to tour the space.');
    else note.textContent = T('جولة ٣٦٠° تفاعلية — اضغط «ابدأ الجولة» ثم اسحب للتجول، وقرّب بعجلة الفأرة أو إصبعيك.', 'Interactive 360° tour — press “Start the tour”, then drag to look around and zoom with your mouse wheel or two fingers.');
  });
  if (pano && panoImg) {
    if (panoImg.complete && panoImg.naturalWidth) loadPannellum();
    else panoImg.addEventListener('load', loadPannellum);
    panoImg.addEventListener('error', function () { if (note) note.textContent = T('تعذّر تحميل البانوراما حاليًا.', 'The panorama could not be loaded right now.'); });
  }
})();
