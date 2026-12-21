// v375: 4v4 squad — teammate's cursor frame during the pick, every operator listed (locked ones grey),
// both players deploy at the same time, both locked → match starts, countdown → auto-place and start.
// Needs a local MQTT-over-websocket broker on ws://127.0.0.1:8899 (aedes + websocket-stream), like tests/pick-v330.cjs.
// python3 -m http.server 8016 & ; R6_THREE_DIR=<three@0.147.0 package> node tests/coop-deploy-v375.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
const dir=(process.env.R6_SHOT_DIR||'/tmp')+'/',W=process.env.R6_WS||'ws://127.0.0.1:8899';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 const open=async(view,name)=>{
  const c=await b.newContext({viewport:view==='phone'?{width:390,height:844}:{width:1400,height:900},deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(60000);
  p.on('pageerror',e=>errors.push(name+': '+e.stack));p.on('dialog',d=>d.accept());
  await p.addInitScript(w=>{window.R6_BROKERS=[w];},W);
  if(process.env.R6_THREE_DIR)await p.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.request().url().includes('three@0.147.0')&&process.env.R6_THREE_DIR?r.fallback():r.abort());
  await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof pkDraw330==='function'&&typeof depLock374==='function',null,{timeout:120000});
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay,#atoast{display:none!important}'});
  await p.evaluate(n=>{TU=null;ME.nick=n;FRP.id=n;FRP.code=n;R3.renderer.render=()=>{};R3.comp=null;G=null;SCREEN='title';render();},name);
  return p;};
 const A=await open('phone','CAPT'),B=await open(process.env.R6_VIEW||'desktop','MATE');
 const shot=(p,n)=>p.waitForTimeout(300).then(()=>p.screenshot({path:dir+'v374-'+n+'.png'}));
 const party=async()=>{const pid='T'+Date.now().toString(36);
  for(const [p,r] of [[A,'h'],[B,'g']])await p.evaluate(async([pid,r])=>{PT.pid=pid;PT.role=r;PT.st='lobby';await ptSave();ptListen();},[pid,r]);
  await A.waitForFunction(()=>PT.mate&&PT.mate.sd);await B.waitForFunction(()=>PT.mate&&PT.mate.sd);};
 const toPick=async rnd=>{await A.evaluate(r=>{const m=Math.random;Math.random=()=>r;cpHostGo();Math.random=m;},rnd);
  for(const p of [A,B])await p.waitForSelector('#pk330[data-stage=pick] .pvOpGrid',{timeout:30000});};
 const lockPick=async()=>{for(const p of [A,B])await p.evaluate(()=>{PT.picks=[];cpFill();PT.lock=true;ptSave();cpRender();});
  for(const p of [A,B])await p.waitForFunction(()=>G&&G.coop&&G.phase==='setup'&&G.simDep&&NET.dbase,null,{timeout:30000});};
 const place=(p,mode)=>p.evaluate(async mode=>{const me=coopRole();for(const u of G.units.filter(u=>u.side===G.player&&u.own===me&&u.x<0)){G.sel=u;G.mode='move';
    const t=G.player==='A'?G.map.spawns[me==='h'?0:G.map.spawns.length-1].cells.filter(([x,y])=>!unitAt(x,y)):curTargets().filter(([x,y])=>!unitAt(x,y));
    const c=t[me==='h'?0:t.length-1];await onCell(c[0],c[1]);}
   if(mode==='wire'){const u=G.units.find(u=>u.side==='D'&&u.own===me);G.sel=u;G.mode='wire';const c=curTargets().find(([x,y])=>!gadgetAt(x,y)&&!unitAt(x,y));await deployGadget(u,'wire',c[0],c[1]);G.mode='move';render();return c;}},mode);
 try{
  await party();
  // ---- pick: every operator listed, teammate's cursor frame ----
  await toPick(.2); // attack, bomb, bank
  const counts=await B.evaluate(()=>({tiles:document.querySelectorAll('#pk330 .pvOpGrid .pvFace').length,all:mfPool('A',false).length,locked:document.querySelectorAll('#pk330 .pvOpGrid .pvFace.locked').length,own:mfPool('A',true).length}));
  assert.equal(counts.tiles,counts.all,'desktop lists every attacker');assert.equal(counts.locked,counts.all-counts.own,'locked ones are marked');
  await A.evaluate(()=>{const b=document.querySelector('#pk330 .pvOpGrid [data-k="thermite"]');b.click();});
  await B.waitForSelector('#pk330 .pvOpGrid [data-k="thermite"].mc374');await shot(B,'desk-mate-cursor');
  await A.evaluate(()=>{document.querySelector('#pk330 .pvOpGrid [data-k="sledge"]').click();});
  await B.waitForSelector('#pk330 .pvOpGrid [data-k="sledge"].mc374');assert.equal(await B.evaluate(()=>document.querySelectorAll('#pk330 .mc374').length),1);
  await B.evaluate(()=>{document.querySelector('#pk330 .pvOpGrid [data-k="ash"]').click();});await A.waitForSelector('#pk330 .pvOpGrid [data-k="ash"].mc374');await shot(A,'phone-mate-cursor');
  // locked operator can't be added
  const lk=await B.evaluate(()=>{const b=document.querySelector('#pk330 .pvOpGrid .pvFace.locked');if(!b)return null;b.click();const d=document.querySelector('#pk330 #mfAdd');return {dis:d.disabled,t:d.textContent};});
  if(lk){assert.ok(lk.dis);assert.match(lk.t,/尚未解鎖/);}
  // ---- simultaneous attacker deploy ----
  await lockPick();
  assert.equal(await A.evaluate(()=>G.depEnd>Date.now()+60000),true,'countdown is running');
  await place(A);
  await B.waitForFunction(()=>G.units.filter(u=>u.own==='h'&&u.x>=0).length===2);
  await place(B);
  await A.waitForFunction(()=>G.units.filter(u=>u.own==='g'&&u.x>=0).length===2);
  await shot(A,'phone-deploy');await shot(B,'desk-deploy');
  assert.equal(await A.evaluate(()=>G.phase),'setup');
  await B.click('.dep374 #go');await A.waitForFunction(()=>G.dlock.g);await shot(B,'desk-locked');
  assert.equal(await A.evaluate(()=>G.phase),'setup','one lock does not start');
  await A.click('.dep374 #go');
  for(const p of [A,B])await p.waitForFunction(()=>G&&G.phase==='play',null,{timeout:15000});
  const pos=p=>p.evaluate(()=>G.units.filter(u=>u.side==='A').map(u=>[u.id,u.own,u.x,u.y]));
  const pa=await pos(A),pb=await pos(B);assert.deepEqual(pa,pb);assert.ok(pa.every(u=>u[2]>=0));
  assert.equal(new Set(pa.map(u=>u[2]+','+u[3])).size,4);
  console.log('attack deploy ok');
  // ---- defenders: gadgets and gear merge; countdown auto-places and starts ----
  for(const p of [A,B])await p.evaluate(()=>{goTitle();});await A.waitForTimeout(800);
  await toPick(.7); // defense, hostage, kafe
  await lockPick();
  const wa=await place(A,'wire');
  await B.waitForFunction(c=>G.gadgets.some(g=>g.type==='wire'&&g.x===c[0]&&g.y===c[1]),wa);
  const gearA=await A.evaluate(()=>G.cinv.h.wire|0);
  await B.waitForFunction(n=>(G.cinv.h.wire|0)===n,gearA);
  // teammate leaves one operator unplaced; time runs out
  await B.evaluate(async()=>{const u=G.units.find(u=>u.side==='D'&&u.own==='g'&&u.x<0);G.sel=u;G.mode='move';const c=curTargets().filter(([x,y])=>!unitAt(x,y)).pop();await onCell(c[0],c[1]);});
  await A.waitForFunction(()=>G.units.filter(u=>u.own==='g'&&u.x>=0).length===1);
  await shot(B,'desk-def-deploy');await shot(A,'phone-def-deploy');
  for(const p of [A,B])await p.evaluate(()=>{G.depEnd=G.depEnd-DEPT374+2500;render();});
  for(const p of [A,B])await p.waitForFunction(()=>G&&G.phase==='play',null,{timeout:20000});
  const dd=p=>p.evaluate(()=>({u:G.units.filter(u=>u.side==='D').map(u=>[u.id,u.x,u.y]),w:G.gadgets.filter(g=>g.type==='wire').map(g=>[g.x,g.y])}));
  const da=await dd(A),db=await dd(B);assert.deepEqual(da,db);assert.ok(da.u.every(u=>u[1]>=0),'everyone placed');assert.ok(da.w.some(w=>w[0]===wa[0]&&w[1]===wa[1]),'captain wire kept');
  console.log('defense deploy ok');
  assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){console.error(e,errors);await shot(A,'fail-a').catch(()=>{});await shot(B,'fail-b').catch(()=>{});process.exitCode=1;}
 finally{await b.close();}
})();
