// v339: D9 shop. Phone grid 3 columns, detail sheet with range & dice cards, dice guide, prev/next, purchase asks first.
// python3 -m http.server 8016 & R6_THREE=/path/containing/three@0.147.0's files node tests/shop-d9-v339.cjs
// Test data lives only in this browser (ECO.rn set in memory); a cancelled confirm must not spend renown.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs'),T=process.env.R6_THREE,D=process.env.R6_SHOT_DIR||'/tmp',URL=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
for(const [w,h] of [[390,844],[1440,900]]){const v=w+'x'+h,p=await b.newPage({viewport:{width:w,height:h}}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.R6_BROKERS=[]});
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1'))return r.continue();const m=u.split('three@0.147.0/')[1];return m&&T&&fs.existsSync(T+'/'+m)?r.fulfill({path:T+'/'+m}):r.abort()});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof openShop==='function'&&typeof d9Range==='function'&&typeof ECO!=='undefined');
await p.evaluate(()=>{['#boot','#login','#lgate','#loading'].forEach(s=>document.querySelector(s)?.remove());ECO.rn=50000;ECO.own=ECO.own.filter(x=>x!=='hibana');ecoSave=()=>{};openShop('A');});
await p.waitForTimeout(800);await p.screenshot({path:`${D}/d9-grid-${w}.png`});
if(w<500)ok(await p.evaluate(()=>{const cs=[...document.querySelectorAll('#shGrid .shC')].slice(0,4).map(e=>Math.round(e.getBoundingClientRect().top));return cs[0]===cs[1]&&cs[1]===cs[2]&&cs[3]>cs[0]}),v+' three per row');
// v340: every portrait with face data is framed the same way (eye line at the same height in every card)
ok(await p.evaluate(()=>{const ys=[...document.querySelectorAll('#shGrid .shC img.hd340')].map(i=>{const c=i.closest('.shC').getBoundingClientRect(),r=i.getBoundingClientRect();return (r.top+r.width*parseFloat(i.style.getPropertyValue('--ey'))-c.top)/c.height});return ys.length>5&&Math.max(...ys)-Math.min(...ys)<.02}),v+' eye lines match');
await p.evaluate(()=>{SHOP.sel='hibana';renderShopDet();});await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelectorAll('#shDet .d9Range').length===3&&!!document.querySelector('#shDet .d9Range.gold')),v+' three range cards, one best');
await p.screenshot({path:`${D}/d9-det-${w}.png`});
await p.click('#d9help');ok(await p.evaluate(()=>document.querySelector('#d9dialog')?.open),v+' dice guide opens');
await p.screenshot({path:`${D}/d9-dice-${w}.png`});await p.click('#d9dialog button');await p.waitForTimeout(200);ok(!await p.$('#d9dialog'),v+' dice guide closes');
const before=await p.evaluate(()=>SHOP.sel);await p.click('#d9next');ok(await p.evaluate(x=>SHOP.sel&&SHOP.sel!==x,before),v+' next operator');await p.click('#d9prev');ok(await p.evaluate(x=>SHOP.sel===x,before),v+' previous operator');
let asked='';p.once('dialog',d=>{asked=d.message();d.dismiss()});await p.evaluate(()=>document.querySelector('#shDet .shBuy').click());await p.waitForTimeout(300);
ok(/12,000/.test(asked),v+' purchase asks first: '+asked);ok(await p.evaluate(()=>ECO.rn===50000&&!ECO.own.includes('hibana')),v+' cancel spends nothing');
ok(!errors.length,v+' errors '+errors.join(' | '));await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
