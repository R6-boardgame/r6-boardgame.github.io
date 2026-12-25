// v421: computer-vs-computer games for checking the AI. Rendering stubbed, close-ups off, 4x fast-forward, fixed random seed per game (~10 s a game).
// python3 -m http.server 8016 & node tests/ai-vs-ai-v421.cjs <map=bank> <mission=hostage> <games=2> [url]   prints one JSON line per game; fails on page errors.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
const [map,mis,N,url]=[process.argv[2]||'bank',process.argv[3]||'hostage',+process.argv[4]||2,process.argv[5]||process.env.R6_TEST_URL||'http://127.0.0.1:8016/'];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message.slice(0,150)));
await page.goto(url+'index.html',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof runAI==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:300000});
const res=[];
for(let g=0;g<N;g++){
 const r=await page.evaluate(async([map,mis,g])=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT,.achToast').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));
  try{R3.renderer.render=()=>{};if(R3.comp)R3.comp.render=()=>{};}catch(e){}
  CINE.on=false;if(typeof FF420!=='undefined')FF420.lv=4;
  let sd=1000+g*7919;Math.random=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};
  const D=['rook','castle','mute','smoke','jager','bandit','kapkan','valkyrie','doc','frost','pulse','lesion'];
  cfg.map=map;cfg.mission=mis;cfg.side='D';cfg.picks=cfg.picks||{};cfg.picks.D=D.sort(()=>Math.random()-.5).slice(0,5);
  SCREEN='game';newGame();for(const s of [1,2,3]){depFill388(s);await w(50);}
  const st={minD:[],def:0,esc:0,reachedSite:0};G.player='Z';const T0=Date.now();startPlay();
  const objCells=()=>mis==='hostage'&&G.hostage?[[G.hostage.x,G.hostage.y]]:allCells().filter(([x,y])=>cell(x,y).site);
  let lr=0;
  while(!G.over&&Date.now()-T0<600000){await w(150);
    if(G.defuser)st.def=1;if(G.hostage&&G.hostage.by)st.esc=1;
    if(G.round!==lr){lr=G.round;const oc=objCells();const A=G.units.filter(u=>u.side==='A'&&u.alive!==false&&u.hp>0&&u.x>=0);
      st.minD.push(A.length?Math.min(...A.map(u=>Math.min(...oc.map(([x,y])=>Math.max(Math.abs(u.x-x),Math.abs(u.y-y)))))):-1);}}
  const ST2=u=>(typeof ST==='function'?ST(u):{})||{};
  return {map,mis,win:G.win,why:G.why,round:G.round,secs:Math.round((Date.now()-T0)/1000),aA:G.units.filter(u=>u.side==='A'&&u.alive!==false&&u.hp>0).length,aD:G.units.filter(u=>u.side==='D'&&u.alive!==false&&u.hp>0).length,
    shotsA:G.units.filter(u=>u.side==='A').reduce((a,u)=>a+(ST2(u).shots||0),0),shotsD:G.units.filter(u=>u.side==='D').reduce((a,u)=>a+(ST2(u).shots||0),0),...st,sty:G.aiPlan&&G.aiPlan.sty};},[map,mis,g]);
 res.push(r);console.log(JSON.stringify(r));}
console.log('ERR',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close();
 if(errs.length||res.some(r=>!r.win)){console.error('FAIL');process.exitCode=1;}else console.log('PASS: ai-vs-ai v421 '+map+' '+mis);})();
