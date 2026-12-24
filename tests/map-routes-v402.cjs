// v402: no route on any map gets stuck. Every door and window needs a free square on both sides that a unit can stop on,
// every floor square is reachable from the spawns, and the outdoor lane round each building is at least two squares wide
// (2x2 blocks of open ground, no props) with every spawn on it.
// Run: python3 -m http.server 8016 & node tests/map-routes-v402.cjs  (R6_THREE_DIR=<unpacked three@0.147.0>)
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const b=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});try{const ctx=await b.newContext({viewport:{width:1400,height:900}});
if(process.env.R6_THREE_DIR)await ctx.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:process.env.R6_THREE_DIR+new URL(r.request().url()).pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'}));
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('index.html',base).href);await p.waitForFunction(()=>typeof mkBoard==='function'&&typeof MAPS==='object',null,{timeout:60000});
const out=await p.evaluate(()=>{const res={};
 for(const k of Object.keys(MAPS)){mkBoard(k,'bomb','A');const W=G.W,H=G.H;
  const ch=(x,y)=>{const c=cell(x,y);if(c.t==='hard')return '#';if(c.t==='soft'||c.t==='reinf')return '=';if(c.t==='bar')return c.kind==='door'?'D':'W';
   if(c.tall)return 'T';if(c.obst)return c.stand?'o':'x';if(c.kind==='door')return 'd';if(c.kind==='window')return 'w';return c.t==='out'?' ':'.';};
  const free=(x,y)=>{const c=cell(x,y);return c&&!c.tall&&(c.t==='floor'||c.t==='out'||c.t==='bar');};// bars treated as opened
  const stop=(x,y)=>{const c=cell(x,y);return free(x,y)&&c.t!=='bar'&&!(c.obst&&!c.stand);};
  // reachability from spawns, 8-way with corner rule (bars open)
  const mb=(x,y)=>!free(x,y);const seen=new Set(),q=[];
  for(const z of G.map.spawns||[])for(const [x,y] of z.cells){seen.add(y*W+x);q.push([x,y]);}
  while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;
    if(dx&&dy&&(mb(x+dx,y)||mb(x,y+dy)))continue;if(!free(nx,ny)||seen.has(ny*W+nx))continue;seen.add(ny*W+nx);q.push([nx,ny]);}}
  const rows=[];const probs=[];
  for(let y=0;y<H;y++){let s='';for(let x=0;x<W;x++){let c=ch(x,y);if(free(x,y)&&!seen.has(y*W+x)&&c!=='#'){c='!';probs.push('unreachable '+x+','+y);}s+=c;}rows.push(s);}
  // every door/window: both orthogonal sides must be free AND stoppable
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cell(x,y);const op=c.t==='bar'||((c.kind==='door'||c.kind==='window')&&c.t==='floor');if(!op)continue;
    const ax=(free(x-1,y)||free(x+1,y))&&!(free(x,y-1)&&free(x,y+1))?[[x-1,y],[x+1,y]]:[[x,y-1],[x,y+1]];
    for(const [a,bq] of ax){if(!stop(a,bq))probs.push(`${c.kind} ${x},${y} side ${a},${bq}=${ch(a,bq)}`);}}

  // perimeter: outdoor cells free of any prop footprint; two people side by side need 2x2 free blocks all the way round the building
  const fp=new Set();const m=G.map;for(const p of m.props||[]){const [k,px,py,w,h]=p;if(k==='rug'||k==='arc'||k==='postarc'||k==='cstairs'||k==='stair')continue;const cx=px+w/2,cy=py+h/2;
    for(let y=Math.floor(cy-h/2);y<=Math.floor(cy+h/2);y++)for(let x=Math.floor(cx-w/2);x<=Math.floor(cx+w/2);x++)if(Math.abs(x+.5-cx)<=w/2+.2&&Math.abs(y+.5-cy)<=h/2+.2)fp.add(y*W+x);}
  const of=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&cell(x,y).t==='out'&&!cell(x,y).obst&&!fp.has(y*W+x);
  const C=new Set();for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++)if(of(x,y)&&of(x+1,y)&&of(x,y+1)&&of(x+1,y+1))[[x,y],[x+1,y],[x,y+1],[x+1,y+1]].forEach(([a,b])=>C.add(b*W+a));
  // flood from the building through cells not covered by C; reaching the edge means the ring is broken there
  const vis=new Set(),fq=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cell(x,y).t!=='out'){vis.add(y*W+x);fq.push([x,y]);}
  const leak=[];while(fq.length){const [x,y]=fq.shift();for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(nx<0||ny<0||nx>=W||ny>=H){leak.push(x+','+y);continue;}const k=ny*W+nx;if(vis.has(k)||C.has(k))continue;vis.add(k);fq.push([nx,ny]);}}
  if(leak.length)probs.push('RING BROKEN near '+[...new Set(leak)].slice(0,12).join(' '));
  for(const z of m.spawns||[])if(!z.cells.some(([x,y])=>C.has(y*W+x)))probs.push('spawn '+z.name+' not on a 2-wide path');
  rows.forEach((r,y)=>{rows[y]=[...r].map((c,x)=>c===' '&&fp.has(y*W+x)?'p':c).join('');});
  res[k]={rows,probs};}
 return res;});
for(const [k,v] of Object.entries(out)){if(v.probs.length){console.log('=== '+k);v.rows.forEach((r,i)=>console.log(String(i).padStart(3)+' '+r));}v.probs.forEach(s=>console.log(k+': '+s));}
assert.deepEqual(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.probs])),Object.fromEntries(Object.keys(out).map(k=>[k,[]])));
assert.deepEqual(errs,[]);console.log('ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
