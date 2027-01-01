// S1 BÜRO: dedektif bürosu + sorgu/teşhis duvarı (kanca, suphe, dedektif, sira, nane62, olcum62, soru, kapanis)
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,glow,puff,Tube} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
import {sapka,buyutec,olcer,cizili,parlak,duzM,kadra,sonen,tepe} from './esya.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0),LC=0x14173a;
const geri=(a,b,x,c=1.8)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const S=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b);

export function buro(env){
 const s=new THREE.Scene();
 s.environment=env;
 s.environmentIntensity=.44;
 s.background=new THREE.Color(0x10142e);
 s.fog=new THREE.Fog(0x10142e,14,38);

 // === IŞIKLAR (1 gölgeli ana ışık + yardımcı ışıklar) ===
 const hemi=new THREE.HemisphereLight(0x93adff,0x1d1738,1.08);
 s.add(hemi);
 const key=new THREE.DirectionalLight(0xffe6ba,2.35);
 key.position.set(2.8,5.5,6.2);
 key.castShadow=true;
 key.shadow.mapSize.set(2048,2048);
 const sc=key.shadow.camera;sc.left=sc.bottom=-6.5;sc.right=sc.top=6.5;sc.near=1;sc.far=28;
 key.shadow.normalBias=.02;key.shadow.radius=3.5;
 s.add(key,key.target);

 const rim=new THREE.DirectionalLight(0x5d82ff,1.3);
 rim.position.set(-4.5,3.8,-3.5);
 s.add(rim);

 const lampLight=new THREE.PointLight(0xffcb66,0,11,1.35);
 s.add(lampLight);

 const mintLight=new THREE.PointLight(0x38f2a8,0,14,1.25);
 s.add(mintLight);

 // === GRUPLAR ===
 const OFIS=new THREE.Group(),SIRA=new THREE.Group();
 s.add(OFIS,SIRA);

 // ==================== 1. DEDEKTİF BÜROSU DEKORU ====================
 const duvarT=tex(cv(1024,1024,g=>{
  const bg=g.createLinearGradient(0,0,0,1024);
  bg.addColorStop(0,'#171e46');bg.addColorStop(.52,'#21295c');bg.addColorStop(1,'#121636');
  g.fillStyle=bg;g.fillRect(0,0,1024,1024);
  // ahşap lambri alt kısım
  g.fillStyle='#261d3d';g.fillRect(0,700,1024,324);
  g.fillStyle='#45335e';g.fillRect(0,690,1024,18);
  for(let x=0;x<1024;x+=64){g.fillStyle='rgba(10,12,30,.35)';g.fillRect(x,708,5,316)}
  // jaluzi ışığı pencere izi (sıcak sarı çapraz şeritler)
  g.save();
  g.translate(512,390);g.rotate(-.17);
  const gr=g.createRadialGradient(0,0,40,0,0,480);
  gr.addColorStop(0,'rgba(255,216,110,.62)');
  gr.addColorStop(.62,'rgba(255,192,82,.28)');
  gr.addColorStop(1,'rgba(255,180,70,0)');
  g.fillStyle=gr;
  for(let y=-320;y<=320;y+=54)g.fillRect(-430,y,860,29);
  g.restore();
 }));
 const ofisDuvar=mesh(new THREE.PlaneGeometry(18,12),std(0xffffff,.88,0,{map:duvarT,emissive:0xffcc66,emissiveMap:duvarT,emissiveIntensity:.2}),[0,4.2,-3.0],OFIS);
 ofisDuvar.castShadow=false;

 // Yan jaluzi pencere çerçevesi (sol arkada)
 const pencere=new THREE.Group();pencere.position.set(-2.35,2.55,-2.92);OFIS.add(pencere);
 const pMat=parlak(0x2d2444,.65);
 cizili(new THREE.BoxGeometry(1.9,2.5,.12),pMat,[0,0,0],pencere,'.018');
 mesh(new THREE.PlaneGeometry(1.66,2.26),duzM(0x253573),[0,0,.07],pencere).castShadow=false;
 mesh(new THREE.PlaneGeometry(1.64,2.24),duzM(0xffd27a,{transparent:true,opacity:.36}),[0,0,.075],pencere).castShadow=false;
 for(let i=0;i<10;i++){
  const c=mesh(new THREE.BoxGeometry(1.68,.085,.06),parlak(0x3a2f56,.6),[0,-.95+i*.21,.11],pencere);
  c.rotation.x=.32;c.castShadow=false;
 }

 // Sağ arkada dosya dolabı
 const dolap=new THREE.Group();dolap.position.set(2.15,0,-2.45);dolap.rotation.y=-.24;OFIS.add(dolap);
 cizili(new RoundedBoxGeometry(1.25,2.65,.86,3,.05),parlak(0x2b3661,.55),[0,1.325,0],dolap,'.02');
 for(let i=0;i<3;i++){
  const y=.48+i*.8;
  cizili(new RoundedBoxGeometry(1.06,.68,.08,2,.02),parlak(0x36457a,.5),[0,y,.43],dolap,'.014');
  mesh(new THREE.BoxGeometry(.28,.065,.06),std(0xf3c34a,.3,.7),[0,y+.07,.49],dolap);
 }

 // Büro zemini
 const ofisZem=mesh(new THREE.PlaneGeometry(24,20).rotateX(-PI/2),std(0x1a1732,.85),[0,-.01,2],OFIS);
 ofisZem.castShadow=false;

 // Dedektif masası
 const masaT=tex(cv(512,512,g=>{
  g.fillStyle='#633a26';g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=6){
   g.fillStyle=y%12?'rgba(42,20,12,.22)':'rgba(138,84,50,.2)';
   g.fillRect(0,y,512,4);
  }
 }));
 const masa=new THREE.Group();OFIS.add(masa);
 const MASA_Y=.88;
 cizili(new RoundedBoxGeometry(4.2,.14,1.75,4,.04),parlak(0xffffff,.55,{map:masaT,clearcoat:.35}),[0,MASA_Y-.07,.85],masa,'.02');
 cizili(new RoundedBoxGeometry(3.85,.8,1.45,3,.04),parlak(0x3d2318,.7),[0,(MASA_Y-.14)/2,.85],masa,'.02');
 mesh(new RoundedBoxGeometry(1.65,.02,1.0,2,.01),std(0x1d4650,.88),[0,MASA_Y+.01,.88],masa).castShadow=false;

 // Klasik dedektif masa lambası
 const lamba=new THREE.Group();masa.add(lamba);
 cizili(new THREE.CylinderGeometry(.22,.28,.08,24),std(0xe6b545,.3,.72),[0,.04,0],lamba,'.014');
 cizili(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.07,0),V(.04,.46,-.04),V(-.05,.86,.04),V(-.24,.92,.12)]),24,.032,12),std(0xe6b545,.3,.72),[0,0,0],lamba,'.012');
 const baslik=new THREE.Group();baslik.position.set(-.34,.86,.15);baslik.rotation.set(.35,.2,.55);lamba.add(baslik);
 cizili(new THREE.ConeGeometry(.32,.26,28,1,true),parlak(0x217a5e,.35,{side:THREE.DoubleSide}),[0,0,0],baslik,'.015');
 const ampulMat=std(0xfff3c4,.2,0,{emissive:0xffd066,emissiveIntensity:2.2});
 mesh(S(.095,16,12),ampulMat,[0,-.07,0],baslik).castShadow=false;
 const lambaKoniMat=new THREE.MeshBasicMaterial({color:0xffd87a,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
 const lambaKoni=mesh(new THREE.ConeGeometry(.95,1.55,24,1,true),lambaKoniMat,[0,-.84,0],baslik);lambaKoni.castShadow=false;
 lamba.position.set(-1.12,MASA_Y,.78);

 // Dava dosyası (kapanis)
 const dosya=new THREE.Group();dosya.position.set(-.05,MASA_Y+.022,.92);masa.add(dosya);
 const dKapakM=parlak(0xd9a86c,.65);
 cizili(new RoundedBoxGeometry(.72,.025,.56,2,.008),dKapakM,[0,.012,0],dosya,'.01');
 const sayfaT=tex(cv(256,256,g=>{
  g.fillStyle='#fbf4e4';g.fillRect(0,0,256,256);
  g.fillStyle='#e87a7a';g.fillRect(34,0,3,256);
  g.fillStyle='#9db4d4';
  for(let y=34;y<230;y+=24)g.fillRect(20,y,216,3);
  g.strokeStyle='#394366';g.lineWidth=4;g.lineCap='round';
  for(let i=0;i<3;i++){
   g.beginPath();const y=52+i*24;g.moveTo(46,y);
   for(let x=56;x<175-i*25;x+=14)g.lineTo(x,y+sin(x*.4+i)*4);
   g.stroke();
  }
 }));
 mesh(new THREE.PlaneGeometry(.62,.48).rotateX(-PI/2),std(0xffffff,.85,0,{map:sayfaT}),[0,.028,0],dosya).castShadow=false;
 const dUstPivot=new THREE.Group();dUstPivot.position.set(-.36,.026,0);dosya.add(dUstPivot);
 cizili(new RoundedBoxGeometry(.72,.02,.56,2,.008),dKapakM,[.36,.01,0],dUstPivot,'.01');
 mesh(new RoundedBoxGeometry(.16,.02,.18,2,.006),dKapakM,[.74,.01,-.14],dUstPivot);

 // Kalem (kapanis — uç -Y'de, doğru yönde!)
 const kalem=new THREE.Group();
 cizili(new THREE.CylinderGeometry(.026,.026,.44,12),parlak(0xf7c948,.35),[0,0,0],kalem,'.008');
 cizili(new THREE.ConeGeometry(.026,.11,12),parlak(0xfde6c4,.6),[0,-.275,0],kalem,'.007');
 mesh(new THREE.ConeGeometry(.011,.042,10),duzM(0x14173a),[0,-.32,0],kalem);
 cizili(new THREE.CylinderGeometry(.028,.028,.065,12),parlak(0xf2798f,.5),[0,.245,0],kalem,'.007');

 // Şüphe sahnesi için jaluzi gölge + altın ışık şeritleri (gözleri patlatmadan sinematik noir)
 const jalBarlar=new THREE.Group();OFIS.add(jalBarlar);
 const jalDarkMat=new THREE.MeshBasicMaterial({color:0x070a1c,transparent:true,opacity:.32,depthWrite:false,fog:false});
 const jalGoldMat=new THREE.MeshBasicMaterial({color:0xffc64d,transparent:true,opacity:.11,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 const jalBars=[];
 for(let i=0;i<6;i++){
  const d=new THREE.Mesh(new THREE.PlaneGeometry(6.5,.16),jalDarkMat);
  d.position.set(0,.8+i*.34,1.32);d.rotation.z=-.14;jalBarlar.add(d);
  const g=new THREE.Mesh(new THREE.PlaneGeometry(6.5,.12),jalGoldMat);
  g.position.set(0,.97+i*.34,1.34);g.rotation.z=-.14;jalBarlar.add(g);
  jalBars.push({d,g});
 }

 // ==================== 2. KÜRDAN + IK KOLLAR + ŞAPKA + EŞYALAR ====================
 const q=kurdan();s.add(q);
 const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;
 q.uc.children[0].children[0].visible=false;
 const SIL=new THREE.CylinderGeometry(.072,.072,1,18,1,true);
 for(const g of q.kollar){
  for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}
  cizili(S(.073,16,12),kurk,[0,0,0],g,'.016');
  cizili(S(.073,16,12),kurk,[0,0,0],g.dirsek,'.016');
 }
 const pati=q.kollar.map((g,i)=>{
  const yn=i?-1:1;
  const ayak=new THREE.Group(),par=new THREE.Group();
  g.el.add(ayak,par);
  for(const[x,y]of[[-.068,.072],[0,.098],[.068,.072]])cizili(S(.044,14,10),krem,[x,y,.012],ayak,'.009');
  const ped=mesh(S(.052,14,10),std(KR.pembe,.7),[0,-.018,.09],ayak);ped.scale.set(1.1,.9,.45);
  cizili(new THREE.CapsuleGeometry(.042,.15,6,12),krem,[yn*.048,.16,.01],par,'.011');
  for(const[x,y]of[[-.015,.085],[-.07,.06]])cizili(S(.045,14,10),krem,[yn*x,y,.03],par,'.009');
  return{ayak,par};
 });

 const kol=(i,E,H,Q)=>{
  const g=q.kollar[i],d=g.dirsek;
  const a=V(...E).sub(g.position),b=V(...H).sub(V(...E));
  const la=Math.max(.08,a.length()),lb=Math.max(.08,b.length());
  g.quaternion.setFromUnitVectors(NY,a.normalize());
  d.quaternion.setFromUnitVectors(NY,b.normalize().applyQuaternion(g.quaternion.clone().invert()));
  g.children[0].scale.y=la;g.children[0].position.y=-la/2;d.position.y=-la;
  d.children[0].scale.y=lb;d.children[0].position.y=-lb/2;g.el.position.y=-lb;
  g.el.quaternion.copy(g.quaternion).multiply(d.quaternion).invert().multiply(Q||eu(0,0,0));
 };
 const DIN=[[[-.56,.68,.12],[-.58,.44,.26]],[[.56,.68,.12],[.58,.44,.26]]];
 const govdeN=v=>{q.updateMatrixWorld(true);return q.govde.worldToLocal(v.clone())};

 // Dedektif şapkası (kafada + uçan kopya)
 const hat=sapka();
 q.kafa.add(hat);
 const HAT_P=hat.position.clone(),HAT_R=hat.rotation.clone(),HAT_S=hat.scale.x;

 const hatFly=sapka();
 // Şapkanın içi: AYDINLIK bordo saten astar, dikiş kıvrımları ve ortada küçük sarı yıldız arması
 const hatIcCapT=tex(cv(512,512,g=>{
  const cx=256,cy=256;
  // Aydınlık bordo saten taban
  const bg=g.createRadialGradient(cx,cy,18,cx,cy,256);
  bg.addColorStop(0,'#b8294c');
  bg.addColorStop(.42,'#9c1e3e');
  bg.addColorStop(.78,'#7c1530');
  bg.addColorStop(1,'#5e0e24');
  g.fillStyle=bg;g.fillRect(0,0,512,512);
  // Saten kumaş kıvrımları (radyal parlak/koyu pililer)
  for(let i=0;i<24;i++){
   const a=i/24*Math.PI*2;
   g.save();g.translate(cx,cy);g.rotate(a);
   const gr=g.createLinearGradient(0,-22,0,22);
   gr.addColorStop(0,'rgba(48,6,18,0)');
   gr.addColorStop(.32,'rgba(255,155,180,.26)');
   gr.addColorStop(.5,'rgba(255,195,210,.36)');
   gr.addColorStop(.68,'rgba(55,8,22,.28)');
   gr.addColorStop(1,'rgba(48,6,18,0)');
   g.fillStyle=gr;
   g.beginPath();g.moveTo(46,0);g.lineTo(256,-26);g.lineTo(256,26);g.closePath();g.fill();
   g.restore();
  }
  // Dikiş kıvrım çizgileri (radyal dikişler + dairesel dikiş halkaları)
  g.strokeStyle='rgba(255,218,165,.42)';g.lineWidth=2.5;g.setLineDash([9,7]);
  for(let i=0;i<8;i++){
   const a=i/8*Math.PI*2;
   g.beginPath();g.moveTo(cx+Math.cos(a)*68,cy+Math.sin(a)*68);g.lineTo(cx+Math.cos(a)*248,cy+Math.sin(a)*248);g.stroke();
  }
  for(const rad of[120,185,232]){g.beginPath();g.arc(cx,cy,rad,0,7);g.stroke()}
  g.setLineDash([]);
  // Ortada küçük sarı yıldız arması (dikişli arma zemin + sarı yıldız)
  g.fillStyle='#590d22';g.beginPath();g.arc(cx,cy,32,0,7);g.fill();
  g.strokeStyle='#f7cc4d';g.lineWidth=3.5;g.beginPath();g.arc(cx,cy,30,0,7);g.stroke();
  g.strokeStyle='rgba(255,238,175,.78)';g.lineWidth=1.8;g.setLineDash([4,3.5]);g.beginPath();g.arc(cx,cy,25,0,7);g.stroke();
  g.setLineDash([]);
  // 5 köşeli parlak sarı yıldız
  g.fillStyle='#ffd84d';g.strokeStyle='#b87a14';g.lineWidth=1.8;g.lineJoin='round';
  g.beginPath();
  for(let i=0;i<10;i++){
   const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:19;
   const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
   i?g.lineTo(x,y):g.moveTo(x,y);
  }
  g.closePath();g.fill();g.stroke();
 }));
 const hatIcWallT=tex(cv(512,256,g=>{
  const gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#9e2040');gr.addColorStop(.5,'#b82b4f');gr.addColorStop(.82,'#7c1632');gr.addColorStop(1,'#4d1c16');
  g.fillStyle=gr;g.fillRect(0,0,512,256);
  for(let x=0;x<512;x+=32){
   const sg=g.createLinearGradient(x,0,x+32,0);
   sg.addColorStop(0,'rgba(45,5,16,.24)');sg.addColorStop(.45,'rgba(255,175,195,.26)');sg.addColorStop(1,'rgba(45,5,16,.24)');
   g.fillStyle=sg;g.fillRect(x,0,32,210);
  }
  // Ter bandı (alt kenarda sıcak deri şerit + altın dikiş)
  g.fillStyle='#5c2d1e';g.fillRect(0,206,512,50);
  g.strokeStyle='rgba(255,220,150,.55)';g.lineWidth=3;g.setLineDash([10,7]);
  g.beginPath();g.moveTo(0,214);g.lineTo(512,214);g.stroke();
  g.beginPath();g.moveTo(0,198);g.lineTo(512,198);g.stroke();
 }));
 // y=0.38'de durur: dış fötr tepesinin 0.43'teki çöküntüsünün tamamen altında kalır!
 const hatIcWall=mesh(new THREE.CylinderGeometry(.59,.65,.36,36,1,true),duzM(0xffffff,{map:hatIcWallT,side:THREE.BackSide}),[0,.20,0],hatFly);
 hatIcWall.castShadow=false;
 const hatIcCap=mesh(new THREE.CircleGeometry(.595,36).rotateX(PI/2),duzM(0xffffff,{map:hatIcCapT,side:THREE.DoubleSide}),[0,.38,0],hatFly);
 hatIcCap.castShadow=false;
 s.add(hatFly);

 // Kanca 0-1.7 için kocaman mutlu D-şekilli gülümseme + göz ışıltıları
 const mutluGulus=new THREE.Group();
 q.agiz.add(mutluGulus);
 const gSh=new THREE.Shape();
 gSh.moveTo(-.20,.05);gSh.quadraticCurveTo(0,.01,.20,.05);gSh.quadraticCurveTo(.19,-.16,0,-.18);gSh.quadraticCurveTo(-.19,-.16,-.20,.05);
 const gExt=new THREE.ExtrudeGeometry(gSh,{depth:.025,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:2});
 mesh(gExt,duzM(LC),[0,0,-.012],mutluGulus).scale.set(1.08,1.12,1);
 mesh(gExt,parlak(0x6e1428,.5),[0,0,.002],mutluGulus);
 // Üst beyaz diş şeridi
 const dSh=new THREE.Shape();
 dSh.moveTo(-.16,.038);dSh.quadraticCurveTo(0,.006,.16,.038);dSh.lineTo(.145,-.018);dSh.quadraticCurveTo(0,-.038,-.145,-.018);dSh.closePath();
 mesh(new THREE.ShapeGeometry(dSh),duzM(0xffffff),[0,0,.034],mutluGulus);
 // Sevimli pembe dil
 const dlM=mesh(S(.078,16,12),parlak(0xf26b82,.45),[0,-.105,.026],mutluGulus);
 dlM.scale.set(1.25,.65,.38);
 mutluGulus.visible=false;

 // Göz ışıltıları (kanca 0-1.7)
 const gozParilti=q.goz.map(g=>{
  const p=new THREE.Group();g.bebek.add(p);
  mesh(S(.028,10,8),duzM(0xffffff),[-.048,.052,.048],p).castShadow=false;
  mesh(S(.016,10,8),duzM(0xfff5c0),[.045,-.042,.046],p).castShadow=false;
  p.visible=false;
  return p;
 });

 // Not tahtası (sira/nane62/olcum62 ön plandaki Kürdan'ın elinde)
 const notTahta=new THREE.Group();
 cizili(new RoundedBoxGeometry(.46,.58,.034,2,.012),parlak(0xa6693a,.62),[0,.22,0],notTahta,'.012');
 const notKagitT=tex(cv(256,320,g=>{
  g.fillStyle='#fff9ec';g.fillRect(0,0,256,320);
  g.fillStyle='#e5c998';g.fillRect(24,28,208,6);
  for(let i=0;i<6;i++){
   const y=62+i*38;
   g.strokeStyle='#3b4a78';g.lineWidth=4;g.strokeRect(26,y-12,20,20);
   if(i<4){
    g.strokeStyle='#2bb866';g.lineWidth=5;g.beginPath();g.moveTo(30,y-2);g.lineTo(36,y+5);g.lineTo(48,y-10);g.stroke();
   }
   g.fillStyle='#6c7ba6';g.fillRect(58,y-4,155-(i%3)*26,7);
  }
 }));
 mesh(new THREE.PlaneGeometry(.38,.47),std(0xffffff,.85,0,{map:notKagitT}),[0,.2,.02],notTahta).castShadow=false;
 cizili(new RoundedBoxGeometry(.18,.07,.045,2,.01),std(0xdce3ee,.28,.75),[0,.49,.018],notTahta,'.009');
 cizili(new THREE.TorusGeometry(.035,.012,8,16),std(0xf3c34a,.25,.75),[0,.53,.018],notTahta,'.006');
 q.kollar[0].el.add(notTahta);
 notTahta.position.set(0,.02,.04);
 notTahta.rotation.set(0,0,0);

 // Büyüteç (sağ elde: sap 0,0,0; mercek +Y'de y=.62 -> rotation 0,0,0!)
 const buy=buyutec();
 q.kollar[1].el.add(buy);
 buy.position.set(0,.02,.04);
 buy.rotation.set(0,0,0);

 // Kalem sağ elde
 q.kollar[1].el.add(kalem);
 kalem.position.set(0,.02,.05);
 kalem.rotation.set(0,0,0);

 // Kanca sahnesindeki burun ölçer + burun hortumu
 const olc1=olcer();
 s.add(olc1);
 cizili(new THREE.CapsuleGeometry(.055,.24,8,14),parlak(0x1b1f4b,.4),[0,-.65,-.06],olc1,'.012');
 const hortum=new Tube(.028,parlak(0x4fd37a,.35),s,40,10);
 const burunKlips=cizili(new THREE.TorusGeometry(.092,.024,10,24),parlak(0x1f8f96,.35),[0,-.165,.685],q.kafa,'.008');

 // Hapşırık tozları + hız çizgileri
 const toz=[...Array(10)].map(()=>{const p=puff(0xeef6ff,.45,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const cizM=duzM(0xfff4d6);
 const ciz=[...Array(8)].map(()=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(.02,.28,4,8),cizM);s.add(m);return m});

 // ==================== 3. TEŞHİS DUVARI + 62 NEZLELİ KİŞİ ====================
 const siraDuvarT=tex(cv(1024,1024,g=>{
  // Sıcak, dengeli aydınlık sorgu/teşhis duvarı (patlamadan renkleri öne çıkarır)
  const gr=g.createLinearGradient(0,0,0,1024);
  gr.addColorStop(0,'#272b52');gr.addColorStop(.48,'#3d3e6e');gr.addColorStop(1,'#26284c');
  g.fillStyle=gr;g.fillRect(0,0,1024,1024);
  // Üstten iki sıcak sahne ışığının duvardaki yumuşak altın havuzları
  for(const sx of[305,719]){
   const rad=g.createRadialGradient(sx,260,25,sx,450,410);
   rad.addColorStop(0,'rgba(255,222,148,.46)');
   rad.addColorStop(.55,'rgba(255,198,120,.18)');
   rad.addColorStop(1,'rgba(255,180,100,0)');
   g.fillStyle=rad;g.fillRect(0,0,1024,1024);
  }
  // Boy ölçüm çizgileri (sıcak krem/altın çizgiler)
  for(let y=100;y<960;y+=42){
   const ana=(y-100)%126===0;
   g.fillStyle=ana?'rgba(255,240,205,.46)':'rgba(235,220,192,.16)';
   g.fillRect(0,y,1024,ana?5:2);
   if(ana){
    g.fillStyle='rgba(255,206,102,.65)';
    for(let x=64;x<1024;x+=128)g.fillRect(x,y-8,6,21);
   }
  }
 }));
 const siraDuvar=mesh(new THREE.PlaneGeometry(18,12),std(0xffffff,.82,0,{map:siraDuvarT,emissive:0xffd494,emissiveMap:siraDuvarT,emissiveIntensity:.08}),[0,4.8,-2.4],SIRA);
 siraDuvar.castShadow=false;
 const siraZem=mesh(new THREE.PlaneGeometry(24,18).rotateX(-PI/2),std(0x22264a,.78),[0,-.01,4.0],SIRA);
 siraZem.castShadow=false;

 // Üstten iki sahne ışığı (armatür + yumuşak sıcak ışık huzmesi)
 const spotKoniM=new THREE.MeshBasicMaterial({color:0xffdd94,transparent:true,opacity:.085,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
 for(const sx of[-1.25,1.25]){
  const sp=new THREE.Group();sp.position.set(sx,4.9,.65);sp.rotation.z=sx<0?-.09:.09;SIRA.add(sp);
  cizili(new THREE.CylinderGeometry(.14,.26,.34,18),parlak(0x202444,.4),[0,0,0],sp,'.012');
  mesh(S(.14,14,10),duzM(0xfff2c6),[0,-.16,0],sp).castShadow=false;
  const kn=mesh(new THREE.ConeGeometry(1.65,4.9,24,1,true),spotKoniM,[0,-2.6,0],sp);kn.castShadow=false;
 }

 // 62 sevimli nezleli kişi — InstancedMesh (TAM 62 ADET: 6 kademeli tribün/basamak, sol 31 + sağ 31)
 const N62=62;
 const C62=[];
 seed(62);
 // 5 sıra x (5+5=10) = 50 + arka sıra (6+6=12) = 62! Tüm 62 kişi yan kenarlardan taşmadan sığar!
 const rowSpec=[
  {half:5,z:2.05,y0:0.30,dx:.335,gap:.24},
  {half:5,z:1.33,y0:0.70,dx:.335,gap:.24},
  {half:5,z:0.61,y0:1.10,dx:.335,gap:.24},
  {half:5,z:-.11,y0:1.50,dx:.335,gap:.24},
  {half:5,z:-.83,y0:1.90,dx:.335,gap:.24},
  {half:6,z:-1.55,y0:2.30,dx:.325,gap:.22},
 ];
 const basamakRiserM=parlak(0x282f5c,.7);
 const basamakUstM=parlak(0x434d85,.64);
 const basamakKenarM=parlak(0xf2c56b,.4);
 for(let r=0;r<rowSpec.length;r++){
  const rs=rowSpec[r];
  const bw=r===5?4.55:4.05;
  // Basamak gövdesi + açık renkli üst yüzey + parlak sıcak ön kenar şeridi
  mesh(new THREE.BoxGeometry(bw,rs.y0,.74),basamakRiserM,[0,rs.y0/2,rs.z],SIRA).castShadow=false;
  mesh(new THREE.BoxGeometry(bw+.02,.045,.76),basamakUstM,[0,rs.y0-.015,rs.z],SIRA).castShadow=false;
  mesh(new THREE.BoxGeometry(bw+.04,.07,.06),basamakKenarM,[0,rs.y0-.02,rs.z+.37],SIRA).castShadow=false;
  // Orta ayırıcı şerit (sol 31 / sağ 31)
  mesh(new THREE.BoxGeometry(.065,.075,.78),duzM(0xffde94),[0,rs.y0-.01,rs.z],SIRA).castShadow=false;
 }
 // 5 canlı sevimli kıyafet rengi + kontrast atkı renkleri + sıcak saç tonları
 const palet=[0xf06b60,0x5aa9e6,0xf4b942,0x4ecdc4,0x9b7ede];
 const atkiPalet=[0xffe066,0xff758f,0x48cae4,0xff9f43,0x7bed9f];
 const sacPalet=[0x6e4326,0x8f5832,0x4d2e1b,0xa66b3c];
 for(let r=0;r<rowSpec.length;r++){
  const rs=rowSpec[r];
  for(const side of[-1,1]){
   for(let j=0;j<rs.half;j++){
    const x=side*(rs.gap+j*rs.dx+(rnd()-.5)*.022);
    const z=rs.z+(rnd()-.5)*.04;
    const ci=Math.floor(rnd()*palet.length);
    C62.push({
     x,z,y0:rs.y0,side,
     faz:rnd()*6.283,
     hiz:2.4+rnd()*1.3,
     hapT:36.8+rnd()*2.4,
     boy:.94+rnd()*.11,
     renk:palet[ci],
     atkiRenk:atkiPalet[(ci+1+Math.floor(rnd()*3))%atkiPalet.length],
     sacRenk:sacPalet[Math.floor(rnd()*sacPalet.length)]
    });
   }
  }
 }
 const mkI=(g,m,shadow=true,count=N62)=>{const im=new THREE.InstancedMesh(g,m,count);im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;SIRA.add(im);return im};
 // Daha sevimli oranlar: tombul gövde, atkı, DAHA BÜYÜK baş, büyük ak+bebek gözler, parlak kırmızı burun
 const iGov=mkI(new THREE.CapsuleGeometry(.13,.13,6,12),parlak(0xffffff,.5));
 const iAtki=mkI(new THREE.TorusGeometry(.138,.042,8,16).rotateX(PI/2),parlak(0xffffff,.55),false);
 const iKaf=mkI(S(.19,16,12),parlak(0xffe7c7,.52));
 const iSac=mkI(new THREE.SphereGeometry(.198,16,10,0,6.283,0,PI*.54),parlak(0xffffff,.62));
 const iBur=mkI(S(.064,12,10),parlak(0xff2c24,.15,{clearcoat:1,emissive:0xff1a10,emissiveIntensity:.45}),false);
 const iGozAkL=mkI(S(.054,10,8),duzM(0xffffff),false);
 const iGozAkR=mkI(S(.054,10,8),duzM(0xffffff),false);
 const iGozL=mkI(S(.033,10,8),duzM(0x14173a),false);
 const iGozR=mkI(S(.033,10,8),duzM(0x14173a),false);
 for(let i=0;i<N62;i++){
  iGov.setColorAt(i,new THREE.Color(C62[i].renk));
  iAtki.setColorAt(i,new THREE.Color(C62[i].atkiRenk));
  iSac.setColorAt(i,new THREE.Color(C62[i].sacRenk));
 }
 iGov.instanceColor.needsUpdate=true;
 iAtki.instanceColor.needsUpdate=true;
 iSac.instanceColor.needsUpdate=true;

 // Pastiller (nane62: sol 31 parlak yeşil, sağ 31 krem — büyük, kalın, çok belirgin!)
 const pasGeo=new THREE.CylinderGeometry(.155,.155,.075,18);
 const iPasL=mkI(pasGeo,parlak(0x00eb76,.15,{emissive:0x00c862,emissiveIntensity:.55}),false,31);
 const iPasR=mkI(pasGeo,parlak(0xfff0cc,.25,{emissive:0xd9bf8c,emissiveIntensity:.28}),false,31);

 // Sol gruptaki serin nane halkaları (kameraya doğru eğik ki çok net okunsun)
 const halkalar=[...Array(6)].map((_,i)=>{
  const m=new THREE.Mesh(new THREE.TorusGeometry(1,.052,10,48),duzM(i%2?0x45f7b8:0x82f4ff,{transparent:true,opacity:.85}));
  m.rotation.x=PI*.36;
  SIRA.add(m);return m;
 });

 // İki dev ölçer (olcum62 — x 60-1020 px içinde ikisi de tam görünür!)
 const olcL=olcer(),olcR=olcer();
 olcL.scale.setScalar(1.16);olcR.scale.setScalar(1.16);
 SIRA.add(olcL,olcR);

 const D=new THREE.Object3D();

 // ==================== ORTAK SIFIRLAMA ====================
 const reset=(mod,t,p)=>{
  OFIS.visible=mod==='ofis';
  SIRA.visible=mod==='sira';
  q.visible=mod==='ofis';
  hat.visible=mod==='ofis';
  hat.position.copy(HAT_P);hat.rotation.copy(HAT_R);hat.scale.setScalar(HAT_S);
  hatFly.visible=false;
  buy.visible=false;
  kalem.visible=false;
  notTahta.visible=false;
  mutluGulus.visible=false;
  gozParilti.forEach(p=>p.visible=false);
  olc1.visible=false;
  hortum.m.visible=false;
  burunKlips.visible=false;
  jalBarlar.visible=false;
  dosya.visible=false;
  masa.visible=true;
  masa.position.set(0,0,0);
  lamba.visible=true;
  lamba.rotation.set(0,0,0);
  lambaKoni.visible=false;
  ampulMat.emissiveIntensity=.35;
  lampLight.intensity=0;
  mintLight.intensity=0;
  olcL.visible=olcR.visible=false;
  iPasL.visible=iPasR.visible=false;
  halkalar.forEach(h=>h.visible=false);
  toz.forEach(z=>z.visible=false);
  ciz.forEach(c=>c.visible=false);

  key.color.set(0xffe6ba);key.intensity=2.35;key.position.set(2.8,5.5,6.2);key.target.position.set(0,1.2,0);
  rim.color.set(0x5d82ff);rim.intensity=1.3;
  hemi.intensity=1.08;

  if(mod==='ofis'){
   q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
   for(let i=0;i<2;i++){
    pati[i].ayak.visible=true;pati[i].par.visible=false;
    q.kollar[i].el.scale.setScalar(1);
    q.goz[i].scale.setScalar(1);
    q.goz[i].position.z=0;
    q.bacak[i].rotation.z=0;
   }
   q.poz(t,p||{});
   q.updateMatrixWorld(true);
  }
 };

 // 62 kalabalığı güncelleyen yardımcı
 const guncelle62=(t,opts={})=>{
  const {naneU=0,siraSneeze=false,shockU=0,pastilU=-1}=opts;
  let li=0,ri=0;
  for(let i=0;i<N62;i++){
   const c=C62[i],sol=c.side<0;
   let y=c.y0,sq=0,tilt=0,yaw=sin(t*c.hiz+c.faz)*.14;
   if(siraSneeze){
    const dt=t-c.hapT;
    if(dt>-.25&&dt<.45){
     if(dt<0){sq=-.18*(1+dt/.25);tilt=-.28*(1+dt/.25)}
     else{const h=tepe(0,.42,dt);y+=.28*h;sq=.22*h;tilt=.38*h}
    }
   }
   if(sol&&naneU>0){
    const zf=Math.abs(sin(t*9.2+c.faz));
    y+=.52*zf*naneU;
    sq+=.24*(zf-.35)*naneU;
    yaw+=sin(t*11+c.faz)*.26*naneU;
   }
   if(sol&&shockU>0){
    const sDrop=sonen(shockU*.5,16,6);
    y+=Math.max(0,.12*sDrop);
    sq-=.16*clamp(shockU)+.08*sDrop;
    tilt=-.2*clamp(shockU);
   }
   const sc=c.boy;
   D.position.set(c.x,y+.18*sc,c.z);
   D.rotation.set(tilt*.5,yaw,sin(t*c.hiz+c.faz)*.06);
   D.scale.set(sc*(1-sq*.35),sc*(1+sq),sc*(1-sq*.35));
   D.updateMatrix();iGov.setMatrixAt(i,D.matrix);

   // Atkı boyunda
   D.position.set(c.x,y+(.32+sq*.08)*sc,c.z+.01);
   D.rotation.set(tilt*.4,yaw,sin(t*c.hiz+c.faz)*.07);
   D.scale.set(sc,sc,sc);
   D.updateMatrix();iAtki.setMatrixAt(i,D.matrix);

   // Daha büyük sevimli baş
   const ky=y+(.50+sq*.12)*sc;
   D.position.set(c.x,ky,c.z+.02);
   D.rotation.set(tilt,yaw,sin(t*c.hiz+c.faz)*.08);
   D.scale.set(sc*1.04,sc*.97,sc*.98);
   D.updateMatrix();iKaf.setMatrixAt(i,D.matrix);

   D.position.set(c.x,ky+.035*sc,c.z-.01);
   D.rotation.set(tilt-.2,yaw,0);
   D.scale.set(sc*1.06,sc*1.0,sc*1.06);
   D.updateMatrix();iSac.setMatrixAt(i,D.matrix);

   // Parlak kırmızı burun
   D.position.set(c.x+sin(yaw)*.18*sc,ky-.03*sc,c.z+.205*sc);
   D.rotation.set(0,yaw,0);
   D.scale.setScalar(sc*(1+.08*sin(t*6+c.faz)));
   D.updateMatrix();iBur.setMatrixAt(i,D.matrix);

   // Büyük gözler: nane62'de yeşil alanlar gözlerini KOCAMAN açar!
   const kocaman=sol?Math.max(naneU*.52,shockU*.45):0;
   const akSc=sc*(1+kocaman);
   const bbSc=sc*(1+kocaman*.55);
   for(const sgn of[-1,1]){
    const gx=c.x+sgn*.068*sc+sin(yaw)*.15*sc;
    const gy=ky+.042*sc;
    D.position.set(gx,gy,c.z+.175*sc);
    D.rotation.set(0,yaw,0);D.scale.set(akSc,akSc*1.08,akSc*.48);D.updateMatrix();
    (sgn<0?iGozAkL:iGozAkR).setMatrixAt(i,D.matrix);

    D.position.set(gx,gy,c.z+.202*sc);
    D.rotation.set(0,0,0);D.scale.set(bbSc,bbSc,bbSc*.5);D.updateMatrix();
    (sgn<0?iGozL:iGozR).setMatrixAt(i,D.matrix);
   }

   if(pastilU>=0){
    const delay=(c.faz/6.283)*.34;
    const pu=clamp((pastilU-delay)/.58);
    const py=lerp(4.15,ky+.22,pu*pu);
    const vis=pu>0&&pu<.98;
    D.position.set(c.x,py,c.z+.36);
    D.rotation.set(1.15+t*3.2+c.faz*.5,t*2.4,c.faz);
    D.scale.setScalar(vis?.86:0.0001);
    D.updateMatrix();
    if(sol)iPasL.setMatrixAt(li++,D.matrix);
    else iPasR.setMatrixAt(ri++,D.matrix);
   }
  }
  for(const im of[iGov,iAtki,iKaf,iSac,iBur,iGozAkL,iGozAkR,iGozL,iGozR])im.instanceMatrix.needsUpdate=true;
  if(pastilU>=0){
   iPasL.visible=iPasR.visible=true;
   iPasL.instanceMatrix.needsUpdate=true;
   iPasR.instanceMatrix.needsUpdate=true;
  }
 };

 // Ön planda ARKADAN görünen şapkalı Kürdan + omuzlar + elinde not tahtası (y 1230-1920 px alt boşluğu doldurur)
 const fgKurdan=(t,cam,headYaw=0,headPitch=.08)=>{
  cam.updateMatrixWorld(true);
  q.visible=true;
  hat.visible=true;
  notTahta.visible=true;
  for(let i=0;i<2;i++){
   pati[i].ayak.visible=true;pati[i].par.visible=false;
   q.kollar[i].el.scale.setScalar(1);
   q.goz[i].scale.setScalar(1);
   q.goz[i].position.z=0;
   q.bacak[i].rotation.z=0;
  }
  const sway=sin(t*2.1)*.045;
  q.poz(t,{
   agiz:0,gul:1,kas:0,kasY:.1,kapak:0,dik:.04,
   kafa:[headPitch,headYaw,sway*.7],
   egil:.04,esne:.015*sin(t*2.8)
  });

  // Kamera ekseninde alt kısma yerleştir: y 1230-1920 px arası baş, şapka, omuzlar + sağda not tahtası TAM görünür!
  const localPos=V(-.28+sway*.3,-1.96,-5.45);
  const worldPos=localPos.applyMatrix4(cam.matrixWorld);
  q.position.copy(worldPos);
  q.quaternion.copy(cam.quaternion).multiply(eu(0,PI+sway*.5,0));
  q.scale.setScalar(.58);
  q.updateMatrixWorld(true);

  // kollar[0] karakter -Z'ye bakarken EKRAN SAĞINDA kalır: not tahtasını kadrajda net tutar!
  kol(0,[-.76,.98,.28],[-1.02,1.26+.04*sin(t*3.2),.36],eu(.18,PI-.52,-.12));
  notTahta.position.set(0,.02,.04);
  notTahta.rotation.set(-.1,.15,-.06);
  notTahta.scale.setScalar(1.22);
  // kollar[1] ekran solunda omuz/yan poz
  kol(1,[.64,.82,.18],[.58,.52,.28],eu(0,0,0));
  q.updateMatrixWorld(true);
 };

 // ==================== ÇEKİM 1: kanca (0 – 3.6) ====================
 const kanca=(t,k,ag,cam)=>{
  const z0=1.70;
  const sok=ss(z0,z0+.22,t);
  const zonk=t-z0;
  const tik=ss(2.42,2.62,t);
  const nefes=sin(clamp(t/1.55)*PI);
  const mutluFaz=sok<.28;

  reset('ofis',t+.25,{
   // 0-1.7: ilk kare videonun vitrini! Gözler AÇIK ve ışıl ışıl, KOCAMAN mutlu gülümseme!
   agiz:mutluFaz?0:Math.max(ag,.62*ss(1.88,2.32,t)),
   gul:sok>.3?-1:1,
   kas:lerp(-.25,.55,tik),
   kasY:lerp(.58+.25*nefes,.85,sok),
   kapak:0,
   dik:.04+.1*sok,
   bak:[lerp(0,.9,ss(1.76,2.04,t)),lerp(.04,-.22,ss(1.76,2.04,t))],
   kafa:[lerp(-.06*nefes,.06,sok),lerp(.04*sin(t*3),-.22,sok),lerp(.05*nefes,-.1,sok)],
   egil:lerp(-.04*nefes,.04,sok),
   esne:.08*nefes-.1*tepe(1.72,1.94,t)+.06*sonen(t-1.88,20,7)
  });

  // 0-1.7 arasında kocaman D-şekilli mutlu gülümseme + ışıl ışıl gözler!
  mutluGulus.visible=mutluFaz;
  if(mutluFaz){
   const gBoy=1.08+.12*nefes+.15*ag;
   mutluGulus.scale.set(gBoy,gBoy*(.95+.15*nefes),1);
  }
  const gMutlu=lerp(1.07,1,sok);
  q.goz[0].scale.setScalar(gMutlu);
  q.goz[1].scale.setScalar(gMutlu);
  q.goz[0].kapak.visible=false;
  q.goz[1].kapak.visible=false;
  gozParilti.forEach(p=>p.visible=mutluFaz);

  masa.position.set(0,-.15,.35);
  lamba.position.set(-1.68,MASA_Y,.55);lamba.rotation.y=PI-.35;
  ampulMat.emissiveIntensity=1.85;lambaKoni.visible=true;lambaKoniMat.opacity=.16;
  lampLight.position.set(-1.15,1.65,1.1);lampLight.intensity=3.6;

  // Kürdan 0-1.7 ortada; ölçer girince sola kayar
  const qx=lerp(0,-.54,sok);
  q.position.set(qx,0,0);
  q.rotation.y=lerp(.03,.18,sok);

  // 0-1.7: İKİ KOL DA HAVADA ve eller kadrajın içinde tam görünür! 1.7'den sonra sağ kol ölçeri tutar
  const a0=KP([[-.74,1.22,.26],[-.86,1.76+.08*nefes,.46]],[[-.76,.78,.28],[-1.02,.96,.52]],sok);
  kol(0,a0[0],a0[1],eu(lerp(-.22,-.15,sok),0,lerp(.28,.6,sok)));

  // Ölçer 0-1.7 kadrajın TAMAMEN DIŞINDA; 1.7'den sonra hızla ZONK diye girer!
  const olcU=geri(z0,z0+.30,t,1.85);
  const tit=zonk>0?sonen(zonk,38,4.2)*.05+sin(t*44)*.01*ss(z0,z0+.3,t):0;
  const olcPos=V(lerp(2.75,.56,olcU)+tit,lerp(1.05,1.42,clamp(olcU))+Math.abs(tit)*.35,lerp(.45,1.08,clamp(olcU)));
  olc1.visible=t>1.68;
  olc1.position.copy(olcPos);
  olc1.rotation.set(-.04,-.2,tit*2.0);
  olc1.scale.setScalar(lerp(.78,.90,clamp(olcU)));
  const ibreTit=zonk>0?sonen(zonk-.08,42,4.5)*.38+sin(t*55)*.05*ss(z0+.1,z0+.4,t):.02*sin(t*18);
  olc1.set(0,ibreTit);
  olc1.lamba.material.emissiveIntensity=1.2+1.5*(.5+.5*sin(t*18))*sok;

  const sapDun=olcPos.clone().add(V(0,-.62*olc1.scale.x,-.04));
  const sapLok=govdeN(sapDun);
  const sagEl=KP([[.74,1.22,.26],[.86,1.76+.08*nefes,.46]],[[.74,.86,.45],sapLok.toArray()],sok);
  kol(1,sagEl[0],sagEl[1],eu(lerp(-.22,.1,sok),lerp(0,-.18,sok),lerp(-.28,.12,sok)));

  // Burun klipsi + hortum (ölçer 1.7'de girerken birlikte görünür; ilk vitrin karesi tertemiz mutlu!)
  burunKlips.visible=t>1.68;
  hortum.m.visible=t>1.68;
  if(t>1.68){
   q.updateMatrixWorld(true);
   const burunW=q.kafa.localToWorld(V(0,-.165,.71));
   const olcAlt=olcPos.clone().add(V(-.2*olc1.scale.x,-.5*olc1.scale.x,-.02));
   const minY=MASA_Y+.08;
   const mid1=burunW.clone().lerp(olcAlt,.35).add(V(.04,-.12,.22));mid1.y=Math.max(minY,mid1.y);
   const mid2=burunW.clone().lerp(olcAlt,.72).add(V(.04,-.16,.14));mid2.y=Math.max(minY,mid2.y);
   hortum.set([burunW,mid1,mid2,olcAlt]);
  }

  // Kamera: 0-1.7 yüz ve havadaki eller tam kadrajda; 1.7'den sonra hafif açılır ölçer tam oturur
  const sars=sonen(zonk-.06,45,9)*.04;
  kadra(cam,V(lerp(0,.02,sok),1.68+sars,lerp(6.95,7.45,sok)),V(lerp(0,0,sok),1.48,lerp(.15,.32,sok)),32,.41,0,sars*.45);
 };

 // ==================== ÇEKİM 2: suphe (3.6 – 5.1) ====================
 const suphe=(t,k,ag,cam)=>{
  const indir=geri(3.75,4.28,t,1.5);
  const indir1=clamp(indir);
  const bakX=t<4.15?lerp(0,.88,ss(3.7,4.0,t)):t<4.68?lerp(.88,-.88,ss(4.18,4.45,t)):lerp(-.88,0,ss(4.68,4.95,t));

  reset('ofis',t+.65,{
   agiz:ag*.7,
   gul:.25,
   kas:.75,
   kasY:-.35,
   kapak:.48+.08*ss(4.1,4.8,t),
   dik:.06,
   bak:[bakX,-.05],
   kafa:[.08*indir1,.06*sin(t*2.4)-bakX*.12,-.05*indir1],
   esne:-.04*tepe(3.8,4.25,t)
  });

  masa.visible=false;lamba.visible=false;
  key.intensity=2.25;key.position.set(1.8,4.2,5.5);
  rim.intensity=1.75;rim.color.set(0x6b8eff);
  hemi.intensity=.85;

  hat.position.set(HAT_P.x,HAT_P.y-.05*indir1,HAT_P.z+.06*indir1);
  hat.rotation.set(HAT_R.x+.24*indir1,HAT_R.y,HAT_R.z-.06*indir1);

  // Sağ pati şapkanın ön siperini tutup indirir (kadrajda net görünür!)
  q.updateMatrixWorld(true);
  const siperW=q.kafa.localToWorld(V(.46,.42-.1*indir1,.9));
  const elH=L3([.64,.72,.45],govdeN(siperW).toArray(),indir1);
  kol(1,[.86,lerp(.82,1.28,indir1),.45],elH,eu(-.35*indir1,0,.35*indir1));
  kol(0,DIN[0][0],DIN[0][1]);

  // Sinematik jaluzi şeritleri yüzünden geçer (gözleri patlatmaz!)
  jalBarlar.visible=true;
  const kay=lerp(-.48,.48,k);
  jalBars.forEach(({d,g},i)=>{
   d.position.y=.75+i*.34+kay;
   g.position.y=.92+i*.34+kay;
  });

  kadra(cam,V(lerp(-.06,.06,k),1.64,lerp(4.75,4.28,k)),V(.05,1.56,.2),30,.41,0,-.022+.028*k);
 };

 // ==================== ÇEKİM 3: dedektif (5.1 – 7.05) ====================
 const dedektif=(t,k,ag,cam)=>{
  const lambaAc=ss(5.16,5.32,t);
  const kaldir=geri(5.32,5.88,t,1.65);
  const kaldir1=clamp(kaldir);
  const buyukGoz=ss(5.68,5.96,t);

  reset('ofis',t+.2,{
   agiz:ag,
   gul:1,
   kas:-.1,
   kasY:.25+.22*kaldir1,
   tek:.92*kaldir1,
   kapak:0,
   dik:.06,
   bak:[0,0],
   kafa:[-.04+.03*sin(t*3),-.12+.04*sin(t*2.2),.06*kaldir1],
   egil:.05*kaldir1,
   esne:.05*tepe(5.35,5.75,t)+.04*sonen(t-5.85,16,6),
   disli:t*3.2
  });

  masa.position.set(0,-.12,.38);
  lamba.position.set(-1.12,MASA_Y,.78);lamba.rotation.y=PI-.38;
  ampulMat.emissiveIntensity=lerp(.25,2.7,lambaAc);
  lambaKoni.visible=lambaAc>.05;
  lambaKoniMat.opacity=.2*lambaAc;
  lampLight.position.set(-.78,1.65,1.15);
  lampLight.intensity=lerp(.25,5.4,lambaAc);

  key.intensity=lerp(1.2,2.55,lambaAc);
  hemi.intensity=lerp(.62,1.08,lambaAc);

  q.position.set(.12,0,0);
  q.rotation.y=-.08;
  hat.rotation.z=-.09;

  // Sol el masaya havalı dayanır
  kol(0,[-.78,.86,.42],[-.55,.82,.92],eu(PI/2,0,.2));

  // Sağ el büyüteci DİK tutup gözünün önüne getirir (mercek +Y'de y=.62!)
  buy.visible=true;
  buy.position.set(0,.02,.04);
  buy.rotation.set(0,0,0);
  q.updateMatrixWorld(true);
  const gozW=q.goz[1].getWorldPosition(V(0,0,0));
  const hedefElW=gozW.clone().add(V(.03,-.62,.42));
  const basEl=[.74,.78,.42];
  const elLok=L3(basEl,govdeN(hedefElW).toArray(),kaldir);
  kol(1,[.86,lerp(.84,.98,kaldir1),.52],elLok,eu(.04,-.1,-.06));

  // Mercekteki göz DEV görünür (altın çerçevenin içine tam oturur)!
  const gSc=lerp(1,1.56,buyukGoz)+.04*sin(t*7)*buyukGoz;
  q.goz[1].scale.setScalar(gSc);
  q.goz[1].position.z=.04*buyukGoz;
  q.goz[1].kapak.visible=false;

  kadra(cam,V(lerp(-.02,-.08,k),1.64,lerp(6.85,6.15,ss(5.2,6.7,t))),V(0,1.44,.18),32,.41,0,.01*sin(t*2));
 };

 // ==================== ÇEKİM 4: sira (36.58 – 39.45) ====================
 const sira=(t,k,ag,cam)=>{
  reset('sira',t);
  key.color.set(0xffe9c2);key.position.set(2.2,7.5,8.2);key.intensity=1.88;
  hemi.intensity=.96;rim.color.set(0x88a4ff);rim.intensity=1.05;

  guncelle62(t,{siraSneeze:true});

  // Kamera önden geriye açılarak 62 kişiyi yan kenarlardan taşmadan gösterir; alt kısım ön plandaki Kürdan'la dolar
  const ac=eo(0,1,k);
  const camZ=lerp(7.6,11.6,ac);
  const camY=lerp(2.35,3.7,ac);
  const lookY=lerp(1.22,1.58,ac);
  kadra(cam,V(sin(k*PI)*.15,camY,camZ),V(0,lookY,.15),38,.36,0,0);
  fgKurdan(t,cam,sin((t-36.58)*1.7)*.34,.08);
 };

 // ==================== ÇEKİM 5: nane62 (39.45 – 41.6) ====================
 const nane62=(t,k,ag,cam)=>{
  reset('sira',t);
  key.color.set(0xffe9c2);key.position.set(2.2,7.5,8.2);key.intensity=1.82;
  hemi.intensity=.92;rim.color.set(0x88a4ff);rim.intensity=1.0;

  const pastilU=clamp((t-39.45)/1.28);
  const naneU=ss(39.96,40.38,t);
  guncelle62(t,{naneU,pastilU});

  mintLight.position.set(-1.5,3.2,2.4);
  mintLight.intensity=5.8*naneU;

  halkalar.forEach((h,i)=>{
   const faz=((t-39.96)*1.35+i/6)%1;
   const aktif=naneU>.05&&faz>0;
   h.visible=aktif;
   if(aktif){
    h.position.set(-1.25,1.05+faz*2.0,.65);
    const r=.45+faz*1.5;
    h.scale.set(r,r,1);
    h.material.opacity=(1-faz)*.88*naneU;
   }
  });

  kadra(cam,V(lerp(0,-.12,ss(39.6,41.2,t)),lerp(3.7,3.55,k),lerp(11.6,11.2,k)),V(lerp(0,-.08,naneU),1.58,.15),38,.36,0,0);
  // Kürdan başını sola (yeşil pastil alanlara) çevirip izler
  fgKurdan(t,cam,lerp(.05,.38,ss(39.55,40.2,t)),.12);
 };

 // ==================== ÇEKİM 6: olcum62 (41.6 – 43.6) ====================
 const olcum62=(t,k,ag,cam)=>{
  reset('sira',t);
  key.color.set(0xffe9c2);key.position.set(2.2,7.5,8.2);key.intensity=1.86;
  hemi.intensity=.95;rim.color.set(0x88a4ff);rim.intensity=1.05;

  const inis=geri(41.62,42.16,t,1.6);
  const shockU=ss(41.98,42.32,t);
  guncelle62(t,{naneU:1-shockU,shockU});

  // İki ölçer x 60-1020 px içinde TAM görünür, arkadaki kalabalık da net seçilir!
  const yO=lerp(6.4,2.45,inis);
  const xT=t>42.0?sonen(t-42.02,38,4.2)*.035:0;
  const ibT=t>41.95?sonen(t-41.95,44,4)*.42+sin(t*56)*.06:0;

  olcL.visible=olcR.visible=true;
  olcL.position.set(-.76+xT,yO,2.85);olcL.rotation.set(0,.05,xT*1.4);
  olcR.position.set(.76-xT,yO,2.85);olcR.rotation.set(0,-.05,-xT*1.4);
  olcL.set(0,ibT);olcR.set(0,ibT);
  const alarm=1.2+1.6*(.5+.5*sin(t*20));
  olcL.lamba.material.emissiveIntensity=alarm;
  olcR.lamba.material.emissiveIntensity=alarm;

  const sars=sonen(t-42.02,42,8)*.04;
  kadra(cam,V(0,3.5+sars,11.8),V(0,1.62,.45),38,.36,0,sars*.35);
  // Kürdan önce sola sonra sağa bakarak iki ölçeri karşılaştırır
  fgKurdan(t,cam,sin((t-41.6)*3.4)*.36,.15);
 };

 // ==================== ÇEKİM 7: soru (45.3 – 48.4) ====================
 const soru=(t,k,ag,cam)=>{
  const egilU=ss(45.3,45.85,t);
  const isaretU=geri(45.55,46.05,t,1.7);
  const buyU=geri(46.5,47.1,t,1.5);
  const buy1=clamp(buyU);

  reset('ofis',t+.15,{
   agiz:ag,
   gul:1,
   kas:-.15,
   kasY:.28,
   tek:.98,
   kapak:0,
   dik:.06,
   bak:[0,-.04],
   kafa:[-.08*egilU+.04*sin(t*3.2),.05*sin(t*2.1),.07*egilU],
   egil:.18*egilU,
   esne:.03*sin(t*4),
   disli:t*2.6
  });

  masa.position.set(0,-.08,.48);
  lamba.position.set(-1.2,MASA_Y,.78);lamba.rotation.y=PI-.32;
  ampulMat.emissiveIntensity=2.2;lambaKoni.visible=true;lambaKoniMat.opacity=.18;
  lampLight.position.set(-.86,1.62,1.15);lampLight.intensity=4.5;

  q.position.set(0,0,.05);
  q.rotation.y=.04*sin(t*2);
  q.updateMatrixWorld(true);

  // Sol el: önce masaya dayanır, sonra izleyiciyi işaret eder (dünya koordinatında -> asla masaya gömülmez!)
  const parmakDur=clamp(isaretU);
  const salla=.05*sin(t*9)*ss(46.0,46.3,t);
  const solW=V(lerp(-.56,-.48+salla,parmakDur),lerp(MASA_Y+.04,1.22+salla*.4,parmakDur),lerp(.96,1.56,parmakDur));
  kol(0,[-.78,.94,.52],govdeN(solW).toArray(),eu(lerp(PI/2,PI/2-.2,parmakDur),0,lerp(.15,-.06,parmakDur)));
  pati[0].par.visible=parmakDur>.35;
  pati[0].ayak.visible=parmakDur<=.35;
  q.kollar[0].el.scale.setScalar(1+.38*parmakDur);

  // Sağ el: büyüteci DİK tutup izleyiciye bakar!
  buy.visible=true;
  buy.position.set(0,.02,.04);
  buy.rotation.set(0,0,0);
  const gozW=q.goz[1].getWorldPosition(V(0,0,0));
  const buyElW=gozW.clone().add(V(.04,-.62,.46));
  const masaSagW=V(.64,MASA_Y+.04,.96);
  const sagW=masaSagW.clone().lerp(buyElW,buy1);
  kol(1,[.86,.96,.52],govdeN(sagW).toArray(),eu(lerp(.25,.04,buy1),-.1,lerp(-.2,-.05,buy1)));

  q.goz[1].scale.setScalar(lerp(1,1.52,ss(46.8,47.18,t)));
  q.goz[1].position.z=.04*ss(46.8,47.18,t);

  kadra(cam,V(lerp(.02,-.04,k),1.64,lerp(6.85,6.15,ss(45.3,48.2,t))),V(0,1.44,.25),32,.41,0,.01*sin(t*2));
 };

 // ==================== ÇEKİM 8: kapanis (48.4 – 52.16) ====================
 const kapanis=(t,k,ag,cam)=>{
  const acDosya=eo(48.45,49.05,t);
  const gidi=ss(50.35,50.95,t);
  const hap=ss(50.96,51.14,t);
  const ucus=ss(51.06,51.82,t);
  const tit=gidi*(1-hap)*sin(t*48)*.032;

  reset('ofis',t+.25,{
   agiz:hap>.1?1:gidi>.2?lerp(ag,.65,gidi):ag,
   gul:1,
   kas:lerp(0,.72,gidi),
   kasY:lerp(.45,.9,gidi*(1-hap)),
   kapak:hap>.2?1:lerp(0,.68,gidi),
   dik:.06+.06*gidi+.75*hap, // şapka uçunca dikenler patlar!
   bak:[0,lerp(-.22,.35,gidi)],
   kafa:[lerp(.1,-.38,gidi)+.46*hap+tit,sin(t*4)*.05*(1-gidi),.05*sin(t*6)*(1-hap)],
   egil:lerp(.06,-.12,gidi)+.24*hap,
   esne:.04*sin(t*8)*(1-gidi)+.15*gidi*(1-hap)-.22*tepe(50.98,51.35,t)
  });

  masa.position.set(0,-.08,.48);
  lamba.position.set(-1.2,MASA_Y,.78);lamba.rotation.y=PI-.32;
  ampulMat.emissiveIntensity=2.2;lambaKoni.visible=true;lambaKoniMat.opacity=.18;
  lampLight.position.set(-.86,1.62,1.15);lampLight.intensity=4.5;

  dosya.visible=true;
  dUstPivot.rotation.z=lerp(0,PI-.08,acDosya);

  q.updateMatrixWorld(true);
  const solW=V(lerp(-.42,-.86,hap),lerp(MASA_Y+.06,1.32,hap),lerp(.98,.72,hap));
  kol(0,[-.75,.92,.52],govdeN(solW).toArray(),eu(.2,0,.4));

  // Sağ el kalemi DOĞRU yönde tutup not almaya hazır!
  kalem.visible=true;
  kalem.position.set(0,.02,.05);
  kalem.rotation.set(0,0,0);
  const yazTit=.04*sin(t*14)*(1-gidi);
  const sagW=V(lerp(.28+yazTit,.9,hap),lerp(MASA_Y+.2+yazTit*.5,1.38,hap),lerp(.96,.72,hap));
  kol(1,[.76,.96,.52],govdeN(sagW).toArray(),eu(lerp(.35,-.2,hap),-.15,lerp(.45,-.35,hap)));

  // Hapşırık tozları + hız çizgileri
  const hdt=t-51.02;
  if(hdt>0&&hdt<.6){
   const hu=eo(0,.6,hdt);
   toz.forEach((p,i)=>{
    const a=i/10*6.283+.2;
    p.visible=true;
    p.position.set(cos(a)*(.25+hu*1.35),1.42+sin(a)*(.2+hu*.9),1.0+hu*1.9);
    p.scale.setScalar(.55+hu*1.15);
    p.material.opacity=(1-hu)*.85;
   });
   for(let i=0;i<8;i++){
    const m=ciz[i],a=i/8*6.283;
    m.visible=hdt<.35;
    m.position.set(cos(a)*(.55+hu*1.2),1.52+sin(a)*(.55+hu*1.2),1.2+hu*1.5);
    m.rotation.z=a-PI/2;
    m.scale.setScalar(1-hu*.6);
   }
  }

  const sars=sonen(t-51.02,48,8)*.06;
  const camP=V(0,1.64+sars,6.35);
  kadra(cam,camP,V(0,1.44,.25),32,.41,0,sars*.45);
  cam.updateMatrixWorld(true);

  if(ucus>0){
   hat.visible=false;
   hatFly.visible=true;
   q.updateMatrixWorld(true);
   const startW=q.kafa.localToWorld(HAT_P.clone());
   const fwd=V(0,0,-1).applyQuaternion(cam.quaternion);
   // 51.75-52.16'da şapka kamerayı kaplar ama astar + dikiş + küçük sarı yıldız arması tertemiz görünür!
   const endW=camP.clone().addScaledVector(fwd,.76);
   const arc=sin(ucus*PI)*.52;
   const uS=ucus*ucus*(3-2*ucus);
   hatFly.position.lerpVectors(startW,endW,uS);
   hatFly.position.y+=arc;
   hatFly.rotation.set(lerp(HAT_R.x,-PI/2-.04,eo(0,1,ucus)),lerp(0,PI*1.0,uS),lerp(0,.08*(1-uS),uS));
   hatFly.scale.setScalar(lerp(HAT_S,1.82,ss(.5,1,ucus)));
  }
 };

 return{s,kanca,suphe,dedektif,sira,nane62,olcum62,soru,kapanis};
}
