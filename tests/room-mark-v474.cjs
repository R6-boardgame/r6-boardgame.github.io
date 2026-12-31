const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();await tab.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1000);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof renderWiz==='function'&&R3&&R3.renderer,null,{timeout:90000});
const out=(await page.evaluate(async(MIS)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
 cfg.mission=MIS;cfg.map='bank';cfg.side='D';cfg.picks.D=Object.keys(OPS).filter(k=>OPS[k].side==='D'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=6;WZ.seen=6;render();await w(300);document.getElementById('wzNext').click();await w(7000);
 setView('top',true);render();await w(1500);const g=R3._rmG474;return JSON.stringify({ph:G.phase,mis:G.mission,key:(R3._rmK474||'').slice(0,60),n:g?g.children.length:0,inDg:R3.dynG.children.includes(g)});},process.env.M||'bomb'));const r=JSON.parse(out);console.log(out);if(!(r.ph==='setup'&&r.n>=1&&r.inDg)){console.log('FAIL');process.exit(1);}console.log('PASS');await b.close();})();
