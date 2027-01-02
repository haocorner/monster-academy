/* 86：首頁家長專區卡第三顆「⚙️ 設定」按鈕（2027-01-01）
   按設定直接跳到家長專區「設定」分類；朗讀設定是其中一列（排列在 88 號檔）。
   2027-01-02：原本「朗讀方式／Edge 聲音／中文聲音」三個選單合成一個「中文聲音」，
   存檔仍是 55 號同一套 ma-voice-v1（engine、edgeVoice、zhVoice），舊設定照用。
   既有「連接爸媽手機」「在這支手機看報告」不動。 */
(function(){
"use strict";
function el(id){return document.getElementById(id)}
function cfg(){return window.__voiceCfgGet?window.__voiceCfgGet():{rate:"normal"}}
function set(part){if(window.__voiceCfgSet)window.__voiceCfgSet(part)}
function build(){
  var btns=el("parentHomeBtns");
  if(!btns||el("parentHomeSettings"))return;
  var b=document.createElement("button");
  b.className="btn ghost";b.id="parentHomeSettings";b.type="button";
  b.style.cssText="padding:10px 20px;font-size:15px";
  b.setAttribute("aria-label","到家長專區設定");
  b.textContent="⚙️ 設定";
  btns.appendChild(b);

  var panel=document.createElement("div");
  panel.id="parentSettingsPanel";panel.className="progress-code";
  panel.innerHTML=
    '<div class="admin-grid">'+
    '<div class="admin-field"><label for="homeVoiceZhSel">中文聲音</label><select id="homeVoiceZhSel"></select></div>'+
    '<div class="admin-field"><label for="homeVoiceEnSel">英文聲音</label><select id="homeVoiceEnSel"></select></div></div>'+
    '<div class="set-rate" role="group" aria-label="朗讀語速"><span>語速</span>'+
      [["slow","慢"],["normal","正常"],["fast","快"]].map(function(r){
        return '<button type="button" class="voice-rate'+(cfg().rate===r[0]?" on":"")+
          '" data-rate="'+r[0]+'">'+r[1]+"</button>";
      }).join("")+
    "</div>"+
    '<div class="qactions">'+
      '<button type="button" class="btn solid" id="homeVoiceTryZh">試聽中文</button>'+
      '<button type="button" class="btn solid" id="homeVoiceTryEn">試聽英文</button>'+
      '<button type="button" class="btn ghost" id="homeVoiceStop">停止</button>'+
    "</div>"+
    '<p id="homeVoiceStatus" class="type-note" role="status">選了馬上生效，只影響這台裝置。沒有網路時會自動改用手機內建的聲音。</p>';
  /* 放進家長專區「設定」，位置在 88 號檔 */
  var eye=el("parentCat-eye");
  if(eye)eye.appendChild(panel);

  b.onclick=function(){
    if(window.__openParentPage){
      window.__openParentPage("eye");
      if(window.__buildVoiceSelects)window.__buildVoiceSelects();
    }else{
      location.search="?parent=eye";
    }
  };
  /* 中文聲音合成一個選單：edge:代號＝神經語音，web:名稱＝手機內建（web: 空的＝自動挑） */
  el("homeVoiceZhSel").onchange=function(){
    var v=this.value;
    if(v.indexOf("edge:")===0)set({engine:"edge",edgeVoice:v.slice(5)});
    else set({engine:"browser",zhVoice:v.slice(4)});
  };
  el("homeVoiceEnSel").onchange=function(){set({enVoice:this.value})};
  panel.querySelectorAll(".voice-rate").forEach(function(x){
    x.onclick=function(){set({rate:x.dataset.rate})};
  });
  el("homeVoiceTryZh").onclick=function(){
    if(typeof speakText==="function")speakText("你好，我是怪獸學院的朗讀聲音，陪你一起快樂學習。","zh-TW");
  };
  el("homeVoiceTryEn").onclick=function(){
    if(typeof speakText==="function")speakText("Hello! Let's learn together.","en-US");
  };
  el("homeVoiceStop").onclick=function(){if(window.stopSpeaking)window.stopSpeaking()};
  if(window.__buildVoiceSelects)window.__buildVoiceSelects();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);
else build();
})();
