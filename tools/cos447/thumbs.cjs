// render card thumbnails with the game's own three.js setup and save them
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com|emqx|hivemq|firebase|googleapis|apis\.google/,r=>r.abort());
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof cosOpen431==='function'&&R3&&R3.renderer,null,{timeout:90000});
const out=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const S=256;const cv=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(S,S,false);r.setClearColor(0,0);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;
 const sc=new THREE.Scene();const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;const l=new THREE.DirectionalLight(0xfff1dc,1.5);l.position.set(-3,6,5);sc.add(l,new THREE.AmbientLight(0xffffff,.3));
 const cam=new THREE.PerspectiveCamera(30,1,.05,20);const res={};
 const shot=async(o,name,cp,lk)=>{sc.add(o);cam.position.set(...cp);cam.lookAt(...lk);cam.updateMatrixWorld();await w(50);r.render(sc,cam);res[name]=cv.toDataURL('image/png');sc.remove(o);};
 if(0)for(const [id] of COS431.base){let o;if(id){o=cosBase443(id);await o.ready;}else{o=new THREE.Group();const m=new THREE.Mesh(new THREE.CylinderGeometry(.37,.4,.06,48),new THREE.MeshStandardMaterial({color:0x141618,roughness:.38,metalness:.1}));m.position.y=.03;o.add(m);}
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.355,.355,.004,48),new THREE.MeshStandardMaterial({color:0x26292c,roughness:.85}));d.position.y=.062;if(!id)o.add(d);
  await shot(o,'th_'+(id||'b_std'),[0,.85,1.45],[0,.12,0]);}
 for(const id of ['d_relic','d_polar','d_sector','d_jade']){const geo=new THREE.RoundedBoxGeometry(DIE_S,DIE_S,DIE_S,4,.13);const mats=id?cosDie431(dieMats('O'),id,'O'):dieMats('O');await new Promise(res=>id?cosWhen443([0,1,2,3,4,5].slice(0,COSDS443[id].sheets).map(k=>id+'_ice'+k).concat(['Y','O','R'].flatMap(L=>[1,2,3].map(v=>id+'_b'+v+L)),[0,1,2,3].map(v=>id+'_'+v+'_n'),COSDS443[id].tint?[id+'_mask']:[]),res):res());await w(300);
  const m=new THREE.Mesh(geo,mats);if(id){await cosDD446(COSDS443[id].set);cosDress446(m,mats);}m.rotation.set(.5,.78,0);const g=new THREE.Group();g.add(m);await shot(g,'th_'+(id||'d_std'),[0,.3,id?2.85:2.6],[0,0,0]);}
 return res;});
for(const [k,v] of Object.entries(out))fs.writeFileSync(`img/cos447/${k}.png`,Buffer.from(v.split(',')[1],'base64'));
console.log(Object.keys(out).join(' '),errs.slice(0,5));await b.close();})();
