// BURUN İÇİ: gir, sumuk, damar, nane, alarm
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,glow} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
import {sapka,cizili,parlak,duzM,kadra,sonen,tepe} from './esya.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,LC=0x14173a;
const S=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b);

// Yumuşak mercan-pembe mağara dokusu (sevimli, tıbbi değil)
function magaraTex(){
 return tex(cv(512,512,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#ff9db4');gr.addColorStop(.5,'#f77d9a');gr.addColorStop(1,'#e66384');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  seed(31);
  for(let i=0;i<70;i++){
   const x=rnd()*w,y=rnd()*h,r=22+rnd()*58;
   const rg=g.createRadialGradient(x,y,2,x,y,r);
   rg.addColorStop(0,rnd()>.4?'rgba(255,205,218,.26)':'rgba(205,65,105,.18)');
   rg.addColorStop(1,'rgba(255,160,180,0)');
   g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
 }),true,[3,2]);
}

// Mercan-pembe yatay burun rafları (konkalar) için yüzeye gömülü ağaç dalı damar dokusu (renk + nabız emissive)
function konkaTexlar(){
 const W=1024,H=512;
 const cCol=document.createElement('canvas');cCol.width=W;cCol.height=H;
 const gC=cCol.getContext('2d');
 const cEm=document.createElement('canvas');cEm.width=W;cEm.height=H;
 const gE=cEm.getContext('2d');

 // Mercan-pembe doygun taban (parlak ama beyazlaşmaz)
 const gr=gC.createLinearGradient(0,H,0,0);
 gr.addColorStop(0,'#cf4168');gr.addColorStop(.45,'#e85c82');gr.addColorStop(.82,'#f27092');gr.addColorStop(1,'#f57d9d');
 gC.fillStyle=gr;gC.fillRect(0,0,W,H);
 gE.fillStyle='#000000';gE.fillRect(0,0,W,H);

 // Yumuşak doku benekleri (parlak marşmelov yüzeyi)
 seed(47);
 for(let i=0;i<55;i++){
  const x=rnd()*W,y=rnd()*H,r=18+rnd()*52;
  const rg=gC.createRadialGradient(x,y,2,x,y,r);
  rg.addColorStop(0,rnd()>.45?'rgba(255,195,212,.18)':'rgba(185,45,88,.14)');
  rg.addColorStop(1,'rgba(240,120,150,0)');
  gC.fillStyle=rg;gC.beginPath();gC.arc(x,y,r,0,7);gC.fill();
 }

 // Ağaç dalı gibi çatallanan İNCE kırmızı ve mavi-mor damar çizgileri (kök kalın, uçlar ince, yuvarlak uca kadar uzanan, yüzeye gömülü)
 function dalCiz(x,y,ang,len,w,depth,colMain,colEm){
  if(depth<=0||len<8||w<.7)return;
  const x2=x+Math.cos(ang)*len,y2=y+Math.sin(ang)*len;
  const mx=(x+x2)*.5+(rnd()-.5)*len*.26,my=(y+y2)*.5+(rnd()-.5)*len*.2;
  for(const [ctx,col,alp,blur] of [[gC,colMain,.82,0],[gC,colMain,.24,2.8],[gE,colEm,.92,1.2]]){
   ctx.save();
   ctx.strokeStyle=col;ctx.lineWidth=w+blur;ctx.lineCap='round';ctx.globalAlpha=alp;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,x2,y2);ctx.stroke();
   ctx.restore();
  }
  const nDal=depth>2?2:(rnd()>.28?2:1);
  for(let i=0;i<nDal;i++){
   const sap=(i===0?-1:1)*(.22+rnd()*.34)+(rnd()-.5)*.14;
   dalCiz(x2,y2,ang+sap,len*(.68+rnd()*.14),w*(.6+rnd()*.09),depth-1,colMain,colEm);
  }
 }

 // Kökten (y=H) yuvarlak uca (y=0) kadar uzanan 12 adet ince kırmızı ve mavi-mor damar ağacı
 seed(83);
 for(let i=0;i<12;i++){
  const x0=((i+.5)/12)*W+(rnd()-.5)*24;
  const mavi=i%2===1;
  const colM=mavi?'#3b259a':'#a80d34';
  const colE=mavi?'#7250ff':'#ff204e';
  dalCiz(x0,H+4,-PI/2+(rnd()-.5)*.16,148+rnd()*34,mavi?10.5:12.5,5,colM,colE);
 }

 const map=tex(cCol,true,[1,1]);
 const emMap=tex(cEm,true,[1,1]);
 return {map,emMap};
}

// Kar tanesi düğme yüzü dokusu (yazısız, keskin kar tanesi)
function karDugmeTex(){
 return tex(cv(512,512,(g,w,h)=>{
  const rg=g.createRadialGradient(256,220,25,256,256,250);
  rg.addColorStop(0,'#aef6ff');rg.addColorStop(.55,'#26c4f5');rg.addColorStop(1,'#0a72be');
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

// Havada uçuşan kar tanesi dokusu (saydam, keskin 6 kollu kar tanesi)
function karTanesiTex(){
 return tex(cv(128,128,(g)=>{
  g.clearRect(0,0,128,128);
  g.save();g.translate(64,64);
  const rg=g.createRadialGradient(0,0,4,0,0,58);
  rg.addColorStop(0,'rgba(220,250,255,.55)');rg.addColorStop(.5,'rgba(140,235,255,.15)');rg.addColorStop(1,'rgba(140,235,255,0)');
  g.fillStyle=rg;g.beginPath();g.arc(0,0,58,0,7);g.fill();
  g.strokeStyle='#ffffff';g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<6;i++){
   g.save();g.rotate(i*PI/3);
   g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(0,-48);g.stroke();
   g.lineWidth=5;
   for(const [y,l] of [[-24,14],[-38,11]]){
    g.beginPath();g.moveTo(-l,y-l*.72);g.lineTo(0,y);g.lineTo(l,y-l*.72);g.stroke();
   }
   g.restore();
  }
  g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,8,0,7);g.fill();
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
 // yumuşak ışık konisi (abartısız, yüzü beyazlatmaz)
 const konG=new THREE.ConeGeometry(.82,3.4,24,1,true);
 konG.translate(0,-1.7,0);konG.rotateX(-PI/2);
 const konM=new THREE.MeshBasicMaterial({
  color:0xfff2a8,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,
  depthWrite:false,side:THREE.DoubleSide,fog:false
 });
 const kon=new THREE.Mesh(konG,konM);kon.position.z=.4;kon.castShadow=false;kon.receiveShadow=false;
 g.add(kon);
 const gl=glow(0xfff4b0,.6,g);gl.position.z=.43;
 g.kon=kon;g.konM=konM;g.gl=gl;
 return g;
}

// Sevimli yeşil jöle ("sümük" karakteri) - tabanı y=0, +Z'ye bakar, boy ~1.15
function joleKur(){
 const r=new THREE.Group();
 const gv=r.gv=new THREE.Group();r.add(gv);
 // transmission yok -> 2x hızlı render, yine de parlak jöle görünümü
 const jM=parlak(0x62e24a,.14,{clearcoat:1,clearcoatRoughness:.08,emissive:0x175c14,emissiveIntensity:.16});
 // tabanı yumuşak yuvarlak, gövdesi damla biçimli jöle (alt çizgi halkası yapmaz)
 const pts=[];
 for(let i=0;i<=26;i++){
  const u=i/26;
  const y=u*1.12;
  let rad;
  if(u<.14)rad=Math.sqrt(Math.max(0,1-((.14-u)/.14)**2))*.56;
  else rad=Math.pow(Math.cos(((u-.14)/.86)*PI*.5),.72)*.56;
  pts.push(new THREE.Vector2(Math.max(.003,rad),y));
 }
 const bg=new THREE.LatheGeometry(pts,34);
 cizili(bg,jM,[0,0,0],gv,'.02');
 // jöle parlama benekleri
 const bM=duzM(0xe6ffd4,{transparent:true,opacity:.72});
 for(const p of [[-.2,.78,.28,.065],[-.11,.88,.22,.036],[.24,.66,.22,.042]]){
  const b=mesh(S(p[3],12,10),bM,[p[0],p[1],p[2]],gv);b.castShadow=false;
 }
 // büyük masum gözler
 const be=parlak(0xffffff,.15),lc=parlak(LC,.2);
 r.goz=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.175,.56,.44);g.rotation.y=s*.2;gv.add(g);
  const ak=cizili(S(.14,22,16),be,[0,0,0],g,'.014');ak.scale.set(1,1.15,.52);ak.castShadow=false;
  const pb=g.bebek=new THREE.Group();pb.position.z=.07;g.add(pb);
  mesh(S(.076,16,12),lc,[0,0,0],pb).scale.set(1,1.1,.4);
  mesh(S(.028,10,8),duzM(0xffffff),[.026,.032,.032],pb).castShadow=false;
  mesh(S(.013,8,8),duzM(0xffffff),[-.02,-.024,.03],pb).castShadow=false;
  const kp=new THREE.Mesh(new THREE.SphereGeometry(.148,18,12,0,6.2832,0,PI/2),parlak(0x56cf40,.25,{side:THREE.DoubleSide}));
  const kg=new THREE.Group();kg.scale.set(1,1.15,.58);g.add(kg);kg.add(kp);g.kapak=kp;
  return g;
 });
 // sevimli kaşlar
 r.kas=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.18,.75,.41);g.rotation.y=s*.2;gv.add(g);
  mesh(new THREE.CapsuleGeometry(.018,.11,4,8).rotateZ(PI/2),parlak(0x1b5420,.3),[0,0,0],g);
  return g;
 });
 // pembe yanaklar
 for(const s of [-1,1]){
  const yk=mesh(S(.072,12,10),parlak(0xff9eb5,.5),[s*.3,.41,.39],gv);
  yk.scale.set(1.1,.7,.4);yk.castShadow=false;
 }
 // ağız (masum küçük 'o' / gülümseme)
 const ag=r.ag=new THREE.Group();ag.position.set(0,.39,.545);gv.add(ag);
 const agO=mesh(S(.052,14,10),parlak(0x1e4a22,.4),[0,0,0],ag);agO.scale.set(1.1,.9,.4);
 const agG=mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.085,.02,0),V(0,-.045,.02),V(.085,.02,0)),12,.017,8),lc,[0,0,0],ag);
 // minik jöle kolları (omuz silkme için)
 r.kol=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.47,.42,.08);gv.add(g);
  cizili(new THREE.CapsuleGeometry(.072,.19,8,14),jM,[s*.09,-.06,.05],g,'.014').rotation.z=s*.5;
  return g;
 });
 r.poz=(t,p={})=>{
  const f={esne:0,salla:0,silk:0,bak:[0,0],kas:-.35,kapak:0,o:1,...p};
  const e=f.esne+.035*sin(t*4.2);
  gv.scale.set(1-e*.42,1+e,1-e*.42);
  gv.rotation.set(0,f.salla*.48,f.salla*.18);
  const kirp=Math.max(0,1-Math.abs(((t+.9)%2.7)-.08)/.08),kp=Math.max(f.kapak,kirp);
  r.goz.forEach(g=>{
   g.bebek.position.set(f.bak[0]*.05,f.bak[1]*.05,.07);
   g.kapak.rotation.x=lerp(-1.3,1.4,clamp(kp));g.kapak.visible=kp>.02;
  });
  r.kas.forEach((g,i)=>{const s=i?1:-1;g.rotation.z=s*f.kas*.6;g.position.y=.75+f.silk*.06});
  r.kol.forEach((g,i)=>{const s=i?1:-1;g.position.y=.42+f.silk*.22;g.rotation.z=s*(-.15+f.silk*1.35);g.rotation.x=-f.silk*.4});
  agO.visible=f.o>.5;agG.visible=f.o<=.5;
 };
 r.poz(0);
 return r;
}

// Havalı, gözlüklü, kollu bacaklı yeşil nane yaprağı karakteri - tabanı y=0, +Z'ye bakar, boy ~1.75
function naneKur(){
 const n=new THREE.Group();
 const gv=n.gv=new THREE.Group();gv.position.y=1.02;n.add(gv);
 const yapM=parlak(0x1ac86a,.32,{clearcoat:.72,emissive:0x064022,emissiveIntensity:.18});
 const damM=parlak(0x7effb8,.3,{emissive:0x169454,emissiveIntensity:.2});
 const uzM=parlak(0x129850,.45);
 const lc=parlak(LC,.2);
 const be=parlak(0xffffff,.35);
 // tırtıklı nane yaprağı gövdesi
 const sh=new THREE.Shape();
 sh.moveTo(0,-.56);
 const sagPts=[[.24,-.48],[.34,-.34],[.46,-.26],[.42,-.12],[.52,.04],[.44,.18],[.48,.34],[.32,.46],[.26,.58],[.12,.64],[0,.76]];
 for(const [x,y] of sagPts)sh.lineTo(x,y);
 for(let i=sagPts.length-2;i>=0;i--)sh.lineTo(-sagPts[i][0],sagPts[i][1]);
 sh.closePath();
 const yg=new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelSize:.085,bevelThickness:.085,bevelSegments:4,curveSegments:12});
 yg.translate(0,0,-.11);
 cizili(yg,yapM,[0,0,0],gv,'.022');
 // yaprak orta damarı + yan damarlar (ön ve arka)
 for(const z of [.185,-.185]){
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
 const gz=n.gozluk=new THREE.Group();gz.position.set(0,.2,.26);gv.add(gz);
 const camM=parlak(0x0c1028,.12,{clearcoat:1,metalness:.25});
 const cerM=parlak(0x18204a,.25);
 for(const s of [-1,1]){
  const lg=new THREE.Group();lg.position.set(s*.195,0,0);lg.rotation.y=s*.15;gz.add(lg);
  cizili(new RoundedBoxGeometry(.31,.21,.055,3,.055),cerM,[0,0,0],lg,'.01');
  mesh(new RoundedBoxGeometry(.27,.17,.062,3,.045),camM,[0,0,.005],lg).castShadow=false;
  const p1=mesh(new THREE.BoxGeometry(.035,.13,.01),duzM(0xffffff,{transparent:true,opacity:.85}),[-.05,.01,.04],lg);
  p1.rotation.z=-.35;p1.castShadow=false;
  const p2=mesh(new THREE.BoxGeometry(.016,.12,.01),duzM(0xffffff,{transparent:true,opacity:.65}),[.01,.01,.04],lg);
  p2.rotation.z=-.35;p2.castShadow=false;
 }
 mesh(new THREE.BoxGeometry(.12,.038,.04),cerM,[0,.04,0],gz);
 // kaşlar
 n.kas=[-1,1].map(s=>{
  const g=new THREE.Group();g.position.set(s*.19,.36,.24);gv.add(g);
  mesh(new THREE.CapsuleGeometry(.018,.12,4,8).rotateZ(PI/2),lc,[0,0,0],g);
  return g;
 });
 // ağız (ıslık 'o' veya havalı gülüş)
 const ag=new THREE.Group();ag.position.set(0,-.08,.25);gv.add(ag);
 const islik=mesh(new THREE.TorusGeometry(.045,.022,10,20),parlak(0x0c4a2a,.3),[0,0,.01],ag);
 mesh(S(.038,10,8),lc,[0,0,0],islik);
 const gulus=mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.11,.02,0),V(0,-.06,.02),V(.11,.04,0)),14,.019,8),lc,[0,0,0],ag);
 // kollar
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
 // bacaklar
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
 const aura=glow(0x4effc8,2.0,gv);aura.position.z=-.14;aura.material.opacity=.26;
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

// Yatay tombul marşmelov / balon sosis biçimli burun rafı (konka) geometrisi
// Y ekseni boyunca 0 (duvar kökü) -> L (yuvarlak uç); sonra ±PI/2 döndürülüp yatay konur
function konkaGeo(L=2.6,R=.52){
 const pts=[];
 const N=28;
 for(let i=0;i<=N;i++){
  const u=i/N;
  const y=u*L;
  let r;
  if(u<.74){
   r=R*(.94+.09*sin((u/.74)*PI));
  }else{
   const t=(u-.74)/.26;
   r=R*.94*Math.sqrt(Math.max(0,1-t*t));
  }
  pts.push(new THREE.Vector2(Math.max(.004,r),y));
 }
 return new THREE.LatheGeometry(pts,34);
}

export function burunici(env){
 const s=new THREE.Scene();
 s.environment=env;s.environmentIntensity=.55;
 const PEMBE_BG=new THREE.Color(0x9a2e4f),BUZ_BG=new THREE.Color(0x0c2d52),DIS_BG=new THREE.Color(0x161b3d);
 const MAG_PEMBE=new THREE.Color(0xff92ae),MAG_BUZ=new THREE.Color(0x6bd6ff);
 const ZEM_PEMBE=new THREE.Color(0xf27d9c),ZEM_BUZ=new THREE.Color(0x4cb8f0);
 const SUS_PEMBE=new THREE.Color(0xffa4bc),SUS_BUZ=new THREE.Color(0x88e2ff);
 const RIB_PEMBE=new THREE.Color(0xe86488),RIB_BUZ=new THREE.Color(0x3a9ee0);
 s.background=PEMBE_BG.clone();
 s.fog=new THREE.Fog(0x9a2e4f,12,34);

 // Işıklar (yalnız 1 gölgeli ışık)
 const gun=new THREE.DirectionalLight(0xfff0e6,2.1);
 gun.position.set(2.5,6.5,7);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);
 const sc=gun.shadow.camera;sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.near=1;sc.far=28;
 gun.shadow.normalBias=.018;gun.shadow.radius=4;
 s.add(gun,gun.target);
 const dolgu=new THREE.HemisphereLight(0xffc8d8,0x742140,.95);s.add(dolgu);
 const fenerIsik=new THREE.PointLight(0xfff2a8,0,12,1.5);s.add(fenerIsik);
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

 // ---------------- 1) DEV KÜRDAN'IN YÜZÜ + DEV KIRMIZI BURUN + İKİ KOYU DELİK (gir) ----------------
 const burunM=parlak(0xef3e42,.34,{clearcoat:.5,emissive:0x4a0810,emissiveIntensity:.14});
 const kremM=parlak(KR.krem,.72,{clearcoat:.08});
 const pembeYanakM=parlak(KR.pembe,.75,{clearcoat:.05});
 const lacM=parlak(KR.lacivert,.22,{clearcoat:.95});
 const gozAkM=parlak(0xffffff,.16,{clearcoat:.9});
 const disZem=mesh(new THREE.PlaneGeometry(36,28).rotateX(-PI/2),parlak(0xf3d1ad,.82,{clearcoat:.04}),[0,0,5.5],DIS);
 disZem.castShadow=false;

 const burunG=new THREE.Group();burunG.position.set(0,0,-.5);DIS.add(burunG);

 // Krem rengi dev yüz duvarı (iki burun deliği hizasında gerçek delikli, böylece kamera içeri dalarken hiç engel yok!)
 const yuzSh=new THREE.Shape();
 yuzSh.moveTo(-10,-1);yuzSh.lineTo(10,-1);yuzSh.lineTo(10,13);yuzSh.lineTo(-10,13);yuzSh.closePath();
 for(const dx of [-1.05,1.05]){
  const del=new THREE.Path();
  del.absellipse(dx,1.18,.82,.78,0,PI*2,true,0);
  yuzSh.holes.push(del);
 }
 const yuzMesh=mesh(new THREE.ShapeGeometry(yuzSh,36),kremM,[0,0,-.25],burunG);
 yuzMesh.castShadow=false;
 // Hafif pembe yanaklar (iki yanda yüz hissi verir)
 for(const sx of [-1,1]){
  const yk=mesh(S(1.45,20,14),pembeYanakM,[sx*3.65,2.45,-.35],burunG);
  yk.scale.set(1.1,.78,.22);yk.castShadow=false;
 }

 // Ekranın üstünde İKİ DEV LACİVERT GÖZLÜK CAMININ ALT YARISI (y=5.15)
 const gozlukG=new THREE.Group();gozlukG.position.set(0,5.15,.02);burunG.add(gozlukG);
 for(const sx of [-1,1]){
  const lg=new THREE.Group();lg.position.set(sx*1.76,0,0);lg.rotation.y=sx*.09;gozlukG.add(lg);
  // Göz akı
  const ak=mesh(S(1.48,32,22),gozAkM,[0,0,-.18],lg);ak.scale.set(1,1,.24);ak.castShadow=false;
  // Dev kalın lacivert gözlük çerçevesi
  const cer=mesh(new THREE.TorusGeometry(1.54,.22,16,52),lacM,[0,0,.08],lg);cer.castShadow=false;
  // Aşağı bakan göz bebekleri (sağda Kürdan'ın turuncu dişli gözü hissi)
  const bb=mesh(S(.54,20,16),sx>0?parlak(KR.turuncu,.38):lacM,[0,-.38,.22],lg);bb.scale.set(1,1,.25);bb.castShadow=false;
  if(sx>0){const p=mesh(S(.3,16,12),lacM,[0,-.38,.34],lg);p.scale.set(1,1,.22);p.castShadow=false}
  const par=mesh(S(.15,12,10),duzM(0xffffff),[.2,-.2,.4],lg);par.castShadow=false;
 }
 // Lacivert gözlük köprüsü
 mesh(new THREE.CapsuleGeometry(.17,.48,6,12).rotateZ(PI/2),lacM,[0,.08,.12],gozlukG).castShadow=false;

 // Ortada DEV KIRMIZI YUVARLAK BURUN (direksiz, tek parça tombul yuvarlak kırmızı burun!)
 const burunTop=cizili(S(1.48,36,28),burunM,[0,3.15,.12],burunG,'.034');
 burunTop.scale.set(1.2,.86,.76);
 // Burun üstü parlak yansıma
 const par1=mesh(S(.38,16,12),duzM(0xffd2d8,{transparent:true,opacity:.48}),[-.55,3.52,1.22],burunG);
 par1.scale.set(1.45,.6,.24);par1.rotation.z=-.32;par1.castShadow=false;

 // Altında İKİ KOYU YUVARLAK BURUN DELİĞİ (koyu bordo iç - fog:false, parlama yok!)
 const delikIcM=new THREE.MeshStandardMaterial({color:0x2b0410,roughness:.92,metalness:0,envMapIntensity:.08,side:THREE.BackSide,emissive:0x1a020a,emissiveIntensity:.55,fog:false});
 const delikCevM=parlak(0x7c152e,.55,{clearcoat:.22,fog:false});
 const dipM=duzM(0x4a0f26);
 for(const dx of [-1.05,1.05]){
  // Koyu bordo yumuşak delik kenarı
  const hr=mesh(new THREE.TorusGeometry(.84,.12,14,36),delikCevM,[dx,1.18,-.22],burunG);
  hr.scale.set(1,.95,.75);hr.castShadow=false;
  // Koyu bordo derin tünel (kamera sağ delikten içeri dalar)
  const tn=mesh(new THREE.CylinderGeometry(.84,.76,9.5,28,1,true).rotateX(PI/2),delikIcM,[dx,1.18,-4.95],burunG);
  tn.scale.set(1,.95,1);tn.castShadow=false;
  const dip=mesh(new THREE.CircleGeometry(.78,24),dipM,[dx,1.18,-9.68],burunG);
  dip.castShadow=false;
 }
 // 24.8'de pembe karanlığa yumuşak geçiş için ön perde (yalnız dalış sonunda devreye girer)
 const pembePerdeM=new THREE.MeshBasicMaterial({color:0x54122c,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false});
 const pembePerde=new THREE.Mesh(new THREE.PlaneGeometry(4,4),pembePerdeM);
 pembePerde.renderOrder=999;pembePerde.visible=false;DIS.add(pembePerde);

 // ---------------- 2) PEMBE-MERCAN MAĞARA (sumuk, damar, nane, alarm) ----------------
 const mTex=magaraTex();
 const magMat=parlak(MAG_PEMBE.clone(),.68,{map:mTex,clearcoat:.18,side:THREE.BackSide,emissive:0x320a1c,emissiveIntensity:.25});
 const zeminMat=parlak(ZEM_PEMBE.clone(),.72,{map:mTex,clearcoat:.12,emissive:0x280816,emissiveIntensity:.18});
 const susM=parlak(SUS_PEMBE.clone(),.52,{clearcoat:.28,emissive:0x260816,emissiveIntensity:.15});
 const ribM=parlak(RIB_PEMBE.clone(),.58,{clearcoat:.2,emissive:0x280818,emissiveIntensity:.2});
 // ana mağara tüneli
 const tunG=new THREE.CylinderGeometry(5.6,5.8,28,32,16,true);
 tunG.rotateX(PI/2);
 {
  const p=tunG.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const a=Math.atan2(y,x);
   const w=1+.08*sin(a*3+z*.35)+.05*cos(a*5-z*.28);
   let ny=y*w+3.1;
   if(ny<0)ny=0;
   p.setXYZ(i,x*w,ny,z);
  }
  tunG.computeVertexNormals();
 }
 const tun=mesh(tunG,magMat,[0,0,-2],MAG);tun.castShadow=false;
 const mZem=mesh(new THREE.PlaneGeometry(14,32).rotateX(-PI/2),zeminMat,[0,0,-2],MAG);
 mZem.castShadow=false;
 // mağara derinliği için yumuşak organik kemerler (kaburgalar)
 for(const z of [-10.5,-7.2,-4.0,-.8,2.6]){
  const rib=mesh(new THREE.TorusGeometry(5.15,.52,12,32,PI*1.12),ribM,[0,1.4,z],MAG);
  rib.rotation.z=-.06*PI;rib.scale.set(1.02,.96,1);rib.castShadow=false;
 }
 const arkaK=mesh(S(6.5,20,14),parlak(0xd95b80,.75,{side:THREE.BackSide,emissive:0x5e1834,emissiveIntensity:.5}),[0,3.2,-14.5],MAG);
 arkaK.castShadow=false;
 seed(19);
 for(let i=0;i<16;i++){
  const sx=i%2?1:-1,z=-11+i*1.25,y=.5+rnd()*4.4,r=.55+rnd()*.85;
  const k=mesh(S(r,14,10),susM,[sx*(4.5+rnd()*.8),y,z],MAG);
  k.scale.set(.75,1.1,.95);k.castShadow=false;
 }

 // ---------------- 3) JÖLE KARAKTERİ (sumuk) ----------------
 const jole=joleKur();MAG.add(jole);

 // ---------------- 4) ÜST ÜSTE ÜÇER YATAY BURUN RAFI / KONKALAR (damar, nane) ----------------
 // Her iki duvarda üst üste 3'er yatay, tombul, yuvarlak mercan-pembe raf (marşmelov/balon sosis gibi)
 // Kenarında ince lacivert çizgi YOK (yalnız yumuşak gölge); üstünde yüzeye gömülü ince dallanan kırmızı & mavi-mor damarlar!
 const yastG=new THREE.Group();MAG.add(yastG);
 const kTex=konkaTexlar();
 const konkaMat=parlak(0xffffff,.38,{
  map:kTex.map,
  emissive:0xffffff,
  emissiveMap:kTex.emMap,
  emissiveIntensity:.25,
  clearcoat:.52,
  clearcoatRoughness:.26
 });
 const kGeo=konkaGeo(2.6,.52);
 const RAF_DUZEN=[
  {y:.62,z:-.12,rSc:1.06,lSc:1.0},
  {y:1.66,z:.08,rSc:1.04,lSc:1.04},
  {y:2.70,z:-.18,rSc:.94,lSc:.96}
 ];
 const raflar=[];
 for(const s of [-1,1]){
  RAF_DUZEN.forEach((d,idx)=>{
   const g=new THREE.Group();yastG.add(g);
   const m=mesh(kGeo,konkaMat,[0,0,0],g);
   m.rotation.z=s*PI/2; // sol (-1) -> +X'e, sağ (+1) -> -X'e yatay uzanır!
   m.rotation.x=idx*.7+(s>0?1.1:0); // damar dokusu her rafta hafif farklı görünsün
   raflar.push({g,s,idx,y:d.y,z:d.z,rSc:d.rSc,lSc:d.lSc});
  });
 }

 // ---------------- 5) NANE KARAKTERİ + NOTALAR (nane, alarm) ----------------
 const naneK=naneKur();MAG.add(naneK);
 const notalar=notaKur(MAG);

 // ---------------- 6) SOĞUK ALARMI DÜĞMESİ + DÖNEN MAVİ IŞIK + KAR TANELERİ (alarm) ----------------
 const alarmG=new THREE.Group();MAG.add(alarmG);
 const panelM=parlak(0x1f2d52,.35,{metalness:.45,clearcoat:.5});
 const cerM=parlak(0x88d8ff,.28,{metalness:.55});
 cizili(new RoundedBoxGeometry(2.65,2.65,.44,4,.22),panelM,[0,2.0,-2.25],alarmG,'.025');
 cizili(new THREE.TorusGeometry(1.02,.13,16,44),cerM,[0,2.0,-1.98],alarmG,'.02');
 // Düğmenin içeri göçtüğü koyu yuvarlak yuva
 const yuvaM=parlak(0x0b1630,.6,{clearcoat:.1});
 mesh(new THREE.CylinderGeometry(.99,.99,.18,40).rotateX(PI/2),yuvaM,[0,2.0,-2.03],alarmG).castShadow=false;
 // basılan dev mavi kar tanesi düğmesi (basılmadan önce belirgin dışarı çıkık, basılınca içeri göçer)
 const dugmeGrp=new THREE.Group();dugmeGrp.position.set(0,2.0,-1.66);alarmG.add(dugmeGrp);
 const dugmeM=parlak(0x169ee6,.24,{clearcoat:.9,emissive:0x085594,emissiveIntensity:.42});
 cizili(new THREE.CylinderGeometry(.90,.95,.62,40).rotateX(PI/2),dugmeM,[0,0,.22],dugmeGrp,'.02');
 const karTexD=karDugmeTex();
 const karYuzM=new THREE.MeshStandardMaterial({
  map:karTexD,roughness:.22,emissive:0x6ae8ff,emissiveMap:karTexD,emissiveIntensity:.35
 });
 const karYuz=mesh(new THREE.CircleGeometry(.87,40),karYuzM,[0,0,.54],dugmeGrp);karYuz.castShadow=false;
 // tepede dönen mavi siren lambası
 const sirenG=new THREE.Group();sirenG.position.set(0,3.62,-2.06);alarmG.add(sirenG);
 cizili(new THREE.CylinderGeometry(.35,.41,.25,24),panelM,[0,-.16,0],sirenG,'.015');
 const sirenCamM=new THREE.MeshPhysicalMaterial({
  color:0x38d8ff,roughness:.12,clearcoat:1,emissive:0x10a8ff,emissiveIntensity:.4,transparent:true,opacity:.88
 });
 cizili(new THREE.CapsuleGeometry(.27,.24,12,24),sirenCamM,[0,.14,0],sirenG,'.015');
 // dönen ikiz ışık konileri
 const sirenDon=new THREE.Group();sirenDon.position.y=.16;sirenG.add(sirenDon);
 const sKonG=new THREE.ConeGeometry(1.75,8.0,20,1,true);sKonG.translate(0,-4.0,0);sKonG.rotateZ(PI/2);
 const sKonM=new THREE.MeshBasicMaterial({
  color:0x5ceeff,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,
  depthWrite:false,side:THREE.DoubleSide,fog:false
 });
 const sKon1=new THREE.Mesh(sKonG,sKonM);
 const sKon2=new THREE.Mesh(sKonG,sKonM);sKon2.rotation.y=PI;
 sirenDon.add(sKon1,sKon2);
 const sirenGl=glow(0x4ce8ff,2.4,sirenG);sirenGl.position.y=.18;

 // keskin kameraya bakan kar taneleri (56 adet Sprite)
 const KAR_N=56;
 seed(91);
 const karTT=karTanesiTex();
 const karData=[];
 const karGrp=new THREE.Group();MAG.add(karGrp);
 for(let i=0;i<KAR_N;i++){
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({
   map:karTT,color:0xe8fbff,transparent:true,opacity:.95,depthWrite:false,fog:false
  }));
  karGrp.add(sp);
  karData.push({
   sp,
   x:(rnd()-.5)*6.8,y:rnd()*6.5,z:-1.4+rnd()*6.4,
   vy:1.45+rnd()*1.55,vx:(rnd()-.5)*.75,ph:rnd()*6.28,sc:.26+rnd()*.38,rot:(rnd()-.5)*3.2
  });
 }

 // darbe parıltısı
 const patGl=glow(0x7af4ff,4.5,alarmG);patGl.position.set(0,2.0,-1.35);

 // === ORTAK SIFIRLAMA ===
 function reset(mod){
  DIS.visible=mod=='dis';
  MAG.visible=mod=='mag';
  jole.visible=false;
  yastG.visible=false;
  naneK.visible=false;
  notalar.forEach(n=>n.visible=false);
  alarmG.visible=false;
  karGrp.visible=false;
  patGl.visible=false;
  pembePerde.visible=false;pembePerdeM.opacity=0;
  q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
  q.kafa.scale.setScalar(1);q.govde.scale.setScalar(1);
  fen.visible=true;fen.kon.visible=true;fen.konM.opacity=.14;fen.gl.visible=true;
  fenerIsik.color.set(0xfff2a8);fenerIsik.intensity=0;alarmIsik.intensity=0;
  s.background.copy(mod=='dis'?DIS_BG:PEMBE_BG);
  s.fog.color.copy(s.background);s.fog.near=11;s.fog.far=32;
  magMat.color.copy(MAG_PEMBE);magMat.emissive.set(0x320a1c);magMat.emissiveIntensity=.25;
  zeminMat.color.copy(ZEM_PEMBE);zeminMat.emissive.set(0x280816);zeminMat.emissiveIntensity=.18;
  susM.color.copy(SUS_PEMBE);susM.emissive.set(0x260816);
  ribM.color.copy(RIB_PEMBE);ribM.emissive.set(0x280818);
  gun.color.set(0xfff0e6);gun.intensity=2.1;gun.position.set(2.5,6.5,7);gun.target.position.set(0,1.2,0);
  dolgu.color.set(0xffc8d8);dolgu.groundColor.set(0x742140);dolgu.intensity=.95;
  s.environmentIntensity=.55;
  konkaMat.emissiveIntensity=.22;
 }

 // === 1) gir (23.45–24.85) ===
 // DEV Kürdan'ın yüzü: üstte iki dev lacivert gözlük camının alt yarısı ve krem yüz, ortada dev kırmızı yuvarlak burun, altında iki koyu yuvarlak burun deliği.
 // Minik şapkalı Kürdan arkadan görünür, fenerini yakıp sağ deliğe koşar, zıplar, içeri girer (24.2 'girdim'), kamera delikten içeri dalar ve 24.8'de pembe karanlıkla biter.
 const gir=(t,k,ag,cam)=>{
  reset('dis');
  const kk=clamp(k);
  const kos=ss(23.45,24.02,t);
  const zip=ss(23.95,24.34,t);
  const dal=ss(24.02,24.80,t);
  const karan=ss(24.56,24.82,t);

  // Minik şapkalı Kürdan arkadan görünür, fenerini yakıp sağ deliğe (x=+1.05, y=1.18) koşar, zıplar, içeri girer (24.2 'girdim')
  q.scale.setScalar(.54);
  const xPos=lerp(.65,1.05,kos);
  const zPos=lerp(3.25,-.25,kos)-zip*2.6;
  const hop=tepe(23.92,24.34,t)*.82+ss(24.08,24.30,t)*.55;
  const adim=t*17;
  q.position.set(xPos,hop,zPos);
  q.rotation.set(zip*.36,PI-.14*(1-kos),sin(adim)*.06*(1-zip));
  q.visible=t<24.52;
  q.poz(t,{
   agiz:ag,gul:1,kasY:.3+.4*zip,dik:.12+.22*tepe(23.92,24.32,t),
   bac:zip>.25?[-.95,.75]:q.yuru(adim,1.0),
   sag:[.5*sin(adim)*(1-zip)-1.15*zip,.3+.28*zip,-.4],
   sol:[-1.35-.15*zip,.42,-.18],
   kafa:[-.12+.12*zip,.1*sin(t*5),0],
   egil:.15+.25*zip,
   esne:.14*tepe(23.94,24.26,t)-.1*tepe(23.86,23.98,t)
  });

  // Fener ışığı 23.45'te yanar ve sağ deliği aydınlatır
  const fenAc=ss(23.45,23.62,t);
  fen.konM.opacity=.28*fenAc*(1-karan);
  fenerIsik.intensity=2.4*fenAc*(1-karan);
  fenerIsik.position.set(xPos+.18,.72+hop,zPos-.85);

  s.background.set(0xfde6c4).lerp(new THREE.Color(0x54122c),karan);
  s.fog.color.copy(s.background);s.fog.near=10;s.fog.far=30;
  gun.position.set(3,8,9);gun.intensity=lerp(1.95,.5,karan);
  dolgu.color.set(0xfff0e0);dolgu.groundColor.set(0xd8a888);dolgu.intensity=lerp(.95,.3,karan);

  // Kamera: önce dev Kürdan yüzü (üstte iki dev gözlük alt yarısı, ortada dev kırmızı yuvarlak burun, altta iki koyu bordo delik + minik Kürdan),
  // sonra sağ deliğe (x=+1.05, y=1.18) temizce dalıp 24.8'de pembe karanlıkla biter!
  const cX=lerp(.05,1.05,eo(23.95,24.55,t));
  const cY=lerp(2.65,1.18,eo(23.95,24.52,t));
  const cZ=lerp(11.3,-3.2,eo(0,1,kk)*.28+dal*.72);
  const hX=lerp(0,1.05,ss(23.82,24.38,t));
  const hY=lerp(2.68,1.18,eo(23.92,24.48,t));
  const hZ=lerp(-.4,-9.5,dal);
  kadra(cam,V(cX,cY,cZ),V(hX,hY,hZ),lerp(42,50,dal),.47,0,.008*sin(t*3)*(1-dal));

  // 24.56–24.82 arası kameranın tam önüne yumuşak pembe karanlık perdesi iner
  if(karan>.01){
   pembePerde.visible=true;
   pembePerdeM.opacity=karan;
   pembePerde.position.copy(cam.position).add(V(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(.4));
   pembePerde.quaternion.copy(cam.quaternion);
  }
 };

 // === 2) sumuk (24.85–26.85) ===
 // pembe mağarada yolun kenarında küçük sevimli gözlü yeşil jöle; Kürdan feneri ona tutar, jöle masum omuz silker/başını sallar (26.2 "değilmiş")
 const sumuk=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  const tut=eo(24.85,25.25,t);
  const silk=ss(25.9,26.22,t)+.16*sonen(t-26.2,16,6);
  const salla=sin((t-25.85)*14)*ss(25.82,25.98,t)*(1-ss(26.68,26.85,t));
  const yum=ss(26.25,26.55,t);

  // Kürdan solda, jöleye doğru dönük (x 60-1000 px güvenli alan içinde)
  q.position.set(-1.02,0,.5);
  q.rotation.set(0,1.02,0);
  q.poz(t,{
   agiz:ag,gul:lerp(.25,.65,yum),
   kas:lerp(.65,-.15,yum)*tut,kasY:lerp(.15,.48,yum),tek:.75*(1-yum)*tut,
   kapak:.22*(1-yum)*tut,
   bak:[.42,0],
   dik:.1+.15*tepe(24.9,25.3,t),
   sag:[-.35,.32,-.45],
   sol:[lerp(-.75,-1.4,tut)+.04*sin(t*5),.12,-.2],
   kafa:[-.06,.14,.08*sin(t*4)-.08*yum],
   egil:.12*(1-yum*.55),
   esne:-.06*tepe(24.85,25.1,t)+.05*sonen(t-25.1,16,6)
  });

  // Yeşil jöle sağda, yolun kenarında
  jole.visible=true;
  jole.position.set(1.02,0,.45);
  jole.rotation.y=-.58;
  jole.scale.setScalar(1.16);
  jole.poz(t,{
   esne:.1*tepe(25.0,25.22,t)-.08*sonen(t-25.22,16,5)+.1*tepe(25.92,26.2,t),
   salla:salla,
   silk:clamp(silk),
   bak:[-.5,.16],
   kas:-.55-.35*clamp(silk),
   o:silk>.38?0:1
  });

  // Yumuşak fener ışığı (jöleyi beyazlatmadan aydınlatır)
  fen.konM.opacity=.14*tut;
  fenerIsik.intensity=1.75*tut;
  fenerIsik.position.set(.75,.95,1.2);
  gun.intensity=1.9;gun.position.set(1.5,5.5,6.8);
  dolgu.intensity=.9;

  const z=lerp(11.4,10.75,ss(0,1,kk));
  kadra(cam,V(-.06,1.62,z),V(-.06,1.02,.48),36,.42,0,.007*sin(t*2.4));
 };

 // === 3) damar (26.85–28.15) ===
 // her iki duvarda üst üste 3'er yatay tombul mercan-pembe raf (balon sosis/marşmelov gibi) balon gibi şişip yolu daraltır,
 // üzerindeki ince dallanan kırmızı ve mavi-mor damarlar nabız gibi atar, Kürdan arada yanaklarından sıkışır (en çok %25).
 const damar=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  const sis=eo(27.0,27.55,t);
  const sikis=ss(27.28,27.64,t);
  const nabiz=Math.pow(.5+.5*sin(t*14),2);

  // 6 yatay burun rafı (sol 3 + sağ 3) balon gibi şişip ortaya uzanır
  yastG.visible=true;
  for(const r of raflar){
   const faz=sin(t*14+r.idx*.35);
   const nb=Math.pow(.5+.5*faz,2);
   const scLen=r.lSc*(lerp(.72,1.16,sis)+.03*nb*sis);
   const scRad=r.rSc*(lerp(.72,1.05,sis)+.038*nb*sis);
   r.g.position.set(r.s*3.45,r.y,r.z);
   r.g.scale.set(scLen,scRad,scRad);
  }
  konkaMat.emissiveIntensity=.24+.72*nabiz*sis;

  // Kürdan ortada yanaklarından sıkışır (aşırı uzayıp incelme yok: en çok %25!)
  q.position.set(0,sikis*.08,.48);
  q.rotation.set(0,lerp(.42,0,sikis),sin(t*22)*.025*sikis);
  q.poz(t,{
   agiz:Math.max(ag,.74*sikis),
   gul:-1,
   kas:-.7*sikis,kasY:.35+.65*sikis,
   dik:.12+.22*sikis,
   bak:[lerp(.85,0,sikis)+.12*sin(t*19)*sikis,.12*sikis],
   sag:[-.65-.5*sikis,lerp(.45,.06,sikis),-.82*sikis],
   sol:[lerp(-1.32,-.82,sikis),lerp(.48,.06,sikis),-.78*sikis],
   kafa:[.05*sikis,lerp(.32,0,sikis),.045*sin(t*17)*sikis],
   esne:.05*sikis+.018*nabiz*sikis,
   gozlukY:.28*sikis
  });
  q.scale.set(lerp(1,.84,sikis),lerp(1,1.08,sikis),lerp(1,1.05,sikis));
  q.kafa.scale.set(lerp(1,.92,sikis),lerp(1,1.05,sikis),lerp(1,1.05,sikis));

  fen.konM.opacity=.18*(1-sikis*.55);
  fenerIsik.intensity=lerp(1.7,.7,sikis);fenerIsik.position.set(lerp(1.5,0,sikis),1.3,1.8);
  gun.intensity=1.75;gun.position.set(1.5,5.5,7.8);
  dolgu.intensity=.78;
  const sars=.03*nabiz*sikis;
  kadra(cam,V(0,1.72+sars,lerp(8.65,7.95,eo(0,1,kk))),V(0,1.38,.35),36,.425,0,.015*sin(t*14)*sikis);
 };

 // === 4) nane (28.15–30.3) ===
 // gözlüklü havalı yeşil nane yaprağı karakteri ıslık çalarak şişmiş rafların önünden geçer, raflara dokunmaz bile; raflar şişik ve SABİT kalır.
 const nane=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);

  // 6 yatay burun rafı ŞİŞİK VE SABİT kalır
  yastG.visible=true;
  for(const r of raflar){
   r.g.position.set(r.s*3.45,r.y,r.z-.55);
   r.g.scale.set(r.lSc*1.15,r.rSc*1.04,r.rSc*1.04);
  }
  konkaMat.emissiveIntensity=.34;

  // Havalı nane yaprağı ön planda (z=+1.75, raflara hiç dokunmadan!) soldan sağa ıslık çalarak yürür
  const nx=lerp(-1.42,1.42,kk);
  const yurF=t*9.5;
  naneK.visible=true;
  naneK.position.set(nx,.08*Math.abs(sin(yurF)),1.75);
  naneK.rotation.set(0,.26+.08*sin(yurF*.5),sin(yurF)*.07);
  naneK.scale.setScalar(.94);
  naneK.poz(t,{
   y:.04*Math.abs(sin(yurF)),
   esne:.05*sin(yurF*2),
   don:[.04*sin(yurF),.12*sin(yurF*.5),.06*cos(yurF)],
   sag:[-.6+.55*sin(yurF),.42,-.62],
   sol:[-.6-.55*sin(yurF),.42,-.62],
   bac:[.62*sin(yurF),-.62*sin(yurF)],
   diz:[Math.max(0,.6*cos(yurF)),Math.max(0,-.6*cos(yurF))],
   islik:1,tek:.65,kasY:.3
  });

  // Islık notaları
  notalar.forEach((nt,i)=>{
   nt.visible=true;
   const u=((t*1.25+i*.33)%1);
   nt.position.set(nx+.32+u*.52+.12*sin(t*7+i*2),1.28+u*1.12,2.0);
   nt.rotation.z=.15*sin(t*6+i);
   nt.scale.setScalar(Math.max(.001,sin(PI*u)*.82));
  });

  // Kürdan arka planda şişmiş rafların arasında sıkışık (en çok %25), gözleriyle naneyi izler!
  const bakX=clamp(nx/1.5,-1,1);
  q.position.set(0,.08,.05);
  q.rotation.set(0,0,0);
  q.poz(t,{
   agiz:Math.max(ag,.6),
   gul:-1,
   kas:-.45,kasY:.72,
   dik:.24,
   bak:[bakX,-.12],
   sag:[-.82,.08,-.78],
   sol:[-.82,.08,-.78],
   kafa:[.05,bakX*.25,0],
   esne:.05,
   gozlukY:.25
  });
  q.scale.set(.84,1.08,1.05);
  q.kafa.scale.set(.92,1.05,1.05);
  fen.kon.visible=false;fen.gl.visible=false;

  fenerIsik.color.set(0x28ffb8);
  fenerIsik.intensity=1.35;
  fenerIsik.position.set(nx,1.25,2.7);
  gun.intensity=1.78;gun.position.set(2,6,8.2);
  dolgu.intensity=.78;

  kadra(cam,V(lerp(-.2,.2,kk),1.82,8.8),V(0,1.35,.35),36,.43,0,.006*sin(t*2));
 };

 // === 5) alarm (30.3–32.45) ===
 // nane yaprağı zıplarken yüzü hep 3/4 kameraya dönük, gözlüğü görünür, düğmeye kalçasıyla/eliyle basar (31.7); düğme içeri göçer, mavi ışıklar döner, kar yağar.
 const alarm=(t,k,ag,cam)=>{
  reset('mag');
  const kk=clamp(k);
  alarmG.visible=true;

  const yak=ss(30.3,30.98,t);
  const com=tepe(30.88,31.22,t);
  const zip=ss(31.16,31.68,t);
  const bas=ss(31.63,31.74,t);
  const xBas=t-31.7;
  const buz=eo(31.68,32.12,t);

  // Düğmenin 31.7'de belirgin şekilde içeri göçmesi (-1.66 -> -2.12)
  dugmeGrp.position.z=-1.66-.46*bas+.05*sonen(xBas,22,6);
  dugmeM.emissiveIntensity=.45+1.35*buz+.35*sin(t*18)*buz;
  karYuzM.emissiveIntensity=.35+1.05*buz;

  // Dönen mavi siren lambası
  sirenDon.visible=bas>.08;
  sirenDon.rotation.y=(t-31.7)*7.5;
  sKonM.opacity=.34*buz;
  sirenCamM.emissiveIntensity=.4+2.2*buz;
  sirenGl.scale.setScalar(lerp(.85,3.2,buz)*(1+.15*sin(t*24)));
  sirenGl.material.opacity=.25+.65*buz;

  patGl.visible=xBas>-.05&&xBas<.55;
  patGl.scale.setScalar(2.0+5.2*eo(0,.45,xBas));
  patGl.material.opacity=Math.max(0,1-clamp(xBas/.5));

  // Nane yaprağı: yüzü ve gözlüğü HER KAREDE 3/4 kameraya dönük! Zıplayıp düğmeye KALÇASIYLA (hip-bump) basar!
  naneK.visible=true;
  const inis=eo(31.74,32.22,t);
  let nx,ny,nz,ry,rz,don,esne,sag,sol,bac,diz;
  if(t<31.72){
   const u=clamp((t-31.16)/.54);
   nx=lerp(.65,.18,yak*.55+zip*.45);
   ny=Math.max(0,4*1.15*u*(1-u)+1.12*u)-.18*com;
   nz=lerp(1.15,-1.18,yak*.42+zip*.58);
   // 3/4 kameraya dönük: ry = -0.32 -> -0.46 (gözlük ve yüz %100 görünür, asla yandan ince levha olmaz!)
   ry=lerp(-.28,-.46,zip);
   rz=.08*sin(t*11)*(1-zip)+.26*zip; // kalçayı düğmeye savurma açısı
   don=[.22*zip,-.08*zip,.14*zip]; // öne hafif eğilip kalçayı düğmeye bastırır
   esne=-.2*com+.18*tepe(31.16,31.54,t)-.2*tepe(31.6,31.75,t);
   sag=[-.95*zip-.35,.65+.35*zip,-.45]; // havalı açık kol
   sol=[-1.55*zip-.3,.55+.25*zip,-.4]; // yukarı kalkık kol
   bac=zip>.1?[-.75,-.55]:[.5*sin(t*11),-.5*sin(t*11)];
   diz=zip>.1?[.85,.75]:[0,0];
  }else{
   nx=lerp(.18,.98,inis);
   ny=Math.max(0,lerp(1.12,0,inis)+.85*sin(PI*inis));
   nz=lerp(-1.18,1.05,inis);
   ry=lerp(-.46,-.22,inis); // 3/4 kameraya havalı iniş ve gülüş
   rz=lerp(.26,0,inis);
   don=[lerp(.22,0,inis),0,0];
   esne=.15*sonen(t-32.18,18,6)-.15*tepe(31.7,31.85,t);
   sag=[-1.45*inis-.4,.55,-.4];
   sol=[-.45,.35,-.5];
   bac=inis<.85?[-.7,.5]:[0,0];
   diz=inis<.85?[.5,.3]:[0,0];
  }
  naneK.position.set(nx,ny,nz);
  naneK.rotation.set(0,ry,rz);
  naneK.scale.setScalar(.92);
  naneK.poz(t,{don,esne,sag,sol,bac,diz,islik:t<31.15?1:0,tek:.8,kasY:.4});

  // Kürdan sol tarafta güvenli alan içinde tam görünür, buz mavisi ışık vurunca şaşırıp titrer
  q.position.set(-1.16,0,.65);
  q.rotation.set(0,.72,0);
  q.poz(t,{
   agiz:Math.max(ag,.55*buz),
   gul:-1,
   kas:-.5*buz,kasY:.5+.5*buz,
   dik:.12+.24*buz,
   bak:[.65,.22],
   sag:[-.6-.5*buz,.35,-.6],
   sol:[-1.0,.25,-.5],
   kafa:[-.12,.14,.08*sin(t*32)*buz],
   esne:.05*sin(t*32)*buz
  });
  fen.konM.opacity=.12*(1-buz*.65);

  // Keskin kar taneleri yağışı (31.7'den sonra)
  if(xBas>-.05){
   karGrp.visible=true;
   const kt=Math.max(0,xBas);
   const op=ss(0,.16,kt);
   for(let i=0;i<KAR_N;i++){
    const d=karData[i];
    const y=((d.y-kt*d.vy)%6.5+6.5)%6.5-.2;
    const x=d.x+sin(t*2.4+d.ph)*.36+kt*d.vx*.4;
    d.sp.position.set(x,y,d.z);
    d.sp.scale.setScalar(d.sc*op);
    d.sp.material.rotation=t*d.rot+d.ph;
    d.sp.material.opacity=.92*op;
   }
  }

  // BÜTÜN ODA pembe-mercandan BUZ MAVİSİNE döner!
  s.background.copy(PEMBE_BG).lerp(BUZ_BG,buz);
  s.fog.color.copy(s.background);
  magMat.color.copy(MAG_PEMBE).lerp(MAG_BUZ,buz);
  magMat.emissive.set(0x320a1c).lerp(new THREE.Color(0x0c4c88),buz);
  magMat.emissiveIntensity=lerp(.25,.55,buz);
  zeminMat.color.copy(ZEM_PEMBE).lerp(ZEM_BUZ,buz);
  zeminMat.emissive.set(0x280816).lerp(new THREE.Color(0x0a3c74),buz);
  zeminMat.emissiveIntensity=lerp(.18,.42,buz);
  susM.color.copy(SUS_PEMBE).lerp(SUS_BUZ,buz);
  ribM.color.copy(RIB_PEMBE).lerp(RIB_BUZ,buz);

  gun.color.set(0xfff0e6).lerp(new THREE.Color(0x9ceeff),buz);
  gun.intensity=lerp(2.05,1.85,buz);
  dolgu.color.set(0xffc8d8).lerp(new THREE.Color(0x58e2ff),buz);
  dolgu.groundColor.set(0x742140).lerp(new THREE.Color(0x0b3668),buz);
  dolgu.intensity=lerp(.95,1.45,buz);
  alarmIsik.intensity=6.0*buz*(.8+.2*sin(t*20));
  alarmIsik.position.set(cos(sirenDon.rotation.y)*2.5,3.2,sin(sirenDon.rotation.y)*2.2);

  const sars=sonen(xBas,42,9)*.08;
  kadra(cam,V(lerp(.1,-.15,kk),2.05+sars,lerp(7.9,8.65,buz)),V(-.12,1.8,-1.1),38,.43,0,.022*sonen(xBas,34,8));
 };

 return{s,gir,sumuk,damar,nane,alarm};
}
