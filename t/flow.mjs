import {pw,serve,open,unlock} from './lib.mjs';
const {url,s}=await serve();
for(const eng of['chromium','webkit']){const b=await pw[eng].launch();
const ok=(n,c,i='')=>console.log(c?'✓':'✗',eng,n,i);
const row=(p,n)=>p.locator(`.set-row[data-set="${n}"]`),val=(p,n)=>row(p,n).locator('> summary small').textContent();
const openRow=async(p,n)=>{if(!await row(p,n).evaluate(e=>e.open))await row(p,n).locator('> summary').click()};
const fold=async(p,t)=>{const f=p.locator('.pfold-sm',{has:p.locator(`> summary b:text-is("${t}")`)});if(!await f.evaluate(e=>e.open))await f.locator('> summary').click()};
try{
 // 舊設定照用
 let {ctx,p}=await open(b,url,{seed:{'ma-voice-v1':JSON.stringify({rate:'slow',enVoice:'',zhVoice:'',engine:'edge',edgeVoice:'zh-TW-YunJheNeural'})},pre:()=>{LS.calEvents=[{id:'a',title:'數學小考',kind:'考試日',start:'2027-03-02',end:'',note:''}];festSaveOverride('none')}});
 const nav=()=>p.evaluate(()=>{const g=document.querySelector('.nav-in a[href="#top"]');g&&g.click()});await nav();
 await p.evaluate(()=>document.getElementById('parentHomeSettings').click());await p.waitForTimeout(600);
 ok('按首頁設定看到清單',await p.isVisible('#settingsList')&&!(await p.isVisible('#parentSummary')));
 ok('舊的朗讀設定',await val(p,'朗讀聲音')==='雲哲，慢',await val(p,'朗讀聲音'));
 ok('舊行程',await val(p,'行事曆')==='1 個行程',await val(p,'行事曆'));
 ok('舊節慶設定',await val(p,'節慶主題')==='平常版',await val(p,'節慶主題'));
 // 沒密碼：看可以，改不行
 await openRow(p,'護眼休息');ok('打開不用密碼',!(await p.isVisible('#parentSetupCode')));
 await p.click('#eyeSave');ok('改要密碼',await p.isVisible('#parentSetupCode'));
 await openRow(p,'朗讀聲音');await p.selectOption('#homeVoiceZhSel','web:');ok('朗讀免密碼',await val(p,'朗讀聲音').then(async()=>{await p.waitForTimeout(150);return await val(p,'朗讀聲音')==='手機內建，慢'}));
 await p.selectOption('#homeVoiceZhSel','edge:zh-TW-HsiaoYuNeural');await p.waitForTimeout(150);
 ok('選單存檔',await p.evaluate(()=>{const v=JSON.parse(localStorage['ma-voice-v1']);return v.engine==='edge'&&v.edgeVoice==='zh-TW-HsiaoYuNeural'&&v.rate==='slow'}));
 await unlock(p);await p.waitForTimeout(400);ok('密碼狀態',await val(p,'家長密碼')==='已設定');
 // 護眼
 await openRow(p,'護眼休息');await p.fill('#eyePlayMin','30');await p.press('#eyePlayMin','Tab');await p.click('#eyeSave');await p.waitForTimeout(150);
 ok('護眼存檔',await val(p,'護眼休息')==='玩 30 分，休 5 分',await val(p,'護眼休息'));
 // 行事曆
 await openRow(p,'行事曆');await p.click('[data-cal-edit="a"]');await p.waitForTimeout(200);ok('編輯會打開表單',await p.isVisible('#calTitle')&&await p.inputValue('#calTitle')==='數學小考');
 await p.fill('#calTitle','數學大考');await p.click('#calSave');await p.waitForTimeout(200);ok('存好收起',!(await p.isVisible('#calTitle'))&&(await p.textContent('#calAdminList')).includes('數學大考'));
 await fold(p,'新增行程');await p.fill('#calTitle','運動會');await p.fill('#calStart','2027-04-01');await p.click('#calSave');await p.waitForTimeout(200);ok('新增行程',await val(p,'行事曆')==='2 個行程');
 await fold(p,'新增行程');await p.click('#calSave');ok('沒填會提醒',(await p.textContent('#calFormMsg')).includes('請先填'));
 // 節慶
 await openRow(p,'節慶主題');ok('節慶選項',await p.locator('#festModeSelect option').count()===await p.evaluate(()=>__festCal.ids.length)+2,await p.locator('#festModeSelect option').count());
 await p.click('#festPreviewGo');ok('沒選節慶時提醒',(await p.textContent('#festFormMsg')).includes('先在上面選'));
 const fid=await p.locator('#festModeSelect option').nth(6).getAttribute('value');await p.selectOption('#festModeSelect',fid);await p.click('#festPreviewGo');
 ok('預覽',await p.evaluate(i=>document.documentElement.classList.contains('fest-'+i),fid)&&await p.isVisible('#festPreviewEnd'));
 await p.evaluate(()=>document.getElementById('festPreviewEnd').click());ok('結束預覽',await p.evaluate(()=>!document.documentElement.classList.contains('fest-on')));
 await p.selectOption('#festModeSelect',fid);await p.click('#festModeSave');await p.waitForTimeout(150);ok('固定顯示',await p.evaluate(i=>__festOverride===i,fid),await val(p,'節慶主題'));
 await p.selectOption('#festModeSelect','');await p.click('#festModeSave');await p.waitForTimeout(150);ok('回自動',await val(p,'節慶主題')==='自動');
 // 備份：進度碼
 await openRow(p,'備份與換手機');ok('先看到備份檔',await p.isVisible('#backupFile')&&!(await p.isVisible('#progressCode')));
 await fold(p,'用進度碼搬');await p.click('#makeCode');ok('產生進度碼',(await p.inputValue('#progressCode')).length>100);
 const code=await p.inputValue('#progressCode');ok('備份狀態',await p.waitForTimeout(150).then(()=>val(p,'備份與換手機'))==='今天備份過');
 await p.fill('#eyePlayMin','15').catch(()=>{});await p.evaluate(()=>{LS.eyeCare.playMin=50});await p.click('#restoreCode');await p.waitForTimeout(500);
 ok('還原進度碼',await p.evaluate(()=>LS.eyeCare.playMin===30&&LS.calEvents.length===2&&profile.name==='小怪'),await val(p,'護眼休息'));
 console.log('還原後解鎖',await p.evaluate(()=>parentUnlocked));if(!await p.evaluate(()=>parentUnlocked)){await p.fill('#adminCodeInput','2468').catch(()=>{});await p.evaluate(()=>{document.getElementById('adminCodeInput').value='2468';document.getElementById('adminUnlock').click()});await p.waitForTimeout(300)}
 await p.click('#qrMoveBtn');ok('QR',await p.isVisible('#qrClose'));await p.click('#qrClose');
 // 雲端沒登入
 await fold(p,'雲端自動備份');ok('沒登入只看到登入',await p.isVisible('#cloudLogin')&&!(await p.isVisible('#cloudUpload')));
 await p.click('#cloudRegister');ok('註冊要勾同意',(await p.textContent('#cloudSyncStatus')).includes('勾選'));
 // 連接、孩子檔案、刪除
 await openRow(p,'連接爸媽手機');ok('邀請',await p.isVisible('#inviteCreate'));await fold(p,'家長專區連結');ok('連結',await p.isVisible('#parentLinkCopy'));
 await openRow(p,'孩子檔案');ok('孩子檔案',await p.isVisible('#kidsParent [data-kp=add]')&&await val(p,'孩子檔案')==='1 位');
 await openRow(p,'刪除帳號');await p.click('#delAccountOpen');ok('刪除要輸入',await p.isVisible('#delAccountInput')&&await p.isDisabled('#delAccountGo'));
 await openRow(p,'家長密碼');await p.fill('#parentCodeNew','1357');await p.click('#parentCodeSave');ok('改密碼',await p.evaluate(()=>parentCodeMatches('1357')));
 // 首頁「連接爸媽手機」直達
 await p.click('#parentBackBtn');await p.waitForTimeout(300);await nav();await row(p,'連接爸媽手機').evaluate(e=>e.open=false);
 await p.evaluate(()=>document.getElementById('parentHomeConnect').click());await p.waitForTimeout(500);ok('首頁連接會打開那一列',await row(p,'連接爸媽手機').evaluate(e=>e.open));
 ok('沒有程式錯誤',!p.errs.length,p.errs.join());await ctx.close();
 // 雲端登入狀態
 const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
 const api=r=>{const u=r.request().url();if(!u.includes('/api/'))return r.abort();if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
  const j=u.includes('/login')?{token:'t',email:'a@b.co'}:u.includes('/friends')?{me:{code:'ABC123',enabled:true},friends:[],invites:[]}:u.includes('/phones')?{phones:[1767000000000,1767100000000]}:u.includes('/progress')?{updatedAt:null}:{};return r.fulfill({json:j,headers:H})};
 ({ctx,p}=await open(b,url,{route:api,seed:{'ma-parent-link-v1':JSON.stringify({childToken:'c'})}}));await p.evaluate(()=>__openParentPage('eye'));await unlock(p);await p.waitForTimeout(300);
 await p.click('.pg-btn[data-cat="eye"]');await p.waitForTimeout(700);ok('已連接幾支',await val(p,'連接爸媽手機')==='已連接 2 支',await val(p,'連接爸媽手機'));
 await openRow(p,'備份與換手機');await fold(p,'雲端自動備份');await p.fill('#cloudEmail','a@b.co');await p.fill('#cloudPass','12345678');await p.click('#cloudLogin');await p.waitForTimeout(500);
 ok('登入後換成備份按鈕',await p.isVisible('#cloudUpload')&&!(await p.isVisible('#cloudPass')));await p.check('#cloudAuto');await p.waitForTimeout(150);ok('自動同步狀態',await val(p,'備份與換手機')==='雲端自動');
 if(eng==='chromium')await row(p,'備份與換手機').screenshot({path:'t/out/cloud-in.png',scale:'css'});
 await p.click('#cloudUpload');await p.waitForTimeout(500);ok('上傳',(await p.textContent('#cloudSyncStatus')).includes('上傳完成'),await p.textContent('#cloudSyncStatus'));
 await p.reload();await p.waitForFunction(()=>window.__entryReady);await p.waitForTimeout(2500);await p.evaluate(()=>__openParentPage('eye'));await p.waitForTimeout(300);
 ok('重開後好同學',await val(p,'好同學')==='開放中',await val(p,'好同學'));await openRow(p,'好同學');ok('好同學內容',await p.isVisible('#parentFriendSave'));
 if(eng==='chromium')await row(p,'好同學').screenshot({path:'t/out/friend-in.png',scale:'css'});
 ok('沒有程式錯誤2',!p.errs.length,p.errs.join());await ctx.close();
 // 家長手機：只能看
 ({ctx,p}=await open(b,url,{route:api,seed:{'ma-parent-link-v1':JSON.stringify({parentToken:'x',parentUpdatedAt:null})}}));await p.evaluate(()=>__openParentPage('eye'));await p.waitForTimeout(500);
 await openRow(p,'護眼休息');await p.evaluate(()=>{document.getElementById('eyeSave').click()});ok('家長手機不能改',(await p.evaluate(()=>document.body.textContent)).includes('這裡只能看'));
 ok('家長手機連接狀態',await val(p,'連接爸媽手機')==='已連接孩子');await openRow(p,'朗讀聲音');await p.click('#parentSettingsPanel [data-rate=fast]');await p.waitForTimeout(150);ok('家長手機朗讀可調',(await val(p,'朗讀聲音')).endsWith('快'));
 if(eng==='chromium')await p.screenshot({path:'t/out/parent-phone.png',fullPage:true,scale:'css'});
 ok('沒有程式錯誤3',!p.errs.length,p.errs.join());await ctx.close();
}catch(e){ok('中斷',false,e.message.split('\n').slice(0,4).join(' '))}
await b.close()}s.close();
