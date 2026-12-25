// v423: long-press on a board square shows what is there; long-press on a labelled button shows its label; the following tap does nothing.
// python3 -m http.server 8016 & node tests/long-press-v423.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errors.push(e.message);});
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof lpCell423==='function'&&typeof R3==='object'&&R3&&R3.pick,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};
  mkBoard('bank','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';G.round=2;SCREEN='game';G.player='A';CINE.on=false;
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));G.units.forEach((u,i)=>{[u.x,u.y]=fl[20+i*9];});const me=G.units.find(u=>u.side==='A');
  G.sel=null;render();await w(300);
  try{R3.camGoal=null;const c=R3.controls,T=new THREE.Vector3(cwx(me.x,me.y),0,cwz(me.x,me.y)),off=c.object.position.clone().sub(c.target);c.target.copy(T);c.object.position.copy(T.clone().add(off));c.update();}catch(e){}
  await w(400);
  const cv=R3.renderer.domElement,rc=cv.getBoundingClientRect(),v=new THREE.Vector3(cwx(me.x,me.y),.05,cwz(me.x,me.y)).project(R3.camera);
  const X=rc.left+(v.x+1)/2*rc.width,Y=rc.top+(1-v.y)/2*rc.height;out.pick=R3.pick({clientX:X,clientY:Y});out.me=[me.x,me.y];
  const ev=(t,el,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:7,pointerType:'touch',button:0,isPrimary:true}));
  let cells=0;const _oc=onCell;window.onCell=async function(){cells++;return _oc.apply(this,arguments);};
  ev('pointerdown',cv,X,Y);await w(700);const tip=document.getElementById('lpTip423');out.tip=tip&&!tip.hidden?tip.innerText:null;
  ev('pointerup',cv,X,Y);cv.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:X,clientY:Y}));await w(100);out.cellsAfterLong=cells;out.sel=!!G.sel;
  ev('pointerdown',cv,X,Y);await w(100);ev('pointerup',cv,X,Y);await w(200);out.cellsAfterTap=cells;
  const b=document.createElement('button');b.setAttribute('aria-label','測試說明');b.style.cssText='position:fixed;left:40px;top:300px;width:80px;height:40px;z-index:99';let clicks=0;b.onclick=()=>clicks++;document.body.appendChild(b);
  ev('pointerdown',b,60,320);await w(700);out.btnTip=tip&&!tip.hidden?tip.innerText:null;ev('pointerup',b,60,320);b.click();out.clicks=clicks;await w(1600);b.click();out.clicks2=clicks;b.remove();
  return out;});
 await tab.screenshot({path:`${shots}/v423-${view}-長按.png`});
 console.log(JSON.stringify({r,errors}));
 assert(r.tip&&/Sledge|Ash/.test(r.tip)&&/耐力|health/i.test(r.tip),'board tip names the operator: '+r.tip);
 assert.equal(r.cellsAfterLong,0,'the tap after a long-press is swallowed');assert(r.cellsAfterTap>=1,'a normal tap still works');
 assert.equal(r.btnTip,'測試說明');assert.equal(r.clicks,0);assert.equal(r.clicks2,1);
 assert.deepEqual(errors,[]);console.log('PASS: long press v423 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
