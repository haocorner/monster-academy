"use strict";
/* ═══ 84：刪重複模式＋升級（2026-12-31 使用者同意執行）═══
   原則：只收入口、保留所有 LS 進度欄位與引擎，家長專區不受影響。
   1 今天單主線＝今日路線（71）；學習路徑改「還想多練」摺疊、只留認知遊戲。
   2 錯題單出口：考前「錯題加強」改走打錯題魔王（wrongAll 同一組題）。
   3 弱點改名「練最弱科目」（家長指派弱點專練保留，統計見 66 weakAssign）。
   4 計時＋速算合一張卡（挑戰頁內切換，兩引擎都留）。
   5 列印三入口合一（學習單頁：日常／依單元／列印模擬考卷）。
   7 簽到被動：完成任一學習（recordAnswer）自動打卡。 */
(function(){
function $(id){return document.getElementById(id)}
var css=document.createElement("style");
css.textContent=[
".dedup-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}",
".dedup-tabs .pill{flex:1 1 140px;min-height:52px;font-size:17px}",
"#challenge #speed{padding:0;margin-top:6px}",
"#challenge #speed .speed-card{box-shadow:none}",
".dedup-print{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}",
".dedup-print .pill{flex:1 1 150px;min-height:52px;font-size:16.5px}"
].join("\n");
document.head.appendChild(css);

/* ── 1. 今天單主線：學習路徑 5 步導覽刪呈現，改「還想多練」 ── */
var training=$("training");
if(training){
  var h=training.querySelector(".sec-head h2");
  if(h)h.innerHTML=h.innerHTML.replace("今日學習路徑","還想多練");
  var p=training.querySelector(".sec-head p");
  if(p)p.textContent="今日路線做完還想多練？這裡有記憶翻牌和專注找找，換個方式動動腦。";
  var fold=training.querySelector(".fold-toggle");
  if(fold){fold.setAttribute("data-open-text","打開還想多練");
    var ft=fold.querySelector(".fold-text");if(ft)ft.textContent="打開還想多練";}
  var path=$("pathBox");if(path)path.style.display="none";
}

/* ── 2. 錯題單出口：考前錯題加強 → 打錯題魔王 ── */
var sprintWrong=$("sprintWrong");
if(sprintWrong){
  sprintWrong.addEventListener("click",function(e){
    e.preventDefault();e.stopImmediatePropagation();
    var wa=$("wrongAll");
    if(typeof openPlusTab==="function")openPlusTab("wrong",false);
    var wb=$("wrongbook");if(wb)wb.scrollIntoView({behavior:"smooth",block:"start"});
    if(wa)setTimeout(function(){wa.click()},350);
  },true);
  var lbl=$("sprintWrongLabel");
  if(lbl)new MutationObserver(function(){
    if(/錯題加強/.test(lbl.textContent))lbl.textContent=lbl.textContent.replace("錯題加強","打錯題魔王");
  }).observe(lbl,{childList:true,characterData:true,subtree:true});
}

/* ── 3. 弱點改名：家長結論一鍵按鈕（70 動態產生，委派改字） ── */
function renameWeak(root){
  (root||document).querySelectorAll("[data-ps-weak]").forEach(function(b){
    var subj=b.getAttribute("data-ps-weak")||"";
    var want="🎯 練最弱科目（"+subj+"）";
    if(b.textContent!==want)b.textContent=want;
  });
}
renameWeak();
if(window.MutationObserver)new MutationObserver(function(){renameWeak()})
  .observe(document.body,{childList:true,subtree:true});

/* ── 4. 計時＋速算合一張卡 ── */
var challenge=$("challenge"),speed=$("speed");
if(challenge&&speed){
  var panel=challenge.querySelector(".panel");
  var tabs=document.createElement("div");
  tabs.className="dedup-tabs";tabs.setAttribute("role","tablist");
  tabs.setAttribute("aria-label","限時挑戰種類");
  tabs.innerHTML='<button type="button" class="pill on" data-dedup-timed aria-selected="true">⏱ 計時挑戰</button>'
    +'<button type="button" class="pill" data-dedup-speed aria-selected="false">⚡ 速算挑戰</button>';
  var modeTabs=$("modeTabs");
  if(modeTabs)modeTabs.parentNode.insertBefore(tabs,modeTabs);
  else panel.insertBefore(tabs,panel.firstChild);
  speed.classList.remove("sec","pg-off");
  panel.appendChild(speed);
  speed.style.display="none";
  function showSpeed(on){
    speed.style.display=on?"":"none";
    ["modeTabs","chSetup","chPlay","chResult"].forEach(function(id){
      var el=$(id);if(el)el.style.display=on?"none":"";
    });
    var diff=challenge.querySelector("[data-diff-line]");
    if(diff)diff.style.display=on?"none":"";
    tabs.querySelector("[data-dedup-timed]").classList.toggle("on",!on);
    tabs.querySelector("[data-dedup-speed]").classList.toggle("on",on);
    tabs.querySelector("[data-dedup-timed]").setAttribute("aria-selected",String(!on));
    tabs.querySelector("[data-dedup-speed]").setAttribute("aria-selected",String(on));
  }
  tabs.addEventListener("click",function(e){
    if(e.target.closest("[data-dedup-speed]"))showSpeed(true);
    else if(e.target.closest("[data-dedup-timed]"))showSpeed(false);
  });
  window.__dedupShowSpeed=showSpeed;
  /* 舊連結 #speed 直達：切到挑戰頁並打開速算 */
  function checkHash(){
    if(location.hash==="#speed"){
      if(window.__showPage)window.__showPage("challenge");
      showSpeed(true);
      challenge.scrollIntoView({block:"start"});
    }
  }
  window.addEventListener("hashchange",checkHash);
  setTimeout(checkHash,0);
}

/* ── 5. 列印三入口合一（學習單頁） ── */
var worksheet=$("worksheet");
if(worksheet){
  var wp=worksheet.querySelector(".panel");
  var row=document.createElement("div");
  row.className="dedup-print no-print";row.setAttribute("role","group");
  row.setAttribute("aria-label","列印種類");
  row.innerHTML='<button type="button" class="pill on" data-print-kind="daily">🖨 日常學習單</button>'
    +'<button type="button" class="pill" data-print-kind="unit">🎯 依單元出卷</button>'
    +'<button type="button" class="pill" data-print-kind="exam">📝 列印模擬考卷</button>';
  wp.insertBefore(row,wp.firstChild);
  row.addEventListener("click",function(e){
    var b=e.target.closest("[data-print-kind]");if(!b)return;
    row.querySelectorAll(".pill").forEach(function(x){x.classList.toggle("on",x===b)});
    var kind=b.getAttribute("data-print-kind");
    if(kind==="exam"){
      var sp=$("sprintPaper");
      if(sp)sp.click();
      else if(typeof toast==="function")toast("模擬考卷準備中，請稍後再按一次");
      return;
    }
    var kinds=$("wsKinds");if(!kinds)return;
    var pills=[].slice.call(kinds.querySelectorAll(".pill"));
    var target=kind==="unit"
      ?pills.filter(function(x){return /依單元出卷/.test(x.textContent)})[0]
      :pills.filter(function(x){return !/依單元出卷/.test(x.textContent)})[0];
    if(target)target.click();
  });
  /* 考前衝刺的列印按鈕收掉，入口只留學習單頁（程式點擊仍可用） */
  var sp2=$("sprintPaper");if(sp2)sp2.style.display="none";
}

/* ── 7. 簽到被動：答任一題自動打卡（獎勵與紀錄同原本簽到） ── */
if(typeof recordAnswer==="function"&&window.dailySignin){
  var _rec=recordAnswer;
  recordAnswer=function(){
    var r=_rec.apply(this,arguments);
    try{
      if(!window.__previewMode&&!window.dailySignin.signedToday())
        window.dailySignin.doSignin();
    }catch(e){}
    return r;
  };
}
window.__dedupUpgrade={version:"2026-12-31"};
})();
