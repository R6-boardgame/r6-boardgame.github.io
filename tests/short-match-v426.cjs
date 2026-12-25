// v426: short match (4 rounds) option on the timing step of the vs-computer wizard.
// python3 -m http.server 8016 & node tests/short-match-v426.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof len426==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));WZ.step=5;renderWiz();await w(300);
  const btn=document.querySelector('#wiz .len426 [data-len426="1"]');const out={shown:!!btn};if(btn)btn.click();out.cfg=cfg.short426;out.ls=localStorage.getItem('r6short426');
  document.querySelector('#wiz .len426').scrollIntoView({block:'center'});return out;});
 await tab.screenshot({path:`${shots}/v426-${view}-短局.png`});
 const r2=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('wiz').hidden=true;
  cfg.side='A';cfg.map='bank';cfg.mission='bomb';cfg.picks.A=['sledge','ash','thermite','thatcher','twitch'];SCREEN='game';newGame();for(const s of [1,2,3])try{depFill388(s);}catch(e){}
  await w(100);startPlay();await w(300);const a=G.maxRounds;cfg.short426=false;newGame();for(const s of [1,2,3])try{depFill388(s);}catch(e){}startPlay();await w(200);return {short:a,std:G.maxRounds};});
 console.log(JSON.stringify({r,r2,errors}));
 assert(r.shown);assert.equal(r.cfg,true);assert.equal(r.ls,'1');assert.equal(r2.short,4);assert.equal(r2.std,6);
 assert.deepEqual(errors,[]);console.log('PASS: short match v426 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
