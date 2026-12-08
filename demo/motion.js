'use strict';
/* دار ڤيو — حركات ظهور خفيفة عند التمرير (المرحلة ٠).
   CSS + IntersectionObserver فقط (صفر مكتبات) — وتُعطَّل كليًا عند prefers-reduced-motion أو غياب الدعم،
   فتبقى كل الأقسام ظاهرة كما هي بدون أي حركة. */
(function(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!('IntersectionObserver' in window)) return;
  var els = document.querySelectorAll('main section, body > footer');
  if(!els.length) return;
  document.documentElement.classList.add('motion-on');
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('rv-in'); io.unobserve(en.target); }
    });
  }, {threshold: 0.06});
  Array.prototype.forEach.call(els, function(el){ el.classList.add('rv'); io.observe(el); });
})();
