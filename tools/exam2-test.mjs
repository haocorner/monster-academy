import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const T = { html:'text/html', js:'text/javascript', css:'text/css', webp:'image/webp', png:'image/png' }, root = process.cwd();
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(p).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r));
const url = `http://localhost:${srv.address().port}/`; const bad = [];
const ok = (n, p, i = '') => { console.log(p ? '✓' : '✗', n, typeof i === 'string' ? i : JSON.stringify(i)); if (!p) bad.push(n); };
fs.mkdirSync('shots', { recursive: true });
const br = await chromium.launch();
async function open(w, h, at) { const c = await br.newContext({ viewport:{width:w,height:h}, deviceScaleFactor: 2, locale:'zh-TW', timezoneId:'Asia/Taipei', reducedMotion:'reduce', serviceWorkers:'block' });
  await c.route(u => !u.href.startsWith(url), r => r.abort()); const p = await c.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => ok('沒有程式錯誤', false, e.message));
  if (at) await p.clock.setFixedTime(new Date(at));
  await p.goto(url); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(600); return p; }
async function signup(p, g) { await p.click('#formalStart'); await p.waitForTimeout(900); await p.click(`#gateGrades button:nth-child(${g})`); await p.fill('#gateName','小樂'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart'); await p.waitForTimeout(1500); }
const ONLY = process.argv[2] || '';
const clear = p => p.evaluate(() => { [...document.querySelectorAll('button')].filter(b => /^太棒了/.test(b.textContent.trim()) && b.getClientRects().length).forEach(b => b.click()); for (const id of ['levelupOk','rewardModalOk','a2hsOk','cloudGuideSkip','letterNoteLater']) { const e = document.getElementById(id); if (e && e.getClientRects().length) e.click(); } const sp = document.querySelector('#streakPop:not(.hidden) button'); if (sp) sp.click(); });
const seed = (p, g, v) => p.evaluate(async ([g, v]) => { await ensureBankGrade(g); Object.assign(profile.versions, v); const d = Date.now() - 3 * 864e5;
  const pick = (s, t, n) => BANK[g][s].filter(b => b[5] === t).slice(0, n).map(b => ({ q: b[0], opts: b[1], ans: b[2], ex: b[3], subj: s, grade: g, misses: 2, last: d }));
  LS.wrong = g > 2 ? pick('自然', 4, 3).concat(pick('社會', 11, 1)) : pick('生活', 5, 2);
  LS.days[dayKeyOf(new Date(d))] = 12; window.__letters.list().forEach(l => l.read = Date.now()); saveProgressNow(); }, [g, v]);
const popup = async (p, n = 30) => { for (let i = 0; i < n; i++) { if (await p.evaluate(() => { const e = document.getElementById('examPop'); return e && !e.hidden; })) return true; await clear(p); await p.waitForTimeout(400); } return false; };
const fits = p => p.evaluate(() => { const c = document.querySelector('.exam-card'), r = c.getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, scroll: c.scrollHeight - c.clientHeight, small: [...c.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height < 44).length }; });
async function play(p, wrongFirst) { let n = 0; const seen = [];
  for (let i = 0; i < 60; i++) { if (await p.isVisible('#quizResult')) break; const st = await p.evaluate(() => ({ i: quizIdx, a: quizAnswered, ans: quizQs[quizIdx] && quizQs[quizIdx].ans, s: quizQs[quizIdx].subj + '：' + quizQs[quizIdx].unit }));
    if (!st.a) { seen.push(st.s); const k = i === 0 && wrongFirst ? (st.ans ? 0 : 1) : st.ans; await p.evaluate(k => document.querySelectorAll('#qOpts .opt')[k].click(), k); n++; if (k !== st.ans) await p.evaluate(() => document.getElementById('qNext').click()); }
    await p.waitForTimeout(500); await clear(p); } return { n, seen }; }
try {
const [W, H] = { 390:[390,844], 320:[320,568], 1280:[1280,800] }[ONLY], w = W;
const shot = async (n, sel) => { if (sel) await p.evaluate(s => { document.querySelector(s).scrollIntoView({ block: 'start' }); scrollBy(0, -90); }, sel); await p.waitForTimeout(450); await clear(p); await p.screenshot({ path: `shots/${n}-${w}.png` }); };
const wide = async n => ok(n + '沒有左右超出', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const p = await open(W, H, '2026-12-28T19:00:00+08:00'); await signup(p, 4); await clear(p);
// 固定時間下計時器照走，但日期停在 12/28
await seed(p, 4, w === 320 ? {} : { 數學:'康軒', 自然科學:'康軒', 社會:'康軒', 英語:'康軒' }); await p.reload(); await p.waitForFunction(() => window.__entryReady);
ok('首頁跳出提醒', await popup(p)); const a = (await p.innerText('.exam-list')).replace(/\n+/g, ' '); console.log(await p.innerText('.exam-card'));
const f = await fits(p); ok('提醒在畫面內、按鈕夠大', f.in && !f.small, f); await p.waitForTimeout(300); await p.screenshot({ path: `shots/pop-${w}.png` }); await p.click('#examLater');
const go = async () => { await p.evaluate(() => { document.getElementById('sprint').scrollIntoView(); const b = document.querySelector('[data-fold="sprint"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }); await p.waitForTimeout(900); await clear(p); };
await go(); const b = (await p.innerText('.ep-today ul')).replace(/\n+/g, ' '); ok('考前衝刺和提醒的今天單元一樣', a === b, [a, b]);
await shot('plan', '#sprintPlan'); await wide('計畫');
const plan1 = await p.evaluate(() => { const box = document.getElementById('sprintPlan').getBoundingClientRect(); return { h: Math.round(box.height), small: [...document.querySelectorAll('#sprintPlan button,#sprintPlan summary')].filter(x => x.getBoundingClientRect().height < 44).length }; }); ok('計畫高度與按鈕', plan1.small === 0 && plan1.h < (w < 400 ? 760 : 560), plan1);
await p.click('#sprintPlan summary'); await p.waitForTimeout(300); ok('展開看到每一天', await p.locator('.ep-days li').count() === 14); await shot('days', '#sprintPlan details'); await wide('展開'); await p.click('#sprintPlan summary');
await p.click('#planGo'); await p.waitForTimeout(1200); ok('開始今天的複習', /期末考複習/.test(await p.innerText('#qMeta')) && await p.evaluate(() => quizQs.length) === 10);
const r = await play(p, true); ok('做完 10 題', r.n === 10 && await p.isVisible('#quizResult'), r.seen); ok('結果說今天完成', /今天的複習完成了！已經完成 1 天/.test(await p.innerText('.exam-sum'))); await clear(p); await shot('done', '#quizResult'); await wide('結果');
await go(); ok('計畫打勾', /今天完成了/.test(await p.innerText('.ep-today')) && await p.locator('.ep-strip .done').count() === 1); await shot('plandone', '#sprintPlan');
// 重新開頁、隔一天沒練、再隔天
await p.clock.setFixedTime(new Date('2026-12-30T19:00:00+08:00')); await p.reload(); await p.waitForFunction(() => window.__entryReady); await popup(p, 20); if (await p.isVisible('#examLater')) await p.click('#examLater'); await go();
ok('重開後紀錄還在、漏一天', await p.locator('.ep-strip .done').count() === 1 && await p.locator('.ep-strip .miss').count() === 1, await p.innerText('.ep-strip')); await shot('miss', '#sprintPlan');
// 模擬考
for (const s of ['數學', '自然', '國語']) { await p.evaluate(s => { sprintSubject = s; renderSprint(); }, s); await p.click('#sprintMockStart'); await p.waitForTimeout(700); await clear(p);
  ok(s + '開始考', await p.isVisible('#contestQ')); await wide(s + '考卷'); if (s === '數學') { const k = await p.evaluate(() => contestRun.phases[0].questions.findIndex(q => q.kind === 'fill')); ok('有填答題', k >= 0); await p.evaluate(k => { contestRun.idx = k; showContestQuestion(); }, k); await shot('mock', '#contestPlay'); }
  await p.evaluate(() => { const q = contestRun.phases[0].questions, bad = q[0].unit; q.forEach((x, i) => { if (x.unit !== bad) contestRun.answers['0-' + i] = x.kind === 'choice' ? x.ans : x.answerText; }); submitPhase(true); }); await p.waitForTimeout(900); await clear(p);
  const t = await p.innerText('#contestResult'); ok(s + '成績單列弱單元', /最需要加強/.test(t) && await p.isVisible('#contestWeak'), t.slice(0, 500)); await wide(s + '成績單'); if (s !== '自然') await shot('score-' + (s === '數學' ? 'math' : 'zh'), '#contestResult h4:nth-of-type(2)'); await p.evaluate(() => document.getElementById('contestWeak').scrollIntoView({ block: 'center' })); if (s === '數學') await shot('weakbtn');
  await p.click('#contestWeak'); await p.waitForTimeout(1300); const q = await p.evaluate(() => quizQs.map(q => [q.subj, q.unit])); ok(s + '一按就練', await p.isVisible('#quizPlay') && q.length === 10 && q.every(x => x[0] === s) && new Set(q.map(x => x[1])).size === 1, q); if (s === '數學') await shot('weakround', '#quizPlay');
  await clear(p); await p.click('#qQuit'); await p.waitForTimeout(300); await go(); if (await p.isVisible('#contestBack')) { await p.click('#contestBack'); await p.waitForTimeout(700); } }
ok('考完還能看到計畫', await p.isVisible('.ep-today'));
// 家長改日期
await p.evaluate(() => { LS.examOverride = { date: '2027-01-01', type: '期末考' }; renderSprint(); }); ok('家長日期優先', await p.locator('.ep-strip .exam').count() === 1 && /1\/1/.test(await p.innerText('.ep-strip .exam')), await p.innerText('.ep-strip')); await shot('close', '#sprintPlan');
const code = await p.evaluate(() => encodeProgress()); const keep = await p.evaluate(c => { localStorage.removeItem('ma-exam-note'); restoreProgress(c); return Object.keys(JSON.parse(localStorage.getItem('ma-exam-note')).did.d).length; }, code); ok('進度碼還原後完成紀錄還在', keep === 1);
await p.context().close();
} catch (e) { ok('流程中斷', false, e.stack.split('\n').slice(0, 14).join(' ')); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
