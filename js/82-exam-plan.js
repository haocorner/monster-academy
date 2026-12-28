"use strict";
/* ═══ 考前每天複習計畫（2026-12-28）═══
   從考前 21 天到考試，每天排 2–4 個這學期教過的單元（80 號檔 ranked 的範圍和強弱；家長設定的考試日期優先）。
   ・今天的單元第一次打開就定下來存進 ma-exam-note 的 plan，提醒視窗和考前衝刺都讀這一份，當天不會變。
   ・明天以後的用現在的強弱重新排：錯過的單元先、同一天盡量不同科，每個單元先輪一次再重複；哪天沒練，那天的單元自動往後排。
   ・天數不夠排完所有單元時，先排最需要的，並提醒其他的可以自己挑。考試前一天只回頭看最需要的單元（剩 4 天以上才留這一天）。
   ・做完當天那一輪記在 did.d[日期]＝{u:單元,n:題數,ok:答對}，換一次考試就重新開始。
   ma-exam-note 已在 36 號檔 EXTRA；計畫另外跟著進度碼 data.exam（換手機也看得到做完哪幾天）。 */
(function(){
var R=window.__examReview;if(!R)return;
var WINDOW=21,NAMES=["日","一","二","三","四","五","六"];
function now(){return dateOnly(new Date())}
function plus(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function md(d){return (d.getMonth()+1)+"/"+d.getDate()}
function ready(g){return !window.bankGradeReady||bankGradeReady(g)}
function id(e,g){return R.examKey(e)+"-"+g}

/* 做完的日子：換考試或換年級就不算 */
function did(e,g){
  var x=R.load().did;
  return x&&x.k===id(e,g)&&x.d?x:{k:id(e,g),from:dayKeyOf(new Date()),d:{}};
}
/* 單元的優先順序：複習過又沒有錯題的往後排 */
function units(e,g){
  var seen={},d=did(e,g).d;
  Object.keys(d).forEach(function(k){(d[k].u||[]).forEach(function(u){seen[u]=1})});
  return R.ranked(g).map(function(u,i){u.p=seen[u.key]&&!u.w?Math.min(u.base,22):u.base;u.i=i;return u})
    .sort(function(a,b){return b.p-a.p||a.subj.localeCompare(b.subj)||a.from-b.from||a.key.localeCompare(b.key)});
}
/* 挑一天的單元：不同科優先，排過越多次的科目越往後 */
function pick(pool,n,count,noTwice){
  var out=[],subs={};
  while(out.length<n){
    var best=null,top=-1e9;
    pool.forEach(function(u){
      if(out.indexOf(u)>=0)return;
      var v=u.p-10*(count[u.subj]||0)-(subs[u.subj]?1000:0);
      if(v>top){top=v;best=u}
    });
    if(!best||(noTwice&&subs[best.subj]))break;
    out.push(best);subs[best.subj]=1;count[best.subj]=(count[best.subj]||0)+1;
  }
  return out;
}
/* {wait:開始日} 或 {exam,g,left,days:[{date,units,last}],todayDone,rest}；沒有範圍資料時 null */
function plan(){
  var e=nextExam(),g=R.gradeOf(),left=daysUntil(e.date),t=now();
  if(!R.usable(e)||!ready(g))return null;
  if(left>WINDOW)return {wait:plus(e.date,-WINDOW),exam:e,g:g};
  var all=units(e,g);if(!all.length)return null;
  var n=left||1,recap=left>=4,low=g<=2,per=low?2:3,room=recap?n-1:n;
  if(all.length>per*room)per=Math.min(low?3:4,Math.ceil(all.length/room));
  var tk=dayKeyOf(new Date()),note=R.load(),D=did(e,g),done=D.d[tk],saved=note.plan,first=null,count={},by={};
  all.forEach(function(u){by[u.key]=u});
  var keys=done?done.u:saved&&saved.k===id(e,g)&&saved.day===tk?saved.u:null;
  if(keys){first=keys.map(function(k){return by[k]}).filter(Boolean);if(first.length<keys.length&&!done)first=null}
  if(!first||!first.length){
    first=pick(all,per,count);
    R.save({plan:{k:id(e,g),day:tk,u:first.map(function(u){return u.key})},did:D});
  }else first.forEach(function(u){count[u.subj]=(count[u.subj]||0)+1});
  var out={exam:e,g:g,left:left,did:D,todayDone:done||null,days:[{date:t,units:first,last:left===1}]};
  var pool=all.filter(function(u){return first.indexOf(u)<0}),used={},times={};first.forEach(function(u){used[u.key]=times[u.key]=1});
  for(var i=1;i<left;i++){
    var last=recap&&i===left-1,day=[];
    if(last)day=pick(all,per,{});
    else{
      /* 剩下的天數夠把同一科一天一個排完，就不在同一天排兩個同科的 */
      var each={},most=0;pool.forEach(function(u){most=Math.max(most,each[u.subj]=(each[u.subj]||0)+1)});
      day=pick(pool,per,count,most<=left-i-(recap?1:0));
      pool=pool.filter(function(u){return day.indexOf(u)<0});
      if(day.length<per){ /* 沒有別科可排了：最需要的單元再來一次；前一天剛複習的先不排 */
        var prev=out.days[i-1].units,has={};day.forEach(function(u){has[u.subj]=1});
        var more=pick(all.filter(function(u){return !has[u.subj]&&prev.indexOf(u)<0&&day.indexOf(u)<0})
          .sort(function(a,b){return (times[a.key]||0)-(times[b.key]||0)||b.p-a.p})
          .filter(function(u,k,l){return (times[u.key]||0)===(times[l[0].key]||0)}),per-day.length,{});
        day=day.concat(more);
        pool=pool.filter(function(u){return more.indexOf(u)<0});
      }
    }
    day.forEach(function(u){used[u.key]=1;times[u.key]=(times[u.key]||0)+1});
    out.days.push({date:plus(t,i),units:day,last:last});
  }
  /* 之前複習過的也算排到了 */
  Object.keys(D.d).forEach(function(k){(D.d[k].u||[]).forEach(function(u){used[u]=1})});
  out.rest=all.filter(function(u){return !used[u.key]}).length;
  return out;
}

function start(){
  var p=plan();
  if(!p||p.wait||p.todayDone)return R.start();
  return R.start("",{only:p.days[0].units.map(function(u){return u.key}),day:dayKeyOf(new Date())});
}
/* 80 號檔做完今天那一輪時呼叫，回傳給孩子看的一句話 */
function finish(day,ok,n){
  var e=nextExam(),g=R.gradeOf(),D=did(e,g),note=R.load(),u=note.plan&&note.plan.day===day?note.plan.u:[];
  if(!D.d[day])D.d[day]={u:u,n:n,ok:ok};
  R.save({did:D});
  return "今天的複習完成了！已經完成 "+Object.keys(D.d).length+" 天";
}

/* ── 畫面（考前衝刺的「每天複習計畫」）── */
function label(u,g){return subjLabel(u.subj,g)+"・"+u.name}
function line(us,g){return us.map(function(u){return "<span>"+esc(label(u,g))+"</span>"}).join("")}
function strip(p){ /* 一天一格：做完、沒練、今天、還沒到、考試 */
  var t=now(),from=p.did.from.split("-").map(Number),d=new Date(from[0],from[1]-1,from[2]),end=dateOnly(p.exam.date),h="",lim=0;
  if(isNaN(d)||d>t)d=t;
  if((end-d)/864e5>WINDOW)d=plus(end,-WINDOW);
  for(;d<=(end>t?end:t)&&lim++<30;d=plus(d,1)){
    var x=p.did.d[dayKeyOf(d)],exam=d>=end,c=x?"done":+d===+t?"now":d<t&&!exam?"miss":exam?"exam":"";
    h+='<li class="'+c+(+d===+t?" today":"")+'"><b>'+md(d)+"</b><i>"+(x?iconSVG("check","ep-ck"):exam?"考":+d===+t?"今天":c==="miss"?"沒練":NAMES[d.getDay()])+"</i>"+
      '<span class="ep-sr">'+(x?"完成，答對 "+x.ok+" 題，共 "+x.n+" 題":exam?"考試":c==="miss"?"沒練到":+d===+t?"":"還沒到")+"</span></li>";
  }
  return '<ul class="ep-strip">'+h+"</ul>";
}
function render(box){
  if(!box)return;
  var open=!!box.querySelector("details[open]"),p=null;
  try{p=plan()}catch(x){}
  if(!p||p.wait){
    box.innerHTML='<p class="ep-note">'+(p?"考前 3 週（"+md(p.wait)+"）開始，這裡會排好每天要複習哪幾個單元。現在可以先練最弱的單元。":"現在還沒有這次考試的單元範圍，先用下面的範圍和模擬考練習。")+"</p>"+
      (p?'<button class="btn solid-o" type="button" id="planGo">'+iconSVG("target")+"練最弱的單元</button>":"");
    if(p)box.querySelector("#planGo").onclick=function(){R.start()};
    return;
  }
  var a=p.days[0],g=p.g,x=p.todayDone,n=Object.keys(p.did.d).length,rows=p.days.slice(1),week=p.left===0;
  var hint=week?"考試週輕輕複習就好，早點睡。":a.last?"明天就要考試了，看完早點睡，把文具準備好。":p.left===3||p.left===6?"今天也適合在下面選一科寫模擬考。":"";
  box.innerHTML=strip(p)+
    '<div class="ep-today'+(x?" ok":"")+'"><h4>'+(x?"今天完成！答對 "+x.ok+" / "+x.n+" 題":"今天複習這 "+a.units.length+" 個")+
      (g!==currentGrade?"<small>"+g+" 年級</small>":"")+"</h4>"+
      "<ul>"+a.units.map(function(u){return "<li><span>"+esc(label(u,g))+"</span>"+(x?"":"<small>"+R.why(u)+"</small>")+"</li>"}).join("")+"</ul>"+
      (hint?"<p>"+hint+"</p>":"")+
      '<button class="btn '+(x?"ghost":"solid-o")+'" type="button" id="planGo">'+iconSVG(x?"retry":"play")+(x?"再練一輪最弱的":"開始今天的複習")+"</button></div>"+
    (rows.length?"<details"+(open?" open":"")+"><summary>看到考試前每一天要複習什麼</summary><ul class=\"ep-days\">"+rows.map(function(d){
      return "<li><b>"+md(d.date)+"（"+NAMES[d.date.getDay()]+"）"+(d.last?"<em>考前總複習</em>":"")+"</b><div>"+line(d.units,g)+"</div></li>"}).join("")+
      "<li><b>"+md(p.exam.date)+"（"+NAMES[p.exam.date.getDay()]+"）<em>"+(p.exam.end?"考試週開始":"考試")+"</em></b><div>吃飽早餐、帶齊文具，會的先寫、不會的先跳過。</div></li></ul>"+
      '<p class="ep-note">每天會照最新的練習結果重新排：錯過的單元往前，沒練到的那天自動往後移，學校教到新單元也會加進來。</p></details>':"")+
    (p.rest?'<p class="ep-note">天數不多，先練最需要的單元；其他的有空再從下面的範圍挑科目練。</p>':"");
  box.querySelector("#planGo").onclick=start;
}

/* ── 跟著進度碼走 ── */
function clean(x){
  if(!x||typeof x.k!=="string"||x.k.length>40||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(x.from)||!x.d||typeof x.d!=="object")return null;
  var o={k:x.k,from:x.from,d:{}};
  Object.keys(x.d).slice(0,40).forEach(function(k){
    var v=x.d[k];if(!/^\d{4}-\d{1,2}-\d{1,2}$/.test(k)||!v)return;
    o.d[k]={n:Math.min(20,Math.max(0,+v.n||0)),ok:Math.min(20,Math.max(0,+v.ok||0)),
      u:(Array.isArray(v.u)?v.u:[]).filter(function(s){return typeof s==="string"&&s.length<80}).slice(0,6)};
  });
  return o;
}
if(typeof encodeProgress==="function"&&typeof decodeProgress==="function"&&typeof encodeRawProgress==="function"&&typeof restoreProgress==="function"){
  var _enc=encodeProgress;
  encodeProgress=function(){
    var code=_enc.apply(this,arguments),x=clean(R.load().did);
    if(!x||!Object.keys(x.d).length)return code;
    var d=decodeProgress(code);d.exam=x;return encodeRawProgress(d);
  };
  var _res=restoreProgress;
  restoreProgress=function(code){
    var d=null;try{d=decodeProgress(code)}catch(e){}
    var r=_res.apply(this,arguments),x=clean(d&&d.exam);
    if(x){R.save({did:x,plan:null});if(window.renderSprint)try{renderSprint()}catch(e){}}
    return r;
  };
}

/* ── 樣式 ── */
var css=document.createElement("style");
css.textContent=
".exam-plan{text-align:left;margin:12px 0 4px}"+
".ep-strip{list-style:none;margin:0 0 14px;padding:0;display:flex;flex-wrap:wrap;gap:6px}"+
".ep-strip li{position:relative;width:46px;min-height:50px;border-radius:13px;background:var(--mint);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:#3d5c63}"+
".ep-strip b{font-size:13px;line-height:1.3}.ep-strip i{font-style:normal;font-size:13px;font-weight:800;line-height:1.4}"+
".ep-strip .done{background:#cfeeda;color:#1f6f5f}.ep-strip .miss{background:#f1efe9;color:#6d675c}"+
".ep-strip .exam{background:#ffe3d6;color:#a3482a}.ep-strip .now{background:#fff0d0;color:#7c5310}.ep-strip .today{box-shadow:0 0 0 2.5px #f0b84a}"+
".ep-ck{display:inline-block;width:20px;height:20px}.ep-ck svg{width:100%;height:100%;display:block}"+
".ep-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}"+
".ep-today{background:#fff8ea;border:2.5px solid #f0b84a;border-radius:22px;padding:16px 18px}"+
".ep-today.ok{background:#eef8f1;border-color:#8fd0ab}"+
".ep-today h4{margin:0 0 8px;font-size:19px;font-weight:900;color:#b9502c}.ep-today.ok h4{color:#1f6f5f}"+
".ep-today h4 small{margin-left:8px;font-size:13.5px;color:#6b5a3a}"+
".ep-today ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:7px}"+
".ep-today li{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:9px 12px;font-weight:800;color:#2c4a43;font-size:16px;line-height:1.35}"+
".ep-today li span{flex:1;min-width:0}.ep-today li small{flex:none;font-size:13px;color:#7c5310;background:#fff0d0;border-radius:999px;padding:2px 9px;font-weight:800}"+
".ep-today p,.ep-note{margin:0 0 12px;font-weight:700;color:#5c4a2a;font-size:15px;line-height:1.6}.ep-note{color:var(--muted);margin:10px 0 12px}"+
".ep-today .btn{width:100%;justify-content:center;min-height:54px}"+
".exam-plan details{margin-top:10px}.exam-plan summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:900;color:var(--green);font-size:16px}"+
".exam-plan summary::before{content:'＋';margin-right:6px}.exam-plan details[open] summary::before{content:'－'}"+
".ep-days{list-style:none;margin:0;padding:0}.ep-days li{border-top:2px dashed var(--line);padding:10px 0}"+
".ep-days b{color:#3d5c63;font-size:15px}.ep-days em{font-style:normal;margin-left:6px;font-size:13px;background:#ffe3d6;color:#a3482a;border-radius:999px;padding:2px 9px}"+
".ep-days div{margin-top:3px;font-weight:700;color:#3d5c63;font-size:15px;line-height:1.7}.ep-days span{display:inline-block;background:var(--mint);border-radius:999px;padding:1px 11px;margin:2px 5px 2px 0}"+
".exam-sum p.day{font-size:17px}#contestWeak{flex:1 1 100%;justify-content:center}"+
"@media(max-width:360px){.ep-strip li{width:41px}.ep-today{padding:14px 12px}}";
document.head.appendChild(css);

window.__examPlan={plan:plan,start:start,finish:finish,render:render,
  today:function(){var p=null;try{p=plan()}catch(e){}return p&&!p.wait&&!p.todayDone?p.days[0].units:null}};
if(window.renderSprint)try{renderSprint()}catch(e){}
window.addEventListener("ma-bank-grade",function(){setTimeout(function(){try{renderSprint()}catch(e){}},0)});
})();
