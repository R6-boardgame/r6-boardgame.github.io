// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_SOFTWARE=1 node tests/paper-v310.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(120000)
 const errors=[];p.on('console',m=>{if(m.type()==='warning'||m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 if(process.env.R6_SOFTWARE)await p.addInitScript(()=>{
  const tick=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>tick(t=>{
   if(window.THREE&&typeof R3!=='undefined'&&R3){
    R3.hq=false;R3.renderer.shadowMap.enabled=false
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
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/?mini=0',{timeout:180000,waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3)
console.log('loaded')
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 assert.equal(await p.evaluate(()=>papers308.size),0)
 assert.equal(await p.evaluate(()=>Object.keys(print310).length),74)
 assert.deepEqual(await p.evaluate(()=>[printKey310({op:'ela_alt'}),printKey310({op:'recruit_a_rifle',cop:1,w:'sn'}),printKey310({op:'recruit_a_rifle',lvHero:true,w:'sh'})]),['ela','m_sn','f_sh'])
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.gadgets=[];G.units=['hibana','dokkaebi','ying','thermite','iq'].map((id,i)=>mkUnit(id,'A',i)).concat(['ela','lion','smoke','echo','lesion'].map((id,i)=>mkUnit(id,'D',i)));G.units.forEach((u,i)=>{u.x=5+i%5;u.y=i<5?8:9;u.fd=i===5?[-1,1]:[1,0];u.hidden=false});G.sel=G.units[0];G.mode='shoot';G.units.forEach(u=>u.spotted=1);SCREEN='game';render()})
console.log('game')
 await p.waitForFunction(()=>G.units.every(u=>R3.figs[u.id]?.paper))
 assert.equal(await p.evaluate(()=>papers308.size),10)
 for(const [width,height] of [[390,844],[1400,900]]){
  console.log(width)
  await p.setViewportSize({width,height})
  await p.evaluate(()=>{
   render();size3D();R3.intro=null;R3.camGoal=null
   const t=R3.controls.target;t.set(cwx(6,8),.65,cwz(6,8))
   R3.camera.position.copy(t).add(new THREE.Vector3(-1,3,innerWidth<760?6:5))
   R3.controls.update()
  })
  await p.waitForTimeout(1200)
  await p.screenshot({path:(process.env.R6_SHOT_DIR||'/tmp')+'/paper-'+width+'.jpg'})
 }
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
