// v490: the three mission cards say what each side does in two lines; nothing is cut off, in every language.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),U=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',D=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME||undefined,args:['--enable-unsafe-swiftshader']}),bad=[];
for(const [w,h] of [[390,844],[320,568],[1400,900]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<761?2:1}),err=[];p.setDefaultTimeout(90000);p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.R6_BROKERS=[]});await p.route('**/*',r=>r.request().url().startsWith(new URL(U).origin)?r.continue():r.abort());
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof occWiz434==='function'&&typeof R3!=='undefined'&&!!document.querySelector('#t-pve'));
await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.querySelector('#t-pve').click()});await p.waitForTimeout(600);
for(const l of ['zh','en','ja','ko']){await p.evaluate(async l=>{await setLang(l);const s=document.querySelector('#psettings');if(s)s.hidden=true;WZ.step=1;renderWiz();},l);await p.waitForTimeout(1500);
const o=await p.evaluate(()=>[...document.querySelectorAll('#wiz .pvChoices small')].map(e=>{const r=e.getBoundingClientRect(),c=e.closest('button').getBoundingClientRect();return {t:e.innerText,ok:r.bottom<=c.bottom+1&&r.right<=c.right+1&&r.top>=c.top&&e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+2,lines:Math.round(r.height/parseFloat(getComputedStyle(e).lineHeight))}}));
if(w===390)console.log(l,JSON.stringify(o));if(o.length!==3)bad.push(w+l+' cards '+o.length);o.forEach(x=>{if(!x.ok)bad.push(w+l+' cut '+x.t);if(!x.t.includes('\n'))bad.push(w+l+' one line '+x.t);if(['en','ko'].includes(l)&&/[\u4e00-\u9fff]/.test(x.t))bad.push(w+l+' untranslated '+x.t)});
if(l==='zh'||l==='en')await p.screenshot({path:`${D}/v490-mis-${w}-${l}.png`});}
if(err.length)bad.push(w+' errors '+err);await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
