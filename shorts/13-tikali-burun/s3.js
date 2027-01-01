// BURUN İÇİ: gir, sumuk, damar, nane, alarm
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
import {sapka,cizili,parlak,duzM,kadra,sonen,tepe} from './esya.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,LC=0x14173a;
const S=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b);
const geri=(a,b,x,c=1.8)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2};

// Yumuşak mercan-pembe mağara dokusu (sevimli, tıbbi değil)
function magaraTex(){
 return tex(cv(512,512,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#ff9ab0');gr.addColorStop(.5,'#f77a96');gr.addColorStop(1,'#e65f80');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  seed(31);
  for(let i=0;i<70;i++){
   const x=rnd()*w,y=rnd()*h,r=22+rnd()*58;
   const rg=g.createRadialGradient(x,y,2,x,y,r);
   rg.addColorStop(0,rnd()>.4?'rgba(255,195,210,.26)':'rgba(210,70,108,.18)');
   rg.addColorStop(1,'rgba(255,160,180,0)');
   g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
 }),true,[3,2]);
}

// Kar tanesi düğme yüzü dokusu (yazısız, keskin kar tanesi)
function karDugmeTex(){
 return tex(cv(512,512,(g,w,h)=>{
  const rg=g.createRadialGradient(256,220,25,256,256,250);
  rg.addColorStop(0,'#9af4ff');rg.addColorStop(.55,'#2bc4f3');rg.addColorStop(1,'#0b77c2');
  g.fillStyle=rg;g.fillRect(0,0,w,h);
  g.save();g.translate(256,256);
  g.strokeStyle='#ffffff';g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<6;i++){
   g.save();g.rotate(i*PI/3);
   g.lineWidth=22;g.beginPath();g.moveTo(0,0);g.lineTo(0,-155);g.stroke();
   g.lineWidth=16;
   for(const [y,l] of [[-78,42],[-122,34]]){
    g.beginPath();g.moveTo(-l,y-l*.75);g.lineTo(0,y);g.lineTo(l,y-l*.75);g.stroke();
   }
   g.restore();
  }
  g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,26,0,7);g.fill();
  g.restore();
 }));
}

// Fener: sap (0,0,0)'da tutulur, +Z yönüne ışık saçar
function fenerKur(){
 const g=new THREE.Group();
 const govM=parlak(0x28325c,.35,{clearcoat:.6});
 const basM=parlak(0xf3c34a,.25,{metalness:.3});
 const camM=new THREE.MeshBasicMaterial({color:0xfff7c8,toneMapped:false});
 cizili(new THREE.CylinderGeometry(.075,.065,.42,18).rotateX(PI/2),govM,[0,0,.06],g,'.014');
 cizili(new THREE.CylinderGeometry(.13,.08,.18,20).rotateX(PI/2),basM,[0,0,.32],g,'.014');
 mesh(new THREE.CircleGeometry(.115,20),camM,[0,0,.415],g).castShadow=false;
 // yumuşak ışık konisi
 const konG=new THREE.ConeGeometry(1.15,4.2,24,1,true);
 konG.translate(0,-2.1,0);konG.rotateX(-PI/2);
 const konM=new THREE.MeshBasicMaterial({
  color:0xfff2a8,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,
  depthWrite:false,side:THREE.DoubleSide,fog:false
 });
 const kon=new THREE.Mesh(konG,konM);kon.position.z=.4;kon.castShadow=false;kon.receiveShadow=false;
 g.add(kon);
 const gl=glow(0xfff4b0,.75,g);gl.position.z=.44;
 g.kon=kon;g.konM=konM;g.gl=gl;
 return g;
}

// Sevimli yeşil jöle ("sümük" karakteri) - tabanı y=0, +Z'ye bakar, boy ~1.15
function joleKur(){
 const r=new THREE.Group();
 const gv=r.gv=new THREE.Group();r.add(gv);
 const jM=new THREE.MeshPhysicalMaterial({
  color:0x76e85a,roughness:.16,clearcoat:1,clearcoatRoughness:.1,
  emissive:0x1b5e18,emissiveIntensity:.18,transmission:.12,thickness:.8
 });
 // damla biçimli jöle gövde
 const pts=[];
 for(let i=0;i<=24;i++){
  const u=i/24,y=u*1.12;
  const rad=u<.05?lerp(.01,.58,u/.05):Math.sin(Math.pow(1-u,.78)*PI*.94)*.62*(1-.12*u);
  pts.push(new THREE.Vector2(Math.max(.004,rad),y));
 }
 const bg=new THREE.LatheGeometry(pts,36);
 cizili(bg,jM,[0,0,0],gv,'.022');
 // içinde parlak minik baloncuklar
 const bM=new THREE.MeshBasicMaterial({color:0xd8ffbe,transparent:true,opacity:.65});
 for(const p of [[-.2,.42,.24,.065],[.22,.62,.16,.05],[.05,.82,-.12,.045],[-.15,.22,-.2,.055]]){
  const b=mesh(S(p[3],12,10),bM,[p[0],p[1],p[2]],gv);b.castShadow=false;
 }
 // büyük masum gözler
 const be=parlak(0xffffff,.15),lc=parlak(LC,.2);
 r.goz=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.18,.58,.46);g.rotation.y=s*.2;gv.add(g);
  const ak=cizili(S(.145,24,18),be,[0,0,0],g,'.014');ak.scale.set(1,1.15,.52);ak.castShadow=false;
  const pb=g.bebek=new THREE.Group();pb.position.z=.072;g.add(pb);
  mesh(S(.078,18,14),lc,[0,0,0],pb).scale.set(1,1.1,.4);
  mesh(S(.028,10,8),duzM(0xffffff),[.028,.034,.032],pb).castShadow=false;
  mesh(S(.013,8,8),duzM(0xffffff),[-.022,-.025,.03],pb).castShadow=false;
  const kp=new THREE.Mesh(new THREE.SphereGeometry(.152,20,12,0,6.2832,0,PI/2),parlak(0x62d448,.25,{side:THREE.DoubleSide}));
  const kg=new THREE.Group();kg.scale.set(1,1.15,.58);g.add(kg);kg.add(kp);g.kapak=kp;
  return g;
 });
 // sevimli kaşlar
 r.kas=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.19,.77,.43);g.rotation.y=s*.2;gv.add(g);
  mesh(new THREE.CapsuleGeometry(.018,.11,4,8).rotateZ(PI/2),parlak(0x1f5c22,.3),[0,0,0],g);
  return g;
 });
 // pembe yanaklar
 for(const s of [-1,1]){
  const yk=mesh(S(.075,14,10),parlak(0xff9eb5,.5),[s*.31,.43,.41],gv);
  yk.scale.set(1.1,.7,.4);yk.castShadow=false;
 }
 // ağız (masum küçük 'o' / gülümseme)
 const ag=r.ag=new THREE.Group();ag.position.set(0,.41,.52);gv.add(ag);
 const agO=mesh(S(.055,14,10),parlak(0x28542a,.4),[0,0,0],ag);agO.scale.set(1.1,.9,.4);
 const agG=mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.08,.02,0),V(0,-.04,.02),V(.08,.02,0)),12,.016,8),lc,[0,0,0],ag);
 // minik jöle kolları (omuz silkme için)
 r.kol=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.5,.44,.08);gv.add(g);
  cizili(new THREE.CapsuleGeometry(.075,.18,8,14),jM,[s*.1,-.06,.05],g,'.015').rotation.z=s*.5;
  return g;
 });
 r.poz=(t,p={})=>{
  const f={esne:0,salla:0,silk:0,bak:[0,0],kas:-.35,kapak:0,o:1,...p};
  const e=f.esne+.035*sin(t*4.2);
  gv.scale.set(1-e*.45,1+e,1-e*.45);
  gv.rotation.set(0,f.salla*.45,f.salla*.16);
  const kirp=Math.max(0,1-Math.abs(((t+.9)%2.7)-.08)/.08),kp=Math.max(f.kapak,kirp);
  r.goz.forEach(g=>{
   g.bebek.position.set(f.bak[0]*.05,f.bak[1]*.05,.072);
   g.kapak.rotation.x=lerp(-1.3,1.4,clamp(kp));g.kapak.visible=kp>.02;
  });
  r.kas.forEach((g,i)=>{const s=i?1:-1;g.rotation.z=s*f.kas*.55;g.position.y=.77+f.silk*.05});
  r.kol.forEach((g,i)=>{const s=i?1:-1;g.position.y=.44+f.silk*.18;g.rotation.z=s*(-.15+f.silk*1.15);g.rotation.x=-f.silk*.35});
  agO.visible=f.o>.5;agG.visible=f.o<=.5;
 };
 r.poz(0);
 return r;
}

// Havalı, gözlüklü, kollu bacaklı yeşil nane yaprağı karakteri - tabanı y=0, +Z'ye bakar, boy ~1.75
function naneKur(){
 const n=new THREE.Group();
 const gv=n.gv=new THREE.Group();gv.position.y=1.02;n.add(gv);
 const yapM=parlak(0x22d97b,.32,{clearcoat:.75,emissive:0x084f32,emissiveIntensity:.22});
 const damM=parlak(0x88ffbf,.3,{emissive:0x22aa66,emissiveIntensity:.25});
 const uzM=parlak(0x16a85d,.45);
 const lc=parlak(LC,.2);
 const be=parlak(0xffffff,.35);
 // tırtıklı nane yaprağı gövdesi
 const sh=new THREE.Shape();
 sh.moveTo(0,-.56);
 const sagPts=[[.24,-.48],[.34,-.34],[.46,-.26],[.42,-.12],[.52,.04],[.44,.18],[.48,.34],[.32,.46],[.26,.58],[.12,.64],[0,.76]];
 for(const [x,y] of sagPts)sh.lineTo(x,y);
 for(let i=sagPts.length-2;i>=0;i--)sh.lineTo(-sagPts[i][0],sagPts[i][1]);
 sh.closePath();
 const yg=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelSize:.075,bevelThickness:.075,bevelSegments:4,curveSegments:12});
 yg.translate(0,0,-.08);
 cizili(yg,yapM,[0,0,0],gv,'.022');
 // yaprak orta damarı + yan damarlar (ön ve arka)
 for(const z of [.145,-.145]){
  mesh(new THREE.CapsuleGeometry(.022,.98,4,8),damM,[0,.05,z],gv).castShadow=false;
  for(const [y,a,l] of [[-.15,.65,.28],[.12,.62,.3],[.36,.58,.22]]){
   for(const s of [-1,1]){
    const d=mesh(new THREE.CapsuleGeometry(.014,l,4,6),damM,[s*.16,y+.08,z],gv);
    d.rotation.z=-s*a;d.castShadow=false;
   }
  }
 }
 // üstte küçük sevimli yaprak sapı/filiz
 const fil=cizili(new THREE.CapsuleGeometry(.032,.14,4,8),uzM,[0,.82,-.02],gv,'.012');fil.rotation.z=-.22;
 // havalı siyah güneş gözlüğü
 const gz=n.gozluk=new THREE.Group();gz.position.set(0,.2,.22);gv.add(gz);
 const camM=parlak(0x0c1028,.12,{clearcoat:1,metalness:.25});
 const cerM=parlak(0x18204a,.25);
 for(const s of [-1,1]){
  const lg=new THREE.Group();lg.position.set(s*.195,0,0);lg.rotation.y=s*.15;gz.add(lg);
  cizili(new RoundedBoxGeometry(.31,.21,.055,3,.055),cerM,[0,0,0],lg,'.01');
  mesh(new RoundedBoxGeometry(.27,.17,.062,3,.045),camM,[0,0,.005],lg).castShadow=false;
  // gözlükte beyaz parlak çizgi
  const p1=mesh(new THREE.BoxGeometry(.035,.13,.01),duzM(0xffffff,{transparent:true,opacity:.85}),[-.05,.01,.04],lg);
  p1.rotation.z=-.35;p1.castShadow=false;
  const p2=mesh(new THREE.BoxGeometry(.016,.12,.01),duzM(0xffffff,{transparent:true,opacity:.65}),[.01,.01,.04],lg);
  p2.rotation.z=-.35;p2.castShadow=false;
 }
 mesh(new THREE.BoxGeometry(.12,.038,.04),cerM,[0,.04,0],gz);
 // kaşlar (gözlüğün üstünde havalı)
 n.kas=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.19,.36,.2);gv.add(g);
  mesh(new THREE.CapsuleGeometry(.018,.12,4,8).rotateZ(PI/2),lc,[0,0,0],g);
  return g;
 });
 // ağız (ıslık 'o' veya havalı gülüş)
 const ag=new THREE.Group();ag.position.set(0,-.08,.21);gv.add(ag);
 const islik=mesh(new THREE.TorusGeometry(.045,.022,10,20),parlak(0x0c4a2a,.3),[0,0,.01],ag);
 mesh(S(.038,10,8),lc,[0,0,0],islik);
 const gulus=mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.11,.02,0),V(0,-.06,.02),V(.11,.04,0)),14,.019,8),lc,[0,0,0],ag);
 // kollar (eklemli)
 n.kol=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.42,-.04,.02);gv.add(g);
  cizili(new THREE.CapsuleGeometry(.048,.22,6,12),uzM,[0,-.13,0],g,'.014');
  const d=g.dirsek=new THREE.Group();d.position.y=-.27;g.add(d);
  cizili(new THREE.CapsuleGeometry(.044,.2,6,12),uzM,[0,-.11,0],d,'.014');
  const el=g.el=new THREE.Group();el.position.y=-.24;d.add(el);
  cizili(S(.095,16,12),be,[0,0,0],el,'.014').scale.set(1,1.08,.8);
  cizili(new THREE.CapsuleGeometry(.032,.06,4,8),be,[-s*.075,.02,.04],el,'.01').rotation.z=s*.85;
  return g;
 });
 // bacaklar (havalı spor ayakkabılı)
 n.bac=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.17,.5,0);n.add(g);
  cizili(new THREE.CapsuleGeometry(.052,.22,6,12),uzM,[0,-.14,0],g,'.014');
  const d=g.diz=new THREE.Group();d.position.y=-.28;g.add(d);
  cizili(new THREE.CapsuleGeometry(.048,.16,6,12),uzM,[0,-.09,0],d,'.014');
  const ay=new THREE.Group();ay.position.set(0,-.19,.04);d.add(ay);
  cizili(S(.12,16,12),parlak(0x14b8a6,.3),[0,.03,.03],ay,'.014').scale.set(.92,.62,1.45);
  mesh(S(.12,14,10),be,[0,-.01,.03],ay).scale.set(.98,.25,1.5);
  return g;
 });
 // etrafında hafif turkuaz-yeşil nane parıltısı
 const aura=glow(0x4effc8,2.2,gv);aura.position.z=-.12;aura.material.opacity=.32;
 n.poz=(t,p={})=>{
  const f={esne:0,y:0,don:[0,0,0],sag:[0,.25,-.3],sol:[0,.25,-.3],bac:[0,0],diz:[0,0],islik:1,kasY:0,tek:0,...p};
  const e=f.esne+.018*sin(t*5);
  gv.position.y=1.02+f.y+e*.35;
  gv.scale.set(1-e*.45,1+e,1-e*.45);
  gv.rotation.set(...f.don);
  [[0,f.sag,-1],[1,f.sol,1]].forEach(([i,a,s])=>{
   n.kol[i].rotation.set(a[0],0,s*a[1]);
   n.kol[i].dirsek.rotation.set(a[2]??0,0,0);
  });
  n.bac.forEach((b,i)=>{b.rotation.x=f.bac[i];b.diz.rotation.x=f.diz[i]||0});
  n.kas.forEach((g,i)=>{g.position.y=.36+f.kasY*.05+(i?f.tek*.06:0)});
  islik.visible=f.islik>.5;gulus.visible=f.islik<=.5;
 };
 n.poz(0);
 return n;
}

// Islık notaları
function notaKur(par){
 return [0,1,2].map(i=>{
  const g=new THREE.Group();par.add(g);
  const m=duzM(0x7affdf);
  const mc=duzM(LC);
  for(const x of i==1?[-.08,.12]:[0]){
   const b=mesh(S(.075,12,10),m,[x,0,0],g);b.scale.set(1.15,.82,.45);b.rotation.z=.35;b.castShadow=false;
   mesh(S(.09,12,10),mc,[x,0,-.02],g).scale.set(1.15,.82,.3);
   mesh(new THREE.CylinderGeometry(.018,.018,.34,8),m,[x+.068,.17,0],g).castShadow=false;
  }
  if(i==1)mesh(new THREE.BoxGeometry(.24,.06,.03),m,[.088,.33,0],g).castShadow=false;
  else{const k=mesh(new THREE.CapsuleGeometry(.024,.12,4,8),m,[.11,.28,0],g);k.rotation.z=.72;k.castShadow=false}
  return g;
 });
}

// 3D kar tanesi geometrisi (InstancedMesh için hafif)
function karG(){
 const sh=new THREE.Shape();
 const R=.16,r=.055;
 for(let i=0;i<12;i++){
  const a=i*PI/6,rad=i%2?r:R;
  sh[i?'lineTo':'moveTo'](cos(a)*rad,sin(a)*rad);
 }
 sh.closePath();
 return new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false});
}

export function burunici(env){
 const s=new THREE.Scene();
 s.environment=env;s.environmentIntensity=.55;
 const PEMBE_BG=new THREE.Color(0x8a2846),BUZ_BG=new THREE.Color(0x0c2b4e),DIS_BG=new THREE.Color(0x161b3d);
 s.background=PEMBE_BG.clone();
 s.fog=new THREE.Fog(0x8a2846,12,34);

 // Işıklar (yalnız 1 gölgeli ışık)
 const gun=new THREE.DirectionalLight(0xfff0e6,2.1);
 gun.position.set(2.5,6.5,7);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);
 const sc=gun.shadow.camera;sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.near=1;sc.far=28;
 gun.shadow.normalBias=.018;gun.shadow.radius=4;
 s.add(gun,gun.target);
 const dolgu=new THREE.HemisphereLight(0xffbfd0,0x6e1f3a,.95);s.add(dolgu);
 const fenerIsik=new THREE.PointLight(0xfff2a8,0,12,1.4);s.add(fenerIsik);
 const alarmIsik=new THREE.PointLight(0x28c8ff,0,18,1.2);s.add(alarmIsik);

 // === KÜRDAN + ŞAPKA + FENER ===
 const q=kurdan();s.add(q);
 q.kafa.add(sapka());
 q.uc.children[0].children[0].visible=false;
 const fen=fenerKur();
 q.kollar[1].el.add(fen);
 fen.position.set(0,-.04,.06);
 fen.rotation.set(PI*.48,0,0);

 // === SAHNE GRUPLARI ===
 const DIS=new THREE.Group(); // gir: dev kırmızı burun dış görünüm
 const MAG=new THREE.Group(); // sumuk, damar, nane, alarm: pembe mağara içi
 s.add(DIS,MAG);

 // ---------------- 1) DEV KIRMIZI BURUN (gir) ----------------
 const burunM=parlak(0xf05252,.42,{clearcoat:.35,emissive:0x420b14,emissiveIntensity:.15});
 const icDelikM=new THREE.MeshBasicMaterial({color:0x400b1c});
 // zemin (Kürdan'ın yürüdüğü dudak/köprü önü sıcak zemin)
 const disZem=mesh(new THREE.PlaneGeometry(40,36).rotateX(-PI/2),parlak(0x2a234a,.82,{clearcoat:.05}),[0,0,4],DIS);
 disZem.castShadow=false;
 // Dev burun kütlesi (burun köprüsü + yuvarlak kırmızı uç + iki kanat + iki dev delik)
 const burunG=new THREE.Group();burunG.position.set(0,0,-2.6);DIS.add(burunG);
 // ana burun ucu (dev yumuşak yuvarlak)
 const uc=cizili(S(4.6,44,32),burunM,[0,5.2,-1.2],burunG,'.05');uc.scale.set(1.18,1.04,.86);
 // burun sırtı / köprüsü yukarı uzanır
 const kopru=cizili(new THREE.CapsuleGeometry(2.5,6.5,14,28),burunM,[0,9.5,-2.2],burunG,'.05');
 kopru.rotation.x=-.22;
 // iki yan burun kanadı (sağ ve sol)
 for(const sx of [-1,1]){
  const kan=cizili(S(2.7,32,24),burunM,[sx*3.6,2.8,-.6],burunG,'.045');
  kan.scale.set(1.08,.96,.95);
 }
 // alt burun tabanı / septum (iki deliğin arası)
 const sep=cizili(new THREE.CapsuleGeometry(.92,2.6,10,20),burunM,[0,1.6,.5],burunG,'.035');
 sep.rotation.x=.32;
 // iki dev burun deliği (sağdaki ortada/hafif sağda, Kürdan buna giriyor)
 // Deliği tam merkeze yakın (x=0) koyup sol deliği sola (-4.1) koyalım ki kadraj dengeli ve anında "burun" okunsun!
 // Yeniden konumlandıralım: burun merkezi x=-1.9 olsun, sağ burun deliği x=0'da!
 burunG.position.set(-1.9,0,-2.2);
 for(const [dx,r] of [[1.9,1.72],[-1.9,1.55]]){
  // delik kenarı (koyu mercan halka)
  const hr=mesh(new THREE.TorusGeometry(r,.34,16,36),parlak(0xc23446,.5),[dx,1.88,1.25],burunG);
  hr.scale.set(.92,1.12,.7);hr.castShadow=false;
  // karanlık-pembe derin tünel içi
  const tn=mesh(new THREE.CylinderGeometry(r*.94,r*.78,6.5,28,1,true).rotateX(PI/2),
   parlak(0x8e2444,.7,{side:THREE.BackSide,emissive:0x3a0c1e,emissiveIntensity:.5}),[dx,1.88,-1.8],burunG);
  tn.scale.set(.92,1.12,1);tn.castShadow=false;
  // tünelin derininde pembe-sıcak parıltı
  const dip=mesh(new THREE.CircleGeometry(r*.8,24),duzM(0xd64b74),[dx,1.88,-4.9],burunG);
  dip.castShadow=false;
  const g1=glow(0xff80a8,3.6,burunG);g1.position.set(dx,1.9,-1.2);g1.material.opacity=.35;
 }
 // burun üstünde parlak kırmızı-beyaz ışık yansıması (şişmiş, kızarmış burun hissi)
 const par1=mesh(S(.9,18,14),duzM(0xffb8c0,{transparent:true,opacity:.32}),[-.5,6.9,2.2],burunG);
 par1.scale.set(1.4,.65,.3);par1.rotation.z=-.35;par1.castShadow=false;

 // ---------------- 2) PEMBE-MERCAN MAĞARA (sumuk, damar, nane, alarm) ----------------
 const mTex=magaraTex();
 const magMat=parlak(0xff8ca8,.68,{map:mTex,clearcoat:.18,side:THREE.BackSide});
 const zeminMat=parlak(0xf07898,.72,{map:mTex,clearcoat:.12});
 // ana mağara tüneli (yumuşak organik silindir)
 const tunG=new THREE.CylinderGeometry(5.6,5.8,28,36,18,true);
 tunG.rotateX(PI/2);
 {
  const p=tunG.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const a=Math.atan2(y,x);
   const w=1+.08*sin(a*3+z*.35)+.05*cos(a*5-z*.28);
   let ny=y*w+3.1;
   if(ny<0)ny=0; // alt tabanı düzleştir
   p.setXYZ(i,x*w,ny,z);
  }
  tunG.computeVertexNormals();
 }
 const tun=mesh(tunG,magMat,[0,0,-2],MAG);tun.castShadow=false;
 // yumuşak mağara zemini
 const mZem=mesh(new THREE.PlaneGeometry(14,32).rotateX(-PI/2),zeminMat,[0,0,-2],MAG);
 mZem.castShadow=false;
 // arka derinlik kubbesi (mağara devam ediyormuş gibi sıcak parıltı)
 const arkaK=mesh(S(6.5,24,18),parlak(0xd95b80,.75,{side:THREE.BackSide,emissive:0x5e1834,emissiveIntensity:.5}),[0,3.2,-14.5],MAG);
 arkaK.castShadow=false;
 // mağara duvarlarında sevimli yumuşak pembe kabarcık/kaya süsleri (derinlik için)
 seed(19);
 const susM=parlak(0xff9bb5,.55,{clearcoat:.3});
 for(let i=0;i<18;i++){
  const sx=i%2?1:-1,z=-11+i*1.15,y=.5+rnd()*4.8,r=.55+rnd()*.95;
  const k=mesh(S(r,16,12),susM,[sx*(4.8+rnd()*.9),y,z],MAG);
  k.scale.set(.75,1.1,.95);k.castShadow=false;
 }

 // ---------------- 3) JÖLE KARAKTERİ (sumuk) ----------------
 const jole=joleKur();MAG.add(jole);

 // ---------------- 4) ŞİŞEN YASTIK DUVARLAR + DAMARLAR (damar, nane) ----------------
 const yastG=new THREE.Group();MAG.add(yastG);
 const yasM=parlak(0xff7d9e,.42,{clearcoat:.5,emissive:0x66122c,emissiveIntensity:.15});
 const damarMat=parlak(0xb81d48,.24,{clearcoat:.9,emissive:0x8a0c32,emissiveIntensity:.35});
 const damarMat2=parlak(0x7c1d68,.28,{clearcoat:.85,emissive:0x540e4a,emissiveIntensity:.3});
 const yastiklar=[-1,1].map(s=>{
  const g=new THREE.Group();yastG.add(g);
  // 3 yumuşak yastık lobu üst üste/yan yana -> dev şişen etli yastık duvar
  cizili(S(1.85,32,24),yasM,[0,1.65,0],g,'.028').scale.set(1.05,1.18,1.25);
  cizili(S(1.45,26,20),yasM,[s*.4,3.4,-.3],g,'.025').scale.set(1.05,1.0,1.2);
  cizili(S(1.3,24,18),yasM,[s*.25,.45,.3],g,'.024').scale.set(1.0,.75,1.25);
  // üstünde kalın nabız gibi atan kırmızı-mor damarlar (duvarın iç yüzünde, -s yönünde)
  const damarG=new THREE.Group();g.add(damarG);
  const ic=-s; // iç yüze bakan taraf
  const egri1=new THREE.CatmullRomCurve3([
   V(ic*1.45,.2,1.5),V(ic*1.82,1.0,1.05),V(ic*1.92,1.85,.45),V(ic*1.75,2.7,-.2),V(ic*1.2,3.7,-.8)
  ]);
  const egri2=new THREE.CatmullRomCurve3([
   V(ic*1.55,.45,-1.2),V(ic*1.86,1.3,-.55),V(ic*1.9,2.1,.25),V(ic*1.65,2.85,1.05)
  ]);
  const egri3=new THREE.CatmullRomCurve3([
   V(ic*1.82,1.0,1.05),V(ic*1.95,1.45,.15),V(ic*1.86,1.3,-.55)
  ]);
  const egri4=new THREE.CatmullRomCurve3([
   V(ic*1.92,1.85,.45),V(ic*1.8,2.25,1.25),V(ic*1.4,2.55,1.65)
  ]);
  cizili(new THREE.TubeGeometry(egri1,28,.13,10,false),damarMat,[0,0,0],damarG,'.015');
  cizili(new THREE.TubeGeometry(egri2,24,.105,10,false),damarMat2,[0,0,0],damarG,'.014');
  cizili(new THREE.TubeGeometry(egri3,16,.075,8,false),damarMat,[0,0,0],damarG,'.012');
  cizili(new THREE.TubeGeometry(egri4,16,.08,8,false),damarMat2,[0,0,0],damarG,'.012');
  g.damarG=damarG;
  return g;
 });

 // ---------------- 5) NANE KARAKTERİ + NOTALAR (nane, alarm) ----------------
 const naneK=naneKur();MAG.add(naneK);
 const notalar=notaKur(MAG);

 // ---------------- 6) SOĞUK ALARMI DÜĞMESİ + DÖNEN MAVİ IŞIK + KAR TANELERİ (alarm) ----------------
 const alarmG=new THREE.Group();MAG.add(alarmG);
 // duvara monteli metalik çerçeve
 const panelM=parlak(0x1f2d52,.35,{metalness:.45,clearcoat:.5});
 const cerM=parlak(0x88d8ff,.28,{metalness:.55});
 cizili(new RoundedBoxGeometry(2.8,2.8,.45,4,.22),panelM,[0,2.25,-2.3],alarmG,'.026');
 cizili(new THREE.TorusGeometry(1.08,.14,16,44),cerM,[0,2.25,-2.02],alarmG,'.02');
 // basılan dev mavi kar tanesi düğmesi
 const dugmeGrp=new THREE.Group();dugmeGrp.position.set(0,2.25,-1.95);alarmG.add(dugmeGrp);
 const dugmeM=parlak(0x1cb8ff,.22,{clearcoat:.9,emissive:0x0a66aa,emissiveIntensity:.45});
 cizili(new THREE.CylinderGeometry(.98,1.04,.46,40).rotateX(PI/2),dugmeM,[0,0,.18],dugmeGrp,'.022');
 const karYuzM=new THREE.MeshStandardMaterial({
  map:karDugmeTex(),roughness:.22,emissive:0x6ae8ff,emissiveMap:karDugmeTex(),emissiveIntensity:.35
 });
 const karYuz=mesh(new THREE.CircleGeometry(.95,40),karYuzM,[0,0,.42],dugmeGrp);karYuz.castShadow=false;
 // tepede dönen mavi siren lambası
 const sirenG=new THREE.Group();sirenG.position.set(0,4.0,-2.1);alarmG.add(sirenG);
 cizili(new THREE.CylinderGeometry(.38,.44,.28,24),panelM,[0,-.18,0],sirenG,'.016');
 const sirenCamM=new THREE.MeshPhysicalMaterial({
  color:0x38d8ff,roughness:.12,clearcoat:1,emissive:0x10a8ff,emissiveIntensity:.4,transparent:true,opacity:.88
 });
 cizili(new THREE.CapsuleGeometry(.3,.26,12,24),sirenCamM,[0,.15,0],sirenG,'.016');
 // dönen ikiz ışık konileri
 const sirenDon=new THREE.Group();sirenDon.position.y=.18;sirenG.add(sirenDon);
 const sKonG=new THREE.ConeGeometry(1.7,7.5,20,1,true);sKonG.translate(0,-3.75,0);sKonG.rotateZ(PI/2);
 const sKonM=new THREE.MeshBasicMaterial({
  color:0x4ce8ff,transparent:true,opacity:.26,blending:THREE.AdditiveBlending,
  depthWrite:false,side:THREE.DoubleSide,fog:false
 });
 const sKon1=new THREE.Mesh(sKonG,sKonM);
 const sKon2=new THREE.Mesh(sKonG,sKonM);sKon2.rotation.y=PI;
 sirenDon.add(sKon1,sKon2);
 const sirenGl=glow(0x4ce8ff,2.4,sirenG);sirenGl.position.y=.2;

 // kar taneleri (InstancedMesh, 65 adet)
 const KAR_N=65;
 seed(91);
 const karData=[...Array(KAR_N)].map(()=>({
  x:(rnd()-.5)*9.5,y:rnd()*7.5,z:-2.2+rnd()*7.2,
  vy:1.6+rnd()*1.8,vx:(rnd()-.5)*.9,ph:rnd()*6.28,sc:.45+rnd()*.95,sp:(rnd()-.5)*4
 }));
 const karIM=new THREE.InstancedMesh(karG(),duzM(0xd8f8ff),KAR_N);
 karIM.frustumCulled=false;MAG.add(karIM);
 const DUMMY=new THREE.Object3D();

 // darbe parıltısı (düğmeye basınca)
 const patGl=glow(0x7af4ff,4.5,alarmG);patGl.position.set(0,2.25,-1.4);

 // === ORTAK SIFIRLAMA ===
 function reset(mod){
  DIS.visible=mod=='dis';
  MAG.visible=mod=='mag';
  jole.visible=false;
  yastG.visible=false;
  naneK.visible=false;
  notalar.forEach(n=>n.visible=false);
  alarmG.visible=false;
  karIM.visible=false;
  patGl.visible=false;
  q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
  q.kafa.scale.setScalar(1);q.govde.scale.setScalar(1);
  fen.visible=true;fen.kon.visible=true;fen.konM.opacity=.2;fen.gl.visible=true;
  fenerIsik.intensity=0;alarmIsik.intensity=0;
  s.background.copy(mod=='dis'?DIS_BG:PEMBE_BG);
  s.fog.color.copy(s.background);s.fog.near=11;s.fog.far=32;
  gun.color.set(0xfff0e6);gun.intensity=2.1;gun.position.set(2.5,6.5,7);gun.target.position.set(0,1.2,0);
  dolgu.color.set(0xffbfd0);dolgu.groundColor.set(0x6e1f3a);dolgu.intensity=.95;
  s.environmentIntensity=.55;
  yasM.emissiveIntensity=.15;damarMat.emissiveIntensity=.35;damarMat2.emissiveIntensity=.3;
 }

 // === 1) gir (23.45–24.85) ===
 // dev kırmızı burnun deliğine doğru Kürdan fenerle yürür, içeri dalar; kamera peşinden
 const gir=(t,k,ag,cam)=>{
  reset('dis');
  const kk=clamp(k);
  // yürüyüş (0..0.62) -> zıplayıp içeri dalış (0.62..1.0)
  const yur=ss(0,.68,kk),dal=ss(.58,1,kk);
  const zPos=lerp(3.1,-2.2,yur*.58+dal*.42);
  const hop=tepe(.56,.96,kk)*.95;
  const xPos=lerp(-.25,.02,yur)+sin(t*12)*.05*(1-dal);
  const adim=t*13;
  q.position.set(xPos,hop,zPos);
  q.rotation.set(dal*.35,PI-.12*(1-dal),sin(adim)*.06*(1-dal)); // deliğe (-Z) doğru yürür
  q.poz(t,{
   agiz:ag,gul:1,kasY:.35+.4*dal,dik:.12+.45*tepe(.58,.9,kk),
   bac:dal>.4?[-.9,.7]:q.yuru(adim,.95),
   sag:[.4*sin(adim)*(1-dal)-1.1*dal,.28+.3*dal,-.4],
   sol:[-1.35-.25*dal,.15,-.35], // feneri ileri (-Z) tutar
   kafa:[-.18+.12*dal,.1*sin(t*5),0],
   egil:.14+.22*dal,
   esne:.14*tepe(.58,.88,kk)-.1*tepe(.5,.62,kk)
  });
  fen.konM.opacity=.26;
  fenerIsik.intensity=2.8;fenerIsik.position.set(xPos+.35,1.25+hop,zPos-1.2);
  gun.position.set(3.5,8,8);gun.intensity=2.2;
  dolgu.color.set(0xffb8b8);dolgu.groundColor.set(0x221b40);dolgu.intensity=.9;
  // kamera Kürdan'ın hafif arkasından/yanından başlar, deliğe doğru peşinden kayar
  const cX=lerp(1.55,.22,ss(0,1,kk));
  const cY=lerp(2.55,1.95,kk);
  const cZ=lerp(8.2,1.6,eo(0,1,kk)*.65+kk*.35);
  const hY=lerp(2.1,1.75,kk);
  const hZ=lerp(-.6,-3.8,kk);
  kadra(cam,V(cX,cY,cZ),V(-.2*(1-kk),hY,hZ),lerp(40,46,kk),.44,0,.015*sin(t*3));
 };

 // === 2) sumuk (24.85–26.85) ===
 // pembe mağarada yolun kenarında sevimli gözlü yeşil jöle; Kürdan feneri tutar, jöle masum omuz silker/başını sallar (26.2 "değilmiş")
 const sumuk=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  const tut=eo(24.85,25.25,t); // feneri jöleye doğrultma
  const silk=ss(25.92,26.22,t)+.15*sonen(t-26.2,16,6); // 26.2 "değilmiş"te omuz silkme
  const salla=sin((t-25.85)*13)*ss(25.82,25.98,t)*(1-ss(26.68,26.85,t));
  const yum=ss(26.25,26.55,t); // Kürdan "değilmiş" deyince ifadesi yumuşar

  // Kürdan solda, jöleye doğru dönük
  q.position.set(-1.18,0,.55);
  q.rotation.set(0,1.08,0);
  q.poz(t,{
   agiz:ag,gul:lerp(.25,.6,yum),
   kas:lerp(.65,-.15,yum)*tut,kasY:lerp(.15,.45,yum),tek:.75*(1-yum)*tut,
   kapak:.22*(1-yum)*tut,
   bak:[.45,.0],
   dik:.1+.15*tepe(24.9,25.3,t),
   sag:[-.35,.32,-.45],
   sol:[lerp(-.75,-1.42,tut)+.04*sin(t*5),.12,-.22], // feneri jöleye tutar
   kafa:[-.06,.15,.08*sin(t*4)-.08*yum],
   egil:.14*(1-yum*.6),
   esne:-.06*tepe(24.85,25.1,t)+.05*sonen(t-25.1,16,6)
  });

  // Yeşil jöle sağda, yolun kenarında
  jole.visible=true;
  jole.position.set(1.08,0,.45);
  jole.rotation.y=-.65;
  jole.scale.setScalar(1.18);
  jole.poz(t,{
   esne:.1*tepe(25.0,25.22,t)-.08*sonen(t-25.22,16,5)+.09*tepe(25.95,26.2,t),
   salla:salla,
   silk:clamp(silk),
   bak:[-.55,.18],
   kas:-.55-.3*clamp(silk),
   o:silk>.4?0:1
  });

  // Fener ışığı jöleyi aydınlatır
  fen.konM.opacity=.26*tut;
  fenerIsik.intensity=4.2*tut;
  fenerIsik.position.set(.85,.95,1.1);
  gun.intensity=1.85;gun.position.set(1.5,5.5,6.5);
  dolgu.intensity=.85;

  const z=lerp(7.1,6.5,ss(0,1,kk));
  kadra(cam,V(.05,1.65,z),V(.02,1.02,.5),34,.42,0,.008*sin(t*2.4));
 };

 // === 3) damar (26.85–28.15) ===
 // fener yana döner, iki yandaki dev pembe yastık duvarlar şişip kabararak (damarlar nabız gibi atar) yolu kapatır, Kürdan arada sıkışır, yanakları ezilir
 const damar=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  const bakYan=ss(26.85,27.08,t);
  const sis=eo(27.0,27.58,t); // duvarlar şişip yolu kapatır
  const sikis=ss(27.32,27.68,t); // Kürdan sıkışır!
  const nabiz=Math.pow(.5+.5*sin(t*14),2); // güçlü nabız atışı

  // Dev şişen yastık duvarlar
  yastG.visible=true;
  yastiklar.forEach((y,i)=>{
   const s=i?1:-1;
   // başlangıçta kenarda (x=±3.9), şişince merkeze yaklaşır (x=±1.98)
   const x=s*lerp(3.85,1.98,sis);
   const scX=lerp(.62,1.14,sis)+.055*nabiz*sis;
   const scY=lerp(.82,1.12,sis)+.035*nabiz*sis;
   const scZ=lerp(.85,1.15,sis)+.04*nabiz*sis;
   y.position.set(x,0,.2);
   y.scale.set(scX,scY,scZ);
   y.damarG.scale.setScalar(1+.045*nabiz);
  });
  yasM.emissiveIntensity=.15+.25*sis+.18*nabiz*sis;
  damarMat.emissiveIntensity=.35+.55*nabiz;
  damarMat2.emissiveIntensity=.3+.45*nabiz;

  // Kürdan ortada sıkışır, yanakları/kafası ezilir!
  q.position.set(0,sikis*.12,.35);
  q.rotation.set(0,lerp(.35,0,sikis),sin(t*22)*.03*sikis);
  q.poz(t,{
   agiz:Math.max(ag,.72*sikis),
   gul:-1,
   kas:-.7*sikis,kasY:.3+.7*sikis,
   dik:.2+.8*sikis,
   bak:[lerp(.85,0,sikis)+.12*sin(t*19)*sikis,.15*sikis],
   sag:[-.6-.5*sikis,lerp(.5,.05,sikis),-.9*sikis],
   sol:[lerp(-1.35,-.9,sikis),lerp(.55,.06,sikis),-.85*sikis],
   kafa:[.08*sikis,lerp(.32,0,sikis),.06*sin(t*17)*sikis],
   esne:.18*sikis+.04*nabiz*sikis,
   gozlukY:.35*sikis
  });
  // sıkışınca gövde ve kafa yatayda daralıp dikeyde uzar (ezilmiş yanaklar!)
  q.scale.set(lerp(1,.66,sikis),lerp(1,1.16,sikis),lerp(1,1.12,sikis));
  q.kafa.scale.set(lerp(1,.78,sikis),lerp(1,1.12,sikis),lerp(1,1.14,sikis));

  fen.konM.opacity=.22*(1-sikis*.5);
  fenerIsik.intensity=2.4;fenerIsik.position.set(lerp(1.4,0,sikis),1.2,1.6);
  gun.intensity=2.05;gun.position.set(1.5,5.5,7.5);
  // hafif nabız kamera sarsıntısı
  const sars=.035*nabiz*sikis;
  kadra(cam,V(0,1.65+sars,lerp(7.6,6.1,eo(0,1,kk))),V(0,1.25,.3),36,.42,0,.02*sin(t*14)*sikis);
 };

 // === 4) nane (28.15–30.3) ===
 // gözlüklü havalı yeşil nane yaprağı karakteri ıslık çalarak şişmiş duvarların önünden geçer, duvarlara dokunmaz bile; duvarlar hiç değişmez. Kürdan sıkıştığı yerden bakakalır.
 const nane=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  const nabiz=Math.pow(.5+.5*sin(t*12),2);

  // Şişmiş duvarlar HİÇ DEĞİŞMEZ (hala tamamen şişmiş, nabız atıyor)
  yastG.visible=true;
  yastiklar.forEach((y,i)=>{
   const s=i?1:-1;
   y.position.set(s*2.02,0,-.45);
   y.scale.set(1.14+.045*nabiz,1.12+.03*nabiz,1.14+.03*nabiz);
   y.damarG.scale.setScalar(1+.04*nabiz);
  });
  yasM.emissiveIntensity=.38+.14*nabiz;
  damarMat.emissiveIntensity=.4+.45*nabiz;
  damarMat2.emissiveIntensity=.35+.38*nabiz;

  // Havalı nane yaprağı ön planda (z=+1.65, duvarlara hiç dokunmadan!) soldan sağa ıslık çalarak yürür
  const nx=lerp(-2.35,2.35,kk);
  const yurF=t*9.5;
  naneK.visible=true;
  naneK.position.set(nx,.08*Math.abs(sin(yurF)),1.55);
  naneK.rotation.set(0,.58,sin(yurF)*.07); // hafif öne-sağa dönük havalı yürüyüş
  naneK.scale.setScalar(.96);
  naneK.poz(t,{
   y:.04*Math.abs(sin(yurF)),
   esne:.05*sin(yurF*2),
   don:[.04*sin(yurF),.15*sin(yurF*.5),.06*cos(yurF)],
   // havalı kollar: bir el başta/ensede ya da rahat sallanıyor
   sag:[-.65+.55*sin(yurF),.42,-.65],
   sol:[-.65-.55*sin(yurF),.42,-.65],
   bac:[.62*sin(yurF),-.62*sin(yurF)],
   diz:[Math.max(0,.6*cos(yurF)),Math.max(0,-.6*cos(yurF))],
   islik:1,tek:.65,kasY:.3
  });

  // Islık notaları nane karakterinin ağzından yukarı süzülür
  notalar.forEach((nt,i)=>{
   nt.visible=true;
   const u=((t*1.25+i*.33)%1);
   nt.position.set(nx+.35+u*.55+.14*sin(t*7+i*2),1.25+u*1.15,1.85);
   nt.rotation.z=.15*sin(t*6+i);
   const sc=sin(PI*u)*.82;
   nt.scale.setScalar(Math.max(.001,sc));
  });

  // Kürdan arka planda iki şişmiş duvarın arasında sıkışık, ağzı açık bakakalır, gözleri naneyi izler!
  const bakX=clamp(nx/2.2,-1,1);
  q.position.set(0,.12,-.3);
  q.rotation.set(0,0,0);
  q.poz(t,{
   agiz:Math.max(ag,.55),
   gul:-1,
   kas:-.45,kasY:.75,
   dik:.45,
   bak:[bakX,-.12],
   sag:[-.85,.08,-.8],
   sol:[-.85,.08,-.8],
   kafa:[.05,bakX*.22,0],
   esne:.16,
   gozlukY:.25
  });
  q.scale.set(.68,1.15,1.1);
  q.kafa.scale.set(.8,1.1,1.12);
  fen.kon.visible=false;fen.gl.visible=false;

  // Nane etrafında canlı yeşil-turkuaz ışık
  fenerIsik.color.set(0x38ffc2);
  fenerIsik.intensity=3.4;
  fenerIsik.position.set(nx,1.25,2.4);
  gun.intensity=2.1;gun.position.set(2,6,8);

  kadra(cam,V(lerp(-.25,.25,kk),1.82,8.4),V(0,1.25,.3),35,.43,0,.006*sin(t*2));
 };

 // === 5) alarm (30.3–32.45) ===
 // nane yaprağı duvardaki dev mavi düğmeye (üzerinde kar tanesi) zıplayıp basar (31.7 "basmış"); mavi ışıklar döner, kar taneleri yağar, oda buz mavisi olur
 const alarm=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  alarmG.visible=true;
  fenerIsik.color.set(0xfff2a8);

  // Zamanlama:
  // 30.30-31.05: nane yaprağı düğmeye yaklaşır, çömelip zıplamaya hazırlanır
  // 31.05-31.70: havaya zıplayıp 31.70'te ("basmış") dev mavi düğmeye basar!
  // 31.70-32.45: düğme içeri göçer, alarm çalışır, mavi ışıklar döner, kar yağar, oda buz mavisi olur!
  const yak=ss(30.3,31.05,t);
  const com=tepe(30.92,31.26,t); // hazırlık çömelmesi
  const zip=ss(31.2,31.68,t); // zıplama yükselmesi + düğmeye iniş
  const bas=ss(31.64,31.74,t); // 31.7'de BASMA AN!
  const xBas=t-31.7;
  const buz=eo(31.68,32.15,t); // odanın buz mavisine dönmesi

  // Düğmenin içeri göçmesi (31.7'de)
  const dugmeZ=-1.95-.24*bas+.04*sonen(xBas,22,6);
  dugmeGrp.position.z=dugmeZ;
  dugmeM.emissiveIntensity=.45+1.4*buz+.35*sin(t*18)*buz;
  karYuzM.emissiveIntensity=.35+1.1*buz;

  // Dönen mavi siren lambası
  sirenDon.visible=bas>.1;
  sirenDon.rotation.y=(t-31.7)*7.5;
  sKonM.opacity=.32*buz;
  sirenCamM.emissiveIntensity=.4+2.2*buz;
  sirenGl.scale.setScalar(lerp(.8,3.2,buz)*(1+.15*sin(t*24)));
  sirenGl.material.opacity=.25+.65*buz;

  // Basma anında parlak buz mavisi patlama parıltısı
  patGl.visible=xBas>-.05&&xBas<.55;
  patGl.scale.setScalar(2.0+5.5*eo(0,.45,xBas));
  patGl.material.opacity=Math.max(0,1-clamp(xBas/.5));

  // Nane yaprağı animasyonu
  naneK.visible=true;
  const inis=eo(31.74,32.22,t);
  let nx,ny,nz,ry,rz,esne,sag,sol,bac,diz;
  if(t<31.72){
   const u=clamp((t-31.2)/.5);
   nx=lerp(-1.95,0,yak*.75+zip*.25);
   ny=Math.max(0,4*1.35*u*(1-u)+1.1*u)-.18*com;
   nz=lerp(1.5,-1.15,yak*.45+zip*.55);
   ry=lerp(.9,PI-.25,yak*.3+zip*.7); // düğmeye döner
   rz=.12*sin(t*11)*(1-zip);
   esne=-.2*com+.22*tepe(31.2,31.55,t)-.22*tepe(31.6,31.75,t);
   sag=[-1.6*zip-.3,.45,-.35];
   sol=[-1.6*zip-.3,.45,-.35];
   bac=zip>.1?[-.85,.65]:[.5*sin(t*11),-.5*sin(t*11)];
   diz=zip>.1?[.7,.5]:[0,0];
  }else{
   // bastıktan sonra havalı şekilde geriye zıplayıp poz verir!
   nx=lerp(0,.95,inis);
   ny=Math.max(0,lerp(1.1,0,inis)+.95*sin(PI*inis));
   nz=lerp(-1.15,.95,inis);
   ry=lerp(PI-.25,-.25,inis); // kameraya havalı döner
   rz=0;
   esne=.15*sonen(t-32.18,18,6)-.15*tepe(31.7,31.85,t);
   sag=[-1.45*inis-.4,.55,-.4];
   sol=[-.45,.35,-.5];
   bac=inis<.85?[-.7,.5]:[0,0];
   diz=inis<.85?[.5,.3]:[0,0];
  }
  naneK.position.set(nx,ny,nz);
  naneK.rotation.set(0,ry,rz);
  naneK.scale.setScalar(.95);
  naneK.poz(t,{esne,sag,sol,bac,diz,islik:t<31.7?1:0,tek:.8,kasY:.4});

  // Kürdan sol kenardan şaşkınlıkla izler, buz mavisi ışık vurunca titrer
  q.position.set(-2.05,0,.35);
  q.rotation.set(0,.78,0);
  q.poz(t,{
   agiz:Math.max(ag,.5*buz),
   gul:-1,
   kas:-.5*buz,kasY:.5+.5*buz,
   dik:.2+.7*buz,
   bak:[.7,.25],
   sag:[-.6-.5*buz,.35,-.6],
   sol:[-1.0,.25,-.5],
   kafa:[-.12,.15,.08*sin(t*32)*buz],
   esne:.05*sin(t*32)*buz
  });
  fen.konM.opacity=.18*(1-buz*.6);

  // Kar taneleri yağışı (31.7'den sonra)
  if(xBas>-.05){
   karIM.visible=true;
   const kt=Math.max(0,xBas);
   const op=ss(0,.18,kt);
   for(let i=0;i<KAR_N;i++){
    const d=karData[i];
    const y=((d.y-kt*d.vy)%7.5+7.5)%7.5-.3;
    const x=d.x+sin(t*2.4+d.ph)*.38+kt*d.vx*.4;
    DUMMY.position.set(x,y,d.z);
    DUMMY.rotation.set(t*d.sp*.5,t*d.sp,d.ph);
    DUMMY.scale.setScalar(d.sc*op);
    DUMMY.updateMatrix();
    karIM.setMatrixAt(i,DUMMY.matrix);
   }
   karIM.instanceMatrix.needsUpdate=true;
  }

  // Odanın pembe-mercandan buz mavisine dönüşü!
  s.background.copy(PEMBE_BG).lerp(BUZ_BG,buz);
  s.fog.color.copy(s.background);
  gun.color.set(0xfff0e6).lerp(new THREE.Color(0x9ceeff),buz);
  gun.intensity=lerp(2.05,1.8,buz);
  dolgu.color.set(0xffbfd0).lerp(new THREE.Color(0x52dcff),buz);
  dolgu.groundColor.set(0x6e1f3a).lerp(new THREE.Color(0x0c345e),buz);
  dolgu.intensity=lerp(.95,1.35,buz);
  alarmIsik.intensity=6.5*buz*(.8+.2*sin(t*20));
  alarmIsik.position.set(cos(sirenDon.rotation.y)*2.5,3.4,sin(sirenDon.rotation.y)*2.2);

  // Basma anında kamera sarsıntısı + hafif geriye açılma
  const sars=sonen(xBas,42,9)*.08;
  kadra(cam,V(lerp(.25,-.15,kk),2.05+sars,lerp(6.8,7.6,buz)),V(-.15,1.85,-1.2),38,.43,0,.025*sonen(xBas,34,8));
 };

 return{s,gir,sumuk,damar,nane,alarm};
}
