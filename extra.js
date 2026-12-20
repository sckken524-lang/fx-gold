(function(){
var $=function(s){return document.querySelector(s)};
// 1) 本周央行会议（日期请以官方日历为准）
var cal=$('#cal');
if(cal){
  var today=new Date();today.setHours(0,0,0,0);
  var add=[[new Date(2026,11,17),'欧洲央行利率决议（预期加息）'],[new Date(2026,11,17),'英国央行利率决议（分歧大）'],[new Date(2026,11,18),'日本央行利率决议（日期请核对）']];
  var h=add.filter(function(e){return e[0]>=today}).map(function(e){
    var n=Math.round((e[0]-today)/864e5),w=n===0?'今天':n===1?'明天':n+' 天后';
    return'<div class="ev'+(n<=3?' soon':'')+'"><span>'+e[1]+'</span><span class="d">'+(e[0].getMonth()+1)+'月'+e[0].getDate()+'日 · '+w+'</span></div>'}).join('');
  cal.insertAdjacentHTML('afterbegin',h);
}
// 2) 黄金 vs 美元指数 加载失败时重试
function jp(url,q,t){return new Promise(function(ok,no){
  var f='__x'+Math.random().toString(36).slice(2),s=document.createElement('script'),tm;
  function end(){clearTimeout(tm);try{delete window[f]}catch(e){window[f]=null}if(s.parentNode)s.parentNode.removeChild(s)}
  tm=setTimeout(function(){end();no(1)},t);
  window[f]=function(d){end();ok(d)};
  s.onerror=function(){end();no(1)};
  s.src=url+'?'+q+'&cb='+f;document.head.appendChild(s)})}
function kl(id,n){
  return jp('https://push2his.eastmoney.com/api/qt/stock/kline/get','secid='+id+'&fields1=f1,f2,f3&fields2=f51,f53&klt=101&fqt=0&lmt=70&end=20500101',12000).then(function(r){
    var k=r.data.klines;if(!k||!k.length)throw 0;
    return k.map(function(x){var a=x.split(',');return[a[0],+a[1]]})
  }).catch(function(e){
    if(n>0)return new Promise(function(ok){setTimeout(ok,1500)}).then(function(){return kl(id,n-1)});
    throw e})}
function rets(v){var o=[];for(var i=1;i<v.length;i++)o.push(v[i][1]/v[i-1][1]-1);return o}
function pearson(a,b){var n=a.length;if(n<8)return null;
  var ma=a.reduce(function(x,y){return x+y},0)/n,mb=b.reduce(function(x,y){return x+y},0)/n,sa=0,sb=0,sp=0;
  for(var i=0;i<n;i++){sa+=(a[i]-ma)*(a[i]-ma);sb+=(b[i]-mb)*(b[i]-mb);sp+=(a[i]-ma)*(b[i]-mb)}
  return sa&&sb?sp/Math.sqrt(sa*sb):null}
function desc(r){if(r==null)return'数据不足';var a=Math.abs(r);return(r<0?'反向':'同向')+'，'+(a<.3?'关系较弱':a<.6?'中等':'较强')}
function sg(v){return(v>0?'+':'')+v.toFixed(1)}
function fix(){
  var el=null;Array.prototype.forEach.call(document.querySelectorAll('#corr .corr'),function(x){if(x.textContent.indexOf('美元指数')>-1&&x.textContent.indexOf('未能加载')>-1)el=x});
  if(!el)return;
  Promise.all([kl('122.XAU',2),kl('100.UDI',2)]).then(function(r){
    var g=r[0],m={};r[1].forEach(function(x){m[x[0]]=x[1]});
    var a=g.filter(function(x){return m[x[0]]!=null}),b=a.map(function(x){return[x[0],m[x[0]]]});
    var r60=pearson(rets(a).slice(-60),rets(b).slice(-60)),r20=pearson(rets(a).slice(-20),rets(b).slice(-20));
    var pf=function(v){return(v[v.length-1][1]/v[Math.max(0,v.length-21)][1]-1)*100};
    el.innerHTML='<b>黄金 vs 美元指数</b>：60日 '+(r60==null?'--':r60.toFixed(2))+'，20日 '+(r20==null?'--':r20.toFixed(2))+'<div class="t">'+desc(r60)+'；近20日 黄金 '+sg(pf(a))+'%，美元指数 '+sg(pf(b))+'%</div>';
  }).catch(function(){})}
setTimeout(fix,14000);
})();(function(){
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function apply(){
  var box=document.getElementById('hl');if(!box)return;
  fetch('news.json?t='+Date.now()).then(function(r){return r.json()}).then(function(j){
    var m={};(j.items||[]).forEach(function(x){if(x.z)m[x.l]=x});
    Array.prototype.forEach.call(box.querySelectorAll('.news a'),function(a){
      var x=m[a.getAttribute('href')];
      if(x&&!a.dataset.zh){a.dataset.zh=1;a.innerHTML=esc(x.z)+'<span style="display:block;color:var(--mut);font-size:12.5px;margin-top:2px">'+esc(x.t)+'</span>'}})
  }).catch(function(){})}
setTimeout(apply,2500);setTimeout(apply,6000);
})();

;(function(){var h=document.querySelector('header');if(h)h.insertAdjacentHTML('beforeend','<a href="hl.html" style="color:#dcab3c;font-size:13px;text-decoration:none">实时行情 →</a>')})();
;(function(){document.head.insertAdjacentHTML('beforeend','<style>:root{--up:#34b370;--dn:#f0524f}</style>')})();
