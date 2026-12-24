// v396: a deployment step that has just been finished, by hand or by "set up for me", opens the next one; going back stays put. Isolated guest browser.
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{for(const v of ['phone','desktop']){if(process.env.R6_VIEW&&process.env.R6_VIEW!==v)continue;
 const ctx=await browser.newContext(v==='phone'?{userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&/TypeError|ReferenceError/.test(m.text()))errors.push(m.text());});
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof step388==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 const start=(side,extra)=>g.evaluate(([side,extra])=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
  mkBoard('bank','bomb',side,extra);addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,side==='A',side==='D');
  G.sel=G.units.find(u=>u.side===side);G.mode='move';SCREEN='game';R3.hq=false;render();R3.intro=null;setView('top',true);},[side,extra||null]);
 const step=()=>g.evaluate(()=>step388()),wait=ms=>page.waitForTimeout(ms),go=()=>g.evaluate(()=>$('#go').click()),label=()=>g.evaluate(()=>$('#go').textContent);
 const reach=n=>g.waitForFunction(n=>step388()===n&&!G.busy,n,{timeout:8000});
 // three taps set everything up, the fourth starts the match
 await start('D');await wait(300);assert.equal(await label(),'幫我擺好');assert.equal(await g.evaluate(()=>new Promise(res=>{const d=depStep388;depStep388=function(n){d(n);depStep388=d;$('#go').click();res(step388()===2&&['wire','shield','bpcam'].some(k=>G[k]>0));};$('#go').click();$('#go').click();})),true,'a tap right after the page changed is ignored');
 await wait(500);await go();await reach(3);assert.equal(await g.evaluate(()=>G.rearr??5),5);await wait(600);assert.equal(await label(),'幫我擺好');await go();await wait(700);assert.deepEqual([await step(),await label()],[3,'完成部署']);
 // going back by hand stays there, also after an ordinary redraw or picking an operator up again
 for(const n of [1,2]){await g.evaluate(n=>document.querySelector(`[data-st="${n}"]`).click(),n);await wait(900);await g.evaluate(()=>render());await wait(500);assert.equal(await step(),n);assert.equal(await label(),'下一步');}
 await g.evaluate(()=>document.querySelector('[data-st="1"]').click());await g.evaluate(async()=>{const u=alive('D')[0];await onCell(u.x,u.y);const c=curTargets()[0];await onCell(...c);});await wait(900);assert.equal(await step(),1,'moving someone on a finished page stays');
 await g.evaluate(()=>document.querySelector('[data-st="3"]').click());await wait(100);await go();await g.waitForFunction(()=>G.phase==='play'&&step388()===0,null,{timeout:15000});
 assert.deepEqual(errors,[]);await ctx.close();}
 // by hand, and with 返回 across the page change; a facing still to be confirmed holds the page
 {const v='desktop';const ctx=await browser.newContext({viewport:{width:1100,height:700}});if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());const g=await ctx.newPage();await g.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await g.waitForFunction(()=>typeof depGoOn396==='function'&&!!R3,null,{timeout:60000});
 const r=await g.evaluate(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),out=[];CINE.on=false;R3.renderer.render=()=>{};document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot').forEach(e=>e.remove());mkBoard('bank','bomb','D');addTeams(['ash'],['rook','doc','smoke','vigil','pulse'],INV_DEF.A,INV_DEF.D,false,true);G.sel=G.units.find(u=>u.side==='D');G.mode='move';SCREEN='game';render();
  for(let i=0;i<5;i++){out.push(step388());await onCell(...curTargets()[i*7]);}await wait(900);out.push(step388());
  $('#undo391').click();await wait(900);out.push(step388(),unplaced().length);await onCell(...curTargets()[3]);await wait(900);out.push(step388());
  G.wire=0;G.bpcam=0;G.shield=1;render();setMode('shield');onCell(...curTargets()[5]);await wait(900);out.push(step388(),G.mode);document.querySelector('.conf369').click();await wait(1000);out.push(step388());return out;});
 assert.deepEqual(r,[1,1,1,1,1,2,1,1,2,2,'shdir',3]);await ctx.close();}
 console.log('PASS: deployment goes on by itself');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
