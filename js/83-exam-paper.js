"use strict";
/* ═══ 印得出來的模擬考卷（2026-12-29）═══
   考前衝刺「模擬考卷」多一顆「印考卷和答案」，不另開入口。題目由 07 號檔 examMockQuestions 出，
   和線上模擬考同一套範圍；每科 20 題、每題 5 分，先選擇題再計算填答題（數學），答案和解析從新的一頁開始。
   同一科關掉再打開還是同一份，按「換一份」才重出（重新整理網頁就沒了，所以預設考卷和答案一起印）。
   分數寫法用 81 號檔；1–2 年級題目可以加注音（53 號檔 zyPaper），考注音的題目不加。
   列印時其他畫面全部藏起來，只留考卷；印出來的檔名用 document.title。不存任何紀錄、不算作答。 */
(function(){
if(typeof examMockQuestions!=="function"||!document.getElementById("sprintMockStart"))return;
var COUNT=20,NUM=["①","②","③","④","⑤","⑥"];
var saved={},cur=null,part="all",zy=true,back=null,title0="";
try{zy=localStorage.getItem("ma-zhuyin")!=="0"}catch(e){} /* 關過注音的孩子，考卷也先不加 */
function el(id){return document.getElementById(id)}

/* ── 出一份 ── */
function make(g,subject){
  var exam=nextExam(),set=examMockQuestions(g,subject,exam,COUNT),seen={},units=[];
  var qs=set.questions.filter(function(q){return q&&q.q&&!seen[q.q]&&(seen[q.q]=1)});
  qs=qs.filter(function(q){return q.kind==="choice"}).concat(qs.filter(function(q){return q.kind!=="choice"}));
  if(set.scoped)qs.forEach(function(q){if(q.unit&&units.indexOf(q.unit)<0)units.push(q.unit)});
  return {g:g,subj:subject,exam:exam,qs:qs,units:units,scoped:set.scoped,byType:set.byType,per:100/qs.length};
}
function nameOf(p){return p.g+" 年級"+subjLabel(p.subj,p.g)+" "+p.exam.term+p.exam.type+"練習卷"}
function scopeText(p){
  if(!p.scoped)return "範圍：這個年級的各種內容，請對照老師公布的範圍。";
  if(p.byType)return "範圍：依題型平均出題（這一科沒有課本單元資料），請對照老師公布的範圍。";
  return "範圍："+p.units.join("、")+"。實際範圍以老師公布為準。";
}
/* 四個選項排幾欄：看最長的選項（國字算 2、英數算 1）；加注音的字比較寬 */
function cols(q,wide){
  var n=Math.max.apply(null,q.opts.map(function(o){return String(o).replace(/[^\x00-\xff]/g,"aa").length}))*(wide?1.9:1);
  return n<=10?4:n<=26?2:1;
}
function qHTML(q,i,p){
  var wide=p.g<=2&&zy;
  if(q.kind==="choice")return '<li class="paper-item"><div class="paper-line"><span class="paper-box">（　　）</span><span class="paper-no">'+(i+1)+'.</span><span class="paper-q">'+esc(q.q)+'</span></div>'+
    '<div class="paper-opts c'+cols(q,wide)+'">'+q.opts.map(function(o,k){return '<span class="paper-opt"><span class="paper-k">'+NUM[k]+'</span><span class="paper-o">'+esc(o)+"</span></span>"}).join("")+"</div></li>";
  return '<li class="paper-item"><div class="paper-line"><span class="paper-no">'+(i+1)+'.</span><span class="paper-q">'+esc(q.q)+'</span></div>'+
    '<div class="paper-work"><span>'+(p.g<=2?"算式：":"算式或想法：")+'</span><span>答：＿＿＿＿＿＿</span></div></li>';
}
function per(p){return p.per===Math.round(p.per)?"每題 "+p.per+" 分":"共 100 分"}
function examHTML(p){
  var c=p.qs.filter(function(q){return q.kind==="choice"}),f=p.qs.filter(function(q){return q.kind!=="choice"});
  var h='<section class="paper-exam"><h1>'+esc(nameOf(p))+'</h1>'+
    '<p class="paper-who"><span>＿＿年＿＿班</span><span>座號：＿＿＿</span><span>姓名：＿＿＿＿＿＿＿</span><span>得分：＿＿＿＿</span></p>'+
    '<p class="paper-scope">'+esc(scopeText(p))+"題目出自怪獸學院題庫，不是學校的考卷。</p>";
  if(c.length)h+='<h2>'+(f.length?"一、":"")+"選擇題（"+per(p)+"，把號碼寫在括號裡）</h2><ol>"+c.map(function(q,i){return qHTML(q,i,p)}).join("")+"</ol>";
  if(f.length)h+='<h2>'+(c.length?"二、":"")+"計算填答題（"+per(p)+"，要寫算式或想法）</h2><ol>"+f.map(function(q,i){return qHTML(q,c.length+i,p)}).join("")+"</ol>";
  return h+"</section>";
}
function ansHTML(p){
  return '<section class="paper-ans"><h1>'+esc(nameOf(p))+'：答案和解析</h1><p class="paper-scope">'+esc(per(p))+"。先讓孩子自己寫完，再一起對答案。出處：怪獸團長與 AI 協同製作・玩學教育天地，可供個人、親子共學與學校課堂免費列印，未經授權不得營利使用。</p><ol>"+p.qs.map(function(q,i){
    var a=q.kind==="choice"?NUM[q.ans]+" "+q.opts[q.ans]:q.answerText;
    return '<li class="paper-a"><b>'+(i+1)+". "+esc(a)+"</b>"+(q.ex&&!/^答案是 ?[^。]{1,30}。$/.test(q.ex)?"<span>"+esc(q.ex)+"</span>":"")+(p.scoped&&!p.byType&&q.unit?"<small>"+esc(q.unit)+"</small>":"")+"</li>";
  }).join("")+"</ol></section>";
}

/* ── 預覽 ── */
var box=document.createElement("div");
box.id="examPaper";box.className="paper-pop";box.hidden=true;
box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","列印模擬考卷");
document.body.appendChild(box);
function pill(attr,on,label){return '<button type="button" class="pill'+(on?" on":"")+'" '+attr+' aria-pressed="'+!!on+'">'+label+"</button>"}
function render(){
  var p=cur;
  box.innerHTML='<div class="paper-bar"><div class="paper-row"><button type="button" class="btn solid-o" id="paperPrint">'+iconSVG("clipboard")+'列印</button>'+
    '<button type="button" class="btn ghost" id="paperNew">換一份</button><button type="button" class="btn ghost" id="paperClose">關閉</button></div>'+
    '<div class="paper-row" role="group" aria-label="要印哪些">'+pill('data-part="all"',part==="all","考卷和答案")+pill('data-part="exam"',part==="exam","只印考卷")+pill('data-part="ans"',part==="ans","只印答案")+
    (p.g<=2?pill('id="paperZy"',zy,"注音"):"")+"</div></div>"+
    '<div class="paper-scroll"><p class="paper-tip">用 iPhone 想存成 PDF：在列印畫面按分享，再選「儲存到檔案」。沒有跳出列印畫面時，用 Safari 打開網站再印一次。</p>'+
    '<div class="paper-sheet g'+p.g+(p.g<=2?" low":"")+'">'+(part!=="ans"?examHTML(p):"")+(part!=="exam"?ansHTML(p):"")+"</div></div>";
  var sheet=box.querySelector(".paper-sheet");
  if(window.__fracView)window.__fracView(sheet);
  if(p.g<=2&&zy&&window.zyPaper){
    var items=sheet.querySelectorAll(".paper-exam .paper-item");
    p.qs.forEach(function(q,i){if(items[i])window.zyPaper(items[i],q.q+q.opts.join(""))});
  }
  document.title=nameOf(p).replace(/\s/g,"")+(part==="ans"?"答案":"");
  el("paperPrint").onclick=function(){window.print()};
  el("paperNew").onclick=function(){cur=saved[p.g+p.subj]=make(p.g,p.subj);render();el("paperNew").focus({preventScroll:true});toast("換好了，這是新的一份")};
  el("paperClose").onclick=close;
  if(el("paperZy"))el("paperZy").onclick=function(){zy=!zy;keep(function(){render()},"#paperZy")};
  box.querySelectorAll("[data-part]").forEach(function(b){b.onclick=function(){part=b.dataset.part;render();box.querySelector('[data-part="'+part+'"]').focus({preventScroll:true})}});
}
function keep(fn,sel){var y=box.querySelector(".paper-scroll").scrollTop;fn();box.querySelector(".paper-scroll").scrollTop=y;box.querySelector(sel).focus({preventScroll:true})}
function open(subject){
  var g=currentGrade;subject=subject||sprintSubject;
  if(window.ensureBankGrade&&!bankGradeReady(g)){
    toast(g+" 年級題庫載入中，馬上就好…");
    ensureBankGrade(g).then(function(){open(subject)}).catch(function(){toast("題庫載入失敗，請檢查網路後再按一次")});
    return;
  }
  /* 日期或課本進度變了，舊的那份範圍就不對了 */
  var key=g+subject,sig=JSON.stringify([dayKeyOf(new Date()),nextExam().type,nextExam().term,profile.versions||{}]);
  if(!saved[key]||saved[key].sig!==sig)saved[key]=make(g,subject);
  cur=saved[key];cur.sig=sig;
  if(box.hidden){back=document.activeElement;title0=document.title}
  part="all";box.hidden=false;document.documentElement.classList.add("paper-open");
  render();el("paperPrint").focus({preventScroll:true});
}
function close(){
  if(box.hidden)return;
  box.hidden=true;box.innerHTML="";document.documentElement.classList.remove("paper-open");document.title=title0;
  if(back&&back.focus)try{back.focus({preventScroll:true})}catch(e){}
}
document.addEventListener("keydown",function(e){
  if(box.hidden)return;
  if(e.key==="Escape"){close();return}
  if(e.key!=="Tab")return;
  var b=box.querySelectorAll("button"),a=b[0],z=b[b.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
});

/* ── 按鈕：放在「開始模擬考」旁邊 ── */
var btn=document.createElement("button");
btn.type="button";btn.className="btn ghost";btn.id="sprintPaper";
btn.innerHTML=iconSVG("clipboard")+"印考卷和答案";
btn.onclick=function(){open()};
el("sprintMockStart").insertAdjacentElement("afterend",btn);

/* ── 樣式 ── */
var st=document.createElement("style");
st.textContent=
"html.paper-open,html.paper-open body{overflow:hidden}"+
".paper-pop{position:fixed;inset:0;z-index:360;background:#e6eeeb;display:flex;flex-direction:column}.paper-pop[hidden]{display:none}"+
".paper-bar{flex:none;background:#fffdf7;border-bottom:2px solid var(--line);padding:calc(10px + env(safe-area-inset-top)) 12px 10px;display:grid;gap:8px}"+
".paper-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}"+
".paper-row .btn{min-height:46px;padding:8px 16px;font-size:17px;margin:0}.paper-row .pill{min-height:44px;min-width:0;flex:none;padding:6px 13px;font-size:15px;margin:0;white-space:nowrap}#sprintPaper{white-space:nowrap}"+
".paper-scroll{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 10px calc(24px + env(safe-area-inset-bottom))}"+
".paper-tip{max-width:794px;margin:0 auto 10px;font-size:14px;font-weight:700;line-height:1.55;color:#4b635d}"+
".paper-sheet{max-width:794px;margin:0 auto;color:#111;font-size:17px;line-height:1.7;font-weight:500;text-align:left}"+
".paper-sheet section{background:#fff;padding:26px 24px;margin-bottom:16px;box-shadow:0 2px 10px rgba(0,0,0,.12)}"+
".paper-sheet h1{font-size:1.4em;line-height:1.4;text-align:center;margin:0 0 .5em;color:#111;text-wrap:balance}"+
".paper-sheet h2{font-size:1.08em;line-height:1.5;margin:1.1em 0 .5em;color:#111;break-after:avoid;page-break-after:avoid}"+
".paper-sheet p{margin:0 0 .5em}.paper-sheet ol{list-style:none;margin:0;padding:0}"+
".paper-who{display:flex;flex-wrap:wrap;gap:2px 1.2em;justify-content:center;white-space:nowrap}"+
".paper-scope{font-size:.8em;line-height:1.55;color:#444}"+
".paper-item{margin:0 0 .85em;break-inside:avoid;page-break-inside:avoid}"+
".paper-line{display:flex;align-items:baseline}.paper-box{flex:none;white-space:nowrap}.paper-no{flex:none;min-width:1.6em;margin-right:.35em}.paper-q{flex:1;min-width:0;overflow-wrap:anywhere}"+
".paper-opts{display:grid;gap:.15em 1em;padding-left:5.95em}.paper-opts.c4{grid-template-columns:repeat(4,minmax(0,1fr))}.paper-opts.c2{grid-template-columns:repeat(2,minmax(0,1fr))}"+
".paper-opt{display:flex;gap:.3em;align-items:baseline;min-width:0}.paper-k{flex:none}.paper-o{min-width:0;overflow-wrap:anywhere}"+
".paper-work{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1em;min-height:5.2em;padding-left:1.95em}.paper-work span:first-child{align-self:flex-start}.paper-work span{white-space:nowrap}"+
".paper-a{margin:0 0 .5em;line-height:1.6;break-inside:avoid;page-break-inside:avoid}.paper-a b{margin-right:.7em}.paper-a small{margin-left:.6em;color:#555;font-size:.8em}"+
".paper-sheet .zy .zp{color:#222;font-weight:500}.paper-sheet .zy .zi::before{background:#222}.paper-sheet.low .paper-item:has(.zy){line-height:2.2}"+
"@media screen and (max-width:560px){.paper-sheet{font-size:16px}.paper-sheet section{padding:18px 14px}.paper-opts{padding-left:1.95em}.paper-opts.c4{grid-template-columns:repeat(2,minmax(0,1fr))}.paper-sheet.low .paper-opts.c2{grid-template-columns:1fr}.paper-row .btn{padding:8px 13px;font-size:16px}.paper-row .pill{padding:6px 10px;font-size:14.5px}}"+
"@media print{html.paper-open,html.paper-open body{overflow:visible!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;background:#fff!important}"+
"html.paper-open body::before,html.paper-open body::after{display:none!important}"+
"html.paper-open body>*:not(#examPaper){display:none!important}"+
"html.paper-open #examPaper{position:static!important;display:block!important;background:#fff!important}"+
"#examPaper .paper-bar,#examPaper .paper-tip{display:none!important}"+
"#examPaper .paper-scroll{overflow:visible!important;padding:0!important}"+
"#examPaper .paper-sheet{max-width:none;font-size:12pt;line-height:1.5}#examPaper .paper-sheet.low{font-size:14pt}#examPaper .paper-ans{font-size:10.5pt}#examPaper .paper-item{margin-bottom:.6em}#examPaper .paper-a{margin-bottom:.35em;line-height:1.5}#examPaper .paper-work{min-height:4.4em}#examPaper .paper-sheet.low .paper-item:has(.zy){line-height:2}"+
"#examPaper .paper-sheet section{padding:0;margin:0;box-shadow:none}"+
"#examPaper .paper-exam+.paper-ans{break-before:page;page-break-before:always}}";
document.head.appendChild(st);
window.__examPaper={open:open,close:close,make:make,cur:function(){return cur}};
})();
