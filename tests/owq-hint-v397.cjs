// v397: after "end phase" asks for overwatch directions, the panel says so and the main button ends with current facing.
// Run: python3 -m http.server 8016 & node tests/owq-hint-v397.cjs  (R6_THREE_DIR=<unpacked three@0.147.0> to serve three locally)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof owqAll397==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
  mkBoard('bank','bomb','A');addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
  autoDeploy257&&autoDeploy257();SCREEN='game';R3.hq=false;startPlay();});
 await g.waitForFunction(()=>G.phase==='play'&&curSide()==='A'&&!G.busy,null,{timeout:30000});
 await g.evaluate(()=>{const us=alive('A').filter(u=>u.x>=0).slice(0,2);us.forEach(u=>{u.activated=true;u.overwatch=false;});G.acts=2;render();endPhase();});
 const st=await g.evaluate(()=>({mode:G.mode,n:G.owq&&G.owq.length,txt:document.querySelector('.panel .status')?.innerText,btn:document.querySelector('#endphase')?.innerText}));
 assert.equal(st.mode,'owq');assert.match(st.txt,/選監視方向/);assert.match(st.btn,/照目前朝向結束/);
 if(dir)await page.screenshot({path:dir+'/owq-v397.png'});
 await g.click('#endphase');await page.waitForTimeout(500);
 const after=await g.evaluate(()=>({mode:G.mode,owq:G.owq,side:curSide(),ow:alive('A').filter(u=>u.activated).every(u=>u.overwatch)}));
 assert.notEqual(after.mode,'owq');assert.equal(after.owq,null);assert.equal(after.ow,true);
 assert.deepEqual(errors,[]);console.log('ok',JSON.stringify(st),JSON.stringify(after));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
