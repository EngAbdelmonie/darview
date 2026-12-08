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
const $ = id => document.getElementById(id);
const DRAFT_KEY = 'dv-demo-draft-v1';
const ORDERS_KEY = 'dv_demo_orders_v1';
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
    clientName: $('clientName').value.trim(), country: $('country').value.trim(),
    targetDate: $('targetDate').value, contactMethod: $('contactMethod').value, contactValue: $('contactValue').value.trim()
  };
}
/* البيانات الأساسية التي لا يبدأ العمل قبل اكتمالها — قائمة واحدة كما في وعد الصفحة */
function missingBasic(d){
  const m = [];
  if(!d.reqType) m.push('نوع الطلب');
  if(d.reqType === 'ديكور فراغ واحد' && !d.singleSpace) m.push('تحديد الفراغ المطلوب تصميمه');
  if(!d.unitType) m.push('نوع الوحدة');
  if(!d.area) m.push('المساحة التقريبية');
  if(!d.city) m.push('المدينة');
  if(!d.clientName) m.push('الاسم');
  if(!d.contactMethod) m.push('وسيلة التواصل المفضلة');
  if(!d.contactValue) m.push('بيان التواصل (رقم/بريد)');
  return m;
}
/* حفظ تلقائي مرحلي على جهاز العميل — يشمل رقم خطوة النموذج الحالية (المرحلة ١) لتُستأنف منها */
function saveDraft(){ try{ const d = collect(); d._step = window.__dvStep || 1; localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); }catch(e){} }
function restoreDraft(){
  try{
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); if(!d) return;
    window.__dvRestoredStep = d._step || 1;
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
/* الموعد المستهدف لا يكون في الماضي */
try{ $('targetDate').min = new Date().toISOString().split('T')[0]; }catch(e){}

function validateFiles(input, allowed){
  const errors = [];
  for(const f of input.files){
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if(!allowed.includes(ext)) errors.push(`صيغة غير مسموحة: ${f.name} (المسموح: ${allowed.join('، ')})`);
    if(f.size > MAX_FILE) errors.push(`ملف أكبر من ٢٥ ميجابايت: ${f.name}`);
  }
  return errors;
}
$('files').addEventListener('change', ()=>{
  const errs = validateFiles($('files'), ALLOWED);
  $('file-list').textContent = errs.length ? errs.join('\n') :
    [...$('files').files].map(f=>`• ${f.name} (${(f.size/1024).toFixed(0)} كيلوبايت)`).join('\n');
});
$('refFiles').addEventListener('change', ()=>{
  if($('refFiles').files.length > 5) alert('الصور المرجعية بحد أقصى ٥ صور.');
});

/* نأخذ بيانات الملفات الوصفية فقط (الاسم والحجم) — الملفات نفسها تُرسل عبر وسيلة التواصل المتفق عليها في مكالمة التوضيح،
   فلا تُضخَّم في الذاكرة ولا تضيع مع غياب خادم. */
function fileMeta(input){
  return [...input.files].map(f => ({name:f.name, size:f.size, type:f.type}));
}
function fmtSize(n){ return n >= 1048576 ? (n/1048576).toFixed(1) + ' ميجابايت' : Math.max(1, Math.round(n/1024)) + ' كيلوبايت'; }
function newOrderId(){
  const d = new Date(), p = n => String(n).padStart(2,'0');
  return `DV-DEMO-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${Math.floor(1000 + Math.random()*9000)}`;
}
/* نص الطلب الكامل — يُستخدم في واتساب والبريد والتنزيل والنسخ */
function orderText(o){
  const d = o.data, L = [];
  L.push(`طلب خدمة تصميم — دار ڤيو`);
  L.push(`رقم الطلب: ${o.orderId}`);
  L.push(`التاريخ: ${new Date(o.createdAt).toLocaleString('ar-EG')}`);
  L.push(`الحالة: ${o.status}`);
  L.push('— بيانات الطلب —');
  L.push(`نوع الطلب: ${d.reqType || '—'}${d.singleSpace ? ' — الفراغ: ' + d.singleSpace : ''}`);
  L.push(`الوحدة: ${d.unitType || '—'} — المساحة: ${d.area || '—'} م² — الغرف: ${d.rooms || '—'} — الحمامات: ${d.baths || '—'}`);
  L.push(`المكان: ${d.city || '—'}${d.district ? ' — ' + d.district : ''}${d.floor ? ' — الدور: ' + d.floor : ''} — حالة الوحدة: ${d.unitState || '—'}`);
  L.push(`المدخلات المتاحة: ${(d.inputKinds||[]).join('، ') || '—'}`);
  if(d.measurements) L.push(`مقاسات/وصف: ${d.measurements}`);
  L.push(`النمط المفضل: ${d.style || '—'}${d.colors ? ' — ألوان: ' + d.colors : ''}`);
  L.push(`شريحة الميزانية: ${d.budget || '—'} — الغرض: ${d.purpose || '—'}`);
  L.push(`الاسم: ${d.clientName || '—'} — بلد الإقامة: ${d.country || '—'} — الموعد المستهدف: ${d.targetDate || '—'}`);
  L.push(`التواصل المفضل: ${d.contactMethod || '—'} — ${d.contactValue || '—'}`);
  const allFiles = [...(o.files||[]), ...(o.refFiles||[])];
  if(allFiles.length) L.push(`ملفات أرفقها العميل (تُسلَّم عبر وسيلة التواصل): ${allFiles.map(f=>`${f.name} (${fmtSize(f.size)})`).join('، ')}`);
  if(o.missing && o.missing.length) L.push(`بيانات أساسية ناقصة: ${o.missing.join('، ')}`);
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
    if(CONFIG.WHATSAPP){ wa.hidden = false; wa.onclick = ()=> { if(window.DV_DEMO_SEND){ window.DV_DEMO_SEND('واتساب', text, o); } else { window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(text), '_blank'); } }; }
    else wa.hidden = true;
  }
  if(mail){
    if(CONFIG.EMAIL){ mail.hidden = false; mail.onclick = ()=> { if(window.DV_DEMO_SEND){ window.DV_DEMO_SEND('البريد الإلكتروني', text, o); } else { location.href = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent('طلب دار ڤيو ' + o.orderId) + '&body=' + encodeURIComponent(text); } }; }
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
    try{ await navigator.clipboard.writeText(text); $('copyBtn').textContent = 'تم النسخ ✓'; }
    catch(e){
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); $('copyBtn').textContent = 'تم النسخ ✓'; }catch(_){ $('copyBtn').textContent = 'تعذّر النسخ — حمّل الملف'; }
      ta.remove();
    }
    setTimeout(()=>{ $('copyBtn').textContent = 'انسخ نص الطلب'; }, 2600);
  };
}

$('submitBtn').addEventListener('click', ()=>{
  const errBox = $('form-error'); errBox.hidden = true;
  try{
    const ferrs = [...validateFiles($('files'), ALLOWED), ...validateFiles($('refFiles'), REF_ALLOWED)];
    if($('refFiles').files.length > 5) ferrs.push('الصور المرجعية بحد أقصى ٥ صور.');
    if(ferrs.length){ errBox.textContent = ferrs.join('\n'); errBox.hidden = false; errBox.scrollIntoView({behavior:'smooth'}); return; }
    const data = collect();
    const missing = missingBasic(data);
    const order = {
      orderId: newOrderId(), createdAt: new Date().toISOString(),
      status: missing.length ? 'قيد الاستكمال' : 'بيانات أساسية مكتملة',
      missing, data, files: fileMeta($('files')), refFiles: fileMeta($('refFiles')),
      reqType: data.reqType
    };
    currentOrder = order; saveOrder(order);
    const box = $('submit-result'); box.hidden = false;
    if(missing.length){
      box.textContent = `تم استلام طلبك برقم: ${order.orderId}\nحالة الطلب: قيد الاستكمال — البيانات الأساسية الناقصة (قائمة واحدة):\n${missing.map((m,i)=>`${i+1}. ${m}`).join('\n')}\nلا يبدأ زمن التسليم المعلن قبل اكتمال البيانات الأساسية، وبنكمل الناقص معاك في مكالمة التوضيح.\nأرسل الطلب الآن بإحدى الوسائل بالأسفل عشان يوصّلنا فورًا، أو أكمل الناقص وعدّل الإرسال.`;
    } else {
      box.textContent = `تم استلام طلبك برقم: ${order.orderId}\nحالة الطلب: بيانات أساسية مكتملة.\nالخطوة التالية: أرسل الطلب بإحدى الوسائل بالأسفل، وبعدها مكالمة توضيح ومحضر فهم تُحدد فيه الدرجة وسعرها وموعدك كتابيًا قبل أي دفع.`;
      showCheckout(order);
    }
    setupSendActions(order);
    box.scrollIntoView({behavior:'smooth'});
  }catch(e){
    errBox.textContent = 'حدث خطأ غير متوقع أثناء تجهيز الطلب — بياناتك محفوظة كمسودة على جهازك، حدّث الصفحة وحاول مرة أخرى.';
    errBox.hidden = false;
  }
});

function fmt(n){ return n.toLocaleString('ar-EG'); }
function showCheckout(order){
  const t = TIERS[order.reqType] || TIERS['تصميم شقة/فيلا'];
  $('summary-box').textContent =
`محضر فهم (يُعتمد نهائيًا بعد مكالمة التوضيح):
رقم الطلب: ${order.orderId}
الدرجة المقترحة: ${t.tier}
سعر الدرجة (مصر): ${fmt(t.price)} جنيه
موعد التسليم: ${t.eta} من اكتمال البيانات الأساسية واستلام الدفع المقدم${t.note ? '\nتنبيه: ' + t.note : ''}
الدرجة الرابعة — التفصيلية (لمصر فقط): متاحة ترقيةً فوق العرض الكامل، ويُحدَّد سعرها وموعدها في محضر الفهم المعتمد قبل أي دفع.
الدفع مقدم قبل بدء الإنتاج، ويُحرَّر باعتماد كل مرحلة وفق سياسة الاسترداد المرحلية. لا يوجد دفع أونلاين داخل هذه الصفحة — أي دفع يكون فقط وفق محضر الفهم المكتوب المتفق عليه معك.`;
  $('checkout').hidden = false;
}
/* التسلسل الملزم: لا زر تأكيد قبل الإقرار غير المفعّل مسبقًا + ختم زمني */
$('ackBox').addEventListener('change', ()=>{
  if($('ackBox').checked){
    ackTimestamp = new Date().toISOString();
    $('ackTime').hidden = false;
    $('ackTime').textContent = `سُجّل إقرارك بالقراءة والموافقة بتاريخ وساعة: ${new Date(ackTimestamp).toLocaleString('ar-EG')}`;
    $('payBtn').hidden = false;
  } else {
    ackTimestamp = null; $('ackTime').hidden = true; $('payBtn').hidden = true;
  }
});
$('payBtn').addEventListener('click', ()=>{
  if(!currentOrder || !ackTimestamp) return;
  const box = $('receipt');
  box.hidden = false;
  box.textContent =
`تأكيد استلام طلب — دار ڤيو (لم يتم أي دفع داخل هذه الصفحة ولم تُطلب أي بيانات بطاقات):
رقم الطلب: ${currentOrder.orderId}
الحالة: تم تأكيد الإقرار واستلام الطلب
زمن إقرار القراءة المسجل: ${new Date(ackTimestamp).toLocaleString('ar-EG')}
الخطوة التالية: مكالمة توضيح ثم محضر فهم مكتوب بالدرجة والسعر والموعد قبل أي دفع.
يُرسل مع التأكيد في التشغيل الفعلي: نسخة PDF من اتفاق الخدمة وسياسة الاسترداد المرحلية.
ملخص الاسترداد المرحلي يُطبع أيضًا على غلاف ملف التسليم.`;
  try{ localStorage.removeItem(DRAFT_KEY); }catch(e){}
  box.scrollIntoView({behavior:'smooth'});
});
