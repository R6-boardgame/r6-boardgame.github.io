// v490: on phones the training page's top bar sits and looks exactly like the lobby's; other pages and desktop stay as they were.
// python3 -m http.server 8016 &  node tests/train-top-v490.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),URL_=process.env.R6_TEST_URL||'http://127.0.0.1:8016/',D=process.env.R6_SHOT_DIR||'/tmp';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME||undefined,args:['--enable-unsafe-swiftshader']}),bad=[];
for(const [w,h] of [[320,568],[390,844],[430,932],[1400,900]]){const M=w<761,p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:M?2:1}),err=[];p.setDefaultTimeout(90000);p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.R6_BROKERS=[]});await p.route('**/*',r=>r.request().url().startsWith(new URL(URL_).origin)?r.continue():r.abort());
await p.goto(URL_,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof trnHTML==='function'&&typeof R3!=='undefined'&&typeof ONLINE!=='undefined'&&!!document.querySelector('#t-rkd'));
await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}*{transition:none!important;animation:none!important}'});
const go=async s=>{await p.evaluate(s=>{G=null;NETMSG='';ECO.rn=2538297;ECO.tr=642;ECO.trMax=688;ONLINE.n=1;SCREEN=s;TRS.v='cats';TRS.pk=null;renderPlayer();renderTitle();placeOnline();laSync();},s);await p.waitForTimeout(900);};
const bar=()=>p.evaluate(()=>['#pcard','.pav','.pinfo>b','.ptag b','#t-rkd','#t-rkd img','#t-task','#t-fr','#t-news','#t-love','#t-fb','#online'].map(s=>{const e=document.querySelector((s[0]==='#'?'':'#tplayer ')+s);if(!e||!e.getClientRects().length)return s+' missing';const r=e.getBoundingClientRect(),c=getComputedStyle(e),k=getComputedStyle(e,'::before');return [s,...[r.x,r.y,r.width,r.height].map(Math.round),c.color,c.backgroundColor,c.backgroundImage.slice(0,40),c.borderTopWidth,c.fontSize,c.fontFamily,c.clipPath,k.width,k.maskImage||k.webkitMaskImage].join('|')}));
await go('title');const A=await bar();await p.screenshot({path:`${D}/v490-${w}-lobby.png`});await go('train');const B=await bar();await p.screenshot({path:`${D}/v490-${w}-train.png`});
if(M){A.forEach((x,i)=>{if(x!==B[i]||x.endsWith('missing'))bad.push(`${w}: lobby ${x}\n   train ${B[i]}`)});
 const o=await p.evaluate(()=>{const R=s=>document.querySelector(s).getBoundingClientRect(),h=R('.trn .libHd'),c=R('.trn .trnBody'),t=R('#tside'),g=R('#gnav');return [h.top>=t.bottom,c.top>=h.bottom-1,c.bottom<=g.top+1]});if(o.includes(false))bad.push(w+' layout '+o);
 for(const v of ['job','def','atk']){await p.evaluate(v=>{TRS.v=v;lobRender()},v);await p.waitForTimeout(150);if(w===390)await p.screenshot({path:`${D}/v490-${w}-${v}.png`})}
 await go('lib');if(await p.evaluate(()=>document.documentElement.classList.contains('laTop')))bad.push(w+' leaks to files page');
}else if(await p.evaluate(()=>document.documentElement.classList.contains('laTop')))bad.push('desktop changed');
if(err.length)bad.push(w+' errors '+err);await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
