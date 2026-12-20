// v338: daily login reward card. Shows once per day in the idle lobby, Claim adds 500 renown, never on top of other pages.
// python3 -m http.server 8016 & R6_THREE=/path/to/three@0.147.0 node tests/daily-login-v338.cjs
const {chromium}=require('playwright'),fs=require('fs'),T=process.env.R6_THREE,D=process.env.R6_SHOT_DIR||'/tmp',PORT=process.env.R6_PORT||8016;
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
for(const [w,h] of [[390,844],[1440,900]]){const v=w+'x'+h,p=await b.newPage({viewport:{width:w,height:h}}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.R6_BROKERS=[];window.R6_DL338=1});
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1'))return r.continue();const m=u.split('three@0.147.0/')[1];return m&&T&&fs.existsSync(T+'/'+m)?r.fulfill({path:T+'/'+m}):r.abort()});
await p.goto(`http://127.0.0.1:${PORT}/`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof dl338Ready==='function');
// hold the card back while the menus open, then let the lobby settle
await p.evaluate(()=>{ECO.dlDay=dayKey();['#boot','#login'].forEach(s=>document.querySelector(s)?.remove());TU=null;G=null;NETMSG='';SCREEN='task';render();renderTitle();});
await p.waitForTimeout(1500);ok(!await p.$('#dl338'),v+' already claimed today: no card');
await p.evaluate(()=>{ECO.dlDay='';ECO.rn=1000;});await p.waitForTimeout(1500);ok(!await p.$('#dl338'),v+' no card on the task page');
await p.evaluate(()=>{SCREEN='title';renderTitle();});await p.waitForSelector('#dl338',{timeout:4000}).catch(()=>{});ok(!!await p.$('#dl338'),v+' card in the lobby');
await p.screenshot({path:`${D}/dl338-${w}.png`});
ok(await p.evaluate(()=>{const r=document.querySelector('#dl338 .dlGo').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.dlGo')}),v+' claim button visible');
await p.click('#dl338 .dlGo');await p.waitForTimeout(400);
ok(await p.evaluate(()=>ECO.rn===1500&&ECO.dlDay===dayKey()&&!document.querySelector('#dl338')),v+' claimed 500');
await p.waitForTimeout(1500);ok(!await p.$('#dl338'),v+' does not come back the same day');
ok(!errors.length,v+' errors '+errors.join(' | '));await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
