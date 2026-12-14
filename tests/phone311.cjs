// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/phone311.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(120000)
 const errors=[];p.on('console',m=>{if(m.type()==='warning'||m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 p.setDefaultTimeout(140000)
 await p.addInitScript(()=>{
  window.R6_BROKERS=[]
  const tick=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>tick(t=>{
   if(window.THREE&&typeof R3!=='undefined'&&R3&&!R3.lightTest){
    R3.lightTest=true;R3.hq=false;R3.renderer.shadowMap.enabled=false
    const render=R3.renderer.render.bind(R3.renderer)
    R3.renderer.render=(...args)=>{if(window.drawTest||args[1]?.far===240)render(...args)}
   }
   return fn(t)
  })
 })
 if(process.env.R6_THREE)await p.route('**/*',r=>{
 let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
 if(u.hostname==='127.0.0.1') f=f.startsWith('/trial/')?f.slice(7):'.'+(f==='/'?'/index.html':f)
 else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
 else return r.abort()
 return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
console.log('loading')
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/',{timeout:180000,waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3)
console.log('loaded')
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 p.setDefaultTimeout(35000)
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='hostage';cfg.timer=90;WZ.step=WZ.seen=0;cfg.picks.A=['sledge','ash','thermite','thatcher','iq'];cfg.inv.A=invFor('A',{frag:2,clay:1,flash:1,charges:1});WZ.cur='ash';renderWiz()})
 const snap=async n=>{
  await p.waitForTimeout(420)
  console.log(n,await p.evaluate(()=>[...document.querySelectorAll('.pvMain,.pvFrame,.pvGear,.pvOpGrid,.pvSkill,.pvFooter,.pvDossier')].map(x=>[x.className,x.clientHeight,x.scrollHeight,x.clientWidth,x.scrollWidth])))
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.pvMain,.pvFrame,.pvFooter,.pvGear,.pvOpGrid')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)))
  await p.screenshot({path:(process.env.R6_SHOT_DIR||'/tmp')+'/'+n+'.png'})
 }
 for(let n=0;n<=6;n++){
  assert.equal(await p.evaluate(()=>WZ.step),n)
  if(n===4)await p.click('[data-iv=smk][data-d="1"]')
  if(n===5)await p.click('[data-tm="60"]')
  await snap(n)
  if(n!==6)await p.click('#wzNext')
 }
 await p.click('[data-wz-edit="4"]')
 await p.click('.pvGearRow:first-child b')
 assert.ok(await p.isVisible('#whyTip'))
 await p.evaluate(()=>document.querySelector('#whyTip')?.remove())
 await p.click('#wzNext')
 assert.equal(await p.evaluate(()=>WZ.step),6)
 await p.setViewportSize({width:360,height:740})
 for(let n=0;n<7;n++){
   await p.evaluate(i=>{WZ.step=i;renderWiz()},n)
   if(n===0)await p.click('[data-wz-side=D]')
   if(n===1)await p.click('[data-wz-mis=bomb]')
   if(n===3)await p.evaluate(()=>{cfg.picks.D=['tachanka','smoke','mute','pulse','rook'];WZ.cur='tachanka';renderWiz()})
   await snap('small'+n)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
