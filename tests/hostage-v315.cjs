// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_SOFTWARE=1 node tests/hostage-v315.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(120000)
 const errors=[];p.on('console',m=>{if(m.type()==='warning'||m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 if(process.env.R6_SOFTWARE)await p.addInitScript(()=>{
  window.R6_BROKERS=[]
  const tick=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>tick(t=>{
   if(window.THREE&&typeof R3!=='undefined'&&R3){
    R3.hq=false;R3.renderer.shadowMap.enabled=false
    if(!R3.testRender){
     R3.testRender=R3.renderer.render.bind(R3.renderer)
     R3.renderer.render=(...args)=>{if(window.capture315){window.capture315=false;R3.testRender(...args)}}
    }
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
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','hostage','A');G.phase='play';G.phaseIdx=0;G.round=2;G.gadgets=[];G.units=['hibana','dokkaebi','ying','thermite','iq'].map((id,i)=>mkUnit(id,'A',i)).concat(['ela','lion','smoke','echo','lesion'].map((id,i)=>mkUnit(id,'D',i)));G.units.forEach((u,i)=>{u.x=5+i%5;u.y=i<5?8:6;u.fd=i===5?[-1,1]:[1,0];u.hidden=false});G.hostage={x:6,y:8,known:true,by:null};G.units[1].x=10;G.sel=G.units[0];G.mode='move';G.units.forEach(u=>u.spotted=1);SCREEN='game';render()})
console.log('game')
 await p.waitForFunction(()=>G.units.every(u=>R3.figs[u.id]?.paper))
 assert.equal(await p.evaluate(async()=> (await R3.hostCard315.ready).name),'hostagePaper315')
 assert.equal(await p.evaluate(()=>papers308.size),11)
 for(const [width,height] of [[390,844],[1400,900]]){
  console.log(width)
  await p.setViewportSize({width,height})
  await p.evaluate(()=>{
   render();size3D();R3.intro=null;R3.camGoal=null
   const t=R3.controls.target;t.set(cwx(6,8),.65,cwz(6,8))
   R3.camera.position.copy(t).add(new THREE.Vector3(-1,3,innerWidth<760?4.2:3.8))
   R3.controls.update()
  })
  await p.waitForTimeout(500)
  if(process.env.R6_SOFTWARE){
   await p.evaluate(()=>{window.capture315=true})
   await p.waitForFunction(()=>!window.capture315)
  }
  await p.screenshot({path:(process.env.R6_SHOT_DIR||'/tmp')+'/board-'+width+'.jpg'})
 }
 assert.deepEqual(await p.evaluate(async()=>{
   const h=G.hostage,c=R3.hostCard315;
   h.known=false;update3D();const hidden=!c.grp.parent;
   h.known=true;h.by=G.units[0].id;h.x=5;update3D();
   await c.standing;const rescued=c.grp.parent===R3.dynG&&!!c.active&&c.active.visible&&!c.kneeling.visible;
   h.by=null;update3D();
   return [hidden,rescued,c.ring.visible,c.base.visible,c.pivot.scale.x,c.pivot.children.filter(v=>v.visible).length];
 }),[true,true,true,true,1,1])
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
