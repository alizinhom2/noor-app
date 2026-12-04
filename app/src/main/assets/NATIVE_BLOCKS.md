# ما يحتاجه Sketchware (بلوكات أصلية)

## 1) وضع الملفات
انسخ كل المجلد إلى assets (Asset Manager) بنفس الهيكل (css/ js/ data/ fonts/ + ملفات html)، وحمّل في WebView:
`file:///android_asset/index.html`
مجلد assets يجب أن يحتفظ بالمجلدات الفرعية. إذا لم يسمح Sketchware بمجلدات فرعية، انقل كل الملفات لمجلد واحد وعدّل المسارات (css/، js/، data/، fonts/) في ملفات html وcss.

## 2) إعدادات WebView
- تفعيل JavaScript.
- تفعيل DOM Storage (`getSettings().setDomStorageEnabled(true)` عبر Add Source Directly)، وإلا لن تُحفظ الإعدادات ولا آخر صفحة.
- `setAllowFileAccess(true)`.
- إذن الموقع (ACCESS_FINE_LOCATION) فقط إذا تريد زر GPS. غير ذلك يختار المستخدم مدينة.

## 3) الجسر (Bridge) بين الصفحات والبلوكات
الصفحات ترسل رسائل بتحميل رابط خفي بالشكل:
`app://<action>?d=<JSON مشفر URL>`
اعترض الرابط في حدث WebView `shouldOverrideUrlLoading` (أو onPageStarted) وإذا بدأ بـ `app://` نفّذ الإجراء ولا تحمّل الرابط. (لم يُجرَّب على جهاز، يجب اختباره.)

| action | الحمولة | ما يفعله البلوك |
|---|---|---|
| schedule | days (3 أيام، أوقات الصلاة بالمللي ثانية)، preMin، adhanOn، muezzin | جدولة AlarmManager لكل صلاة (تشغيل الأذان) ولقبلها بـ preMin دقيقة (تنبيه) |
| settings | كل الإعدادات | حفظ اختياري |
| ayah | s (السورة)، a (الآية) | عند الضغط على آية (للصوت لاحقاً) |

المنبهات والأذان والتطبيق مغلق لا تعمل بـ HTML فقط. تحتاج AlarmManager + BroadcastReceiver + Foreground Service/MediaPlayer + إذن إشعارات وSCHEDULE_EXACT_ALARM. تجديد الجدولة عند فتح التطبيق وبعد إعادة تشغيل الجهاز (BOOT_COMPLETED).

## 4) البوصلة (المرحلة 8)
حساس الاتجاه عبر بلوك Sensor وإرسال الزاوية للصفحة بـ `evaluateJavascript("setHeading(deg)")`.
