// v411: route check with the game's own movement rules (reach), on top of the layout check in map-routes-v402.
// Every map, every mission, 12 random site rolls each (bombs included), barricades opened:
//  - every floor and outdoor square is reachable from the attacker spawns;
//  - the square straight through each door and window, on both sides, has no furniture at all (not even something to climb on),
//    so walking through never costs an extra step or lands on a table;
//  - with 3 movement points (escorting the hostage) a unit standing at a door or window gets through to the other side.
// Run: python3 -m http.server 8016 & node tests/map-routes-v411.cjs
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const b=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});try{
const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('index.html',base).href);await p.waitForFunction(()=>typeof mkBoard==='function'&&typeof reach==='function'&&typeof MAPS==='object',null,{timeout:60000});
const out=await p.evaluate(()=>{const res={};
 for(const k of Object.keys(MAPS))for(const mis of ['bomb','hostage','secure'])for(let it=0;it<12;it++){mkBoard(k,mis,'A');
  const W=G.W,H=G.H,probs=res[k+'/'+mis]||(res[k+'/'+mis]=[]);const add=s=>{if(!probs.includes(s)&&probs.length<20)probs.push(s);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cell(x,y);if(c.t==='bar')c.t='floor';}
  G.units=[];
  const all=new Map();for(const [sx,sy] of G.map.spawns.flatMap(z=>z.cells))for(const [kk,v] of reach({id:'t',side:'A',op:'x',x:sx,y:sy,mp:999,alive:true}))all.set(kk,v);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cell(x,y);if((c.t==='floor'||c.t==='out')&&!c.tall&&!c.bomb&&!all.has(y*W+x))add('unreachable '+x+','+y);}
  const fr=(a,b2)=>{const d=cell(a,b2);return !!d&&!d.tall&&(d.t==='floor'||d.t==='out');};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cell(x,y);if(c.kind!=='door'&&c.kind!=='window')continue;
   const sides=(fr(x-1,y)||fr(x+1,y))&&!(fr(x,y-1)&&fr(x,y+1))?[[x-1,y],[x+1,y]]:[[x,y-1],[x,y+1]];
   for(const [a,b2] of sides){const d=cell(a,b2);if(!d||d.t==='hard')continue;if(!fr(a,b2)||d.obst||d.kind)add(`${c.kind} ${x},${y}: square ${a},${b2} is blocked`+(d&&d.obst?' by furniture':''));}
   if(it)continue;
   for(let i=0;i<2;i++){const [sx,sy]=sides[i],[tx,ty]=sides[1-i];if(!fr(sx,sy)||!fr(tx,ty))continue;
    const m=reach({id:'t',side:'A',op:'x',x:sx,y:sy,mp:3,alive:true});
    const ok=[...m].some(([kk,v])=>{const a=kk%W,b2=(kk/W)|0;return !v.pass&&v.p>=0&&Math.max(Math.abs(a-tx),Math.abs(b2-ty))<=1&&Math.sign(a-x)===Math.sign(tx-x)&&Math.sign(b2-y)===Math.sign(ty-y);});
    if(!ok)add(`3 steps cannot get through ${c.kind} ${x},${y} from ${sx},${sy}`);}}
 }return res;});
for(const [k,v] of Object.entries(out))v.forEach(s=>console.log(k+': '+s));
assert.deepEqual(Object.fromEntries(Object.entries(out).filter(([,v])=>v.length)),{});
assert.deepEqual(errs,[]);console.log('ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
