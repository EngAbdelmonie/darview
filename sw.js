// Service Worker — دار ڤيو | DarView (قناة الاستقبال الأولى — بيئة بناء داخلية غير منشورة)
// نفس نمط تطبيقي «إنجليزي تخصصي» و«برنامج عبدالمنعم الاحترافي»: تخزين هيكل التطبيق + تحديث بزر «تحديث الآن».
// حدود صارمة: طلبات /api/ والوثائق /legal/ لا تُخزَّن ولا تُعترض أبدًا — شبكة مباشرة دائمًا (بيانات حية وطلبات عملاء).
var CACHE = 'darview-intake-v1';
var CORE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './pwa.js',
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
  if (url.pathname.indexOf('/api/') === 0 || url.pathname.indexOf('/legal/') === 0) return;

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
          if (url.pathname === '/' || url.pathname === '/index.html') return caches.match('./index.html', { ignoreSearch: true });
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
