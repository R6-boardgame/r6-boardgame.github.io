// Title bar and step tabs sit in the same place on every step: solo (7), 4v4 (reveal + 3) and online (reveal + 3).
// R6_CHROME=... R6_THREE=/path/to/three147 node tests/topbar-v331.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
const dir=(process.env.R6_SHOT_DIR||'/tmp')+'/';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
try{for(const [v,width,height] of [['desktop',1400,900],['small',1000,620],['wide',1920,1080],['phone',390,844]]){
 const p=await b.newPage({viewport:{width,height}});p.setDefaultTimeout(120000);const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
  if(u.href.includes('three@0.147.0/')&&process.env.R6_THREE){const f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];if(fs.existsSync(f))return r.fulfill({path:f});}return r.abort();});
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof pkDraw330==='function');
 await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
 await p.evaluate(()=>{TU=null;G=null;SCREEN='title';render();ECO.own=[...new Set(OPBASE.map(k=>OPC[k].base))];});
 const bar=()=>p.evaluate(()=>{const w=document.querySelector('#pk330')||document.querySelector('#wiz'),q=s=>w.querySelector(s),r=e=>{if(!e)return null;const x=e.getBoundingClientRect();return [x.x,x.y,x.width,x.height].map(Math.round).join()};
  const cs=e=>{const c=getComputedStyle(e);return [c.fontSize,c.color,c.clipPath,c.backgroundImage.length].join()};const cur=q('.pvSteps [aria-current]'),m=q('.pvMain'),f=q('.pvFooter').getBoundingClientRect();
  return {head:r(q('.pvHeader')),back:r(q('.pvBack svg')),title:getComputedStyle(q('h2')).fontSize+getComputedStyle(q('h2')).display,steps:r(q('.pvSteps')),cur:cur&&cs(cur),fits:f.bottom<=innerHeight+1&&m.getBoundingClientRect().bottom<=f.top+1&&(getComputedStyle(m).overflowY==='hidden'||m.scrollHeight<=m.clientHeight+2),
   over:[...w.querySelectorAll('#mfAdd,.pvOpGrid>:last-child,#wzNext')].filter(e=>{const x=e.getBoundingClientRect();return x.bottom>(e.id==='wzNext'?innerHeight:f.top)+1}).map(e=>e.id||e.className)};});
 const all=[];
 const grab=async n=>{await p.waitForTimeout(250);const o=await bar();all.push([n,o]);await p.screenshot({path:`${dir}bar-${v}-${n}.png`});};
 await p.evaluate(()=>{document.querySelector('#t-pve').click();cfg.side='A';cfg.map='bank';cfg.mission='bomb';cfg.picks.A=['ash','thermite','sledge','twitch','iq'];WZ.seen=6;});
 for(let i=0;i<7;i++){await p.evaluate(i=>{WZ.step=i;renderWiz();},i);await grab('solo'+i);}
 await p.evaluate(()=>{goTitle();ptSave=()=>{};Object.assign(PT,{pid:'t',role:'h',mate:{name:'隊友',ts:Date.now(),pk:1},cfg:{side:'A',mis:'bomb',map:'bank',sites:null},st:'pick',t0:Date.now()+9e5,picks:['ash','thermite'],matePicks:['sledge'],gear:cpDefGear('A'),mateGear:{},lock:false,mateLock:false});pkReset330();cpOpen();});
 await p.waitForTimeout(2500);await grab('coop-reveal');await p.evaluate(()=>{PT.t0=Date.now();cpRender();});
 for(let i=0;i<3;i++){await p.evaluate(i=>{PK.step=i;pkDraw330();},i);await grab('coop'+i);}
 await p.evaluate(()=>{cpClose();PT.pid=null;PT.st='lobby';mfStart({side:'A',mk:'bank',mis:'bomb',opp:{n:'對手'}});clearTimeout(MF.bt);mfSlot();});
 await p.waitForTimeout(2500);await grab('pvp-reveal');await p.evaluate(()=>{MF.picks=['ash','thermite','sledge','twitch','iq'];mfPick();});
 for(let i=0;i<3;i++){await p.evaluate(i=>{PK.step=i;pkDraw330();},i);await grab('pvp'+i);}
 const ref=all.find(x=>x[0]==='solo6')[1];
 for(const [n,o] of all){for(const k of ['head','back','title',...(/reveal/.test(n)?[]:['steps','cur'])])assert.equal(o[k],ref[k],`${v} ${n} ${k}`);assert.ok(o.fits&&!o.over.length,`${v} ${n} fits ${JSON.stringify(o)}`);}
 assert.deepEqual(errors,[]);console.log(v,'ok',JSON.stringify(ref));await p.close();}
 console.log('PASS');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await b.close();}})();
