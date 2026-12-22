// v380: operators hop cell to cell (arc up, then land) with a left/right sway that alternates between steps, instead of sliding.
// R6_CHROME=... R6_THREE=/path/to/three147 node tests/hop-move-v380.cjs  (serve the repo on 8016 first)
const assert=require('node:assert/strict');const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);
  if(u.hostname==='127.0.0.1')f='.'+(f==='/'?'/index.html':f);else if(process.env.R6_THREE&&u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];else return r.abort();
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();});
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/?mini=0',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof mkBoard==='function'&&typeof hop380==='function');
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
 const r=await p.evaluate(async()=>{
  // drive hop380 directly with a fake figure so the test doesn't depend on a particular map layout
  const f={grp:{position:new THREE.Vector3(0,0,0)},target:new THREE.Vector3(0,0,0),dead:false},wait=ms=>new Promise(r=>setTimeout(r,ms));
  const samples=[];const tick=async ms=>{const t0=performance.now();while(performance.now()-t0<ms){hop380(f,false);const P=f.grp.position;samples.push({x:P.x,y:P.y,z:P.z,s:f.sway380});await wait(16);}};
  f.target.set(0,0,1);await tick(70);f.target.set(0,0,2);await tick(70);f.target.set(0,0,3);await tick(900);
  const dash={grp:{position:new THREE.Vector3(0,0,0)},target:new THREE.Vector3(0,0,1),dead:false};hop380(dash,true);
  return {samples,end:f.grp.position.toArray(),dashY:dash.grp.position.y,hops:f.hopN380};});
 const S=r.samples,maxY=Math.max(...S.map(s=>s.y)),xs=S.map(s=>s.x);
 console.log(JSON.stringify({maxY,minX:Math.min(...xs),maxX:Math.max(...xs),end:r.end,hops:r.hops}));
 assert.equal(r.hops,3,'one hop per cell');
 assert.ok(maxY>.12,'figure lifts off the floor while hopping');
 assert.ok(Math.min(...xs)<-.02&&Math.max(...xs)>.02,'sideways sway goes both left and right across steps');
 assert.ok(S.some(s=>s.s>.03)&&S.some(s=>s.s<-.03),'body roll alternates');
 assert.deepEqual(r.end.map(v=>+v.toFixed(3)),[0,0,3],'lands exactly on the last cell');
 assert.equal(r.dashY,0,'shield dash still slides');
 assert.deepEqual(errors.filter(e=>!/THREE/.test(e)),[]);console.log('PASS');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await b.close();}})();
