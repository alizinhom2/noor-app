(function(){if(window.DevMsg)return;
var URL='https://raw.githubusercontent.com/alizinhom2/noor-updates/main/messages.json';
function rd(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function norm(m){return{id:String(m.id||m.title||''),title:String(m.title||''),body:String(m.body||m.text||''),image:m.image||'',date:m.date||'',url:m.url||'',urgent:!!(m.urgent===true||m.urgent==='true'||m.urgent===1)}}
window.DevMsg={
 list:function(){return rd('noor.devMsgs',[]).slice().sort(function(a,b){return String(b.date).localeCompare(String(a.date))})},
 fetch:function(cb,force){
  var now=Date.now(),last=+localStorage.getItem('noor.devTs')||0;
  if(force&&now-last<60000){cb&&cb(false);return}
  if(!force&&now-last<3600000){cb&&cb(false);return}
  try{localStorage.setItem('noor.devTs',String(now))}catch(e){}
  fetch(URL+'?t='+Math.floor(now/60000)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
   var L=(Array.isArray(d)?d:(d&&d.messages)||[]).map(norm).filter(function(m){return m.id&&(m.title||m.body)});
   var old=rd('noor.devMsgs',[]),have={};old.forEach(function(m){have[m.id]=1});
   var fresh=L.filter(function(m){return !have[m.id]});
   wr('noor.devMsgs',L);
   var first=!localStorage.getItem('noor.devInit');try{localStorage.setItem('noor.devInit','1')}catch(e){}
   try{if(window.Native&&Native.msgSeen)Native.msgSeen(localStorage.getItem('noor.devSeen')||'[]')}catch(e){}
   if(fresh.length&&!window.__msgPopOn){var nn=rd('noor.devNew',[]);fresh.slice(-3).forEach(function(m){nn.push({id:m.id,title:m.title,text:(m.body||'').slice(0,140)})});wr('noor.devNew',nn);try{Alarms.sync(true)}catch(e){}}
   cb&&cb(fresh.length>0)
  }).catch(function(){cb&&cb(false)})
 },
 unseen:function(){var s=rd('noor.devSeen',[]);return this.list().filter(function(m){return s.indexOf(m.id)<0})},
 seen:function(id){var s=rd('noor.devSeen',[]);if(s.indexOf(id)<0){s.push(id);wr('noor.devSeen',s)}try{if(window.Native&&Native.msgSeen)Native.msgSeen(JSON.stringify(s))}catch(e){}},
 card:function(m,cb){
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
  function lines(t,mw){var out=[];String(t).split('\n').forEach(function(p){var w=p.split(' '),l='';w.forEach(function(k){var tt=l?l+' '+k:k;if(x.measureText(tt).width>mw&&l){out.push(l);l=k}else l=tt});out.push(l)});return out}
  function draw(img,logo){
   var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0f6a50');g.addColorStop(.6,'#0a4a3b');g.addColorStop(1,'#062b20');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.strokeStyle='#e3c777';x.lineWidth=5;rr(34,34,W-68,H-68,38);x.stroke();
   x.textAlign='center';x.direction='rtl';
   x.fillStyle='#e3c777';x.font='800 64px ChangaN,Tajawal,sans-serif';x.fillText('Noor',W/2,130);
   x.fillStyle='rgba(255,255,255,.75)';x.font='500 30px Tajawal,sans-serif';x.fillText('رسالة من المطور',W/2,178);
   var y=215;
   if(img){var bw=W-160,bh=470,sc=Math.max(bw/img.width,bh/img.height),sw=bw/sc,sh=bh/sc;x.save();rr(80,y,bw,bh,28);x.clip();x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,80,y,bw,bh);x.restore();x.strokeStyle='#e3c777';x.lineWidth=3;rr(80,y,bw,bh,28);x.stroke();y+=bh+70}else if(logo){x.drawImage(logo,W/2-190,y+10,380,280);y+=360}else y+=40;
   x.fillStyle='#fff8de';var ts=64;x.font='800 '+ts+'px ChangaN,Tajawal,sans-serif';var tl=lines(m.title,W-200);while(tl.length>2&&ts>36){ts-=4;x.font='800 '+ts+'px ChangaN,Tajawal,sans-serif';tl=lines(m.title,W-200)}
   tl.slice(0,2).forEach(function(s){x.fillText(s,W/2,y);y+=ts*1.25});y+=14;
   var avail=H-y-170,bs=40,bl;
   do{x.font='500 '+bs+'px Tajawal,sans-serif';bl=lines(m.body,W-220);bs-=2}while(bl.length*(bs+2)*1.6>avail&&bs>22);
   x.fillStyle='rgba(255,255,255,.92)';var lh=(bs+2)*1.6;bl.forEach(function(s){if(y<H-170){x.fillText(s,W/2,y);y+=lh}});
   x.fillStyle='#e3c777';x.font='500 28px Tajawal,sans-serif';if(m.date)x.fillText(m.date,W/2,H-118);
   x.fillStyle='rgba(255,255,255,.65)';x.font='700 28px Tajawal,sans-serif';x.fillText('تطبيق نور  •  رفيقك إلى الجنة',W/2,H-70);
   cb(cv)
  }
  function go(){
   if(!m.image){var lg=new Image();lg.onload=function(){draw(null,lg)};lg.onerror=function(){draw(null)};lg.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.MOSQUE_SVG||'');return}
   var im=new Image();im.crossOrigin='anonymous';im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src=m.image
  }
  if(document.fonts&&document.fonts.load){Promise.all([document.fonts.load('800 60px ChangaN'),document.fonts.load('500 40px Tajawal')]).then(go,go)}else go()
 },
 popup:function(){
  try{
  if(window.__msgPopOn)return;
  var f=(location.pathname.split('/').pop()||'');
  if(!f||/^(index|adhan|messages)\.html$/.test(f))return;
  if(document.getElementById('updGate')||document.getElementById('tour'))return;
  var q=this.unseen();if(!q.length)return;
  var self=this,i=0;
  window.__msgPopOn=1;
  var d=document.createElement('div');d.id='msgPop';d.setAttribute('dir','rtl');
  d.style.cssText='position:fixed;inset:0;z-index:2147482000;background:rgba(3,16,11,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Tajawal,system-ui,sans-serif';
  var c=document.createElement('div');
  c.style.cssText='background:linear-gradient(160deg,#0f6a50,#0a4a3b 60%,#062b20);color:#fff;border:2px solid #e3c777;border-radius:22px;max-width:400px;width:100%;padding:18px;box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.55)';
  d.appendChild(c);document.body.appendChild(d);
  function close(){try{d.parentNode.removeChild(d)}catch(e){}window.__msgPopOn=0}
  function draw(){
   var m=q[i];if(!m){close();return}
   self.seen(m.id);
   var urg=!!m.urgent;
   c.style.border='2px solid '+(urg?'#ff9d8a':'#e3c777');
   c.innerHTML='';
   var hd=document.createElement('div');hd.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
   var lb=document.createElement('div');lb.textContent='رسالة من المطور';lb.style.cssText='font-size:13px;font-weight:700;color:#f0d58f';hd.appendChild(lb);
   if(urg){var bg=document.createElement('span');bg.textContent='عاجل';bg.style.cssText='background:#ff9d8a;color:#3a1200;font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:20px';hd.appendChild(bg)}
   else if(q.length>1){var cn=document.createElement('span');cn.textContent=ar(i+1)+' من '+ar(q.length);cn.style.cssText='font-size:11.5px;opacity:.7';hd.appendChild(cn)}
   c.appendChild(hd);
   if(m.image){var im=document.createElement('img');im.alt='';im.style.cssText='display:block;width:100%;max-height:170px;object-fit:cover;border-radius:14px;margin:10px 0 0';im.onerror=function(){try{im.parentNode.removeChild(im)}catch(e){}};im.src=m.image;c.appendChild(im)}
   if(m.title){var h=document.createElement('div');h.textContent=m.title;h.style.cssText='font-size:19px;font-weight:800;margin:10px 0 0;line-height:1.55';c.appendChild(h)}
   if(m.body){var p=document.createElement('div');p.textContent=m.body;p.style.cssText='font-size:14.5px;line-height:1.95;opacity:.95;white-space:pre-wrap;margin:8px 0 0;max-height:42vh;overflow:auto';c.appendChild(p)}
   if(m.date){var dt=document.createElement('div');dt.textContent=m.date;dt.style.cssText='font-size:11.5px;opacity:.6;margin:8px 0 0';c.appendChild(dt)}
   var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;margin:16px 0 0';
   var ok=document.createElement('button');ok.textContent=(i<q.length-1?'التالي':'حسنًا');
   ok.style.cssText='flex:1;border:0;border-radius:14px;padding:13px;font:inherit;font-size:16px;font-weight:800;background:linear-gradient(180deg,#f6df9c,#d5ad5a);color:#3a2b00';
   ok.onclick=function(){if(i<q.length-1){i++;draw();return}close()};
   var all=document.createElement('button');all.textContent='كل الرسائل';
   all.style.cssText='flex:1;border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:13px;font:inherit;font-size:14px;font-weight:700;background:rgba(255,255,255,.08);color:#fff';
   all.onclick=function(){close();location.href='messages.html'};
   row.appendChild(ok);row.appendChild(all);c.appendChild(row);
   if(urg){try{if(window.Native&&Native.vibrate)Native.vibrate(40)}catch(e){}}
  }
  draw();
  }catch(e){window.__msgPopOn=0}
 }
};
window.NoorAnn={extra:function(){var u=DevMsg.unseen().slice(0,2);return u.map(function(m){return{h:'messages.html?id='+encodeURIComponent(m.id),k:'a4',s:'رسالة من المطور',t:m.title||'رسالة جديدة',b:(m.body||'').slice(0,90)}})}};
})();
