// v431: renown cosmetics (bases and dice; v443 changed them to materials and shapes, operator finishes removed).
// python3 -m http.server 8016 & node tests/cosmetics-v431.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof cosOpen431==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};ECO.rn=20000;delete ECO.cos431;openShop('A');await w(400);
  const b=document.querySelector('#shop .cosTab');out.btn=!!b;b.click();await w(300);
  const card=t=>[...document.querySelectorAll('#cos431 .g button')].find(x=>x.textContent.includes(t));
  // v442: a tap previews; the preview button equips or buys (buying asks first)
  const find=t=>({click(){card(t).click();const a=document.querySelector('#cos431 .pi .act');if(a&&!a.disabled)a.click();const ok=document.querySelector('#cos431 .cf .ok');if(ok)ok.click();}});
  find('冰封前線底座').click();await w(200);find('戰場遺物骰子').click();await w(200);
  out.rn=ECO.rn;out.cos=JSON.stringify(ECO.cos431);out.saved=JSON.parse(localStorage.getItem('r6bg.eco')).cos431.base;
  find('標準底座').click();await w(150);out.baseBack=ECO.cos431.base;find('冰封前線底座').click();await w(150);out.rn2=ECO.rn;return out;});
 await tab.screenshot({path:`${shots}/v431-${view}-外觀.png`});
 const r2=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('cos431').remove();closeShop();
  mkBoard('bank','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';SCREEN='game';G.player='A';CINE.on=false;
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));G.units.forEach((u,i)=>{[u.x,u.y]=fl[20+i*9];});render();await w(1500);
  const me=G.units.find(u=>u.side==='A'),en=G.units.find(u=>u.side==='D'),fm=R3.figs[me.id],fe=R3.figs[en.id];
  
  G.active=me;const dm=dieMats('y');G.active=en;const de=dieMats('y');G.active=null;
  try{R3.camGoal=null;const c=R3.controls,T=new THREE.Vector3(cwx(me.x,me.y),0,cwz(me.x,me.y)),off=c.object.position.clone().sub(c.target).multiplyScalar(.45);c.target.copy(T);c.object.position.copy(T.clone().add(off));c.update();}catch(e){}
  await w(500);return {myBase:fm.cos443||'',myStdHidden:!fm.base.visible,enBase:fe.cos443||'',enStd:fe.base.visible,neon:dm[0].normalMap?1:0,enNeon:de[0].normalMap?1:0,lift:fm.body.position.y,icon:fm.chip315?[fm.chip315.scale.x,fm.chip315.position.y]:null,enLift:fe.body.position.y};});
 await tab.screenshot({path:`${shots}/v431-${view}-棋子.png`});
 console.log(JSON.stringify({r,r2,errors}));
 assert(r.btn);assert.equal(r.rn,20000-5000-4000);assert.equal(r.saved,'b_polar');assert.equal(r.baseBack,'');assert.equal(r.rn2,r.rn,'re-equipping owned item is free');
 assert.equal(r2.myBase,'b_polar');assert(Math.abs(r2.lift-.005)<.0001&&!r2.enLift,'piece stands on the model base');assert(r2.icon&&r2.icon[0]===1&&Math.abs(r2.icon[1]-.068)<.0001,'v461: icon keeps its full size on top of the base');assert(r2.myStdHidden);assert.equal(r2.enBase,'');assert(r2.enStd,'enemy keeps the standard base');assert(r2.neon>0&&!r2.enNeon,'set dice only for me');
 assert.deepEqual(errors,[]);console.log('PASS: cosmetics v431 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
