// v469: Occupy from the setup wizard as a player would start it: no map step, no match-length choice, Occupy side texts;
// after "start" the match is on the game screen (SCREEN 'game'), so the score bar shows, the plant button is gone and the computer runs at 2x.
// python3 -m http.server 8016 & node tests/occupy-flow-v469.cjs   (R6_VIEW=phone|desktop)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp',view=process.env.R6_VIEW||'phone';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext(view==='phone'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof occWiz469==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
  const w=ms=>new Promise(r=>setTimeout(r,ms)),o={},W=()=>document.getElementById('wiz');try{localStorage.removeItem('r6ff420');}catch(e){}FF420.lv=1;
  cfg.mission='occupy';cfg.side='A';SCREEN='setup';WZ.step=0;WZ.seen=0;render();await w(300);
  o.side=W().querySelector('[data-wz-side="A"] .pvChoiceLabel small').textContent;o.mapTab=!!W().querySelector('[data-wz-go="2"]:not([hidden])');
  WZ.step=1;renderWiz();await w(200);document.getElementById('wzNext').click();await w(400);o.next=WZ.step;
  document.getElementById('wzBack').click();await w(400);o.back=WZ.step;
  WZ.step=4;WZ._occLast=4;WZ.seen=4;renderWiz();await w(200);document.getElementById('wzNext').click();await w(500);o.tm=WZ.step;o.recap=(W().querySelector('[data-wz-edit="5"]')||{}).innerText||'';document.getElementById('wzBack').click();await w(400);o.tmBack=WZ.step;o.len=!!W().querySelector('.len426');
  cfg.timer=60;cfg.picks.A=Object.keys(OPS).filter(k=>OPS[k].side==='A'&&owned(k)).slice(0,5);WZ.step=6;WZ.seen=6;renderWiz();await w(300);document.getElementById('wzNext').click();await w(3000);
  o.clk=(document.querySelector('#opsBar .obMid')||{}).innerText;o.scr=SCREEN;o.phase=G.phase;o.hud=!!document.getElementById('occHud434');o.lv=FF420.lv;
  const txt=[...document.querySelectorAll('button')].map(b=>b.innerText).join('|');o.plant=/安裝拆彈器/.test(txt);o.status=(document.querySelector('.status')||{}).innerText||'';
  // bomb mode from the wizard is on the game screen too, and keeps its saved speed
  return o;});
 await tab.screenshot({path:`${shots}/v469-${view}-佔領開局.png`});
 console.log(JSON.stringify({r,errors}));
 assert(/西側黃門/.test(r.side),'occupy side text');assert.equal(r.mapTab,false,'map tab hidden');assert.equal(r.next,3,'mission -> operators');assert.equal(r.back,1,'operators -> mission');
 assert.equal(r.tm,6,'gear -> confirm, no time choice');assert.equal(r.tmBack,4);assert(/5 分鐘/.test(r.recap),'recap');assert(/^0[45]:/.test(r.clk),'5-minute clock '+r.clk);
 assert.equal(r.len,false,'no match length');assert.equal(r.scr,'game');assert.equal(r.phase,'play');assert(r.hud,'score bar');assert.equal(r.lv,2,'2x');assert.equal(r.plant,false,'no plant button');if(view==='phone')assert(/橘隊/.test(r.status),'status');
 assert.deepEqual(errors,[]);console.log('PASS: occupy flow v469 '+view);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
