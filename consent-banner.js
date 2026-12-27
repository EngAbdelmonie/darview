/* Consent-gated GA4 loader + cookie banner (AR/EN).
   Usage: set GA_MEASUREMENT_ID per site (empty = inert, banner hidden, no cookies).
   GA4 script loads ONLY after explicit Accept. Reject is as prominent as Accept.
   Footer link: <a href="#" onclick="return openCookieSettings()">إعدادات الكوكيز / Cookie settings</a>
*/
(function () {
  var GA_MEASUREMENT_ID = "G-QKCS24SZ2D";
  if (!GA_MEASUREMENT_ID) return;
  var KEY = "cookie-consent-analytics";
  var STR = {
    ar: { msg: "نستخدم كوكيز تحليلية لفهم زيارات موقعنا وتحسينه. توافق؟", ok: "أوافق", no: "أرفض", priv: "سياسة الخصوصية", href: "/darview/legal/data-protection.html", settings: "إعدادات الكوكيز" },
    en: { msg: "We use analytics cookies to understand visits to our site and improve it. Do you agree?", ok: "Accept", no: "Reject", priv: "Privacy Policy", href: "/darview/legal/data-protection.html", settings: "Cookie settings" }
  };
  function curLang() {
    if (window.DV_LANG) return window.DV_LANG();
    var saved = null;
    try { saved = localStorage.getItem("dv_lang"); } catch (e) {}
    if (saved === "en" || saved === "ar") return saved;
    return (document.documentElement.lang || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
  }
  function loadGA() {
    if (window.__gaLoaded) return; window.__gaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  }
  function banner() {
    var lang = curLang(), T = STR[lang];
    var old = document.getElementById("cookie-banner"); if (old) old.remove();
    var d = document.createElement("div");
    d.id = "cookie-banner";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-label", T.msg);
    d.dir = lang === "ar" ? "rtl" : "ltr";
    d.style.cssText = "position:relative;z-index:10;width:calc(100% - clamp(2rem,8vw,7rem));max-width:none;margin:12px auto 0;box-sizing:border-box;background:#123524;color:#fff;padding:10px 14px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:14px/1.5 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between";
    var p = document.createElement("span"); p.textContent = T.msg + " ";
    var a = document.createElement("a"); a.href = T.href; a.textContent = T.priv; a.style.color = "#ffd54d";
    p.appendChild(a);
    var box = document.createElement("span"); box.style.cssText = "display:flex;gap:8px";
    [["ok", T.ok], ["no", T.no]].forEach(function (pair) {
      var b = document.createElement("button");
      b.textContent = pair[1];
      b.style.cssText = "min-height:44px;padding:10px 22px;border-radius:10px;border:2px solid #ffd54d;background:#ffd54d;color:#123524;font-weight:700;cursor:pointer;font-size:15px";
      b.onclick = function () {
        try { localStorage.setItem(KEY, pair[0] === "ok" ? "granted" : "denied"); } catch (e) {}
        d.remove();
        if (pair[0] === "ok") loadGA();
        else {
          window["ga-disable-" + GA_MEASUREMENT_ID] = true;
          document.cookie.split(";").forEach(function (c) {
            var name = c.split("=")[0].trim();
            if (name === "_ga" || name.indexOf("_ga_") === 0) {
              document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
              document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=." + location.hostname;
            }
          });
        }
      };
      box.appendChild(b);
    });
    d.appendChild(p); d.appendChild(box);
    /* داخل تدفق الصفحة بعد الترويسة: يدفع المحتوى ولا يحجب أي زر إجراء */
    var anchor = document.querySelector("main") || document.body.firstChild;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(d, anchor);
    else document.body.appendChild(d);
  }

  function settingsLink() {
    var a = document.createElement("a");
    a.href = "#"; a.id = "cookie-settings-link";
    a.textContent = STR[curLang()].settings;
    a.style.cssText = "display:inline-flex;align-items:center;min-height:44px;margin:6px 10px;padding:10px 8px;font:14px system-ui,sans-serif";
    a.onclick = function () { banner(); return false; };
    (document.querySelector("footer") || document.body).appendChild(a);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", settingsLink);
  else settingsLink();
  window.openCookieSettings = function () { banner(); return false; };
  document.addEventListener("dv-lang", function () {
    var a = document.getElementById("cookie-settings-link");
    if (a) a.textContent = STR[curLang()].settings;
    if (document.getElementById("cookie-banner")) banner();
  });
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === "granted") loadGA();
  else if (saved !== "denied") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner);
    else banner();
  }
})();
