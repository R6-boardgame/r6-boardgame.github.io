// v393: traps name their owner and passives say when they work, without telling the other side about someone it can't see. Isolated guest browser.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({viewport:{width:1100,height:700}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof hint393==='function'&&!!R3,null,{timeout:60000});
 const r=await page.evaluate(async()=>{CINE.on=false;R3.renderer.render=()=>{};document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot').forEach(e=>e.remove());
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),out={trap:{},say:{}};let seen=[];const base=fxPlay;fxPlay=function(e){seen.push(e);return base.apply(this,arguments);};
  const setup=(a,d,side)=>{mkBoard('bank','bomb',side);addTeams([a],[d],INV_DEF.A,INV_DEF.D,side==='A',side==='D');G.gadgets=[];G.phase='play';G.round=2;SCREEN='game';hint393.m={};const A=G.units.find(u=>u.side==='A'),D=G.units.find(u=>u.side==='D');return [A,D];};
  const rooms=()=>allCells().filter(([x,y])=>setupIndoor(x,y)&&!blocks(cell(x,y)));
  for(const [k,op,type] of [['grz','ela','grz'],['eye','maestro','eye'],['argusHit','zero','argus'],['gate','aruni',null]])for(const side of ['A','D']){
   const byA=op==='zero',[A,D]=setup(byA?'zero':'sledge',byA?'rook':op,side),v=byA?D:A,o=byA?A:D,R=roomOf(...rooms().find(([x,y])=>roomOf(x,y).length>12)).filter(([x,y])=>!blocks(cell(x,y)));
   let to=R[4],from=R[4],g=null;if(type){g=R.find(p=>cheb(...p,...to)===2)||R[0];G.gadgets.push({type,x:g[0],y:g[1],side:o.side,alive:true});}
   else{/* v467: Aruni places her gates at setup; walk onto one */G.gadgets=G.gadgets.filter(q=>q.type!=='gate');const L=GT.aruni(o,true),sp=L.find(([x,y])=>!blocks(cell(x,y))&&!cell(x,y).pair)||L[0],c=cell(...sp);if(blocks(c)){c.t='floor';c.wasBar=true;}PLACE.aruni(o,...sp);to=sp;from=adj4(...sp).find(q=>!blocks(cell(...q)));}
   [v.x,v.y]=to;[o.x,o.y]=rooms().reverse()[0];v.hp=v.max=9;G.sel=null;render();await wait(60);seen=[];const t0=performance.now(),ok=await Promise.race([stepHooks(v,...to,...from).then(()=>true),wait(8000).then(()=>false)]);
   const e=seen.find(q=>q.k==='skill392'&&q.s===k);out.trap[k+side]={ok,ev:!!e&&e.tid===v.id,rule:k==='grz'||k==='gate'?v.stun:!!v.spotted,ms:Math.round(performance.now()-t0)};}
  const said=()=>seen.filter(e=>e.k==='hint393').map(e=>[e.op,e.txt,e.own,e.ids.length].join('|'));
  let [A,D]=setup('sledge','warden','D');const put=(a,d,n=2)=>{const p=rooms(),R=roomOf(...p.find(([x,y])=>roomOf(x,y).length>12)).filter(([x,y])=>!blocks(cell(x,y)));[a.x,a.y]=R[0];const q=R.find(c=>cheb(...c,...R[0])===n);[d.x,d.y]=q;};
  put(A,D);seen=[];out.wardenStun=stunU(D)||!!D.stun;out.say.warden=said();
  [A,D]=setup('nokk','rook','A');put(A,D);seen=[];const cr=camRooms;camRooms=()=>[new Set([A.y*G.W+A.x])];camCheck(A);camCheck(A);camRooms=cr;out.nokkSpot=!!A.spotted;out.say.nokk=said();
  [A,D]=setup('sledge','vigil','D');put(A,D);seen=[];A.ap=2;A.fd=[D.x-A.x,D.y-A.y];D.hp=D.max=20;await shootUnit(A,D);out.say.vigil=said();
  [A,D]=setup('sledge','tachanka','D');put(A,D);seen=[];D.ap=2;D.fd=[A.x-D.x,A.y-D.y];A.hp=A.max=20;await shootUnit(D,A);out.say.tachanka=said();
  [A,D]=setup('sledge','rook','D');put(A,D);seen=[];G._psh=false;playStartHooks();await wait(150);out.say.rook=said();
  G.sel=D;out.chip=status387(D).map(q=>q[0]);G.sel=null;out.noChip=status387(D).length;G.player='A';G.sel=D;out.foeChip=status387(D).length;
  // the other side never hears about a miss, and a tag over someone out of sight stays invisible
  G.player='A';G.over=false;R3.fx2=[];hintFX393({k:'hint393',ids:[D.id],op:'vigil',txt:'不會被標記',side:'D',own:1,ts:Date.now()});out.secret=R3.fx2.length;return out;});
 console.log(JSON.stringify(r));for(const [k,v] of Object.entries(r.trap)){assert(v.ok,k+' finishes');assert(v.ev,k+' event');assert(v.rule,k+' rule');}
 assert(!r.wardenStun);assert.deepEqual(r.say.warden,['warden|不會被震暈|0|1']);assert(!r.nokkSpot);assert.deepEqual(r.say.nokk,['nokk|攝影機拍不到|1|1']);
 assert(r.say.vigil.includes('vigil|對手少 1 顆骰|0|1'));assert(r.say.tachanka.includes('tachanka|近距多 1 顆紅骰|0|1'));assert.deepEqual(r.say.rook,['rook|防彈板 +1 血|1|1']);
 assert.deepEqual(r.chip,['op:rook']);assert.equal(r.noChip,0);assert.equal(r.foeChip,0);assert.equal(r.secret,0);assert.deepEqual(errors,[]);console.log('PASS: skill hints v393');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
