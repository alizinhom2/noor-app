/* Builds ALL alarm events (adhan, pre-adhan, reminders, adhkar notices) and sends them to native in one call. */
window.Reminders={
 load:function(){return Store.raw('reminders',[])},
 save:function(l){Store.save('reminders',l)}
};
/* تسجيلات حقيقية (حمد الدريهم) لكل مناسبة تنبيه - ملفات داخل التطبيق */
window.REM_CLIP={2:'audio/adhkar/523c46a7.mp3',3:'audio/adhkar/4d0c0607.mp3',4:'audio/adhkar/942f5e0d.mp3',6:'audio/adhkar/ebc7cf94.mp3',8:'audio/adhkar/ddffee61.mp3',9:'audio/adhkar/50ec063f.mp3',10:'audio/adhkar/3d1c7ce1.mp3',11:'audio/adhkar/9c0c1046.mp3',12:'audio/adhkar/e33bfaa1.mp3',14:'audio/adhkar/56b061fe.mp3',28:'audio/adhkar/c226826f.mp3',34:'audio/adhkar/f280f863.mp3',41:'audio/adhkar/45cef4d2.mp3',43:'audio/adhkar/780f1517.mp3',49:'audio/adhkar/d3533885.mp3',64:'audio/adhkar/90cb881e.mp3',67:'audio/adhkar/8cf85f1a.mp3',68:'audio/adhkar/8368539b.mp3',69:'audio/adhkar/4678e5bb.mp3',70:'audio/adhkar/88cec48b.mp3',84:'audio/adhkar/29511dfd.mp3',85:'audio/adhkar/957375a3.mp3',95:'audio/adhkar/3b9b5976.mp3',96:'audio/adhkar/bce8064.mp3',98:'audio/adhkar/8a43606b.mp3',107:'audio/adhkar/3e9b3c4f.mp3',129:'audio/adhkar/80cac32e.mp3',130:'audio/adhkar/5b326e1b.mp3'};
window.REM_CLIP_DEF='audio/adhkar/957375a3.mp3';
window.Alarms={
 mountDaily:function(box){var D=[['morning','أذكار الصباح','06:30'],['evening','أذكار المساء','17:30'],['wake','أذكار الاستيقاظ','05:00'],['sleep','أذكار النوم','22:30'],['istighfar','الاستغفار والتوبة','14:00'],['tasbih','التسبيح والتحميد','10:30'],['salawat','الصلاة على النبي ﷺ','20:00']],h='<h2>الأذكار اليومية</h2><div class="d" style="font-size:12px;color:var(--muted);line-height:1.8;margin-bottom:6px">في الوقت المحدد تُقرأ الأذكار بصوت مسجّل في الخلفية بدون فتح التطبيق، ويظهر زر «إيقاف» في الإشعار.</div>';
  D.forEach(function(d){h+='<div class="row"><div>'+d[1]+'</div><span style="flex:1"></span><button type="button" data-test="'+d[0]+'" data-nm="'+d[1]+'" style="font-size:11px;padding:5px 9px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--primary)">▶ تجربة</button><input type="time" data-dt="'+d[0]+'" value="'+(Settings.get(d[0]+'Time')||d[2])+'" style="width:112px"><label class="switch"><input type="checkbox" data-do="'+d[0]+'"'+(Settings.get(d[0]+'On')?' checked':'')+'><span></span></label></div>'});
  h+='<div class="row"><div>تشغيل صوتي تلقائي<div class="d">إيقافه يجعل التنبيه إشعارًا يفتح الأذكار للقراءة</div></div><label class="switch"><input type="checkbox" id="dBg"'+(Settings.get('adhkarBg')!==false?' checked':'')+'><span></span></label></div>';
  h+='<div class="row"><div>تذكير صوتي لقيام الليل<div class="d">آية مسجّلة بصوت القارئ</div></div><label class="switch"><input type="checkbox" id="qOn"'+(Settings.get('qiyamOn')?' checked':'')+'><span></span></label></div>';
  h+='<div class="row"><div>وقت القيام</div><select id="qMode" style="width:150px"><option value="auto"'+(Settings.get('qiyamMode')!=='fixed'?' selected':'')+'>بداية الثلث الأخير</option><option value="fixed"'+(Settings.get('qiyamMode')==='fixed'?' selected':'')+'>وقت أحدده</option></select></div>';
  h+='<div class="row" id="qTr" style="display:'+(Settings.get('qiyamMode')==='fixed'?'flex':'none')+'"><div>الوقت</div><input type="time" id="qTime" value="'+(Settings.get('qiyamTime')||'03:30')+'" style="width:120px"></div>';
  box.innerHTML=h;
  box.querySelector('#qOn').onchange=function(){Settings.set('qiyamOn',this.checked);Alarms.sync(true)};
  box.querySelector('#qMode').onchange=function(){Settings.set('qiyamMode',this.value);box.querySelector('#qTr').style.display=this.value==='fixed'?'flex':'none';Alarms.sync(true)};
  box.querySelector('#qTime').onchange=function(){if(this.value){Settings.set('qiyamTime',this.value);Alarms.sync(true)}};
  Array.prototype.forEach.call(box.querySelectorAll('[data-do]'),function(e){e.onchange=function(){Settings.set(this.getAttribute('data-do')+'On',this.checked);Alarms.sync(true)}});
  Array.prototype.forEach.call(box.querySelectorAll('[data-dt]'),function(e){e.onchange=function(){if(this.value){Settings.set(this.getAttribute('data-dt')+'Time',this.value);Alarms.sync(true)}}});
  box.querySelector('#dBg').onchange=function(){Settings.set('adhkarBg',this.checked);Alarms.sync(true)};
  Array.prototype.forEach.call(box.querySelectorAll('[data-test]'),function(b){b.onclick=function(){
   var k=this.getAttribute('data-test'),nm=this.getAttribute('data-nm');
   var clips=(window.ADHKAR_CLIPS2&&ADHKAR_CLIPS2[k])||(window.ADHKAR_CLIPS&&ADHKAR_CLIPS[k])||'';
   if(window.Native){Bridge.send('test_adhkar',{title:nm,text:'تشغيل تجريبي: '+nm,clips:clips});if(Native.toast)Native.toast('يُشغَّل الآن في الخلفية. للإيقاف: زر إيقاف في الإشعار')}
   else if(clips){try{var a=new Audio(clips.split('|')[0]);a.play()}catch(e){}}}})},
 autoDownloads:function(){var N=window.Native;if(!N||!N.queueDownloads||!window.MUEZZINS)return;var it=[],seen={},gm=Settings.get('muezzin');
  [gm].concat(PRAYER_KEYS.map(function(k){return pcfg(k[0]).muezzin})).forEach(function(m){if(m&&MUEZZINS[m]&&!seen[m]){seen[m]=1;if(!N.exists(mzRel(m))&&mzUrl(m))it.push({id:'m_'+m,url:mzUrl(m),rel:mzRel(m),label:'أذان '+MUEZZINS[m][0]})}});
  if(Settings.get('autoQuran')!==false){var rec=Settings.get('reciter')||7;for(var n=1;n<=114;n++){if(!N.exists(Quran.rel(rec,n))){var ri=recItem(rec,n);if(ri)it.push(ri)}}}
  if(it.length)N.queueDownloads(JSON.stringify(it),Settings.get('dlWifi')===true)},
 sync:function(force){
  var ev=[];try{ev=ev.concat(buildAlarmEvents())}catch(e){return ev}
  var now=Date.now(),R=Reminders.load();
  R.forEach(function(r){if(!r.on)return;
   for(var i=0;i<8;i++){var d=new Date();d.setDate(d.getDate()+i);var dow=d.getDay();
    if(r.repeat==='once'&&r.date!==Store.day(d))continue;
    if(r.repeat==='weekdays'&&(dow===5||dow===6))continue;
    if(r.repeat==='friday'&&dow!==5)continue;
    if(r.repeat==='monthu'&&dow!==1&&dow!==4)continue;
    var p=r.time.split(':'),at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+p[0],+p[1],0).getTime();
    if(at<=now)continue;var base=Math.floor(at/60000)*10;
    if(r.pre>0)ev.push({id:base+3,at:at-r.pre*60000,kind:'reminder',title:'تذكير: '+r.title,text:'تذكير، سوف '+r.title+' بعد '+r.pre+' دقيقة',file:''});
    ev.push({id:base+4,at:at,kind:'adhkar',title:r.title,text:r.duaText||r.title,file:'',vol:0.9,clips:(window.REM_CLIP&&REM_CLIP[+r.cid])||window.REM_CLIP_DEF});
   }});
  /* daily adhkar notices */
  ['morning','evening'].forEach(function(k,ix){if(!Settings.get(k+'On'))return;var t=(Settings.get(k+'Time')||(k==='morning'?'06:30':'17:30')).split(':');
   for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);var at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+t[0],+t[1],0).getTime();if(at<=now)continue;
    var bg=Settings.get('adhkarBg')!==false&&window.ADHKAR_CLIPS&&ADHKAR_CLIPS[k],nm=k==='morning'?'أذكار الصباح':'أذكار المساء';
    ev.push(bg?{id:Math.floor(at/60000)*10+5+ix,at:at,kind:'adhkar',title:nm,text:'تُقرأ الآن '+nm,file:'',vol:0.9,clips:ADHKAR_CLIPS[k]}:{id:Math.floor(at/60000)*10+5+ix,at:at,kind:'notify',title:nm,text:'حان وقت '+nm,file:'',page:'adhkar.html?k='+k+'&c='+1+'&auto=1'})}});
  if(Settings.get('qiyamOn')){for(var qi=0;qi<7;qi++){var qd=new Date();qd.setDate(qd.getDate()+qi);var qat=0;
    if(Settings.get('qiyamMode')==='fixed'){var qt=(Settings.get('qiyamTime')||'03:30').split(':');qat=new Date(qd.getFullYear(),qd.getMonth(),qd.getDate(),+qt[0],+qt[1],0).getTime()}
    else{try{var tm=computeTimes(qd),tn=computeTimes(new Date(qd.getFullYear(),qd.getMonth(),qd.getDate()+1));qat=tm.maghrib.getTime()+(tn.fajr.getTime()-tm.maghrib.getTime())*2/3}catch(e){qat=0}}
    if(!qat||qat<=now)continue;qat=Math.floor(qat/60000)*60000;
    ev.push({id:Math.floor(qat/60000)*10+7,at:qat,kind:'adhkar',title:'قيام الليل',text:'وَالَّذِينَ يَبِيتُونَ لِرَبِّهِمْ سُجَّدًا وَقِيَامًا. قم وصلِّ ولو ركعتين',file:'',vol:0.9,clips:'audio/qiyam/025064.mp3'})}}
  if(Settings.get('ramSuhoor')&&window.Ramadan){for(var ri=0;ri<7;ri++){var rd2=new Date();rd2.setDate(rd2.getDate()+ri);if(!Ramadan.is(rd2))continue;
    var mn=Settings.get('ramSuhoorMin')||45,fj=0;try{fj=computeTimes(rd2).fajr.getTime()}catch(e){}
    var sat=fj-mn*60000;if(!fj||sat<=now)continue;sat=Math.floor(sat/60000)*60000;
    ev.push({id:Math.floor(sat/60000)*10+8,at:sat,kind:'adhkar',title:'السحور',text:'قم للسحور، فإن في السحور بركة. بقي على أذان الفجر '+mn+' دقيقة',file:'',vol:0.9,clips:window.REM_CLIP_DEF})}}
  try{var dn=JSON.parse(localStorage.getItem('noor.devNew')||'[]');if(dn.length){dn.forEach(function(m,ix){ev.push({id:Math.floor(now/60000)*10+9+ix*100000,at:now+4000+ix*1500,kind:'notify',title:'رسالة من المطور: '+m.title,text:m.text||'',file:'',page:'messages.html?id='+encodeURIComponent(m.id)})});localStorage.removeItem('noor.devNew')}}catch(e){}
  [['wake','أذكار الاستيقاظ','05:00'],['sleep','أذكار النوم','22:30'],['istighfar','الاستغفار والتوبة','14:00'],['tasbih','التسبيح والتحميد','10:30'],['salawat','الصلاة على النبي','20:00']].forEach(function(x,ix){
   if(!Settings.get(x[0]+'On'))return;var t=(Settings.get(x[0]+'Time')||x[2]).split(':');
   for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);var at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+t[0],+t[1],0).getTime();if(at<=now)continue;
    var bg=Settings.get('adhkarBg')!==false&&window.ADHKAR_CLIPS2&&ADHKAR_CLIPS2[x[0]],bid=Math.floor(at/60000)*10+20+ix;
    ev.push(bg?{id:bid,at:at,kind:'adhkar',title:x[1],text:'تُقرأ الآن '+x[1],file:'',vol:0.9,clips:ADHKAR_CLIPS2[x[0]]}:{id:bid,at:at,kind:'notify',title:x[1],text:'حان وقت '+x[1],file:''})}});
  /* make ids unique */
  var seen={};ev.forEach(function(e){while(seen[e.id])e.id++;seen[e.id]=1});
  var js=JSON.stringify(ev),x=5381;for(var q=0;q<js.length;q++)x=((x*33)^js.charCodeAt(q))>>>0;
  var sig=x+':'+js.length+':'+Settings.get('persistOn'),lt=0,ls='';try{ls=localStorage.getItem('noor.alSig')||'';lt=+localStorage.getItem('noor.alTs')||0}catch(e){}
  if(!force&&ls===sig&&now-lt<6*3600*1000)return ev;
  try{localStorage.setItem('noor.alSig',sig);localStorage.setItem('noor.alTs',String(now))}catch(e){}
  Bridge.send('alarms',{events:ev});
  try{if(window.Native){if(Settings.get('persistOn')!==false&&Native.setPersistent)Native.setPersistent(JSON.stringify(buildPersistent()));else if(Native.hidePersistent)Native.hidePersistent();
   var dl=0;try{dl=+localStorage.getItem('noor.dlTs')||0}catch(e){}
   if(now-dl>30*60*1000){try{localStorage.setItem('noor.dlTs',String(now))}catch(e){}Alarms.autoDownloads()}}}catch(e){}
  return ev}
};

if(!window.Ramadan){
(function(){
function adj(){try{return parseInt(localStorage.getItem('noor.hijriAdj')||'0')||0}catch(e){return 0}}
var F;try{F=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'})}catch(e){F=null}
function hj(d){if(!F)return null;var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+adj(),12),o={};F.formatToParts(x).forEach(function(p){o[p.type]=parseInt(p.value)});return{d:o.day,m:o.month,y:o.year}}
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
window.Ramadan={
 hijri:hj,
 range:function(ref){
  ref=ref||new Date();var t=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate()),h=hj(t);if(!h)return null;
  var s=null,i;
  if(h.m===9){s=addDays(t,-(h.d-1))}
  else{for(i=0;i<400;i++){var d=addDays(t,i),k=hj(d);if(k.m===9&&k.d===1){s=d;break}}}
  if(!s)return null;
  var n=0;for(i=0;i<31;i++){var q=hj(addDays(s,i));if(q.m===9)n++;else break}
  return{start:s,days:n,end:addDays(s,n-1),year:hj(s).y}
 },
 is:function(d){var h=hj(d||new Date());return !!h&&h.m===9},
 inFew:function(days){var t=new Date(),r=Ramadan.range(t);if(!r)return false;return Ramadan.is(t)||(r.start-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5<=days},
 night:function(now){now=now||new Date();var r=Ramadan.range(now);if(!r)return 0;var t=new Date(now.getFullYear(),now.getMonth(),now.getDate()),k=Math.round((t-r.start)/864e5)+1,mg=null;try{mg=computeTimes(now).maghrib}catch(e){}
  if(mg&&now>=mg)k++;return k}
};
})();
}

window.ADHKAR_CLIPS2={"sleep":"audio/adhkar/523c46a7.mp3|audio/adhkar/2fd68c85.mp3|audio/adhkar/78337e21.mp3|audio/adhkar/1c344f27.mp3|audio/adhkar/228fa99b.mp3|audio/adhkar/6b171c16.mp3|audio/adhkar/3d16a63a.mp3|audio/adhkar/6426be80.mp3|audio/adhkar/6c972c77.mp3|audio/adhkar/80fd813b.mp3|audio/adhkar/f3f55dcb.mp3|audio/adhkar/fbaa2cfe.mp3|audio/adhkar/9afd0f6b.mp3","wake":"audio/adhkar/4d0c0607.mp3|audio/adhkar/9fd5dc91.mp3|audio/adhkar/598ae3c8.mp3|audio/adhkar/c503b1ed.mp3","istighfar":"audio/adhkar/80cac32e.mp3|audio/adhkar/b9a19cd0.mp3|audio/adhkar/f7e0348e.mp3|audio/adhkar/e10752a5.mp3|audio/adhkar/281f0f33.mp3|audio/adhkar/f5120510.mp3","tasbih":"audio/adhkar/5b326e1b.mp3|audio/adhkar/501fbef5.mp3|audio/adhkar/6b363eb6.mp3|audio/adhkar/4c0baa98.mp3|audio/adhkar/baeaa7f6.mp3|audio/adhkar/7b430ad9.mp3|audio/adhkar/de004a2f.mp3|audio/adhkar/9edc7bec.mp3|audio/adhkar/2e0a3aac.mp3|audio/adhkar/da9a06da.mp3|audio/adhkar/3470403.mp3|audio/adhkar/98cbec85.mp3","salawat":"audio/adhkar/3e9b3c4f.mp3|audio/adhkar/6f098e77.mp3|audio/adhkar/8078918c.mp3|audio/adhkar/4a0b9cf4.mp3|audio/adhkar/ee86ad2c.mp3","afterprayer":"audio/adhkar/79993f69.mp3|audio/adhkar/af4c95c8.mp3|audio/adhkar/7a306804.mp3|audio/adhkar/916a99fe.mp3|audio/adhkar/8eeb772b.mp3|audio/adhkar/5858973c.mp3|audio/adhkar/5b2e4a82.mp3|audio/adhkar/c23c483b.mp3"};
