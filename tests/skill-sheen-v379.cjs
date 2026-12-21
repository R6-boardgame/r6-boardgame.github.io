// v379: a skill button that can be used gets a light streak sweeping across it every few seconds; a greyed one does not.
// Run: python3 -m http.server 8016 & node tests/skill-sheen-v379.cjs   (R6_VIEW=desktop|phone, R6_CHROME / R6_PLAYWRIGHT / R6_THREE_DIR / R6_TEST_URL / R6_SHOT_DIR optional)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const desk=process.env.R6_VIEW==='desktop',dir=process.env.R6_SHOT_DIR||'/tmp',tag=desk?'desktop':'phone';
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{});
const page=await browser.newPage({viewport:desk?{width:1400,height:900}:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
if(process.env.R6_THREE_DIR)await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\//,r=>r.fulfill({path:process.env.R6_THREE_DIR+'/'+r.request().url().split('three@0.147.0/')[1],contentType:'application/javascript'}));
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof mkBoard==='function'&&!!document.getElementById('sheen379')&&!!R3);
  const setup=op=>page.evaluate(op=>{document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());document.body.dataset.scr='game';
    mkBoard('bank','bomb','A');G.phase='play';G.round=2;G.player='A';G.units=[mkUnit(op,'A',0),mkUnit('mute','D',0)];
    const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!cell(x,y).obst);const a=G.units[0],d=G.units[1];a.x=fl[0][0];a.y=fl[0][1];d.x=fl[fl.length-1][0];d.y=fl[fl.length-1][1];
    a.ap=2;G.sel=a;G.active=null;SCREEN='game';render();},op);
  const sheen=()=>page.evaluate(()=>[...document.querySelectorAll('.ocGB,#dsSkill247,.skill245,#twBtn')].filter(b=>b.getClientRects().length).map(b=>({id:b.id||b.className,dis:b.disabled,anim:getComputedStyle(b,'::after').animationName})));
  await setup('ash');await page.waitForTimeout(400);let r=await sheen();console.log('ready',JSON.stringify(r));
  assert(r.length&&r.every(b=>b.dis||b.anim==='sheen379')&&r.some(b=>!b.dis&&b.anim==='sheen379'),'usable skill button sweeps');
  await page.waitForTimeout(500);await page.screenshot({path:`${dir}/skill-sheen-v379-${tag}.png`});
  await page.evaluate(()=>{G.sel.ch=0;render();});await page.waitForTimeout(300);r=await sheen();console.log('used up',JSON.stringify(r));
  assert(r.every(b=>!b.dis||b.anim==='none'),'greyed skill button has no sweep');
  assert.deepEqual(errors,[]);console.log('PASS: usable skill button sweeps, greyed one does not; no page errors');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
