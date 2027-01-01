// 本機測試：朗讀代理 /api/tts 的來源、參數與次數限制，不連外網（node 沒有 cloudflare:sockets，合成一定失敗回 502）
import worker from './worker.js';
const store = new Map();
globalThis.caches = { default: { match: async r => store.get(r.url)?.clone(), put: async (r, x) => { store.set(r.url, x); } } };
console.error = () => {}; // 合成失敗的紀錄是預期的
const SITE = 'https://monster-academy.onrender.com';
const call = (q, { origin = SITE, ip = '1.1.1.1' } = {}) => worker.fetch(new Request('https://x/api/tts?' + new URLSearchParams(q), {
  headers: { ...(origin ? { Origin: origin } : {}), 'CF-Connecting-IP': ip } }), {}, { waitUntil() {} });
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log('✓', name); } else { fail++; console.log('✗', name); } }

ok((await call({ text: '你好' }, { origin: null })).status === 403, '沒有來源擋下');
ok((await call({ text: '你好' }, { origin: 'https://evil.example' })).status === 403, '別的網站擋下');
ok((await call({ text: ' ' })).status === 400, '沒有文字擋下');
ok((await call({ text: '你好', voice: 'x' })).status === 400, '不支援的聲音擋下');
ok((await call({ text: '你好', rate: 'x' })).status === 400, '不支援的語速擋下');
const r = await call({ text: '你好' }, { ip: '3.3.3.3' });
ok(r.status === 502 && r.headers.get('Access-Control-Allow-Origin') === SITE, '合成失敗回 502，前端讀得到');
const codes = [];
for (let i = 0; i < 121; i++) codes.push((await call({ text: '第' + i + '句' }, { ip: '2.2.2.2' })).status);
ok(codes.slice(0, 120).every(c => c === 502) && codes[120] === 429, '同一來源一分鐘第 121 句擋下');
ok((await call({ text: '你好' }, { ip: '4.4.4.4' })).status === 502, '別的來源不受影響');
const now = Date.now; Date.now = () => now() + 61000;
ok((await call({ text: '你好' }, { ip: '2.2.2.2' })).status === 502, '過一分鐘就恢復');
Date.now = now;
console.log(`\n通過 ${pass}、沒過 ${fail}`);
process.exit(fail ? 1 : 0);
