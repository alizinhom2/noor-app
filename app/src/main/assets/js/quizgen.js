(function(){
function seed(s){var h=1779033703^String(s).length;for(var i=0;i<String(s).length;i++){h=Math.imul(h^String(s).charCodeAt(i),3432918353);h=h<<13|h>>>19}return function(){h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;var t=(h>>>0)+0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function ri(r,n){return Math.floor(r()*n)}
function shuf(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=ri(r,i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function nz(s){return s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
var V=null,UN=null,SU=window.SURAHS;
function init(){if(V)return;V=[];var P=window.QURAN_PAGES;P.forEach(function(pg){pg.forEach(function(v){(V[v[0]]=V[v[0]]||[])[v[1]]=v[2]})});
 UN={};for(var s=1;s<=114;s++){for(var a=1;a<V[s].length;a++){var k=nz(V[s][a]);(UN[k]=UN[k]||{})[s]=1}}}
function sname(s){return 'سورة '+SU[s-1][0].replace(/[\u064B-\u065F\u0670]/g,function(m){return m})}
function wc(t){return t.split(' ').length}
var POOLS={juz30:range(78,114),juz29:range(67,77),mid:[18,19,20,21,23,24,25,36,55,56],long:[2,3,4,5,6,7],all:range(1,114)};
function range(a,b){var o=[];for(var i=a;i<=b;i++)o.push(i);return o}
function pickSurah(r,pool){return pool[ri(r,pool.length)]}
function ayahsOf(s){var o=[];for(var a=1;a<V[s].length;a++)if(V[s][a])o.push(a);return o}
function withOpts(q,correct,wrong,r,extra){var o=shuf([correct].concat(wrong),r);var m={q:q,o:o,a:o.indexOf(correct)};if(extra)for(var k in extra)m[k]=extra[k];return m}
function genComplete(r,pool){
 for(var t=0;t<80;t++){var s=pickSurah(r,pool),A=ayahsOf(s),a=A[ri(r,A.length)],w=V[s][a].split(' ');if(w.length<7||w.length>18)continue;
  var k=w.length>=11?3:2,atEnd=r()<.6,pos=atEnd?w.length-k:1+ri(r,w.length-k-1);if(pos<1)continue;
  var corr=w.slice(pos,pos+k).join(' ');
  var wrong=[],seen={};seen[nz(corr)]=1;
  for(var u=0;u<60&&wrong.length<3;u++){var a2=A[ri(r,A.length)];if(a2===a)continue;var w2=V[s][a2].split(' ');if(w2.length<k+2)continue;var p2=atEnd?w2.length-k:Math.min(pos,w2.length-k);var ch=w2.slice(p2,p2+k).join(' ');if(seen[nz(ch)])continue;seen[nz(ch)]=1;wrong.push(ch)}
  if(wrong.length<3){for(var u2=0;u2<60&&wrong.length<3;u2++){var s2=pickSurah(r,POOLS.all),A2=ayahsOf(s2),a3=A2[ri(r,A2.length)],w3=V[s2][a3].split(' ');if(w3.length<k+2)continue;var ch2=w3.slice(w3.length-k).join(' ');if(seen[nz(ch2)])continue;seen[nz(ch2)]=1;wrong.push(ch2)}}
  if(wrong.length<3)continue;
  var shown=w.slice(0,pos).join(' ')+' ـــــــــــ '+w.slice(pos+k).join(' ');
  return withOpts('أكمل الآية الكريمة من '+sname(s),corr,wrong,r,{v:'﴿'+shown.trim()+'﴾',ex:'الآية '+Contests.arn(a)+' من '+sname(s)+': ﴿'+V[s][a]+'﴾'})}
 return null}
function genSurah(r,pool){
 for(var t=0;t<120;t++){var s=pickSurah(r,pool),A=ayahsOf(s),a=A[ri(r,A.length)],tx=V[s][a],n=wc(tx);if(n<5||n>14)continue;var u=UN[nz(tx)];if(Object.keys(u).length>1)continue;
  var wrong=[],used={};used[s]=1;while(wrong.length<3){var s2=pickSurah(r,POOLS.all);if(used[s2])continue;used[s2]=1;wrong.push(sname(s2))}
  return withOpts('من أي سورة هذه الآية؟',sname(s),wrong,r,{v:'﴿'+tx+'﴾',ex:'وردت في '+sname(s)+' الآية '+Contests.arn(a)})}
 return null}
function genNext(r,pool){
 for(var t=0;t<120;t++){var s=pickSurah(r,pool),A=ayahsOf(s);if(A.length<6)continue;var i=ri(r,A.length-1),a=A[i],tx=V[s][a],nx=V[s][A[i+1]];if(wc(tx)<4||wc(tx)>13||wc(nx)<3||wc(nx)>13)continue;
  var wrong=[],seen={};seen[nz(nx)]=1;for(var u=0;u<80&&wrong.length<3;u++){var a2=A[ri(r,A.length)],c=V[s][a2];if(a2===A[i+1]||a2===a||seen[nz(c)]||wc(c)<3||wc(c)>13)continue;seen[nz(c)]=1;wrong.push('﴿'+c+'﴾')}
  if(wrong.length<3)continue;
  return withOpts('ما الآية التي تلي هذه الآية مباشرة في '+sname(s)+'؟','﴿'+nx+'﴾',wrong,r,{v:'﴿'+tx+'﴾',ex:'الآية '+Contests.arn(A[i+1])+' من '+sname(s)})}
 return null}
function nums(c,r,lo){var w=[],used={};used[c]=1;var d=[1,2,3,5,7,10,12,20,30];var g=0;while(w.length<3&&g++<60){var x=c+(r()<.5?-1:1)*d[ri(r,d.length)];if(x<lo||used[x])continue;used[x]=1;w.push(x)}return w}
function genInfo(r){
 var s=1+ri(r,114),m=ri(r,3);
 if(m===0){var c=SU[s-1][1];return withOpts('كم عدد آيات '+sname(s)+'؟',String(Contests.arn(c)),nums(c,r,3).map(function(x){return Contests.arn(x)}),r,{ex:sname(s)+' عدد آياتها '+Contests.arn(c)})}
 if(m===1){var ty=SU[s-1][2];var o=['مكية','مدنية'];return {q:''+sname(s)+' سورة:',o:o,a:o.indexOf(ty),ex:sname(s)+' '+ty}}
 var w2=nums(s,r,1).filter(function(x){return x<=114}),fb=(s%114)+1,g2=0;
 while(w2.length<3&&g2++<200){if(w2.indexOf(fb)<0&&fb!==s)w2.push(fb);fb=(fb%114)+1}
 return withOpts('ما رقم '+sname(s)+' في ترتيب المصحف؟',String(Contests.arn(s)),w2.slice(0,3).map(function(x){return Contests.arn(x)}),r,{ex:sname(s)+' رقمها '+Contests.arn(s)})}
function hand(bank,r,ix){var B=window.QZ_HAND[bank],q=B[ix%B.length];var o=shuf(q.slice(1,5),r);return{q:q[0],o:o,a:o.indexOf(q[1])}}
function poolFor(w){var P=[POOLS.juz30,POOLS.juz29,POOLS.mid,POOLS.long];return P[((w%P.length)+P.length)%P.length]}
function fix(m){if(!m)return m;var fixed=m.o.slice(0,4);return m}
var G={complete:genComplete,surah:genSurah,next:genNext};
window.QuizGen={
 init:init,
 round:function(c,rIdx){
  init();var th=c.theme,out=[],n=c.perDay||5;
  if(c.dev){var Q=c.raw.questions,st=rIdx*n,sl=Q.slice(st,st+n);return sl.map(function(q){var qq={q:q.q,o:q.o.slice(),a:q.a,ex:q.ex||'',v:q.verse||''};return qq})}
  var r=seed(c.key+'_r'+rIdx),pool=poolFor(c.w);
  if(th.hand){var B=window.QZ_HAND[th.hand],order=shuf(B.map(function(_,i){return i}),seed(c.key+'_o'));var base=(rIdx%6)*n;for(var i=0;i<n;i++){out.push(hand(th.hand,seed(c.key+'_'+rIdx+'_'+i),order[(base+i)%B.length]))}return out}
  var types=th.gen==='mix'?['complete','surah','next','info','hand','complete']:null;
  for(var i=0;i<n;i++){var g=th.gen,rr=seed(c.key+'_'+rIdx+'_'+i),m=null;
   if(g==='mix'){g=types[(rIdx+i)%types.length]}
   if(g==='info')m=genInfo(rr);else if(g==='hand'){var b=['seera','anbiya','fiqh'][(rIdx+i)%3];m=hand(b,rr,Math.floor(rr()*30))}else m=G[g](rr,pool)||G[g](rr,POOLS.all);
   out.push(m)}
  return out},
 daily:function(d){
  init();var dev=Contests.devChallenge(d);if(dev)return{q:dev.q,o:dev.o.slice(),a:dev.a,ex:dev.ex||'',v:dev.verse||''};
  var n=Contests.dayNo(d),r=seed('daily'+n),t=((n%6)+6)%6,m;
  if(t===0)m=genComplete(r,POOLS.all);else if(t===1)m=genSurah(r,POOLS.all);else if(t===2)m=genNext(r,POOLS.all);else if(t===3)m=genInfo(r);else m=hand(['seera','anbiya','fiqh'][t-4],r,Math.floor(r()*30));
  return m||genInfo(r)}
};
})();
