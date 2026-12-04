/* Shared: settings store, theme, nav bar, native bridge. Works in Sketchware WebView (no modules). */
(function(){
var DEF={theme:'auto',city:'cairo',lat:30.0444,lon:31.2357,method:'Egyptian',madhab:'Shafi',adhanOn:true,preMin:10,muezzin:'imadi',fontSize:26,fix:{fajr:0,dhuhr:0,asr:0,maghrib:0,isha:0}};
var S={};
try{S=JSON.parse(localStorage.getItem('islamic.settings')||'{}')}catch(e){}
try{if(!localStorage.getItem('noor.m28')){localStorage.setItem('noor.m28','1');if(S.madhab==='Hanafi'){S.madhab='Shafi';localStorage.setItem('islamic.settings',JSON.stringify(S))}}}catch(e){}
window.Settings={
 all:function(){var o={};for(var k in DEF)o[k]=(S[k]===undefined?DEF[k]:S[k]);return o},
 get:function(k){return S[k]===undefined?DEF[k]:S[k]},
 set:function(k,v){S[k]=v;try{localStorage.setItem('islamic.settings',JSON.stringify(S))}catch(e){};Bridge.send('settings',Settings.all())}
};
/* Bridge to Sketchware native blocks. See NATIVE_BLOCKS.md */
window.Bridge={send:function(action,data){
 try{if(window.Android&&Android.onMessage){Android.onMessage(action,JSON.stringify(data||{}));return}}catch(e){}
 if(window.__BRIDGE_DEBUG){console.log('bridge',action,data);return}
 /* Sketchware: catch in WebView shouldOverrideUrlLoading, url starts with app:// */
 if(window.__BRIDGE_URL){try{var f=document.createElement('iframe');f.style.display='none';f.src='app://'+action+'?d='+encodeURIComponent(JSON.stringify(data||{}));document.body.appendChild(f);setTimeout(function(){f.remove()},300)}catch(e){}}
}};
window.__BRIDGE_URL=false;
window.Native=window.Android&&window.Android.isNative?window.Android:null;
document.addEventListener('selectstart',function(e){var t=e.target;if(t&&(t.closest('input')||t.closest('textarea')||t.closest('[contenteditable="true"]')))return;e.preventDefault()});

var IC={
mic:'<rect class="a" x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
sound:'<path class="a" d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12"/>',
share:'<circle class="a" cx="18" cy="5" r="2.500"/><circle class="a" cx="6" cy="12" r="2.500"/><circle class="a" cx="18" cy="19" r="2.500"/><path d="M8.200 10.800l7.600-4.400M8.200 13.200l7.600 4.400"/>',
play:'<path class="a" d="M7 4l13 8-13 8z"/>',
pause:'<path d="M8 4v16M16 4v16"/>',
stop:'<rect class="a" x="6" y="6" width="12" height="12" rx="1.500"/>',
download:'<path d="M12 4v11M7.500 11.500L12 16l4.500-4.500"/><path class="a" d="M4 20h16"/>',
repeat:'<path d="M17 2l4 4-4 4M3 12V10a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 12v2a4 4 0 0 1-4 4H3"/>',
check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
trash:'<path d="M4 7h16M9 7V4h6v3"/><path class="a" d="M6 7l1 13h10l1-13z"/>',
close:'<path d="M6 6l12 12M18 6L6 18"/>',
home:'<path d="M3 21V10l1.500-3L6 10v2M21 21V10l-1.500-3L18 10v2"/><path class="a" d="M6.500 12a5.500 5.500 0 0 1 11 0v9h-11z"/><path d="M12 6.500V3.500M10.500 3.500h3M10 21v-3.500a2 2 0 0 1 4 0V21M2.500 21h19"/>',
mosque:'<path d="M3 21V10l1.500-3L6 10v2M21 21V10l-1.500-3L18 10v2"/><path class="a" d="M6.500 12a5.500 5.500 0 0 1 11 0v9h-11z"/><path d="M12 6.500V3.500M10.500 3.500h3M10 21v-3.500a2 2 0 0 1 4 0V21M2.500 21h19"/>',
book:'<path class="a" d="M12 7c-2-1.400-4.800-1.900-7.500-1.900v11.200c2.700 0 5.500.5 7.500 1.900 2-1.400 4.800-1.900 7.500-1.900V5.100C16.800 5.100 14 5.600 12 7z"/><path d="M12 7v11.200M6 21.500l6-3.300 6 3.300"/>',
quran:'<path class="a" d="M12 7c-2-1.400-4.800-1.900-7.500-1.900v11.200c2.700 0 5.500.5 7.500 1.900 2-1.400 4.800-1.900 7.500-1.900V5.100C16.800 5.100 14 5.600 12 7z"/><path d="M12 7v11.200M6 21.500l6-3.300 6 3.300M12 2l.9 1.400-.9 1.400-.9-1.400z"/>',
beads:'<circle class="a" cx="12" cy="3.200" r="1.600"/><circle class="a" cx="16.900" cy="5.200" r="1.600"/><circle class="a" cx="18.900" cy="10" r="1.600"/><circle class="a" cx="16.900" cy="14.800" r="1.600"/><circle class="a" cx="12" cy="16.800" r="1.600"/><circle class="a" cx="7.100" cy="14.800" r="1.600"/><circle cx="5.100" cy="10" r="1.600"/><circle cx="7.100" cy="5.200" r="1.600"/><path d="M12 18.400V22M10.300 22h3.400"/>',
grid:'<path class="a" d="M7 2.500l4 4-4 4-4-4z"/><path d="M17 2.500l4 4-4 4-4-4zM7 13.500l4 4-4 4-4-4zM17 13.500l4 4-4 4-4-4z"/>',
info:'<circle class="a" cx="12" cy="12" r="9"/><path class="a" d="M12 8h.01M11 12h1.5v4.5H14"/>',
gear:'<circle class="a" cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/><circle cx="12" cy="12" r="6.500"/>',
compass:'<circle cx="12" cy="12" r="9"/><path class="a" d="M15.500 8.500l-2 5-5 2 2-5z"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
kaaba:'<path class="a" d="M4 8l8-3 8 3v11l-8 2-8-2z"/><path d="M4 11.500l8-2.500 8 2.500M12 9v12M4 8l8 3 8-3"/>',
scroll:'<path class="a" d="M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 0 3-3V6a2 2 0 0 0-2-2z"/><path d="M11 9h4M11 13h4"/>',
books:'<rect class="a" x="4" y="4" width="4.500" height="16" rx="1"/><rect x="10" y="4" width="4.500" height="16" rx="1"/><path d="M16.200 5.600l3.900-1.100 2.200 14.800-3.900 1M16.700 7.500l2.400 11.500"/>',
hands:'<path class="a" d="M12 20c-4 0-7-2.500-7-6 0-2 1-3.500 2.500-5L12 4l4.500 5C18 10.500 19 12 19 14c0 3.500-3 6-7 6z"/><path d="M12 9v8"/>',
star:'<rect class="a" x="5.500" y="5.500" width="13" height="13"/><rect x="5.500" y="5.500" width="13" height="13" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2"/>',
star8:'<rect class="a" x="5.500" y="5.500" width="13" height="13"/><rect x="5.500" y="5.500" width="13" height="13" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2"/>',
cap:'<path class="a" d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.500V16c0 1.500 3 3 6 3s6-1.500 6-3v-4.500"/>',
bell:'<path class="a" d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15z"/><path d="M10 21h4M12 3v2"/>',
clock:'<circle class="a" cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
bookmark:'<path class="a" d="M6 3h12v18l-6-4.500L6 21z"/>',
lock:'<rect class="a" x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v3"/>',
coin:'<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.500"/><path d="M12 9v6M9.500 12h5"/>',
lantern:'<path d="M12 2v3M9 5h6l1.500 3h-9z"/><path class="a" d="M7.500 8h9v8l-2 3h-5l-2-3z"/><path d="M12 8v11M9.500 12h5M10 21.500h4"/>',
crescent:'<path class="a" d="M19 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 9.500 10.500z"/><path d="M17.500 3.500l.8 1.700 1.800.3-1.300 1.300.3 1.800-1.600-.9-1.600.9.3-1.800-1.300-1.300 1.800-.3z"/>',
moon:'<path class="a" d="M19 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 9.500 10.500z"/><path d="M17.500 3.500l.8 1.700 1.800.3-1.300 1.300.3 1.800-1.600-.9-1.600.9.3-1.800-1.300-1.300 1.800-.3z"/>',
sunrise:'<path d="M2.500 18.500h19M7 18.500a5 5 0 0 1 10 0"/><path class="a" d="M7 18.500a5 5 0 0 1 10 0z"/><path d="M12 6v3.500M4.800 9.300l2 2M19.200 9.300l-2 2"/>',
sun:'<circle class="a" cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
suncloud:'<circle class="a" cx="9" cy="9" r="3"/><path d="M9 3v1.500M3 9h1.500M4.800 4.800l1 1M13.200 4.800l-1 1"/><path d="M8 19h9a3.500 3.500 0 0 0 0-7 5 5 0 0 0-9.500 1.500A2.800 2.800 0 0 0 8 19z"/>',
sunset:'<path d="M2.500 19h19M7 19a5 5 0 0 1 10 0"/><path class="a" d="M7 19a5 5 0 0 1 10 0z"/><path d="M12 7v3M12 10l-2-2M12 10l2-2M5 12l1.500 1.500M19 12l-1.500 1.500"/>',
night:'<path class="a" d="M19 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 9.500 10.500z"/><path d="M17.500 3.500l.8 1.700 1.800.3-1.300 1.300.3 1.800-1.600-.9-1.600.9.3-1.800-1.300-1.300 1.800-.3z"/>',
mihrab:'<path class="a" d="M5 21V10a7 7 0 0 1 14 0v11z"/><path d="M8.500 21V11a3.500 3.500 0 0 1 7 0v10M12 3V1.500"/>',
heart:'<path class="a" d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
calendar:'<rect class="a" x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
flame:'<path class="a" d="M12 21c-3.800 0-6-2.500-6-5.500 0-3 2-4.500 3-7 1 1 1.500 2 1.500 3 1-1.500 2-3.500 1.500-6.500 3.500 2 6 5.500 6 10.500 0 3-2.200 5.500-6 5.500z"/>'
};
window.paintIcons=function(){var els=document.querySelectorAll('[data-ic]');for(var i=0;i<els.length;i++){var e=els[i],n=e.getAttribute('data-ic');if(IC[n]&&!e.firstChild){var big=e.className.indexOf('soon')>-1||(e.className==='e'&&e.parentNode.className.indexOf('soon')>-1);e.innerHTML='<svg class="ico" viewBox="0 0 24 24" width="'+(e.parentNode.className==='tile'?28:e.parentNode.className==='card soon'?56:e.className==='ic'?18:e.className==='e'?22:20)+'" height="'+(e.parentNode.className==='tile'?28:e.parentNode.className==='card soon'?56:e.className==='ic'?18:e.className==='e'?22:20)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>'}}};
window.applyTheme=function(){var t=(location.search.match(/theme=(dark|light)/)||[])[1]||Settings.get('theme');if(t==='auto')t=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';document.documentElement.setAttribute('data-theme',t)};
applyTheme();
var AR='٠١٢٣٤٥٦٧٨٩';
window.ar=function(n){return String(n).replace(/\d/g,function(d){return AR[d]})};
var NAV=[['home.html','mosque','الرئيسية','home'],['quran.html','quran','المصحف','quran'],['adhkar.html','beads','الأذكار','adhkar'],['reminders.html','bell','التنبيهات','alerts'],['more.html','grid','المزيد','more']];
window.mountNav=function(active){var h='<nav class="navbar">';NAV.forEach(function(n){h+='<a href="'+n[0]+'" class="'+(n[3]===active?'on':'')+'"><span class="e" data-ic="'+n[1]+'"></span>'+n[2]+'</a>'});h+='</nav>';document.body.insertAdjacentHTML('beforeend',h);paintIcons()};
window.qs=function(k){var m=location.search.match(new RegExp('[?&]'+k+'=([^&]*)'));return m?decodeURIComponent(m[1]):null};
window.IC=IC;
})();
document.addEventListener('DOMContentLoaded',function(){paintIcons()});

window.Speak={hk:function(t){var x=5381,n=t.replace(/[\s\u0600-\u0605\u06DD]/g,'');for(var i=0;i<n.length;i++)x=((x*33)^n.charCodeAt(i))>>>0;return x.toString(16)},
 say:function(t){t=(t||'').replace(/[\u0600-\u0605\u06DD]/g,'').trim();if(!t)return;Speak.stop();var k=Speak.hk(t),q=[];if(window.ADHK_IDS&&ADHK_IDS[k])q.push('audio/custom/'+ADHK_IDS[k]+'.mp3');if(window.ADHK_AUDIO&&ADHK_AUDIO[k])q.push('audio/adhkar/'+k+'.mp3');var n=function(){var u=q.shift();if(!u){Speak.tts(t);return}var a=window.__sa=new Audio(u),d=0,f=function(){if(d)return;d=1;n()};a.onerror=f;a.onended=function(){d=1};var r=a.play();if(r&&r.catch)r.catch(f)};n()},
 tts:function(t){if(window.Native&&Native.speak)Native.speak(t);else if(window.speechSynthesis){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';speechSynthesis.speak(u)}},
 stop:function(){if(window.__sa){try{__sa.pause()}catch(e){}}if(window.Native&&Native.stopSpeak)Native.stopSpeak();else if(window.speechSynthesis)speechSynthesis.cancel()}};

window.AYAH_BASES={2:'https://verses.quran.com/AbdulBaset/Murattal/mp3/',1:'https://verses.quran.com/AbdulBaset/Mujawwad/mp3/',3:'https://verses.quran.com/Sudais/mp3/',4:'https://verses.quran.com/Shatri/mp3/',5:'https://verses.quran.com/Rifai/mp3/',7:'https://verses.quran.com/Alafasy/mp3/',9:'https://verses.quran.com/Minshawi/Murattal/mp3/',10:'https://verses.quran.com/Shuraym/mp3/',6:'https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/',12:'https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/'};
window.ayahReciter=function(){var r=Settings.get('ayahRec');if(!AYAH_BASES[r]){r=Settings.get('reciter');if(!AYAH_BASES[r])r=7}return +r};
window.ayahUrl=function(s,a,rec){rec=rec||ayahReciter();var b=AYAH_BASES[rec]||AYAH_BASES[2],p=function(n){return('00'+n).slice(-3)};return b+p(s)+p(a)+'.mp3'};
Speak.ayah=function(s,a,fb){Speak.stop();var u=ayahUrl(s,a);if(window.Native&&Native.play){Native.play(u,1)}else{if(window.__ay){try{__ay.pause()}catch(e){}}var x=window.__ay=new Audio(u);x.onerror=function(){if(fb)Speak.say(fb)};x.play()}};
document.addEventListener('click',function(e){var b=e.target.closest('[data-ayah]');if(!b)return;e.preventDefault();e.stopPropagation();var k=b.getAttribute('data-ayah').split(':');Speak.ayah(+k[0],+k[1],b.getAttribute('data-fb'))},true);
window.onTtsError=function(e){if(window.Native)Native.toast(e==='lang'?'ثبّت صوت اللغة العربية من إعدادات تحويل النص إلى كلام في الجهاز':'تعذر تشغيل القراءة الصوتية')};
document.addEventListener('click',function(e){var b=e.target.closest('[data-speak]');if(!b)return;e.preventDefault();e.stopPropagation();var el=b.closest('[data-say-root]')||b.parentNode;var tx=el.getAttribute('data-say-text')||(el.querySelector('.spk-text')||el).innerText;Speak.say(tx)},true);

if(window.Native&&Native.setBgAudio)Native.setBgAudio(!!Settings.get('bgAudio'));
if(window.Native&&Native.setFloatPref)Native.setFloatPref(Settings.get('floatOn')!==false);
window.__stopAll=function(){if(window.__sa){try{__sa.pause()}catch(e){}}if(window.__ay){try{__ay.pause()}catch(e){}}};

window.Loc={get:function(ok,err,st){window.onLocationState=function(x){st&&st(x)};if(window.Native&&Native.requestLocation){window.onLocation=function(la,lo){ok(la,lo)};window.onLocationError=function(c){err(c)};Native.requestLocation()}else if(navigator.geolocation){navigator.geolocation.getCurrentPosition(function(p){ok(p.coords.latitude,p.coords.longitude)},function(){err('err')},{timeout:15000})}else err('na')},
 msg:function(c){return {off:'خدمة الموقع (GPS) مغلقة، شغّلها ثم اضغط مرة أخرى',none:'لم يصل أي موقع، اخرج لمكان مفتوح وحاول، أو اختر مدينتك من القائمة',denied:'إذن الموقع مرفوض، فعّله من إعدادات التطبيق أو اختر مدينتك من القائمة'}[c]||'تعذر تحديد الموقع، اختر مدينتك من القائمة'},
 st:function(x){return x==='asking'?'اسمح بإذن الموقع من النافذة...':x==='searching'?'جاري البحث عن إشارة الموقع...':''},
 openSettings:function(){if(window.Native&&Native.openLocationSettings)Native.openLocationSettings()}};

(function(){var L=[['overlay','العرض فوق التطبيقات الأخرى','يلزم لظهور شاشة الأذان'],['exact','المنبهات الدقيقة','يلزم لتوقيت الأذان'],['battery','استثناء البطارية','يمنع النظام من إيقاف التطبيق'],['notif','الإشعارات','يلزم لتنبيهات الأذان']];
function run(){var n=window.Native;if(!n||!n.permStatus)return;var p;try{p=JSON.parse(n.permStatus())}catch(e){return}
var old=document.getElementById('permbar');if(old)old.remove();var miss=L.filter(function(x){return p[x[0]]===false});var late=p.lateSec>0;if(!miss.length&&!late)return;
var d=document.createElement('div');d.id='permbar';d.style.cssText='margin:10px;padding:12px;border-radius:14px;background:#fff4d6;border:1px solid #e0b64a;color:#5a4300;font-size:13px;line-height:1.8;direction:rtl';
d.innerHTML='<b>'+(miss.length?'أذونات ناقصة، قد لا يعمل الأذان':'تنبيه: المنبه تأخر')+'</b><div style="font-size:12px">بعد تحديث التطبيق قد يسحب أندرويد بعض الأذونات. فعّلها من الأزرار:</div>';
miss.forEach(function(x){var r=document.createElement('div');r.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px';r.innerHTML='<span>'+x[1]+'<br><small>'+x[2]+'</small></span>';var b=document.createElement('button');b.textContent='فتح الإعدادات';b.style.cssText='border:0;border-radius:10px;padding:8px 12px;background:#0d5c46;color:#fff;font-family:inherit';b.onclick=function(){n.openPermission(x[0])};r.appendChild(b);d.appendChild(r)});
if(late){var r=document.createElement('div');r.style.cssText='margin-top:8px;font-size:12px';r.innerHTML='آخر مرة تأخر المنبه '+p.lateSec+' ثانية، أي أن النظام جمّد التطبيق في الخلفية. افتح دليل الإبقاء وفعّل التشغيل التلقائي وسماح الخلفية. ';var b=document.createElement('button');b.textContent='دليل الإبقاء';b.style.cssText='border:0;border-radius:10px;padding:6px 10px;background:#0d5c46;color:#fff;font-family:inherit';b.onclick=function(){location.href='keepalive.html'};var b2=document.createElement('button');b2.textContent='إخفاء';b2.style.cssText='border:0;border-radius:10px;padding:6px 10px;margin-right:6px;background:#ddd;font-family:inherit';b2.onclick=function(){n.clearLate();run()};r.appendChild(b);r.appendChild(b2);d.appendChild(r)}
var w=document.querySelector('.wrap')||document.body;w.insertBefore(d,w.firstChild)}
if(/(^|\/)home\.html$/.test(location.pathname)||/settings\.html|keepalive\.html/.test(location.pathname)){document.addEventListener('DOMContentLoaded',function(){setTimeout(run,500)});document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(run,400)})}})();

(function(){
var f=location.pathname.split('/').pop()||'';
if(!/^[a-z\-]+\.html$/.test(f)||/^(index|adhan|permissions)\.html$/.test(f))return;
var K='noor.navstack',cur=f+location.search,st=[],now=Date.now();
try{var o=JSON.parse(localStorage.getItem(K)||'{}');if(o&&o.t&&now-o.t<6*3600*1000&&o.s)st=o.s}catch(e){}
if(st.length&&st[st.length-1].split('?')[0]===f){st[st.length-1]=cur}
else if(st.length>1&&st[st.length-2].split('?')[0]===f){st.pop();st[st.length-1]=cur}
else st.push(cur);
if(st.length>40)st=st.slice(-40);
function save(){try{localStorage.setItem(K,JSON.stringify({t:Date.now(),s:st}))}catch(e){}}
save();
try{history.pushState({noorGuard:1},'',location.href)}catch(e){return}
var armed=false;
function exitApp(){window.__noBackHook=true;if(window.Native&&Native.exitApp)Native.exitApp();else history.go(-(history.length-1))}
window.addEventListener('popstate',function(){
 if(window.__noBackHook)return;
 if(st.length>1){st.pop();var p=st[st.length-1];save();location.replace(p);return}
 try{history.pushState({noorGuard:1},'',location.href)}catch(e){}
 if(armed){exitApp();return}
 armed=true;if(window.Native&&Native.toast)Native.toast('اضغط رجوع مرة أخرى للخروج');setTimeout(function(){armed=false},2500)
});
window.NoorBack=function(){if(st.length>1){st.pop();var p=st[st.length-1];save();location.replace(p)}else location.replace('home.html')};
})();

(function(){
 if(window.__noorUpd)return;window.__noorUpd=1;
 var s=document.createElement('script');s.src='js/update.js';
 s.onload=function(){try{if(window.NoorUpdate)NoorUpdate.gate()}catch(e){}};
 document.head.appendChild(s);
})();

(function(){
 if(window.__msgPopLoad)return;window.__msgPopLoad=1;
 var tries=0;
 function fire(){try{if(window.DevMsg&&DevMsg.popup)DevMsg.popup()}catch(e){}}
 function later(){
  if(document.getElementById('updGate')||document.getElementById('tour')){
   if(tries++<5)setTimeout(later,4000);
   return;
  }
  fire();
 }
 function check(){
  try{
   if(window.DevMsg&&DevMsg.fetch){DevMsg.fetch(function(ch){if(ch){try{window.rebuildAnn&&window.rebuildAnn()}catch(e){}}later()},true);return}
  }catch(e){}
  later();
 }
 function boot(){
  if(window.DevMsg){setTimeout(check,900);return}
  var s=document.createElement('script');s.src='js/devmsg.js';
  s.onload=function(){setTimeout(check,600)};
  document.head.appendChild(s);
 }
 if(document.readyState==='complete')setTimeout(boot,400);
 else window.addEventListener('load',function(){setTimeout(boot,400)});
})();
