
var $=function(i){return document.getElementById(i)};
var COLS={bukhari:['صحيح البخاري','ara-bukhari'],muslim:['صحيح مسلم','ara-muslim'],abudawud:['سنن أبي داود','ara-abudawud'],tirmidhi:['جامع الترمذي','ara-tirmidhi'],nasai:['سنن النسائي','ara-nasai'],ibnmajah:['سنن ابن ماجه','ara-ibnmajah'],malik:['موطأ مالك','ara-malik'],nawawi:['الأربعون النووية','ara-nawawi'],qudsi:['الأحاديث القدسية (٤٠)','ara-qudsi'],dehlawi:['الأربعون الدهلوية','ara-dehlawi']};
var BASE='https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
function norm(s){return s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
var FAV=Store.raw('hadith_fav',{});
function favKey(b,n){return b+':'+n}
var ALL=[],VIEW=[],SHOWN=0,B=null;
function home(){
 $('ttl').textContent=window.FIXED?'الحديث القدسي':'الأحاديث النبوية';$('back').style.display='none';
 var keys=window.FIXED?['qudsi']:Object.keys(COLS).filter(function(k){return k!=='qudsi'});
 var h='<div class="card" id="daily"><h2>حديث اليوم</h2><div class="htx" id="dtx">جاري التحميل...</div></div>';
 h+=keys.map(function(k){return '<a class="cat" href="'+(k==='qudsi'?'hadith-qudsi.html?b=qudsi':'hadith.html?b='+k)+'"><span class="nm">'+COLS[k][0]+'<div class="sb">'+(Net.isCached(COLS[k][1]+'.min.json')||Net.isCached('hadith/'+COLS[k][1]+'.min.json')?'محمّل':'يتم التحميل عند الفتح')+'</div></span></a>'}).join('');
 var fc=Object.keys(FAV).length;h+='<a class="cat" href="?b=fav"><span class="nm">المفضلة<div class="sb">'+ar(fc)+' حديث</div></span></a>';
 $('main').innerHTML=h;
 var d=new Date(),idx=Math.floor(d/864e5);
 Net.getJSON(BASE+'ara-nawawi.min.json','hadith/ara-nawawi.min.json').then(function(j){var hs=j.hadiths;var x=hs[idx%hs.length];$('dtx').innerHTML=x.text+'<div class="meta">الأربعون النووية · حديث '+ar(x.hadithnumber)+'</div>'}).catch(function(){$('dtx').textContent='تعذر التحميل، تحقق من الاتصال'});
}
function card(h,b){var k=favKey(b,h.hadithnumber),g=(h.grades||[]).map(function(x){return x.grade}).filter(Boolean)[0];
 return '<div class="hd" data-say-root><div class="meta"><b>'+(COLS[b]?COLS[b][0]:b)+' · '+ar(h.hadithnumber)+'</b>'+(g?' · '+g:'')+'</div><div class="htx spk-text">'+h.text+'</div><div class="acts"><button class="ib" data-speak data-ic="sound"></button><button data-c="'+h.hadithnumber+'" class="ib" data-ic="check"></button><button data-s="'+h.hadithnumber+'" class="ib" data-ic="share"></button><button data-f="'+h.hadithnumber+'" class="ib'+(FAV[k]?' on':'')+'" data-ic="star"></button></div></div>'}
function showMore(){var end=Math.min(VIEW.length,SHOWN+40),h='';for(var i=SHOWN;i<end;i++)h+=card(VIEW[i],B);SHOWN=end;$('lst').insertAdjacentHTML('beforeend',h);paintIcons();$('more').style.display=SHOWN<VIEW.length?'block':'none';$('cnt').textContent=ar(VIEW.length)+' حديث'}
function openCol(b){
 B=b;$('ttl').textContent=b==='fav'?'المفضلة':COLS[b][0];$('back').style.display='grid';$('back').href=window.FIXED?'more.html':'hadith.html';
 $('main').innerHTML='<div class="card" style="padding:12px"><input type="text" id="q" placeholder="ابحث بكلمة أو رقم الحديث..."><div id="cnt" style="font-size:12px;color:var(--muted);margin-top:6px"></div></div><div id="lst"></div><p style="text-align:center"><button class="btn ghost" id="more">عرض المزيد</button></p><div id="st" class="soon" style="padding:10px">جاري التحميل...</div>';
 function ready(list){ALL=list;VIEW=list;SHOWN=0;$('st').style.display='none';showMore()}
 if(b==='fav'){var out=[],keys=Object.keys(FAV),pend=0;keys.forEach(function(k){var p=k.split(':');pend++;Net.getJSON(BASE+COLS[p[0]][1]+'.min.json','hadith/'+COLS[p[0]][1]+'.min.json').then(function(j){var f=j.hadiths.filter(function(x){return String(x.hadithnumber)===p[1]})[0];if(f){f._b=p[0];out.push(f)}if(--pend===0)ready(out)}).catch(function(){--pend})});if(!keys.length){$('st').textContent='لا توجد أحاديث مفضلة بعد'}}
 else Net.getJSON(BASE+COLS[b][1]+'.min.json','hadith/'+COLS[b][1]+'.min.json',function(p){$('st').textContent='جاري التحميل '+ar(p)+'٪'}).then(function(j){ready(j.hadiths)}).catch(function(){$('st').textContent='تعذر التحميل، تحقق من الاتصال'});
 $('more').onclick=showMore;
 var tm;$('q').oninput=function(){var v=this.value;clearTimeout(tm);tm=setTimeout(function(){var f=norm(v.trim());VIEW=!f?ALL:ALL.filter(function(h){return String(h.hadithnumber)===f||norm(h.text).indexOf(f)>=0});SHOWN=0;$('lst').innerHTML='';showMore()},250)};
 $('main').onclick=function(e){var bt=e.target.closest('button');if(!bt)return;var n=bt.dataset.c||bt.dataset.s||bt.dataset.f,h=ALL.filter(function(x){return String(x.hadithnumber)===n})[0];if(!h)return;var bb=h._b||B;
  var txt=h.text+'\n— '+COLS[bb][0]+' · '+h.hadithnumber;
  if(bt.dataset.c){if(navigator.clipboard)navigator.clipboard.writeText(txt);if(window.Native)Native.toast('تم النسخ')}
  if(bt.dataset.s){if(window.Native)Native.share(txt);else if(navigator.share)navigator.share({text:txt})}
  if(bt.dataset.f){var k=favKey(bb,h.hadithnumber);if(FAV[k])delete FAV[k];else FAV[k]=1;Store.save('hadith_fav',FAV);bt.classList.toggle('on')}}
}
var b=qs('b');if(b&&(COLS[b]||b==='fav'))openCol(b);else if(window.FIXED)openCol('qudsi');else home();
mountNav('more');
