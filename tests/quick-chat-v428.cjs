// v428: quick messages in online / bot matches.
// python3 -m http.server 8016 & node tests/quick-chat-v428.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof qmTick428==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};
  mkBoard('bank','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';SCREEN='game';G.player='A';CINE.on=false;
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));G.units.forEach((u,i)=>{[u.x,u.y]=fl[20+i*9];});render();
  qmTick428();out.noBtnOffline=!document.getElementById('qmBtn428');
  // fake online: in-memory doc store
  const docs={},subs={};const fake={doc:p=>({set:d=>{docs[p]=d;(subs[p]||[]).forEach(f=>f({exists:true,data:()=>d}));return Promise.resolve();},onSnapshot:f=>{(subs[p]=subs[p]||[]).push(f);return ()=>{subs[p]=subs[p].filter(x=>x!==f);};}})};
  window.NET=NET=Object.assign(NET||{},{db:fake,code:'TST1',me:'me1',opp:{name:'對面玩家',id:'x'}});G.net=true;qmTick428();
  out.btn=!!document.getElementById('qmBtn428');document.getElementById('qmBtn428').click();await w(100);
  out.items=[...document.querySelectorAll('#qmP428 button')].map(b=>b.textContent);
  document.querySelectorAll('#qmP428 button')[0].click();await w(100);out.sent=docs['qm/TST1'];out.mine=[...document.querySelectorAll('.qmB428.me')].map(b=>b.innerText);
  fake.doc('qm/TST1').set({by:'other',i:7,t:Date.now()+5});await w(150);out.got=[...document.querySelectorAll('.qmB428:not(.me)')].map(b=>b.innerText);
  fake.doc('qm/TST1').set({by:'other',i:'<img>',t:Date.now()+10});await w(100);out.gotBad=document.querySelectorAll('.qmB428:not(.me)').length;
  return out;});
 await tab.screenshot({path:`${shots}/v428-${view}-快捷訊息.png`});
 const r2=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('qmBtn428').click();await w(100);const p=!!document.getElementById('qmP428');return {panel:p};});
 await tab.screenshot({path:`${shots}/v428-${view}-快捷訊息選單.png`});
 console.log(JSON.stringify({r,r2,errors}));
 assert(r.noBtnOffline);assert(r.btn);assert.equal(r.items.length,9);assert.equal(r.sent.i,0);assert.equal(r.sent.by,'me1');
 assert(/好球/.test(r.mine[0]));assert(r.got.some(t=>/對面玩家/.test(t)&&/GG/.test(t)));assert.equal(r.gotBad,1,'non-number index ignored');assert(r2.panel);
 assert.deepEqual(errors,[]);console.log('PASS: quick chat v428 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
