/* 87：Edge 神經語音升級層（2027-01-01，使用者聽完瀏覽器 TTS 說「很 Google 小姐」）
   中文朗讀優先 Microsoft Edge 線上神經語音（zh-TW 曉臻／曉雨／雲哲，非官方用法），
   全免費、不串付費 TTS。真機直連 WSS 失敗，改打本站 Cloudflare Worker 代理 /api/tts
   合成（實測 200 audio/mpeg）。代理通了真機仍 Google 小姐的根源：iOS Safari 的
   Audio.play() 必須在點擊手勢內呼叫，先 fetch 合成（約 1 秒）再 play 授權已失效被擋
   （NotAllowedError）→ 退回瀏覽器。修法：點擊當下同步解鎖 AudioContext，音檔回來後
   用 WebAudio decodeAudioData 播放（解鎖後 async 播不受手勢限制）。
   畫面明確提示狀態：合成中／神經語音播放中／已退回瀏覽器聲音（附原因），不再默默退回。
   任何失敗自動退回 55 號瀏覽器 TTS，朗讀永遠不壞。音檔快取 IndexedDB。
   設定在家長專區「設定」分類朗讀設定。英文維持瀏覽器（逐字高亮）。 */
(function(){
"use strict";
var API="https://monster-academy.playhere888.workers.dev/api/tts";
var seq=0,MAX=160,KEEP=300,dbp=null,audioUrl="",audio=null,aborter=null,actx=null,source=null,statusTimer=null;
window.__edgeFallbackCount=0;
window.__edgeLastStatus="";
function cfg(){return window.__voiceCfgGet?window.__voiceCfgGet():{engine:"edge",rate:"normal",edgeVoice:"zh-TW-HsiaoChenNeural"}}
function rateKey(){var r=cfg().rate;return r==="slow"||r==="fast"?r:"normal"}
function ratePct(){var r=cfg().rate;return r==="slow"?"-25%":r==="fast"?"+15%":"-8%"}
function voiceName(){var v=cfg().edgeVoice||"";return v.indexOf("HsiaoYu")>=0?"曉雨":v.indexOf("YunJhe")>=0?"雲哲":"曉臻"}
/* ── 狀態提示（畫面明確顯示，不默默退回）── */
function setStatus(msg,sticky){
  window.__edgeLastStatus=msg;
  var line=document.getElementById("homeVoiceStatus");
  if(line)line.textContent=msg;
  var toast=document.getElementById("edgeVoiceToast");
  if(!toast){
    toast=document.createElement("div");toast.id="edgeVoiceToast";
    toast.setAttribute("role","status");
    toast.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:9999;"+
      "background:#14532d;color:#fff;font-weight:700;font-size:15px;padding:10px 18px;border-radius:999px;"+
      "box-shadow:0 4px 16px rgba(0,0,0,.25);max-width:92vw;text-align:center;pointer-events:none";
    document.body.appendChild(toast);
  }
  toast.textContent=msg;toast.style.display="block";
  if(statusTimer)clearTimeout(statusTimer);
  if(!sticky)statusTimer=setTimeout(function(){toast.style.display="none"},3200);
}
/* ── iOS 解鎖：必須在點擊手勢的同步呼叫鏈內 ── */
function unlock(){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(AC){
      if(!actx)actx=new AC();
      if(actx.state!=="running")actx.resume(); /* iPhone 來電或切 App 後是 interrupted */
      var buf=actx.createBuffer(1,1,22050);
      var s=actx.createBufferSource();s.buffer=buf;s.connect(actx.destination);s.start(0);
    }
  }catch(e){}
  try{
    if(!audio)audio=new Audio();
    audio.muted=true;
    var p=audio.play(); /* 手勢內先播一次（無 src 會失敗但完成解鎖） */
    if(p&&p.catch)p.catch(function(){});
    audio.pause();audio.muted=false;
  }catch(e){}
}
/* ── 音檔快取（IndexedDB）── */
function idb(){
  if(!dbp){
    dbp=new Promise(function(res,rej){
      var r=indexedDB.open("ma-edge-tts",1);
      r.onupgradeneeded=function(){r.result.createObjectStore("audio")};
      r.onsuccess=function(){r.result.onclose=function(){dbp=null};res(r.result)};r.onerror=function(){rej(r.error)};
    });
    dbp.catch(function(){dbp=null});
  }
  return dbp;
}
function cacheGet(key){
  return idb().then(function(db){return new Promise(function(res){
    var q=db.transaction("audio").objectStore("audio").get(key);
    q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)};
  })}).catch(function(){return null});
}
/* 最多留 KEEP 句，滿了就清掉重來，不會一直占手機空間 */
function cachePut(key,blob){
  idb().then(function(db){
    var st=db.transaction("audio","readwrite").objectStore("audio"),c=st.count();
    c.onsuccess=function(){if(c.result>=KEEP)st.clear();st.put(blob,key)};
  }).catch(function(){});
}
function stopSource(){
  if(source){try{source.onended=null;source.stop()}catch(e){}source=null}
  if(audio){try{audio.pause()}catch(e){}}
  if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=""}
}
/* 聲音通道沒開成功（沒按過畫面、剛講完電話）就當成沒播成，讓後面退回瀏覽器聲音，不要無聲卻顯示播放中 */
function awake(){
  if(actx.state==="running")return Promise.resolve();
  return Promise.race([Promise.resolve(actx.resume()),new Promise(function(r){setTimeout(r,800)})]).then(function(){
    if(actx.state!=="running"){var e=new Error("聲音沒打開");e.name="NotAllowedError";throw e}
  });
}
function playWebAudio(blob,my){
  return awake().then(function(){return blob.arrayBuffer()}).then(function(ab){
    return new Promise(function(res,rej){
      var done=false;
      var ok=function(decoded){
        if(done)return;done=true;
        if(my!==seq)return rej(new Error("superseded"));
        stopSource();
        source=actx.createBufferSource();source.buffer=decoded;
        source.connect(actx.destination);
        source.onended=function(){source=null;if(my===seq)res(true)};
        source.start(0);
        setStatus("✅ 神經語音（"+voiceName()+"）播放中");
      };
      var bad=function(e){if(!done){done=true;rej(e||new Error("decode-error"))}};
      var p;
      try{p=actx.decodeAudioData(ab,ok,bad)}catch(e){bad(e);return}
      if(p&&p.then)p.then(ok,bad);
    });
  });
}
function playElement(blob,my){
  return new Promise(function(res,rej){
    if(my!==seq)return rej(new Error("superseded"));
    stopSource();
    if(!audio)audio=new Audio();
    audioUrl=URL.createObjectURL(blob);audio.src=audioUrl;
    audio.onended=function(){res(true)};
    audio.onerror=function(){rej(new Error("play-error"))};
    var p=audio.play();
    if(p&&p.then)p.then(function(){setStatus("✅ 神經語音（"+voiceName()+"）播放中")},rej);
    else setStatus("✅ 神經語音（"+voiceName()+"）播放中");
  });
}
function play(blob,my){
  if(actx)return playWebAudio(blob,my).catch(function(e){
    if(my!==seq||(e&&e.message==="superseded"))throw e;
    return playElement(blob,my); /* WebAudio 解碼失敗再試 Audio 元素 */
  });
  return playElement(blob,my);
}
/* ── Worker 代理合成 ── */
function synthEdge(text,my){
  var url=API+"?voice="+encodeURIComponent(cfg().edgeVoice||"zh-TW-HsiaoChenNeural")+
    "&rate="+rateKey()+"&text="+encodeURIComponent(text);
  var mine=aborter=(typeof AbortController!=="undefined")?new AbortController():null;
  var timer=setTimeout(function(){if(mine)try{mine.abort()}catch(e){}},10000); /* 只取消自己這一句 */
  return fetch(url,mine?{signal:mine.signal}:undefined).then(function(r){
    if(my!==seq)throw new Error("superseded");
    if(!r.ok)throw new Error("tts-proxy-"+r.status);
    return r.blob();
  }).then(function(blob){
    clearTimeout(timer);
    if(!blob||blob.size<=500)throw new Error("empty-audio");
    return blob;
  },function(err){clearTimeout(timer);throw err});
}
var origSpeak=(typeof speakText==="function")?speakText:null;
function speakEdge(text,lang){
  text=String(text||"");
  if(window.__fracSay)text=window.__fracSay(text); /* 3/4 唸「4分之3」（81 號檔），要在斜線換成「或」之前 */
  var clean=window.__cleanForSpeech?window.__cleanForSpeech(text,false):text;
  if(!clean)return false;
  if(clean.length>MAX)return origSpeak(text,lang); /* 神經語音一次最多 160 字，更長的用瀏覽器聲音整段唸完 */
  window.stopSpeaking(); /* 前一句不管是哪種聲音都先停，才不會疊在一起 */
  unlock(); /* 同步解鎖，必須在手勢內、任何 await 之前 */
  var my=++seq;
  setStatus("🔊 神經語音（"+voiceName()+"）合成中…",true);
  var key=cfg().edgeVoice+"|"+ratePct()+"|"+clean;
  cacheGet(key).then(function(hit){
    if(hit)return play(hit,my);
    return synthEdge(clean,my).then(function(blob){
      cachePut(key,blob);return play(blob,my);
    });
  }).catch(function(err){
    if(my!==seq)return; /* 已被新朗讀/停止取代，不退回 */
    window.__edgeFallbackCount++;
    var why=(err&&err.name==="NotAllowedError")?"iOS 擋下自動播放":
      (err&&err.message)?err.message:"連不上";
    /* 先唸再顯示：origSpeak 開頭會呼叫 stopSpeaking，把提示收掉 */
    var spoke=origSpeak(text,lang);
    setStatus("⚠️ 神經語音沒播成（"+why+"），"+(spoke?"已退回瀏覽器聲音":"這台裝置也沒有瀏覽器聲音"));
  });
  return true;
}
if(origSpeak){
  speakText=function(text,lang){
    var en=/^en/i.test(lang||"");
    if(!en&&cfg().engine==="edge"&&window.fetch)
      return speakEdge(text,lang||"zh-TW");
    seq++;
    return origSpeak(text,lang);
  };
}
var origStop=window.stopSpeaking;
window.stopSpeaking=function(){
  seq++;
  if(aborter){try{aborter.abort()}catch(e){}aborter=null}
  stopSource();
  var toast=document.getElementById("edgeVoiceToast");
  if(toast)toast.style.display="none";
  if(origStop)origStop();
};
/* 合成中或播放中（37 號檔換新版前會看） */
function playing(){
  var t=document.getElementById("edgeVoiceToast");
  return !!source||!!(audio&&audioUrl&&!audio.paused&&!audio.ended)||!!(t&&t.style.display!=="none");
}
window.__edgeVoice={playing:playing,speak:speakEdge,cfg:cfg,api:API,unlock:unlock};
})();
