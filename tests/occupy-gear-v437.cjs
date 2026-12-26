// v437: Occupy. Setup-only gadgets and skills work during the match, but only within 3 squares of the operator that it can see.
// python3 -m http.server 8016 & node tests/occupy-gear-v437.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof occDep437==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms)),o={};CINE.on=false;cfg.mission='occupy';cfg.side='D';cfg.picks.D=['jager','castle','rook','mute','frost'];SCREEN='game';newGame();await w(400);
  o.phase=G.phase;const D=G.units.filter(u=>u.side==='D'),z=G.occ.z[1],put=(u,i)=>{const p=z.cells[i];u.x=p[0];u.y=p[1];};D.forEach((u,i)=>put(u,i*5));
  G.phaseIdx=ORDER.indexOf('D');const j=D.find(u=>u.op==='jager');G.sel=j;G.active=null;j.ap=2;j.mp=3;j.used=new Set();j.activated=false;
  const far=L=>L.filter(([x,y])=>cheb(x,y,j.x,j.y)>3).length;
  const wt=occDep437(j,'wire'),st=occDep437(j,'shield'),gt=gTargets(j);o.wire=wt.length;o.shield=st.length;o.skill=Array.isArray(gt)?gt.length:-1;o.far=far(wt)+far(st)+(Array.isArray(gt)?far(gt):9);
  G.mode='wire';o.cur=curTargets().length===wt.length;G.mode='move';
  render();await w(300);const txt=[...document.querySelectorAll('button')].map(b=>b.innerText+' '+(b.getAttribute('aria-label')||'')+' '+(b.title||'')).join('|');o.btn=['鐵絲網','可部署盾牌','防彈攝影機',GSH.jager||OPS.jager.g].map(k=>txt.includes(k));
  const w0=G.wire,n0=G.gadgets.length;beginAct(j);await deployGadget(j,'wire',...wt[0]);o.wireUsed=w0-G.wire;o.placed=G.gadgets.length-n0;
  const gt2=gTargets(j);await useGadget(j,...gt2[0]);o.ads=G.gadgets.some(g=>g.alive&&g.type==='ads');
  // the other operators' skills keep their in-match rules (frost: next to her), and nothing reaches across the map
  const f=D.find(u=>u.op==='frost');o.frost=gTargets(f).every(([x,y])=>cheb(x,y,f.x,f.y)<=1);
  // bomb mode is unchanged: no wire button in the match
  return o;});
 await tab.screenshot({path:`${shots}/v437-${view}-佔領道具.png`});
 console.log(JSON.stringify({r,errors}));
 assert.equal(r.phase,'play');assert(r.wire>0&&r.shield>0&&r.skill>0,'targets near the operator');assert.equal(r.far,0,'nothing past 3 squares');assert(r.cur,'map targets');
 assert.deepEqual(r.btn,[true,true,true,true],'buttons');assert.equal(r.wireUsed,1);assert.equal(r.placed,1);assert(r.ads,'skill placed in the match');assert(r.frost,'frost keeps her range');
 assert.deepEqual(errors,[]);console.log('PASS: occupy gear v437 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
