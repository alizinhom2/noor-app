var $=function(i){return document.getElementById(i)};
function render(){
 var h='';LESSONS.forEach(function(l,i){h+='<div class="card les" data-say-root><h2 data-i="'+i+'">'+l.t+'</h2><div class="body spk-text" id="b'+i+'" style="display:'+(i===0?'block':'none')+'">'+l.h+'</div><button class="btn ghost" data-speak="'+i+'" style="margin-top:8px">استمع</button></div>'});
 h+='<div class="card"><h2>اختبر نفسك</h2><div id="qz"></div></div>';$('main').innerHTML=h;
 Array.prototype.forEach.call(document.querySelectorAll('[data-anim]'),function(el){window.animStart&&animStart(el,el.getAttribute('data-anim'))});
 $('main').onclick=function(e){var t=e.target.closest('h2[data-i]');if(t){var b=$('b'+t.dataset.i);b.style.display=b.style.display==='none'?'block':'none'}
  var s=e.target.closest('[data-say]');if(s)Speak.say(s.dataset.say);
  var sp=e.target.closest('[data-speak]');if(sp)playLesson(+sp.getAttribute('data-speak'))};
 var qi=0,sc=0,Q=QUIZ.slice();
 function q(){if(qi>=Q.length){$('qz').innerHTML='<p class="big">النتيجة: '+ar(sc)+' من '+ar(Q.length)+'</p><button class="btn" id="rs">إعادة</button>';$('rs').onclick=function(){qi=0;sc=0;q()};if(window.Store)Store.inc('quiz',1);return}
  var x=Q[qi];$('qz').innerHTML='<p style="font-weight:700">'+ar(qi+1)+'. '+x[0]+'</p>'+x[1].map(function(o,i){return '<button class="opt" data-o="'+i+'">'+o+'</button>'}).join('');
  $('qz').onclick=function(e){var b=e.target.closest('.opt');if(!b)return;var ok=+b.dataset.o===x[2];if(ok)sc++;b.classList.add(ok?'ok':'bad');[].forEach.call($('qz').querySelectorAll('.opt'),function(o,i){if(i===x[2])o.classList.add('ok');o.disabled=true});setTimeout(function(){qi++;q()},900)}}
 q();paintIcons&&paintIcons()}
function plainTxt(h){var d=document.createElement('div');d.innerHTML=h;return (d.textContent||'').replace(/\s+/g,' ').trim()}
window.__lesAudio=false;
function playLesson(i){if(window.Native&&Native.play){window.__lesI=i;Native.play('learn/'+(window.LID||'lp')+(i+1)+'.mp3',1)}else sayLesson(i)}
window.onAudioError=function(){if(window.__lesI!=null){var i=window.__lesI;window.__lesI=null;sayLesson(i)}};
function sayLesson(i){var l=LESSONS[i];Speak.say(l.t.replace(/^[٠-٩0-9. ]+/,'')+'. '+plainTxt(l.h))}
window.onAudioEnd=function(){window.__lesI=null};
render();mountNav('more');
