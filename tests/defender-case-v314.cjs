// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/defender-case-v314.cjs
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
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='D';cfg.map='bank';cfg.mission='bomb';cfg.inv.D=invFor('D',{});cfg.picks.D=rndPicks('D',true);WZ.step=WZ.seen=4;renderWiz()})
 const snap=async name=>{
  await p.waitForTimeout(440)
  const base=(process.env.R6_SHOT_DIR||'/tmp')+'/'+name
  await p.screenshot({path:base+'.png'})
  await p.locator('.pvCase').screenshot({path:base+'-tray.png'})
 }
 for(const [mode,width,height] of [['phone',390,844],['desktop',1400,900]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>{cfg.side='D';cfg.inv.D=invFor('D',{});renderWiz()})
  await p.locator('.pvFoam314').evaluate(im=>im.decode())
  assert.equal(await p.locator('.pvCase li[hidden]').count(),4)
  await snap(mode+'-empty')
  for(const k of ['bpcam','shield','impact','nitro']){
   await p.click('[data-iv="'+k+'"][data-d="1"]')
   assert.ok(await p.isVisible('[data-case-item="'+k+'"]'))
  }
  await snap(mode+'-full')
  assert.equal(await p.locator('.pvGearRow [data-d="1"]:enabled').count(),0)
  await p.click('[data-iv="shield"][data-d="-1"]')
  assert.ok(await p.isHidden('[data-case-item="shield"]'))
  await p.evaluate(()=>{cfg.side='A';renderWiz()})
  assert.equal(await p.locator('.pvFoam314').count(),0)
  assert.equal(await p.locator('.pvCase li').count(),5)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
