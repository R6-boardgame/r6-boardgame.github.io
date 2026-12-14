// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/brief311.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:1400,height:900}});p.setDefaultTimeout(120000)
 const errors=[];p.on('console',m=>{if(m.type()==='warning'||m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 p.setDefaultTimeout(140000)
 await p.addInitScript(()=>{
  window.R6_BROKERS=[]
  const tick=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>tick(t=>{
   if(window.THREE&&typeof R3!=='undefined'&&R3&&!R3.lightTest){
    R3.lightTest=true;R3.hq=false;R3.renderer.shadowMap.enabled=false
    const render=R3.renderer.render.bind(R3.renderer)
    R3.renderer.render=(...args)=>{if(window.drawTest)render(...args)}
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
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';WZ.step=WZ.seen=0;renderWiz()})
 p.setDefaultTimeout(8000)
 const snap=async n=>{
  await p.mouse.move(0,0)
  await p.waitForTimeout(400)
  await p.screenshot({path:'/tmp/brief-'+n+'.png'})
  const overflow=await p.evaluate(()=>[...document.querySelectorAll('.pvMain,.pvFooter,.pvChoiceLabel,.clockList311 button,.pvTiming311')].filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2).map(e=>e.className))
  console.log(n,overflow)
  if(overflow.length)process.exitCode=1
 }
 for(const width of [1400,1000]){
  await p.setViewportSize({width,height:width===1400?900:620})
  await p.evaluate(()=>{WZ.step=0;renderWiz()})
  await p.click('[data-wz-side=D]')
  await p.click('[data-wz-side=A]')
  await snap('side'+width)
  await p.click('#wzNext')
  await p.click('[data-wz-mis=hostage]')
  await snap('mission'+width)
  await p.click('[data-wz-mis=bomb]')
  await p.click('#wzNext')
  assert.equal(await p.evaluate(()=>WZ.step),2)
  await p.evaluate(()=>{cfg.picks.A=rndPicks('A',true);WZ.step=4;renderWiz()})
  await p.click('#wzNext')
  for(const n of [0,45,90,120,60]){
   await p.click('[data-tm="'+n+'"]')
   assert.equal(await p.evaluate(()=>cfg.timer),n)
   assert.equal(await p.locator('.clockDial311 strong').innerText(),n?await p.evaluate(t=>fmtClock(t*5000),n):'∞')
   if(!n)await snap('off'+width)
  }
  await p.waitForTimeout(550)
  await snap('timer'+width)
  const demo=await p.locator('.watch311 img').evaluate(e=>e.naturalWidth)
  assert.ok(demo>0)
  let frame=0
  for(const [sec,angle] of [[45,-33.75],[90,67.5],[120,135],[0,180],[60,0]]){
   await p.evaluate(t=>{
    document.querySelector('[data-tm="'+t+'"]').click()
    window.motion=document.querySelector('.watch311').getAnimations({subtree:true})
    for(const a of motion)a.pause()
   },sec)
   assert.equal(await p.evaluate(()=>motion.length),2)
   if(width===1400&&process.env.R6_WATCH_FRAMES){
    for(const ms of [0,50,100,150,200,250,300,350,400,450,550]){
     await p.evaluate(t=>{for(const a of motion)a.currentTime=t},ms)
     const path=process.env.R6_WATCH_FRAMES+'/'+String(frame++).padStart(3,'0')+'.jpg'
     await p.screenshot({path,quality:88})
     if(ms===550)for(let i=0;i<9;i++)fs.copyFileSync(path,process.env.R6_WATCH_FRAMES+'/'+String(frame++).padStart(3,'0')+'.jpg')
    }
   }
   assert.equal(await p.evaluate(()=>{motion.forEach(a=>a.finish());return document.querySelector('.watchHand311').style.transform}),'rotate('+angle+'deg)')
  }
  assert.ok(await p.evaluate(()=>{
    const pick=t=>document.querySelector('[data-tm="'+t+'"]').click()
    pick(120)
    const h=document.querySelector('.watchHand311')
    h.getAnimations()[0].currentTime=150
    const before=new DOMMatrix(getComputedStyle(h).transform)
    pick(45)
    const after=new DOMMatrix(getComputedStyle(h).transform)
    return Math.abs(before.a-after.a)<.01&&Math.abs(before.b-after.b)<.01&&h.getAnimations().length===1
  }))
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.click('[data-tm="90"]')
  assert.equal(await p.locator('.watch311').evaluate(e=>e.getAnimations({subtree:true}).length),0)
  await snap('ninety'+width)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.click('#wzNext')
  assert.equal(await p.evaluate(()=>WZ.step),6)
 }
 await p.setViewportSize({width:390,height:844})
 await p.waitForSelector('#wiz.pv257.phone311')
 for(const step of [0,1,5]){
  await p.evaluate(s=>{WZ.step=s;renderWiz()},step)
  await snap('phone'+step)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
