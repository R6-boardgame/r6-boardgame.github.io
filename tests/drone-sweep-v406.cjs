// v406: a drone scan is a red line turning clockwise around the drone; defenders it marks pop up only when the line reaches them.
// Isolated guest browser; no account or production save is used.
//   python3 -m http.server 8016 & node tests/drone-sweep-v406.cjs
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
  await g.waitForFunction(()=>typeof sweepFX406==='function'&&!!R3,null,{timeout:60000});
  await g.addStyleTag({content:'#boot{display:none!important}'});
  const setup=await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO').forEach(e=>e.remove());
   mkBoard('bank','bomb','A',null);addTeams(['ash','twitch','sledge','thermite','iq'],['jager','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
   G.sel=G.units.find(u=>u.side==='A');SCREEN='game';R3.hq=false;render();autoDeploy257();startPlay();G.player='A';
   // a defender nobody sees, and a drone square in his room two or more squares west of him (the line starts north and turns east first)
   const pre=sees('A');for(const t of alive('D')){if(pre.has(t.id)||!cell(t.x,t.y).indoor||NOLOC.has(t.op))continue;const room=roomOf(t.x,t.y).filter(([a,b])=>!unitAt(a,b)&&!blocks(cell(a,b)));
     const s=room.filter(([a,b])=>a<=t.x-2&&Math.abs(b-t.y)<=1)[0];if(!s)continue;
     const u=G.units.find(q=>q.op==='ash');G.active=u;G.sel=u;G.gadgets.push({type:'drone',x:s[0],y:s[1],side:'A',alive:true,moving:true,mp:0,by:u.id});G.mode='dronemove';render();return {id:t.id,dx:s[0],dy:s[1],tx:t.x,ty:t.y};}
   return null;});
  assert(setup,'found a hidden defender with room for a drone');
  await g.evaluate(()=>{window.PINS=new Set();const p0=pin3D,r0=update3D;pin3D=(x,y)=>{PINS.add(x+','+y);return p0(x,y);};update3D=function(){PINS=new Set();return r0.apply(this,arguments);};});
  const fig=()=>g.evaluate(([id,k])=>({vis:PINS.has(k)||!!(R3.figs[id]&&R3.figs[id].grp.visible),spot:G.units.find(u=>u.id===id).spotted|0,held:!!R3.evc}),[setup.id,setup.tx+','+setup.ty]);
  await g.waitForTimeout(400);
  const fin=g.evaluate(async()=>{const t0=performance.now();await droneFinish(G.active,true);return performance.now()-t0;});fin.catch(()=>{});
  await g.waitForTimeout(150);const a=await fig();
  assert.equal(a.spot,1,'rules: the scan marks him at once');assert.equal(a.vis,false,'but he is hidden until the line reaches him');assert(a.held,'camera holds on the drone room');
  await g.waitForTimeout(500);await page.screenshot({path:`${SHOT}/v406-${name}-1-sweep.png`});
  const ms=await fin;const b=await fig();
  assert(ms>1200,'drone finish waits for the sweep ('+Math.round(ms)+' ms)');assert.equal(b.vis,true,'shown after the line passed');
  await page.screenshot({path:`${SHOT}/v406-${name}-2-after.png`});
  await g.waitForTimeout(1200);const c=await fig();assert.equal(c.vis,true,'stays shown');assert(!(await g.evaluate(()=>R3.swH&&R3.swH.size)),'nothing left hidden');
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',name,Math.round(ms)+'ms',JSON.stringify(setup));
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
