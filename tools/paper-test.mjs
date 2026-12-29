import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium, webkit } from 'playwright'; const ENG = process.argv[4] || 'chromium';
const T = { html:'text/html', js:'text/javascript', css:'text/css', webp:'image/webp', png:'image/png' }, root = process.cwd();
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(p).pipe(r); }).listen(0);
await new Promise(r => srv.once('listening', r));
const url = `http://localhost:${srv.address().port}/`; const bad = [];
const ok = (n, p, i = '') => { console.log(p ? '✓' : '✗', n, typeof i === 'string' ? i : JSON.stringify(i)); if (!p) bad.push(n); };
fs.mkdirSync('shots', { recursive: true });
const br = await (ENG === 'webkit' ? webkit : chromium).launch();
async function open(w, h, at) { const c = await br.newContext({ viewport:{width:w,height:h}, deviceScaleFactor: 2, locale:'zh-TW', timezoneId:'Asia/Taipei', reducedMotion:'reduce', serviceWorkers:'block' });
  await c.route(u => !u.href.startsWith(url), r => r.abort()); const p = await c.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => ok('沒有程式錯誤', false, e.message));
  if (at) await p.clock.setFixedTime(new Date(at));
  await p.goto(url); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(600); return p; }
async function signup(p, g) { await p.click('#formalStart'); await p.waitForTimeout(900); await p.click(`#gateGrades button:nth-child(${g})`); await p.fill('#gateName','小樂'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart'); await p.waitForTimeout(1500); }
const [mode, W] = [process.argv[2], +process.argv[3] || 390];
const clear = p => p.evaluate(() => { [...document.querySelectorAll('button')].filter(b => /^太棒了/.test(b.textContent.trim()) && b.getClientRects().length).forEach(b => b.click()); for (const id of ['levelupOk','rewardModalOk','a2hsOk','cloudGuideSkip','letterNoteLater']) { const e = document.getElementById(id); if (e && e.getClientRects().length) e.click(); } const sp = document.querySelector('#streakPop:not(.hidden) button'); if (sp) sp.click(); });
const goP = async p => { await p.evaluate(() => { document.getElementById('sprint').scrollIntoView(); const b = document.querySelector('[data-fold="sprint"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }); await p.waitForTimeout(900); await clear(p); };
try {
  const p = await open(W, W < 500 ? 844 : 900, '2026-12-29T15:00:00+08:00'); await signup(p, 4); await clear(p);
  if (mode === 'ui') {
    await goP(p); await p.waitForTimeout(500); await clear(p);
    await p.evaluate(() => { const e = document.getElementById('sprintSubjects'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 160); }); await p.waitForTimeout(500); await clear(p);
    await p.screenshot({ path: `shots/btn-${ENG}-${W}.png` });
    const print = await p.evaluate(() => { window.__n = 0; window.print = () => window.__n++; return 1; });
    await p.click('#sprintPaper'); await p.waitForTimeout(600);
    ok('打開考卷', await p.isVisible('.paper-exam') && await p.isVisible('#paperPrint'));
    await p.screenshot({ path: `shots/open-${ENG}-${W}.png` });
    for (const g of [4, 1, 2, 5]) for (const s of await p.evaluate(g => subjectsOf(g), g)) {
      await p.evaluate(async ([g, s]) => { await ensureBankGrade(g); __examPaper.close(); currentGrade = g; __examPaper.open(s); }, [g, s]); await p.waitForTimeout(80);
      const r = await p.evaluate(() => { const s = document.querySelector('.paper-scroll'), sh = document.querySelector('.paper-sheet').getBoundingClientRect(); const over = [...document.querySelectorAll('.paper-sheet *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && (b.right > sh.right + 1 || b.left < sh.left - 1); }).map(e => e.className + e.textContent.slice(0, 20)); return { w: s.scrollWidth - s.clientWidth, over: over.slice(0, 3), small: [...document.querySelectorAll('.paper-bar button')].filter(b => b.getBoundingClientRect().height < 44 || b.scrollWidth > b.clientWidth + 1).map(b => b.textContent), bar: Math.round(document.querySelector('.paper-bar').getBoundingClientRect().height) }; });
      ok(`${g}年級${s} 預覽沒超出`, r.w <= 0 && !r.over.length && !r.small.length, r);
      if ((g === 1 && s === '國語') || (g === 1 && s === '數學') || (g === 5 && s === '數學')) { await p.screenshot({ path: `shots/pre-${g}${s === '國語' ? 'zh' : 'math'}-${ENG}-${W}.png` }); await p.evaluate(() => { const e = document.querySelector('.paper-scroll'); e.scrollTop = 900; }); await p.waitForTimeout(100); await p.screenshot({ path: `shots/pre2-${g}${s === '國語' ? 'zh' : 'math'}-${ENG}-${W}.png` }); }
    }
    const q1 = await p.innerText('.paper-exam'); await p.click('#paperNew'); ok('換一份', q1 !== await p.innerText('.paper-exam'));
    await p.click('[data-part="exam"]'); ok('只印考卷', !(await p.locator('.paper-ans').count())); await p.click('#paperPrint'); ok('呼叫列印', await p.evaluate(() => __n) === 1);
    await p.emulateMedia({ media: 'print' }); const pr = await p.evaluate(() => ({ other: [...document.body.children].filter(e => e.id !== 'examPaper' && e.getClientRects().length && !/SCRIPT|STYLE/.test(e.tagName)).map(e => e.id || e.className), bar: document.querySelector('.paper-bar').getClientRects().length, h: document.documentElement.scrollHeight, pos: getComputedStyle(document.getElementById('examPaper')).position })); ok('列印只剩考卷', !pr.other.length && !pr.bar && pr.pos === 'static' && pr.h > 1200, pr);
    await p.screenshot({ path: `shots/print-${ENG}-${W}.png`, fullPage: true }); await p.emulateMedia({ media: null });
    await p.click('#paperClose'); ok('關閉後可以捲動', await p.evaluate(() => getComputedStyle(document.documentElement).overflow !== 'hidden' && !document.getElementById('examPaper').getClientRects().length));
    await p.click('#sprintMockStart'); await p.waitForTimeout(700); ok('線上模擬考照常', await p.isVisible('#contestQ'));
    await p.emulateMedia({ media: 'print' });
  } else {
    let n = 0; const pages = {};
    for (let g = 1; g <= 6; g++) for (const s of await p.evaluate(g => subjectsOf(g), g)) {
      await p.evaluate(async ([g, s]) => { await ensureBankGrade(g); __examPaper.close(); currentGrade = g; __examPaper.open(s); }, [g, s]);
      const f = `/tmp/${g}${s}.pdf`; await p.pdf({ path: f, format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' }, preferCSSPageSize: true });
      const t = execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8' }).split('\f').slice(0, -1); const a = t.findIndex(x => /答案和解析/.test(x)); pages[g + s] = a + '+' + (t.length - a);
      ok(`${g}年級${s} 答案另起一頁`, a > 0 && /^\s*\S.*答案和解析/.test(t[a]) && !/關閉|換一份|儲存到檔案/.test(t.join('')) && t.every(x => x.trim().length > 200), a + '/' + t.length); n++;
      const k = { '1國語': '1zh', '1數學': '1math', '3英文': '3en', '4數學': '4math', '5數學': '5math', '6社會': '6soc' }[g + s]; if (k) { fs.rmSync(`shots/a4-${k}-5.png`, { force: true }); execFileSync('pdftoppm', ['-r', '80', '-png', f, `shots/a4-${k}`]); }
    }
    console.log(n, pages);
  }
  await p.context().close();
} catch (e) { ok('流程中斷', false, e.stack.split('\n').slice(0, 14).join(' ')); }
await br.close(); srv.close(); console.log(bad.length ? '沒過：' + bad.join('、') : '全部通過'); process.exit(bad.length ? 1 : 0);
