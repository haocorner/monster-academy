import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const T = { html:'text/html', js:'text/javascript', css:'text/css', webp:'image/webp', png:'image/png' }, root = process.cwd();
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(p).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r));
const url = `http://localhost:${srv.address().port}/`, bad = [], W = +process.argv[2], H = { 390:844, 320:568, 1280:800 }[W];
const ok = (n, p, i = '') => { console.log(p ? '✓' : '✗', n, typeof i === 'string' ? i : JSON.stringify(i)); if (!p) bad.push(n); };
fs.mkdirSync('shots', { recursive: true });
const br = await chromium.launch();
const clear = p => p.evaluate(() => { const x = document.getElementById('examLater'), e = document.getElementById('examPop'); if (e && !e.hidden && x) x.click(); [...document.querySelectorAll('button')].filter(b => /^太棒了/.test(b.textContent.trim()) && b.getClientRects().length).forEach(b => b.click()); for (const id of ['levelupOk','rewardModalOk','a2hsOk','cloudGuideSkip','letterNoteLater']) { const e = document.getElementById(id); if (e && e.getClientRects().length) e.click(); } const sp = document.querySelector('#streakPop:not(.hidden) button'); if (sp) sp.click(); });
const SUM = `(function(qs,g){var o={cur:0,done:0,extra:0,later:0,none:0};qs.forEach(function(q){o[q.fromUnit?'cur':__progressClass(q,g)||'none']++});return o})`;
try { for (const [g, v] of [[4, { 數學:'康軒', 自然科學:'康軒', 社會:'康軒', 英語:'康軒' }], [2, {}], [5, { 英語:'翰林' }], [3, {}], [6, { 英語:'何嘉仁' }]]) {
  const c = await br.newContext({ viewport:{width:W,height:H}, deviceScaleFactor: 2, locale:'zh-TW', timezoneId:'Asia/Taipei', reducedMotion:'reduce', serviceWorkers:'block' });
  await c.route(u => !u.href.startsWith(url), r => r.abort()); const p = await c.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => ok('沒有程式錯誤', false, e.message)); await p.clock.setFixedTime(new Date('2026-12-28T10:00:00+08:00')); await p.clock.resume?.();
  await p.goto(url); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(600);
  await p.click('#formalStart'); await p.waitForTimeout(900); await p.click(`#gateGrades button:nth-child(${g})`); await p.fill('#gateName','小樂'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart'); await p.waitForTimeout(1500); await clear(p);
  await p.evaluate(async ([g, v]) => { await ensureBankGrade(g); Object.assign(profile.versions, v); window.__letters.list().forEach(l => l.read = Date.now()); saveProgressNow(); }, [g, v]);
  const t = `g${g}`;
  await p.evaluate(() => startTodayMission()); await p.waitForTimeout(1500); await clear(p);
  const m = await p.evaluate(`${SUM}(quizQs,${g})`); ok(`${t} 今日任務沒有還沒教的`, !m.later && m.cur > 0, m);
  await p.evaluate(g => { const k = quizQs.findIndex(q => q.subj !== '數學' && __progressClass(q, g) === 'cur'); if (k > 0) { const a = quizQs[0]; quizQs[0] = quizQs[k]; quizQs[k] = a; showQuestion(); } }, g); await p.waitForTimeout(700); await clear(p); await p.waitForTimeout(400); await p.screenshot({ path: `shots/mission-${t}-${W}.png` });
  console.log(await p.evaluate(g => quizQs.map(q => (q.fromUnit ? 'cur' : __progressClass(q, g) || '-') + ' ' + q.subj + ' ' + q.q.slice(0, 40)).join('\n'), g));
  await p.click('#qQuit'); await p.waitForTimeout(400); await clear(p);
  for (const s of g < 3 ? ['英文', '生活'] : ['英文', '數學', '綜合']) {
    await p.click('.nav-in a[href="#quiz"]'); await p.evaluate(s => { document.getElementById('quizResult').classList.add('hidden'); document.getElementById('quizPlay').classList.add('hidden'); document.getElementById('quizSetup').classList.remove('hidden'); quizSubject = s; setQuizGrade(quizGrade); }, s); const t0 = Date.now(); await p.click('#startQuiz'); const ms = Date.now() - t0; await p.waitForTimeout(400); await clear(p);
    const n = await p.evaluate(`${SUM}(quizQs,${g})`); ok(`${t} 練習 ${s} 沒有還沒教的`, !n.later, JSON.stringify(n) + ' ' + ms + 'ms');
    if (s === '英文') { await p.evaluate(g => { const k = quizQs.findIndex(q => __progressClass(q, g) === 'cur'); if (k > 0) { const a = quizQs[0]; quizQs[0] = quizQs[k]; quizQs[k] = a; showQuestion(); } console.log(quizQs.length); }, g); console.log(await p.evaluate(g => quizQs.map(q => (__progressClass(q, g) || '-') + ' ' + unitTagText(q) + ' ' + q.q.slice(0, 50)).join('\n'), g)); await p.waitForTimeout(300); await p.screenshot({ path: `shots/quiz-${t}-${s}-${W}.png` }); }
    let k = 0; for (let i = 0; i < 60 && !(await p.isVisible('#quizResult')); i++) { const a = await p.evaluate(() => { if (quizAnswered) return 0; document.querySelectorAll('#qOpts .opt')[quizQs[quizIdx].ans].click(); return 1; }); k += a; await p.waitForTimeout(500); await clear(p); }
    ok(`${t} 練習 ${s} 可以做完`, await p.isVisible('#quizResult'), String(k)); }
  const st = await p.evaluate(`(function(){chSubject='綜合';chGrade=${g};startStage(1);var a=${SUM}(ch.qs,${g});startDaily();var b=${SUM}(ch.qs,${g});clearInterval(ch.timer);return [a,b]})()`); ok(`${t} 闖關、加分回合沒有還沒教的`, st.every(x => !x.later), st);
  const d = await p.evaluate(`(function(){startDaily();var a=ch.qs.map(function(q){return q.q}).join();startDaily();return a===ch.qs.map(function(q){return q.q}).join()})()`); ok(`${t} 加分回合同一天題目一樣`, d);
  if (g >= 3) { const ex = await p.evaluate(() => { resetChallengePlay(); const s = __examReview.scope(profile.grade, '英文').map(u => u.name); __examReview.start('英文'); return s; }); await p.waitForTimeout(900); await clear(p); const n = await p.evaluate(`${SUM}(quizQs,${g})`); ok(`${t} 期末複習英文`, ex.length > 1 && !n.later && n.cur + n.done >= 8, JSON.stringify([ex, n]));
    await p.click('#qQuit').catch(() => {}); await clear(p); }
  if (g === 4 || g === 5) { await p.evaluate(g => { const S = g === 4 ? ['自然', '數學'] : ['數學', '英文'], pick = (s, re) => { const b = BANK[g][s].find(q => re.test(q[0])); return { q: b[0], opts: b[1].slice(), ans: b[2], ex: b[3], subj: s, diff: b[4] }; };
      window.__t = g === 4 ? [pick('數學', /^3\/4 的分子和分母都乘以 2/), pick('自然', /^把粗細不同的透明細管/), pick('數學', /□\/12/)] : [pick('數學', /^要算有蓋木盒/), pick('英文', /^My foot ___/)]; }, g);
    for (let i = 0; i < (g === 4 ? 3 : 2); i++) { await p.click('.nav-in a[href="#quiz"]'); await p.evaluate(i => { document.getElementById('quizSetup').classList.add('hidden'); document.getElementById('quizResult').classList.add('hidden'); document.getElementById('quizPlay').classList.remove('hidden'); quizQs = [__t[i], __t[0]]; quizIdx = 0; quizScore = 0; quizWrong = []; showQuestion(); }, i); await p.waitForTimeout(500); await clear(p);
      await p.evaluate(() => document.querySelectorAll('#qOpts .opt')[(quizQs[0].ans + 1) % 4].click()); await p.waitForTimeout(700); await clear(p); { const tip = await p.evaluate(() => (document.querySelector('#qFeedback .concept-mini') || {}).textContent || ''), want = g === 4 ? [/等值分數/, /毛細現象/, /等值分數/][i] : [/容積/, /訂正小步驟|這題考的是/][i]; ok(`${t} 提示卡 ${i}`, want.test(tip), tip); } await p.screenshot({ path: `shots/new-${t}-${i}-${W}.png`, fullPage: false }); }
    await p.click('#qQuit').catch(() => {}); await clear(p); }
  if (g === 4) { await p.evaluate(() => { renderVersionSummary(); document.getElementById('versionSummary').scrollIntoView({ block:'center' }); }); await p.waitForTimeout(800); await clear(p);
    console.log((await p.evaluate(() => document.getElementById('versionSummary').innerText)).slice(0, 600)); if (await p.isVisible('#versionSummary')) { await p.evaluate(() => { const d = [...document.querySelectorAll('#suProgress details')][0]; if (d) d.open = true; }); await p.locator('#versionSummary').screenshot({ path: `shots/version-${W}.png` }); } }
  ok(`${t} 沒有左右超出`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await c.close(); }
} catch (e) { ok('流程中斷', false, e.stack.split('\n').slice(0, 10).join(' ')); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
