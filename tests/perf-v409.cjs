// v409: the static board (walls, floors, props) is drawn in merged chunks, so a game frame is a few hundred draw calls, not ~7000;
// it must look the same as drawing every piece, clicks still find wall cells, close-ups still fade walls; phones load the 1600 px operator art.
// Run: python3 -m http.server 8016 & node tests/perf-v409.cjs
// Optional: R6_THREE_DIR=<unpacked three@0.147.0 package>, R6_SHOT_DIR for screenshots, R6_VIEW=phone|desktop.
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',SHOT=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{
 const VIEWS=[['phone',{...devices['iPhone 13'],viewport:{width:390,height:844}}],['desktop',{viewport:{width:1400,height:900}}]].filter(([n])=>!process.env.R6_VIEW||n===process.env.R6_VIEW);
 for(const [name,view] of VIEWS){
  const ctx=await browser.newContext(view);
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|google\.com/,r=>r.abort());
  if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'text/javascript'}));
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
  let g=page;if(/portrait\.html/.test(page.url()))g=await (await page.waitForSelector('#r6PortraitFrame')).contentFrame();
  await g.waitForFunction(()=>typeof merge409==='function'&&typeof R3!=='undefined'&&!!R3&&!!R3.renderer,null,{timeout:90000});
  const hero=await g.evaluate(()=>[copArt({},0),lvArt('smg')]);
  if(name==='phone')assert.deepEqual(hero,['img/cop/p/f.webp','img/cop/p/m_smg.webp']);else assert.deepEqual(hero,['img/cop/f.webp','img/cop/m_smg.webp']);
  await g.addStyleTag({content:'#boot{display:none!important}'});
  for(const map of ['bank','consulate','clubhouse','kafe']){
   const r=await g.evaluate(async map=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO').forEach(e=>e.remove());
    mkBoard(map,'bomb','A',null);addTeams(['ash','twitch','sledge','thermite','iq'],['jager','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
    G.sel=G.units.find(u=>u.side==='A');SCREEN='game';R3.hq=false;render();autoDeploy257();startPlay();G.player='A';render();
    await new Promise(r=>setTimeout(r,600));R3.intro=null;R3.camGoal=null;setView('top');R3.controls.update();
    const R=R3.renderer,shot=()=>{R.render(R3.scene,R3.camera);return {calls:R.info.render.calls,url:R.domElement.toDataURL('image/png')};};
    const a=shot();
    // draw every piece on its own (the pre-v409 way) and compare
    M409.ms.forEach(m=>m.visible=false);M409.chunks.forEach(ch=>ch.src.forEach(o=>o.layers.set(0)));const b=shot();
    M409.ms.forEach(m=>m.visible=true);M409.chunks.forEach(ch=>ch.src.forEach(o=>o.layers.set(1)));
    const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});const [ia,ib]=await Promise.all([img(a.url),img(b.url)]);
    const c=document.createElement('canvas');c.width=ia.width;c.height=ia.height;const x=c.getContext('2d');x.drawImage(ia,0,0);const da=x.getImageData(0,0,c.width,c.height).data;x.clearRect(0,0,c.width,c.height);x.drawImage(ib,0,0);const db=x.getImageData(0,0,c.width,c.height).data;
    let bad=0;for(let i=0;i<da.length;i+=4){if(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])>60)bad++;}
    // a click ray still lands on a wall piece's cell
    const wall=[...M409.chunks.values()].flatMap(ch=>[...ch.src]).find(o=>o.userData.cell&&isWallC(cell(...o.userData.cell)));
    const rc=new THREE.Raycaster();rc.layers.enableAll();const wp=new THREE.Vector3();wall.getWorldPosition(wp);rc.set(new THREE.Vector3(wp.x,5,wp.z),new THREE.Vector3(0,-1,0));
    let hitCell=null;for(const h of rc.intersectObjects([R3.staticG],true)){let o=h.object;while(o&&!o.userData.cell)o=o.parent;if(o){hitCell=o.userData.cell;break;}}
    // close-up fades: the chunk opens, and closes again when the shot ends
    const ck=wall.userData.ck409;R3.cineHid=R3.cineHid||[];const n0=R3.cineHid.length;R3.cineHid.push({o:wall,ms:[]});
    const cc=cineClear;let opened=false;{const n=R3.cineHid.length-1;for(const h of R3.cineHid.slice(n))h.o.traverse(o=>{if(o.userData.ck409)open409(o.userData.ck409);});}opened=M409.open.has(ck)&&wall.layers.mask===1;
    R3.cineSave={p:R3.camera.position.clone(),t:R3.controls.target.clone()};R3.cine=true;shotCamEnd();const closed=!M409.open.size&&wall.layers.mask===2;
    return {calls:a.calls,before:b.calls,bad,px:da.length/4,hitOk:!!hitCell&&hitCell+''===wall.userData.cell+'',opened,closed,ms:M409.ms.length};},map);
   console.log(name,map,JSON.stringify(r));
   assert(r.calls*4<r.before,`${map}: far fewer draw calls (${r.calls} vs ${r.before})`);
   assert(r.bad/r.px<.003,`${map}: looks the same (${r.bad} px differ)`);
   assert(r.hitOk,`${map}: click finds the wall cell`);assert(r.opened&&r.closed,`${map}: close-up opens and closes the chunk`);
   if(map==='bank')await page.screenshot({path:`${SHOT}/v409-${name}-bank.png`});
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',name);
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
