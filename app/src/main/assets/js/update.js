
window.NOOR_BUILD=16;
window.UPDATE_INFO_URL='https://raw.githubusercontent.com/alizinhom2/noor-updates/main/update.json';
window.NoorUpdate={
 check:function(cb){
  if(!UPDATE_INFO_URL)return;
  var now=Date.now(),last=0;try{last=+localStorage.getItem('noor.updTs')||0}catch(e){}
  if(now-last<21600000)return;
  try{localStorage.setItem('noor.updTs',String(now))}catch(e){}
  fetch(UPDATE_INFO_URL).then(function(r){return r.json()}).then(function(d){if(d&&d.build>NOOR_BUILD&&d.url)cb&&cb(d)}).catch(function(){})
 }
};
