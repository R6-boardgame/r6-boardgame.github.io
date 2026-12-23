// python3 -m http.server 8016 & R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/airjab-stop-v384.cjs
const assert=require('node:assert/strict'),fs=require('fs');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 try{const p=await b.newPage({viewport:{width:390,height:844}});
 await p.addInitScript(()=>{window.R6_BROKERS=[];});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
  if(process.env.R6_THREE&&u.href.includes('three@0.147.0/')){const f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];if(fs.existsSync(f))return r.fulfill({path:f});}return r.abort();});
 await p.goto('http://127.0.0.1:8016/');await p.waitForFunction(()=>typeof airjabCheck==='function'&&typeof R3!=='undefined'&&R3);
 const o=await p.evaluate(async()=>{
  R3.renderer.render=()=>{};TU=null;cfg.side='D';cfg.map='bank';cfg.mission='bomb';cfg.picks.D=rndPicks('D',true);cfg.inv.D=invFor('D',{});cfg.timer=0;newGame();
  await new Promise(r=>setTimeout(r,1200));G.phase='play';
  const u=G.units.find(a=>a.side==='D');G.units.forEach(a=>{if(a!==u){a.x=a.y=-1;}});
  // open 13 x 13 field in the middle of the map, so only the angle matters
  const cx=Math.floor(G.W/2),cy=Math.floor(G.H/2),R=Math.min(cx,cy,G.W-1-cx,G.H-1-cy);
  for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++)Object.assign(cell(x,y),{t:'floor',obst:false,tall:false,kind:null,pair:null,hole:false});
  G._wv=(G._wv||0)+1;
  const put=(x,y)=>{G.gadgets=[{type:'airjab',x,y,side:'A',alive:true,fd:[0,1]}];};
  const out={R,dirs:[],hp:u.hp};
  for(const [dx,dy] of DIR8){u.x=cx+dx;u.y=cy+dy;put(cx,cy);await airjabCheck(u);out.dirs.push([dx,dy,u.x-cx-dx,u.y-cy-dy]);}
  const walk=async(sx,sy,vx,vy,len,mp)=>{u.x=cx+sx;u.y=cy+sy;u.mp=mp;u.overwatch=false;put(cx,cy);await walk384(u,Array.from({length:len},(_,i)=>[cx+sx+vx*(i+1),cy+sy+vy*(i+1)]));return {at:[u.x-cx,u.y-cy],mp:u.mp};};
  out.straight=await walk(-3,0,1,0,2,6);out.pass=await walk(-3,1,1,0,5,6);
  cell(cx-3,cy).t='hard';G._wv++;u.x=cx-1;u.y=cy;put(cx,cy);await airjabCheck(u);out.wall=[u.x-cx,u.y-cy];cell(cx-3,cy).t='floor';
  cell(cx-2,cy+1).t='hard';G._wv++;u.x=cx-1;u.y=cy+1;put(cx,cy);await airjabCheck(u);out.corner=[u.x-cx,u.y-cy];cell(cx-2,cy+1).t='floor';
  // hidden from defenders in every way they could notice it, visible to attackers
  u.x=cx-2;u.y=cy;u.fd=[1,0];put(cx,cy);const g=G.gadgets[0];out.see=[gadgetVisibleTo(g,'D'),canHitG(u,g),impactTargets(u).some(([x,y])=>x===cx&&y===cy),gadgetVisibleTo(g,'A')];
  G.player='D';out.foeWait=await Promise.race([jabLaunch384({x0:cx-4,y0:cy,x1:cx,y1:cy,side:'A'}).then(()=>'skipped'),new Promise(r=>setTimeout(()=>r('played'),100))]);
  G.gadgets=[];const n=G.units.find(a=>a.side==='A');Object.assign(n,{x:cx-4,y:cy,alive:true});u.x=u.y=-1;G.player='A';cell(cx,cy-1).t='hard';
  await UG.nomad(n,cx,cy);const d=G.gadgets[0],m=[];gadget3D(d).traverse(o=>{if(o.isMesh)m.push(o.material);});
  out.placed=[d.type,!!d.wall,m.length>0&&m.every(x=>x.transparent&&x.opacity<.6)];
  // unseen, but blasts and fire that reach its square break it; just outside they do not
  G.units.forEach(q=>{q.x=q.y=-1;});G.player='D';out.blast={};
  const D=G.units.find(q=>q.side==='D'),A=G.units.find(q=>q.side==='A');
  const hit=async(k,fn)=>{const o=[];for(const far of [1,2]){Object.assign(D,{x:cx-4,y:cy-4,alive:true});G.active=null;put(cx+far,cy+far);const g=G.gadgets[0];await fn();o.push(g.alive);}out.blast[k]=o;};
  await hit('nitro',()=>throwGadget(D,'nitro',cx,cy));
  await hit('gas',async()=>droneHit(within(cx,cy,1),'毒氣'));await hit('goyo',()=>goyoBurn({type:'shield',volcan:true,x:cx,y:cy,side:'D',alive:true}));
  await hit('fire',()=>ignite(cx,cy,'D'));
  await hit('clay',()=>clayBoom({type:'clay',x:cx,y:cy,side:'A',alive:true}));
  await hit('frag',async()=>{for(const [i,j] of blastArea(cx,cy))await blastDestroy(i,j,1);});
  out.hpEnd=u.hp;return out;});
 console.log(JSON.stringify(o));
 for(const [dx,dy,mx,my] of o.dirs){const n=Math.max(Math.abs(mx),Math.abs(my));assert.ok(n>0&&n<=5);assert.deepEqual([mx,my],[dx*n,dy*n]);}
 assert.equal(o.straight.mp,4);assert.equal(o.straight.at[1],0);assert.ok(o.straight.at[0]<-1);
 assert.equal(o.pass.mp,1);assert.equal(o.pass.at[1],-o.pass.at[0]); // walking past: thrown diagonally back
 assert.deepEqual(o.wall,[-2,0]);assert.deepEqual(o.corner,[-1,1]);assert.equal(o.hp,o.hpEnd);
 assert.deepEqual(o.see,[false,false,false,true]);assert.equal(o.foeWait,'skipped');assert.deepEqual(o.placed,['airjab',false,true]);
 for(const [k,v] of Object.entries(o.blast))assert.deepEqual(v,[k==='gas',true],k);
 console.log('PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
