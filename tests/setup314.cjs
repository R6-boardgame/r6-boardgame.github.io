// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/setup314.cjs
// The solo briefing must not redraw the hidden board; v361: map previews are pictures, so picking a map draws nothing.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(180000)
 const errors=[];p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 await p.addInitScript(()=>{window.R6_BROKERS=[]})
 if(process.env.R6_THREE)await p.route('**/*',r=>{
  let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
  if(u.hostname==='127.0.0.1')f='.'+(f==='/'?'/index.html':f)
  else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
  else return r.abort()
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/',{timeout:180000,waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3)
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';WZ.step=WZ.seen=0;renderWiz()
  window.draws=0;const r=R3.renderer.render.bind(R3.renderer);R3.renderer.render=(...a)=>{draws++;return r(...a)}})
 await p.waitForTimeout(1500)
 assert.equal(await p.evaluate(()=>draws),0,'board behind the briefing keeps drawing')
 await p.evaluate(()=>{WZ.step=2;WZ.seen=6;renderWiz()})
 const counts=[]
 for(const k of ['clubhouse','kafe','clubhouse','kafe']){
  await p.evaluate(()=>{draws=0})
  await p.click(`[data-wz-map=${k}]`)
  await p.waitForFunction(()=>document.querySelector('img.pvMap3')?.complete)
  await p.waitForTimeout(600)
  counts.push(await p.evaluate(()=>draws))
 }
 console.log('map draws',counts)
 assert.deepEqual(counts,[0,0,0,0])
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
