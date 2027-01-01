// v434: Occupy mission. Wizard card (locks the map to Consulate), both squads start outside, three zones. v491: a full ring colours the zone, enemies pause it, most zones after 5 minutes wins.
// python3 -m http.server 8016 & node tests/occupy-mission-v434.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof occSetup434==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms)),o={};cfg.map='bank';WZ.step=1;WZ.coop=null;renderWiz();await w(300);
  const c=document.querySelector('#wiz [data-wz-mis="occupy"]');o.card=!!c;o.ctlCard=!!document.querySelector('#wiz [data-wz-mis="control"]');if(c)c.click();await w(300);o.mis=cfg.mission;o.map=cfg.map;
  WZ.step=2;renderWiz();await w(200);o.bankOff=WZ.step===3&&cfg.map==='consulate'; // v469: the map step is skipped in Occupy (Consulate only)
  document.getElementById('wiz').hidden=true;CINE.on=false;cfg.side='A';cfg.picks.A=['sledge','ash','thermite','thatcher','twitch'];SCREEN='game';newGame();await w(400);
  o.phase=G.phase;o.zones=G.occ.z.map(z=>z.n).join(',');o.cams=G.gadgets.filter(g=>g.type==='cam').length;o.bars=allCells().filter(([x,y])=>cell(x,y).t==='bar'&&cell(x,y).kind==='door').length;
  o.outside=G.units.every(u=>cell(u.x,u.y).t==='out');o.hidden=G.units.some(u=>u.hidden);o.plant=G.units.some(u=>plantOK(u));o.max=G.maxRounds;
  o.hud=(render(),(document.getElementById('occHud434')||{}).innerText||'');
  const put=(u,z,i)=>{const p=z.cells[i%z.cells.length];u.x=p[0];u.y=p[1];};const A=G.units.filter(u=>u.side==='A'),D=G.units.filter(u=>u.side==='D'),[z0,z1,z2]=G.occ.z;
  const off=u=>{u.x=0;u.y=8+G.units.indexOf(u);},own=()=>G.occ.z.map(z=>z.own||'-').join('');G.units.forEach(off);G.busy=true;
  // orange alone in the lobby, both squads in the back hallway (paused from the start), blue alone on the visa stairs
  put(A[0],z1,0);put(A[1],z0,0);put(D[0],z0,1);put(D[1],z2,0);o.p3=[1,2,3].map(()=>occPhase434()).join()+own();render();await w(200);o.ring=document.getElementById('occHud434').innerText;occPhase434();o.own4=own();o.pr0=JSON.stringify(G.occ.pr[0]);
  render();await w(600);o.fx=R3.dynG.children.some(m=>m.material&&m.material.uniforms&&m.material.uniforms.c1);window.__mid=1;await w(1500);
  // everyone leaves: colours stay
  G.units.forEach(off);occPhase434();occPhase434();o.empty=own();
  // blue takes the orange lobby: two phases, orange comes in (pause keeps 2), orange leaves, two more phases
  put(D[0],z1,0);occPhase434();occPhase434();put(A[0],z1,3);occPhase434();occPhase434();o.pause=G.occ.pr[1].D+own();off(A[0]);occPhase434();o.go=G.occ.pr[1].D+own();occPhase434();o.flip=own();
  // leaving resets the ring
  put(A[2],z2,0);off(D[1]);occPhase434();off(A[2]);occPhase434();o.reset=G.occ.pr[2].A;
  // clock: 5 minutes, runs only in the player's own phases, round is played out, level -> extra time
  o.left0=300000-G.occ.left<60000;o.noclk=G.clock===null;G.ai=false;G.busy=false;const l0=G.occ.left;await w(900);o.runs=G.occ.left<l0;G.ai=true;G.player='D';await w(300);const l1=G.occ.left;await w(900);o.aiStill=G.occ.left===l1;G.player='A';
  occTick491(1e9);o.zero=G.occ.left===0&&!G.over;[z0.own,z1.own,z2.own]=['A','D',null];G.round=40;o.tie=occRound434();o.ot=G.occ.ot;o.over=!!G.over;
  G.units.forEach(off);put(A[0],z2,0);occPhase434();occPhase434();occPhase434();o.fin=occPhase434();o.win=G.win;o.why=G.why;return o;});
 await tab.screenshot({path:`${shots}/v434-${view}-佔領.png`});
 console.log(JSON.stringify({r,errors}));
 assert(r.card&&!r.ctlCard&&r.mis==='occupy'&&r.map==='consulate','wizard card');assert.equal(r.bankOff,true,'map step skipped, Consulate only');
 assert.equal(r.phase,'play');assert.equal(r.zones,'後走廊,大廳,簽證樓梯');assert.equal(r.cams,0);assert.equal(r.bars,0);assert(r.outside,'both squads outside');assert.equal(r.hidden,false);assert.equal(r.plant,false);assert.equal(r.max,99);
 assert(/大廳/.test(r.hud),'hud');assert.equal(r.p3,'false,false,false---');assert(/大廳\s*◕/.test(r.ring),'ring progress '+r.ring);assert.equal(r.own4,'-AD');assert.equal(r.pr0,'{"A":0,"D":0}');assert(r.fx,'floor sheet');
 assert.equal(r.empty,'-AD','empty zones keep their colour');assert.equal(r.pause,'2-AD');assert.equal(r.go,'3-AD');assert.equal(r.flip,'-DD');assert.equal(r.reset,0);
 assert(r.left0&&r.noclk&&r.runs&&r.aiStill&&r.zero,'clock');assert.equal(r.tie,false);assert.equal(r.ot,1);assert.equal(r.over,false);assert.equal(r.fin,true);assert.equal(r.win,'A');
 assert.deepEqual(errors,[]);console.log('PASS: occupy mission v434 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
