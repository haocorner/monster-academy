import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png'},root=process.cwd();
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);
await new Promise(r=>srv.once('listening',r));const url=`http://localhost:${srv.address().port}/`;let bad=0;const ok=(n,p,i='')=>{console.log(p?'✓':'✗',n,JSON.stringify(i));if(!p)bad++};
const br=await chromium.launch(),c=await br.newContext({viewport:{width:390,height:844},locale:'zh-TW',serviceWorkers:'block'});await c.route(u=>!u.href.startsWith(url),r=>r.abort());
const p=await c.newPage();p.on('pageerror',e=>ok('沒有程式錯誤',false,e.message));await p.goto(url);await p.waitForFunction(()=>window.__entryReady);
const r=await p.evaluate(async()=>{const out={total:window.__bankTotal,g:{}};let sum=0;
 for(let g=1;g<=6;g++){await ensureBankGrade(g);let miss=0,n=0,nums=0;for(const s in BANK[g]){sum+=BANK[g][s].length;if(BANK[g][s].length!==BANK_COUNTS[g][s])miss+=1000;for(const q of BANK[g][s])if(q[5]){n++;if(!window.__qTopicInfo(q[0]))miss++}}
  nums=BANK[g]['國語'].filter(q=>/先先|畫線行為|休館。」週一上午10時去.*陽台|啊啊|啊呢|ㄏㄧㄥ/.test(q[0]+q[1].join())).length;out.g[g]={n,miss,nums}}
 out.sum=sum;out.text=document.body.innerText.match(/49,?9\d\d/g);return out});
ok('總題數 49901',r.total===49901&&r.sum===49901,r);ok('每題主題都對得到',Object.values(r.g).every(x=>!x.miss));ok('沒有壞句殘留',Object.values(r.g).every(x=>!x.nums));ok('畫面沒有舊題數',!(r.text||[]).some(t=>/905/.test(t)),r.text);
await br.close();srv.close();process.exit(bad?1:0);
