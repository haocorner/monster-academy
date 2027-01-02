"use strict";
/* ═══ 88：家長專區「設定」版面（2027-01-02 起集中在這裡排）═══
   各功能仍由原本的檔案建立並放進 #parentCat-eye，本檔只負責：
   分組、每列的名稱和「目前狀態」、重覆的東西收在同一列。元件 id 和事件都不變。
   要加新設定：在 GROUPS 加一列，填元件 id 和 val（回傳右邊的狀態文字）。沒列到的元件會自動排在最下面，不會不見。 */
(function(){
var host=document.getElementById("parentCat-eye");
if(!host||document.getElementById("settingsList"))return;
function $(id){return document.getElementById(id)}
function box(id){var e=$(id);return e&&e.closest(".progress-code")}
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function cloudOn(){try{return JSON.parse(ls("ma-cloud-v1")||"{}")}catch(e){return{}}}

/* 備份：備份檔為主，進度碼和雲端收在下面 */
function sub(title,nodes){
  var d=document.createElement("details");d.className="pfold pfold-sm";
  d.innerHTML="<summary><b></b></summary>";d.querySelector("b").textContent=title;
  var inn=document.createElement("div");inn.className="set-sub";d.appendChild(inn);
  nodes.forEach(function(n){if(n)inn.appendChild(n)});
  return d;
}
function backup(){
  var b=box("progressCode");if(!b)return[];
  var ta=$("progressCode"),acts=$("makeCode")&&$("makeCode").closest(".qactions"),qr=$("qrMoveBtn")&&$("qrMoveBtn").parentNode;
  var tip=$("backupTip");if(tip)b.insertBefore(tip,b.firstChild);
  var desc=ta&&ta.previousElementSibling;
  b.appendChild(sub("用進度碼搬",[desc&&desc.tagName==="P"?desc:null,ta,acts,qr]));
  var c=$("cloudSyncBox");if(c)b.appendChild(sub("雲端自動備份",[c]));
  return[b];
}
function calendar(){
  var c=$("calSettings");if(!c)return[];
  var list=$("calAdminList"),form=c.querySelector(".admin-grid"),acts=$("calSave")&&$("calSave").closest(".qactions"),msg=$("calFormMsg");
  c.appendChild(list);c.appendChild(msg);
  var d=sub("新增行程",[form,acts]);d.id="calFormFold";c.appendChild(d);
  return[c];
}
function phone(){
  var i=$("parentInviteBox"),l=$("parentLinkBox");
  return[i,l&&sub("家長專區連結",[l])];
}
function friend(){
  var h=$("cloudParentBox"),f=$("parentFriendBox");
  if(!f){f=document.createElement("div");f.id="parentFriendBox"} /* 47 號檔會畫在這裡 */
  if(h){h.textContent="";h.appendChild(f);return[h]}
  return[f];
}
function days(){
  var s=cloudOn();if(s.conflict&&s.token)return"要處理";
  if(s.token&&s.auto)return"雲端自動";
  var t=+ls("ma-last-backup")||0;if(!t)return"還沒備份";
  var d=Math.floor((Date.now()-t)/864e5);return d<=0?"今天備份過":d+" 天前";
}
var VOICE={"zh-TW-HsiaoChenNeural":"曉臻","zh-TW-HsiaoYuNeural":"曉雨","zh-TW-YunJheNeural":"雲哲"};
var GROUPS=[
 ["使用習慣",[
  ["護眼休息","eye",function(){return[$("eyeCareSettings")]},function(){var c=LS.eyeCare;return c&&c.enabled?"玩 "+c.playMin+" 分，休 "+c.restMin+" 分":"已關閉"}],
  ["朗讀聲音","speaker",function(){return[$("parentSettingsPanel")]},function(){var c=window.__voiceCfgGet?window.__voiceCfgGet():{};
    return(c.engine==="browser"?"手機內建":VOICE[c.edgeVoice]||"曉臻")+"，"+({slow:"慢",fast:"快"}[c.rate]||"正常")}],
  ["行事曆","calendar-sun",calendar,function(){var n=(LS.calEvents||[]).length;return n?n+" 個行程":"還沒有行程"}],
  ["節慶主題","calendar-star",function(){return[$("festSettings")]},function(){var o=window.__festOverride||"",s=$("festModeSelect");
    if(!o)return"自動";if(o==="none")return"平常版";
    var t=s&&s.querySelector('option[value="'+o+'"]');return t?t.textContent.replace(/^一直顯示|（.*$/g,""):"固定"}]]],
 ["手機與備份",[
  ["連接爸媽手機","heart-house",phone,function(){var L=window.__parentLink;if(!L)return"";
    if(L.linked())return"已連接孩子";
    var m=/已連接 (\d+) 支/.exec(($("linkedPhonesText")||{}).textContent||"");
    return m?"已連接 "+m[1]+" 支":L.state().childToken?"":"還沒連接"}],
  ["備份與換手機","download",backup,days],
  ["好同學","paw",friend,function(){if(!cloudOn().token)return"登入雲端才能用";var t=$("parentFriendToggle");return t?(t.checked?"開放中":"已關閉"):""}]]],
 ["帳號",[
  ["孩子檔案","name-tag",function(){return[$("kidsParent")]},function(){var n=window.__kids?window.__kids.load().kids.length:0;return n+1+" 位"}],
  ["家長密碼","lock",function(){return[box("parentCodeNew")]},function(){return LS.parentCodeHash?"已設定":"還沒設定"}],
  ["刪除帳號","exit",function(){return[$("delAccount")]},function(){return""}]]]
];
var wrap=document.createElement("div");wrap.id="settingsList";wrap.className="set-list";
var rows=[];
GROUPS.forEach(function(g){
  var t=document.createElement("h4"),card=document.createElement("div");
  t.className="set-title";t.textContent=g[0];card.className="set-card";
  g[1].forEach(function(r){
    var els=r[2]().filter(Boolean);if(!els.length)return;
    var d=document.createElement("details");d.className="pfold set-row";d.setAttribute("data-set",r[0]);
    d.innerHTML='<summary><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#ic-'+r[1]+'"/></svg><b></b><small></small></summary><div class="set-body"></div>';
    d.querySelector("b").textContent=r[0];
    var body=d.querySelector(".set-body");
    els.forEach(function(e){body.appendChild(e);
      /* 和列名重覆的小標題不再顯示 */
      var h=e.querySelector(":scope > h4");if(h)h.hidden=true});
    rows.push([d.querySelector("small"),r[3]]);card.appendChild(d);
  });
  if(card.children.length){wrap.appendChild(t);wrap.appendChild(card)}
});
/* 插在標題和提示之後；沒列到的元件留在後面 */
var at=host.querySelector(":scope > .parent-cat-head"),note=host.querySelector(":scope > .parent-phone-note");
at=note||at;host.insertBefore(wrap,at?at.nextSibling:host.firstChild);

function refresh(){rows.forEach(function(r){var t="";try{t=r[1]()}catch(e){}if(r[0].textContent!==t)r[0].textContent=t})}
window.__settingsRefresh=refresh;
refresh();
function later(){setTimeout(refresh,60)}
host.addEventListener("click",later);host.addEventListener("change",later);
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest('.pg-btn,#parentHomeSettings,#parentSetupSave,#adminUnlock'))later()});
if(typeof restoreProgress==="function"){var _r=restoreProgress;restoreProgress=function(){var x=_r.apply(this,arguments);later();return x}}
/* 新增或改完行程就把表單收起來，看得到上面的清單 */
var save=$("calSave");
if(save)save.addEventListener("click",function(){if(!$("calTitle").value&&!$("calStart").value)$("calFormFold").open=false});
})();
