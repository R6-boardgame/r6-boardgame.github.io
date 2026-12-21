// v374: in a timed game against the computer, the computer's own phases don't run down its clock.
// R6_CHROME=... R6_THREE=/path/to/three147 node tests/ai-clock-v374.cjs  (serve the repo on 8016 first)
const assert=require('node:assert/strict');const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);
  if(u.hostname==='127.0.0.1')f='.'+(f==='/'?'/index.html':f);else if(process.env.R6_THREE&&u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];else return r.abort();
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();});
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/?mini=0',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof mkBoard==='function'&&typeof clockReset==='function');
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
 const r=await p.evaluate(async()=>{CINE.on=false;TU=null;cfg.timer=60;mkBoard('bank','bomb','A');G.phase='play';G.round=2;G.player='A';G.busy=true;
  clockReset();const enemy=ORDER.indexOf('D'),mine=ORDER.indexOf('A'),wait=ms=>new Promise(r=>setTimeout(r,ms));
  // computer's phase: its clock stays put
  G.phaseIdx=enemy;G.ai=true;const d0=G.clock.D;await wait(1500);const d1=G.clock.D;
  // player's phase: the player's clock runs as before
  G.phaseIdx=mine;G.ai=false;const a0=G.clock.A;await wait(1500);const a1=G.clock.A;
  return {d0,d1,a0,a1};});
 console.log(JSON.stringify(r));
 assert.ok(r.d0>0);assert.equal(r.d1,r.d0,'computer clock must not tick during its own turn');
 assert.ok(r.a1<r.a0-800,'player clock still ticks');
 assert.deepEqual(errors.filter(e=>!/THREE/.test(e)),[]);console.log('PASS');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await b.close();}})();
