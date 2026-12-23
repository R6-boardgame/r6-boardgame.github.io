// v386: drone squares (place + drive, regular drone and Twitch shock drone) use a coloured frame + drone badge, not tgtIM boxes.
// Isolated guest browser; no account or production save is used.
//   python3 -m http.server 8016 & node tests/drone-cells-v386.cjs
// Optional: R6_THREE_DIR=<unpacked three@0.147.0 package>, R6_SHOT_DIR for screenshots, R6_VIEW=phone|desktop.
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',SHOT=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{
 const VIEWS=[['phone',{...devices['iPhone 13'],viewport:{width:390,height:844}}],['desktop',{viewport:{width:1400,height:900}}]].filter(([n])=>!process.env.R6_VIEW||n===process.env.R6_VIEW);
 for(const [name,view] of VIEWS){
  const ctx=await browser.newContext(view);
  if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'text/javascript'}));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
  let g=page;if(/portrait\.html/.test(page.url()))g=await (await page.waitForSelector('#r6PortraitFrame')).contentFrame();
  await g.waitForFunction(()=>typeof droneCells386==='function'&&!!R3,null,{timeout:60000});
  await g.addStyleTag({content:'#boot{display:none!important}'});
  await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO').forEach(e=>e.remove());
   mkBoard('bank','bomb','A',null);addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
   G.sel=G.units.find(u=>u.side==='A');SCREEN='game';R3.hq=false;render();autoDeploy257();startPlay();});
  await g.waitForFunction(()=>G.phase==='play');
  const look=()=>g.evaluate(()=>{const t=curTargets();let fr=0,ic=0;R3.dynG.children.forEach(o=>{if(o.material&&o.material.type==='ShaderMaterial'&&o.userData.cell)fr++;else if(o.material&&o.material.map&&o.renderOrder===15)ic++;});
   return {n:t.length,fr,ic,tg:R3.tgtIM.count,hl:t.every(([x,y])=>R3.hl.has(x+','+y)),col:fr?[...R3.dynG.children.find(o=>o.material&&o.material.type==='ShaderMaterial'&&o.userData.cell).material.uniforms.c.value.toArray()]:null};});
  const chk=(r,what,tw)=>{assert(r.n>0,what+' has squares');assert.equal(r.fr,r.n,what+' frame per square');assert.equal(r.ic,r.n,what+' badge per square');assert.equal(r.tg,0,what+' no old boxes');assert(r.hl,what+' squares clickable');assert.equal(r.col[0]>.5,!!tw,what+' colour');};
  const snap=async n=>{await g.waitForTimeout(1200);await page.screenshot({path:`${SHOT}/v386-${name}-${n}.png`});};
  await g.evaluate(()=>{G.player='A';const u=G.units.find(q=>q.op==='ash');G.sel=u;G.active=null;commit(u);G.mode='drone';render();followCam(u);});
  chk(await look(),'drone place');await snap('1-drone-place');
  await g.evaluate(async()=>{const t=droneTargets(G.sel);await onCell(t[0][0],t[0][1]);});
  assert.equal(await g.evaluate(()=>!!dmOf()&&G.mode),'dronemove');
  chk(await look(),'drone move');await snap('2-drone-move');
  const moved=await g.evaluate(async()=>{const d=dmOf(),t=curTargets().find(([x,y])=>x!==d.x||y!==d.y);await onCell(t[0],t[1]);const d2=dmOf()||G.gadgets.find(q=>q.type==='drone');return d2.x===t[0]&&d2.y===t[1];});
  assert(moved,'tapping a framed square drives the drone');
  await g.evaluate(async()=>{if(dmOf())await droneFinish(G.sel,true);G.scanFx=null;const u=G.units.find(q=>q.op==='twitch');G.sel=u;G.active=null;G.busy=false;u.mp=3;commit(u);G.mode='twdeploy';render();followCam(u);});
  await g.waitForFunction(()=>curTargets().length>0,null,{timeout:5000});chk(await look(),'shock drone place',true);await snap('3-tw-place');
  await g.evaluate(async()=>{const u=G.sel;const t=twDeployTargets(u);await twDeploy(u,t[0][0],t[0][1]);u.twControl=true;G.mode='twmove';render();followCam(twDrone(u));});
  chk(await look(),'shock drone move',true);await snap('4-tw-move');
  await g.evaluate(()=>{G.mode='twshoot';render();});assert.equal((await look()).fr,0,'attack mode keeps its own red look');
  await g.evaluate(()=>{const u=G.units.find(q=>q.op==='sledge');G.sel=u;G.mode='move';render();});assert.equal((await look()).fr,0,'normal move untouched');
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',name);
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
