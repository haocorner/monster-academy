import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const pw=createRequire(import.meta.url)('playwright');const eng=process.argv[2]||'chromium';
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml'};const root=process.cwd();
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);
await new Promise(r=>srv.once('listening',r));const url=`http://localhost:${srv.address().port}/`;
let fail=0;const ok=(n,p,i='')=>{console.log(p?'✓':'✗',n,i);if(!p)fail++};
fs.mkdirSync('shots',{recursive:true});
const b=await pw[eng].launch();
await Promise.all([[390,844],[320,568],[1280,800]].map(async([w,h])=>{
 const L=`${eng} ${w}:`,ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<700,isMobile:w<700,deviceScaleFactor:1,locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce'});
 await ctx.route(u=>!u.href.startsWith(url),r=>r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(L+' 沒有程式錯誤',false,e.message));
 const tap=s=>w<700?p.tap(s):p.click(s);
 const st=()=>p.evaluate(()=>({xp:petState.xp,coins:petState.coins,fed:petState.fed,open:!document.getElementById('petSubPanel').hidden,say:document.querySelector('#petSubPanel .dp-say').textContent,lv:!document.getElementById('levelup').classList.contains('hidden')}));
 const shot=n=>p.screenshot({path:`shots/${eng}-${w}-${n}.png`});
 const clear=()=>p.evaluate(()=>{for(const id of['a2hsOk','cloudGuideSkip','examLater','letterNoteLater','levelupOk','rewardModalOk']){const e=document.getElementById(id);if(e&&e.getClientRects().length)e.click()}});
 const open=()=>p.evaluate(()=>{document.getElementById('petPanel').classList.remove('hidden');document.getElementById('ppMyPet').click()});
 const top=s=>p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(e===t||e.contains(t))},s);
 try{
 await p.goto(url);await p.waitForFunction(()=>window.__entryReady);await p.click('#formalStart');await p.waitForTimeout(900);
 await p.click('#gateGrades button:nth-child(3)');await p.fill('#gateName','測試');await p.click('#gatePets button:nth-child(1)');await p.click('#gateStart');
 for(let i=0;i<8;i++){await p.waitForTimeout(500);await clear()}
 await p.evaluate(()=>{petState.xp=500;petState.coins=155;petState.fed=0;renderPet()});
 // 500 → 所在等級夠大，先算離升級還差多少
 const need=await p.evaluate(()=>{const i=levelInfo(petState.xp);return i.need-i.into});
 await p.evaluate(n=>{petState.xp-=Math.max(0,200-n);renderPet()},need);
 const need2=await p.evaluate(()=>{const i=levelInfo(petState.xp);return i.need-i.into});
 await open();await shot('1-open');const a=await st();
 await p.evaluate(()=>{window.__t=[];document.getElementById('ppFeed').addEventListener('click',()=>{const t=performance.now();setTimeout(()=>__t.push(performance.now()-t),0)},true)});
 const oy=()=>p.evaluate(()=>{const e=document.getElementById('ppFeed');return e.offsetTop+e.closest('.pet-sub-card').offsetTop});const o1=await oy();const box=await p.locator('#ppFeed').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
 const z0=await p.evaluate(()=>visualViewport.scale);
 for(let i=0;i<10;i++){w<700?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)}
 await p.waitForTimeout(100);const c=await st();
 ok(L+' 連按 10 下視窗還開著',c.open&&!c.lv,`離升級 ${need2}`);ok(L+' 10 下：金幣 -100、經驗 +150',a.coins-c.coins===100&&c.xp-a.xp===150&&c.fed===10,`${a.coins}→${c.coins} / ${a.xp}→${c.xp}`);
 ok(L+' 視窗寫出次數和金幣',/10 次/.test(c.say)&&c.say.includes(c.coins+' 金幣'),c.say);
 ok(L+' 沒有縮放',await p.evaluate(()=>visualViewport.scale)===z0);
 const o2=await oy();ok(L+' 按鈕沒跑位',o1===o2,`${o1}→${o2}`);
 ok(L+' 每下處理時間',true,'最長 '+Math.round(await p.evaluate(()=>Math.max(...__t)))+'ms');
 ok(L+' 沒有超出畫面',await p.evaluate(()=>{const e=document.querySelector('.pet-sub-card');return e.scrollWidth<=e.clientWidth&&document.documentElement.scrollWidth<=innerWidth}));
 await shot('2-fed10');
 await p.evaluate(()=>{petState.coins=5;renderPet()});await tap('#ppFeed');const d=await st();
 ok(L+' 金幣不夠：不扣、不關、有寫',d.open&&d.coins===5&&d.xp===c.xp&&/不夠/.test(d.say),d.say);await shot('3-short');
 await p.evaluate(()=>{petState.coins=200;const i=levelInfo(petState.xp);petState.xp+=i.need-i.into-20;renderPet()});
 const e0=await st();for(let i=0;i<4;i++){w<700?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)}
 const e=await st();ok(L+' 升級卡出現而且在最上面',e.lv&&await top('#levelupOk'),JSON.stringify({coins:e0.coins-e.coins,xp:e.xp-e0.xp}));
 ok(L+' 升級時多按的不會多扣',e0.coins-e.coins===20&&e.xp-e0.xp===30);
 await p.evaluate(()=>document.getElementById('levelupOk').click());ok(L+' 升級卡不會被連按誤關(700ms 內)',(await st()).lv,(await st()).lv);
 await shot('4-levelup');await p.waitForTimeout(800);if((await st()).lv)await tap('#levelupOk');await p.waitForTimeout(50);
 const f=await st();ok(L+' 關掉升級卡後回到視窗',!f.lv&&f.open);await tap('#ppFeed');ok(L+' 可以接著餵',(await st()).fed===f.fed+1);
 await p.evaluate(()=>{petState.xp=xpForLevel(30);renderPet()});const g=await st();await tap('#ppFeed');const g2=await st();console.log('  '+L+' 滿級餵一次：金幣',g2.coins-g.coins,'經驗',g2.xp-g.xp);await clear();
 for(const id of['ppShop','ppWardrobe','ppRoster']){await p.evaluate(()=>{document.getElementById('petSubPanel').hidden=true});await open();const n=await p.evaluate(()=>[...document.querySelectorAll('[role=dialog],section')].filter(e=>e.getClientRects().length).map(e=>e.id).join());await tap('#'+id);await p.waitForTimeout(500);const m=await p.evaluate(()=>[...document.querySelectorAll('[role=dialog],section')].filter(e=>e.getClientRects().length).map(e=>e.id).join());ok(L+` ${id} 照樣關視窗並打開`,!(await st()).open&&m!==n.replace(/,?petSubPanel/,''),m.slice(-60));await shot('5-'+id);await p.evaluate(()=>{const c=[...document.querySelectorAll('[role=dialog]')].filter(e=>e.getClientRects().length);c.forEach(e=>{const b=e.querySelector('[aria-label*="關"],.close,[data-close]');b&&b.click()})})}
 await open();await tap('[data-pet-sub-close]');ok(L+' × 可以關',!(await st()).open);
 }catch(x){ok(L+' 測試中斷',false,x.message.slice(0,400));await shot('err')}
 await ctx.close();
}));
await b.close();srv.close();process.exit(fail?1:0);
