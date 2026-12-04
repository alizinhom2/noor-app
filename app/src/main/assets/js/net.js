
window.Net={
 pending:{},
 getJSON:function(url,rel,onProgress){
  return new Promise(function(res,rej){
   var N=window.Native;
   if(!N){fetch(url).then(function(r){if(!r.ok)throw 0;return r.json()}).then(res,rej);return}
   function read(){try{res(JSON.parse(N.readText(rel)))}catch(e){rej(e)}}
   if(N.exists(rel)){read();return}
   var id='j_'+rel;Net.pending[id]=function(p,st){if(st==='progress'&&onProgress)onProgress(p);if(st==='done'){delete Net.pending[id];read()}if(st==='error'){delete Net.pending[id];rej('dl')}};
   N.download(id,url,rel)})},
 isCached:function(rel){return !!(window.Native&&Native.exists(rel))}
};
(function(){var prev=window.onDownload;window.onDownload=function(id,p,st){if(Net.pending[id])Net.pending[id](p,st);if(prev)prev(id,p,st)};

 window.addDlListener=window.addDlListener||function(f){(window.__dlcb=window.__dlcb||[]).push(f)};})();
