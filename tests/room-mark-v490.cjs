const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();const errs=[];tab.on('pageerror',e=>errs.push(String(e)));
await tab.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1000);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof renderWiz==='function'&&R3&&R3.renderer,null,{timeout:90000});
const r=JSON.parse(await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
 cfg.mission='bomb';cfg.map='bank';cfg.side='D';cfg.picks.D=Object.keys(OPS).filter(k=>OPS[k].side==='D'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=6;WZ.seen=6;render();await w(300);document.getElementById('wzNext').click();await w(7000);
 const before=roomSets474().map(x=>x.set.size);let broke=0;
 // break every soft wall that touches a bomb room
 for(const rs of roomSets474())for(const k of rs.set){const x=k%G.W,y=(k-x)/G.W;for(const [nx,ny] of adj4(x,y)){const c=cell(nx,ny);if(c&&c.t==='soft'){destroyCell(nx,ny,true);broke++;}}}
 const after=roomSets474().map(x=>x.set.size);render();await w(500);const dep=!!(R3._rmG474&&R3._rmG474.parent);
 G.phase='play';render();await w(500);const play=!!(R3._rmG474&&R3._rmG474.parent);
 return JSON.stringify({before,after,broke,dep,play});}));
console.log(JSON.stringify(r),errs);
if(r.broke<1||JSON.stringify(r.before)!==JSON.stringify(r.after)||!r.dep||r.play||errs.length){console.log('FAIL');process.exit(1);}console.log('PASS');await b.close();})();
