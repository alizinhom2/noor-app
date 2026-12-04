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
