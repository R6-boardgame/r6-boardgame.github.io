// v405: the first tap on a green square only draws the route; a second tap on the same square walks it; another square swaps the route.
// python3 -m http.server 8016 & node tests/move-preview-v405.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof mvPv405==='function'&&!!R3,null,{timeout:90000});
 const r=await page.evaluate(async()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  mkBoard('bank','bomb','A');addTeams(['sledge'],['rook'],INV_DEF.A,INV_DEF.D,true,false);G.gadgets=[];G.phase='play';G.round=2;SCREEN='game';
  const A=G.units.find(u=>u.side==='A'),D=G.units.find(u=>u.side==='D');
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));const R=roomOf(...fl.find(([x,y])=>roomOf(x,y).length>14)).filter(([x,y])=>!blocks(cell(x,y)));
  [A.x,A.y]=R[Math.floor(R.length/2)];[D.x,D.y]=fl.reverse()[0];G.player='A';G.sel=A;G.mode='move';render();await wait(80);
  const m=reach({...A,mp:escortMP317(A)});const far=[...m].filter(([k,v])=>v.d>=3&&!v.pass&&!unitAt(k%G.W,(k/G.W)|0)).map(([k])=>[k%G.W,(k/G.W)|0]);
  const sc=c=>Math.abs(c[0]-(A.x-2))+Math.abs(c[1]-(A.y+1))*0.5;far.sort((a,b)=>sc(a)-sc(b));const t2=far[0],t1=far.find(c=>cheb(...c,...t2)>=2)||far[1];const start=[A.x,A.y];const out={};
  await onCell(...t1);out.pv1=!!G.mvPv&&G.mvPv.x===t1[0]&&G.mvPv.y===t1[1];out.still1=A.x===start[0]&&A.y===start[1];out.objs=R3.dynG.children.length;
  await onCell(...t2);out.pv2=!!G.mvPv&&G.mvPv.x===t2[0];out.still2=A.x===start[0]&&A.y===start[1];
  // aim the camera at the route for the picture
  try{R3.camGoal=null;const c=R3.controls,T=new THREE.Vector3((cwx(...start)+cwx(...t2))/2,0,(cwz(...start)+cwz(...t2))/2),off=c.object.position.clone().sub(c.target);c.target.copy(T);c.object.position.copy(T).add(off);c.update();}catch(e){}render();await wait(600);
  return {...out,t1,t2,start};});
 await tab.screenshot({path:`${shots}/v405-${view}-路線預覽.png`,timeout:120000});
 const r2=await page.evaluate(async([t2])=>{const A=G.units.find(u=>u.side==='A');await onCell(...t2);const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<80&&G.busy;i++)await w(100);return {moved:A.x===t2[0]&&A.y===t2[1],pv:G.mvPv};},[r.t2]);
 // a tap on an unreachable/other spot just drops the route
 const r3=await page.evaluate(async()=>{const A=G.units.find(u=>u.side==='A');if(!canAct(A)||A.mp<=0)return {skip:1};G.sel=A;G.mode='move';const m=reach({...A,mp:A.mp});const c=[...m].find(([k,v])=>v.d>0&&!v.pass&&!unitAt(k%G.W,(k/G.W)|0));if(!c)return {skip:1};const x=c[0]%G.W,y=(c[0]/G.W)|0;await onCell(x,y);const had=!!G.mvPv;await onCell(0,0);return {had,after:G.mvPv};});
 console.log(JSON.stringify({r,r2,r3,errors}));
 assert(r.pv1&&r.still1,'first tap previews only');assert(r.pv2&&r.still2,'other square swaps the route');assert(r2.moved,'second tap walks');assert.equal(r2.pv,null);
 if(!r3.skip){assert(r3.had);assert.equal(r3.after,null);}
 assert.deepEqual(errors,[]);console.log('PASS: move preview v405 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
