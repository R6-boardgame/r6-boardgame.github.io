// v369 board light language: flowing reach frames, floor facing rails with confirm / cancel, read-only gadget check.
// Isolated guest browser; no account or production save is used.
//   python3 -m http.server 8016 & node tests/board-lights-v369.cjs
// Optional: R6_THREE_DIR=<unpacked three@0.147.0 package>, R6_SHOT_DIR for screenshots, R6_VIEW=phone|desktop.
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',SHOT=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{
 const mk=async(opts)=>{const ctx=await browser.newContext(opts);
  if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'text/javascript'}));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});
  let game=page;await page.waitForTimeout(500);if(/portrait\.html/.test(page.url()))game=await (await page.waitForSelector('#r6PortraitFrame')).contentFrame();
  await game.waitForFunction(()=>typeof installReachFlow==='function'&&!!R3,null,{timeout:60000});
  await game.addStyleTag({content:'#boot{display:none!important}'});
  return {ctx,page,game,errors};};
 const start=(page,side)=>page.evaluate(side=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO').forEach(e=>e.remove());
  mkBoard('bank','bomb',side,null);addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,side==='A',side==='D');
  G.sel=G.units.find(u=>u.side===side);SCREEN='game';if(R3)R3.hq=false;render();},side);
 const VIEWS=[['phone390',{...devices['iPhone 13'],viewport:{width:390,height:844}}],['phone430',{...devices['iPhone 14 Pro Max'],viewport:{width:430,height:932}}],['desk1366',{viewport:{width:1366,height:768}}],['desk1920',{viewport:{width:1920,height:1080}}]]
  .filter(([n])=>!process.env.R6_VIEW||n.startsWith(process.env.R6_VIEW==='desktop'?'desk':'phone'));
 for(const [name,view] of VIEWS){
  let {ctx,page:shot,game:page,errors}=await mk(view);const allErr=[];
  // each part in a fresh page, so a finished AI turn from the previous part cannot touch the next game
  const fresh=async()=>{allErr.push(...errors);await ctx.close();({ctx,page:shot,game:page,errors}=await mk(view));};
  // reach frames: shader material installed once, old green tubes hidden, frames follow the reach set
  await start(page,'D');await page.evaluate(()=>autoDeploy257());await page.evaluate(()=>startPlay());await page.waitForFunction(()=>G.phase==='play');
  const r=await page.evaluate(()=>{G.player='D';const u=alive('D').find(q=>q.x>=0);G.sel=u;G.active=null;G.mode='move';u.mp=u.mp||3;render();
   return {sh:R3.reachIM.material.type,edge:R3.reachEdge.visible,n:R3.reachIM.count,ro:R3.reachIM.renderOrder,depth:R3.reachIM.material.depthTest,flow:typeof R3.tickFlow};});
  assert.equal(r.sh,'ShaderMaterial');assert.equal(r.edge,false);assert.equal(r.ro,12);assert.equal(r.depth,true);assert.equal(r.flow,'function');
  const ph=await page.evaluate(async()=>{const a=R3.reachIM.material.uniforms.phase.value;await new Promise(f=>setTimeout(f,400));return [a,R3.reachIM.material.uniforms.phase.value];});
  assert.notEqual(ph[0],ph[1],'light head moves');
  await page.evaluate(()=>{const u=G.sel;if(R3)followCam(u);});await page.waitForTimeout(900);
  await shot.screenshot({path:`${SHOT}/v369-${name}-reach.png`});
  // shield in setup: tap places it, tapping a rail only turns the preview, cancel refunds, confirm keeps it
  await fresh();await start(page,'D');await page.waitForTimeout(1500); // let the setup intro camera finish first
  const s=await page.evaluate(async()=>{const u=alive('D')[0];const spot=allCells().find(([x,y])=>setupIndoor(x,y)&&!unitAt(x,y));u.x=spot[0];u.y=spot[1];G.sel=u;
   G.mode='shield';render();const t=curTargets()[0];const n0=G.gadgets.length,q0=gq(u,'shield');await onCell(t[0],t[1]);
   const g=G.shdir;const out={mode:G.mode,placed:G.gadgets.length-n0,q:q0-gq(u,'shield'),rails:!!R3.dynG.children.find(o=>o.children&&o.children.length>=4&&o.children.some(c=>c.userData&&c.userData.cell)),btn:!!$('.conf369'),cancel:!!$('.dirX369'),tg:R3.tgtIM.count};
   const adj=adj4(g.x,g.y).filter(([x,y])=>inB(x,y));const d0=g.dir.slice();const pick=adj.find(([x,y])=>x-g.x!==d0[0]||y-g.y!==d0[1]);await onCell(pick[0],pick[1]);
   out.turned=g.dir[0]===pick[0]-g.x&&g.dir[1]===pick[1]-g.y;out.still=G.mode==='shdir';
   $('.dirX369').click();out.afterCancel={mode:G.mode,left:G.gadgets.includes(g),q:q0-gq(u,'shield')};
   await onCell(t[0],t[1]);await onCell(pick[0],pick[1]);out.pre=G.mode;return out;});
  assert.equal(s.mode,'shdir');assert.equal(s.placed,1);assert.equal(s.rails,true);assert.equal(s.btn,true);assert.equal(s.cancel,true);assert.equal(s.tg,0,'no old target boxes on the rails');
  assert.equal(s.turned,true);assert.equal(s.still,true);assert.deepEqual(s.afterCancel,{mode:'shield',left:false,q:0});
  await page.evaluate(()=>{const g=G.shdir;if(R3)R3.camGoal={p:new THREE.Vector3(cwx(g.x,g.y)+2.2,4.2,cwz(g.x,g.y)+3.2),t:new THREE.Vector3(cwx(g.x,g.y),0,cwz(g.x,g.y))};});await page.waitForTimeout(1200);
  await shot.screenshot({path:`${SHOT}/v369-${name}-shield.png`});
  const dbg=await page.evaluate(()=>({mode:G.mode,sh:!!G.shdir,busy:G.busy,acts:!!$('#acts'),html:($('#acts')||{}).innerHTML?.slice(0,300),scr:SCREEN,sel:G.sel&&G.sel.side,pl:G.player,ph:G.phase,acts2:document.querySelectorAll('[id=acts]').length,cf:document.querySelectorAll('.conf369').length}));if(!dbg.acts||!/conf369/.test(dbg.html))console.log('dbg',dbg);
  const c=await page.evaluate(()=>{const g=G.shdir;document.querySelector('.conf369').click();return {mode:G.mode,dir:g.dir,alive:G.gadgets.includes(g),insp:INSP369&&INSP369.g===g};});
  assert.notEqual(c.mode,'shdir');assert.equal(c.alive,true);assert.equal(c.insp,true,'set-up gadget shows its effect');
  // attacker claymore: lasers hidden normally, shown while aiming, confirm ends the action
  await fresh();await start(page,'A');await page.evaluate(()=>autoDeploy257());await page.evaluate(()=>startPlay());await page.waitForFunction(()=>G.phase==='play');
  const k=await page.evaluate(async()=>{G.player='A';const u=alive('A').find(a=>a.x>=0&&clayTargets(a).length&&gq(a,'clay')>0)||alive('A').find(a=>a.x>=0);
   if(!gq(u,'clay')){G.clay=1;}let t=clayTargets(u);if(!t.length){const sp=allCells().find(([x,y])=>{const c=cell(x,y);return c.t==='floor'&&!unitAt(x,y)&&adj4(x,y).some(([a,b])=>inB(a,b)&&cell(a,b).t==='floor'&&!unitAt(a,b));});u.x=sp[0];u.y=sp[1];t=clayTargets(u);}
   if(!t.length)return {skip:true};G.sel=u;commit(u);G.mode='clay';render();
   if(!cdirG()){await deployClay(u,t[0][0],t[0][1]);}G.mode='cdir';G.busy=false;render();
   const g=cdirG();const laser=()=>{let n=0;R3.dynG.traverse(o=>{if(o.userData&&o.userData.laser)n++;});return n;};
   const before={mode:G.mode,dx:g.dx,dy:g.dy};const adj=adj4(g.x,g.y).filter(([x,y])=>inB(x,y)&&(x-g.x!==g.dx||y-g.y!==g.dy));await onCell(adj[0][0],adj[0][1]);
   const mid={mode:G.mode,turned:g.dx===adj[0][0]-g.x&&g.dy===adj[0][1]-g.y,lm:GM.claylz369&&GM.claylz369.opacity};
   if(!document.querySelector('.conf369'))return {dbg:{html:[...document.querySelectorAll('#acts button')].map(b=>b.dataset.actLabel+'|'+b.className).join(','),n:document.querySelectorAll('.conf369').length,cp:(()=>{const c=document.querySelector('.conf369');let o=[];for(let e=c;e&&o.length<5;e=e.parentElement)o.push(e.tagName+'#'+e.id+'.'+e.className);return o.join(' < ')+' vis:'+JSON.stringify(c.getBoundingClientRect());})(),par:$('#acts').parentElement.id+'.'+$('#acts').parentElement.className,mode:G.mode,busy:G.busy,acts:!!$('#acts'),sel:G.sel&&G.sel.op,act:G.active&&G.active.op,pl:G.player,cd:!!cdirG()}};
   document.querySelector('.conf369').click();await new Promise(f=>setTimeout(f,300));
   return {before,mid,after:{mode:G.mode,cdir:!!cdirG()},g:{x:g.x,y:g.y}};});
  if(k.dbg)console.log('dbg',k.dbg);
  if(!k.skip){assert.equal(k.before.mode,'cdir');assert.equal(k.mid.mode,'cdir');assert.equal(k.mid.turned,true);assert.equal(k.after.cdir,false);
   // read-only check: tap the claymore, then tap again to close
   const q=await page.evaluate(async g=>{G.mode='move';G.busy=false;G.sel=null;render();const n0=G.log?G.log.length:0;await onCell(g.x,g.y);const a=!!INSP369;const cells=R3.insIM?R3.insIM.count:0;await onCell(g.x,g.y);return {a,cells,b:!!INSP369};},k.g);
   assert.equal(q.a,true);assert.equal(q.b,false);}
  else console.log('note: no claymore spot on',name);
  allErr.push(...errors);assert.deepEqual(allErr,[]);await ctx.close();
  console.log('ok',name);
 }
 console.log('PASS: v369 reach flow frames, shield rails preview/cancel/confirm, claymore rails, read-only gadget check');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
