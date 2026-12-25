// v413 operator skill check. Run: python3 -m http.server 8016 & node tests/operator-check-v413.cjs
// Uses R6_PLAYWRIGHT / R6_CHROME / R6_TEST_URL like the other browser tests. Set R6_ALL=1 to also fire every scripted operator's skill once.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{});const page=await browser.newPage({viewport:{width:1400,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof varOK413==='function'&&typeof skillRound245==='function'&&!!R3,null,{timeout:120000});
await page.evaluate(()=>{CINE.on=false;document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());});
const r=await page.evaluate(async()=>{const out={};
 const free=(x,y)=>{const c=cell(x,y);return c&&!blocks(c)&&c.indoor&&!c.obst&&c.t!=='out'};
 const setup=(op,side)=>{mkBoard('bank','bomb',side);G.phase='play';G.round=2;const me=mkUnit(op,side,0);G.units=[me];
  const sp=allCells().find(([x,y])=>free(x,y)&&free(x+1,y)&&free(x+2,y)&&free(x-1,y)&&within(x,y,1).some(([a,b])=>cell(a,b).t==='soft'));me.x=sp[0];me.y=sp[1];me.fd=[1,0];
  G.player=side;G.side=side;G.phaseIdx=side==='A'?0:1;G.sel=me;G.active=null;G.acts=0;G.busy=false;me.ap=2;me.mp=5;me.activated=false;SCREEN='game';render();return me;};
 // Thatcher: electronics and traps only
 let u=setup('thatcher','A');const gs=[['jammer'],['trap'],['wire'],['shield'],['shield',{volcan:true}],['cam']].map(([t,o],i)=>{const g={type:t,x:u.x+1,y:u.y+(i%2),side:'D',alive:true,...(o||{})};G.gadgets.push(g);return g;});
 await useGadget(u,u.x+1,u.y);out.thatcher=gs.map(g=>g.type+(g.volcan?'V':'')+':'+g.alive);
 // Thermite: neighbours hurt, Thermite not
 u=setup('thermite','A');const w=adj4(u.x,u.y).find(([x,y])=>['soft','reinf'].includes(cell(x,y).t));const mate=mkUnit('sledge','A',1);G.units.push(mate);const mp=adj8all(...w).find(([x,y])=>free(x,y)&&!(x===u.x&&y===u.y));mate.x=mp[0];mate.y=mp[1];const h0=u.hp,m0=mate.hp;
 await useGadget(u,...w);{const g=G.gadgets.find(g=>g.alive&&g.type==='bch');if(g)await bchBoom417(u,g);}out.thermite={self:h0-u.hp,mate:m0-mate.hp,wall:cell(...w).t};
 // Blitz and Pulse write how many they hit
 u=setup('blitz','A');let t=mkUnit('smoke','D',0);G.units.push(t);t.x=u.x+2;t.y=u.y;t.hidden=false;await useGadget(u,u.x+1,u.y);out.blitz={stun:t.stun,log:G.log[0].msg};
 u=setup('pulse','D');t=mkUnit('ash','A',0);G.units.push(t);t.x=u.x+2;t.y=u.y;t.spotted=0;await useGadget(u);out.pulse={spotted:t.spotted,log:G.log[0].msg};
 // Alibi: in sight only, and indoors during setup
 u=setup('alibi','D');let tg=GT.alibi(u,false);out.alibiPlay=tg.every(([x,y])=>losTo(u,x,y));G.phase='setup';tg=GT.alibi(u,true);out.alibiSetup=tg.length>0&&tg.every(([x,y])=>cell(x,y).indoor&&losTo(u,x,y));
 // Finka healing herself
 u=setup('finka','A');u.hp=u.max-2;await useGadget(u);out.finka=G.log.find(l=>/自己/.test(l.msg))?.msg||'';
 // unbuilt card versions cannot be picked, old picks fall back
 const alts=OPCARDS.filter(c=>c.base!==c.id&&!/^recruit/.test(c.id)&&!varOK413(c.id)).map(c=>c.id);out.alts=alts;
 out.fall=alts.map(id=>mkUnit(id,OPC[id].side,0).op);out.wz=wzOpDetail(OPC.jager).includes('jager_alt');
 return out;});
console.log(JSON.stringify(r));
assert.deepEqual(r.thatcher,['jammer:false','trap:false','wire:true','shield:true','shieldV:false','cam:false']);
assert.equal(r.thermite.self,0);assert.equal(r.thermite.mate,1);
assert(r.blitz.stun);assert(/震暈了 1 名/.test(r.blitz.log),r.blitz.log);assert.equal(r.pulse.spotted,1);assert(/標記了 1 名/.test(r.pulse.log),r.pulse.log);
assert(r.alibiPlay);assert(r.alibiSetup);assert(/替自己注射/.test(r.finka));
assert(r.alts.length>=6);assert(r.fall.every((op,i)=>op===r.alts[i].replace(/_alt$/,'')),r.fall.join());assert.equal(r.wz,false);
if(process.env.R6_ALL){const ops=await page.evaluate(()=>[...SCRIPTED]);for(const op of ops){const res=await page.evaluate(async op=>{const side=OPS[op].side;mkBoard('bank','bomb','A');G.phase='play';G.round=2;const me=mkUnit(op,side,0),en=mkUnit(side==='A'?'smoke':'ash',side==='A'?'D':'A',0);G.units=[me,en];
  const free=(x,y)=>{const c=cell(x,y);return c&&!blocks(c)&&c.indoor&&!c.obst};const sp=allCells().find(([x,y])=>free(x,y)&&free(x+1,y)&&free(x+2,y)&&within(x,y,1).some(([a,b])=>cell(a,b).t==='soft'));me.x=sp[0];me.y=sp[1];me.fd=[1,0];en.x=sp[0]+2;en.y=sp[1];en.hidden=false;en.spotted=1;
  G.player=side;G.side=side;G.phaseIdx=side==='A'?0:1;G.sel=me;G.active=null;G.acts=0;G.busy=false;me.ap=2;me.mp=5;SCREEN='game';render();const t=gTargets(me);
  const race=pr=>Promise.race([Promise.resolve(pr).then(()=>'done'),new Promise(r=>setTimeout(()=>r('pending'),3000))]);let how='none';
  if(twUser(me)){const d=twDeployTargets(me)[0];if(d){how=await race(twDeploy(me,...d));}}else if(t==='self')how=await race(useGadget(me));else if(Array.isArray(t)&&t.length){const p=t.find(([x,y])=>x===en.x&&y===en.y)||t[0];G.mode='gadget';how=await race(onCell(...p));}
  G.busy=false;G.mirPend=null;G.wfPend=null;return op+':'+how;},op);process.stdout.write(res+' ');}console.log();}
assert.deepEqual(errors,[]);console.log('PASS operator check v413');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
