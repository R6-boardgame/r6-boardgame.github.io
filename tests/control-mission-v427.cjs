// v427: Control mission. Wizard card, tokens on the board, HUD, scoring at round end, win on points.
// python3 -m http.server 8016 & node tests/control-mission-v427.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof ctlSetup427==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const w0=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));WZ.step=1;WZ.coop=null;renderWiz();await w(300);const c=document.querySelector('#wiz [data-wz-mis="control"]');if(c)c.click();await w(300);
  const c2=document.querySelector('#wiz [data-wz-mis="control"]');return {card:!!c,mis:cfg.mission,on:!!c2&&c2.classList.contains('on'),bombOn:document.querySelector('#wiz [data-wz-mis="bomb"]').classList.contains('on')};});
 await tab.screenshot({path:`${shots}/v427-${view}-任務選擇.png`});
 const r=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('wiz').hidden=true;
  cfg.side='A';cfg.map='bank';cfg.mission='control';cfg.picks.A=['sledge','ash','thermite','thatcher','twitch'];SCREEN='game';newGame();for(const s of [1,2,3])try{depFill388(s);}catch(e){}
  await w(100);startPlay();CINE.on=false;await w(600);const t=G.ctl.tok;const out={n:t.length,vals:t.map(x=>x.v).join(''),max:G.maxRounds,distinct:new Set(t.map(x=>roomOf(x.x,x.y).map(([a,b])=>b*G.W+a).sort((a,b)=>a-b)[0])).size,
    hud:(render(),(document.getElementById('ctlHud427')||{}).innerText||''),bombs:Object.keys(G.bombC).length,plant:G.units.filter(u=>u.side==='A').some(u=>plantOK(u)),
    meshes:R3.dynG.children.filter(g=>g.userData&&g.userData.cell&&t.some(x=>x.x===g.userData.cell[0]&&x.y===g.userData.cell[1])).length};
  // put an attacker alone in token 1's room and the defenders elsewhere, end round 1
  const t1=t[0],R1=new Set(roomOf(t1.x,t1.y).map(([x,y])=>y*G.W+x));G.units.filter(u=>u.side==='D'&&R1.has(u.y*G.W+u.x)).forEach(u=>{u.alive=false;});
  const a=G.units.find(u=>u.side==='A');a.x=t1.x;a.y=t1.y;G.round=1;out.owner=ctlOwner427(t1);out.end1=ctlRound427();out.sc=JSON.stringify(G.ctl.sc);out.done=t1.done;
  try{R3.camGoal=null;const c=R3.controls,T=new THREE.Vector3(cwx(t1.x,t1.y),0,cwz(t1.x,t1.y)),off=c.object.position.clone().sub(c.target);c.target.copy(T);c.object.position.copy(T.clone().add(off));c.update();}catch(e){}
  G.round=2;render();await w(500);out.hud2=(document.getElementById('ctlHud427')||{}).innerText||'';return out;});
 await tab.screenshot({path:`${shots}/v427-${view}-控制點.png`});
 const r3=await page.evaluate(async()=>{const out={};
  // points win at the last round
  G.round=5;G.ctl.tok.forEach(x=>{if(!x.done){x.done='D';}});G.ctl.sc={A:6,D:9};out.fin=ctlRound427();out.win=G.win;out.why=G.why;return out;});Object.assign(r,r3);
 console.log(JSON.stringify({w0,r,errors}));
 assert(w0.card&&w0.mis==='control'&&w0.on&&!w0.bombOn,'wizard card');
 assert.equal(r.n,5);assert.equal(r.vals,'12345');assert.equal(r.max,5);assert.equal(r.distinct,5,'five different rooms');assert.equal(r.bombs,0);assert.equal(r.plant,false);
 assert(/控制點/.test(r.hud),'hud');assert(r.meshes>=5,'token meshes');assert.equal(r.owner,'A');assert.equal(r.end1,false);assert.equal(r.done,'A');assert.equal(r.sc,'{"A":1,"D":0}');
 assert.equal(r.fin,true);assert.equal(r.win,'D');
 assert.deepEqual(errors,[]);console.log('PASS: control mission v427 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
