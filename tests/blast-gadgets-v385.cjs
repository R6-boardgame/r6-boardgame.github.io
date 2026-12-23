// python3 -m http.server 8016 & R6_CHROME=/usr/bin/chromium R6_THREE=/path/to/three147 node tests/blast-gadgets-v385.cjs
const assert=require('node:assert/strict'),fs=require('fs');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']}),errs=[];
 try{const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.R6_BROKERS=[];});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
  if(process.env.R6_THREE&&u.href.includes('three@0.147.0/')){const f=process.env.R6_THREE+'/'+u.href.split('three@0.147.0/')[1];if(fs.existsSync(f))return r.fulfill({path:f});}return r.abort();});
 await p.goto('http://127.0.0.1:8016/');await p.waitForFunction(()=>typeof blastGadgets385==='function'&&typeof R3!=='undefined'&&R3);
 const o=await p.evaluate(async()=>{
  R3.renderer.render=()=>{};TU=null;cfg.side='D';cfg.map='bank';cfg.mission='bomb';cfg.picks.D=rndPicks('D',true);cfg.inv.D=invFor('D',{});cfg.timer=0;newGame();await new Promise(r=>setTimeout(r,1200));G.phase='play';
  const cx=G.W>>1,cy=G.H>>1,D=G.units.find(q=>q.side==='D'),A=G.units.find(q=>q.side==='A'),out={kinds:{},shield:{}};
  const clear=()=>{for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++)Object.assign(cell(x,y),{t:'floor',indoor:true,obst:false,tall:false,kind:null,pair:null,hole:false,mirror:false});
   G.units.forEach(q=>{q.x=q.y=-1;q.alive=true;});Object.assign(D,{x:cx-5,y:cy-5});Object.assign(A,{x:cx-5,y:cy+5});G.active=null;G.over=false;G._wv++;};
  A.w='gl';A.clsSkill='gl';
  const acts={fire:()=>ignite(cx,cy,'D'),goyo:()=>goyoBurn({type:'shield',volcan:true,x:cx,y:cy,side:'D',alive:true}),
   c4:()=>throwGadget(D,'nitro',cx,cy),clay:()=>clayBoom({type:'clay',x:cx,y:cy,side:'A',alive:true}),frag:()=>throwGadget(A,'frag',cx,cy),
   launcher:()=>{A.csk=-1;return grenadeLaunch(A,cx,cy);},fuze:()=>{Object.assign(A,{x:cx-2,y:cy,op:'fuze'});A.ch=2;const f=UG.fuze;return useGadget(A,cx-1,cy);}};
  const kinds={bpcam:{type:'cam',bp:true,wall:[1,0]},ced:{type:'ced',wall:[1,0]},banshee:{type:'banshee',wall:[1,0]},jammer:{type:'jammer'},eye:{type:'eye'},wire:{type:'wire'},shield:{type:'shield',dir:[0,1]},airjab:{type:'airjab',side:'A'},claw:{type:'claw',wall:[0,0]}};
  const op=A.op;
  for(const [a,f] of Object.entries(acts)){out.kinds[a]={};for(const [k,g0] of Object.entries(kinds)){clear();A.op=op;
   const g={side:'D',alive:true,...g0,x:cx+1,y:cy};if(g.wall&&k!=='claw')cell(cx+2,cy).t='reinf';if(k==='claw'){for(const x of [cx-1,cx,cx+1])cell(x,cy-1).t='reinf';g.y=cy-1;}
   if(a==='fuze')cell(cx-1,cy).t='soft';G.gadgets=[g];G._wv++;await f();out.kinds[a][k]=g.alive;}}
  // breaching blasts reach both sides of the wall; the shield covers there too
  for(const k of ['ash','thermite'])for(const cover of [false,true]){clear();for(let y=cy-2;y<=cy+2;y++)cell(cx,y).t='soft';Object.assign(A,{x:cx-1,y:cy,op:k,ch:2});
   const g={type:'jammer',side:'D',alive:true,x:cx+1,y:cy};G.gadgets=[g];if(cover)G.gadgets.unshift({type:'shield',side:'D',alive:true,x:cx+1,y:cy,dir:[-1,0]});G._wv++;await useGadget(A,cx,cy);out.shield[k+(cover?'Cover':'')]=[g.alive,cell(cx,cy).t==='soft'];}
  A.op=op;
  // shield cases: [blast offset, shield offset, shield front, gadget offset, wall]
  const sh={front:[[0,0],[1,0],[-1,0],[1,0],[1,0]],back:[[2,0],[1,0],[-1,0],[1,0],null],diag:[[0,0],[1,1],[-1,0],[1,1],null],side:[[0,0],[1,0],[0,1],[1,0],[1,0]],
   own:[[0,0],[0,0],[1,0],[1,1],null],ownOther:[[0,0],[0,0],[1,0],[-1,0],null]};
  for(const [k,[c,sp,dir,gp,w]] of Object.entries(sh)){clear();const S={type:'shield',side:'D',alive:true,x:cx+sp[0],y:cy+sp[1],dir},g={type:'cam',side:'D',alive:true,x:cx+gp[0],y:cy+gp[1],wall:w};
   if(w)cell(g.x+w[0],g.y+w[1]).t='hard';G.gadgets=[S,g];G._wv++;await throwGadget(D,'nitro',cx+c[0],cy+c[1]);out.shield[k]=[g.alive,S.alive];}
  // impact grenade thrown from the shield's front, then from behind
  for(const [k,x] of [['impFront',cx-2],['impBack',cx+3]]){clear();Object.assign(D,{x,y:cy});const S={type:'shield',side:'A',alive:true,x:cx+1,y:cy,dir:[-1,0]},g={type:'jammer',side:'A',alive:true,x:cx+1,y:cy};G.gadgets=[S,g];await throwGadget(D,'impact',cx+1,cy);out.shield[k]=[g.alive,S.alive];}
  return out;});
 console.log(JSON.stringify(o));
 for(const a of ['c4','clay','launcher','fuze'])for(const [k,v] of Object.entries(o.kinds[a]))if(!(a==='fuze'&&k==='claw'))assert.equal(v,false,a+' '+k);
 for(const [k,v] of Object.entries(o.kinds.frag))assert.equal(v,['banshee','eye','shield'].includes(k),'frag '+k);
 for(const a of ['fire','goyo'])for(const [k,v] of Object.entries(o.kinds[a]))assert.equal(v,k!=='airjab',a+' '+k);
 assert.deepEqual(o.shield,{front:[true,false],back:[false,false],diag:[true,false],side:[false,false],own:[true,false],ownOther:[false,false],impFront:[true,false],impBack:[false,false],ash:[false,false],ashCover:[true,false],thermite:[false,false],thermiteCover:[true,false]});
 assert.deepEqual(errs,[]);console.log('PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
