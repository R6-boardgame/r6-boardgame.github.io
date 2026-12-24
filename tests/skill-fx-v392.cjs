// v392: each skill that used to show nothing plays its effect, waits for the impact, then applies its rule. Isolated guest browser.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({viewport:{width:1100,height:700}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof skillFX392==='function'&&!!R3,null,{timeout:60000});
 const r=await page.evaluate(async()=>{CINE.on=false;R3.renderer.render=()=>{};document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot').forEach(e=>e.remove());
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),out={};let seen=[];const base=fxPlay;fxPlay=function(e){seen.push(e);return base.apply(this,arguments);};
  for(const [op,s] of [['thatcher','emp'],['iq','iq'],['kali','kali'],['ying','candela'],['zofia','concuss'],['ash','ash'],['ace','ace'],['zero','argus'],['clash','clash'],['doc','heal'],['smoke','gas']]){
   const side=OPC[op].side;mkBoard('bank','bomb',side);addTeams(side==='A'?[op]:['fuze'],side==='A'?['rook']:[op],INV_DEF.A,INV_DEF.D,side==='A',side==='D');G.gadgets=[];G.phase='play';G.round=2;SCREEN='game';
   const u=G.units.find(u=>u.op===op),e=G.units.find(x=>x!==u),w=allCells().filter(([x,y])=>cell(x,y).t==='soft').map(([x,y])=>{const a=adj4(x,y).find(p=>setupIndoor(...p)),b=a&&[2*x-a[0],2*y-a[1]];return b&&setupIndoor(...b)?[[x,y],a,b]:0;}).find(Boolean);
   [u.x,u.y]=w[1];const near=within(u.x,u.y,3).filter(([x,y])=>setupIndoor(x,y)&&!(x===u.x&&y===u.y)&&los(u.x,u.y,x,y,false,true));[e.x,e.y]=near[0];u.hp=1;u.ap=2;u.fd=[e.x-u.x,e.y-u.y];
   if(side==='A')G.gadgets.push({type:'jammer',x:w[2][0],y:w[2][1],side:'D',alive:true});G.sel=u;G.mode='move';render();await wait(80);seen=[];
   const t={iq:w[0],kali:w[0],ash:w[0],ace:w[0],doc:[u.x,u.y]}[op]||[e.x,e.y],hp=e.hp;let early=null;setTimeout(()=>{early=op==='ash'||op==='ace'?cell(...w[0]).t!=='soft':0;},60);
   const t0=performance.now();const done=await Promise.race([useGadget(u,...t).then(()=>true),wait(9000).then(()=>false)]);
   out[op]={done,fx:seen.some(q=>q.k==='skill392'&&q.s===s),early,ms:Math.round(performance.now()-t0),ok:{thatcher:!G.gadgets[0]?.alive,iq:!G.gadgets[0]?.alive,kali:!G.gadgets[0]?.alive,ying:e.stun,zofia:e.stun&&e.hp===hp-2,ash:cell(...w[0]).t!=='soft',ace:cell(...w[0]).t!=='soft',zero:G.gadgets.some(g=>g.type==='argus'),clash:e.stun,doc:u.hp>1,smoke:G.gadgets.some(g=>g.type==='gas')}[op]};}
  // a heal the opponent can't see stays secret
  G.player='A';G.over=false;const n=(R3.fx2||[]).length;await skillFX392({k:'skill392',s:'heal',side:'D',tid:'nobody',uid:'nobody',x0:1,y0:1,x1:1,y1:1,ts:Date.now()});out.secret=(R3.fx2||[]).length<=n;return out;});
 console.log(JSON.stringify(r));for(const [k,v] of Object.entries(r))if(k==='secret')assert(v);else{assert(v.done,k+' finishes');assert(v.fx,k+' fx');assert(v.ok,k+' rule');assert(!v.early,k+' waits for impact');}
 assert.deepEqual(errors,[]);console.log('PASS: skill effects v392');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
