// v370: the player name and avatar follow the Google account across devices. R6_CHROME=... node tests/name-sync-v370.cjs
const assert=require('node:assert/strict');const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof gaMerge==='function'&&typeof profMerge370==='function');
 const r=await p.evaluate(()=>{const out={},stored=()=>JSON.parse(localStorage.getItem(PKEY)||'{}');
  const cloud=(prof,ts)=>({v:2,ts:1,ecoJ:JSON.stringify({ts:ts||1}),prof});
  // 1. fresh device, first link: the cloud name comes over (save from before v370, no nts)
  ME.nick='';ME.nts=0;localStorage.setItem(PKEY,JSON.stringify({nick:''}));
  gaMerge(cloud({nick:'阿杰',avatar:'cop:1',usePhoto:false}),true);out.first=[ME.nick,ME.avatar,stored().nick];
  saveMe();out.noRestamp=ME.nts|0;
  // 2. rename on this device stamps nts and the cloud pack carries it
  ME.nick='新名字';saveMe();out.stamp=ME.nts>0;out.pack=gaPack().prof;
  // 3. an older cloud name does not overwrite the newer local rename
  gaMerge(cloud({nick:'舊名字',avatar:'cop:1',nts:ME.nts-1000}),false);out.keep=ME.nick;
  // 4. a newer rename on another device wins
  gaMerge(cloud({nick:'別台改的',avatar:'cop:0',usePhoto:false,nts:ME.nts+1000}),false);out.newer=[ME.nick,ME.avatar,stored().nick,meName()];
  // 5. a pre-v370 cloud save with an empty name never wipes a local name
  ME.nts=0;gaMerge(cloud({nick:'',avatar:'cop:1'},9e15),true);out.empty=ME.nick;
  // 6. v371: neither side stamped, cloud save older: the cloud name still wins so devices converge without a rename
  ME.nts=0;ME.nick='電腦的名字';gaMerge(cloud({nick:'手機的名字',avatar:'cop:1'},1),false);out.legacy=[ME.nick,ME.nts|0];
  // 7. v371: the guest name travels with the account
  ME.guest='訪客1111';gaMerge(cloud({nick:'',guest:'訪客2222'}),false);out.guest=[ME.guest,stored().guest,gaPack().prof.guest];return out;});
 console.log(JSON.stringify(r));
 assert.deepEqual(r.first,['阿杰','cop:1','阿杰']);assert.equal(r.noRestamp,0,'pulling the cloud name is not a local edit');
 assert.ok(r.stamp);assert.equal(r.pack.nick,'新名字');assert.ok(r.pack.nts>0);
 assert.equal(r.keep,'新名字');assert.deepEqual(r.newer,['別台改的','cop:0','別台改的','別台改的']);assert.equal(r.empty,'別台改的');assert.deepEqual(r.legacy,['手機的名字',0]);assert.deepEqual(r.guest,['訪客2222','訪客2222','訪客2222']);
 assert.deepEqual(errors.filter(e=>!/THREE/.test(e)),[]);console.log('PASS');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await b.close();}})();
