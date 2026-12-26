// Service Worker — دار ڤيو | DarView (قناة الاستقبال)
// نفس نمط تطبيقي «إنجليزي تخصصي» و«برنامج عبدالمنعم الاحترافي»: تخزين هيكل التطبيق + تحديث بزر «تحديث الآن».
// حدود صارمة: طلبات /api/ والوثائق /legal/ لا تُخزَّن ولا تُعترض أبدًا — شبكة مباشرة دائمًا (بيانات حية وطلبات عملاء).
var CACHE = 'darview-intake-v29';
var CORE = [
  './',
  './index.html',
  './showcase/index.html','./pricing/index.html','./quiz/index.html','./developers/index.html','./story/index.html','./work/index.html','./help/index.html','./order/index.html',
  './styles.css',
  './data.js',
  './app.js',
  './form-steps.js',
  './calc.js',
  './redesign.js',
  './images/hero-villa.webp',
  './images/hero-villa-800.webp',
  './images/dev-compound.webp',
  './images/dev-compound-800.webp',
  './images/story-living.webp',
  './images/story-living-800.webp',
  './images/tier-plan.webp',
  './images/tier-plan-800.webp',
  './images/tier-full.webp',
  './images/tier-full-800.webp',
  './images/tier-draw.webp',
  './images/tier-draw-800.webp',
  './images/youssef.jpg',
  './gallery.js',
  './vendor/pannellum/pannellum.js',
  './vendor/pannellum/pannellum.css',
  './quiz.js',
  './i18n.js',
  './consent-banner.js',
  './nav-history.js',
  './images/quiz/scandi.webp',
  './images/demo/living-before.webp',
  './images/demo/living-after.webp',
  './motion.js',
  './pwa.js',
  './fonts/cairo-arabic.woff2',
  './fonts/cairo-latin.woff2',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // بيانات حية ووثائق قانونية: لا تخزين ولا اعتراض — تمر مباشرة للشبكة
  if (url.pathname.indexOf('/api/') !== -1 || url.pathname.indexOf('/legal/') !== -1) return;

  // تنقّل الصفحات: الشبكة أولًا (أحدث نسخة دائمًا)، وعند انقطاعها النسخة المخزنة من نفس الصفحة
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req.url, copy); });
        return res;
      }).catch(function () {
        return caches.match(req.url, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          if (url.pathname.endsWith('/darview/') || url.pathname.endsWith('/darview/index.html')) return caches.match('./index.html', { ignoreSearch: true });
          return Response.error();
        });
      })
    );
    return;
  }

  // الأصول الثابتة (أنماط/سكريبت/أيقونات/مانيفست): الكاش أولًا مع تحديث في الخلفية
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});

// زر «تحديث الآن» داخل التطبيق يطلب تفعيل النسخة المنتظرة فورًا
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
