(function(){
var N=window.Native,$=function(i){return document.getElementById(i)};
function say(m){if(N&&N.toast)N.toast(m);else alert(m)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nz(s){return String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0640\u06D6-\u06ED]/g,'').replace(/\u0670/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^a-z0-9\u0621-\u064A ]+/g,' ').replace(/\s+/g,' ').trim()}
function getJ(url,cb,err){
 fetch(url).then(function(r){if(!r.ok)throw 0;return r.json()}).then(cb).catch(function(){
  if(!N||!N.download){err&&err();return}
  var rel='tmp/q_'+Date.now()+'.json',id='j_'+rel;
  Net.pending[id]=function(p,st){if(st==='done'){delete Net.pending[id];try{cb(JSON.parse(N.readText(rel)))}catch(e){err&&err()}N.deleteFile(rel)}if(st==='error'){delete Net.pending[id];err&&err()}};
  N.download(id,url,rel)})}
var pk={};
window.onPicked=function(token,json){var a=[];try{a=JSON.parse(json)}catch(e){}var f=pk[token];delete pk[token];if(f)f(a)};
function pick(multi,f){if(!N||!N.pickAudio){say('يعمل داخل التطبيق فقط');return}var t='p'+Date.now();pk[t]=f;N.pickAudio(t,!!multi)}
function cn(x){return nz(x).replace(/ال/g,'').replace(/ /g,'')}
function toks(q){var t=nz(q).split(' ').map(function(w){return w.replace(/ال/g,'')}).filter(function(w){return w.length>1});return t}
function score(q,txt){var t=toks(q),c=cn(txt),n=0;t.forEach(function(w){if(c.indexOf(w)>=0)n++});return t.length?n/t.length:1}
function base(n){return String(n||'').replace(/\.[A-Za-z0-9]{2,4}$/,'')}

var MQ=null;
function loadMQ(cb){if(MQ)return cb(MQ);var out={},n=0;
 function fin(){if(++n<2)return;var L=[];if(out.ar)out.ar.reciters.forEach(function(r){var en=out.en?out.en.reciters.filter(function(x){return x.id===r.id})[0]:null;L.push({id:r.id,name:r.name,en:en?en.name:'',moshaf:r.moshaf})});if(!L.length){cb(null);return}MQ=L;cb(L)}
 getJ('https://www.mp3quran.net/api/v3/reciters?language=ar',function(d){out.ar=d;fin()},function(){fin()});
 getJ('https://www.mp3quran.net/api/v3/reciters?language=eng',function(d){out.en=d;fin()},function(){fin()})}

function drawCustom(){
 var d=CustomSrc.load(),h='';
 Object.keys(d.mz).forEach(function(k){h+='<div class="dl"><div class="nm">'+esc(d.mz[k].n)+'<div class="st">مؤذن مضاف</div></div><button class="ib" data-fx="mz:'+k+'">×</button></div>'});
 Object.keys(d.rec).forEach(function(k){h+='<div class="dl"><div class="nm">'+esc(d.rec[k].n)+'<div class="st">'+(d.rec[k].b?'قارئ مضاف (من الإنترنت)':'قارئ مضاف (من ملفاتك)')+'</div></div><button class="ib" data-fx="rc:'+k+'">×</button></div>'});
 $('cust').innerHTML=h||'<div class="st" style="color:var(--muted);font-size:13px">لا يوجد شيء مضاف بعد</div>'}
function refreshAll(){if(window.drawMz)drawMz();if(window.refreshRec)refreshRec();drawCustom()}

var curItem=null,files=[];
function mzSearch(){var q=$('mzq').value.trim();if(!q){say('اكتب اسم المؤذن');return}
 $('mzr').innerHTML='<div class="st">جاري البحث...</div>';
 var t=q.replace(/["()]/g,' ');
 var url='https://archive.org/advancedsearch.php?q='+encodeURIComponent('(title:('+t+') OR creator:('+t+')) AND title:(adhan OR azan OR athan OR adzan OR أذان OR اذان OR آذان) AND mediatype:audio')+'&fl[]=identifier&fl[]=title&sort[]='+encodeURIComponent('downloads desc')+'&rows=25&output=json';
 getJ(url,function(d){var L=(d.response&&d.response.docs)||[];L=L.map(function(x){return {x:x,s:score(q,(x.title||'')+' '+(x.creator||''))}}).sort(function(a,b){return b.s-a.s});var top=L.length&&L[0].s>=1;L=L.filter(function(o){return top?o.s>=1:o.s>0||!toks(q).length}).map(function(o){return o.x});if(!L.length){$('mzr').innerHTML='<div class="st">لا نتائج. جرب اسمًا آخر أو بالإنجليزي</div>';return}
  $('mzr').innerHTML=L.map(function(x,i){return '<div class="dl"><div class="nm">'+esc(x.title||x.identifier)+'</div><button class="ib" data-mi="'+esc(x.identifier)+'" data-t="'+esc(x.title||x.identifier)+'">‹</button></div>'}).join('')},
  function(){$('mzr').innerHTML='<div class="st">تعذر الاتصال. تحقق من الإنترنت</div>'})}
function openItem(id,title){curItem={id:id,title:title};$('mzr').innerHTML='<div class="st">جاري تحميل القائمة...</div>';
 getJ('https://archive.org/metadata/'+encodeURIComponent(id),function(d){
  files=(d.files||[]).filter(function(f){return /\.mp3$/i.test(f.name)&&(+f.size||0)>20000&&(+f.size||0)<25000000}).slice(0,300);
  drawFiles('')},function(){$('mzr').innerHTML='<div class="st">تعذر تحميل القائمة</div>'})}
function drawFiles(flt){var f=nz(flt),h='<div class="dl"><div class="nm"><b>'+esc(curItem.title)+'</b></div><button class="ib" data-mback="1">›</button></div><input type="text" id="mff" placeholder="فلترة بالاسم" value="'+esc(flt)+'" style="margin:8px 0">';
 var n=0;files.forEach(function(x,i){var nm=x.title||base(x.name);if(f&&nz(nm+' '+x.name).indexOf(f)<0)return;n++;h+='<div class="dl"><div class="nm" style="word-break:break-all">'+esc(nm)+'<div class="st">'+(Math.round((+x.size||0)/1024))+' ك.ب</div></div><button class="ib" data-mp="'+i+'">▶</button><button class="ib ok" data-ma="'+i+'">+</button></div>'});
 if(!n)h+='<div class="st">لا ملفات مطابقة</div>';
 $('mzr').innerHTML=h;var inp=$('mff');inp.oninput=function(){var v=this.value;drawFiles(v);var e=$('mff');e.focus();try{e.setSelectionRange(v.length,v.length)}catch(x){}}}
function furl(x){return 'https://archive.org/download/'+encodeURIComponent(curItem.id)+'/'+x.name.split('/').map(encodeURIComponent).join('/')}

function rcSearch(){var q=nz($('rcq').value);$('rcr').innerHTML='<div class="st">جاري التحميل...</div>';
 loadMQ(function(L){if(!L){$('rcr').innerHTML='<div class="st">تعذر الاتصال. تحقق من الإنترنت</div>';return}
  var rq=$('rcq').value,R=L.map(function(r){return {r:r,s:score(rq,r.name+' '+r.en)}}).filter(function(x){return !rq.trim()||x.s>=1}).map(function(x){return x.r}).slice(0,40);
  if(!R.length&&rq.trim()){R=L.map(function(r){return {r:r,s:score(rq,r.name+' '+r.en)}}).filter(function(x){return x.s>=0.5}).sort(function(a,b){return b.s-a.s}).slice(0,12).map(function(x){return x.r})}
  if(!R.length){$('rcr').innerHTML='<div class="st">لا نتائج</div>';return}
  var h='';R.forEach(function(r){r.moshaf.forEach(function(m){h+='<div class="dl"><div class="nm">'+esc(r.name)+'<div class="st">'+esc(m.name)+' · '+ar(m.surah_total)+' سورة</div></div><button class="ib ok" data-ra="'+r.id+':'+m.id+'">+</button></div>'})});
  $('rcr').innerHTML=h})}
function addRc(rid,mid){var r=MQ.filter(function(x){return x.id==rid})[0],m=r&&r.moshaf.filter(function(x){return x.id==mid})[0];if(!m)return;
 var id=100000+m.id,nm=r.name+(r.moshaf.length>1?' ('+m.name+')':'');
 CustomSrc.addRec(id,nm,m.server,m.surah_list);refreshAll();say('تمت إضافة '+nm);
 try{Settings.set('reciter',id);if(window.refreshRec)refreshRec()}catch(e){}}

function guessSurah(nm){var m=String(nm).match(/(\d{1,3})/);if(m&&+m[1]>=1&&+m[1]<=114)return +m[1];var z=nz(base(nm));for(var i=0;i<114;i++){var s=nz(SURAHS[i][0]).replace(/^ال/,'');if(s.length>2&&z.indexOf(s)>=0)return i+1}return 0}
function addMzFile(){pick(false,function(a){if(!a.length){return}var f=a[0],nm=$('mznm').value.trim()||base(f.name);
 var id=CustomSrc.addMz(nm,'');if(N.moveFile(f.rel,mzRel(id))){say('تمت إضافة '+nm);$('mznm').value=''}else{CustomSrc.delMz(id);say('تعذر نسخ الملف')}refreshAll()})}
var man=null;
function addRcFiles(){pick(true,function(a){if(!a.length)return;man=a;var h='<div class="st">اختر السورة لكل ملف (تم التخمين من الاسم)</div>';
 a.forEach(function(f,i){var g=guessSurah(f.name),o='<option value="0">تجاهل</option>';for(var s=1;s<=114;s++)o+='<option value="'+s+'"'+(s===g?' selected':'')+'>'+ar(s)+'. '+esc(SURAHS[s-1][0])+'</option>';h+='<div class="dl"><div class="nm" style="word-break:break-all;font-size:13px">'+esc(f.name)+'</div><select data-mf="'+i+'" style="width:46%">'+o+'</select></div>'});
 h+='<p><button class="btn" id="rcsave">حفظ القارئ</button></p>';$('rcm').innerHTML=h;$('rcsave').onclick=saveRcFiles})}
function saveRcFiles(){var nm=$('rcnm').value.trim();if(!nm){say('اكتب اسم القارئ أولاً');return}
 var id=200000+Math.floor(Math.random()*700000),cnt=0,used={};
 var sel=document.querySelectorAll('[data-mf]');
 for(var i=0;i<sel.length;i++){var s=+sel[i].value,f=man[+sel[i].dataset.mf];if(!s||used[s])continue;if(N.moveFile(f.rel,Quran.rel(id,s))){used[s]=1;cnt++}}
 man.forEach(function(f){N.deleteFile(f.rel)});
 if(!cnt){say('لم يتم حفظ أي سورة');return}
 CustomSrc.addRec(id,nm,'','');man=null;$('rcm').innerHTML='';$('rcnm').value='';refreshAll();say('تم حفظ '+ar(cnt)+' سورة')}

document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.id==='mzgo')mzSearch();
 if(b.id==='rcgo')rcSearch();
 if(b.id==='mzfile')addMzFile();
 if(b.id==='rcfile')addRcFiles();
 if(b.dataset.mi)openItem(b.dataset.mi,b.dataset.t);
 if(b.dataset.mback)mzSearch();
 if(b.dataset.mp!==undefined){var x=files[+b.dataset.mp];if(window.Player)Player.play(furl(x),1,0)}
 if(b.dataset.ma!==undefined){if(!N){say('يعمل داخل التطبيق فقط');return}var x=files[+b.dataset.ma],nm=$('mznm').value.trim()||x.title||base(x.name),u=furl(x);
  var id=CustomSrc.addMz(nm,u);N.download('m_'+id,u,mzRel(id));say('بدأ تحميل '+nm);refreshAll()}
 if(b.dataset.ra){var p=b.dataset.ra.split(':');addRc(p[0],p[1])}
 if(b.dataset.fx){var q=b.dataset.fx.split(':');if(q[0]==='mz')CustomSrc.delMz(q[1]);else CustomSrc.delRec(q[1]);refreshAll();if(window.drawSr)drawSr()}
});
$('mzq').addEventListener('keydown',function(e){if(e.key==='Enter')mzSearch()});
$('rcq').addEventListener('keydown',function(e){if(e.key==='Enter')rcSearch()});
drawCustom();
})();
