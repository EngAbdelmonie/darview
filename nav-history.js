/* دار ڤيو — أزرار رجوع/تقديم ظاهرة في كل صفحة (قانون المالك 2026-12-26).
   تتبع لغة الصفحة الحالية وتتحدث مع حدث dv-lang، أهداف لمس 44px،
   ولا تحجب شريط الهاتف السفلي ولا زر واتساب العائم. */
(function () {
  function curLang() {
    if (window.DV_LANG) return window.DV_LANG();
    return (document.documentElement.lang || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
  }
  var T = {
    ar: { back: "رجوع", fwd: "تقديم" },
    en: { back: "Back", fwd: "Forward" }
  };
  function build() {
    if (document.getElementById("dv-nav-history")) return;
    var lang = curLang();
    var box = document.createElement("nav");
    box.id = "dv-nav-history";
    box.setAttribute("aria-label", lang === "ar" ? "التنقل بين الصفحات" : "Page navigation");
    box.style.cssText = "position:fixed;bottom:5.6rem;inset-inline-end:1rem;z-index:945;display:flex;gap:8px";
    [["back", function () {
        if (window.history.length > 1) window.history.back();
        else window.location.href = box.getAttribute("data-home") || "./";
      }],
     ["fwd", function () { window.history.forward(); }]].forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "dv-nav-" + pair[0];
      b.textContent = (pair[0] === "back" ? "‹ " : "") + T[lang][pair[0]] + (pair[0] === "fwd" ? " ›" : "");
      b.setAttribute("aria-label", T[lang][pair[0]]);
      b.style.cssText = "min-height:44px;min-width:44px;padding:10px 16px;border-radius:999px;border:2px solid #155450;background:#fffaf2;color:#155450;font:700 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)";
      b.onclick = pair[1];
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }
  function relabel() {
    var lang = curLang();
    ["back", "fwd"].forEach(function (k) {
      var b = document.getElementById("dv-nav-" + k);
      if (!b) return;
      b.textContent = (k === "back" ? "‹ " : "") + T[lang][k] + (k === "fwd" ? " ›" : "");
      b.setAttribute("aria-label", T[lang][k]);
    });
    var box = document.getElementById("dv-nav-history");
    if (box) box.setAttribute("aria-label", lang === "ar" ? "التنقل بين الصفحات" : "Page navigation");
  }
  document.addEventListener("dv-lang", relabel);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
