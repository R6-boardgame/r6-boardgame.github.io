// v411: one name per skill and per gadget on every screen, and the help text matches the game. Isolated guest browser.
// python3 -m http.server 8016 & node tests/ui-sync-v411.cjs
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{for(const v of ['phone','desktop']){if(process.env.R6_VIEW&&process.env.R6_VIEW!==v)continue;
 const ctx=await browser.newContext(v==='phone'?{userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof step388==='function'&&!!R3&&SKT.on.size>0,null,{timeout:60000});
 // every operator's skill name is the same in the card table, the game data and the csv-driven name helper
 const bad=await g.evaluate(()=>Object.keys(OPC).filter(id=>!id.startsWith('recruit')).filter(id=>{const r=skGet(id);return r&&r.g&&(skName(id)!==r.g||OPC[id].zh.g!==r.g);}));
 assert.deepEqual(bad,[]);
 assert.deepEqual(await g.evaluate(()=>[skName('ash'),skName('sledge'),skName('iq'),skName('kapkan')]),['破牆彈','破門大錘','電子脈衝掃描','入口引爆裝置']);
 // retired words are gone from what players read (the translated rule book keeps its own terms)
 const left=await g.evaluate(()=>{const txt=[document.getElementById('manual').innerText,DQTIP.join(),TU_GAME.map(s=>s.d).join(),JSON.stringify(GNAME),JSON.stringify(DESK_GEAR247)].join('\n');return ['監視器','鐵牆','闊劍','防彈盾','機動護盾','按左下的'].filter(w=>txt.includes(w));});
 assert.deepEqual(left,[]);
 // desktop squad list shows the in-game skill names
 await g.evaluate(()=>{CINE.on=false;document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338').forEach(e=>e.remove());
  mkBoard('bank','bomb','A');addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
  G.sel=G.units.find(u=>u.side==='A');G.mode='move';SCREEN='game';R3.hq=false;render();R3.intro=null;$('#go').click();setTimeout(()=>$('#go').click(),300);});
 await g.waitForFunction(()=>G.phase==='play',null,{timeout:30000});await g.waitForTimeout(600);
 if(v==='desktop'){const sq=await g.evaluate(()=>$('#deskSquad247').innerText);for(const n of ['破牆彈','破門大錘','電子脈衝掃描'])assert(sq.includes(n),n+' in squad');for(const n of ['破門彈','戰術破門錘','幽靈偵測器'])assert(!sq.includes(n),n+' left in squad');}
 // drone hint names the right control for the device
 await g.evaluate(async()=>{const u=G.units.find(u=>u.op==='iq');G.sel=u;G.mode='move';render();setMode('drone');const t=curTargets();await onCell(...t[0]);});await g.waitForTimeout(800);
 const hint=await g.evaluate(()=>document.getElementById('panel').innerText+(document.getElementById('actsR')?.innerText||''));
 assert(hint.includes(v==='desktop'?'按 Z 結束移動並掃描':'按左下「掃描」停下'),hint);
 // English: the new help text is translated
 const miss=await g.evaluate(async()=>{I18MISS.clear();setLang('en');document.getElementById('manual').hidden=false;await new Promise(r=>setTimeout(r,400));const m=[...I18MISS].filter(k=>/部署分三步|門窗路障|破洞|移動點和行動點|監視中|可部署盾牌/.test(k));setLang('zh');document.getElementById('manual').hidden=true;return m;});
 assert.deepEqual(miss,[]);
 assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',v);}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
