// Two real clients through a local MQTT broker: 4v4 (captain + teammate) and online (host + guest), reveal to match start.
// node broker on ws://127.0.0.1:8899 ; R6_CHROME=... R6_THREE=/path/to/three147 node tests/pick-v330.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
const dir=(process.env.R6_SHOT_DIR||'/tmp')+'/',W=process.env.R6_WS||'ws://127.0.0.1:8899';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 const open=async(view,name)=>{
  const c=await b.newContext({viewport:view==='phone'?{width:390,height:844}:{width:1400,height:900},deviceScaleFactor:view==='phone'?2:1}),p=await c.newPage();p.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(name+': '+e.stack));p.on('dialog',d=>d.accept());
  await p.addInitScript(w=>{window.R6_BROKERS=[w];},W);
  await p.route('**/*',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);
   if(u.hostname==='127.0.0.1')return r.continue();if(u.href.includes('three@0.147.0/')&&process.env.R6_THREE)f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];else return r.abort();
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();});
  await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof pkDraw330==='function');
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay,#atoast{display:none!important}'});
  await p.evaluate(n=>{TU=null;ME.nick=n;FRP.id=n;FRP.code=n;R3.renderer.render=()=>{};R3.comp=null;G=null;SCREEN='title';render();
    const [w,m]=copAll();w.nm=n+'女';m.nm=n+'男';},name);
  return p;};
 const A=await open('phone','CAPT'),B=await open(process.env.R6_VIEW||'desktop','MATE');
 const shot=(p,n)=>p.waitForTimeout(350).then(()=>p.screenshot({path:dir+'v330-'+n+'.png'}));
 try{
  // ---- 4v4 ----
  const pid='T'+Date.now().toString(36);
  for(const [p,r] of [[A,'h'],[B,'g']])await p.evaluate(async([pid,r])=>{PT.pid=pid;PT.role=r;PT.st='lobby';await ptSave();ptListen();},[pid,r]);
  await A.waitForFunction(()=>PT.mate);await B.waitForFunction(()=>PT.mate);
  await A.evaluate(()=>{const r=Math.random;Math.random=()=>.2;cpHostGo();Math.random=r;}); // attack, bomb, bank
  await B.waitForSelector('#pk330[data-stage=reveal]');
  const cfgs=await Promise.all([A,B].map(p=>p.evaluate(()=>JSON.stringify(PT.cfg))));assert.equal(cfgs[0],cfgs[1]);
  await A.waitForSelector('#pk330.landed .pkRows>div.in:last-child');await shot(A,'coop-phone-reveal');await shot(B,'coop-desk-reveal');
  for(const p of [A,B])await p.waitForSelector('#pk330[data-stage=pick] .pvOpGrid');
  const tap=(p,k)=>p.evaluate(k=>{const b=()=>document.querySelector(`#pk330 .pvOpGrid [data-k="${k}"]`);if(!b().classList.contains('current'))b().click();document.querySelector('#pk330 #mfAdd').click();},k);
  const has=(p,k)=>p.evaluate(k=>PT.picks.includes(k),k);
  await tap(A,'recruit_a_rifle');assert.ok(await has(A,'recruit_a_rifle'));
  await tap(A,'recruit_a_shotgun');assert.ok(!await has(A,'recruit_a_shotgun'),'one trained operator per player');
  await B.waitForFunction(()=>PT.matePicks.length===1);
  await tap(B,'recruit_a_rifle');assert.ok(!await has(B,'recruit_a_rifle'),'same one as the teammate is blocked');
  await tap(B,'recruit_a_shotgun');assert.ok(await has(B,'recruit_a_shotgun'),'the other one is free');
  await tap(A,'ash');await B.waitForFunction(()=>PT.matePicks.includes('ash'));await tap(B,'ash');assert.ok(!await has(B,'ash'));await tap(B,'sledge');
  await A.waitForFunction(()=>PT.matePicks.length===2);
  for(const p of [A,B])assert.ok(await p.evaluate(()=>Math.min(...[...document.querySelectorAll('#pk330 .pvOpGrid .pvFace')].map(e=>e.clientHeight)))>=36,'operator tiles are full size');
  await shot(A,'coop-phone-pick');await shot(B,'coop-desk-pick');
  const next=p=>p.click('#pk330 #wzNext');
  await next(A);await shot(A,'coop-phone-gear');await next(A);
  assert.equal(await A.evaluate(()=>PT.lock),false);
  await A.click('#pk330 #wzBack');assert.equal(await A.evaluate(()=>PK.step),1,'back works before confirming');
  await A.click('#pk330 [data-pk-go="2"]');await shot(A,'coop-phone-ok');
  await next(A);await A.waitForFunction(()=>PT.lock);assert.ok(await A.evaluate(()=>document.querySelector('#pk330 #wzNext').disabled&&!document.querySelector('#pk330 .pvReview [data-pk-go]')));
  await shot(A,'coop-phone-wait');
  await B.waitForFunction(()=>PT.mateLock);await next(B);await shot(B,'coop-desk-gear');await next(B);await shot(B,'coop-desk-ok');
  const over=await A.evaluate(()=>{const r=document.querySelector('#pk330 .pvFrame');return r.scrollHeight>innerHeight+1||document.querySelector('#pk330 .pvMain').scrollHeight>document.querySelector('#pk330 .pvMain').clientHeight+2;});assert.ok(!over,'phone page fits');
  await next(B);
  for(const p of [A,B])await p.waitForFunction(()=>G&&G.coop&&G.phase==='setup'&&!document.querySelector('#pk330'));
  const team=p=>p.evaluate(()=>G.units.filter(u=>u.side==='A').map(u=>[u.op,u.own,u.nmz||'',OPS[u.op].name,u.hp]));
  const ta=await team(A),tb=await team(B);console.log(JSON.stringify(ta));assert.deepEqual(ta,tb);
  assert.deepEqual(ta.map(x=>x[1]),['h','h','g','g']);
  assert.equal(ta.find(x=>x[0]==='recruit_a_rifle')[2],'CAPT女');assert.equal(ta.find(x=>x[0]==='recruit_a_shotgun')[2],'MATE男');
  assert.equal(await B.evaluate(()=>myCopU().op),'recruit_a_shotgun','each player keeps their own progress');
  // captain leaves a later pick: teammate returns to the lobby
  await A.evaluate(()=>goTitle());await B.evaluate(()=>goTitle());await A.waitForTimeout(600);
  await A.evaluate(()=>cpHostGo());await B.waitForSelector('#pk330');await A.click('#pk330 #wzBack');
  await A.waitForFunction(()=>!document.querySelector('#pk330')&&PT.st==='lobby');await B.waitForFunction(()=>!document.querySelector('#pk330')&&PT.st==='lobby');
  // teammate leaves: captain returns to the lobby
  await A.waitForTimeout(400);await A.evaluate(()=>cpHostGo());await B.waitForSelector('#pk330');await B.click('#pk330 #wzBack');
  await A.waitForFunction(()=>!document.querySelector('#pk330')&&!PT.mate);await B.waitForFunction(()=>!PT.pid);
  console.log('coop ok');
  // ---- online ----
  for(const p of [A,B])await p.evaluate(()=>{try{ptReset();}catch(e){}SCREEN='title';G=null;render();rankQueue();});
  for(const p of [A,B])await p.waitForSelector('#pk330[data-stage=reveal]');
  await A.waitForSelector('#pk330.landed');await shot(A,'online-phone-reveal');
  for(const p of [A,B])await p.waitForSelector('#pk330[data-stage=pick] .pvOpGrid');
  for(const p of [A,B])await p.click('#pk330 #mfRnd');
  await shot(A,'online-phone-pick');
  for(const p of [A,B]){await p.evaluate(()=>{window._ow=ECO.own;ECO.own=[...new Set(OPBASE.map(k=>OPC[k].base))];pkDraw330();});assert.ok(await p.evaluate(()=>{const g=document.querySelector('#pk330 .pvOpGrid'),l=[...g.children].pop().getBoundingClientRect(),s=document.querySelector('#pk330 .pvFooter').getBoundingClientRect();return g.children.length>25&&l.bottom<=s.top+1&&l.height>=34;}),'the whole roster fits');}
  await shot(A,'online-phone-all');await shot(B,'online-desk-all');for(const p of [A,B])await p.evaluate(()=>{ECO.own=window._ow;pkDraw330();});
await shot(B,'online-desk-pick');
  for(const p of [A,B]){await next(p);await next(p);}await shot(A,'online-phone-ok');
  await next(A);await B.waitForFunction(()=>MF.oppLock);await shot(B,'online-desk-ok');await next(B);
  for(const p of [A,B])await p.waitForFunction(()=>G&&G.net&&G.units.length===10);
  console.log('online start ok');
  for(const p of [A,B])await p.waitForFunction(()=>G.dep===G.player?!document.querySelector('#pk330'):MF&&(NET.role==='host'||MF.gotState));
  // quitting during the pick tells the other side
  await A.evaluate(()=>{mfEnd();goTitle();});await B.evaluate(()=>{mfEnd();goTitle();});await A.waitForTimeout(800);
  for(const p of [A,B])await p.evaluate(()=>rankQueue());
  for(const p of [A,B])await p.waitForSelector('#pk330[data-stage=pick] .pvOpGrid');
  await A.click('#pk330 #wzBack');
  for(const p of [A,B])await p.waitForFunction(()=>!MF&&!document.querySelector('#pk330'),null,{timeout:15000});
  assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){console.error(e,errors);await shot(A,'fail-a').catch(()=>{});await shot(B,'fail-b').catch(()=>{});process.exitCode=1;}
 finally{await b.close();}
})();
