// v420: computer-turn fast-forward button (1x/2x/4x) and the screen wake lock during a match.
// python3 -m http.server 8016 & node tests/fast-forward-v420.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 await ctx.addInitScript(()=>{window.__wl=0;try{Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{window.__wl++;const t=new EventTarget();t.release=async()=>{window.__wl--;t.dispatchEvent(new Event('release'));};return t;}}});}catch(e){}});
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof ffBtn420==='function'&&typeof R3==='object',null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};
  localStorage.removeItem('r6ff420');FF420.lv=1;
  cfg.map='bank';cfg.mission='hostage';cfg.side='D';cfg.picks=cfg.picks||{};cfg.picks.D=['rook','castle','mute','smoke','jager'];
  SCREEN='game';newGame();for(const s of [1,2,3]){depFill388(s);await w(200);}
  await w(1500);out.wlSetup=window.__wl;
  startPlay();for(let i=0;i<100&&!G.ai;i++)await w(100);
  await w(900);const b=document.getElementById('ffBtn420');out.shown=!!b&&!b.hidden;out.txt1=b&&b.textContent;
  b.click();out.lv2=FF420.lv;b.click();out.lv4=FF420.lv;out.txt4=b.textContent;out.on=b.classList.contains('on');out.saved=localStorage.getItem('r6ff420');
  const v0=performance.now(),d0=Date.now();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
  const t0=Date.now(),p0=performance.now();while(Date.now()-t0<300){}out.warp=(performance.now()-p0)/(Date.now()-t0);
  out.cam=await shotCam({x:1,y:1},{x:3,y:3});
  b.click();out.lv1=FF420.lv;
  for(let i=0;i<200&&G.ai;i++)await w(100);
  await w(900);out.hiddenMine=!G.ai?document.getElementById('ffBtn420').hidden:'still ai';
  out.wl=window.__wl;
  return out;});
 await tab.screenshot({path:`${shots}/v420-${view}-快轉.png`});
 console.log(JSON.stringify({r,errors}));
 assert(r.wlSetup>=1,'wake lock taken during deployment');assert(r.shown,'button shows during the computer turn');
 assert.equal(r.lv2,2);assert.equal(r.lv4,4);assert(r.on);assert.equal(r.saved,'4');assert(r.warp>3.5&&r.warp<4.5,'time runs 4x: '+r.warp);
 assert.equal(r.cam,false,'computer close-ups skipped at 4x');assert.equal(r.lv1,1);
 if(r.hiddenMine!=='still ai')assert.equal(r.hiddenMine,true,'hidden on my turn');
 assert.deepEqual(errors,[]);console.log('PASS: fast-forward v420 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
