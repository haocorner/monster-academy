"use strict";
/* ═══ 練習跟著學校單元出（2026-12-23）═══
   題庫的國語、英文、生活、自然、社會題目第 6 欄是主題編號（tools/tag-topics.mjs 依關鍵字標記，0／沒寫＝綜合複習）。
   ・題目下方標籤（42 號檔）改顯示主題；生活、自然、社會選了課本版本時，屬於目前單元的題目顯示單元名稱。
   ・學校進度為主、其他補充（2026-12-28）：每題依進度分五種（window.__progressClass）：
     cur 目前單元、done 教過的、extra 補充（這年級課本單元沒列到的主題、沒標主題的題目）、later 還沒教、""（國語、1–2 年級英文沒有單元資料，不分）。
     一輪大約 5 成目前單元、3 成教過的、2 成補充；還沒教的先不出，教到了自動加進來。
     各科原本占的題數不變，只換同一科裡面先出哪些題；某一種不夠就用下一種補，三天內看過的往後排。
     數學看 22 號檔單元（80 號檔 __mathUnit 判斷題目屬於哪個單元），生活、自然、社會看 22b 號檔單元，3–6 年級英文看 22c 號檔單元的句型和單字主題。
     選了版本：照那一版的進度（家長手動調的優先）；沒選版本：三家課本至少兩家教過才算教過。
     練比自己低的年級：整年都算教過。window.__progressOff＝true 時不分（答錯練類似題、家長指定的弱點專練）。
   單元→主題對照與主題名稱由 tools/tag-topics.mjs 寫進下面的區塊，勿手改。 */
(function(){
var T=/*TOPICS*/{"names":{"國語":["注音拼讀","文言與詩詞","成語","修辭","標點符號","部首與筆畫","錯字與字形","量詞","相反詞與相似詞","句型與關聯詞","閱讀理解","詞語意思"],"英文":["字母與發音","單字","對話與回應","閱讀理解","時態","be 動詞","比較級與最高級","代名詞與單複數","介系詞","疑問詞","句型與文法","句子理解"],"生活":["健康習慣","安全與防災","節慶與文化","環保與減塑","聲音","光影與顏色","水與泡泡","磁鐵與玩具","風與天氣季節","植物與種子","動物","禮貌與品格","家庭與成長","學校與社區"],"自然":["電磁作用","燃燒與生鏽","水溶液與溶解","電路與電","簡單機械","磁鐵","聲音","光與影","熱與溫度","天氣與氣候","日月星與天空","地表與岩石","空氣與風","水的移動與水資源","昆蟲","水生生物","動物","植物","能源與資源","生態與環境","人體與健康","力與運動","科學探究"],"社會":["日治時期","清帝國時期","大航海與荷西鄭氏","史前與原住民族","戰後發展","民主與政府","法律與規範","消費與理財","產業與工作","交通與訊息","節慶與信仰","人口與多元文化","地形與氣候","地圖與位置","科技與社會","世界與全球","環境與永續","家庭","學校與班級","社區與家鄉","自我與人際"]},"units":{"生活":{"我上一年級":[14],"走，校園探索去":[14],"一起來玩吧":[14,12],"風兒吹過來":[9],"聽！那是什麼聲音":[5],"過年囉":[3],"更好的自己":[1,12],"大樹小花我愛你":[10],"和書做朋友":[14],"玩具同樂會":[8],"五月五慶端午":[3],"生活中的水":[7,4],"防震小達人":[2],"光影好好玩":[6],"玩泡泡":[7],"學校附近":[14],"歲末傳溫情":[3],"米粒魔術師":[10,1],"減塑行動家":[4],"奇妙的種子":[10],"彩色的世界":[6],"有您真好":[13,12],"磁鐵真好玩":[8],"我的成長故事":[13],"我上一年級了":[14],"認識校園":[14],"哇！好想吃":[1],"一起來閱讀":[14],"聲音好好玩":[5],"新的一年":[3],"訊息的傳達":[14],"美麗的春天":[9],"玩具總動員":[8],"有電話真方便":[14],"夏天與端午":[3,9],"雨和水":[7],"標誌與生活":[14],"吸住了":[8],"我愛泡泡":[7],"大樹":[10],"和風做朋友":[9],"冬天":[9],"有你真好":[13,12],"小種子長大了":[10],"美麗的彩色世界":[6],"環保達人":[4],"光和影":[6],"成長與學習":[13],"我的新學校":[14],"大樹高小花香":[10],"聲音的世界":[5],"新年快樂":[3],"電話好幫手":[14],"我愛看書":[14],"我愛我的家":[13],"奇妙的水":[7],"快樂一夏":[9,2],"動物好朋友":[11],"泡泡真有趣":[7],"美麗的色彩":[6],"溫暖過冬天":[9],"減塑大作戰":[4],"米食好好吃":[10,1],"下雨了":[9],"影子變變變":[6],"升上三年級":[13,14]},"自然科學":{"多采多姿的植物":[18],"生活中的力":[22],"奇妙的空氣":[13],"廚房裡的科學":[3,9],"田園樂":[18],"溫度變化對物質的影響":[9],"我是動物解說員":[17],"天氣變變變":[10],"地表的靜與動":[12],"水生生物與環境":[16,20],"有趣的聲光現象":[7,8],"好玩的電路":[4],"白天和夜晚的天空":[11],"水的移動":[14],"昆蟲大解密":[15],"自然資源與利用":[19],"動物世界":[17],"探索聲光世界":[7,8],"神祕的天空":[11],"燃燒與生鏽":[2],"力與運動":[22],"大地的奧祕":[12],"植物世界面面觀":[18],"熱的作用與傳播":[9],"探索天氣的變化":[10],"水溶液":[3],"動物大解密":[17],"電磁作用":[1],"簡單機械":[5],"能量與生活":[19],"地球的生態":[20,19],"認識植物":[18],"空氣和水":[13,14],"認識動物":[17],"磁鐵":[6],"種菜好好玩":[18],"溫度與物質變化的關係":[9],"天氣特派員":[10],"廚房中的科學":[3,9],"地球的夥伴—日月星辰":[11],"水中世界":[16],"光和能源":[8,19],"電路好好玩":[4],"生活中有趣的力":[22],"昆蟲家族":[15],"了解臺灣的環境":[20,12],"太陽與光":[8,11],"植物世界":[18],"星星的世界":[11],"認識燃燒與生鏽":[2],"動物的生活":[17],"聲音與樂器":[7],"多樣的天氣變化":[10],"熱對物質的影響":[9],"變動的大地":[12],"奇妙的電磁世界":[1],"巧妙的施力工具":[5],"地球的環境與生態":[20],"我們只有一個地球":[20,19],"植物大發現":[18],"磁鐵好好玩":[6],"風與空氣":[13],"奇妙的溶解":[3],"快樂小農夫":[18],"千變萬化的水":[9,14],"天氣停看聽":[10],"動物王國":[17],"閃亮的天空":[11],"水域環境":[16,20],"物質變變變":[9,3],"聲光世界真有趣":[7,8],"水的奇妙現象":[14,9],"能源與電路":[4,19],"太陽的祕密":[8,11],"千變萬化的植物":[18],"奇妙的水溶液":[3],"探索星空的奧祕":[11],"空氣與燃燒":[2,13],"防止生鏽與保存食物":[2],"揭祕動物的世界":[17],"熱的影響與傳播":[9],"多變的天氣":[10],"發現大地的奧祕":[12],"電磁與生活":[1],"生活中的聲音":[7],"寰宇永續護地球":[20,19]},"社會":{"我的家庭":[18],"學習與成長":[21],"班級與我":[19],"學校與我":[19],"我們居住的地方":[20],"消費與生活":[8],"消費與選擇":[8],"家鄉的地名與故事":[20,14],"家鄉的自然環境":[13,20],"家鄉的傳統住屋與器物":[11,20],"家鄉的傳統信仰與老街":[11,20],"家鄉的作息、節慶與節日":[11,20],"家鄉的產業":[9,20],"家鄉的人口":[12,20],"家鄉的交通":[10,20],"家鄉風情畫":[20,11],"臺灣我的家":[14,13],"臺灣的自然環境與生活":[13],"尋根探源話臺灣":[4],"大航海時代的臺灣":[3],"我們的經濟":[8,9],"清帝國時期臺灣的發展與改變":[2],"日治時期人民與政府的關係":[1],"日治時期的社會變遷":[1],"民主政治的發展":[6],"社會變遷下的個人發展與族群文化":[12],"戰後經濟發展、轉型與生活":[5],"臺灣的城鄉與區域發展":[5],"世界多元文化與科技發展對臺灣的影響":[12,15,16],"臺灣走向世界":[16],"我的新學習":[21],"學校生活":[19],"與人共好":[21],"居住的地方":[20],"生活中的互動":[21],"生活中的消費":[8],"地名的由來與地方的故事":[20,14],"交通與訊息":[10],"地圖上的家鄉":[14,20],"認識家鄉景觀":[20],"家鄉的節慶":[11,20],"家鄉的地形與氣候":[13,20],"家鄉的產業與創新":[9,20],"多元文化與願景":[12],"臺灣！我來了":[14,13],"島嶼上的生活樣貌":[13,12],"臺灣的物產資源":[9,13],"看見福爾摩沙":[4,3],"唐山到臺灣":[2],"開港通商後的臺灣":[2],"臺灣電力的發展":[1,5],"經濟與生活":[8,9],"日本統治下的臺灣社會":[1],"邁向民主社會":[6],"戰後臺灣的經濟與城鄉發展":[5],"臺灣進行式":[6,12],"科技與生活":[15],"全球交流下的臺灣":[16],"升上三年級的新學習":[21],"校園規範和班級自治":[7,19],"我的校園和家庭生活":[18,19],"健康成長的快樂童年":[21],"打造更美好的班級":[19],"我居住的地方":[20],"多元的生活空間":[20],"生活中的各行各業":[9],"生活與工作的轉變":[9],"儲蓄與消費":[8],"小小街道觀察家":[20],"家鄉的地圖與運用":[14,20],"家鄉的人口與生活":[12,20],"家鄉的多元文化":[12,20],"家鄉的節慶與禮俗":[11,20],"家鄉故事導覽員":[20,11],"家鄉的水資源":[17,13],"家鄉的山與海":[13,20],"家鄉的農牧生活":[9,20],"家鄉的老故事":[20,11],"家鄉的新風貌":[20],"歡迎來到我的家鄉":[20],"臺灣的位置與先民足跡":[14,4],"臺灣登上國際舞臺":[3],"成為清帝國的領土":[2],"土地的利用與變遷":[2,9],"製作小書看見臺灣":[],"日本統治下的臺灣":[1],"生活中的文化展現":[12],"走向民主的中華民國":[6],"從臺灣探索世界文化":[12,16],"時空採訪員":[],"戰後經濟發展與轉型":[5],"消費選擇與理財規劃":[8],"生活中的各種規範":[7],"科技的發展與新規範":[7,15],"四角辯論會":[],"永續的經濟發展":[17,9],"促進社會永續發展":[17],"環境永續的地球村":[17,16],"改變世界的行動者":[16]}}}/*END*/;
var KEY={"生活":"生活","自然":"自然科學","社會":"社會","英文":"英語"};
var info={};
function index(g){
  var b=typeof BANK!=="undefined"&&BANK[g];if(!b)return;
  Object.keys(b).forEach(function(s){
    if(!T.names||!T.names[s])return;
    (b[s]||[]).forEach(function(q){if(q&&(q[5]||s==="英文"))info[q[0]]={g:+g,s:s,t:q[5]||0,a:s==="英文"?q[1][q[2]]:""}});
  });
}
function indexAll(){if(window.__bankLoadedGrades)Object.keys(window.__bankLoadedGrades).forEach(index)}
indexAll();
window.addEventListener("ma-bank-grade",function(e){try{index(e.detail&&e.detail.grade)}catch(err){}});

/* ── 學校進度：一個版本在某年級的單元分成 目前／教過／還沒教 ── */
function rawKey(key){return key==="數學"?"數學進度":key+"進度"}
function lowerGrade(g){return typeof profile!=="undefined"&&profile.name&&+profile.grade>+g}
/* 英文的句型和單字會一直用下去：同一版以前年級教過的都算教過；更高年級才教的句型先不出（22c 號檔） */
function enTeach(o,pub,g,all){
  var U=SUBJECT_UNITS["英語"][pub];o.up={};
  (window.EN_BASE||[]).forEach(function(t){o.done[t]=1});
  Object.keys(U).forEach(function(y){if(+y===+g)return;
    [1,2].forEach(function(s){(U[y][s]||[]).forEach(function(u){u.t.forEach(function(t){if(+y<+g)o.done[t]=1;else if(!all)o.up[t]=1})})});
  });
}
function split(subj,key,pub,units,g,pr){
  var a=pr||tbAutoWeek(),sem=a.sem,o={cur:[],done:[],later:[]},all=lowerGrade(g);
  [1,2].forEach(function(s){
    var list=units[s]||[],at=-1;
    if(s===sem)at=pr?pr.idx:list.reduce(function(n,u,i){return u.w[0]<=a.week?i:n},0);
    list.forEach(function(u,i){
      var x=subj==="數學"?{g:+g,sem:s,name:u.name,codes:window.__mathUnit?window.__mathUnit.codesOf(+g,u):u.c}
        :{name:u.name,topics:u.t||(T.units[key]||{})[u.name]||[]};
      o[all||s<sem||(s===sem&&i<at)?"done":s===sem&&i===at?"cur":"later"].push(x);
    });
  });
  o.label=pr&&!all&&o.cur.length?pub+" "+(typeof suLabel==="function"?suLabel(g,sem,pr.unit):pr.unit.name):"";
  if(subj==="數學"){
    o.codes={};o.taught={};o.top=0;
    o.cur.concat(o.done).forEach(function(u){u.codes.forEach(function(c){o.taught[c]=1});if(window.__mathUnit)o.top=Math.max(o.top,window.__mathUnit.cap(u))});
    o.later.forEach(function(u){u.codes.forEach(function(c){o.codes[c]=1})});
  }else ["cur","done","later"].forEach(function(k){var m={};o[k].forEach(function(u){u.topics.forEach(function(t){m[t]=1})});o[k]=m});
  if(subj==="英文")enTeach(o,pub,g,all);
  return o;
}
var cache={};
/* 這一科這個年級的進度：[各版本的 split]；選了版本只有一個 */
function progress(subj,g){
  var math=subj==="數學",key=math?"數學":KEY[subj];
  var data=math?(typeof TEXTBOOK_UNITS!=="undefined"?TEXTBOOK_UNITS:null):typeof SUBJECT_UNITS!=="undefined"?SUBJECT_UNITS[key]:null;
  if(!key||!data||typeof tbAutoWeek!=="function"||(!math&&subj!=="英文"&&(!T.units||!T.units[key])))return null;
  var v=typeof profile!=="undefined"&&profile.versions||{},ck=[key,g,v[key]||"",v[rawKey(key)]||"",lowerGrade(g)?1:0].join("|");
  var hit=cache[ck];if(hit&&Date.now()-hit.at<600000)return hit.v;
  var out=[];
  try{
    var pr=math?(typeof tbProgress==="function"?tbProgress(g):null):(typeof suProgress==="function"?suProgress(key,g):null);
    if(pr)out.push(split(subj,key,pr.pub,data[pr.pub][g],g,pr));
    else Object.keys(data).forEach(function(p){if(data[p][g])out.push(split(subj,key,p,data[p][g],g,null))});
  }catch(e){out=[]}
  var r=out.length?{list:out,memo:{},n:0,none:{},units:[]}:null;
  /* 可以直接照單元出題的目前單元；沒選版本時，只留至少兩家教過的 */
  if(r&&math)out.forEach(function(o){o.cur.forEach(function(u){
    if(u.codes.length&&(out.length<2||u.codes.every(function(c){return out.filter(function(x){return x.taught[c]}).length>=2})))r.units.push(u);
  })});
  cache[ck]={at:Date.now(),v:r};
  return r;
}
/* 英文一題可能同時用到句型（p）和單字主題（v）：有還沒教的句型就先不出；進階文法課本沒教，三、四年級先不出，五、六年級當補充 */
function enClass(o,g,x){
  function not(t){return !o.cur[t]&&!o.done[t]&&(o.later[t]||o.up[t])}
  if(x.p.some(not)||(+g<=4&&o.up&&x.p.indexOf("adv")>=0&&Object.keys(o.up).length))return "later";
  if(x.p.indexOf("adv")>=0)return "extra";
  if(o.cur[x.v]||x.p.some(function(t){return o.cur[t]}))return "cur";
  if(x.v&&!o.done[x.v])return o.later[x.v]?"later":"extra";
  if(x.p.some(function(t){return !o.done[t]&&t!=="more"}))return "extra";
  return o.done[x.v]||x.p.some(function(t){return o.done[t]})?"done":"extra";
}
function enOf(q,text){
  var x=info[text],a=x&&x.s==="英文"?x.a:q&&q.opts?q.opts[q.ans]:Array.isArray(q)?q[1][q[2]]:q&&q.answerText;
  return window.__enThemes(text,a);
}
function classIn(o,subj,g,x){
  if(subj==="英文")return enClass(o,g,x);
  if(subj!=="數學")return !x.t?"extra":o.cur[x.t]?"cur":o.done[x.t]?"done":o.later[x.t]?"later":"extra";
  var M=window.__mathUnit;
  function fit(u){return u.codes.indexOf(x.c)>=0&&M.ok(u,x.q,null)}
  if(x.c){
    if(o.cur.some(fit))return "cur";
    if(o.done.some(fit))return "done";
    if(o.later.some(fit)||(o.codes[x.c]&&!o.taught[x.c])||+x.c.split("-")[1]>+g)return "later";
  }
  /* 1、2 年級：數字比教過的範圍還大，先不出 */
  if(+g<=2&&o.top<Infinity&&(x.q.match(/\d+/g)||[]).some(function(n){return +n>o.top}))return "later";
  return "extra";
}
function progressClass(q,g,subj){
  if(window.__progressOff)return "";
  var text=textOf(q),s=(!Array.isArray(q)&&q&&q.subj)||subj;
  if(s==="自然科學")s="自然";
  if(!text||(s!=="數學"&&!KEY[s]))return "";
  if(s==="數學"&&!window.__mathUnit)return "";
  var p=progress(s,g);if(!p)return "";
  var m=p.memo[text];if(m)return m;
  var x=s==="數學"?{q:text,c:window.__mathUnit.code(+g,text)}:s==="英文"?enOf(q,text):{t:(info[text]||{}).t||0};
  var cs=p.list.map(function(o){return classIn(o,s,g,x)}),r=cs[0];
  if(cs.length>1){
    var know=cs.filter(function(c){return c==="cur"||c==="done"}).length,late=cs.indexOf("later")>=0;
    r=know>=2?(cs.indexOf("cur")>=0?"cur":"done"):late?"later":"extra";
  }
  if(++p.n>6000){p.memo={};p.n=0}
  return p.memo[text]=r;
}
window.__progressClass=progressClass;
window.__progressOf=progress; /* 22 號檔數學出題器用 */

function textOf(q){return Array.isArray(q)?q[0]:q&&q.q}
/* 題目主題資訊：{name:"電路與電", unit:"康軒 4上 第 4 單元 好玩的電路"（屬於目前單元且選了版本時）, cur, cls} */
function topicInfo(stem){
  var x=info[stem];if(!x)return null;
  var names=T.names[x.s]||[],c=progressClass({q:stem,subj:x.s},x.g),p=c==="cur"?progress(x.s,x.g):null;
  var nm=names[x.t-1]||"";
  if(x.s==="英文"&&(c==="cur"||c==="done")){ /* 英文顯示這一題對到的句型或單字主題 */
    var e=enOf(null,stem),pl=progress(x.s,x.g).list,hit=[e.v].concat(e.p).filter(function(t){return t&&pl.some(function(o){return o[c][t]})})[0];
    if(hit&&window.EN_THEMES[hit])nm=window.EN_THEMES[hit];
  }
  return{name:nm,subj:x.s,cur:c==="cur",cls:c,unit:p&&p.list.length===1?p.list[0].label:""};
}
window.__qTopicInfo=topicInfo;
window.__qTopicOf=function(stem){return info[stem]||null};window.__unitTopics=T; /* 80 號檔期末複習用 */

/* 依進度重排：list 每項是題目，或 {q,s}（46 號檔，s≥30＝三天內看過）。
   每 5 題一組輪流「目前 3、教過 1、補充 1」「目前 2、教過 2、補充 1」，組內順序打散；同一科只在原本那一科的位置上換。 */
var RANK={cur:0,done:1,extra:2};
window.__progressMix=function(list,g,subj,rng){
  if(!list||list.length<2||window.__progressOff)return list;
  rng=rng||Math.random;
  var by={},seq=list.map(function(it){
    var q=it&&it.q!==undefined&&it.s!==undefined?it.q:it,s=(!Array.isArray(q)&&q&&q.subj)||subj||"",c=progressClass(q,g,s);
    if(!c)return "";
    var b=by[s]||(by[s]={cur:[],done:[],extra:[],old:[],later:[],out:null});
    b[c==="later"?c:it.s>=30?"old":c].push(it);
    return s;
  });
  Object.keys(by).forEach(function(s){
    var b=by[s],out=[],turn=Math.floor(rng()*2);
    while(b.cur.length||b.done.length||b.extra.length){
      var five=turn++%2?["cur","cur","done","done","extra"]:["cur","cur","cur","done","extra"];
      for(var i=4;i>0;i--){var j=Math.floor(rng()*(i+1)),t=five[i];five[i]=five[j];five[j]=t}
      five.forEach(function(k){
        var from=b[k].length?k:k==="cur"?(b.done.length?"done":"extra"):k==="done"?(b.cur.length?"cur":"extra"):b.done.length?"done":"cur";
        if(b[from].length)out.push(b[from].shift());
      });
    }
    b.out=out.concat(b.old,b.later);b.at=0;
  });
  return list.map(function(it,i){var b=by[seq[i]];return seq[i]?b.out[b.at++]:it});
};
/* 46 號檔去掉同概念時，先留進度內的那一題 */
window.__progressRank=function(q,g,subj){var c=progressClass(q,g,subj);return c in RANK?RANK[c]:c?4:0};
})();
