'use strict';
/* بيئة بناء داخلية — محاكاة فقط. لا بوابة دفع حقيقية، لا بيانات بطاقات. */
const MAX_FILE = 25 * 1024 * 1024;
const ALLOWED = ['pdf','png','jpg','jpeg','webp','mp4','mov'];
const REF_ALLOWED = ['png','jpg','jpeg','webp'];
const TIERS = {
  'مخطط هندسي (توزيع وفرش)': {tier:'الدرجة الأولى — المخطط', price:5400, eta:'٣–٤ أيام عمل'},
  'تصميم شقة/فيلا': {tier:'الدرجة الثانية — التصميم', price:18900, eta:'٧–٩ أيام عمل'},
  'ديكور فراغ واحد': {tier:'الدرجة الثانية — التصميم (درجة مقترحة)', price:18900, eta:'٧–٩ أيام عمل', note:'سعر الفراغ الواحد يُحسم بمنطقه في محضر الفهم الفعلي قبل أي دفع.'},
  'تشطيبات': {tier:'الدرجة الثالثة — العرض الكامل', price:24900, eta:'١٠–١٤ يوم عمل'},
  'فيديو عرض لوحدة قائمة': {tier:'الدرجة الثالثة — العرض الكامل', price:24900, eta:'١٠–١٤ يوم عمل'}
};
const $ = id => document.getElementById(id);
const DRAFT_KEY = 'archi-intake-draft-v1';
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
/* حفظ تلقائي مرحلي على جهاز العميل */
function saveDraft(){ try{ localStorage.setItem(DRAFT_KEY, JSON.stringify(collect())); }catch(e){} }
function restoreDraft(){
  try{
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); if(!d) return;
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

function fileToPayload(input){
  return Promise.all([...input.files].map(f => new Promise((res, rej)=>{
    const r = new FileReader();
    r.onload = ()=> res({name:f.name, size:f.size, type:f.type, data:String(r.result).split(',')[1]});
    r.onerror = rej; r.readAsDataURL(f);
  })));
}

$('submitBtn').addEventListener('click', async ()=>{
  const errBox = $('form-error'); errBox.hidden = true;
  const ferrs = [...validateFiles($('files'), ALLOWED), ...validateFiles($('refFiles'), REF_ALLOWED)];
  if($('refFiles').files.length > 5) ferrs.push('الصور المرجعية بحد أقصى ٥ صور.');
  if(ferrs.length){ errBox.textContent = ferrs.join('\n'); errBox.hidden = false; return; }
  const data = collect();
  data.files = await fileToPayload($('files'));
  data.refFiles = await fileToPayload($('refFiles'));
  const res = await fetch('/api/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)});
  const out = await res.json().catch(()=>({}));
  if(!res.ok){ errBox.textContent = out.error || 'حدث خطأ في الإرسال.'; errBox.hidden = false; return; }
  currentOrder = out;
  const box = $('submit-result'); box.hidden = false;
  if(out.status === 'قيد الاستكمال'){
    box.textContent = `تم استلام طلبك برقم: ${out.orderId}\nحالة الطلب: قيد الاستكمال — البيانات الأساسية الناقصة (قائمة واحدة):\n${out.missing.map((m,i)=>`${i+1}. ${m}`).join('\n')}\nلا يبدأ زمن التسليم المعلن قبل اكتمال البيانات الأساسية، وبنكمل الناقص معاك في مكالمة التوضيح.`;
  } else {
    box.textContent = `تم استلام طلبك برقم: ${out.orderId}\nحالة الطلب: بيانات أساسية مكتملة.\nالخطوة التالية: مكالمة توضيح ومحضر فهم تُحدد فيه الدرجة وسعرها وموعدك كتابيًا قبل أي دفع.`;
    showCheckout(out);
  }
  box.scrollIntoView({behavior:'smooth'});
});

function fmt(n){ return n.toLocaleString('ar-EG'); }
function showCheckout(order){
  const t = TIERS[order.reqType] || TIERS['تصميم شقة/فيلا'];
  $('summary-box').textContent =
`محضر فهم (محاكاة داخلية لبيئة البناء — في التشغيل الفعلي يصدر بعد مكالمة التوضيح):
رقم الطلب: ${order.orderId}
الدرجة المقترحة: ${t.tier}
سعر الدرجة (مصر): ${fmt(t.price)} جنيه
موعد التسليم: ${t.eta} من اكتمال البيانات الأساسية واستلام الدفع المقدم${t.note ? '\nتنبيه: ' + t.note : ''}
الدفع مقدم قبل بدء الإنتاج، ويُحرَّر باعتماد كل مرحلة وفق سياسة الاسترداد المرحلية.`;
  $('checkout').hidden = false;
}
/* التسلسل الملزم: لا زر دفع قبل الإقرار غير المفعّل مسبقًا + ختم زمني */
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
$('payBtn').addEventListener('click', async ()=>{
  if(!currentOrder || !ackTimestamp) return;
  const res = await fetch('/api/orders/' + currentOrder.orderId + '/mock-pay', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ackTimestamp})
  });
  const out = await res.json().catch(()=>({}));
  const box = $('receipt');
  if(!res.ok){ box.hidden = false; box.textContent = out.error || 'تعذرت المحاكاة.'; return; }
  box.hidden = false;
  box.textContent =
`إيصال دفع مقدم — محاكاة داخلية (لم يتم أي دفع حقيقي ولم تُطلب أي بيانات بطاقات):
رقم الطلب: ${out.orderId}
الحالة: ${out.paymentStatus}
زمن إقرار القراءة المسجل: ${new Date(out.ackTimestamp).toLocaleString('ar-EG')}
يُرسل مع الإيصال في التشغيل الفعلي: نسخة PDF من اتفاق الخدمة وسياسة الاسترداد المرحلية.
ملخص الاسترداد المرحلي يُطبع أيضًا على غلاف ملف التسليم.`;
  try{ localStorage.removeItem(DRAFT_KEY); }catch(e){}
});
