// v463: after a shooter takes down an operator, the victim's team keeps seeing the shooter until the shooter moves.
// python3 -m http.server 8016 & node tests/shooter-exposed-v463.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/?mini=0',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof shootUnit==='function'&&typeof mkBoard==='function'&&window.THREE&&typeof R3!=='undefined'&&R3,null,{timeout:60000});
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
  const r=await p.evaluate(async()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','D');G.player='D';G.phase='play';G.round=2;G.gadgets=[];G.ai=true;
   G.units=[mkUnit('sledge','A',0),mkUnit('smoke','D',0),mkUnit('lesion','D',1)];
   const [a,v,m]=G.units;let spot=null;
   // find an open line: shooter and victim face each other, mate far away facing away
   outer:for(let y=1;y<G.H-1;y++)for(let x=1;x<G.W-4;x++){a.x=x;a.y=y;v.x=x+3;v.y=y;if(cell(x,y).t!=='floor'&&cell(x,y).t!=='out')continue;if(!cell(x+3,y)||!['floor','out'].includes(cell(x+3,y).t))continue;a.fd=[1,0];v.fd=[-1,0];if(inSight(a,v)&&!thruWall(a,v)&&inSight(v,a)){spot=[x,y];break outer;}}
   if(!spot)return 'no spot';
   m.x=a.x;m.y=a.y;let ok=false;
   for(let y=0;y<G.H&&!ok;y++)for(let x=0;x<G.W&&!ok;x++){if(!['floor','out'].includes(cell(x,y).t)||Math.abs(x-a.x)+Math.abs(y-a.y)<6)continue;m.x=x;m.y=y;m.fd=[Math.sign(x-a.x)||1,Math.sign(y-a.y)||1];if(!inSight(m,a))ok=true;}
   if(!ok)return 'no mate spot';
   for(const u of G.units)u.hidden=false;v.hp=1;a.pd=['YYYY','YYYY','YYYY','YYYY'];a.w='rf';
   const seenBefore=seenBy('D',a);
   await shootUnit(a,v,false);
   const dead=!v.alive,seenAfter=seenBy('D',a),inVis=sees('D').has(a.id);
   const st=[a.x+(cell(a.x,a.y-1)&&['floor','out'].includes(cell(a.x,a.y-1).t)?0:0),a.y];
   a.fd=[0,1];const turned=seenBy('D',a);
   // step away
   const nb=[[0,1],[0,-1],[-1,0],[1,0]].map(([dx,dy])=>[a.x+dx,a.y+dy]).find(([x,y])=>cell(x,y)&&['floor','out'].includes(cell(x,y).t)&&!G.units.some(u=>u.alive&&u.x===x&&u.y===y));
   a.x=nb[0];a.y=nb[1];
   const seenMoved=seenBy('D',a)&&!inSight(m,a);
   return {seenBefore,dead,seenAfter,inVis,turned,seenMoved};});
  console.log(r);
  assert.equal(typeof r,'object',r);
  assert.equal(r.seenBefore,true);assert.equal(r.dead,true);assert.equal(r.seenAfter,true);assert.equal(r.inVis,true);assert.equal(r.turned,true);assert.equal(r.seenMoved,false);
  assert.deepEqual(errors,[]);
  console.log('PASS: shooter stays located after a kill until moving');
 }finally{await b.close();}
})();
