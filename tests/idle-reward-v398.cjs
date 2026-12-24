// v398: a match where you barely act pays ×0.3, gives no mastery XP, no trophies on a win and only counting achievements; match-end unlocks don't toast.
// Run: python3 -m http.server 8016 & node tests/idle-reward-v398.cjs  (R6_THREE_DIR=<unpacked three@0.147.0> to serve three locally)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{for(const acts of [0,4]){const ctx=await browser.newContext({userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof idle398==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
  mkBoard('bank','hostage','D');addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,false,true);
  autoDefSetup&&autoDefSetup('D');SCREEN='game';R3.hq=false;startPlay();});
 await g.waitForFunction(()=>G.phase==='play',null,{timeout:30000});await page.waitForTimeout(800);
 const r=await g.evaluate(async acts=>{G._myAct398=acts;const mx0=JSON.stringify(ECO.mx||{}),rn0=ECO.rn|0,tr0=trN(),got0=Object.keys(AS.got).length;let toasts=0;const _a=atNext;
  G.units.filter(u=>u.side==='A').forEach(u=>{u.alive=false;u.hp=0;});finish('D','時間耗盡，人質沒有被救出');await new Promise(r=>setTimeout(r,2500));
  return {idle:idle398(),earn:G._eco.earn,lines:G._eco.lines.map(l=>l[0]),mxSame:JSON.stringify(ECO.mx||{})===mx0,rn:(ECO.rn|0)-rn0,tr:trN()-tr0,
   newAch:(G._newAch||[]),toast:!!document.querySelector('#achToast.show'),names:document.querySelector('#anal .anN398')?.textContent||''};},acts);
 console.log(acts,JSON.stringify(r));
 if(acts===0){assert.equal(r.idle,true);assert.equal(r.earn,150);assert.equal(r.rn,150);assert.equal(r.mxSame,true);assert.equal(r.tr,0);assert.ok(r.newAch.every(id=>['first','vet','owl','mime','lose5','streakL'].includes(id)));assert.ok(r.lines.some(l=>/幾乎沒有行動/.test(l)));}
 else{assert.equal(r.idle,false);assert.equal(r.earn,500);assert.equal(r.mxSame,false);assert.ok(r.tr>0);assert.ok(r.newAch.length>1);}
 assert.equal(r.toast,false);
 if(dir)await page.screenshot({path:dir+`/idle-v398-${acts}.png`});
 assert.deepEqual(errors,[]);await ctx.close();}
 console.log('ok');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
