// v399: portrait deployment view fits the board on its side between the top tabs and the bottom panel; squares get bigger than the old width fit.
// Run: python3 -m http.server 8016 & node tests/deploy-fit-v399.cjs  (R6_THREE_DIR=<unpacked three@0.147.0>, R6_SHOT_DIR=<dir>)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof depFit399==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 for(const [map,side] of [['bank','D'],['clubhouse','D'],['consulate','A'],['kafe','D']]){
  await g.evaluate(([map,side])=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
   mkBoard(map,'bomb',side);addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,side==='A',side==='D');
   depGoOn396=()=>{};G.sel=G.units.find(u=>u.side===side);G.mode='move';SCREEN='game';R3.hq=false;render();R3.intro=null;setView('top',true);},[map,side]);
  await page.waitForTimeout(1200);
  const r=await g.evaluate(()=>{const s=(x,y)=>{const v=new THREE.Vector3(x+.5,0,y+.5).project(R3.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
   const a=s(0,0),b=s(1,0),c=s(G.W-1,G.H-1),old=(innerWidth)/(G.W+.8);const f=depFit399();
   const pts=[s(0,0),s(G.W-1,0),s(0,G.H-1),s(G.W-1,G.H-1)],ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);
   const pn=[...document.querySelectorAll('.panel')].filter(e=>e.offsetParent!==null).map(e=>e.getBoundingClientRect().top);
   return {px:Math.hypot(b[0]-a[0],b[1]-a[1]),old,rot:f&&f.rot,minY:Math.min(...ys),maxY:Math.max(...ys),minX:Math.min(...xs),maxX:Math.max(...xs),panel:Math.min(...pn)};});
  console.log(map,side,JSON.stringify(r));
  assert.ok(r.px>r.old*1.15,'bigger squares');assert.ok(r.minX>-2&&r.maxX<392,'fits across');assert.ok(r.maxY<r.panel,'above the panel');
  if(dir)await page.screenshot({path:`${dir}/deploy-fit-v399-${map}-${side}.png`});}
 assert.deepEqual(errors,[]);console.log('ok');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
