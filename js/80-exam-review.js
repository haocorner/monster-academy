"use strict";
/* ═══ 期末考訊號＋學期進度複習（2026-12-28）═══
   1. 訊號：期末考前 14 天到考完，第一次打開首頁時跳出一張提醒（每位孩子一天最多一次；做完當天的複習就不跳；可以選「這次不再提醒」）。
      沒有其他彈窗、不在作答時才跳。日期用 07 號檔 nextExam（家長設定的日期優先）。
   2. 複習範圍：這學期到目前為止教過的單元。
      數學看 22 號檔單元、生活／自然／社會看 22b 號檔單元（題目用 77 號檔的主題對應）；選了課本版本照那一版，
      沒選版本只取「三家課本至少兩家已經教過」的內容。3–6 年級英文看 22c 號檔的句型和單字主題。國語、1–2 年級英文沒有課本單元資料，依題型的弱點出題，不冒充單元。
   3. 出題：錯過的題目先出（最多 3 題），再依「錯最多 → 還沒練 → 期中考後教的 → 已經熟的」排單元；
      每科至少 1 題、最多 3 題（單科複習不限）。難度照各科目前難度（preferFresh）。
   借用練習區的作答畫面（quizQs／showQuestion），本輪題目存在 mine，quizQs 換掉就不算這一輪。
   考前衝刺（07 號檔）的範圍卡、「練」和模擬考也用這裡的範圍。提醒紀錄存 ma-exam-note（36 號檔 EXTRA）。 */
(function(){
if(typeof startQuiz!=="function"||typeof poolFor!=="function"||typeof nextExam!=="function")return;
var NOTE="ma-exam-note",NOTE_DAYS=14,MID_WEEK=10;
var KEYS={"生活":"生活","自然":"自然科學","社會":"社會","英文":"英語"};
function el(id){return document.getElementById(id)}
function today(){return dayKeyOf(new Date())}
function gradeOf(){return Math.min(6,Math.max(1,(typeof profile!=="undefined"&&+profile.grade)||currentGrade||3))}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}

/* ── 範圍：[{subj,key,name,from（第幾週開始教）,codes 或 topics,sem,g}] ── */
/* 同一個課綱代碼涵蓋兩個單元，或課程計畫標的代碼和單元名稱對不上時，照單元名稱出題 */
var CODE_FIX=[[/^分與合$/,["N-1-3"]],[/^扇形$/,["S-5-3"]],[/^(多邊形|平面圖形)$/,["S-5-1"],5],[/^多邊形與扇形$/,["S-5-1","S-5-3"]],
  [/^正方體和長方體$/,["S-5-5"]],[/^分數$/,["N-4-5","N-4-8"],4],
  [/^分數(的)?除法$/,["N-6-3"]],[/^小數(的)?除法$/,["N-6-4"]],[/^最大公因數與最小公倍數$/,["N-6-12"]],
  [/^質因數分解和短除法$/,["N-6-2","N-6-12"]],[/^比(與|和)比值$/,["N-6-6"]],[/^乘法\(一\)$|^2、5、4、8的乘法$/,["N-2-6"]],
  [/^10以內的(加|減)法$/,["N-1-2"]],[/^加一加$/,["N-1-2"]],[/^面積的大小比較$/,["S-2-5"]],[/^順序(和|與)多少$|^排順序、比多少$|^數到(10|30)$/,["N-1-1"]]];
function codesOf(g,u){
  for(var i=0;i<CODE_FIX.length;i++)if(CODE_FIX[i][0].test(u.name)&&(!CODE_FIX[i][2]||CODE_FIX[i][2]===g))return CODE_FIX[i][1];
  return u.c||[];
}
function upTo(list,week){return (list||[]).filter(function(u){return u.w[0]<=week})}
function week(){return typeof tbAutoWeek==="function"?tbAutoWeek():{sem:1,week:99}}
function mathScope(g){
  var pr=typeof tbProgress==="function"?tbProgress(g):null,out=[];
  if(pr)return (tbUnits(g)[pr.sem]||[]).slice(0,pr.idx+1).map(function(u){
    return {subj:"數學",g:g,sem:pr.sem,name:u.name,key:"M"+u.name,from:u.w[0],codes:codesOf(g,u)}});
  var a=week(),n={},pubs=Object.keys(TEXTBOOK_UNITS);
  pubs.forEach(function(p){
    var mineC={};upTo((TEXTBOOK_UNITS[p][g]||{})[a.sem],a.week).forEach(function(u){codesOf(g,u).forEach(function(c){mineC[c]=1})});
    Object.keys(mineC).forEach(function(c){n[c]=(n[c]||0)+1});
  });
  var used={};
  pubs.forEach(function(p){upTo((TEXTBOOK_UNITS[p][g]||{})[a.sem],a.week).forEach(function(u){
    var cs=codesOf(g,u);
    if(!cs.length||!cs.every(function(c){return n[c]>=2})||cs.every(function(c){return used[c]}))return;
    cs.forEach(function(c){used[c]=1});
    var same=out.filter(function(x){return x.name===u.name})[0];
    if(same){same.codes=same.codes.concat(cs);return} /* 兩家版本單元同名，合在一起 */
    out.push({subj:"數學",g:g,sem:a.sem,name:u.name,key:"M"+u.name,from:u.w[0],codes:cs});
  })});
  return out.sort(function(x,y){return x.from-y.from});
}
function topicData(){return window.__unitTopics||{names:{},units:{}}}
function topicScope(subj,g){
  var K=KEYS[subj],T=topicData(),map=T.units[K]||{},names=T.names[subj]||[],out=[],en=subj==="英文";
  function topics(u){return u.t||map[u.name]||[]}
  if(typeof SUBJECT_UNITS==="undefined"||!SUBJECT_UNITS[K])return out;
  var pr=typeof suProgress==="function"?suProgress(K,g):null;
  if(pr){
    var by={};
    (pr.units[pr.sem]||[]).slice(0,pr.idx+1).forEach(function(u){
      var t=topics(u);if(!t.length)return;
      var k=subj+t.join(",");
      if(by[k]){by[k].names.push(u.name);by[k].name=by[k].names.length>2?by[k].names[0]+"等 "+by[k].names.length+" 個單元":by[k].names.join("、");by[k].from=u.w[0];return} /* 主題一樣的單元合在一起 */
      by[k]={subj:subj,g:g,sem:pr.sem,name:u.name,names:[u.name],key:k,from:u.w[0],topics:t};out.push(by[k]);
    });
    return out;
  }
  var a=week(),n={},from={};
  Object.keys(SUBJECT_UNITS[K]).forEach(function(p){
    var s={};
    upTo((SUBJECT_UNITS[K][p][g]||{})[a.sem],a.week).forEach(function(u){topics(u).forEach(function(t){if(!(t in s))s[t]=u.w[0]})});
    Object.keys(s).forEach(function(t){n[t]=(n[t]||0)+1;from[t]=Math.min(from[t]||99,s[t])});
  });
  Object.keys(n).filter(function(t){return n[t]>=2}).forEach(function(t){
    out.push({subj:subj,g:g,sem:a.sem,name:en?EN_THEMES[t]:names[t-1]||"",key:subj+t,from:from[t],topics:[en?t:+t]});
  });
  return out.sort(function(x,y){return x.from-y.from});
}
/* 國語、1–2 年級英文：題型（主題），沒有學期進度 */
function typeScope(subj,g){
  var names=topicData().names[subj]||[],n={};
  ((BANK[g]||{})[subj]||[]).forEach(function(q){if(q[5])n[q[5]]=(n[q[5]]||0)+1});
  return Object.keys(n).filter(function(t){return n[t]>=20}).map(function(t){
    return {subj:subj,g:g,sem:0,name:names[t-1]||"",key:subj+t,from:0,topics:[+t],type:true}});
}
function scope(g,subj){
  if(subj==="數學")return mathScope(g);
  if(KEYS[subj]&&!(subj==="英文"&&g<=2))return topicScope(subj,g);
  return typeScope(subj,g);
}

/* ── 一題屬於哪個單元 ── */
/* 英文看這一題的句型和單字主題（22c 號檔）；有還沒教的句型或進階文法就不算這學期的 */
function enUnit(g){return g>=3&&typeof SUBJECT_UNITS!=="undefined"&&SUBJECT_UNITS["英語"]&&window.__enThemes}
function enHit(g,topics,text){
  var x=window.__qTopicOf?window.__qTopicOf(text):null;if(!x||x.g!==+g||x.s!=="英文"||!/cur|done/.test(window.__progressClass({q:text,subj:"英文"},g)))return false;
  var e=window.__enThemes(text,x.a);return [e.v].concat(e.p).some(function(t){return topics.indexOf(t)>=0});
}
function topicOf(g,subj,text){var f=window.__qTopicOf;var x=f?f(text):null;return x&&x.g===+g&&x.s===subj?x.t:0}
/* 只認有明確關鍵字的課綱代碼；1、2 年級最後一條「其他都算加減」只在題目真的是加減時採用 */
function strictCode(g,text){
  var k=typeof mathKindOf==="function"?mathKindOf(text):String(text),rules=MATH_CODE_RULES[g]||[];
  for(var i=0;i<rules.length;i++)if(rules[i][0].test(k))
    return rules[i][0].source!=="."||/[+＋−－]|又飛來|又來|共有|一共|剩|飛走|吃掉|送/.test(text)?(typeof mathFracCode==="function"?mathFracCode(g,text,rules[i][1]):rules[i][1]):"";
  return "";
}
function fits(u,text){
  if(u.codes)return u.codes.indexOf(strictCode(u.g,text))>=0&&okMath(u,text,null);
  if(u.subj==="英文"&&!u.type)return enHit(u.g,u.topics,text);
  return u.topics.indexOf(topicOf(u.g,u.subj,text))>=0;
}
/* 數字不超過單元教的範圍（10 以內、200 以內…），加法單元不出減法 */
function capOf(u){
  var m=/(\d+)以內/.exec(u.name)||/數到(\d+)/.exec(u.name);if(m)return +m[1];
  if(u.g===1&&u.sem===1&&!/時|鐘/.test(u.name))return 10;
  if(u.g===2&&u.sem===1)return 200;
  return Infinity;
}
function okMath(u,text,ans){
  var cap=capOf(u),nums=(String(text)+" "+(ans==null?"":ans)).match(/\d+(\.\d+)?/g)||[];
  if(nums.some(function(x){return +x>cap}))return false;
  return !NAME_RULE.some(function(r){return r[0].test(u.name)&&(!r[1]||!r[1].test(u.name))&&(r[2]&&!r[2].test(text)||r[3]&&r[3].test(text))});
}
/* 幾個單元共用同一個課綱代碼時，依單元名稱再分：[單元名稱含, 但不含, 題目一定要有, 題目不能有] */
var NAME_RULE=[
  [/加法|^加一加/,/減/,null,/[−－]|剩|飛走|吃掉|借走|少/],
  [/減法|^減一減與/,/加減/,/[−－]|剩|飛走|吃掉|少|差/,null],
  [/乘法/,/除/,null,/÷|除以|平分|平均分|幾輛|郊遊/],
  [/^(整數的)?除法$/,null,/÷|除以|平分|平均分|幾輛|郊遊|可以(剪|裝)|每袋/,null],
  [/周長/,/面積/,null,/面積/],[/面積/,/周長/,null,/周長/],
  [/因數/,/倍數/,null,/倍數/],[/倍數/,/因數/,null,/因數/],
  [/異分母分數的加減/,null,/ [+−] /,null],[/約分/,/加減/,null,/ [+−] /],
  [/毫米/,null,/毫米/,null],[/假分數/,null,/假分數|帶分數/,null],[/二位小數/,null,/\d\.\d\d/,null]];

/* ── 強弱：錯題本＋最近作答紀錄 ── */
function measure(units,g){
  var seen={};
  units.forEach(function(u){u.w=0;u.r=0});
  function hit(subj,text,right){
    for(var i=0;i<units.length;i++)if(units[i].subj===subj&&fits(units[i],text)){if(right)units[i].r++;else units[i].w++;return}
  }
  (LS.wrong||[]).forEach(function(x){if(x&&+x.grade===+g){seen[x.q]=1;hit(normSubj(x.subj),x.q,false)}});
  (LS.answerLog||[]).forEach(function(a){
    if(!a||!a.q||+a.grade!==+g||(!a.right&&seen[a.q]))return;
    hit(normSubj(a.subj),a.q,!!a.right);
  });
  var fin=nextExam().type==="期末考";
  units.forEach(function(u){
    var n=u.w+u.r;
    u.late=fin&&u.from>=MID_WEEK;
    u.score=(u.w?60+40*u.w/n+4*Math.min(u.w,5):n?20-Math.min(n,10):u.type?25:40)+(u.late?10:0)+Math.random()*4;
  });
  return units.slice().sort(function(a,b){return b.score-a.score});
}
function ranked(g,subj){
  var subs=subj?[subj]:mixSubjects(g),all=[];
  subs.forEach(function(s){all=all.concat(scope(g,s))});
  return measure(all,g);
}
function why(u){return u.w?"錯過 "+u.w+" 題":!u.r?"還沒練過":u.late?"期中考後教的":"再確認一次"}

/* ── 出一題 ── */
function numOpts(a){
  var n=Number(a);if(a===""||!isFinite(n))return null;
  var dec=(String(a).split(".")[1]||"").length,st=dec?Math.pow(10,-dec):Math.abs(n)>=100?10:1,out=[String(a)];
  shuffle([st,-st,2*st,-2*st,10*st,n]).forEach(function(d){
    var v=dec?(n+d).toFixed(dec):String(Math.round(n+d));
    if(out.length<4&&Number(v)>=0&&out.indexOf(v)<0)out.push(v);
  });
  return out.length>=3?out:null;
}
/* 比大小的題目說明理由，其他題至少說出答案 */
function compareEx(text,a){
  var n=(text.match(/\d+(\.\d+)?(?![\d\/])/g)||[]).map(Number);
  if(n.length===2&&n[0]!==n[1]&&!/\//.test(text)&&/比較/.test(text))return Math.max(n[0],n[1])+" 比 "+Math.min(n[0],n[1])+" 大，所以是"+a+"。";
  return "答案是 "+a+"。";
}
function fromUnitGen(u,taken){
  var G=window.UNIT_GEN;if(!G)return null;
  for(var i=0;i<40;i++){
    var f=G[rnd(u.codes)],it=null;if(!f)continue;
    try{it=f()}catch(e){}
    if(!it||it.a==null||it.a==="null"||!okMath(u,it.q,it.a))continue;
    var text=it.q.replace(/_{3,}/g,"（　）");
    if(/天平/.test(text)||taken(text))continue; /* 天平題是比重量，不是比容量 */
    var opts=it.opts?it.opts.slice():numOpts(it.a);if(!opts)continue;
    var ex="";try{var g0=wsGrade;wsGrade=u.g;ex=window.__wsMathSteps&&(/折線圖/.test(it.q)||(it.q.match(/\d+(\.\d+)?/g)||[]).length<=3)?__wsMathSteps(it.q,it.a):"";wsGrade=g0}catch(e){}
    return finalizeBankQ({q:text,opts:opts.map(String),ans:0,ex:ex||compareEx(text,it.a),subj:"數學",diff:adaptLv(u.g,"數學")},u.g);
  }
  return null;
}
function oneMath(u,taken){
  var i,q;
  window.__progressOff=true; /* 這裡自己照單元挑，不用再套平常的比例（77 號檔） */
  try{for(i=0;i<60;i++){
    q=mathQuestion(u.g,adaptLv(u.g,"數學"));
    if(q&&!taken(q.q)&&fits(u,q.q)&&okMath(u,q.q,q.opts[q.ans]))return q;
  }}finally{window.__progressOff=false}
  q=fromUnitGen(u,taken);if(q)return q;
  var p=((BANK[u.g]||{})["數學"]||[]).filter(function(b){return !taken(b[0])&&fits(u,b[0])&&okMath(u,b[0],b[1][b[2]])});
  return p.length?finalizeBankQ(asQ(rnd(p),"數學"),u.g):null;
}
function asQ(b,subj){return {q:b[0],opts:b[1].slice(),ans:b[2],ex:b[3],subj:subj,diff:b[4]||2}}
function pool(g,subj,units){
  var on={};units.forEach(function(u){(u.topics||[]).forEach(function(t){on[t]=1})});
  var en=subj==="英文"&&enUnit(g)&&Object.keys(on);
  return ((BANK[g]||{})[subj]||[]).filter(function(b){return en?enHit(g,en,b[0]):b[5]&&on[b[5]]}).map(function(b){return asQ(b,subj)});
}
function oneTopic(u,taken){
  if(!u.list){u.list=preferFresh(pool(u.g,u.subj,[u]),u.g,u.subj);u.at=0}
  while(u.at<u.list.length){var q=u.list[u.at++];if(!taken(q.q))return finalizeBankQ(q,u.g)}
  return null;
}
function unitText(u){return u.codes?u.name:u.name}

/* ── 組一輪 ── */
function build(g,subj){
  var units=ranked(g,subj),n=g<=2?8:10,out=[],text={},per={},cap=subj?n:3,kinds={};
  if(!units.length)return null;
  function kind(q){try{return typeof mathKindOf==="function"?mathKindOf(q):q}catch(e){return q}}
  function taken(q){return !!text[q]||!!kinds[kind(q)]}
  function put(q,u){
    if(!q||text[q.q])return false;
    text[q.q]=1;if(u.codes)kinds[kind(q.q)]=1;
    q.grade=g;q.unit=unitText(u);q.__u=u;out.push(q);per[u.subj]=(per[u.subj]||0)+1;u.n=(u.n||0)+1;return true;
  }
  var inSubs={};units.forEach(function(u){inSubs[u.subj]=1});
  /* 1. 真的錯過的題目（今天才錯的明天再出） */
  (LS.wrong||[]).filter(function(w){return w&&+w.grade===g&&w.opts&&w.opts.length>1&&(typeof wrongReady!=="function"||wrongReady(w))})
    .sort(function(a,b){return (b.misses||1)-(a.misses||1)}).forEach(function(w){
      if(out.length>=3)return;
      var s=normSubj(w.subj),u=units.filter(function(x){return x.subj===s&&fits(x,w.q)})[0];
      /* 題庫有些題目沒有單元標記，孩子真的錯過就照樣複習；確定是別的單元（還沒教）的不出 */
      if(!u&&inSubs[s]&&(s==="數學"?!strictCode(g,w.q):!topicOf(g,s,w.q)))u={subj:s,g:g,name:"錯過的題目"};
      if(u&&(per[s]||0)<cap)put({q:w.q,opts:w.opts.slice(),ans:w.ans,ex:w.ex,subj:s,diff:qDiffOf(w)},u);
    });
  function add(u){return put(u.codes?oneMath(u,taken):oneTopic(u,taken),u)}
  /* 2. 每一科先出最該加強的單元 */
  Object.keys(inSubs).forEach(function(s){
    if(per[s]||out.length>=n)return;
    units.some(function(u){return u.subj===s&&add(u)});
  });
  /* 3. 剩下的題數照順序給最弱的單元，錯過的單元一次兩題 */
  for(var round=0;round<n&&out.length<n;round++)units.forEach(function(u){
    var k=u.w&&!round?2:1;
    while(k-->0&&out.length<n&&(per[u.subj]||0)<(round>3?n:cap))if(!add(u))break;
  });
  if(!out.length)return null;
  /* 同一科不要全部連在一起 */
  var rest=shuffle(out),line=[];
  while(rest.length){
    var last=line.length?line[line.length-1].subj:"",i=0;
    while(i<rest.length&&rest[i].subj===last)i++;
    line.push(rest.splice(i<rest.length?i:0,1)[0]);
  }
  return line;
}

/* ── 作答：借用練習區 ── */
var mine=null,mineSubj="",log=[];
function playing(){return !!mine&&quizQs===mine}
function start(subj){
  var g=gradeOf();
  if(window.ensureBankGrade&&!bankGradeReady(g)){
    toast(g+" 年級題庫載入中，馬上就好…");
    ensureBankGrade(g).then(function(){start(subj)}).catch(function(){toast("題庫載入失敗，請檢查網路後再按一次")});
    return true;
  }
  var qs=build(g,subj);
  if(!qs)return false;
  if(window.__modeHit)window.__modeHit("sprint");
  if(window.__missionStop)window.__missionStop();
  if(quizGrade!==g)setQuizGrade(g);
  el("quiz").scrollIntoView({behavior:"smooth"});
  setTimeout(function(){
    mine=quizQs=qs;mineSubj=subj||"";log=[];quizIdx=0;quizScore=0;quizWrong=[];
    el("quizSetup").classList.add("hidden");el("quizResult").classList.add("hidden");el("quizPlay").classList.remove("hidden");
    showQuestion();
  },350);
  return true;
}
function roundName(){return nextExam().type+"複習"}
var _show=showQuestion;
showQuestion=function(){
  var r=_show.apply(this,arguments);
  try{
    if(playing()){
      var q=mine[quizIdx],m=el("qMeta");
      m.textContent=roundName()+"・"+m.textContent;
      /* 數學的單元名稱由這裡決定；其他科沿用 42 號檔的主題標籤 */
      var t=el("quizPlay").querySelector(".ver-tag");
      if(t&&q.__u.codes){t.textContent="這學期的單元・"+q.unit;t.classList.remove("hidden")}
    }
  }catch(e){}
  return r;
};
var _ans=answer;
answer=function(i){
  var q=quizQs[quizIdx],was=quizAnswered;
  if(playing()&&!was&&q&&!log[quizIdx])log[quizIdx]={u:q.__u,ok:i===q.ans};
  return _ans.apply(this,arguments);
};
var _result=showResult;
showResult=function(){
  var was=playing(),subj=mineSubj,rows=log.slice();
  mine=was?null:mine;
  var r=_result.apply(this,arguments);
  if(!was)return r;
  if(!subj)save({done:today()});
  try{
    var bad={},good={};
    rows.forEach(function(x){if(x)(x.ok?good:bad)[x.u.subj+"："+x.u.name]=1});
    var need=Object.keys(bad),ok=Object.keys(good).filter(function(k){return !bad[k]});
    var box=el("quizResult"),h=box.querySelector(".result>h3"),p=h&&h.nextElementSibling,d=document.createElement("div");
    if(p)p.textContent=gradeOf()+" 年級"+(subj?subjLabel(subj,gradeOf()):"")+roundName()+"：答對 "+rows.filter(function(x){return x&&x.ok}).length+" / "+rows.length+" 題";
    d.className="exam-sum";
    d.innerHTML=(need.length?"<p><b>下一輪先加強</b>"+need.map(chip).join("")+"</p>":"")+(ok.length?'<p class="ok"><b>這次答對</b>'+ok.map(chip).join("")+"</p>":"");
    if(p)p.insertAdjacentElement("afterend",d);
    var again=el("quizAgain");if(again)again.onclick=function(){start(subj)};
  }catch(e){}
  if(window.renderSprint)renderSprint();
  return r;
};
function chip(t){return "<span>"+esc(t)+"</span>"}

/* ── 考前衝刺的範圍卡（07 號檔呼叫）── */
function usable(exam){ /* 考試和目前進度是同一個學期才用 */
  var pr=typeof tbProgress==="function"?tbProgress(gradeOf()):null,sem=pr?pr.sem:week().sem;
  return sem===(exam.term==="上學期"?1:2);
}
function scopeList(g,subj,exam){
  if(!usable(exam)||(window.bankGradeReady&&!bankGradeReady(g)))return null;
  var list=scope(g,subj);if(!list.length)return null;
  measure(list,g);
  if(list[0].type)list=list.filter(function(u){return u.w}).sort(function(a,b){return b.score-a.score}).slice(0,4);
  return list;
}
function versionOf(subj){var K=subj==="數學"?"數學":KEYS[subj],v=K&&profile.versions&&profile.versions[K];return v&&v!=="課綱通用"?v:""}

/* ── 樣式 ── */
var css=document.createElement("style");
css.textContent=
".exam-pop{position:fixed;inset:0;z-index:371;background:rgba(28,60,70,.55);display:grid;place-items:center;padding:16px}"+
".exam-pop[hidden]{display:none}"+
".exam-card{width:min(430px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fffdf7;border:3px solid #f0b84a;border-radius:26px;box-shadow:0 20px 50px rgba(0,0,0,.3);padding:20px 20px 14px;text-align:center}"+
".exam-top{display:flex;align-items:center;gap:14px;text-align:left}"+
".exam-top .ea{width:86px;height:86px;flex:none}.exam-top .ea>*{width:100%;height:100%}"+
".exam-top h3{margin:0;font-size:24px;line-height:1.3;color:#b9502c}"+
".exam-top p{margin:4px 0 0;font-size:15px;line-height:1.5;font-weight:700;color:#5c4a2a}"+
".exam-top small{display:block;margin-top:2px;font-size:13.5px;line-height:1.5;font-weight:700;color:#6b5a3a;text-wrap:balance}"+
".exam-top p b{font-size:24px;color:#b9502c}"+
".exam-card h4{margin:14px 0 6px;font-size:16.5px;color:#1f6f5f;text-align:left}"+
".exam-list{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:7px}"+
".exam-list li{display:flex;align-items:center;gap:8px;background:#eef8f1;border-radius:14px;padding:9px 12px;text-align:left;font-weight:800;color:#2c4a43;font-size:16px;line-height:1.35}"+
".exam-list li span:first-child{flex:1;min-width:0}"+
".exam-list small{flex:none;font-size:13px;color:#7c5310;background:#fff0d0;border-radius:999px;padding:2px 9px;font-weight:800}"+
".exam-go{width:100%;min-height:56px;font-size:19px;justify-content:center}"+
".exam-later{width:100%;min-height:46px;margin-top:8px;justify-content:center}"+
".exam-off{border:0;background:none;font:inherit;font-size:14px;font-weight:700;color:#5b7a72;text-decoration:underline;min-height:44px;padding:6px 12px;cursor:pointer}"+
".exam-sum p{margin:10px 0;font-weight:800;color:#7c5310;line-height:2}.exam-sum p.ok{color:#1f6f5f}"+
".exam-sum b{display:block;line-height:1.5}"+
".exam-sum span{display:inline-block;background:#fff0d0;border-radius:999px;padding:3px 12px;margin:3px;font-size:15px;line-height:1.5}.exam-sum .ok span{background:#e4f5ec}"+
".scope-card li small{display:inline-block;margin-left:6px;font-size:12.5px;font-weight:800;border-radius:999px;padding:0 8px;background:#fff;color:#a3482a}.scope-card li small.ok{color:#1f6f5f}"+
".scope-review{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0 0}"+
"@media(max-width:360px){.exam-pop{padding:8px}.exam-card{padding:14px 14px 6px;max-height:calc(100dvh - 16px)}.exam-top{gap:10px}.exam-top .ea{width:62px;height:62px}.exam-top h3{font-size:21px}.exam-card h4{margin-top:8px}.exam-list{margin-bottom:10px}.exam-list li{font-size:15px;padding:7px 10px}.exam-go{min-height:50px}}"+
"@media print{.exam-pop{display:none!important}}";
document.head.appendChild(css);

/* ── 期末考訊號 ── */
function load(){try{return JSON.parse(localStorage.getItem(NOTE)||"{}")||{}}catch(e){return {}}}
function save(o){
  if(window.__previewMode||window.__loadFailed)return;
  try{localStorage.setItem(NOTE,JSON.stringify(Object.assign(load(),o)))}catch(e){}
}
function examKey(e){return e.date.getFullYear()+e.term+e.type}
function due(){
  var e=nextExam(),n=load();
  if(e.type!=="期末考"||daysUntil(e.date)>NOTE_DAYS)return null;
  if(n.off===examKey(e)||n.seen===today()||n.done===today())return null;
  return e;
}
function busy(){
  var b=document.body,pg=document.documentElement.dataset.page;
  if(b.classList.contains("parent-page")||b.classList.contains("gate-open")||b.classList.contains("ma-answering"))return true;
  if(window.__previewMode||window.__loadFailed||document.hidden||(pg&&pg!=="home"))return true;
  if(typeof profile==="undefined"||!profile.pet||!profile.name||!Object.keys(LS.days||{}).length)return true; /* 新同學先練過一次再提醒 */
  var ds=document.querySelectorAll('[aria-modal="true"],#a2hsPanel,#cloudGuideBox,#letterNote.show,#eyeRest,#levelup,#rewardModal,#entryModal,#petPanel');
  for(var i=0;i<ds.length;i++){
    var d=ds[i];if(d===pop||d.classList.contains("hidden")||d.hidden)continue;
    if(d.getClientRects().length&&getComputedStyle(d).visibility!=="hidden")return true;
  }
  return false;
}
var pop=document.createElement("div");
pop.className="exam-pop";pop.id="examPop";pop.hidden=true;
pop.setAttribute("role","dialog");pop.setAttribute("aria-modal","true");pop.setAttribute("aria-labelledby","examPopTitle");
document.body.appendChild(pop);
var back=null;
function art(){
  try{if(typeof window.petArtHTML==="function")return window.petArtHTML(profile.pet.id,"happy",levelInfo(petState.xp).level)}catch(e){}
  return "";
}
function topThree(g){
  var seen={},out=[];
  ranked(g).forEach(function(u){if(out.length<3&&!seen[u.subj]){seen[u.subj]=1;out.push(u)}});
  return out;
}
function show(e){
  var g=gradeOf(),d=daysUntil(e.date),top=topThree(g);if(!top.length)return;
  save({seen:today()});
  pop.innerHTML='<div class="exam-card"><div class="exam-top"><div class="ea" aria-hidden="true">'+art()+'</div><div>'+
    '<h3 id="examPopTitle">'+(d?"期末考快到了！":"期末考加油！")+'</h3><p>'+(d?"還有 <b>"+d+"</b> 天":e.end?"這週就是考試週":"就是今天")+"</p><small>"+esc(examWhen(e))+"</small></div></div>"+
    "<h4>今天先加強這三個：</h4><ul class=\"exam-list\">"+top.map(function(u){
      return "<li><span>"+esc(subjLabel(u.subj,g)+"・"+u.name)+"</span><small>"+why(u)+"</small></li>"}).join("")+"</ul>"+
    '<button type="button" class="btn solid exam-go" id="examGo">開始複習（'+(g<=2?8:10)+' 題）</button>'+
    '<button type="button" class="btn ghost exam-later" id="examLater">等一下再說</button>'+
    '<button type="button" class="exam-off" id="examOff">這次期末考不再提醒</button></div>';
  back=document.activeElement;pop.hidden=false;
  try{el("examGo").focus({preventScroll:true})}catch(x){}
  el("examGo").onclick=function(){hide();start()};
  el("examLater").onclick=hide;
  el("examOff").onclick=function(){save({off:examKey(e)});hide();toast("好，這次不再提醒。要複習可以到「挑戰」的考前衝刺")};
}
function hide(){pop.hidden=true;if(back&&back.focus)try{back.focus({preventScroll:true})}catch(e){}}
pop.addEventListener("click",function(e){if(e.target===pop)hide()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!pop.hidden)hide()});
function check(){
  try{
    if(!pop.hidden)return;
    var e=due();if(!e||busy())return;
    var g=gradeOf();
    if(window.ensureBankGrade&&!bankGradeReady(g)){ensureBankGrade(g).catch(function(){});return}
    show(e);
  }catch(x){}
}
setTimeout(check,1500);setInterval(check,4000);

/* 三年級「72÷8」這種九九乘法範圍內的除法屬於第一個除法單元（N-3-4），兩位數以上的商才是 N-3-5 */
function unitCode(g,t){
  var c=strictCode(g,t)||mathWordCode(g,t),m=c==="N-3-5"&&/(\d+)\s*÷\s*(\d+)/.exec(t);
  return m&&+m[2]<10&&+m[1]/+m[2]<10?"N-3-4":c;
}
window.__mathUnit={codesOf:codesOf,code:unitCode,ok:okMath,cap:capOf,make:function(u){return fromUnitGen(u,function(){return false})}}; /* 77 號檔判斷數學題教過了沒 */
window.__examReview={start:start,build:build,scope:scope,scopeList:scopeList,ranked:ranked,why:why,versionOf:versionOf,check:check,
  pool:function(g,subj,exam){return KEYS[subj]&&usable(exam)?pool(g,subj,scope(g,subj)):[]}};
if(window.renderSprint)try{renderSprint()}catch(e){}
})();
