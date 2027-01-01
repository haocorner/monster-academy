"use strict";
/* ═══ 85：雙人對戰（2026-12-31 使用者核准柔和版設計圖）═══
   同裝置輪流答題：答對攻擊扣血、連對3題起爆擊、答錯被反擊。
   題目依年級從現有題庫抽四選一；作答走 recordAnswer 進錯題本/家長專區。
   勝方 +5★、敗方安慰 +2★（award 進既有星星），不排名、不公開輸贏。 */
(function(){
function $(id){return document.getElementById(id)}
var challenge=$("challenge"); if(!challenge) return;
var css=document.createElement("style");
css.textContent=[
".bt-entry{width:100%;min-height:60px;font-size:20px;font-weight:800;border-radius:18px;border:2.5px solid #3a3630;background:#f3e3d3;color:#3a3630;cursor:pointer;margin:0 0 14px}",
".bt-wrap{scroll-margin-top:96px;background:#fbf6ee;border:2.5px solid #3a3630;border-radius:20px;padding:14px;margin:0 0 14px}",
".bt-time{display:flex;align-items:center;gap:10px;background:#fff;border:2.5px solid #3a3630;border-radius:999px;padding:6px 14px;font-weight:800;font-size:18px;margin-bottom:12px}",
".bt-timebar{flex:1;height:16px;background:#f1e7d8;border-radius:999px;overflow:hidden}",
".bt-timebar i{display:block;height:100%;background:linear-gradient(90deg,#e8c98a,#dfa08a);border-radius:999px;transition:width .2s linear}",
".bt-arena{display:flex;align-items:flex-end;gap:6px}",
".bt-side{flex:1;text-align:center;min-width:0}",
".bt-name{display:inline-block;padding:4px 18px;border-radius:999px;border:2.5px solid #3a3630;font-weight:800;font-size:18px}",
".bt-side.p1 .bt-name{background:#f2d7d5}.bt-side.p2 .bt-name{background:#d3e2ec}",
".bt-hp{display:flex;align-items:center;gap:4px;margin:6px 2px;font-weight:800;font-size:14px}",
".bt-hpbar{flex:1;height:14px;background:#fff;border:2px solid #3a3630;border-radius:999px;overflow:hidden}",
".bt-hpbar i{display:block;height:100%;background:#a9c48a;transition:width .5s}",
".bt-hpbar i.low{background:#dfa08a}",
".bt-art{height:128px;display:flex;align-items:flex-end;justify-content:center}",
".bt-art svg{height:128px;width:auto;max-width:100%}",
".bt-side.turn .bt-art{animation:btBounce 1s ease-in-out infinite}",
".bt-side.hit .bt-art{animation:btHit .5s}",
".bt-side.atk .bt-art{animation:btAtk .5s}",
"@keyframes btBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}",
"@keyframes btHit{0%,100%{transform:translateX(0)}25%{transform:translateX(-9px) rotate(-3deg)}60%{transform:translateX(6px)}}",
"@keyframes btAtk{0%,100%{transform:translateX(0)}40%{transform:translateX(14px) scale(1.06)}}",
".bt-vs{align-self:center;font-weight:900;font-size:26px;background:#f3e3b8;border:2.5px solid #3a3630;border-radius:14px;padding:2px 8px;transform:rotate(-4deg)}",
".bt-turn{text-align:center;font-size:19px;font-weight:800;margin:10px 0 4px}",
".bt-q{background:#fff;border:2.5px solid #3a3630;border-radius:18px;padding:16px;font-size:21px;font-weight:700;line-height:1.5;margin:8px 0 12px;word-break:break-word}",
".bt-subj{display:inline-block;background:#f3e3b8;border:2px solid #3a3630;border-radius:999px;padding:1px 12px;font-size:15px;font-weight:800;margin-bottom:8px}",
".bt-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
".bt-opt{min-height:62px;font-size:20px;font-weight:800;border-radius:16px;border:2.5px solid #3a3630;cursor:pointer;color:#3a3630;padding:8px;word-break:break-word}",
".bt-opt:nth-child(1){background:#f2d7d5}.bt-opt:nth-child(2){background:#d3e2ec}.bt-opt:nth-child(3){background:#d9e6cf}.bt-opt:nth-child(4){background:#f3e3b8}",
".bt-opt.right{outline:4px solid #7fae7d}.bt-opt.wrong{opacity:.45;text-decoration:line-through}",
".bt-opt:disabled{cursor:default}",
".bt-feed{text-align:center;font-size:18px;font-weight:800;min-height:28px;margin:12px 0 4px}",
".bt-pick{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 12px}",
".bt-pick button{min-height:52px;padding:6px 16px;font-size:17px;font-weight:800;border-radius:999px;border:2.5px solid #3a3630;background:#fff;cursor:pointer;color:#3a3630}",
".bt-pick button.on{background:#f3e3b8}",
".bt-lab{text-align:center;font-weight:800;font-size:17px;margin-top:8px}",
".bt-big{width:100%;min-height:60px;font-size:20px;font-weight:800;border-radius:18px;border:2.5px solid #3a3630;background:#a9c48a;color:#3a3630;cursor:pointer;margin-top:8px}",
".bt-quit{width:100%;min-height:50px;font-size:17px;font-weight:700;border-radius:16px;border:2px solid #b8ab94;background:#fff;color:#6b6252;cursor:pointer;margin-top:10px}",
"@media(max-width:380px){.bt-art,.bt-art svg{height:104px}.bt-q{font-size:19px}.bt-opt{font-size:18px}}"
].join("\n");
document.head.appendChild(css);

var panel=challenge.querySelector(".panel");
var entry=document.createElement("button");
entry.type="button";entry.className="bt-entry";entry.id="btEntry";
entry.textContent="⚔️ 雙人對戰（同一台手機輪流答）";
var wrap=document.createElement("div");
wrap.className="bt-wrap";wrap.id="btWrap";wrap.style.display="none";
var tabs=panel.querySelector(".dedup-tabs");
if(tabs){tabs.parentNode.insertBefore(entry,tabs.nextSibling);entry.parentNode.insertBefore(wrap,entry.nextSibling);}
else{panel.insertBefore(wrap,panel.firstChild);panel.insertBefore(entry,wrap);}

var MONS=(typeof PETS!=="undefined"?PETS:[]).filter(function(p){return p.planet==="gulu"});
if(!MONS.length)MONS=[{id:"coral",name:"姊姊"},{id:"tri",name:"三三"}];
var S=null,timer=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function grade(){return (typeof profile!=="undefined"&&profile&&profile.grade)||3}
var speedOn=false;
function showBattle(on){
  var was=wrap.style.display!=="none";
  if(on&&!was)speedOn=!!($("speed")&&$("speed").style.display!=="none");
  wrap.style.display=on?"":"none";
  ["modeTabs","chSetup","chPlay","chResult","speed"].forEach(function(id){
    var el=$(id);if(el)el.style.display=on?"none":"";
  });
  var diff=challenge.querySelector("[data-diff-line]");
  if(diff)diff.style.display=on?"none":"";
  /* 收起時回到原本開著的那一張（計時或速算），不要兩張一起跑出來 */
  if(!on&&was&&window.__dedupShowSpeed)window.__dedupShowSpeed(speedOn);
  entry.textContent=on?"⚔️ 雙人對戰中（點我收起）":"⚔️ 雙人對戰（同一台手機輪流答）";
}
entry.addEventListener("click",function(){
  var on=wrap.style.display==="none";
  showBattle(on);
  if(on&&!S)setup();
  if(on)wrap.scrollIntoView({block:"start"});
});
/* 對戰開著時按「計時／速算」：先收起對戰再切換（capture 先跑） */
panel.addEventListener("click",function(e){
  if(wrap.style.display!=="none"&&e.target.closest(".dedup-tabs"))showBattle(false);
},true);
window.__battleShow=function(){showBattle(true);if(!S)setup()};

function setup(){
  var g=grade();
  S={phase:"setup",g:g,p:[{mon:MONS[0],hp:100,combo:0,right:0},{mon:MONS[1]||MONS[0],hp:100,combo:0,right:0}],turn:0,used:{}};
  render();
}
function pickRow(idx){
  return '<div class="bt-lab">'+(idx===0?"🔴 玩家 1 選怪獸":"🔵 玩家 2 選怪獸")+'</div><div class="bt-pick">'
    +MONS.map(function(m){return '<button type="button" data-bt-mon="'+idx+':'+m.id+'" class="'+(S.p[idx].mon.id===m.id?"on":"")+'">'+esc(m.name)+"</button>"}).join("")+"</div>";
}
function arenaHTML(){
  function side(i){
    var p=S.p[i];
    return '<div class="bt-side p'+(i+1)+(S.phase==="play"&&S.turn===i?" turn":"")+'" id="btSide'+i+'">'
      +'<span class="bt-name">'+(i===0?"🔴 ":"🔵 ")+esc(p.mon.name)+"</span>"
      +'<div class="bt-hp">❤️<div class="bt-hpbar"><i class="'+(p.hp<=30?"low":"")+'" style="width:'+Math.max(0,p.hp)+'%">'+'</i></div>HP '+Math.max(0,p.hp)+"</div>"
      +'<div class="bt-art">'+(typeof petSVG==="function"?petSVG(p.mon.id,"idle"):"")+"</div></div>";
  }
  return '<div class="bt-arena">'+side(0)+'<div class="bt-vs">VS</div>'+side(1)+"</div>";
}
function render(){
  if(S.phase==="setup"){
    wrap.innerHTML=arenaHTML()
      +'<div class="bt-turn">兩個人輪流答題，答對就攻擊對方！</div>'
      +pickRow(0)+pickRow(1)
      +'<div class="bt-lab">題目年級</div><div class="bt-pick">'
      +[1,2,3,4,5,6].map(function(g){return '<button type="button" data-bt-grade="'+g+'" class="'+(S.g===g?"on":"")+'">'+g+" 年級</button>"}).join("")+"</div>"
      +'<button type="button" class="bt-big" id="btStart">開始對戰 ⚔️</button>'
      +'<div class="bt-feed">連對 3 題爆擊加倍傷害，答錯會被反擊喔</div>';
    wrap.querySelectorAll("[data-bt-mon]").forEach(function(b){b.addEventListener("click",function(){
      var a=b.getAttribute("data-bt-mon").split(":");
      S.p[+a[0]].mon=MONS.filter(function(m){return m.id===a[1]})[0]||MONS[0];render();
    })});
    wrap.querySelectorAll("[data-bt-grade]").forEach(function(b){b.addEventListener("click",function(){S.g=+b.getAttribute("data-bt-grade");render()})});
    $("btStart").addEventListener("click",start);
    return;
  }
  if(S.phase==="done"){
    var w=S.winner,loser=1-w;
    wrap.innerHTML=arenaHTML()
      +'<div class="bt-turn">🏆 '+esc(S.p[w].mon.name)+" 贏了！</div>"
      +'<div class="bt-feed">答對 '+S.p[0].right+" ： "+S.p[1].right+"<br>贏家 +5 ★，"+esc(S.p[loser].mon.name)+" 也拿到安慰 +2 ★，下次再挑戰！</div>"
      +'<button type="button" class="bt-big" id="btAgain">再來一場</button>'
      +'<button type="button" class="bt-quit" id="btClose">回挑戰模式</button>';
    $("btAgain").addEventListener("click",setup);
    $("btClose").addEventListener("click",function(){S=null;showBattle(false)});
    return;
  }
  var q=S.q,cur=S.p[S.turn];
  wrap.innerHTML='<div class="bt-time">⏱ 時間<div class="bt-timebar"><i id="btTimeBar" style="width:100%"></i></div><span id="btTimeNum">20</span> 秒</div>'
    +arenaHTML()
    +'<div class="bt-turn">'+(S.turn===0?"🔴":"🔵")+" 輪到 "+esc(cur.mon.name)+" 答題"+(cur.combo>=2?"（連對 "+cur.combo+"，下一題爆擊！）":"")+"</div>"
    +'<div class="bt-q"><span class="bt-subj">'+esc(q.subj)+"・"+S.g+' 年級</span><br>'+esc(q.q)+"</div>"
    +'<div class="bt-opts">'+q.opts.map(function(o,i){
        return '<button type="button" class="bt-opt" data-bt-opt="'+i+'">'+esc(o)+"</button>"}).join("")+"</div>"
    +'<div class="bt-feed" id="btFeed"></div>'
    +'<button type="button" class="bt-quit" id="btQuit">結束對戰</button>';
  wrap.querySelectorAll("[data-bt-opt]").forEach(function(b){b.addEventListener("click",function(){answer(+b.getAttribute("data-bt-opt"))})});
  $("btQuit").addEventListener("click",function(){stopTimer();S=null;showBattle(false)});
}
/* 和練習、闖關一樣走 poolFor＋__progressMix：學校進度為主，還沒教的不出 */
function fillQueue(){
  var pool=[];
  subjectsOf(S.g).forEach(function(s){poolFor(S.g,s).forEach(function(q){
    if(q.opts&&q.opts.length===4&&!S.used[q.q])pool.push(q)})});
  pool=shuffle(pool);
  if(window.__progressMix)pool=window.__progressMix(pool,S.g,"");
  S.queue=pool.slice(0,60);
}
function drawQ(){
  if(!S.queue||!S.queue.length)fillQueue();
  if(!S.queue.length){S.used={};fillQueue()}
  var q=S.queue.shift();
  S.used[q.q]=1;
  var order=shuffle(q.opts.map(function(o,i){return{o:o,right:i===q.ans}}));
  q=Object.assign({},q);q.opts=order.map(function(x){return x.o});
  q.ans=order.findIndex(function(x){return x.right});
  return q;
}
function start(){
  var btn=$("btStart");if(btn){btn.disabled=true;btn.textContent="題目準備中…"}
  var go=function(){
    S.phase="play";S.turn=Math.random()<0.5?0:1;
    S.p.forEach(function(p){p.hp=100;p.combo=0;p.right=0});S.queue=null;
    nextQ();wrap.scrollIntoView({block:"start"});
  };
  if(window.ensureBankGrade)ensureBankGrade(S.g).then(go).catch(function(){if(btn){btn.disabled=false;btn.textContent="題目載入失敗，再按一次"}});
  else go();
}
function nextQ(){
  S.q=drawQ();S.locked=false;S.left=20;S.qStart=Date.now();
  render();startTimer();
}
function startTimer(){
  stopTimer();
  var last=Date.now();
  timer=setInterval(function(){
    /* 切到別頁、收起來或離開 App 時先暫停，不然沒人在玩也一直算答錯、記進錯題本 */
    var now=Date.now(),gap=now-last;last=now;
    if(!S||S.phase!=="play"){stopTimer();return}
    if(document.hidden||gap>1500||!wrap.getClientRects().length){S.qStart+=gap;return}
    S.left=Math.max(0,20-(Date.now()-S.qStart)/1000);
    var bar=$("btTimeBar"),num=$("btTimeNum");
    if(bar)bar.style.width=(S.left/20*100)+"%";
    if(num)num.textContent=Math.ceil(S.left);
    if(S.left<=0){stopTimer();answer(-1)}
  },200);
}
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function answer(i){
  if(!S||S.phase!=="play"||S.locked)return;
  S.locked=true;stopTimer();
  var q=S.q,me=S.p[S.turn],foe=S.p[1-S.turn],right=i===q.ans;
  wrap.querySelectorAll("[data-bt-opt]").forEach(function(b,j){
    b.disabled=true;
    if(j===q.ans)b.classList.add("right");
    else if(j===i)b.classList.add("wrong");
  });
  try{if(typeof recordAnswer==="function")recordAnswer(q,right,"雙人對戰",S.g)}catch(e){}
  var feed=$("btFeed"),msg;
  if(right){
    me.right++;me.combo++;
    var dmg=18+Math.round(S.left/20*7),crit=me.combo>=3;
    if(crit)dmg=Math.round(dmg*1.5);
    foe.hp-=dmg;
    msg=(crit?"💥 爆擊！":"⚔️ 答對了！")+me.mon.name+" 攻擊 -"+dmg+" HP";
    anim(S.turn,"atk");anim(1-S.turn,"hit");
  }else{
    me.combo=0;me.hp-=8;
    msg=(i<0?"⏰ 時間到！":"😵 答錯了，")+"正確答案是「"+q.opts[q.ans]+"」，"+foe.mon.name+" 反擊 -8 HP";
    anim(1-S.turn,"atk");anim(S.turn,"hit");
  }
  if(feed)feed.textContent=msg;
  updateHp();
  setTimeout(function(){
    if(!S||S.phase!=="play")return;
    if(S.p[0].hp<=0||S.p[1].hp<=0){finish();return}
    S.turn=1-S.turn;nextQ();
  },1900);
}
function anim(i,cls){
  var el=$("btSide"+i);if(!el)return;
  el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
}
function updateHp(){
  S.p.forEach(function(p,i){
    var side=$("btSide"+i);if(!side)return;
    var bar=side.querySelector(".bt-hpbar i");
    if(bar){bar.style.width=Math.max(0,p.hp)+"%";bar.classList.toggle("low",p.hp<=30)}
    var hp=side.querySelector(".bt-hp");
    if(hp)hp.childNodes[hp.childNodes.length-1].textContent="HP "+Math.max(0,p.hp);
  });
}
function finish(){
  S.phase="done";S.winner=S.p[0].hp>S.p[1].hp?0:1;
  try{if(window.award)award(10,0,7,"雙人對戰勝利",true)}catch(e){}
  render();
}
window.__battle={version:"2026-12-31",state:function(){return S}};
})();
