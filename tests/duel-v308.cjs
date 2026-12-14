const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:1400,height:900}})
 const errors=[];p.on('console',m=>{if(m.type()==='warning'||m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>errors.push(e.stack))
 if(process.env.R6_THREE)await p.route('**/*',r=>{
 let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
 if(u.hostname==='127.0.0.1') f=f.startsWith('/trial/')?f.slice(7):'.'+(f==='/'?'/index.html':f)
 else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
 else return r.abort()
 return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/?mini=0',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3)
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.gadgets=[];G.units=['capitao','twitch','sledge','thermite','iq'].map((id,i)=>mkUnit(id,'A',i)).concat(['kapkan','vigil','smoke','echo','lesion'].map((id,i)=>mkUnit(id,'D',i)));G.units.forEach((u,i)=>{u.x=i===0?5:i===5?10:i+12;u.y=i===0?8:9;u.fd=i===5?[-1,1]:[1,0];u.hidden=false});G.sel=G.units[0];G.mode='shoot';G.units[5].spotted=1;SCREEN='game';render()})
const checkHud=async()=>assert.equal(await p.evaluate(()=>{
 const boxes=[...document.querySelectorAll('header.top #online,#tracker>span:first-child,#tracker .chev,#manualBtn,#homeBtn')].map(e=>e.getBoundingClientRect());
 return boxes.length===(document.querySelector('header.top #online')?5:4)&&boxes.every(r=>r.width>20&&r.left>=0&&r.right<=innerWidth&&Math.abs(r.top-boxes[0].top)<2&&r.bottom<document.querySelector('#opsBar').getBoundingClientRect().top);
}),true);
for(const [width,height] of [[390,844],[1400,900],[320,640]]){
 await p.setViewportSize({width,height})
 await p.evaluate(()=>{G.units[5].fd=innerWidth===320?[1,0]:[-1,1];G.sel.mp=5;G.sel.ap=2;G.active=null;G.mode='shoot';G.units[5].hp=20;G.sel.pd=['YORR','YORR','YORR'];G.sel.w='rf';G.units[5].w=innerWidth===390?'smg':'';G.reroll=innerWidth===320?{A:1}:null;G.busy=true;render()})
 await p.waitForTimeout(950)
 if(width<760){
  await p.evaluate(()=>{ONLINE.n=0;placeOnline()});await checkHud()
  const before=await p.locator('#tracker').boundingBox()
  await p.evaluate(()=>{ONLINE.n=1;placeOnline()});await checkHud()
  assert.deepEqual(await p.locator('#tracker').boundingBox(),before)
 }
 await p.evaluate(()=>{CINE.on=true;R3.intro=null;R3.camGoal=null;window.done=shootUnit(G.sel,G.units[5],false,true).then(()=>true).catch(e=>{console.log('CHECK',e.stack);return false})})
 await p.waitForSelector('.die308:enabled',{timeout:10000})
 if(width<760)await checkHud();
 assert.equal(await p.evaluate(()=>{
  const dice=[...document.querySelectorAll('.die308')],row=document.querySelector('.dice308').getBoundingClientRect();
  const locked=dice.filter(b=>b.classList.contains('locked308'));
  return dice.length===4 && locked.length===Number(innerWidth===390) &&
    locked.every(b=>b.disabled&&!b.querySelector('span').getAnimations().length&&getComputedStyle(b).filter.includes('grayscale')) &&
    dice.every(b=>{const r=b.getBoundingClientRect();return r.left>=row.left&&r.right<=row.right&&r.bottom<=row.bottom&&r.top>=row.top}) &&
    R3.figs[G.sel.id].paper.children[2].geometry.index.count>0 && R3.figs[G.sel.id].paper.children[0].position.z===.008 &&
    !document.querySelector('.sintro')&&duel308.cost===1;
 }),true);
 if(process.env.R6_CAPTURE)await p.screenshot({path:process.env.R6_CAPTURE+width+'.jpg'})
 await p.evaluate(()=>document.querySelector('.die308:enabled').click())
 assert.equal(await p.locator('.glow308').count(),1)
 if(width===320){await p.waitForSelector('.choice308 button');await p.evaluate(()=>document.querySelector('.choice308 button').click())}
 assert.equal(await p.evaluate(()=>window.done),true)
 assert.equal(await p.evaluate(()=>!duel308&&!R3.cine&&!document.querySelector('.duel308')&&G.units[5].fd.join(',')===(innerWidth===320?'1,0':'-1,1')&&(innerWidth!==320||G.reroll.A===0)),true)
 assert.deepEqual(errors,[])
 console.log('PASS',width)
}
}finally{await b.close()}
})()
