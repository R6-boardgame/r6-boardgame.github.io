// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_SOFTWARE=1 node tests/hostage-coin-v317.cjs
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
 assert.deepEqual(await p.evaluate(async()=>{
   const u=G.units[0],h=G.hostage;
   u.mp=5;u.ap=2;u.speed=5;u.run=3;
   const result=[crosses317(u,{x:8,y:8}),crosses317(u,{x:7,y:10}),crosses317(u,{x:6,y:8})];
   await escort(u);result.push(u.mp);beginAct(u);result.push(u.mp);sprint(u);result.push(u.mp);
   result.push(crosses317({x:6,y:7},{x:6,y:9}),crosses317({x:5,y:7},{x:5,y:9}));
   G.mission='bomb';result.push(crosses317(u,{x:7,y:8}));G.mission='hostage';
   return result
 }),[true,false,true,3,3,5,true,false,false])
 for(const [width,height,face] of [[390,844,true],[1400,900,false]]){
   await p.setViewportSize({width,height});
   await p.evaluate(face=>{size3D();render();window.capture315=true;window.flipDone=showCoin317(face,face?'A':'D',face?'hibana':'ela')},face)
   await p.waitForFunction(()=>document.querySelector('.flip317 .who321 em')?.textContent)
   // v321: only "<operator> 射擊"; the name takes the side colour and 射擊 stays gold.
   assert.deepEqual(await p.evaluate(()=>{const s=document.querySelector('.flip317 section'),n=s.querySelector('.who321 span'),em=s.querySelector('.who321 em');
     return [s.innerText.replace(/\s+/g,' ').trim(),n.className,getComputedStyle(n).color,getComputedStyle(em).color]}),
     face?['Hibana 射擊','atk321','rgb(239, 127, 62)','rgb(238, 200, 132)']:['Ela 射擊','def321','rgb(74, 168, 226)','rgb(238, 200, 132)'])
   assert.deepEqual(await p.evaluate(()=>new Promise(ok=>{const id=setInterval(()=>{const c=document.querySelector('.coin317');if(!c||getComputedStyle(c).animationName!=='none')return;clearInterval(id);
     ok([[...document.querySelectorAll('.metal317')].every(im=>im.complete&&im.naturalWidth>0),new DOMMatrix(getComputedStyle(c).transform).m22])},5)})),[true,face?1:-1])
   await p.screenshot({path:(process.env.R6_SHOT_DIR||'/tmp')+'/coin-'+width+'.png'})
   await p.evaluate(()=>window.flipDone)
 }
 assert.deepEqual(await p.evaluate(async()=>{
   const events=[],rng=Math.random,src=G.units[0],t=G.units[5];
   t.x=7;t.y=8;src.w='smg';G.reroll=null;G.tut2=false;
   begin308=async()=>null;shotCam=async()=>true;shotIntro=async()=>null;shotCamEnd=()=>{};
   rollDice3D=async()=>events.push('dice');showCoin317=async(h,s)=>events.push([h,s]);hostageFall321=async()=>events.push('fall');
   finish=(w)=>{G.over=true;events.push(w)};
   const h=G.hostage;
   for(const [a,b] of [[src,t],[t,src]]){
     G.hostage=h;G.over=false;Math.random=()=>0;
     await shootUnit(a,b,true)
   }
   G.over=false;G.hostage=h;Math.random=()=>.9;events.push(await collateral317(src,t));
   Math.random=rng;return events
 }),['dice',[true,'A'],'fall','D','dice',[true,'D'],'fall','A',[false,'A'],false])
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
