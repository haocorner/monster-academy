import fs from 'node:fs';import https from 'node:https';import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';import worker from './cloud/worker.js';
const { webkit, chromium } = createRequire(import.meta.url)('playwright');
const db=new DatabaseSync(':memory:');
const stmt=sql=>({_a:[],bind(...a){this._a=a;return this},async first(){return db.prepare(sql).get(...this._a)||null},async all(){return{results:db.prepare(sql).all(...this._a)}},async run(){db.prepare(sql).run(...this._a);return{success:true}}});
const env={ADMIN_PASSWORD:'test-admin-pass',DB:{prepare:stmt,async batch(l){for(const s of l)await s.run()}}};
const srv=https.createServer({key:fs.readFileSync('/tmp/k.pem'),cert:fs.readFileSync('/tmp/c.pem')},async(q,r)=>{
  const b=[];for await(const c of q)b.push(c);const h={...q.headers};delete h.connection;
  const res=await worker.fetch(new Request('https://localhost:8443'+q.url,{method:q.method,headers:{...h,origin:'https://monster-academy.onrender.com'},body:b.length?Buffer.concat(b):undefined}),env);
  const o={};res.headers.forEach((v,k)=>o[k]=v);r.writeHead(res.status,o);r.end(await res.text())}).listen(8443);
const A='https://localhost:8443/admin';
for(const [n,bt] of [['webkit',webkit],['chromium',chromium]]){
  const dir='/tmp/prof-'+n,opt={ignoreHTTPSErrors:true,viewport:{width:390,height:844}};
  try{
    let c=await bt.launchPersistentContext(dir,opt),p=await c.newPage();p.setDefaultTimeout(9000);await p.goto(A);
    await p.fill('#pw','test-admin-pass');await p.click('#loginBtn');await p.waitForSelector('#dash:not(.hide)');console.log('✓',n,'登入');
    await p.waitForTimeout(1500);await c.close();
    c=await bt.launchPersistentContext(dir,opt);p=await c.newPage();p.setDefaultTimeout(9000);await p.goto(A);await p.waitForSelector('#dash:not(.hide)');
    console.log('✓',n,'整個瀏覽器關掉重開，不用再輸入密碼');
    await p.click('#logoutBtn');await p.waitForSelector('#loginCard:not(.hide)');await p.reload();await p.waitForTimeout(1200);
    console.log(await p.isVisible('#pw')?'✓':'✗',n,'登出後要重新輸入');await c.close();
  }catch(e){console.log('✗',n,e.message.split('\n').slice(0,4).join(' '))}
}
process.exit()
