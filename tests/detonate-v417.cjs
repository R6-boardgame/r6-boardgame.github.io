// v417: Thermite / breach charge are planted first and detonated with a button. Run: python3 -m http.server 8016 & node tests/detonate-v417.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict'),SHOT=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{});const errors=[];
try{for(const [name,vp] of [['phone',{width:390,height:844}],['desktop',{width:1400,height:900}]]){const page=await browser.newPage({viewport:vp});page.on('pageerror',e=>errors.push(name+': '+e.message));
await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof bchGo417==='function'&&!!R3,null,{timeout:120000});
await page.evaluate(()=>{CINE.on=false;document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());
 mkBoard('bank','bomb','A');G.phase='play';G.round=2;const th=mkUnit('thermite','A',0),sl=mkUnit('sledge','A',1),df=mkUnit('smoke','D',0);G.units=[th,sl,df];df.x=-1;df.y=-1;df.alive=false;
 const free=(x,y)=>{const c=cell(x,y);return c&&!blocks(c)&&c.indoor&&!c.obst};const sp=allCells().find(([x,y])=>free(x,y)&&free(x+1,y)&&adj4(x,y).filter(([a,b])=>cell(a,b).t==='soft').length>=1&&adj4(x+1,y).some(([a,b])=>cell(a,b).t==='soft'));
 th.x=sp[0];th.y=sp[1];sl.x=sp[0]+1;sl.y=sp[1];G.player='A';G.side='A';G.phaseIdx=0;G.sel=th;G.active=null;G.acts=0;G.busy=false;G.mode='move';SCREEN='game';render();followCam(th);});
// Thermite plants: no use, no action point
let r=await page.evaluate(async()=>{const u=G.sel,t=gTargets(u)[0],ch=u.ch;G.mode='gadget';render();await onCell(...t);await new Promise(r=>setTimeout(r,200));const g=G.gadgets.find(g=>g.alive&&g.type==='bch');return {t,ch0:ch,ch:u.ch,ap:u.ap,g:!!g&&g.k,wall:cell(...t).t,btn:!!document.getElementById('det413'),dis:document.getElementById('det413')?.disabled,again:gTargets(u).some(([x,y])=>x===t[0]&&y===t[1])};});
console.log(name,JSON.stringify(r));assert.equal(r.ch,r.ch0);assert.equal(r.ap,2);assert.equal(r.g,'thermite');assert.notEqual(r.wall,'floor');assert(r.btn);assert(!r.dis);assert(!r.again);
assert.equal(await page.evaluate(()=>{const u=G.units[0];return gTargets(u).length+chargeTargets(u).length;}),0,'one charge at a time per operator');
await page.evaluate(()=>{const g=G.gadgets.find(g=>g.alive&&g.type==='bch');followCam({x:g.x,y:g.y,alive:true});render();});await page.waitForTimeout(700);
const blink=await page.evaluate(()=>R3.dynG.children.filter(o=>o.userData.cell&&o.userData.blink).length);assert(blink>=1,'thermite charge blinks');
await page.screenshot({path:`${SHOT}/v417-${name}-1-planted.png`});
// another operator does not get the button
assert.equal(await page.evaluate(async()=>{G.sel=G.units[1];render();await new Promise(r=>setTimeout(r,50));return !!document.getElementById('det413');}),false);
// detonate
r=await page.evaluate(async()=>{G.sel=G.units[0];render();await new Promise(r=>setTimeout(r,50));const u=G.sel,g=G.gadgets.find(g=>g.alive&&g.type==='bch');document.getElementById('det413').click();await new Promise(r=>{const t=setInterval(()=>{if(!G.busy){clearInterval(t);r();}},100);});return {ch:u.ch,ap:u.ap,wall:cell(g.x,g.y).t,alive:g.alive,btn:!!document.getElementById('det413')};});
console.log(name,JSON.stringify(r));assert.equal(r.ap,1);assert.equal(r.wall,'floor');assert.equal(r.alive,false);assert(!r.btn);
// breach charge on Sledge: plants without spending, no blink, detonates
r=await page.evaluate(async()=>{const u=G.units[1];G.units[0].activated=true;G.phaseIdx=0;G.player='A';G.over=false;G.sel=u;G.active=null;G.acts=1;G.busy=false;G.mode='move';u.ap=2;u.activated=false;render();const n0=gq(u,'charges'),t=chargeTargets(u)[0];if(!t)return {none:true};G.mode='charge';render();await onCell(...t);await new Promise(r=>setTimeout(r,200));
 const g=G.gadgets.find(g=>g.alive&&g.type==='bch');if(!g)return {fail:JSON.stringify({t,ct:curTargets(),mode:G.mode,busy:G.busy,act:G.active&&G.active.op,can:canAct(u)})};render();const mesh=R3.dynG.children.find(o=>o.userData.cell&&o.userData.cell[0]===g.x&&o.userData.cell[1]===g.y);
 await new Promise(r=>setTimeout(r,50));const a={n0,n1:gq(u,'charges'),ap1:u.ap,k:g.k,blink:!!(mesh&&mesh.userData.blink),btn:!!document.getElementById('det413')};document.getElementById('det413').click();await new Promise(r=>{const t=setInterval(()=>{if(!G.busy){clearInterval(t);r();}},100);});a.n2=gq(u,'charges');a.ap2=u.ap;a.wall=cell(...t).t;return a;});
console.log(name,JSON.stringify(r));assert(!r.none);assert.equal(r.n1,r.n0);assert.equal(r.ap1,2);assert.equal(r.k,'charge');assert.equal(r.blink,false);assert(r.btn);assert.equal(r.n2,r.n0-1);assert.equal(r.ap2,1);assert.equal(r.wall,'floor');
await page.screenshot({path:`${SHOT}/v417-${name}-2-after.png`});await page.close();}
assert.deepEqual(errors,[]);console.log('PASS detonate v417');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
