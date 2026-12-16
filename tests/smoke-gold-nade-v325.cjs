// v325: teammates in smoke are see-through, no trophy loss before Gold, frag grenades use the duel close-up with grenade dice.
// python3 -m http.server 8025 & R6_THREE=/path/to/three@0.147.0 node tests/smoke-gold-nade-v325.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[390,844],[1400,900]]){
 const p=await b.newPage({viewport:{width,height}})
 const errors=[];p.on('console',m=>{if(m.text().startsWith('CHECK'))console.log(m.text())});p.on('pageerror',e=>errors.push(e.stack))
 if(process.env.R6_THREE)await p.route('**/*',r=>{
  let u=new URL(r.request().url()),f=decodeURIComponent(u.pathname)
  if(u.hostname==='127.0.0.1') f='.'+(f==='/'?'/index.html':f)
  else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1]
  else return r.abort()
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8025/?mini=0',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof trGame==='function')
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'})
 // smoke
 await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.phase='play';G.phaseIdx=0;G.round=2;G.units=['sledge','thermite'].map((id,i)=>mkUnit(id,'A',i)).concat(['kapkan','smoke'].map((id,i)=>mkUnit(id,'D',i)));
  const P=[[5,8],[8,8],[10,8],[6,9]];G.units.forEach((u,i)=>{u.x=P[i][0];u.y=P[i][1];u.fd=[1,0];u.hidden=false;u.hp=9});
  G.gadgets=[{type:'smk',x:5,y:8,side:'A',alive:true},{type:'smk',x:5,y:9,side:'A',alive:true}];G.sel=null;SCREEN='game';render();update3D()})
 await p.waitForTimeout(800)
 // trophies
 assert.deepEqual(await p.evaluate(()=>{const r=[];for(const t of [0,120,599,600,650]){ECO.tr=t;G._trd=null;G._ffn=1;const x=trGame(false,[],true);r.push(x.n);}G._ffn=0;G._trd=null;return r;}),[0,120,599,600,645])
 assert.deepEqual(await p.evaluate(()=>{update3D();const a=R3.figs[G.units[0].id],e=R3.figs[G.units[3].id],t=R3.figs[G.units[1].id];return [a.grp.visible,a._a,e.grp.visible,t._a!==.45]}),[true,.45,false,true])
 if(process.env.R6_SHOTS){await p.evaluate(()=>{const u=G.units[0];R3.camGoal={p:new THREE.Vector3(cwx(u.x,u.y)-2.6,3.2,cwz(u.x,u.y)+2.6),t:new THREE.Vector3(cwx(u.x,u.y),.6,cwz(u.x,u.y))}});await p.waitForTimeout(1500);await p.screenshot({path:process.env.R6_SHOTS+'/smoke-'+width+'.jpg',quality:80})}
 // leaving smoke restores the shared look
 assert.equal(await p.evaluate(()=>{G.gadgets=[];update3D();return R3.figs[G.units[0].id]._a}),1)
 // grenade
 await p.evaluate(()=>{CINE.on=true;R3.intro=null;R3.camGoal=null;const u=G.units[0];G.active=u;G.sel=u;G.busy=true;window.hp0=G.units[2].hp;
   window.done=throwGadget(u,'frag',10,8).then(()=>true).catch(e=>{console.log('CHECK',e.stack);return false})})
 const poll=async(fn,ms)=>{for(let t=0;t<ms;t+=150){if(await p.evaluate(fn))return;await p.waitForTimeout(150)}throw new Error('timeout '+fn)}
 await poll(()=>!!document.querySelector('.duel308 .die308'),15000)
 if(process.env.R6_SHOTS){await p.waitForTimeout(700);await p.screenshot({path:process.env.R6_SHOTS+'/nade-mid-'+width+'.jpg',quality:80})}
 assert.equal(await p.evaluate(()=>document.querySelector('.tray308 header b').textContent.includes('手榴彈骰')&&document.querySelectorAll('.die308').length===1),true)
 await poll(()=>!duel308||document.querySelector('.stats308 div:last-child strong')?.textContent!=='–',8000)
 if(process.env.R6_SHOTS)await p.screenshot({path:process.env.R6_SHOTS+'/nade-'+width+'.jpg',quality:80})
 assert.equal(await p.evaluate(()=>window.done),true)
 const res=await p.evaluate(()=>({lost:window.hp0-G.units[2].hp,shown:null,open:!!document.querySelector('.duel308')}))
 assert.equal(res.open,false);assert.ok([0,1,2,3].includes(res.lost))
 assert.deepEqual(errors,[])
 console.log('PASS',width,'grenade dmg',res.lost)
 await p.close()
 }
 }finally{await b.close()}
})()
