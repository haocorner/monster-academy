// 各科各年級難度（js/01-question-bank.js 的 adaptLv／adaptAnswer）：node tools/test-adapt.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../js/01-question-bank.js', import.meta.url), 'utf8');
const bad = [], eq = (name, got, want) => { const p = JSON.stringify(got) === JSON.stringify(want); console.log(p ? '✓' : '✗', name, p ? '' : `得到 ${JSON.stringify(got)}，應為 ${JSON.stringify(want)}`); if (!p) bad.push(name); };
function open(saved, grade = 3) {
  const store = saved == null ? {} : { 'ma-adapt': saved };
  const c = { console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, currentScript: null, addEventListener() {} },
    addEventListener() {}, __bankInitialGrade: grade, store };
  c.window = c; vm.createContext(c); vm.runInContext(src, c); return c;
}
let a = open(null);
eq('新孩子每科從「中」開始', ['數學', '英文'].map(s => a.adaptLv(3, s)), [2, 2]);
eq('數學連對 3 題才升級', [1, 2, 3].map(() => a.adaptAnswer(3, '數學', true)), [0, 0, 1]);
eq('只有數學變難，英文和別的年級不變', [a.adaptLv(3, '數學'), a.adaptLv(3, '英文'), a.adaptLv(4, '數學')], [3, 2, 2]);
eq('英文答錯只降英文', [a.adaptAnswer(3, '英文', false), a.adaptLv(3, '英文'), a.adaptLv(3, '數學')], [-1, 1, 3]);
a.adaptAnswer(3, '國語', true); a.adaptAnswer(3, '國語', true); a.adaptAnswer(3, '社會', false);
eq('別科答錯不打斷國語的連對', a.adaptAnswer(3, '國語', true), 1);
a.adaptAnswer(3, '自然', true); a.adaptAnswer(3, '自然', true);
let b = open(a.store['ma-adapt']);
eq('重新開站後難度和連對題數都還在', [b.adaptLv(3, '數學'), b.adaptLv(3, '英文'), b.adaptAnswer(3, '自然科學', true)], [3, 1, 1]);
eq('難度不超出 1 到 3', [b.adaptAnswer(3, '英文', false), ...[1, 2, 3, 4].map(() => b.adaptAnswer(3, '數學', true)), b.adaptLv(3, '數學')], [0, 0, 0, 0, 0, 3]);
eq('綜合、魔王、該年級沒有的科目不計', ['綜合', '錯題魔王', '生活', undefined].map(s => b.adaptAnswer(3, s, false)), [0, 0, 0, 0]);
let o = open('{"level":3}', 4);
eq('舊版的共用難度變成目前年級各科的起點', [o.adaptLv(4, '國語'), o.adaptLv(4, '數學'), o.adaptLv(3, '數學')], [3, 3, 2]);
eq('壞掉的存檔不會出錯', ['xx', '{"level":9}', '{"m":{"3數學":[7,1],"3英文":"x","9國語":[1,0],"3國語":[1,99]}}'].map(s => { const c = open(s); return [c.adaptLv(3, '數學'), c.adaptLv(3, '英文'), c.adaptLv(3, '國語')]; }), [[2, 2, 2], [2, 2, 2], [2, 2, 1]]);
if (bad.length) { console.log('沒過：' + bad.join('、')); process.exit(1); }
