/* 87：Edge 神經語音升級層（2027-01-01，使用者聽完瀏覽器 TTS 說「很 Google 小姐」）
   中文朗讀優先 Microsoft Edge 線上神經語音（zh-TW 曉臻／曉雨／雲哲，非官方用法），
   全免費、不串付費 TTS。任何失敗（連不上、逾時、無音檔）自動退回 55 號瀏覽器 TTS，
   朗讀永遠不壞。音檔快取 IndexedDB，同一句第二次直接播、不再連線。
   設定在家長專區卡「⚙️ 設定」：可選 Edge 神經／瀏覽器聲音。英文維持瀏覽器（逐字高亮）。 */
(function(){
"use strict";
var TOKEN="6A5AA1D4EAFF4E9FB37E23D68491D6F4";
var seq=0,audio=null,ws=null;
window.__edgeFallbackCount=0;
function cfg(){return window.__voiceCfgGet?window.__voiceCfgGet():{engine:"edge",rate:"normal",edgeVoice:"zh-TW-HsiaoChenNeural"}}
function ratePct(){var r=cfg().rate;return r==="slow"?"-25%":r==="fast"?"+15%":"-8%"}
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0")}).join("")}
function sha256(t){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(hex)}
function gec(){
  var ticks=Date.now()/1000+11644473600;
  ticks-=ticks%300;ticks*=1e7;
  return sha256(ticks.toFixed(0)+TOKEN).then(function(h){return h.toUpperCase()});
}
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
function synthEdge(text,my){
  return gec().then(function(g){
    return new Promise(function(res,rej){
      var connId=(crypto.randomUUID?crypto.randomUUID():""+Date.now()+Math.random()).replace(/-/g,"");
      var url="wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1"+
        "?TrustedClientToken="+TOKEN+"&ConnectionId="+connId+
        "&Sec-MS-GEC="+g+"&Sec-MS-GEC-Version=1-143.0.3650.75";
      var chunks=[],done=false;
      var timer=setTimeout(function(){finish(new Error("timeout"))},7000);
      function finish(err,blob){
        if(done)return;done=true;clearTimeout(timer);
        try{if(ws)ws.close()}catch(e){}
        if(err)rej(err);else res(blob);
      }
      try{ws=new WebSocket(url)}catch(e){return finish(e)}
      ws.binaryType="arraybuffer";
      ws.onopen=function(){
        var ts=new Date().toISOString();
        ws.send("X-Timestamp:"+ts+"\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n"+
          '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}');
        var ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='zh-TW'>"+
          "<voice name='"+cfg().edgeVoice+"'><prosody pitch='+0Hz' rate='"+ratePct()+"' volume='+0%'>"+
          esc(text)+"</prosody></voice></speak>";
        ws.send("X-RequestId:"+connId+"\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:"+ts+"Z\r\nPath:ssml\r\n\r\n"+ssml);
      };
      ws.onmessage=function(e){
        if(my!==seq)return finish(new Error("superseded"));
        if(typeof e.data==="string"){
          if(e.data.indexOf("turn.end")>=0){
            var blob=new Blob(chunks,{type:"audio/mpeg"});
            if(blob.size>500)finish(null,blob);else finish(new Error("empty-audio"));
          }
        }else{
          var b=new Uint8Array(e.data);
          var hlen=(b[0]<<8)|b[1];
          chunks.push(b.slice(2+hlen));
        }
      };
      ws.onerror=function(){finish(new Error("ws-error"))};
      ws.onclose=function(){if(!done)finish(new Error("ws-closed"))};
    });
  });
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
    if(!en&&cfg().engine==="edge"&&window.WebSocket&&window.crypto&&crypto.subtle)
      return speakEdge(text,lang||"zh-TW");
    seq++;
    return origSpeak(text,lang);
  };
}
var origStop=window.stopSpeaking;
window.stopSpeaking=function(){
  seq++;
  if(audio){try{audio.pause()}catch(e){}audio=null}
  try{if(ws)ws.close()}catch(e){}
  if(origStop)origStop();
};
window.__edgeVoice={speak:speakEdge,cfg:cfg};
})();
