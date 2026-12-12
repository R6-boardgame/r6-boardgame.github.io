// Offline regression: actual map parser and wall-join planner, no account/browser needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const s=fs.readFileSync('index.html','utf8'),baseline=cp.execFileSync('git',['show','HEAD:index.html'],{encoding:'utf8',maxBuffer:25e6});
const f=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a))),mapsOf=t=>vm.runInNewContext(t.slice(t.indexOf('const MAPS='),t.indexOf('// operator profiles in the style'))+';MAPS');
const maps=mapsOf(s),old=mapsOf(baseline),ctx=vm.createContext({});
vm.runInContext(f('const OBSTK=','function parseMap(')+f('function parseMap(', '// v99: a new pair')+f('function linkDoors(', '// gadgets scripted')+f('function arcCells(', '\n')+'\nfunction assignMats(){};function randSites(){};let G;const cell=(x,y)=>G.grid[y]?.[x];'+f('function wallJoins305()', 'function armRects('),ctx);
let compiled=0;for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){if(/type\s*=\s*["'](?:text\/plain|application\/json)/.test(m[1])||!m[2].trim())continue;new vm.Script(m[2]);compiled++;}
let count={};for(const [k,m] of Object.entries(maps)){
 assert.equal(JSON.stringify(m.rows),JSON.stringify(old[k].rows),`${k}: grid and doors unchanged`);
 const keep=old[k].props.filter(p=>!(k==='consulate'&&p[0]==='pillar'&&p[1]===15.25&&p[2]===6.2));assert.equal(JSON.stringify(m.props),JSON.stringify(keep),`${k}: all other props retained`);
 ctx.m=m;vm.runInContext('G={grid:parseMap(m,false),W:m.rows[0].length,H:m.rows.length}',ctx);let joins=JSON.parse(vm.runInContext('JSON.stringify(wallJoins305())',ctx));count[k]={blocks:joins.filter(j=>j.kind==='block').length,cornerHalves:joins.filter(j=>j.kind==='corner').length};
 if(k==='consulate')assert(vm.runInContext('!cell(15,6).tall&&!cell(15,6).obst',ctx),'door O7 now exits to clear P7');
 if(k==='clubhouse'){
  assert.deepEqual(count[k],{blocks:4,cornerHalves:2});assert(joins.filter(j=>j.kind==='corner').every(j=>j.type==='soft'));
  vm.runInContext("G.grid[13][15].t='reinf'",ctx);assert.equal(vm.runInContext("wallJoins305().filter(j=>j.kind==='corner').length",ctx),2,'reinforced/soft corner still joined');
  vm.runInContext("G.grid[13][15].t='floor'",ctx);assert.equal(vm.runInContext("wallJoins305().filter(j=>j.kind==='corner').length",ctx),0,'destroyed soft wall leaves no floating bridge');
  vm.runInContext("G.grid[13][15].t='soft';G.grid[13][15].hole=true",ctx);assert.equal(vm.runInContext("wallJoins305().filter(j=>j.kind==='corner').length",ctx),0,'shot-through wall not sealed');
  vm.runInContext("delete G.grid[13][15].hole;G.grid[13][15].mirror={}",ctx);assert.equal(vm.runInContext("wallJoins305().filter(j=>j.kind==='corner').length",ctx),0,'mirror host not sealed');
  vm.runInContext('G={grid:parseMap(m,false),W:m.rows[0].length,H:m.rows.length}',ctx);
  // Real 2D drawing function must consume the same plan as WebGL.
  vm.runInContext("var S=20,TEX={brick:'hard',plaster:'soft',steel:'steel'},paint=0;var ctx={save(){},restore(){},translate(){},rotate(){},fillRect(){paint++}};drawWallJoins305()",ctx);assert.equal(vm.runInContext('paint',ctx),6);
 }else assert.deepEqual(count[k],{blocks:0,cornerHalves:0});
}
assert(s.includes('o.rotation.y=j.r;o.userData.wallJoin305=j.kind;'));
assert(s.includes('if(o.isMesh&&o.userData.wallJoin305)'));
console.log('PASS',JSON.stringify({maps:count,inlineScriptsCompiled:compiled,otherFurniture:'unchanged',gridAndMovementRules:'unchanged',pillarDoor:'clear',destructionAndHoles:'no floating joins'}));
