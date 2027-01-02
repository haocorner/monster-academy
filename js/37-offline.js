"use strict";
/* ═══════════ 離線使用＋自動換新版（2027-01-02 改成自動）═══════════
   - 註冊根目錄的 sw.js（舊網址 github.io 只負責搬家，不註冊）。
   - 版本檢查：打開時、切回來時（至少隔 30 秒）、每 30 分鐘，抓首頁比對 ma-version。離線抓不到就不管。
     主畫面圖示常叫回上次沒關的舊畫面、不會重新載入，所以「切回來」一定要查。
   - 有新版：先請 sw.js 把新版整套下載好（網路慢也不會又換回舊版），再等空檔自動重新載入：
     在首頁、或離開 10 分鐘以上才回來；沒有在作答／計時／模擬考／對戰／朗讀／錄音／打字／開彈窗／家長專區。
     新增一種「做到一半」的玩法時，要加進 playing()。
   - 重新載入前先存檔，並讀回來核對；沒存好就不換。
   - 同一個新版一天內只自動換一次（ma-auto-upd），換完還是舊的就改用下方的「點一下更新」。
   - 斷網／恢復時各提示一次。 */
(function(){
var KEY="monster-academy-progress-v1",TRIED="ma-auto-upd",DAY=864e5;
var me=document.currentScript&&document.currentScript.src||"";
var CUR=(me.match(/[?&]v=([0-9a-z]+)/i)||[])[1]||"";
var ok="serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")&&!/github\.io$/i.test(location.hostname);
if(ok){
  window.addEventListener("load",function(){
    navigator.serviceWorker.register("sw.js").catch(function(){});
  });
}
function $(id){return document.getElementById(id)}
function say(t){if(typeof toast==="function")toast(t)}

/* ── 現在能不能重新載入 ── */
function on(id){var e=$(id);return !!e&&!e.classList.contains("hidden")&&!e.hidden}
function seen(e){return e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden"}
/* 有做到一半的東西（就算人已經回到首頁，重新載入也會不見） */
function playing(){
  if(on("quizPlay")||on("chPlay")||(on("wrongPlay")&&$("wrongOpts")))return true; /* 錯題重練做完後 wrongPlay 還開著顯示結果，看有沒有選項 */
  if(window.__timedPlaying||window.speedTimer||window.contestRun||window.teachRun||window.weakRun||window.worldPlay)return true;
  var b=window.__battle&&window.__battle.state();
  return !!(b&&b.phase==="play");
}
var typed=new Set();
document.addEventListener("input",function(e){if(e.target&&e.target.tagName==="TEXTAREA")typed.add(e.target)},true);
function busy(){
  var c=document.body.classList,h=document.documentElement.classList,a=document.activeElement,i;
  if(window.__previewMode||window.__loadFailed||window.__autoRestoring||playing())return true;
  if(c.contains("parent-page")||c.contains("gate-open")||c.contains("eye-locked")||h.contains("paper-open")||h.contains("move-open"))return true;
  if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return true;
  var draft=false;typed.forEach(function(t){if(t.isConnected&&t.value.trim())draft=true});if(draft)return true;
  if(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending))return true;
  if(window.__edgeVoice&&window.__edgeVoice.playing())return true;
  if(window.speakListening||(window.mediaRecorder&&window.mediaRecorder.state==="recording"))return true;
  var ds=document.querySelectorAll('[aria-modal="true"],[role="dialog"],[role="alertdialog"],#petPanel,#letterNote.show,#maSplash');
  for(i=0;i<ds.length;i++)if(seen(ds[i]))return true;
  return false;
}
var touched=0,hiddenAt=0,away=true; /* away：剛打開、或離開 10 分鐘以上才回來，還沒碰過畫面 */
["pointerdown","touchstart","keydown","wheel"].forEach(function(n){
  window.addEventListener(n,function(){touched=Date.now();away=false},{capture:true,passive:true});
});
function calm(){
  var pg=document.documentElement.dataset.page;
  return !document.hidden&&(away||((!pg||pg==="home")&&Date.now()-touched>3000))&&!busy();
}

/* ── 先存檔，再讀回來核對 ── */
function saved(){
  try{
    var has=localStorage.getItem(KEY);
    if(typeof profile==="undefined"||!profile.pet||!profile.name||!profile.grade)return !has; /* 有存檔卻沒還原成功：不要動 */
    saveProgressNow();
    var a=decodeProgress(localStorage.getItem(KEY)),b=decodeProgress(encodeProgress());
    return ["profile","petState","stageProgress","dailyDone","learn"].every(function(k){return JSON.stringify(a[k])===JSON.stringify(b[k])});
  }catch(e){return false}
}
function tries(){
  var o={},out={};try{o=JSON.parse(localStorage.getItem(TRIED)||"{}")||{}}catch(e){}
  Object.keys(o).forEach(function(v){if(Date.now()-o[v]<DAY)out[v]=o[v]});
  return out;
}
function mark(v){
  try{var o=tries();o[v]=Date.now();localStorage.setItem(TRIED,JSON.stringify(o));return !!tries()[v]}catch(e){return false}
}

/* ── 請 sw.js 把新版整套存好 ── */
function prepare(){
  var c=ok&&navigator.serviceWorker.controller;
  if(!c)return Promise.resolve(""); /* 沒有離線快取的瀏覽器：重新載入一定走網路 */
  return new Promise(function(res,rej){
    var ch=new MessageChannel(),t=setTimeout(function(){rej(new Error("timeout"))},90000);
    ch.port1.onmessage=function(e){clearTimeout(t);if(e.data&&e.data.ok)res(e.data.ver);else rej(new Error("prepare"))};
    c.postMessage({type:"prepare"},[ch.port2]);
  });
}

/* ── 下方提示條：自動換不成時用 ── */
var bar=null,closed=false;
function hideBar(){if(bar){bar.remove();bar=null}}
function showBar(){
  if(bar||closed)return;
  bar=document.createElement("div");bar.className="update-bar";bar.setAttribute("role","status");
  bar.innerHTML='<span>怪獸學院有新版本了！</span><button type="button" class="btn solid">點一下更新</button><button type="button" class="update-x" aria-label="稍後再說">×</button>';
  document.body.appendChild(bar);
  var b=bar.querySelector(".btn"),s=bar.querySelector("span");
  b.onclick=function(){
    b.disabled=true;s.textContent="正在下載新版本…";
    (ready?Promise.resolve():prepare()).then(function(){
      if(!window.__loadFailed&&!window.__previewMode&&!saved())throw new Error("save");
      location.reload();
    }).catch(function(e){
      b.disabled=false;s.textContent=e&&e.message==="save"?"進度還沒存好，先不更新":"網路太慢，等一下再按一次";
    });
  };
  bar.querySelector(".update-x").onclick=function(){closed=true;hideBar()}; /* 下次切回來再提醒；空檔照樣自動換 */
}

/* ── 檢查 → 下載 → 等空檔 ── */
var lastCheck=0,found="",ready=false,loading=false,since=0,going=false,stuck=false;
function check(){
  if(!CUR||document.hidden||navigator.onLine===false||going)return;
  var now=Date.now();if(now-lastCheck<30*1000)return;lastCheck=now;
  fetch("index.html?check=1",{cache:"no-cache"}).then(function(r){return r.ok?r.text():""}).then(function(t){
    var v=(t.match(/name="ma-version" content="([0-9a-z]+)"/i)||[])[1];
    if(!v||going)return;
    if(v===CUR){found="";ready=false;hideBar();return} /* 新版被撤回 */
    if(v===found&&(ready||loading))return;
    found=v;ready=false;loading=true;stuck=false;since=Date.now();
    prepare().then(function(got){loading=false;ready=true;if(got)found=got;if(found===CUR)found=""},function(){
      loading=false;stuck=true;setTimeout(check,60*1000); /* 網路不穩，已抓到的會留著，1 分鐘後接著抓 */
    });
  }).catch(function(){});
}
function tick(){
  if(!found||document.hidden||going)return;
  var used=!!tries()[found];
  if(ready&&!used&&!stuck&&calm()){
    going=true;hideBar();say("正在換成最新版…");
    setTimeout(function(){
      if(calm()){
        if(saved()&&mark(found)){location.reload();return}
        stuck=true;
      }
      going=false;
    },700);
    return;
  }
  /* 作答中不打擾；其他時候等了 20 秒還換不成，就讓人自己點 */
  if(document.body.classList.contains("ma-answering")||window.__timedPlaying||window.speedTimer)hideBar();
  else if(used||stuck||Date.now()-since>20000)showBar();
}
window.__checkUpdate=function(){lastCheck=0;check()};
window.__update={busy:busy,playing:playing,calm:calm,saved:saved,state:function(){return {cur:CUR,found:found,ready:ready,stuck:stuck,bar:!!bar}}}; /* 測試用 */
function opened(){
  setTimeout(check,1500);
  /* 剛自動換好：說一聲，同一版只說一次（TRIED 的紀錄不刪，避免新舊兩版輪流換個不停） */
  try{
    if(tries()[CUR]&&localStorage.getItem(TRIED+"-told")!==CUR){
      localStorage.setItem(TRIED+"-told",CUR);
      setTimeout(function(){say("已經換成最新版，進度都在 ★")},1200);
    }
  }catch(e){}
}
if(document.readyState==="complete")opened();else window.addEventListener("load",opened);
setInterval(check,30*60*1000);
setInterval(tick,1000);
function back(){
  if(document.hidden)return;
  if(hiddenAt){if(Date.now()-hiddenAt>=10*60*1000)away=true;hiddenAt=0;closed=false;since=Date.now();stuck=false}
  check();
}
document.addEventListener("visibilitychange",function(){if(document.hidden)hiddenAt=Date.now();else back()});
window.addEventListener("pageshow",function(e){if(e.persisted)back()});
window.addEventListener("focus",back);

window.addEventListener("offline",function(){say("現在沒有網路，可以繼續練習，進度一樣會存在這台裝置。")});
window.addEventListener("online",function(){say("網路恢復了！");lastCheck=0;setTimeout(check,3000)});
})();
