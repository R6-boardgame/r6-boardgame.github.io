// v387: status chips + base rings for lasting skill states, and tap-to-check area lights for area gadgets.
// Isolated guest browser; no account or production save is used.
//   python3 -m http.server 8016 & node tests/skill-status-v387.cjs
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
  await g.waitForFunction(()=>typeof statusFx387==='function'&&!!R3,null,{timeout:60000});
  await g.addStyleTag({content:'#boot{display:none!important}'});
  await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO').forEach(e=>e.remove());
   mkBoard('bank','bomb','A',null);addTeams(['montagne','glaz','sledge','thermite','iq'],['caveira','mute','jager','wamai','melusi'],INV_DEF.A,INV_DEF.D,true,false);
   G.sel=G.units.find(u=>u.side==='A');SCREEN='game';R3.hq=false;render();autoDeploy257();startPlay();});
  await g.waitForFunction(()=>G.phase==='play');
  const chips=id=>g.evaluate(id=>{const f=R3.figs[id];return f&&f.st387?f.st387.userData.chips.length:0;},id);
  // attackers' view: Montagne shield + Glaz flipped + poison, everyone sees these
  const ids=await g.evaluate(async()=>{G.player='A';const m=G.units.find(u=>u.op==='montagne'),z=G.units.find(u=>u.op==='glaz'),s=G.units.find(u=>u.op==='sledge');
   m.rnd=G.round;z.flip=1;s.guPoison=true;s.aim=1;G.sel=m;G.mode='move';render();followCam(m);return [m.id,z.id,s.id];});
  await g.waitForTimeout(900);
  assert.equal(await chips(ids[0]),1,'Montagne shield chip');assert.equal(await chips(ids[1]),1,'Glaz flip chip');assert.equal(await chips(ids[2]),2,'poison + aim chips');
  await page.screenshot({path:`${SHOT}/v387-${name}-1-montagne.png`});
  await g.evaluate(()=>{const m=G.units.find(u=>u.op==='montagne');m.rnd=-1;});await g.waitForTimeout(200);
  assert.equal(await chips(ids[0]),0,'chip goes when the shield is down');
  // defenders: Caveira silent step is shown to her own side only
  const cav=await g.evaluate(()=>{const c=G.units.find(u=>u.op==='caveira');c.cavActive=true;c.cavSteps=1;c.hidden=true;G.player='D';G.sel=c;render();followCam(c);return c.id;});
  await g.waitForTimeout(900);assert.equal(await chips(cav),1,'Caveira sees her own silent step');
  const txt=await g.evaluate(id=>R3.figs[id].st387k,cav);assert(/無聲步 2|Silent Step 2/.test(txt),'steps left shown: '+txt);
  await page.screenshot({path:`${SHOT}/v387-${name}-2-caveira.png`});
  await g.evaluate(()=>{G.player='A';const s=G.units.find(u=>u.op==='sledge');s.guPoison=false;s.aim=0;render();});await g.waitForTimeout(200);
  assert.equal(await chips(cav),0,'attackers never see the Silent Step chip');
  // area gadgets light their area when checked
  const area=await g.evaluate(async()=>{G.player='D';G.sel=null;const out={};
   for(const ty of ['jammer','ads','magnet','banshee','kona','grz']){let gd=G.gadgets.find(q=>q.alive&&q.type===ty);
    if(!gd){const c=G.units.find(u=>u.op==='caveira');gd={type:ty,x:c.x,y:c.y,side:'D',alive:true,n:2};G.gadgets.push(gd);}
    const jm=ty==='ads'?G.gadgets.filter(q=>q.alive&&q.type==='jammer'):[];jm.forEach(q=>q.alive=false);inspSet369(gd,false);render();out[ty]=R3.insIM.count;jm.forEach(q=>q.alive=true);}
   return out;});
  for(const [k,v] of Object.entries(area))assert(v>1,k+' lights more than its own square ('+v+')');
  await g.evaluate(()=>{const gd=G.gadgets.find(q=>q.alive&&q.type==='jammer');inspSet369(gd,false);render();followCam({x:gd.x,y:gd.y,alive:true});});
  await g.waitForTimeout(1000);await page.screenshot({path:`${SHOT}/v387-${name}-3-jammer.png`});
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',name,JSON.stringify(area));
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
