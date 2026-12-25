// v416: Japanese and Korean cover the rulebook, every operator card and every update note (no English fallback). Isolated guest browser.
// python3 -m http.server 8016 & node tests/i18n-full-v416.cjs   (R6_VIEW=phone|desktop runs one layout; R6_SHOTS=<dir> saves pictures)
const {chromium,devices}=require(process.env.R6_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const base=process.env.R6_TEST_URL||'http://127.0.0.1:8016/';
(async()=>{const browser=await chromium.launch({...(process.env.R6_CHROME?{executablePath:process.env.R6_CHROME}:{}),headless:true});
try{for(const v of ['phone','desktop']){if(process.env.R6_VIEW&&process.env.R6_VIEW!==v)continue;
 const ctx=await browser.newContext(v==='phone'?{userAgent:devices['iPhone 13'].userAgent,viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
 const page=await ctx.newPage(),errors=[],asked=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/i18n\//.test(r.url()))asked.push(r.url().replace(/.*i18n\//,''));});
 await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await page.waitForTimeout(500);
 const g=/portrait\.html/.test(page.url())?await (await page.waitForSelector('#r6PortraitFrame')).contentFrame():page;
 await g.waitForFunction(()=>typeof setLang==='function'&&!!R3,null,{timeout:60000});
 await g.evaluate(()=>document.querySelectorAll('#boot,#loading,#login,#lgate,#dl338').forEach(e=>e.remove()));
 for(const [l,own] of [['ja','[ぁ-んァ-ヶ]'],['ko','[가-힣]']]){
  await g.evaluate(l=>setLang(l),l);await g.waitForFunction(l=>ME.lang===l&&lxReady415(l),l,{timeout:20000});
  assert(!asked.includes(`rules-${l}-v416.js`),'rulebook file waits until the rulebook opens');
  // every operator card and every update note has its own translation
  assert.deepEqual(await g.evaluate(own=>OPCARDS.filter(c=>c.zh.x&&!new RegExp(own).test(cardText(c))).map(c=>c.id),own),[]);
  assert.deepEqual(await g.evaluate(own=>[...new Set(NEWS.flatMap(n=>n.i))].filter(t=>!new RegExp(own).test(trText(t)||'')),own),[]);
  assert.deepEqual(await g.evaluate(l=>I18T.filter(t=>!LX415[l].t[t[0]]&&!(l==='ja'&&t[2])).map(t=>t[0]),l),[]);
  // the rulebook: same sections as the Chinese original, in this language
  await g.evaluate(()=>openRules());await g.waitForFunction(l=>!!RBX416[l],l,{timeout:20000});await g.waitForTimeout(400);
  const r=await g.evaluate(own=>{const s=mdRender(document.getElementById('rulesmd').textContent),d=document.createElement('div');d.innerHTML=s.html;const b=document.querySelector('#rbBody'),n=q=>[b.querySelectorAll(q).length,d.querySelectorAll(q).length];
   return {sec:n('h2,h3'),li:n('li'),td:n('td'),bad:[...b.querySelectorAll('p,li')].map(e=>e.textContent).filter(t=>t.length>40&&!new RegExp(own).test(t)),over:document.querySelector('#rbook').scrollWidth-innerWidth};},own);
  for(const k of ['sec','li','td'])assert.equal(r[k][0],r[k][1],`${l} rulebook ${k}`);
  assert.deepEqual(r.bad,[]);assert(r.over<=1,'rulebook overflows '+r.over);
  if(process.env.R6_SHOTS)await page.screenshot({path:`${process.env.R6_SHOTS}/${v}-${l}-rules.png`});
  await g.evaluate(()=>{closeRules();openOpSelect('D',null,true);OSEL.cur='smoke';renderOpSelect();});await g.waitForTimeout(700);
  if(process.env.R6_SHOTS)await page.screenshot({path:`${process.env.R6_SHOTS}/${v}-${l}-card.png`});
  await g.evaluate(()=>closeOpSelect());}
 // other languages keep their own rulebook
 await g.evaluate(()=>setLang('en'));assert.match(await g.evaluate(()=>rbBook().html),/Core Rules/);
 await g.evaluate(()=>setLang('zh'));assert.match(await g.evaluate(()=>rbBook().html),/繁體中文/);
 assert.deepEqual(errors,[]);await ctx.close();console.log(v,'ok');}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
