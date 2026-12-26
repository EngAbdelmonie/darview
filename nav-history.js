/* دار ڤيو — أزرار رجوع/تقديم ظاهرة في كل صفحة (قانون المالك 2026-12-26).
   إصلاح 2026-12-26: لا نعتمد على history.forward() وحده (قد لا يوجد إدخال
   أمامي في تاريخ المتصفح بعد الرجوع داخل الموقع)، بل نحتفظ بمكدس تنقل
   خاص بالموقع في sessionStorage: التقديم معطّل بصدق قبل أي رجوع، ويتفعل
   بعد الرجوع وينقل للأمام فعليًا، والعكس للرجوع. تتبع لغة الصفحة،
   أهداف لمس 44px، ولا تحجب شريط الهاتف ولا زر واتساب العائم. */
(function () {
  var KEY = "dv-nav-stack-v1";
  var stack = [], idx = -1;
  function load() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) { var o = JSON.parse(raw); stack = o.s || []; idx = (typeof o.i === "number") ? o.i : stack.length - 1; }
    } catch (e) { stack = []; idx = -1; }
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ s: stack.slice(-50), i: idx - Math.max(0, stack.length - 50) })); } catch (e) {}
  }
  function reconcile() {
    load();
    var url = location.href;
    if (stack[idx] === url) { }
    else if (stack[idx + 1] === url) { idx++; }
    else if (stack[idx - 1] === url) { idx--; }
    else { stack = stack.slice(0, idx + 1); stack.push(url); idx = stack.length - 1; }
    save();
  }
  function curLang() {
    if (window.DV_LANG) return window.DV_LANG();
    return (document.documentElement.lang || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
  }
  var T = {
    ar: { back: "رجوع", fwd: "تقديم", nav: "التنقل بين الصفحات" },
    en: { back: "Back", fwd: "Forward", nav: "Page navigation" }
  };
  function canBack() { return idx > 0 || window.history.length > 1; }
  function canFwd() { return idx >= 0 && idx < stack.length - 1; }
  function goBack() {
    load();
    if (idx > 0) { location.href = stack[idx - 1]; }
    else if (window.history.length > 1) { window.history.back(); }
  }
  function goFwd() {
    load();
    if (idx < stack.length - 1) { location.href = stack[idx + 1]; }
  }
  function paint() {
    var lang = curLang();
    [["back", canBack()], ["fwd", canFwd()]].forEach(function (pair) {
      var b = document.getElementById("dv-nav-" + pair[0]);
      if (!b) return;
      b.textContent = (pair[0] === "back" ? "‹ " : "") + T[lang][pair[0]] + (pair[0] === "fwd" ? " ›" : "");
      b.setAttribute("aria-label", T[lang][pair[0]]);
      b.disabled = !pair[1];
      b.setAttribute("aria-disabled", pair[1] ? "false" : "true");
      b.style.opacity = pair[1] ? "1" : "0.45";
      b.style.cursor = pair[1] ? "pointer" : "not-allowed";
    });
    var box = document.getElementById("dv-nav-history");
    if (box) box.setAttribute("aria-label", T[lang].nav);
  }
  function build() {
    reconcile();
    if (document.getElementById("dv-nav-history")) { paint(); return; }
    var lang = curLang();
    var box = document.createElement("nav");
    box.id = "dv-nav-history";
    box.setAttribute("aria-label", T[lang].nav);
    box.style.cssText = "position:fixed;bottom:5.6rem;inset-inline-end:1rem;z-index:945;display:flex;gap:8px";
    [["back", goBack], ["fwd", goFwd]].forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "dv-nav-" + pair[0];
      b.style.cssText = "min-height:44px;min-width:44px;padding:10px 16px;border-radius:999px;border:2px solid #155450;background:#fffaf2;color:#155450;font:700 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18)";
      b.onclick = pair[1];
      box.appendChild(b);
    });
    document.body.appendChild(box);
    paint();
  }
  document.addEventListener("dv-lang", paint);
  window.addEventListener("hashchange", function () { reconcile(); paint(); });
  window.addEventListener("popstate", function () { reconcile(); paint(); });
  window.addEventListener("pageshow", function () { reconcile(); paint(); });
  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
