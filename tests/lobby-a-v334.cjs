// v334: lobby "A". Every entry stays, nothing overlaps or scrolls, long names wrap, and the lobby-only look goes away on other pages.
const {chromium}=require('playwright'),fs=require('fs'),T=process.env.R6_THREE,D=process.env.R6_SHOT_DIR||'/tmp',PORT=process.env.R6_PORT||8016;
(async()=>{const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
const only=process.env.R6_ONLY;for(const [w,h] of [[320,568],[390,844],[430,932],[1024,700],[1366,768],[1440,900],[1920,1080],[2560,1289]]){if(only&&!only.split(',').includes(String(w)))continue;const M=w<761,v=w+'x'+h;
const p=await b.newPage({viewport:{width:w,height:h}}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>{errors.push(e.message);if(process.env.R6_LOG)console.log(w,e.message)});
await p.addInitScript(()=>{window.R6_BROKERS=[]});
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1'))return r.continue();const m=u.split('three@0.147.0/')[1];return m&&fs.existsSync(T+'/'+m)?r.fulfill({path:T+'/'+m}):r.abort()});
await p.goto(`http://127.0.0.1:${PORT}/`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.THREE&&typeof R3!=='undefined'&&R3&&typeof boardHTML==='function');
await p.addStyleTag({content:'#boot,#loading,#login,#lgate,#tuOverlay{display:none!important}'});
const home=()=>p.evaluate(()=>{G=null;NETMSG='';SCREEN='title';const x=['#shop','#cop','#copAl'];render();renderTitle();});
const look=tag=>p.evaluate(M=>{const q=s=>document.querySelector(s),R=s=>{const e=q(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,s}},hit=(a,b)=>a&&b&&Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1,out=[];
 const need=['#pcard','#t-rkd','#t-rkd .rkTb','#t-task','#t-fr','#t-news','#t-love','#t-fb','.laEv','#t-board','#lobSq','#lobSq .lb','[data-lob="-1"]','[data-lob="1"]','#t-pve','#t-rank','.laWho>b','.laWho>i','.laWho>small','.laStats','#lobHero'].concat(M?['#gnav']:['#t-train','#t-cop','#t-shop','#t-lib']);
 for(const s of need){const r=R(s);if(!r)out.push('missing '+s);else if(s!=='#lobHero'&&(r.l<-1||r.r>innerWidth+1||r.t<-1||r.b>innerHeight+1))out.push('off screen '+s)}
 const blk=M?['.tplayer','.tside','.laEv','#t-board','#lobSq','.laOp','.laPlay','#gnav']:['.tplayer','.tside','.laMenu','.laSide','.laOp','.laBoard'];
 for(let i=0;i<blk.length;i++)for(let j=i+1;j<blk.length;j++)if(hit(R(blk[i]),R(blk[j])))out.push(blk[i]+' covers '+blk[j]);
 if(hit(R('#pcard'),R('#t-rkd')))out.push('profile covers rank');if(!R('#pcard .ptag em'))out.push('no title');{const a=R('#pcard .ptag>:first-child'),c=R('#pcard .ptag b');if(Math.abs((a.t+a.b)-(c.t+c.b))>10)out.push('coins wrap')}for(const s of ['#pcard .pinfo>b','#pcard .ptag b','#pcard .ptag em'])if(hit(R(s),R('#t-rkd'))||hit(R(s),R('.tside'))||(M&&hit(R(s),R('.laLine')))||(R(s)&&R(s).t<0))out.push(s+' covers the top bar');
 for(const e of document.querySelectorAll('#tlob .la .laMode>span,#tlob .la .laActs button,#tlob .la .laBd,#tlob .la .laEv,#tlob .la .laSq .lb,#tlob .la .laWho'))if(e.scrollWidth>e.clientWidth+1)out.push('cut '+e.className+' '+e.textContent.slice(0,12));
 for(const e of document.querySelectorAll('#tlob .la .laWho>b'))if(e.scrollHeight>e.clientHeight+3)out.push('name cut '+e.textContent);
 for(const s of ['#t-pve','#t-rank','#t-board','#t-love','#t-rkd','[data-lob="1"]'].concat(M?['#gnav [data-gn=cop]','#lobSq .lb']:['#t-train','#t-cop','#t-lib','#lobSq .lb'])){const r=R(s);if(!r)continue;const e=document.elementFromPoint((r.l+r.r)/2,(r.t+r.b)/2),x=q(s);if(!(e&&(x===e||x.contains(e))))out.push(s+' not clickable: '+(e&&(e.id||e.className)))}
 if(!M){const B=R('.laBoard');for(const e of document.querySelectorAll('.laFace>*,.laFace .laPic,.laFace small')){const r=e.getBoundingClientRect();if(r.height&&(r.top<B.t-1||r.bottom>B.b+1))out.push('board content cut '+e.getAttribute('class')+' '+e.textContent.slice(0,10));}}
 if(document.documentElement.scrollWidth>innerWidth)out.push('sideways scroll');const ids=[...document.querySelectorAll('[id]')].map(e=>e.id),d=ids.filter((x,i)=>ids.indexOf(x)!==i);if(d.length)out.push('duplicate ids '+d);if(!document.documentElement.classList.contains('laOn'))out.push('laOn off');return out},M).then(o=>o.forEach(x=>bad.push(v+' '+tag+': '+x)));
const shot=n=>p.screenshot({path:`${D}/la-${w}-${n}.png`});
await p.evaluate(()=>{TU=null;LB.busy=true;LB.t=Date.now();LB.list=[];const c=copAll();Object.assign(c[0],{nm:'新進人員',w:null,k:28,sv:16});Object.assign(c[1],{nm:'超長名字的王牌狙擊手',w:'sn',k:1234,sv:567});ECO.rn=1234567;ECO.title='ash';ECO.mx=Object.assign({},ECO.mx,{ash:1e9});ECO.tr=642;ECO.trMax=688;
 LB.list=[['夜梟','m','rf'],['霜狼','f','smg'],['燼','m','sg']].map(([nm,g,w2],i)=>({id:'x'+i,nm,by:'測試玩家'+i,i:g==='m'?1:0,w:w2,k:2000-i,sv:20-i}));LOBI=0;renderPlayer();});
await home();await p.waitForTimeout(700);await look('base');await shot('base');
// previous / next operator, long name
await p.locator('[data-lob="1"]').click();await p.waitForTimeout(250);ok(await p.evaluate(()=>LOBI===1&&document.querySelector('.laWho>b').textContent==='超長名字的王牌狙擊手'&&document.querySelector('.laStats').textContent.includes('1234')),v+' switching operator');
// full party with leave button
await p.evaluate(()=>{window.confirm=()=>false;Object.assign(PT,{pid:'t',role:'h',mate:{id:'z',name:'隊友名字很長很長很長',ts:Date.now(),best:{}}});ptUI();});await p.waitForTimeout(200);await look('party');await shot('party');
ok(await p.evaluate(()=>document.querySelector('#lobSq').textContent.includes('2/2')&&!!document.querySelector('#lobSq .x')&&!document.querySelector('#sqd')),v+' party state');
await p.locator('#lobSq .lb').click();ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#lobSq .av')).display==='none'),v+' collapse');await p.evaluate(()=>ptUI());ok(await p.evaluate(()=>document.querySelector('#lobSq').classList.contains('mini')),v+' collapse kept');await p.locator('#lobSq .lb').click();
await p.evaluate(()=>{Object.assign(PT,{pid:null,role:null,mate:null});ptUI();});
// English
await p.evaluate(()=>setLang('en'));await p.evaluate(()=>{const s=document.querySelector('#psettings');if(s)s.hidden=true});await home();await p.waitForTimeout(500);await look('en');await shot('en');await p.evaluate(()=>{setLang('zh');document.querySelector('#psettings')&&(document.querySelector('#psettings').hidden=true)});await home();
// entries open and the look is gone there, back again afterwards
const off=()=>p.evaluate(()=>!document.documentElement.classList.contains('laOn'));
await p.locator('#t-board').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>SCREEN==='board'&&!!document.querySelector('.champA'))&&await off(),v+' board');await p.locator('#tmenu #t-back').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>document.documentElement.classList.contains('laOn')),v+' look returns');
const open=async(m,d,f,n)=>{await home();await p.waitForTimeout(80);await p.locator(M?`#gnav [data-gn=${m}]`:d).click();await p.waitForTimeout(350);ok(await p.evaluate(f)&&await off(),v+' '+n)};
await open('cop','#t-cop',()=>!document.querySelector('#cop').hidden,'cultivation');if(M)await shot('cop');await p.evaluate(()=>{document.querySelector('#cop').hidden=true});
await open('shop','#t-shop',()=>!document.querySelector('#shop').hidden,'shop');await p.evaluate(()=>{document.querySelector('#shop').hidden=true});
await open('train','#t-train',()=>SCREEN==='train','training');await open('lib','#t-lib',()=>SCREEN==='lib','archive');
await home();await p.locator('#t-pve').click();await p.waitForTimeout(300);ok(await p.evaluate(()=>SCREEN==='setup')&&await off(),v+' pve');
await home();await p.waitForTimeout(100);await p.evaluate(()=>{window.__q=0;rankQueue=()=>{window.__q=1}});await p.locator('#t-rank').click();await p.waitForTimeout(100);ok(await p.evaluate(()=>window.__q===1),v+' online button');
await home();await p.locator('#t-love').click();await p.waitForTimeout(250);ok(await p.evaluate(()=>/贊助/.test(document.body.innerText)),v+' sponsor');
// leaderboard card keeps flipping on desktop
if(!M){await p.evaluate(async()=>{document.querySelectorAll('[role=dialog]').forEach(e=>e.remove());});await home();await p.evaluate(async()=>{await lobbyFlip249(1e15);LOBBY249.next=0;await lobbyFlip249(1e15+1)});await p.waitForTimeout(900);ok(await p.evaluate(()=>document.querySelectorAll('.laFace').length===1&&document.querySelector('.laFace').dataset.boardCategory===LOBBY249.tab),v+' flip');}
ok(!errors.length,v+' errors '+errors.join(' | '));
if([390,1440].includes(w)){await p.evaluate(()=>{document.querySelectorAll('#tsDlg,[role=dialog]').forEach(e=>e.remove())});for(const i of [0,1])for(const k of [null,'hs','sh','sg','smg','rf','sn','mg']){await p.evaluate(([i,k])=>{const c=copAll()[i];c.w=k;c.nm='新進人員';LOBI=i;G=null;SCREEN='title';render();renderTitle()},[i,k]);await p.waitForTimeout(180);await shot('w'+i+(k||''));}}
await p.close();}
await b.close();console.log(bad.length?'FAIL\n'+bad.join('\n'):'PASS');process.exit(bad.length?1:0)})();
