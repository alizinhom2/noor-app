window.ANIM={
wudu:[
{t:'١. غسل الكفّين ثلاثًا',s:'<rect x="18" y="30" width="26" height="40" rx="12" class="skin"/><rect x="56" y="30" width="26" height="40" rx="12" class="skin"/><circle cx="34" cy="8" r="4" class="drop"/><circle cx="70" cy="8" r="4" class="drop d2"/><circle cx="50" cy="4" r="4" class="drop d3"/>'},
{t:'٢. المضمضة والاستنشاق ثلاثًا',s:'<circle cx="50" cy="42" r="26" class="skin"/><path d="M30 52 q20 14 40 0" class="flow"/><circle cx="38" cy="10" r="4" class="drop"/><circle cx="62" cy="10" r="4" class="drop d2"/>'},
{t:'٣. غسل الوجه ثلاثًا',s:'<circle cx="50" cy="40" r="26" class="skin"/><path d="M34 26 q16 -10 32 0" class="flow"/><path d="M30 40 q4 16 12 22" class="flow"/><path d="M70 40 q-4 16 -12 22" class="flow"/><circle cx="50" cy="6" r="4" class="drop"/>'},
{t:'٤. غسل اليدين إلى المرفقين',s:'<rect x="20" y="46" width="60" height="18" rx="9" class="skin"/><path d="M76 52 l14 0 m-6 -6 l6 6 l-6 6" class="flow"/><circle cx="34" cy="16" r="4" class="drop"/><circle cx="56" cy="12" r="4" class="drop d2"/><circle cx="70" cy="18" r="4" class="drop d3"/>'},
{t:'٥. مسح الرأس مرة واحدة',s:'<circle cx="50" cy="46" r="24" class="skin"/><path d="M28 36 q22 -16 44 0" class="wipe"/><circle cx="26" cy="18" r="4" class="drop d2"/>'},
{t:'٦. مسح الأذنين',s:'<circle cx="50" cy="46" r="24" class="skin"/><circle cx="22" cy="46" r="6" class="skin"/><circle cx="78" cy="46" r="6" class="skin"/><path d="M16 40 q-6 6 0 12" class="flow"/><path d="M84 40 q6 6 0 12" class="flow"/>'},
{t:'٧. غسل القدمين إلى الكعبين',s:'<path d="M24 20 h20 v34 q22 2 22 16 q0 8 -10 8 h-32 z" class="skin"/><circle cx="20" cy="8" r="4" class="drop"/><circle cx="44" cy="6" r="4" class="drop d2"/><circle cx="66" cy="10" r="4" class="drop d3"/>'}
],
salah:[
{t:'تكبيرة الإحرام: الله أكبر',s:'<circle cx="50" cy="18" r="8" class="fig"/><polyline points="50,26 50,56" class="fig"/><polyline points="50,56 42,82" class="fig"/><polyline points="50,56 58,82" class="fig"/><polyline points="50,32 32,14" class="fig"/><polyline points="50,32 68,14" class="fig"/>'},
{t:'القيام: قراءة الفاتحة',s:'<circle cx="50" cy="18" r="8" class="fig"/><polyline points="50,26 50,56" class="fig"/><polyline points="50,56 42,82" class="fig"/><polyline points="50,56 58,82" class="fig"/><polyline points="50,34 44,48" class="fig"/><polyline points="50,34 56,48" class="fig"/>'},
{t:'الركوع: سبحان ربي العظيم',s:'<circle cx="76" cy="40" r="8" class="fig"/><polyline points="68,44 34,56" class="fig"/><polyline points="34,56 30,82" class="fig"/><polyline points="34,56 40,82" class="fig"/><polyline points="56,50 48,66" class="fig"/>'},
{t:'الاعتدال: سمع الله لمن حمده',s:'<circle cx="50" cy="18" r="8" class="fig"/><polyline points="50,26 50,56" class="fig"/><polyline points="50,56 42,82" class="fig"/><polyline points="50,56 58,82" class="fig"/><polyline points="50,32 42,50" class="fig"/><polyline points="50,32 58,50" class="fig"/>'},
{t:'السجود: سبحان ربي الأعلى',s:'<circle cx="80" cy="66" r="8" class="fig"/><polyline points="72,68 40,64" class="fig"/><polyline points="40,64 28,80" class="fig"/><polyline points="40,64 38,82" class="fig"/><polyline points="64,68 84,80" class="fig"/>'},
{t:'الجلوس والتشهد ثم التسليم',s:'<circle cx="50" cy="38" r="8" class="fig"/><polyline points="50,46 50,66" class="fig"/><polyline points="50,66 30,78" class="fig"/><polyline points="50,66 68,76" class="fig"/><polyline points="50,50 42,62" class="fig"/><polyline points="50,50 58,62" class="fig"/>'}
]};
window.animStart=function(el,key){
 var fr=ANIM[key];if(!fr)return;var i=0;
 el.innerHTML='<svg viewBox="0 0 100 90"></svg><div class="acap"></div>';
 var svg=el.querySelector('svg'),cap=el.querySelector('.acap');
 function show(){var f=fr[i%fr.length];svg.innerHTML=f.s;cap.textContent=f.t;svg.style.opacity=0;svg.offsetWidth;svg.style.opacity=1;i++}
 show();setInterval(show,2200);
};
