const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|apis\.google/,r=>r.abort());
const tab=await ctx.newPage();const errs=[];tab.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await tab.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await tab.waitForTimeout(1500);
let page=tab;if(/portrait\.html/.test(tab.url()))page=await (await tab.waitForSelector('#r6PortraitFrame')).contentFrame();
await page.waitForFunction(()=>typeof render==='function',null,{timeout:90000});await page.waitForTimeout(+(process.env.WAIT||15000));
await page.evaluate(()=>{document.querySelectorAll('#login,#lgate,#tuOverlay,#tuO,#dl338,#achT').forEach(e=>e.remove());
 window.__ck=()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const vis=e=>{const b=e.getBoundingClientRect();return b.width>2&&b.height>2&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth;};
  const ims=[...document.querySelectorAll('img')].filter(vis);const bad=ims.filter(e=>!(e.complete&&e.naturalWidth>0)).map(e=>(e.getAttribute('src')||'').slice(0,60));
  const bg=new Set();document.querySelectorAll('body *').forEach(e=>{if(!vis(e))return;const s=getComputedStyle(e).backgroundImage;if(s&&s.includes('url('))for(const m of s.matchAll(/url\("?([^")]+)"?\)/g))if(!m[1].startsWith('data:'))bg.add(m[1]);});
  const bbad=[...bg].filter(u=>{const i=new Image();i.src=u;return !i.complete;}).map(u=>u.replace(location.origin+'/','').slice(0,60));
  res({img:ims.length,bad,bg:bg.size,bbad,scr:document.body.dataset.scr+'/'+((document.getElementById('title')||{}).dataset||{}).s});})));
 window.__clickText=(t,sel='button,a,[role=button],[data-gn],.ixCard,.shC')=>{const e=[...document.querySelectorAll(sel)].find(e=>e.offsetParent!==null&&(e.textContent||'').includes(t));if(e){e.click();return true;}return false;};});
const steps=[
 ['home',"document.querySelector('[data-gn=home]').click()"],
 ['lib',"document.querySelector('[data-gn=lib]').click()"],
 ['lib-rules',"__clickText('查閱規則')||__clickText('規則')"],
 ['lib',"document.querySelector('[data-gn=lib]').click()"],
 ['lib-ach',"__clickText('查看成就')||__clickText('成就')"],
 ['lib',"document.querySelector('[data-gn=lib]').click()"],
 ['lib-op',"(document.querySelector('.ixFace')||{}).click&&document.querySelector('.ixFace').closest('button,[data-op],div').click()"],
 ['shop',"document.querySelector('[data-gn=shop]').click()"],
 ['shop-op',"(document.querySelector('.shC')||{click(){}}).click()"],
 ['cop',"document.querySelector('[data-gn=cop]').click()"],
 ['train',"document.querySelector('[data-gn=train]').click()"],
 ['board',"document.querySelector('[data-gn=home]').click()"],['board',"document.getElementById('t-board').click()"],
 ['task',"document.querySelector('[data-gn=home]').click();document.getElementById('t-task').click()"],
 ['news',"document.querySelector('[data-gn=home]').click();document.getElementById('t-news').click()"],
 ['rank',"document.querySelector('[data-gn=home]').click();document.getElementById('t-rkd').click()"],
 ['profile',"document.querySelector('[data-gn=home]').click();document.getElementById('pcard').click()"],
 ['friends',"document.querySelector('[data-gn=home]').click();document.getElementById('t-fr').click()"],
 ['sponsor',"document.querySelector('[data-gn=home]').click();document.getElementById('t-love').click()"],
 ['pve-side',"document.querySelector('[data-gn=home]').click();document.getElementById('t-pve').click()"],
];
for(const s of [0,1,2,3,4,5,6])steps.push(['wiz'+s+'-D',`cfg.side='D';cfg.mission='bomb';cfg.map='bank';cfg.picks.D=Object.keys(OPS).filter(k=>OPS[k].side==='D'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=${s};WZ.seen=6;render()`]);
for(const s of [3,4])steps.push(['wiz'+s+'-A',`cfg.side='A';cfg.picks.A=Object.keys(OPS).filter(k=>OPS[k].side==='A'&&owned(k)).slice(0,5);SCREEN='setup';WZ.step=${s};WZ.seen=6;render()`]);
const out=[];let fail=0;
for(const [n,js] of steps){let r;try{r=await page.evaluate(async js=>{try{(0,eval)(js);}catch(e){return {err:String(e).slice(0,80)};}return await __ck();},js);}catch(e){r={err:String(e).slice(0,80)};}
 const bad=(r.bad||[]).length+(r.bbad||[]).length;if(bad)fail++;out.push(n+': img '+r.img+' bg '+r.bg+(bad?' MISSING '+JSON.stringify([...(r.bad||[]),...(r.bbad||[])].slice(0,6)):' ok')+(r.err?' ERR '+r.err:'')+' '+(r.scr||''));
 if(process.env.SHOT)await tab.screenshot({path:'/tmp/occ/w/a_'+n+'.png'});await page.waitForTimeout(700);}
console.log(out.join('\n'));console.log('errs',JSON.stringify(errs));console.log(fail?'FAIL '+fail:'PASS');await b.close();process.exit(fail?1:0);})();
