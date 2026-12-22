// v382: flashbang / Blitz flash shield light up every square in the area of effect with a white burst + a quick screen flash.
// Run: python3 -m http.server 8016 & node tests/flash-burst-v382.cjs   (R6_VIEW=desktop|phone, R6_CHROME / R6_PLAYWRIGHT / R6_THREE_DIR / R6_TEST_URL / R6_SHOT_DIR optional)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const desk=process.env.R6_VIEW==='desktop',dir=process.env.R6_SHOT_DIR||'/tmp',tag=desk?'desktop':'phone';
(async()=>{const browser=await chromium.launch(Object.assign(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{},{args:['--enable-unsafe-swiftshader']}));
const page=await browser.newPage({viewport:desk?{width:1400,height:900}:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
if(process.env.R6_THREE_DIR)await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\//,r=>r.fulfill({path:process.env.R6_THREE_DIR+'/'+r.request().url().split('three@0.147.0/')[1],contentType:'application/javascript'}));
const poll=async(fn,ms)=>{for(let t=0;t<ms;t+=40){if(await page.evaluate(fn))return;await page.waitForTimeout(40)}throw new Error('timeout '+fn)};
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/?mini=0',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof flashFX382==='function'&&typeof mkBoard==='function'&&!!R3&&!!window.THREE);
  await page.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
  const setup=async(op)=>page.evaluate(op=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.player='A';
    G.units=[mkUnit(op,'A',0),mkUnit('kapkan','D',0),mkUnit('smoke','D',1)];const P=[[5,8],[9,8],[10,9]];G.units.forEach((u,i)=>{u.x=P[i][0];u.y=P[i][1];u.fd=i?[-1,0]:[1,0];u.hidden=false;u.hp=9;u.ap=2});
    G.flash=2;G.sel=G.units[0];G.active=G.units[0];SCREEN='game';document.body.dataset.scr='game';render();update3D();R3.intro=null;
    const c=G.units[1],snap=()=>{const P=new THREE.Vector3(cwx(c.x,c.y)-3,8.5,cwz(c.x,c.y)+6.5),T=new THREE.Vector3(cwx(c.x,c.y)-1.5,0,cwz(c.x,c.y));R3.camGoal={p:P,t:T};R3.camera.position.copy(P);R3.controls.target.copy(T);R3.controls.update();};snap();
    if(!window._fx0)window._fx0=flashFX382;flashFX382=function(e){snap();return window._fx0(e);};},op);
  // flashbang
  await setup('sledge');await page.waitForTimeout(1500);
  await page.evaluate(()=>{window.done=throwGadget(G.units[0],'flash',9,8).then(()=>true,e=>String(e))});
  await poll(()=>!!document.querySelector('.flash382'),8000);
  for(let i=0;i<5;i++)await page.screenshot({path:`${dir}/flash382-閃光彈-${tag}-${i}.jpg`,quality:85});
  const r1=await page.evaluate(()=>{const e=(G.fxq||[]).find(e=>e.k==='flash382');return {n:e&&e.cells.length,stun:G.units[1].stun&&G.units[2].stun};});
  console.log('flashbang',JSON.stringify(r1));assert.ok(r1.n>=6&&r1.n<=9&&r1.stun);
  await page.waitForTimeout(1600);assert.equal(await page.evaluate(()=>!!document.querySelector('.flash382')),false);
  // Blitz flash shield
  await setup('blitz');await page.waitForTimeout(1500);
  await page.evaluate(()=>{window.done=UG.blitz(G.units[0],6,8).then(()=>true,e=>String(e))});
  await poll(()=>!!document.querySelector('.flash382'),4000);
  for(let i=0;i<5;i++)await page.screenshot({path:`${dir}/flash382-閃光盾-${tag}-${i}.jpg`,quality:85});
  const r2=await page.evaluate(()=>{const e=(G.fxq||[]).find(e=>e.k==='flash382');return {n:e&&e.cells.length,stun:G.units[1].stun};});
  console.log('blitz',JSON.stringify(r2));assert.ok(r2.n>10&&r2.stun);
  // an old event (reconnect) does not replay
  assert.equal(await page.evaluate(()=>{document.querySelectorAll('.flash382').forEach(e=>e.remove());fxPlay({k:'flash382',cells:[[5,5]],x:5,y:5,ts:Date.now()-60000});return !!document.querySelector('.flash382');}),false);
  await page.waitForTimeout(1200);assert.deepEqual(errors,[]);console.log('PASS',tag);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
