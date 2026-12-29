'use strict';
/* دار ڤيو — قناة استقبال طلبات تعمل بالكامل على موقع ثابت (GitHub Pages) بدون خادم خلفي وبدون أي تكلفة.
   الطلب يُبنى ويُحفظ على جهاز العميل، ويصل للمالك عبر وسيلة الإرسال التي يضبطها المالك هنا مرة واحدة. */

/* ===== إعدادات المالك — تُضبط مرة واحدة فقط هنا =====
   WHATSAPP: رقم واتساب استقبال الطلبات بصيغة دولية بدون + أو مسافات (مثال: 2010xxxxxxxx). اتركه فارغًا لإخفاء زر واتساب.
   EMAIL: بريد استقبال الطلبات. اتركه فارغًا لإخفاء زر البريد.
   زرّا «تنزيل ملف الطلب» و«نسخ الطلب» يعملان دائمًا حتى قبل ضبط الرقم والبريد. */
const CONFIG = { WHATSAPP: '201156307605', EMAIL: 'darview.official@gmail.com' };

const MAX_FILE = 25 * 1024 * 1024;
const ALLOWED = ['pdf','png','jpg','jpeg','webp','mp4','mov'];
const REF_ALLOWED = ['png','jpg','jpeg','webp'];
/* الأسعار تُقرأ من مصدر الأسعار الواحد DV_DATA (data.js — يُحمَّل قبل هذا الملف)؛
   وإن غاب لأي سبب تُستخدم القيم الاحتياطية التالية وهي نفس أسعار مصر المعتمدة حرفيًا. */
const TIERS = (window.DV_DATA && window.DV_DATA.prices && window.DV_DATA.prices.EG && window.DV_DATA.prices.EG.tiers) || {
  'مخطط هندسي (توزيع وفرش)': {tier:'الدرجة الأولى — المخطط', price:5400, eta:'٣–٤ أيام عمل'},
  'تصميم شقة/فيلا': {tier:'الدرجة الثانية — التصميم', price:18900, eta:'٧–٩ أيام عمل'},
  'ديكور فراغ واحد': {tier:'الدرجة الثانية — التصميم (درجة مقترحة)', price:18900, eta:'٧–٩ أيام عمل', note:'سعر الفراغ الواحد يُحسم بمنطقه في محضر الفهم الفعلي قبل أي دفع.'},
  'تشطيبات': {tier:'الدرجة الثالثة — العرض الكامل', price:24900, eta:'١٠–١٤ يوم عمل'},
  'فيديو عرض لوحدة قائمة': {tier:'الدرجة الثالثة — العرض الكامل', price:24900, eta:'١٠–١٤ يوم عمل'}
};

/* ===== تدفق السوق (بند ٩ — إغلاق فجوة الطلب بالريال): النموذج والمحضر والطلب المولّد
   يتبعون السوق المختار (مصر/الخليج) من مصدر الأسعار الواحد DV_DATA — لا أسعار جديدة هنا.
   الخليج (SA): ريال شامل الضريبة، سعر ثابت حتى سقف المساحة + سعر متر فوقه،
   دفع مرحلي ٥٠/٣٠/٢٠ بمبالغ محسوبة، والدرجة الرابعة غير متاحة في الخليج إطلاقًا.
   يُثبَّت السوق في الطلب لحظة الإرسال (order.market) فلا يتغير سعر طلب قائم بتبديل السوق بعده. */
function currentMarket(){
  try{ if(typeof window.DV_getMarket === 'function'){ const m = window.DV_getMarket(); if(m === 'SA' || m === 'EG') return m; } }catch(e){}
  try{ const s = localStorage.getItem('dv_market_v1'); if(s === 'SA' || s === 'EG') return s; }catch(e){}
  return 'EG';
}
function marketPrices(m){ return (window.DV_DATA && window.DV_DATA.prices && window.DV_DATA.prices[m]) || null; }
function fmtM(n, m){
  const loc = (window.DV_LANG && window.DV_LANG() === 'en') ? 'en-US' : (m === 'SA' ? 'ar-SA' : 'ar-EG');
  return Number(n).toLocaleString(loc);
}
function quoteFor(reqType, area, m){
  const mp = marketPrices(m);
  const tiers = mp ? mp.tiers : TIERS;
  const t = tiers[reqType] || tiers['تصميم شقة/فيلا'];
  if(!t) return null;
  const a = parseFloat(area); const areaNum = isNaN(a) ? 0 : a;
  let over = 0, overAmt = 0;
  if(t.cap && areaNum > t.cap){ over = areaNum - t.cap; overAmt = over * t.perM; }
  const total = t.price + overAmt;
  const s1 = Math.round(total * 0.5), s2 = Math.round(total * 0.3);
  return { market: m, tier: t, area: areaNum, over: over, overAmt: overAmt, total: total,
           stages: [s1, s2, total - s1 - s2],
           currency: mp ? mp.currency : 'جنيه', currencyEn: mp ? mp.currencyEn : 'EGP' };
}
/* سطور السوق والسعر والمراحل — تُستخدم حرفيًا في معاينة النموذج ونص الطلب ومحضر الفهم */
function priceLines(q){
  const t = q.tier, cur = q.currency, curEn = q.currencyEn, m = q.market;
  const ar = [], en = [];
  if(m === 'SA'){
    ar.push('السوق: الخليج — العملة: ريال (شامل الضريبة)');
    en.push('Market: Gulf — Currency: SAR (incl. tax)');
    ar.push('الدرجة المقترحة: ' + t.tier);
    en.push('Suggested tier: ' + (t.tierEn || TR(t.tier)));
    ar.push('سعر الدرجة: ' + fmtM(t.price, m) + ' ' + cur + ' شامل الضريبة حتى ' + fmtM(t.cap, m) + ' م² (+' + fmtM(t.perM, m) + ' ' + cur + '/م² فوق السقف)');
    en.push('Tier price: ' + fmtM(t.price, m) + ' ' + curEn + ' incl. tax up to ' + fmtM(t.cap, m) + ' m² (+' + fmtM(t.perM, m) + ' ' + curEn + '/m² above the cap)');
    if(q.over > 0){
      ar.push('حساب المساحة: مساحتك ' + fmtM(q.area, m) + ' م² — الزيادة ' + fmtM(q.over, m) + ' م² × ' + fmtM(t.perM, m) + ' ' + cur + '/م² = ' + fmtM(q.overAmt, m) + ' ' + cur + ' مضافة.');
      en.push('Area calculation: your area is ' + fmtM(q.area, m) + ' m² — the extra ' + fmtM(q.over, m) + ' m² × ' + fmtM(t.perM, m) + ' ' + curEn + '/m² = ' + fmtM(q.overAmt, m) + ' ' + curEn + ' added.');
    }
    ar.push('الإجمالي: ' + fmtM(q.total, m) + ' ' + cur + ' شامل الضريبة');
    en.push('Total: ' + fmtM(q.total, m) + ' ' + curEn + ' incl. tax');
  } else {
    ar.push('السوق: مصر — العملة: جنيه');
    en.push('Market: Egypt — Currency: EGP');
    ar.push('الدرجة المقترحة: ' + t.tier);
    en.push('Suggested tier: ' + (t.tierEn || TR(t.tier)));
    ar.push('سعر الدرجة (مصر): ' + fmtM(t.price, m) + ' ' + cur + ' (ثابت للوحدة)');
    en.push('Tier price (Egypt): ' + fmtM(t.price, m) + ' ' + curEn + ' (flat per unit)');
    ar.push('الإجمالي: ' + fmtM(q.total, m) + ' ' + cur);
    en.push('Total: ' + fmtM(q.total, m) + ' ' + curEn);
  }
  ar.push('مراحل الدفع ٥٠/٣٠/٢٠: ٥٠٪ عند البدء = ' + fmtM(q.stages[0], m) + ' ' + cur + '، ٣٠٪ عند اعتماد التصميم = ' + fmtM(q.stages[1], m) + ' ' + cur + '، ٢٠٪ عند تسليم الملفات = ' + fmtM(q.stages[2], m) + ' ' + cur);
  en.push('Payment stages 50/30/20: 50% at start = ' + fmtM(q.stages[0], m) + ' ' + curEn + ', 30% on design approval = ' + fmtM(q.stages[1], m) + ' ' + curEn + ', 20% on file delivery = ' + fmtM(q.stages[2], m) + ' ' + curEn);
  if(m === 'SA'){
    ar.push('الدرجة الرابعة — التفصيلية: غير متاحة في الخليج حاليًا.');
    en.push('Tier 4 — The Detailed: not currently available in the Gulf.');
  } else {
    ar.push('الدرجة الرابعة — التفصيلية (لمصر فقط): متاحة ترقيةً فوق العرض الكامل، ويُحدَّد سعرها وموعدها في محضر الفهم المعتمد قبل أي دفع.');
    en.push('Tier 4 — The Detailed (Egypt only): available as an upgrade above the Full Presentation; its price and date are set in the approved understanding record before any payment.');
  }
  return T(ar.join('\n'), en.join('\n'));
}
function marketLine(m){
  return m === 'SA'
    ? T('السوق: الخليج — بالريال شامل الضريبة', 'Market: Gulf — in SAR incl. tax')
    : T('السوق: مصر — بالجنيه', 'Market: Egypt — in EGP');
}

const $ = id => document.getElementById(id);
const T = (ar,en) => window.DV_T ? window.DV_T(ar,en) : ar;
const TR = v => window.DV_TR ? window.DV_TR(v) : v;
const LOC = () => (window.DV_LANG && window.DV_LANG() === 'en') ? 'en-GB' : 'ar-EG';
const DRAFT_KEY = 'archi-intake-draft-v1';
const ORDERS_KEY = 'dv_orders_v1';
let currentOrder = null, ackTimestamp = null;

function radioVal(name){ const el = document.querySelector(`input[name="${name}"]:checked`); return el ? el.value : ''; }
function checkedVals(cls){ return [...document.querySelectorAll('.'+cls+':checked')].map(e=>e.value); }

function collect(){
  return {
    reqType: radioVal('reqType'), singleSpace: $('singleSpace').value.trim(),
    unitType: $('unitType').value, area: $('area').value, rooms: $('rooms').value, baths: $('baths').value,
    city: $('city').value.trim(), district: $('district').value.trim(), floor: $('floor').value.trim(), unitState: $('unitState').value,
    inputKinds: checkedVals('inputKind'), measurements: $('measurements').value.trim(),
    style: $('style').value, colors: $('colors').value.trim(),
    budget: radioVal('budget'), purpose: radioVal('purpose'),
    market: currentMarket(),
    clientName: $('clientName').value.trim(), country: $('country').value.trim(),
    targetDate: $('targetDate').value, contactMethod: $('contactMethod').value, contactValue: $('contactValue').value.trim()
  };
}
/* البيانات الأساسية التي لا يبدأ العمل قبل اكتمالها — قائمة واحدة كما في وعد الصفحة */
function missingBasic(d){
  const m = [];
  if(!d.reqType) m.push(T('نوع الطلب','Request type'));
  if(d.reqType === 'ديكور فراغ واحد' && !d.singleSpace) m.push(T('تحديد الفراغ المطلوب تصميمه','Name the space to design'));
  if(!d.unitType) m.push(T('نوع الوحدة','Unit type'));
  if(!d.area) m.push(T('المساحة التقريبية','Approximate area'));
  if(!d.city) m.push(T('المدينة','City'));
  if(!d.clientName) m.push(T('الاسم','Name'));
  if(!d.contactMethod) m.push(T('وسيلة التواصل المفضلة','Preferred contact method'));
  if(!d.contactValue) m.push(T('بيان التواصل (رقم/بريد)','Contact detail (number/email)'));
  return m;
}
/* حفظ تلقائي مرحلي على جهاز العميل — يشمل رقم خطوة النموذج الحالية (المرحلة ١) لتُستأنف منها */
function saveDraft(){ try{ const d = collect(); d._step = window.__dvStep || 1; localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); }catch(e){} }
function restoreDraft(){
  try{
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); if(!d) return;
    window.__dvRestoredStep = d._step || 1;
    if(d.market === 'SA' || d.market === 'EG'){ try{ localStorage.setItem('dv_market_v1', d.market); }catch(e){} }
    const set=(id,v)=>{ if(v) $(id).value=v; };
    set('singleSpace',d.singleSpace); set('unitType',d.unitType); set('area',d.area); set('rooms',d.rooms); set('baths',d.baths);
    set('city',d.city); set('district',d.district); set('floor',d.floor); set('unitState',d.unitState);
    set('measurements',d.measurements); set('style',d.style); set('colors',d.colors);
    set('clientName',d.clientName); set('country',d.country); set('targetDate',d.targetDate);
    set('contactMethod',d.contactMethod); set('contactValue',d.contactValue);
    if(d.reqType){ const r=document.querySelector(`input[name="reqType"][value="${CSS.escape(d.reqType)}"]`); if(r) r.checked=true; }
    if(d.budget){ const r=document.querySelector(`input[name="budget"][value="${CSS.escape(d.budget)}"]`); if(r) r.checked=true; }
    if(d.purpose){ const r=document.querySelector(`input[name="purpose"][value="${CSS.escape(d.purpose)}"]`); if(r) r.checked=true; }
    (d.inputKinds||[]).forEach(v=>{ const c=[...document.querySelectorAll('.inputKind')].find(e=>e.value===v); if(c) c.checked=true; });
  }catch(e){}
}
document.addEventListener('input', saveDraft);
document.addEventListener('change', saveDraft);
restoreDraft();
try{ const pf=JSON.parse(localStorage.getItem('dv_prefill')||'null');
  if(pf){ if(pf.unitType) $('unitType').value=pf.unitType; if(pf.area) $('area').value=pf.area;
    if(pf.style) $('style').value=pf.style;
    if(pf.reqType){ const r=document.querySelector(`input[name="reqType"][value="${CSS.escape(pf.reqType)}"]`); if(r) r.checked=true; }
    localStorage.removeItem('dv_prefill'); saveDraft(); } }catch(e){}
/* الموعد المستهدف لا يكون في الماضي */
try{ $('targetDate').min = new Date().toISOString().split('T')[0]; }catch(e){}

function validateFiles(input, allowed){
  const errors = [];
  for(const f of input.files){
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if(!allowed.includes(ext)) errors.push(T(`صيغة غير مسموحة: ${f.name} (المسموح: ${allowed.join('، ')})`, `File type not allowed: ${f.name} (allowed: ${allowed.join(', ')})`));
    if(f.size > MAX_FILE) errors.push(T(`ملف أكبر من ٢٥ ميجابايت: ${f.name}`, `File larger than 25 MB: ${f.name}`));
  }
  return errors;
}
$('files').addEventListener('change', ()=>{
  const errs = validateFiles($('files'), ALLOWED);
  $('file-list').textContent = errs.length ? errs.join('\n') :
    [...$('files').files].map(f=>`• ${f.name} (${(f.size/1024).toFixed(0)} ${T('كيلوبايت','KB')})`).join('\n');
});
$('refFiles').addEventListener('change', ()=>{
  if($('refFiles').files.length > 5) alert(T('الصور المرجعية بحد أقصى ٥ صور.','Reference images: maximum 5 images.'));
});

/* نأخذ بيانات الملفات الوصفية فقط (الاسم والحجم) — الملفات نفسها تُرسل عبر وسيلة التواصل المتفق عليها في مكالمة التوضيح،
   فلا تُضخَّم في الذاكرة ولا تضيع مع غياب خادم. */
function fileMeta(input){
  return [...input.files].map(f => ({name:f.name, size:f.size, type:f.type}));
}
function fmtSize(n){ return n >= 1048576 ? (n/1048576).toFixed(1) + ' ' + T('ميجابايت','MB') : Math.max(1, Math.round(n/1024)) + ' ' + T('كيلوبايت','KB'); }
function newOrderId(){
  const d = new Date(), p = n => String(n).padStart(2,'0');
  return `DV-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${Math.floor(1000 + Math.random()*9000)}`;
}
/* نص الطلب الكامل — يُستخدم في واتساب والبريد والتنزيل والنسخ */
function orderText(o){
  const d = o.data, L = [];
  L.push(T('طلب خدمة تصميم — دار ڤيو','Design service order — DarView'));
  L.push(T(`رقم الطلب: ${o.orderId}`, `Order number: ${o.orderId}`));
  L.push(T(`التاريخ: ${new Date(o.createdAt).toLocaleString('ar-EG')}`, `Date: ${new Date(o.createdAt).toLocaleString('en-GB')}`));
  L.push(T(`الحالة: ${o.status}`, `Status: ${TR(o.status)}`));
  const om = o.market || d.market || currentMarket();
  if(d.reqType){ const q = quoteFor(d.reqType, d.area, om); if(q) L.push(priceLines(q)); }
  else L.push(marketLine(om));
  L.push(T('— بيانات الطلب —','— Order details —'));
  L.push(T(`نوع الطلب: ${d.reqType || '—'}${d.singleSpace ? ' — الفراغ: ' + d.singleSpace : ''}`,
           `Request type: ${TR(d.reqType) || '—'}${d.singleSpace ? ' — Space: ' + d.singleSpace : ''}`));
  L.push(T(`الوحدة: ${d.unitType || '—'} — المساحة: ${d.area || '—'} م² — الغرف: ${d.rooms || '—'} — الحمامات: ${d.baths || '—'}`,
           `Unit: ${TR(d.unitType) || '—'} — Area: ${d.area || '—'} m² — Rooms: ${d.rooms || '—'} — Bathrooms: ${d.baths || '—'}`));
  L.push(T(`المكان: ${d.city || '—'}${d.district ? ' — ' + d.district : ''}${d.floor ? ' — الدور: ' + d.floor : ''} — حالة الوحدة: ${d.unitState || '—'}`,
           `Location: ${d.city || '—'}${d.district ? ' — ' + d.district : ''}${d.floor ? ' — Floor: ' + d.floor : ''} — Unit condition: ${TR(d.unitState) || '—'}`));
  L.push(T(`المدخلات المتاحة: ${(d.inputKinds||[]).join('، ') || '—'}`,
           `Available inputs: ${(d.inputKinds||[]).map(TR).join(', ') || '—'}`));
  if(d.measurements) L.push(T(`مقاسات/وصف: ${d.measurements}`, `Measurements/description: ${d.measurements}`));
  L.push(T(`النمط المفضل: ${d.style || '—'}${d.colors ? ' — ألوان: ' + d.colors : ''}`,
           `Preferred style: ${TR(d.style) || '—'}${d.colors ? ' — Colors: ' + d.colors : ''}`));
  L.push(T(`شريحة الميزانية: ${d.budget || '—'} — الغرض: ${d.purpose || '—'}`,
           `Budget band: ${TR(d.budget) || '—'} — Purpose: ${TR(d.purpose) || '—'}`));
  L.push(T(`الاسم: ${d.clientName || '—'} — بلد الإقامة: ${d.country || '—'} — الموعد المستهدف: ${d.targetDate || '—'}`,
           `Name: ${d.clientName || '—'} — Country of residence: ${d.country || '—'} — Target date: ${d.targetDate || '—'}`));
  L.push(T(`التواصل المفضل: ${d.contactMethod || '—'} — ${d.contactValue || '—'}`,
           `Preferred contact: ${TR(d.contactMethod) || '—'} — ${d.contactValue || '—'}`));
  const allFiles = [...(o.files||[]), ...(o.refFiles||[])];
  if(allFiles.length) L.push(T(`ملفات أرفقها العميل (تُسلَّم عبر وسيلة التواصل): ${allFiles.map(f=>`${f.name} (${fmtSize(f.size)})`).join('، ')}`,
           `Files attached by the client (delivered via the contact channel): ${allFiles.map(f=>`${f.name} (${fmtSize(f.size)})`).join(', ')}`));
  if(o.missing && o.missing.length) L.push(T(`بيانات أساسية ناقصة: ${o.missing.join('، ')}`, `Missing basic details: ${o.missing.join(', ')}`));
  return L.join('\n');
}
function saveOrder(o){
  try{
    const arr = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    arr.push(o); localStorage.setItem(ORDERS_KEY, JSON.stringify(arr));
  }catch(e){}
}
function setupSendActions(o){
  const wrap = $('send-actions'); if(!wrap) return;
  wrap.hidden = false;
  const text = orderText(o);
  const wa = $('waBtn'), mail = $('mailBtn');
  if(wa){
    if(CONFIG.WHATSAPP){ wa.hidden = false; wa.onclick = ()=> window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(text), '_blank'); }
    else wa.hidden = true;
  }
  if(mail){
    if(CONFIG.EMAIL){ mail.hidden = false; mail.onclick = ()=> { location.href = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent(T('طلب دار ڤيو ','DarView order ') + o.orderId) + '&body=' + encodeURIComponent(text); }; }
    else mail.hidden = true;
  }
  $('dlBtn').onclick = ()=>{
    const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'darview-order-' + o.orderId + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=> URL.revokeObjectURL(a.href), 4000);
  };
  $('copyBtn').onclick = async ()=>{
    try{ await navigator.clipboard.writeText(text); $('copyBtn').textContent = T('تم النسخ ✓','Copied ✓'); }
    catch(e){
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); $('copyBtn').textContent = T('تم النسخ ✓','Copied ✓'); }catch(_){ $('copyBtn').textContent = T('تعذّر النسخ — حمّل الملف','Copy failed — download the file'); }
      ta.remove();
    }
    setTimeout(()=>{ $('copyBtn').textContent = T('انسخ نص الطلب','Copy the order text'); }, 2600);
  };
}

function renderResult(order){
  const box = $('submit-result'); if(!box || !order) return;
  const missing = order.missing || [];
  if(missing.length){
    box.textContent = marketLine(order.market || currentMarket()) + '\n' + T(`جهّزنا طلبك برقم: ${order.orderId}\nحالة الطلب: قيد الاستكمال — البيانات الأساسية الناقصة (قائمة واحدة):\n${missing.map((m,i)=>`${i+1}. ${m}`).join('\n')}\nلا يبدأ زمن التسليم المعلن قبل اكتمال البيانات الأساسية، وبنكمل الناقص معاك في مكالمة التوضيح.\nطلبك لسه ما وصلناش — ابعته الآن بإحدى الوسائل بالأسفل عشان يوصّلنا فورًا، أو أكمل الناقص وعدّل الإرسال.`,
      `Your order is prepared with number: ${order.orderId}\nOrder status: awaiting completion — missing basic details (one list):\n${missing.map((m,i)=>`${i+1}. ${m}`).join('\n')}\nThe announced delivery time does not start before the basic details are complete, and we will complete what is missing with you on the clarification call.\nYour order has not reached us yet — send it now by one of the means below so it reaches us instantly, or complete the missing details and resend.`);
  } else {
    box.textContent = marketLine(order.market || currentMarket()) + '\n' + T(`جهّزنا طلبك برقم: ${order.orderId}\nحالة الطلب: بيانات أساسية مكتملة.\nطلبك لسه ما وصلناش — الخطوة التالية: ابعت الطلب بإحدى الوسائل بالأسفل، وبعدها مكالمة توضيح ومحضر فهم تُحدد فيه الدرجة وسعرها وموعدك كتابيًا قبل أي دفع.`,
      `Your order is prepared with number: ${order.orderId}\nOrder status: basic details complete.\nYour order has not reached us yet — next step: send the order by one of the means below, then a clarification call and an understanding record fixing the tier, its price and your date in writing before any payment.`);
  }
}
$('submitBtn').addEventListener('click', ()=>{
  const errBox = $('form-error'); errBox.hidden = true;
  try{
    const ferrs = [...validateFiles($('files'), ALLOWED), ...validateFiles($('refFiles'), REF_ALLOWED)];
    if($('refFiles').files.length > 5) ferrs.push(T('الصور المرجعية بحد أقصى ٥ صور.','Reference images: maximum 5 images.'));
    if(ferrs.length){ errBox.textContent = ferrs.join('\n'); errBox.hidden = false; errBox.scrollIntoView({behavior:'smooth'}); return; }
    const data = collect();
    const missing = missingBasic(data);
    const order = {
      orderId: newOrderId(), createdAt: new Date().toISOString(),
      status: missing.length ? 'قيد الاستكمال' : 'بيانات أساسية مكتملة',
      missing, data, files: fileMeta($('files')), refFiles: fileMeta($('refFiles')),
      reqType: data.reqType, market: data.market,
      quote: data.reqType ? (()=>{ const q = quoteFor(data.reqType, data.area, data.market);
        return q ? {total: q.total, stages: q.stages, currency: q.currency, currencyEn: q.currencyEn} : null; })() : null
    };
    currentOrder = order; saveOrder(order);
    const box = $('submit-result'); box.hidden = false;
    renderResult(order);
    if(!missing.length) showCheckout(order);
    setupSendActions(order);
    box.scrollIntoView({behavior:'smooth'});
  }catch(e){
    errBox.textContent = T('حدث خطأ غير متوقع أثناء تجهيز الطلب — بياناتك محفوظة كمسودة على جهازك، حدّث الصفحة وحاول مرة أخرى.','An unexpected error occurred while preparing your order — your details are saved as a draft on your device; refresh the page and try again.');
    errBox.hidden = false;
  }
});

function fmt(n){ return n.toLocaleString(LOC()); }
function showCheckout(order){
  const m = order.market || currentMarket();
  const q = quoteFor(order.reqType, order.data && order.data.area, m);
  const t = q ? q.tier : (TIERS[order.reqType] || TIERS['تصميم شقة/فيلا']);
  $('summary-box').textContent =
    T('محضر فهم (يُعتمد نهائيًا بعد مكالمة التوضيح):', 'Understanding record (finalized after the clarification call):') + '\n' +
    T('رقم الطلب: ' + order.orderId, 'Order number: ' + order.orderId) + '\n' +
    (q ? priceLines(q) + '\n' : '') +
    T('موعد التسليم: ' + t.eta + ' من اكتمال البيانات الأساسية واستلام الدفع المقدم',
      'Delivery time: ' + (t.etaEn || TR(t.eta)) + ' from completion of the basic details and receipt of the advance payment') +
    (t.note ? '\n' + T('تنبيه: ' + t.note, 'Note: ' + (t.noteEn || TR(t.note))) : '') + '\n' +
    T('الدفع مقدم قبل بدء الإنتاج، ويُحرَّر باعتماد كل مرحلة وفق سياسة الاسترداد المرحلية. لا يوجد دفع أونلاين داخل هذه الصفحة — أي دفع يكون فقط وفق محضر الفهم المكتوب المتفق عليه معك.',
      'Payment is in advance before production starts, released on approval of each stage under the Staged Refund Policy. There is no online payment on this page — any payment is made only under the written understanding record agreed with you.');
  $('checkout').hidden = false;
}
/* التسلسل الملزم: لا زر تأكيد قبل الإقرار غير المفعّل مسبقًا + ختم زمني */
function renderAck(){
  if(!ackTimestamp) return;
  $('ackTime').textContent = T(`سُجّل إقرارك بالقراءة والموافقة بتاريخ وساعة: ${new Date(ackTimestamp).toLocaleString('ar-EG')}`,
    `Your acknowledgement of reading and agreement was recorded on: ${new Date(ackTimestamp).toLocaleString('en-GB')}`);
}
$('ackBox').addEventListener('change', ()=>{
  if($('ackBox').checked){
    ackTimestamp = new Date().toISOString();
    $('ackTime').hidden = false;
    renderAck();
    $('payBtn').hidden = false;
  } else {
    ackTimestamp = null; $('ackTime').hidden = true; $('payBtn').hidden = true;
  }
});
function renderReceipt(){
  if(!currentOrder || !ackTimestamp) return;
  const box = $('receipt');
  box.textContent = T(
`تأكيد إقرارك على جهازك — دار ڤيو (لم يتم أي دفع داخل هذه الصفحة ولم تُطلب أي بيانات بطاقات):
رقم الطلب: ${currentOrder.orderId}
الحالة: سُجّل إقرارك على جهازك، وطلبك لسه ما وصلناش — ابعته واتساب أو بريد من أزرار الإرسال عشان نستلمه فعلًا
${marketLine(currentOrder.market || currentMarket())}${currentOrder.quote ? '\nالإجمالي: ' + fmtM(currentOrder.quote.total, currentOrder.market || 'EG') + ' ' + currentOrder.quote.currency : ''}
زمن إقرار القراءة المسجل: ${new Date(ackTimestamp).toLocaleString('ar-EG')}
الخطوة التالية: مكالمة توضيح ثم محضر فهم مكتوب بالدرجة والسعر والموعد قبل أي دفع.
اتفاق الخدمة وسياسة الاسترداد المرحلية روابطهما ظاهرة فوق في هذه الصفحة وتقدر تفتحهما وتحفظهما بنفسك.
ملخص الاسترداد المرحلي يُطبع أيضًا على غلاف ملف التسليم.`,
`Your acknowledgement confirmation on your device — DarView (no payment was made on this page and no card details were requested):
Order number: ${currentOrder.orderId}
Status: your acknowledgement is recorded on your device, and your order has not reached us yet — send it by WhatsApp or email from the send buttons so we actually receive it
${marketLine(currentOrder.market || currentMarket())}${currentOrder.quote ? '\nTotal: ' + fmtM(currentOrder.quote.total, currentOrder.market || 'EG') + ' ' + currentOrder.quote.currencyEn : ''}
Recorded acknowledgement time: ${new Date(ackTimestamp).toLocaleString('en-GB')}
Next step: a clarification call, then a written understanding record with the tier, price and date before any payment.
The Service Agreement and Staged Refund Policy links are shown above on this page for you to open and save yourself.
The staged-refund summary is also printed on the delivery file cover.`);
}
$('payBtn').addEventListener('click', ()=>{
  if(!currentOrder || !ackTimestamp) return;
  const box = $('receipt');
  box.hidden = false;
  renderReceipt();
  try{ localStorage.removeItem(DRAFT_KEY); }catch(e){}
  box.scrollIntoView({behavior:'smooth'});
});
/* تبديل اللغة يعيد صياغة كل ما وُلّد برمجيًا وظاهر الآن */
document.addEventListener('dv-lang', ()=>{
  if(currentOrder){
    if(!$('submit-result').hidden) renderResult(currentOrder);
    if(!$('checkout').hidden) showCheckout(currentOrder);
    if(!$('send-actions').hidden) setupSendActions(currentOrder);
  }
  renderAck();
  if(!$('receipt').hidden) renderReceipt();
  const cb = $('copyBtn'); if(cb) cb.textContent = T('انسخ نص الطلب','Copy the order text');
  renderFormMarket();
});

/* ===== مبدّل سوق النموذج + معاينة السعر الحية (بند ٩) =====
   اختيار الخليج هنا يزامن الدرجات والحاسبة (dv-market) ويجعل معاينة النموذج
   والمراجعة والمحضر والطلب المولّد بالريال؛ واختيار السوق من الدرجات/الحاسبة ينعكس هنا. */
function renderFormMarket(){
  const m = currentMarket();
  document.querySelectorAll('#formMarketSwitch button').forEach(b=>{
    const on = b.getAttribute('data-market') === m;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const box = $('formPricePreview'); if(!box) return;
  const d = collect();
  if(d.reqType){
    const q = quoteFor(d.reqType, d.area, m);
    box.textContent = q ? priceLines(q) : marketLine(m);
  } else {
    box.textContent = m === 'SA'
      ? T('سوقك: الخليج — الأسعار بالريال شاملة الضريبة، والدفع على مراحل ٥٠/٣٠/٢٠. اختر نوع الطلب والمساحة ليظهر سعرك هنا قبل الإرسال. الدرجة الرابعة غير متاحة في الخليج حاليًا.',
          'Your market: Gulf — prices in SAR incl. tax, paid in 50/30/20 stages. Pick the request type and area to see your price here before sending. Tier 4 is not currently available in the Gulf.')
      : T('سوقك: مصر — الأسعار بالجنيه، والدفع على مراحل ٥٠/٣٠/٢٠. اختر نوع الطلب ليظهر سعرك هنا قبل الإرسال.',
          'Your market: Egypt — prices in EGP, paid in 50/30/20 stages. Pick the request type to see your price here before sending.');
  }
}
document.querySelectorAll('#formMarketSwitch button').forEach(b=>{
  b.addEventListener('click', ()=>{
    const m = b.getAttribute('data-market');
    if(m !== 'EG' && m !== 'SA') return;
    try{ localStorage.setItem('dv_market_v1', m); }catch(e){}
    if(typeof window.DV_setMarket === 'function') window.DV_setMarket(m);
    try{ document.dispatchEvent(new CustomEvent('dv-market', {detail: m})); }catch(e){}
    renderFormMarket(); saveDraft();
  });
});
document.addEventListener('dv-market', renderFormMarket);
document.addEventListener('input', renderFormMarket);
document.addEventListener('change', renderFormMarket);
renderFormMarket();
