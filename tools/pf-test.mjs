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
try { for (const [g, v] of [[4, { 數學:'康軒', 自然科學:'康軒', 社會:'康軒' }], [2, {}], [5, {}]]) {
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
  for (const s of g < 3 ? ['數學', '生活', '國語'] : ['數學', '自然', '社會', '英文', '綜合']) {
    await p.click('.nav-in a[href="#quiz"]'); await p.evaluate(s => { document.getElementById('quizResult').classList.add('hidden'); document.getElementById('quizPlay').classList.add('hidden'); document.getElementById('quizSetup').classList.remove('hidden'); quizSubject = s; setQuizGrade(quizGrade); }, s); const t0 = Date.now(); await p.click('#startQuiz'); const ms = Date.now() - t0; await p.waitForTimeout(400); await clear(p);
    const n = await p.evaluate(`${SUM}(quizQs,${g})`); ok(`${t} 練習 ${s} 沒有還沒教的`, !n.later, JSON.stringify(n) + ' ' + ms + 'ms');
    if (s === '數學' || s === '自然') { await p.waitForTimeout(300); await p.screenshot({ path: `shots/quiz-${t}-${s}-${W}.png` }); }
    let k = 0; for (let i = 0; i < 60 && !(await p.isVisible('#quizResult')); i++) { const a = await p.evaluate(() => { if (quizAnswered) return 0; document.querySelectorAll('#qOpts .opt')[quizQs[quizIdx].ans].click(); return 1; }); k += a; await p.waitForTimeout(500); await clear(p); }
    ok(`${t} 練習 ${s} 可以做完`, await p.isVisible('#quizResult'), String(k)); }
  const st = await p.evaluate(`(function(){chSubject='綜合';chGrade=${g};startStage(1);var a=${SUM}(ch.qs,${g});startDaily();var b=${SUM}(ch.qs,${g});clearInterval(ch.timer);return [a,b]})()`); ok(`${t} 闖關、加分回合沒有還沒教的`, st.every(x => !x.later), st);
  const d = await p.evaluate(`(function(){startDaily();var a=ch.qs.map(function(q){return q.q}).join();startDaily();return a===ch.qs.map(function(q){return q.q}).join()})()`); ok(`${t} 加分回合同一天題目一樣`, d);
  if (g === 4) { await p.evaluate(() => { resetChallengePlay(); }); await p.evaluate(() => { renderVersionSummary(); document.getElementById('versionSummary').scrollIntoView({ block:'center' }); }); await p.waitForTimeout(800); await clear(p);
    console.log((await p.evaluate(() => document.getElementById('versionSummary').innerText)).slice(0, 600)); if (await p.isVisible('#versionSummary')) await p.locator('#versionSummary').screenshot({ path: `shots/version-${W}.png` }); }
  ok(`${t} 沒有左右超出`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await c.close(); }
} catch (e) { ok('流程中斷', false, e.stack.split('\n').slice(0, 10).join(' ')); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
