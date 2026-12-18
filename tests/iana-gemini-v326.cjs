// v326: Iana's Gemini clone is drawn as Iana's own (faded) figure, not a drone box, and is removed when the clone ends.
// python3 -m http.server 8025 & R6_THREE=/path/to/three@0.147.0 node tests/iana-gemini-v326.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[390,844],[1400,900]]){
 const p=await b.newPage({viewport:{width,height}})
 const errors=[];p.on('pageerror',e=>errors.push(e.stack))
 if(process.env.R6_THREE)await p.route('**/*',r=>{
  let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
  if(u.hostname==='127.0.0.1') f='.'+(f==='/'?'/index.html':f)
  else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
  else return r.abort()
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/?mini=0',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof gemini326==='function')
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.units=[mkUnit('iana','A',0),mkUnit('kapkan','D',0)];
  G.units[0].x=5;G.units[0].y=8;G.units[0].fd=[1,0];G.units[1].x=20;G.units[1].y=2;G.units.forEach(u=>{u.hidden=false});G.sel=G.units[0];SCREEN='game';render();update3D()})
 await p.waitForTimeout(500)
 const cell=await p.evaluate(()=>{const c=GT.iana(G.units[0]).find(([x,y])=>Math.abs(x-5)+Math.abs(y-8)>=4);return c})
 assert.ok(cell,'Iana has somewhere to send the clone')
 await p.evaluate(c=>{window.mid=null;window.done=ianaClone(G.units[0],c[0],c[1],'A').then(()=>true);
   const t=setInterval(()=>{const g=G.gadgets.find(x=>x.own==='iana');if(!g)return;update3D();const f=R3.figs[g.pid];clearInterval(t);window.mid={has:!!f,vis:f&&f.grp.visible,a:f&&f._a};},50)},cell)
 await p.waitForFunction(()=>window.mid)
 if(process.env.R6_SHOTS){const g=await p.evaluate(()=>{const g=G.gadgets.find(x=>x.own==='iana');if(g){const u=G.units[0],mx=(cwx(g.x,g.y)+cwx(u.x,u.y))/2,mz=(cwz(g.x,g.y)+cwz(u.x,u.y))/2;R3.camGoal=null;R3.camera.position.set(mx,4.5,mz+4.5);R3.controls.target.set(mx,.6,mz);R3.controls.update();}return !!g});if(g){await p.waitForTimeout(2500);await p.screenshot({path:process.env.R6_SHOTS+'/gemini-'+width+'.jpg',quality:80})}}
 const mid=await p.evaluate(()=>window.mid)
 assert.equal(mid.has,true,'clone has a figure');assert.equal(mid.vis,true);assert.equal(mid.a,.55,'own side sees a faded hologram')
 assert.equal(await p.evaluate(()=>window.done),true)
 await p.evaluate(()=>{render();update3D()});await p.waitForTimeout(1500)
 // the flicker-out runs on the frame clock (slow under software GL), so step its effects by hand
 assert.equal(await p.evaluate(()=>Object.entries(R3.figs).filter(([k])=>k.startsWith('gem')).every(([k,f])=>f.vanish===1)),true,'clone flickers out')
 await p.evaluate(()=>{for(let i=0;i<40;i++)R3.fx2=(R3.fx2||[]).filter(f=>f(.05));})
 assert.equal(await p.evaluate(()=>Object.keys(R3.figs).some(k=>k.startsWith('gem'))),false,'clone figure removed after it ends')
 assert.deepEqual(errors,[])
 await p.close()
 console.log('ok',width)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
