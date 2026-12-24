// v404: attacker deployment is one page: tap a lit square per operator, or let the button fill in the rest; undo; start. Isolated guest browser.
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
  G.sel=G.units.find(u=>u.side===side);G.mode='move';SCREEN='game';R3.hq=false;render();R3.intro=null;setView('top',true);},[side,extra||null]);
 const S=()=>g.evaluate(()=>({left:unplaced().length,go:$('#go').textContent,do:$('#go').dataset.do,dis:$('#go').disabled,undo:$('#undo391').disabled,tabs:!!$('#depTop394')&&!$('#depTop394').hidden,at:alive('A').map(u=>u.x<0?'':u.x+','+u.y),lit:curTargets().length}));
 for(const map of ['bank','clubhouse','consulate','kafe']){await start('A');if(map!=='bank')await g.evaluate(m=>{mkBoard(m,'hostage','A');addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);G.sel=alive('A')[0];G.mode='move';render();},map);
  const total=await g.evaluate(()=>G.map.spawns.flatMap(z=>z.cells).length);let s=await S();assert.deepEqual([s.left,s.go,s.do,s.dis,s.undo,s.tabs,s.lit],[5,'幫我擺好','fill',false,true,false,total]);
  // place one by hand, the button puts the rest at the same spawn and leaves the first alone
  const c=await g.evaluate(async()=>{const c=G.map.spawns[1].cells[2];await onCell(...c);return c.join();});s=await S();assert.deepEqual([s.left,s.at[0],s.lit,s.undo],[4,c,total-1,false]);
  await g.evaluate(()=>{const b=$('#go');b.click();$('#go').click();});s=await S();assert.deepEqual([s.left,s.at[0],s.go,s.do,s.dis],[0,c,'完成部署','start',false]);assert.equal(new Set(s.at).size,5);assert.equal(await g.evaluate(()=>G.phase),'setup','a double tap does not start');
  assert(await g.evaluate(()=>{const free=G.map.spawns[1].cells.filter(([x,y])=>!unitAt(x,y)).length;return alive('A').every(u=>spawnOf404(u)===1)||free===0;}));
  // undo: the filled ones together, then the first
  await g.evaluate(()=>$('#undo391').click());s=await S();assert.deepEqual([s.left,s.at[0],s.do],[4,c,'fill']);await g.evaluate(()=>$('#undo391').click());s=await S();assert.deepEqual([s.left,s.undo],[5,true]);assert.equal(await g.evaluate(()=>G.spawn),null);
 }
 // all five by hand, moving one afterwards, undoing the move, then starting
 await start('A');for(let i=0;i<5;i++)await g.evaluate(async()=>{const c=curTargets();await onCell(...c[c.length>>1]);});let s=await S();assert.deepEqual([s.left,s.do],[0,'start']);
 const was=s.at[2];await g.evaluate(async()=>{const u=alive('A')[2];await onCell(u.x,u.y);await onCell(...curTargets()[0]);});assert.notEqual((await S()).at[2],was);await g.evaluate(()=>$('#undo391').click());s=await S();assert.deepEqual([s.at[2],s.left],[was,0]);
 // the button is really tappable, inside the panel and nothing overflows
 assert(await g.evaluate(()=>{const p=$('#panel');return [...document.querySelectorAll('.dep388 button')].every(b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})&&p.scrollHeight<=p.clientHeight+1;}));
 await page.waitForTimeout(600);await g.evaluate(()=>$('#go').click());await g.waitForFunction(()=>G.phase==='play',null,{timeout:15000});
 assert.deepEqual(errors,[]);await ctx.close();}
 console.log('PASS: attacker deployment');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
