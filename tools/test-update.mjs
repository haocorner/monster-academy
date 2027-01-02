// 自動換新版測試（37 號檔＋sw.js）：node tools/test-update.mjs [webkit] [--only=作答中]，需先安裝 playwright。
// 本機伺服器假裝出新版（換掉 index.html 的版號），不連外、不動正式站。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const engine = process.argv.includes('webkit') ? 'webkit' : 'chromium', ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);

const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
const root = process.cwd();
const src = fs.readFileSync('index.html', 'utf8'), A = src.match(/name="ma-version" content="([^"]+)"/)[1], B = src.match(/01-question-bank\.js\?v=([^"]+)"/)[1];
// net：ver 新版號、down 斷線、slow 首頁延遲毫秒、broken 這個檔案壞掉、half 只有 meta 是新的（換了也還是舊程式）
let net = {};
const html = () => !net.ver ? src : net.half ? src.replace(`content="${A}"`, `content="${net.ver}"`) : src.split(A).join(net.ver).split(`?v=${B}`).join('?v=b' + net.ver);
const server = http.createServer((q, r) => {
  if (net.down) return q.socket.destroy();
  const pathname = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (pathname === '/' || pathname === '/index.html') return setTimeout(() => { r.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-cache' }); r.end(html()); }, net.slow || 0);
  const p = path.join(root, pathname);
  if (net.broken && pathname.endsWith(net.broken)) { r.writeHead(503); return r.end(); }
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(p).pipe(r);
}).listen(0);
await new Promise(r => server.once('listening', r));
const url = `http://localhost:${server.address().port}/`;
let pass = 0; const bad = [];
const ok = (n, c, i = '') => { console.log(c ? '✓' : '✗', n, c ? '' : i); c ? pass++ : bad.push(n); };
const browser = await pw[engine].launch();

const KEY = 'monster-academy-progress-v1';
const ver = p => p.evaluate(() => document.querySelector('meta[name="ma-version"]').content).catch(() => '');
const st = p => p.evaluate(() => ({ open: [...document.querySelectorAll('[aria-modal="true"],[role="dialog"],[role="alertdialog"],#petPanel,#letterNote.show,#maSplash')].filter(d => d.getClientRects().length).map(d => d.id || d.className).join(), ...__update.state(), busy: __update.busy(), calm: __update.calm() }));
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f().catch(() => false)) return true; await new Promise(r => setTimeout(r, 200)); } return false; };
const quiet = p => p.evaluate(() => { for (const id of ['levelupOk', 'rewardModalOk', 'a2hsOk', 'cloudGuideSkip', 'letterNoteLater', 'examLater']) { const e = document.getElementById(id); if (e && e.getClientRects().length) e.click(); } });
// 離開 min 分鐘再切回來：沒有重新載入，就是 iPhone 主畫面圖示叫回舊畫面的情況
const away = (p, min) => p.evaluate(min => {
  const set = h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
  set(true); const now = Date.now; window.__skip = (window.__skip || 0) + min * 60000;
  if (!window.__realNow) { window.__realNow = now; Date.now = () => window.__realNow.call(Date) + window.__skip; }
  set(false);
}, min);
const brief = p => p.evaluate(() => { const s = []; const d = decodeProgress(localStorage.getItem('monster-academy-progress-v1')); for (const k of ['profile', 'petState', 'stageProgress', 'dailyDone', 'learn', 'adapt', 'signin', 'flash', 'letters']) s.push(k + JSON.stringify(d[k])); return s.join('\n'); });

async function open(w = 390, h = 844) {
  net = {};
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, locale: 'zh-TW', timezoneId: 'Asia/Taipei', reducedMotion: 'reduce' });
  await ctx.route(u => !u.href.startsWith(url), r => r.abort()); // 不連外
  await ctx.addInitScript(() => { const d = new Date(); localStorage.setItem('ma-exam-note', JSON.stringify({ seen: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() })); });
  const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.loads = 0; p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('load', () => p.loads++);
  p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto(url); await p.waitForFunction(() => window.__entryReady);
  await p.click('#formalStart'); await p.waitForTimeout(800);
  await p.click('#gateGrades button:nth-child(3)'); await p.fill('#gateName', '測試'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart');
  await p.waitForTimeout(2500); await quiet(p); await p.waitForTimeout(300); await quiet(p);
  await p.evaluate(() => { petState.xp = 345; petState.coins = 67; renderPet(); LS.days[dayKeyOf(new Date())] = 1; recordAnswer({ q: '測試題', opts: ['a', 'b'], ans: 0, subj: '國語' }, false, '練習'); __showPage('home'); saveProgressNow(); });
  // 等離線快取和自己年級的題庫都存好
  await p.waitForFunction(async () => { if (!navigator.serviceWorker.controller) return false; const c = await caches.open('ma-cache-v5'), k = await c.keys(); return k.length > 90 && k.some(x => x.url.includes('bank-g3')); }, null, { timeout: 40000 });
  p.xp = await p.evaluate(() => petState.xp); // 開頁的小獎勵可能會加一點，以這裡為準
  p.loads = 0;
  return { p, ctx };
}
async function part(name, f, ...size) {
  if (ONLY && !ONLY.split(',').includes(name)) return;
  const { p, ctx } = await open(...size);
  try { await f(p, ctx); } catch (e) { ok(name + ' 流程中斷', false, e.message.split('\n').slice(0, 3).join(' ')); }
  ok(name + ' 沒有程式錯誤', !p.errs.length, p.errs.join(' | '));
  await ctx.close();
}

for (const [w, h] of [[390, 844], [1280, 800]]) await part(`寬 ${w}`, async p => {
  const T = `寬 ${w}：`;
  ok(T + '首頁沒事時不算忙', !(await st(p)).busy);
  const before = await brief(p);
  net.ver = 'anew1'; await away(p, 1);
  ok(T + '在首頁切回來，自動換成新版', await until(async () => await ver(p) === 'anew1', 30000), JSON.stringify(await st(p).catch(() => 0)));
  await p.waitForFunction(() => window.__entryReady); 
  ok(T + '換完說一聲', await until(() => p.evaluate(() => document.body.innerText.includes('已經換成最新版')), 6000));
  const after = await brief(p), diff = before.split('\n').map((x, i) => x === after.split('\n')[i] ? '' : x.slice(0, 600) + ' → ' + after.split('\n')[i].slice(0, 600)).filter(Boolean);
  ok(T + '換版前後進度一樣', !diff.length && p.xp >= 345 && await p.evaluate(() => petState.xp) === p.xp, `${p.xp} → ${await p.evaluate(() => petState.xp)} ${diff.join(' ; ')}`);
  await p.waitForTimeout(4000); ok(T + '只重新載入一次', p.loads === 1, p.loads);
  const caches_ = await p.evaluate(async () => { const c = await caches.open('ma-cache-v5'), k = (await c.keys()).map(x => x.url); return { bank: k.filter(x => x.includes('bank-g')), old: k.filter(x => /\?v=/.test(x) && !/new1/.test(x)).length, next: await caches.has('ma-next') }; });
  ok(T + '自己年級題庫也換成新版，舊檔清乾淨', caches_.bank.length === 1 && caches_.bank[0].includes('banew1') && !caches_.old && !caches_.next, JSON.stringify(caches_));
  net.down = true; await p.reload(); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(1500);
  ok(T + '換版後斷網，打開還是新版', await ver(p) === 'anew1');
  ok(T + '換版後斷網，練習照常出題', await p.evaluate(async () => { await ensureBankGrade(3); __showPage('quiz'); startQuiz(); return quizQs.length > 0 && document.querySelectorAll('#qOpts .opt').length > 1; }));
}, w, h);

await part('作答中', async p => {
  // 每一種玩法：離開 30 分鐘再回來（最容易被換掉的時候）也不可以重新載入
  const modes = {
    '練習': [() => { __showPage('quiz'); startQuiz(); }, () => { document.getElementById('qQuit').click(); }],
    '今日任務': [() => startTodayMission(), () => document.getElementById('qQuit').click()],
    '闖關': [() => { __showPage('challenge'); chMode = 'stage'; renderChallengeSetup(); startStage(1); }, () => document.getElementById('chQuit').click()],
    '速算': [() => { __showPage('challenge'); startSpeed(); }, () => endSpeed()],
    '競賽模擬': [() => { __showPage('challenge'); startContest('excellence'); }, () => { clearInterval(contestTimerInt); window.__timedPlaying = false; contestRun = null; }],
    '模擬考': [() => { __showPage('challenge'); sprintSubject = '數學'; startExamMock(); }, () => { clearInterval(contestTimerInt); window.__timedPlaying = false; contestRun = null; }],
    '雙人對戰': [() => { __showPage('challenge'); __battleShow(); document.getElementById('btStart').click(); }, () => document.getElementById('btQuit').click()],
    '教怪獸': [() => { __showPage('adventure'); openPlusTab('teach'); startTeach(); }, () => { teachRun = null; }],
    '世界地圖': [() => { __showPage('adventure'); startWorldSeg('國語', 0); }, () => { worldReset(); }],
    '錯題重練': [() => { __showPage('adventure'); startWrongRetry(LS.wrong.slice(0, 1)); }, () => document.getElementById('wrongPlay').classList.add('hidden')],
    '微課程彈窗': [() => openMicroLesson(), () => document.querySelectorAll('[role="dialog"]').forEach(d => { if (d.getClientRects().length) d.querySelector('button[aria-label*="關"],.x,[id$=Close]')?.click(); })],
    '家長專區': [() => document.getElementById('parentHomeView').click(), () => document.getElementById('parentBackBtn').click()],
    '打字': [() => { __showPage('home'); const i = document.createElement('input'); i.id = 'tmpIn'; document.body.append(i); i.focus(); }, () => document.getElementById('tmpIn').remove()],
    '朗讀': [() => { __edgeVoice.playing = () => true; }, () => { __edgeVoice.playing = () => false; }],
    '錄音': [() => { mediaRecorder = { state: 'recording' }; }, () => { mediaRecorder = null; }],
    '列印考卷': [() => { __showPage('challenge'); document.getElementById('sprintPaper').click(); }, () => document.getElementById('paperClose').click()],
    '護眼休息': [() => document.getElementById('eyeRestNow').click(), () => document.getElementById('eyeResetTimer').click()],
  };
  net.ver = 'anew2';
  for (const [n, [go, end]] of Object.entries(modes)) {
    await p.evaluate(go); await p.waitForTimeout(700);
    await away(p, /速算|護眼/.test(n) ? .3 : 30); await p.waitForTimeout(2600); // 速算一局 60 秒、護眼休息幾分鐘，離開太久就結束了
    const s = await st(p); ok(`${n}：不會被換掉`, s.busy && !p.loads, JSON.stringify(s));
    if (n === '練習') {
      await p.evaluate(() => __showPage('home')); await away(p, 30); await p.waitForTimeout(2600);
      ok('練習做到一半先回首頁：也不換', (await st(p)).busy && !p.loads); await p.evaluate(() => __showPage('quiz'));
    }
    await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); // 有碰過畫面，離開玩法的瞬間不要換
    await p.evaluate(end); await p.evaluate(() => __showPage('resource')); await quiet(p); await p.waitForTimeout(300);
    ok(`${n}：結束後就不算忙`, !(await st(p)).busy, await p.evaluate(() => [...document.querySelectorAll('[aria-modal="true"],[role="dialog"],[role="alertdialog"],#petPanel')].filter(d => d.getClientRects().length).map(d => d.id || d.className).join() + document.body.className));
  }
  await p.evaluate(() => { __showPage('quiz'); __showPage('home'); document.querySelector('a[href="#quiz"]').click(); document.querySelector('.pg-sub[data-sub="typelab"]').click(); document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await away(p, 2); await p.waitForTimeout(4500); ok('題型樂園玩到一半，離開幾分鐘回來：不換', !(await st(p)).calm && !p.loads);
  ok('新版已先下載好', await until(async () => (await st(p)).ready, 20000));
  await p.evaluate(() => { window.__skip += 30000; });
  ok('別的分頁等 20 秒還換不成，出現提示條', await until(() => p.isVisible('.update-bar'), 5000));
  await p.click('.update-x'); await p.waitForTimeout(2500); ok('按 × 就收起來', !(await p.isVisible('.update-bar')));
  await p.evaluate(() => __showPage('home'));
  ok('按過 ×，回到首頁還是會自動換', await until(async () => { await quiet(p); return await ver(p) === 'anew2'; }, 15000), JSON.stringify(await st(p).catch(() => 0)));
});

await part('不重複換', async p => {
  net.ver = 'anew3'; net.half = true; await away(p, 1);
  ok('換了還是舊的：只自動試一次，改出提示條', await until(async () => p.loads === 1 && await p.isVisible('.update-bar'), 30000), p.loads);
  await away(p, 30); await p.waitForTimeout(6000); ok('之後切回來也不再一直重新載入', p.loads === 1, p.loads);
});

await part('慢網路', async p => {
  net.ver = 'anew4'; net.slow = 6000; await away(p, 1);
  ok('首頁要 6 秒才回應，也換得到新版', await until(async () => p.loads === 1 && await ver(p) === 'anew4', 45000), `${p.loads} ${await ver(p)}`);
});

await part('下載不完整', async p => {
  net.ver = 'anew5'; net.broken = '60-answer-focus.js'; await away(p, 1);
  await p.waitForTimeout(8000); const s = await st(p); ok('有檔案抓不到：不換', !p.loads && s.stuck, JSON.stringify(s));
  net.down = true; await p.reload(); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(1000);
  const old = await p.evaluate(() => [document.querySelector('meta[name="ma-version"]').content, typeof __maBringIntoView, petState.xp].join());
  ok('這時斷網再打開，還是完整的舊版', old === `${A},function,${p.xp}`, old);
  p.loads = 0; net.down = false; net.broken = ''; await p.evaluate(() => __checkUpdate());
  ok('重新打開後的彈窗開著時不換', !(await st(p)).open || (await st(p)).busy);
  ok('網路正常後接著換成新版', await until(async () => { await quiet(p); return await ver(p) === 'anew5'; }, 30000), JSON.stringify(await st(p).catch(e => e.message)) + p.loads);
});

await part('斷網', async p => {
  net.ver = 'anew6'; net.down = true; await away(p, 30); await p.waitForTimeout(4000);
  ok('斷網切回來：不動、不跳提示', !p.loads && !(await p.isVisible('.update-bar')) && await ver(p) === A);
});

await part('存檔失敗', async p => {
  await p.evaluate(k => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (a, b) { if (a === k) throw new Error('滿了'); return o.call(this, a, b); }; petState.coins = 99; }, KEY);
  net.ver = 'anew7'; await away(p, 1); await p.waitForTimeout(8000);
  ok('進度存不進去：不換', !p.loads && (await st(p)).stuck && await p.evaluate(() => petState.coins === 99));
  await p.waitForSelector('.update-bar'); await p.click('.update-bar .btn');
  ok('按提示條也不換，並說明原因', await until(() => p.evaluate(() => document.querySelector('.update-bar').innerText.includes('進度還沒存好')), 5000) && !p.loads);
});

await browser.close(); server.closeAllConnections?.(); server.close();
console.log(`\n${engine}：通過 ${pass}、沒過 ${bad.length}`);
if (bad.length) { console.log('- ' + bad.join('\n- ')); process.exit(1); }
process.exit(0);
