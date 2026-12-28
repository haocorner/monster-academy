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
for (const [w, h] of [[390,844],[320,568],[1280,800]].filter(x => String(x[0]) === ONLY)) {
  console.log('== ', w); const p = await open(w, h); await signup(p, 4); await clear(p);
  await p.evaluate(() => __examReview.check()); ok('新同學剛加入不跳', await p.evaluate(() => document.getElementById('examPop').hidden));
  await seed(p, 4, w === 320 ? {} : { 數學:'康軒', 自然科學:'康軒', 社會:'康軒' }); await p.reload(); await p.waitForFunction(() => window.__entryReady);
  ok('回到首頁會跳出期末考提醒', await popup(p)); await p.waitForTimeout(300);
  const f = await fits(p); ok('提醒完整在畫面內、按鈕夠大', f.in && !f.small, f);
  console.log(await p.innerText('.exam-card')); await p.screenshot({ path: `shots/pop-${w}.png` });
  await p.click('#examLater'); await p.evaluate(() => __examReview.check()); ok('按等一下，今天不再跳', await p.evaluate(() => document.getElementById('examPop').hidden));
  await p.evaluate(() => { const n = JSON.parse(localStorage.getItem('ma-exam-note')); n.seen = '2026-1-1'; localStorage.setItem('ma-exam-note', JSON.stringify(n)); }); ok('隔天會再跳', await popup(p));
  await p.click('#examGo'); await p.waitForTimeout(1200);
  ok('點開始直接作答', await p.isVisible('#quizPlay') && /期末考複習/.test(await p.innerText('#qMeta')), await p.innerText('#qMeta'));
  ok('一輪 10 題', await p.evaluate(() => quizQs.length) === 10);
  await p.evaluate(() => { const k = quizQs.findIndex(q => q.__u.codes); const t = quizQs[0]; quizQs[0] = quizQs[k]; quizQs[k] = t; showQuestion(); }); await p.waitForTimeout(400);
  ok('數學題標出這學期的單元', w === 320 || /這學期的單元・/.test(await p.innerText('#quizPlay')), await p.evaluate(() => document.querySelector('#quizPlay .ver-tag').textContent)); await p.screenshot({ path: `shots/quiz-${w}.png` });
  const r = await play(p, true); ok('10 題做完看到結果', await p.isVisible('#quizResult') && r.n === 10, r.seen.join('｜'));
  ok('結果列出要加強的單元', await p.isVisible('.exam-sum') && /下一輪先加強/.test(await p.innerText('.exam-sum')) && /期末考複習：答對 9 \/ 10 題/.test(await p.innerText('#quizResult')));
  await clear(p); await p.waitForTimeout(600); await p.evaluate(() => { document.getElementById('quizResult').scrollIntoView({ block: 'start' }); scrollBy(0, -90); }); await p.waitForTimeout(300); await p.screenshot({ path: `shots/result-${w}.png` });
  ok('沒有左右超出', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('#quizAgain'); await p.waitForTimeout(1200); ok('再來一回合還是期末複習', /期末考複習/.test(await p.innerText('#qMeta')));
  await clear(p); await p.click('#qQuit'); await p.waitForTimeout(300); await p.click('.nav-in a[href="#top"]'); await p.waitForTimeout(400); await p.evaluate(() => __examReview.check()); ok('當天做完不再跳', await p.evaluate(() => document.getElementById('examPop').hidden));
  // 一般練習不受影響
  await p.click('.nav-in a[href="#quiz"]'); await p.click('#startQuiz'); await p.waitForTimeout(700); ok('一般練習沒有期末複習字樣', !/期末/.test(await p.innerText('#qMeta'))); await clear(p); await p.click('#qQuit'); await p.waitForTimeout(300);
  // 今日任務做到一半改做期末複習，不會誤發任務獎勵
  await p.evaluate(() => { localStorage.removeItem('ma-mission'); startTodayMission(); }); await p.waitForTimeout(900); ok('今日任務照常', await p.evaluate(() => !!todayMissionState()));
  await p.evaluate(() => __examReview.start()); await p.waitForTimeout(900); ok('改做期末複習後任務停止', await p.evaluate(() => !todayMissionState())); await play(p); ok('不會算成今日任務完成', await p.evaluate(() => !localStorage.getItem('ma-mission')));
  await clear(p);
  // 考前衝刺
  await p.evaluate(() => document.getElementById('sprint').scrollIntoView()); await p.waitForTimeout(900); await clear(p);
  ok('範圍卡列出課本單元', /好玩的電路|電路與電/.test(await p.innerText('#sprintScope')), (await p.innerText('#sprintScope')).replace(/\n+/g, ' ').slice(0, 400));
  await p.evaluate(() => { document.getElementById('sprintScopeTitle').scrollIntoView({ block: 'start' }); scrollBy(0, -90); }); await p.waitForTimeout(400); await p.screenshot({ path: `shots/scope-${w}.png` });
  ok('考前衝刺沒有左右超出', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('[data-scope-practice="自然"]'); await p.waitForTimeout(1200); ok('「練」照範圍出單科', await p.evaluate(() => quizQs.length === 10 && quizQs.every(q => q.subj === '自然' && q.__u))); await clear(p); await p.click('#qQuit'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById('sprint').scrollIntoView(); sprintSubject = '自然'; startExamMock(); }); await p.waitForTimeout(500);
  ok('自然模擬考只考這學期', await p.evaluate(() => { const s = new Set(__examReview.scope(4, '自然').flatMap(u => u.topics)); return contestRun.phases[0].questions.every(q => s.has((__qTopicOf(q.q) || {}).t)); }));
  await p.evaluate(() => backToSetup('sprint'));
  await p.evaluate(() => { localStorage.setItem('ma-exam-note', '{}'); document.querySelector('.nav-in a[href="#top"]').click(); }); ok('回首頁再跳', await popup(p)); await p.click('#examOff');
  ok('不再提醒：之後都不跳', await p.evaluate(() => { const n = JSON.parse(localStorage.getItem('ma-exam-note')); delete n.seen; localStorage.setItem('ma-exam-note', JSON.stringify(n)); __examReview.check(); return document.getElementById('examPop').hidden; }));
  await p.context().close();
}
if (ONLY === 'g1') { const p = await open(390, 844); await signup(p, 1); await seed(p, 1, {}); await p.reload(); await p.waitForFunction(() => window.__entryReady); ok('1 年級也會跳', await popup(p)); console.log(await p.innerText('.exam-card')); await p.screenshot({ path: 'shots/pop-g1.png' });
  await p.click('#examGo'); await p.waitForTimeout(1200); ok('1 年級一輪 8 題', await p.evaluate(() => quizQs.length) === 8); const r = await play(p); ok('1 年級做完', r.n === 8, r.seen.join('｜')); await p.context().close(); }
if (ONLY === 'date') for (const [at, want, term] of [['2026-12-27T10:00:00+08:00', false, '期末考'], ['2026-12-28T10:00:00+08:00', true, '期末考'], ['2027-01-13T10:00:00+08:00', true, '期末考'], ['2027-01-15T18:00:00+08:00', true, '期末考'], ['2027-01-16T10:00:00+08:00', false, '期中考'], ['2027-06-12T10:00:00+08:00', true, '期末考']]) {
  const p = await open(390, 844, at); await signup(p, 4); await seed(p, 4, {}); await p.reload(); await p.waitForFunction(() => window.__entryReady); const got = await popup(p, 14);
  const ex = await p.evaluate(() => [nextExam().type, daysUntil(nextExam().date), examWhen(nextExam()), __examReview.scope(4, '數學').map(u => u.name).join('、')]); ok(`${at.slice(0, 10)} ${want ? '會' : '不'}跳`, got === want && ex[0] === term, ex); if (got && at.startsWith('2027-01-13')) await p.screenshot({ path: 'shots/pop-week.png' });
  if (at.startsWith('2026-12-27')) { await p.evaluate(() => { LS.examOverride = { date: '2027-01-08', type: '期末考' }; renderSprint(); }); ok('家長設定 1/8 就照 1/8 提醒', await popup(p, 14), await p.innerText('.exam-top')); }
  await p.context().close(); }
} catch (e) { ok('流程中斷', false, e.stack.split('\n').slice(0, 14).join(' ')); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
