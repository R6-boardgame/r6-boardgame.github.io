// v446: the four cosmetic dice are real 3D dice (img/cos447/dd_<set>.glb): six face panels, plus the silver frame on Frozen Front.
// python3 -m http.server 8016 & node tests/cosmetics-dice3d-v446.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof cosDD446==='function'&&typeof R3==='object'&&R3&&R3.renderer,null,{timeout:90000});
 const r=await page.evaluate(async()=>{const out={};
  for(const id of ['d_relic','d_polar','d_sector','d_jade']){const set=COSDS443[id].set,D=await cosDD446(set);
   const mats=cosDie431(dieMats('O'),id,'O'),plain=dieMats('O'),m=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),mats),g0=m.geometry;
   cosDress446(m,mats);const dressed=m.geometry!==g0&&m.children.length===1;m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox;
   m.material=plain;cosDress446(m,plain);
   out[id]={ok:!!D,groups:D&&D.geo.groups.map(g=>g.materialIndex).join(''),parts:D&&D.deco.children.length,cell:!!(D&&D.geo.attributes.cell452),set:mats.set446,dressed,size:+(bb.max.x-bb.min.x).toFixed(2),back:m.geometry===g0&&m.children.length===0};}
  return out;});
 console.log(JSON.stringify({r,errors}));
 for(const [id,x] of Object.entries(r)){assert(x.ok,id+' model loads');assert.equal(x.groups,'012345');assert(x.cell);if(id==='d_polar')assert(x.parts>0);assert(x.dressed,id+' die takes the shape');assert(x.size>.7&&x.size<=.92,id+' size');assert(x.back,id+' shape comes off');}
 assert.deepEqual(errors,[]);console.log('PASS: cosmetics dice 3D v446');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
