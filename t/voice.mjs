import {open,ok,end,close} from './lib.mjs';
// 20 秒的靜音 WAV，當成合成回來的音檔
const n=8000*20,wav=Buffer.alloc(44+n,128);wav.write('RIFF',0);wav.writeUInt32LE(36+n,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(n,40);
let mode='ok',delay=0;const asked=[];
const tts=async r=>{asked.push(new URL(r.request().url()).searchParams.get('text'));if(delay)await new Promise(x=>setTimeout(x,delay));
  return mode==='ok'?r.fulfill({status:200,contentType:'audio/wav',headers:{'access-control-allow-origin':'*'},body:wav}).catch(()=>{}):r.fulfill({status:502,headers:{'access-control-allow-origin':'*'},body:'{}'}).catch(()=>{})};
const init=()=>{
  window.__playing=0;window.__say=[];window.__cancel=0;
  const AC=window.AudioContext||window.webkitAudioContext,o=AC.prototype.createBufferSource;
  AC.prototype.createBufferSource=function(){const s=o.call(this),st=s.start.bind(s),sp=s.stop.bind(s);let on=false;
    s.start=(...a)=>{if(s.buffer&&s.buffer.duration>1){on=true;window.__playing++}return st(...a)};
    s.stop=(...a)=>{if(on){on=false;window.__playing--}return sp(...a)};return s};
  class U{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=U;
  const syn={speaking:false,pending:false,paused:false,getVoices:()=>[{name:'Mei-Jia',lang:'zh-TW',localService:true},{name:'Samantha',lang:'en-US',localService:true}],
    speak(u){window.__say.push(u.text);this.speaking=true},cancel(){this.speaking=false;window.__cancel++},pause(){},resume(){},addEventListener(){}};
  Object.defineProperty(window,'speechSynthesis',{value:syn,configurable:true});
};
const {p,ctx}=await open(3,init,tts);
const st=()=>p.evaluate(()=>({n:window.__playing,say:window.__say.slice(),sp:speechSynthesis.speaking,toast:(t=>t&&t.style.display!=='none'?t.textContent:'')(document.getElementById('edgeVoiceToast')),ac:window.__edgeLastStatus}));
const tap=async f=>{await p.evaluate(f=>{let b=document.getElementById('zz');if(!b){b=document.createElement('button');b.id='zz';b.style.cssText='position:fixed;top:0;left:0;z-index:999999;width:60px;height:60px';document.body.appendChild(b)}b.onclick=new Function(f)},f);await p.click('#zz')};
await tap(`speakQuestion({q:'3/4 加 1/4 等於多少？',subj:'數學'})`);await p.waitForTimeout(900);
let s=await st();ok('分數唸成幾分之幾',/4分之3.*4分之1/.test(asked.at(-1)),asked.at(-1));ok('神經語音有播',s.n===1,JSON.stringify(s));
await tap(`speakText('apple','en-US')`);await p.waitForTimeout(300);s=await st();ok('改唸英文時神經語音會停',s.n===0&&s.sp,JSON.stringify(s));
delay=1500;await tap(`speakText('第二句話在這裡','zh-TW')`);await p.waitForTimeout(400);s=await st();ok('神經語音合成中，前面的英文要先停',!s.sp,JSON.stringify(s));
await p.waitForTimeout(1600);delay=1500;await tap(`speakText('第三句話在這裡','zh-TW')`);await p.waitForTimeout(400);s=await st();ok('按新的朗讀，舊的神經語音馬上停',s.n===0,JSON.stringify(s));
await p.waitForTimeout(1600);delay=0;mode='bad';await tap(`speakText('這句合成失敗','zh-TW')`);await p.waitForTimeout(900);s=await st();
ok('失敗有退回瀏覽器聲音',s.say.at(-1)==='這句合成失敗',JSON.stringify(s));ok('退回的說明看得到',/退回瀏覽器/.test(s.toast),JSON.stringify(s));
mode='ok';const long='這是一段很長的短文，'.repeat(25);await tap(`window.__say=[];speakText(${JSON.stringify(long)},'zh-TW')`);await p.waitForTimeout(900);s=await st();
ok('太長的內容不會只唸前面',asked.at(-1)===long||s.say.length>0||asked.filter(x=>x&&x.startsWith('這是一段')).join('').length>=long.length,`送出 ${asked.at(-1).length} 字`);
await p.evaluate(()=>stopSpeaking());
// 練習：唸題時作答，聲音要停
await p.evaluate(()=>{__showPage('quiz');quizSubject='自然';setQuizGrade(3)});await p.click('#startQuiz');await p.waitForTimeout(500);await close(p);
await p.click('#qHintRow .speak-btn');await p.waitForTimeout(900);s=await st();ok('朗讀題目有播',s.n===1,JSON.stringify(s));
await p.locator('#qOpts .opt').nth(await p.evaluate(()=>quizQs[quizIdx].ans)).click();await p.waitForTimeout(300);s=await st();ok('作答後朗讀會停',s.n===0,JSON.stringify(s));
await p.evaluate(()=>stopSpeaking());await p.waitForTimeout(1500);await close(p);
await p.click('#qHintRow .speak-btn');await p.waitForTimeout(900);await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(200);s=await st();ok('切到別的 App 朗讀會停',s.n===0,JSON.stringify(s));
ok('沒有程式錯誤',!p.errs.length,p.errs.join('|'));await ctx.close();
// 一年級自動唸題
{const {p,ctx}=await open(1,init,tts);await p.evaluate(()=>{__showPage('quiz');quizSubject='數學';setQuizGrade(1)});await p.click('#startQuiz');await p.waitForTimeout(1500);await close(p);
 const a=await p.evaluate(()=>({n:window.__playing,zy:/[\u3105-\u3129]/.test(quizQs[quizIdx].q)}));ok('一年級會自動唸題',a.n===1||a.zy,JSON.stringify(a));
 await p.locator('#qOpts .opt').nth(await p.evaluate(()=>quizQs[quizIdx].ans)).click();await p.waitForTimeout(300);ok('一年級作答後會停',await p.evaluate(()=>window.__playing)===0);
 ok('一年級沒有程式錯誤',!p.errs.length,p.errs.join('|'));await ctx.close()}
await end();
