// User's red-line layout: three destructible sides, crossed-out front wall and floor removed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const s=fs.readFileSync('index.html','utf8'),old=cp.execFileSync('git',['show','0e9ab20:index.html'],{encoding:'utf8',maxBuffer:25e6});
const f=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a))),mapsOf=t=>vm.runInNewContext(t.slice(t.indexOf('const MAPS='),t.indexOf('// operator profiles in the style'))+';MAPS');
const maps=mapsOf(s),baseline=mapsOf(old),ctx=vm.createContext({});
vm.runInContext(f('const OBSTK=','function parseMap(')+f('function parseMap(', '// v99: a new pair')+f('function linkDoors(', '// gadgets scripted')+f('function arcCells(', '\n')+'\nfunction assignMats(){};function randSites(){};let G,R3=null;'+f('const cell=','const within=')+f('function reach(u)','function pathFrom(')+f('function destroyCell(', 'function shootables(')+`\nfunction bansheeCost(){return 0}function shieldAt(){return null}function vaultAt(){return false}function sees(){return new Set()}function prismaAt(){return null}function wallBlast3D(){};`,ctx);
const changes=[];for(const [k,m] of Object.entries(maps)){
 assert.equal(JSON.stringify(m.props),JSON.stringify(baseline[k].props),`${k}: all furniture preserved`);
 for(let y=0;y<m.rows.length;y++)for(let x=0;x<m.rows[y].length;x++)if(m.rows[y][x]!==baseline[k].rows[y][x])changes.push([k,x,y,m.rows[y][x]]);
}
assert.equal(changes.length,7);assert(changes.every(([k,x,y])=>k==='clubhouse'&&x>=3&&x<=5&&y>=20&&y<=22));
assert.deepEqual(Array.from(maps.clubhouse.rows.slice(20,23),r=>r.slice(3,6)),['===','~~=','===']);assert.equal(maps.clubhouse.rows[13][15],'.','previous P14 passage stays open');
ctx.m=maps.clubhouse;vm.runInContext("G={grid:parseMap(m,false),W:m.rows[0].length,H:m.rows.length,units:[],gadgets:[],over:true,phase:'play'}",ctx);
assert(vm.runInContext("[[3,20],[4,20],[5,20],[5,21],[3,22],[4,22],[5,22]].every(([x,y])=>cell(x,y).t==='soft')",ctx),'all three drawn sides are soft walls');
assert(vm.runInContext("[3,4].every(x=>cell(x,21).t==='out'&&!cell(x,21).indoor&&!cell(x,21).obst)",ctx),'crossed-out front and centre are outdoors');
assert(vm.runInContext('reach({x:2,y:21,mp:2,side:"A"}).has(21*G.W+4)',ctx),'walk from outside into recess');
assert(!vm.runInContext('reach({x:4,y:21,mp:1,side:"A"}).has(21*G.W+5)',ctx),'back wall blocks before breach');
assert(!vm.runInContext('reach({x:4,y:21,mp:1,side:"A"}).has(20*G.W+4)',ctx),'north wall blocks before breach');
vm.runInContext('destroyCell(5,21,true)',ctx);assert.equal(vm.runInContext('cell(5,21).t',ctx),'floor');assert(vm.runInContext('reach({x:4,y:21,mp:3,side:"A"}).has(21*G.W+6)',ctx),'actual breach opens recess into interior');
assert(vm.runInContext('reach({x:16,y:13,mp:2,side:"A"}).has(14*G.W+15)',ctx),'corner route still usable');
assert(!s.includes('wallJoins305'));assert(!s.includes('wallJoin305'));
let compiled=0;for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){if(/type\s*=\s*["'](?:text\/plain|application\/json)/.test(m[1])||!m[2].trim())continue;new vm.Script(m[2]);compiled++;}
console.log('PASS',JSON.stringify({changes,wallShape:['===','~~=','==='],softWallCells:7,outdoorRecessCells:2,outsideAccess:true,breachIntoInterior:true,previousCornerPassage:'preserved',allFurniture:'preserved',inlineScriptsCompiled:compiled}));
