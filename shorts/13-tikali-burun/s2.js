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
 s.environment=env;s.environmentIntensity=.5;
 const BG_SABAH=new THREE.Color(0xfbd6b5),BG_SERIN=new THREE.Color(0xbceeff),BG_TEL=new THREE.Color(0xe0c8b6);
 s.background=BG_SABAH.clone();
 s.fog=new THREE.Fog(0xfbd6b5,16,38);

 // === IŞIKLAR (1 gölgeli yönlü + ortam + 1 sahne vurgulu nokta ışığı) ===
 const gun=new THREE.DirectionalLight(0xffedd0,2.0);
 gun.position.set(-4.5,8.5,8.5);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);
 const sc=gun.shadow.camera;sc.left=sc.bottom=-6;sc.right=sc.top=6;sc.near=1;sc.far=28;
 gun.shadow.normalBias=.018;gun.shadow.radius=4;
 s.add(gun,gun.target);
 const hemi=new THREE.HemisphereLight(0xfff2e0,0xdca678,.72);s.add(hemi);
 const efektIsik=new THREE.PointLight(0xffffff,0,7,1.5);s.add(efektIsik);

 // === SABAH MUTFAĞI DEKORU ===
 const mutfak=new THREE.Group();s.add(mutfak);
 const duvarCv=cv(512,512,g=>{
  const gr=g.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#f7cca5');gr.addColorStop(.55,'#fce0c2');gr.addColorStop(1,'#f2cfa9');
  g.fillStyle=gr;g.fillRect(0,0,512,512);
  g.fillStyle='rgba(255,248,236,.24)';
  for(let x=0;x<512;x+=32)g.fillRect(x,0,12,512);
 });
 const arkaDuvar=mesh(new THREE.PlaneGeometry(18,12),std(0xffffff,.92,0,{map:tex(duvarCv,true,[3,1])}),[0,5.2,-3.4],mutfak);
 arkaDuvar.castShadow=false;
 const yanDuvar=mesh(new THREE.PlaneGeometry(14,12).rotateY(PI/2),std(0xf8d4b0,.92),[-5.2,5.2,2.5],mutfak);
 yanDuvar.castShadow=false;
 const yanDuvar2=mesh(new THREE.PlaneGeometry(14,12).rotateY(-PI/2),std(0xf2c8a0,.92),[5.2,5.2,2.5],mutfak);
 yanDuvar2.castShadow=false;

 // Zemin (sıcak ahşap parke)
 const zeminCv=cv(512,512,g=>{
  g.fillStyle='#d4905a';g.fillRect(0,0,512,512);
  const c=['#da9964','#cb8750','#dfa26d','#c6824c'];
  for(let i=0;i<8;i++){g.fillStyle=c[i%4];g.fillRect(0,i*64,512,62);g.fillStyle='#a36535';g.fillRect(0,i*64+62,512,2)}
 });
 const zemin=mesh(new THREE.PlaneGeometry(24,20).rotateX(-PI/2),std(0xffffff,.82,0,{map:tex(zeminCv,true,[4,4])}),[0,0,2.5],mutfak);
 zemin.castShadow=false;

 // Turkuaz mutfak dolapları (arka plan)
 const turkuaz=parlak(0x259299,.45,{clearcoat:.3}),turkuazK=parlak(0x1b7177,.5);
 const tezgahM=parlak(0xf7e7d0,.42),pirinc=std(0xf3c34a,.25,.75),ahsap=parlak(0xc67940,.55,{clearcoat:.18});
 cizili(new THREE.BoxGeometry(9.6,1.65,1.15),turkuaz,[0,.825,-2.78],mutfak,'.02');
 cizili(new THREE.BoxGeometry(9.8,.12,1.28),tezgahM,[0,1.71,-2.75],mutfak,'.018');
 for(let i=-3;i<=3;i++){
  const x=i*1.32;
  cizili(new THREE.BoxGeometry(1.16,1.35,.06),turkuazK,[x,.82,-2.19],mutfak,'.012');
  mesh(new THREE.CapsuleGeometry(.022,.22,6,10),pirinc,[x+(i%2?-.42:.42),.95,-2.13],mutfak);
 }
 // Fayans duvar (tezgah üstü)
 const fayCv=cv(512,256,g=>{
  g.fillStyle='#f8ece0';g.fillRect(0,0,512,256);
  g.strokeStyle='#d9c3ad';g.lineWidth=4;
  for(let y=0;y<256;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();
   const off=(y/32)%2?32:0;for(let x=off;x<512;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}
 });
 const fayans=mesh(new THREE.PlaneGeometry(9.6,1.45),std(0xffffff,.5,0,{map:tex(fayCv,true,[3,1])}),[0,2.48,-3.34],mutfak);
 fayans.castShadow=false;

 // Üst dolaplar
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
  r.addColorStop(0,'#5ec0fa');r.addColorStop(.58,'#b5e6ff');r.addColorStop(1,'#ffebb0');
  g.fillStyle=r;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(255,244,180,.95)';g.beginPath();g.arc(68,62,38,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,.82)';g.beginPath();g.arc(170,130,34,0,7);g.arc(200,138,26,0,7);g.arc(145,140,24,0,7);g.fill();
 });
 mesh(new THREE.PlaneGeometry(3.2,2.25),duzM(0xffffff,{map:tex(gokCv)}),[0,0,-.02],penc).castShadow=false;
 const cerc=parlak(0xf7ead8,.45);
 for(const [w,h,x,y]of[[3.4,.14,0,1.15],[3.4,.16,0,-1.15],[.14,2.4,-1.65,0],[.14,2.4,1.65,0],[.09,2.25,0,0],[3.2,.09,0,.05]])
  cizili(new THREE.BoxGeometry(w,h,.12),cerc,[x,y,.04],penc,'.01');
 const huzme=mesh(new THREE.PlaneGeometry(4.2,6.8),new THREE.MeshBasicMaterial({color:0xffefc0,transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),[-.1,2.6,-1.6],mutfak);
 huzme.rotation.set(-.25,.15,-.18);huzme.castShadow=false;

 // Tezgah üstü süsleri
 cizili(new THREE.CylinderGeometry(.14,.14,.36,18),parlak(0xff8c61,.35),[-2.35,1.95,-2.55],mutfak,'.012');
 cizili(new THREE.CylinderGeometry(.12,.12,.08,18),ahsap,[-2.35,2.16,-2.55],mutfak,'.01');
 cizili(new THREE.CylinderGeometry(.13,.13,.3,18),parlak(0xf7c948,.35),[-1.98,1.92,-2.6],mutfak,'.012');
 cizili(new THREE.CylinderGeometry(.11,.11,.07,18),ahsap,[-1.98,2.1,-2.6],mutfak,'.01');
 cizili(new THREE.CylinderGeometry(.18,.13,.26,18),parlak(0xd96b43,.6),[2.1,1.9,-2.5],mutfak,'.012');
 for(let i=0;i<6;i++){const a=i/6*PI*2;const yp=cizili(S(.11,12,10),parlak(0x3ab562,.4),[2.1+cos(a)*.12,2.12+(i%2)*.06,-2.5+sin(a)*.12],mutfak,'.008');yp.scale.set(1.2,.45,.75);yp.rotation.set(.3,a,.3)}

 // === MUTFAK MASASI & SANDALYE ===
 const masa=new THREE.Group();mutfak.add(masa);
 cizili(new THREE.BoxGeometry(2.7,.13,1.55),ahsap,[0,1.02,0],masa,'.018');
 for(const [x,z]of[[-1.15,-.6],[1.15,-.6],[-1.15,.6],[1.15,.6]])
  cizili(new THREE.CylinderGeometry(.06,.045,1.0,14),ahsap,[x,.5,z],masa,'.012');

 const sandalye=new THREE.Group();mutfak.add(sandalye);
 cizili(new RoundedBoxGeometry(.95,.1,.92,3,.03),turkuaz,[0,.64,0],sandalye,'.015');
 cizili(new RoundedBoxGeometry(.95,.95,.1,3,.03),turkuaz,[0,1.15,-.42],sandalye,'.015');
 for(const [x,z]of[[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]])
  cizili(new THREE.CylinderGeometry(.042,.035,.64,12),ahsap,[x,.32,z],sandalye,'.01');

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
 const uKizar={value:0};
 const basMesh=q.kafa.children[0];
 const basMat=basMesh.material.clone();
 basMat.onBeforeCompile=sh=>{
  sh.uniforms.uKizar=uKizar;
  sh.vertexShader='varying float vKY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKY=position.y;');
  sh.fragmentShader='varying float vKY;uniform float uKizar;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(uKizar>0.001){float lim=mix(-0.72,0.78,uKizar);float f=smoothstep(lim+0.18,lim-0.18,vKY)*min(1.,uKizar*1.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.98,0.14,0.10),f*0.84);}`);
 };
 basMat.customProgramCacheKey=()=>'s2kizar';
 basMesh.material=basMat;

 const SIL=new THREE.CylinderGeometry(.072,.072,1,18,1,true);
 for(const g of q.kollar){
  for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}
  cizili(S(.073,16,12),kurk,[0,0,0],g);cizili(S(.073,16,12),kurk,[0,0,0],g.dirsek);
 }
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
 const govdeN=v=>{q.updateMatrixWorld(true);return q.govde.worldToLocal(v.clone())};

 // === ŞİŞ KIRMIZI BURUN (kıpkırmızı) ===
 const kirmiziBurun=new THREE.Group();kirmiziBurun.position.set(0,-.165,.67);q.kafa.add(kirmiziBurun);
 const kbM=parlak(0xf22820,.22,{clearcoat:.95,clearcoatRoughness:.15});
 const kbTop=cizili(S(.145,28,20),kbM,[0,0,0],kirmiziBurun,'.015');kbTop.scale.set(1.18,.95,.95);
 mesh(S(.036,14,10),duzM(0xffffff),[-.05,.045,.115],kirmiziBurun).castShadow=false;
 mesh(S(.016,12,8),duzM(0xffffff),[-.015,.07,.122],kirmiziBurun).castShadow=false;

 const yanaklar=[-1,1].map(sx=>{
  const m=cizili(S(.16,20,16),parlak(0xff9c8a,.55),[sx*.35,-.28,.45],q.kafa,'.012');
  m.scale.setScalar(.01);return m;
 });

 // === TEK PARÇA, KÖŞELİ, YASSI YÜZLÜ KAYA TIKACI (burnun altına sıkışmış, açık gri-mavi, çatlaklı) ===
 const tasGrup=new THREE.Group();kirmiziBurun.add(tasGrup);
 const kayaG=new THREE.Group();kayaG.position.set(0,-.125,.048);tasGrup.add(kayaG);
 const kayaIdxGeo=new THREE.DodecahedronGeometry(.145,0);
 {
  const p=kayaIdxGeo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const ang=1+.12*sin(x*19+1.1)*cos(y*17)+.08*cos(z*21-x*13);
   // Enine geniş (~0.42), köşeli, hafif yamuk kaya bloğu
   const sx=x*1.58*ang+(y>0?-.012:.012)*Math.sign(x);
   const sy=y*.74*ang-(x*x)*1.2;
   const sz=z*.86*ang;
   p.setXYZ(i,sx,sy,sz);
  }
  kayaIdxGeo.computeVertexNormals();
 }
 const kayaFlatGeo=kayaIdxGeo;
 const kayaM=new THREE.MeshStandardMaterial({color:0x66788a,roughness:.84,metalness:.04,flatShading:true});
 const kayaMesh=mesh(kayaFlatGeo,kayaM,[0,0,0],kayaG);
 // Köşeli kaya için kesintisiz koyu kontur
 const kayaOut=new THREE.Mesh(kayaIdxGeo,new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide}));
 kayaOut.scale.set(1.06,1.11,1.08);
 kayaG.add(kayaOut);
 // Birkaç ince, keskin çatlak çizgisi (yan yüzeylerde, uykulu yüzü kapatmaz)
 const catlakM=duzM(0x42566e);
 const catlakYollar=[
  [V(-.185,.025,.075),V(-.152,.005,.102),V(-.128,-.018,.112)],
  [V(-.162,-.042,.088),V(-.136,-.025,.108),V(-.118,-.052,.106)],
  [V(.182,.032,.075),V(.148,.006,.104),V(.125,-.024,.112)],
  [V(.155,-.045,.092),V(.128,-.028,.11)]
 ];
 for(const pts of catlakYollar){
  const cg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,.0036,5,false);
  mesh(cg,catlakM,[0,0,0],kayaG).castShadow=false;
 }
 // tinmadi'de uykulu yüz ve esneyen ağız
 const kayaYuz=new THREE.Group();kayaYuz.position.set(0,-.005,.128);kayaG.add(kayaYuz);
 for(const ex of[-.062,.062]){
  const gG=new THREE.Group();gG.position.set(ex,.026,0);kayaYuz.add(gG);
  // Uykulu yarım kapalı göz
  const kap=mesh(new THREE.BoxGeometry(.044,.012,.012),duzM(LC),[0,.006,0],gG);
  kap.rotation.z=ex>0?-.18:.18;kap.castShadow=false;
  const alt=mesh(S(.014,10,8),duzM(LC),[0,-.006,-.002],gG);
  alt.scale.set(1.2,.65,.5);alt.castShadow=false;
 }
 const kayaEsne=new THREE.Group();kayaEsne.position.set(0,-.03,0);kayaYuz.add(kayaEsne);
 const kayaAgizC=mesh(S(.036,14,10),duzM(LC),[0,0,-.002],kayaEsne);kayaAgizC.scale.set(1.05,1.15,.35);kayaAgizC.castShadow=false;
 const kayaAgizIc=mesh(S(.028,14,10),duzM(0x521426),[0,0,.004],kayaEsne);kayaAgizIc.scale.set(1.0,1.1,.35);kayaAgizIc.castShadow=false;
 const kayaDil=mesh(S(.016,10,8),duzM(0xe66882),[0,-.012,.009],kayaEsne);kayaDil.scale.set(1.1,.55,.35);kayaDil.castShadow=false;

 // === KULAKTAN ÇIKAN ÇİZGİ FİLM BUHARI (3D bulut topları + yumuşak puff) ===
 const buhar3D=[...Array(12)].map(()=>cizili(S(.14,14,10),parlak(0xffffff,.6,{clearcoat:.1}),[0,0,0],s,'.01'));
 const buhar=[...Array(8)].map(()=>{const p=puff(0xffffff,.38,s);p.material.toneMapped=false;p.material.fog=false;return p});

 // === AKILLI TELEFON (karanfil çizimli, yazı/logo yok) ===
 const tel=new THREE.Group();s.add(tel);
 const TW=.56,TH=1.04;
 cizili(new RoundedBoxGeometry(TW,TH,.068,4,.065),parlak(0x28315c,.35),[0,0,0],tel,'.014');
 const telCv=cv(256,480,g=>{
  const gr=g.createLinearGradient(0,0,0,480);gr.addColorStop(0,'#e8f7ff');gr.addColorStop(1,'#fff6e3');
  g.fillStyle=gr;g.beginPath();g.roundRect(0,0,256,480,26);g.fill();
  g.fillStyle='#ffe8c2';g.beginPath();g.arc(128,225,96,0,7);g.fill();
  g.strokeStyle='#14173a';g.lineWidth=7;g.stroke();
  g.save();g.translate(128,240);g.rotate(-.42);
  g.fillStyle='#5c2d16';g.strokeStyle='#14173a';g.lineWidth=7;g.lineJoin='round';
  g.beginPath();g.moveTo(-14,-20);g.lineTo(14,-20);g.lineTo(8,76);g.lineTo(-8,76);g.closePath();g.fill();g.stroke();
  g.fillStyle='#8c4e27';g.beginPath();g.arc(0,-42,24,0,7);g.fill();g.stroke();
  g.fillStyle='#4a2210';
  for(const [x1,y1,x2,y2]of[[-14,-20,-34,-44],[-6,-22,-14,-52],[6,-22,14,-52],[14,-20,34,-44]]){
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x1*.4,y1-10);g.closePath();g.fill();g.stroke();
  }
  g.restore();
  g.fillStyle='#4fd37a';g.beginPath();g.roundRect(54,362,148,26,13);g.fill();
  g.fillStyle='#ff8c61';g.beginPath();g.roundRect(78,404,100,16,8);g.fill();
 });
 const telEkran=mesh(new THREE.PlaneGeometry(TW-.065,TH-.1),duzM(0xffffff,{map:tex(telCv)}),[0,0,.036],tel);
 telEkran.castShadow=false;

 // === DEV KURU KARANFİL ===
 const karanfilObj=new THREE.Group();s.add(karanfilObj);
 const sapM=parlak(0x4f2614,.72,{clearcoat:.15}),tacM=parlak(0x3e1c0e,.68),tomM=parlak(0x8a4b25,.55,{clearcoat:.25});
 const sapGeo=new THREE.LatheGeometry([[0,-.45],[.042,-.43],[.055,-.2],[.078,.02],[.092,.14],[.06,.18],[0,.18]].map(v=>new THREE.Vector2(...v)),20);
 cizili(sapGeo,sapM,[0,0,0],karanfilObj,'.013');
 const tom=cizili(S(.115,20,16),tomM,[0,.26,0],karanfilObj,'.012');tom.scale.set(1,1.05,1);
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4;
  const disG=new THREE.Group();disG.position.set(cos(a)*.075,.14,sin(a)*.075);disG.rotation.y=-a;disG.rotation.z=-.52;
  const cone=cizili(new THREE.ConeGeometry(.055,.22,6),tacM,[0,.08,0],disG,'.01');cone.scale.set(1,1,.65);
  karanfilObj.add(disG);
 }

 // === ÇİZGİ FİLM ALEVİ (3 katman: kırmızı, turuncu, sarı; yuvarlak dilli yelpaze) ===
 const alevGrup=new THREE.Group();s.add(alevGrup);
 const alevSekil=(w,l)=>{
  // Ağızdan (+X) sağa-yukarıya yelpaze gibi açılan yuvarlak dilli çizgi film alevi
  const sh=new THREE.Shape();
  sh.moveTo(0,-.035*w);
  // Alt kıvrım → alt-sağ yuvarlak alev dili
  sh.bezierCurveTo(l*.24,-.22*w,l*.56,-.28*w,l*.76,-.14*w);
  sh.bezierCurveTo(l*.84,-.07*w,l*.78,.02*w,l*.62,.02*w);
  // Orta-ana uzun yuvarlak alev dili
  sh.bezierCurveTo(l*.84,.08*w,l*1.02,.22*w,l*.98,.34*w);
  sh.bezierCurveTo(l*.94,.44*w,l*.78,.40*w,l*.62,.30*w);
  // Üst kıvrık yuvarlak alev dili (gözü kapatmadan sağa-yukarı açılır)
  sh.bezierCurveTo(l*.72,.46*w,l*.72,.64*w,l*.58,.62*w);
  sh.bezierCurveTo(l*.46,.60*w,l*.34,.36*w,l*.22,.20*w);
  sh.bezierCurveTo(l*.12,.10*w,0,.06*w,0,.035*w);
  sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.022,bevelSize:.02,bevelSegments:3,curveSegments:18});
  g.translate(0,0,-.025);
  return g;
 };
 const alevKirmizi=cizili(alevSekil(1.08,1.34),duzM(0xff2c14),[0,0,0],alevGrup,'.018');alevKirmizi.castShadow=false;
 const alevTuruncu=mesh(alevSekil(.82,1.02),duzM(0xff8414),[.04,.015,.055],alevGrup);alevTuruncu.castShadow=false;
 const alevSari=mesh(alevSekil(.54,.68),duzM(0xffe838),[.06,.015,.105],alevGrup);alevSari.castShadow=false;
 const kivilcim=[...Array(10)].map(()=>cizili(S(.044,10,8),duzM(0xffd224),[0,0,0],s,'.008'));
 kivilcim.forEach(m=>m.castShadow=false);

 // === GENİŞ VE YASSI DİL (düzlem ağını bükerek, kalınlık ~.06, genişlik ~.42, ortada koyu pembe çizgi, ucunda sarı yıldızlar) ===
 const dilCv=cv(256,256,g=>{
  const gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#e84e74');gr.addColorStop(.28,'#ff7496');gr.addColorStop(1,'#ff8aa8');
  g.fillStyle=gr;g.fillRect(0,0,256,256);
  // Kenar yumuşak gölge
  const hg=g.createLinearGradient(0,0,256,0);
  hg.addColorStop(0,'rgba(170,30,72,.35)');hg.addColorStop(.16,'rgba(255,130,160,0)');
  hg.addColorStop(.84,'rgba(255,130,160,0)');hg.addColorStop(1,'rgba(170,30,72,.35)');
  g.fillStyle=hg;g.fillRect(0,0,256,256);
  // Ortada belirgin koyu pembe çizgi
  g.strokeStyle='#b41f4e';g.lineWidth=20;g.lineCap='round';
  g.beginPath();g.moveTo(128,4);g.lineTo(128,200);g.stroke();
  g.strokeStyle='#881136';g.lineWidth=8;
  g.beginPath();g.moveTo(128,4);g.lineTo(128,192);g.stroke();
 });
 const dilM=parlak(0xffffff,.48,{map:tex(dilCv),clearcoat:.22,clearcoatRoughness:.45});
 const dilGrup=new THREE.Group();q.kafa.add(dilGrup);
 const DW=16,DL=18;
 // İki yüzeyli (üst+alt) kalınlaştırılmış düzlem ağı: (DW+1)*(DL+1)*2 tepe
 const dilGeo=new THREE.BufferGeometry();
 const dilVertCount=(DW+1)*(DL+1)*2;
 const dilPos=new Float32Array(dilVertCount*3);
 const dilUv=new Float32Array(dilVertCount*2);
 {
  const idx=[],stride=DW+1,off=(DW+1)*(DL+1);
  for(let j=0;j<=DL;j++)for(let i=0;i<=DW;i++){
   const k=j*stride+i;
   dilUv[k*2]=i/DW;dilUv[k*2+1]=1-j/DL;
   dilUv[(off+k)*2]=i/DW;dilUv[(off+k)*2+1]=1-j/DL;
  }
  for(let j=0;j<DL;j++)for(let i=0;i<DW;i++){
   const a=j*stride+i,b=a+1,c=a+stride,d=c+1;
   // Ön/üst yüzey (+Z)
   idx.push(a,c,b,b,c,d);
   // Arka/alt yüzey (-Z)
   idx.push(off+a,off+b,off+c,off+b,off+d,off+c);
  }
  // Yan kenarları birleştir
  for(let j=0;j<DL;j++){
   const l0=j*stride,l1=(j+1)*stride;idx.push(l0,off+l0,l1,l1,off+l0,off+l1);
   const r0=j*stride+DW,r1=(j+1)*stride+DW;idx.push(r0,r1,off+r0,r1,off+r1,off+r0);
  }
  for(let i=0;i<DW;i++){
   const t0=DL*stride+i,t1=t0+1;idx.push(t0,off+t0,t1,t1,off+t0,off+t1);
  }
  dilGeo.setAttribute('position',new THREE.BufferAttribute(dilPos,3));
  dilGeo.setAttribute('uv',new THREE.BufferAttribute(dilUv,2));
  dilGeo.setIndex(idx);
 }
 const dilMesh=new THREE.Mesh(dilGeo,dilM);dilMesh.castShadow=true;dilMesh.receiveShadow=true;
 const dilCiz=new THREE.Mesh(dilGeo,new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide}));
 dilCiz.material.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*0.013;')};
 dilCiz.material.customProgramCacheKey=()=>'s2dil2';
 dilGrup.add(dilMesh,dilCiz);

 // Dil ucunda dönen sarı uyuşukluk yıldızları
 const yildizGrup=new THREE.Group();dilGrup.add(yildizGrup);
 const yildizSekil=r=>{
  const sh=new THREE.Shape();
  for(let i=0;i<10;i++){
   const a=i/10*PI*2-PI/2,rr=i%2?r*.44:r;
   sh[i?'lineTo':'moveTo'](cos(a)*rr,sin(a)*rr);
  }
  sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.016,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:2});
  g.translate(0,0,-.008);return g;
 };
 const yildizGeo=yildizSekil(.054);
 const yildizlar=[...Array(4)].map(()=>cizili(yildizGeo,duzM(0xffe135),[0,0,0],yildizGrup,'.009'));
 yildizlar.forEach(m=>m.castShadow=false);

 const setDil=(t,sark=1)=>{
  const stride=DW+1,off=(DW+1)*(DL+1),p=dilGeo.attributes.position;
  const boy=.36*sark; // Kısa: ağızdan çene/boyun hizasına kadar
  const cxArr=[],cyArr=[],czArr=[];
  for(let j=0;j<=DL;j++){
   const v=j/DL;
   const dalga=v*v;
   // Ağız açıklığından (0, -.37, .55) öne çıkıp aşağıya yumuşak sarkar ve dalga gibi sallanır
   const cx=sin(t*10.5-v*3.1)*.11*dalga*sark;
   const cy=-.37-v*boy+.018*sin(v*PI)*sark;
   const cz=.555+.16*sin(Math.min(1,v*1.35)*PI*.68)+sin(t*12.5-v*3.8)*.042*dalga*sark;
   cxArr.push(cx);cyArr.push(cy);czArr.push(cz);
  }
  for(let j=0;j<=DL;j++){
   const v=j/DL;
   // Genişlik ~.42 (yarı-genişlik ~.21), ucu geniş yuvarlak
   const ucu=v>.52?Math.pow(Math.max(0,1-Math.pow((v-.52)/.48,2.2)),.46):1;
   const yariEn=(.155+.058*sin(Math.min(1,v*1.3)*PI*.75))*ucu;
   // Çok ince kalınlık (~.06 max -> yarı-kalınlık .03)
   const kalBase=.03*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(v-.72)/.28),2)),.5);
   // Eğri teğeti → kalınlık yönü (ön-arka normal)
   const j0=Math.max(0,j-1),j1=Math.min(DL,j+1);
   const ty=cyArr[j1]-cyArr[j0],tz=czArr[j1]-czArr[j0],tl=Math.hypot(ty,tz)||1;
   const ny=tz/tl,nz=-ty/tl; // Ön yüz normali (+Z/+Y yönlü)
   for(let i=0;i<=DW;i++){
    const u=(i/DW)*2-1; // -1..1
    const kenar=Math.sqrt(Math.max(0,1-u*u));
    const oluk=1-.28*Math.exp(-(u*u)/.035)*(1-v*.35); // Ortada hafif çizgi çukuru
    const th=kalBase*kenar;
    const x=cxArr[j]+u*yariEn;
    const k=j*stride+i;
    p.setXYZ(k,x,cyArr[j]+ny*th*oluk,czArr[j]+nz*th*oluk);
    p.setXYZ(off+k,x,cyArr[j]-ny*th,czArr[j]-nz*th);
   }
  }
  p.needsUpdate=true;dilGeo.computeVertexNormals();
  // Yıldızlar dilin ucunda dönsün
  yildizGrup.position.set(cxArr[DL],cyArr[DL]+.035,czArr[DL]+.045);
  yildizlar.forEach((m,i)=>{
   const a=t*4.6+i*PI/2;
   m.position.set(cos(a)*.19,sin(a)*.055,sin(a)*.09+.05);
   m.rotation.set(0,0,t*3+i);
   m.scale.setScalar((.78+.22*sin(t*7+i*1.7))*clamp(sark));
  });
 };

 // === PARLAYAN YEŞİL NANELİ PASTİL + PARILTI (çap ~.35, canlı parlak yeşil, etrafında ışıltı) ===
 const pastilObj=new THREE.Group();s.add(pastilObj);
 const pasM=parlak(0x06c450,.28,{emissive:0x04a842,emissiveIntensity:.32,clearcoat:.35,clearcoatRoughness:.18});
 const pasDisk=cizili(S(.175,26,20),pasM,[0,0,0],pastilObj,'.015');pasDisk.scale.set(1.04,1.04,.46);
 // Pastil üzerinde parlak çizgi film yansıma noktası
 mesh(S(.038,12,10),duzM(0xd8ffea),[-.058,.055,.076],pastilObj).castShadow=false;
 mesh(S(.018,10,8),duzM(0xffffff),[-.02,.085,.079],pastilObj).castShadow=false;
 // Yeşil ışıltı halosu pastilin ARKASINDA durur ki pastilin canlı yeşil rengini beyazlatmasın
 const pasParla=glow(0x28ff88,.92,pastilObj);pasParla.position.z=-.09;
 const parilti=[...Array(6)].map(()=>mesh(new THREE.OctahedronGeometry(.048,0),duzM(0x4effa2),[0,0,0],s));
 parilti.forEach(m=>m.castShadow=false);

 // === SERİN RÜZGAR, KAR TANELERİ & KIRAĞI ===
 const ruzgarAkis=new Akis(s,{n:120,k:10,r:.017,boy:.24,ekle:false,sd:19});
 const karCv=cv(128,128,g=>{
  g.translate(64,64);g.strokeStyle='#ffffff';g.lineWidth=7;g.lineCap='round';
  for(let i=0;i<6;i++){
   g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,48);g.stroke();
   g.beginPath();g.moveTo(0,26);g.lineTo(-14,38);g.moveTo(0,26);g.lineTo(14,38);g.stroke();
  }
 });
 const karTex=tex(karCv);
 seed(31);
 const karlar=[...Array(24)].map((_,i)=>{
  // Merkez yüzü kapatmasın diye görünür kenarlara dağılır
  const side=i%2?1:-1;
  return{
   sp:new THREE.Sprite(new THREE.SpriteMaterial({map:karTex,color:0xffffff,transparent:true,depthWrite:false,fog:false})),
   x:side*(.34+rnd()*.68),y:.85+rnd()*1.45,z:-.8+rnd()*2.4,v:.65+rnd()*.9,sz:.11+rnd()*.11,f:rnd()*6.28
  };
 });
 karlar.forEach(o=>s.add(o.sp));
 const kiragiGrup=new THREE.Group();q.gozluk.add(kiragiGrup);
 const buzM=parlak(0xcff8ff,.15,{emissive:0x5ce8ff,emissiveIntensity:.55,clearcoat:1});
 for(const sx of[-1,1])for(let i=0;i<5;i++){
  const a=lerp(-.9,.9,i/4);
  const ic=mesh(new THREE.ConeGeometry(.022,.11+.03*(i%2),5),buzM,[sx*.245+sin(a)*.19,cos(a)*.21+.03,.085],kiragiGrup);
  ic.rotation.z=-a*.8;ic.rotation.x=.3;ic.castShadow=false;
 }

 // === KONFETİ NANE YAPRAKLARI (dokulu, belirgin damarlı nane yaprağı) ===
 const yaprakCv=cv(128,128,g=>{
  g.clearRect(0,0,128,128);
  g.fillStyle='#24c96b';g.strokeStyle='#14173a';g.lineWidth=6;
  g.beginPath();g.moveTo(64,10);g.quadraticCurveTo(114,52,64,118);g.quadraticCurveTo(14,52,64,10);g.closePath();
  g.fill();g.stroke();
  g.strokeStyle='#7bf7a8';g.lineWidth=4;
  g.beginPath();g.moveTo(64,22);g.lineTo(64,108);g.stroke();
  for(const y of[44,68,90]){g.beginPath();g.moveTo(64,y);g.lineTo(42,y-14);g.moveTo(64,y);g.lineTo(86,y-14);g.stroke()}
 });
 const yaprakGeo=new THREE.PlaneGeometry(.3,.34);
 const YN=38;
 const yaprakIM=new THREE.InstancedMesh(yaprakGeo,new THREE.MeshBasicMaterial({map:tex(yaprakCv),transparent:true,alphaTest:.3,side:THREE.DoubleSide}),YN);
 yaprakIM.frustumCulled=false;s.add(yaprakIM);
 seed(53);
 const YD=[];
 const yRenk=[0x8effb8,0xa6ffd0,0x7af5b8,0xb8ffe0,0x6ef0b4];
 for(let i=0;i<YN;i++){
  yaprakIM.setColorAt(i,new THREE.Color(yRenk[i%yRenk.length]));
  YD.push({a:rnd()*PI*2,r:.45+rnd()*1.95,vy:1.6+rnd()*2.2,y0:.9+rnd()*.9,rx:rnd()*6,ry:rnd()*6,rz:rnd()*6,sc:.85+rnd()*.75});
 }

 // === BURUN ÖLÇER ===
 const olc=olcer();s.add(olc);
 const olcStand=cizili(new THREE.BoxGeometry(.65,.12,.4),parlak(0x1b1f4b,.45),[0,-.58,-.08],olc,'.012');

 // === TOZ & GERİ SARMA ÇİZGİLERİ ===
 const toz=[...Array(9)].map(()=>{const p=puff(0xffffff,.42,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const ciz=[...Array(8)].map(()=>mesh(new THREE.CapsuleGeometry(.024,.45,4,8),duzM(0xffffff),[0,0,0],s));
 ciz.forEach(m=>m.castShadow=false);
 const tozla=(x,c,r=1,sure=.45)=>{if(x<=0||x>=sure)return;const m=eo(0,sure,x);toz.forEach((p,i)=>{const a=i/9*6.283+.2;p.visible=true;p.position.set(c.x+cos(a)*(.3+m*r),c.y+.25+.35*m+.08*m*(i%3),c.z+sin(a)*(.25+m*r*.6));p.scale.setScalar(.5+m*.9);p.material.opacity=1-(x/sure)**2})};

 // === ORTAK SIFIRLAMA ===
 const bas=(t,p={})=>{
  s.background.copy(BG_SABAH);s.fog.color.copy(BG_SABAH);
  gun.intensity=2.0;gun.position.set(-4.5,8.5,8.5);gun.color.set(0xffedd0);
  hemi.intensity=.72;hemi.color.set(0xfff2e0);
  efektIsik.intensity=0;huzme.visible=true;
  uKizar.value=0;
  q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
  pati.forEach((x,i)=>{x.ayak.visible=true;x.par.visible=false;buyuk(i,1);q.goz[i].scale.setScalar(1);q.goz[i].bebek.scale.setScalar(1);q.goz[i].bebek.rotation.set(0,0,0);q.bacak[i].rotation.z=0});
  kirmiziBurun.visible=true;kirmiziBurun.scale.setScalar(1.0);
  yanaklar.forEach(y=>{y.visible=false;y.scale.setScalar(.01)});
  tasGrup.visible=false;kayaG.position.set(0,-.125,.048);kayaG.rotation.set(0,0,0);kayaG.scale.setScalar(1);kayaYuz.visible=false;
  buhar3D.forEach(b=>b.visible=false);buhar.forEach(b=>b.visible=false);
  tel.visible=false;karanfilObj.visible=false;
  alevGrup.visible=false;kivilcim.forEach(k=>k.visible=false);
  dilGrup.visible=false;pastilObj.visible=false;parilti.forEach(m=>m.visible=false);
  ruzgarAkis.m.visible=false;karlar.forEach(o=>o.sp.visible=false);kiragiGrup.visible=false;
  yaprakIM.visible=false;olc.visible=false;olcStand.visible=true;
  toz.forEach(p=>p.visible=false);ciz.forEach(c=>c.visible=false);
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
  const ez=havada?.16*sin(PI*uc):-.24*Math.exp(-10*Math.max(0,kon))*cos(22*Math.max(0,kon));
  bas(t,{agiz:havada?.7:Math.max(ag,.25),gul:havada?.3:1,kasY:.7*(1-u)+.3,dik:.85*(1-ss(.65,.95,u)),bak:[0,havada?-.3:0],
   kafa:[havada?-.14:0,0,havada?.22*sin(uc*PI*2):.06*sonen(kon,18,6)],
   bac:havada?[-.9,.7]:[-1.15,-1.15],esne:ez,egil:havada?.12:.06});
  masa.position.set(0,0,1.25);
  sandalye.position.set(0,0,-.15);
  const spin=(1-eo(0,1,uc))*PI*4.0;
  q.position.set(lerp(1.85,0,eo(0,1,uc)),havada?lerp(1.15,.42,uc*uc)+.42*sin(PI*uc):.42,lerp(-.7,-.08,eo(0,1,uc)));
  q.rotation.set(havada?.28*(1-uc):0,spin,havada?-.35*(1-uc):0);
  const k0=havada?[[-.88,1.15,.2],[-1.15,1.58,.35]]:[[-.65,.78,.35],[-.52,.72,.82]];
  const k1=havada?[[.88,1.15,.2],[1.15,1.58,.35]]:[[.65,.78,.35],[.52,.72,.82]];
  kol(0,k0[0],k0[1],eu(havada?0:-.9,0,havada?.45:.2));
  kol(1,k1[0],k1[1],eu(havada?0:-.9,0,havada?-.45:-.2));
  const eU=eo(0,.78,u);
  kupa.position.set(lerp(-1.65,.85,eU),lerp(2.2,1.085,eU)+.45*sin(PI*eU),lerp(1.9,1.05,eU));
  kupa.rotation.set((1-eU)*3.8,(1-eU)*5.2,(1-eU)*2.4);
  peceteKutu.position.set(lerp(1.75,-.88,eU),lerp(2.35,1.085,eU)+.38*sin(PI*eU),lerp(1.7,1.1,eU));
  peceteKutu.rotation.set((1-eU)*-2.9,(1-eU)*4.5+.25,(1-eU)*-3.1);
  for(let i=0;i<8;i++){
   const m=ciz[i],a=i/8*PI*2+u*9;
   m.visible=havada;
   m.position.set(q.position.x+cos(a)*1.25,q.position.y+1.05+sin(a)*1.0,q.position.z+.4);
   m.rotation.z=a;m.scale.set(1,1.3*(1-uc*.5),1);
  }
  tozla(kon,V(0,.5,-.05),1.1,.35);
  const sars=sonen(kon,45,10)*.06;
  kadra(cam,V(lerp(.4,0,eU),2.25+sars,lerp(9.9,8.1,eU)),V(0,1.52,0),32,.41,0,lerp(-.07,0,eU));
 };

 // ============================================================================
 // 2. tas (8.1 – 9.95): yüz yakın, şiş kırmızı burun, 2 taş tıkaç, nefes alma, kulaktan buhar
 // ============================================================================
 const tas=(t,k,ag,cam)=>{
  const x=t-8.1;
  const z1=tepe(.12,.82,x),z2=tepe(.92,1.72,x),zor=Math.max(z1,z2);
  const tit=sin(t*58)*.022*zor;
  bas(t,{agiz:zor>.25?0:ag*.6,gul:-1,kas:.85*zor+.25,kasY:-.2*zor,kapak:.72*zor+.15,dik:.2+.55*zor,
   bak:[0,-.35*(1-zor)],kafa:[-.08*zor+tit,tit*.8,sin(t*36)*.04*zor],esne:-.12*zor,egil:.08*zor});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(1.26+.12*zor+.03*sin(t*14));
  yanaklar.forEach(y=>{y.visible=zor>.05;y.scale.setScalar(.55+1.1*zor)});
  const tasGir=geriE(.04,.35,x,1.5);
  tasGrup.visible=true;
  kayaG.scale.setScalar(clamp(tasGir)*.92);
  kayaG.position.set(tit*.22,-.122+tit*.16,.052);
  kayaG.rotation.set(0,0,tit*.4);
  kayaYuz.visible=false;
  for(const i of[0,1]){
   const sx=i?1:-1;
   kol(i,[sx*.68,.88,.25],[sx*(.58-.06*zor),1.15+.08*zor,.48],eu(.2,0,-sx*.35));
   buyuk(i,1.18);
  }
  // Kulaklardan çıkan belirgin çizgi film buhar bulutları (dikenlerin önünden yukarı-dışa)
  const buharGuc=ss(.26,.46,x);
  if(buharGuc>.02){
   q.updateMatrixWorld(true);
   for(let i=0;i<12;i++){
    const sx=i<6?-1:1,idx=i%6;
    const f=((t*2.2+idx/6)%1);
    const kPos=q.kafa.localToWorld(V(sx*.66,.26,.36));
    const m=buhar3D[i];m.visible=true;
    m.position.set(kPos.x+sx*(.06+f*.46),kPos.y+.08+f*.78+sin(f*7+idx)*.05,kPos.z+.12*f);
    m.scale.setScalar((.42+1.05*f)*(1-f*.5)*buharGuc*(.6+.4*zor));
   }
   for(let i=0;i<8;i++){
    const sx=i<4?-1:1,idx=i%4,f=((t*2.0+idx*.25)%1);
    const kPos=q.kafa.localToWorld(V(sx*.68,.28,.38));
    const p=buhar[i];p.visible=true;
    p.position.set(kPos.x+sx*(.1+f*.52),kPos.y+.14+f*.82,kPos.z+.15);
    p.scale.setScalar((.38+.75*f)*buharGuc*(.55+.45*zor));
    p.material.opacity=(1-f)*buharGuc*.82;
   }
  }
  kadra(cam,V(tit*.5,1.56,lerp(5.85,5.45,ss(0,1.8,x))),V(0,1.48,.32),30,.40,0,tit*.4);
 };

 // ============================================================================
 // 3. telefon (9.95 – 11.3): telefona bakar, yüzü ekran ışığıyla aydınlanır, gözler büyür
 // ============================================================================
 const telefon=(t,k,ag,cam)=>{
  const x=t-9.95,aha=ss(.42,.82,x);
  bas(t,{agiz:Math.max(ag,.22+.45*aha),gul:1,kas:-.35*aha,kasY:.35+.65*aha,kapak:0,dik:.12+.32*tepe(.45,.92,x),
   bak:[.46,-.1],kafa:[.08-.04*aha,.2+.05*aha,.04*sin(t*5)],esne:.08*sonen(x-.52,16,5),egil:.08});
  s.background.copy(BG_TEL);s.fog.color.copy(BG_TEL);
  gun.intensity=1.45;hemi.intensity=.58;
  masa.position.set(0,0,1.15);sandalye.position.set(-.42,0,-.35);
  q.position.set(-.42,.38,0);q.rotation.y=.16;
  kirmiziBurun.scale.setScalar(1.08);
  // Göz kapakları kırpmasın, bebekler her karede net görünsün, telefona baksın ve şaşkınlıkla büyüsün
  const gb=1.04+.08*aha,bb=1.0+.22*aha;
  q.goz.forEach(g=>{
   g.scale.setScalar(gb);
   g.kapak.visible=false;
   g.bebek.position.set(.042,-.008,.108);
   g.bebek.scale.setScalar(bb);
  });
  // Telefon sağ tarafta net ve sağ gözü asla kapatmadan durur
  tel.visible=true;
  const telP=V(.62,1.38+.025*sin(t*4),.96);
  tel.position.copy(telP);tel.rotation.set(-.12,-.45,.05,'YXZ');
  // Yumuşak mavi ekran ışığı yüzü aydınlatır (gözde parlama yapmaz)
  efektIsik.color.set(0x7ee0ff);efektIsik.intensity=1.85+.25*sin(t*12);
  efektIsik.position.set(.48,1.25,1.25);
  // Patiler telefonu alt-yanlardan tutar (ekranı kapatmaz)
  const p0=govdeN(V(.32,1.08,1.06)),p1=govdeN(V(.82,1.22,.82));
  kol(0,[-.68,.78,.42],p0.toArray(),eu(.35,-.4,.4));
  kol(1,[.68,.84,.4],p1.toArray(),eu(.35,.5,-.4));
  buyuk(0,1.15);buyuk(1,1.15);
  kadra(cam,V(.12,1.88,lerp(6.38,5.98,ss(0,1.3,x))),V(.12,1.6,.35),30,.40,0,.008*sin(t*2.5));
 };

 // ============================================================================
 // 4. karanfil (11.3 – 13.0): dev kuru karanfil, iki patisiyle tutar, dilinin altına sokar (12.3)
 // ============================================================================
 const karanfil=(t,k,ag,cam)=>{
  const x=t-11.3;
  const yak=ss(.58,.96,x),gir=ss(.94,1.18,x),kap=ss(1.16,1.32,x);
  const agAc=Math.max(ag*.5,tepe(.52,1.28,x)*.95);
  bas(t,{agiz:agAc,gul:kap>.5?.3:1,kas:kap>.5?.2:-.15,kasY:.4+.4*tepe(.6,1.1,x),
   dik:.12+.25*tepe(.95,1.25,x),bak:[0,lerp(-.32,-.12,yak)],
   kafa:[lerp(.06,-.18,yak)*(1-kap)+.06*kap,.04*sin(t*4),lerp(-.05,.04,yak)],
   esne:.06*sonen(x-1.0,16,5)-.05*tepe(.4,.65,x)});
  masa.position.set(0,-.08,1.32);sandalye.position.set(0,0,-.35);
  q.position.set(0,.35,0);
  kirmiziBurun.scale.setScalar(1.1);
  karanfilObj.visible=gir<.98;
  const kPos=V(lerp(.02,0,yak),lerp(1.48,1.54,yak),lerp(1.06,.62,yak)-.22*gir);
  karanfilObj.position.copy(kPos);
  karanfilObj.rotation.set(lerp(.2,1.32,yak),lerp(.3,0,yak),lerp(-.82,-.22,yak));
  karanfilObj.scale.setScalar(lerp(1.3,1.0,yak)*(1-gir*.72));
  const h0=govdeN(kPos.clone().add(V(-.22*(1-yak*.25),-.12*(1-kap)-.36*kap,.04)));
  const h1=govdeN(kPos.clone().add(V(.22*(1-yak*.25),-.02*(1-kap)-.36*kap,.04)));
  kol(0,[-.68,.88,.42],h0.toArray(),eu(.4,0,.5));
  kol(1,[.68,.88,.42],h1.toArray(),eu(.4,0,-.5));
  buyuk(0,1.2);buyuk(1,1.2);
  if(kap>.2){yanaklar[1].visible=true;yanaklar[1].scale.setScalar(.85*kap)}
  kadra(cam,V(0,1.88,lerp(5.55,5.15,ss(0,1.6,x))),V(0,1.64,.35),30,.40,0,0);
 };

 // ============================================================================
 // 5. yandi (13.0 – 14.0): yüz aşağıdan yukarı kızarır, ağızdan sağ-yukarı yelpaze alev fışkırır, iki göz tam görünür
 // ============================================================================
 const yandi=(t,k,ag,cam)=>{
  const x=t-13.0;
  const cok=tepe(0,.15,x),zip=tepe(.14,.92,x),alevK=ss(.15,.30,x)*(1-ss(.9,1.0,x));
  const tit=sin(t*64)*.028*alevK;
  bas(t,{agiz:Math.max(ag,.95*ss(.1,.22,x)),gul:-1,kas:.75,kasY:.9,kapak:0,dik:.2+.8*ss(.1,.3,x),
   bak:[.28,.12],kafa:[-.14*zip+tit,tit*.4,sin(t*42)*.04*zip],bac:[-.7*zip,.65*zip],
   esne:-.2*cok+.22*zip,egil:-.05*zip});
  masa.position.set(0,0,1.35);sandalye.position.set(-.35,0,-.35);
  // Kürdan hafif solda ve hafif sağa dönük: iki göz de tam görünür, sağda alev için geniş alan açılır
  q.position.set(-.45*zip,.15+.56*zip,0);
  q.rotation.y=.24*zip;
  kirmiziBurun.scale.setScalar(1.14);
  uKizar.value=ss(.02,.52,x);
  q.goz.forEach(g=>{g.scale.setScalar(1.18);g.kapak.visible=false});
  const fl=sin(t*32)*.14;
  kol(0,[-.86,1.08,.2],[-1.1,1.6+fl,.3],eu(0,0,.55));
  kol(1,[.86,1.08,.2],[1.02,1.52-fl,.18],eu(0,0,-.55));
  buyuk(0,1.2);buyuk(1,1.2);
  q.updateMatrixWorld(true);
  const agW=q.agiz.getWorldPosition(V(0,0,0));
  alevGrup.visible=alevK>.02;
  // Alev ağızdan çıkıp ekranın sağ-yukarısına doğru yelpaze gibi açılır, gözleri asla kapatmaz
  alevGrup.position.set(agW.x+.09,agW.y-.04,agW.z+.05);
  const flk=1+.12*sin(t*48);
  alevGrup.scale.set(alevK*1.02*flk,alevK*(.92+.11*cos(t*43)),alevK);
  alevGrup.rotation.set(0,-.12,.12+.05*sin(t*38));
  alevTuruncu.scale.set(1+.08*sin(t*53),1+.1*cos(t*47),1);
  alevSari.scale.set(1+.12*cos(t*59),1+.12*sin(t*51),1);
  efektIsik.color.set(0xff6b1a);efektIsik.intensity=4.2*alevK;
  efektIsik.position.copy(agW).add(V(.65,.35,.6));
  kivilcim.forEach((m,i)=>{
   const f=((x*2.4+i*.11)%1);
   m.visible=alevK>.1;
   m.position.set(agW.x+.25+f*1.45+sin(i*2.1+t*9)*.12,agW.y+.05+f*.92+.18*sin(f*PI),agW.z+.12+sin(i*3.1)*.18);
   m.scale.setScalar((1-f)*alevK*1.15);
  });
  tozla(x-.14,V(-.2,.2,0),1.0,.4);
  kadra(cam,V(.06+tit*.5,1.92+.24*zip+tit*.35,lerp(7.35,7.85,zip)),V(.12,1.52+.32*zip,.15),32,.41,0,tit*.4);
 };

 // ============================================================================
 // 6. uyustu (14.0 – 15.0): geniş ve yassı dil ağızdan çıkar, dalga gibi sallanır, ucunda sarı yıldızlar döner
 // ============================================================================
 const uyustu=(t,k,ag,cam)=>{
  const x=t-14.0,sark=geriE(0,.26,x,1.75);
  bas(t,{agiz:.76,gul:-1,kas:-.55,kasY:.3,kapak:.28,dik:.12,bak:[0,0],
   kafa:[.08+.035*sin(t*6),.05*sin(t*4.5),.09*sin(t*5.5)],esne:-.05+.025*sin(t*7)});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(1.14);
  uKizar.value=.45*(1-ss(0,.85,x));
  // Gözler ŞAŞI (bebekler net önde)
  q.goz[0].bebek.position.set(.075,-.02,.105);
  q.goz[1].bebek.position.set(-.075,.025,.105);
  q.goz[0].scale.setScalar(1.12);q.goz[1].scale.setScalar(1.06);
  dilGrup.visible=true;
  setDil(t,clamp(sark));
  kol(0,[-.6,.64,.1],[-.66,.35,.18],eu(0,0,.2));
  kol(1,[.6,.64,.1],[.66,.35,.18],eu(0,0,-.2));
  kadra(cam,V(0,1.46,4.85),V(0,1.34,.28),30,.40,0,.02*sin(t*4));
 };

 // ============================================================================
 // 7. tinmadi (15.0 – 16.45): buruna yakın, tek kaya tıkacı hâlâ yerinde, uykulu yüzüyle esner, Kürdan bıkkın
 // ============================================================================
 const tinmadi=(t,k,ag,cam)=>{
  const x=t-15.0;
  const esneT=tepe(.35,1.18,x);
  bas(t,{agiz:ag*.55,gul:-1,kas:.25,kasY:-.25,kapak:.58,dik:.06,bak:[0,-.85],
   kafa:[.08,.04*sin(t*2.2),-.08+.02*sin(t*3)],esne:-.04});
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(1.36);
  tasGrup.visible=true;
  kayaYuz.visible=true;
  kayaG.position.set(0,-.125,.052);
  kayaG.scale.set(.98*(1-.07*esneT),.98*(1+.16*esneT),.98);
  kayaG.rotation.set(-.08*esneT,0,-.06*esneT+.02*sin(t*2));
  kayaEsne.scale.set(.75+.45*esneT,.32+1.35*esneT,1);
  kol(0,[-.62,.66,.34],[.16,.74,.62],eu(0,0,-1.4));
  kol(1,[.62,.68,.36],[-.2,.66,.66],eu(0,0,1.45));
  kadra(cam,V(0,1.42,lerp(3.98,3.72,ss(0,1.4,x))),V(0,1.35,.55),29,.40,0,0);
 };

 // ============================================================================
 // 8. pastil (16.45 – 18.45): büyük parlak yeşil pastil dikenlerin önünde ve başlığın altında uçup ağza girer
 // ============================================================================
 const pastil=(t,k,ag,cam)=>{
  const x=t-16.45;
  const at=ss(.68,.88,x),havada=x>=.82&&x<1.64,yaka=x>=1.64;
  const uH=clamp((x-.82)/.82);
  const kafaYuk=havada?sin(PI*uH)*.28:0;
  const agAc=havada?ss(.22,.72,uH)*.98:(yaka?0:ag*.55);
  bas(t,{agiz:agAc,gul:1,kas:-.2*at,kasY:.3+.48*kafaYuk,kapak:yaka&&x<1.8?.45:0,
   dik:.12+.32*tepe(1.6,1.9,x),bak:[lerp(.55,0,ss(.75,1.4,x)),havada?.55*sin(PI*uH):lerp(-.1,0,at)],
   kafa:[-kafaYuk*.55+.04*sonen(x-1.64,20,6),lerp(.15,0,ss(.75,1.4,x)),.05*(1-at)],
   esne:-.1*tepe(.62,.82,x)+.12*sonen(x-1.64,18,6)});
  masa.position.set(0,0,1.2);sandalye.position.set(-.18,0,-.35);
  q.position.set(-.18,.35,0);
  kirmiziBurun.scale.setScalar(1.06);
  const haz=tepe(.6,.82,x),fir=ss(.78,.96,x),inSag=ss(1.62,1.88,x);
  // Sağ el pastili ilk andan itibaren dikenlerin ÖNÜNDE, yüzün sağ-yanında net tutar
  const elSag=L3(L3(L3([.64,1.16,.96],[.68,.95,.96],haz),[.64,1.36,1.02],fir),[.58,.74,.74],inSag);
  kol(1,[.68,.88,.55],elSag,eu(.35*fir*(1-inSag)-.45*inSag,0,-.3));buyuk(1,1.18);
  kol(0,[-.62,.68,.2],[-.55,.52,.42],eu(0,0,.35));
  q.updateMatrixWorld(true);
  const agW=q.agiz.getWorldPosition(V(0,0,0));
  pastilObj.visible=!yaka;
  if(!havada&&!yaka){
   const ep=q.kollar[1].el.getWorldPosition(V(0,0,0));
   pastilObj.position.set(ep.x+.02,ep.y+.24,ep.z+.16);
   pastilObj.rotation.set(.15,.25*sin(t*3.2),.1*cos(t*2.5));
   pastilObj.scale.setScalar(1.04+.05*sin(t*7));
  }else if(havada){
   // Başlık yazısının (y 290 px) altında, dikenlerin ÖNÜNDE, yüzün yanında kavis çizip ağza girer
   const gir=ss(.74,1.0,uH);
   const px=lerp(.56,agW.x,ss(.18,.95,uH));
   const py=lerp(1.72,agW.y-.02,ss(0,.92,uH))+.44*sin(PI*uH)*(1-ss(.62,1.0,uH));
   const pz=lerp(1.16,agW.z+.04,ss(.48,.96,uH))+.08*sin(PI*uH);
   pastilObj.position.set(px,py,pz);
   pastilObj.rotation.set(uH*4.5,uH*3.5,uH*2.8);
   pastilObj.scale.setScalar(1.04*(1-.34*gir));
  }
  // Sürekli etrafında parıltı (hem eldeyken, hem uçarken, hem yakalayınca)
  if(!yaka){
   parilti.forEach((m,i)=>{
    const a=t*3.8+i*PI/3;m.visible=true;
    const r=.25+.05*sin(t*7+i);
    m.position.set(pastilObj.position.x+cos(a)*r,pastilObj.position.y+sin(a)*r,pastilObj.position.z+.04);
    m.rotation.set(t*5,t*4,a);
    m.scale.setScalar(.65+.35*sin(t*8+i*1.9));
   });
  }else{
   yanaklar[0].visible=true;yanaklar[0].scale.setScalar(.85*(1-.4*ss(1.64,2.0,x)));
   const spU=clamp((x-1.64)/.34);
   if(spU<1)parilti.forEach((m,i)=>{
    const a=i/6*PI*2+.4;m.visible=true;
    m.position.set(agW.x+cos(a)*(.2+spU*.52),agW.y+sin(a)*(.2+spU*.52),agW.z+.24);
    m.rotation.set(t*8,t*6,a);m.scale.setScalar((1-spU)*1.25);
   });
  }
  efektIsik.color.set(0x22e878);
  efektIsik.intensity=yaka?3.5*Math.exp(-3*(x-1.64)):1.25;
  efektIsik.position.copy(yaka?agW.clone().add(V(0,0,.35)):pastilObj.position.clone().add(V(0,0,.22)));
  // Kamerada başlık için üstte rahat boşluk bırak (f=.44)
  kadra(cam,V(.06,1.92,6.35),V(.06,1.62,.2),31,.44,0,0);
 };

 // ============================================================================
 // 9. serin (18.45 – 20.1): gözler faltaşı, buz mavisi rüzgâr, kar taneleri, kırağı, derin "oh"
 // ============================================================================
 const serin=(t,k,ag,cam)=>{
  const x=t-18.45,guc=ss(0,.28,x);
  bas(t,{agiz:Math.max(ag,.62+.18*sin(t*5)),gul:1,kas:-.35,kasY:.95,kapak:0,dik:0,
   bak:[0,.15],kafa:[-.18*guc+.03*sin(t*7),0,.04*sin(t*4)],esne:.08+.06*sin(t*4.5),ruzgar:2.2*guc});
  s.background.copy(BG_SABAH).lerp(BG_SERIN,.72*guc);
  s.fog.color.copy(s.background);
  gun.color.set(0xdcf5ff);gun.intensity=1.95;
  efektIsik.color.set(0x3cecff);efektIsik.intensity=3.6*guc;efektIsik.position.set(0,1.7,1.5);
  masa.visible=false;kupa.visible=false;peceteKutu.visible=false;sandalye.position.set(0,0,-.5);
  q.position.set(0,0,0);
  kirmiziBurun.scale.setScalar(.95);
  q.goz.forEach(g=>g.scale.setScalar(1.22));
  kol(0,[-.75,.82,.15],[-1.02,1.05,.25],eu(0,0,.4));
  kol(1,[.75,.82,.15],[1.02,1.05,.25],eu(0,0,-.4));
  kiragiGrup.visible=guc>.1;
  kiragiGrup.scale.setScalar(ss(.15,.65,x));
  // Rüzgar şeritleri yüzün çevresinden (yanak, alın, çene) akar; gözleri/burnu örtmez
  const egri=[
   new THREE.CatmullRomCurve3([V(-.95,1.88,1.9),V(-.68,1.62,.75),V(-.95,1.58,-.8),V(-1.4,1.72,-2.2)]),
   new THREE.CatmullRomCurve3([V(.95,1.88,1.9),V(.68,1.62,.75),V(.95,1.58,-.8),V(1.4,1.72,-2.2)]),
   new THREE.CatmullRomCurve3([V(-.45,2.22,1.8),V(0,2.15,.65),V(.35,2.25,-.8),V(.55,2.4,-2.2)]),
   new THREE.CatmullRomCurve3([V(.45,1.08,1.8),V(0,1.05,.72),V(-.4,1.15,-.8),V(-.7,1.25,-2.2)])
  ];
  const rC1=new THREE.Color(0x2cd4ff),rC2=new THREE.Color(0x22e8a8);
  kadra(cam,V(0,1.56,lerp(4.85,4.45,ss(0,1.5,x))),V(0,1.48,.25),30,.40,0,.015*sin(t*5));
  cam.updateMatrixWorld();
  ruzgarAkis.set(t,cam,{egri,hiz:.95,guc:guc*.85,yay:u=>.1+.18*u,burgu:2.6,renk:(u,i)=>i%3?rC1:rC2});
  // Kar taneleri kenarlarda ve güvenli derinlikte (kameraya yaklaşmaz)
  karlar.forEach(o=>{
   o.sp.visible=guc>.05;
   const prog=((o.z+t*2.1*o.v+1.5)%3.4)-1.5;
   const zz=1.85-prog;
   const fade=ss(1.9,1.3,zz)*ss(-1.5,-.9,zz);
   o.sp.position.set(o.x+sin(t*3+o.f)*.22,o.y+cos(t*2.5+o.f)*.15,zz);
   o.sp.scale.setScalar(o.sz*guc);
   o.sp.material.opacity=guc*fade*.92;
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
  q.position.set(0,.1+.88*zip,0);
  q.rotation.y=.12*sin(t*8);
  kirmiziBurun.scale.setScalar(.88);
  kol(0,[-.82,1.18,.15],[-1.1,1.82,.25],eu(0,0,.35));
  kol(1,[.82,1.18,.15],[1.1,1.82,.25],eu(0,0,-.35));
  buyuk(0,1.22);buyuk(1,1.22);
  yaprakIM.visible=true;
  const D=new THREE.Object3D(),u=clamp((x-.06)/.84);
  for(let i=0;i<YN;i++){
   const d=YD[i];
   const r=d.r*eo(0,1,u);
   const y=d.y0+d.vy*u-1.8*u*u;
   D.position.set(cos(d.a)*r,y,sin(d.a)*r*.65+.35);
   D.rotation.set(d.rx+u*7,d.ry+u*9,d.rz+u*6);
   D.scale.setScalar(d.sc*ss(0,.12,u)*(1-ss(.85,1,u)*.45));
   D.updateMatrix();yaprakIM.setMatrixAt(i,D.matrix);
  }
  yaprakIM.instanceMatrix.needsUpdate=true;
  efektIsik.color.set(0x4fd37a);efektIsik.intensity=2.6*zip;efektIsik.position.set(0,2.2,1.2);
  tozla(x-.1,V(0,0,0),1.15,.42);
  kadra(cam,V(0,2.15+.25*zip,8.5),V(0,1.52+.42*zip,0),32,.42,0,.02*sin(t*7));
 };

 // ============================================================================
 // 11. alet (21.0 – 23.45): masadaki ölçere bakar: kırmızı; tık tık vurur, sallar; yine kırmızı
 // ============================================================================
 const alet=(t,k,ag,cam)=>{
  const x=t-21.0;
  const tik1=tepe(.72,.98,x),tik2=tepe(1.04,1.3,x);
  const salK=ss(1.34,1.46,x)*(1-ss(1.94,2.08,x));
  const son=ss(2.04,2.2,x);
  const salW=sin((x-1.4)*32)*salK;

  bas(t,{agiz:ag,gul:son>.5?-1:.3,kas:.2+.55*salK-.45*son,kasY:.15+.45*son,tek:son>.4?.95:.75*(1-salK),
   kapak:.12*(1-son),dik:.1+.35*salK,bak:[lerp(.32,0,son),lerp(-.45,-.35,son)],
   kafa:[.14-.06*son,.14*(1-son)+.06*salW,-.06+.06*salW],
   esne:.05*sonen(x-.82,22,8)+.05*sonen(x-1.15,22,8)+.04*salW,egil:.12});
  masa.position.set(0,0,1.05);sandalye.position.set(lerp(-.42,-.18,salK),0,-.45);
  kupa.position.set(1.12,1.085,.75);peceteKutu.position.set(-1.12,1.085,.85);
  q.position.set(lerp(-.42,-.18,salK),.36,-.12);q.rotation.y=lerp(.18,.04,salK);
  kirmiziBurun.scale.setScalar(1.08);

  // Ölçer: masada sağda, sallarken ortaya gelir ki iki kol yüzü kapatmadan kavrasın
  olc.visible=true;
  const olcX=lerp(.38,-.16,salK)+salW*.15;
  const olcY=1.52+.22*salK+.04*Math.abs(salW)-.04*Math.max(0,tik1,tik2);
  const olcZ=1.12+.14*salK;
  const tikVur=Math.max(sonen(x-.84,26,9),sonen(x-1.16,26,9));
  olc.position.set(olcX,olcY,olcZ);
  olc.rotation.set(0,lerp(-.14,0,salK),salW*.26+tikVur*.08);
  olc.scale.setScalar(.72);
  olcStand.visible=salK<.2;

  const ibreV=.04+.32*Math.max(0,sonen(x-.84,12,5))+.36*Math.max(0,sonen(x-1.16,12,5))+salK*(.22+.16*sin(t*36))+.2*Math.max(0,sonen(x-2.06,15,6));
  olc.set(ibreV,sin(t*42)*.035);

  const tikGuc=ss(.62,.74,x)*(1-ss(1.28,1.4,x));
  const olcUst=govdeN(olc.position.clone().add(V(-.18,.68-.18*(tik1+tik2),.08)));
  const olcSag=govdeN(olc.position.clone().add(V(.42,-.04,.04)));
  const olcSol=govdeN(olc.position.clone().add(V(-.42,-.04,.04)));
  const dinSag=govdeN(V(.06,1.14,.62)),dinSol=govdeN(V(-.88,1.14,.62));

  let h1=dinSag.toArray(),h0=dinSol.toArray();
  if(tikGuc>.01){h1=L3(h1,olcUst.toArray(),tikGuc)}
  if(salK>.01){h1=L3(h1,olcSag.toArray(),salK);h0=L3(h0,olcSol.toArray(),salK)}
  // Tık tık vururken işaret parmağı yandan-aşağı ölçere vurur (siluet net görünür)
  const q1=tikGuc>.1?eu(0,0,-2.35*tikGuc):eu(.15*salK,0,-.35);
  kol(1,[.68,.92,.52],h1,q1);
  kol(0,[-.68,.78,.48],h0,eu(.15*salK,0,.35));
  pati[1].par.visible=tikGuc>.4;pati[1].ayak.visible=tikGuc<=.4;
  buyuk(1,1.2);buyuk(0,1.15);

  kadra(cam,V(.02,2.02,lerp(6.45,6.05,ss(0,2.4,x))),V(.02,1.6,.5),30,.41,0,0);
 };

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
