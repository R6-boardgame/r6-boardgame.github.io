// v468: Surya gates can be destroyed by skills (Thatcher, IQ, Kali, Buck, Ash, Hibana, Ace, Fuze, Twitch zap).
// python3 -m http.server 8016 & node tests/gate-skills-v468.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),p=await b.newPage({viewport:{width:1000,height:700}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
try{await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof gateNear468==='function'&&!!R3,null,{timeout:90000});
const r=await p.evaluate(async()=>{CINE.on=false;R3.renderer.render=()=>{};document.querySelectorAll('#boot,#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());const out={};
  const setup=op=>{mkBoard('bank','bomb','A');G.phase='play';G.player='A';G.ai=true;const ar=mkUnit('aruni','D',0);ar.x=1;ar.y=1;const u=mkUnit(op,'A',0);G.units=[u,ar];u.ap=3;u.ch=5;G.active=u;G.sel=u;return {u,ar};};
  const gateOn=(ar,sp)=>{PLACE.aruni(ar,...sp);return G.gadgets.find(g=>g.type==='gate'&&g.alive);};
  const run=async(u,x,y)=>Promise.race([useGadget(u,x,y),new Promise(r=>setTimeout(r,6000))]);
  // IQ: stand next to a wall; the room behind it has a gated door within 5
  {const {u,ar}=setup('iq');let done=false;
   for(const [x,y] of allCells()){const c=cell(x,y);if(!['soft','hard','reinf'].includes(c.t))continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const s=[x-dx,y-dy],t=[x+dx,y+dy],cs=cell(...s),ct=cell(...t);if(!cs||!ct||blocks(cs)||blocks(ct)||!ct.indoor)continue;const R=roomCells(...t);
     const d=GT.aruni(ar,true).find(([a,b])=>!cell(a,b).pair&&cheb(a,b,...s)<=5&&adj4(a,b).some(([i,j])=>R.has(j*G.W+i))&&!adj4(a,b).some(([i,j])=>i===s[0]&&j===s[1]));if(!d)continue;
     u.x=s[0];u.y=s[1];const g=gateOn(ar,d);await run(u,x,y);out.iq=!g.alive;done=true;break;}if(done)break;}}
  // Kali: spear into a room next to the gate
  {const {u,ar}=setup('kali');const d=GT.aruni(ar,true).find(([a,b])=>!cell(a,b).pair&&cell(a,b).kind==='door');const g=gateOn(ar,d);const inside=adj4(...d).find(q=>!blocks(cell(...q))&&cell(...q).indoor);
   const st=allCells().find(([x,y])=>!blocks(cell(x,y))&&cheb(x,y,...inside)>=2&&cheb(x,y,...inside)<=4&&los(x,y,...inside));u.x=st[0];u.y=st[1];await run(u,...inside);out.kali=!g.alive;}
  // Buck / Ash / Hibana / Thatcher aim at the gated opening
  for(const op of ['buck','ash','hibana','thatcher','ace']){const {u,ar}=setup(op);const d=GT.aruni(ar,true).find(([a,b])=>!cell(a,b).pair&&cell(a,b).t==='bar');const g=gateOn(ar,d);const st=allCells().find(([x,y])=>!blocks(cell(x,y))&&cell(x,y).indoor&&cheb(x,y,...d)===2&&los(x,y,...d));u.x=st[0];u.y=st[1];
   const T=gTargets(u),tg=T==='self'?[u.x,u.y]:T.find(([x,y])=>x===d[0]&&y===d[1])||T.slice().sort((a,c)=>cheb(...a,...d)-cheb(...c,...d))[0];await run(u,...tg);out[op]=!g.alive;}
  // a plain gadget-less skill leaves it alone
  {const {u,ar}=setup('lion');const d=GT.aruni(ar,true)[0];const g=gateOn(ar,d);u.x=d[0]+1;u.y=d[1];await run(u,u.x,u.y);out.lion=!g.alive;}
  return out;});
console.log(JSON.stringify(r));
for(const k of ['iq','kali','buck','ash','hibana','thatcher','ace'])assert.equal(r[k],true,k);assert.equal(r.lion,false);assert.deepEqual(errs,[]);
console.log('PASS: v468 skills destroy Surya gates');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
