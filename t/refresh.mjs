import {pw,serve,open} from './lib.mjs';
const {url,s}=await serve();const b=await pw.chromium.launch();const {p}=await open(b,url);
for(const c of['eye','detail','letter','overview']){await p.evaluate(k=>{document.querySelector('.pg-btn[data-cat="'+k+'"]')||0;__openParentPage(k)},c);await p.reload();await p.waitForFunction(()=>window.__entryReady);await p.waitForTimeout(900);
console.log(c,await p.evaluate(()=>[document.querySelector('.pg-btn.on').dataset.cat,document.body.dataset.parentCat,document.getElementById('parentSummary').getClientRects().length>0,document.querySelector('.parent-cat:not(.cat-off)').id].join()),p.errs.join());}
await b.close();s.close();
