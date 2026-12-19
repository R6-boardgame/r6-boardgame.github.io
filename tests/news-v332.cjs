// The announcement dialog lists the last 15 days only. R6_CHROME=... node tests/news-v332.cjs
const assert=require('node:assert/strict');const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
try{for(const [day,empty] of [['2026-12-20',0],['2027-02-01',1]]){const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date(day+'T12:00:00')});await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof openNews==='function'&&typeof newsRecent==='function');
 await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}'});
 const r=await p.evaluate(()=>{openNews();return {all:NEWS.length,vs:newsRecent().map(n=>n.d+' '+n.v),shown:document.querySelectorAll('#versionNews .nwDay h4').length,text:document.querySelector('#versionNews').innerText.slice(0,60)};});
 console.log(day,JSON.stringify(r));assert.equal(r.shown,r.vs.length);assert.deepEqual(r.vs,[...r.vs].sort().reverse(),'newest first');
 if(empty){assert.equal(r.shown,0);assert.match(r.text,/沒有更新/);}else{assert.ok(r.shown>0&&r.shown<r.all);assert.ok(r.vs.every(v=>v>='2026-12-05'));}
 await p.screenshot({path:(process.env.R6_SHOT_DIR||'/tmp')+'/news-'+day+'.png'});
 assert.deepEqual(errors.filter(e=>!/THREE/.test(e)),[]);await p.close();}console.log('PASS');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await b.close();}})();
