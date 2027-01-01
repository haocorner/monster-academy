/* 86：首頁家長專區卡第三顆「⚙️ 設定」按鈕（2027-01-01）
   使用者指定：按設定直接跳到家長專區「設定」分類（護眼・備份・密碼那格），
   朗讀設定面板就放在該分類裡，不在首頁展開。
   面板內容：朗讀聲音選擇（中文／英文下拉，推薦標示沿用 55 號評分排序）、
   語速慢／正常／快、中文＋英文試聽。設定走 55 號同一套 ma-voice-v1，即時生效。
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
    '<h4 style="margin:0 0 10px;color:var(--green);font-size:17px">⚙️ 朗讀設定</h4>'+
    '<label style="display:block;font-weight:700;margin-bottom:10px">中文朗讀方式 '+
      '<select id="homeVoiceEngine" aria-label="中文朗讀方式" style="display:block;width:100%;max-width:100%;margin-top:6px;font-size:15px;padding:10px;border-radius:10px">'+
      '<option value="edge"'+(cfg().engine!=="browser"?" selected":"")+'>推薦・Edge 神經語音（自然真人感）</option>'+
      '<option value="browser"'+(cfg().engine==="browser"?" selected":"")+'>瀏覽器聲音</option></select></label>'+
    '<label style="display:block;font-weight:700;margin-bottom:10px">Edge 聲音 '+
      '<select id="homeEdgeVoiceSel" aria-label="Edge 聲音" style="display:block;width:100%;max-width:100%;margin-top:6px;font-size:15px;padding:10px;border-radius:10px">'+
      [["zh-TW-HsiaoChenNeural","推薦・曉臻（女聲）"],["zh-TW-HsiaoYuNeural","曉雨（女聲）"],["zh-TW-YunJheNeural","雲哲（男聲）"]].map(function(v){
        return '<option value="'+v[0]+'"'+(cfg().edgeVoice===v[0]?" selected":"")+">"+v[1]+"</option>"}).join("")+
      '</select></label>'+
    '<label style="display:block;font-weight:700;margin-bottom:10px">中文聲音 '+
      '<select id="homeVoiceZhSel" aria-label="中文聲音" style="display:block;width:100%;max-width:100%;margin-top:6px;font-size:15px;padding:10px;border-radius:10px"></select></label>'+
    '<label style="display:block;font-weight:700;margin-bottom:10px">英文聲音 '+
      '<select id="homeVoiceEnSel" aria-label="英文聲音" style="display:block;width:100%;max-width:100%;margin-top:6px;font-size:15px;padding:10px;border-radius:10px"></select></label>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">'+
      '<span style="font-weight:700">語速</span>'+
      [["slow","慢"],["normal","正常"],["fast","快"]].map(function(r){
        return '<button type="button" class="voice-rate'+(cfg().rate===r[0]?" on":"")+
          '" data-rate="'+r[0]+'" style="padding:8px 18px;font-size:15px;border:2px solid #cfe6d8;border-radius:999px">'+r[1]+"</button>";
      }).join("")+
    "</div>"+
    '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
      '<button type="button" class="btn solid" id="homeVoiceTryZh" style="padding:10px 20px;font-size:15px">🔊 試聽中文</button>'+
      '<button type="button" class="btn solid" id="homeVoiceTryEn" style="padding:10px 20px;font-size:15px">🔊 試聽英文</button>'+
      '<button type="button" class="btn ghost" id="homeVoiceStop" style="padding:10px 20px;font-size:15px">⏹ 停止</button>'+
    "</div>"+
    '<p id="homeVoiceStatus" role="status" style="margin:10px 0 0;font-weight:800;font-size:15px;color:var(--green)">按試聽中文，這裡會顯示現在播的是哪種聲音。</p>'+
    '<p style="margin:6px 0 0;color:var(--muted);font-weight:700;font-size:13px">中文朗讀走神經語音代理合成（曉臻／曉雨／雲哲），連不上時自動退回瀏覽器聲音並在上面寫明原因，朗讀不會中斷；選了馬上生效，存這台裝置。</p>';
  /* 面板放進家長專區「設定」分類（eye），排在分類標題之後、其他設定之前 */
  var eye=el("parentCat-eye");
  if(eye){
    var head=eye.querySelector(".parent-cat-head");
    if(head&&head.nextSibling)eye.insertBefore(panel,head.nextSibling);
    else eye.appendChild(panel);
  }else{
    panel.hidden=true;
    btns.parentNode.parentNode.appendChild(panel);
  }

  b.onclick=function(){
    if(window.__openParentPage){
      window.__openParentPage("eye");
      if(window.__buildVoiceSelects)window.__buildVoiceSelects();
      setTimeout(function(){
        panel.scrollIntoView({behavior:"smooth",block:"start"});
      },80);
    }else{
      location.search="?parent=eye";
    }
  };
  el("homeVoiceEngine").onchange=function(){set({engine:this.value})};
  el("homeEdgeVoiceSel").onchange=function(){set({edgeVoice:this.value})};
  el("homeVoiceZhSel").onchange=function(){set({zhVoice:this.value})};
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
