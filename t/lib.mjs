import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import { createRequire } from 'node:module';
export const pw = createRequire(import.meta.url)('playwright');
const types = { html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml' };
export async function serve(root=process.cwd()){
  const s=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
    if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[p.split('.').pop()]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);
  await new Promise(r=>s.once('listening',r));return{s,url:`http://localhost:${s.address().port}/`};
}
export async function open(browser,url,{w=390,h=844,seed={},route,pre,init}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<600?2:1,locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce',hasTouch:w<600});
  await ctx.route(u=>!u.href.startsWith(url),r=>route?route(r):r.abort());
  if(init)await ctx.addInitScript(init);
  const p=await ctx.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.__entryReady);
  await p.click('#formalStart');await p.waitForTimeout(700);
  await p.click('#gateGrades button:nth-child(3)');await p.fill('#gateName','小怪');await p.click('#gatePets button:nth-child(1)');await p.click('#gateStart');
  await p.waitForTimeout(800);
  await p.evaluate(s=>{for(const k in s)localStorage.setItem(k,s[k]);
    localStorage.setItem('ma-cloud-guide-shown','1')},seed);
  if(pre)await p.evaluate(pre);
  await p.evaluate(()=>{try{localStorage.setItem('monster-academy-progress-v1',encodeProgress())}catch(e){}});
  await p.reload();await p.waitForFunction(()=>window.__entryReady);await p.waitForTimeout(800);
  for(const id of['levelupOk','a2hsOk','letterNoteLater','examLater','cloudGuideSkip'])await p.evaluate(i=>{const e=document.getElementById(i);if(e&&e.getClientRects().length)e.click()},id);
  return{ctx,p};
}
export const unlock=p=>p.evaluate(async()=>{document.getElementById('parentSetupCode').value='2468';document.getElementById('parentSetupCode2').value='2468';document.getElementById('parentSetupSave').click();});
