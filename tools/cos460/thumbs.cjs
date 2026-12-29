// card pictures for the bases, rendered with the game's three.js: node tools/cos460/thumbs.cjs
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:900,height:600}})).newPage();await p.route(/emqx|hivemq|firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('http://127.0.0.1:8016/index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof cosGlb443==='function'&&THREE.RoomEnvironment,null,{timeout:60000});
const out=await p.evaluate(async()=>{const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setSize(1024,1024,false);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;const sc=new THREE.Scene(),pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;
 const k=new THREE.DirectionalLight(0xfff1dc,1.8);k.position.set(-3,6,5);sc.add(k);const cam=new THREE.PerspectiveCamera(20,1,.1,20);cam.position.set(0,1.55,2.5);cam.lookAt(0,.10,0);const o={},cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.imageSmoothingQuality='high';
 for(const id of ['b_relic','b_polar','b_sector','b_jade']){const m=(await cosGlb443(id)).clone();m.rotation.y=.35;sc.add(m);R.render(sc,cam);g.clearRect(0,0,256,256);g.drawImage(R.domElement,0,0,256,256);o[id]=cv.toDataURL();sc.remove(m);}return o;});
for(const k in out)fs.writeFileSync(`${__dirname}/../../img/cos460/th_${k}.png`,Buffer.from(out[k].split(',')[1],'base64'));await b.close();})();
