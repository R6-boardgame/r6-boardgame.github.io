// R6_TEST_URL=http://127.0.0.1:8025/ R6_PLAYWRIGHT=/path/to/playwright R6_CHROME=/path/to/chrome node tests/training-v304.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{})});const errors=[];const shots=process.env.R6_SHOT_DIR||'/tmp';fs.mkdirSync(shots,{recursive:true});try{
for(const [width,height] of [[390,844],[1400,900]]){
 const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof lvAward==='function'&&typeof trnHTML==='function'&&typeof I18X==='object');
 const data=await page.evaluate(()=>{
  document.querySelectorAll('#boot,#loading,#login,#lgate').forEach(x=>x.remove());CINE.on=false;TU=null;gaPush=()=>{};lbPush=()=>{};runAI=()=>{};
  ECO.lv={};ECO.lvSets={};ECO.lvPts=0;ECO.sk=[];ECO.mx={};ECO.cop=[copNew(),copNew()];ECO.rn=0;tuMark();
  const result={n:LVL.length,unique:new Set(LVL.map(l=>l.id)).size,news:NEWS[0].v,counts:LVCLS.map(c=>lvOf(c).length),sumRN:LVL.reduce((n,l)=>n+lvRewardRN(l),0),sumPT:LVL.reduce((n,l)=>n+lvRewardPT(l),0),levels:[]};
  result.unlock=[lvOpen(LVL.find(l=>l.id==='hs1')),lvOpen(LVL.find(l=>l.id==='hs2')),lvOpen(LVL.find(l=>l.id==='def1')),lvOpen(LVL.find(l=>l.id==='def2'))];
  for(const L of LVL){lvStart(L);const game=G;let route=null;
   const coords=G.units.map(u=>({op:u.op,x:u.x,y:u.y,valid:u.x>=0&&u.y>=0&&u.x<G.W&&u.y<G.H&&!blocks(cell(u.x,u.y))}));
   if(G.player==='A'){
    const enemy=G.units.filter(u=>u.side==='D');enemy.forEach(u=>u.alive=false);
    const dest=G.hostage?([x,y])=>cheb(x,y,G.hostage.x,G.hostage.y)<=1:([x,y])=>!!cell(x,y).site&&!cell(x,y).obst;
    const paths=G.units.filter(u=>u.side==='A').map(u=>findPath(u,(x,y)=>dest([x,y]))).filter(Boolean);route=paths.length?Math.min(...paths.map(p=>p.cost)):null;enemy.forEach(u=>u.alive=true);
   }
   if(L.id==='def1')result.castleDeployment={targets:GT.castle(G.units[0],true).length,charges:G.units[0].ch,hasStart:!!document.querySelector('#go')};
   if(L.planted){const d=G.defuser;result.retake={exists:!!d,side:curSide(),timer:d?.timer,guards:G.units.filter(u=>u.side==='A'&&cell(u.x,u.y).indoor).length,route:G.units.filter(u=>u.side==='D').some(u=>findPath(u,(x,y)=>cheb(x,y,d.x,d.y)<=1))};}
   result.levels.push({id:L.id,side:G.player,phase:G.phase,coords,route,hero:!!G.units.find(u=>u.lvHero),fog:noFog()});G.over=true;lvRestore();
  }
  // Retry determinism and no normal-lobby site override leaking into drills.
  const L=LVL.find(l=>l.id==='atk3');FORCESITES=['invalid','invalid'];lvStart(L);const snapshot=()=>JSON.stringify({u:G.units.map(u=>[u.op,u.x,u.y]),bomb:G.bombC,grid:G.grid.map(r=>r.map(c=>c.t+':'+(c.site||'')).join(','))});const a=snapshot();G.over=true;lvStart(L);result.repeat=a===snapshot();result.forced=FORCESITES.slice();G.over=true;FORCESITES=null;
  // Finish path, not just the reward helper: failed, first clear, repeated calls and replay.
  ECO.lv={};ECO.lvSets={};ECO.lvPts=0;ECO.rn=0;ECO.cop=[copNew(),copNew()];const drill=LVL.find(l=>l.id==='mg1');lvStart(drill);finish('D','test loss');result.loss={rn:ECO.rn,pt:ECO.lvPts,done:lvDone(drill.id)};
  lvStart(drill);finish('A','test win');result.first={rn:ECO.rn,pt:ECO.lvPts,done:lvDone(drill.id)};finish('A','duplicate');result.duplicate=ECO.rn;
  lvStart(drill);finish('A','replay');result.replay={rn:ECO.rn,pt:ECO.lvPts};
  // Partial and capped allocation: only delivered points leave the persistent bank.
  ECO.cop=[{...copNew(),e:23},{...copNew(),e:24}];ECO.lvPts=2;result.partial=lvGive(0);result.bank=ECO.lvPts;result.capped=lvGive(1);result.bankAfterCap=ECO.lvPts;
  ECO.cop[0]=copNew();result.claimLater=lvGive(0);result.bankFinal=ECO.lvPts;
  // Each six-stage chapter grants skill once, including compensation when already owned.
  ECO.lv={};ECO.lvSets={};ECO.sk=[];ECO.mx={};ECO.rn=0;ECO.lvPts=0;
  const def=LVL.filter(l=>l.set==='def');def.slice(0,5).forEach(l=>lvAward(l));result.noEarlySkill=!skHas('castle');lvAward(def[5]);result.defReward={rn:ECO.rn,skill:skHas('castle'),pts:ECO.lvPts};lvAward(def[5]);result.defDuplicate=ECO.rn;
  const atk=LVL.filter(l=>l.set==='atk');ECO.sk.push('sledge');atk.forEach(l=>lvAward(l));result.compensation=ECO.rn;lvAward(atk[5]);result.compensationDuplicate=ECO.rn;
  result.unlockAfter=lvOpen(LVL.find(l=>l.id==='def6'));
  // Real training must not run normal match economy or award trophies/mastery.
  lvStart(LVL.find(l=>l.id==='atk1'));const rn=ECO.rn,tr=ECO.tr,mx=JSON.stringify(ECO.mx);ecoGame('A');result.noMatchRewards=rn===ECO.rn&&tr===ECO.tr&&mx===JSON.stringify(ECO.mx);G.over=true;
  // Explicit objective: killing defenders doesn't bypass planting; hero death always loses.
  lvStart(LVL.find(l=>l.id==='hs1'));G.units.filter(u=>u.side==='D').forEach(u=>u.alive=false);checkWin();result.noKillBypass=!G.over;G.units.find(u=>u.lvHero).alive=false;checkWin();result.heroDeath=G.over&&G.win==='D';
  // Menu shows actual progress and all stages; screenshots use fictional local data only.
  G=null;lvRestore();SCREEN='train';TRS.v='def';TRS.pk=null;ECO.lvPts=3;render();lobRender();result.cards=document.querySelectorAll('.trnSet [data-trp]').length;result.pendingButton=!!document.querySelector('#lvClaim304');result.placeholder=document.querySelector('.trnBody').textContent.includes('敬請期待');result.wide=document.documentElement.scrollWidth<=innerWidth;
  const m=MAPS.bank,g=parseMap(m,false);result.doorClear=!g[5][4].obst;result.noDoorSofa=!m.props.some(p=>p[0]==='sofa'&&p[1]===4.1&&p[2]===5.08);
  result.translations=LVL.filter(l=>l.set||l.t>0&&l.cls!=='smg').every(l=>I18X[l.brief]?.[0]);
  ecoSave();return result;
 });
 console.log(width,JSON.stringify({...data,levels:data.levels.map(l=>({id:l.id,route:l.route,phase:l.phase}))}));assert.equal(data.n,33);assert.equal(data.unique,33);assert.deepEqual(data.counts,[3,3,3,3,3,3,3]);assert.equal(data.sumRN,12000);assert.equal(data.sumPT,28);assert.deepEqual(data.unlock,[true,false,true,false]);
 for(const L of data.levels){assert(L.coords.every(u=>u.valid),`${L.id}: valid spawn cells`);assert.equal(new Set(L.coords.map(u=>u.x+','+u.y)).size,L.coords.length,`${L.id}: no spawn overlap`);if(L.side==='A')assert(Number.isFinite(L.route),`${L.id}: reachable objective`);if(L.id.startsWith('def')&&L.id!=='def5')assert.equal(L.phase,'setup');if(L.id.startsWith('def'))assert(!L.fog,'chapter fog remains enabled');}
 assert(data.repeat);assert.deepEqual(data.forced,['invalid','invalid']);assert(data.castleDeployment.targets>0);assert(data.castleDeployment.charges>0);assert(data.castleDeployment.hasStart);assert.deepEqual(data.loss,{rn:0,pt:0,done:false});assert.deepEqual(data.first,{rn:200,pt:1,done:true});assert.equal(data.duplicate,200);assert.deepEqual(data.replay,{rn:200,pt:1});assert.equal(data.partial,1);assert.equal(data.bank,1);assert.equal(data.capped,0);assert.equal(data.bankAfterCap,1);assert.equal(data.claimLater,1);assert.equal(data.bankFinal,0);
 assert(data.noEarlySkill);assert.deepEqual(data.defReward,{rn:2500,skill:true,pts:0});assert.equal(data.defDuplicate,2500);assert.equal(data.compensation,5800);assert.equal(data.compensationDuplicate,5800);assert(data.unlockAfter);assert(data.noMatchRewards);assert(data.noKillBypass);assert(data.heroDeath);assert(data.retake.exists);assert.equal(data.retake.side,'D');assert.equal(data.retake.timer,4);assert(data.retake.guards>0);assert(data.retake.route);assert.equal(data.cards,6);assert(data.pendingButton);assert(!data.placeholder);assert(data.wide);assert(data.doorClear);assert(data.noDoorSofa);assert(data.translations);
 await page.screenshot({path:`${shots}/training-v304-${width}.png`});
 // Browser reload keeps chapter progress, granted skills and pending points.
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof lvAward==='function');const persisted=await page.evaluate(()=>({done:lvDone('def6'),skill:skHas('castle'),bank:ECO.lvPts}));assert.deepEqual(persisted,{done:true,skill:true,bank:3});
 // User interaction: open a chapter brief and use its actual start button.
 await page.evaluate(()=>{document.querySelectorAll('#boot,#loading,#login,#lgate').forEach(x=>x.remove());TU=null;CINE.on=false;runAI=()=>{};G=null;SCREEN='train';TRS.v='def';TRS.pk=null;render();lobRender();});
 await page.locator('[data-trp="def1"]').click();assert(await page.locator('#t-lvgo').isVisible());await page.screenshot({path:`${shots}/training-brief-v304-${width}.png`});await page.locator('#t-lvgo').click();assert.equal(await page.evaluate(()=>G.phase),'setup');assert.equal(await page.evaluate(()=>G.player),'D');/* v388: operators → gadgets → walls → start */for(let i=0;i<3;i++)await page.locator('#go').click();assert.equal(await page.evaluate(()=>G.phase),'play');await page.evaluate(()=>{G.over=true;});
 await page.close();
}
assert.deepEqual(errors,[]);console.log('PASS: 33 scenarios, unlocks, objectives, deployment, deterministic retries, persistent once-only rewards, both screen sizes; no page errors.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
