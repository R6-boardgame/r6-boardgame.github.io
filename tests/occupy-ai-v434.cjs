// v434: Occupy, computer vs computer on Consulate (based on ai-vs-ai-v421).
// python3 -m http.server 8016 & node tests/occupy-ai-v434.cjs <games=4>
// v421 notes: computer-vs-computer games for checking the AI. Rendering stubbed, close-ups off, 4x fast-forward, fixed random seed per game (~10 s a game).
// python3 -m http.server 8016 & node tests/ai-vs-ai-v421.cjs <map=bank> <mission=hostage> <games=2> [url]   prints one JSON line per game; fails on page errors.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
const [map,mis,N,url]=['consulate','occupy',+process.argv[2]||4,process.argv[3]||process.argv[5]||process.env.R6_TEST_URL||'http://127.0.0.1:8016/'];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message.slice(0,150)));
await page.goto(url+'index.html',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof runAI==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:300000});
if(process.env.OCC_EXP)await page.evaluate(src=>{(0,eval)(src);},process.env.OCC_EXP);
const res=[];
for(let g=+(process.env.OCC_G0||0);g<N+(+(process.env.OCC_G0||0));g++){
 const r=await page.evaluate(async([map,mis,g])=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT,.achToast').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));
  try{R3.renderer.render=()=>{};if(R3.comp)R3.comp.render=()=>{};}catch(e){}
  CINE.on=false;if(typeof FF420!=='undefined')FF420.lv=4;
  let sd=1000+g*7919;Math.random=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};
  const D=['rook','castle','mute','smoke','jager','bandit','kapkan','valkyrie','doc','frost','pulse','lesion'];
  cfg.map=map;cfg.mission=mis;cfg.side='D';cfg.picks=cfg.picks||{};cfg.picks.D=D.sort(()=>Math.random()-.5).slice(0,5);
  if(window.__gc)window.__gc={A:{},D:{}};SCREEN='game';newGame();
  const st={minD:[],def:0,esc:0,reachedSite:0,sc:[]};G.player='Z';occAnchor434();const T0=Date.now();
  const objCells=()=>mis==='hostage'&&G.hostage?[[G.hostage.x,G.hostage.y]]:allCells().filter(([x,y])=>cell(x,y).site);
  let lr=0;
  while(!G.over&&Date.now()-T0<600000){await w(150);
    if(G.defuser)st.def=1;if(G.hostage&&G.hostage.by)st.esc=1;
    if(G.round!==lr){lr=G.round;if(lr>1)occTick491(45000); // nobody is the player here, so the clock is moved 45 s a round
      st.sc.push(G.occ.z.map(z=>z.own||'-').join('')+Math.round(G.occ.left/1000));const oc=G.occ.z[1].cells;const A=G.units.filter(u=>u.side==='A'&&u.alive!==false&&u.hp>0&&u.x>=0);
      st.minD.push(A.length?Math.min(...A.map(u=>Math.min(...oc.map(([x,y])=>Math.max(Math.abs(u.x-x),Math.abs(u.y-y)))))):-1);}}
  const ST2=u=>(typeof ST==='function'?ST(u):{})||{};
  return {map,mis,win:G.win,why:G.why,round:G.round,secs:Math.round((Date.now()-T0)/1000),aA:G.units.filter(u=>u.side==='A'&&u.alive!==false&&u.hp>0).length,aD:G.units.filter(u=>u.side==='D'&&u.alive!==false&&u.hp>0).length,
    shotsA:G.units.filter(u=>u.side==='A').reduce((a,u)=>a+(ST2(u).shots||0),0),shotsD:G.units.filter(u=>u.side==='D').reduce((a,u)=>a+(ST2(u).shots||0),0),...st,sty:G.aiPlan&&G.aiPlan.sty,gadA:G.units.filter(u=>u.side==='A').reduce((a,u)=>a+(ST2(u).gad||0),0),gadD:G.units.filter(u=>u.side==='D').reduce((a,u)=>a+(ST2(u).gad||0),0),inv:JSON.stringify({frag:G.frag,flash:G.flash,drones:G.drones,charges:G.charges,clay:G.clay,impact:G.impact,nitro:G.nitro,wire:G.wire,shield:G.shield,bpcam:G.bpcam}),tr:window.__tr?window.__tr.splice(0):undefined,gc:window.__gc?JSON.stringify(window.__gc):undefined};},[map,mis,g]);
 res.push(r);console.log(JSON.stringify(r));}
console.log('ERR',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close();
 if(errs.length||res.some(r=>!r.win)){console.error('FAIL');process.exitCode=1;}else console.log('PASS: occupy ai v434');})();
