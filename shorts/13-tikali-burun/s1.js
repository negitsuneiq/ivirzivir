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
 s.environmentIntensity=.42;
 const BG_NOIR=new THREE.Color(0x10142e);
 s.background=BG_NOIR;
 s.fog=new THREE.Fog(0x10142e,12,34);

 // === IŞIKLAR (1 gölgeli ana ışık + yardımcı ışıklar) ===
 const hemi=new THREE.HemisphereLight(0x8ea8ff,0x1d1738,1.05);
 s.add(hemi);
 const key=new THREE.DirectionalLight(0xffe6ba,2.35);
 key.position.set(2.8,5.5,6.2);
 key.castShadow=true;
 key.shadow.mapSize.set(2048,2048);
 const sc=key.shadow.camera;sc.left=sc.bottom=-6.5;sc.right=sc.top=6.5;sc.near=1;sc.far=28;
 key.shadow.normalBias=.02;key.shadow.radius=3.5;
 s.add(key,key.target);

 const rim=new THREE.DirectionalLight(0x5d82ff,1.25);
 rim.position.set(-4.5,3.8,-3.5);
 s.add(rim);

 const lampLight=new THREE.PointLight(0xffcb66,0,10,1.4);
 s.add(lampLight);

 const mintLight=new THREE.PointLight(0x38f2a8,0,14,1.3);
 s.add(mintLight);

 // === GRUPLAR ===
 const OFIS=new THREE.Group(),SIRA=new THREE.Group();
 s.add(OFIS,SIRA);

 // ==================== 1. DEDEKTİF BÜROSU DEKORU ====================
 // Jaluzi ışıklı arka duvar dokusu (sıcak altın çizgiler, koyu gece laciverti duvar)
 const duvarT=tex(cv(1024,1024,g=>{
  const bg=g.createLinearGradient(0,0,0,1024);
  bg.addColorStop(0,'#171e46');bg.addColorStop(.55,'#1e2554');bg.addColorStop(1,'#121636');
  g.fillStyle=bg;g.fillRect(0,0,1024,1024);
  // hafif ahşap lambri alt kısım
  g.fillStyle='#231c3a';g.fillRect(0,700,1024,324);
  g.fillStyle='#3b2d52';g.fillRect(0,692,1024,16);
  for(let x=0;x<1024;x+=64){g.fillStyle='rgba(10,12,30,.35)';g.fillRect(x,708,5,316)}
  // jaluzi ışığı pencere izi (çapraz sıcak sarı şeritler)
  g.save();
  g.translate(512,380);g.rotate(-.16);
  const gr=g.createRadialGradient(0,0,40,0,0,460);
  gr.addColorStop(0,'rgba(255,214,112,.48)');
  gr.addColorStop(.65,'rgba(255,190,85,.22)');
  gr.addColorStop(1,'rgba(255,180,70,0)');
  g.fillStyle=gr;
  for(let y=-310;y<=310;y+=56){
   g.fillRect(-390,y,780,30);
  }
  g.restore();
 }));
 const ofisDuvar=mesh(new THREE.PlaneGeometry(18,12),std(0xffffff,.88,0,{map:duvarT,emissive:0xffcc66,emissiveMap:duvarT,emissiveIntensity:.14}),[0,4.2,-3.2],OFIS);
 ofisDuvar.castShadow=false;

 // Yan jaluzi pencere çerçevesi (sol arkada derinlik verir)
 const pencere=new THREE.Group();pencere.position.set(-3.1,2.6,-3.12);OFIS.add(pencere);
 const pMat=parlak(0x2d2444,.65);
 cizili(new THREE.BoxGeometry(2.1,2.8,.12),pMat,[0,0,0],pencere,'.018');
 const pCam=mesh(new THREE.PlaneGeometry(1.82,2.52),duzM(0x24336e),[0,0,.07],pencere);pCam.castShadow=false;
 // pencere jaluzi çıtaları + sıcak sokak lambası parıltısı
 const jalGlow=mesh(new THREE.PlaneGeometry(1.8,2.5),duzM(0xffd27a,{transparent:true,opacity:.32}),[0,0,.075],pencere);jalGlow.castShadow=false;
 for(let i=0;i<11;i++){
  const c=mesh(new THREE.BoxGeometry(1.84,.09,.06),parlak(0x3a2f56,.6),[0,-1.05+i*.21,.11],pencere);
  c.rotation.x=.32;c.castShadow=false;
 }

 // Sağ arkada dosya dolabı (noir atmosferi)
 const dolap=new THREE.Group();dolap.position.set(2.55,0,-2.65);dolap.rotation.y=-.22;OFIS.add(dolap);
 cizili(new RoundedBoxGeometry(1.35,2.7,.9,3,.05),parlak(0x2b3661,.55),[0,1.35,0],dolap,'.02');
 for(let i=0;i<3;i++){
  const y=.5+i*.82;
  cizili(new RoundedBoxGeometry(1.16,.7,.08,2,.02),parlak(0x354375,.5),[0,y,.45],dolap,'.014');
  mesh(new THREE.BoxGeometry(.3,.07,.06),std(0xf3c34a,.3,.7),[0,y+.08,.51],dolap);
 }

 // Büro zemini
 const ofisZem=mesh(new THREE.PlaneGeometry(24,20).rotateX(-PI/2),std(0x1a1732,.85),[0,-.01,2],OFIS);
 ofisZem.castShadow=false;

 // Dedektif masası (ahşap sıcak koyu ceviz)
 const masaT=tex(cv(512,512,g=>{
  g.fillStyle='#5c3624';g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=6){
   g.fillStyle=y%12?'rgba(42,20,12,.22)':'rgba(130,78,46,.18)';
   g.fillRect(0,y,512,4);
  }
 }));
 const masa=new THREE.Group();OFIS.add(masa);
 const MASA_Y=.88; // masa üst yüzeyi
 cizili(new RoundedBoxGeometry(4.2,.14,1.75,4,.04),parlak(0xffffff,.55,{map:masaT,clearcoat:.35}),[0,MASA_Y-.07,.85],masa,'.02');
 cizili(new RoundedBoxGeometry(3.85,.8,1.45,3,.04),parlak(0x3d2318,.7),[0,(MASA_Y-.14)/2,.85],masa,'.02');
 // Masa üstü sümen (koyu yeşil-lacivert keçe)
 mesh(new RoundedBoxGeometry(1.65,.02,1.0,2,.01),std(0x1d424a,.88),[0,MASA_Y+.01,.88],masa).castShadow=false;

 // Klasik dedektif masa lambası (sağda veya solda konumlanabilir)
 const lamba=new THREE.Group();masa.add(lamba);
 cizili(new THREE.CylinderGeometry(.22,.28,.08,24),std(0xe6b545,.3,.72),[0,.04,0],lamba,'.014');
 cizili(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.07,0),V(.04,.45,-.05),V(-.05,.82,.04),V(-.24,.88,.12)]),24,.032,12),std(0xe6b545,.3,.72),[0,0,0],lamba,'.012');
 const baslik=new THREE.Group();baslik.position.set(-.34,.82,.15);baslik.rotation.set(.35,.2,.55);lamba.add(baslik);
 const abajur=cizili(new THREE.ConeGeometry(.32,.26,28,1,true),parlak(0x217a5e,.35,{side:THREE.DoubleSide}),[0,0,0],baslik,'.015');
 const ampulMat=std(0xfff3c4,.2,0,{emissive:0xffd066,emissiveIntensity:2.2});
 const ampul=mesh(S(.09,16,12),ampulMat,[0,-.07,0],baslik);ampul.castShadow=false;
 const lambaKoniMat=new THREE.MeshBasicMaterial({color:0xffd87a,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
 const lambaKoni=mesh(new THREE.ConeGeometry(.88,1.5,24,1,true),lambaKoniMat,[0,-.82,0],baslik);lambaKoni.castShadow=false;
 lamba.position.set(1.22,MASA_Y,.78);

 // Dava dosyası (kapanis sahnesi için açılan klasör)
 const dosya=new THREE.Group();dosya.position.set(-.05,MASA_Y+.022,.92);masa.add(dosya);
 const dKapakM=parlak(0xd9a86c,.65);
 const dAlt=cizili(new RoundedBoxGeometry(.72,.025,.56,2,.008),dKapakM,[0,.012,0],dosya,'.01');
 // iç sayfa (çizgili, yazı yok)
 const sayfaT=tex(cv(256,256,g=>{
  g.fillStyle='#fbf4e4';g.fillRect(0,0,256,256);
  g.fillStyle='#e87a7a';g.fillRect(34,0,3,256);
  g.fillStyle='#9db4d4';
  for(let y=34;y<230;y+=24)g.fillRect(20,y,216,3);
  // basit çizgi film karalama izleri (yazı değil)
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
 // sağdaki klasör sekmesi
 mesh(new RoundedBoxGeometry(.16,.02,.18,2,.006),dKapakM,[.74,.01,-.14],dUstPivot);

 // Kalem (kapanis sahnesi için)
 const kalem=new THREE.Group();
 cizili(new THREE.CylinderGeometry(.024,.024,.44,12),parlak(0xf7c948,.35),[0,0,0],kalem,'.008');
 cizili(new THREE.ConeGeometry(.024,.1,12),parlak(0xfde6c4,.6),[0,-.27,0],kalem,'.007');
 mesh(new THREE.ConeGeometry(.01,.038,10),duzM(0x14173a),[0,-.31,0],kalem);
 cizili(new THREE.CylinderGeometry(.026,.026,.065,12),parlak(0xf2798f,.5),[0,.245,0],kalem,'.007');
 kalem.rotation.x=PI;

 // Şüphe sahnesi için yüzün önünden geçen jaluzi ışık şeritleri (ince additive barlar)
 const jalBarlar=new THREE.Group();OFIS.add(jalBarlar);
 const jalBarMat=new THREE.MeshBasicMaterial({color:0xffd87a,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 const jalBars=[];
 for(let i=0;i<5;i++){
  const b=new THREE.Mesh(new THREE.PlaneGeometry(5.5,.13),jalBarMat);
  b.position.set(0,1.1+i*.28,1.25);
  b.rotation.z=-.14;
  jalBarlar.add(b);jalBars.push(b);
 }

 // ==================== 2. KÜRDAN + IK KOLLAR + ŞAPKA + EŞYALAR ====================
 const q=kurdan();s.add(q);
 const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;
 q.uc.children[0].children[0].visible=false; // fular ucu yakın planda titremesin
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
  // işaret parmağı
  cizili(new THREE.CapsuleGeometry(.042,.14,6,12),krem,[yn*.048,.155,.01],par,'.011');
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
 // Şapkanın içi kameraya gelince ışık sızmasın diye koyu astar ekle
 const hatIc=mesh(new THREE.CylinderGeometry(.66,.62,.45,32,1,false),duzM(0x161224,{side:THREE.DoubleSide}),[0,.28,0],hatFly);
 hatIc.castShadow=false;
 s.add(hatFly);

 // Büyüteç (sağ elde veya sol elde kullanılabilir — burada sağ el `kollar[1].el` ve sol el `kollar[0].el` yerine ayrı tutucu)
 const buy=buyutec();
 q.kollar[1].el.add(buy);
 buy.position.set(0,.02,.04);
 buy.rotation.set(PI,0,0);

 // Kalem sağ elde
 q.kollar[1].el.add(kalem);
 kalem.position.set(0,.02,.04);

 // Kanca sahnesindeki burun ölçer + burun hortumu
 const olc1=olcer();
 s.add(olc1);
 // Ölçer alt sapı (elde tutulması için)
 const olcSap=cizili(new THREE.CapsuleGeometry(.055,.24,8,14),parlak(0x1b1f4b,.4),[0,-.65,-.06],olc1,'.012');
 const hortum=new Tube(.028,parlak(0x4fd37a,.35),s,40,10);
 // Burnun ucuna takılan minik ölçüm halkası/mandalı
 const burunKlips=cizili(new THREE.TorusGeometry(.092,.024,10,24),parlak(0x1f8f96,.35),[0,-.165,.685],q.kafa,'.008');

 // Hapşırık tozları + hız çizgileri
 const toz=[...Array(10)].map(()=>{const p=puff(0xeef6ff,.45,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const cizM=duzM(0xfff4d6);
 const ciz=[...Array(8)].map(()=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(.02,.28,4,8),cizM);s.add(m);return m});

 // ==================== 3. TEŞHİS DUVARI + 62 NEZLELİ KİŞİ ====================
 // Boy çizgili teşhis duvarı (yazı YOK, sadece net yatay boy çizgileri ve küçük işaret çentikleri)
 const siraDuvarT=tex(cv(1024,1024,g=>{
  const gr=g.createLinearGradient(0,0,0,1024);
  gr.addColorStop(0,'#232c5c');gr.addColorStop(.55,'#2e3973');gr.addColorStop(1,'#1e2550');
  g.fillStyle=gr;g.fillRect(0,0,1024,1024);
  // hafif spot vinyet
  const rad=g.createRadialGradient(512,560,60,512,560,580);
  rad.addColorStop(0,'rgba(170,198,255,.22)');rad.addColorStop(1,'rgba(14,18,46,.32)');
  g.fillStyle=rad;g.fillRect(0,0,1024,1024);
  // boy çizgileri
  for(let y=120;y<960;y+=44){
   const ana=(y-120)%132===0;
   g.fillStyle=ana?'rgba(235,244,255,.46)':'rgba(195,214,255,.18)';
   g.fillRect(0,y,1024,ana?5:2);
   if(ana){
    // kenarlarda küçük ölçüm çentikleri
    g.fillStyle='rgba(255,220,120,.55)';
    for(let x=40;x<1024;x+=128)g.fillRect(x,y-8,6,21);
   }
  }
 }));
 const siraDuvar=mesh(new THREE.PlaneGeometry(18,10),std(0xffffff,.82,0,{map:siraDuvarT}),[0,4.5,-2.6],SIRA);
 siraDuvar.castShadow=false;
 const siraZem=mesh(new THREE.PlaneGeometry(24,16).rotateX(-PI/2),std(0x1b2147,.78),[0,-.01,3.5],SIRA);
 siraZem.castShadow=false;
 // Orta ayırıcı şerit (sol 31 / sağ 31 net okunsun)
 mesh(new THREE.PlaneGeometry(.09,8).rotateX(-PI/2),duzM(0x4a5999),[0,.002,.8],SIRA).castShadow=false;
 // Tepe stüdyo lambaları (görsel doluluk)
 for(const lx of[-3.2,0,3.2]){
  const lg=new THREE.Group();lg.position.set(lx,5.3,-1.2);SIRA.add(lg);
  mesh(new THREE.ConeGeometry(.38,.32,16,1,true),parlak(0x252c58,.5,{side:THREE.DoubleSide}),[0,0,0],lg).castShadow=false;
  mesh(S(.14,12,10),duzM(0xfff1c4),[0,-.12,0],lg).castShadow=false;
 }

 // 62 minik kirpi/insanımsı karakter — InstancedMesh (TAM 62 ADET: sol 31, sağ 31)
 const N62=62;
 const C62=[];
 seed(62);
 // 4 sıra: ön sıra 7+7=14, 2. sıra 8+8=16, 3. sıra 8+8=16, arka sıra 8+8=16 -> toplam 62!
 const rowSpec=[
  {half:7,z:2.15,y0:0,dx:.46,gap:.42},
  {half:8,z:1.25,y0:.18,dx:.46,gap:.42},
  {half:8,z:.35,y0:.38,dx:.46,gap:.42},
  {half:8,z:-.55,y0:.58,dx:.46,gap:.42},
 ];
 // Küçük tribün basamakları (arka sıralar net görünsün)
 for(let r=1;r<rowSpec.length;r++){
  const rs=rowSpec[r];
  mesh(new THREE.BoxGeometry(9.6,rs.y0,.92),std(0x242c5c,.75),[0,rs.y0/2,rs.z],SIRA).castShadow=false;
 }
 const palet=[0x6886d8,0xd97d54,0x8a6bc4,0x58a4b0,0xc96d8a,0x7d9e64,0xbf8c4f];
 for(let r=0;r<rowSpec.length;r++){
  const rs=rowSpec[r];
  for(const side of[-1,1]){
   for(let j=0;j<rs.half;j++){
    const x=side*(rs.gap+j*rs.dx+(rnd()-.5)*.05);
    const z=rs.z+(rnd()-.5)*.07;
    C62.push({
     x,z,y0:rs.y0,
     side, // -1 sol (nane), +1 sağ (sade)
     faz:rnd()*6.283,
     hiz:2.4+rnd()*1.4,
     hapT:36.8+rnd()*2.4, // sira çekiminde deterministik hapşırık zamanı
     boy:.92+rnd()*.16,
     renk:palet[Math.floor(rnd()*palet.length)]
    });
   }
  }
 }
 // InstancedMesh parçaları: gövde, kafa, kırmızı burun, sol/sağ göz, 2 kulak/diken tacı
 const mkI=(g,m,shadow=true)=>{const im=new THREE.InstancedMesh(g,m,N62);im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;SIRA.add(im);return im};
 const iGov=mkI(new THREE.CapsuleGeometry(.13,.16,6,12),parlak(0xffffff,.55));
 const iKaf=mkI(S(.155,16,12),parlak(0xfde6c4,.6));
 const iSac=mkI(new THREE.SphereGeometry(.162,16,10,0,6.283,0,PI*.58),parlak(0x7a4c2b,.7));
 const iBur=mkI(S(.058,12,10),parlak(0xff3b30,.28,{emissive:0xff2010,emissiveIntensity:.25}),false);
 const iGozL=mkI(S(.026,10,8),duzM(0x14173a),false);
 const iGozR=mkI(S(.026,10,8),duzM(0x14173a),false);
 for(let i=0;i<N62;i++)iGov.setColorAt(i,new THREE.Color(C62[i].renk));
 iGov.instanceColor.needsUpdate=true;

 // Pastiller (nane62 için: sol 31 yeşil parlayan, sağ 31 sade krem)
 const iPas=mkI(new THREE.CylinderGeometry(.075,.075,.036,14),parlak(0xffffff,.28),false);
 for(let i=0;i<N62;i++){
  iPas.setColorAt(i,new THREE.Color(C62[i].side<0?0x3df5a4:0xf2e4c9));
 }
 iPas.instanceColor.needsUpdate=true;

 // Sol gruptaki serin nane halkaları (nane62)
 const halkalar=[...Array(6)].map((_,i)=>{
  const m=new THREE.Mesh(new THREE.TorusGeometry(1,.045,10,48).rotateX(PI/2),duzM(i%2?0x45f7b8:0x7cf0ff,{transparent:true,opacity:.7}));
  SIRA.add(m);return m;
 });

 // İki dev ölçer (olcum62)
 const olcL=olcer(),olcR=olcer();
 olcL.scale.setScalar(2.05);olcR.scale.setScalar(2.05);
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
  olc1.visible=false;
  hortum.m.visible=false;
  burunKlips.visible=false;
  jalBarlar.visible=false;
  dosya.visible=false;
  masa.visible=true;
  lamba.visible=true;
  lambaKoni.visible=false;
  ampulMat.emissiveIntensity=.35;
  lampLight.intensity=0;
  mintLight.intensity=0;
  olcL.visible=olcR.visible=false;
  iPas.visible=false;
  halkalar.forEach(h=>h.visible=false);
  toz.forEach(z=>z.visible=false);
  ciz.forEach(c=>c.visible=false);

  // ışık varsayılanları
  key.color.set(0xffe6ba);key.intensity=2.35;key.position.set(2.8,5.5,6.2);key.target.position.set(0,1.2,0);
  rim.color.set(0x5d82ff);rim.intensity=1.25;
  hemi.intensity=1.05;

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
  for(let i=0;i<N62;i++){
   const c=C62[i],sol=c.side<0;
   let y=c.y0,sq=0,tilt=0,yaw=sin(t*c.hiz+c.faz)*.14;
   // sira'da ara sıra hapşırma
   if(siraSneeze){
    const dt=t-c.hapT;
    if(dt>-.25&&dt<.45){
     if(dt<0){sq=-.18*(1+dt/.25);tilt=-.28*(1+dt/.25)}
     else{const h=tepe(0,.42,dt);y+=.28*h;sq=.22*h;tilt=.38*h}
    }
   }
   // nane62: sol grup sevinçle zıplar
   if(sol&&naneU>0){
    const zf=Math.abs(sin(t*8.5+c.faz));
    y+=.36*zf*naneU;
    sq+=.16*(zf-.4)*naneU;
    yaw+=sin(t*11+c.faz)*.22*naneU;
   }
   // olcum62: sol grup şaşırıp donar/çöker
   if(sol&&shockU>0){
    const sDrop=sonen(shockU*.5,16,6);
    y+=Math.max(0,.12*sDrop);
    sq-=.14*clamp(shockU)+.08*sDrop;
    tilt=-.18*clamp(shockU);
   }
   const sc=c.boy;
   // gövde
   D.position.set(c.x,y+.22*sc,c.z);
   D.rotation.set(tilt*.5,yaw,sin(t*c.hiz+c.faz)*.06);
   D.scale.set(sc*(1-sq*.35),sc*(1+sq),sc*(1-sq*.35));
   D.updateMatrix();iGov.setMatrixAt(i,D.matrix);

   // kafa
   const ky=y+(.48+sq*.12)*sc;
   D.position.set(c.x,ky,c.z+.02);
   D.rotation.set(tilt,yaw,sin(t*c.hiz+c.faz)*.08);
   D.scale.setScalar(sc);
   D.updateMatrix();iKaf.setMatrixAt(i,D.matrix);

   // saç/diken tacı
   D.position.set(c.x,ky+.03*sc,c.z-.01);
   D.rotation.set(tilt-.22,yaw,0);
   D.scale.set(sc*1.06,sc*1.02,sc*1.08);
   D.updateMatrix();iSac.setMatrixAt(i,D.matrix);

   // kırmızı burun (sol grup nane alınca hafif ferahlar ama olcum62'de hâlâ kırmızı)
   D.position.set(c.x+sin(yaw)*.15*sc,ky-.02*sc,c.z+.165*sc);
   D.rotation.set(0,yaw,0);
   D.scale.setScalar(sc*(1+.08*sin(t*6+c.faz)));
   D.updateMatrix();iBur.setMatrixAt(i,D.matrix);

   // gözler
   const gSc=sc*(sol&&shockU>.2?1.35:1);
   for(const sgn of[-1,1]){
    D.position.set(c.x+sgn*.055*sc+sin(yaw)*.12*sc,ky+.035*sc,c.z+.145*sc);
    D.rotation.set(0,0,0);D.scale.setScalar(gSc);D.updateMatrix();
    (sgn<0?iGozL:iGozR).setMatrixAt(i,D.matrix);
   }

   // düşen pastiller
   if(pastilU>=0){
    const delay=(c.faz/6.283)*.22;
    const pu=clamp((pastilU-delay)/.65);
    const py=lerp(3.9,ky+.08,pu*pu);
    const vis=pu>0&&pu<.98;
    D.position.set(c.x,py,c.z+.12);
    D.rotation.set(t*5+c.faz,t*3,0);
    D.scale.setScalar(vis?1.15:0.0001);
    D.updateMatrix();iPas.setMatrixAt(i,D.matrix);
   }
  }
  for(const im of[iGov,iKaf,iSac,iBur,iGozL,iGozR])im.instanceMatrix.needsUpdate=true;
  if(pastilU>=0){iPas.visible=true;iPas.instanceMatrix.needsUpdate=true}
 };

 // ==================== ÇEKİM 1: kanca (0 – 3.6) ====================
 const kanca=(t,k,ag,cam)=>{
  const z0=1.78;
  const sok=ss(z0,z0+.22,t); // ölçer öne girer, ZONK!
  const zonk=t-z0;
  const tik=ss(2.42,2.62,t); // "tıkalı"
  const nefes=sin(clamp(t/1.55)*PI); // 0-1.55 derin mutlu nefes
  const nefesEsn=.11*nefes;

  reset('ofis',t,{
   agiz:sok>.35?Math.max(ag,.55*ss(1.9,2.35,t)):ag,
   gul:sok>.3?-1:1,
   kas:lerp(-.25,.55,tik),
   kasY:lerp(.35+.4*nefes,.85,sok),
   kapak:lerp(.45*tepe(.25,1.25,t),0,sok),
   dik:.08+.55*ss(1.85,2.25,t)+.15*tik,
   bak:[lerp(0,.88,ss(1.82,2.08,t)),lerp(.15,-.28,ss(1.82,2.08,t))],
   kafa:[lerp(-.14*nefes,.08,sok),lerp(.04*sin(t*3),-.22,sok),lerp(.06*nefes,-.1,sok)],
   egil:lerp(-.06*nefes,.06,sok),
   esne:nefesEsn-.1*tepe(1.78,1.98,t)+.06*sonen(t-1.92,20,7)
  });

  // Masa hafif geride/aşağıda, lamba sıcak yanıyor
  masa.position.set(0,-.15,.35);
  lamba.position.set(-1.35,MASA_Y,.72);lamba.rotation.y=PI;
  ampulMat.emissiveIntensity=1.6;lambaKoni.visible=true;
  lampLight.position.set(-1.05,1.65,1.1);lampLight.intensity=3.2;

  // Kürdan sola hafif kayar ki ölçer sağ önde kocaman okunsun
  const qx=lerp(0,-.46,sok);
  q.position.set(qx,0,0);
  q.rotation.y=lerp(.06,.18,sok);

  // Sol kol (ekranda sol): nefes alırken açık mutlu, şok olunca kenara açılıp donar
  const a0=KP([[-.82,.82,.28],[-1.12,1.08+.06*sin(t*4),.48]],[[-.76,.74,.25],[-1.05,.96,.52]],sok);
  kol(0,a0[0],a0[1],eu(-.2,0,.55));

  // Sağ kol ölçeri tutar; 1.78'de öne-yukarı ZONK diye uzatır
  const olcU=geri(z0,z0+.32,t,1.9);
  const tit=zonk>0?sonen(zonk,38,4.2)*.055+sin(t*44)*.012*ss(z0,z0+.3,t):0;
  const olcPos=V(lerp(.98,.58,clamp(olcU))+tit,lerp(.84,1.38,olcU)+absOr(tit)*.4,lerp(.55,1.38,olcU));
  olc1.visible=true;
  olc1.position.copy(olcPos);
  olc1.rotation.set(-.06,-.24,tit*2.2);
  olc1.scale.setScalar(lerp(.78,1.02,clamp(olcU)));
  // İbre: başta nefes alırken bile 0'da ama 1.78'de ZONK diye kırmızıya vurup titrer
  const ibreTit=zonk>0?sonen(zonk-.08,42,4.5)*.38+sin(t*55)*.05*ss(z0+.1,z0+.4,t):.02*sin(t*18);
  olc1.set(0,ibreTit);
  olc1.lamba.material.emissiveIntensity=1.2+1.4*(.5+.5*sin(t*18))*sok;

  // Sağ el ölçerin sapını sıkıca kavrar
  const sapDun=olcPos.clone().add(V(0,-.62*olc1.scale.x,-.04));
  const sapLok=govdeN(sapDun);
  kol(1,[[.72,.78,.45],sapLok.toArray()][0],sapLok.toArray(),eu(.1,-.2,.15));

  // Burun klipsi + esnek hortum (burundan ölçerin altına)
  burunKlips.visible=true;
  q.updateMatrixWorld(true);
  const burunW=q.kafa.localToWorld(V(0,-.165,.71));
  const olcAlt=olcPos.clone().add(V(-.18*olc1.scale.x,-.52*olc1.scale.x,-.02));
  const mid1=burunW.clone().lerp(olcAlt,.35).add(V(.06,-.24,.28));
  const mid2=burunW.clone().lerp(olcAlt,.72).add(V(.05,-.32,.18));
  hortum.m.visible=true;
  hortum.set([burunW,mid1,mid2,olcAlt]);

  // Kamera: yüz yakın plan, 1.78'de hafif kayıp ölçeri tam kadraja alır
  const sars=sonen(zonk-.06,45,9)*.04;
  kadra(cam,V(lerp(.04,.08,sok),1.62+sars,lerp(4.45,5.05,sok)),V(lerp(.02,.04,sok),1.48,lerp(.2,.45,sok)),32,.41,0,sars*.5);
 };
 function absOr(x){return Math.abs(x)}

 // ==================== ÇEKİM 2: suphe (3.6 – 5.1) ====================
 const suphe=(t,k,ag,cam)=>{
  const indir=geri(3.75,4.28,t,1.5); // şapkayı alnına indirir
  const indir1=clamp(indir);
  // Gözler sağa -> sola -> kameraya bakar
  const bakX=t<4.15?lerp(0,.85,ss(3.7,4.0,t)):t<4.68?lerp(.85,-.85,ss(4.18,4.45,t)):lerp(-.85,0,ss(4.68,4.95,t));

  reset('ofis',t,{
   agiz:ag*.7,
   gul:.25,
   kas:.72,
   kasY:-.35,
   kapak:.48+.08*ss(4.1,4.8,t),
   dik:.18,
   bak:[bakX,-.05],
   kafa:[.08*indir1,.06*sin(t*2.4)-bakX*.12,-.05*indir1],
   esne:-.04*tepe(3.8,4.25,t)
  });

  masa.visible=false;lamba.visible=false;
  // Dramatik noir kontrastı ama yüz net aydınlık
  key.intensity=2.1;key.position.set(1.8,4.2,5.5);
  rim.intensity=1.65;rim.color.set(0x6b8eff);
  hemi.intensity=.82;

  // Şapkayı alnına indirir
  hat.position.set(HAT_P.x,HAT_P.y-.11*indir1,HAT_P.z+.06*indir1);
  hat.rotation.set(HAT_R.x+.24*indir1,HAT_R.y,HAT_R.z-.06*indir1);

  // Sağ pati şapkanın ön siperini tutup indirir
  q.updateMatrixWorld(true);
  const siperW=q.kafa.localToWorld(V(.48,.46-.1*indir1,.92));
  const elH=L3([.64,.62,.45],govdeN(siperW).toArray(),indir1);
  kol(1,[.86,lerp(.82,1.25,indir1),.45],elH,eu(-.4*indir1,0,.35*indir1));
  kol(0,DIN[0][0],DIN[0][1]);

  // Jaluzi ışığı yüzünden yavaşça geçer
  jalBarlar.visible=true;
  const kay=lerp(-.45,.45,k);
  jalBars.forEach((b,i)=>{
   b.position.y=1.05+i*.25+kay;
   b.material.opacity=.18+.06*sin(t*3+i);
  });

  // Çok yakın plan!
  kadra(cam,V(lerp(-.08,.08,k),1.58,lerp(3.25,2.95,k)),V(0,1.52,.2),30,.41,0,-.025+.03*k);
 };

 // ==================== ÇEKİM 3: dedektif (5.1 – 7.05) ====================
 const dedektif=(t,k,ag,cam)=>{
  const lambaAc=ss(5.16,5.32,t); // masa lambası yanar
  const kaldir=geri(5.32,5.88,t,1.65); // büyüteci gözünün önüne getirir
  const kaldir1=clamp(kaldir);
  const buyukGoz=ss(5.68,5.96,t);

  reset('ofis',t,{
   agiz:ag,
   gul:1,
   kas:-.1,
   kasY:.25+.25*kaldir1,
   tek:.92*kaldir1,
   kapak:0,
   dik:.22,
   bak:[0,0],
   kafa:[-.04+.03*sin(t*3),-.14+.05*sin(t*2.2),.07*kaldir1],
   egil:.06*kaldir1,
   esne:.05*tepe(5.35,5.75,t)+.04*sonen(t-5.85,16,6),
   disli:t*3.2
  });

  // Masa ve yanan masa lambası
  masa.position.set(0,-.12,.38);
  lamba.position.set(-1.18,MASA_Y,.78);lamba.rotation.y=PI-.35;
  ampulMat.emissiveIntensity=lerp(.25,2.6,lambaAc);
  lambaKoni.visible=lambaAc>.05;
  lambaKoniMat.opacity=.18*lambaAc;
  lampLight.position.set(-.82,1.62,1.15);
  lampLight.intensity=lerp(.2,5.2,lambaAc);

  key.intensity=lerp(1.25,2.55,lambaAc);
  hemi.intensity=lerp(.65,1.08,lambaAc);

  q.position.set(.08,0,0);
  q.rotation.y=-.08;
  // Şapka hafif havalı eğik
  hat.rotation.z=-.09;

  // Sol el masaya havalı dayanır
  kol(0,[-.78,.86,.42],[-.55,.82,.92],eu(PI/2,0,.2));

  // Sağ el büyüteci gözünün önüne (q.goz[1], ekranın sağındaki dişli göz) getirir!
  buy.visible=true;
  q.updateMatrixWorld(true);
  // Büyütecin merceği sapından +0.62 yukarıda (local -Y'de çünkü buy.rotation.x=PI); el merceğin 0.62 altında durmalı
  const gozW=q.goz[1].getWorldPosition(V(0,0,0));
  const hedefElW=gozW.clone().add(V(.06,-.58,.46));
  const basEl=[.74,.78,.42];
  const elLok=L3(basEl,govdeN(hedefElW).toArray(),kaldir);
  kol(1,[.86,lerp(.84,1.02,kaldir1),.52],elLok,eu(.06,-.12,-.08));
  buy.position.set(0,.02,.04);
  buy.rotation.set(PI,0,0);

  // Mercekteki göz DEV görünür! (q.goz[1] ölçeklenir, hafif öne çıkar ki kafadan çıkmasın ve mercek içinde dev okunsun)
  const gSc=lerp(1,1.92,buyukGoz)+.06*sin(t*7)*buyukGoz;
  q.goz[1].scale.setScalar(gSc);
  q.goz[1].position.z=.05*buyukGoz;
  q.goz[1].kapak.visible=false; // dev göz hep kocaman açık

  kadra(cam,V(lerp(.02,-.06,k),1.58,lerp(5.2,4.45,ss(5.2,6.7,t))),V(.04,1.42,.15),32,.41,0,.012*sin(t*2));
 };

 // ==================== ÇEKİM 4: sira (36.58 – 39.45) ====================
 const sira=(t,k,ag,cam)=>{
  reset('sira',t);
  key.position.set(2.5,7.5,7.5);key.intensity=2.4;
  hemi.intensity=1.18;rim.intensity=1.1;

  guncelle62(t,{siraSneeze:true});

  // Kamera önden geriye açılarak tam 62 kişiyi gösterir
  const ac=eo(0,1,k);
  const camZ=lerp(5.8,11.6,ac);
  const camY=lerp(1.45,3.25,ac);
  const lookY=lerp(.65,.92,ac);
  kadra(cam,V(sin(k*PI)*.25,camY,camZ),V(0,lookY,.5),38,.43,0,0);
 };

 // ==================== ÇEKİM 5: nane62 (39.45 – 41.6) ====================
 const nane62=(t,k,ag,cam)=>{
  reset('sira',t);
  key.position.set(2.5,7.5,7.5);key.intensity=2.25;
  hemi.intensity=1.12;

  const pastilU=clamp((t-39.45)/.95);
  const naneU=ss(39.95,40.42,t);
  guncelle62(t,{naneU,pastilU});

  // Sol tarafa canlı yeşil-turkuaz nane ışığı + serin halkalar
  mintLight.position.set(-2.2,2.4,2.2);
  mintLight.intensity=5.5*naneU;

  halkalar.forEach((h,i)=>{
   const faz=((t-39.95)*1.3+i/6)%1;
   const aktif=naneU>.05&&faz>0;
   h.visible=aktif;
   if(aktif){
    h.position.set(-2.15,.35+faz*1.65,.85);
    const r=.55+faz*2.15;
    h.scale.set(r,r,1);
    h.material.opacity=(1-faz)*.75*naneU;
   }
  });

  // Sol yarıyı biraz öne çıkaran geniş kadraj
  kadra(cam,V(lerp(0,-.28,ss(39.6,41.2,t)),lerp(3.2,3.05,k),lerp(11.6,11.1,k)),V(lerp(0,-.2,naneU),.95,.5),38,.43,0,0);
 };

 // ==================== ÇEKİM 6: olcum62 (41.6 – 43.6) ====================
 const olcum62=(t,k,ag,cam)=>{
  reset('sira',t);
  key.position.set(2.5,7.5,7.5);key.intensity=2.35;
  hemi.intensity=1.15;

  const inis=geri(41.62,42.16,t,1.6);
  const shockU=ss(41.98,42.32,t);
  guncelle62(t,{naneU:1-shockU,shockU});

  // İki dev ölçer yukarıdan iner
  const yO=lerp(6.8,1.92,inis);
  const xT=t>42.0?sonen(t-42.02,38,4.2)*.06:0;
  const ibT=t>41.95?sonen(t-41.95,44,4)*.42+sin(t*56)*.06:0;

  olcL.visible=olcR.visible=true;
  olcL.position.set(-1.62+xT,yO,3.4);olcL.rotation.set(0,.12,xT*1.6);
  olcR.position.set(1.62-xT,yO,3.4);olcR.rotation.set(0,-.12,-xT*1.6);
  olcL.set(0,ibT);olcR.set(0,ibT);
  const alarm=1.2+1.5*(.5+.5*sin(t*20));
  olcL.lamba.material.emissiveIntensity=alarm;
  olcR.lamba.material.emissiveIntensity=alarm;

  const sars=sonen(t-42.02,42,8)*.045;
  kadra(cam,V(0,2.85+sars,11.2),V(0,1.45,1.2),38,.42,0,sars*.4);
 };

 // ==================== ÇEKİM 7: soru (45.3 – 48.4) ====================
 const soru=(t,k,ag,cam)=>{
  const egilU=ss(45.3,45.85,t);
  const isaretU=geri(45.55,46.05,t,1.7);
  const buyU=geri(46.55,47.15,t,1.5); // ikinci yarıda büyüteçle izleyiciye bakar
  const buy1=clamp(buyU);

  reset('ofis',t,{
   agiz:ag,
   gul:1,
   kas:-.15,
   kasY:.28,
   tek:.98, // tek kaş kalkık!
   kapak:0,
   dik:.16,
   bak:[0,-.04],
   kafa:[-.1*egilU+.04*sin(t*3.2),.06*sin(t*2.1),.08*egilU],
   egil:.22*egilU, // masaya dayanıp kameraya eğilir
   esne:.03*sin(t*4),
   disli:t*2.6
  });

  masa.position.set(0,-.08,.48);
  lamba.position.set(-1.26,MASA_Y,.78);lamba.rotation.y=PI-.3;
  ampulMat.emissiveIntensity=2.2;lambaKoni.visible=true;lambaKoniMat.opacity=.16;
  lampLight.position.set(-.9,1.6,1.15);lampLight.intensity=4.4;

  q.position.set(0,0,.05);
  q.rotation.y=.04*sin(t*2);

  // Sol el (ekranda sol) masaya dayanır; sonra izleyiciyi işaret edebilir veya sağ el işaret eder
  // Plan: "masaya dayanır, kameraya eğilir, pençesiyle izleyiciyi gösterir, tek kaş kalkık, büyüteçle izleyiciye bakar."
  // Sol kol: önce masaya sağlam dayanır, 46.5'te büyüteci değil — sağ elde büyüteç var! O zaman:
  // Sol el (kollar[0]): masaya dayanır (45.3-45.6), sonra pençesiyle İZLEYİCİYİ GÖSTERİR (45.6-48.4)
  // Sağ el (kollar[1]): önce masaya dayanır, sonra 46.5'te büyüteci kaldırıp izleyiciye bakar!
  const parmakDur=clamp(isaretU);
  const salla=.06*sin(t*9)*ss(46.0,46.3,t);
  const solEl=L3([-.58,.86,.95],[-.42+salla,1.16+salla*.4,1.62],parmakDur);
  kol(0,[-.78,.92,.58],solEl,eu(lerp(PI/2,PI/2-.22,parmakDur),0,lerp(.15,-.05,parmakDur)));
  pati[0].par.visible=parmakDur>.35;
  pati[0].ayak.visible=parmakDur<=.35;
  q.kollar[0].el.scale.setScalar(1+.42*parmakDur);

  // Sağ el: masaya dayanıp büyüteci kaldırarak izleyiciye bakar
  buy.visible=true;
  q.updateMatrixWorld(true);
  const gozW=q.goz[1].getWorldPosition(V(0,0,0));
  const buyElW=gozW.clone().add(V(.12,-.55,.58));
  const sagEl=L3([.64,.84,.96],govdeN(buyElW).toArray(),buy1);
  kol(1,[.86,.94,.55],sagEl,eu(lerp(.3,.04,buy1),-.12,lerp(-.25,-.06,buy1)));
  buy.position.set(0,.02,.04);
  buy.rotation.set(PI,0,0);

  // Büyüteç göze gelince dişli göz hafif büyür
  q.goz[1].scale.setScalar(lerp(1,1.68,ss(46.85,47.2,t)));

  kadra(cam,V(lerp(.04,-.04,k),1.58,lerp(5.15,4.45,ss(45.3,48.2,t))),V(0,1.4,.28),32,.41,0,.01*sin(t*2));
 };

 // ==================== ÇEKİM 8: kapanis (48.4 – 52.16) ====================
 const kapanis=(t,k,ag,cam)=>{
  const acDosya=eo(48.45,49.05,t);
  const gidi=ss(50.35,50.95,t); // 50.6 burnu gıdıklanır
  const hap=ss(50.96,51.14,t); // 51.0-51.4 kocaman HAPŞIRIR!
  const ucus=ss(51.06,51.82,t); // şapka kameraya uçar ve 51.8'de ekranı kaplar
  const tit=gidi*(1-hap)*sin(t*48)*.035;

  reset('ofis',t,{
   agiz:hap>.1?1:gidi>.2?lerp(ag,.65,gidi):ag,
   gul:1,
   kas:lerp(0,.7,gidi),
   kasY:lerp(.45,.9,gidi*(1-hap)),
   kapak:hap>.2?1:lerp(0,.68,gidi),
   dik:.18+.5*gidi+.32*hap,
   bak:[0,lerp(-.25,.35,gidi)],
   kafa:[lerp(.12,-.42,gidi)+.72*hap+tit,sin(t*4)*.06*(1-gidi),.06*sin(t*6)*(1-hap)],
   egil:lerp(.08,-.16,gidi)+.44*hap,
   esne:.05*sin(t*8)*(1-gidi)+.16*gidi*(1-hap)-.24*tepe(50.98,51.35,t)
  });

  masa.position.set(0,-.08,.48);
  lamba.position.set(-1.26,MASA_Y,.78);lamba.rotation.y=PI-.3;
  ampulMat.emissiveIntensity=2.2;lambaKoni.visible=true;lambaKoniMat.opacity=.16;
  lampLight.position.set(-.9,1.6,1.15);lampLight.intensity=4.4;

  // Dava dosyası masada açılır
  dosya.visible=true;
  dUstPivot.rotation.z=lerp(0,PI-.08,acDosya);

  // Sol el dosyayı tutar / hapşırınca havalanır
  const solH=L3([-.42,.92,.98],[-.85,1.25,.65],hap);
  kol(0,[-.75,.9,.55],solH,eu(.2,0,.4));

  // Sağ el kalemle not almaya hazır, heyecanlı sallanır; hapşırınca savrulur
  kalem.visible=true;
  const yazTit=.04*sin(t*14)*(1-gidi);
  const sagH=L3([.28+yazTit,.98+yazTit*.5,.98],[.88,1.32,.65],hap);
  kol(1,[.76,.94,.55],sagH,eu(.55*(1-hap),-.2,-.45));

  // Hapşırık tozları + hız çizgileri (51.02 - 51.55)
  const hdt=t-51.02;
  if(hdt>0&&hdt<.6){
   const hu=eo(0,.6,hdt);
   toz.forEach((p,i)=>{
    const a=i/10*6.283+.2;
    p.visible=true;
    p.position.set(cos(a)*(.25+hu*1.25),1.38+sin(a)*(.2+hu*.85),1.0+hu*1.8);
    p.scale.setScalar(.55+hu*1.1);
    p.material.opacity=(1-hu)*.85;
   });
   for(let i=0;i<8;i++){
    const m=ciz[i],a=i/8*6.283;
    m.visible=hdt<.35;
    m.position.set(cos(a)*(.55+hu*1.1),1.48+sin(a)*(.55+hu*1.1),1.2+hu*1.4);
    m.rotation.z=a-PI/2;
    m.scale.setScalar(1-hu*.6);
   }
  }

  // Kamera konumu (51.02'de hapşırık sarsıntısı)
  const sars=sonen(t-51.02,48,8)*.06;
  const camP=V(0,1.62+sars,4.85);
  kadra(cam,camP,V(0,1.42,.25),32,.41,0,sars*.5);
  cam.updateMatrixWorld(true);

  // Şapka 51.06'da kafadan fırlayıp kameraya uçar ve 51.8'de ekranı kaplar (şapkanın içi)
  if(ucus>0){
   hat.visible=false;
   hatFly.visible=true;
   q.updateMatrixWorld(true);
   const startW=q.kafa.localToWorld(HAT_P.clone());
   // Kamera ön yönü boyunca tam lensin hemen önüne gelip ekranı kaplasın
   const fwd=V(0,0,-1).applyQuaternion(cam.quaternion);
   const endW=camP.clone().addScaledVector(fwd,.24);
   const arc=sin(ucus*PI)*.55;
   hatFly.position.lerpVectors(startW,endW,ucus*ucus*(3-2*ucus));
   hatFly.position.y+=arc;
   // Uçarken hafif döner, varınca içi (alt açıklığı -Y) kameraya bakar -> rotation.x = -PI/2
   hatFly.rotation.set(lerp(HAT_R.x,-PI/2-.08,eo(0,1,ucus)),lerp(0,PI*1.0,ucus),lerp(0,.15*(1-ucus),ucus));
   hatFly.scale.setScalar(lerp(HAT_S,1.65,ss(.55,1,ucus)));
  }
 };

 return{s,kanca,suphe,dedektif,sira,nane62,olcum62,soru,kapanis};
}
