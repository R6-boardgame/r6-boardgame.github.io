// v434: Occupy mission. Wizard card (locks the map to Consulate), both squads start outside, three zones, scoring at round end, first to 5, no round limit.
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
  WZ.step=2;renderWiz();await w(200);o.bankOff=!!document.querySelector('#wiz [data-wz-map="bank"]')&&document.querySelector('#wiz [data-wz-map="bank"]').disabled;
  document.getElementById('wiz').hidden=true;CINE.on=false;cfg.side='A';cfg.picks.A=['sledge','ash','thermite','thatcher','twitch'];SCREEN='game';newGame();await w(400);
  o.phase=G.phase;o.zones=G.occ.z.map(z=>z.n+z.v).join(',');o.cams=G.gadgets.filter(g=>g.type==='cam').length;o.bars=allCells().filter(([x,y])=>cell(x,y).t==='bar'&&cell(x,y).kind==='door').length;
  o.outside=G.units.every(u=>cell(u.x,u.y).t==='out');o.hidden=G.units.some(u=>u.hidden);o.plant=G.units.some(u=>plantOK(u));o.max=G.maxRounds;
  o.hud=(render(),(document.getElementById('occHud434')||{}).innerText||'');
  const put=(u,z,i)=>{const p=z.cells[i%z.cells.length];u.x=p[0];u.y=p[1];};const A=G.units.filter(u=>u.side==='A'),D=G.units.filter(u=>u.side==='D'),[z0,z1,z2]=G.occ.z;
  // four phases: orange alone in the lobby, both squads in the back hallway, blue alone on the visa stairs -> a full ring each scores
  put(A[0],z1,0);put(A[1],z0,0);put(D[0],z0,1);put(D[1],z2,0);o.p3=[1,2,3].map(()=>occPhase434()).concat([JSON.stringify(G.occ.sc)]).join('|');o.p4=occPhase434();o.sc1=JSON.stringify(G.occ.sc);
  occPhase434();A[0].x=0;A[0].y=8;occPhase434();o.reset=G.occ.pr[1].A;
  render();await w(400);
  // no round limit: the round end never finishes the match; 5 points with the lead does
  G.round=40;o.tie=occRound434();o.over=!!G.over;G.occ.sc={A:4,D:3};put(A[0],z1,0);G.occ.pr[1].A=3;o.fin=occPhase434();o.win=G.win;return o;});
 await tab.screenshot({path:`${shots}/v434-${view}-佔領.png`});
 console.log(JSON.stringify({r,errors}));
 assert(r.card&&!r.ctlCard&&r.mis==='occupy'&&r.map==='consulate','wizard card');assert.equal(r.bankOff,true,'other maps locked');
 assert.equal(r.phase,'play');assert.equal(r.zones,'後走廊1,大廳2,簽證樓梯1');assert.equal(r.cams,0);assert.equal(r.bars,0);assert(r.outside,'both squads outside');assert.equal(r.hidden,false);assert.equal(r.plant,false);assert.equal(r.max,99);
 assert(/佔領/.test(r.hud),'hud');assert.equal(r.p3,'false|false|false|{"A":0,"D":0}');assert.equal(r.p4,false);assert.equal(r.sc1,'{"A":3,"D":2}');assert.equal(r.reset,0);
 assert.equal(r.tie,false);assert.equal(r.over,false);assert.equal(r.fin,true);assert.equal(r.win,'A');
 assert.deepEqual(errors,[]);console.log('PASS: occupy mission v434 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
