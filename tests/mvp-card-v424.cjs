// v424: the results screen shows an MVP card with portrait, name and stats.
// python3 -m http.server 8016 & node tests/mvp-card-v424.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof mvpCard424==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));
  mkBoard('bank','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';G.round=4;SCREEN='game';G.player='A';CINE.on=false;
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));G.units.forEach((u,i)=>{[u.x,u.y]=fl[20+i*9];});
  const ash=G.units.find(u=>u.op==='ash');ST(ash).k=2;ST(ash).dmg=7;ST(ash).gad=1;ST(ash).shots=5;ST(ash).hits=4;
  G.units.filter(u=>u.side==='D').forEach(u=>{u.alive=false;u.hp=0;});G.over=true;G.win='A';showAnalysis('A','防守方全員陣亡');await w(1200);
  const c=document.querySelector('#anal .mvp424'),img=c&&c.querySelector('img.art');
  return {has:!!c,name:c&&c.querySelector('.nm').textContent,txt:c&&c.innerText,imgOk:!!img&&img.complete&&img.naturalWidth>0,h:c&&c.getBoundingClientRect().height};});
 await tab.screenshot({path:`${shots}/v424-${view}-MVP.png`});
 console.log(JSON.stringify({r,errors}));
 assert(r.has,'MVP card shown');assert.equal(r.name,'Ash');assert(r.imgOk,'portrait loaded');assert(/2/.test(r.txt)&&/7/.test(r.txt));
 assert.deepEqual(errors,[]);console.log('PASS: MVP card v424 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
