'use strict';
window.DV_BASE=(document.currentScript&&document.currentScript.src)?new URL('.',document.currentScript.src).href:'';
/* دار ڤيو — مبدّل اللغة داخل الصفحة (المرحلة ٥): عربي ⇄ إنجليزي.
   الآلية: استبدال نصوص العقد النصية الثابتة في الصفحة بقاموس حرفي (عربي → إنجليزي) دون لمس
   بنية الصفحة أو الحقول أو القيم. النصوص المولّدة برمجيًا تُترجم عبر DV_T/DV_TR بحسب اللغة الحالية، وتُعاد صياغتها عند تبديل اللغة بحدث dv-lang — قانون المالك ٢٠٢٦-١٢-١٠: الإنجليزية كاملة بلا أي كلمة عربية —
   والوثائق القانونية عربية أصلًا ولها ملخص إنجليزي موسوم «غير ملزم» داخل كل وثيقة.
   اختيار اللغة يُحفظ على الجهاز (dv_lang) ويُستعاد عند الزيارة التالية. */
(function(){
  var EN = {
    'جرّب غرفة 3D والمشهد المغربي فورًا':'Try the 3D room and Moroccan scene now','افتح الديمو':'Open the demo','الأسعار والعروض':'Prices and offers','موقع دار ڤيو':'DarView site',
    'محضر فهم مكتوب قبل أي دفع':'A written understanding record before any payment','لا نبيع أثاثًا — توصيتنا محايدة':'We sell no furniture — our advice is neutral',
    'قارن الدرجات واختار بثقة':'Compare the tiers and choose with confidence','سعر معلن ثابت بعملة سوقك، ومحضر فهم مكتوب قبل أي دفع، ودفع مرحلي مرتبط باعتمادك — مع وعد بدقة التنفيذ والجودة.':'A fixed announced price in your market currency, a written understanding record before any payment, and staged payment tied to your approvals — with a promise of precise execution and quality.','الأكثر توازنًا':'Best balance','مخطط توزيع وفرش مدروس':'A studied layout and furniture plan','بديلان للتوزيع عند الحاجة':'Two layout alternatives when needed','التسليم ٣–٤ أيام عمل':'Delivery in 3-4 business days','كل ما في المخطط':'Everything in the Layout','نموذج ثلاثي الأبعاد وصور واقعية':'3D model and realistic images','التسليم ٧–٩ أيام عمل':'Delivery in 7-9 business days','كل ما في التصميم':'Everything in the Design','فيديو جولة وجدول تشطيبات ومواد':'Video tour and finishing and materials schedule','التسليم ١٠–١٤ يوم عمل':'Delivery in 10-14 business days','احسب سعرك':'Calculate your price','شوف التفاصيل':'See the details','دفع مرحلي ٥٠/٣٠/٢٠':'Staged payment 50/30/20','جولة تعديلات منظمة مشمولة':'One organized revision round included','مراجعة فنية على طبقتين':'Two-layer technical review','هل السعر ثابت فعلًا':'Is the price really fixed','نعم، السعر معلن ويُثبَّت كتابيًا في محضر الفهم قبل أي دفع، ولا مفاجآت بعد البدء.':'Yes, the price is announced and fixed in writing in the understanding record before any payment, with no surprises after starting.','ماذا لو لم يعجبني التوزيع الأول':'What if I do not like the first layout','موافقتك على كل مرحلة هي التي تحرك التالية، وكل درجة تشمل جولة تعديلات منظمة واحدة.':'Your approval of each stage moves the next one, and every tier includes one organized revision round.','هل أحتاج مخططًا جاهزًا':'Do I need a ready plan','لا، ابعت اللي عندك من صور أو مقاسات أو وصف، والناقص نكمله معاك في مكالمة توضيح.':'No, send what you have in photos, measurements or description, and we complete the rest with you on a clarification call.',
    'كل حاجة في صفحتها':'Everything on its own page','قبل وبعد':'Before & after','اسحب وشوف الفرق بنفسك':'Drag and see the difference yourself','الدرجات والأسعار':'Tiers & prices','سعرك قدامك من أول ثانية':'Your price in front of you from the first second','اكتشف أسلوبك في دقيقة':'Discover your style in a minute','أعمالنا والجولة':'Our work & tour','أساليب وجولة بنفسك':'Styles and a tour by yourself','من المخطط للفراغ الجاهز':'From plan to finished space','مشروعك يتباع بالصورة':'Your project sells by image','الأسئلة والضمانات':'FAQ & guarantees','إجابات وضمانات مكتوبة':'Answers and written guarantees','خمس خطوات قصيرة':'Five short steps','غرفة 3D':'3D room','نهار وليل بكاميرا لمس':'Day and night with touch camera','الديمو':'Demo','جرّب الرحلة كلها':'Try the whole journey','جرّب دار ڤيو بنفسك':'Try DarView yourself','نموذج توضيحي — كل ما يلي لعرض أسلوب العمل، وليست مشاريع عملاء':'Illustrative demo — everything below shows our work style, not client projects',
    'مصر':'Egypt','الخليج':'Gulf','السعودية':'Saudi Arabia','المزيد':'More','الدرجات':'Tiers','الحاسبة':'Calculator','أعمالنا':'Work','اختبار الذوق':'Quiz','النموذج':'Order','الأسئلة':'FAQ','الوثائق القانونية':'Legal','ابدأ طلبك':'Start Your Order','واتساب':'WhatsApp',
    'للمطورين':'For Developers','قصة مشروع':'Project Story',
    'تصميم داخلي وإظهار معماري — مصر والخليج والعالم':'Interior design & architectural visualization — Egypt, the Gulf & worldwide',
    'تصميم داخلي ومعماري ثلاثي الأبعاد | دار ڤيو DarView':'Interior & Architectural 3D Design | DarView',
    'من مشاريعنا أيضًا:':'More of our projects:','بوابة كل المشاريع':'All-projects gateway','المهندس الرقمي من فوّضني':'Smart Engineering by Fawwidni','راكدلي — سوق الخردة والرواكد':'Rakidly — scrap & surplus marketplace','يوتيوب @darview.design':'YouTube @darview.design',
    'بيتك… كما تخيّلته':'Your home… exactly as you imagined it','بالضبط':'',
    'شوف وحدتك مخططًا وصورًا واقعية وفيديو جولة قبل ما تصرف عليها — بسعر معلن ثابت ومحضر فهم مكتوب قبل أي دفع، وبمراجعة فنية على طبقتين قبل ما يوصلك أي ملف.':'See your unit as a plan, realistic images and a video tour before you spend on it — at a fixed announced price, a written understanding record before any payment, and a two-layer technical review before any file reaches you.',
    'أيام عمل فقط… ويصلك مخطط التوزيع والفرش الأول':'business days only… and your first layout & furniture plan arrives',
    'احسب سعرك فورًا':'Calculate your price now',
    'سعر معلن ثابت':'Fixed announced price','بعملة بلدك':'in your country\u2019s currency','محضر فهم مكتوب':'A written understanding record','قبل أي دفع':'before any payment','لا نبيع أثاثًا':'We sell no furniture','— توصيتنا محايدة':'— our advice is neutral','دفع مرحلي':'Staged payment','مرتبط باعتمادك':'tied to your approvals',
    'نموذج توضيحي — تصميم وإظهار دار ڤيو':'Illustrative demo — designed & visualized by DarView',
    'أربع درجات — سعر واحد معلن لكل درجة':'Four tiers — one announced price per tier',
    'اختار درجتك… والسعر قدامك من أول ثانية':'Pick your tier… the price is in front of you from the first second',
    'لا «اتصل لمعرفة السعر» ولا مفاجآت بعد البدء — السعر يُثبَّت كتابيًا في محضر الفهم قبل أي دفع. الأسعار المعروضة لسوقك المختار فقط:':'No "call for pricing" and no surprises after starting — the price is fixed in writing in the understanding record before any payment. Prices shown are for your selected market only:',
    'مصر — جنيه':'Egypt — EGP','الخليج — ريال':'Gulf — SAR',
    'الدرجة الأولى — المخطط':'Tier 1 — The Layout','الدرجة الثانية — التصميم':'Tier 2 — The Design','الدرجة الثالثة — العرض الكامل':'Tier 3 — The Full Presentation','الدرجة الرابعة — التفصيلية':'Tier 4 — The Detailed',
    'التسليم: ٣–٤ أيام عمل':'Delivery: 3–4 business days','التسليم: ٧–٩ أيام عمل':'Delivery: 7–9 business days','التسليم: ١٠–١٤ يوم عمل':'Delivery: 10–14 business days','التسليم: ١٥–١٩ يوم عمل':'Delivery: 15–19 business days',
    'مخطط توزيع وفرش مدروس لوحدتك من بياناتك، ببديلين للتوزيع عند الحاجة — تشوف أفضل استغلال لمساحتك قبل أي قرار.':'A studied layout & furniture plan for your unit from your own data, with two alternatives when needed — see the best use of your space before any decision.',
    'بسعر ثابت':'Fixed price','بداية مثالية':'A perfect start',
    'خدمة جديدة — للمطورين العقاريين':'New service — for real-estate developers',
    'مشروعك يُباع بالصورة قبل أول طوبة':'Your project sells by image — before the first brick',
    'فيلا تُباع':'A villa that sells','قبل أن تُبنى':'before it is built',
    'تصوّر فيلا 3D':'3D villa visualization','رندر مخطط كمبوند':'Compound masterplan rendering','جولة فيديو تسويقية':'Marketing video tour',
    'قصص المشروعات — توثيق لا إعلانات':'Project stories — documentation, not ads',
    'قصة مشروع: فيلا النرجس — القاهرة الجديدة':'Project story: Villa Al-Narjes — New Cairo',
    'شوف وحدتك قبل ما تصرف عليها جنيه واحد':'See your unit before you spend a single pound on it',
    'ابعت بيانات وحدتك بس — من غير مخطط جاهز ومن غير ما تعرف أي برنامج — وحوّلها لمخطط وتصميم ثلاثي الأبعاد وصور واقعية وفيديو جولة، بمراجعة فنية على طبقتين قبل ما يوصلك أي ملف.':'Send us your unit\u2019s details only \u2014 no ready plan and no software skills needed \u2014 and turn it into a layout plan, a 3D design, realistic images and a video tour, with a two-layer technical review before any file reaches you.',
    'ابدأ ببيانات وحدتك':'Start with your unit\u2019s details','شوف الدرجات الأربع':'See the four tiers',
    'نحن مقدم خدمة تصميم داخلي وإظهار معماري رقمي.':'We are a digital interior-design and architectural-visualization service provider.',
    'من على الطوب… إلى فراغ جاهز تعيش فيه':'From bare brick\u2026 to a space ready to live in',
    'نموذج توضيحي — صور مولّدة لعرض أسلوب العمل، وليست مشروع عميل':'Illustrative demo \u2014 AI-generated images showing our work style, not a client project',
    'قبل':'Before','بعد':'After',
    'اسحب المقبض يمينًا ويسارًا وشوف الفرق بنفسك — ده مستوى الإظهار اللي هتستلمه لفراغاتك قبل التنفيذ.':'Drag the handle left and right and see the difference yourself \u2014 this is the visualization level you will receive for your spaces before execution.',
    'كيف يعمل؟':'How does it work?','اكتب اللي عندك':'Tell us what you have',
    'نموذج قصير من ٧ أسئلة؛ اللي ناقص بنكمله معاك في مكالمة توضيح.':'A short 7-question form; anything missing we complete with you on a clarification call.',
    'نتفق على التصميم خطوة بخطوة':'We agree on the design step by step',
    'بنعرض عليك التوزيع الأول وبعده شكل الفراغات بالصور، وموافقتك على كل مرحلة هي اللي بتحرّك اللي بعدها.':'We show you the first layout, then the spaces in images \u2014 your approval of each stage is what moves the next one forward.',
    'استلم ملفك كامل':'Receive your complete file',
    'مخططات وصور وفيديو وجداول بحسب درجتك، مع جولة تعديلات منظمة واحدة مشمولة في كل درجة.':'Plans, images, video and schedules according to your tier, with one organized revision round included in every tier.',
    'الدرجات الأربع':'The Four Tiers',
    'السعر يظهر في محضر الفهم قبل أي دفع — مكتوبًا ومحددًا لدرجتك وموعدك.':'Your price appears in the understanding record before any payment \u2014 written and fixed for your tier and your delivery date.',
    '١ — المخطط':'1 \u2014 The Layout',
    'مخطط توزيع وفرش ثنائي الأبعاد لوحدتك من بياناتك، ببديلين للتوزيع عند الحاجة — تشوف أفضل استغلال لمساحتك قبل أي قرار.':'A 2D layout and furniture-distribution plan for your unit from your own data, with two layout alternatives when needed \u2014 see the best use of your space before any decision.',
    'زمن التسليم: ٣–٤ أيام عمل':'Delivery time: 3\u20134 business days',
    '٢ — التصميم':'2 \u2014 The Design',
    'كل ما في درجة المخطط + نموذج ثلاثي الأبعاد وصور واقعية للفراغات الرئيسية بخامات وإضاءة مدروسة.':'Everything in the Layout tier + a 3D model and realistic images of the main spaces, with carefully studied materials and lighting.',
    'زمن التسليم: ٧–٩ أيام عمل':'Delivery time: 7\u20139 business days',
    '٣ — العرض الكامل':'3 \u2014 The Full Presentation',
    'كل ما في درجة التصميم + فيديو جولة داخل الوحدة وخارجها + جدول تشطيبات ومواد بمستوى ميزانيتك وبأسماء متاحة في سوقك.':'Everything in the Design tier + a video tour inside and outside the unit + a finishing-and-materials schedule matched to your budget level, with names available in your market.',
    'زمن التسليم: ١٠–١٤ يوم عمل':'Delivery time: 10\u201314 business days',
    '٤ — التفصيلية':'4 \u2014 The Detailed','(لمصر فقط)':'(Egypt only)',
    'كل ما في درجة العرض الكامل + مخططات تفصيلية لتنفيذ التصميم الداخلي (كهرباء – سباكة – أسقف – نجارة).':'Everything in the Full Presentation tier + detailed drawings for executing the interior design (electrical \u2013 plumbing \u2013 ceilings \u2013 carpentry).',
    '«مخططات تفصيلية لتنفيذ التصميم الداخلي (كهرباء – سباكة – أسقف – نجارة) معدّة من واقع التصميم المعتمد بيننا وبينك، يستخدمها مقاول التنفيذ الذي تختاره مرجعًا لتنفيذ التصميم. هذه المخططات مخرجات تصميم داخلي وليست مخططات هندسية معتمدة ولا ترخيص بناء، ولا تحمل ختم مهندس أو مكتب هندسي مرخّص. قبل بدء التنفيذ يجب أن يراجعها ميدانيًا — على الطبيعة — مهندس مرخّص ومقاول التنفيذ، وأن تُستكمل أي موافقات أو تراخيص تطلبها الجهة الإدارية المختصة إن انطبقت على طبيعة الأعمال. وإذا احتاج مشروعك اعتمادًا رسميًا، نجهّز الملف كاملًا ليُعتمد عبر مهندس/مكتب هندسي مرخّص يعتمده المالك، باتفاق وأتعاب مستقلة تُعلن لك قبل البدء.»':'\u201CDetailed drawings for executing the interior design (electrical \u2013 plumbing \u2013 ceilings \u2013 carpentry), prepared from the design approved between us and you, to be used by the execution contractor you choose as a reference for implementing the design. These drawings are interior-design outputs; they are not certified engineering drawings nor a building permit, and they bear no stamp of a licensed engineer or engineering office. Before execution begins, a licensed engineer and the execution contractor must review them on site, and any approvals or permits required by the competent administrative authority must be completed if applicable to the nature of the works. If your project needs official certification, we prepare the complete file for certification through a licensed engineer/engineering office appointed by the owner, under a separate agreement and fees disclosed to you before starting.\u201D',
    'زمن التسليم: ١٥–١٩ يوم عمل':'Delivery time: 15\u201319 business days',
    'احسب سعر تصميمك فورًا':'Calculate your design price instantly',
    'تنبيه نطاق: الحاسبة تسعّر':'Scope note: the calculator prices','خدمة التصميم والإظهار فقط':'the design and visualization service only','— لا تكلفة التشطيب والتنفيذ.':'\u2014 not finishing or execution costs.',
    'نوع الطلب':'Request type','مخطط هندسي (توزيع وفرش)':'Engineering layout (distribution & furnishing)','تصميم شقة/فيلا':'Apartment/villa design','ديكور فراغ واحد':'Single-space decor','تشطيبات':'Finishing design','فيديو عرض لوحدة قائمة':'Video presentation of an existing unit',
    'نوع الوحدة':'Unit type','شقة':'Apartment','فيلا':'Villa','دوبلكس':'Duplex','محل':'Shop','عيادة':'Clinic','مكتب':'Office','أخرى':'Other',
    'المساحة التقريبية (م²)':'Approximate area (m\u00B2)',
    'المساحة لتجهيز بيانات طلبك بس — سعر الدرجة عندنا ثابت للوحدة ولا يتغير بالمساحة.':'Area is only for preparing your order details \u2014 our tier price is flat per unit and never changes with area.',
    'الدرجة المقترحة:':'Suggested tier:','زمن التسليم:':'Delivery time:',
    'سعر ثابت لوحدتك بهذه الدرجة مهما كانت المساحة ضمن النطاق المعتاد — والسعر النهائي يُثبَّت في محضر الفهم قبل أي دفع.':'A flat price for your unit at this tier, whatever its area within the usual range \u2014 the final price is fixed in the understanding record before any payment.',
    'الدرجة الرابعة — التفصيلية (لمصر فقط): متاحة ترقيةً فوق العرض الكامل، ويُحدَّد سعرها وموعدها في محضر الفهم المعتمد قبل أي دفع.':'Tier 4 \u2014 The Detailed (Egypt only): available as an upgrade above the Full Presentation; its price and date are set in the approved understanding record before any payment.',
    'ابدأ طلبك بهذه البيانات':'Start your order with these details',
    'مش عارف ذوقك؟ اكتشفه في دقيقة':'Not sure of your style? Discover it in a minute',
    'خمسة أسئلة بالصور — اختر الأقرب لقلبك، وهنقولك أسلوبك ونجهّز طلبك بيه.':'Five questions with pictures \u2014 pick what appeals to you most, and we\u2019ll name your style and prepare your order with it.',
    'نتيجة اختبار الذوق':'Your style quiz result','أسلوبك الأقرب:':'Your closest style:','ابدأ طلبك بهذا الذوق':'Start your order with this style','أعد الاختبار':'Retake the quiz','الصور نماذج توضيحية لعرض الأساليب':'Images are illustrative demos of the styles','السابق':'Back',
    'أساليب بنشتغل بيها':'Styles we work with',
    'كل ما يلي نماذج توضيحية مولّدة لعرض الأساليب الممكنة — ليست مشاريع عملاء، وستُستبدل بمشاريع حقيقية بإذن كتابي من أصحابها تباعًا':'Everything below is AI-generated illustrative demos of possible styles \u2014 not client projects; they will be replaced by real projects with their owners\u2019 written permission over time',
    'الكل':'All','فلل':'Villas','تجاري':'Commercial','نموذج توضيحي':'Illustrative demo',
    'مودرن دافئ — غرفة معيشة':'Warm modern \u2014 living room','مودرن بسيط — مطبخ وركن طعام':'Simple modern \u2014 kitchen & dining corner','نيوكلاسيك — غرفة نوم رئيسية لفيلا':'Neoclassic \u2014 villa master bedroom','تجاري دافئ — مقهى':'Warm commercial \u2014 caf\u00E9',
    'اتجوّل بنفسك قبل ما تدفع':'Tour it yourself before you pay',
    'نموذج توضيحي — بانوراما مولّدة لعرض تجربة الجولة، وليست مشروع عميل':'Illustrative demo \u2014 an AI-generated panorama showing the tour experience, not a client project',
    'اسحب يمينًا ويسارًا للتجول داخل الفراغ.':'Drag left and right to tour the space.',
    'مدخلات نقبلها كلها':'Inputs we accept \u2014 all of them',
    'عندك مخطط من المطوّر؟ ابعته. مقاسات مكتوبة بخط إيدك؟ تكفي. كروكي مرسوم على ورقة؟ صوّره وابعته. صور أو فيديو لوحدة قائمة؟ ممتاز. ما عندكش غير وصف؟ بنبدأ منه.':'Have a plan from the developer? Send it. Hand-written measurements? Enough. A sketch drawn on paper? Photograph it and send it. Photos or video of an existing unit? Excellent. Nothing but a description? We start from it.',
    'تنبيه ثابت: أي قياس مأخوذ من صورة أو كروكي يبقى مسودة أولية، ويُراجَع على الطبيعة قبل أي استخدام في التنفيذ.':'Standing note: any measurement taken from a photo or sketch remains a preliminary draft and is reviewed on site before any use in execution.',
    'نموذجًا توضيحيًا':'Illustrative demo',
    'درجة التصميم — صور إظهار للفراغات الرئيسية':'Design tier \u2014 visualization images of the main spaces',
    'درجة العرض الكامل — فيديو جولة داخل الوحدة وخارجها':'Full Presentation tier \u2014 video tour inside and outside the unit',
    'هذا القسم مخصص لعرض نموذج توضيحي واحد بدرجتين عند إنتاجه داخليًا. لا يُعرض أي مشروع عميل إلا بإذن صريح مكتوب في اتفاقه.':'This section is reserved for one illustrative demo in two tiers when produced internally. No client project is ever shown without explicit written permission in their agreement.',
    'أسئلة سريعة':'Quick Questions',
    'لازم يكون عندي مخطط؟':'Do I need to have a plan?','لا؛ أي مدخل من قسم «مدخلات نقبلها كلها» يكفي للبدء، والناقص بنكمله معاك في مكالمة التوضيح.':'No; any input from the \u201CInputs we accept\u201D section is enough to start, and anything missing we complete with you on the clarification call.',
    'إمتى يبدأ شغلي فعليًا؟':'When does my work actually start?','من يوم اكتمال البيانات الأساسية واستلام الدفع المقدم، وبنقولك موعدك المحدد كتابيًا قبل الدفع لا بعده.':'From the day your basic details are complete and the advance payment is received \u2014 and we tell you your exact date in writing before payment, not after.',
    'ولو احتجت تعديل؟':'What if I need a revision?','كل درجة فيها جولة تعديلات منظمة مشمولة؛ وتصحيح أي خطأ من عندنا مجاني دائمًا. تغيير التوزيع أو الأسلوب بعد موافقتك عليه بيكون عملًا جديدًا بنعرض سعره عليك قبل تنفيذه.':'Every tier includes one organized revision round; correcting any error of ours is always free. Changing the layout or style after you approved it is new work, priced and shown to you before we do it.',
    'مين بيراجع شغلي على الطبيعة قبل التنفيذ؟':'Who reviews my work on site before execution?','متخصص مرخّص ومقاول التنفيذ اللي بتختارهم؛ دورنا التصميم والإظهار وإعداد الملفات، وأي إجراء رسمي بيتم عبر متخصص مرخّص باتفاق وأتعاب مستقلة تُعلن لك قبل البدء.':'A licensed specialist and the execution contractor you choose; our role is design, visualization and file preparation, and any official procedure is done through a licensed specialist under a separate agreement and fees disclosed to you before starting.',
    'ضماناتنا مكتوبة — مش وعود كلامية':'Our guarantees are written \u2014 not verbal promises',
    'سعر مكتوب قبل أي دفع':'A written price before any payment','سعرك النهائي لدرجتك وموعد تسليمك بيظهر مكتوبًا في محضر الفهم قبل ما تدفع أي مبلغ — مفيش مفاجآت بعد البدء.':'Your final price for your tier and your delivery date appear in writing in the understanding record before you pay anything \u2014 no surprises after starting.',
    'استرداد مرحلي منشور':'A published staged refund','نسب الاسترداد حسب مرحلة التنفيذ منشورة بنصها في':'Refund percentages by execution stage are published verbatim in the','وثيقة الاسترداد':'Refund Policy','قبل ما تطلب أصلًا — اقرأها على مهلك.':'before you even order \u2014 read it at your leisure.',
    'جولة تعديلات مشمولة':'A revision round included','كل درجة فيها جولة تعديلات منظمة مشمولة في سعرها، وتصحيح أي خطأ من عندنا مجاني دائمًا بلا سقف زمني.':'Every tier includes one organized revision round in its price, and correcting any error of ours is always free, with no time limit.',
    'مراجعة على طبقتين':'A two-layer review','كل ملف يوصلك بيمر بمراجعة فنية على طبقتين قبل التسليم — توزيعًا وإظهارًا — عشان اللي يوصلك يكون جاهزًا للتنفيذ لا مسودة أولى.':'Every file you receive passes a two-layer technical review before delivery \u2014 layout and visualization \u2014 so what reaches you is execution-ready, not a first draft.',
    'تعاقد مكتوب أولًا':'A written contract first','لا دفع داخل هذا الموقع إطلاقًا. التعاقد يبدأ بمحضر فهم مكتوب بعد مكالمة توضيح، وبنوده في':'No payment is ever taken inside this website. Contracting starts with a written understanding record after a clarification call; its terms are in the','وثيقة الاتفاق':'Service Agreement',
    'بياناتك لا تُباع':'Your data is never sold','بياناتك وملفات وحدتك لا تُباع ولا تُشارك مع أي طرف ثالث، وتفاصيل الحماية والحذف في':'Your data and unit files are never sold or shared with any third party; protection and deletion details are in the','وثيقة حماية البيانات':'Data Protection Policy',
    'نموذج بيانات وحدتك':'Your Unit\u2019s Details Form',
    'اكتب البيانات اللي عندك بس — مش لازم مخطط جاهز ولا برنامج. الناقص بنكمله معاك في مكالمة التوضيح.':'Write only the details you have \u2014 no ready plan or software needed. Anything missing we complete with you on the clarification call.',
    'تُحفظ مسودتك تلقائيًا على جهازك أثناء الكتابة حتى لا تضيع تعبئتك.':'Your draft is auto-saved on your device as you type, so your work is never lost.',
    '١) نوع الطلب':'1) Request type','ديكور فراغ واحد — حدّد الفراغ:':'Single-space decor \u2014 name the space:',
    '٢) الوحدة':'2) The unit','— اختر —':'\u2014 Select \u2014','عدد الغرف':'Number of rooms','عدد الحمامات':'Number of bathrooms','المدينة':'City','الحي/الكمبوند':'District/compound','الدور (للشقق)':'Floor (for apartments)','حالة الوحدة':'Unit condition','على الطوب':'Bare brick (unfinished)','نصف تشطيب':'Semi-finished','قائمة للتجديد':'Existing, for renovation',
    '٣) المدخلات المتاحة (إن وُجدت)':'3) Available inputs (if any)','مخطط المطوّر (PDF/صورة)':'Developer\u2019s plan (PDF/image)','مقاسات يدوية مكتوبة':'Hand-written measurements','كروكي مرسوم مصوّر':'Photographed hand sketch','صور/فيديو للوحدة القائمة':'Photos/video of the existing unit','لا شيء — وصف فقط':'Nothing \u2014 description only',
    'مقاسات أساسية أو وصف مكتوب':'Basic measurements or a written description',
    'ارفع ملفاتك (PDF أو صور أو فيديو — حد أقصى ٢٥ ميجابايت للملف الواحد)':'Upload your files (PDF, images or video \u2014 max 25 MB per file)',
    'غياب أي مخطط لا يمنع البدء — قسم التحويل يبني من الوصف والمقاسات الأساسية، وأي قياس من صورة أو كروكي يبقى مسودة أولية تُراجَع ميدانيًا قبل أي تنفيذ.':'Having no plan does not prevent starting \u2014 the conversion team builds from your description and basic measurements, and any measurement from a photo or sketch stays a preliminary draft reviewed on site before any execution.',
    '٤) الذوق المستهدف':'4) Target style','النمط المفضل':'Preferred style','مودرن':'Modern','نيوكلاسيك':'Neoclassic','كلاسيك':'Classic','بوهيمي':'Bohemian','صناعي':'Industrial','ساعدوني أختار':'Help me choose',
    'صور مرجعية (اختيارية — حتى ٥ صور)':'Reference images (optional \u2014 up to 5)','ألوان تحبها/تكرهها':'Colors you love/hate',
    '٥) شريحة ميزانية التشطيب التقديرية':'5) Estimated finishing budget band','اقتصادي':'Economical','متوسط':'Mid-range','راقٍ':'Upscale','فاخر':'Luxury',
    'شريحة للضبط فقط، لا رقم ملزم — عشان نختار خامات على قدّها من أول يوم بدل تصميم ما يتنفذش.':'A band for calibration only, not a binding figure \u2014 so we choose materials within it from day one, instead of designing something unbuildable.',
    '٦) الغرض':'6) Purpose','سكن شخصي':'Personal residence','استثمار وإيجار':'Investment & rental','بيع':'For sale','نشاط تجاري':'Commercial activity',
    '٧) الموعد المستهدف ووسيلة التواصل':'7) Target date & contact','الاسم':'Name','بلد الإقامة':'Country of residence','الموعد المستهدف (إن وُجد)':'Target date (if any)','وسيلة التواصل المفضلة':'Preferred contact method','بريد إلكتروني':'Email','مكالمة هاتفية':'Phone call','بيان التواصل (رقم/بريد)':'Contact detail (number/email)',
    'مراجعة بياناتك قبل الإرسال':'Review your details before sending',
    'راجع البيانات كويس — لما تضغط «أرسل بيانات وحدتك» هيتولّد رقم طلب رسمي، وتقدر تبعته لنا فورًا بوسائل الإرسال اللي هتظهر لك.':'Review carefully \u2014 when you press \u201CSend your unit\u2019s details\u201D, an official order number is generated, and you can send it to us immediately with the sending options that will appear.',
    'أرسل بيانات وحدتك':'Send your unit\u2019s details',
    'عشان طلبك يوصّلنا فورًا، أرسله بإحدى الوسائل دي — والملفات نفسها هنطلبها منك في مكالمة التوضيح:':'For your order to reach us instantly, send it by one of these means \u2014 the files themselves we will request from you on the clarification call:',
    'أرسل عبر واتساب':'Send via WhatsApp','أرسل بالبريد الإلكتروني':'Send by email','حمّل ملف الطلب':'Download the order file','انسخ نص الطلب':'Copy the order text','التالي':'Next',
    'محضر الفهم وتأكيد إقرارك':'Understanding Record & Your Acknowledgement','لا دفع أونلاين هنا — الدفع باتفاق مكتوب فقط':'No online payment here \u2014 payment by written agreement only',
    'قبل أي دفع، اقرأ الوثيقتين كاملتين:':'Before any payment, read both documents in full:',
    'اتفاق الخدمة':'Service Agreement','سياسة الاسترداد المرحلية':'Staged Refund Policy','سياسة حماية بيانات العملاء':'Client Data Protection Policy','سياسة حماية البيانات':'Data Protection Policy',
    'أقر بأنني قرأت اتفاق الخدمة وسياسة الاسترداد المرحلية وسياسة حماية بيانات العملاء وأوافق عليها.':'I acknowledge that I have read and agree to the Service Agreement, the Staged Refund Policy and the Client Data Protection Policy.',
    'أكّد إقراري وجهّز تأكيدي':'Confirm my acknowledgement',
    'تواصل الأعمال: عبر نموذج البيانات في هذه الصفحة':'Business contact: via the details form on this page',
    'تابعنا:':'Follow us:','فيسبوك':'Facebook','إنستجرام @darview.design':'Instagram @darview.design',
    'دار ڤيو — خدمة تصميم داخلي وإظهار معماري رقمي. تُستقبل الطلبات عبر نموذج البيانات في هذه الصفحة، ولا يتم أي دفع إلا بمحضر فهم مكتوب متفق عليه.':'DarView \u2014 a digital interior-design and architectural-visualization service. Orders are received via the details form on this page, and no payment is made except under an agreed written understanding record.',
    /* إكمال ٢٠٢٦-١٢-١٠ — قانون المالك: الإنجليزية كاملة بلا أي كلمة عربية */
    'دار ڤيو |':'','المزيد ▾':'More ▾','١':'1','٢':'2','٣':'3',
    'خدمة التصميم المعماري والتصميم الداخلي — شوف وحدتك قبل ما تصرف عليها':'Architectural & Interior Design Service — See Your Unit Before You Spend on It',
    'يبدأ من':'Starting at','جنيه':'EGP','ريال':'SAR','سعر دخول معلن ثابت بعملة سوقك':'Fixed announced entry price in your market\u2019s currency',
    '٣–٤ أيام عمل':'3–4 business days','ويصلك مخطط التوزيع والفرش الأول':'to receive your first layout & furniture plan',
    'دفع مرحلي ٥٠/٣٠/٢٠':'Staged payment 50/30/20','بمحضر فهم مكتوب قبل أي دفع':'under a written understanding record before any payment',
    'من أول خطوة لآخر ملف':'from the first step to the last file',
    'دقائق — ومكالمة توضيح قبل أي التزام':'Minutes — and a clarification call before any commitment',
    'المخطط الأول في ٣–٤ أيام عمل':'First layout in 3–4 business days',
    'حسب درجتك: حتى ١٠–١٤ يوم عمل للعرض الكامل':'By your tier: up to 10–14 business days for the Full Presentation',
    'نفس لغة العرض التي تبيع بها كبرى شركات التطوير مشروعاتها — تصوّر فيلات ومخططات كمبوند وجولات فيديو، بفريق تصميم وإظهار لا بمكتب هندسي.':'The same presentation language major developers use to sell their projects — villa visualization, compound masterplans and video tours, by a design & visualization team, not an engineering office.',
    'النموذج: فيلا النرجس — القاهرة الجديدة':'Model: Villa Al-Narjes — New Cairo',
    'المشروع: كومباوند مصغّر — ٨ فيلات':'Project: a mini compound — 8 villas',
    'التسليم: رندر واقعي + جولة فيديو':'Delivery: realistic render + video tour',
    'رندرات واقعية خارجية وداخلية لنماذج وحداتك — واجهات وريسبشن وغرف — بإضاءة سينمائية تبيع أسلوب الحياة لا الجدران.':'Realistic exterior and interior renders of your unit models — facades, reception areas and rooms — with cinematic lighting that sells a lifestyle, not walls.',
    'المخطط العام كمشهد حي: مناطق مسماة ومسارات ومساحات خضراء بنسبها الحقيقية — قصة بيع كاملة لإطلاق مشروعك.':'The masterplan as a living scene: named zones, paths and green areas in their true proportions — a complete sales story for your project launch.',
    'فيلم قصير يطير فوق الكمبوند ويدخل الفيلا النموذجية — جاهز لمعارضك وحملاتك وصفحات مشروعك.':'A short film that flies over the compound and enters the model villa — ready for your exhibitions, campaigns and project pages.',
    'رحلة الأصل الواحد:':'One asset, one journey:','مخطط 2D':'2D plan','رندر واقعي':'Realistic render','جولة فيديو':'Video tour','حملة إطلاق':'Launch campaign',
    'اطلب بروشور الخدمة':'Request the service brochure','يصلك عبر واتساب — بلا أي التزام':'Sent via WhatsApp — no commitment at all',
    'شاهد الجولة الكاملة':'Watch the full tour','نموذج الكومباوند المصغّر بدقة كاملة':'The mini-compound model in full detail',
    'اطلب حزمة نماذج المخططات':'Request the plan-samples pack','نماذج بجودة الطباعة من مشاريعنا التوضيحية':'Print-quality samples from our illustrative projects',
    'أطوّر مشروعًا وأحتاج تصوّرًا بصريًا يبيعه قبل البناء؟':'Developing a project and need visualization that sells it before construction?',
    'ابدأ محادثة واتساب':'Start a WhatsApp chat',
    'ملاحظة نطاق: هذه الخدمة تصوّر وتسويق بصري — ليست رسومات هندسية مرخّصة ولا بديلًا عن المكتب الهندسي للمطوّر.':'Scope note: this service is visualization and visual marketing — not licensed engineering drawings and no substitute for the developer\u2019s engineering office.',
    'يقدّمها':'Presented by','المهندس يوسف حمدي':'Eng. Youssef Hamdi',
    '— مهندس التصميم الداخلي بدار ڤيو: كل مشروع نسلّمه نحكيه منطقةً منطقة، بخاماته المسماة وأسباب اختيارها — كما ستراه لو كان بيتك.':'— DarView\u2019s interior design engineer: every project we deliver, we narrate zone by zone, with its named materials and why they were chosen — exactly as you would see it if it were your home.',
    'تحدي المشروع:':'The project challenge:',
    'فيلا ٣٥٠ م² يجب أن تجمع مجلسًا رسميًا للضيوف ومعيشة عائلية يومية وسفرة قريبة من المطبخ — دون أن تبتلع وظيفةٌ الأخرى، وبواجهات زجاجية واسعة تفرض حلول إضاءة وستائر مدروسة من أول يوم.':'A 350 m² villa that must combine a formal guest majlis, everyday family living and a dining area near the kitchen — without any function swallowing another, and with wide glass facades that demand studied lighting and curtain solutions from day one.',
    'المعيشة الرئيسية — ارتفاع مزدوج وإطلالة كاملة على الحديقة':'Main living area — double height with a full garden view',
    '١ · المعيشة والريسبشن':'1 · Living & reception',
    'رخام بعروق متصلة يوحّد الفراغ بصريًا، وحائط تلفاز بتجليد خشبي وأدراج مخفية، وكنب زيتوني يربط الداخل بلون الحديقة.':'Book-matched marble veins unify the space visually, a TV wall with wood cladding and hidden drawers, and an olive sofa tying the interior to the garden\u2019s color.',
    'رخام بعروق متصلة':'Book-matched marble','تجليد HPL خشبي':'Wood HPL cladding','كنب زيتوني مقاوم':'Durable olive sofa',
    '٢ · السفرة والأسقف والستائر':'2 · Dining, ceilings & curtains',
    'سفرة قريبة من المطبخ بحركة خدمة سهلة، وسقف جبسوم بورد بإضاءة مخفية ونجف نحاسي، وستائر ثلاث طبقات على الواجهات الزجاجية.':'Dining near the kitchen with easy service flow, a gypsum-board ceiling with concealed lighting and brass chandeliers, and three-layer curtains on the glass facades.',
    'جبسوم بورد + إضاءة مخفية':'Gypsum board + concealed lighting','ستائر: بلاك أوت / خفيفة / ثقيلة':'Curtains: blackout / sheer / heavy','نجف نحاسي':'Brass chandeliers',
    '٣ · غرفة النوم الرئيسية':'3 · Master bedroom',
    'شرائح خشب طبيعي بعرض حائط السرير لإيقاع هادئ، وكومودينو رخام أبيض بعروق ذهبية يربط الغرفة بخامات الريسبشن دون تكرار.':'Natural wood slats across the bed wall for a calm rhythm, and white marble nightstands with gold veins linking the room to the reception materials without repetition.',
    'شرائح خشب طبيعي':'Natural wood slats','رخام بعروق ذهبية':'Gold-veined marble','إضاءة ليد مخفية':'Concealed LED lighting',
    'هذه القصة':'This story is an',
    'من إنتاج دار ڤيو لعرض صيغة التوثيق وقدرات الإظهار — قصص مشروعات العملاء الحقيقية تُنشر بموافقتهم الكتابية فقط، وبنفس هذا القالب: منطقة منطقة، وخامة خامة.':'produced by DarView to show the documentation format and visualization capability — real client project stories are published only with their written consent, in this same template: zone by zone, material by material.',
    'شقق':'Apartments',
    'أحد مشاريع إدارلي Idarly، يملكها ويديرها المهندس عبدالمنعم درويش.':'A project of Idarly, owned and run by Eng. Abdelmoniem Darwish.',
    'دار ڤيو — الصفحة الرئيسية':'DarView — home page','التنقل الرئيسي':'Main navigation',
    'فيلا فاخرة عند الغسق — من تصميم وإظهار دار ڤيو':'A luxury villa at dusk — designed & visualized by DarView',
    'غرفة معيشة قبل التشطيب: جدران على الطوب وأرضية خرسانية':'Living room before finishing: bare-brick walls and a concrete floor',
    'الغرفة نفسها بعد التصميم: أسلوب مودرن دافئ بإضاءة مخفية وحائط تلفاز خشبي':'The same room after design: warm modern style with concealed lighting and a wood TV wall',
    'حرّك المقبض لمقارنة قبل وبعد':'Move the handle to compare before and after',
    'اختيار السوق':'Market selection',
    'مخطط توزيع وفرش لفيلا — نموذج توضيحي':'Villa layout & furniture plan — illustrative demo',
    'تصميم ثلاثي الأبعاد لغرفة معيشة — نموذج توضيحي':'3D living-room design — illustrative demo',
    'غرفة نوم رئيسية بتصميم كامل — نموذج توضيحي':'Master bedroom with a complete design — illustrative demo',
    'لوحة رسم تنفيذي داخلي بالأبعاد — نموذج توضيحي':'Dimensioned interior execution drawing sheet — illustrative demo',
    'غرفة معيشة مودرن دافئة':'Warm modern living room','غرفة نوم نيوكلاسيك فخمة':'Luxurious neoclassic bedroom',
    'منظر جوي لكومباوند فيلات مصغّر — نموذج توضيحي من إنتاج دار ڤيو':'Aerial view of a mini villa compound — illustrative demo produced by DarView',
    'المهندس يوسف حمدي — مهندس التصميم الداخلي بدار ڤيو':'Eng. Youssef Hamdi — DarView interior design engineer',
    'معيشة فيلا النرجس الرئيسية — نموذج توضيحي':'Villa Al-Narjes main living area — illustrative demo',
    'تصفية الأساليب':'Style filter',
    'غرفة معيشة بأسلوب مودرن دافئ: كنبة بيج وحائط تلفاز خشبي وإضاءة مخفية':'Warm modern living room: beige sofa, wood TV wall and concealed lighting',
    'مطبخ وركن طعام بأسلوب مودرن بسيط: خزائن أخضر مريمي وبلوط فاتح وجزيرة بيضاء':'Simple modern kitchen & dining corner: sage-green cabinets, light oak and a white island',
    'غرفة نوم رئيسية بأسلوب نيوكلاسيك: بيج وذهبي وإضاءة دافئة مخفية':'Neoclassic master bedroom: beige and gold with warm concealed lighting',
    'مقهى تجاري: كاونتر خشبي دافئ ولمسات نحاسية وإضاءة معلّقة':'Commercial café: warm wood counter, brass touches and pendant lighting',
    'بانوراما غرفة معيشة بأسلوب مودرن دافئ':'Warm modern living-room panorama',
    'عرض مكبّر للصورة':'Enlarged image view','إغلاق':'Close','كلمنا واتساب':'Message us on WhatsApp','تخطَّ إلى المحتوى':'Skip to content',
    'مثال: غرفة المعيشة':'e.g. Living room','اكتب أي مقاسات أساسية عندك أو وصفًا للوحدة':'Write any basic measurements you have, or a description of the unit','مثال: مصر':'e.g. Egypt',
    /* قيم داخلية تظهر في النصوص المولّدة (طلب/محضر/إيصال) */
    'مخطط المطوّر':'Developer\u2019s plan','قيد الاستكمال':'Awaiting completion','بيانات أساسية مكتملة':'Basic details complete','مراجعة قبل الإرسال':'Review before sending',
    'الدرجة الثانية — التصميم (درجة مقترحة)':'Tier 2 — The Design (suggested tier)',
    'سعر الفراغ الواحد يُحسم بمنطقه في محضر الفهم الفعلي قبل أي دفع.':'The single-space price is settled on its own logic in the actual understanding record before any payment.',
    '٧–٩ أيام عمل':'7–9 business days','١٠–١٤ يوم عمل':'10–14 business days','١٥–١٩ يوم عمل':'15–19 business days'
  };
  var KEY = 'dv_lang';
  var lang = 'ar';
  try{ lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'; }catch(e){}
  /* واجهة الترجمة لبقية الوحدات: النصوص المولّدة برمجيًا تُترجم عبرها بحسب اللغة الحالية */
  window.DV_LANG = function(){ return lang; };
  window.DV_T = function(ar, en){ return (lang === 'en' && en != null) ? en : ar; };
  window.DV_TR = function(ar){
    if(lang !== 'en' || ar == null) return ar;
    var key = String(ar).trim();
    return Object.prototype.hasOwnProperty.call(EN, key) ? EN[key] : ar;
  };
  window.DV_LOCALE = function(){ return lang === 'en' ? 'en-US' : null; };

  var origText = new WeakMap(), origAttr = new WeakMap(), origTitle = null;
  var ATTRS = ['alt','aria-label','placeholder','title'];
  function swapToEn(){
    if(document.title && origTitle === null) origTitle = document.title;
    if(origTitle && EN[origTitle.trim()]) document.title = EN[origTitle.trim()];
    if(!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node){
        if(!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = node.parentNode;
        if(!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      var raw = node.nodeValue, key = raw.trim();
      if(Object.prototype.hasOwnProperty.call(EN, key)){
        if(!origText.has(node)) origText.set(node, raw);
        node.nodeValue = raw.replace(key, EN[key]);
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('*'), function(el){
      ATTRS.forEach(function(a){
        var v = el.getAttribute && el.getAttribute(a);
        if(v && Object.prototype.hasOwnProperty.call(EN, v.trim())){
          var store = origAttr.get(el) || {};
          if(!(a in store)){ store[a] = v; origAttr.set(el, store); }
          el.setAttribute(a, EN[v.trim()]);
        }
      });
    });
  }
  function restoreAr(){
    if(origTitle !== null) document.title = origTitle;
    if(!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      if(origText.has(node)) node.nodeValue = origText.get(node);
    });
    Array.prototype.forEach.call(document.querySelectorAll('*'), function(el){
      var store = origAttr.get(el);
      if(store) Object.keys(store).forEach(function(a){ el.setAttribute(a, store[a]); });
    });
  }
  function apply(next){
    lang = next;
    var html = document.documentElement;
    if(lang === 'en'){
      swapToEn();
      html.setAttribute('lang', 'en'); html.setAttribute('dir', 'ltr');
    } else {
      restoreAr();
      html.setAttribute('lang', 'ar'); html.setAttribute('dir', 'rtl');
    }
    var btn = document.getElementById('langToggle');
    if(btn) btn.textContent = lang === 'en' ? 'Arabic' : 'English';
    try{ localStorage.setItem(KEY, lang); }catch(e){}
    try{ document.dispatchEvent(new CustomEvent('dv-lang', {detail: lang})); }catch(e){}
  }
  window.DV_APPLY_LANG = apply;
  function init(){
    var btn = document.getElementById('langToggle');
    if(btn && !btn.__dvBound){
      btn.__dvBound = true;
      btn.addEventListener('click', function(){ apply(lang === 'en' ? 'ar' : 'en'); });
    }
    apply(lang);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
