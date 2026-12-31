// v464: Glaz's thermal scope (passive) — smoke never blocks his sight. He sees and can shoot an enemy behind or inside smoke; other operators still can't.
// python3 -m http.server 8016 & node tests/glaz-smoke-v464.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.R6_CHROME,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/?mini=0',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof shootables==='function'&&typeof mkBoard==='function'&&typeof thermSmk==='function'&&window.THREE&&typeof R3!=='undefined'&&R3,null,{timeout:60000});
  await p.addStyleTag({content:'#boot,#loading,#login,.mapintro,#lgate,#tuOverlay{display:none!important}'});
  const r=await p.evaluate(()=>{CINE.on=false;TU=null;mkBoard('bank','bomb','A');G.player='A';G.phase='play';G.round=2;G.gadgets=[];G.ai=true;
   G.units=[mkUnit('glaz','A',0),mkUnit('sledge','A',1),mkUnit('smoke','D',0)];
   const [g,s,e]=G.units;const fl=(x,y)=>cell(x,y)&&['floor','out'].includes(cell(x,y).t);let spot=null;
   outer:for(let y=1;y<G.H-3;y++)for(let x=1;x<G.W-7;x++){if(![0,1,2,3,4,5,6].every(i=>fl(x+i,y))||![0,1,2,3,4,5,6].every(i=>fl(x+i,y+1)))continue;
     g.x=x;g.y=y;s.x=x;s.y=y+1;e.x=x+6;e.y=y;g.fd=[1,0];s.fd=[1,0];e.fd=[-1,0];if(inSight(g,e)&&inSight(s,{x:x+6,y:y+1})){spot=[x,y];break outer;}}
   if(!spot)return 'no spot';
   for(const u of G.units)u.hidden=false;
   const [x,y]=spot,out={};
   // smoke between the shooters and the enemy
   G.gadgets=[{type:'smk',x:x+3,y:y,side:'D',alive:true,life:9}];G._shc=null;
   e.y=y;out.behindGlaz=inSight(g,e);out.behindSeen=seenBy('A',e);out.behindShoot=shootables(g).some(o=>o.t===e);
   e.y=y+1;out.behindSledge=inSight(s,e);out.behindSledgeShoot=shootables(s).some(o=>o.t===e);
   // enemy standing inside the smoke
   e.x=x+3;e.y=y;out.insideGlaz=inSight(g,e)&&seenBy('A',e)&&shootables(g).some(o=>o.t===e);
   g.alive=false;out.insideNoGlaz=seenBy('A',e);g.alive=true;
   // Glaz himself standing in smoke still sees out
   G.gadgets=[{type:'smk',x:x,y:y,side:'D',alive:true,life:9}];e.x=x+6;e.y=y;out.glazInSmoke=inSight(g,e);out.rays=visRays(g).pts.some(([px])=>px>x+3);
   render();
   return out;});
  console.log(r);
  assert.equal(typeof r,'object',r);
  assert.equal(r.behindGlaz,true);assert.equal(r.behindSeen,true);assert.equal(r.behindShoot,true);
  assert.equal(r.behindSledge,false);assert.equal(r.behindSledgeShoot,false);
  assert.equal(r.insideGlaz,true);assert.equal(r.insideNoGlaz,false);
  assert.equal(r.glazInSmoke,true);assert.equal(r.rays,true);
  assert.deepEqual(errors,[]);
  console.log('PASS: Glaz sees and shoots through smoke; others do not');
 }finally{await b.close();}
})();
