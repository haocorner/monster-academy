import {pw,serve,open,unlock} from './lib.mjs';
const {url,s}=await serve();const b=await pw.chromium.launch();
const {p}=await open(b,url);
await p.evaluate(()=>__openParentPage('eye'));await unlock(p);await p.waitForTimeout(700);
await p.evaluate(()=>__openParentPage('eye'));await p.waitForTimeout(500);
await p.screenshot({path:'t/out/before-full.png',fullPage:true,scale:'css'});
await p.screenshot({path:'t/out/before-1.png'});
console.log('高度',await p.evaluate(()=>document.documentElement.scrollHeight),p.errs.join());
console.log(await p.evaluate(()=>{const o=[];(function w(e,d){for(const c of e.children){const t=c.tagName;if(c.id||/DETAILS|SUMMARY|H[345]/.test(t))o.push(' '.repeat(d)+t+(c.id?'#'+c.id:'')+(c.open?'[open]':'')+' '+(/SUMMARY|H[345]|BUTTON|LABEL|A/.test(t)?c.textContent.trim().slice(0,40):''));w(c,d+1)}})(document.getElementById('parentCat-eye'),0);return o.join('\n')}));
await p.evaluate(()=>document.querySelectorAll('#parentCat-eye details').forEach(d=>d.open=true));await p.waitForTimeout(300);
await p.screenshot({path:'t/out/before-open.png',fullPage:true,scale:'css'});
console.log('全開高度',await p.evaluate(()=>document.documentElement.scrollHeight));
// 全站其他頁的文字按鈕
const dump=sel=>p.evaluate(q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length).map(e=>(e.id?'#'+e.id+' ':'')+e.textContent.trim().replace(/\s+/g,' ').slice(0,46)).join(' | '),sel);
for(const c of['overview','detail','reward','letter','msg']){await p.evaluate(k=>{__openParentPage(k);document.querySelectorAll('#parentCat-'+k+' details').forEach(d=>d.open=true)},c);await p.waitForTimeout(300);
 console.log('\n== 家長 '+c+'\n'+await dump('#parents button,#parents summary,#parents h3,#parents h4,#parents select,#parents a'));
 await p.screenshot({path:`t/out/p-${c}.png`,fullPage:true,scale:'css'});}
await p.click('#parentBackBtn');await p.waitForTimeout(400);
for(const h of['#top','#quiz','#challenge','#adventure','#resources']){const n=p.locator(`.nav-in a[href="${h}"]`);if(!await n.count()){console.log('無',h,await dump('.nav-in a'));continue}
 await n.click();await p.waitForTimeout(500);
 const subs=await p.locator('.pg-sub:visible').count();
 for(let i=0;i<Math.max(1,subs);i++){if(subs)await p.locator('.pg-sub:visible').nth(i).click();await p.waitForTimeout(250);
 console.log('\n== 頁 '+h+' '+i+'\n'+await dump('main button,main summary,main h2,main h3,main select,main a'));}
 await p.screenshot({path:`t/out/k${h.slice(1)}.png`,fullPage:true,scale:'css'});}
await p.click('.nav-in a[href="#top"]');await p.evaluate(()=>{const x=document.querySelector('.pet-pill');x&&x.click()});await p.waitForTimeout(500);
console.log('\n== 怪獸面板\n'+await dump('#petPanel button,#petPanel h3,#petPanel a'));await p.screenshot({path:'t/out/kpet.png'});
await b.close();s.close();
