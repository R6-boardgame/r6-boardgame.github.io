// v330: online and 4v4 pick screens in the solo-briefing look (pve257.js/css, desk311.css).
// Flow: reveal (side, mission, map are drawn at random) → operators → gear → confirm. Tabs move freely until the player confirms.
// State stays in MF (online) and PT (4v4); this file only draws it. Widths the briefing doesn't cover keep mfDraw/cpRender's old layout.
const PKRV=5000;
const PK={step:0,cur:null,iv:0};
const pkMode330=()=>preview311&&(PV_DESK257.matches||phone311&&pvSmall311.matches);
function pkReset330(){PK.step=0;PK.cur=null;}
function pkEnd330(){clearInterval(PK.iv);PK.iv=0;const e=$('#pk330');if(e){e.remove();placeOnline();}}

function pkCtx330(){
  if(MF)return {coop:false,title:'線上對戰',side:MF.side,mk:MF.mk,mis:MF.mis,picks:MF.picks,mate:[],inv:MF.inv,mateInv:{},max:5,cap:INV_CAP[MF.side],
    lock:MF.lock,oLock:MF.oppLock,other:'對手',oName:MF.opp?.n||'對手',pool:()=>mfPool(MF.side,false),sites:null,
    left:MFT-(Date.now()-MF.pick0)/1000,
    wait:MF.oppLock?(MF.bot||MF.side==='D'?'雙方已鎖定':'雙方已鎖定，等待防守方部署…'):'已鎖定，等待對手…'};
  if(!PT.cfg)return null;
  const s=PT.cfg.side;
  for(const k in INV[s])PT.gear[k]=PT.gear[k]|0;
  return {coop:true,title:'4v4 組隊',side:s,mk:PT.cfg.map,mis:PT.cfg.mis,picks:PT.picks,mate:PT.matePicks,inv:PT.gear,mateInv:PT.mateGear||{},max:2,cap:2,
    lock:PT.lock,oLock:PT.mateLock,other:'隊友',oName:PT.mate?.name||'隊友',sites:cpSites(),
    pool:()=>{const p=mfPool(s,false).filter(k=>PT.mate&&PT.mate.pk||copSlot(k)==null&&!/^recruit/.test(k));PT.matePicks.forEach(k=>{if(!p.some(x=>cpKey(x)===cpKey(k)))p.push(k);});return p;},
    mc:PT.mateLock?null:PT.mateCur,left:(PT.t0+CPT-Date.now())/1000,wait:PT.mateLock?'開始中…':'已確認，等待隊友…'};
}
const pkNeed330=c=>c.picks.length<c.max?`再選 ${c.max-c.picks.length} 名`:c.coop&&invSum(c.inv)<c.cap?`還差 ${c.cap-invSum(c.inv)} 個裝備`:'';

function pkShell330(c,stage,step){
  let el=$('#pk330');
  if(!el){
    el=document.createElement('div');el.id='pk330';el.setAttribute('role','dialog');document.body.appendChild(el);
    const w=$('#wiz');if(w)w.remove(); // it shares button ids with this screen; renderWiz builds a fresh one
    placeOnline();
  }
  el.className='wiz pv257 '+(c.coop?'coop':'pvp')+(phone311&&pvSmall311.matches?' phone311':'');
  el.setAttribute('aria-label',c.title);
  el.dataset.stage=stage;el.dataset.pvStep=step;
  return el;
}
const pkHead330=(c,back,clock)=>`<header class="pvHeader">
    <button id="wzBack" class="pvBack" aria-keyshortcuts="Escape"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3"/></svg><span>${back}</span><kbd>Esc</kbd></button>
    <h2>${c.title}</h2>${clock}</header>`;
const pkSites330=c=>c.sites?.length?(c.mis==='hostage'?'人質在 ':'炸彈點 ')+c.sites.filter(p=>!(c.mis==='hostage'&&p.L==='B')).map(p=>(c.mis==='hostage'?'':p.L+'：')+esc(tt(p.n))).join(' · '):'';

function pkLeave330(){
  if(MF){
    if(!confirm(tt('離開這場對戰？這場配對會取消。')))return;
    const n=NET;
    if(n&&n.code&&n.db&&!n.started)netWrite('picks/'+n.code+'_'+(n.role==='host'?'h':'g'),{quit:1,ts:Date.now()});
    mfEnd();G=null;try{rankLeaveQueue();}catch(e){}RQ.busy=false;
    goTitle();return;
  }
  if(PT.role==='h'){if(confirm(tt('離開選角？你和隊友會一起回到大廳。')))goTitle();}
  else if(confirm(tt('離開選角？你會退出小隊。'))){if(NET)netLeave();ptLeave();render();}
}

// ---------- 1. reveal ----------
function pkReveal330(){
  if(MF){MF.st='reveal';MF.rvEnd=Date.now()+PKRV;pkReset330();}
  const c=pkCtx330(),end=MF?MF.rvEnd:PT.t0;
  if(!c||$('#pk330')?.dataset.stage==='reveal')return; // teammate updates must not restart it
  const el=pkShell330(c,'reveal',6),site=pkSites330(c);
  const rows=[['陣營',c.side==='A'?'進攻方':'防守方',emblem(c.side)],['任務',c.mis==='hostage'?'人質':'炸彈',c.mis==='hostage'?WZI.hostageIc:WZI.bombIc],['地圖',MAPS[c.mk].name,`<img src="${mapThumb(c.mk)}" alt="">`]];
  el.innerHTML=`<div class="pvFrame">${pkHead330(c,'離開','<span class="pkT"></span>')}
    <p class="pkNote">${c.coop?'和隊友一起出戰':'配對成功，準備選角'}</p>
    <main class="pvMain"><h3>本場任務</h3><div class="pkRv"><figure class="pvReviewArt pvPlate"><img src="" alt=""><figcaption></figcaption></figure>
      <div class="pkRows">${rows.map(([t,v,i],n)=>`<div class="pvPlate"><i>${i}</i><span><small>${t}</small><b>${v}</b>${n===1&&site?`<em>${site}</em>`:''}</span></div>`).join('')}</div></div></main>
    <footer class="pvFooter"><p class="pkCount" aria-live="polite"></p></footer></div>`;
  el.querySelector('#wzBack').onclick=pkLeave330;
  const img=el.querySelector('figure img'),cap=el.querySelector('figcaption'),cards=el.querySelectorAll('.pkRows>div'),cnt=el.querySelector('.pkCount');
  const show=k=>{img.src=pvMapArt257(k);cap.textContent=MAPS[k].name;};
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,others=ONLINE_MAPS.filter(k=>k!==c.mk);
  const land=()=>{show(c.mk);el.classList.add('landed');try{SFX.slam&&SFX.slam();}catch(e){}cards.forEach((r,i)=>setTimeout(()=>r.classList.add('in'),still?0:i*260));};
  let n=0,d=110;
  const roll=()=>{if(!el.isConnected||el.dataset.stage!=='reveal')return;
    if(n>=7)return land();
    show(others[n++%others.length]);try{SFX.tick&&SFX.tick();}catch(e){}d*=1.22;setTimeout(roll,d);};
  if(still||end-Date.now()<3500)land();else roll();
  const tick=()=>{
    const s=Math.max(0,Math.ceil((end-Date.now())/1000)),t=`${s} 秒後開始選角`;if(cnt.textContent!==t&&el.dataset.stage==='reveal')cnt.textContent=t;
    if(s>0)return;
    clearInterval(PK.iv);PK.iv=0;
    if(MF){if(MF.st==='reveal')mfPick();}else if(PT.st==='pick')cpRender();
  };
  clearInterval(PK.iv);PK.iv=setInterval(tick,200);tick();
  menuSync250();
}

// ---------- 2–4. operators, gear, confirm ----------
function pkDraw330(){
  const c=pkCtx330();if(!c)return;
  if(c.lock)PK.step=2;
  const st=PK.step,old=$('#pk330'),restore=old?.dataset.stage==='pick'&&old.dataset.pk==st?scrollSnap(old):null;
  const el=pkShell330(c,'pick',[3,4,6][st]);el.dataset.pk=st;
  const mobile=el.classList.contains('phone311'),need=pkNeed330(c),left=Math.max(0,Math.ceil(c.left));
  const key=k=>c.coop?cpKey(k):mfBase(k),theirs=new Set(c.mate.map(key));
  const pool=c.pool();
  if(!PK.cur||!pool.includes(PK.cur))PK.cur=c.picks[0]||pool.find(k=>!theirs.has(key(k)))||pool[0];
  const clash=k=>!c.picks.includes(k)&&c.picks.some(p=>mfBase(p)===mfBase(k)); // two trained operators share one base: one per player
  const btn=k=>!owned(k)?{t:'尚未解鎖',on:false}:theirs.has(key(k))?{t:copSlot(k)!=null?'隊友帶了同性別的自訂幹員':'隊友已選',on:false}:c.picks.includes(k)?{t:'移出小隊',on:!c.lock}:c.picks.length>=c.max?{t:'小隊已滿',on:false}:clash(k)?{t:'已帶另一位',on:false}:{t:'加入小隊',on:!c.lock};
  const save=()=>{if(c.coop)ptSave();};
  const toggle=k=>{if(!btn(k).on)return;const i=c.picks.indexOf(k);if(i>=0)c.picks.splice(i,1);else c.picks.push(k);try{SFX.ui&&SFX.ui();}catch(e){}save();pkDraw330();};
  const tag=m=>`<span class="pkWho${m?' m':''}">${m?'隊友':'你'}</span>`;
  // a teammate's trained operator carries its own name and look
  const mateU=k=>copSlot(k)!=null&&PT.mateCop?.[k];
  const name=(k,m)=>m&&mateU(k)?.O?.name||pvName257(k);
  const face=(k,m)=>{const U=m&&mateU(k)?.U;return U?copArt({w:U.w},U.cop|0):pvFace257(k)||opIcon(k);};
  let body='',foot='';
  if(st===0){
    const slots=[...Array.from({length:c.max},(_,i)=>[c.picks[i],0,i]),...(c.coop?[0,1].map(i=>[c.mate[i],1,i]):[])];
    body=`<div class="pvSquad"><div class="pvRoster"><div class="pvRosterBox pvPlate">
      <div class="pvRosterHead"><span>${c.side==='A'?'進攻方':'防守方'}</span><small>左鍵雙擊加入小隊</small></div>
      <div class="pvOpGrid${pool.length<=16?' few':''}" style="--cols:${pool.length<=16?4:pool.length>36?7:6}">${pool.map(k=>{
        const mt=theirs.has(key(k)),on=c.picks.includes(k),lk=!owned(k),off=!mt&&!lk&&clash(k),mc=c.mc&&key(k)===key(c.mc);
        return `<button class="pvFace icon315${on?' picked':''}${mt?' mt':''}${off?' off':''}${lk?' locked':''}${mc?' mc374':''}${k===PK.cur?' current':''}" data-k="${esc(k)}" title="${esc(pvName257(k))}" aria-label="${esc(pvName257(k))}${mt?' · 隊友已選':lk?' · 尚未解鎖':''}${mc?' · 隊友正在看':''}" aria-pressed="${k===PK.cur}">${iconFace(k)}${mt?tag(1):lk?'<em aria-label="尚未解鎖">🔒</em>':on?'<em aria-hidden="true">✓</em>':''}${mc&&!mt?'<span class="pkEye374" aria-hidden="true">隊友</span>':''}</button>`;
      }).join('')}</div></div></div><article class="pvDossier pvPlate">${pvDossier257(PK.cur,c.picks,btn(PK.cur))}</article></div>`;
    foot=`<div class="pvSlots pvPlate">${slots.map(([k,m,i])=>k?`<button class="pvFace icon315${m?' mt':''}" ${m?'disabled':`data-pvslot="${i}"`} aria-label="${esc(name(k,m))}${m?' · 隊友':' · 移出'}">${iconFace(k)}${c.coop?tag(m):''}</button>`:`<div class="pvFace empty">${m?'隊友':i+1}</div>`).join('')}<strong>${c.picks.length}/${c.max}</strong></div>
      <button id="mfRnd" class="pvUtility pvRandom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2c5 0 8 12 13 12h3m-4-4 4 4-4 4M3 18h2c1.9 0 3.6-1.8 5-4m4-4c1.4-2.2 3.1-4 5-4h2m-4-4 4 4-4 4"/></svg><span>隨機選角</span></button>`;
  }else if(st===1)body=pvGearBody257(c.side,c.inv,c.cap,invSum(c.inv),c.coop?'你的裝備':'共用裝備');
  else{
    const ops=[...Array.from({length:c.max},(_,i)=>[c.picks[i],0]),...(c.coop?[0,1].map(i=>[c.mate[i],1]):[])];
    const gear=(inv,m)=>Object.keys(INV[c.side]).filter(k=>inv[k]>0).map(k=>`<span class="${m?'mt':''}" title="${INV[c.side][k][0]}">${pvGear257(k)}<b>×${inv[k]}</b></span>`).join('');
    const card=(n,ok,done,wait='選擇中…')=>`<div class="pvPlate${ok?' ok':''}"><b>${n}</b><small>${ok?done:wait}</small></div>`,done=c.coop?'✓ 已確認':'✓ 已鎖定',site=pkSites330(c);
    const edit=i=>'';// v346: no edit buttons on the review; the step tabs go back
    body=`<div class="pvReview"><div class="pvReviewInfo">
      <div class="pkStat">${card('你',c.lock,done,c.coop?'還沒確認':'還沒鎖定')}${card(esc(c.oName),c.oLock,done)}</div>
      <section class="pvPlate"><header><b>幹員</b>${edit(0)}</header><div class="pvReviewOps">${ops.map(([k,m])=>k?`<div class="pvFace${m?' mt':''}"><img src="${esc(face(k,m))}" alt=""><i><img src="${esc(opIcon(k))}" alt=""></i><b>${esc(name(k,m))}</b></div>`:`<div class="pvFace empty${m?' mt':''}">${m?'選擇中…':'未選'}</div>`).join('')}</div></section>
      <section class="pvPlate"><header><b>裝備</b>${edit(1)}</header><div class="pvReviewGear">${gear(c.inv,0)+(c.coop?gear(c.mateInv,1):'')||'<small>未選</small>'}</div></section>
    </div><figure class="pvReviewArt pvPlate"><img src="${esc(pvMapArt257(c.mk))}" alt=""><figcaption>${MAPS[c.mk].name}<small>${c.side==='A'?'進攻方':'防守方'} · ${c.mis==='hostage'?'人質':'炸彈'}${site?' · '+site:''}</small></figcaption><button class="pvUtility pkPlan">平面圖</button></figure></div>`;
  }
  const go=c.lock?c.wait:st===0?(c.picks.length<c.max?need:'下一步'):st===1?(c.coop&&invSum(c.inv)<c.cap?`還差 ${c.cap-invSum(c.inv)} 個裝備`:'下一步'):need||(c.coop?'確認出戰':'鎖定');
  const stop=c.lock||(st===0?c.picks.length<c.max:st===1?c.coop&&invSum(c.inv)<c.cap:!!need);
  el.innerHTML=`<div class="pvFrame">${pkHead330(c,st&&!c.lock?'返回':'離開',`<span class="pkT${left<=5&&!c.lock?' hot':''}" id="mfTm" aria-label="剩餘秒數">${left}</span>`)}
    <nav class="pvSteps" aria-label="${c.title}">${['幹員','裝備','確認'].map((t,i)=>`<button data-pk-go="${i}" ${i===st?'aria-current="step"':c.lock?'disabled':''}><span>${t}</span></button>`).join('')}</nav>
    <main class="pvMain">${st?`<h3>${['','分配戰術裝備',c.lock?(c.coop?'等待隊友':'等待對手'):c.coop?'確認出戰':'鎖定陣容'][st]}</h3>`:''}${body}</main>
    <footer class="pvFooter"><span></span>${foot}<button id="wzNext" class="pvGold" data-wz-sfx ${stop?'disabled':''}>${go}${stop||st===2?'':'<span aria-hidden="true">›</span>'}</button></footer></div>`;

  const on=(q,f)=>el.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b)),step=i=>{if(c.lock)return;PK.step=i;pkDraw330();};
  on('#wzBack',()=>st&&!c.lock?step(st-1):pkLeave330());
  on('[data-pk-go]',b=>step(+b.dataset.pkGo));
  on('#wzNext',()=>{
    if(st<2){SFX.play(st?'gear-case':'briefing-roster',1,0);return step(st+1);}
    if(pkNeed330(c)||c.lock)return;
    if(!c.coop)return mfLock();
    PT.lock=true;try{SFX.ui&&SFX.ui();}catch(e){}ptSave();cpRender();if(PT.role==='h'&&PT.mateLock)cpLaunch();
  });
  on('[data-pvslot]',b=>{if(c.lock)return;c.picks.splice(+b.dataset.pvslot,1);save();pkDraw330();});
  if(st===0){
    const dossier=el.querySelector('.pvDossier'),cards=el.querySelectorAll('.pvOpGrid [data-k]'),main=el.querySelector('.pvMain');
    main.dataset.side=c.side;main.style.setProperty('--arena','url("'+pvMapArt257(c.mk)+'")');
    dossier.onclick=e=>{if(e.target.closest('#mfAdd'))toggle(PK.cur);};
    cards.forEach(b=>{
      const k=b.dataset.k;
      b.onclick=()=>{
        if(PK.cur===k){if(mobile)toggle(k);return;}
        PK.cur=k;if(c.coop){PT.cur=k;ptSave();}
        cards.forEach(x=>{x.classList.toggle('current',x===b);x.setAttribute('aria-pressed',x===b);});
        dossier.innerHTML=pvDossier257(k,c.picks,btn(k));
      };
      if(!mobile)b.ondblclick=e=>{if(e.button===0&&!c.picks.includes(k))toggle(k);};
    });
  }
  if(st===1){
    const next=el.querySelector('#wzNext');
    pvGearBind257(el,c.side,c.inv,c.cap,()=>{save();if(c.coop){const n=c.cap-invSum(c.inv);next.disabled=n>0;next.textContent=n>0?`還差 ${n} 個裝備`:'下一步';}});
    if(mobile){
      el.querySelector('.pvFooter').prepend(el.querySelector('#mfRnd'));
      el.querySelectorAll('.pvGearRow>div:nth-child(2)').forEach(d=>{d.onclick=()=>whyTip(d.querySelector('b').innerText,d.querySelector('small').textContent);});
    }
  }
  on('#mfRnd',()=>{
    const before={...c.inv};
    if(st===0){if(c.coop){PT.picks=[];cpFill();}else MF.picks=rndPicks(c.side,true);PK.cur=(c.coop?PT:MF).picks[0];}
    else if(c.coop){const g=PT.gear={};while(invSum(g)<2){const k=shuffle(Object.keys(INV[c.side]))[0];if((g[k]|0)<INV[c.side][k][1])g[k]=(g[k]|0)+1;}}
    else MF.inv=rndInv(c.side);
    save();pkDraw330();
    if(st===1&&c.side==='D')pvRandom383(el,before,c.coop?PT.gear:MF.inv);
  });
  on('.pkPlan',()=>{
    const o=document.createElement('div');o.className='cqZoom pkZoom';
    o.innerHTML=`<div><img src="${mapPlan(c.mk)}" alt="">${(c.sites||[]).map(p=>`<i class="pin" style="left:${p.x}%;top:${p.y}%">${p.L}</i>`).join('')}</div><small>點一下關閉</small>`;
    o.onclick=()=>o.remove();el.appendChild(o);
  });
  if(restore)restore();
  menuSync250();
}

const pkFlip330=()=>{if(MF&&MF.st==='pick')mfDraw();else if($('#cpk')&&PT.st==='pick')cpRender();};
PV_DESK257.addEventListener('change',pkFlip330);pvSmall311.addEventListener('change',pkFlip330);

Object.assign(I18X,{
  '4v4 組隊':['4v4 squad',''],'本場任務':['This match',''],'和隊友一起出戰':['Going in with your teammate',''],'配對成功，準備選角':['Match found. Get ready to pick',''],
  '離開':['Leave',''],'等待隊友':['Waiting for teammate',''],'等待對手':['Waiting for opponent',''],'鎖定陣容':['Lock your squad',''],'選擇中…':['Choosing…',''],'未選':['Not picked',''],'還沒確認':['Not ready yet',''],'還沒鎖定':['Not locked yet',''],
  '✓ 已確認':['✓ Ready',''],'✓ 已鎖定':['✓ Locked',''],'已確認，等待隊友…':['Ready. Waiting for teammate…',''],'你的裝備':['Your gear',''],'平面圖':['Floor plan',''],
  '隊友已選':["Teammate's pick",''],'隊友帶了同性別的自訂幹員':['Teammate has the same trained operator',''],'剩餘秒數':['Seconds left',''],
  '離開這場對戰？這場配對會取消。':['Leave this match? The match will be cancelled.',''],'離開選角？你和隊友會一起回到大廳。':['Leave? You and your teammate will go back to the lobby.',''],'離開選角？你會退出小隊。':['Leave? You will leave the squad.',''],
  '對手離開了':['Opponent left',''],'這場配對取消了，可以重新配對':['The match was cancelled. You can queue again.',''],'隊長取消了選角':['The captain cancelled the pick',''],'已回到大廳':['Back in the lobby',''],
  '每人只能帶一名自訂幹員':['One trained operator per player',''],'隊友正在看':['Teammate is looking',''],'尚未解鎖':['Locked','']
});
I18T.push(['{0} 秒後開始選角','Picking starts in {0}s',''],['還差 {0} 個裝備','{0} more gear','']);
