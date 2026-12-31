// v471: phone pick screen (stats strip under the card, add button on the 只看已解鎖 row), gear / Field Files pictures preloaded at start,
// no match-length or difficulty choice (always hard). python3 -m http.server 8016 & node tests/pick-pre-v471.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',shots=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const browser=await chromium.launch({headless:true});
try{const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const tab=await ctx.newPage(),errors=[],reqs=[];let mark='boot';tab.on('pageerror',e=>errors.push(e.message));ctx.on('request',r=>{if(r.resourceType()==='image')reqs.push(mark);});
 await tab.goto(new URL('index.html',base).href,{waitUntil:'load'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof pick471==='function'&&typeof R3==='object'&&R3&&R3.renderer&&PRE471.length>40,null,{timeout:90000});await tab.waitForTimeout(3000);
 mark='gear';await page.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());cfg.mission='bomb';cfg.side='D';SCREEN='setup';WZ.step=4;WZ.seen=4;render();await new Promise(r=>setTimeout(r,500));cfg.side='A';renderWiz();});
 await tab.waitForTimeout(2000);mark='pick';
 const r=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={},Q=s=>document.querySelector(s),R=s=>{const e=Q(s);return e?e.getBoundingClientRect():null;};
  cfg.picks.A=[];WZ.step=3;WZ.cur='sledge';renderWiz();await w(500);
  const d=R('.pvSkillDesc'),st=R('.pkStats471'),dos=R('.pvDossier'),f=R('.pvFind .pvUtility'),a=R('.pkAdd471');
  o.below=!!(st&&dos&&st.top>=dos.bottom-1);o.wide=!!(st&&dos&&Math.abs(st.left-dos.left)<2&&Math.abs(st.right-dos.right)<2);o.sameRow=!!(a&&f&&Math.abs(a.top-f.top)<3);o.addTxt=Q('.pkAdd471')&&Q('.pkAdd471').textContent;
  Q('.pkAdd471').click();await w(400);o.added=cfg.picks.A.includes('sledge');o.after=Q('.pkAdd471')&&Q('.pkAdd471').textContent;
  o.len=(WZ.step=5,renderWiz(),await w(300),!!Q('.len426'));WZ.step=6;WZ.seen=6;renderWiz();await w(300);o.diffBtn=!!Q('.pvDiff400');o.diff=diff400();o.short=!!cfg.short426;return o;});
 await tab.screenshot({path:`${shots}/v471-選角.png`});console.log(JSON.stringify({r,gearReq:reqs.filter(x=>x==='gear').length,errors}));
 assert(r.below&&r.wide,'stats strip under the card, full width');assert(r.sameRow,'add button on the filter row');assert.equal(r.addTxt,'加入小隊');assert(r.added,'add works');assert.equal(r.after,'移出小隊');
 assert.equal(r.len,false);assert.equal(r.diffBtn,false);assert.equal(r.diff,'hard');assert.equal(r.short,false);assert.equal(reqs.filter(x=>x==='gear').length,0,'gear pictures preloaded');
 assert.deepEqual(errors,[]);console.log('PASS: pick pre v471');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
