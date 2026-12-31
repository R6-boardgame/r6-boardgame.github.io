const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();await tab.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1000);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof renderWiz==='function'&&R3&&R3.renderer,null,{timeout:90000});
const out=(await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
 cfg.mission='bomb';cfg.map='bank';cfg.side='D';cfg.picks.D=Object.keys(OPS).filter(k=>OPS[k].side==='D'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=6;WZ.seen=6;render();await w(300);document.getElementById('wzNext').click();await w(7000);
 const cam=()=>{const g=R3.camGoal,p=g?g.p:R3.camera.position,t=g?g.t:R3.controls.target;return [p.x,p.y,p.z,t.x,t.z].map(v=>v.toFixed(1)).join(',');};
 const c0=cam();try{autoDefSetup&&0;}catch(e){}
 // place everyone like the auto button, then go to the gadget step
 for(const u of alive('D').filter(u=>u.x<0)){const c=allCells().find(([x,y])=>setupIndoor(x,y)&&!unitAt(x,y));u.x=c[0];u.y=c[1];}render();await w(800);const c1=cam();
 depStep388(2);render();await w(2500);const c2=cam();const u=alive('D')[0];G.shdir={x:u.x,y:u.y,type:'shield'};G.mode='shdir';render();const c3a=cam()+'|'+(R3._sh471?1:0)+'|'+G.mode;await w(1500);const c3=c3a+' / '+cam()+'|'+(R3._sh471?1:0)+'|'+G.mode;G.shdir=null;G.mode='move';render();await w(1500);const c4=cam();return JSON.stringify({c1,c2,c3,c4});}));const r=JSON.parse(out);console.log(out);if(!(/\|1\|shdir/.test(r.c3)&&r.c3.split(',')[1]<15&&r.c4.split(',')[1]>40)){console.log('FAIL');process.exit(1);}console.log('PASS');await b.close();})();
