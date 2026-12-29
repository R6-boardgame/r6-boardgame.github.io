// in-game dice: roll with the real dice code, then aim the dice camera close and grab the dice canvas
const {chromium}=require('playwright'),fs=require('fs');
const sets=(process.argv[2]||'d_relic,d_sector,d_jade').split(','),url=process.argv[3]||'http://127.0.0.1:8016/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900},deviceScaleFactor:1.5});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url+'index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof cosOpen431==='function'&&R3&&R3.renderer,null,{timeout:90000});
await p.evaluate(async()=>{document.querySelectorAll('#login,.mapintro,#lgate,#tuOverlay,#tuO,#dl338,#boot,#loading').forEach(e=>e.remove());
  mkBoard('bank','bomb','A');addTeams(['sledge','ash'],['rook','mute'],INV_DEF.A,INV_DEF.D,true,false);G.phase='play';SCREEN='game';G.player='A';CINE.on=true;render();});
for(const s of sets){
  const r=await p.evaluate(async s=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const c=cosS431();c.own=[...new Set([...c.own,s])];c.dice=s;
    G.active=G.units.find(u=>u.side==='A');DICE.cos431={};const st=COSDS443[s].set,mx=COSDS443[s].maps;await cosDD446(st);await new Promise(r=>cosWhen443([0,1,2,3,4,5].slice(0,COSDS443[s].sheets).map(k=>s+'_ice'+k).concat(['Y','O','R'].flatMap(L=>[1,2,3].map(v=>s+'_b'+v+L)),[0,1,2,3].map(v=>s+'_'+v+'_n'),COSDS443[s].tint?[s+'_mask']:[]),r));
    window.DICE_SLOW=.05;rollDice3D(['Y','O','R'],[5,3,4],'',true);const D=DICE.r;for(let i=0;i<200&&!D.box.classList.contains('done');i++)await w(100);
    const dressed=D.dice.map(d=>d.m.userData.dd446?1:0).join('');
    // close-up: three dice side by side like the concept sheet
    D.dice.forEach((d,i)=>{d.m.position.set((i-1)*1.15,DIE_S/2,0);d.m.rotation.set(0,-.42,0);});
    const F={Y:[1,0,2,0,2,1],O:[1,0,3,0,2,1],R:[1,3,3,1,2,2]};D.dice.forEach((d,i)=>{const L='YOR'[i],b=dieMats(L);d.m.material=F[L].map(v=>b[DIE[L].indexOf(v)]);});await w(300);
    const cv=D.renderer.domElement;D.renderer.setPixelRatio(1);D.renderer.setSize(1200,480,false);D.cam.aspect=2.5;D.cam.fov=30;D.cam.position.set(0,2.2,4.2);D.cam.lookAt(0,.35,0);D.cam.updateProjectionMatrix();
    D.renderer.render(D.sc,D.cam);const url=cv.toDataURL('image/png');
    // single die, three-quarter view like the concept sheet
    D.dice.forEach((d,i)=>{d.m.visible=i===1;});D.dice[1].m.position.set(0,DIE_S/2,0);D.dice[1].m.rotation.set(0,.72,0);
    D.renderer.setSize(640,640,false);D.cam.aspect=1;D.cam.fov=30;D.dice[1].m.rotation.set(0,-.42,0);D.cam.fov=20;D.cam.position.set(0,2.15,3.1);D.cam.lookAt(0,.42,0);D.cam.updateProjectionMatrix();D.renderer.render(D.sc,D.cam);const one=cv.toDataURL('image/png');
    D.renderer.setSize(1500,500,false);D.cam.aspect=3;D.cam.updateProjectionMatrix();D.dice.forEach((d,i)=>{d.m.visible=true;d.m.position.set((i-1)*1.2,DIE_S/2,0);d.m.rotation.set(i===1?Math.PI:0,[-.42,-.42,Math.PI-.42][i],0);});D.renderer.render(D.sc,D.cam);const all=cv.toDataURL('image/png');
    D.dice.forEach(d=>d.m.visible=true);D.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));D.box.querySelector('.dskip').click();window.DICE_SLOW=1;await w(400);return {dressed,url,one,all};},s);
  fs.writeFileSync(`/tmp/game-${s}.png`,Buffer.from(r.url.split(',')[1],'base64'));fs.writeFileSync(`/tmp/all-${s}.png`,Buffer.from(r.all.split(',')[1],'base64'));fs.writeFileSync(`/tmp/one-${s}.png`,Buffer.from(r.one.split(',')[1],'base64'));console.log(s,r.dressed);}
console.log(errs);await b.close();})();
