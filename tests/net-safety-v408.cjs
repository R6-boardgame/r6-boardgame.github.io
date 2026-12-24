// v408: data from other players (MQTT broker / WebRTC) is cleaned before use, so a crafted name or log line cannot run script.
// three.js loads from this site (vendor/three-0.147.0), not a CDN. Isolated guest browser; nothing is sent to the network.
const {chromium}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{const ctx=await browser.newContext({viewport:{width:1400,height:900}}),cdn=[];
 ctx.on('request',r=>{if(/cdn\.jsdelivr\.net/.test(r.url()))cdn.push(r.url());});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google|jsdelivr/,r=>r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof render==='function'&&!!window.THREE&&!!THREE.OrbitControls&&!!THREE.GLTFLoader&&!!THREE.EffectComposer,null,{timeout:60000});
 assert.equal(cdn.length,0,'no CDN requests: '+cdn.join());
 const r=await page.evaluate(()=>{window.__x=0;const C=window.r6Clean408;
  const evil={nm:'<img src=x onerror="__x=1">Ash',by:"a\"' onmouseover=__x=1",k:5,photo:'https://lh3.googleusercontent.com/a/abc=s96-c',
   state:JSON.stringify({units:[{id:1,nmz:'<svg onload=__x=1>'}],log:[{msg:'<b class="a">Ash</b> 擊中 <img src=x onerror=__x=1><script>__x=1</script><i style="x">ok</i>',k:'ka" onclick="__x=1'}]}),
   ['<x>']:1,__proto__:{polluted:1}};
  const o=C(JSON.parse(JSON.stringify(evil))),st=JSON.parse(o.state);
  const d=document.createElement('div');document.body.appendChild(d);
  d.innerHTML=`<p class="${st.log[0].k}">${st.log[0].msg}</p><b>${o.nm}</b><small>${o.by}</small>${st.units[0].nmz}`;
  return {o,st,html:d.innerHTML,imgs:d.querySelectorAll('img,svg,script').length,attrs:[...d.querySelectorAll('*')].flatMap(e=>[...e.attributes].map(a=>a.name)),polluted:({}).polluted};});
 assert.equal(r.imgs,0);assert.deepEqual([...new Set(r.attrs)].sort(),['class']);assert.equal(r.polluted,undefined);
 assert.equal(r.o.photo,'https://lh3.googleusercontent.com/a/abc=s96-c');assert.equal(r.o.k,5);assert.ok(!('<x>' in r.o));
 assert.match(r.st.log[0].msg,/^<b class="a">Ash<\/b> 擊中 /);assert.match(r.st.log[0].msg,/<i>ok<\/i>/);
 assert.ok(!/[<>"']/.test(r.o.nm+r.o.by+r.st.units[0].nmz));
 await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>window.__x),0);
 // a custom operator name shows as text in the game log
 const t=await page.evaluate(()=>{document.querySelectorAll('#boot,#login,#lgate,.mapintro').forEach(e=>e.remove());mkBoard('bank','bomb','A');addTeams(['ash','twitch','sledge','thermite','iq'],['mute','kapkan','bandit','smoke','valkyrie'],INV_DEF.A,INV_DEF.D,true,false);
  const u=G.units.find(u=>u.side==='A');u.nmz='<img src=x onerror=__x=1>Bob';return nm(u);});
 assert.ok(!/<img/.test(t)&&/Bob/.test(t),t);
 assert.deepEqual(errors,[]);console.log('net-safety-v408 ok');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
