'use strict';
/* دار ڤيو — مصدر الأسعار الواحد (المرحلة ٢): كل الأسعار المعروضة في الموقع (حاسبة السعر + محضر الفهم)
   تُقرأ من هنا فقط، فلا تتضارب الأرقام بين الأقسام أبدًا.
   EG: أسعار مصر المعتمدة من المالك — ثابتة للوحدة الواحدة في كل درجة، لا تتغير بالمساحة.
   SA: أسعار السعودية المعتمدة من المالك بتاريخ ٢٠٢٦-١٢-٠٧ بناءً على دراسة التسعير الموثقة
       (البديل «ب»): ٩٥٠ / ٢٬٩٠٠ / ٣٬٩٠٠ ريال، تُعرض شاملة الضريبة.
       السعر الثابت لكل درجة يسري حتى سقف مساحة (cap)، وما زاد عن السقف يُحسب بسعر المتر (perM):
       الدرجتان ١ و٢ حتى ٢٠٠ م² (+١٠ / +١٥ ريال/م²)، والدرجة ٣ حتى ٢٥٠ م² (+٢٠ ريال/م²).
       الدرجة الرابعة للسعودية (٥٬٩٠٠ ريال حتى ٢٠٠ م²) معتمدة سعريًا في الدراسة نفسها لكنها
       لا تُعرض ولا تُباع قبل اعتماد صياغتها القانونية — لذلك غير موجودة هنا إطلاقًا. */
window.DV_DATA = {
  prices: {
    EG: {
      currency: 'جنيه', currencyEn: 'EGP',
      tiers: {
        'مخطط هندسي (توزيع وفرش)': {tier:'الدرجة الأولى — المخطط', tierEn:'Tier 1 — The Layout', etaEn:'3–4 business days', price:5400, eta:'٣–٤ أيام عمل'},
        'تصميم شقة/فيلا': {tier:'الدرجة الثانية — التصميم', tierEn:'Tier 2 — The Design', etaEn:'7–9 business days', price:18900, eta:'٧–٩ أيام عمل'},
        'ديكور فراغ واحد': {tier:'الدرجة الثانية — التصميم (درجة مقترحة)', tierEn:'Tier 2 — The Design (suggested tier)', etaEn:'7–9 business days', price:18900, eta:'٧–٩ أيام عمل', note:'سعر الفراغ الواحد يُحسم بمنطقه في محضر الفهم الفعلي قبل أي دفع.', noteEn:'The single-space price is settled on its own logic in the actual understanding record before any payment.'},
        'تشطيبات': {tier:'الدرجة الثالثة — العرض الكامل', tierEn:'Tier 3 — The Full Presentation', etaEn:'10–14 business days', price:24900, eta:'١٠–١٤ يوم عمل'},
        'فيديو عرض لوحدة قائمة': {tier:'الدرجة الثالثة — العرض الكامل', tierEn:'Tier 3 — The Full Presentation', etaEn:'10–14 business days', price:24900, eta:'١٠–١٤ يوم عمل'}
      }
    },
    SA: {
      currency: 'ريال', currencyEn: 'SAR',
      tiers: {
        'مخطط هندسي (توزيع وفرش)': {tier:'الدرجة الأولى — المخطط', tierEn:'Tier 1 — The Layout', etaEn:'3–4 business days', price:950, eta:'٣–٤ أيام عمل', cap:200, perM:10},
        'تصميم شقة/فيلا': {tier:'الدرجة الثانية — التصميم', tierEn:'Tier 2 — The Design', etaEn:'7–9 business days', price:2900, eta:'٧–٩ أيام عمل', cap:200, perM:15},
        'ديكور فراغ واحد': {tier:'الدرجة الثانية — التصميم (درجة مقترحة)', tierEn:'Tier 2 — The Design (suggested tier)', etaEn:'7–9 business days', price:2900, eta:'٧–٩ أيام عمل', cap:200, perM:15, note:'سعر الفراغ الواحد يُحسم بمنطقه في محضر الفهم الفعلي قبل أي دفع.', noteEn:'The single-space price is settled on its own logic in the actual understanding record before any payment.'},
        'تشطيبات': {tier:'الدرجة الثالثة — العرض الكامل', tierEn:'Tier 3 — The Full Presentation', etaEn:'10–14 business days', price:3900, eta:'١٠–١٤ يوم عمل', cap:250, perM:20},
        'فيديو عرض لوحدة قائمة': {tier:'الدرجة الثالثة — العرض الكامل', tierEn:'Tier 3 — The Full Presentation', etaEn:'10–14 business days', price:3900, eta:'١٠–١٤ يوم عمل', cap:250, perM:20}
      }
    }
  }
};
