window.NOOR_TAGLINE='رفيقك إلى الجنة';
window.mountBrand=function(el){
 if(!el)return;
 var svg='<svg class="mnr" viewBox="0 0 72 60" width="62" height="52" aria-hidden="true"><defs><radialGradient id="bgl" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".45" stop-color="#f0d58f" stop-opacity=".45"/><stop offset="1" stop-color="#f0d58f" stop-opacity="0"/></radialGradient><linearGradient id="bgd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#d5ad5a"/></linearGradient><g id="bmn"><path d="M9 24h6l.8 28H8.200z"/><rect x="6.500" y="30" width="11" height="2.800" rx="1"/><path d="M12 16.500C9.800 19 9 21.500 9 24h6c0-2.500-.8-5-3-7.500z"/><rect x="11.400" y="12.500" width="1.200" height="4"/><circle cx="12" cy="11.500" r="1.300"/></g></defs>'
 +'<ellipse cx="36" cy="31" rx="35" ry="29" fill="url(#bgl)"/>'
 +'<g fill="url(#bgd)" stroke="#8a6a24" stroke-width=".6" stroke-linejoin="round">'
 +'<path d="M36 .8a3.700 3.700 0 1 0 3 5.900A3 3 0 1 1 36 .8z"/><rect x="35.300" y="7" width="1.400" height="4"/>'
 +'<path d="M36 10.500C27 15 22.500 22 22.500 33h27C49.500 22 45 15 36 10.500z"/>'
 +'<rect x="20" y="33" width="32" height="19" rx="1"/><rect x="18.500" y="31.500" width="35" height="3" rx="1"/><rect x="13" y="52" width="46" height="4" rx="1"/>'
 +'<use href="#bmn"/><use href="#bmn" x="48"/></g>'
 +'<g fill="#0a4a3b" opacity=".85"><path d="M32.500 52v-8.500a3.500 3.500 0 0 1 7 0V52z"/><path d="M25 44v-5a2 2 0 0 1 4 0v5z"/><path d="M43 44v-5a2 2 0 0 1 4 0v5z"/><rect x="11.200" y="36" width="1.600" height="6" rx=".8"/><rect x="59.200" y="36" width="1.600" height="6" rx=".8"/></g></svg>';
 el.innerHTML='<span class="bm">'+svg+'</span><span class="bt"><b class="bw">نور</b><small class="tg"></small></span>';
 el.querySelector('.tg').textContent=window.NOOR_TAGLINE;
};
(function(){var s=document.createElement('style');s.textContent='.brandh{display:flex!important;align-items:center;gap:10px;margin:0;flex:1}.brandh .bm{position:relative;display:block;width:62px;height:52px;flex:none;filter:drop-shadow(0 0 7px rgba(240,213,143,.75));animation:bgw 3.2s ease-in-out infinite}.brandh .mnr{display:block;margin-top:-2px}.brandh .bt{display:flex;flex-direction:column;line-height:1.1;position:relative}.brandh .bw{display:block;line-height:1;height:34px;position:relative;top:-9px;font-family:AmiriQuran,Tajawal,serif;font-size:34px;font-weight:700;color:#fff8de;text-shadow:0 0 6px rgba(255,236,170,.95),0 0 16px rgba(240,213,143,.8),0 0 30px rgba(240,213,143,.55)}.brandh .tg{display:block;white-space:nowrap;font-family:Tajawal,sans-serif;font-size:12px;font-weight:500;color:var(--gold2);opacity:.95;margin-top:7px;letter-spacing:.2px}@keyframes bgw{50%{filter:drop-shadow(0 0 12px rgba(255,236,170,.95))}}';document.head.appendChild(s)})();
