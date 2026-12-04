# المصادر والتراخيص

## نظيفة للمتجر
- Amiri Quran (خط): SIL Open Font License 1.1، fonts/AMIRI-QURAN-OFL.txt (عبر @fontsource/amiri-quran)
- Tajawal (خط): SIL OFL 1.1، fonts/TAJAWAL-OFL.txt
- adhan-js (مواقيت الصلاة): MIT، js/adhan.umd.min.js. https://github.com/batoulapps/adhan-js ، يجب إبقاء إشعار الترخيص

## للاستخدام الشخصي فقط حتى يُراجع
- data/quran.js: نص القرآن (العثماني) مأخوذ من واجهة https://api.alquran.cloud (edition quran-uthmani)، مع أرقام الصفحات والأجزاء. مصدرها الأصلي غير مفحوص هنا. للمتجر استبدله بنص Tanzil (CC BY 3.0، حرفي بدون تعديل، مع رابط tanzil.net): https://tanzil.net/docs/text_license . البنية نفسها: مصفوفة صفحات [سورة، آية، نص، جزء]. نحتاج تحويل Tanzil إلى نفس الشكل، وأرقام الصفحات من خريطة صفحات المصحف.
- تقسيم الصفحات: 604 صفحة مطابقة للمصحف المدني، لكن الأسطر ليست 15 سطراً ثابتاً. التخطيط الدقيق (خطوط QPC) يحتاج إذن/شروط QUL أو Quran.com (راجع التقرير).

## الصوتيات (نسخة شخصية فقط، غير نظيفة للمتجر)
- توقيت الكلمات: Quran.com API v4 (chapter_recitations?segments=true)، يُجلب وقت التشغيل ولا يُضمَّن. شروط المتجر مذكورة في التقرير.
- ملفات التلاوة: download.quranicaudio.com (روابط من API Quran.com)، لا ترخيص تجاري واضح.
- الأذان: archive.org/details/adhan.notifications، موسومة "Public Domain Mark" من الرافع فقط، وتسجيلات لقراء معروفين قد تكون محمية. للمتجر استبدلها بأذان CC0 موثّق (راجع التقرير).

## Stage 4 data (downloaded at runtime, personal build)
- Hadith: fawazahmed0/hadith-api via jsDelivr. Per-collection licences/rights not verified here; check before a store release.
- Tafsir: spa5k/tafsir_api via jsDelivr (Muyassar, Saadi, Ibn Kathir, Jalalayn, Tabari, Baghawi, Qurtubi, Wasit). Rights not verified; check before store release.
- Shaarawy: link-out only to elsharawy.com. Nothing bundled.
- Learn pages: self-written.
