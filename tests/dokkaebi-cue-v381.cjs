// v381: with Dokkaebi selected (hack unused), enemy body icons get an orbiting glow ring; nobody else sees it.
// Run: python3 -m http.server 8016 & node tests/dokkaebi-cue-v381.cjs   (R6_VIEW=desktop|phone, R6_CHROME / R6_PLAYWRIGHT / R6_THREE_DIR / R6_TEST_URL / R6_SHOT_DIR optional)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const desk=process.env.R6_VIEW==='desktop',dir=process.env.R6_SHOT_DIR||'/tmp',tag=desk?'desktop':'phone';
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{});
const page=await browser.newPage({viewport:desk?{width:1400,height:900}:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
if(process.env.R6_THREE_DIR)await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\//,r=>r.fulfill({path:process.env.R6_THREE_DIR+'/'+r.request().url().split('three@0.147.0/')[1],contentType:'application/javascript'}));
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof hackRing381==='function'&&typeof mkBoard==='function'&&!!R3);
  await page.evaluate(async()=>{document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());document.body.dataset.scr='game';
    mkBoard('bank','bomb','A');G.phase='play';G.round=2;G.player='A';G.units=[mkUnit('dokkaebi','A',0),mkUnit('ash','A',1),mkUnit('mute','D',0),mkUnit('smoke','D',1)];
    const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!cell(x,y).obst);const [a,b,d,e]=G.units;a.x=fl[0][0];a.y=fl[0][1];
    const nb=fl.filter(([x,y])=>(x!==a.x||y!==a.y)&&cheb(x,y,a.x,a.y)<=2);d.x=nb[0][0];d.y=nb[0][1];d.alive=false;b.x=nb[1][0];b.y=nb[1][1];b.alive=false;e.x=nb[2][0];e.y=nb[2][1];
    a.ap=2;G.sel=a;G.active=null;SCREEN='game';render();for(const u of G.units)unit3D(u).seenDead=true;/* bodies the player has seen fall */});
  const step=n=>page.evaluate(async n=>{for(let i=0;i<n;i++){tick3D();await sleep(100);}},n);/* headless renders few frames on its own: step the 3D loop */await step(30);
  const st=()=>page.evaluate(()=>G.units.map(u=>{const f=R3.figs[u.id];return !!(f&&f.hack381&&f.hack381.visible);}));
  const on=await st();console.log('dokkaebi selected',JSON.stringify(on));assert.deepEqual(on,[false,false,true,false],'only the dead enemy gets the ring');
  await page.evaluate(()=>{const f=R3.figs[G.units[2].id],p=f.grp.position;R3.camGoal=null;R3.camera.position.set(p.x+.6,p.y+3.2,p.z+2.2);R3.controls.target.copy(p);R3.controls.update();});await step(3);
  await page.screenshot({path:`${dir}/v381-${tag}.png`});
  await page.evaluate(()=>{G.sel=G.units[3];G.sel=null;});await step(2);assert.deepEqual(await st(),[false,false,false,false],'no ring without Dokkaebi selected');
  await page.evaluate(()=>{G.sel=G.units[0];G.player='D';});await step(2);assert.deepEqual(await st(),[false,false,false,false],'other player never sees it');
  await page.evaluate(()=>{G.player='A';(G.hackedCams={}).A=true;});await step(2);assert.deepEqual(await st(),[false,false,false,false],'gone once hacked');
  assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
