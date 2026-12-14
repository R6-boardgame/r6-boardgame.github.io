// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_SOFTWARE=1 node tests/preview311.cjs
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
 assert.equal(await p.evaluate(()=>papers308.size),0)
 assert.equal(await p.evaluate(()=>Object.keys(print310).length),74)
 assert.deepEqual(await p.evaluate(()=>[printKey310({op:'ela_alt'}),printKey310({op:'recruit_a_rifle',cop:1,w:'sn'}),printKey310({op:'recruit_a_rifle',lvHero:true,w:'sh'})]),['ela','m_sn','f_sh'])
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.gadgets=[];G.units=['hibana','dokkaebi','ying','thermite','iq'].map((id,i)=>mkUnit(id,'A',i)).concat(['ela','lion','smoke','echo','lesion'].map((id,i)=>mkUnit(id,'D',i)));G.units.forEach((u,i)=>{[u.x,u.y]=[[6,8],[6,9],[4,8],[2,8],[2,9],[8,8],[8,9],[11,8],[12,8],[13,8]][i];u.fd=i>=5?[-1,0]:[1,0];u.hidden=false});G.sel=G.units[0];G.mode='shoot';G.units.forEach(u=>u.spotted=1);SCREEN='game';render()})
console.log('game')
 await p.waitForFunction(()=>G.units.every(u=>R3.figs[u.id]?.paper))
 assert.equal(await p.evaluate(()=>papers308.size),10)
 await p.setViewportSize({width:1400,height:900})
 await p.evaluate(()=>{G.units[1].activated=true;G.units[2].stun=1;G.units[3].overwatch=true;render()})
 await p.locator('.dsUnit247').nth(4).click()
 assert.equal(await p.evaluate(()=>G.sel.op),'iq')
 await p.locator('.dsUnit247').first().click()
 assert.equal(await p.evaluate(()=>G.sel.op),'hibana')
 assert.equal(await p.locator('.flag311').count(),2)
 assert.equal(await p.locator('.pos311').first().innerText(),'G9')
 assert.equal(await p.locator('.move311').nth(1).innerText(),'移動 0')
 await p.evaluate(()=>{G.units[3].overwatch=false;render()})
 await p.evaluate(()=>{
   const [ela,lion,smoke,echo,lesion]=G.units.slice(5)
   Object.assign(ela,{hp:1});lion.hp=lion.max
   Object.assign(smoke,{x:-1,seen1:0})
   Object.assign(echo,{x:-1,seen1:1})
   Object.assign(lesion,{hp:0,alive:false,seen1:1})
   render()
 })
 const values=()=>p.locator('.ob.foe').evaluateAll(nodes=>nodes.map(n=>n.querySelector('.enemyHP311')?.innerText||null))
 const echoMax=await p.evaluate(()=>G.units[8].max)
 const [a,hpMaxLion]=await p.evaluate(()=>G.units.slice(5,7).map(u=>u.max))
 assert.deepEqual(await values(),['1/'+a,hpMaxLion+'/'+hpMaxLion,null,echoMax+'/'+echoMax,null])
 assert.equal(await p.locator('.ob.foe.dead').count(),1)
 assert.equal(await p.locator('.ob.foe.unk').count(),1)
 await p.evaluate(()=>{G.units[6].hp=2;G.units[8].hp=G.units[8].max-1;render()})
 assert.deepEqual(await values(),['1/'+a,'2/'+hpMaxLion,null,(echoMax-1)+'/'+echoMax,null])
 await p.evaluate(()=>{const t=G.units[6];const x=t.x;t.x=-1;renderOpsBar();if(document.querySelectorAll('.foe .enemyHP311').length!==3)throw Error('Lost known enemy HP');t.x=x;render()})
 for(const [width,height,preview] of [[1400,900,true],[1100,700,true],[1000,620,true],[390,844,true]]){
  await p.setViewportSize({width,height})
  await p.evaluate(on=>{
   document.documentElement.classList.toggle('desk311',on)
   G.mode='shoot';render();size3D()
  },preview)
  await p.waitForTimeout(400)
  console.log(width,preview,await p.evaluate(async()=>{
   await Promise.all([...document.querySelectorAll('.dsUnit247 img,.dsPortrait247 img')].map(i=>i.decode().catch(()=>{})))
   R3.intro=null;R3.camGoal=null
   const t=R3.controls.target;t.set(cwx(7,8)+.45,.65,cwz(7,8))
   R3.camera.position.copy(t).add(new THREE.Vector3(-2.3,5.1,8.3))
   R3.controls.update()
   for(const u of G.units){let f=R3.figs[u.id];f.body.rotation.y=f.face}
   window.drawTest=true;tick3D();window.drawTest=false
   return [...document.querySelectorAll('#panel,.dsContent247,.dsUnit247>span:first-of-type')].map(e=>[e.offsetWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])
  }))
  if(width>=1000){
   assert.deepEqual(await values(),['1/'+a,'2/'+hpMaxLion,null,(echoMax-1)+'/'+echoMax,null])
   assert(await p.evaluate(()=>document.querySelector('#opsBar').getBoundingClientRect().left>document.querySelector('#deskTop247>span').getBoundingClientRect().right))
   const clipped=await p.evaluate(()=>[...document.querySelectorAll('.dsUnit247>span:first-of-type,.skill311,.dsContent247')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1||e.closest('button')&&e.clientHeight>e.closest('button').clientHeight).map(e=>e.className+' '+e.innerText))
   assert.deepEqual(clipped,[])
  }else assert.equal(await p.locator('#deskSquad247').count(),0)
  if(width===390)assert.equal(await p.locator('.enemyHP311').count(),0)
  await p.screenshot({path:'/tmp/foe311-'+width+(preview?'':'old')+'.png',timeout:120000})
 }
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
