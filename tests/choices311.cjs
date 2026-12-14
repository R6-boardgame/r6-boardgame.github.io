// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/choices311.cjs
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
 // A real pointer gesture unlocks Web Audio. Verify actual decoded playback.
 await p.mouse.click(1,1)
 await p.evaluate(()=>{
   window.cues=[]
   const play=SFX.play,ui=SFX.ui
   SFX.play=(k,...args)=>{const result=play(k,...args);cues.push([k,result]);return result}
   SFX.ui=(k,...args)=>{cues.push([k,'generic']);return ui(k,...args)}
 })
 await p.waitForTimeout(1000)
 for(const [target,sound] of [['data-wz-side=D','reinforce311'],['data-wz-mis=hostage','spot311'],['data-wz-mis=bomb','panel311']]){
  if(sound==='spot311')await p.click('#wzNext')
  await p.evaluate(()=>{cues.length=0})
  await p.click('['+target+']')
  const log=await p.evaluate(()=>cues)
  console.log('audio',log)
  assert.deepEqual(log,[[sound,true]])
 }
 let frame=0
 async function choose(k,w){
  const sel=k.length===1?'[data-wz-side='+k+']':'[data-wz-mis='+k+']'
  const info=await p.evaluate(s=>{
    document.querySelector(s).click()
    const b=document.querySelector(s)
    window.anims=b.getAnimations({subtree:true})
    for(const a of anims){a.pause();a.currentTime=0}
    return [b.getAttribute('aria-pressed'),cfg.side,cfg.mission,anims.length]
  },sel)
  console.log(k,w,info)
  assert.equal(info[0],'true')
  assert.equal(info[k.length===1?1:2],k)
  if(w===1400)assert.ok(info[3]>0)
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.pvChoices img')].map(i=>i.decode())))
  if(w===1400&&process.env.R6_FRAMES)for(let i=0;i<16;i++){
    await p.evaluate(t=>anims.forEach(a=>a.currentTime=t),i*50)
    const name=()=>process.env.R6_FRAMES+'/'+String(frame++).padStart(3,'0')+'.jpg'
    const path=name()
    await p.screenshot({path,quality:90})
    if(i===15)for(let j=0;j<12;j++)fs.copyFileSync(path,name())
  }
  await p.evaluate(()=>anims.forEach(a=>a.finish()))
  await p.screenshot({path:'/tmp/choice'+k+w+'.png'})
  if(k==='hostage')assert.ok(await p.evaluate(()=>document.querySelector('.room311 img').src===GIMG.hostageFig))
 }
 for(const w of [1400,1000]){
  await p.setViewportSize({width:w,height:w===1400?900:620})
  await p.evaluate(()=>{WZ.step=0;renderWiz()})
  await choose('D',w);await choose('A',w)
  await p.click('#wzNext')
  await choose('hostage',w);await choose('bomb',w)
  await p.click('#wzNext')
  assert.equal(await p.evaluate(()=>WZ.step),2)
 }
 await p.setViewportSize({width:390,height:844})
 await p.waitForSelector('#wiz.pv257.phone311')
 for(const st of [0,1]){
  await p.evaluate(s=>{WZ.step=s;renderWiz()},st)
  await p.waitForTimeout(350)
  await p.screenshot({path:'/tmp/choicePhone'+st+'.png'})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
