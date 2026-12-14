(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var NEWS=[];
var old=$('#news'),sec=$('#e');
if(!old||!sec)return;
old.style.display='none';
if(old.previousElementSibling&&old.previousElementSibling.tagName==='H2')old.previousElementSibling.style.display='none';
var box=document.createElement('div');
box.innerHTML='<h2>全球财经新闻</h2><div id="hl"><div class="empty">加载中…</div></div><p class="note" id="hlnote"></p>';
old.parentNode.insertBefore(box,old);
var btn=document.createElement('button');
btn.textContent='复制数据，让 Claude 分析';
btn.style.cssText='width:100%;margin-top:14px;padding:12px;border:0;border-radius:10px;background:#dcab3c;color:#1a1405;font:600 15px system-ui,sans-serif';
sec.insertBefore(btn,sec.firstChild);

function ago(d){if(!d)return'';var m=Math.round((Date.now()-new Date(d))/6e4);if(isNaN(m))return'';return m<60?m+' 分钟前':m<1440?Math.round(m/60)+' 小时前':Math.round(m/1440)+' 天前'}
function lines(sel){return Array.prototype.map.call(document.querySelectorAll(sel),function(r){return Array.prototype.map.call(r.children,function(c){return c.textContent.trim()}).filter(Boolean).join(' ')}).join('\n')}
function corr(){return Array.prototype.map.call(document.querySelectorAll('#corr .corr'),function(r){return r.innerHTML.replace(/<div[^>]*>/g,' ｜ ').replace(/<[^>]+>/g,'')}).join('\n')}
function pack(){
  return '请你作为外汇与黄金市场分析师，用中文分析下面的实时数据和新闻（新闻标题是英文）。请回答：1）今天市场的主线逻辑；2）黄金、美元、日元、欧元、英镑各自的短线倾向和关键风险；3）接下来要留意的事件。请区分“数据显示的事实”和“你的推测”，并说明不确定性。\n\n'
  +'【时间】'+new Date().toLocaleString()+'\n\n【贵金属与美元】\n'+lines('#mainList .row')
  +'\n\n【主要货币对】\n'+lines('#fxList .row')+'\n\n【货币强弱（今日涨跌折算）】\n'+lines('#str .bar')
  +'\n\n【黄金联动】\n'+corr()+'\n\n【即将到来的事件】\n'+lines('#cal .ev')
  +'\n\n【最新新闻标题】\n'+(NEWS.length?NEWS.slice(0,20).map(function(x){return'- ['+x.s+'] '+x.t}).join('\n'):'（暂无）')}
function copy(t){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')?ok():no()}catch(e){no()}a.remove()})}
btn.addEventListener('click',function(){
  copy(pack()).then(function(){btn.textContent='已复制，去粘贴给 Claude'},function(){btn.textContent='复制失败，请再点一次'});
  setTimeout(function(){btn.textContent='复制数据，让 Claude 分析'},2500)});

fetch('news.json?t='+Date.now()).then(function(r){return r.json()}).then(function(j){
  NEWS=(j.items||[]).filter(function(x){return/^https:\/\//.test(x.l)});
  $('#hl').innerHTML=NEWS.length?NEWS.slice(0,15).map(function(x){
    return'<div class="news"><time>'+esc(x.s)+(x.d?' · '+ago(x.d):'')+'</time><a href="'+esc(x.l)+'" target="_blank" rel="noopener" style="color:inherit;text-decoration:none">'+esc(x.t)+'</a></div>'}).join(''):'<div class="empty">新闻文件是空的，请稍后再试。</div>';
  $('#hlnote').textContent='新闻更新于 '+(ago(j.updated)||'刚刚')+'，每 30 分钟自动更新，标题为英文原文。'
}).catch(function(){$('#hl').innerHTML='<div class="empty">还没有新闻文件。请先在仓库的 Actions 页面手动运行一次 update-news。</div>'});
})();
