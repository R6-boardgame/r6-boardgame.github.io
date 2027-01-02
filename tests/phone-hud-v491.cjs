// v491: phone battle HUD — five operator slots (AP diamonds, HP, ✓ when done), skill box button + end-phase button,
// top bar keeps the portraits without HP and without the activation diamonds; action column stays above the panel.
// python3 -m http.server 8016 & node tests/phone-hud-v491.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch({headless:true});
try{const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof autoDeploy257==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms)),o={};
  cfg.mission='bomb';cfg.side='A';cfg.picks.A=['sledge','thermite','ash','thatcher','iq'];SCREEN='setup';WZ.step=6;WZ.seen=6;render();await w(300);document.getElementById('wzNext').click();await w(2500);
  autoDeploy257();await w(300);startPlay();await w(4500);while(G.busy)await w(100);
  const us=G.units.filter(u=>u.side==='A');await onCell(us[0].x,us[0].y);await w(1200);
  const h=document.getElementById('h491');o.has=!!h&&document.body.classList.contains('h491');o.slots=h?h.querySelectorAll('.hSl').length:0;
  o.oldHidden=[...document.querySelectorAll('#panel>.box')].every(b=>getComputedStyle(b).display==='none');
  o.topActs=getComputedStyle(document.querySelector('#opsBar .obActs')).display;o.topHp=getComputedStyle(document.querySelector('#opsBar .obTeam .obHp')).display;
  o.sel=h.querySelector('.hSl.sel')&&h.querySelector('.hSl.sel').getAttribute('aria-label');o.skill=h.querySelector('#h491Sk').innerText.replace(/\s+/g,' ');o.can=h.querySelector('#h491Sk').classList.contains('can');
  const col=document.querySelector('#actsR #acts'),btn=[...(col?col.children:[])].map(b=>b.getBoundingClientRect());o.btns=btn.length;o.colBottom=Math.max(...btn.map(b=>b.bottom));o.panelTop=h.getBoundingClientRect().top;
  o.plant=[...(col?col.children:[])].some(b=>/拆彈器/.test(b.textContent));o.cut=[...(col?col.querySelectorAll('.sub'):[])].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);o.subs=[...(col?col.querySelectorAll('.sub'):[])].map(e=>e.textContent);
  const t=document.getElementById('turnBtn'),sh=document.getElementById('sheetT');o.turnB=t?t.getBoundingClientRect().bottom:0;o.sheetTop=sh?sh.getBoundingClientRect().top:0;o.sheetB=sh?sh.getBoundingClientRect().bottom:0;
  return o;});
 await tab.screenshot({path:`${shots}/v491-手機對戰-1.png`});
 // tap Ash's slot: selection moves and the camera follows
 const r2=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const a=G.units.find(u=>u.side==='A'&&u.op==='ash');document.querySelector(`#h491 [data-h491="${a.id}"]`).click();await w(1500);
  const h=document.getElementById('h491');return {sel:G.sel===a,slot:h.querySelector('.hSl.sel').getAttribute('aria-label'),follow:R3.followId===a.id};});
 await tab.screenshot({path:`${shots}/v491-手機對戰-2點Ash.png`});
 // after one operator has acted: ✓ on its slot
 const r3=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const a=G.units.find(u=>u.side==='A'&&u.op==='ash');a.activated=true;G.acts=(G.acts||0)+1;const b=G.units.find(u=>u.side==='A'&&u.op==='iq');b.alive=false;b.hp=0;
  const s=G.units.find(u=>u.side==='A'&&u.op==='sledge');await onCell(s.x,s.y);await w(900);const h=document.getElementById('h491');
  return {ck:!!h.querySelector(`.hSl.done .ck`),dead:h.querySelector('.hSl.dead').innerText.includes('陣亡'),act:h.querySelectorAll('.hAct i:not(.o)').length};});
 await tab.screenshot({path:`${shots}/v491-手機對戰-3打勾陣亡.png`});
 // skill used during this activation: 本回合已用 plus the remaining count
 const r4=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const t=G.units.find(u=>u.side==='A'&&u.op==='thermite');await onCell(t.x,t.y);await w(300);if(G.active!==t){commit(t);}
  const before=document.querySelector('#h491Sk').innerText;t.used.add('special');t.ch=Math.max(0,(t.ch|0)-1);render();await w(300);return {before,after:document.querySelector('#h491Sk').innerText.replace(/\s+/g,' ')};});
 await tab.screenshot({path:`${shots}/v491-手機對戰-4本回合已用.png`});
 // v499: standing on a bomb site shows the big left plant button; it sits below 轉向 and above 紀錄 without overlap
 const r5=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const t=G.units.find(u=>u.side==='A'&&u.op==='thatcher');const occ=new Set(G.units.filter(u=>u.alive).map(u=>u.x+','+u.y));
  const c=allCells().find(([x,y])=>cell(x,y).site&&!occ.has(x+','+y));const before=!!document.getElementById('plantBtn');t.x=c[0];t.y=c[1];await onCell(t.x,t.y);await w(800);render();await w(400);
  const b=document.getElementById('plantBtn'),R=e=>e?e.getBoundingClientRect():null,pb=R(b),tb=R(document.getElementById('turnBtn')),sh=R(document.getElementById('sheetT'));
  const ov=(a,c)=>a&&c&&!(a.bottom<=c.top||c.bottom<=a.top||a.right<=c.left||c.right<=a.left);
  return {before,shown:!!b,ovTurn:ov(pb,tb),ovLog:ov(pb,sh),right:[...document.querySelectorAll('#actsR #acts > *')].some(x=>/拆彈器/.test(x.textContent))};});
 await tab.screenshot({path:`${shots}/v499-手機-左側安裝拆彈器.png`});
 r5.click=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('plantBtn').click();await w(1500);while(G.busy)await w(100);return !!G.defuser&&!document.getElementById('plantBtn');});
 console.log(JSON.stringify({r,r2,r3,r4,r5,errors}));
 assert(r.has&&r.slots===5,'five slots');assert(r.oldHidden,'old boxes hidden');assert.equal(r.topActs,'none');assert.equal(r.topHp,'none');
 assert(r.colBottom<=r.panelTop,'action column above panel');assert(!r.plant,'no right-column plant button on phones');assert.deepEqual(r.cut,[],'captions fit');
 assert(r.sheetB<=r.panelTop+1,'log above panel');assert(!r.turnB||r.turnB<=r.sheetTop,'turn above log');
 assert(r2.sel&&r2.slot==='Ash'&&r2.follow,'tap slot selects and follows');assert(r3.ck&&r3.dead&&r3.act===2,'done/dead/activations');
 assert(!/本回合已用/.test(r4.before)&&/本回合已用/.test(r4.after)&&/剩/.test(r4.after),'used this round');
 assert(!r5.before&&r5.shown&&!r5.ovTurn&&!r5.ovLog&&!r5.right&&r5.click,'left plant button');
 assert.deepEqual(errors,[]);console.log('PASS: phone hud v491');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
