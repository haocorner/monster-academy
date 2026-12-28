// 學校進度為主、其他補充（js/77-unit-follow.js、js/22-textbook-progress.js）：node tools/test-progress.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const bad = [], ok = (name, pass, info = '') => { console.log(pass ? '✓' : '✗', name, pass ? '' : JSON.stringify(info)); if (!pass) bad.push(name); };
const src = ['01-question-bank.js', ...[1, 2, 3, 4, 5, 6].map(g => `bank-g${g}.js`), '22-textbook-progress.js', '22b-subject-units.js', '77-unit-follow.js'].map(read);
function open(at, versions = {}, grade = 4, name = '小樂') {
  const now = new Date(at).getTime();
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  const c = { console, Date: D, profile: { name, grade, versions }, localStorage: { getItem: () => null, setItem() {} },
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, currentScript: null, addEventListener() {}, createElement: () => ({}) },
    addEventListener() {}, dispatchEvent() {}, CustomEvent: class {}, Event: class {}, __bankInitialGrade: grade };
  c.window = c; vm.createContext(c); src.forEach(s => vm.runInContext(s, c));
  c.__mathUnit = { codesOf: (g, u) => u.c, code: (g, t) => vm.runInContext('mathWordCode', c)(g, t), ok: () => true, cap: () => Infinity };
  c.rows = (g, s) => vm.runInContext('BANK', c)[g][s]; return c;
}
const count = (c, list, g, s) => { const o = { cur: 0, done: 0, extra: 0, later: 0 }; list.forEach(q => o[c.__progressClass(q, g, s)]++); return o; };
const DEC = '2026-12-28T10:00:00+08:00';

for (const [who, v] of [['選康軒', { 自然科學: '康軒', 社會: '康軒' }], ['沒選版本', {}]]) for (const s of ['自然', '社會']) {
  const c = open(DEC, v), n = count(c, c.__progressMix(c.rows(4, s), 4, s).slice(0, 100), 4, s);
  ok(`${who}・四年級${s}：前 100 題約 5 成目前、3 成教過、2 成補充，沒有還沒教的`, n.cur === 50 && n.done === 30 && n.extra === 20 && !n.later, n);
}
{ const c = open(DEC, { 自然科學: '康軒' }), all = c.rows(4, '自然'), m = c.__progressMix(all, 4, '自然');
  ok('重排不會多題或少題', m.length === all.length && new Set(m).size === new Set(all).size);
  ok('還沒教的排在最後', c.__progressClass(m[m.length - 1], 4, '自然') === 'later'); }
{ const c = open(DEC), list = []; for (let i = 0; i < 40; i++) ['國語', '自然', '英文'].forEach(s => { const q = c.rows(4, s)[i * 9]; list.push({ q: q[0], subj: s }); });
  const m = c.__progressMix(list, 4);
  ok('混科時每一科的題數和位置不變', m.every((q, i) => q.subj === list[i].subj));
  ok('國語、英文沒有單元資料，順序不動', m.every((q, i) => q.subj === '自然' || q === list[i])); }
{ const circuit = c => c.rows(4, '自然').find(q => c.__qTopicOf(q[0])?.t === 4 && /電路|燈泡/.test(q[0]));
  const at = (v, w = DEC, g = 4) => { const c = open(w, v, g); return c.__progressClass(circuit(c), 4, '自然'); };
  ok('康軒四上 12 月底：電路是目前單元', at({ 自然科學: '康軒' }) === 'cur');
  ok('同一題 9 月初還沒教', at({ 自然科學: '康軒' }, '2026-09-03T10:00:00+08:00') === 'later');
  ok('家長手動調到第 1 單元就照手動的', at({ 自然科學: '康軒', 自然科學進度: '4-1-1' }) === 'later');
  ok('五年級回頭練四年級，全部算教過', at({ 自然科學: '康軒' }, '2026-09-03T10:00:00+08:00', 5) === 'done');
  const c = open(DEC); c.__progressOff = true; ok('類似題、弱點專練不看進度', c.__progressClass(circuit(c), 4, '自然') === '' && c.__progressMix(c.rows(4, '自然'), 4, '自然') === c.rows(4, '自然')); }
{ const c = open(DEC), w = vm.runInContext('mathWordCode', c), t = [
    [5, '兩座城市相距552公里，高鐵以時速276公里行駛，需要幾小時？', 'N-6-7'], [4, '54的因數共有幾個？', 'N-5-3'], [5, '200元的30%是多少元？', 'N-5-10'],
    [3, '教室長8公尺、寬6公尺，面積是幾平方公尺？', 'N-3-14'], [4, '3.6加2.45等於多少？', 'N-4-7'], [5, '五分之四減十分之三等於多少？', 'N-5-4'],
    [4, '小宸買4包貼紙每包18張，用掉29張剩幾張？', 'N-4-3'], [2, '數列5、10、15、20後面是？', 'R-2-1'], [6, '14：20的比值是多少？', 'N-6-6'], [5, '小明三次考試80分、90分、100分，平均是多少分？', '']];
  t.forEach(([g, q, want]) => ok(`${g} 年級「${q.slice(0, 14)}…」對到 ${want || '不猜'}`, w(g, q) === want, w(g, q)));
  const n = count(open(DEC, { 數學: '康軒' }, 5), c.rows(5, '數學'), 5, '數學'); ok('五年級還沒教的數學題有擋下來', n.later > 300 && n.cur + n.done > 300, n); }
for (const at of ['2026-09-02', '2026-12-28', '2027-02-22', '2027-06-20', '2027-07-20']) { const c = open(at + 'T10:00:00+08:00'), few = [];
  for (let g = 1; g <= 6; g++) for (const s of g <= 2 ? ['數學', '生活'] : ['數學', '自然', '社會']) { c.profile.grade = g; const n = count(c, c.rows(g, s), g, s); if (n.cur + n.done + n.extra < 200) few.push(`${g}${s} ${n.cur + n.done + n.extra}`); }
  ok(`${at}：每一科能出的題目都還有 200 題以上`, !few.length, few); }
if (bad.length) { console.log('沒過：' + bad.join('、')); process.exit(1); }
