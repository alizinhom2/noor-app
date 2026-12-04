window.Cmd=(function(){
 function N(s){return (s||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,function(d){return String(d.charCodeAt(0)-1632)}).replace(/[^\u0621-\u064A0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
 var NUMS={واحد:1,واحده:1,اول:1,الاولي:1,اثنين:2,اتنين:2,ثاني:2,ثانيه:2,ثلاثه:3,تلاته:3,ثالث:3,اربعه:4,اربع:4,رابع:4,خمسه:5,خمس:5,خامس:5,ستا:6,سته:6,ست:6,سادس:6,سبعه:7,سبع:7,سابع:7,ثمانيه:8,تمانيه:8,ثامن:8,تسعه:9,تسع:9,تاسع:9,عشره:10,عشر:10,عاشر:10,احدعشر:11,اثناعشر:12,خمسهعشر:15,عشرين:20,ثلاثين:30,اربعين:40,خمسين:50,ستين:60,سبعين:70,ثمانين:80,تسعين:90,ميه:100,مئه:100};
 var AL=[
 ['learn-prayer.html','تعلم الصلاه',['تعلم الصلاه','تعليم الصلاه','كيف اصلي','تعلم صلاه']],
 ['learn-quran.html','تعلم القران',['تعلم القران','تعليم القران','تجويد']],
 ['reminders.html','التنبيهات الصوتيه',['التنبيهات الصوتيه','تنبيهات صوتيه','التنبيه الصوتي','التذكيرات الصوتيه','التذكيرات','المنبهات','التنبيهات']],
 ['auto-dhikr.html','الاذكار التلقائيه',['الاذكار التلقائيه','اذكار تلقائيه','الذكر التلقائي','الاذكار الاوتوماتيكيه','الاذكار تلقائي','التلقائيه']],
 ['adhkar.html','الاذكار',['الاذكار','اذكار','اذكار الصباح','اذكار المساء','اذكار الصباح والمساء','ذكر']],
 ['names.html','اسماء الله الحسنى',['اسماء الله','اسماء الله الحسنى','الاسماء الحسنى']],
 ['qibla.html','القبله',['القبله','اتجاه القبله','البوصله','بوصله القبله']],
 ['tasbih.html','المسبحه',['المسبحه','السبحه','التسبيح','عداد التسبيح']],
 ['prayer-settings.html','اعدادات الصلوات',['اعدادات الصلوات','اعدادات الصلاه','اعدادات الاذان','اعدادات الاذان لكل صلاه']],
 ['settings.html','الاعدادات',['الاعدادات','اعدادات','الضبط','الاعداد','اعدادات التطبيق']],
 ['adhan.html','الاذان',['الاذان','اذان','المؤذن','اصوات الاذان']],
 ['home.html','الرئيسيه',['الرئيسيه','الصفحه الرئيسيه','البدايه','مواقيت الصلاه','المواقيت','مواقيت','الصلاه']],
 ['search.html','البحث عن ايه',['البحث','البحث عن ايه','ابحث عن ايه','بحث بالصوت','البحث بالصوت']],
 ['wird.html','الورد والتحديات',['الورد','الورد اليومي','التحديات','الورد والتحديات']],
 ['khatma.html','الختمه',['الختمه','ختمه','ختمه القران']],
 ['fasting.html','الصيام',['الصيام','صيام','الايام البيض','اوقات الصيام','رمضان']],
 ['zakat.html','حاسبه الزكاه',['الزكاه','زكاه','حاسبه الزكاه']],
 ['hadith-qudsi.html','الحديث القدسي',['الحديث القدسي','احاديث قدسيه','الاحاديث القدسيه']],
 ['hadith.html','الاحاديث النبويه',['الحديث','احاديث','الاحاديث','الاحاديث النبويه','حديث نبوي']],
 ['tafsir.html','التفسير',['التفسير','تفسير','تفسير القران']],
 ['downloads.html','التحميلات',['التحميلات','تحميلات','التنزيلات','تنزيلات','اضافه قارئ','اضافه مؤذن']],
 ['permissions.html','الاذونات',['الاذونات','الصلاحيات','اذونات التطبيق']],
 ['keepalive.html','ابقاء التطبيق شغالا',['ابقاء التطبيق شغالا','ابقاء التطبيق','التشغيل في الخلفيه']],
 ['more.html','المزيد',['المزيد','المزيد من الصفحات','القائمه']],
 ['about.html','من نحن',['من نحن','عن التطبيق']]
 ];
 var FOLD={'ط':'ت','ص':'س','ض':'د','ظ':'ز','ذ':'ز','ث':'س','ق':'ك','ء':'','ڤ':'ف','پ':'ب','گ':'ك'};
 var FILL={افتح:1,افتحي:1,فتح:1,اعرض:1,اعرضي:1,روح:1,رح:1,اذهب:1,وديني:1,ودني:1,شغل:1,ورني:1,وريني:1,ابدا:1,عايز:1,عاوز:1,اريد:1,ابغي:1,ابغى:1,لي:1,لو:1,سمحت:1,فضلك:1,من:0,صفحه:1,قسم:1,شاشه:1,على:1,الى:1,علي:1,يا:1,نور:1,التطبيق:0,انتقل:1,اذهبي:1,خذني:1,افتحلي:1};
 var FK=null;function fill(w){if(!FK){FK={};Object.keys(FILL).forEach(function(k){if(FILL[k])FK[F(k)]=1})}return FK[w]}
 function F(s){var t=N(s).replace(/[طصضظذثقءڤپگ]/g,function(c){return FOLD[c]});return t.replace(/(.)\1+/g,'$1')}
 function toks(s){return F(s).split(' ').filter(Boolean).map(function(w){return w.replace(/^(ال|لل)/,'')}).filter(function(w){return w.length>0})}
 function ed(a,b){var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],c=[],i,j;for(j=0;j<=n;j++)p[j]=j;for(i=1;i<=m;i++){c[0]=i;for(j=1;j<=n;j++){var k=a.charCodeAt(i-1)===b.charCodeAt(j-1)?0:1;c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+k);if(i>1&&j>1&&a.charCodeAt(i-1)===b.charCodeAt(j-2)&&a.charCodeAt(i-2)===b.charCodeAt(j-1))c[j]=Math.min(c[j],p[j-1]-k+1)}var t=p;p=c;c=t}return p[n]}
 function sim(a,b){var L=Math.max(a.length,b.length);if(!L)return 0;return 1-ed(a,b)/L}
 function content(t){return F(t).split(' ').filter(function(w){var u=w.replace(/^(ال|لل)/,'');return u&&!fill(w)&&!fill(u)}).map(function(w){return w.replace(/^(ال|لل)/,'')}).filter(Boolean)}
 var ALX=null;
 function alx(){if(ALX)return ALX;ALX=[];AL.forEach(function(r){r[2].forEach(function(a){var tk=toks(a);ALX.push({url:r[0],name:r[1],tk:tk,j:tk.join(' ')})})});return ALX}
 function scoreWin(P,tk,j){var best=0,n=tk.length;for(var w=Math.max(1,n-1);w<=Math.min(P.length,n+1);w++)for(var s0=0;s0+w<=P.length;s0++){var v=sim(P.slice(s0,s0+w).join(' '),j);var ex=P.length-w;v=v-0.07*ex;if(v>best)best=v}return best}
 function fuzzyPage(t){var P=content(t);if(!P.length)return null;var res={};alx().forEach(function(a){var sc=scoreWin(P,a.tk,a.j);if(a.j.length<=3)sc-=0.08;if(!res[a.url]||sc>res[a.url].score)res[a.url]={score:sc,url:a.url,name:a.name}});var arr=Object.keys(res).map(function(k){return res[k]}).sort(function(x,y){return y.score-x.score});if(!arr.length)return null;var b=arr[0];b.margin=b.score-(arr[1]?arr[1].score:0);return b}
 var SF=null;
 function surahFz(t){if(!SF)SF=SURAHS.map(function(x,i){return{i:i+1,k:toks(x[0]).join(' ')}});var P=content(t),pi=P.indexOf('سوره'),has=pi>=0;if(has)P=P.slice(pi+1);else if(P.length>2)return null;if(!P.length)return null;var q=P.join(' '),arr=SF.map(function(s){return{i:s.i,score:sim(q,s.k)-(has?0:0.06)}}).sort(function(a,b){return b.score-a.score});var b=arr[0];if(!b||b.score<0.62)return null;b.margin=b.score-(arr[1]?arr[1].score:0);return b}
 function lastRead(){try{return JSON.parse(localStorage.getItem('islamic.last')||'null')}catch(e){return null}}
 function pageOf(s,a){if(!window.QURAN_PAGES)return 0;for(var i=0;i<QURAN_PAGES.length;i++)for(var j=0;j<QURAN_PAGES[i].length;j++)if(QURAN_PAGES[i][j][0]===s&&QURAN_PAGES[i][j][1]===a)return i+1;return 0}
 function surahPage(s){return pageOf(s,1)}
 function findSurah(t){var best=0,len=0,padded=' '+t+' ';
  SURAHS.forEach(function(x,i){var n=N(x[0]),v=[n];if(n.indexOf('ال')===0)v.push(n.slice(2));v.forEach(function(w){if(w.length<3&&!/(^| )سوره( |$)/.test(t))return;if(padded.indexOf(' '+w+' ')>=0&&w.length>len){len=w.length;best=i+1}})});
  if(!best){var m=t.match(/سوره (\d+)/);if(m&&+m[1]>=1&&+m[1]<=114)best=+m[1]}
  return best}
 function findAyah(t){var m=t.match(/(?:اي[هة]?|ايه|ايات) (?:رقم )?(\d+)/)||t.match(/ اي[هة]? (\d+)/);if(m)return +m[1];var w=t.match(/(?:ايه|اي[هة]) (?:رقم )?([\u0621-\u064A]+)/);if(w&&NUMS[w[1]])return NUMS[w[1]];return 0}
 function run(r,conf,name){r.conf=Math.round(conf*100);r.name=name;r.confirm=conf<0.8;return r}
 function parse(raw){var t=N(raw);if(!t)return null;
  var pg=/(^| )سوره( |$)/.test(t)?null:fuzzyPage(t);
  if(pg&&pg.score>=0.8&&pg.margin>=0.05)return run({url:pg.url,say:'فتح '+pg.name},pg.score,pg.name);
  var s=findSurah(t),sf=null;
  if(s){var a=findAyah(t),max=SURAHS[s-1][1];if(a>max)a=0;var p=a?pageOf(s,a):surahPage(s);if(!p)return null;
   return run({url:'mushaf.html?p='+p+(a?'&s='+s+'&a='+a+'&f=1':''),say:'سورة '+SURAHS[s-1][0]+(a?' آية '+a:'')},1,'سورة '+SURAHS[s-1][0])}
  if(/(^| )(اخر|كنت|اكمل|كمل|تابع|متابعه|استئناف|كملت)( |$)/.test(t)||/(قران|مصحف)/.test(t)){var L=lastRead();
   if(L&&L.p)return run({url:'mushaf.html?p='+L.p+'&s='+L.s+'&a='+L.a+'&f=1',say:'متابعة القراءة: سورة '+SURAHS[L.s-1][0]+' آية '+L.a},1,'متابعة القراءة');
   return run({url:'mushaf.html?p=1',say:'فتح المصحف'},1,'المصحف')}
  sf=surahFz(t);
  var cand=null;
  if(sf&&(!pg||sf.score>pg.score)){var sa=findAyah(t),mx=SURAHS[sf.i-1][1];if(sa>mx)sa=0;var pp=sa?pageOf(sf.i,sa):surahPage(sf.i);if(pp)cand={sc:sf.score,mg:sf.margin,r:{url:'mushaf.html?p='+pp+(sa?'&s='+sf.i+'&a='+sa+'&f=1':''),say:'سورة '+SURAHS[sf.i-1][0]+(sa?' آية '+sa:'')},name:'سورة '+SURAHS[sf.i-1][0]}}
  if(!cand&&pg&&pg.score>=0.5)cand={sc:pg.score,mg:pg.margin,r:{url:pg.url,say:'فتح '+pg.name},name:pg.name};
  if(!cand)return null;
  var ok=cand.sc>=0.8&&cand.mg>=0.05;if(!ok&&cand.sc<0.6)return null;
  var r=run(cand.r,cand.sc,cand.name);r.confirm=!ok;return r}
 function best(a){var b=null;for(var i=0;a&&i<a.length;i++){var r=parse(a[i]);if(r&&(!b||(!r.confirm&&b.confirm)||(r.confirm===b.confirm&&r.conf>b.conf)))b=r}return b}
 return {parse:parse,best:best,norm:N,F:F,sim:sim};
})();
;setTimeout(function(){if(!window.QURAN_PAGES){var s=document.createElement('script');s.src='data/quran.js';s.async=true;document.head.appendChild(s)}},2500);
