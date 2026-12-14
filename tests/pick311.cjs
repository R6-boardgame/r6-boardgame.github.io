// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/pick311.cjs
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
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';WZ.step=WZ.seen=3;cfg.picks.A=['sledge','ash'];WZ.cur='hibana';renderWiz()})
 const snap=async n=>{
  await p.waitForTimeout(350)
  console.log(n,await p.evaluate(()=>[...document.querySelectorAll('.pvOpGrid,.pvDossier,.pvSlots,.pvSkill')].map(e=>[e.clientWidth,e.clientHeight,e.scrollHeight])))
  await p.screenshot({path:'/tmp/pick'+n+'.png'})
 }
 p.setDefaultTimeout(8000)
 await snap('after')
 const checkLayout=async()=>assert.deepEqual(await p.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect()
   const grid=box('.pvOpGrid'),footer=box('.pvFooter'),slot=box('.pvSlots'),add=box('#mfAdd')
   return [grid.bottom<=footer.top,add.bottom<=footer.top,slot.right<box('#mfRnd').left,footer.bottom<=innerHeight+1]
 }),[true,true,true,true])
 await checkLayout()
 const checkGrid=async()=>assert.ok(await p.locator('.pvOpGrid').evaluate(g=>g.scrollHeight<=g.clientHeight+1&&g.scrollWidth<=g.clientWidth+1))
 await checkGrid()
 const search=p.locator('.pvFind input')
 await search.fill('Hibana')
 assert.equal(await p.locator('.pvOpGrid [data-k]:visible').count(),1)
 await p.click('.pvFind button')
 assert.ok(await p.isVisible('.pvNoMatch'))
 await search.fill('sledge')
 await p.click('[data-pvslot="0"]')
 assert.equal(await search.inputValue(),'sledge')
 await p.dblclick('.pvOpGrid [data-k=sledge]')
 assert.equal(await p.locator('[data-pvslot]').count(),2)
 await search.fill('')
 assert.equal(await p.locator('.locked:visible').count(),0)
 await p.click('#mfRnd')
 assert.equal(await p.locator('[data-pvslot]').count(),5)
 await p.click('#wzNext')
 assert.equal(await p.evaluate(()=>WZ.step),4)
 await p.evaluate(()=>{cfg.side='D';WZ.step=3;WZ.cur='smoke';cfg.picks.D=['mute','doc','rook'];renderWiz()})
 await snap('defense')
 await checkGrid()
 await p.setViewportSize({width:1000,height:620})
 await snap('small')
 await checkLayout()
 await p.click('.pvOpGrid [data-k=echo]')
 assert.equal(await p.locator('.pvDossierContent header b').innerText(),'Echo')
 await p.click('.pvOpGrid [data-k=smoke]')
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.pvDice>div>span')].every(el=>el.scrollWidth<=el.clientWidth&&new Set([...el.children].map(i=>i.offsetTop)).size<=1)))
 await checkGrid()
 await p.setViewportSize({width:390,height:844})
 await p.waitForSelector('#wiz.pv257.phone311')
 assert.equal(await search.count(),1)
 await snap("phone")
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
