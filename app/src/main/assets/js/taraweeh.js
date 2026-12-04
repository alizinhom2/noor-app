window.TW=(function(){
 var JUZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582],TOT=604;
 var ORD=["الأولى","الثانية","الثالثة","الرابعة","الخامسة","السادسة","السابعة","الثامنة","التاسعة","العاشرة","الحادية عشرة","الثانية عشرة","الثالثة عشرة","الرابعة عشرة","الخامسة عشرة","السادسة عشرة","السابعة عشرة","الثامنة عشرة","التاسعة عشرة","العشرون","الحادية والعشرون","الثانية والعشرون","الثالثة والعشرون","الرابعة والعشرون","الخامسة والعشرون","السادسة والعشرون","السابعة والعشرون","الثامنة والعشرون","التاسعة والعشرون","الثلاثون","الحادية والثلاثون","الثانية والثلاثون","الثالثة والثلاثون","الرابعة والثلاثون","الخامسة والثلاثون","السادسة والثلاثون"];
 function ord(n){return ORD[n-1]||String(n)}
 function meta(p){return (window.QPAGE&&QPAGE[p-1])||null}
 function juz(p){var m=meta(p);if(m)return m[4];var j=1;for(var i=0;i<JUZ.length;i++)if(p>=JUZ[i])j=i+1;return j}
 function rng(k,nights){var a=Math.floor((k-1)*TOT/nights)+1,b=Math.floor(k*TOT/nights);return[a,Math.max(a,b)]}
 var fullTried=false;
 function fromQuran(){
  var P=window.QURAN_PAGES;
  if(!P||!P.length)return false;
  if(!window.QPAGE||!window.QPAGE.length){
   var idx=[],i,pg,f,l;
   for(i=0;i<P.length;i++){pg=P[i];f=pg[0];l=pg[pg.length-1];if(f&&l)idx.push([f[0],f[1],l[0],l[1],f[3]])}
   window.QPAGE=idx;
  }
  if(!window.QC){
   var qc={},k,p2,j;
   for(k=0;k<P.length;k++){p2=P[k];if(!p2||!p2.length)continue;j=p2[0][3];(qc[j]=qc[j]||{})[k+1]=p2}
   window.QC=qc;
  }
  return true;
 }
 function ready(){ if(window.QPAGE&&window.QPAGE.length)return true; return fromQuran(); }
 function loadFull(cb){
  if(window.QURAN_PAGES){cb(fromQuran());return}
  if(fullTried){cb(false);return}
  fullTried=true;
  var s=document.createElement('script');
  s.src='data/quran.js';
  s.onload=function(){fullTried=false;cb(fromQuran())};
  s.onerror=function(){fullTried=false;cb(false)};
  document.head.appendChild(s);
 }
 function ensure(a,b,cb){
  var need={},p,m;
  for(p=a;p<=b;p++){m=meta(p);if(m)need[m[4]]=1}
  var miss=Object.keys(need).filter(function(j){return !(window.QC&&window.QC[j])});
  if(!miss.length){cb();return}
  var left=miss.length,fin=false;
  var go=function(){
   if(fin)return;
   var still=miss.filter(function(j){return !(window.QC&&window.QC[j])});
   if(!still.length){fin=true;cb();return}
   loadFull(function(ok){if(fin)return;fin=true;cb()});
  };
  miss.forEach(function(j){
   var s=document.createElement('script');
   s.src='data/qc/j'+('0'+j).slice(-2)+'.js';
   s.onload=s.onerror=function(){if(--left<=0)go()};
   document.head.appendChild(s);
  });
 }
 function blocks(tn,nights,rak){
  var g=rng(tn,nights),g0=g[0],g1=g[1],np=g1-g0+1,target=np/rak,out=[],prev=g0-1;
  for(var r=1;r<=rak;r++){
   var end=(r===rak)?g1:Math.min(g1-(rak-r),Math.max(prev+1,Math.round(g0-1+r*target)));
   if(end<prev+1)end=prev+1;
   var a=meta(prev+1),b=meta(end);
   if(a&&b)out.push({n:r,pages:[prev+1,end],from:{s:a[0],a:a[1]},to:{s:b[2],a:b[3]}});
   prev=end;
  }
  return out;
 }
 function fill(bl,cb){
  if(!bl||!bl.length){cb&&cb();return}
  ensure(bl[0].pages[0],bl[bl.length-1].pages[1],function(){
   bl.forEach(function(x){
    var ay=[],p,m,c,pg;
    for(p=x.pages[0];p<=x.pages[1];p++){
     m=meta(p);c=m?(window.QC||{})[m[4]]:null;pg=c&&c[String(p)];
     if(pg)pg.forEach(function(t){ay.push({s:t[0],a:t[1],t:t[2],p:p})});
    }
    x.ayahs=ay;
   });
   cb&&cb();
  });
 }
 function name(s){if(window.SURAHS&&SURAHS[s-1])return SURAHS[s-1][0];if(window.QSURAHS&&QSURAHS[s-1])return QSURAHS[s-1][0];return ""}
 function plain(x){return String(x||"").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")}
 function nm(s){return plain(name(s))}
 function label(b){
  if(!b)return "";
  var f=b.from,t=b.to;
  if(f.s===t.s)return nm(f.s)+" "+ar(f.a)+" - "+ar(t.a);
  return nm(f.s)+" "+ar(f.a)+" - "+nm(t.s)+" "+ar(t.a);
 }
 return {TOT:TOT,juz:juz,rng:rng,blocks:blocks,fill:fill,label:label,name:name,nm:nm,ord:ord,ready:ready,loadFull:loadFull,fromQuran:fromQuran};
})();
