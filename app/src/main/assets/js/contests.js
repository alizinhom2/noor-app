(function(){
var EPOCH=new Date(2026,0,3);
var AR='٠١٢٣٤٥٦٧٨٩',MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var THEMES=[
 {id:'complete',t:'أكمل الآية',d:'تظهر آية ينقصها كلمات، اختر الكلمات الصحيحة لإكمالها.',gen:'complete'},
 {id:'surah',t:'من أي سورة الآية؟',d:'آية من القرآن الكريم، حدّد السورة التي وردت فيها.',gen:'surah'},
 {id:'seera',t:'السيرة النبوية',d:'أسئلة عن حياة النبي ﷺ وصحابته الكرام.',hand:'seera'},
 {id:'next',t:'ما الآية التالية؟',d:'آية من القرآن، اختر الآية التي تليها مباشرة.',gen:'next'},
 {id:'anbiya',t:'قصص الأنبياء',d:'أسئلة عن الأنبياء والرسل عليهم السلام.',hand:'anbiya'},
 {id:'info',t:'معلومات عن السور',d:'عدد الآيات والترتيب والمكي والمدني.',gen:'info'},
 {id:'fiqh',t:'الفقه وأركان الإسلام والإيمان',d:'أسئلة في العبادات والأحكام الأساسية.',hand:'fiqh'},
 {id:'mix',t:'المسابقة المنوعة',d:'أسئلة متنوعة من كل المجالات.',gen:'mix'}
];
var LV=[[.9,'نجم نور','★★★★★'],[.75,'متميز','★★★★'],[.55,'مثابر','★★★'],[.3,'ملتزم','★★'],[0,'مبتدئ','★']];
function pad(n){return ('0'+n).slice(-2)}
function dstr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function mid(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function dayNo(d){return Math.round((mid(d)-EPOCH)/864e5)}
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function arn(n){return String(n).replace(/\d/g,function(x){return AR[x]})}
function adate(d){return arn(d.getDate())+' '+MON[d.getMonth()]+' '+arn(d.getFullYear())}
function pd(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function rd(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var TIPS=[
['قال ﷺ','«أحب الأعمال إلى الله أدومها وإن قلّ»'],
['قال ﷺ','«الكلمة الطيبة صدقة»'],
['قال ﷺ','«تبسمك في وجه أخيك صدقة»'],
['قال ﷺ','«من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة»'],
['قال ﷺ','«الدال على الخير كفاعله»'],
['قال ﷺ','«خيركم من تعلّم القرآن وعلّمه»'],
['قال ﷺ','«اتق الله حيثما كنت وأتبع السيئة الحسنة تمحها وخالق الناس بخلق حسن»'],
['قال ﷺ','«لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه»'],
['قال ﷺ','«إنما الأعمال بالنيات وإنما لكل امرئ ما نوى»'],
['قال ﷺ','«من قال سبحان الله وبحمده في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر»'],
['قال ﷺ','«الطهور شطر الإيمان»'],
['قال ﷺ','«ليس الشديد بالصرعة إنما الشديد الذي يملك نفسه عند الغضب»'],
['قال ﷺ','«من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت»'],
['قال ﷺ','«المسلم من سلم المسلمون من لسانه ويده»'],
['قال ﷺ','«ما نقصت صدقة من مال»'],
['قال تعالى','﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾'],
['قال تعالى','﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾'],
['قال تعالى','﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾'],
['قال تعالى','﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾'],
['قال تعالى','﴿وَاصْبِرْ وَمَا صَبْرُكَ إِلَّا بِاللَّهِ﴾'],
['قال تعالى','﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾'],
['قال تعالى','﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾'],
['قال تعالى','﴿وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ﴾'],
['قال تعالى','﴿حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ﴾'],
['قال تعالى','﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ﴾'],
['قال تعالى','﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾'],
['قال تعالى','﴿فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾'],
['قال تعالى','﴿وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ﴾'],
['قال تعالى','﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾'],
['قال تعالى','﴿وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ﴾']];
var DUAS=['اللهم تقبل منا إنك أنت السميع العليم','رب زدني علمًا','اللهم اجعل القرآن ربيع قلبي ونور صدري','رب اشرح لي صدري ويسر لي أمري','اللهم انفعنا بما علمتنا وعلمنا ما ينفعنا وزدنا علمًا','ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار','اللهم اهدنا فيمن هديت وعافنا فيمن عافيت','اللهم ثبت قلوبنا على دينك'];
function builtin(d){
 var w=Math.floor(dayNo(d)/7),th=THEMES[((w%THEMES.length)+THEMES.length)%THEMES.length],st=addDays(EPOCH,w*7);
 return{key:'w'+w+'_'+th.id,theme:th,title:th.t,desc:th.d,start:st,end:addDays(st,6),days:7,perDay:5,dua:DUAS[((w%DUAS.length)+DUAS.length)%DUAS.length],dev:false,w:w}
}
function devList(){return rd('noor.devContests',{contests:[]}).contests||[]}
function devActive(d){
 var t=mid(d),out=[];
 devList().forEach(function(c){try{var s=pd(c.start),e=pd(c.end);if(t>=s&&t<=e&&c.questions&&c.questions.length){var pdv=c.perDay||5;out.push({key:'d_'+c.id,theme:null,title:c.title||'مسابقة',desc:c.desc||'',start:s,end:e,days:Math.round((e-s)/864e5)+1,perDay:pdv,rounds:Math.ceil(c.questions.length/pdv),dua:c.dua||DUAS[0],dev:true,raw:c,replace:!!c.replaceBuiltin})}}catch(x){}});
 return out}
function hidden(){var h=rd('noor.devContests',{}).hideBuiltin||[];return h}
function active(d){
 d=d||new Date();var l=[],b=builtin(d),dv=devActive(d);
 var rep=dv.some(function(x){return x.replace})||hidden().indexOf(b.theme.id)>=0;
 if(!rep)l.push(b);
 dv.forEach(function(x){l.push(x)});
 l.forEach(function(c){c.rounds=c.rounds||c.days;c.dayIdx=Math.max(0,Math.round((mid(d)-c.start)/864e5))});
 return l}
function recAll(){return rd('noor.qz',{})}
function rec(c){var a=recAll();return a[c.key]||{rounds:{}}}
function saveRound(c,r,res){var a=recAll(),x=a[c.key]||{rounds:{}};x.meta={title:c.title,start:dstr(c.start),end:dstr(c.end),dua:c.dua,rounds:c.rounds,dev:c.dev};x.rounds[r]=res;a[c.key]=x;wr('noor.qz',a)}
function stats(c){var x=rec(c),k=Object.keys(x.rounds||{}),cr=0,tt=0,pt=0;k.forEach(function(r){var y=x.rounds[r];cr+=y.c;tt+=y.t;pt+=y.p});var pc=tt?cr/tt:0,lv=LV[LV.length-1];for(var i=0;i<LV.length;i++)if(pc>=LV[i][0]){lv=LV[i];break}
 return{played:k.length,correct:cr,total:tt,points:pt,pct:pc,level:lv[1],stars:lv[2]}}
function isRoundDone(c,r){return !!rec(c).rounds[r]}
function finished(c,d){var x=rec(c),n=Object.keys(x.rounds||{}).length;if(!n)return false;var rr=c.rounds||(x.meta&&x.meta.rounds)||c.days;if(n>=rr)return true;var e=c.end||(x.meta&&pd(x.meta.end));return mid(d||new Date())>e}
function history(now){now=now||new Date();var a=recAll(),out=[];Object.keys(a).forEach(function(k){var x=a[k];if(!x.meta)return;var c={key:k,title:x.meta.title,start:pd(x.meta.start),end:pd(x.meta.end),dua:x.meta.dua,rounds:x.meta.rounds,days:x.meta.rounds,dev:x.meta.dev};if(finished(c,now))out.push(c)});out.sort(function(p,q){return q.end-p.end});return out.slice(0,20)}
function dailyDone(d){var m=rd('noor.qzd',{});return m[dstr(d||new Date())]||null}
function dailySave(d,res){var m=rd('noor.qzd',{});m[dstr(d)]=res;wr('noor.qzd',m)}
function dailyStreak(){var m=rd('noor.qzd',{}),n=0,d=new Date();if(!m[dstr(d)])d=addDays(d,-1);while(m[dstr(d)]){n++;d=addDays(d,-1)}return n}
function dailyTotals(){var m=rd('noor.qzd',{}),c=0,t=0;Object.keys(m).forEach(function(k){t++;if(m[k].ok)c++});return{played:t,correct:c}}
function getName(){return (Settings.get('fullName')||'').trim()}
var URLC='https://raw.githubusercontent.com/alizinhom2/noor-updates/main/contests.json';
window.Contests={THEMES:THEMES,builtin:builtin,tip:function(d){d=d||new Date();return TIPS[((dayNo(d)%TIPS.length)+TIPS.length)%TIPS.length]},active:active,stats:stats,saveRound:saveRound,isRoundDone:isRoundDone,finished:finished,history:history,rec:rec,
 dailyDone:dailyDone,dailySave:dailySave,dailyStreak:dailyStreak,dailyTotals:dailyTotals,devList:devList,dayNo:dayNo,dstr:dstr,adate:adate,arn:arn,getName:getName,mid:mid,pd:pd,LV:LV,
 devChallenge:function(d){var l=rd('noor.devContests',{}).challenges||[],k=dstr(d);return l.filter(function(x){return x.date===k&&x.q&&x.o})[0]||null},
 find:function(key,now){var l=active(now||new Date());for(var i=0;i<l.length;i++)if(l[i].key===key)return l[i];return null},
 syncInfo:function(){return rd('noor.dcInfo',{})},
 sync:function(cb,force){
  var now=Date.now(),inf=rd('noor.dcInfo',{}),last=+inf.ts||0,gap=force?45000:300000;
  if(now-last<gap){cb&&cb();return}
  wr('noor.dcInfo',{ts:now,state:'pending',ok:inf.ok,status:inf.status,nc:inf.nc,nch:inf.nch,url:URLC});
  fetch(URLC+'?t='+now,{cache:'no-store'}).then(function(r){
   var st=r.status;if(!r.ok){var e=new Error('HTTP '+st);e.status=st;throw e}
   return r.text().then(function(txt){
    var d=JSON.parse(txt);
    if(!d||typeof d!=='object')throw new Error('bad json');
    wr('noor.devContests',{contests:d.contests||[],challenges:d.challenges||[],hideBuiltin:d.hideBuiltin||[]});
    wr('noor.dcInfo',{ts:Date.now(),ok:true,state:'done',status:st,nc:(d.contests||[]).length,nch:(d.challenges||[]).length,bytes:txt.length,url:URLC});
    cb&&cb()
   })
  }).catch(function(e){
   wr('noor.dcInfo',{ts:Date.now(),ok:false,state:'fail',status:(e&&e.status)||0,err:String((e&&e.message)||e),nc:inf.nc,nch:inf.nch,url:URLC});
   cb&&cb()
  })},
 checkNow:function(cb){
  var t0=Date.now();
  fetch(URLC+'?t='+Date.now(),{cache:'no-store'}).then(function(r){
   var st=r.status;if(!r.ok){var e=new Error('HTTP '+st);e.status=st;throw e}
   return r.text().then(function(txt){
    var d=JSON.parse(txt);
    if(!d||typeof d!=='object')throw new Error('bad json');
    wr('noor.devContests',{contests:d.contests||[],challenges:d.challenges||[],hideBuiltin:d.hideBuiltin||[]});
    var o={ok:true,status:st,nc:(d.contests||[]).length,nch:(d.challenges||[]).length,bytes:txt.length,ms:Date.now()-t0,url:URLC};
    wr('noor.dcInfo',{ts:Date.now(),state:'done',ok:true,status:st,nc:o.nc,nch:o.nch,bytes:o.bytes,url:URLC});
    cb&&cb(o)
   })
  }).catch(function(e){
   var o={ok:false,status:(e&&e.status)||0,err:String((e&&e.message)||e),ms:Date.now()-t0,url:URLC};
   wr('noor.dcInfo',{ts:Date.now(),state:'fail',ok:false,status:o.status,err:o.err,url:URLC});
   cb&&cb(o)
  })},
 ageMin:function(){var i=rd('noor.dcInfo',{});return i.ts?Math.max(0,Math.round((Date.now()-i.ts)/60000)):-1},
 setName:function(n){Settings.set('fullName',(n||'').trim())},
askName:function(force){
  if(document.getElementById('nameAsk'))return;
  if(!force&&getName())return;
  var o=document.createElement('div');o.id='nameAsk';o.style.cssText='position:fixed;inset:0;z-index:9995;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px';
  o.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:22px;padding:24px 20px;max-width:340px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.4)"><div style="font-size:20px;font-weight:700;color:var(--primary);margin-bottom:6px">أهلًا بك</div><div style="font-size:14px;color:var(--muted);line-height:1.8;margin-bottom:14px">اكتب اسمك الكامل ليظهر على صور التهنئة عند إتمام المسابقات والتحديات.</div><input id="nmIn" type="text" autocomplete="off" placeholder="الاسم الكامل" maxlength="40" style="width:100%;box-sizing:border-box;padding:13px;border-radius:14px;border:1px solid var(--line);background:var(--bg2);color:var(--ink);font:inherit;font-size:16px;text-align:center"><button id="nmOk" style="margin-top:14px;width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(145deg,var(--primary),var(--primary2));color:#fff;font:inherit;font-size:16px;font-weight:700">حفظ</button><button id="nmLater" style="margin-top:8px;border:0;background:none;color:var(--muted);font:inherit;font-size:13px">لاحقًا</button></div>';
  document.body.appendChild(o);
  var inp=document.getElementById('nmIn');inp.value=getName();
  function ok(){var v=inp.value.trim();if(v.length<2){inp.style.borderColor='#c0392b';return}Contests.setName(v);o.remove();if(window.onNameSaved)window.onNameSaved()}
  document.getElementById('nmOk').onclick=ok;document.getElementById('nmLater').onclick=function(){o.remove()};
  inp.addEventListener('keydown',function(e){if(e.key==='Enter')ok()})
 },

 image:function(c,cb){
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  var s=stats(c),nm=getName()||'صديق نور';
  function go(){
   var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0f6a50');g.addColorStop(.55,'#0a4a3b');g.addColorStop(1,'#062b20');x.fillStyle=g;x.fillRect(0,0,W,H);
   var r=x.createRadialGradient(W/2,300,20,W/2,300,620);r.addColorStop(0,'rgba(240,213,143,.35)');r.addColorStop(1,'rgba(240,213,143,0)');x.fillStyle=r;x.fillRect(0,0,W,H);
   x.strokeStyle='#e3c777';x.lineWidth=5;rr(x,34,34,W-68,H-68,38);x.stroke();x.lineWidth=2;x.globalAlpha=.5;rr(x,52,52,W-104,H-104,30);x.stroke();x.globalAlpha=1;
   for(var i=0;i<60;i++){x.fillStyle='rgba(240,213,143,'+(.15+Math.random()*.5)+')';x.beginPath();x.arc(60+Math.random()*(W-120),60+Math.random()*(H-120),1+Math.random()*2.5,0,7);x.fill()}
   x.textAlign='center';x.direction='rtl';x.textBaseline='alphabetic';
   if(window.__mos)x.drawImage(window.__mos,W/2-170,110,340,250);
   x.fillStyle='#fff8de';x.shadowColor='rgba(240,213,143,.9)';x.shadowBlur=22;x.font='800 120px ChangaN,Tajawal,sans-serif';x.fillText('مبروك',W/2,520);x.shadowBlur=0;
   x.fillStyle='#e3c777';x.font='700 40px Tajawal,sans-serif';x.fillText('بارك الله فيك وتقبّل منك',W/2,585);
   x.fillStyle='#fff';x.font='700 76px Tajawal,sans-serif';fit(x,nm,W-200,76,'700');x.fillText(nm,W/2,705);
   x.fillStyle='rgba(255,255,255,.85)';x.font='500 38px Tajawal,sans-serif';x.fillText('أتممت مسابقة',W/2,780);
   x.fillStyle='#f0d58f';x.font='800 62px ChangaN,Tajawal,sans-serif';fit(x,c.title,W-200,62,'800 ',true);x.fillText(c.title,W/2,860);
   x.fillStyle='rgba(255,255,255,.14)';rr(x,W/2-250,900,500,92,46);x.fill();x.strokeStyle='#e3c777';x.lineWidth=2;rr(x,W/2-250,900,500,92,46);x.stroke();
   x.fillStyle='#fff8de';x.font='700 44px Tajawal,sans-serif';x.fillText('المستوى: '+s.level,W/2,962);
   x.fillStyle='#e3c777';x.font='54px sans-serif';x.fillText(s.stars,W/2,1050);
   x.fillStyle='rgba(255,255,255,.85)';x.font='500 34px Tajawal,sans-serif';x.fillText(arn(s.points)+' نقطة  •  أجبت صوابًا على '+arn(s.correct)+' من '+arn(s.total)+' سؤالًا',W/2,1110);
   x.fillStyle='rgba(255,255,255,.7)';x.font='500 30px Tajawal,sans-serif';x.fillText('انتهت في '+adate(c.end),W/2,1152);
   x.fillStyle='#f0d58f';x.font='500 36px Tajawal,sans-serif';wrap(x,'«'+c.dua+'»',W/2,1205,W-220,46);
   x.fillStyle='rgba(255,255,255,.65)';x.font='700 30px Tajawal,sans-serif';x.fillText('تطبيق نور  •  رفيقك إلى الجنة',W/2,H-60);
   cb(cv)
  }
  function ready(){if(window.__mos)return go();var im=new Image();im.onload=function(){window.__mos=im;go()};im.onerror=go;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.MOSQUE_SVG||'')}
  if(document.fonts&&document.fonts.load){Promise.all([document.fonts.load('800 60px ChangaN'),document.fonts.load('700 40px Tajawal'),document.fonts.load('500 40px Tajawal')]).then(ready,ready)}else ready()
 },
 tableImage:function(o,cb){
  var W=1080,rh=58,top=330,H=top+80+o.rows.length*rh+150,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  function go(){
   var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f6a50');g.addColorStop(1,'#062b20');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.strokeStyle='#e3c777';x.lineWidth=4;rr(x,24,24,W-48,H-48,32);x.stroke();
   x.textAlign='center';x.direction='rtl';
   if(window.__mos)x.drawImage(window.__mos,W/2-90,50,180,132);
   x.fillStyle='#fff8de';x.font='800 56px ChangaN,Tajawal,sans-serif';x.fillText(o.title,W/2,235);
   x.fillStyle='#e3c777';x.font='500 30px Tajawal,sans-serif';x.fillText(o.sub||'',W/2,285);
   var n=o.heads.length,cw=(W-100)/n,y=top;
   x.fillStyle='rgba(227,199,119,.25)';rr(x,50,y,W-100,56,14);x.fill();x.fillStyle='#f0d58f';x.font='700 26px Tajawal,sans-serif';
   o.heads.forEach(function(h,i){x.fillText(h,W-50-cw*(i+.5),y+38)});
   y+=64;
   o.rows.forEach(function(r,ri){if(o.hl===ri){x.fillStyle='rgba(227,199,119,.22)';rr(x,50,y,W-100,rh-4,10);x.fill()}else if(ri%2){x.fillStyle='rgba(255,255,255,.05)';x.fillRect(50,y,W-100,rh-4)}
    x.fillStyle='#fff';x.font='500 27px Tajawal,sans-serif';r.forEach(function(c,i){x.fillText(c,W-50-cw*(i+.5),y+38)});y+=rh});
   x.fillStyle='rgba(255,255,255,.65)';x.font='700 28px Tajawal,sans-serif';x.fillText('تطبيق نور  •  رفيقك إلى الجنة',W/2,H-60);
   cb(cv)
  }
  function ready(){if(window.__mos)return go();var im=new Image();im.onload=function(){window.__mos=im;go()};im.onerror=go;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.MOSQUE_SVG||'')}
  if(document.fonts&&document.fonts.load){Promise.all([document.fonts.load('800 60px ChangaN'),document.fonts.load('700 40px Tajawal'),document.fonts.load('500 40px Tajawal')]).then(ready,ready)}else ready()
 },
 share:function(cv,name){
  var b64=cv.toDataURL('image/png').split(',')[1];
  if(window.Native&&Native.shareImage){var r=Native.shareImage(b64,name||'noor.png');if(r&&Native.toast)Native.toast(r);return}
  cv.toBlob(function(b){try{var f=new File([b],name||'noor.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]});return}}catch(e){}var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name||'noor.png';a.click()})
 }};
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function fit(x,t,mw,sz,wt,ch){var s=sz;while(s>26){x.font=(wt||'700')+' '+s+'px '+(ch?'ChangaN,':'')+'Tajawal,sans-serif';if(x.measureText(t).width<=mw)break;s-=3}}
function wrap(x,t,cx,y,mw,lh){var w=t.split(' '),l='',ls=[];w.forEach(function(k){var tt=l?l+' '+k:k;if(x.measureText(tt).width>mw&&l){ls.push(l);l=k}else l=tt});if(l)ls.push(l);ls.slice(0,3).forEach(function(s,i){x.fillText(s,cx,y+i*lh)})}
window.MOSQUE_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 176" width="340" height="250"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#e8c673"/><stop offset="1" stop-color="#b98d37"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c79b45"/><stop offset=".5" stop-color="#f6df9c"/><stop offset="1" stop-color="#c79b45"/></linearGradient><g id="m"><path d="M-7 150h14l-2-82h-10z" fill="url(#b)"/><rect x="-9" y="104" width="18" height="4" rx="1.5" fill="#d5ad5a"/><rect x="-9" y="68" width="18" height="5" rx="1.5" fill="#d5ad5a"/><path d="M-6.500 68h13c0-8-2-14-6.500-22c-4.500 8-6.500 14-6.500 22z" fill="url(#a)"/><path d="M0 46v-9" stroke="#d5ad5a" stroke-width="1.600"/><circle cx="0" cy="35" r="2.200" fill="#f6df9c"/><path d="M-2.500 126v-9a2.500 2.500 0 0 1 5 0v9z" fill="#0a4a3b"/><path d="M-2.500 92v-9a2.500 2.500 0 0 1 5 0v9z" fill="#0a4a3b"/></g></defs><g stroke="#8a6a24" stroke-width=".7"><use href="#m" x="26"/><use href="#m" x="214"/><path d="M50 150v-34a14 14 0 0 1 28 0v34z" fill="url(#a)"/><path d="M162 150v-34a14 14 0 0 1 28 0v34z" fill="url(#a)"/><rect x="84" y="108" width="72" height="42" fill="url(#b)"/><path d="M120 28C92 42 80 66 80 108h80C160 66 148 42 120 28z" fill="url(#a)"/><rect x="76" y="106" width="88" height="7" rx="2" fill="#d5ad5a"/><path d="M120 28v-12" stroke-width="1.600"/><path d="M120 6.500a7 7 0 1 0 5.500 11.200A5.600 5.600 0 1 1 120 6.500z" fill="#fff0b8"/><rect x="30" y="150" width="180" height="8" rx="2" fill="#d5ad5a"/><rect x="40" y="158" width="160" height="5" rx="2" fill="#b98d37"/></g><g fill="#0a4a3b" opacity=".88"><path d="M110 150v-22a10 10 0 0 1 20 0v22z"/><path d="M90 140v-14a5 5 0 0 1 10 0v14z"/><path d="M140 140v-14a5 5 0 0 1 10 0v14z"/><path d="M57 142v-14a5 5 0 0 1 10 0v14z"/><path d="M173 142v-14a5 5 0 0 1 10 0v14z"/></g></svg>';
})();
