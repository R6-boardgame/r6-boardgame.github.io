// v440: Twitch's shop portrait head is the same size as the others (HEAD340.twitch re-measured to crown-to-chin).
// python3 -m http.server 8016 & node tests/twitch-head-v440.cjs   (R6_SHOT_DIR for screenshots)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),D=process.env.R6_SHOT_DIR||'/tmp',URL=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
for(const [w,h] of [[390,844],[1440,900]]){const v=w+'x'+h,p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.R6_BROKERS=[]});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof openShop==='function'&&typeof HEAD340!=='undefined'&&typeof ECO!=='undefined');
ok(await p.evaluate(()=>HEAD340.twitch[2]>=140&&!IX_HEAD.twitch),v+' twitch head data');
await p.evaluate(()=>{['#boot','#login','#lgate','#loading'].forEach(s=>document.querySelector(s)?.remove());ecoSave=()=>{};openShop('A');});
await p.waitForTimeout(800);
const pg=await p.evaluate(()=>{for(let i=0;i<10;i++){if(document.querySelector('#shGrid .shC[data-sb=twitch]'))return i;SHOP.pg++;shopLayout&&shopLayout();}return -1});
ok(pg>=0,v+' twitch card shown');await p.evaluate(()=>document.querySelector('#shGrid .shC[data-sb=twitch]').scrollIntoView({block:'center'}));await p.waitForTimeout(600);
await p.screenshot({path:`${D}/v440-shop-${w}.png`});
await p.evaluate(()=>{SHOP.sel='twitch';renderShopDet();});await p.waitForTimeout(600);
await p.screenshot({path:`${D}/v440-shopdet-${w}.png`});
ok(!errors.length,v+' errors '+errors.join(' | '));await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
