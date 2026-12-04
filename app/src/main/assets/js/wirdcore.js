var DAILY=function(){return Settings.get('wirdPages')||2};
var WPRAYERS=['الفجر','الظهر','العصر','المغرب','العشاء'];
function pr(){return Store.raw('prayers_'+Store.day(),[])}
function items(){var pg=Store.get('pages'),pp=pr().length;return[
 {k:'pages',t:'ورد القرآن',v:pg,g:DAILY(),u:'صفحة'},
 {k:'am',t:'أذكار الصباح',v:Store.get('adhkar_morning')?1:0,g:1,u:''},
 {k:'pm',t:'أذكار المساء',v:Store.get('adhkar_evening')?1:0,g:1,u:''},
 {k:'prayers',t:'الصلوات الخمس',v:pp,g:5,u:'صلاة'},
 {k:'tasbih',t:'التسبيح',v:Store.get('tasbih'),g:100,u:'تسبيحة'}]}
function streak(){var n=0,d=new Date();var ok=function(dt){var s=Store.day(dt);return Store.get('done',s)>0};if(!ok(d))d.setDate(d.getDate()-1);while(ok(d)){n++;d.setDate(d.getDate()-1)}return n}
function best(){var l=Store.log(),ks=Object.keys(l).filter(function(k){return l[k].done}).sort(),b=0,c=0,prev=null;ks.forEach(function(k){var d=new Date(k);c=prev&&Math.round((d-prev)/864e5)===1?c+1:1;prev=d;if(c>b)b=c});return b}
var BADGES=[['أول يوم',function(){return Object.keys(Store.log()).some(function(k){return Store.log()[k].done})}],['٣ أيام متتالية',function(){return best()>=3}],['أسبوع كامل',function(){return best()>=7}],['٣٠ يومًا',function(){return best()>=30}],['١٠٠٠ تسبيحة',function(){return tot('tasbih')>=1000}],['٥٠ صفحة',function(){return tot('pages')>=50}],['ختمة (٦٠٤ صفحة)',function(){return tot('pages')>=604}]];
function tot(k){var l=Store.log(),s=0;for(var d in l)s+=l[d][k]||0;return s}
