/* 55：語音優化（2026-12-20；2027-01-01 改善機械音：自然音色評分挑選＋句間停頓＋語速音高微調）
   中文朗讀優先台灣腔（避開 zh-CN）、語音清單預載（iPhone 第一次常是空的）、
   語速三段（慢／正常／快）＋英文／中文聲音選擇＋停止朗讀，設定存裝置 ma-voice-v1；
   英文示範逐字高亮（boundary 事件＋語速估時雙軌，iOS 不送 boundary 也能跟）；
   長中文分句朗讀＋keepalive 防 Chrome 唸到一半停；
   辨識容錯：孩子常見混淆音（th→s、v→b、字尾 -ed/-s 漏唸）正規化後再評一次取高分。
   全部用瀏覽器內建語音、免費，錄音不進本站。 */
(function(){
"use strict";
function el(id){return document.getElementById(id)}
var synth=("speechSynthesis" in window)?window.speechSynthesis:null;

/* ── 設定 ── */
var KEY="ma-voice-v1",cfg={rate:"normal",enVoice:"",zhVoice:"",engine:"edge",edgeVoice:"zh-TW-HsiaoChenNeural"};
try{var saved=JSON.parse(localStorage.getItem(KEY)||"{}");
  if(saved&&typeof saved==="object"){cfg.rate=saved.rate||"normal";
    cfg.enVoice=saved.enVoice||"";cfg.zhVoice=saved.zhVoice||"";cfg.engine=saved.engine||"edge";cfg.edgeVoice=saved.edgeVoice||"zh-TW-HsiaoChenNeural"}}catch(e){}
function saveCfg(){try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}}
function rateFactor(){return cfg.rate==="slow"?0.75:cfg.rate==="fast"?1.2:1}

/* ── 語音清單預載 ── */
var voices=[];
function loadVoices(){if(synth)voices=synth.getVoices()||[];return voices}
loadVoices();
if(synth&&synth.addEventListener)synth.addEventListener("voiceschanged",function(){
  loadVoices();buildVoiceSelects();
});

/* ── 挑聲音：自然音色評分（2027-01-01 改善機械音）──
   優先 Microsoft/Google 的 Natural/Neural/Online 自然音色與 Apple Premium/Enhanced，
   台灣腔優先、避開 zh-CN；eSpeak/Eloquence/Compact 等機械音重罰、排最後。
   使用者在設定列自己選的聲音仍最優先（尊重選擇）。 */
function voiceScore(v,lang){
  var name=String(v&&v.name||""),vl=String(v&&v.lang||""),en=/^en/i.test(lang||""),sc=0;
  if(/natural|neural/i.test(name))sc+=70;
  if(/online/i.test(name))sc+=35;
  if(/premium|enhanced/i.test(name))sc+=45;
  if(/^google/i.test(name))sc+=40;
  if(/^microsoft/i.test(name))sc+=22;
  if(/espeak|festival|eloquence/i.test(name))sc-=120;
  if(/compact/i.test(name))sc-=70;
  if(/desktop/i.test(name))sc-=25;
  if(v&&v.localService===false)sc+=12; /* 雲端自然音色通常不機械 */
  if(en){
    if(/en[-_]US/i.test(vl))sc+=30;else if(/^en/i.test(vl))sc+=12;else sc-=80;
    if(/aria|jenny|ava|allison|samantha|susan|google us english/i.test(name))sc+=28;
    if(/zira|david|mark/i.test(name))sc-=12; /* 舊 SAPI 音色偏機械 */
  }else{
    if(/zh[-_]TW/i.test(vl))sc+=45;
    else if(/zh[-_]Hant/i.test(vl))sc+=38;
    else if(/zh[-_]HK/i.test(vl))sc+=2;
    else if(/zh[-_]CN/i.test(vl))sc-=55;
    else if(/^zh/i.test(vl))sc+=8;else sc-=80;
    if(/hsiaochen|hsiaoyu|yating|mei-?jia|美佳|雅婷|曉臻|曉雨/i.test(name))sc+=30;
    if(/huihui|kangkang|yaoyao/i.test(name))sc-=18; /* 舊大陸 SAPI 音色 */
  }
  return sc;
}
window.__voiceScore=voiceScore;
function byName(name){for(var i=0;i<voices.length;i++)if(voices[i].name===name)return voices[i];return null}
function pickVoice(lang){
  loadVoices();if(!voices.length)return null;
  var en=/^en/i.test(lang||"");
  var chosen=byName(en?cfg.enVoice:cfg.zhVoice);
  if(chosen)return chosen;
  var pool=voices.filter(function(v){
    return en?/^en/i.test(v.lang||""):/^zh/i.test(v.lang||"")});
  if(!pool.length)return null;
  pool.sort(function(a,b){return voiceScore(b,lang)-voiceScore(a,lang)});
  return pool[0];
}
window.__pickVoice=pickVoice;

/* ── 長中文分句：照標點切、合併成不超過約 18 字的段落，句間留停頓比較像真人 ── */
function splitZh(text){
  var parts=String(text).match(/[^。！？；：，、…]+[。！？；：，、…]?/g)||[String(text)];
  var out=[],cur="";
  parts.forEach(function(p){
    if(cur&&cur.length+p.length>18){out.push(cur);cur=p}else cur+=p;
  });
  if(cur)out.push(cur);
  return out.length?out:[String(text)];
}

/* ── 逐字高亮（英文示範）── */
var hlTimers=[];
function clearHighlight(){
  hlTimers.forEach(clearTimeout);hlTimers=[];
  var w=el("speakWord");if(!w)return;
  w.querySelectorAll(".vw.on").forEach(function(s){s.classList.remove("on")});
}
function setupHighlight(text){
  var w=el("speakWord");
  if(!w||w.textContent.trim()!==String(text).trim())return null;
  var words=String(text).trim().split(/\s+/);
  w.innerHTML=words.map(function(word){
    return '<span class="vw">'+word.replace(/[&<>"]/g,function(c){
      return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})+"</span>";
  }).join(" ");
  return w.querySelectorAll(".vw");
}
function highlightAt(spans,idx){
  if(!spans)return;
  spans.forEach(function(s,i){s.classList.toggle("on",i===idx)});
}
function scheduleHighlight(spans,rate){
  if(!spans||spans.length<2)return;
  var t=0;
  spans.forEach(function(s,i){
    var word=s.textContent;
    hlTimers.push(setTimeout(function(){highlightAt(spans,i)},t));
    t+=(340+word.length*55)/Math.max(rate,0.3);
  });
  hlTimers.push(setTimeout(clearHighlight,t+400));
}

/* ── keepalive：Chrome 長句唸到一半會停，定期 pause/resume（iOS 不用）── */
var keepTimer=0;
var isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||
  (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function startKeepalive(){
  stopKeepalive();
  if(isIOS||!synth)return;
  keepTimer=setInterval(function(){
    if(!synth.speaking&&!synth.pending){stopKeepalive();return}
    if(!synth.paused){synth.pause();synth.resume()}
  },8000);
}
function stopKeepalive(){if(keepTimer){clearInterval(keepTimer);keepTimer=0}}
window.stopSpeaking=function(){
  if(typeof speakSeq!=="undefined")speakSeq++;
  clearHighlight();stopKeepalive();
  if(synth)try{synth.cancel()}catch(e){}
};

/* ── 朗讀主函式（包裝 05/43 的 speakText）── */
function cleanForSpeech(text,en){
  var t=String(text||"")
    .replace(/[★☆▶►●○■□▲△◆◇♥♡⚔️⏹🐢✨🎯🔊📢]/gu," ")
    .replace(/\.{3,}|…+/g,"，")
    .replace(/([。！？；：，、,.!?;:])\1+/g,"$1")
    .replace(/\s+/g," ").trim();
  if(!en)t=t.replace(/[／/]/g,"或").replace(/[～~]/g,"到")
    .replace(/\(([^)]{1,12})\)/g,"，$1，").replace(/（([^）]{1,12})）/g,"，$1，");
  return t;
}
window.__cleanForSpeech=cleanForSpeech;
var speakSeq=0;
function speakPlus(text,lang,slow){
  if(!synth)return false;
  text=String(text||"").trim();if(!text)return false;
  lang=lang||"zh-TW";
  var en=/^en/i.test(lang);
  if(!en&&window.__fracSay)text=window.__fracSay(text); /* 3/4 唸「4分之3」（81 號檔） */
  text=cleanForSpeech(text,en);if(!text)return false;
  try{
    window.stopSpeaking();
    var seq=++speakSeq;
    var low=(typeof currentGrade==="number"&&currentGrade<=2);
    /* 語速略放慢、音高回 1（舊版英文 1.05 偏尖細機械感） */
    var base=en?(slow?0.6:(low?0.8:0.85)):(low?0.86:0.92);
    var rate=Math.min(1.5,Math.max(0.4,base*rateFactor()));
    var chunks=en?[text]:splitZh(text);
    var spans=en?setupHighlight(text):null;
    var scheduled=false;
    function speakChunk(ci){
      if(seq!==speakSeq)return; /* 已被新朗讀/停止取代 */
      if(ci>=chunks.length){stopKeepalive();return}
      var chunk=chunks[ci];
      var u=new SpeechSynthesisUtterance(chunk);
      u.lang=en?"en-US":"zh-TW";u.rate=rate;u.pitch=1;u.volume=1;
      var voice=pickVoice(lang);
      if(voice)try{u.voice=voice}catch(e){}
      if(en&&spans){
        u.onboundary=function(e){
          if(typeof e.charIndex!=="number")return;
          var upto=text.slice(0,e.charIndex).trim();
          var idx=upto?upto.split(/\s+/).length-1:0;
          hlTimers.forEach(clearTimeout);hlTimers=[];
          highlightAt(spans,Math.min(idx,spans.length-1));
        };
        u.onstart=function(){if(!scheduled){scheduled=true;scheduleHighlight(spans,rate)}};
      }
      u.onend=function(){
        if(en&&spans)hlTimers.push(setTimeout(clearHighlight,350));
        if(ci>=chunks.length-1){stopKeepalive();return}
        /* 句間停頓：句號長一點、逗號短一點，像真人換氣 */
        var pause=/[。！？]$/.test(chunk)?240:/[，、；：]$/.test(chunk)?130:90;
        setTimeout(function(){speakChunk(ci+1)},pause);
      };
      u.onerror=function(){stopKeepalive()};
      synth.speak(u);
    }
    /* 語音清單還沒載入（iPhone/Chrome 第一次常空）→ 等一下再唸，才挑得到自然音色 */
    loadVoices();
    if(!voices.length){
      var waited=false;
      var go=function(){if(!waited){waited=true;speakChunk(0)}};
      if(synth.addEventListener)synth.addEventListener("voiceschanged",go,{once:true});
      setTimeout(go,350);
    }else speakChunk(0);
    if(!en&&text.length>60)startKeepalive();
    return true;
  }catch(e){return false}
}
if(typeof speakText==="function"){
  speakText=function(text,lang){return speakPlus(text,lang,false)};
}
window.speakEnSlow=function(text){return speakPlus(text,"en-US",true)};

/* ── 辨識容錯：混淆音正規化後再評一次 ── */
function confuseNorm(s){
  return String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ")
    .split(/\s+/).filter(Boolean).map(function(w){
      w=w.replace(/th/g,"s").replace(/v/g,"b");
      if(w.length>3)w=w.replace(/(ed|es|s)$/,"");
      return w;
    }).join(" ");
}
window.__confuseNorm=confuseNorm;
if(typeof scoreSpeak==="function"&&typeof window.__scoreSpeak2==="function"){
  var _score=scoreSpeak;
  scoreSpeak=function(target,heardList){
    var best=_score(target,heardList);
    try{
      var r=window.__scoreSpeak2(confuseNorm(target),
        (heardList||[]).map(confuseNorm));
      if(r.stars>best){best=r.stars;window.__lastSpeakMiss=r.miss}
    }catch(e){}
    return best;
  };
}

/* ── 設定列 UI（跟讀區）── */
/* 家長專區的中文聲音：神經語音和手機內建放同一個選單（86 號檔處理選擇） */
var EDGE_ZH=[["zh-TW-HsiaoChenNeural","曉臻（女聲，推薦）"],["zh-TW-HsiaoYuNeural","曉雨（女聲）"],["zh-TW-YunJheNeural","雲哲（男聲）"]];
function zhMerged(sel,list){
  var edge=cfg.engine!=="browser",now=edge?"edge:"+cfg.edgeVoice:"web:"+cfg.zhVoice;
  function opt(v,t){v=String(v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");t=String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");return '<option value="'+v+'">'+t+"</option>"}
  sel.innerHTML='<optgroup label="像真人的聲音（要網路）">'+EDGE_ZH.map(function(v){return opt("edge:"+v[0],v[1])}).join("")+
    '</optgroup><optgroup label="手機內建的聲音">'+opt("web:","自動挑最好的")+
    list.map(function(v){return opt("web:"+v.name,v.name)}).join("")+"</optgroup>";
  sel.value=now;
  if(sel.selectedIndex<0)sel.value=edge?"edge:"+EDGE_ZH[0][0]:"web:"; /* 存的聲音這台沒有 */
}
function buildVoiceSelects(){
  [["voiceEnSel","en"],["voiceZhSel","zh"],["homeVoiceEnSel","en"],["homeVoiceZhSel","zh"]].forEach(function(pair){
    var sel=el(pair[0]);if(!sel)return;
    loadVoices();
    var list=voices.filter(function(v){
      return pair[1]==="en"?/^en[-_]/i.test(v.lang||""):/^zh/i.test(v.lang||"");
    });
    var wrap=sel.parentNode;
    if(list.length<2&&pair[0].indexOf("home")!==0){if(wrap)wrap.style.display="none";return}
    if(wrap)wrap.style.display="";
    var cur=pair[1]==="en"?cfg.enVoice:cfg.zhVoice;
    list.sort(function(a,b){return voiceScore(b,pair[1]==="en"?"en-US":"zh-TW")-voiceScore(a,pair[1]==="en"?"en-US":"zh-TW")});
    if(pair[0]==="homeVoiceZhSel"){zhMerged(sel,list);return}
    sel.innerHTML='<option value="">自動挑最好的</option>'+list.map(function(v,i){
      return '<option value="'+v.name.replace(/"/g,"&quot;")+'"'+
        (v.name===cur?" selected":"")+">"+(i===0?"推薦・":"")+v.name+"（"+v.lang+"）</option>";
    }).join("");
  });
}
window.__voiceCfgGet=function(){return {rate:cfg.rate,enVoice:cfg.enVoice,zhVoice:cfg.zhVoice,engine:cfg.engine,edgeVoice:cfg.edgeVoice}};
window.__voiceCfgSet=function(part){
  if(!part)return;
  if(part.rate)cfg.rate=part.rate;
  if("enVoice" in part)cfg.enVoice=part.enVoice||"";
  if("zhVoice" in part)cfg.zhVoice=part.zhVoice||"";
  if(part.engine)cfg.engine=part.engine;
  if(part.edgeVoice)cfg.edgeVoice=part.edgeVoice;
  saveCfg();buildVoiceSelects();
  document.querySelectorAll(".voice-rate").forEach(function(x){
    x.classList.toggle("on",x.dataset.rate===cfg.rate)});
};
window.__buildVoiceSelects=buildVoiceSelects;
function buildUI(){
  var listen=el("speakListen");
  if(!listen||el("voiceBar"))return;
  var bar=document.createElement("div");
  bar.id="voiceBar";bar.className="voice-bar";
  bar.innerHTML=
    '<span class="voice-label">語速</span>'+
    '<span class="voice-rates" role="group" aria-label="朗讀語速">'+
    [["slow","慢"],["normal","正常"],["fast","快"]].map(function(r){
      return '<button type="button" class="voice-rate'+(cfg.rate===r[0]?" on":"")+
        '" data-rate="'+r[0]+'">'+r[1]+"</button>";
    }).join("")+"</span>"+
    '<button type="button" class="voice-stop" id="voiceStop">⏹ 停止朗讀</button>'+
    '<label class="voice-sel-wrap">英文聲音 <select id="voiceEnSel" aria-label="英文聲音"></select></label>'+
    '<label class="voice-sel-wrap">中文聲音 <select id="voiceZhSel" aria-label="中文聲音"></select></label>';
  var actions=listen.closest(".qactions")||listen.parentNode;
  actions.parentNode.insertBefore(bar,actions.nextSibling);
  bar.querySelectorAll(".voice-rate").forEach(function(b){
    b.onclick=function(){window.__voiceCfgSet({rate:b.dataset.rate})}; /* 家長專區的語速按鈕一起換 */
  });
  el("voiceStop").onclick=function(){window.stopSpeaking()};
  el("voiceEnSel").onchange=function(){window.__voiceCfgSet({enVoice:this.value})};
  el("voiceZhSel").onchange=function(){window.__voiceCfgSet({zhVoice:this.value})};
  buildVoiceSelects();
}
if(document.readyState==="loading")
  document.addEventListener("DOMContentLoaded",buildUI);
else buildUI();
})();
