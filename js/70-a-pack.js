"use strict";
/* ═══════════ A 包：首屏減負（2026-12-22）═══════════
   1. （已移除）首頁金句卡的主按鈕：2026-12-22 使用者選「首頁留金句，提醒改驚嘆號在右下入口提醒」。
   2. 面板貨幣說明一行：經驗升級・金幣餵食・星星裝扮。
   3. 家長專區第一屏結論：本週最弱科目／單元一句話＋一鍵弱點專練。
   4. 冷啟動喚醒畫面收尾（splash 在 index.html 內嵌，本檔載入完成即淡出移除）。
   驚嘆號只留一個主提醒在 69 號檔處理。 */
(function(){

/* ── 4. 冷啟動喚醒畫面：程式都載入了，淡出移除 ── */
var splash=document.getElementById("maSplash");
if(splash){
  splash.classList.add("done");
  setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash)},450);
}

function hasMe(){return typeof profile!=="undefined"&&profile&&profile.name&&profile.pet}
function dueCount(){try{return typeof dueReviews==="function"?dueReviews().length:0}catch(e){return 0}}
function esc2(s){return typeof esc==="function"?esc(s):String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}

var css=document.createElement("style");
css.textContent=[
"#petPanel .pp-currency{margin:7px 0 0;text-align:center;font-size:12px;font-weight:800;color:#6b7c78;letter-spacing:.02em;white-space:nowrap}",
".ps-conclusion{margin-top:10px;background:#f2f8f4;border:1.5px solid #dcebe4;border-radius:16px;padding:12px 14px}",
".ps-conclusion p{margin:0;font-size:15.5px;line-height:1.6;color:#2c4a43;font-weight:700}",
".ps-conclusion p b{color:#1f6f5f}",
".ps-conclusion .btn{margin-top:10px;min-height:48px;width:100%;font-size:16px}"
].join("\n");
document.head.appendChild(css);

/* ── 2. 面板貨幣說明一行 ── */
(function(){
  var stats=document.querySelector("#petPanel .pet-stats");
  if(!stats||document.querySelector("#petPanel .pp-currency"))return;
  var p=document.createElement("p");
  p.className="pp-currency";
  p.textContent="💎 經驗升級・🪙 金幣餵食・⭐ 星星裝扮";
  stats.parentNode.insertBefore(p,stats.nextSibling);
})();

/* ── 3. 家長第一屏結論＋一鍵專練 ── */
function weekWeak(){
  var since=Date.now()-7*86400000,bySubj={},byUnit={};
  (typeof LS!=="undefined"&&Array.isArray(LS.answerLog)?LS.answerLog:[]).forEach(function(a){
    if(!a||a.t<since||!a.subj)return;
    var s=bySubj[a.subj]||(bySubj[a.subj]={c:0,t:0});s.t++;if(a.right)s.c++;
    if(a.unit){var k=a.subj+"・"+a.unit;var u=byUnit[k]||(byUnit[k]={c:0,t:0,subj:a.subj,unit:a.unit});u.t++;if(a.right)u.c++}
  });
  function worst(map,min){
    var best=null;
    Object.keys(map).forEach(function(k){
      var v=map[k];if(v.t<min)return;
      var r=v.c/v.t;
      if(!best||r<best.rate||(r===best.rate&&v.t>best.t))best={key:k,rate:r,c:v.c,t:v.t,subj:v.subj||k,unit:v.unit||""};
    });
    return best;
  }
  var unit=worst(byUnit,4),subj=worst(bySubj,3);
  if(unit&&unit.rate<0.85)return{kind:"unit",subj:unit.subj,unit:unit.unit,rate:unit.rate,c:unit.c,t:unit.t};
  if(subj&&subj.rate<0.85)return{kind:"subj",subj:subj.subj,unit:"",rate:subj.rate,c:subj.c,t:subj.t};
  if(subj)return{kind:"good",subj:subj.subj,rate:subj.rate,c:subj.c,t:subj.t};
  return null;
}
function addConclusion(){
  var sum=document.getElementById("parentSummary");
  if(!sum||sum.querySelector(".ps-conclusion"))return;
  if(document.body.classList.contains("parent-demo"))return;
  var w=weekWeak(),due=dueCount(),wrong=(typeof LS!=="undefined"&&LS.wrong)?LS.wrong.length:0;
  var box=document.createElement("div");box.className="ps-conclusion";
  if(w&&w.kind!=="good"){
    var pct=Math.round(w.rate*100);
    box.innerHTML="<p>📌 本週結論：最需要加強的是 <b>"+esc2(w.kind==="unit"?w.subj+"・"+w.unit:w.subj)+"</b>（近 7 天答對率 "+pct+"%，"+w.c+"／"+w.t+" 題）。建議今天陪孩子做一回合 <b>"+esc2(w.subj)+"弱點專練</b>，約 5 分鐘就好。</p>"
      +'<button type="button" class="btn solid" data-ps-weak="'+esc2(w.subj)+'">🎯 一鍵開始'+esc2(w.subj)+"弱點專練</button>";
  }else if(w){
    box.innerHTML="<p>📌 本週結論：答滿 3 題的科目都答得不錯（最低的 <b>"+esc2(w.subj)+"</b> 也有 "+Math.round(w.rate*100)+"%）。"+(due?"今天有 <b>"+due+" 題</b>間隔複習到期，做完今日任務就會一起複習。":"維持每天一回合就很好，不用加量。")+"</p>"
      +'<button type="button" class="btn solid" data-ps-mission="1">▶ 開始今天任務</button>';
  }else{
    box.innerHTML="<p>📌 本週結論：近 7 天作答還不夠多，先陪孩子完成一回合，這裡就會指出最需要加強的科目和單元。"+(wrong?"錯題本目前有 <b>"+wrong+" 題</b>待重練。":"")+"</p>"
      +'<button type="button" class="btn solid" data-ps-mission="1">▶ 開始今天任務</button>';
  }
  sum.appendChild(box);
  var wb=box.querySelector("[data-ps-weak]");
  if(wb)wb.addEventListener("click",function(){
    if(typeof startWeakPractice==="function")startWeakPractice(wb.getAttribute("data-ps-weak"));
  });
  var mb=box.querySelector("[data-ps-mission]");
  if(mb)mb.addEventListener("click",function(){
    var back=document.getElementById("parentBackBtn");
    if(document.body.classList.contains("parent-page")&&back)back.click();
    if(typeof startTodayMission==="function")setTimeout(startTodayMission,80);
  });
}
var sumEl=document.getElementById("parentSummary");
if(sumEl&&window.MutationObserver){
  new MutationObserver(function(){addConclusion()}).observe(sumEl,{childList:true});
}
addConclusion();
window.__aPack={addConclusion:addConclusion,weekWeak:weekWeak};
})();
