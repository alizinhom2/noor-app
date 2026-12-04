window.ADHKAR_CLIPS={"morning":"audio/adhkar/a0c3c035.mp3|audio/adhkar/68298cbb.mp3|audio/adhkar/d7e4f14c.mp3|audio/adhkar/16e17c62.mp3|audio/adhkar/9bd71f0e.mp3|audio/adhkar/72a96632.mp3|audio/adhkar/325e39dd.mp3|audio/adhkar/e60f50f4.mp3|audio/adhkar/e96db50d.mp3|audio/adhkar/f8ff7cc.mp3|audio/adhkar/26c0f109.mp3|audio/adhkar/b3b76e03.mp3|audio/adhkar/1022dd8f.mp3|audio/adhkar/1d7ff3a3.mp3|audio/adhkar/dd9c52a1.mp3|audio/adhkar/be2f6c75.mp3|audio/adhkar/e83f21ef.mp3|audio/adhkar/b4bfb347.mp3|audio/adhkar/b73a4295.mp3|audio/adhkar/6beb8521.mp3|audio/adhkar/b80232fd.mp3|audio/adhkar/3a8063f8.mp3|audio/adhkar/eeeb0241.mp3|audio/adhkar/d04ed8e1.mp3","evening":"audio/adhkar/a0c3c035.mp3|audio/adhkar/68298cbb.mp3|audio/adhkar/d7e4f14c.mp3|audio/adhkar/16e17c62.mp3|audio/adhkar/9bd71f0e.mp3|audio/adhkar/72a96632.mp3|audio/adhkar/325e39dd.mp3|audio/adhkar/e60f50f4.mp3|audio/adhkar/e96db50d.mp3|audio/adhkar/f8ff7cc.mp3|audio/adhkar/26c0f109.mp3|audio/adhkar/b3b76e03.mp3|audio/adhkar/1022dd8f.mp3|audio/adhkar/1d7ff3a3.mp3|audio/adhkar/dd9c52a1.mp3|audio/adhkar/be2f6c75.mp3|audio/adhkar/e83f21ef.mp3|audio/adhkar/b4bfb347.mp3|audio/adhkar/b73a4295.mp3|audio/adhkar/6beb8521.mp3|audio/adhkar/b80232fd.mp3|audio/adhkar/3a8063f8.mp3|audio/adhkar/eeeb0241.mp3|audio/adhkar/d04ed8e1.mp3","afterprayer":"audio/adhkar/79993f69.mp3|audio/adhkar/af4c95c8.mp3|audio/adhkar/7a306804.mp3|audio/adhkar/916a99fe.mp3|audio/adhkar/8eeb772b.mp3|audio/adhkar/5858973c.mp3|audio/adhkar/5b2e4a82.mp3|audio/adhkar/c23c483b.mp3"};
/* Prayer times via adhan-js (MIT), fully offline. */
window.CITIES={cairo:['القاهرة',30.0444,31.2357],alex:['الإسكندرية',31.2001,29.9187],giza:['الجيزة',30.0131,31.2089],mansoura:['المنصورة',31.0364,31.3807],damietta:['دمياط',31.4165,31.8133],portsaid:['بورسعيد',31.2653,32.3019],ismailia:['الإسماعيلية',30.5965,32.2715],zagazig:['الزقازيق',30.5877,31.502],banha:['بنها',30.4659,31.1848],shebin:['شبين الكوم',30.5594,31.0119],kafr:['كفر الشيخ',31.1107,30.9388],damanhur:['دمنهور',31.0341,30.4682],fayoum:['الفيوم',29.3084,30.8428],benisuef:['بني سويف',29.0661,31.0994],minya:['المنيا',28.1099,30.7503],asyut:['أسيوط',27.1809,31.1837],sohag:['سوهاج',26.5569,31.6948],qena:['قنا',26.1551,32.7160],hurghada:['الغردقة',27.2579,33.8116],sharm:['شرم الشيخ',27.9158,34.3300],matruh:['مرسى مطروح',31.3543,27.2373],arish:['العريش',31.1316,33.7984],tanta:['طنطا',30.7865,31.0004],suez:['السويس',29.9668,32.5498],luxor:['الأقصر',25.6872,32.6396],aswan:['أسوان',24.0889,32.8998],makkah:['مكة المكرمة',21.3891,39.8579],madinah:['المدينة المنورة',24.5247,39.5692],riyadh:['الرياض',24.7136,46.6753],dubai:['دبي',25.2048,55.2708],amman:['عمّان',31.9454,35.9284],custom:['موقعي (GPS)',0,0]};
window.METHODS={Egyptian:'الهيئة المصرية العامة للمساحة',MuslimWorldLeague:'رابطة العالم الإسلامي',UmmAlQura:'أم القرى (مكة)',Karachi:'جامعة العلوم الإسلامية كراتشي',NorthAmerica:'أمريكا الشمالية (ISNA)',Dubai:'دبي',Qatar:'قطر',Kuwait:'الكويت',Singapore:'سنغافورة',Turkey:'تركيا (ديانت)',Tehran:'طهران'};
window.PRAYERS=[['fajr','الفجر','moon'],['sunrise','الشروق','sunrise'],['dhuhr','الظهر','sun'],['asr','العصر','suncloud'],['maghrib','المغرب','sunset'],['isha','العشاء','night']];
window.__ctc={};
window.computeTimes=function(date){
 var ck=date.getFullYear()+'-'+date.getMonth()+'-'+date.getDate()+'|'+Settings.get('lat')+'|'+Settings.get('lon')+'|'+Settings.get('method')+'|'+Settings.get('madhab')+'|'+JSON.stringify(Settings.get('fix')||{});
 var h=__ctc[ck];
 if(!h){var n=0;for(var q in __ctc)n++;if(n>40)__ctc={};h=__ctc[ck]=computeTimes0(date)}
 return {fajr:h.fajr,sunrise:h.sunrise,dhuhr:h.dhuhr,asr:h.asr,maghrib:h.maghrib,isha:h.isha}};
window.computeTimes0=function(date){
 var c=new adhan.Coordinates(Settings.get('lat'),Settings.get('lon'));
 var p=adhan.CalculationMethod[Settings.get('method')]();
 p.madhab=Settings.get('madhab')==='Hanafi'?adhan.Madhab.Hanafi:adhan.Madhab.Shafi;
 if(Settings.get('method')==='Egyptian'&&p.methodAdjustments){p.methodAdjustments.dhuhr=0;if(p.madhab!==adhan.Madhab.Hanafi)p.methodAdjustments.asr=1}
 var fix=Settings.get('fix')||{};
 p.adjustments=p.adjustments||{};
 ['fajr','dhuhr','asr','maghrib','isha'].forEach(function(k){p.adjustments[k]=(fix[k]||0)});
 var t=new adhan.PrayerTimes(c,date,p);
 return {fajr:t.fajr,sunrise:t.sunrise,dhuhr:t.dhuhr,asr:t.asr,maghrib:t.maghrib,isha:t.isha};
};
window.fmtTime=function(d){var h=d.getHours(),m=d.getMinutes(),ap=h>=12?'م':'ص';h=h%12||12;return ar(h)+':'+ar(('0'+m).slice(-2))+' '+ap};
window.nextPrayer=function(now){
 var t=computeTimes(now),i,order=['fajr','dhuhr','asr','maghrib','isha'];
 for(i=0;i<order.length;i++){if(t[order[i]]>now)return {key:order[i],time:t[order[i]],times:t}}
 var tm=new Date(now.getTime()+864e5);var t2=computeTimes(tm);return {key:'fajr',time:t2.fajr,times:t,tomorrow:true};
};
window.hijriDate=function(d){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return ''}};
window.gregDate=function(d){try{return new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(d)}catch(e){return d.toDateString()}};

/* events for native alarms: next 3 days of adhan + pre-adhan. id is stable per time+kind. */
window.PRAYER_KEYS=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
window.pcfg=function(k){var all=Settings.get('pcfg')||{},c=all[k]||{};return{adhan:c.adhan!==undefined?c.adhan:Settings.get('adhanOn')!==false,muezzin:c.muezzin||'',pre:c.pre!==undefined?c.pre:(Settings.get('preMin')||0),vol:c.vol!==undefined?c.vol:100,post:!!c.post,mode:c.mode||'sound',ann:c.ann!==false,dua:c.dua!==false,iq:c.iq!==false,iqGap:Math.max(5,Math.min(60,parseInt(c.iqGap)||10))}};
window.SEQ_CLIPS=[['ann_fajr','إعلان أذان الفجر','أذان الفجر'],['ann_dhuhr','إعلان أذان الظهر','أذان الظهر'],['ann_asr','إعلان أذان العصر','أذان العصر'],['ann_maghrib','إعلان أذان المغرب','أذان المغرب'],['ann_isha','إعلان أذان العشاء','أذان العشاء'],['dua','دعاء بعد الأذان','اللهم رب هذه الدعوة التامة...'],['iqama','قد قامت الصلاة','قد قامت الصلاة، قد قامت الصلاة']];
window.seqHave=function(n){try{return !!(window.Native&&(Native.seqHas?Native.seqHas(n):(Native.exists&&Native.exists('seq/'+n+'.mp3'))))}catch(e){return false}};
window.buildAlarmEvents=function(){
 var ev=[],gm=Settings.get('muezzin');
 for(var i=0;i<6;i++){var t=computeTimes(new Date(Date.now()+i*864e5));
  PRAYER_KEYS.forEach(function(pk){var k=pk[0],nm=pk[1],c=pcfg(k),at=t[k].getTime(),base=Math.floor(at/60000)*10,mz=c.muezzin||gm;
   var snd=c.adhan&&c.mode==='sound';
   if(c.adhan)ev.push({id:base+1,at:at,kind:'adhan',title:'حان وقت صلاة '+nm,text:'حان الآن موعد أذان '+nm,file:'adhan/'+mz+'.mp3',vol:c.vol/100,mode:c.mode,pk:k,ann:snd&&c.ann&&seqHave('ann_'+k),dua:snd&&c.dua&&seqHave('dua')});
   if(snd&&c.iq&&seqHave('iqama'))ev.push({id:base+8,at:at+c.iqGap*60000,kind:'iqama',title:'قد قامت الصلاة',text:'قد قامت الصلاة: '+nm,file:'',vol:c.vol/100,pk:k});
   if(c.pre>0)ev.push({id:base+2,at:at-c.pre*60000,kind:'pre',title:'اقتربت صلاة '+nm,text:'باقي '+c.pre+' دقيقة على أذان '+nm,file:'',vol:c.vol/100,preKey:k,preMin:c.pre});
   if(c.post){var bgp=Settings.get('adhkarBg')!==false&&window.ADHKAR_CLIPS&&ADHKAR_CLIPS.afterprayer;ev.push(bgp?{id:base+7,at:at+25*60000,kind:'adhkar',title:'أذكار بعد صلاة '+nm,text:'تُقرأ الآن أذكار بعد الصلاة',file:'',vol:0.9,clips:ADHKAR_CLIPS.afterprayer}:{id:base+7,at:at+25*60000,kind:'notify',title:'أذكار بعد الصلاة',text:'حان وقت أذكار بعد صلاة '+nm,file:'',page:'adhkar.html?k=afterprayer&c=27&auto=1'})}})}
 return ev};
window.buildPersistent=function(){
 var names=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']],days=[];
 for(var i=0;i<4;i++){var d=new Date(Date.now()+i*864e5),t=computeTimes(d);
  days.push({k:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),t:names.map(function(n){return [n[1],fmtTime(t[n[0]]),t[n[0]].getTime()]})})}
 return {days:days}};
