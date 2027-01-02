import {pw,serve,open,unlock} from './lib.mjs';
const {url,s}=await serve();const b=await pw.chromium.launch();
await Promise.all([[390,844],[320,640],[768,1024],[1280,800]].map(async([w,h])=>{
 const {p}=await open(b,url,{w,h});
 await p.evaluate(()=>__openParentPage('eye'));await unlock(p);await p.waitForTimeout(3500);
 await p.evaluate(()=>__openParentPage('eye'));await p.waitForTimeout(400);
 await p.screenshot({path:`t/out/after-${w}.png`,fullPage:true,scale:'css'});
 console.log(w,'高度',await p.evaluate(()=>document.documentElement.scrollHeight),'橫向超出',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),p.errs.join());
 if(w===390)await p.screenshot({path:'t/out/after-1.png'});
 const n=await p.locator('.set-row').count();
 for(let i=0;i<n;i++){const r=p.locator('.set-row').nth(i);await r.locator('> summary').click();
  await r.evaluate(e=>e.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(150);
  if(w===390||w===320)await r.screenshot({path:`t/out/r${w}-${i}.png`,scale:'css'});
  const o=await r.evaluate(e=>{const R=e.getBoundingClientRect();return[...e.querySelectorAll('*')].filter(x=>{const q=x.getBoundingClientRect();return q.width&&q.right>R.right+1}).map(x=>x.tagName+'#'+x.id).slice(0,4)});
  const small=await r.evaluate(e=>[...e.querySelectorAll('button,select,input:not([type=checkbox]):not([type=range]),summary')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().height<40).map(x=>x.id||x.textContent.slice(0,12)));
  if(o.length||small.length)console.log(w,i,'超出',o.join(),'太矮',small.join());
  await r.evaluate(e=>e.querySelectorAll('details').forEach(d=>{if(!d.classList.contains('invite-redeem'))d.open=false}));
 }
 await p.locator('.set-row').evaluateAll(a=>a.forEach(e=>{e.open=true;e.querySelectorAll('details').forEach(d=>d.open=true)}));
 if(w===390||w===1280)await p.screenshot({path:`t/out/open-${w}.png`,fullPage:true,scale:'css'});
 console.log(w,'全開高度',await p.evaluate(()=>document.documentElement.scrollHeight),p.errs.join());
}));
await b.close();s.close();
