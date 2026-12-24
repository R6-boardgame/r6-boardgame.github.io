// v388 three-step defender deployment. Isolated guest browser; no account or production save is used.
// R6_VIEW=phone|desktop runs one size. R6_THREE_DIR=<unpacked three@0.147.0> serves the CDN scripts locally. R6_SHOT_DIR=<dir> saves screenshots.
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',dir=process.env.R6_SHOT_DIR;
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{for(const v of ['phone','desktop']){if(process.env.R6_VIEW&&process.env.R6_VIEW!==v)continue;
 const ctx=await browser.newContext(v==='phone'?{userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&/TypeError|ReferenceError/.test(m.text()))errors.push(m.text());});
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof step388==='function'&&!!R3,null,{timeout:60000});await g.addStyleTag({content:'#boot{display:none!important}'});
 const start=(side,extra)=>g.evaluate(([side,extra])=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
  mkBoard('bank','bomb',side,extra);addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,side==='A',side==='D');
  depGoOn396=()=>{};/* going on by itself is covered by deploy-auto-v396 */G.sel=G.units.find(u=>u.side===side);G.mode='move';SCREEN='game';R3.hq=false;render();R3.intro=null;setView('top',true);},[side,extra||null]);
 const st=()=>g.evaluate(()=>({step:step388(),mode:G.mode,left:unplaced().length,go:$('#go').textContent,dis:$('#go').disabled,over:$('#panel').scrollHeight-$('#panel').clientHeight,
   cut:[...document.querySelectorAll('#acts button')].filter(b=>[...b.querySelectorAll('span')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')).map(b=>b.textContent)}));
 const click=q=>g.evaluate(q=>{DEPFILL395.t=0;document.querySelector(q).click();},q);
 // v395: one main button; fill presses it only while it offers to set up
 const fill=async()=>{assert.equal(await g.evaluate(()=>$('#go').dataset.do),'fill');await click('#go');};
 const shot=async n=>{if(dir){await page.waitForTimeout(700);await page.screenshot({path:`${dir}/v388-${v}-${n}.png`});}};
 const tap=f=>g.evaluate(async f=>{const c=curTargets().filter(eval(f)),q=c[c.length>>1];const n=G.gadgets.length;await Promise.race([onCell(...q),new Promise(r=>setTimeout(r,1500))]);return [q,G.gadgets.length-n];},f);
 // step 1: only operators; rooms highlighted are the bomb rooms; can't go on until everybody is placed
 await start('D');let s=await st();assert.deepEqual([s.step,s.left,s.dis,s.over],[1,5,false,0]);
 assert(await g.evaluate(()=>{const R=depRooms388();return R.size>4&&allCells().filter(([x,y])=>cell(x,y).site).every(([x,y])=>R.has(y*G.W+x));}));
 assert.equal(await g.locator('#acts button').count(),0);await shot('1');
 for(let i=0;i<5;i++)await tap('([x,y])=>depRooms388().has(y*G.W+x)');
 s=await st();assert.deepEqual([s.step,s.left,s.dis],[1,0,false]);
 // step 2: gadgets, switching straight from one operator's gadget to another, a shield with facing
 await click('#go');s=await st();assert.deepEqual([s.step,s.mode,s.over],[2,'gadget',0]);assert.deepEqual(s.cut,[]);assert.equal(await g.locator('#acts button').count(),7);await shot('2');
 await g.evaluate(()=>document.querySelectorAll('#acts button')[1].click());assert.deepEqual(await g.evaluate(()=>[G.mode,G.sel.op]),['gadget','kapkan']);await shot('2b');
 assert.equal((await tap('()=>true'))[1],1);
 await g.evaluate(()=>setMode('shield'));await tap('()=>true');assert.equal(await g.evaluate(()=>G.mode),'shdir');
 await click('[data-st="3"]');assert.equal(await g.evaluate(()=>G.mode),'shdir','a facing must be confirmed first');await click('.conf369');
 // v394: categories at the top, picture tiles that are big enough to tap, the picked gadget named once
 assert.deepEqual(await g.evaluate(()=>{setMode('wire');const q=[...document.querySelectorAll('#depTop394 .st388')],b=[...document.querySelectorAll('#acts button')];return [q.length,q.every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.top<110&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),b.every(e=>e.offsetHeight>=60&&e.offsetWidth>=60&&e.getAttribute('aria-label')),$('.cap394').textContent];}),[3,true,true,'鐵絲網']);
 // no gadget picked: tapping the floor must not move an operator
 assert.deepEqual(await g.evaluate(()=>{G.mode='move';render();return [step388(),curTargets().length];}),[2,0]);
 // step 3: barricade off and back on, stays usable at zero changes
 await click('[data-st="3"]');assert.equal(await g.locator('#start395').count(),1);s=await st();assert.deepEqual([s.step,s.mode,s.over],[3,'rearr',0]);await shot('3');
 const bars=await g.evaluate(async()=>{const b=allCells().filter(([x,y])=>cell(x,y).t==='bar').slice(0,5);for(const c of b)await onCell(...c);const z=[G.rearr,G.mode,step388()];await onCell(...b[0]);return [...z,G.rearr,cell(...b[0]).t];});
 assert.deepEqual(bars,[0,'rearr',3,1,'bar']);
 // v389: set up for me, on every step: fills in what is left, keeps what the player placed
 for(const map of (process.env.R6_MAPS||'bank,consulate,clubhouse,kafe').split(',')){await start('D');if(map!=='bank')await g.evaluate(m=>{mkBoard(m,'hostage','D');addTeams(['ash','twitch','sledge','thermite','iq'],['jager','goyo','frost','maestro','valkyrie'],INV_DEF.A,INV_DEF.D,false,true);G.sel=G.units.find(u=>u.side==='D');G.mode='move';render();},map);
  const mine=await g.evaluate(async()=>{const c=curTargets()[3],u=G.sel;await onCell(...c);return [u.id,...c];});
  await fill();s=await st();assert.deepEqual([s.step,s.left,s.dis],[1,0,false]);
  assert.deepEqual(await g.evaluate(id=>{const u=G.units.find(u=>u.id===id);return [u.id,u.x,u.y];},mine[0]),mine);
  assert(await g.evaluate(id=>{const R=depRooms388(),p=alive('D').map(u=>u.x+','+u.y);return new Set(p).size===5&&alive('D').every(u=>setupIndoor(u.x,u.y)&&(u.id===id||R.has(u.y*G.W+u.x)))&&$('#go').dataset.do==='next'&&$('#go').textContent==='下一步'&&!$('#undo391').disabled;},mine[0]));
  await click('#go');
  const kept=await g.evaluate(async()=>{G.mode='wire';render();const n=G.gadgets.length;await onCell(...curTargets()[5]);const w=G.gadgets[n];window.__w=[w,JSON.stringify([w.x,w.y,w.type])];window.__u=JSON.stringify(alive('D').map(u=>[u.id,u.x,u.y]));return w.type;});assert.equal(kept,'wire');
  await fill();
  const z=await g.evaluate(()=>({same:JSON.stringify([__w[0].x,__w[0].y,__w[0].type])===__w[1]&&G.gadgets.includes(__w[0])&&__w[0].alive,units:__u===JSON.stringify(alive('D').map(u=>[u.id,u.x,u.y])),wire:G.wire,shield:G.shield,cam:G.bpcam,step:step388(),rearr:G.rearr??5,bad:G.gadgets.filter(q=>q.side==='D'&&!q.fixed&&(q.type==='shield'||q.type==='wire')&&!setupIndoor(q.x,q.y)).length,ch:alive('D').filter(d=>setupGadget(d.op)).map(d=>d.op+d.ch)}));
  assert.deepEqual([z.same,z.units,z.wire,z.shield,z.cam,z.step,z.rearr,z.bad],[true,true,0,0,0,2,5,0],map+JSON.stringify(z));console.log(v,map,z.ch.join(' '));assert(z.ch.every(c=>/0$/.test(c)),map+z.ch);
  if(map==='bank')await shot('2-auto');await click('#go');
  const bar=await g.evaluate(async()=>{const b=allCells().find(([x,y])=>cell(x,y).t==='bar'&&!gadgetAt(x,y));await onCell(...b);return b;});
  await fill();assert.deepEqual(await g.evaluate(b=>[G.rearr,!!cell(...b).unbar,allCells().filter(([x,y])=>cell(x,y).rfR).length,step388(),$('#go').dataset.do],bar),[0,true,4,3,'start']);
  // v391: every press of 返回 takes back one action, across steps, down to an empty board
  if(map!=='bank'){await click('#undo391');assert.deepEqual(await g.evaluate(b=>[G.rearr,!!cell(...b).unbar,allCells().filter(([x,y])=>cell(x,y).rfR).length,step388()],bar),[4,true,0,3]);
   await click('#undo391');assert.equal(await g.evaluate(b=>cell(...b).t,bar),'bar');await click('#undo391');assert.deepEqual(await g.evaluate(()=>[step388(),G.gadgets.includes(__w[0]),G.gadgets.filter(q=>!q.fixed).length,G.wire]),[2,true,1,2]);
   await click('#undo391');await click('#undo391');assert.deepEqual(await g.evaluate(()=>[step388(),G.gadgets.filter(q=>!q.fixed).length,unplaced().length]),[1,0,4]);await click('#undo391');assert.deepEqual(await g.evaluate(()=>[unplaced().length,$('#undo391').disabled]),[5,true]);
   await fill();await click('#go');await fill();await click('#go');await fill();}
 if(map==='bank')await shot('3-auto');}
 assert.deepEqual(await g.evaluate(()=>{depStep388(2);const L=alive('D').filter(d=>setupGadget(d.op));return [...document.querySelectorAll('#acts button')].slice(0,L.length).filter((b,i)=>b.querySelector('img').getAttribute('src')!==gadPic395(L[i].op)).length;}),0);
 // every defender with a gadget to deploy has a picture that loads
 assert.deepEqual(await g.evaluate(async()=>{const bad=[];for(const o of ['mute','bandit','kapkan','valkyrie',...SETUPOPS])await new Promise(r=>{const i=new Image();i.onload=()=>{if(i.naturalWidth<60)bad.push(o);r();};i.onerror=()=>{bad.push(o);r();};i.src=gadPic395(o);});return bad;}),[]);
 await start('D');await g.evaluate(()=>{$('#go').click();$('#go').click();});assert.equal((await st()).step,1,'a double tap only sets up');await click('#go');await fill();await click('#go');await fill();s=await st();assert.deepEqual([s.step,s.over],[3,0]);assert(/完成部署/.test(s.go));
 await click('#go');await g.waitForFunction(()=>G.phase==='play'&&step388()===0,null,{timeout:15000});
 // hostage room, attackers and turn-based co-op
 assert(await g.evaluate(()=>{mkBoard('bank','hostage','D');return !!G.hostage&&depRooms388().size>2;}));
 // v404: attackers have one page only, covered by deploy-attack-v404
 await start('A');assert.equal(await g.locator('.dep388').count(),1);assert.equal(await g.locator('#depTop394').isVisible(),false);assert.equal(await g.locator('#zones').count(),0);
 assert.deepEqual(errors,[]);await ctx.close();}
 console.log('PASS: three-step defender deployment');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
