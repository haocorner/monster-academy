// 朗讀聲音切換測試（55、78、81、87 號檔）：node tools/test-voice.mjs，不用瀏覽器、不連外
import fs from 'node:fs';
import vm from 'node:vm';

let pass = 0, fail = 0;
const ok = (c, n, i = '') => { c ? pass++ : fail++; console.log(c ? '✓' : '✗', n, c ? '' : i); };
const wait = (ms = 20) => new Promise(r => setTimeout(r, ms));

const asked = [], said = [], docOn = {};
let neural = 0, reply = 'ok', delay = 0, acState = 'running';
const node = () => ({ style: {}, setAttribute() {}, appendChild() {}, querySelectorAll: () => [], nodeType: 1, textContent: '' });
const toastBox = {};
class Source { connect() {} start() { if (this.buffer?.long) { this.on = true; neural++; } } stop() { if (this.on) { this.on = false; neural--; } } }
class AC { get state() { return acState; } resume() { return Promise.resolve(); } createBuffer() { return {}; } createBufferSource() { return new Source(); } decodeAudioData() { return Promise.resolve({ long: true }); } }
const synth = { speaking: false, getVoices: () => [{ name: 'Mei-Jia', lang: 'zh-TW' }, { name: 'Samantha', lang: 'en-US' }], speak(u) { said.push(u.text); this.speaking = true; }, cancel() { this.speaking = false; }, pause() {}, resume() {}, addEventListener() {} };
const store = {};
const w = {
  console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, URL, AbortController, encodeURIComponent,
  navigator: { userAgent: 'test', maxTouchPoints: 0 }, MutationObserver: class { observe() {} }, NodeFilter: {},
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  speechSynthesis: synth, SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } }, AudioContext: AC,
  Audio: class { play() { return Promise.reject(Object.assign(new Error('擋下'), { name: 'NotAllowedError' })); } pause() {} },
  indexedDB: { open() { const r = {}; setTimeout(() => r.onerror?.()); return r; } }, // 沒有快取也要能唸
  fetch: async u => { asked.push(new URL(u).searchParams.get('text')); if (delay) await wait(delay); return reply === 'ok' ? { ok: true, blob: async () => ({ size: 9999, arrayBuffer: async () => new ArrayBuffer(8) }) } : { ok: false, status: 502 }; },
  document: { readyState: 'complete', hidden: false, body: { ...node(), appendChild(e) { toastBox[e.id] = e; } }, createElement: node, createTreeWalker() { return { nextNode: () => null }; }, getElementById: id => toastBox[id] || null, querySelectorAll: () => [], addEventListener(t, f) { (docOn[t] ||= []).push(f); } },
};
w.window = w; w.globalThis = w;
vm.createContext(w);
vm.runInContext('function speakText(){return false}', w);
for (const f of ['55-voice-plus', '78-low-grade-read', '81-fraction-view', '87-edge-voice']) vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), w, { filename: f });
const speak = (t, l = 'zh-TW') => vm.runInContext(`speakText(${JSON.stringify(t)},${JSON.stringify(l)})`, w);
const toast = () => { const t = toastBox.edgeVoiceToast; return t && t.style.display !== 'none' ? t.textContent : ''; };

speak('3/4 加 1又1/4 等於多少？'); await wait();
ok(asked.at(-1) === '4分之3 加 1又4分之1 等於多少？', '分數唸成幾分之幾', asked.at(-1));
ok(neural === 1 && /播放中/.test(toast()), '神經語音播放中', `${neural} ${toast()}`);
speak('apple', 'en-US'); await wait();
ok(neural === 0 && synth.speaking, '改唸英文時，神經語音會停');
delay = 40; speak('第二句'); await wait(5);
ok(!synth.speaking, '合成神經語音時，前面的瀏覽器聲音先停');
await wait(60); speak('第三句'); await wait(5);
ok(neural === 0, '按新的朗讀，舊的神經語音馬上停');
speak('第四句'); await wait(120);
ok(neural === 1, '連按兩次只播最後一句', neural);
docOn.click.forEach(f => f({ target: { closest: () => ({}) } }));
ok(neural === 0, '作答或離開時神經語音會停');
speak('第五句'); await wait(60); w.document.hidden = true; docOn.visibilitychange.forEach(f => f()); w.document.hidden = false;
ok(neural === 0, '切到別的 App 時神經語音會停');
delay = 0; reply = 'bad'; speak('這句合成失敗'); await wait();
ok(said.at(-1) === '這句合成失敗' && /退回瀏覽器聲音/.test(toast()), '合成失敗改用瀏覽器聲音，畫面看得到說明', toast());
reply = 'ok'; acState = 'suspended'; speak('聲音沒打開'); await wait(900);
ok(said.at(-1) === '聲音沒打開' && neural === 0, '聲音通道沒打開時也會改用瀏覽器聲音');
acState = 'running'; said.length = 0; const n = asked.length, long = '很長的短文'.repeat(40);
speak(long); await wait();
ok(asked.length === n && said.length > 0 && long.startsWith(said[0]), '超過 160 字改用瀏覽器聲音整段唸，不會只唸前面');
w.stopSpeaking();
console.log(`\n通過 ${pass}、沒過 ${fail}`);
process.exit(fail ? 1 : 0);
