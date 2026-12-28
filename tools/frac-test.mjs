import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png'},root=process.cwd();
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(p).pipe(r)}).listen(0);
await new Promise(r=>srv.once('listening',r));
const url=`http://localhost:${srv.address().port}/`,bad=[],W=+process.argv[2]||390;
const ok=(n,p,i='')=>{console.log(p?'✓':'✗',n,typeof i==='string'?i:JSON.stringify(i));if(!p)bad.push(n)};
fs.mkdirSync('shots',{recursive:true});
const br=await chromium.launch(),c=await br.newContext({viewport:{width:W,height:W>1000?800:W<350?568:844},deviceScaleFactor:2,locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce',serviceWorkers:'block'});
await c.route(u=>!u.href.startsWith(url),r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>ok('沒有程式錯誤',false,e.message));
const clear=()=>p.evaluate(()=>{[...document.querySelectorAll('button')].filter(b=>/^太棒了/.test(b.textContent.trim())&&b.getClientRects().length).forEach(b=>b.click());for(const id of ['levelupOk','rewardModalOk','a2hsOk','cloudGuideSkip','letterNoteLater','examOff']){const e=document.getElementById(id);if(e&&e.getClientRects().length)e.click()}const sp=document.querySelector('#streakPop:not(.hidden) button');if(sp)sp.click()});
// 可見的斜線分數（不含隱藏字）、分數有沒有超出、textContent 是否保留
const look=(sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;const w=document.createTreeWalker(e,4);let raw=[],n;while(n=w.nextNode())if(!n.parentNode.closest('.mf-s,.mfrac,script,style')&&/\d\/\d/.test(n.nodeValue)&&n.parentNode.getClientRects().length)raw.push(n.nodeValue.slice(0,40));
 const fr=[...e.querySelectorAll('.mf-v')].filter(x=>x.getClientRects().length);return {frac:fr.length,raw,out:fr.filter(x=>{const r=x.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.height<14||r.width<8}).length,wide:document.documentElement.scrollWidth-innerWidth}},sel);
const good=(n,r)=>ok(n,r&&r.frac>0&&!r.raw.length&&!r.out&&r.wide<=0,r);
const shot=async(sel,name)=>{await clear();await p.evaluate(sel=>{document.querySelector(sel).scrollIntoView({block:'start'});scrollBy(0,-90)},sel);await p.waitForTimeout(350);await p.screenshot({path:`shots/${name}-${W}.png`})};
try{
await p.goto(url);await p.waitForFunction(()=>window.__entryReady);await p.waitForTimeout(600);
await p.click('#formalStart');await p.waitForTimeout(900);await p.click('#gateGrades button:nth-child(5)');await p.fill('#gateName','小樂');await p.click('#gatePets button:nth-child(1)');await p.click('#gateStart');await p.waitForTimeout(1500);await clear();
const Q=[{q:'4 又 1/2 公斤的麵粉用掉 1 又 3/4 公斤，還剩幾公斤？',opts:['2 又 3/4 公斤','3 又 1/4 公斤','2 又 1/4 公斤','3/4 公斤'],ans:0,ex:'4又1/2－1又3/4＝2又3/4，還剩2又3/4公斤。',subj:'數學',unit:'分數',diff:2},{q:'3/5 = □/15，□ 是多少？',opts:['9','3','5','15'],ans:0,ex:'3/5=9/15。',subj:'數學',unit:'分數',diff:2},{q:'計算 5/6÷5/12 等於多少？',opts:['2','25/72','1/2','5/2'],ans:0,ex:'5/6÷5/12=5/6×12/5=2。',subj:'數學',unit:'分數',diff:2}];
await p.click('.nav-in a[href="#quiz"]');await p.click('#startQuiz');await p.waitForTimeout(900);await clear();
await p.evaluate(Q=>{quizQs=Q;quizIdx=0;showQuestion()},Q);await p.waitForTimeout(400);
good('練習題目',await look('#qText'));good('練習選項',await look('#qOpts'));ok('原文字不變',await p.evaluate(()=>document.getElementById('qText').textContent)===Q[0].q,await p.evaluate(()=>document.getElementById('qText').textContent));
ok('題目沒有被拆成好幾欄',await p.evaluate(()=>document.getElementById('qText').children.length<=1));
ok('題號沒有被改',/第 1 \/ 3 題/.test(await p.innerText('#qMeta')));
ok('四個選項都在畫面寬度內、不重疊',await p.evaluate(()=>{const r=[...document.querySelectorAll('#qOpts .opt')].map(b=>b.getBoundingClientRect());return r.every(x=>x.left>=0&&x.right<=innerWidth&&x.height>=44)}));
await shot('#quizPlay','quiz');
await p.click('#qOpts .opt:nth-child(3)');await p.waitForTimeout(500);good('解析',await look('#qFeedback'));await shot('#qText','explain');
await p.evaluate(()=>{quizIdx=1;showQuestion()});await p.waitForTimeout(300);const b=await look('#qText');ok('方框分數',b.frac===2&&!b.raw.length,b);
await p.evaluate(()=>{quizIdx=2;showQuestion()});await p.waitForTimeout(300);await shot('#quizPlay','divide');await clear();await p.click('#qQuit');await p.waitForTimeout(300);
await p.evaluate(()=>{renderWrongBook()});await p.waitForTimeout(400);const wb=await p.evaluate(()=>LS.wrong.length);ok('錯題本收進一題',wb>0,wb);if(wb){const id=await p.evaluate(()=>{const e=document.getElementById('wrongList');return e&&e.getClientRects().length});const r=await p.evaluate(()=>({f:document.querySelectorAll('#wrongList .mfrac').length,raw:/\d\/\d/.test([...document.querySelectorAll('#wrongList .wi-q')].map(e=>{const c=e.cloneNode(true);c.querySelectorAll('.mf-s').forEach(x=>x.remove());return c.textContent}).join())}));ok('錯題本',r.f>0&&!r.raw,{...r,id});}
ok('朗讀用字',await p.evaluate(()=>__fracSay('4又1/2 減 3/4，2027/1/11'))==='4又2分之1 減 4分之3，2027/1/11',await p.evaluate(()=>__fracSay('4又1/2 減 3/4，2027/1/11')));
// 低年級注音不衝突
await p.evaluate(()=>{const e=document.getElementById('qText');document.getElementById('quizPlay').classList.remove('hidden');quizGrade=2;e.textContent='一個披薩吃了1/4個，是3/4公尺嗎？'});await p.waitForTimeout(900);
ok('注音和分數並存',await p.evaluate(()=>{const e=document.getElementById('qText');return e.querySelectorAll('.mfrac').length===2&&e.querySelectorAll('.zy').length>4}),await p.evaluate(()=>[document.querySelectorAll('#qText .mfrac').length,document.querySelectorAll('#qText .zy').length]));await shot('#qText','zhuyin');
await p.evaluate(()=>{quizGrade=5;document.getElementById('quizPlay').classList.add('hidden')});
// 闖關
await p.evaluate(Q=>{const h=document.getElementById('chQ');h.textContent=Q[2].q},Q);await p.waitForTimeout(200);ok('闖關題目',await p.evaluate(()=>document.querySelectorAll('#chQ .mfrac').length)===2);
// 科目玩法：數線與披薩
for(const k of ['line','pizza']){let f=false;await p.evaluate(()=>document.querySelector('a[href="#types"],a[href="#typepark"]')?.click());
 const s=await p.evaluate(()=>!!document.querySelector('.sp-line,.sp-board'));}
// 學習單：多換幾次，全部單元
await p.evaluate(()=>{document.querySelector('.nav-in a[href="#worksheet"],a[href="#worksheet"]')?.click()});await p.waitForTimeout(700);await clear();
let raws=[],n=0;for(const g of [3,4,5,6]){await p.evaluate(g=>setWsGrade(g),g);const kinds=await p.evaluate(()=>[...document.querySelectorAll('#wsKinds .pill')].length);
 for(let i=0;i<8;i++){await p.evaluate(()=>{[...document.querySelectorAll('#worksheet .pill')].find(b=>/依單元出卷/.test(b.textContent))?.click();document.querySelectorAll('[data-u-unit]:not(.on)').forEach(()=>{});const u=document.querySelectorAll('[data-u-unit]:not(.on)');if(u.length)u[Math.floor(Math.random()*u.length)].click();document.getElementById('wsGen').click();if(!wsShowAns)document.getElementById('wsAnswers').click()});await p.waitForTimeout(120);const r=await look('#wsPreview');n+=r?r.frac:0;if(r)raws.push(...r.raw)}
 if(g===5){for(let i=0;i<20&&!(await p.evaluate(()=>document.querySelectorAll('#wsPreview .mfrac').length>6));i++)await p.evaluate(()=>{const u=document.querySelectorAll('[data-u-unit]:not(.on)');if(u.length)u[Math.floor(Math.random()*u.length)].click();if(!wsShowAns)document.getElementById('wsAnswers').click()});await p.waitForTimeout(300);await shot('#wsPreview','worksheet')}}
ok('學習單沒有斜線分數',n>0&&!raws.length,{n,raws:raws.slice(0,8)});
ok('沒有左右超出',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}catch(e){ok('流程中斷',false,e.stack.split('\n').slice(0,8).join(' '))}
// 全題庫：每一題的題目選項解析轉換後，不留可見斜線、原文不變
try{const r=await p.evaluate(async()=>{let n=0,left=[],diff=[];const box=document.createElement('div');box.className='qtext';box.style.display='block';for(let g=2;g<7;g++){await ensureBankGrade(g);for(const s in BANK[g])for(const b of BANK[g][s])for(const t of [b[0],...b[1],b[3]])if(/\d\/\d|□\/|\/□/.test(t)){n++;box.textContent=t;document.body.appendChild(box);__fracView(box);if(box.textContent!==t)diff.push(t);box.querySelectorAll('.mfrac').forEach(x=>x.remove());if(/\d\/\d/.test(box.textContent))left.push(t);box.remove()}}return{n,left:left.slice(0,8),diff:diff.slice(0,5)}});ok('全題庫分數都換好、原文不變',r.n>500&&!r.left.length&&!r.diff.length,r)}catch(e){ok('全題庫',false,e.message)}
await br.close();srv.close();console.log(bad.length?'沒過：'+bad.join('、'):'全部通過');process.exit(bad.length?1:0);
