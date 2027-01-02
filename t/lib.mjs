import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import * as pw from 'playwright';
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml'};
const root=process.cwd();
const server=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[p.split('.').pop()]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);
await new Promise(r=>server.once('listening',r));
export const url=`http://localhost:${server.address().port}/`;
export const bad=[];export const ok=(n,c,i='')=>{console.log(c?'✓':'✗',n,c?'':i);if(!c)bad.push(n)};
export const browser=await pw[process.argv[2]||'chromium'].launch(process.argv[2]==='webkit'?{}:{args:['--autoplay-policy=user-gesture-required']});
export async function open(g,init,tts){
  const dev=process.argv[2]==='webkit'?pw.devices['iPhone 13']:{viewport:{width:390,height:844}};
  const ctx=await browser.newContext({...dev,locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route(u=>!u.href.startsWith(url),r=>tts&&r.request().url().includes('/api/tts')?tts(r):r.abort());
  await ctx.addInitScript(()=>{const d=new Date();localStorage.setItem('ma-exam-note',JSON.stringify({seen:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}))});
  if(init)await ctx.addInitScript(init);
  const p=await ctx.newPage();p.setDefaultTimeout(9000);p.errs=[];
  p.on('pageerror',e=>p.errs.push(e.message+' @'+String(e.stack||'').split('\n')[1]));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  await p.goto(url);await p.waitForFunction(()=>window.__entryReady);
  await p.click('#formalStart');await p.waitForTimeout(800);
  await p.click(`#gateGrades button:nth-child(${g})`);await p.fill('#gateName','測試');await p.click('#gatePets button:nth-child(1)');await p.click('#gateStart');
  await p.waitForTimeout(2500);await close(p);
  await p.waitForFunction(g=>window.bankGradeReady?bankGradeReady(g):true,g);
  return {p,ctx};
}
export const close=p=>p.evaluate(()=>{for(const id of['levelupOk','rewardModalOk','a2hsOk','cloudGuideSkip','letterNoteLater','examLater']){const e=document.getElementById(id);if(e&&e.getClientRects().length)e.click()}});
export async function end(){await browser.close();server.close();console.log(bad.length?`\n沒過 ${bad.length}：\n- `+bad.join('\n- '):'\n全部通過');process.exit(bad.length?1:0)}
