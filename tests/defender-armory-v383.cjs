// python3 -m http.server 8016 & R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/defender-armory-v383.cjs
const assert=require('node:assert/strict'),fs=require('fs');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
const out=process.env.R6_SHOT_DIR||'/tmp',url=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),errors=[];
 try{
 const open=async(width,height,extra={})=>{
  const c=await b.newContext({viewport:{width,height},...extra}),p=await c.newPage();p.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{window.R6_BROKERS=[];const t=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>t(x=>{if(typeof R3!=='undefined'&&R3&&R3.renderer&&!R3.off){R3.off=1;R3.renderer.render=()=>{};}return f(x);});});
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
   if(process.env.R6_THREE&&u.href.includes('three@0.147.0/')){const f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];if(fs.existsSync(f))return r.fulfill({path:f});}return r.abort();});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof renderWiz==='function'&&typeof pvProp383==='function'&&typeof R3!=='undefined'&&R3);
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
  await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='D';cfg.map='bank';cfg.mission='bomb';cfg.inv.D=invFor('D',{});cfg.picks.D=rndPicks('D',true);WZ.step=WZ.seen=4;renderWiz();});
  await p.waitForFunction(()=>[...document.querySelectorAll('.pvArm383 img')].every(i=>i.complete&&i.naturalWidth));
  return p;
 };
 const plus=(p,k)=>p.click(`[data-iv="${k}"][data-d="1"]`),minus=(p,k)=>p.click(`[data-iv="${k}"][data-d="-1"]`);
 const check=async p=>assert.deepEqual(await p.evaluate(()=>{
  const inv=cfg.inv.D,bad=[],t=invSum(inv);
  for(const li of document.querySelectorAll('.pvArm383 li')){const n=inv[li.dataset.caseItem]|0;if(li.hidden!==(n===0))bad.push(li.dataset.caseItem+' visibility');if(n&&li.querySelector('b').textContent!=='×'+n)bad.push(li.dataset.caseItem+' count');if(li.getAnimations({subtree:true}).length)bad.push('running');}
  if(document.querySelector('.pvBudget header strong').textContent!==`${t} / 4`)bad.push('budget');
  if(document.querySelectorAll('.pvPips .on').length!==t)bad.push('pips');
  return bad;}),[]);
 { // sounds: which mix plays for which change
  const p=await open(390,844);
  await p.evaluate(()=>{window.heard=[];window.cut=0;SFX.play=(k,v)=>{heard.push(k+(k==='gear-foam'?v:''));return {playbackRate:{},stop(){cut++;}};};});
  const got=async()=>p.evaluate(()=>heard.splice(0));
  await plus(p,'bpcam');assert.deepEqual(await got(),['gear-foam1']);await plus(p,'bpcam');assert.deepEqual(await got(),['gear-foam1']);
  await minus(p,'bpcam');assert.deepEqual(await got(),[]);await minus(p,'bpcam');assert.deepEqual(await got(),['gear-foam0.45']);
  await plus(p,'shield');await minus(p,'shield');assert.deepEqual(await got(),['arm-shield-in383','arm-shield-out383']);assert.equal(await p.evaluate(()=>cut),2);
  for(let i=0;i<6;i++){await p.click('#mfRnd');const g=(await got());assert.equal(new Set(g).size,g.length);}
  for(const k of ['arm-shield-in383','arm-shield-out383'])assert.ok(await p.evaluate(async k=>{const a=await (await fetch('snd/fx/'+k+'.mp3')).arrayBuffer();return (await new OfflineAudioContext(1,1,44100).decodeAudioData(a)).duration>.4;},k));
  await p.context().close();console.log('sounds ok');
 }
 for(const [n,w,h] of [['phone390',390,844],['phone360',360,800],['desktop1440',1440,900]]){
  const p=await open(w,h),shot=s=>p.screenshot({path:`${out}/${n}-${s}.png`}),rest=()=>p.waitForTimeout(1300);
  await rest();await check(p);await shot('empty');
  assert.ok(await p.isVisible('.pvWire383'));
  for(const k of ['bpcam','impact','nitro','shield'])await plus(p,k);
  await rest();await check(p);await shot('full');
  assert.equal(await p.locator('.pvGearRow [data-d="1"]:enabled').count(),0);
  // nothing is cut off and no control is covered
  assert.deepEqual(await p.evaluate(()=>{
   const bad=[],t=document.querySelector('.pvTray').getBoundingClientRect();
   for(const e of document.querySelectorAll('.pvArm383 li b,.pvWire383 b')){const r=e.getBoundingClientRect();if(r.left<t.left||r.right>t.right||r.top<t.top||r.bottom>t.bottom)bad.push('badge');}
   const a=document.querySelector('.pvArm383').getBoundingClientRect();if(a.left<t.left-1||a.right>t.right+1||a.top<t.top-1||a.bottom>t.bottom+1)bad.push('scene clipped');
   const g=document.querySelector('.pvArmBg383').getBoundingClientRect();if(g.left>t.left||g.right<t.right||g.top>t.top||g.bottom<t.bottom)bad.push('plate gap '+[g.left-t.left,t.right-g.right,g.top-t.top,t.bottom-g.bottom].map(Math.round));
   for(const e of document.querySelectorAll('[data-iv]:enabled,#mfRnd,#wzNext,#wzBack')){const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!(q&&(q===e||e.contains(q))))bad.push('covered '+(e.id||e.dataset.iv));}
   for(const e of document.querySelectorAll('.pvMain,.pvGear,.pvGearRow'))if(e.scrollHeight>e.clientHeight+1)bad.push('overflow '+e.className);
   return bad;}),[]);
  await minus(p,'shield');await rest();await check(p);await shot('no-shield');
  await plus(p,'nitro');assert.equal(await p.evaluate(()=>document.querySelector('[data-case-item=nitro]').getAnimations({subtree:true}).length),0); // 1→2: number only
  await minus(p,'nitro');await rest();await check(p);
  await p.evaluate(()=>{for(let i=0;i<21;i++){const q=s=>document.querySelector(`[data-iv="shield"][data-d="${s}"]`);q(i%2?-1:1).click();}});
  await rest();await check(p);assert.equal(await p.evaluate(()=>cfg.inv.D.shield),1);
  for(let i=0;i<8;i++){await p.click('#mfRnd');if(i%2)await rest();}
  await rest();await check(p);assert.equal(await p.evaluate(()=>invSum(cfg.inv.D)),4);
  const kept=await p.evaluate(()=>JSON.stringify(cfg.inv.D));
  await p.click('#wzBack');await p.click('#wzNext');
  assert.equal(await p.evaluate(()=>WZ.step),4);await check(p);assert.equal(await p.evaluate(()=>JSON.stringify(cfg.inv.D)),kept); // re-entry: no replay
  await p.evaluate(()=>{cfg.side='A';cfg.inv.A=invFor('A',{frag:2,clay:1,flash:1,charges:1});renderWiz();});
  assert.equal(await p.locator('.pvArm383,.pvGearD383').count(),0);assert.equal(await p.locator('.pvCase li').count(),5);await shot('attack');
  await p.evaluate(()=>{cfg.side='D';renderWiz();});await check(p);
  await p.context().close();console.log(n,'ok');
 }
 const p=await open(390,844,{reducedMotion:'reduce'});
 await plus(p,'shield');await check(p);await minus(p,'shield');await check(p);console.log('reduced motion ok');
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
