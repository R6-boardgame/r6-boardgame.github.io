// v400: AI grenades never reach the hostage; versus-AI difficulty (easy: one activation fewer, no frags; hard: +1 HP) picked on the review page.
// Run: python3 -m http.server 8016 & node tests/ai-difficulty-v400.cjs  (R6_THREE_DIR=<unpacked three@0.147.0>, R6_SHOT_DIR=<dir>)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof diff400==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 // review page shows the difficulty tile and a tap cycles it
 await g.evaluate(()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());localStorage.removeItem('r6diff400');
  cfg.side='D';cfg.mission='hostage';cfg.map='bank';cfg.picks.D=['mute','kapkan','bandit','smoke','valkyrie'];SCREEN='setup';});
 await g.evaluate(()=>{WZ.seen=6;WZ.step=6;render();});await page.waitForTimeout(600);
 const tile=await g.$('#wiz .pvDiff400');assert.ok(tile,'difficulty tile');assert.match(await tile.innerText(),/普通/);
 if(dir)await page.screenshot({path:dir+'/ai-diff-v400-review.png'});
 await tile.click();await page.waitForTimeout(200);assert.match(await (await g.$('#wiz .pvDiff400')).innerText(),/困難/);assert.equal(await g.evaluate(()=>diff400()),'hard');
 const fits=await g.evaluate(()=>{const r=document.querySelector('#wiz .pvDiff400').getBoundingClientRect(),go=document.querySelector('#wzNext').getBoundingClientRect();return r.bottom<=go.top&&r.right<=innerWidth;});assert.ok(fits,'tile fits above the start button');
 // hard: enemy +1 HP at start
 const hp=await g.evaluate(()=>{CINE.on=false;document.querySelector('#wiz')&&(document.querySelector('#wiz').hidden=true);mkBoard('bank','hostage','D');addTeams(['ash','sledge','thermite','iq','thatcher'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,false,true);
  SCREEN='game';R3.hq=false;depGoOn396=()=>{};const before=alive('A').map(u=>u.hp);autoDefSetup('D');startPlay();return [before,alive('A').map(u=>u.hp),G.diff400];});
 assert.equal(hp[2],'hard');hp[0].forEach((v,i)=>assert.equal(hp[1][i],v+1));
 // grenades keep clear of the hostage
 const hs=await g.evaluate(()=>{const h=G.hostage;return [hostSafe400(h.x,h.y),hostSafe400(h.x+1,h.y),hostSafe400(h.x+2,h.y),hostSafe400(h.x+2,h.y,2)];});
 assert.deepEqual(hs,[false,false,true,false]);
 assert.equal(await g.evaluate(()=>{G.diff400='easy';return aiEasy400();}),true);
 assert.deepEqual(errors,[]);console.log('ok');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
