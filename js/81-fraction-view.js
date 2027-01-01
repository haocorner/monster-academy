"use strict";
/* ═══════════ 分數用課本的上下寫法（2026-12-28）═══════════
   題庫和出題程式的分數都是文字「3/4」，看起來像斜線除法。這裡只改「顯示」：
   題目、選項、提示、解析、錯題本、學習單裡的 3/4 → 上下分數，3又1/4 → 3¼ 的帶分數寫法。
   原文字（斜線、又）藏在標籤裡，textContent 不變，所以判斷答案、配對、朗讀都不受影響。
   只處理 SEL 內的文字，「第 3 / 10 題」、日期 2027/1/11 都不會被改。 */
(function(){
if(!window.MutationObserver||!document.createTreeWalker)return;
var SEL="#qText,#chQ,#contestQ,#speedQ,.qtext,.type-q,.trial-q,.sim-q,.boss-q,.wi-q,.wrong-item p,.contest-wrong p,.contest-passage,.wronglist,"+
  ".opt,.bt-q,.bt-opt,.bt-feed,[data-bossans],.pv-left,.pv-right,.pv-claim,.teach-answer,"+
  ".hint-row,.hint-box,.stuck-help,.concept-mini,.feedback,.trial-fb,.sim-fb,#bossFb,"+
  ".ans-qt,.ans-body,.sp-line .lb,#spPosTxt,.ws-preview,.paper-q,.paper-o,.paper-a";
var SKIP="script,style,textarea,input,svg,.mfrac,.zy,button.speak-btn";
var N="\\d+(?:\\.\\d+)?|□";
/* 1 前一字、2 整數、3 又、4 分子、5 分母 */
function rx(){return new RegExp("(^|[^\\d./A-Za-wyz□])(?:(\\d+)(\\s*又\\s*))?("+N+"|_{2,})/("+N+"|_{2,})(?![\\d/A-Za-wyz□]|\\.\\d|\\s*題)","g")}
function span(cls,t){var s=document.createElement("span");s.className=cls;s.textContent=t;return s}
function blank(t){return /^_/.test(t)?"____":t}
function make(whole,and,n,d){
  var f=span("mfrac","");
  if(whole){f.appendChild(span("mf-w",whole));f.appendChild(span("mf-s",and))}
  var v=span("mf-v","");
  v.appendChild(span("mf-n",blank(n)));v.appendChild(span("mf-s","/"));v.appendChild(span("mf-d",blank(d)));
  f.appendChild(v);
  if(!/_|□/.test(n+d)){f.setAttribute("role","img");f.setAttribute("aria-label",(whole?whole+"又":"")+d+"分之"+n)}
  return f;
}
function convert(node){
  var s=node.nodeValue,p=node.parentNode;
  if(!p||s.indexOf("/")<0)return;
  /* 學習單填好答案時「6」和「/8」是分開的兩段，也合成一個分數 */
  var pv=node.previousSibling,m0=s.match(/^\/(\d+)(?![\d/.])/);
  if(m0&&pv&&pv.nodeType===1&&pv.className==="ws-ans-keep"&&/^\d+$/.test(pv.textContent)){
    var g=span("mfrac",""),v=span("mf-v",""),top=span("mf-n","");
    p.insertBefore(g,pv);top.appendChild(pv);v.appendChild(top);v.appendChild(span("mf-s","/"));v.appendChild(span("mf-d",m0[1]));g.appendChild(v);
    node.nodeValue=s=s.slice(m0[0].length);
  }
  var re=rx(),m,last=0,frag=document.createDocumentFragment(),hit=false;
  while((m=re.exec(s))){
    if(!/\d/.test(m[4]+m[5]))continue;
    var at=m.index+m[1].length;
    if(at>last)frag.appendChild(document.createTextNode(s.slice(last,at)));
    frag.appendChild(make(m[2],m[3],m[4],m[5]));
    last=re.lastIndex;hit=true;
  }
  if(!hit)return;
  if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));
  /* 題目框是 flex：直接塞會把一句話拆成好幾欄，先包一層 */
  if(/flex|grid/.test(getComputedStyle(p).display)){var w=span("mf-run","");w.appendChild(frag);frag=w}
  p.replaceChild(frag,node);
}
function apply(root){
  if(!root)return;
  if(root.nodeType===3){if(root.nodeValue.indexOf("/")>=0&&ok(root.parentNode))convert(root);return}
  if(root.nodeType!==1||root.textContent.indexOf("/")<0)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];
  while(w.nextNode())if(w.currentNode.nodeValue.indexOf("/")>=0)list.push(w.currentNode);
  list.forEach(function(n){if(n.parentNode&&ok(n.parentNode))convert(n)});
}
function ok(el){return !!(el&&el.closest&&el.closest(SEL)&&!el.closest(SKIP))}
window.__fracView=apply;
/* 朗讀：3/4 唸「4分之3」，不會被唸成日期或斜線 */
window.__fracSay=function(t){
  return String(t).replace(rx(),function(all,pre,w,and,n,d){return /_|□/.test(n+d)?all:pre+(w?w+"又":"")+d+"分之"+n});
};
new MutationObserver(function(list){
  for(var i=0;i<list.length;i++){var a=list[i].addedNodes;for(var j=0;j<a.length;j++)if(a[j].isConnected)apply(a[j])}
}).observe(document.body,{childList:true,subtree:true});
apply(document.body);
})();
