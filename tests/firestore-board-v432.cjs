// v432: leaderboard + friend-code profiles written to / read from Firestore (fake db here; never the real project).
// python3 -m http.server 8016 & node tests/firestore-board-v432.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
 if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0','')}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google|\/fb\//,r=>r.abort());
 const tab=await ctx.newPage(),errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});let page=tab;await tab.waitForTimeout(800);
 if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
 await page.waitForFunction(()=>typeof fsDb432==='function'&&typeof lbLoad==='function',null,{timeout:90000});
 const r=await page.evaluate(async()=>{const store={lb432:new Map(),prof432:new Map()};const snap=(id,d)=>({id,exists:d!==undefined,data:()=>d===undefined?undefined:JSON.parse(JSON.stringify(d))});
  const col=n=>({doc:id=>({set:async d=>{store[n].set(id,JSON.parse(JSON.stringify(d)));},get:async()=>snap(id,store[n].get(id)),delete:async()=>{store[n].delete(id);}}),
    orderBy:()=>({limit:()=>({get:async()=>({docs:[...store[n]].map(([i,d])=>snap(i,d))})})})});
  FS432.fake={collection:col};FS432.fakeUid='TEST';uid='gTEST';LB.me=null;FRP.sig='';
  ECO.cop=ECO.cop||[];const out={};
  store.lb432.set('gOTHER_0',{nm:'別人的幹員',k:9,sv:2,by:'對手',i:0,w:null,dead:false,ts:1,u:'OTHER'});
  store.prof432.set('ABCDEF',{u:'OTHER',ts:1,j:JSON.stringify({id:'gOTHER',n:'朋友A',best:{nm:'x',k:1,sv:0},tr:700})});
  try{const c=copAll();if(c[0]){c[0].k=(c[0].k|0)+3;}}catch(e){}
  await lbPush();await profPush();await new Promise(r=>setTimeout(r,300));
  out.myRows=[...store.lb432.keys()].filter(k=>k.startsWith('gTEST_'));out.rowU=out.myRows.length?store.lb432.get(out.myRows[0]).u:null;
  out.prof=store.prof432.get(frCode('gTEST'));out.profOk=!!(out.prof&&out.prof.u==='TEST'&&JSON.parse(out.prof.j).id==='gTEST');
  await lbLoad(true);out.other=(LB.list||[]).some(x=>x.id==='gOTHER_0'&&x.k===9);out.selfDup=(LB.list||[]).filter(x=>String(x.id).startsWith('gTEST_')).length;
  const p=await profGet('ABCDEF');out.friend=p&&p.n;
  FS432.fake={collection:()=>({doc:()=>({get:async()=>{throw {code:'permission-denied'};}}),orderBy:()=>({limit:()=>({get:async()=>{throw {code:'permission-denied'};}})})})};
  FS432.t=0;await lbLoad(true);out.denied=await profGet('ZZZZZZ');out.dbg={me:LB.me,fid:FRP.id,code:FRP.code,rows:lbMine().length,uidv:typeof uid!=='undefined'?uid:null};return out;});
 console.log(JSON.stringify({r,errors}));
 assert(r.myRows.length>=1,'my leaderboard rows written');assert.equal(r.rowU,'TEST');assert(r.profOk,'profile written');
 assert(r.other,'other players read from Firestore');assert.equal(r.selfDup,0,'own rows not duplicated');assert.equal(r.friend,'朋友A');assert.equal(r.denied,null);
 assert.deepEqual(errors,[]);console.log('PASS: firestore board v432');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
