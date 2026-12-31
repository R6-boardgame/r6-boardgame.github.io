const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();tab.on('pageerror',e=>console.log('PE',String(e).slice(0,200)));await tab.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1000);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof renderWiz==='function'&&R3&&R3.renderer,null,{timeout:90000});
const out=(await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());
 cfg.mission='bomb';cfg.map='bank';cfg.side='D';cfg.picks.D=Object.keys(OPS).filter(k=>OPS[k].side==='D'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=6;WZ.seen=6;render();await w(300);document.getElementById('wzNext').click();await w(7000);
 for(const u of alive('D').filter(u=>u.x<0)){const c=allCells().find(([x,y])=>setupIndoor(x,y)&&!unitAt(x,y));u.x=c[0];u.y=c[1];}
 G.phase='play';const u=alive('D')[0];u.op='lesion';delete u.sk;u.ch=2;beginAct(u);const T=GT.lesion(u,false);const far=Math.max(...T.map(([x,y])=>cheb(u.x,u.y,x,y)));
 await useGadget(u,...T[0]);const c1=canDo(u,'special');await useGadget(u,...T[1]);const c2=canDo(u,'special');
 return JSON.stringify({n:T.length,far,c1,c2,ch:u.ch,ap:u.ap,gu:G.gadgets.filter(g=>g.type==='gu').length,txt:skGet?String((GDX.lesion||[])[0]).slice(0,40):''});}));const r=JSON.parse(out);console.log(out);if(!(r.far===6&&r.c1&&!r.c2&&r.gu===2)){console.log('FAIL');process.exit(1);}console.log('PASS');await b.close();})();
