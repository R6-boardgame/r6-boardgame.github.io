// v438: every custom-operator picture sits at the same place in the lobby and on the training page (phone + desktop).
// Anchor = 3/4 helmet centre + 1/4 opaque-pixel centroid of each picture (shields: helmet only). Offsets live in data/lobby.json (lobby) and data/ui.json (training page, rules '#cop .cpArt').
const {chromium}=require('playwright'),fs=require('fs'),T='/home/user/r6-boardgame.github.io/vendor/three-0.147.0';
const URL=process.env.R6_TEST_URL||process.argv[2]||'http://127.0.0.1:8016/',SHOT=process.argv[3]||'';
const A={f:.635,f_hs:.63,f_mg:.558,f_rf:.453,f_sg:.62,f_sh:.578,f_smg:.485,f_sn:.455,m:.633,m_hs:.423,m_mg:.505,m_rf:.53,m_sg:.553,m_sh:.66,m_smg:.535,m_sn:.433};
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});const out={};
for(const [w,h] of (process.env.VIEWS?JSON.parse(process.env.VIEWS):[[390,844],[1440,900]])){
const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(90000);
await p.addInitScript(()=>{window.R6_BROKERS=[]});
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1')||u.startsWith('https://r6-boardgame.github.io'))return r.continue();const m=u.split('three@0.147.0/')[1];return m&&fs.existsSync(T+'/'+m)?r.fulfill({path:T+'/'+m}):r.abort()});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof boardHTML==='function');
await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}'});
await p.waitForFunction(()=>typeof LOBCFG!=='undefined'&&LOBCFG&&typeof UICFG!=='undefined'&&UICFG);
await p.evaluate(()=>{TU=null;document.querySelectorAll('#tsDlg,[role=dialog]').forEach(e=>e.remove())});
const fn=`window.__anc=(img,A)=>{const k=((/\\/([fm](?:_[a-z]+)?)\\.webp/.exec(img.currentSrc)||[])[1])||null;const r=img.getBoundingClientRect(),cs=getComputedStyle(img),bw=img.offsetWidth,bh=img.offsetHeight,sc=r.width/bw,nw=img.naturalWidth,nh=img.naturalHeight;
let s=cs.objectFit==='cover'?Math.max(bw/nw,bh/nh):cs.objectFit==='contain'?Math.min(bw/nw,bh/nh):null;let pw=s?nw*s:bw;const op=parseFloat(cs.objectPosition)/100;const pl=s?(bw-pw)*(isNaN(op)?.5:op):0;
const x=r.left+(pl+(A[k]??.5)*pw)*sc;return {k,x,W:innerWidth,src:img.currentSrc.split('/').slice(-2).join('/'),pl:r.left+pl*sc,pr:r.left+(pl+pw)*sc}}`;
await p.evaluate(fn);
for(const i of [0,1])for(const k of [null,'hs','sh','sg','smg','rf','sn','mg']){const n=(i?'m':'f')+(k?'_'+k:'');
 await p.evaluate(([i,k])=>{const c=copAll()[i];c.w=k;c.nm='新進人員';LOBI=i;G=null;SCREEN='title';const x=document.querySelector('#cop');if(x)x.hidden=true;render();renderTitle()},[i,k]);
 await p.waitForFunction(()=>{const h=document.querySelector('#lobHero');return h&&h.complete&&h.naturalWidth});await p.waitForTimeout(120);
 const lob=await p.evaluate(A=>{const r=__anc(document.querySelector('#lobHero'),A);const m=document.querySelector(innerWidth<761?'.tside':'.laMenu');r.panelR=m?m.getBoundingClientRect().right:0;return r},A);
 if(SHOT)await p.screenshot({path:`${SHOT}/lob-${w}-${n}.png`});
 await p.evaluate(i=>{openCop();CP.i=i;CP.edit=false;try{copDraft()}catch(e){};renderCop()},i);await p.waitForTimeout(250);
 await p.waitForFunction(()=>[...document.querySelectorAll('#cop img')].every(e=>e.complete));await p.waitForTimeout(200);
 const cop=await p.evaluate(A=>{const im=document.querySelector('#cop .cpArt');const r=__anc(im,A);const st=im.parentElement.getBoundingClientRect();r.stL=st.left;r.stR=st.right;const pn=document.querySelector('#cop .cpPanel,#cop .cpSide,#cop .cpRight');r.cpw=document.documentElement.dataset.cpw;return r},A);
 if(SHOT)await p.screenshot({path:`${SHOT}/cop-${w}-${n}.png`});
 out[w+'|'+n]={lob,cop};
 await p.evaluate(()=>{document.querySelector('#cop').hidden=true});
}
await p.close();}
const TG={390:{lob:.60,cop:.55},1440:{lob:.715,cop:.30}},bad=[];for(const [key,v] of Object.entries(out)){const w=key.split('|')[0];for(const vw of ['lob','cop'])if(v[vw].k&&TG[w]&&Math.abs(v[vw].x/v[vw].W-TG[w][vw])>.015)bad.push(key+' '+vw+' '+(v[vw].x/v[vw].W).toFixed(3));}
if(process.env.R6_LOG)console.log(JSON.stringify(out));await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0);})();
