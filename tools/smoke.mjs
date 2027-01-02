// 實際開瀏覽器操作主要流程：node tools/smoke.mjs（需先安裝 playwright）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');

const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png' };
const root = process.cwd();
const server = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
}).listen(0);
await new Promise(r => server.once('listening', r));
const url = `http://localhost:${server.address().port}/`;
const bad = [], ok = (name, pass, info = '') => { console.log(pass ? '✓' : '✗', name, info); if (!pass) bad.push(`${name} ${info}`.trim()); };

const browser = await chromium.launch();
for (const [w, h] of [[390, 844], [1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'zh-TW', timezoneId: 'Asia/Taipei', reducedMotion: 'reduce' });
  await ctx.route(u => !u.href.startsWith(url), r => r.abort()); // 不連外，避免測試被算進訪客數
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', e => ok('沒有程式錯誤', false, e.message));
  p.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) ok('檔案都能載入', false, r.url().replace(url, '')); });
  await p.addLocatorHandler(p.locator('#levelupOk'), () => p.click('#levelupOk'));
  await p.addLocatorHandler(p.locator('#a2hsPanel:not(.hidden)'), () => p.evaluate(() => document.getElementById('a2hsOk').click())); // 新使用者會跳一次加入主畫面說明
  await p.addLocatorHandler(p.locator('#letterNote.show'), () => p.evaluate(() => { const b = document.getElementById('letterNoteLater'); if (b) b.click(); })); // 新同學會收到歡迎信通知，測試先按「等一下再看」
  await p.addLocatorHandler(p.locator('#examPop:not([hidden])'), () => p.evaluate(() => document.getElementById('examLater').click())); // 期末考前兩週首頁會跳提醒
  await p.addLocatorHandler(p.locator('#cloudGuideSkip'), () => p.evaluate(() => document.getElementById('cloudGuideSkip').click())); // 首次建檔會跳雲端備份引導，測試先略過
  try {
    await p.goto(url); await p.waitForFunction(() => window.__entryReady);
    await p.click('#previewStart'); await p.waitForTimeout(3500);
    ok('預覽不會存檔', await p.evaluate(() => !localStorage.getItem('monster-academy-progress-v1')));
    await p.reload(); await p.waitForFunction(() => window.__entryReady);
    await p.click('#formalStart'); await p.waitForTimeout(900);
    await p.click('#gateGrades button:nth-child(3)'); await p.fill('#gateName', '測試'); await p.click('#gatePets button:nth-child(1)'); await p.click('#gateStart');
    const visible = () => p.locator('.nav-in a:visible').count();
    ok('主選單固定 5 項', await visible() === 5, await visible());
    await p.click('.nav-in a[href="#quiz"]'); ok('分頁：練習頁只顯示練習區', await p.isVisible('#startQuiz') && !(await p.isVisible('.entries')) && !(await p.isVisible('#typelab')));
    await p.click('.pg-sub[data-sub="flash"]'); ok('小標籤：切到字卡', await p.isVisible('#flash') && !(await p.isVisible('#quiz')));
    await p.click('.pg-sub[data-sub="quiz"]');
    await p.click('#startQuiz');
    for (let i = 0; i < 40 && !(await p.isVisible('#quizResult')); i++) {
      const before = await p.evaluate(() => quizIdx);
      await p.locator('#qOpts .opt').nth(await p.evaluate(() => quizQs[quizIdx].ans)).click();
      if (i === 0) ok('答對時不顯示下一題按鈕', !(await p.isVisible('#qNext')));
      for (let t = 0; t < 40; t++) {
        if (await p.evaluate(b => quizIdx !== b || !document.getElementById('quizResult').classList.contains('hidden'), before)) break;
        for (const id of ['levelupOk', 'rewardModalOk', 'a2hsOk', 'cloudGuideSkip']) await p.evaluate(id => { const e = document.getElementById(id); if (e && e.getClientRects().length) e.click(); }, id);
        await p.waitForTimeout(200);
      }
    }
    ok('答對會自動跳下一題直到看成績', await p.isVisible('#quizResult'));
    ok('練習可以做完並看到成績', /答對 (\d+) \/ \1 題/.test(await p.innerText('#quizResult')));
    await p.evaluate(() => { for (let i = 119; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); LS.days[dayKeyOf(d)] = 1; } });
    await p.waitForTimeout(3300); const xp = await p.evaluate(() => petState.xp);
    await p.reload(); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(500);
    ok('重新整理後進度還在', await p.evaluate(() => petState.xp) === xp && xp > 0, `${xp} xp`);
    ok('連續天數不歸零', await p.evaluate(() => streakDays()) === 120, await p.evaluate(() => streakDays()));
    await p.evaluate(() => document.getElementById('eyeRestNow').click()); await p.waitForTimeout(300);
    await p.reload(); await p.waitForFunction(() => window.__entryReady); await p.waitForTimeout(300);
    ok('重新整理不能跳過護眼休息', await p.evaluate(() => eyeState.phase) === 'rest');
    await p.evaluate(() => document.getElementById('eyeResetTimer').click()); await p.waitForTimeout(300);
    await p.click('.nav-in a[href="#top"]'); await p.waitForTimeout(300);
    ok('分頁：首頁不用滑很長', await p.evaluate(() => document.documentElement.scrollHeight < 9000), await p.evaluate(() => document.documentElement.scrollHeight));
    ok('入口插圖比例正確', await p.evaluate(() => [...document.querySelectorAll('.entry img')].every(e => Math.abs(e.clientWidth / e.clientHeight - 2.11) < .05)));
    ok('沒有左右超出畫面', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // 雙人對戰（2027-01-02）：離開頁面要暫停（以前會一直算答錯、記進錯題本）；收起後不可計時、速算兩張一起出現；分數排成上下
    await p.click('.nav-in a[href="#challenge"]'); await p.click('#btEntry'); await p.click('#btStart'); await p.waitForSelector('[data-bt-opt]');
    await p.evaluate(() => { const S = __battle.state(); S.q = { q: '3/4 和 1/4 哪個大？', opts: ['3/4', '1/4', '一樣大', '不能比'], ans: 0, ex: '', subj: '數學' }; const q = document.querySelector('.bt-q'); q.textContent = S.q.q; });
    await p.waitForTimeout(100); ok('雙人對戰分數排成上下', await p.locator('.bt-q .mfrac').count() === 2);
    await p.click('.nav-in a[href="#top"]'); await p.waitForTimeout(600);
    const left = await p.evaluate(() => __battle.state().left); await p.waitForTimeout(2000);
    ok('離開雙人對戰會暫停', Math.abs(await p.evaluate(() => __battle.state().left) - left) < .3);
    await p.click('.nav-in a[href="#challenge"]'); await p.click('#btQuit');
    ok('雙人對戰結束後只出現計時挑戰', await p.isVisible('#chSetup') && !(await p.isVisible('#speed')));
    await p.click('.nav-in a[href="#top"]'); await p.waitForTimeout(300);
    await p.click('#parentHomeView'); await p.waitForTimeout(400);
    ok('家長看報告免密碼', await p.isVisible('#parentCat-overview') && !(await p.isVisible('#parentSetupCode')));
    await p.click('.pg-btn[data-cat="eye"]');
    // 設定一列一項（2027-01-02，88 號檔）：打開來看不用密碼，改了才要；看信全文也不用密碼（2026-12-26）
    const row = n => p.locator(`.set-row[data-set="${n}"]`);
    ok('設定有 10 列、沒有落在外面的', await p.evaluate(() => document.querySelectorAll('.set-row').length === 10 && [...document.getElementById('parentCat-eye').children].filter(e => e.getClientRects().length && e.id !== 'settingsList').length === 0));
    await row('護眼休息').locator('> summary').click();
    ok('設定打開來看不用密碼', await p.isVisible('#eyeSave') && !(await p.isVisible('#parentSetupCode')));
    await p.click('.pg-btn[data-cat="letter"]'); await p.evaluate(() => { window.__letters.addSystem({ id: 'smoke', kind: 'welcome', title: '測試信', from: '測試', text: '第一行\n第二行\n第三行', t: Date.now() }); });
    await p.waitForSelector('#letterList .lt-text', { state: 'attached' }); await p.evaluate(() => { document.querySelectorAll('#parentCat-letter details').forEach(d => d.open = true); document.querySelector('#letterList .lt-text').click(); });
    ok('寄出的敲敲話可以點開看全文', await p.evaluate(() => { const t = document.querySelector('#letterList .lt-text'); return t.getAttribute('aria-expanded') === 'true' && t.scrollWidth <= t.clientWidth + 2 && t.clientHeight > 30; }));
    await p.click('.pg-btn[data-cat="eye"]'); await row('連接爸媽手機').locator('> summary').click(); await p.click('#inviteCreate');
    ok('產生邀請碼才要設定家長密碼', await p.isVisible('#parentSetupCode'));
    await p.fill('#parentSetupCode', '2468'); await p.fill('#parentSetupCode2', '2468'); await p.click('#parentSetupSave');
    for (const t of await p.locator('.pg-btn').all()) { await t.click(); const k = await t.getAttribute('data-cat'); ok(`家長專區 ${k}`, await p.isVisible(`#parentCat-${k}`)); }
  } catch (e) { ok(`流程中斷（寬 ${w}）`, false, e.message.split('\n').slice(0, 3).join(' ')); }
  await ctx.close();
}
await browser.close(); server.close();
if (bad.length) { console.log('\n操作測試沒過：\n- ' + [...new Set(bad)].join('\n- ')); process.exit(1); }
console.log('操作測試全部通過');
