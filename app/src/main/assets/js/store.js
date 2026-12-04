
window.Store={
 day:function(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},
 raw:function(k,def){try{var v=localStorage.getItem('islamic.'+k);return v?JSON.parse(v):def}catch(e){return def}},
 save:function(k,v){try{localStorage.setItem('islamic.'+k,JSON.stringify(v))}catch(e){}},

 log:function(){return this.raw('log',{})},
 get:function(key,date){var l=this.log();return (l[date||this.day()]||{})[key]||0},
 set:function(key,val,date){var l=this.log(),d=date||this.day();l[d]=l[d]||{};l[d][key]=val;this.save('log',l)},
 inc:function(key,n,date){this.set(key,this.get(key,date)+(n||1),date)}
};
