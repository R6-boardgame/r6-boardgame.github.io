// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_SOFTWARE=1 node tests/fallen315.cjs
// Pick buttons show operator icons; a fallen operator falls, fades and leaves only its icon token.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(120000)
 const errors=[];p.on('pageerror',e=>(console.error(e.message),errors.push(e.stack)))
 await p.addInitScript(()=>{window.R6_BROKERS=[]})
 if(process.env.R6_SOFTWARE)await p.addInitScript(()=>{const tick=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>tick(t=>{if(window.THREE&&typeof R3!=='undefined'&&R3){R3.hq=false;R3.renderer.shadowMap.enabled=false}return fn(t)})})
 if(process.env.R6_THREE)await p.route('**/*',r=>{
  let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
  if(u.hostname==='127.0.0.1')f='.'+(f==='/'?'/index.html':f)
  else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
  else return r.abort()
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/?mini=0',{timeout:180000,waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3)
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;render();renderTitle();document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';WZ.step=3;WZ.seen=6;renderWiz()})
 assert.deepEqual(await p.evaluate(()=>{const grid=[...document.querySelectorAll('.pvOpGrid .pvFace')];return [grid.length>20,grid.every(b=>b.classList.contains('icon315')&&b.querySelector('i.ic315 img')&&!b.querySelector(':scope>img'))]}),[true,true])
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.gadgets=[];G.units=['hibana','ying','iq'].map((id,i)=>mkUnit(id,'A',i)).concat(['ela','smoke'].map((id,i)=>mkUnit(id,'D',i)));G.units.forEach((u,i)=>{u.x=5+i;u.y=8;u.fd=[1,0];u.hidden=false;u.spotted=1});G.sel=null;G.mode=null;SCREEN='game';render()})
 await p.waitForFunction(()=>G.units.every(u=>R3.figs[u.id]?.paper))
 assert.equal(await p.evaluate(()=>G.units.every(u=>R3.figs[u.id].chip315)),true)
 await p.evaluate(()=>{for(const i of [1,3]){G.units[i].hp=0;G.units[i].alive=false}render()})
 await p.waitForFunction(()=>[1,3].every(i=>{const f=R3.figs[G.units[i].id];return f.hid315&&f.grave315.visible&&f.grave315.material.opacity>.9}),null,{timeout:90000})
 assert.deepEqual(await p.evaluate(()=>[1,3].map(i=>{const f=R3.figs[G.units[i].id];return [f.body.visible,Math.abs(f.body.rotation.x+Math.PI/2)<.2,f.chip315.visible]})),[[false,true,false],[false,true,false]])
 assert.equal(await p.evaluate(()=>G.units.filter(u=>u.alive).every(u=>{const f=R3.figs[u.id];return (f._a??1)===1&&f.body.visible&&f.paper.children[0].material.opacity===1})),true)
 // revive restores the figure
 await p.evaluate(()=>{const u=G.units[1];u.alive=true;u.hp=1;render()})
 assert.deepEqual(await p.evaluate(()=>{const f=R3.figs[G.units[1].id];return [f.body.visible,f.grave315.visible,f._a]}),[true,false,1])
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
