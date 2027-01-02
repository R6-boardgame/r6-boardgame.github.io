// v498: on phones every tap-twice skill goes off from the skill box (#h491Sk): first tap arms it and says so, second tap uses it.
// python3 -m http.server 8016 & node tests/skill-tap-v498.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',D=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),bad=[],err=[];
const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});await ctx.route('**/*',r=>r.request().url().startsWith(new URL(base).origin)?r.continue():r.abort());
const tab=await ctx.newPage();tab.on('pageerror',e=>err.push(e.message));await tab.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await tab.waitForTimeout(800);
let p=tab;if(/portrait\.html/.test(tab.url()))p=await(await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await p.waitForFunction(()=>typeof useGadget==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
const start=()=>p.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading,#achT').forEach(e=>e.remove());const w=ms=>new Promise(r=>setTimeout(r,ms));
 R3.renderer.render=()=>{};if(R3.comp)R3.comp.render=()=>{};cfg.mission='occupy';cfg.side='A';cfg.picks.A=['lion','ash','sledge','thermite','iq'];SCREEN='game';newGame();await w(3500);while(G.busy)await w(50);G.round=2;return true;});
await start();
const ops=await p.evaluate(()=>{const u=alive('A')[0],o=u.op,c=u.ch,r=[];for(const k of Object.keys(OPS)){if(!OPS[k].g||!SCRIPTED.has(k)||NOBTN.has(k)||!OPC[k])continue;u.op=k;u.ch=2;try{if(gTargets(u)==='self')r.push(k);}catch(e){}}u.op=o;u.ch=c;return r;});
console.log('tap-twice skills:',ops.join(' '));if(!ops.includes('lion'))bad.push('lion missing');
for(const k of ops){const r=await p.evaluate(async k=>{const w=ms=>new Promise(r=>setTimeout(r,ms));G.ai=false;G.busy=false;G.over=null;G.acts=0;G.mode='move';const u=alive('A')[0];u.op=k;u.sk=null;u.ch=2;u.activated=false;u.used=new Set();G.active=null;G.sel=u;G.coop=false;
 render();await w(80);const box=()=>document.getElementById('h491Sk');if(!box())return {k,no:'no box'};if(box().disabled)return {k,no:'disabled'};
 const c0=u.ch,txt0=box().innerText.replace(/\s+/g,' ');box().click();await w(60);render();await w(60);const armed=box().classList.contains('arm'),say=/再點一下發動/.test(box().innerText),early=u.used.has('special')||u.ch<c0;
 // the 200 ms clock and other redraws must not lose the first tap
 renderPanel();await w(40);box().click();for(let i=0;i<60&&!(u.used.has('special')||u.ch<c0);i++)await w(50);const fired=u.used.has('special')||u.ch<c0;for(let i=0;i<80&&G.busy;i++)await w(50);return {k,armed,say,early,fired,ch:c0+'>'+u.ch,txt0};},k);
 const ok=r.armed&&r.say&&!r.early&&r.fired;console.log(ok?'ok  ':'BAD ',JSON.stringify(r));if(!ok)bad.push(k);}
// selecting somebody else drops the first tap
const drop=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const [u,v]=alive('A');G.busy=false;G.mode='move';u.op='lion';u.ch=2;u.activated=false;u.used=new Set();G.active=null;G.acts=0;G.sel=u;render();await w(60);document.getElementById('h491Sk').click();await w(60);G.sel=v;render();await w(60);G.sel=u;render();await w(60);return !document.getElementById('h491Sk').classList.contains('arm');});
if(!drop)bad.push('first tap survives another selection');if(err.length)bad.push('errors '+err);
await b.close();console.log(bad.length?'FAIL '+bad.join(', '):'PASS: skill tap v498');process.exit(bad.length?1:0)})();
