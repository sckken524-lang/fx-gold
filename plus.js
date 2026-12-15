(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var seq=0;
function jp(url,q,t){return new Promise(function(ok,no){
  var f='__p'+(++seq),s=document.createElement('script'),tm;
  function end(){clearTimeout(tm);try{delete window[f]}catch(e){window[f]=null}if(s.parentNode)s.parentNode.removeChild(s)}
  tm=setTimeout(function(){end();no(1)},t||10000);
  window[f]=function(d){end();ok(d)};
  s.onerror=function(){end();no(1)};
  s.src=url+'?'+q+'&cb='+f;document.head.appendChild(s)})}
var FX=[['CNH','美元/人民币(离岸)',4,['133.USDCNH','119.USDCNH']],['JPY','美元/日元',3,['119.USDJPY']],['MYR','美元/马来西亚林吉特',4,['119.USDMYR','133.USDMYR']],['EUR','欧元/美元',5,['119.EURUSD']],['GBP','英镑/美元',5,['119.GBPUSD']],['AUD','澳元/美元',5,['119.AUDUSD']]];
var IX=[['DJI','道琼斯',2,['100.DJIA']],['SPX','标普500',2,['100.SPX']],['NDX','纳斯达克',2,['100.NDX','100.IXIC']],['RUT','罗素2000',2,['100.RUT']]];
var EXTRA=[['UDI',['100.UDI']],['XAU',['122.XAU']],['XAG',['122.XAG']],['TNX',['171.US10Y']]];
var ALL=FX.concat(IX);
var st=document.createElement('style');
st.textContent='.pl{padding:10px 0;border-bottom:1px solid var(--line)}.pr{display:grid;grid-template-columns:1fr auto 76px;gap:8px;align-items:baseline}.pp{font-weight:600;text-align:right}.pc{text-align:right;font-size:14px}.pl svg{display:block;width:100%;height:36px;margin-top:6px}#sum{background:var(--card);border-radius:10px;padding:12px 14px;margin:14px 0 0;font-size:14px;line-height:1.7}#sum small{display:block;color:var(--mut);font-size:12px;margin-top:6px;line-height:1.5}';
document.head.appendChild(st);
var q=$('#q');if(!q)return;
q.insertAdjacentHTML('beforeend','<h2>美元与各国货币走势（近60日）</h2><div id="p_fx"></div><h2>美国四大股指（近60日）</h2><div id="p_ix"></div>');
var hero=$('.hero');
if(hero)hero.insertAdjacentHTML('afterend','<div id="sum">加载中…</div>');
var Q={},PICK={},HIST={};
function sg(v,d){return(v>0?'+':'')+v.toFixed(d)}
function cl(v){return v>0?'up':v<0?'dn':''}
function pick(it){for(var i=0;i<it[3].length;i++){var c=it[3][i].split('.')[1];if(Q[c]&&typeof Q[c].f2==='number'){PICK[it[0]]=it[3][i];return Q[c]}}return null}
function spark(v){
  if(!v||v.length<3)return'';
  var mn=Math.min.apply(null,v),mx=Math.max.apply(null,v),r=(mx-mn)||1;
  var pts=v.map(function(x,i){return(i/(v.length-1)*300).toFixed(1)+','+(34-(x-mn)/r*32).toFixed(1)}).join(' ');
  var col=v[v.length-1]>=v[0]?'var(--up)':'var(--dn)';
  return'<svg viewBox="0 0 300 36" preserveAspectRatio="none"><polyline points="'+pts+'" fill="none" stroke="'+col+'" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>'}
function draw(box,list){
  $(box).innerHTML=list.map(function(it){
    var d=pick(it);
    if(!d)return'<div class="pl"><div class="pr"><span>'+it[1]+'</span><span class="pp">--</span><span class="pc">暂无数据</span></div></div>';
    var h=HIST[it[0]],per=h&&h.length>1?'  近60日 '+sg((h[h.length-1]/h[0]-1)*100,1)+'%':'';
    return'<div class="pl"><div class="pr"><span>'+it[1]+'<small style="color:var(--mut);font-size:12px">'+per+'</small></span><span class="pp">'+d.f2.toFixed(it[2])+'</span><span class="pc '+cl(d.f3)+'">'+sg(d.f3,2)+'%</span></div>'+spark(h)+'</div>'}).join('')}
function summary(){
  var g=function(c){return Q[c]&&typeof Q[c].f3==='number'?Q[c]:null};
  var u=g('UDI'),L=[];
  if(u)L.push('美元指数 '+sg(u.f3,2)+'%，'+(u.f3>0.1?'美元偏强':u.f3<-0.1?'美元偏弱':'美元基本持平')+'。');
  var parts=[];
  [['JPY','日元',1],['CNH','人民币',1],['MYR','林吉特',1],['EUR','欧元',-1],['GBP','英镑',-1],['AUD','澳元',-1]].forEach(function(p){
    var it=ALL.filter(function(a){return a[0]===p[0]})[0],d=it&&Q[(PICK[p[0]]||'').split('.')[1]];
    if(d&&typeof d.f3==='number')parts.push(p[1]+sg(d.f3*p[2],2)+'%')});
  if(parts.length)L.push('美元兑各货币（正数=美元走强）：'+parts.join('，')+'。');
  var x=g('XAU'),s=g('XAG');
  if(x)L.push('黄金 '+sg(x.f3,2)+'%'+(s?'，白银 '+sg(s.f3,2)+'%':'')+'。');
  var ix=IX.map(function(a){var d=pick(a);return d?d.f3:null}).filter(function(v){return v!==null});
  if(ix.length){var av=ix.reduce(function(a,b){return a+b},0)/ix.length;L.push('美股四大指数平均 '+sg(av,2)+'%（最新交易日），按涨跌幅衡量风险偏好'+(av>0.3?'偏暖':av<-0.3?'偏冷':'中性')+'。')}
  var t=g('TNX');if(t)L.push('美债10年期收益率 '+t.f2.toFixed(3)+'%，变动 '+sg(t.f3,2)+'%。');
  $('#sum').innerHTML=(L.join('<br>')||'暂无数据')+'<small>以上是按涨跌幅自动生成的规则摘要，不是 AI 分析，也不构成投资建议。想要 AI 分析，请点「日历新闻」里的金色按钮，把数据复制给 Claude。</small>'}
function loadQ(){
  var ids=[];ALL.concat(EXTRA).forEach(function(a){(a[3]||a[1]).forEach(function(c){ids.push(c)})});
  return jp('https://push2.eastmoney.com/api/qt/ulist.np/get','fltt=2&invt=2&fields=f2,f3,f4,f12,f14&secids='+ids.join(',')).then(function(r){
    var d=r&&r.data&&r.data.diff;if(!d)throw 0;
    Q={};(Array.isArray(d)?d:Object.keys(d).map(function(k){return d[k]})).forEach(function(x){Q[x.f12]=x});
    draw('#p_fx',FX);draw('#p_ix',IX);summary()}).catch(function(){})}
function kl(id){return jp('https://push2his.eastmoney.com/api/qt/stock/kline/get','secid='+id+'&fields1=f1,f2,f3&fields2=f51,f53&klt=101&fqt=0&lmt=60&end=20500101',12000).then(function(r){return r.data.klines.map(function(x){return+x.split(',')[1]})})}
function loadH(){
  var jobs=ALL.map(function(it){var id=PICK[it[0]];if(!id)return Promise.resolve();return kl(id).then(function(v){HIST[it[0]]=v}).catch(function(){})});
  return Promise.all(jobs).then(function(){draw('#p_fx',FX);draw('#p_ix',IX)})}
var sec=$('#e');
if(sec){
  Array.prototype.forEach.call(sec.querySelectorAll('button'),function(b){if(b.textContent.indexOf('复制数据')>-1)b.style.display='none'});
  var btn=document.createElement('button');
  btn.textContent='复制全部数据，让 Claude 分析';
  btn.style.cssText='width:100%;margin-top:14px;padding:12px;border:0;border-radius:10px;background:#dcab3c;color:#1a1405;font:600 15px system-ui,sans-serif';
  sec.insertBefore(btn,sec.firstChild);
  var rows=function(sel){return Array.prototype.map.call(document.querySelectorAll(sel),function(r){return Array.prototype.map.call(r.children,function(c){return c.textContent.trim()}).filter(Boolean).join(' ')}).join('\n')};
  var pack=function(){
    var news=Array.prototype.map.call(document.querySelectorAll('#hl .news a'),function(a){var s=a.querySelector('span');return'- '+(s?s.textContent+'（'+a.firstChild.textContent+'）':a.textContent)}).slice(0,20).join('\n');
    var corr=Array.prototype.map.call(document.querySelectorAll('#corr .corr'),function(r){return r.innerHTML.replace(/<div[^>]*>/g,' ｜ ').replace(/<[^>]+>/g,'')}).join('\n');
    return'请你作为外汇、黄金与美股的市场分析师，用中文分析下面的实时数据和新闻。请回答：\n1）今日实盘走势总结（美元、日元、英镑、欧元、澳元、人民币、马来西亚林吉特、黄金、美股四大指数）；\n2）各品种的短线倾向（偏多/偏空/观望）和理由；\n3）情景式投资参考：“如果…则…”，并列出关键风险和风控思路，不要给确定性的买卖指令；\n4）接下来要留意的事件。\n请区分“数据显示的事实”和“你的推测”，并说明不确定性。\n\n【时间】'+new Date().toLocaleString()
    +'\n\n【自动摘要】\n'+$('#sum').innerText.split('以上是按涨跌幅')[0].trim()
    +'\n\n【贵金属、美元、美债】\n'+rows('#mainList .row')+'\n\n【主要货币对】\n'+rows('#fxList .row')
    +'\n\n【美元与各国货币走势】\n'+rows('#p_fx .pr')+'\n\n【美股四大指数】\n'+rows('#p_ix .pr')
    +'\n\n【货币强弱】\n'+rows('#str .bar')+'\n\n【黄金联动】\n'+corr+'\n\n【即将到来的事件】\n'+rows('#cal .ev')+'\n\n【最新新闻】\n'+(news||'（暂无）')};
  var cp=function(t){
    if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
    return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')?ok():no()}catch(e){no()}a.remove()})};
  btn.addEventListener('click',function(){
    cp(pack()).then(function(){btn.textContent='已复制，去粘贴给 Claude'},function(){btn.textContent='复制失败，请再点一次'});
    setTimeout(function(){btn.textContent='复制全部数据，让 Claude 分析'},2500)})}
loadQ().then(loadH).then(loadQ);
setInterval(function(){if(!document.hidden)loadQ()},30000);
})();
