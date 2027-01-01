const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();const errs=[];tab.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await tab.goto(process.env.R6_TEST_URL||process.env.U||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1500);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof render==='function',null,{timeout:90000});await page.waitForTimeout(12000);
await page.evaluate(()=>document.querySelectorAll('#login,#lgate,#tuOverlay,#tuO,#dl338,#achT').forEach(e=>e.remove()));
const r={};for(const g of ['lib','shop','cop']){r[g]=await page.evaluate(async g=>{document.querySelector('[data-gn='+g+']').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const ims=[...document.querySelectorAll('img')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.bottom>0&&b.top<innerHeight;});return ims.filter(e=>e.complete&&e.naturalWidth>0).length+'/'+ims.length;},g);await page.waitForTimeout(800);}
r.pre=await page.evaluate(()=>PRE471.length+' done '+PRE471.filter(i=>i.complete).length);r.errs=errs;console.log(JSON.stringify(r));const ok=['lib','shop','cop'].every(g=>{const [a,b]=r[g].split('/');return a===b&&+b>0;})&&!errs.length;console.log(ok?'PASS':'FAIL');if(!ok)process.exit(1);await b.close();})();
