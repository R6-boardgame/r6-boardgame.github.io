// v467: Aruni picks two doors/windows during setup; only those get laser gates, each fires once.
// python3 -m http.server 8016 & node tests/aruni-gates-v467.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),page=await browser.newPage({viewport:{width:1400,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto(process.env.R6_TEST_URL||'http://127.0.0.1:8016/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof gateAt467==='function'&&typeof mkBoard==='function',null,{timeout:90000});
const r=await page.evaluate(async()=>{CINE.on=false;document.querySelectorAll('#boot,#loading,#login,.mapintro,#lgate,#tuOverlay').forEach(e=>e.remove());
  const out={};mkBoard('bank','bomb','D');G.phase='setup';G.gadgets=[];const ar=mkUnit('aruni','D',0);G.units=[ar];out.ch0=ar.ch;out.before=gateOpenings246().length;
  const L=GT.aruni(ar,true);out.spots=L.length;out.allOpen=L.every(([x,y])=>['door','window'].includes(cell(x,y).kind));
  out.setup=setupGadget('aruni');
  // AI picks next to the objective rooms
  const rs=new Set();allCells().forEach(([x,y])=>{if(objRoom(x,y))rs.add(y*G.W+x);});
  const t1=SAI.aruni(ar,[],rs);G.ai=true;await useGadget(ar,...t1);
  const dbl=L.find(([x,y])=>cell(x,y).pair&&!gateAt467(x,y)&&pairSpan(x,y,cell(x,y))===0);const t2=dbl||L.find(([x,y])=>!gateAt467(x,y));await useGadget(ar,...t2);G.ai=false;
  out.ch1=ar.ch;out.gates=gateOpenings246().length;out.dblAnchored=dbl?!!gateAt467(...cell(...dbl).pair):null;out.spotsAfter=GT.aruni(ar,true).length;out.castleBlocked=GT.castle(ar,true).every(([x,y])=>!gateAt467(x,y));
  // play: an attacker walks onto the first gate
  G.phase='play';const g=G.gadgets.find(g=>g.type==='gate'&&g.alive);const c=cell(g.x,g.y);if(c.t==='bar'){c.t='floor';c.wasBar=true;}
  const from=adj4(g.x,g.y).find(([a,b])=>!blocks(cell(a,b)));const atk=mkUnit('sledge','A',0);atk.x=from[0];atk.y=from[1];G.units.push(atk);const hp=atk.hp;
  const ok=await stepHooks(atk,g.x,g.y,from[0],from[1]);out.stunned=!!(atk.stun||atk.stunned||atk.st||atk.stunRd||JSON.stringify(atk).includes('stun'));out.gateSpent=!g.alive;out.left=gateOpenings246().length;
  // walking on through the same opening does nothing more
  out.again=!!gateAt467(g.x,g.y);
  // a door with no gate does nothing
  const plain=allCells().find(([x,y])=>{const q=cell(x,y);return q.kind==='door'&&!blocks(q)&&!gateAt467(x,y);});
  if(plain){const a2=mkUnit('ash','A',1);const f=adj4(...plain).find(([a,b])=>!blocks(cell(a,b)));a2.x=f[0];a2.y=f[1];G.units.push(a2);const h2=a2.hp;await stepHooks(a2,...plain,...f);out.plainHurt=a2.hp<h2;}
  return out;});
console.log(JSON.stringify(r));
assert.equal(r.before,0);assert.equal(r.ch0,2);assert(r.setup);assert(r.spots>4);assert(r.allOpen);assert.equal(r.ch1,0);assert.equal(r.gates,2);assert(r.spotsAfter<r.spots);assert(r.castleBlocked);
if(r.dblAnchored!==null)assert(r.dblAnchored);assert(r.gateSpent);assert.equal(r.left,1);assert.equal(r.again,false);assert.equal(r.plainHurt??false,false);
assert.deepEqual(errors,[]);console.log('PASS: v467 Aruni gates placed at setup on chosen openings only, one charge each, fire once');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
