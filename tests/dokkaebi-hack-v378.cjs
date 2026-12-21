// v378: Dokkaebi "hack cameras" pops a 2-second full-screen Dokkaebi card (static in, emblem over blocky noise, static out) on every player's screen.
// Run: python3 -m http.server 8016 & node tests/dokkaebi-hack-v378.cjs   (R6_VIEW=desktop|phone, R6_CHROME / R6_PLAYWRIGHT / R6_THREE_DIR / R6_TEST_URL / R6_SHOT_DIR optional)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict'),fs=require('fs');
const desk=process.env.R6_VIEW==='desktop',dir=process.env.R6_SHOT_DIR||'/tmp',tag=desk?'desktop':'phone';
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{});
const page=await browser.newPage({viewport:desk?{width:1400,height:900}:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
if(process.env.R6_THREE_DIR)await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\//,r=>r.fulfill({path:process.env.R6_THREE_DIR+'/'+r.request().url().split('three@0.147.0/')[1],contentType:'application/javascript'}));
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof hackFX378==='function'&&typeof mkBoard==='function'&&!!R3);
  const r=await page.evaluate(async()=>{document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());document.body.dataset.scr='game';
    mkBoard('bank','bomb','A');G.phase='play';G.round=2;G.player='A';G.units=[mkUnit('dokkaebi','A',0),mkUnit('mute','D',0)];
    const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!cell(x,y).obst);const a=G.units[0],d=G.units[1];a.x=fl[0][0];a.y=fl[0][1];
    const nb=fl.find(([x,y])=>(x!==a.x||y!==a.y)&&cheb(x,y,a.x,a.y)<=1);d.x=nb[0];d.y=nb[1];d.alive=false;a.ap=2;G.sel=a;G.active=null;SCREEN='game';render();
    const can=canHack(a);skillHack(a);await sleep(60);const ov=document.getElementById('hackOv378');
    return {can,ov:!!ov,fx:(G.fxq||[]).some(e=>e.k==='hack378'),hacked:!!G.hackedCams?.A,full:ov&&(()=>{const b=ov.getBoundingClientRect();return b.width===innerWidth&&b.height===innerHeight;})()};});
  console.log(JSON.stringify(r));assert(r.can&&r.ov&&r.fx&&r.hacked&&r.full,'overlay shows full screen and the event is queued for the other players');
  await page.waitForTimeout(3600);assert.equal(await page.evaluate(()=>!!document.getElementById('hackOv378')),false,'overlay gone after ~3 s');
  // remote side: a fresh event from the other player plays; an old one (reconnect) does not
  const rem=await page.evaluate(()=>{fxPlay({k:'hack378',ts:Date.now()-60000});const old=!!document.getElementById('hackOv378');fxPlay({k:'hack378',ts:Date.now()});const fresh=!!document.getElementById('hackOv378');return {old,fresh};});
  assert.deepEqual(rem,{old:false,fresh:true});await page.waitForTimeout(3200);
  assert.deepEqual(errors,[]);console.log('PASS: hack -> full-screen Dokkaebi card with static, synced via fxEv, gone after ~3 s; no page errors');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
