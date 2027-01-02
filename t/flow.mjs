import {open,ok,end,close} from './lib.mjs';
const W=/undefined|NaN|\[object|null 題|Infinity/;
let fracSeen=0;
const one=async g=>{
  const {p,ctx}=await open(g);const T=`${g} 年級 `;const txt=()=>p.evaluate(()=>document.body.innerText);
  const step=async(n,f)=>{const e0=p.errs.length;try{const r=await f();const t=await txt();const m=t.match(W);ok(T+n,r!==false&&!m&&p.errs.length===e0,[r===false?'結果不對':'',m?t.slice(Math.max(0,m.index-40),m.index+40).replace(/\n/g,' '):'',...p.errs.slice(e0)].join(' | '))}catch(e){ok(T+n,false,e.message.split('\n').slice(0,2).join(' '))}await close(p)};
  const subs=await p.evaluate(g=>subjectsOf(g),g);
  for(const s of subs.concat('綜合'))await step('練習 '+s,async()=>{
    await p.evaluate(s=>{__showPage('quiz');const r=document.getElementById('quizResult');document.getElementById('quizPlay').classList.add('hidden');document.getElementById('quizSetup').classList.remove('hidden');quizSubject=s;setQuizGrade(quizGrade);startQuiz()},s);
    for(let i=0;i<30&&!(await p.isVisible('#quizResult'));i++){
      const b=await p.evaluate(i=>{const q=quizQs[quizIdx],k=i===0?(q.ans+1)%q.opts.length:q.ans;document.querySelectorAll('#qOpts .opt')[k]?.click();return quizIdx},i);
      if(i===0){await p.waitForTimeout(250);await p.evaluate(()=>document.getElementById('qNext').click())}
      for(let t=0;t<30;t++){await close(p);if(await p.evaluate(b=>quizIdx!==b||!document.getElementById('quizResult').classList.contains('hidden'),b))break;await p.waitForTimeout(150)}
    }
    return p.isVisible('#quizResult')});
  await step('闖關第 1 關',async()=>{await p.evaluate(()=>{__showPage('challenge');chMode='stage';renderChallengeSetup();startStage(1)});
    for(let i=0;i<40&&!(await p.evaluate(()=>ch.finished));i++){await p.evaluate(()=>{const o=document.querySelectorAll('#chOpts button');const b=o[ch.qs[ch.idx]?.ans];if(b&&!b.disabled)b.click()});await p.waitForTimeout(500);await close(p);if(i>2&&await p.evaluate(()=>!document.getElementById('chNext').classList.contains('hidden')&&!document.getElementById('chNext').classList.contains('auto-next-wait')))await p.evaluate(()=>document.getElementById('chNext').click())}
    return true});
  for(const id of ['excellence','transcend','omc'])await step('競賽 '+id,async()=>p.evaluate(async id=>{__showPage('challenge');startContest(id);for(let ph=0;ph<9&&contestRun;ph++){const q=contestRun.phases[contestRun.phaseIdx].questions;q.forEach((x,i)=>{contestRun.idx=i;showContestQuestion();contestRun.answers[contestRun.phaseIdx+'-'+i]=x.kind==='choice'?x.ans:x.answerText});submitPhase(true)}return !contestRun||!document.getElementById('contestResult').classList.contains('hidden')},id));
  for(const s of subs)await step('模擬考 '+s,async()=>p.evaluate(s=>{sprintSubject=s;startExamMock();let n=0;const bad=[];while(contestRun&&n++<5){const q=contestRun.phases[contestRun.phaseIdx].questions;if(q.length<5)bad.push(1);const seen=new Set();q.forEach((x,i)=>{if(seen.has(x.q))bad.push('重複 '+x.q);seen.add(x.q);if(!isCorrect(x,x.kind==='choice'?x.ans:x.answerText))bad.push('正解判錯 '+x.q);contestRun.answers[contestRun.phaseIdx+'-'+i]=x.kind==='choice'?x.ans:x.answerText});submitPhase(true)}if(bad.length)throw new Error(bad.join(';'));return true},s));
  await step('列印考卷',async()=>{await p.evaluate(()=>document.getElementById('sprintPaper').click());await p.waitForTimeout(700);const r=await p.isVisible('#examPaper');await p.evaluate(()=>document.getElementById('paperClose')?.click());return r});
  await step('雙人對戰：沒教過的不出、分數有排好',async()=>p.evaluate(async g=>{__showPage('challenge');__battleShow();document.getElementById('btStart').click();await new Promise(r=>setTimeout(r,500));
    let later=0,slash=0,n=0;const S=__battle.state();
    for(let i=0;i<60;i++){const q=S.q;n++;if(window.__progressClass([q.q,q.opts,q.ans,q.ex],g,q.subj)==='later')later++;
      const w=document.getElementById('btWrap');if(/(^|[^\d\/])\d+\/\d+/.test(q.q+' '+q.opts.join(' '))&&!w.querySelector('.mfrac'))slash++;
      S.p.forEach(x=>x.hp=100);S.locked=false;document.querySelector('[data-bt-opt="'+q.ans+'"]').click();S.p.forEach(x=>x.hp=100);
      const t=Date.now();while(S.q===q&&Date.now()-t<2600)await new Promise(r=>setTimeout(r,60));if(n>=(g>=3?14:8))break}
    window.__bt={later,slash,n};if(later||slash)throw new Error(JSON.stringify(window.__bt));return true},g));
  if(g===3)await step('雙人對戰：離開後不會一直記答錯',async()=>{const a=await p.evaluate(()=>{window.__rec=0;const o=recordAnswer;recordAnswer=function(q,r,l){if(l==='雙人對戰')window.__rec++;return o.apply(this,arguments)};__showPage('home');const S=__battle.state();return S&&S.phase});await p.waitForTimeout(24000);const r=await p.evaluate(()=>window.__rec);if(a!=='play')throw new Error('沒在對戰 '+a);if(r)throw new Error('離開 24 秒又記了 '+r+' 題答錯');return true});
  await step('進度碼還原',async()=>p.evaluate(()=>{const c=encodeProgress(),d=decodeProgress(c);return !!d&&d.profile.grade===profile.grade}));
  await p.waitForTimeout(3300);const tot=await p.evaluate(()=>[petState.xp,LS.answerLog?.length,LS.wrong?.length].join());await p.reload();await p.waitForFunction(()=>window.__entryReady);await p.waitForTimeout(900);
  const t2=await p.evaluate(()=>[petState.xp,LS.answerLog?.length,LS.wrong?.length].join());ok(T+'重新整理進度還在',tot===t2,tot+' → '+t2);
  await ctx.close();
};
await Promise.all([1,2,3].map(one));await Promise.all([4,5,6].map(one));
await end();
