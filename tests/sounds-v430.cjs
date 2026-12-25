// v430: turn chime, muffled enemy footsteps, drone motor, map ambience. Checks the hooks fire and the ambience follows the map; no listening.
// python3 -m http.server 8016 & node tests/sounds-v430.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true,args:['--autoplay-policy=no-user-gesture-required']});
try{const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof turnCue430==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 await tab.mouse.click(200,400);
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};const R=SFX.raw430();out.raw=!!R;if(!R)return out;
  let tones=0,noises=0;const T=R.tone,N=R.noise;SFX.raw430=()=>Object.assign({},R,{tone:function(){tones++;return T.apply(this,arguments);},noise:function(){noises++;return N.apply(this,arguments);}});
  mkBoard('clubhouse','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);cfg.map='clubhouse';G.phase='play';SCREEN='game';G.player='A';CINE.on=false;G.round=2;G.phaseIdx=0;
  const fl=allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));G.units.forEach((u,i)=>{[u.x,u.y]=fl[20+i*9];});render();
  await w(2200);out.amb=SND430.ambKey;
  tones=0;startPhase();await w(600);out.turnTones=tones;
  const me=G.units.find(u=>u.side==='A'),en=G.units.find(u=>u.side==='D');const nb=allCells().filter(([x,y])=>!blocks(cell(x,y))&&!unitAt(x,y)&&Math.max(Math.abs(x-me.x),Math.abs(y-me.y))<=3&&Math.max(Math.abs(x-me.x),Math.abs(y-me.y))>=2);
  en.hidden=true;en.mp=5;en.ap=2;let nx=null;for(const c of allCells().filter(([x,y])=>!blocks(cell(x,y))&&!unitAt(x,y)&&Math.max(Math.abs(x-me.x),Math.abs(y-me.y))<=4)){en.x=c[0];en.y=c[1];if(seenBy('A',en))continue;nx=allCells().find(([x,y])=>!blocks(cell(x,y))&&!unitAt(x,y)&&Math.max(Math.abs(x-en.x),Math.abs(y-en.y))===1&&Math.max(Math.abs(x-me.x),Math.abs(y-me.y))<=4&&!los(me.x,me.y,x,y));if(nx)break;}
  out.seen=seenBy('A',en);noises=0;G.phaseIdx=1;try{await step(en,nx[0],nx[1]);}catch(e){out.stepErr=String(e);}out.footNoises=noises;
  noises=0;SND430.lastDrone=0;drone430();out.droneNoise=noises;
  cfg.map='kafe';mkBoard('kafe','bomb','A');addTeams(['sledge'],['rook'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';await w(2500);out.amb2=SND430.ambKey;
  G.over=true;await w(2000);out.amb3=SND430.ambKey;return out;});
 console.log(JSON.stringify({r,errors}));
 assert(r.raw,'audio context');assert.equal(r.amb,'clubhouse');assert(r.turnTones>=2,'turn chime');
 assert(r.footNoises>=2,'muffled footsteps for an unseen enemy');assert(r.droneNoise>=1);assert.equal(r.amb2,'kafe');assert.equal(r.amb3,'');
 assert.deepEqual(errors,[]);console.log('PASS: sounds v430');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
