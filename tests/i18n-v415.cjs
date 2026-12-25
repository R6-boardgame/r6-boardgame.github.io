// v415: Simplified Chinese and Korean added, Japanese filled in; each language file loads only when picked. Isolated guest browser.
// python3 -m http.server 8016 & node tests/i18n-v415.cjs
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
 // nothing extra is downloaded for the default language
 assert.deepEqual(asked,[],'no language file before one is picked');
 assert.deepEqual(await g.evaluate(()=>LANGS.map(x=>x[0])),['zh','zhs','en','ja','ko']);
 const pick=async l=>{await g.evaluate(l=>setLang(l),l);await g.waitForFunction(l=>ME.lang===l&&lxReady415(l),l,{timeout:20000});await g.evaluate(()=>{SCREEN='home';render();i18nAll();});await g.waitForTimeout(400);};
 // Simplified Chinese: the page and the rule book are converted
 await pick('zhs');
 assert.equal(await g.evaluate(()=>document.documentElement.lang),'zh-Hans');
 assert.equal(await g.evaluate(()=>trText('幹員設定')),'干员设置');
 // Korean: interface, battle log template, multi-line skill text, full-width spaces
 await pick('ko');
 assert.equal(await g.evaluate(()=>document.documentElement.lang),'ko');
 assert.match(await g.evaluate(()=>document.body.innerText),/[가-힣]/);
 assert.equal(await g.evaluate(()=>trText('Ash 陣亡')),'Ash 전사');
 assert.doesNotMatch(await g.evaluate(()=>OPS.thatcher.gd.split(/<br>|\n/).map(x=>trText(x)??x).join('\n')),/[㐀-鿿]/);
 assert.equal(await g.evaluate(()=>trText('我的排名\u3000— 尚未上榜')),'내 순위　— 아직 순위 없음');
 // Japanese no longer says "translating"; a missing line falls back to English, never Chinese
 await pick('ja');
 assert.equal(await g.evaluate(()=>LANGS.find(x=>x[0]==='ja')[1]),'日本語');
 assert.equal(await g.evaluate(()=>trText('收合\u3000⌄')),'閉じる　⌄');
 // English: lines that used to stay Chinese
 await pick('en');
 assert.equal(await g.evaluate(()=>trText('可用 2 次\u3000｜\u3000射程 6 格')),'2 uses　|　Range 6');
 assert.doesNotMatch(await g.evaluate(()=>OPS.kali.gd.split(/<br>|\n/).map(x=>trText(x)??x).join('\n')),/[㐀-鿿]/);
 // the phone layout does not overflow sideways in any language
 for(const l of ['ko','ja','zhs','en']){await pick(l);const w=await g.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(w<=1,l+' overflows by '+w);}
 assert.deepEqual([...new Set(asked)].sort(),['ja-v416.js','ko-v416.js','zhs-v415.js']);
 await g.evaluate(()=>setLang('zh'));
 assert.deepEqual(errors,[]);await ctx.close();console.log(v,'ok');}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
