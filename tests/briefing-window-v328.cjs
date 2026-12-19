// R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 R6_TEST_URL=http://127.0.0.1:8016/ node tests/briefing-window-v328.cjs
// No online count over the solo briefing, picker tiles are icon only, and walls reach an un-barricaded window frame.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
const dir=(process.env.R6_SHOT_DIR||'/tmp')+'/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 try{for(const [view,width,height] of [['phone',390,844],['desktop',1400,900]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:view==='phone'?2:1});p.setDefaultTimeout(180000);
  const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{window.R6_BROKERS=[]});
  if(process.env.R6_THREE)await p.route('**/*',r=>{
   const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);
   if(u.hostname==='127.0.0.1')f='.'+(f==='/'?'/index.html':f);
   else if(u.href.includes('three@0.147.0/'))f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];
   else return r.abort();
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();});
  await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3);
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
  await p.evaluate(()=>{G=null;SCREEN='title';WZ.coop=false;TU=null;ONLINE.n=1;render();renderTitle();placeOnline();});
  assert.ok(await p.$('#online'),'lobby keeps the count');
  await p.evaluate(()=>{document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';WZ.step=0;WZ.seen=6;renderWiz();});
  for(let i=0;i<7;i++){await p.evaluate(i=>{WZ.step=i;renderWiz();placeOnline();},i);assert.equal(await p.$('#online'),null,'step '+i);if(!i){await p.waitForTimeout(500);await p.screenshot({path:dir+view+'-side.png'});}}
  for(const side of ['A','D']){
   await p.evaluate(s=>{cfg.side=s;cfg.picks[s]=s==='A'?['sledge','blackbeard']:['tachanka'];WZ.cur=cfg.picks[s][0];WZ.step=3;renderWiz();},side);
   await p.waitForTimeout(700);
   const bad=await p.evaluate(()=>[...document.querySelectorAll('.pvFace.icon315')].filter(f=>f.querySelector('b')||!f.getAttribute('aria-label')||f.querySelector('i img').clientHeight<f.clientHeight*.85).length);
   assert.equal(bad,0,'tiles show only a large icon and keep an accessible name');
   await p.screenshot({path:dir+view+'-pick-'+side+'.png'});
  }
  await p.evaluate(()=>{document.querySelector('#wiz').hidden=true;goTitle();});
  assert.ok(await p.$('#online'),'count returns in the lobby');
  // take the barricade off a single window and check both neighbours reach it
  const r=await p.evaluate(()=>{cfg.side='A';cfg.map='bank';cfg.picks.A=['sledge','ash','thermite','thatcher','iq'];newGame();
   const w=allCells().map(([x,y])=>[x,y,cell(x,y)]).find(([x,y,c])=>c.t==='bar'&&c.kind==='window'&&!c.pair&&y>0&&isWallC(cell(x-1,y))&&isWallC(cell(x+1,y))&&cell(x-1,y).t!=='bar'&&cell(x+1,y).t!=='bar');
   const [x,y,c]=w;c.t='floor';c.unbar=true;c.opened=true;buildStatic(G.map);R3.sig='';
   R3.staticG.updateMatrixWorld(true);
   const gap=s=>{const ray=new THREE.Raycaster(new THREE.Vector3(x+.5+s*.75,5,y+.5),new THREE.Vector3(0,-1,0));ray.camera=R3.camera;const h=ray.intersectObjects(R3.staticG.children,false)[0];return h?h.point.y:0;};
   window.WIN=[x,y];return {x,y,l:gap(-1),r:gap(1),h:WALLH[R3.wall]};});
  console.log(view,r);
  assert.ok(Math.abs(r.l-r.h)<.05&&Math.abs(r.r-r.h)<.05,'wall reaches the open window frame');
  await p.evaluate(()=>{const [x,y]=WIN;const look=()=>{R3.controls.target.set(x+.5,.4,y+.5);R3.camera.position.set(x+2.5,5.5,y+5.5);R3.controls.update();};look();window.LOOK=setInterval(look,16);});
  await p.waitForTimeout(4000);await p.screenshot({path:dir+view+'-window.png'});
  assert.deepEqual(errors,[]);await p.close();}
 console.log('PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
