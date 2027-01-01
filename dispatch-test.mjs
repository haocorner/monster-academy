import fs from 'node:fs';import path from 'node:path';import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';import worker from './cloud/worker.js';
const { chromium, webkit } = createRequire(import.meta.url)('playwright');
const SITE='https://monster-academy.onrender.com',API='https://monster-academy.playhere888.workers.dev';
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',jpg:'image/jpeg',webmanifest:'application/json'};
let fail=0;const ok=(n,c,i='')=>{console.log(c?'✓':'✗',n,i);if(!c)fail++};
const db=new DatabaseSync(':memory:');
const stmt=sql=>({_a:[],bind(...a){this._a=a;return this},async first(){return db.prepare(sql).get(...this._a)||null},async all(){return{results:db.prepare(sql).all(...this._a)}},async run(){db.prepare(sql).run(...this._a);return{success:true}}});
const env={ADMIN_PASSWORD:'test-admin-pass',DB:{prepare:stmt,async batch(l){for(const s of l)await s.run()}}};
const reports=[];
async function ctxOf(browser,w,h){
  const ctx=await browser.newContext({viewport:{width:w,height:h},locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',async r=>{
    const q=r.request(),u=new URL(q.url());
    if(u.origin===SITE){let p=path.join(process.cwd(),decodeURIComponent(u.pathname).replace(/\/$/,'/index.html'));
      if(!fs.existsSync(p))return r.fulfill({status:404,body:''});
      return r.fulfill({status:200,contentType:types[p.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(p)})}
    if(u.origin===API){
      if(u.pathname==='/api/report'){reports.push(q.postData());return r.fulfill({status:200,body:'{}'})}
      const res=await worker.fetch(new Request(q.url(),{method:q.method(),headers:{...(await q.allHeaders()),origin:SITE,'CF-Connecting-IP':'1.2.3.4'},body:['GET','HEAD','OPTIONS'].includes(q.method())?undefined:q.postData()}),env);
      return r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})}
    return r.abort();
  });return ctx;
}
async function page(ctx,tag){const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>ok(tag+' 沒有程式錯誤',false,e.message));p.on('dialog',d=>d.accept());
  for(const [s,b] of [['#levelupOk','levelupOk'],['#a2hsPanel:not(.hidden)','a2hsOk'],['#letterNote.show','letterNoteLater'],['#examPop:not([hidden])','examLater'],['#cloudGuideSkip','cloudGuideSkip']])
    await p.addLocatorHandler(p.locator(s),()=>p.evaluate(b=>document.getElementById(b)?.click(),b));return p}
async function start(p,g=3){await p.goto(SITE+'/');await p.waitForFunction(()=>window.__entryReady);await p.click('#formalStart');await p.waitForTimeout(900);
  await p.click(`#gateGrades button:nth-child(${g})`);await p.fill('#gateName','測試');await p.click('#gatePets button:nth-child(1)');await p.click('#gateStart');await p.waitForTimeout(1200)}
const wide=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
for(const [bn,bt,w,h] of [['webkit',webkit,390,844],['webkit',webkit,320,640],['chromium',chromium,390,844]]){
  const b=await bt.launch(),t=`[${bn} ${w}]`;
  try{
    // 8 碼：孩子手機 → 家長手機
    const kid=await ctxOf(b,w,h),k=await page(kid,t+' 孩子');await start(k);
    await k.click('#parentHomeConnect');await k.fill('#parentSetupCode','2468');await k.fill('#parentSetupCode2','2468');await k.click('#parentSetupSave');
    await k.waitForFunction(()=>/\d{4} \d{4}/.test(document.getElementById('inviteCodeShow')?.textContent||''));
    const code=(await k.innerText('#inviteCodeShow')).replace(/\D/g,'');
    ok(t+' 孩子手機產生 8 碼',/^\d{8}$/.test(code));ok(t+' 邀請碼畫面沒有超出',await wide(k));
    ok(t+' 邀請碼最多兩行、四碼一組',await k.evaluate(()=>{const e=document.getElementById('inviteCodeShow');return e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().height<140}));
    await k.waitForTimeout(900);await k.screenshot({path:`shots/kid-${bn}-${w}.png`});
    const par=await ctxOf(b,w,h),q=await page(par,t+' 家長');await q.goto(SITE+'/parent.html');
    await q.fill('#code','12345');await q.click('#linkForm button');ok(t+' 少打幾碼會提醒',/8 個數字/.test(await q.innerText('#codeMsg')));
    await q.screenshot({path:`shots/parent-in-${bn}-${w}.png`});ok(t+' 輸入頁沒有超出',await wide(q));
    await q.fill('#code',code.slice(0,4)+' '+code.slice(4));await q.click('#linkForm button');
    await q.waitForFunction(()=>document.body.classList.contains('parent-phone')&&/測試的學習報告/.test(document.getElementById('parentDevice')?.textContent||''),null,{timeout:20000});
    ok(t+' 家長手機看到孩子的報告',true);await q.waitForTimeout(800);await q.screenshot({path:`shots/parent-ok-${bn}-${w}.png`});ok(t+' 報告頁沒有超出',await wide(q));
    await k.reload();await k.waitForFunction(()=>window.__entryReady);await k.waitForTimeout(800);
    await k.evaluate(()=>{document.getElementById('parentHomeView').click();document.querySelector('.pg-btn[data-cat="eye"]').click()});
    await k.waitForFunction(()=>/已連接 1 支/.test(document.getElementById('linkedPhonesText')?.textContent||''));ok(t+' 孩子手機顯示已連接 1 支',true);
    await par.close();
    // 學習單：每年級 × 每種
    const ws=await k.evaluate(()=>{const o=[];for(const kind of ['math','idiom','chinese','english','unit'])for(let g=1;g<=6;g++){try{wsKind=kind;setWsGrade(g);genWorksheet();const h=document.getElementById('wsPreview').innerText.trim();o.push([kind,g,wsItems.length,h.length])}catch(e){o.push([kind,g,'ERR '+e.message,0])}}return o});
    ok(t+' 學習單 5 種 × 6 年級都產得出來',ws.every(x=>typeof x[2]==='number'&&x[3]>20),JSON.stringify(ws));
    // 錯誤回報篩選
    const M="TypeError: undefined is not an object (evaluating 'window.webkit.messageHandlers')";
    const fire=async(m,f)=>{const n=reports.length;await k.evaluate(([m,f])=>{localStorage.removeItem('ma-error-report-v1');window.dispatchEvent(new ErrorEvent('error',{message:m,filename:f,lineno:1}))},[m,f]);await k.waitForTimeout(250);return reports.length-n};
    ok(t+' 沒有檔名的 messageHandlers 不回報',await fire(M,'')===0);
    ok(t+' 網站自己檔案的同一句照樣回報',await fire(M,SITE+'/js/02-core-quiz.js?v=x')===1);
    ok(t+' 其他沒有檔名的錯誤照樣回報',await fire('TypeError: other','')===1);
    await kid.close();
  }catch(e){ok(t+' 流程中斷',false,e.message.split('\n').slice(0,4).join(' '))}
  // 後台記住登入：登入 → 關掉分頁重開 → 只靠 cookie；登出後要重新登入
  try{
    const a=await ctxOf(b,w,h);const s=await a.newPage();s.setDefaultTimeout(9000);await s.goto(API+'/admin');
    await s.fill('#pw','test-admin-pass');await s.click('#loginBtn');await s.waitForSelector('#dash:not(.hide)');
    const c=(await a.cookies(API)).find(x=>x.name==='ma-admin');
    ok(t+' 後台登入發 30 天 cookie',!!c&&c.httpOnly&&c.secure&&Math.round((c.expires-Date.now()/1000)/86400)===30);
    const st=await a.storageState();await a.close();
    const a2=await b.newContext({storageState:st,viewport:{width:w,height:h},serviceWorkers:'block'});await a2.close();
    const a3=await ctxOf(b,w,h);await a3.addCookies(st.cookies);const s3=await a3.newPage();s3.setDefaultTimeout(9000);await s3.goto(API+'/admin');
    await s3.waitForSelector('#dash:not(.hide)');ok(t+' 關掉重開不用再輸入密碼',!(await s3.isVisible('#pw')));
    await s3.click('#logoutBtn');await s3.waitForSelector('#loginCard:not(.hide)');await s3.reload();await s3.waitForTimeout(1200);
    ok(t+' 登出後要重新輸入',await s3.isVisible('#pw'));await a3.close();
  }catch(e){ok(t+' 後台流程中斷',false,e.message.split('\n').slice(0,4).join(' '))}
  await b.close();
}
console.log(fail?`沒過 ${fail} 項`:'全部通過');
