/* 87：Edge 神經語音升級層（2027-01-01，使用者聽完瀏覽器 TTS 說「很 Google 小姐」）
   中文朗讀優先 Microsoft Edge 線上神經語音（zh-TW 曉臻／曉雨／雲哲，非官方用法），
   全免費、不串付費 TTS。真機直連 speech.platform.bing.com WSS 失敗（三聲音都退回
   Google 小姐），改打本站 Cloudflare Worker 代理 /api/tts 合成（Worker 端 Cache API
   快取）。任何失敗（代理未部署、連不上、逾時、無音檔）自動退回 55 號瀏覽器 TTS，
   朗讀永遠不壞。音檔快取 IndexedDB，同一句第二次直接播、不再連線。
   設定在家長專區「設定」分類的朗讀設定：可選 Edge 神經／瀏覽器聲音。英文維持瀏覽器（逐字高亮）。 */
(function(){
"use strict";
var API="https://monster-academy.playhere888.workers.dev/api/tts";
var seq=0,audio=null,aborter=null;
window.__edgeFallbackCount=0;
function cfg(){return window.__voiceCfgGet?window.__voiceCfgGet():{engine:"edge",rate:"normal",edgeVoice:"zh-TW-HsiaoChenNeural"}}
function rateKey(){var r=cfg().rate;return r==="slow"||r==="fast"?r:"normal"}
function ratePct(){var r=cfg().rate;return r==="slow"?"-25%":r==="fast"?"+15%":"-8%"}
/* ── 音檔快取（IndexedDB）── */
function idb(){
  return new Promise(function(res,rej){
    var r=indexedDB.open("ma-edge-tts",1);
    r.onupgradeneeded=function(){r.result.createObjectStore("audio")};
    r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)};
  });
}
function cacheGet(key){
  return idb().then(function(db){return new Promise(function(res){
    var q=db.transaction("audio").objectStore("audio").get(key);
    q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)};
  })}).catch(function(){return null});
}
function cachePut(key,blob){
  idb().then(function(db){
    db.transaction("audio","readwrite").objectStore("audio").put(blob,key);
  }).catch(function(){});
}
function play(blob,my){
  return new Promise(function(res,rej){
    if(my!==seq)return rej(new Error("superseded"));
    if(audio){try{audio.pause()}catch(e){}}
    audio=new Audio(URL.createObjectURL(blob));
    audio.onended=function(){res(true)};
    audio.onerror=function(){rej(new Error("play-error"))};
    var p=audio.play();
    if(p&&p.catch)p.catch(rej);
  });
}
/* ── Worker 代理合成 ── */
function synthEdge(text,my){
  var url=API+"?voice="+encodeURIComponent(cfg().edgeVoice||"zh-TW-HsiaoChenNeural")+
    "&rate="+rateKey()+"&text="+encodeURIComponent(text.slice(0,160));
  aborter=(typeof AbortController!=="undefined")?new AbortController():null;
  var timer=setTimeout(function(){if(aborter)try{aborter.abort()}catch(e){}},10000);
  return fetch(url,aborter?{signal:aborter.signal}:undefined).then(function(r){
    clearTimeout(timer);
    if(my!==seq)throw new Error("superseded");
    if(!r.ok)throw new Error("tts-proxy-"+r.status);
    return r.blob();
  }).then(function(blob){
    if(!blob||blob.size<=500)throw new Error("empty-audio");
    return blob;
  },function(err){clearTimeout(timer);throw err});
}
var origSpeak=(typeof speakText==="function")?speakText:null;
function speakEdge(text,lang){
  var my=++seq;
  var clean=window.__cleanForSpeech?window.__cleanForSpeech(text,false):text;
  if(!clean)return false;
  var key=cfg().edgeVoice+"|"+ratePct()+"|"+clean;
  cacheGet(key).then(function(hit){
    if(hit)return play(hit,my);
    return synthEdge(clean,my).then(function(blob){
      cachePut(key,blob);return play(blob,my);
    });
  }).catch(function(err){
    if(my!==seq)return; /* 已被新朗讀/停止取代，不退回 */
    window.__edgeFallbackCount++;
    if(origSpeak)origSpeak(text,lang);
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
  if(audio){try{audio.pause()}catch(e){}audio=null}
  if(origStop)origStop();
};
window.__edgeVoice={speak:speakEdge,cfg:cfg,api:API};
})();
