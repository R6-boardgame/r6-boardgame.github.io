// Champion-hall leaderboard (A version) at 390x844, 320x568 and 1440x960. Rows live in the test browser only.
// R6_CHROME=... R6_THREE=/path/to/three147 node tests/champ-board-v333.cjs
const assert=require('node:assert/strict');const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),fs=require('fs');
const dir=(process.env.R6_SHOT_DIR||'/tmp')+'/';
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});const bad=[];
const ok=(c,m)=>{if(!c)bad.push(m);};
try{for(const [w,h] of [[390,844],[320,568],[1440,960],[1000,620],[1920,1080]]){const v=w+'x'+h,p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<800?2:1}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.R6_BROKERS=[]});
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1'))return r.continue();const m=u.split('three@0.147.0/')[1];if(m&&process.env.R6_THREE&&fs.existsSync(process.env.R6_THREE+'/'+m))return r.fulfill({path:process.env.R6_THREE+'/'+m});return r.abort();});
 await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof boardHTML==='function');
 await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}'});
 const seed=n=>p.evaluate(n=>{TU=null;G=null;const W=Object.keys(WPN),mk=(i,dead)=>({id:'t'+dead+i,mine:0,nm:i===3?'超級無敵霹靂長的幹員名字測試ABCDEFG':i===4?'<img src=x onerror=window.XSS=1>':'幹員'+i,by:i===3?'名字也非常非常長的玩家名稱測試用':'玩家'+i,k:200-i*3,sv:60-i,i:i%2,w:W[i%W.length],dead});
   LB.busy=true;LB.t=Date.now();LB.list=n==null?null:Array.from({length:n},(_,i)=>mk(i,false)).concat(Array.from({length:n?8:0},(_,i)=>mk(i,true)));LB.tab='alive';SCREEN='board';render();renderTitle();},n);
 const me=on=>p.evaluate(on=>{const c=copAll()[0];c.nm='我的幹員';c.k=on?101:0;c.sv=on?9:0;ECO.alum=[];},on);
 const look=()=>p.evaluate(()=>{const q=s=>document.querySelector('#tmenu .champA '+s),r=e=>{const x=e.getBoundingClientRect();return {t:x.top,b:x.bottom,l:x.left,r:x.right,w:x.width,h:x.height}};
   const seen=(e,x,y)=>{const t=document.elementFromPoint(x,y);return !!t&&(e===t||e.contains(t));};
   const c=document.querySelector('#tmenu .champA'),f=q('footer'),hd=q('header'),s=q('.scroll'),R=r(c),F=r(f),H=r(hd),B=r(q('.logo'));
   return {R,F,H,S:r(s),hero:q('.hero')&&r(q('.hero')),rows:s.children.length,font:s.children.length?getComputedStyle(s.children[0]).height:'',
    backHit:seen(q('.logo'),(B.l+B.r)/2,(B.t+B.b)/2),footHit:seen(f,(F.l+F.r)/2,F.b-4),footTop:seen(f,F.l+12,F.t+6),tabs:[...c.querySelectorAll('[data-lbtab]')].map(e=>{const x=r(e);return seen(e,(x.l+x.r)/2,(x.t+x.b)/2)}),
    heroText:q('.hero')?[...c.querySelectorAll('.hero b,.hero sub,.hero .stats')].every(e=>{const x=r(e),h=r(q('.hero'));return x.b<=h.b+1&&x.t>=h.t-1}):null,over:[...c.querySelectorAll('.row')].some(e=>e.scrollWidth>e.clientWidth+1)||c.scrollWidth>c.clientWidth+1,text:c.innerText};});
 const shot=n=>p.waitForTimeout(350).then(()=>p.screenshot({path:`${dir}champ-${v}-${n}.png`}));
 await me(true);await seed(60);await shot('alive');let o=await look();
 console.log(v,JSON.stringify({R:o.R,H:o.H,F:o.F,S:o.S,hero:o.hero,back:o.backHit,foot:o.footHit,tabs:o.tabs}));
 ok(o.rows===49,v+' shows top 50: '+o.rows);ok(o.backHit,v+' back button covered');ok(o.tabs.every(Boolean),v+' tabs covered');ok(o.footHit&&o.footTop,v+' my-rank bar covered');ok(o.F.b<=h+1&&o.R.l>=-1&&o.R.r<=w+1,v+' inside screen');ok(o.heroText,v+' champion text clipped');ok(!o.over,v+' sideways overflow');
 ok(await p.evaluate(()=>{const c=document.querySelector('.champA').getBoundingClientRect();return ![...document.querySelectorAll('#gnav,#pchip,.tlWal,#playerCard,#menuBack250,#tlob>*,.pcard,#pbar')].concat([...document.querySelectorAll('body *')].filter(e=>/^訪客\d+/.test((e.innerText||'').trim())&&!e.closest('.champA')&&e.getBoundingClientRect().height<110)).some(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width&&r.height<200&&r.left<c.right-1&&r.right>c.left+1&&r.top<c.bottom-1&&r.bottom>c.top+1});}),v+' something overlaps the board');
 ok(w<800?o.hero.b<=o.S.t:o.hero.r<=o.S.l,v+' champion banner position');ok(/35/.test(o.text.split('我的排名')[1]||''),v+' own rank '+o.text.split('我的排名')[1]);
 const order=await p.evaluate(()=>{const L=lbRows('alive').slice(0,50);return L.every((r,i)=>!i||L[i-1].k>r.k||(L[i-1].k===r.k&&L[i-1].sv>=r.sv))});ok(order,v+' order');
 const end=await p.evaluate(()=>{const s=document.querySelector('.champA .scroll');s.scrollTop=99999;const l=s.lastElementChild.getBoundingClientRect(),c=s.getBoundingClientRect();return {ok:l.bottom<=c.bottom+1&&s.scrollTop>0,top:s.scrollTop};});ok(end.ok,v+' cannot scroll to the end');await shot('end');
 const keep=await p.evaluate(()=>{const s=document.querySelector('.champA .scroll');s.scrollTop=200;renderTitle();return document.querySelector('.champA .scroll').scrollTop;});ok(keep===200,v+' refresh keeps scroll '+keep);
 ok(!(await p.evaluate(()=>window.XSS)),v+' names are escaped');
 await p.click('.champA [data-lbtab=fallen]');await shot('fallen');o=await look();ok(o.rows===7&&/尚未上榜/.test(o.text),v+' fallen tab');
 await p.click('.champA [data-lbtab=alive]');
 await me(false);await seed(0);await shot('empty');o=await look();ok(/尚無幹員上榜/.test(o.text)&&/尚未上榜/.test(o.text),v+' empty');
 await seed(null);o=await look();ok(/讀取中/.test(o.text),v+' loading');
 await p.evaluate(()=>{LB.list=[{id:'z',mine:0,nm:'新冠軍',by:'A',k:5,sv:1,i:0,w:null,dead:false}];renderTitle();});o=await look();ok(/新冠軍/.test(o.text),v+' updates after loading');
 await p.click('.champA #t-back');ok(await p.evaluate(()=>SCREEN==='title'&&!document.querySelector('.champA')),v+' back returns to lobby');await shot('lobby');
 ok(!errors.length,v+' errors '+errors.join('|'));await p.close();}
 console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exitCode=bad.length?1:0;
}catch(e){console.error(e.message,bad);process.exitCode=1;}finally{await b.close();}})();
