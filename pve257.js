// Solo briefing. Portrait and desktop share this flow. Tutorial and co-op keep the native wizard.
const PV_DESK257=matchMedia('(min-width:1000px) and (min-height:620px)');
const PV_ART257='img/ui/pve-v257/';
const PV_GEAR265=PV_ART257+'gear-v265/';
const PV_ATTACK_POCKETS=['clay','frag','flash','smk','charges'];
const PV_DEFEND_POCKETS=['bpcam','impact','nitro','shield'];
const PV_DEF_ART314=PV_ART257+'gear-v314/';
const PV_ARM383=PV_ART257+'gear-v383/'; // defender armory: empty plate + one transparent layer per prop
const PV_CLOCK257=[[0,'不計時'],[120,'入門'],[90,'冷靜'],[60,'標準'],[45,'極限']];
const phone311=preview311&&new URLSearchParams(location.search).get('phone')!=='0';
const pvSmall311=matchMedia('(max-width:760px)');
const pvMode257=()=>(PV_DESK257.matches||phone311&&pvSmall311.matches)&&!WZ.coop&&!(typeof TU!=='undefined'&&TU&&TU.ph==='pre');
// v361: the 3D map previews are pre-rendered pictures (phone / desktop framing); maps without one still render live.
const PV_SHOT361=['bank','clubhouse','consulate','kafe'];
const pvShot361=k=>PV_SHOT361.includes(k)?`img/ui/map-v361/${k}-${PV_DESK257.matches?'d':'p'}.webp?v=402`:'';
const pvMapArt257=k=>k==='bank'?'img/ui/lobby-bank-v249.jpg':mapBig(k)||mapThumb(k);
const pvName257=k=>copSlot(k)==null?mfName(k):copAll()[copSlot(k)].nm;
const pvFace257=k=>copSlot(k)==null?opFace(k):opArt(k);
const pvGear257=k=>{
  const src=(k==='bpcam'||k==='shield')?PV_DEF_ART314+k+'.webp':PV_ATTACK_POCKETS.includes(k)?PV_GEAR265+k+'.webp':GIMG[k];
  return src?`<img src="${src}" alt="">`:WZI[k]||'';
};

function pvPlan257(m){
  const grid=parseMap(m),paths={hard:[],soft:[],door:[],window:[]},xs=[],ys=[];
  const joined=(x,y)=>wj(grid[y]?.[x]);
  grid.forEach((row,y)=>row.forEach((c,x)=>{
    if(c.indoor){xs.push(x);ys.push(y);}
    const cx=x+.5,cy=y+.5;
    const line=(dx,dy,kind=c.t)=>paths[kind].push(`M${cx} ${cy}l${dx} ${dy}`);
    if(c.kind){
      const hz=c.pair?c.pair[1]===y:joined(x-1,y)||joined(x+1,y)||!(joined(x,y-1)||joined(x,y+1));
      paths[c.kind].push(hz?`M${x} ${cy}h1`:`M${cx} ${y}v1`);
    }else if(!c.curve&&paths[c.t]){
      const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>joined(x+dx,y+dy));
      if(dirs.length)dirs.forEach(([dx,dy])=>line(dx/2,dy/2));
      else line(.02,0);
    }
  }));
  if(m.spiral){
    const {cx,cy,R}=m.spiral,r=R+.2;
    paths.hard.push(`M${cx-r} ${cy}A${r} ${r} 0 0 1 ${cx+r} ${cy}`);
  }
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x+1,h=Math.max(...ys)-y+1;
  return `<svg class="pvPlan" viewBox="${x-.6} ${y-.6} ${w+1.2} ${h+1.2}" role="img" aria-label="${esc(m.name)}格局圖" fill="none" stroke-linecap="round">${Object.entries(paths).map(([k,L])=>`<path class="${k}" d="${L.join(' ')}"/>`).join('')}</svg>`;
}

// v314: each map is rendered once per panel size; later visits paint the cached frame at once.
const pvMapShots314=new Map();
const pvPre361=new Map(),maps361=PV_SHOT361;
let pvMapWait314=0;
function pvDrawMap257(el,mk){
  const canvas=el.querySelector('.pvMap3');
  if(!canvas||!R3)return;
  const key=mk+'|'+R3.wall+'|'+canvas.clientWidth+'x'+canvas.clientHeight+'|'+R3.renderer.domElement.width;
  const paint=shot=>{canvas.width=shot.width;canvas.height=shot.height;canvas.getContext('2d').drawImage(shot,0,0);canvas.classList.add('ready');};
  if(pvMapShots314.has(key))return paint(pvMapShots314.get(key));
  clearTimeout(pvMapWait314);
  // Let the tap and photo show first; quick taps through the list only build the last map.
  pvMapWait314=setTimeout(()=>requestAnimationFrame(()=>{
    if(!canvas.isConnected||el.hidden||SCREEN!=='setup'||G||cfg.map!==mk)return;
    const {renderer,scene}=R3,m=MAPS[mk],world=renderer.domElement,targets=R3.tgtIM;
    const previous=G;
    try{
      preview3D();
      const old=targets.visible;
      targets.visible=false;
      try{
        const aspect=world.width/world.height,panel=canvas.clientWidth/canvas.clientHeight;
        const visibleX=Math.min(1,panel/aspect),visibleY=Math.min(1,aspect/panel);
        const w=m.rows[0].length,h=m.rows.length,x=w/2,z=h/2,d=Math.max(w,h)*1.09;
        const cam=new THREE.PerspectiveCamera(38,aspect,.1,240);
        cam.position.set(x+d*.56,d*.43,z+d*.73);
        cam.lookAt(x,.5,z);
        cam.updateMatrixWorld();
        // Frame the building against the visible crop, allowing the table and base to extend off-screen.
        const points=[],p=new THREE.Vector3(),wallH=WALLH[R3.wall];
        m.rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
          if(ch==='~')return;
          for(const dx of [0,1])for(const dz of [0,1]){
            points.push(p.set(i+dx,0,j+dz).project(cam).clone());
            if('#=WD'.includes(ch))points.push(p.set(i+dx,wallH,j+dz).project(cam).clone());
          }
        }));
        const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
        const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys);
        cam.zoom=Math.min(visibleX*1.78/(r-l),visibleY*1.83/(t-b));
        cam.updateProjectionMatrix();
        cam.projectionMatrix.elements[8]+=(l+r)/2*cam.zoom-visibleX*.09;
        cam.projectionMatrix.elements[9]+=(b+t)/2*cam.zoom+visibleY*.05;
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        renderer.render(scene,cam);
        const shot=document.createElement('canvas');shot.width=Math.min(world.width,1600);shot.height=Math.round(shot.width/aspect);
        shot.getContext('2d').drawImage(world,0,0,shot.width,shot.height);
        pvMapShots314.set(key,shot);paint(shot);
      }finally{targets.visible=old;}
    }catch(e){/* map photo and exact floor plan remain visible without WebGL */}
    finally{G=previous;}
  }),140);
}

const pvCanAdd257=(k,picks)=>owned(k)&&picks.length<5&&!picks.some(p=>mfBase(p)===mfBase(k));

// v485 (user): skill text in two columns, label left of the colon and the text right of it, wrapped lines stay on the right
function pvSkRows485(desc,tr){tr=tr||(x=>x);const L=String(desc).split(/<br\s*\/?>|\n/).map(x=>x.trim()).filter(Boolean);let rows=0;
  const h=L.map(x=>{const m=x.match(/^(次數|距離|效果)[：:]\s*(.*)$/);if(!m)return `<span class="skAll485">${tr(x)}</span>`;rows++;return `<b>${tr(m[1])}</b><span>${tr(m[2])}</span>`;}).join('');
  return rows?`<div class="skRows485">${h}</div>`:desc;}
function pvDossier257(k,picks,btn){ // btn {t,on}: the timed screens have their own squad limits
  const c=copCard(OPC[k]),slot=copSlot(k),custom=slot==null?null:copAll()[slot];
  const img=custom?opArt(k):opArtU(k)||opArt(k)||opFace(k);
  const equipped=custom?(classEquipped(custom)?custom.sk:copSkOn(custom,c.side)):k;
  const skill=custom?null:skGet(k),ability=skill?.g||c.zh.g,desc=skill?.d||cardText(c);
  const unit=custom?copStat(custom):mkUnit(k,c.side,0);
  const hp=custom?unit.hp:unit.max,steps=custom?unit.mv:unit.speed;
  const part=picks.includes(k),can=part||pvCanAdd257(k,picks);
  return `<div class="pvDossierContent">
    <header>${preview311?`<img src="${esc(opIcon(k))}" alt="">`:''}<b>${esc(pvName257(k))}</b><small>幹員定位 <strong>${esc(c.zh.role||OPS[k]?.role||'幹員')}</strong></small></header>
    <section class="pvSkill" aria-label="技能">
      <div class="pvSkillTitle">${ability&&equipped?`<i>${skillIcon(equipped)}</i>`:''}<div><small>技能</small><b>${esc(ability||'沒有裝備技能')}</b></div></div>
      ${desc?`<div class="pvSkillDesc">${pvSkRows485(desc)}</div>`:''}
    </section>
    <div class="pvVitals"><div><small>血量</small><strong>${hp} <span>HP</span></strong></div><div><small>移動步數</small><strong>${steps} <span>步</span></strong></div><div><small>奔跑</small><strong>${unit.run?`+${unit.run} <span>步</span>`:'—'}</strong></div></div>
    <div class="pvDice">${['近距離','中距離','遠距離'].map((r,i)=>`<div><b>${r}</b><small>${['1–3','4–6','7+'][i]}</small><span>${hexDice(c.w[i]||[])}</span></div>`).join('')}</div>
    <button id="mfAdd" class="pvUtility${(btn?btn.on:can)?' on':''}" ${(btn?btn.on:can)?'':'disabled'}>${btn?btn.t:part?'移出小隊':!owned(k)?'尚未解鎖':picks.length>=5?'小隊已滿':!can?'已帶另一位':'加入小隊'}</button>
  </div><div class="pvHeroStage">${img?`<img class="pvHero" src="${esc(img)}" alt="">`:''}</div>`;
}

if(preview311)Object.assign(I18X,{
  '搜尋幹員、技能或定位':['Search name, skill or role',''],
  '五人在場時的每輪時間':['Round time with five operators',''],
  '兩個啟動階段共用，依每輪在場人數計算。':['Both activation phases share the time, based on operators in play each round.',''],
  '第一次玩建議不計時。':['For your first game, try playing without a timer.',''],
  '進攻方要安裝拆彈器，防守方要阻止拆彈。':['Attackers plant the defuser. Defenders stop the defusal.',''],
  '進攻方要救出人質，防守方要阻止救援。':['Attackers extract the hostage. Defenders prevent the rescue.',''],
  '只看已解鎖':['Unlocked only',''],
  '找不到符合的幹員':['No matching operators','']
});

// 270-degree scale, 0–120 seconds. Infinity is parked below the spindle.
const dialAngle311=t=>t?t*2.25-135:180;
function selectClock311(el,button){
  const t=+button.dataset.tm,hand=el.querySelector('.watchHand311'),watch=el.querySelector('.watch311');
  const m=new DOMMatrix(getComputedStyle(hand).transform);
  const from=Math.atan2(m.b,m.a)*180/Math.PI;
  const end=dialAngle311(t);
  const delta=((end-from+540)%360)-180;
  cfg.timer=t;
  el.querySelectorAll('[data-tm]').forEach(b=>{
    b.classList.toggle('on',b===button);b.setAttribute('aria-pressed',b===button);
  });
  el.querySelector('.clockDial311 strong').textContent=t?fmtClock(t*5000):'∞';
  el.querySelector('.clockDial311 small').textContent=tt(t?'五人在場時的每輪時間':'不計時');
  el.querySelector('.clockDemo311 p').textContent=tt(t?'兩個啟動階段共用，依每輪在場人數計算。':'第一次玩建議不計時。');
  const rot=a=>'rotate('+a+'deg)';
  for(const node of [watch,hand])node.getAnimations().forEach(a=>a.cancel());
  hand.style.transform=rot(end);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  watch.animate(['none','translate(3px,1px) rotate(.65deg)','translate(-2px,-1px) rotate(-.55deg)','rotate(.24deg)','none'].map(transform=>({transform})),{duration:210});
  hand.animate([from,from+delta*1.035,from+delta].map((a,i)=>({transform:rot(a),offset:[0,.78,1][i],easing:'cubic-bezier(.25,.05,.21,1)'})),{duration:500});
}

// Independent presentation layers on the two desktop briefing steps.
function choiceArt311(key){
  if(key==='hostage')return `<span class="room311" aria-hidden="true"><span class="beam311"></span><span class="pool311"></span><img src="${GIMG.hostageFig}" alt=""><span class="target311"></span></span>`;
  const img=`<img src="${PV_ART257+key}.jpg" alt="">`;
  if(key==='bomb')return `<span class="case311" aria-hidden="true">${img}<span class="readout311">${[...'00:00'].map(c=>`<i>${c}</i>`).join('')}</span><span class="lamp311"></span></span>`;
  if(key==='defend')return img+`<span class="steel311" aria-hidden="true" style="background-image:url(${WALLIMG_SRC.reinf})"><i></i><b></b><b></b></span>`;
  return img+`<span class="split311" aria-hidden="true"><i></i><i></i>${Array.from({length:18},()=>'<b></b>').join('')}</span>`;
}
function choiceFx311(el){
  const card=el.querySelector('.pvChoices button.on');
  if(!card)return;
  const key=card.dataset.wzSide||card.dataset.wzMis;
  SFX.play({A:'barricade',D:'reinforce311',bomb:'panel311',hostage:'spot311'}[key],.72,0);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const fx=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,fill:'backwards',easing:'ease-out'});
  const one=sel=>card.querySelector(sel);
  const jolt=node=>fx(node,[{transform:'none'},{transform:'translate(3px,-2px)'},{transform:'translate(-2px,2px)'},{transform:'none'}],195);
  if(key==='hostage'){
    fx(one('.beam311'),[{opacity:0,transform:'translateX(-15%)'},{opacity:1,transform:'none'}],470);
    fx(one('.pool311'),[{opacity:0},{opacity:1}],430);
    fx(one('.room311 img'),[{filter:'brightness(.24) saturate(.45)'},{filter:'brightness(1.18)'},{filter:'brightness(1)'}],560);
    fx(one('.target311'),[{opacity:0,transform:'scale(1.28)'},{opacity:1,transform:'scale(1)'}],310,230);
  }else if(key==='bomb'){
    jolt(one('.case311'));
    fx(one('.lamp311'),[{opacity:0},{opacity:1},{opacity:.5},{opacity:1}],490);
    card.querySelectorAll('.readout311 i').forEach((n,i)=>fx(n,[{opacity:0},{opacity:1}],100,95*i));
  }else{
    fx(one('.pvChoiceLabel i'),[{opacity:0,transform:'scale(2.3) rotate(-12deg)'},{opacity:1,transform:'scale(.9)'},{transform:'scale(1)'}],255,365);
    if(key==='D'){
      const wall=one('.steel311');
      // The top rail stops briefly as each section seats.
      const lift=[103,94,80,66,51,37,23,10,-2,0].map(y=>({transform:`translateY(${y}%)`,easing:'cubic-bezier(.2,.3,.35,1)'}));
      wall.animate(lift,{duration:555});
      fx(one('.steel311 i'),[{transform:'translateY(-65%)'},{transform:'none'}],100,475);
      card.querySelectorAll('.steel311 b').forEach((n,i)=>fx(n,[{transform:'translateY(-120%)'},{transform:'translateY(5%)'},{transform:'none'}],120,480+85*i));
      fx(wall,[{translate:'0 0'},{translate:'0 3px'},{translate:'0 -1px'},{translate:'0 0'}],120,640);
    }else{
      jolt(one('img'));
      fx(one('.split311'),[{opacity:1},{opacity:1,offset:.47},{opacity:0}],670);
      card.querySelectorAll('.split311 i').forEach((n,i)=>fx(n,[{transform:'none'},{transform:'translateX('+(i?95:-95)+'%) rotateY('+(i?60:-60)+'deg)'}],490));
      card.querySelectorAll('.split311 b').forEach((n,i)=>{
        const a=i*2.4,r=14+i%6*5;
        fx(n,[{transform:'scale(.2)'},{transform:`translate(${Math.cos(a)*r}vw,${Math.sin(a)*r+6}vh) rotate(${i*61}deg)`}],510+i*7);
      });
    }
  }
}

const iconFace=k=>`<i class="ic315"><img src="${esc(opIcon(k))}" alt=""></i>`; // v328: icon only, the name is the button's label
// v330: gear page markup and steppers, shared with the timed pick screens (pick330.js)
function pvGearBody257(side,inv,cap,used,title='共用裝備'){
  const fixed=side==='A'?'另有 3 架無人機。':'另有 3 捲鐵絲網與地圖上的攝影機。';
  const n383=k=>inv[k]|0;
  const scene=side==='D'?`<div class="pvCase pvArm383" data-side="D"><img class="pvArmBg383" src="${PV_ARM383}bg.webp" alt="" decoding="sync"><div class="pvWire383" aria-hidden="true"><img src="${PV_ARM383}wire.webp" alt="" decoding="sync"><b>×3</b></div><ul>${PV_DEFEND_POCKETS.map((k,i)=>`<li data-case-item="${k}" data-pocket="${i}" ${n383(k)>0?'':'hidden'} title="${INV.D[k][0]}"><span>${(k==='shield'?['shield-shadow','shield-2','shield-1','shield-0']:[k]).map(x=>`<img src="${PV_ARM383+x}.webp" alt="" decoding="sync">`).join('')}</span>${k==='shield'?'':`<img class="pvLip383" src="${PV_ARM383}lip-${k}.webp" alt="" decoding="sync">`}<b aria-hidden="true">×${n383(k)}</b><small>${INV.D[k][0]} · ${n383(k)}</small></li>`).join('')}</ul></div>`:'';
  return `<div class="pvGear${side==='D'?' pvGearD383':''}"><div class="pvGearRows">${Object.entries(INV[side]).map(([k,[label,max,desc]])=>`<article class="pvGearRow pvPlate"><i>${pvGear257(k)}</i><div><b>${label}</b><small>${desc}</small></div><div class="pvCount"><button data-iv="${k}" data-d="-1" aria-label="減少${label}" ${inv[k]<=0?'disabled':''}>−</button><strong>${inv[k]|0}</strong><button data-iv="${k}" data-d="1" aria-label="增加${label}" ${used>=cap||inv[k]>=max?'disabled':''}>＋</button></div></article>`).join('')}</div>
      <aside class="pvBudget pvPlate"><header><b>${title}</b><strong>${used} / ${cap}</strong></header><div class="pvPips">${Array.from({length:cap},(_,i)=>`<i class="${i<used?'on':''}"></i>`).join('')}</div>
      <div class="pvTray">${scene||`<div class="pvCase" data-side="${side}"><img class="pvCasePhoto" src="${PV_GEAR265}case.webp" alt=""><ul>${PV_ATTACK_POCKETS.map((k,i)=>k?`<li data-case-item="${k}" ${inv[k]>0?'':'hidden'} data-pocket="${i}" title="${INV[side][k][0]}"><span>${pvGear257(k)}</span><b aria-hidden="true">×${inv[k]|0}</b><small>${INV[side][k][0]} · ${inv[k]|0}</small></li>`:'').join('')}</ul></div>`}</div>
      <footer>${fixed}<button id="mfRnd" class="pvUtility">隨機</button></footer></aside></div>`;
}
// v383: a prop only enters on 0→n and leaves on n→0; between positive counts just the number changes.
// Every call cancels the running animations, and the finish handler re-reads data-n, so fast tapping always ends on the real count.
// Case props catch on the pocket mouth, get shoved below the foam rim (pvLip383 covers them from then on) and spring back.
// The shield is lowered as one closed slab; once it is on the floor its middle and top sections slide up out of the bottom one.
const PV_IN383=620,PV_SHIELD383=1080;
// Case props use the attacker page's foam recording; its contact (~170 ms in) lands on the shove at 385 ms, or on the pull-out.
// The two shield mixes start together with their animation. A new tap cuts the old sound.
const pvSnd383={};
function pvSound383(k,on){
  try{pvSnd383[k]?.stop();}catch(e){}
  const s=k==='shield'?SFX.play(on?'arm-shield-in383':'arm-shield-out383',1,0):SFX.play('gear-foam',on?1:.45,0,on?.215:.017);
  if(s&&s.stop)pvSnd383[k]=s;
}
function pvProp383(item,n,prev,mute){
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,art=item.querySelector('span'),scene=item.closest('.pvArm383');
  item.dataset.n=n;
  if(n>0&&prev>0)return;
  if(!mute&&(n>0||prev>0))pvSound383(item.dataset.caseItem,n>0);
  item.getAnimations({subtree:true}).forEach(a=>a.cancel());
  item.classList.toggle('out383',n<=0);
  item.hidden=n<=0&&(still||prev<=0);
  if(still||n<=0&&prev<=0)return;
  const on=n>0,badge=item.querySelector('b'),run=(el,frames,duration,o={})=>el.animate(frames,{duration,fill:on?'backwards':'both',...o});
  const jolt=(px,delay)=>{scene.getAnimations().forEach(a=>a.cancel());scene.animate([0,px,-px*.55,px*.25,0].map(y=>({transform:`translateY(${y}px)`})),{duration:170,delay});};
  let last;
  if(item.dataset.caseItem==='shield'){
    const [shade,top,mid,low]=art.children,down='cubic-bezier(.55,0,.9,.6)',slide='cubic-bezier(.3,.7,.25,1)';
    // The shield stands at an angle, so its near end travels further than the far end: hence the skew.
    const midIn='translateY(20.7%) skewY(-1.9deg) scaleX(.953)',topIn='translateY(43.1%) skewY(-3.97deg) scaleX(.907)',topMid='translateY(22.5%) skewY(-2.18deg) scaleX(.952)',up='translateY(0) skewY(0deg) scaleX(1)';
    if(on){
      last=run(art,[{transform:'translateY(-37%) scale(1.02)',opacity:0,easing:'ease-out'},{transform:'translateY(-32%) scale(1.02)',opacity:1,offset:.12,easing:down},{transform:'translateY(1%)',opacity:1,offset:.32},{transform:'translateY(-.7%)',offset:.37},{transform:'none',offset:.42},{transform:'none',opacity:1}],PV_SHIELD383);
      run(shade,[{opacity:0,transform:'translateY(24%) scale(.9)'},{opacity:0,transform:'translateY(20%) scale(.92)',offset:.14},{opacity:1,transform:'none',offset:.32},{opacity:1,transform:'none'}],PV_SHIELD383);
      run(mid,[{transform:midIn},{transform:midIn,offset:.44,easing:slide},{transform:'translateY(-.6%) skewY(0deg) scaleX(1)',offset:.66},{transform:up,offset:.71},{transform:up}],PV_SHIELD383);
      run(top,[{transform:topIn},{transform:topIn,offset:.44,easing:slide},{transform:topMid,offset:.66,easing:slide},{transform:'translateY(-.7%) skewY(0deg) scaleX(1)',offset:.92},{transform:up}],PV_SHIELD383);
      run(badge,[{opacity:0},{opacity:0,offset:.9},{opacity:1}],PV_SHIELD383);
      jolt(2.4,340);
    }else{
      run(top,[{transform:up},{transform:topMid,offset:.27},{transform:topIn,offset:.52},{transform:topIn}],620);
      run(mid,[{transform:up},{transform:up,offset:.27},{transform:midIn,offset:.52},{transform:midIn}],620);
      run(shade,[{opacity:1},{opacity:1,offset:.55},{opacity:0,offset:.85},{opacity:0}],620);
      last=run(art,[{transform:'none',opacity:1},{transform:'none',opacity:1,offset:.55,easing:down},{transform:'translateY(-36%) scale(1.02)',opacity:0}],620);
    }
  }else{
    const lip=item.querySelector('.pvLip383'),far='drop-shadow(0 22px 12px #000b)',near='drop-shadow(0 6px 4px #0009)',none='drop-shadow(0 0 0 #0000)';
    if(on){
      last=run(art,[
        {transform:'translateY(-42%) scale(1.2) rotate(-5deg)',opacity:0,filter:far,easing:'cubic-bezier(.4,0,.8,.7)'},
        {transform:'translateY(-30%) scale(1.16) rotate(-4deg)',opacity:1,filter:far,offset:.12,easing:'cubic-bezier(.5,0,.9,.6)'},
        {transform:'translateY(-8%) scale(1.06) rotate(-2.4deg)',filter:near,offset:.33},
        {transform:'translateY(-6.5%) scale(1.055) rotate(1.3deg)',filter:near,offset:.47,easing:'cubic-bezier(.7,0,.9,.5)'},
        {transform:'translateY(6.5%) scale(.955)',filter:none,offset:.62,easing:'ease-out'},
        {transform:'translateY(5%) scale(.965)',filter:none,offset:.72,easing:'ease-in-out'},
        {transform:'translateY(-1%) scale(1.006)',filter:none,offset:.88},
        {transform:'none',opacity:1,filter:none}],PV_IN383);
      run(lip,[{opacity:0},{opacity:0,offset:.5},{opacity:1,offset:.54},{opacity:1,transform:'scale(1.035,1.05)',offset:.62},{transform:'scale(1.02,1.03)',offset:.72},{transform:'scale(.995)',offset:.88},{opacity:1,transform:'none'}],PV_IN383);
      run(badge,[{opacity:0},{opacity:0,offset:.8},{opacity:1}],PV_IN383);
      jolt(1.6,375);
    }else{
      last=run(art,[
        {transform:'none',opacity:1,filter:none,easing:'ease-out'},
        {transform:'translateY(3%) scale(.98)',filter:none,offset:.2,easing:'cubic-bezier(.6,0,.9,.5)'},
        {transform:'translateY(-8%) scale(1.06) rotate(2deg)',opacity:1,filter:near,offset:.55},
        {transform:'translateY(-36%) scale(1.17) rotate(4deg)',opacity:0,filter:far}],340);
      run(lip,[{opacity:1,transform:'none'},{opacity:1,transform:'scale(1.02,1.03)',offset:.2},{opacity:1,transform:'scale(.985)',offset:.38},{opacity:0,offset:.46},{opacity:0}],340);
    }
  }
  if(!on)last.onfinish=()=>{if(+item.dataset.n<=0){item.hidden=true;item.getAnimations({subtree:true}).forEach(a=>a.cancel());}};
}
// After 隨機 redraws the page: play only the props that appeared or disappeared.
function pvRandom383(el,before,inv){
  const heard={}; // several case props can move at once: one sound for those going in, one for those coming out
  el.querySelectorAll('.pvArm383 li').forEach(li=>{
    const k=li.dataset.caseItem,n=inv[k]|0,p=before[k]|0,way=k==='shield'?k:n>0?'in':'out',move=n>0!==p>0;
    pvProp383(li,n,p,move&&heard[way]);
    if(move)heard[way]=true;
  });
}
function pvGearBind257(el,side,inv,cap,change){
  el.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.iv,d=+b.dataset.d,prev=inv[k]|0,n=prev+d;
    if(n<0||n>INV[side][k][1]||d>0&&invSum(inv)>=cap)return;
    inv[k]=n;if(change)change();
    const total=invSum(inv),item=el.querySelector(`[data-case-item="${k}"]`);
    if(side==='D')pvProp383(item,n,prev);else item.hidden=n===0;
    if(n||side!=='D')item.querySelector('b').textContent=`×${n}`;
    item.querySelector('small').textContent=`${INV[side][k][0]} · ${n}`;
    b.parentElement.querySelector('strong').textContent=n;
    el.querySelector('.pvBudget header strong').textContent=`${total} / ${cap}`;
    el.querySelectorAll('.pvPips i').forEach((pip,i)=>pip.classList.toggle('on',i<total));
    el.querySelectorAll('[data-iv]').forEach(btn=>{
      const key=btn.dataset.iv;
      btn.disabled=+btn.dataset.d<0?inv[key]<=0:total>=cap||inv[key]>=INV[side][key][1];
    });
    const art=item.querySelector('span');
    if(side!=='D'&&(!n||d>0))art.getAnimations().forEach(a=>a.cancel());
    const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
    // The foam recording's main contact is ~170 ms into the clip.
    // The defender scene plays its own sounds (pvSound383); adding a second or third one keeps the plain foam tap.
    if(d>0&&(side!=='D'||prev))SFX.play('gear-foam',1,0,motion&&side!=='D'?.028:0);
    if(d>0&&motion&&side!=='D'){
      const box=item.closest('.pvCase');
      box.getAnimations().forEach(a=>a.cancel());
      art.animate([
        {transform:'translateY(-36%) rotate(-8deg) scale(1.22)',opacity:.35,easing:'cubic-bezier(.5,0,.85,.5)'},
        {transform:'translateY(5%) rotate(2deg) scale(.95)',opacity:1,offset:.64},
        {transform:'translateY(-3%) rotate(-1deg) scale(1.02)',offset:.83},
        {transform:'none'}
      ],{duration:310});
      box.animate([
        {transform:'translate(0,0)'},
        {transform:'translate(1.5px,2px) rotate(.3deg)'},
        {transform:'translate(-1.5px,-1px) rotate(-.22deg)'},
        {transform:'translate(.6px,.7px)'},
        {transform:'translate(0,0)'}
      ],{duration:150,delay:198});
    }
  });
}

function pvRender257(el){
  const mobile=phone311&&pvSmall311.matches;
  el.classList.toggle('phone311',mobile);
  const pickUI=preview311&&WZ.step===3;
  const previous=pickUI&&el.querySelector('.pvFind[data-side="'+cfg.side+'"]');
  const st=WZ.step,side=cfg.side,mk=cfg.map,mis=cfg.mission,picks=cfg.picks[side],inv=cfg.inv[side],cap=INV_CAP[side],used=invUsed(side);
  const full=WZSTEPS[3].ok(),last=st===6,restore=scrollSnap(el);
  const focus=document.activeElement?.closest('#wiz button'), focusKey=focus&&['data-k','data-iv','data-pvslot','data-wz-side','data-wz-mis','data-wz-map','data-tm'].find(k=>focus.hasAttribute(k));
  const fs=focusKey&&[focusKey,focus.getAttribute(focusKey),focus.getAttribute('data-d')];
  const selected=(x,attr)=>`class="pvPlate${x?' on':''}" aria-pressed="${x}" ${attr}`;
  const card=(key,attr,on,title,icon,desc)=>`<button ${selected(on,attr)}>${preview311?choiceArt311(key):`<img src="${PV_ART257+key}.jpg" alt="">`}<span class="pvChoiceLabel"><i>${icon}</i><span><b>${title}</b><small>${desc}</small></span>${on?'<em aria-hidden="true">✓</em>':''}</span></button>`;
  // v315: operator pick buttons show the operator icon instead of the portrait.
  const portrait=(k,icon=true)=>`<img src="${esc(pvFace257(k)||opIcon(k))}" alt="">${icon?`<i><img src="${esc(opIcon(k))}" alt=""></i>`:''}<b>${esc(pvName257(k))}</b>`;
  const mapImg=(k,cls='')=>`<img class="${cls}" src="${esc(pvMapArt257(k))}" alt="">`;
  const heading=['選擇陣營','選擇任務','選擇地圖','組成你的小隊','分配戰術裝備','計時方式','確認任務'][st];
  let body='';
  if(st===0){
    body=`<div class="pvChoices">${card('defend','data-wz-side="D"',side==='D','防守方',emblem('D'),'佈下陷阱與攝影機，守住炸彈點或人質')}${card('attack','data-wz-side="A"',side==='A','進攻方',emblem('A'),'無人機偵查、破牆、安裝拆彈器或救出人質')}</div>`;
  }else if(st===1){
    body=`<div class="pvChoices">${card('bomb','data-wz-mis="bomb"',mis!=='hostage','炸彈',WZI.bombIc,preview311?'進攻：在 A 或 B 點裝好拆彈器並守住\n防守：撐到時間結束，裝了就拆掉它':'安裝或破壞拆彈器')}${card('hostage','data-wz-mis="hostage"',mis==='hostage','人質',WZI.hostageIc,preview311?'進攻：把人質帶到屋外的撤離點\n防守：別讓人質被帶走，撐到時間結束':'救出或守住人質')}</div>`;
  }else if(st===2){
    const maps=['bank','clubhouse','consulate','kafe',...Object.keys(MAPS).filter(k=>!['bank','clubhouse','consulate','kafe'].includes(k))];
    body=`<div class="pvMaps"><div class="pvMapList">${maps.map(k=>`<button ${selected(k===mk,`data-wz-map="${k}"`)}>${mapImg(k)}<b>${MAPS[k].name}</b></button>`).join('')}</div>
    <figure class="pvMapScene pvPlate">${mapImg(mk)}${pvShot361(mk)?`<img class="pvMap3 shot361 ready" src="${pvShot361(mk)}" alt="" decoding="async">`:'<canvas class="pvMap3" aria-hidden="true"></canvas>'}${pvPlan257(MAPS[mk])}</figure></div>`;
  }else if(st===3){
    const pool=mfPool(side,false);
    if(!pool.includes(WZ.cur)&&!picks.includes(WZ.cur))WZ.cur=picks[0]||pool[0];
    const k=WZ.cur;
    body=`<div class="pvSquad"><div class="pvRoster">
      <div class="pvSlots pvPlate">${Array.from({length:5},(_,i)=>picks[i]?`<button class="pvFace icon315" data-pvslot="${i}" aria-label="${esc(pvName257(picks[i]))} · 移出">${iconFace(picks[i])}</button>`:`<div class="pvFace empty">${i+1}</div>`).join('')}<strong>${picks.length}/5</strong></div>
      <div class="pvRosterBox pvPlate"><div class="pvRosterHead"><span>${side==='A'?'進攻方':'防守方'}</span><small>左鍵雙擊加入小隊</small></div><div class="pvOpGrid"${pickUI?' style="--cols:'+(pool.length>36?7:6)+'"':''}>${pool.map(id=>{
        const shown=picks.find(p=>p===id||copSlot(p)==null&&copSlot(id)==null&&mfBase(p)===mfBase(id))||id;
        const picked=picks.includes(shown),locked=!owned(shown);
        return `<button class="pvFace icon315${picked?' picked':''}${locked?' locked':''}${shown===k?' current':''}" data-k="${esc(shown)}" aria-label="${esc(pvName257(shown))}${locked?' · 尚未解鎖':''}" aria-pressed="${shown===k}">${iconFace(shown)}${locked?'<em aria-label="尚未解鎖">🔒</em>':picked?'<em aria-hidden="true">✓</em>':''}</button>`;
      }).join('')}${pickUI?'<div class="pvNoMatch" hidden>找不到符合的幹員</div>':''}</div></div>
    </div><article class="pvDossier pvPlate">${pvDossier257(k,picks)}</article></div>`;
  }else if(st===4){
    body=pvGearBody257(side,inv,cap,used);
  }else if(st===5){
    if(preview311){
      const t=cfg.timer||0;
      body=`<div class="pvTiming311">
        <div class="clockList311">${PV_CLOCK257.map(([sec,name])=>`<button ${selected(sec===t,`data-tm="${sec}"`)}><i>${WZI.clock(sec)}</i><b>${name}</b>${sec?'<span>每名幹員</span>':''}<strong>${sec||'∞'}${sec?'<small> 秒</small>':''}</strong></button>`).join('')}</div>
        <section class="clockDemo311" aria-live="polite"><div class="watch311" aria-hidden="true">
          <img alt="" src="img/ui/clock-v311/watch.png">
          <div class="watchPlane311">
            <svg class="watchHand311" style="transform:rotate(${dialAngle311(t)}deg)" viewBox="-250 -250 500 500">
              <path fill="#18191d" d="M0 -162 L4 -130 L4 -127 L-4 -127 L-4 -130Z M0 -91 L4 -80 L3 29 A7 7 0 1 1 -3 29 L-4 -80Z"/>
              <path fill="#b1230e" d="M0 -163 L5 -128 L-5 -128Z"/>
              <circle r="12" fill="#242226" stroke="#090b0f" stroke-width="2"/>
              <circle r="7" fill="#dfac61" stroke="#804419" stroke-width="2"/>
              <circle r="2.5" fill="#221716"/>
            </svg>
          </div>
        </div>
        <div class="clockDial311"><small>${t?'五人在場時的每輪時間':'不計時'}</small><strong>${t?fmtClock(t*5000):'∞'}</strong></div>
        <p>${t?'兩個啟動階段共用，依每輪在場人數計算。':'第一次玩建議不計時。'}</p></section>
      </div>`;
    }else body=`<div class="pvTimer"><p>每輪時間 = 在場幹員數 × 秒數，兩個啟動階段共用。第一次玩建議不計時。</p><div>${PV_CLOCK257.map(([t,n])=>`<button ${selected((cfg.timer||0)===t,`data-tm="${t}"`)}><b>${n}</b><strong>${t||'∞'}${t?'<small> 秒</small>':''}</strong>${t?'<span>每名幹員</span>':''}</button>`).join('')}</div></div>`;
  }else{
    const edit=(i,label,value,icon)=>`<button data-wz-edit="${i}" class="pvUtility"><i>${icon}</i><span><small>${label}</small><b>${value}</b></span></button>`;
    const timer=PV_CLOCK257.find(([t])=>t===(cfg.timer||0))||PV_CLOCK257[0];
    body=`<div class="pvReview"><div class="pvReviewInfo">
      <div class="pvRecap pvPlate">${edit(0,'陣營',side==='A'?'進攻方':'防守方',emblem(side))}${edit(1,'任務',mis==='hostage'?'人質':'炸彈',mis==='hostage'?WZI.hostageIc:WZI.bombIc)}${edit(2,'地圖',MAPS[mk].name,`<img src="${mapThumb(mk)}" alt="">`)}${edit(5,'計時',timer[1]+(timer[0]?` ${timer[0]} 秒`:''),WZI.clock(timer[0]))}</div>
      <section class="pvPlate"><header><b>幹員</b></header><div class="pvReviewOps">${picks.map(k=>`<div class="pvFace">${portrait(k)}</div>`).join('')}</div></section>
      <section class="pvPlate"><header><b>裝備</b></header><div class="pvReviewGear">${Object.keys(INV[side]).filter(k=>inv[k]>0).map(k=>`<span title="${INV[side][k][0]}">${pvGear257(k)}<b>×${inv[k]}</b></span>`).join('')||'<small>未選</small>'}</div></section>
    </div><figure class="pvReviewArt pvPlate">${mapImg(mk)}<figcaption>${MAPS[mk].name}</figcaption></figure></div>`;
  }
  el.dataset.pvStep=st;placeOnline();
  const canStep=i=>i<=WZ.seen&&WZSTEPS.slice(0,i).every(x=>x.ok());
  el.innerHTML=`<div class="pvFrame"><header class="pvHeader">
    <button id="wzBack" class="pvBack" aria-keyshortcuts="Escape"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3"/></svg><span>返回</span><kbd>Esc</kbd></button>
    <h2>對戰電腦</h2><span id="wzOnline"></span>
    </header><nav class="pvSteps" aria-label="對戰電腦設定">${WZSTEPS.map(({t},i)=>`<button data-wz-go="${i}" ${i===st?'aria-current="step"':canStep(i)?'':'disabled'}><span>${t}</span></button>`).join('')}</nav>
    <main class="pvMain">${pickUI?`<div class="pvFind" data-side="${side}"><h3>${heading}</h3>
      <button class="pvUtility" aria-pressed="false">只看已解鎖</button></div>`:`<h3>${heading}</h3>`}${body}</main>
    <footer class="pvFooter"><span>${String(st+1).padStart(2,'0')} / 07</span>
    ${preview311&&[0,1,5].includes(st)?`<div class="pvSummary311"><b>${side==='A'?'進攻方':'防守方'}</b>${st>0?`<b>${mis==='hostage'?'人質':'炸彈'}</b>`:''}${st===5?`<b>${esc(MAPS[mk].name)}</b>`:''}</div>`:''}
    ${st===3?`<button id="mfRnd" class="pvUtility pvRandom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2c5 0 8 12 13 12h3m-4-4 4 4-4 4M3 18h2c1.9 0 3.6-1.8 5-4m4-4c1.4-2.2 3.1-4 5-4h2m-4-4 4 4-4 4"/></svg><span>隨機選角</span></button>`:''}
    <button id="wzNext" class="pvGold" ${st===3||st===4||last?'data-wz-sfx':''} ${(st===3||last)&&!full?'disabled':''}>${last?'開始任務':st===3&&!full?`再選 ${5-picks.length} 名`:'下一步'}<span aria-hidden="true">›</span></button></footer></div>`;

  const on=(sel,fn)=>el.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));
  const re=()=>renderWiz();
  const go=(i,ret=null)=>{WZ.ret=ret;WZ.step=i;WZ.arm=null;re();};
  const returning=()=>WZ.ret===6&&WZSTEPS.slice(0,6).every(x=>x.ok());
  on('#wzBack',()=>{if(returning())go(6);else if(st)go(st-1);else{WZ.ret=null;el.hidden=true;goTitle();}menuSync250();});
  on('#wzNext',()=>{
    if((st===3||last)&&!WZSTEPS[3].ok())return;
    if(st===3)SFX.play('briefing-roster',1,0);
    if(st===4)SFX.play('gear-case',1,0);
    if(last){SFX.play('briefing-start',1,0);WZ.ret=null;el.hidden=true;newGame();return;}
    const dest=returning()?6:st+1;
    go(dest);
    if(st===4&&dest===5&&cfg.mission!=='occupy')wzTimingFlash(el);
  });
  on('[data-wz-go]',b=>{const i=+b.dataset.wzGo;if(i!==st&&canStep(i))go(i);});
  on('[data-wz-edit]',b=>go(+b.dataset.wzEdit,6));
  on('[data-wz-side]',b=>{if(cfg.side===b.dataset.wzSide){if(preview311)choiceFx311(el);return;}cfg.side=b.dataset.wzSide;WZ.cur=null;WZ.seen=Math.min(WZ.seen,2);if(!WZSTEPS[3].ok())WZ.ret=null;re();if(preview311)choiceFx311(el);});
  on('[data-wz-mis]',b=>{cfg.mission=b.dataset.wzMis;re();if(preview311)choiceFx311(el);});
  on('[data-wz-map]',b=>{cfg.map=b.dataset.wzMap;re();});
  on('[data-tm]',b=>{if(preview311)return selectClock311(el,b);cfg.timer=+b.dataset.tm;re();});
  on('[data-pvslot]',b=>{picks.splice(+b.dataset.pvslot,1);re();});
  if(st===3){
    const dossier=el.querySelector('.pvDossier'),cards=el.querySelectorAll('.pvOpGrid [data-k]');
    if(pickUI){
      const roster=el.querySelector('.pvRosterBox');
      roster.querySelector('.pvRosterHead').after(el.querySelector('.pvFind'));
      el.querySelector('.pvFooter').prepend(el.querySelector('.pvSlots'));
      const stage=el.querySelector('.pvMain');
      stage.dataset.side=side;
      stage.style.setProperty('--arena','url("'+pvMapArt257(mk)+'")');
      // v361: the search box was removed; only the unlocked filter remains.
      const toggle=el.querySelector('.pvFind button');
      const empty=el.querySelector('.pvNoMatch');
      cards.forEach(b=>b.title=pvName257(b.dataset.k));
      const filter=()=>{
        const only=toggle.getAttribute('aria-pressed')==='true';
        cards.forEach(b=>b.hidden=only&&b.classList.contains('locked'));
        empty.hidden=[...cards].some(b=>!b.hidden);
      };
      if(previous){
        toggle.setAttribute('aria-pressed',previous.querySelector('button').getAttribute('aria-pressed'));
      }
      toggle.onclick=()=>{toggle.setAttribute('aria-pressed',toggle.getAttribute('aria-pressed')!=='true');filter();};
      filter();
    }
    dossier.onclick=e=>{
      if(!e.target.closest('#mfAdd'))return;
      const k=WZ.cur,i=picks.indexOf(k);
      if(i>=0)picks.splice(i,1);else if(pvCanAdd257(k,picks))picks.push(k);else return;
      re();
    };
    cards.forEach(b=>{
      const k=b.dataset.k;
      b.onclick=()=>{
        if(WZ.cur===k){if(mobile)dossier.querySelector('#mfAdd')?.click();return;}
        WZ.cur=k;
        cards.forEach(card=>{const current=card===b;card.classList.toggle('current',current);card.setAttribute('aria-pressed',current);});
        dossier.innerHTML=pvDossier257(k,picks);
      };
      if(!mobile)b.ondblclick=e=>{
        if(e.button!==0||!pvCanAdd257(k,picks))return;
        picks.push(k);
        re();
      };
    });
  }
  if(mobile&&st===4){
    el.querySelector('.pvFooter').prepend(el.querySelector('#mfRnd'));
    el.querySelectorAll('.pvGearRow').forEach(row=>{
      const info=row.querySelector('div');
      info.tabIndex=0;info.setAttribute('role','button');
      info.onclick=()=>whyTip(info.querySelector('b').innerText,info.querySelector('small').textContent);
      info.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();info.click();}};
    });
  }
  pvGearBind257(el,side,inv,cap);
  on('#mfRnd',b=>{
    const restoreFocus=document.activeElement===b,before={...cfg.inv[side]};
    if(st===3){cfg.picks[side]=rndPicks(side,true);WZ.cur=cfg.picks[side][0];}
    else if(st===4)cfg.inv[side]=rndInv(side);
    re();
    if(st===4&&side==='D')pvRandom383(el,before,cfg.inv.D);
    if(restoreFocus)el.querySelector('#mfRnd')?.focus({preventScroll:true});
  });
  restore();
  if(fs){const b=[...el.querySelectorAll('button['+fs[0]+']')].find(e=>e.getAttribute(fs[0])===fs[1]&&e.getAttribute('data-d')===fs[2]);if(b&&!b.disabled)b.focus({preventScroll:true});}
  if(st===2){
    if(pvShot361(mk))maps361.forEach(k=>{const src=pvShot361(k);if(src&&!pvPre361.has(src)){const i=new Image();i.src=src;pvPre361.set(src,i);}});
    else pvDrawMap257(el,mk);
  }
  placeOnline();
  menuSync250();
}

// Escape uses the same back actions as the buttons. Capture only consumed Escape
// events so old per-dialog handlers cannot accidentally close a second layer.
function pvEsc257(e){
  if(e.key!=='Escape'||e.isComposing||e.keyCode===229||e.defaultPrevented||!matchMedia('(pointer:fine)').matches)return;
  if(e.target?.matches?.('.pvFind input')&&e.target.value)return;
  if(e.target?.closest?.('#cpNm'))return; // let the name editor cancel and keep the screen open
  const visible=el=>el&&!el.hidden&&!el.classList.contains('out')&&getComputedStyle(el).display!=='none'&&el.getClientRects().length;
  if(visible($('#boot'))||visible($('#login'))||visible($('#lgate')))return;
  const selectors={
    opsel:'#osBack',rbook:'#rbX',manual:'#manualClose',psettings:'#psClose',copAl:'#alBack',achp:'#bX'
  };
  const overlays=[...document.querySelectorAll('#opsel,#rbook,#manual,#psettings,#copAl,#achp,.psettings:has(.tsX)')]
    .filter(visible).sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0));
  const top=overlays.at(-1);
  let fn=null;
  if(top){
    const b=top.querySelector(selectors[top.id]||'.tsX');
    fn=b?()=>b.click():top.id==='achp'?()=>top.remove():null;
  }
  if(!fn&&visible($('#pk330')))fn=()=>$('#pk330 #wzBack')?.click();
  if(!fn&&G?.over){
    const b=['#anHome','#lvBack'].map(s=>$(s)).find(visible);
    if(b)fn=()=>b.click();
  }
  if(!fn&&preGame()){
    if(visible($('#wiz'))&&SCREEN==='setup')fn=()=>$('#wzBack')?.click();
    else fn=menuRoute250(true);
    if(!fn){
      const b=['#dq-x','#t-qcancel','#t-back','#t-back2','#t-back3','#t-cancel'].map(s=>$(s)).find(visible);
      if(b)fn=()=>b.click();
    }
  }
  if(!fn)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat){fn();menuSync250();}
}
addEventListener('keydown',pvEsc257,true);
PV_DESK257.addEventListener('change',()=>{const el=$('#wiz');if(SCREEN==='setup'&&el&&!el.hidden)renderWiz();});

if(phone311)pvSmall311.addEventListener('change',()=>{if(SCREEN==='setup'&&!$('#wiz')?.hidden)renderWiz();});

/* Occupy mission selection: reuse the mission artwork, preserve wizard routing. */
;(()=>{
 if(typeof occWiz434!=='function')return;
 let ctx,buffer,source;
 function playDrop(){
   if(!SFX.on)return;
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   ctx.resume().catch(()=>{});
   if(!buffer){
     const wave=new Float32Array(44100);let seed=123;
for(let i=0;i<wave.length;i++){let t=i/44100,n=(seed=seed*16807%2147483647)/1073741824-1;
function hit(start,f,d,v,noise=0,sweep=0){let u=t-start;if(u>=0)wave[i]+=v*Math.min(1,u*800)*Math.exp(-u/d)*(Math.sin(6.283*(f*u+sweep*(1-Math.exp(-u*65))))+noise*n)}
hit(0,170,.04,.43,.5,2);hit(.023,2100,.014,.13,.7);hit(.065,108,.05,.17,.1);hit(.09,1760,.06,.05);if(t>.14&&t<.4)wave[i]+=n*.065*Math.sin((t-.14)*12);hit(.4,79,.113,.57,.09,2);hit(.4,327,.075,.21,.45);hit(.406,1800,.035,.14,.55);hit(.43,1175,.11,.09);hit(.462,587,.1,.16)}

     buffer=ctx.createBuffer(1,wave.length,44100);
     buffer.copyToChannel(wave,0);
   }
   source?.stop();
   source=ctx.createBufferSource();source.buffer=buffer;
   const gain=ctx.createGain();gain.gain.value=SFX.vol*.8;
   source.connect(gain).connect(ctx.destination);source.start();
 }
 function mount(card,animate){
   const bg=card.querySelector('img');
   if(!bg||card.querySelector('.occupyDrop'))return;
   const fx=document.createElement('canvas'),g=fx.getContext('2d');
   if(!g)return;
   fx.width=1500;fx.height=652;fx.className='occupyDrop';
   fx.style.cssText=bg.style.cssText+';pointer-events:none;';
   fx.setAttribute('aria-hidden','true');
   const start=performance.now();
   let scene=document.createElement('canvas'),pole=new Path2D('M558 208 L560 54 Q555 37 565 38 Q572 38 570 54 Q650 76 690 74 L748 81 L693 118 L744 166 L630 161 L570 154 L569 208 Z')
scene.width=2000;scene.height=870
function init(){if(!bg.naturalWidth)return;let d=scene.getContext('2d');d.setTransform(2,0,0,2,0,0);d.drawImage(bg,0,0,1000,435);d.save();d.beginPath();d.rect(555,35,196,141);d.rect(555,170,18,37);d.clip();d.drawImage(bg,274,0,1000,435);d.fillStyle='#08172977';d.fillRect(555,35,196,175);d.restore();bg.after(fx);bg.style.visibility="hidden";frame()}
function paint(t){
let on=t>=0,p=x=>Math.min(1,Math.max(0,x)),u=t-.4,a=p(t/.16),r=Math.max(0,u),v=Math.exp(-r*16),j=on&&u>=0?v:0
g.save();g.setTransform(1.5+0.04*j,0,0,1.5+0.04*j,-22*j+3*j*Math.sin(104*r),-10*j+9*j*Math.cos(95*r))
g.drawImage(scene,0,0,1000,435)
g.fillStyle='rgba(2,12,26,'+(.63*(1-a))+')';g.fillRect(0,0,1000,435)
g.save();g.globalCompositeOperation='lighter';let light=g.createRadialGradient(568,150,0,568,150,310);light.addColorStop(0,'rgba(255,186,83,'+(.26*a*(1-p(t/.7)))+')');light.addColorStop(1,'#ffa20000');g.fillStyle=light;g.fillRect(0,0,1000,435);g.restore()
if(t>.13){g.save();g.translate(0,-220*(1-p((t-.13)/.27)**2));g.clip(pole);g.drawImage(bg,0,0,1000,435);g.restore()}
if(j){g.globalCompositeOperation='lighter';g.globalAlpha=j;let l=g.createRadialGradient(564,243,0,564,243,110);l.addColorStop(0,'#fff3ab');l.addColorStop(1,'#ff850000');g.fillStyle=l;g.fillRect(440,130,250,220);g.translate(564,243);g.scale(1,.035);g.fillRect(-230,-90,460,180)}g.restore()}

   function frame(){
     if(!card.isConnected)return;
     const t=animate?(performance.now()-start)/1000:-1;
     paint(t);
     if(animate&&t<.84)requestAnimationFrame(frame);
     else if(animate){fx.remove();bg.style.visibility='';}
   }
   if(bg.naturalWidth)init();else bg.addEventListener('load',init,{once:true});
 }
 const original=occWiz434;
 let selecting=false;
 occWiz434=function(...args){
   const result=original.apply(this,args);
   const card=document.querySelector('#wiz [data-wz-mis="occupy"]');
   if(!card||card.dataset.dropReady)return result;
   card.dataset.dropReady='1';
   const select=card.onclick;
   card.onclick=function(e){
     try{playDrop()}catch(err){console.warn('Occupy audio',err)}
     selecting=true;
     try{return select.call(this,e)}finally{selecting=false}
   };
   if(!card.classList.contains('on'))mount(card,false);
   else if(selecting&&!matchMedia('(prefers-reduced-motion: reduce)').matches)mount(card,true);
   return result;
 };
})();
