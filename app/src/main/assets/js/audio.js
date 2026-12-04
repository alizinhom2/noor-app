
window.RECITERS={7:'مشاري العفاسي',2:'عبد الباسط عبد الصمد (مرتل)',1:'عبد الباسط عبد الصمد (مجوّد)',3:'عبد الرحمن السديس',10:'سعود الشريم',6:'محمود خليل الحصري',12:'الحصري (المعلّم)',9:'محمد صديق المنشاوي',4:'أبو بكر الشاطري',5:'هاني الرفاعي',97:'ياسر الدوسري',161:'خليفة الطنيجي',13:'سعد الغامدي',14:'فارس عباد',11:'عبد المحسن القاسم',43:'صلاح البدير',17:'سهل ياسين',18:'صلاح بوخاطر',19:'أحمد العجمي',44:'عزيز عليلي'};
window.NOWORDS={11:1,13:1,14:1,17:1,18:1,19:1,43:1,44:1};
window.recLabel=function(id){return RECITERS[id]+(NOWORDS[id]?' · بدون تظليل الكلمات':'')};
window.API='https://api.quran.com/api/v4/chapter_recitations/';

window.wordsOf=function(t){var out=[],re=/^[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u06DE\u06E9\u200c\u200d]+$/;t.split(/\s+/).forEach(function(w){if(!w)return;if(out.length&&re.test(w))out[out.length-1]+=' '+w;else out.push(w)});return out};
window.Player={
 nat:function(){return !!window.Native},
 a:null,
 play:function(src,speed,startMs,cb){
  var self=this;this.stop();speed=speed||1;
  if(this.nat()){var tries=0;if(Native.playFrom)Native.playFrom(src,speed,startMs||0);else Native.play(src,speed);(function w(){if(Native.duration()>0){if(!Native.playFrom&&startMs)Native.seekTo(startMs);cb&&cb()}else if(tries++<300)setTimeout(w,100);else window.onAudioError&&onAudioError()})();}
  else{var a=this.a=new Audio(src);a.playbackRate=speed;a.addEventListener('loadedmetadata',function(){if(startMs)a.currentTime=startMs/1000;a.play();cb&&cb()});a.onended=function(){window.onAudioEnd&&onAudioEnd()};a.onerror=function(){window.onAudioError&&onAudioError()};a.load()}
 },
 pos:function(){return this.nat()?Native.position():(this.a?this.a.currentTime*1000:0)},
 dur:function(){return this.nat()?Native.duration():(this.a?this.a.duration*1000:0)},
 playing:function(){return this.nat()?Native.isPlaying():!!(this.a&&!this.a.paused&&!this.a.ended)},
 pause:function(){this.nat()?Native.pause():this.a&&this.a.pause()},
 resume:function(){this.nat()?Native.resume():this.a&&this.a.play()},
 seek:function(ms){this.nat()?Native.seekTo(ms):this.a&&(this.a.currentTime=ms/1000)},
 stop:function(){this.nat()?Native.stopAudio():(this.a&&(this.a.pause(),this.a=null))},
 rate:function(r){if(this.a)this.a.playbackRate=r}
};

window.Quran={
 rel:function(rec,n){return 'quran/'+rec+'/'+n+'.mp3'},
 trel:function(rec,n){return 'timing/'+rec+'_'+n+'.json'},
 cache:{},

 timing:function(rec,n,cb,err){
  var k=rec+'_'+n,self=this;if(this.cache[k])return cb(this.cache[k]);
  function parse(d){var f=d.audio_file,T={url:f.audio_url,verses:{}};f.timestamps.forEach(function(t){T.verses[+t.verse_key.split(':')[1]]={from:t.timestamp_from,to:t.timestamp_to,segs:(t.segments||[]).filter(function(x){return x.length===3})}});self.cache[k]=T;return T}
  if(window.Native&&Native.exists(this.trel(rec,n))){try{return cb(parse(JSON.parse(Native.readText(this.trel(rec,n)))))}catch(e){}}
  fetch(API+rec+'/'+n+'?segments=true').then(function(r){return r.json()}).then(function(d){
    if(window.Native){window.__dl=window.__dl||{};}
    cb(parse(d));
    if(window.Native&&window.Native.saveText){}
  }).catch(function(e){err&&err(e)});
 },
 isDownloaded:function(rec,n){return !!(window.Native&&Native.exists(this.rel(rec,n)))},
 sourceFor:function(rec,n,T){return this.isDownloaded(rec,n)?this.rel(rec,n):T.url}
};

window.onDownload=function(id,p,st){(window.__dlcb||[]).forEach(function(f){f(id,p,st)})};
window.addDlListener=function(f){(window.__dlcb=window.__dlcb||[]).push(f)};
window.downloadSurah=function(rec,n){
 if(!window.Native){alert('التحميل يعمل داخل التطبيق فقط');return}
 Native.download('t_'+rec+'_'+n,API+rec+'/'+n+'?segments=true',Quran.trel(rec,n));
 Quran.timing(rec,n,function(T){Native.download('a_'+rec+'_'+n,T.url,Quran.rel(rec,n))});
};

window.MUEZZINS={imadi:['أحمد العمادي','Ahmed_al_Imadi_Adhan.mp3'],hamathani:['ماجد الهمذاني','Majed_al_Hamathani_Adhan.mp3'],afasy:['مشاري العفاسي (أذان الفجر)','Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3'],slimane:['مختار حاج سليمان','Mokhtar_Hadj_Slimane_Adhan.mp3'],qatami:['ناصر القطامي','Nasser_al_Qatami_Adhan.mp3']};
window.mzRel=function(id){return 'adhan/'+id+'.mp3'};
window.mzUrl=function(id){var c=CustomSrc.load().mz[id];if(c)return c.u||'';return 'https://archive.org/download/adhan.notifications/'+MUEZZINS[id][1]};

window.CustomSrc={
 load:function(){try{var d=JSON.parse(localStorage.getItem('islamic.custom'));if(d&&d.mz&&d.rec)return d}catch(e){}return{mz:{},rec:{}}},
 save:function(d){try{localStorage.setItem('islamic.custom',JSON.stringify(d))}catch(e){}},
 apply:function(){var d=this.load();Object.keys(d.mz).forEach(function(k){MUEZZINS[k]=[d.mz[k].n,'']});Object.keys(d.rec).forEach(function(k){RECITERS[k]=d.rec[k].n;NOWORDS[k]=1})},
 addMz:function(name,url){var d=this.load(),id='c'+Date.now().toString(36)+Math.floor(Math.random()*36).toString(36);d.mz[id]={n:name,u:url||''};this.save(d);MUEZZINS[id]=[name,''];return id},
 delMz:function(id){var d=this.load();delete d.mz[id];this.save(d);delete MUEZZINS[id];if(window.Native)Native.deleteFile(mzRel(id));if(window.Settings){if(Settings.get('muezzin')===id)Settings.set('muezzin','imadi');var all=Settings.get('pcfg')||{},ch=false;Object.keys(all).forEach(function(k){if(all[k]&&all[k].muezzin===id){all[k].muezzin='';ch=true}});if(ch)Settings.set('pcfg',all)}},
 addRec:function(id,name,base,list){var d=this.load();d.rec[id]={n:name,b:base||'',l:list||''};this.save(d);RECITERS[id]=name;NOWORDS[id]=1},
 delRec:function(id){var d=this.load();delete d.rec[id];this.save(d);delete RECITERS[id];delete NOWORDS[id];if(window.Native){for(var n=1;n<=114;n++)Native.deleteFile(Quran.rel(id,n))}if(window.Settings&&+Settings.get('reciter')===+id)Settings.set('reciter',7);if(window.Settings&&+Settings.get('ayahRec')===+id)Settings.set('ayahRec',7)},
 rec:function(id){return this.load().rec[id]},
 hasSurah:function(id,n){var c=this.rec(id);if(!c)return true;if(!c.b)return Quran.isDownloaded(id,n);if(!c.l)return true;return (','+c.l+',').indexOf(','+n+',')>=0},
 surahUrl:function(id,n){var c=this.rec(id);return c&&c.b?c.b+('00'+n).slice(-3)+'.mp3':''}
};
CustomSrc.apply();
(function(){
 var t0=Quran.timing;
 Quran.timing=function(rec,n,cb,err){
  if(+rec>=100000){var T={url:CustomSrc.surahUrl(rec,n),plain:true,verses:{1:{from:0,to:1e9,segs:[]}}};return cb(T)}
  return t0.call(Quran,rec,n,cb,err)};
 var d0=window.downloadSurah;
 window.downloadSurah=function(rec,n){
  if(+rec>=100000){if(!window.Native){alert('التحميل يعمل داخل التطبيق فقط');return}var u=CustomSrc.surahUrl(rec,n);if(!u){Native.toast('هذه السورة غير متوفرة لهذا القارئ');return}Native.download('a_'+rec+'_'+n,u,Quran.rel(rec,n));return}
  return d0(rec,n)};
 window.recItem=function(rec,n){
  if(+rec>=100000){var u=CustomSrc.surahUrl(rec,n);if(!u||!CustomSrc.hasSurah(rec,n))return null;return{id:'a_'+rec+'_'+n,url:u,rel:Quran.rel(rec,n),label:'سورة رقم '+n}}
  return{id:'a_'+rec+'_'+n,api:API+rec+'/'+n+'?segments=true',trel:Quran.trel(rec,n),url:'',rel:Quran.rel(rec,n),label:'سورة رقم '+n}};
})();
