import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const T = { html:'text/html', js:'text/javascript', css:'text/css', webp:'image/webp', png:'image/png' };
let root = path.resolve('old');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(p).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r));
const url = `http://localhost:${srv.address().port}/`; const bad = [];
const ok = (n, p, i = '') => { console.log(p ? '✓' : '✗', n, typeof i === 'string' ? i : JSON.stringify(i)); if (!p) bad.push(n); };
const br = await chromium.launch();
async function page(ctx) { const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ok('沒有程式錯誤', false, e.message));
  await p.goto(url); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(800); return p; }
const newCtx = async (w=390) => { const c = await br.newContext({ viewport:{width:w,height:844}, locale:'zh-TW', timezoneId:'Asia/Taipei', reducedMotion:'reduce', serviceWorkers:'block' }); await c.route(u => !u.href.startsWith(url), r => r.abort()); return c; };
async function signup(p) { await p.click('#formalStart'); await p.waitForTimeout(900); await p.click('#gateGrades button:nth-child(3)'); await p.fill('#gateName','測試'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart'); await p.waitForTimeout(600); }
// 同一個孩子：數學連對 9 題後，英文 10 回合的難度分布；再英文答錯 3 題，看數學
const scene = p => p.evaluate(() => {
  const mk = (s, i) => ({ q: '測試' + s + i + Math.random(), opts: ['a','b'], ans: 0, ex: '', subj: s });
  const dist = s => { quizGrade = 3; quizSubject = s; const n = [0,0,0]; for (let k = 0; k < 20; k++) buildQuiz().forEach(q => { if (q.subj === s) n[q.diff - 1]++; }); const t = n[0]+n[1]+n[2]; return n.map(x => Math.round(x / t * 100)); };
  const o = { 一開始: { 數學: dist('數學'), 英文: dist('英文') } };
  for (let i = 0; i < 9; i++) recordAnswer(mk('數學', i), true, '測', 3);
  o.數學連對9題後 = { 數學: dist('數學'), 英文: dist('英文') };
  for (let i = 0; i < 3; i++) recordAnswer(mk('英文', i), false, '測', 3);
  o.英文再答錯3題後 = { 數學: dist('數學'), 英文: dist('英文') };
  LS.wrong = []; LS.review = []; quizSubject = '綜合'; return o; });
{ const c = await newCtx(); const p = await page(c); await signup(p); console.log('改版前 [易,中,難]%', JSON.stringify(await scene(p))); await c.close(); }
root = path.resolve('.');
{ const c = await newCtx(); const p = await page(c); await signup(p); const s = await scene(p); console.log('改版後 [易,中,難]%', JSON.stringify(s));
  ok('數學變難時英文不變', Math.abs(s.數學連對9題後.英文[2] - s.一開始.英文[2]) <= 12 && s.數學連對9題後.數學[2] > s.一開始.數學[2]);
  ok('英文答錯後數學不變簡單', Math.abs(s.英文再答錯3題後.數學[2] - s.數學連對9題後.數學[2]) <= 12 && s.英文再答錯3題後.英文[0] > 60);
  const re = await p.evaluate(() => { quizGrade = 3; startQuiz(); __adapt = {}; const mix = ['英文','數學','國語','數學','英文','數學','自然','數學'].map((s, i) => ({ q: 'x' + i, opts: ['a','b'], ans: 0, ex: '', subj: s, diff: [1,2,3][i % 3] }));
    quizQs = mix; quizIdx = 0; const before = mix.map(q => q.subj).join(); for (let i = 0; i < 3; i++) recordAnswer({ q: 'm' + i, opts: ['a','b'], ans: 0, subj: '數學' }, true, '測', 3);
    return { same: quizQs.map(q => q.subj).join() === before, eng: quizQs[4].q, math: quizQs.filter(q => q.subj === '數學').map(q => q.diff), n: quizQs.length, toast: document.querySelector('.toast,#toast')?.textContent }; });
  ok('同回合只重排數學，其他科留在原位', re.same && re.eng === 'x4' && re.math.join() === [...re.math].sort((a,b)=>b-a).join() && re.n === 8, re);
  const mis = await p.evaluate(async () => { const run = async lv => { LS.wrong = []; LS.review = []; __adapt = {}; ['數學','英文','國語','自然','社會'].forEach(s => __adapt['3' + s] = [s === '數學' ? lv : 4 - lv, 0]); const o = {};
      for (let k = 0; k < 30; k++) { startTodayMission(); await new Promise(r => setTimeout(r, 360)); quizQs.forEach(q => { const a = q.subj === '數學' ? '數學' : '其他科'; (o[a] = o[a] || []).push(q.diff); }); if (new Set(quizQs.map(q => q.q)).size !== quizQs.length) o.dup = 1; o.len = quizQs.length; }
      const av = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2); return { 數學: av(o.數學), 其他科: av(o.其他科), dup: !!o.dup, len: o.len, goal: goalTarget() }; };
    return { hi: await run(3), lo: await run(1) }; });
  ok('今日任務照各科難度挑題、題數不變、不重複', mis.hi.數學 > mis.lo.數學 + 1 && mis.hi.其他科 < mis.lo.其他科 - .8 && !mis.hi.dup && mis.hi.len === mis.hi.goal, mis);
  await p.evaluate(() => { __adapt = {}; adaptLoad({ '3數學': [3, 1], '3英文': [1, 0] }); adaptSave(); saveProgressNow(); });
  const code = await p.evaluate(() => encodeProgress());
  await p.reload(); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(500);
  ok('重新整理後各科難度還在', await p.evaluate(() => [adaptLv(3,'數學'), adaptLv(3,'英文'), adaptLv(3,'國語')].join()) === '3,1,2');
  const c2 = await newCtx(); const p2 = await page(c2); await p2.evaluate(x => restoreProgress(x), code);
  ok('進度碼帶到另一台裝置', await p2.evaluate(() => [adaptLv(3,'數學'), adaptLv(3,'英文')].join() + localStorage.getItem('ma-adapt')) === '3,1{"v":2,"m":{"3數學":[3,1],"3英文":[1,0]}}'); await c2.close();
  // 題型樂園
  const ty = await p.evaluate(() => { typeStep = {}; const o = []; typeQ = { kind:'listen', q:'a', opts:['a','b'], ans:0, ex:'', prompt:'', speak:'a', lang:'en-US', subj:'英文' }; typeAnswered = false; renderTypeQuestion(); o.push(!!document.querySelector('.adapt-line')); finishTypeAnswer(true,'a','a'); o.push(typeStepOf(currentGrade));
    typeQ = { kind:'fill', q:'1+1', answerText:'2', inputLabel:'', opts:['2','3'], ans:0, ex:'', prompt:'', subj:'數學' }; typeAnswered = false; renderTypeQuestion(); o.push(document.querySelector('.adapt-line').textContent); finishTypeAnswer(true,'2','2'); o.push(typeStepOf(currentGrade)); return o; });
  ok('題型樂園：英文不影響數學階梯', ty[0] === false && ty[1] === 2 && ty[3] === 3, ty);
  await c.close(); }
// 舊存檔升級
{ root = path.resolve('old'); const c = await newCtx(); const p = await page(c); await signup(p);
  await p.evaluate(() => { const mk = i => ({ q:'q'+i, opts:['a','b'], ans:0, ex:'', subj:'數學' }); for (let i = 0; i < 3; i++) recordAnswer(mk(i), true, '測', 3); recordAnswer(mk(9), false, '測', 3); for (let i = 20; i < 23; i++) recordAnswer(mk(i), true, '測', 3); award(500, 30, 5, ''); saveProgressNow(); });
  const old = await p.evaluate(() => ({ xp: petState.xp, wrong: LS.wrong.length, stats: JSON.stringify(LS.stats), ad: localStorage.getItem('ma-adapt'), code: encodeProgress() })); await p.close();
  root = path.resolve('.'); const n = await page(c);
  const now = await n.evaluate(() => ({ xp: petState.xp, wrong: LS.wrong.length, stats: JSON.stringify(LS.stats), lv: ['國語','數學','英文','自然','社會'].map(s => adaptLv(3, s)).join(), g4: adaptLv(4,'數學') }));
  ok('舊存檔直接打開新版：進度都在，難度接續', now.xp === old.xp && now.wrong === old.wrong && now.stats === old.stats && now.lv === '3,3,3,3,3' && now.g4 === 2, { ad: old.ad, ...now });
  const c3 = await newCtx(); const p3 = await page(c3); await p3.evaluate(x => restoreProgress(x), old.code);
  ok('舊進度碼貼到新版可以還原', await p3.evaluate(() => petState.xp) === old.xp && await p3.evaluate(() => adaptLv(3,'數學')) === 2); await c3.close(); await c.close(); }
for (const w of [320, 390, 1280]) { const c = await newCtx(w); const p = await page(c); await signup(p); await p.evaluate(() => document.querySelector('.nav-in a[href="#quiz"]').click()); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const v = [...document.querySelectorAll('.diff-line')].filter(e => e.getClientRects().length); return { over: document.documentElement.scrollWidth - innerWidth, line: v.map(e => [e.textContent.slice(-24), e.scrollWidth - e.clientWidth]) }; });
  ok(`${w}px 難度說明沒有超出畫面`, r.over <= 0 && r.line.every(x => x[1] <= 1), r); await c.close(); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
