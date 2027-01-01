// EV (geri dönüş, şapkasız, burun kıpkırmızı): geri, tas, telefon, karanfil, yandi, uyustu, tinmadi, pastil, serin, acildi, alet
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
import {olcer,cizili,parlak,duzM,kadra,sonen,tepe} from './esya.js';
import {Akis} from './evortak.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0),LC=0x14173a;
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const geriE=(a,b,x,c=1.9)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const S=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b);

export function ev(env){
 const s=new THREE.Scene();
 s.environment=env;s.environmentIntensity=.55;
 const BG_SABAH=new THREE.Color(0xffe7cf),BG_SERIN=new THREE.Color(0xd2f4ff),BG_TEL=new THREE.Color(0xebd8c8);
 s.background=BG_SABAH.clone();
 s.fog=new THREE.Fog(0xffe7cf,16,38);

 // === IŞIKLAR (1 gölgeli yönlü + ortam + 1 sahne vurgulu nokta ışığı) ===
 const gun=new THREE.DirectionalLight(0xfff0d4,2.45);
 gun.position.set(-4.5,8.5,8.5);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);
 const sc=gun.shadow.camera;sc.left=sc.bottom=-6;sc.right=sc.top=6;sc.near=1;sc.far=28;
 gun.shadow.normalBias=.018;gun.shadow.radius=4;
 s.add(gun,gun.target);
 const hemi=new THREE.HemisphereLight(0xfff6e8,0xe6b48a,.85);s.add(hemi);
 const efektIsik=new THREE.PointLight(0xffffff,0,7,1.6);s.add(efektIsik);

 // === SABAH MUTFAĞI DEKORU ===
 const mutfak=new THREE.Group();s.add(mutfak);
 // Duvarlar (sıcak şeftali/krem + alt yarı fayans)
 const duvarCv=cv(512,512,g=>{
  const gr=g.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#ffe5c8');gr.addColorStop(.55,'#fff1de');gr.addColorStop(1,'#f8e2c6');
  g.fillStyle=gr;g.fillRect(0,0,512,512);
  // hafif duvar kağıdı dikey çizgileri
  g.fillStyle='rgba(255,255,255,.22)';
  for(let x=0;x<512;x+=32)g.fillRect(x,0,12,512);
 });
 const arkaDuvar=mesh(new THREE.PlaneGeometry(18,12),std(0xffffff,.92,0,{map:tex(duvarCv,true,[3,1])}),[0,5.2,-3.4],mutfak);
 arkaDuvar.castShadow=false;
 const yanDuvar=mesh(new THREE.PlaneGeometry(14,12).rotateY(PI/2),std(0xffe7cc,.92),[-5.2,5.2,2.5],mutfak);
 yanDuvar.castShadow=false;
 const yanDuvar2=mesh(new THREE.PlaneGeometry(14,12).rotateY(-PI/2),std(0xffdfbf,.92),[5.2,5.2,2.5],mutfak);
 yanDuvar2.castShadow=false;

 // Zemin (sıcak ahşap parke)
 const zeminCv=cv(512,512,g=>{
  g.fillStyle='#d99862';g.fillRect(0,0,512,512);
  const c=['#dfa16b','#d18f58','#e3a974','#cc8952'];
  for(let i=0;i<8;i++){g.fillStyle=c[i%4];g.fillRect(0,i*64,512,62);g.fillStyle='#ad6e3d';g.fillRect(0,i*64+62,512,2)}
 });
 const zemin=mesh(new THREE.PlaneGeometry(24,20).rotateX(-PI/2),std(0xffffff,.82,0,{map:tex(zeminCv,true,[4,4])}),[0,0,2.5],mutfak);
 zemin.castShadow=false;

 // Turkuaz mutfak dolapları (arka plan)
 const turkuaz=parlak(0x2ea3a8,.45,{clearcoat:.35}),turkuazK=parlak(0x227e83,.5);
 const tezgahM=parlak(0xfff5e6,.38),pirinc=std(0xf3c34a,.25,.75),ahsap=parlak(0xc97b42,.55,{clearcoat:.2});
 // Alt dolap sırası
 cizili(new THREE.BoxGeometry(9.6,1.65,1.15),turkuaz,[0,.825,-2.78],mutfak,'.02');
 cizili(new THREE.BoxGeometry(9.8,.12,1.28),tezgahM,[0,1.71,-2.75],mutfak,'.018');
 // Dolap kapakları & kulplar
 for(let i=-3;i<=3;i++){
  const x=i*1.32;
  cizili(new THREE.BoxGeometry(1.16,1.35,.06),turkuazK,[x,.82,-2.19],mutfak,'.012');
  mesh(new THREE.CapsuleGeometry(.022,.22,6,10),pirinc,[x+(i%2?-.42:.42),.95,-2.13],mutfak);
 }
 // Fayans duvar (tezgah üstü)
 const fayCv=cv(512,256,g=>{
  g.fillStyle='#fff9f0';g.fillRect(0,0,512,256);
  g.strokeStyle='#e4d5c3';g.lineWidth=4;
  for(let y=0;y<256;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();
   const off=(y/32)%2?32:0;for(let x=off;x<512;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}
 });
 const fayans=mesh(new THREE.PlaneGeometry(9.6,1.45),std(0xffffff,.45,0,{map:tex(fayCv,true,[3,1])}),[0,2.48,-3.34],mutfak);
 fayans.castShadow=false;

 // Üst dolaplar (sağda ve solda, ortada güneşli pencere!)
 for(const sx of[-3.35,3.35]){
  cizili(new THREE.BoxGeometry(2.7,1.8,.8),turkuaz,[sx,4.15,-2.95],mutfak,'.02');
  for(const dx of[-.62,.62]){
   cizili(new THREE.BoxGeometry(1.12,1.58,.06),turkuazK,[sx+dx,4.15,-2.54],mutfak,'.012');
   mesh(new THREE.CapsuleGeometry(.022,.2,6,10),pirinc,[sx+dx-(dx>0?.42:-.42),3.75,-2.48],mutfak);
  }
 }

 // Güneşli sabah penceresi (ortada arkada)
 const penc=new THREE.Group();penc.position.set(0,3.95,-3.32);mutfak.add(penc);
 const gokCv=cv(256,256,g=>{
  const r=g.createLinearGradient(0,0,0,256);
  r.addColorStop(0,'#8ad8ff');r.addColorStop(.55,'#d4f1ff');r.addColorStop(1,'#fff4c2');
  g.fillStyle=r;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(255,250,210,.9)';g.beginPath();g.arc(70,65,42,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(170,130,34,0,7);g.arc(200,138,26,0,7);g.arc(145,140,24,0,7);g.fill();
 });
 mesh(new THREE.PlaneGeometry(3.2,2.25),duzM(0xffffff,{map:tex(gokCv)}),[0,0,-.02],penc).castShadow=false;
 // Pencere çerçevesi
 const cerc=parlak(0xfff8ee,.45);
 for(const [w,h,x,y]of[[3.4,.14,0,1.15],[3.4,.16,0,-1.15],[.14,2.4,-1.65,0],[.14,2.4,1.65,0],[.09,2.25,0,0],[3.2,.09,0,.05]])
  cizili(new THREE.BoxGeometry(w,h,.12),cerc,[x,y,.04],penc,'.01');
 // Pencereden vuran yumuşak güneş huzmesi
 const huzme=mesh(new THREE.PlaneGeometry(4.2,6.8),new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),[-.1,2.6,-1.6],mutfak);
 huzme.rotation.set(-.25,.15,-.18);huzme.castShadow=false;

 // Tezgah üstü süsleri (baharat kavanozları, çaydanlık, saksı — arka planı zenginleştirir)
 const kav1=cizili(new THREE.CylinderGeometry(.14,.14,.36,18),parlak(0xff8c61,.35),[-2.35,1.95,-2.55],mutfak,'.012');
 cizili(new THREE.CylinderGeometry(.12,.12,.08,18),ahsap,[-2.35,2.16,-2.55],mutfak,'.01');
 cizili(new THREE.CylinderGeometry(.13,.13,.3,18),parlak(0xf7c948,.35),[-1.98,1.92,-2.6],mutfak,'.012');
 cizili(new THREE.CylinderGeometry(.11,.11,.07,18),ahsap,[-1.98,2.1,-2.6],mutfak,'.01');
 // Küçük nane saksısı tezgahta
 cizili(new THREE.CylinderGeometry(.18,.13,.26,18),parlak(0xd96b43,.6),[2.1,1.9,-2.5],mutfak,'.012');
 for(let i=0;i<6;i++){const a=i/6*PI*2;const yp=cizili(S(.11,12,10),parlak(0x42ba68,.4),[2.1+cos(a)*.12,2.12+(i%2)*.06,-2.5+sin(a)*.12],mutfak,'.008');yp.scale.set(1.2,.45,.75);yp.rotation.set(.3,a,.3)}

 // === MUTFK MASASI & SANDALYE ===
 const masa=new THREE.Group();mutfak.add(masa);
 cizili(new THREE.BoxGeometry(2.7,.13,1.55),ahsap,[0,1.02,0],masa,'.018');
 for(const [x,z]of[[-1.15,-.6],[1.15,-.6],[-1.15,.6],[1.15,.6]])
  cizili(new THREE.CylinderGeometry(.06,.045,1.0,14),ahsap,[x,.5,z],masa,'.012');

 const sandalye=new THREE.Group();mutfak.add(sandalye);
 cizili(new RoundedBoxGeometry(.95,.1,.92,3,.03),turkuaz,[0,.64,0],sandalye,'.015');
 cizili(new RoundedBoxGeometry(.95,.95,.1,3,.03),turkuaz,[0,1.15,-.42],sandalye,'.015');
 for(const [x,z]of[[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]])
  cizili(new THREE.CylinderGeometry(.042,.035,.64,12),ahsap,[x,.32,z],sandalye,'.01');

 // Masa üstü küçük eşyalar (geri sarma sahnesinde uçar, normalde masada durur)
 const kupa=new THREE.Group();s.add(kupa);
 cizili(new THREE.CylinderGeometry(.13,.11,.26,20),parlak(0xffe169,.35),[0,.13,0],kupa,'.012');
 cizili(new THREE.TorusGeometry(.08,.025,10,20,PI).rotateZ(-PI/2),parlak(0xffe169,.35),[.12,.14,0],kupa,'.008');
 const peceteKutu=new THREE.Group();s.add(peceteKutu);
 cizili(new RoundedBoxGeometry(.44,.22,.26,3,.02),parlak(0x52c4c7,.45),[0,.11,0],peceteKutu,'.014');
 const pec=cizili(new THREE.ConeGeometry(.11,.22,6),parlak(0xffffff,.7),[0,.26,0],peceteKutu,'.008');pec.scale.set(1.2,1,.35);pec.rotation.z=.2;

 // === KÜRDAN (şapkasız, esnek kollar, patiler, kızarma shader'ı, şiş kırmızı burun) ===
 const q=kurdan();s.add(q);
 const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;
 q.uc.children[0].children[0].visible=false;
 // Kızarma shader'ı kafa gövdesine (yandi sahnesinde aşağıdan yukarı kızarır)
 const uKizar={value:0};
 const basMesh=q.kafa.children[0];
 const basMat=basMesh.material.clone();
 basMat.onBeforeCompile=sh=>{
  sh.uniforms.uKizar=uKizar;
  sh.vertexShader='varying float vKY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKY=position.y;');
  sh.fragmentShader='varying float vKY;uniform float uKizar;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(uKizar>0.001){float lim=mix(-0.72,0.78,uKizar);float f=smoothstep(lim+0.18,lim-0.18,vKY)*min(1.,uKizar*1.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.98,0.16,0.12),f*0.82);}`);
 };
 basMat.customProgramCacheKey=()=>'s2kizar';
 basMesh.material=basMat;

 // Kol kemikleri (uzayabilen silindir + eklem küreleri)
 const SIL=new THREE.CylinderGeometry(.072,.072,1,18,1,true);
 for(const g of q.kollar){
  for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}
  cizili(S(.073,16,12),kurk,[0,0,0],g);cizili(S(.073,16,12),kurk,[0,0,0],g.dirsek);
 }
 // Patiler
 const pati=q.kollar.map((g,i)=>{
  const yn=i?-1:1,ayak=new THREE.Group(),par=new THREE.Group();g.el.add(ayak,par);
  for(const[x,y]of[[-.068,.072],[0,.098],[.068,.072]])cizili(S(.044,14,10),krem,[x,y,.012],ayak,'.009');
  const ped=mesh(S(.052,14,10),std(KR.pembe,.7),[0,-.018,.09],ayak);ped.scale.set(1.1,.9,.45);
  cizili(new THREE.CapsuleGeometry(.042,.13,6,12),krem,[yn*.052,.15,.01],par,'.012');
  for(const[x,y]of[[-.012,.088],[-.07,.062]])cizili(S(.046,14,10),krem,[yn*x,y,.03],par,'.009');
  const uK={value:.018},cm=new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide});
  cm.onBeforeCompile=sh=>{sh.uniforms.uK=uK;sh.vertexShader='uniform float uK;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*uK;')};
  cm.customProgramCacheKey=()=>'s2el';
  g.el.traverse(o=>{if(o.isMesh&&o.material.side===THREE.BackSide)o.material=cm});
  return{ayak,par,uK};
 });
 const buyuk=(i,x,y=x,z=x)=>{q.kollar[i].el.scale.set(x,y,z);pati[i].uK.value=.018/Math.max(.6,(x+y)/2)};
 const kol=(i,E,H,Q)=>{const g=q.kollar[i],d=g.dirsek,a=V(...E).sub(g.position),b=V(...H).sub(V(...E)),la=a.length(),lb=b.length();
  g.quaternion.setFromUnitVectors(NY,a.normalize());d.quaternion.setFromUnitVectors(NY,b.normalize().applyQuaternion(g.quaternion.clone().invert()));
  g.children[0].scale.y=la;g.children[0].position.y=-la/2;d.position.y=-la;d.children[0].scale.y=lb;d.children[0].position.y=-lb/2;
  g.el.position.y=-lb;g.el.quaternion.copy(g.quaternion).multiply(d.quaternion).invert().multiply(Q||eu(0,0,0))};
 const DIN=[[[-.56,.66,.12],[-.6,.42,.22]],[[.56,.66,.12],[.6,.42,.22]]];
 const govdeN=v=>{q.updateMatrixWorld(true);return q.govde.worldToLocal(v.clone())};

 // === ŞİŞ KIRMIZI BURUN (q.kafa üstünde, normal burnu örter) ===
 const kirmiziBurun=new THREE.Group();kirmiziBurun.position.set(0,-.165,.67);q.kafa.add(kirmiziBurun);
 const kbM=parlak(0xff3b30,.22,{clearcoat:.95,clearcoatRoughness:.15});
 const kbTop=cizili(S(.145,28,20),kbM,[0,0,0],kirmiziBurun,'.015');kbTop.scale.set(1.18,.95,.95);
 mesh(S(.036,14,10),duzM(0xffffff),[-.05,.045,.115],kirmiziBurun).castShadow=false;
 mesh(S(.016,12,8),duzM(0xffffff),[-.015,.07,.122],kirmiziBurun).castShadow=false;

 // Şişen yanaklar (tas sahnesinde nefes tutarken büyür)
 const yanaklar=[-1,1].map(sx=>{
  const m=cizili(S(.16,20,16),parlak(0xff9c8a,.55),[sx*.35,-.28,.45],q.kafa,'.012');
  m.scale.setScalar(.01);return m;
 });

 // === İKİ MİNİK TAŞ TIKAÇ (burnun iki deliğinde) ===
 const tasGrup=new THREE.Group();kirmiziBurun.add(tasGrup);
 const tasM=parlak(0x7c8594,.75,{clearcoat:.1});
 const taslar=[-1,1].map((sx,idx)=>{
  const g=new THREE.Group();g.position.set(sx*.085,-.115,.075);tasGrup.add(g);
  const geo=new THREE.DodecahedronGeometry(.088,1);
  const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*(1+.12*sin(y*22+idx)),y*1.12,z*.95)}geo.computeVertexNormals();
  cizili(geo,tasM,[0,0,0],g,'.011');
  // tinmadi sahnesinde uykulu/esneyen minik yüz!
  const yuz=new THREE.Group();yuz.position.set(0,-.01,.082);g.add(yuz);
  for(const ex of[-.028,.028]){
   const e=mesh(new THREE.BoxGeometry(.026,.008,.01),duzM(LC),[ex,.02,0],yuz);e.rotation.z=ex>0?-.15:.15;e.castShadow=false;
  }
  const esneAgiz=mesh(S(.022,12,10),duzM(0x4a1220),[0,-.022,0],yuz);esneAgiz.scale.set(.8,1.2,.4);esneAgiz.castShadow=false;
  g.yuz=yuz;g.esneAgiz=esneAgiz;
  return g;
 });

 // === KULAKTAN ÇIKAN BUHARLAR (tas sahnesi) ===
 const buhar=[...Array(10)].map(()=>{const p=puff(0xffffff,.32,s);p.material.toneMapped=false;p.material.fog=false;return p});

 // === AKILLI TELEFON (karanfil çizimli, yazı/logo yok) ===
 const tel=new THREE.Group();s.add(tel);
 const TW=.56,TH=1.04;
 cizili(new RoundedBoxGeometry(TW,TH,.068,4,.065),parlak(0x28315c,.35),[0,0,0],tel,'.014');
 const telCv=cv(256,480,g=>{
  const gr=g.createLinearGradient(0,0,0,480);gr.addColorStop(0,'#e8f7ff');gr.addColorStop(1,'#fff6e3');
  g.fillStyle=gr;g.beginPath();g.roundRect(0,0,256,480,26);g.fill();
  // yuvarlak kart arka planı
  g.fillStyle='#ffe8c2';g.beginPath();g.arc(128,230,96,0,7);g.fill();
  g.strokeStyle='#14173a';g.lineWidth=7;g.stroke();
  // basit karanfil çizimi (çivi gibi sap, 4 dişli taç, yuvarlak tomurcuk)
  g.save();g.translate(128,245);g.rotate(-.42);
  // sap
  g.fillStyle='#5c2d16';g.strokeStyle='#14173a';g.lineWidth=7;g.lineJoin='round';
  g.beginPath();g.moveTo(-14,-20);g.lineTo(14,-20);g.lineTo(8,76);g.lineTo(-8,76);g.closePath();g.fill();g.stroke();
  // yuvarlak tomurcuk
  g.fillStyle='#8c4e27';g.beginPath();g.arc(0,-42,24,0,7);g.fill();g.stroke();
  // 4 dişli taç
  g.fillStyle='#4a2210';
  for(const [x1,y1,x2,y2]of[[-14,-20,-34,-44],[-6,-22,-14,-52],[6,-22,14,-52],[14,-20,34,-44]]){
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x1*.4,y1-10);g.closePath();g.fill();g.stroke();
  }
  g.restore();
  // altta iki küçük renkli nokta (yazısız arayüz hissi)
  g.fillStyle='#4fd37a';g.beginPath();g.roundRect(54,365,148,26,13);g.fill();
  g.fillStyle='#ff8c61';g.beginPath();g.roundRect(78,408,100,16,8);g.fill();
 });
 const telEkran=mesh(new THREE.PlaneGeometry(TW-.065,TH-.1),duzM(0xffffff,{map:tex(telCv)}),[0,0,.036],tel);
 telEkran.castShadow=false;

 // === DEV KURU KARANFİL (baharat: çivi sap + 4 dişli taç + yuvarlak tomurcuk) ===
 const karanfilObj=new THREE.Group();s.add(karanfilObj);
 const sapM=parlak(0x4f2614,.72,{clearcoat:.15}),tacM=parlak(0x3e1c0e,.68),tomM=parlak(0x8a4b25,.55,{clearcoat:.25});
 // Çivi gibi hafif daralan sap (y: -0.45 .. +0.16)
 const sapGeo=new THREE.LatheGeometry([[0,-.45],[.042,-.43],[.055,-.2],[.078,.02],[.092,.14],[.06,.18],[0,.18]].map(v=>new THREE.Vector2(...v)),20);
 cizili(sapGeo,sapM,[0,0,0],karanfilObj,'.013');
 // Yuvarlak tomurcuk (tepede)
 const tom=cizili(S(.115,20,16),tomM,[0,.26,0],karanfilObj,'.012');tom.scale.set(1,1.05,1);
 // 4 dişli taç (çevresinde dışa hafif açılan 4 sivri diş)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4;
  const disG=new THREE.Group();disG.position.set(cos(a)*.075,.14,sin(a)*.075);disG.rotation.y=-a;disG.rotation.z=-.52;
  const cone=cizili(new THREE.ConeGeometry(.055,.22,6),tacM,[0,.08,0],disG,'.01');cone.scale.set(1,1,.65);
  karanfilObj.add(disG);
 }

 // === ÇİZGİ FİLM ALEVİ + KIVILCIMLAR (yandi sahnesi) ===
 const alevGrup=new THREE.Group();q.agiz.add(alevGrup);
 const alevDis=cizili(new THREE.ConeGeometry(.24,.95,12),duzM(0xff421c),[0,0,.48],alevGrup,'.014');alevDis.rotation.x=PI/2;
 const alevOrta=mesh(new THREE.ConeGeometry(.17,.74,12),duzM(0xff9c1a),[0,0,.42],alevGrup);alevOrta.rotation.x=PI/2;alevOrta.castShadow=false;
 const alevIc=mesh(new THREE.ConeGeometry(.1,.48,10),duzM(0xfff49a),[0,0,.32],alevGrup);alevIc.rotation.x=PI/2;alevIc.castShadow=false;
 const kivilcim=[...Array(10)].map(()=>mesh(S(.045,8,8),duzM(0xffcc22),[0,0,0],s));
 kivilcim.forEach(m=>m.castShadow=false);

 // === LASTİK GİBİ SARKAN DİL (uyustu sahnesi) ===
 const dilM=parlak(0xff6b88,.35,{clearcoat:.75});
 const dilGrup=new THREE.Group();q.kafa.add(dilGrup);
 const dilMesh=new THREE.Mesh(new THREE.BufferGeometry(),dilM);
 const dilCiz=new THREE.Mesh(dilMesh.geometry,new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide}));
 dilCiz.material.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*0.015;')};
 dilCiz.material.customProgramCacheKey=()=>'s2dil';
 dilMesh.castShadow=true;dilGrup.add(dilMesh,dilCiz);
 const dilUc=cizili(S(.072,16,12),dilM,[0,0,0],dilGrup,'.013');dilUc.scale.set(1.15,.65,1.1);
 const setDil=(salla,uzun=1)=>{
  const pts=[V(0,-.34,.56),V(salla*.08,-.46,.72),V(salla*.22,-.66*uzun,.74),V(salla*.38,-.92*uzun,.66)];
  const c=new THREE.CatmullRomCurve3(pts);
  dilMesh.geometry.dispose();
  dilMesh.geometry=dilCiz.geometry=new THREE.TubeGeometry(c,18,.062,12,false);
  dilUc.position.copy(pts[3]);dilUc.rotation.z=salla*.6;
 };

 // === PARLAYAN YEŞİL NANELİ PASTİL (pastil sahnesi) ===
 const pastilObj=new THREE.Group();s.add(pastilObj);
 const pasM=parlak(0x28e88c,.18,{emissive:0x14b868,emissiveIntensity:.65,clearcoat:1,clearcoatRoughness:.08});
 const pasDisk=cizili(S(.14,24,18),pasM,[0,0,0],pastilObj,'.014');pasDisk.scale.set(1.15,1.15,.48);
 const pasParla=glow(0x5affb4,.95,pastilObj);pasParla.position.z=.05;

 // === SERİN RÜZGAR, KAR TANELERİ & KIRAĞI (serin sahnesi) ===
 const ruzgarAkis=new Akis(s,{n:120,k:10,r:.016,boy:.24,ekle:true,sd:19});
 const karCv=cv(128,128,g=>{
  g.translate(64,64);g.strokeStyle='#ffffff';g.lineWidth=7;g.lineCap='round';
  for(let i=0;i<6;i++){
   g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,48);g.stroke();
   g.beginPath();g.moveTo(0,26);g.lineTo(-14,38);g.moveTo(0,26);g.lineTo(14,38);g.stroke();
  }
 });
 const karTex=tex(karCv);
 seed(31);
 const karlar=[...Array(26)].map(()=>({
  sp:new THREE.Sprite(new THREE.SpriteMaterial({map:karTex,color:0xe8fbff,transparent:true,depthWrite:false,fog:false})),
  x:(rnd()-.5)*4.2,y:.6+rnd()*2.2,z:-1.5+rnd()*4.2,v:.7+rnd()*1.1,sz:.1+rnd()*.16,f:rnd()*6.28
 }));
 karlar.forEach(o=>s.add(o.sp));
 // Kirpiklerde/kaşlarda kırağı (buz kristalleri)
 const kiragiGrup=new THREE.Group();q.gozluk.add(kiragiGrup);
 const buzM=parlak(0xcff8ff,.15,{emissive:0x5ce8ff,emissiveIntensity:.55,clearcoat:1});
 for(const sx of[-1,1])for(let i=0;i<5;i++){
  const a=lerp(-.9,.9,i/4);
  const ic=mesh(new THREE.ConeGeometry(.022,.11+.03*(i%2),5),buzM,[sx*.245+sin(a)*.19,cos(a)*.21+.03,.085],kiragiGrup);
  ic.rotation.z=-a*.8;ic.rotation.x=.3;ic.castShadow=false;
 }

 // === KONFETİ NANE YAPRAKLARI (acildi sahnesi) ===
 const yaprakShape=new THREE.Shape();
 yaprakShape.moveTo(0,-.14);yaprakShape.quadraticCurveTo(.12,0,0,.16);yaprakShape.quadraticCurveTo(-.12,0,0,-.14);
 const yaprakGeo=new THREE.ShapeGeometry(yaprakShape,8);
 const YN=38;
 const yaprakIM=new THREE.InstancedMesh(yaprakGeo,new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.35,clearcoat:.5,side:THREE.DoubleSide}),YN);
 yaprakIM.frustumCulled=false;s.add(yaprakIM);
 seed(53);
 const YD=[];
 const yRenk=[0x2ee682,0x4fd37a,0x1ac77c,0x7bf5a8,0x35d6d0];
 for(let i=0;i<YN;i++){
  yaprakIM.setColorAt(i,new THREE.Color(yRenk[i%yRenk.length]));
  YD.push({a:rnd()*PI*2,r:.4+rnd()*1.9,vy:1.6+rnd()*2.2,y0:1.0+rnd()*.9,rx:rnd()*6,ry:rnd()*6,rz:rnd()*6,sc:.75+rnd()*.75});
 }

 // === BURUN ÖLÇER (alet sahnesi) ===
 const olc=olcer();s.add(olc);
 // Ölçer için küçük ayak/stand (havada durmasın)
 const olcStand=cizili(new THREE.BoxGeometry(.65,.12,.4),parlak(0x1b1f4b,.45),[0,-.58,-.08],olc,'.012');

 // === TOZ & GERİ SARMA ÇİZGİLERİ ===
 const toz=[...Array(9)].map(()=>{const p=puff(0xffffff,.42,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const ciz=[...Array(8)].map(()=>mesh(new THREE.CapsuleGeometry(.024,.45,4,8),duzM(0xffffff),[0,0,0],s));
 ciz.forEach(m=>m.castShadow=false);
 const tozla=(x,c,r=1,sure=.45)=>{if(x<=0||x>=sure)return;const m=eo(0,sure,x);toz.forEach((p,i)=>{const a=i/9*6.283+.2;p.visible=true;p.position.set(c.x+cos(a)*(.3+m*r),c.y+.25+.35*m+.08*m*(i%3),c.z+sin(a)*(.25+m*r*.6));p.scale.setScalar(.5+m*.9);p.material.opacity=1-(x/sure)**2})};

 // === ORTAK SIFIRLAMA ===
 const bas=(t,p={})=>{
  s.background.copy(BG_SABAH);s.fog.color.copy(BG_SABAH);
  gun.intensity=2.45;gun.position.set(-4.5,8.5,8.5);gun.color.set(0xfff0d4);
  hemi.intensity=.85;hemi.color.set(0xfff6e8);
  efektIsik.intensity=0;huzme.visible=true;
  uKizar.value=0;
  q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
  pati.forEach((x,i)=>{x.ayak.visible=true;x.par.visible=false;buyuk(i,1);q.goz[i].scale.setScalar(1);q.goz[i].bebek.rotation.set(0,0,0);q.bacak[i].rotation.z=0});
  // Şiş kırmızı burun varsayılan görünür (ev geri dönüşü)
  kirmiziBurun.visible=true;kirmiziBurun.scale.setScalar(1.0);
  yanaklar.forEach(y=>{y.visible=false;y.scale.setScalar(.01)});
  tasGrup.visible=false;taslar.forEach(tl=>{tl.position.y=-.115;tl.rotation.set(0,0,0);tl.yuz.visible=false});
  buhar.forEach(b=>b.visible=false);
  tel.visible=false;karanfilObj.visible=false;
  alevGrup.visible=false;kivilcim.forEach(k=>k.visible=false);
  dilGrup.visible=false;pastilObj.visible=false;
  ruzgarAkis.m.visible=false;karlar.forEach(o=>o.sp.visible=false);kiragiGrup.visible=false;
  yaprakIM.visible=false;olc.visible=false;olcStand.visible=true;
  toz.forEach(p=>p.visible=false);ciz.forEach(c=>c.visible=false);
  // Masa & sandalye varsayılan konumları
  masa.visible=true;masa.position.set(0,0,.95);masa.rotation.set(0,0,0);
  sandalye.visible=true;sandalye.position.set(0,0,-.35);sandalye.rotation.set(0,0,0);
  kupa.visible=true;kupa.position.set(.85,1.085,.75);kupa.rotation.set(0,0,0);
  peceteKutu.visible=true;peceteKutu.position.set(-.88,1.085,.82);peceteKutu.rotation.set(0,.25,0);
  q.poz(t,p);
  q.updateMatrixWorld(true);
 };

 // ============================================================================
 // 1. geri (7.05 – 8.1): tersine savrulma, Kürdan dönerek gelir, sandalyeye düşer
 // ============================================================================
 const geri=(t,k,ag,cam)=>{
  const u=clamp((t-7.05)/1.05);
  const uc=clamp((t-7.05)/.72),kon=t-7.77;
  const havada=t<7.77;
  const ez=havada?.16*sin(PI*uc):-.26*Math.exp(-10*Math.max(0,kon))*cos(22*Math.max(0,kon));
  bas(t,{agiz:havada?.7:Math.max(ag,.25),gul:havada?.3:1,kasY:.7*(1-u)+.3,dik:.85*(1-ss(.65,.95,u)),bak:[0,havada?-.3:0],
   kafa:[havada?-.18:0,0,havada?.25*sin(uc*PI*2):.06*sonen(kon,18,6)],
   bac:havada?[-.9,.7]:[-1.15,-1.15],esne:ez,egil:havada?.15:0});
  masa.position.set(0,0,1.25);
  sandalye.position.set(0,0,-.15);
  // Kürdan dönerek sağ üstten sandalyeye iner
  const spin=(1-eo(0,1,uc))*PI*4.2;
  q.position.set(lerp(2.4,0,eo(0,1,uc)),havada?lerp(2.2,.42,uc*uc)+.7*sin(PI*uc):.42,lerp(-.9,-.08,eo(0,1,uc)));
  q.rotation.set(havada?.35*(1-uc):0,spin,havada?-.4*(1-uc):0);
  // Kollar havada savrulur, konunca açılır
  const k0=havada?[[-.88,1.15,.2],[-1.15,1.62,.35]]:[[-.74,.74,.2],[-.96,.62,.42]];
  const k1=havada?[[.88,1.15,.2],[1.15,1.62,.35]]:[[.74,.74,.2],[.96,.62,.42]];
  kol(0,k0[0],k0[1],eu(0,0,.45));kol(1,k1[0],k1[1],eu(0,0,-.45));
  // Mutfak eşyaları tersine uçup masaya yerine oturur
  const eU=eo(0,.78,u);
  kupa.position.set(lerp(-1.9,.85,eU),lerp(2.6,1.085,eU)+.5*sin(PI*eU),lerp(2.1,1.05,eU));
  kupa.rotation.set((1-eU)*3.8,(1-eU)*5.2,(1-eU)*2.4);
  peceteKutu.position.set(lerp(2.1,-.88,eU),lerp(2.9,1.085,eU)+.4*sin(PI*eU),lerp(1.9,1.1,eU));
  peceteKutu.rotation.set((1-eU)*-2.9,(1-eU)*4.5+.25,(1-eU)*-3.1);
  // Geri sarma hız çizgileri
  for(let i=0;i<8;i++){
   const m=ciz[i],a=i/8*PI*2+u*9;
   m.visible=havada;
   m.position.set(q.position.x+cos(a)*1.35,q.position.y+1.1+sin(a)*1.1,q.position.z+.4);
   m.rotation.z=a;m.scale.set(1,1.4*(1-uc*.5),1);
  }
  tozla(kon,V(0,.5,-.05),1.1,.35);
  const sars=sonen(kon,45,10)*.06;
  kadra(cam,V(lerp(.5,0,eU),2.25+sars,lerp(9.6,7.6,eU)),V(0,1.45,0),32,.41,0,lerp(-.08,0,eU));
 };

 // ============================================================================
 // 2. tas (8.1 – 9.95): yüz yakın, şiş kırmızı burun, 2 taş tıkaç, nefes alma, kulaktan buhar
 // ============================================================================
 const tas=(t,k,ag,cam)=>{
  const x=t-8.1;
  // İki zorlanma dalgası (8.25-8.95 ve 9.05-9.85)
  const z1=tepe(.12,.82,x),z2=tepe(.92,1.72,x),zor=Math.max(z1,z2);
  const tit=sin(t*58)*.022*zor;
  bas(t,{agiz:zor>.25?0:ag*.6,gul:-1,kas:.85*zor+.25,kasY:-.2*zor,kapak:.72*zor+.15,dik:.2+.55*zor,
   bak:[0,-.35*(1-zor)],kafa:[-.08*zor+tit,tit*.8,sin(t*36)*.04*zor],esne:-.12*zor,egil:.08*zor});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  // Dev şiş kırmızı burun + nabız
  kirmiziBurun.scale.setScalar(1.32+.12*zor+.03*sin(t*14));
  // Yanaklar şişer
  yanaklar.forEach((y,i)=>{y.visible=zor>.05;y.scale.setScalar(.55+1.15*zor)});
  // İki taş tıkaç (kıpırdamaz, sadece milimlik titrer!)
  const tasGir=geriE(.05,.38,x,1.6);
  tasGrup.visible=true;
  taslar.forEach((tl,i)=>{
   const sx=i?1:-1;
   tl.scale.setScalar(clamp(tasGir)*1.08);
   tl.position.set(sx*.095+tit*.25,-.115+tit*.18,.08);
  });
  // Patiler yumruk gibi yüzün yanında sıkılır
  for(const i of[0,1]){
   const sx=i?1:-1;
   kol(i,[sx*.68,.88,.25],[sx*(.58-.06*zor),1.15+.08*zor,.48],eu(.2,0,-sx*.35));
   buyuk(i,1.2);
  }
  // Kulaklardan buhar fışkırır (zorlanma tepelerinde)
  const buharGuc=ss(.35,.55,x);
  if(buharGuc>.02){
   q.updateMatrixWorld(true);
   for(let i=0;i<10;i++){
    const sx=i<5?-1:1,idx=i%5;
    const f=((t*2.4+idx*.2)%1);
    const kPos=q.kafa.localToWorld(V(sx*.75,.21,.15));
    const p=buhar[i];p.visible=true;
    p.position.set(kPos.x+sx*(.08+f*.95),kPos.y+.12*f+sin(f*8+idx)*.06,kPos.z+.05);
    p.scale.setScalar((.22+.65*f)*buharGuc*(.5+.5*zor));
    p.material.opacity=(1-f)*buharGuc*(.45+.55*zor);
   }
  }
  kadra(cam,V(tit*.5,1.52,lerp(4.45,4.1,ss(0,1.8,x))),V(0,1.44,.35),30,.40,0,tit*.4);
 };

 // ============================================================================
 // 3. telefon (9.95 – 11.3): telefona bakar, yüzü ekran ışığıyla aydınlanır, gözler büyür
 // ============================================================================
 const telefon=(t,k,ag,cam)=>{
  const x=t-9.95,aha=ss(.55,.85,x);
  bas(t,{agiz:Math.max(ag,.22+.45*aha),gul:1,kas:-.35*aha,kasY:.35+.65*aha,kapak:0,dik:.12+.35*tepe(.52,.95,x),
   bak:[.15,-.35],kafa:[.14-.06*aha,-.18+.06*aha,.04*sin(t*5)],esne:.08*sonen(x-.58,16,5),egil:.1});
  // Ekran ışığı yüzü aydınlatsın diye ortamı hafifçe yumuşat
  s.background.copy(BG_TEL);s.fog.color.copy(BG_TEL);
  gun.intensity=1.45;hemi.intensity=.55;
  masa.position.set(0,0,1.1);sandalye.position.set(0,0,-.35);
  q.position.set(-.18,.38,0);q.rotation.y=.18;
  kirmiziBurun.scale.setScalar(1.12);
  // Gözler büyür
  const gb=1.08+.16*aha;q.goz.forEach(g=>g.scale.setScalar(gb));
  // Telefon: Kürdan'ın önünde ama izleyici de ekranı net görsün (sola-öne açılı)
  tel.visible=true;
  const telP=V(.38,1.52+.03*sin(t*4),.88);
  tel.position.copy(telP);tel.rotation.set(-.18,-.58,.08,'YXZ');
  // Ekran ışığı Kürdan'ın yüzüne vurur
  efektIsik.color.set(0xb8ecff);efektIsik.intensity=4.2+.4*sin(t*12);
  efektIsik.position.set(.2,1.62,1.02);
  // İki pati telefonu yanlarından tutar
  const p0=govdeN(V(.12,1.35,.98)),p1=govdeN(V(.58,1.42,.74));
  kol(0,[-.62,.78,.42],p0.toArray(),eu(.3,-.4,.35));
  kol(1,[.68,.84,.36],p1.toArray(),eu(.3,.5,-.35));
  buyuk(0,1.18);buyuk(1,1.18);
  kadra(cam,V(.08,1.88,lerp(5.2,4.75,ss(0,1.3,x))),V(.08,1.65,.35),30,.40,0,.01*sin(t*2.5));
 };

 // ============================================================================
 // 4. karanfil (11.3 – 13.0): dev kuru karanfil, iki patisiyle tutar, dilinin altına sokar (12.3)
 // ============================================================================
 const karanfil=(t,k,ag,cam)=>{
  const x=t-11.3;
  // 0..0.65 inceler/hazırlanır, 0.65..1.05 ağzına götürür (12.3 = x 1.0 "koydum"), 1.05..1.7 yutar/bekler
  const yak=ss(.58,.96,x),gir=ss(.94,1.18,x),kap=ss(1.16,1.32,x);
  const agAc=Math.max(ag*.5,tepe(.52,1.28,x)*.95);
  bas(t,{agiz:agAc,gul:kap>.5?.3:1,kas:kap>.5?.2:-.15,kasY:.4+.4*tepe(.6,1.1,x),
   dik:.12+.25*tepe(.95,1.25,x),bak:[0,lerp(-.38,-.15,yak)],
   kafa:[lerp(.06,-.18,yak)*(1-kap)+.06*kap,.04*sin(t*4),lerp(-.05,.04,yak)],
   esne:.06*sonen(x-1.0,16,5)-.05*tepe(.4,.65,x)});
  masa.position.set(0,0,1.15);sandalye.position.set(0,0,-.35);
  q.position.set(0,.35,0);
  kirmiziBurun.scale.setScalar(1.12);
  // Dev karanfilin yolu: önde net sergilenir -> ağza girer -> kaybolur
  karanfilObj.visible=gir<.98;
  const kPos=V(lerp(.02,0,yak),lerp(1.36,1.53,yak),lerp(1.08,.62,yak)-.22*gir);
  karanfilObj.position.copy(kPos);
  karanfilObj.rotation.set(lerp(.25,1.35,yak),lerp(.35,0,yak),lerp(-.88,-.25,yak));
  karanfilObj.scale.setScalar(lerp(1.35,1.0,yak)*(1-gir*.72));
  // İki pati karanfili iki yandan tutar; ağız kapanınca patiler aşağı iner
  const h0=govdeN(kPos.clone().add(V(-.28*(1-yak*.3),-.08*(1-kap)-.35*kap,.05)));
  const h1=govdeN(kPos.clone().add(V(.28*(1-yak*.3),-.08*(1-kap)-.35*kap,.05)));
  kol(0,[-.68,.88,.42],h0.toArray(),eu(.35,0,.5));
  kol(1,[.68,.88,.42],h1.toArray(),eu(.35,0,-.5));
  buyuk(0,1.22);buyuk(1,1.22);
  // Ağız kapandığında yanakta ufak şişlik
  if(kap>.2){yanaklar[1].visible=true;yanaklar[1].scale.setScalar(.85*kap)}
  kadra(cam,V(0,1.88,lerp(5.1,4.7,ss(0,1.6,x))),V(0,1.62,.35),30,.40,0,0);
 };

 // ============================================================================
 // 5. yandi (13.0 – 14.0): yüz aşağıdan yukarı kızarır, ağızdan alev fışkırır, zıplar
 // ============================================================================
 const yandi=(t,k,ag,cam)=>{
  const x=t-13.0;
  const cok=tepe(0,.16,x),zip=tepe(.14,.92,x),alevK=ss(.18,.34,x)*(1-ss(.88,1.0,x));
  const tit=sin(t*64)*.035*alevK;
  bas(t,{agiz:Math.max(ag,.92*ss(.12,.25,x)),gul:-1,kas:.75,kasY:.9,kapak:0,dik:.2+.8*ss(.1,.3,x),
   bak:[0,.15],kafa:[-.2*zip+tit,tit*.6,sin(t*42)*.06*zip],bac:[-.7*zip,.65*zip],
   esne:-.2*cok+.22*zip,egil:-.08*zip});
  masa.position.set(0,0,1.3);sandalye.position.set(0,0,-.35);
  q.position.set(0,.35+.72*zip,0);
  kirmiziBurun.scale.setScalar(1.18);
  // Yüz aşağıdan yukarı kızarır!
  uKizar.value=ss(.02,.52,x);
  // Gözler faltaşı
  q.goz.forEach(g=>g.scale.setScalar(1.22));
  // Kollar panikle havaya fırlamış
  const fl=sin(t*32)*.14;
  kol(0,[-.86,1.08,.2],[-1.12,1.62+fl,.32],eu(0,0,.55));
  kol(1,[.86,1.08,.2],[1.12,1.62-fl,.32],eu(0,0,-.55));
  buyuk(0,1.25);buyuk(1,1.25);
  // Çizgi film alevi ağızdan öne-yukarı fışkırır
  alevGrup.visible=alevK>.02;
  const flk=1+.18*sin(t*48);
  alevGrup.scale.set(alevK*(.9+.15*sin(t*39)),alevK*(.9+.15*cos(t*43)),alevK*1.25*flk);
  alevGrup.rotation.x=-.28;
  efektIsik.color.set(0xff6b1a);efektIsik.intensity=6.0*alevK;
  q.updateMatrixWorld(true);
  const agW=q.agiz.getWorldPosition(V(0,0,0));
  efektIsik.position.copy(agW).add(V(0,.15,.65));
  // Kıvılcımlar
  kivilcim.forEach((m,i)=>{
   const f=((x*2.2+i*.11)%1);
   m.visible=alevK>.1;
   m.position.set(agW.x+sin(i*2.1+t*9)*(.15+.65*f),agW.y+.15*f+.35*sin(f*PI),agW.z+.35+f*1.25);
   m.scale.setScalar((1-f)*alevK*1.2);
  });
  tozla(x-.14,V(0,.4,0),1.0,.4);
  kadra(cam,V(tit*.7,2.05+tit*.5,lerp(6.4,6.9,zip)),V(0,1.72,.2),32,.40,0,tit*.5);
 };

 // ============================================================================
 // 6. uyustu (14.0 – 15.0): dil lastik gibi dışarı sarkar, sallanır, gözler şaşı
 // ============================================================================
 const uyustu=(t,k,ag,cam)=>{
  const x=t-14.0,sark=geriE(0,.28,x,1.8),salla=sin(t*13.5)*.85;
  bas(t,{agiz:.72,gul:-1,kas:-.55,kasY:.3,kapak:.32,dik:.12,bak:[0,0],
   kafa:[.1+.04*sin(t*6),.06*sin(t*4.5),.11*sin(t*5.5)],esne:-.06+.03*sin(t*7)});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(1.16);
  // Kızarıklık hafifçe soluyor
  uKizar.value=.45*(1-ss(0,.85,x));
  // Gözler ŞAŞI (ikisi de içeri burna doğru bakar)
  q.goz[0].bebek.position.set(.075,-.02,.085);
  q.goz[1].bebek.position.set(-.075,.025,.085);
  q.goz[0].scale.setScalar(1.12);q.goz[1].scale.setScalar(1.06);
  // Lastik gibi sarkan, sallanan pembe dil
  dilGrup.visible=true;
  setDil(salla*clamp(sark),clamp(sark));
  // Kollar bitkin iki yana sarkık
  kol(0,[-.6,.64,.1],[-.66,.35,.18],eu(0,0,.2));
  kol(1,[.6,.64,.1],[.66,.35,.18],eu(0,0,-.2));
  kadra(cam,V(0,1.46,4.25),V(0,1.38,.3),30,.40,0,.02*sin(t*4));
 };

 // ============================================================================
 // 7. tinmadi (15.0 – 16.45): buruna yakın, taş tıkaçlar hâlâ yerinde, biri esner, Kürdan bıkkın
 // ============================================================================
 const tinmadi=(t,k,ag,cam)=>{
  const x=t-15.0;
  const esneT=tepe(.35,1.15,x); // sağ taş tıkaç esner gibi
  bas(t,{agiz:ag*.55,gul:-1,kas:.25,kasY:-.25,kapak:.58,dik:.06,bak:[0,-.85],
   kafa:[.08,.04*sin(t*2.2),-.08+.02*sin(t*3)],esne:-.04});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(1.38);
  // İki taş tıkaç hâlâ yerinde; sağdaki gerinip esner gibi açılır
  tasGrup.visible=true;
  taslar.forEach((tl,i)=>{
   const sx=i?1:-1;
   tl.scale.setScalar(1.18);
   tl.yuz.visible=true;
   if(i===1){
    tl.scale.set(1.18*(1-.12*esneT),1.18*(1+.24*esneT),1.18);
    tl.rotation.z=-.18*esneT;
    tl.esneAgiz.visible=true;
    tl.esneAgiz.scale.set(.75+.45*esneT,.4+1.65*esneT,.4);
   }else{
    tl.rotation.z=.04*sin(t*2);
    tl.esneAgiz.visible=false;
   }
  });
  // Kürdan bıkkın şekilde kollarını kavuşturmuş
  kol(0,[-.62,.66,.34],[.16,.74,.62],eu(0,0,-1.4));
  kol(1,[.62,.68,.36],[-.2,.66,.66],eu(0,0,1.45));
  kadra(cam,V(0,1.42,lerp(3.65,3.42,ss(0,1.4,x))),V(0,1.35,.55),29,.40,0,0);
 };

 // ============================================================================
 // 8. pastil (16.45 – 18.45): parlayan yeşil naneli pastili havaya atar, ağzıyla yakalar
 // ============================================================================
 const pastil=(t,k,ag,cam)=>{
  const x=t-16.45;
  // 0..0.72 tutar, 0.72..0.9 hazırlık, 0.9..1.58 havada parabol, 1.58 yakalar!
  const at=ss(.75,.95,x),havada=x>=.9&&x<1.58,yaka=x>=1.58;
  const uH=clamp((x-.9)/.68);
  const kafaYuk=havada?sin(PI*uH)*.45:0;
  const agAc=havada?ss(.25,.75,uH)*.98:(yaka?0:ag*.6);
  bas(t,{agiz:agAc,gul:1,kas:-.2*at,kasY:.3+.55*kafaYuk,kapak:yaka&&x<1.74?.5:0,
   dik:.12+.35*tepe(1.55,1.85,x),bak:[lerp(.45,0,at),havada?.75*sin(PI*uH):lerp(-.25,0,at)],
   kafa:[-kafaYuk*.85+.04*sonen(x-1.58,20,6),lerp(.18,0,at),.06*(1-at)],
   esne:-.12*tepe(.68,.9,x)+.12*sonen(x-1.58,18,6)});
  masa.position.set(0,0,1.2);sandalye.position.set(0,0,-.35);
  q.position.set(0,.35,0);
  kirmiziBurun.scale.setScalar(1.1);
  // Sağ kol pastili tutup havaya fırlatır
  const haz=tepe(.68,.9,x),fir=ss(.85,1.02,x);
  const elSag=L3(L3([.64,1.1,.52],[.72,.82,.48],haz),[.62,1.48,.58],fir);
  kol(1,[.7,.82,.3],elSag,eu(.4*fir,0,-.35));buyuk(1,1.22);
  kol(0,[-.62,.68,.2],[-.55,.52,.42],eu(0,0,.35));
  // Pastilin konumu
  pastilObj.visible=!yaka;
  if(!havada&&!yaka){
   q.updateMatrixWorld(true);
   const ep=q.kollar[1].el.getWorldPosition(V(0,0,0));
   pastilObj.position.copy(ep).add(V(-.04,.18,.08));
   pastilObj.rotation.set(.3,t*2.5,.2);
  }else if(havada){
   const px=lerp(.58,0,uH);
   const py=lerp(1.98,1.54,uH)+1.15*sin(PI*uH);
   const pz=lerp(.62,.62,uH)+.18*sin(PI*uH);
   pastilObj.position.set(px,py,pz);
   pastilObj.rotation.set(uH*10,uH*7,uH*5);
  }
  // Yakalayınca yanak şişer + nane ışığı patlar
  if(yaka){yanaklar[0].visible=true;yanaklar[0].scale.setScalar(.85*(1-.4*ss(1.58,2.0,x)))}
  efektIsik.color.set(0x3ef0a8);
  efektIsik.intensity=yaka?4.5*Math.exp(-3*(x-1.58)):2.6;
  efektIsik.position.copy(yaka?V(0,1.6,.9):pastilObj.position);
  kadra(cam,V(0,lerp(1.95,2.22,havada?sin(PI*uH):0),6.2),V(0,lerp(1.65,1.88,havada?sin(PI*uH):0),.2),31,.42,0,0);
 };

 // ============================================================================
 // 9. serin (18.45 – 20.1): gözler faltaşı, buz mavisi rüzgâr, kar taneleri, kırağı, derin "oh"
 // ============================================================================
 const serin=(t,k,ag,cam)=>{
  const x=t-18.45,guc=ss(0,.28,x);
  bas(t,{agiz:Math.max(ag,.62+.18*sin(t*5)),gul:1,kas:-.35,kasY:.95,kapak:0,dik:0,
   bak:[0,.15],kafa:[-.18*guc+.03*sin(t*7),0,.04*sin(t*4)],esne:.08+.06*sin(t*4.5),ruzgar:2.2*guc});
  // Buz gibi serin atmosfer
  s.background.copy(BG_SABAH).lerp(BG_SERIN,.68*guc);
  s.fog.color.copy(s.background);
  gun.color.set(0xe4f8ff);gun.intensity=2.1;
  efektIsik.color.set(0x52f2ff);efektIsik.intensity=4.2*guc;efektIsik.position.set(0,1.7,1.4);
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  // Burun serinleyince kızarıklığı biraz hafifler ama hâlâ kırmızımsı
  kirmiziBurun.scale.setScalar(.95);
  // Gözler faltaşı
  q.goz.forEach(g=>g.scale.setScalar(1.22));
  // Kollar ferahlamayla iki yana açılır
  kol(0,[-.75,.82,.15],[-1.02,1.05,.25],eu(0,0,.4));
  kol(1,[.75,.82,.15],[1.02,1.05,.25],eu(0,0,-.4));
  // Kirpiklerde/gözlük üstünde kırağı
  kiragiGrup.visible=guc>.1;
  kiragiGrup.scale.setScalar(ss(.15,.65,x));
  // Yüzünden buz mavisi rüzgar şeritleri akar
  const egri=[
   new THREE.CatmullRomCurve3([V(-.9,1.85,2.2),V(-.45,1.62,.9),V(-.85,1.55,-.7),V(-1.3,1.7,-2.2)]),
   new THREE.CatmullRomCurve3([V(.9,1.82,2.2),V(.45,1.62,.9),V(.85,1.55,-.7),V(1.3,1.7,-2.2)]),
   new THREE.CatmullRomCurve3([V(0,1.45,2.3),V(.15,1.55,.9),V(-.1,1.85,-.7),V(0,2.1,-2.2)])
  ];
  const rC1=new THREE.Color(0x68f4ff),rC2=new THREE.Color(0x42ffb8);
  kadra(cam,V(0,1.56,lerp(4.75,4.35,ss(0,1.5,x))),V(0,1.48,.25),30,.40,0,.015*sin(t*5));
  cam.updateMatrixWorld();
  ruzgarAkis.set(t,cam,{egri,hiz:.95,guc:guc*.95,yay:u=>.12+.22*u,burgu:3.2,renk:(u,i)=>i%3?rC1:rC2});
  // Kar taneleri uçuşur
  karlar.forEach((o,i)=>{
   o.sp.visible=guc>.05;
   const prog=((o.z+t*2.4*o.v+2.5)%5.5)-2.5;
   o.sp.position.set(o.x+sin(t*3+o.f)*.25,o.y+cos(t*2.5+o.f)*.15,2.2-prog);
   o.sp.scale.setScalar(o.sz*guc);
   o.sp.material.opacity=guc*.9;
  });
 };

 // ============================================================================
 // 10. acildi (20.1 – 21.0): havaya zıplar, kollar yukarı, konfeti gibi nane yaprakları
 // ============================================================================
 const acildi=(t,k,ag,cam)=>{
  const x=t-20.1;
  const cok=tepe(0,.12,x),zip=tepe(.1,.88,x);
  bas(t,{agiz:Math.max(ag,.82*ss(.08,.22,x)),gul:1,kas:-.25,kasY:.9,kapak:0,dik:.25+.55*zip,
   bak:[0,.1],kafa:[-.12*zip,.05*sin(t*9),.08*sin(t*11)],bac:[-.75*zip,.75*zip],
   esne:-.22*cok+.24*zip});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.9);
  q.position.set(0,.1+.95*zip,0);
  q.rotation.y=.12*sin(t*8);
  kirmiziBurun.scale.setScalar(.88);
  // Kollar sevinçle V şeklinde havaya!
  kol(0,[-.82,1.18,.15],[-1.12,1.88,.25],eu(0,0,.35));
  kol(1,[.82,1.18,.15],[1.12,1.88,.25],eu(0,0,-.35));
  buyuk(0,1.25);buyuk(1,1.25);
  // Konfeti gibi patlayan nane yaprakları
  yaprakIM.visible=true;
  const D=new THREE.Object3D(),u=clamp((x-.06)/.84);
  for(let i=0;i<YN;i++){
   const d=YD[i];
   const r=d.r*eo(0,1,u);
   const y=d.y0+d.vy*u-1.9*u*u;
   D.position.set(cos(d.a)*r,y,sin(d.a)*r*.65+.35);
   D.rotation.set(d.rx+u*7,d.ry+u*9,d.rz+u*6);
   D.scale.setScalar(d.sc*ss(0,.12,u)*(1-ss(.85,1,u)*.5));
   D.updateMatrix();yaprakIM.setMatrixAt(i,D.matrix);
  }
  yaprakIM.instanceMatrix.needsUpdate=true;
  efektIsik.color.set(0x4fd37a);efektIsik.intensity=2.8*zip;efektIsik.position.set(0,2.2,1.2);
  tozla(x-.1,V(0,0,0),1.15,.42);
  kadra(cam,V(0,2.1,7.5),V(0,1.65,0),32,.42,0,.02*sin(t*7));
 };

 // ============================================================================
 // 11. alet (21.0 – 23.45): masadaki ölçere bakar: kırmızı; tık tık vurur, sallar; yine kırmızı
 // ============================================================================
 const alet=(t,k,ag,cam)=>{
  const x=t-21.0;
  // Zamanlama: 0..0.65 bakar | 0.65..1.35 iki kez tık tık vurur (.82 & 1.15) | 1.35..2.05 sallar | 2.05..2.45 masaya koyar, yine kırmızı
  const tik1=tepe(.72,.98,x),tik2=tepe(1.04,1.3,x);
  const salK=ss(1.34,1.46,x)*(1-ss(1.94,2.08,x));
  const son=ss(2.04,2.2,x);
  const salW=sin((x-1.4)*32)*salK;

  bas(t,{agiz:ag,gul:son>.5?-1:.3,kas:.2+.55*salK-.45*son,kasY:.15+.45*son,tek:son>.4?.95:.75*(1-salK),
   kapak:.12*(1-son),dik:.1+.35*salK,bak:[lerp(.25,0,son),lerp(-.55,-.4,son)],
   kafa:[.18-.08*son,.12*(1-son)+.06*salW,-.08+.07*salW],
   esne:.05*sonen(x-.82,22,8)+.05*sonen(x-1.15,22,8)+.04*salW,egil:.15});
  masa.position.set(0,0,1.05);sandalye.position.set(0,0,-.45);
  kupa.position.set(1.05,1.085,.75);peceteKutu.position.set(-1.05,1.085,.85);
  q.position.set(-.38,.36,-.12);q.rotation.y=.18;
  kirmiziBurun.scale.setScalar(1.08);

  // Ölçer masanın üzerinde belirgin ve büyük!
  olc.visible=true;
  const olcBaz=V(.42,1.62,1.18);
  const tikVur=Math.max(sonen(x-.84,26,9),sonen(x-1.16,26,9));
  olc.position.set(olcBaz.x+salW*.22,olcBaz.y+.32*salK+.04*Math.abs(salW)-.04*Math.max(0,tik1,tik2),olcBaz.z+.1*salK);
  olc.rotation.set(0,-.15,salW*.28+tikVur*.08);
  olc.scale.setScalar(.86);
  olcStand.visible=salK<.2;

  // İbre hareketi: vurunca ve sallayınca kımıldar, hemen kırmızıya döner!
  const ibreV=.04+.32*Math.max(0,sonen(x-.84,12,5))+.36*Math.max(0,sonen(x-1.16,12,5))+salK*(.22+.16*sin(t*36))+.2*Math.max(0,sonen(x-2.06,15,6));
  olc.set(ibreV,sin(t*42)*.035);

  // Kollar: tık tık vururken sağ işaret parmağı ölçerin tepesine iner; sallarken iki pati ölçeri kavrar
  const tikGuc=ss(.62,.74,x)*(1-ss(1.28,1.4,x));
  const olcUst=govdeN(olc.position.clone().add(V(-.06,.56-.16*(tik1+tik2),.05)));
  const olcSag=govdeN(olc.position.clone().add(V(.46,0,.05)));
  const olcSol=govdeN(olc.position.clone().add(V(-.46,0,.05)));
  const dinSag=govdeN(V(.22,1.15,.55)),dinSol=govdeN(V(-.88,1.15,.55));

  let h1=dinSag.toArray(),h0=dinSol.toArray();
  if(tikGuc>.01){h1=L3(h1,olcUst.toArray(),tikGuc)}
  if(salK>.01){h1=L3(h1,olcSag.toArray(),salK);h0=L3(h0,olcSol.toArray(),salK)}
  kol(1,[.68,.88,.48],h1,eu(.25*tikGuc,0,-.3));
  kol(0,[-.68,.82,.42],h0,eu(.15*salK,0,.35));
  pati[1].par.visible=tikGuc>.4;pati[1].ayak.visible=tikGuc<=.4;
  buyuk(1,1.25);buyuk(0,1.15);

  kadra(cam,V(.04,2.05,lerp(5.85,5.45,ss(0,2.4,x))),V(.06,1.65,.55),30,.41,0,0);
 };

 // Opsiyonel etiket noktaları
 const nokta=ad=>{
  q.updateMatrixWorld(true);
  if(ad==='burun')return kirmiziBurun.getWorldPosition(V(0,0,0));
  if(ad==='kafa')return q.kafa.getWorldPosition(V(0,0,0));
  if(ad==='olcer')return olc.getWorldPosition(V(0,0,0));
  if(ad==='karanfil')return karanfilObj.getWorldPosition(V(0,0,0));
  if(ad==='pastil')return pastilObj.getWorldPosition(V(0,0,0));
  return q.position.clone().add(V(0,1.5,0));
 };

 return{s,geri,tas,telefon,karanfil,yandi,uyustu,tinmadi,pastil,serin,acildi,alet,nokta};
}
