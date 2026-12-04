(function(){
var NAVS={s:'.navbar',t:'شريط التنقل السفلي',b:'للتنقل بين الأقسام الرئيسية: الرئيسية، المصحف، الأذكار، التنبيهات، المزيد (وفيه الإعدادات). الأيقونة الملوّنة هي الصفحة الحالية.'};
var HELP={s:'#tourBtn',t:'زر الشرح',b:'هذا الزر موجود في كل صفحة. اضغطه في أي وقت لإعادة هذا الشرح.'};
var T={
'home':[
 {s:'.topbar',t:'الصفحة الرئيسية',b:'من هنا تبدأ كل شيء. الزر ⓘ يفتح صفحة «من نحن» ومشاركة التطبيق، وزر ؟ يعيد هذا الشرح.'},
 {s:'.hero',t:'الصلاة القادمة',b:'يظهر اسم الصلاة القادمة والوقت المتبقي لها بالعد التنازلي، وتحتها التاريخ الهجري والميلادي، وفوقها المدينة وطريقة الحساب المستخدمة.'},
 {s:'#strip',t:'شريط المواقيت',b:'مواقيت الصلوات الخمس والشروق بالترتيب. مرّر يمينًا ويسارًا لرؤيتها كلها، والصلاة القادمة مميّزة ومرتفعة.'},
 {s:'#prays',t:'صلواتك اليوم',b:'الدائرة الصغيرة بجانب كل صلاة تعلّمها كمؤدّاة اليوم، والحلقة العلوية تعدّ ما أتممته من خمس. الجرس بجانب الوقت يكتم الأذان لهذه الصلاة أو يعيده فعلًا في المنبّه.'},
 {s:'.srch',t:'البحث عن آية',b:'اضغط لتبحث عن أي آية بكتابة جزء منها أو بالنطق بالميكروفون.'},
 {s:'.wcard',t:'وردك اليوم',b:'دائرة تقدمك في الورد اليومي (قراءة، أذكار، صلوات) وعدد أيام السلسلة المتتالية. اضغط عليها لفتح صفحة الورد والتحديات.'},
 {s:'.qa',t:'اختصارات سريعة',b:'المصحف (يكمل من آخر موضع قرأت فيه)، الأذكار، القبلة، المسبحة، الأحاديث، التفسير، تعلّم الصلاة، والمزيد لباقي الصفحات.'},
 {s:'#vfab',t:'المساعد الصوتي',b:'اضغط الزر وقل مثل «افتح سورة الكهف» أو «افتح الأذكار التلقائية» أو «افتح الإعدادات». يفهم الأوامر حتى لو لم ينطقها الجهاز بدقة، وإذا لم يتأكد يسألك «هل تقصد ...؟».'},
 NAVS,HELP],
'quran':[
 {s:'.tabs',t:'ثلاث طرق للتصفح',b:'«السور» قائمة بالسور الـ١١٤، «الأجزاء» بالأجزاء الثلاثين، و«انتقال لصفحة» لكتابة رقم صفحة من ١ إلى ٦٠٤.'},
 {s:'#q',t:'البحث بالاسم',b:'اكتب اسم السورة لتظهر في القائمة مباشرة.'},
 {s:'#list',t:'القائمة',b:'اضغط على سورة أو جزء لفتحه في المصحف.'},
 {s:'#resume',t:'متابعة القراءة',b:'يفتح المصحف عند آخر آية وصلت إليها.'},
 NAVS,HELP],
'mushaf':[
 {s:'.mtop',t:'شريط المصحف',b:'زر الشبكة يرجع لقائمة السور، ورقم الصفحة في المنتصف، والزران أ- وأ+ يصغّران الخط ويكبّرانه.'},
 {s:'#txt',t:'نص الصفحة',b:'اضغط على أي كلمة لسماعها وتظليلها. اضغط على آية لتحديدها ثم زر التشغيل يبدأ منها. واضغط مطولًا على آية لفتح تفسيرها الميسّر.'},
 {s:'.bar',t:'التنقل بين الصفحات',b:'السهمان للصفحة السابقة والتالية، والشريط للانتقال السريع لأي صفحة من ٦٠٤.'},
 {s:'#abar',t:'مشغّل التلاوة',b:'يظهر عند التشغيل: ▶ تشغيل وإيقاف مؤقت، ■ إيقاف، القائمة لاختيار القارئ (والقراء المضافون يظهرون هنا)، 1x السرعة، ×1 تكرار الآية، وزر التحميل لحفظ السورة للاستماع بدون إنترنت. التظليل كلمة بكلمة متاح لقراء القائمة الأصلية.'},
 HELP],
'adhkar':[
 {s:'#q',t:'بحث في الأذكار',b:'اكتب كلمة من الذكر أو اسم الباب.'},
 {s:'#gl',t:'الأبواب الأساسية',b:'أذكار الصباح والمساء وبعد الصلاة وغيرها، وتحت كل باب عدد ما أنجزته اليوم.'},
 {s:'#all',t:'كل الأبواب',b:'قائمة كاملة بالأبواب وعدد الأذكار في كل باب. اضغط على باب لفتحه، واضغط على الذكر للعدّ.'},
 {s:'#dock',t:'القراءة الصوتية',b:'يقرأ لك الأذكار بصوت مسجّل واحدًا بعد الآخر. زر الترس يضبط السرعة والمدة بين الأذكار وتكرار كل ذكر.'},
 NAVS,HELP],
'auto-dhikr':[
 {s:'h2=التشغيل',t:'التشغيل',b:'فعّل نطق الأذكار تلقائيًا ليشغّل التطبيق ذكرًا مسجّلًا كل فترة حتى لو كان مغلقًا. «منبه عالي الموثوقية» يجعله يعمل والشاشة مقفلة، وتحدد كل كم دقيقة والترتيب (بالتتابع أو عشوائي) ومستوى الصوت.'},
 {s:'h2=الأذكار',t:'اختيار الأذكار',b:'حدد الأذكار التي تريد أن تُنطق.'},
 {s:'h2=ساعات الهدوء',t:'ساعات الهدوء',b:'اختر فترة (مثل وقت النوم) لا يُشغَّل فيها أي ذكر.'},
 {s:'#tst',t:'جرّب الآن',b:'يشغّل ذكرًا فورًا لتتأكد أن الصوت يعمل.'},HELP],
'reminders':[
 {s:'.topbar',t:'التنبيهات الصوتية',b:'قبل الموعد بدقائق ينطق الهاتف تذكيرًا (مثل «سوف تخرج إلى السوق بعد ١٠ دقائق»)، وعند الموعد يُشغَّل الدعاء المناسب.'},
 {s:'#list',t:'تنبيهاتك',b:'تظهر هنا التنبيهات التي أضفتها. اضغط على تنبيه لتعديله أو حذفه.'},
 {s:'#add',t:'تنبيه جديد',b:'اضغط لإضافة تنبيه: اختر المناسبة (الدعاء)، اكتب نص التذكير، وحدد الوقت والتكرار (مرة، كل يوم، أيام العمل) والتذكير المسبق بالدقائق. يحتاج إذن المنبهات الدقيقة من الإعدادات.'},
 HELP],
'tasbih':[
 {s:'#dh',t:'الذكر الحالي',b:'اسم الذكر الذي تسبّح به.'},
 {s:'#ring',t:'العدّاد',b:'المس المسبحة مع كل تسبيحة. الخرز يمتلئ تدريجيًا ويضيء الأخير بالذهبي، ويهتز الهاتف قليلًا مع كل لمسة وبقوة عند إتمام الهدف. العدّ يستمر بعد الهدف وتزيد الجولات.'},
 {s:'.stats',t:'الإحصاءات',b:'عدد الجولات المكتملة، وإجمالي هذا الذكر، وإجمالي تسبيحات اليوم (يُحتسب في وردك اليومي).'},
 {s:'#dl',t:'اختيار الذكر',b:'بدّل بين الأذكار. لكل ذكر عدّاده المحفوظ، فلا يضيع عدّك عند التبديل.'},
 {s:'#tl',t:'الهدف',b:'اختر عدد التسبيحات في الجولة (٣٣، ١٠٠، ١٠٠٠) أو اكتب رقمًا خاصًا بك في الخانة واضغط تعيين.'},
 {s:'#un',t:'تراجع',b:'ينقص تسبيحة واحدة إن لمست الدائرة بالخطأ.'},
 {s:'#rs',t:'تصفير',b:'يصفّر عدّاد الذكر الحالي فقط. اضغطه مرتين للتأكيد.'},
 {s:'#vb',t:'الاهتزاز والصوت',b:'شغّل أو أوقف الاهتزاز وصوت النقرة.'},NAVS,HELP],
'qibla':[
 {s:'#go',t:'تحديد الموقع',b:'اضغط ليستخدم التطبيق موقعك وحساسات الهاتف ويشغّل البوصلة.'},
 {s:'#rot',t:'البوصلة',b:'عندما يطابق المؤشر الذهبي رمز الكعبة تكون متجهًا للقبلة. ابعد الهاتف عن المعادن، وحرّكه على شكل ٨ لمعايرة البوصلة.'},
 {s:'#br',t:'الزاوية',b:'تظهر زاوية القبلة بالدرجات من الشمال.'},HELP],
'names':[
 {s:'#pAll',t:'تشغيل الكل',b:'ينطق الأسماء الحسنى كلها بالتتابع.'},
 {s:'#nl',t:'الأسماء',b:'اضغط على أي اسم لسماعه ومعرفة معناه.'},NAVS,HELP],
'hadith':[
 {s:'#daily',t:'حديث اليوم',b:'حديث يتغيّر كل يوم.'},
 {s:'.cat',t:'كتب الأحاديث',b:'اضغط على كتاب (مثل الأربعين النووية) لقراءة أحاديثه. يتم التحميل عند أول فتح ثم يعمل بدون إنترنت.'},
 NAVS,HELP],
'hadith-qudsi':[
 {s:'#q',t:'البحث',b:'اكتب كلمة للبحث داخل الأحاديث القدسية.'},
 {s:'#lst',t:'الأحاديث',b:'اضغط على زر الاستماع لسماع الحديث، و«عرض المزيد» لتحميل المزيد.'},HELP],
'tafsir':[
 {s:'#ed',t:'اختيار التفسير',b:'التفسير الميسّر مدمج ويعمل بدون إنترنت، والباقي يحتاج اتصالًا أول مرة ثم يُحفظ.'},
 {s:'#su',t:'اختيار السورة',b:'اختر السورة لعرض تفسيرها.'},
 {s:'#out',t:'النص',b:'يظهر التفسير هنا.'},
 {s:'#sh',t:'تفسير الشعراوي',b:'لا يوجد مصدر مرخّص لتضمينه، فهذا الزر يفتح الموقع الرسمي.'},HELP],
'learn-prayer':[
 {s:'.les',t:'دروس الصلاة',b:'شرح مبسّط للوضوء وأوقات الصلوات وعدد الركعات وخطوات الصلاة والتشهد والأخطاء الشائعة. زر «استمع» ينطق الشرح.'},
 {s:'#qz',t:'اختبر نفسك',b:'سؤال سريع في نهاية الصفحة لتتأكد من فهمك.'},NAVS,HELP],
'learn-quran':[
 {s:'.les',t:'دروس القرآن',b:'الحروف والحركات والمدود وأحكام النون الساكنة، مع زر «استمع» لسماع النطق.'},
 {s:'h2=أبدأ',t:'ابدأ بحفظ قصار السور',b:'أزرار السور القصيرة تفتحها في المصحف لتبدأ الحفظ.'},
 {s:'#qz',t:'اختبر نفسك',b:'سؤال سريع لتثبيت ما تعلمته.'},NAVS,HELP],
'wird':[
 {s:'.wh',t:'ورد اليوم',b:'دائرة تُظهر نسبة ما أنجزته اليوم من القراءة والأذكار والصلوات.'},
 {s:'.ayc',t:'آية اليوم',b:'آية جديدة كل يوم مع زر لتفسيرها.'},
 {s:'h2=الورد اليومي',t:'الورد اليومي',b:'تقدمك في صفحات القراءة اليوم.'},
 {s:'h2=الصلوات اليوم',t:'الصلوات اليوم',b:'اضغط على كل صلاة بعد أن تؤديها لتسجيلها.'},
 {s:'h2=التحديات',t:'التحديات',b:'متابعة أيام السلسلة المتتالية.'},
 {s:'h2=الأوسمة',t:'الأوسمة',b:'أوسمة تحصل عليها عند إنجاز التحديات.'},
 {s:'h2=هدف الصفحات اليومي',t:'هدف الصفحات',b:'اختر عدد الصفحات التي تريد قراءتها يوميًا.'},NAVS,HELP],
'khatma':[
 {s:'.big',t:'تقدم الختمة',b:'نسبة ما قرأته من المصحف في ختمتك الحالية.'},
 {s:'h2=مدة الختمة',t:'مدة الختمة',b:'اختر في كم يومًا تريد أن تختم (٧ إلى ٦٠ يومًا) ليحسب لك الورد اليومي.'},
 {s:'#nw',t:'ابدأ ختمة جديدة',b:'يبدأ ختمة من البداية.'},
 {s:'a.btn',t:'متابعة القراءة',b:'يفتح المصحف من آخر موضع.'},HELP],
'fasting':[
 {s:'.big',t:'التاريخ الهجري',b:'تاريخ اليوم الهجري.'},
 {s:'h2=الأيام القادمة',t:'الأيام القادمة',b:'الأيام البيض والأيام المستحبة للصيام القادمة.'},HELP],
'zakat':[
 {s:'#gp',t:'سعر الذهب',b:'أدخل سعر جرام الذهب عيار ٢٤ بعملتك، فهو يتغير يوميًا.'},
 {s:'#cash',t:'مالك',b:'أدخل النقد والمدخرات والذهب وعروض التجارة، ثم الديون الحالّة التي عليك.'},
 {s:'#res',t:'النتيجة',b:'تظهر هل بلغ المال النصاب (٨٥ جرام ذهب) ومقدار الزكاة ٢٫٥٪. للحالات الخاصة راجع دار الإفتاء.'},HELP],
'downloads':[
 {s:'#free',t:'المساحة',b:'المساحة الفارغة على هاتفك.'},
 {s:'h2=التحميل في الخلفية',t:'التحميل في الخلفية',b:'حمّل كل المؤذنين أو كل سور القارئ المختار وأنت تستخدم الهاتف، وزر الإلغاء يوقف التحميلات.'},
 {s:'h2=المؤذنون',t:'المؤذنون',b:'▶ للاستماع، وزر التحميل أو الحذف لكل مؤذن. تحتاج تحميل الصوت لتسمعه وقت الأذان.'},
 {s:'#rec',t:'القارئ والسور',b:'اختر القارئ ثم حمّل أي سورة تريدها للاستماع بدون إنترنت.'},
 {s:'h2=إضافة مؤذن',t:'إضافة مؤذن',b:'ابحث باسم المؤذن، اسمع المعاينة واضغط + لإضافته. أو اختر ملف أذان من هاتفك.'},
 {s:'h2=إضافة قارئ',t:'إضافة قارئ',b:'ابحث باسم القارئ، اختر الرواية بزر +، ثم حمّل السور. أو اختر ملفات سور من هاتفك وحدد رقم كل سورة. القراء المضافون بدون تظليل الكلمات.'},
 {s:'h2=المضاف',t:'المضاف',b:'اضغط × لحذف أي مؤذن أو قارئ أضفته.'},NAVS,HELP],
'prayer-settings':[
 {s:'.pc',t:'إعدادات كل صلاة',b:'لكل صلاة بطاقة مستقلة: تشغيل الأذان، المؤذن، وضع التنبيه، مستوى الصوت، التنبيه قبل الأذان، والتعديل اليدوي بالدقائق، وتذكير أذكار بعد الصلاة.'},
 {s:'#tst',t:'جرّب الأذان',b:'يشغّل الأذان بعد دقيقة لتتأكد من الإعدادات.'},HELP],
'settings':[
 {s:'h2=المظهر',t:'المظهر',b:'اختر الوضع (تلقائي، فاتح، داكن) وحجم خط المصحف.'},
 {s:'h2=مواقيت الصلاة',t:'مواقيت الصلاة',b:'اختر مدينتك أو اضغط «استخدم موقعي (GPS)»، ثم طريقة الحساب والمذهب لوقت العصر.'},
 {s:'h2=الأذان والتنبيهات',t:'الأذان والتنبيهات',b:'تشغيل الأذان، الإشعار الدائم بالمواقيت، المؤذن الافتراضي، والتنبيه قبل الأذان. زر «إعدادات كل صلاة» يضبط كل صلاة على حدة.'},
 {s:'h2=الأذكار التلقائية والخلفية',t:'الأذكار التلقائية والخلفية',b:'الأذكار التلقائية، إكمال الصوت بعد الخروج من التطبيق، النافذة العائمة، المتابعة بعد نهاية الصفحة، مسح الصوت المخزّن، وإعدادات إبقاء التطبيق شغّالًا في الخلفية.'},
 {s:'h2=تنبيهات الأذكار اليومية',t:'تنبيهات الأذكار اليومية',b:'وقت تذكير أذكار الصباح وأذكار المساء.'},
 {s:'h2=الأذونات والنظام',t:'الأذونات والنظام',b:'حالة كل إذن مطلوب لعمل الأذان والتنبيهات، وأزرار تجربة الأذان فورًا أو بعد دقيقة.'},
 {s:'h2=الأصوات والتحميل',t:'الأصوات والتحميل',b:'التحميل على Wi-Fi فقط، والتحميل التلقائي للقرآن والأذكار.'},
 {s:'#voice',t:'التعرف على الصوت',b:'تنزيل نموذج البحث الصوتي بلا إنترنت (Whisper)، وإيقافه أو حذفه، وزر «تجربة» لاختبار الميكروفون.'},NAVS,HELP],
'search':[
 {s:'#q',t:'اكتب الآية',b:'اكتب كلمات من الآية، حتى لو بها خطأ إملائي، وتظهر النتائج أثناء الكتابة.'},
 {s:'#mic',t:'البحث بالصوت',b:'اضغط وانطق الآية. يستخدم جوجل عند وجود إنترنت، وإلا يعمل بلا إنترنت بنموذج Whisper إذا كنت نزّلته.'},
 {s:'#res',t:'النتائج',b:'اضغط على نتيجة لفتح الآية في المصحف. إن لم يجد تطابقًا تامًا يعرض أقرب آية مع نسبة التطابق.'},HELP],
'more':[
 {s:'.grid',t:'كل الصفحات',b:'هنا كل أقسام التطبيق: البحث عن آية، الورد والتحديات، المسبحة، الختمة، الصيام، الزكاة، الأذكار التلقائية، أسماء الله الحسنى، القبلة، التنبيهات الصوتية، الأحاديث، الحديث القدسي، التفسير، تعلّم القرآن والصلاة، التحميلات، الإعدادات.'},NAVS,HELP],
'about':[
 {s:'#sh',t:'مشاركة التطبيق',b:'أرسل ملف التطبيق لمن تحب.'},
 {s:'#wa',t:'الملاحظات والاقتراحات',b:'تواصل معنا لأي ملاحظة أو اقتراح.'},HELP],
'keepalive':[
 {s:'#st',t:'الحالة الآن',b:'حالة الأذونات والإعدادات المهمة لعمل التطبيق في الخلفية.'},
 {s:'h2=خطوات عامة لأي هاتف',t:'خطوات عامة',b:'أزرار تفتح صفحات إعدادات الهاتف: المنبهات والإشعارات وتحسين البطارية. اتبعها بالترتيب.'},
 {s:'h2=حسب نوع الهاتف',t:'حسب نوع الهاتف',b:'خطوات خاصة بهواتف مثل Infinix وTecno.'},HELP]
};
var ORDER=['home','quran','mushaf','adhkar','auto-dhikr','reminders','tasbih','qibla','names','hadith','hadith-qudsi','tafsir','learn-prayer','learn-quran','wird','khatma','fasting','zakat','downloads','prayer-settings','settings','search','more','about','keepalive'];
var NAME={'home':'الرئيسية','quran':'القرآن','mushaf':'المصحف','adhkar':'الأذكار','auto-dhikr':'الذكر التلقائي','reminders':'التذكيرات','tasbih':'المسبحة','qibla':'القبلة','names':'أسماء الله الحسنى','hadith':'الأحاديث','hadith-qudsi':'الأحاديث القدسية','tafsir':'التفسير','learn-prayer':'تعلّم الصلاة','learn-quran':'تعلّم القرآن','wird':'الورد','khatma':'الختمة','fasting':'الصيام','zakat':'الزكاة','downloads':'التحميلات','prayer-settings':'إعدادات المواقيت','settings':'الإعدادات','search':'البحث','more':'المزيد','about':'عنّا','keepalive':'الإبقاء حيّة'};
var KEY='noor.tourAll';
var P=(location.pathname.split('/').pop()||'home.html').replace(/\.html$/,'');
function getSt(){try{return localStorage.getItem(KEY)}catch(e){return 'done'}}
function setSt(v){try{localStorage.setItem(KEY,String(v))}catch(e){}}
function $(s){return document.querySelector(s)}
function find(sel){
 if(!sel)return null;
 try{
  if(sel.indexOf('h2=')===0){var q=sel.slice(3),h=document.querySelectorAll('h2');for(var i=0;i<h.length;i++){if(h[i].textContent.indexOf(q)>=0)return h[i].closest('.card')||h[i]}return null}
  return document.querySelector(sel)}catch(e){return null}}
function vis(e){if(!e)return false;var r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'}
var ov=null,st=null,box=null,idx=0,steps=null,cur=null,mode='single',pi=0;
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function close(){if(ov){ov.remove();ov=null}window.removeEventListener('resize',place)}
function build(){
 ov=document.createElement('div');ov.id='tourOv';ov.style.cssText='position:fixed;inset:0;z-index:9990';
 st=document.createElement('div');st.style.cssText='position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.62);border:2px solid var(--gold,#c9a24a);pointer-events:none;transition:all .25s;display:none';
 box=document.createElement('div');box.style.cssText='position:fixed;left:14px;right:14px;max-width:380px;margin:0 auto;background:var(--card,#fff);color:var(--ink,#222);border-radius:18px;padding:16px;box-shadow:0 10px 36px rgba(0,0,0,.45);direction:rtl;text-align:right;font-family:inherit;z-index:9991';
 ov.appendChild(st);ov.appendChild(box);document.body.appendChild(ov);
 window.addEventListener('resize',place)}
function go(i){setSt(i);location.href=ORDER[i]+'.html'}
function endAll(){setSt('done');close()}
function render(){
 var s=steps[idx];cur=vis(find(s.s))?find(s.s):null;
 if(cur){try{cur.scrollIntoView({block:'center',behavior:'instant'})}catch(e){cur.scrollIntoView()}}
 var dots='';if(steps.length<=14)for(var i=0;i<steps.length;i++)dots+='<span style="width:7px;height:7px;border-radius:50%;display:inline-block;margin:0 2px;background:'+(i===idx?'var(--primary,#1b6b4a)':'var(--line,#ccc)')+'"></span>';
 var info=ar(idx+1)+' من '+ar(steps.length);
 var prog='';
 if(mode==='all'){info='صفحة «'+NAME[ORDER[pi]]+'» · الخطوة '+info;prog='<div style="height:5px;border-radius:5px;background:var(--line,#ddd);overflow:hidden;margin-bottom:10px"><i style="display:block;height:100%;width:'+Math.round(((pi+(idx+1)/steps.length)/ORDER.length)*100)+'%;background:var(--gold,#c9a24a);float:right"></i></div><div style="font-size:12px;color:var(--muted,#777);margin-bottom:6px">الجولة العامة: الصفحة '+ar(pi+1)+' من '+ar(ORDER.length)+'</div>'}
 box.innerHTML=prog+'<div style="font-weight:800;color:var(--primary,#1b6b4a);font-size:17px;margin-bottom:6px"></div><div style="font-size:14.5px;line-height:1.9;margin-bottom:12px"></div><div style="text-align:center;margin-bottom:10px">'+dots+'<div style="font-size:12px;color:var(--muted,#777);margin-top:4px">'+info+'</div></div><div style="display:flex;gap:8px"></div>';
 var k=prog?2:0;box.children[k].textContent=s.t;box.children[k+1].textContent=s.b;
 var row=box.children[k+3];
 function btn(t,cls,f){var b=document.createElement('button');b.textContent=t;b.className='btn'+(cls?' '+cls:'');b.style.cssText='flex:1;padding:10px 6px;font-size:14px';b.onclick=f;row.appendChild(b)}
 btn(mode==='all'?'تخطي الجولة':'إغلاق','ghost',function(){mode==='all'?endAll():close()});
 if(idx>0)btn('السابق','ghost',function(){idx--;render()});
 var last=idx===steps.length-1,lbl='التالي';
 if(last)lbl=mode==='all'?(pi<ORDER.length-1?'الصفحة التالية':'إنهاء'):'تم';
 btn(lbl,'',function(){
  if(!last){idx++;render();return}
  if(mode==='all'){if(pi<ORDER.length-1)go(pi+1);else endAll()}else close()});
 setTimeout(place,60)}
function place(){
 if(!ov)return;var H=innerHeight;
 if(cur&&vis(cur)){var r=cur.getBoundingClientRect(),pad=6,top=Math.max(4,r.top-pad),h=Math.min(r.height+pad*2,H-8);
  ov.style.background='';st.style.display='block';st.style.left=Math.max(2,r.left-pad)+'px';st.style.top=top+'px';st.style.width=Math.min(r.width+pad*2,innerWidth-4)+'px';st.style.height=h+'px';
  var bh=box.offsetHeight;
  if(top+h+bh+16<H){box.style.top=(top+h+10)+'px';box.style.bottom='auto'}
  else if(top-bh-16>0){box.style.top=(top-bh-10)+'px';box.style.bottom='auto'}
  else{box.style.top='auto';box.style.bottom='10px'}}
 else{ov.style.background='rgba(0,0,0,.62)';st.style.display='none';box.style.bottom='auto';box.style.top=Math.max(20,(H-box.offsetHeight)/2)+'px'}}
function pageSteps(p,all){var s=T[p]||[];if(all&&p!=='home')s=s.filter(function(x){return x!==NAVS&&x!==HELP});return s}
function start(){var s=T[P];if(!s)return;close();mode='single';steps=pageSteps(P,false);idx=0;build();render()}
function startAll(i){pi=i;mode='all';steps=pageSteps(ORDER[i],true);if(!steps.length){if(i<ORDER.length-1)return go(i+1);return endAll()}idx=0;close();build();render()}
function resumeAsk(i){
 close();mode='single';pi=i;
 steps=[{s:null,t:'متابعة الجولة التعريفية',b:'توقفت عند صفحة «'+NAME[ORDER[i]]+'». هل تريد المتابعة من هناك؟'}];idx=0;build();
 steps[0]=steps[0];cur=null;
 box.innerHTML='<div style="font-weight:800;color:var(--primary,#1b6b4a);font-size:17px;margin-bottom:6px">متابعة الجولة التعريفية</div><div style="font-size:14.5px;line-height:1.9;margin-bottom:12px"></div><div style="display:flex;gap:8px"></div>';
 box.children[1].textContent='توقفت عند صفحة «'+NAME[ORDER[i]]+'» ('+ar(i+1)+' من '+ar(ORDER.length)+'). هل تريد المتابعة من هناك؟';
 var row=box.children[2];
 function btn(t,cls,f){var b=document.createElement('button');b.textContent=t;b.className='btn'+(cls?' '+cls:'');b.style.cssText='flex:1;padding:10px 6px;font-size:14px';b.onclick=f;row.appendChild(b)}
 btn('تخطي الجولة','ghost',endAll);btn('من البداية','ghost',function(){startAll(0)});btn('متابعة','',function(){go(i)});
 st.style.display='none';place()}
function btnInit(){
 if(!T[P]||document.getElementById('tourBtn'))return;
 var b=document.createElement('a');b.id='tourBtn';b.setAttribute('aria-label','شرح الصفحة');b.href='#';
 b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5M12 16.6v.1"/></svg>';
 b.onclick=function(e){e.preventDefault();start()};
 var tb=document.querySelector('.topbar,.mtop');
 if(tb){b.className='iconbtn';if(tb.classList.contains('mtop')){b.style.cssText='background:var(--bg2);color:var(--ink)';var a=tb.querySelector('#fm');tb.insertBefore(b,a||null)}else tb.appendChild(b)}
 else{b.style.cssText='position:fixed;top:10px;left:10px;z-index:40;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--card);color:var(--primary);box-shadow:0 2px 10px rgba(0,0,0,.25)';document.body.appendChild(b)}}
function auto(){
 var s=getSt();
 try{if(s==='done'||!localStorage.getItem('islamic.tourSeen'))return}catch(e){return}
 var t=document.getElementById('tour');if(t&&t.style.display!=='none')return;
 if(document.getElementById('tourOv'))return;
 if(s===null){if(P==='home')startAll(0);return}
 var i=parseInt(s,10);if(isNaN(i)||i<0||i>=ORDER.length){setSt('done');return}
 if(ORDER[i]===P)startAll(i);
 else if(P==='home')resumeAsk(i)}
window.NoorTour={start:start,startAll:function(){startAll(0)}};
function init(){btnInit();setTimeout(auto,P==='home'?2600:1300)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
