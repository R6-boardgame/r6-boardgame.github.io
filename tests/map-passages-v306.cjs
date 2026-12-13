// Offline checks of actual parser, movement reach and destruction. Run from repo root.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const s=fs.readFileSync('index.html','utf8'),old=cp.execFileSync('git',['show','1452039:index.html'],{encoding:'utf8',maxBuffer:25e6});
const f=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a))),mapsOf=t=>vm.runInNewContext(t.slice(t.indexOf('const MAPS='),t.indexOf('// operator profiles in the style'))+';MAPS');
const maps=mapsOf(s),baseline=mapsOf(old),ctx=vm.createContext({});
vm.runInContext(f('const OBSTK=','function parseMap(')+f('function parseMap(', '// v99: a new pair')+f('function linkDoors(', '// gadgets scripted')+f('function arcCells(', '\n')+'\nfunction assignMats(){};function randSites(){};let G,R3=null;'+f('const cell=','const within=')+f('function reach(u)','function pathFrom(')+f('function pathFrom(', 'const siteGoal=')+f('function destroyCell(', 'function shootables(')+`\nfunction bansheeCost(){return 0}function shieldAt(){return null}function vaultAt(){return false}function sees(){return new Set()}function prismaAt(){return null}function wallBlast3D(){};`,ctx);
let changes=[];for(const [k,m] of Object.entries(maps)){
 assert.equal(JSON.stringify(m.props),JSON.stringify(baseline[k].props),`${k}: all furniture preserved`);
 for(let y=0;y<m.rows.length;y++)for(let x=0;x<m.rows[y].length;x++)if(m.rows[y][x]!==baseline[k].rows[y][x])changes.push([k,x,y,m.rows[y][x]]);
}
assert.equal(changes.length,10);assert(changes.every(([k,x,y,t])=>k==='clubhouse'&&((x>=3&&x<=5&&y>=20&&y<=22&&t===(x===3?'=':'.'))||(x===15&&y===13&&t==='.'))));
ctx.m=maps.clubhouse;vm.runInContext("G={grid:parseMap(m,false),W:m.rows[0].length,H:m.rows.length,units:[],gadgets:[],over:true,phase:'play'}",ctx);
const result=JSON.parse(vm.runInContext(`JSON.stringify((()=>{
 const u={x:5,y:19,mp:7,side:'A'},r=reach(u);const corridor=[];
 for(let y=20;y<=22;y++)for(let x=4;x<=5;x++){const q=r.get(y*G.W+x);corridor.push({x,y,t:cell(x,y).t,reachable:!!q,canStop:!!q&&!q.pass,obstacle:!!cell(x,y).obst});}
 const v={x:16,y:13,mp:2,side:'A'},corner=reach(v),p=pathFrom(corner,15,14);
 return {corridor,cornerPath:p,cornerCost:corner.get(14*G.W+15)?.d,wallBefore:cell(3,21).t,wallBlocked:!reach({x:4,y:21,mp:1,side:'A'}).has(21*G.W+3)};
})())`,ctx));
assert(result.corridor.every(c=>c.t==='floor'&&c.reachable&&c.canStop&&!c.obstacle));assert.deepEqual(result.cornerPath,[[15,13],[15,14]]);assert.equal(result.cornerCost,2);assert.equal(result.wallBefore,'soft');assert(result.wallBlocked);
vm.runInContext('destroyCell(3,21,true)',ctx);assert.equal(vm.runInContext('cell(3,21).t',ctx),'floor');assert(vm.runInContext('reach({x:4,y:21,mp:3,side:"A"}).has(21*G.W+2)',ctx),'breached wall leads outside');
assert(!s.includes('wallJoins305'));assert(!s.includes('wallJoin305'));assert(!s.includes('drawWallJoins305'));
let compiled=0;for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){if(/type\s*=\s*["'](?:text\/plain|application\/json)/.test(m[1])||!m[2].trim())continue;new vm.Script(m[2]);compiled++;}
console.log('PASS',JSON.stringify({changes,allOtherMapsAndFurniture:'preserved',cornerPath:result.cornerPath,interiorFloorCells:result.corridor.length,outerWall:'soft; actual destroyCell opens passage',fillers:'removed',inlineScriptsCompiled:compiled}));
