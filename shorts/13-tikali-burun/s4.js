// BEYİN ODASI: panel (serin hava), onay (yeşil kol + burun lamba), yakala (fenerle baskın), itiraf (sabıka fotoğrafı)
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
import {beyin,sapka,cizili,parlak,duzM,kadra,sonen,tepe} from './esya.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0),LC=0x14173a;
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const geri=(a,b,x,c=1.7)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const S=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b);

export function beyinoda(env){
 const s=new THREE.Scene();
 s.environment=env;
 s.environmentIntensity=.5;
 const BG_ODA=new THREE.Color(0x0c2238);
 const BG_KAR=new THREE.Color(0x050916);
 const BG_SAB=new THREE.Color(0x182542);
 s.background=BG_ODA.clone();
 s.fog=new THREE.Fog(0x0c2238,14,34);

 // === IŞIKLAR ===
 const amb=new THREE.HemisphereLight(0x88d8f0,0x101c34,.85);s.add(amb);
 const ana=new THREE.DirectionalLight(0xfff2dc,2.1);
 ana.position.set(2.8,6.5,7.5);
 ana.castShadow=true;ana.shadow.mapSize.set(2048,2048);
 const sc=ana.shadow.camera;sc.left=sc.bottom=-5.5;sc.right=sc.top=5.5;sc.near=1;sc.far=26;
 ana.shadow.normalBias=.018;ana.shadow.radius=3.5;
 s.add(ana,ana.target);

 const dolgu=new THREE.PointLight(0x3ad8e8,1.6,12,1.4);dolgu.position.set(-2.5,2.6,3.2);s.add(dolgu);
 const yesilL=new THREE.PointLight(0x4fd37a,0,10,1.3);yesilL.position.set(0,2.35,.95);s.add(yesilL);
 const karL=new THREE.PointLight(0x36e6ff,0,7,1.5);karL.position.set(.0,1.35,1.35);s.add(karL);
 const fenerL=new THREE.SpotLight(0xffda78,0,16,PI*.22,.75,1.2);fenerL.position.set(-1.1,1.35,2.2);s.add(fenerL,fenerL.target);
 const yuzL=new THREE.PointLight(0xffefd6,0,5.2,1.5);yuzL.position.set(-.85,2.05,2.85);s.add(yuzL);
 const flasL=new THREE.PointLight(0xffffff,0,20,1.0);flasL.position.set(0,2.4,5.5);s.add(flasL);

 // === GRUPLAR ===
 const ODA=new THREE.Group(),SAB=new THREE.Group();
 s.add(ODA,SAB);

 // === KARAKTERLER ===
 const b=beyin();s.add(b);
 const q=kurdan();s.add(q);
 const hSapka=sapka();q.kafa.add(hSapka);
 q.uc.children[0].children[0].visible=false;

 // Kürdan kol IK + sevimli patiler (ornek_s3 üslubu)
 const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;
 const SIL=new THREE.CylinderGeometry(.072,.072,1,16,1,true);
 for(const g of q.kollar){
  for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}
  cizili(S(.073,16,12),kurk,[0,0,0],g,'.016');
  cizili(S(.073,16,12),kurk,[0,0,0],g.dirsek,'.016');
 }
 q.kollar.forEach(g=>{
  for(const[x,y]of[[-.068,.072],[0,.098],[.068,.072]])cizili(S(.044,14,10),krem,[x,y,.012],g.el,'.009');
  const ped=mesh(S(.052,14,10),std(KR.pembe,.7),[0,-.018,.09],g.el);ped.scale.set(1.1,.9,.45);
 });
 const kol=(i,E,H,Q)=>{
  const g=q.kollar[i],d=g.dirsek,a=V(...E).sub(g.position),b_=V(...H).sub(V(...E)),la=a.length(),lb=b_.length();
  g.quaternion.setFromUnitVectors(NY,a.normalize());
  d.quaternion.setFromUnitVectors(NY,b_.normalize().applyQuaternion(g.quaternion.clone().invert()));
  g.children[0].scale.y=la;g.children[0].position.y=-la/2;d.position.y=-la;
  d.children[0].scale.y=lb;d.children[0].position.y=-lb/2;g.el.position.y=-lb;
  g.el.quaternion.copy(g.quaternion).multiply(d.quaternion).invert().multiply(Q||eu(0,0,0));
 };
 const kur=(t,p)=>{
  q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);
  q.kollar.forEach(g=>g.el.scale.setScalar(1));
  q.poz(t,p);
 };

 // =====================================================
 // 1) KONTROL ODASI (ODA): panel, onay, yakala
 // =====================================================
 // Zemin: turkuaz-lacivert karo
 const zemT=tex(cv(512,512,g=>{
  g.fillStyle='#10243a';g.fillRect(0,0,512,512);
  g.strokeStyle='#1c4263';g.lineWidth=6;
  for(let i=0;i<=512;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke()}
  g.fillStyle='#173452';for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)g.fillRect(x*128+4,y*128+4,120,120);
 }),true,[6,6]);
 const zemin=mesh(new THREE.PlaneGeometry(24,24).rotateX(-PI/2),std(0xffffff,.72,.15,{map:zemT}),[0,0,0],ODA);
 zemin.castShadow=false;

 // Arka duvar: kontrol odası panelleri
 const duvT=tex(cv(1024,512,g=>{
  const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#0e2842');gr.addColorStop(.55,'#153d5c');gr.addColorStop(1,'#0d243b');
  g.fillStyle=gr;g.fillRect(0,0,1024,512);
  g.strokeStyle='#0a1b2e';g.lineWidth=5;
  for(let x=0;x<1024;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke()}
  g.strokeStyle='#246488';g.lineWidth=4;
  g.beginPath();g.moveTo(0,380);g.lineTo(1024,380);g.stroke();
  // alt süpürgelik şeridi
  g.fillStyle='#0c1f36';g.fillRect(0,435,1024,77);
  g.fillStyle='#24c8d4';g.fillRect(0,430,1024,6);
 }),true,[2,1]);
 const arkaDuv=mesh(new THREE.PlaneGeometry(20,10),std(0xffffff,.78,.15,{map:duvT}),[0,4.8,-2.4],ODA);
 arkaDuv.castShadow=false;
 // yan duvarlar (köşe derinliği)
 const yanM=std(0x11314d,.8,.15);
 mesh(new THREE.PlaneGeometry(12,10).rotateY(PI/2),yanM,[-4.8,4.8,2.2],ODA).castShadow=false;
 mesh(new THREE.PlaneGeometry(12,10).rotateY(-PI/2),yanM,[4.8,4.8,2.2],ODA).castShadow=false;

 // Duvar boruları / turkuaz kablo şeritleri
 const boruM=parlak(0x1b5272,.4,{metalness:.25});
 for(const x of[-2.5,2.5]){
  cizili(new THREE.CylinderGeometry(.09,.09,8,16),boruM,[x,3.5,-2.28],ODA,'.016');
  for(const y of[1.2,2.8,4.4])cizili(new THREE.TorusGeometry(.11,.028,10,20).rotateX(PI/2),parlak(0x27d3dc,.35),[x,y,-2.28],ODA,'.01');
 }

 // --- ARKA DEV EKRAN (serin rüzgâr okları + kar tanesi, yazısız) ---
 const ekG=new THREE.Group();ekG.position.set(0,2.55,-2.22);ODA.add(ekG);
 cizili(new RoundedBoxGeometry(3.4,1.65,.18,4,.08),parlak(0x163854,.4,{metalness:.2}),[0,0,0],ekG,'.022');
 const ekC=document.createElement('canvas');ekC.width=640;ekC.height=300;
 const ekCtx=ekC.getContext('2d'),ekTex=new THREE.CanvasTexture(ekC);ekTex.colorSpace=THREE.SRGBColorSpace;
 const ekMat=new THREE.MeshBasicMaterial({map:ekTex,toneMapped:false});
 const ekYuz=new THREE.Mesh(new THREE.PlaneGeometry(3.12,1.38),ekMat);ekYuz.position.z=.098;ekG.add(ekYuz);
 const cizKar=(g,cx,cy,R,col,lw)=>{
  g.save();g.translate(cx,cy);g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';
  for(let i=0;i<6;i++){
   const a=i*PI/3;g.save();g.rotate(a);
   g.beginPath();g.moveTo(0,0);g.lineTo(0,-R);g.stroke();
   for(const d of[.48,.75]){
    g.beginPath();g.moveTo(0,-R*d);g.lineTo(-R*.22,-R*(d+.18));g.moveTo(0,-R*d);g.lineTo(R*.22,-R*(d+.18));g.stroke();
   }
   g.restore();
  }
  g.restore();
 };
 const ekranCiz=(mod,t,guc=1)=>{
  const g=ekCtx,W=640,H=300;
  if(mod=='karanlik'){
   g.fillStyle='#06101c';g.fillRect(0,0,W,H);
   g.strokeStyle='rgba(38,140,180,.15)';g.lineWidth=2;
   for(let x=40;x<W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
   ekTex.needsUpdate=true;return;
  }
  const bg=g.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,mod=='yesil'?'#0b3626':'#092840');
  bg.addColorStop(1,mod=='yesil'?'#12543a':'#0f3e60');
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  // ızgara
  g.strokeStyle=mod=='yesil'?'rgba(79,211,122,.16)':'rgba(56,232,255,.16)';g.lineWidth=2;
  for(let x=0;x<W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
  for(let y=0;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  if(mod=='serin'){
   // akan serin rüzgâr dalgaları + oklar (yazı yok!)
   for(let r=0;r<3;r++){
    const yy=72+r*78,spd=210+r*30,off=((t*spd+r*190)%(W+220))-110;
    g.strokeStyle=r==1?'#7ef4ff':'#36e6ff';g.lineWidth=r==1?12:9;g.lineCap='round';
    for(const shift of[0,W+220,-(W+220)]){
     const x0=off+shift;if(x0<-260||x0>W+120)continue;
     g.beginPath();
     for(let i=0;i<=18;i++){
      const u=i/18,px=x0-170*(1-u),py=yy+Math.sin(u*PI*2+t*8+r)*14;
      i?g.lineTo(px,py):g.moveTo(px,py);
     }
     g.stroke();
     // ok ucu
     g.fillStyle=g.strokeStyle;g.beginPath();
     g.moveTo(x0+22,yy);g.lineTo(x0-10,yy-18);g.lineTo(x0-10,yy+18);g.closePath();g.fill();
    }
   }
   // solda parlayan kar tanesi simgesi
   const p=.75+.25*sin(t*14);
   g.fillStyle=`rgba(56,232,255,${.22*p*guc})`;g.beginPath();g.arc(105,150,76,0,7);g.fill();
   cizKar(g,105,150,52,`rgba(215,252,255,${.7+.3*p})`,7);
  }else if(mod=='yesil'){
   // dalga + yeşil onay işareti (yazı yok!)
   g.strokeStyle='#4fd37a';g.lineWidth=8;g.beginPath();
   for(let x=0;x<W;x+=8){const y=150+sin(x*.035-t*10)*28;x?g.lineTo(x,y):g.moveTo(x,y)}
   g.stroke();
   g.strokeStyle='#c8ffe0';g.lineWidth=18;g.lineCap='round';g.lineJoin='round';
   g.beginPath();g.moveTo(255,155);g.lineTo(300,200);g.lineTo(395,100);g.stroke();
  }
  ekTex.needsUpdate=true;
 };

 // Küçük yan ekranlar (oda doluluğu)
 for(const sx of[-2.5,2.5]){
  const mG=new THREE.Group();mG.position.set(sx,2.2,-1.95);mG.rotation.y=-sx*.18;ODA.add(mG);
  cizili(new RoundedBoxGeometry(1.15,.82,.12,3,.06),parlak(0x163854,.4),[0,0,0],mG,'.016');
  const mt=tex(cv(256,180,g=>{
   g.fillStyle='#0a2236';g.fillRect(0,0,256,180);
   g.strokeStyle='#24c8d4';g.lineWidth=4;g.beginPath();
   for(let x=12;x<244;x+=10){const y=90+Math.sin(x*.08+sx)*32+Math.cos(x*.17)*14;x==12?g.moveTo(x,y):g.lineTo(x,y)}
   g.stroke();
   for(let i=0;i<5;i++){g.fillStyle=i<3?'#36e6ff':'#4fd37a';g.fillRect(24+i*44,142,28,16)}
  }));
  mesh(new THREE.PlaneGeometry(.98,.66),duzM(0xffffff,{map:mt}),[0,0,.066],mG).castShadow=false;
 }

 // --- DÖNER SANDALYE ---
 const san=new THREE.Group();san.position.set(0,0,-.35);ODA.add(san);
 const sanM=parlak(0x1f4b6e,.45),koyM=parlak(0x152942,.4,{metalness:.3});
 cizili(new THREE.CylinderGeometry(.07,.09,.44,16),koyM,[0,.24,0],san,'.014');
 // 5 ayak
 for(let i=0;i<5;i++){
  const a=i*PI*2/5,l=cizili(new THREE.CapsuleGeometry(.038,.36,6,10),koyM,[cos(a)*.2,.08,sin(a)*.2],san,'.01');
  l.rotation.z=PI/2;l.rotation.y=-a;
 }
 const otur=new THREE.Group();otur.position.set(0,.48,0);san.add(otur);
 cizili(new RoundedBoxGeometry(1.18,.16,.96,4,.07),sanM,[0,0,0],otur,'.018');
 const sirt=cizili(new RoundedBoxGeometry(1.12,1.38,.16,4,.07),sanM,[0,.74,-.44],otur,'.018');
 sirt.rotation.x=-.12;
 cizili(new RoundedBoxGeometry(.82,.14,.18,3,.05),parlak(0x27c5d2,.35),[0,1.42,-.5],otur,'.012');
 // kolçaklar
 for(const sx of[-.58,.58])cizili(new RoundedBoxGeometry(.12,.09,.62,3,.04),parlak(0x27c5d2,.35),[sx,.28,-.06],otur,'.012');

 // --- KONTROL MASASI (konsol) ---
 const masa=new THREE.Group();masa.position.set(0,0,1.25);ODA.add(masa);
 const mGov=parlak(0x1a4366,.45),mUst=parlak(0x20577c,.38),mCer=parlak(0x0f2740,.5);
 cizili(new RoundedBoxGeometry(3.6,.88,1.08,4,.06),mGov,[0,.44,0],masa,'.02');
 cizili(new RoundedBoxGeometry(3.74,.14,1.18,4,.05),mUst,[0,.92,0],masa,'.02');
 // ön eğimli gösterge şeridi
 const onP=cizili(new RoundedBoxGeometry(3.4,.12,.38,3,.03),mCer,[0,.99,.25],masa,'.014');onP.rotation.x=.22;
 // rengârenk iri kontrol düğmeleri
 const dugRenk=[0xff5a4a,0xf7c948,0x36e6ff,0x4fd37a,0xee6c4d,0x36e6ff,0xf7c948,0x4fd37a];
 const dugM=[];
 dugRenk.forEach((c,i)=>{
  const x=-1.35+i*.385,z=i%2?.12:.28;
  const dm=parlak(c,.3,{emissive:c,emissiveIntensity:.35});dugM.push(dm);
  cizili(new THREE.CylinderGeometry(.075,.09,.07,18),dm,[x,1.02,z],masa,'.011');
 });
 // solda küçük kadran / ibre (yazısız)
 cizili(new THREE.CylinderGeometry(.17,.19,.08,24),mCer,[-1.25,1.02,-.2],masa,'.012');
 mesh(new THREE.CircleGeometry(.14,24).rotateX(-PI/2),duzM(0x163854),[-1.25,1.066,-.2],masa).castShadow=false;

 // --- KAR TANESİ LAMBASI (masanın üstünde, solda — ağzı kapatmasın) ---
 const karG=new THREE.Group();karG.position.set(-.68,1.0,.02);masa.add(karG);
 cizili(new THREE.CylinderGeometry(.25,.29,.1,24),mCer,[0,.05,0],karG,'.013');
 const karKubM=new THREE.MeshPhysicalMaterial({color:0x22c8f0,emissive:0x009ce0,emissiveIntensity:.85,roughness:.2,clearcoat:1});
 cizili(new THREE.SphereGeometry(.22,28,18,0,PI*2,0,PI*.62),karKubM,[0,.09,0],karG,'.014');
 // üstünde parlak kar tanesi amblemi
 const karSimT=tex(cv(256,256,g=>{g.clearRect(0,0,256,256);cizKar(g,128,128,96,'#ffffff',18)}));
 const karSim=new THREE.Mesh(new THREE.PlaneGeometry(.27,.27),new THREE.MeshBasicMaterial({map:karSimT,transparent:true,toneMapped:false,depthWrite:false}));
 karSim.position.set(0,.22,.19);karSim.rotation.x=-.42;karG.add(karSim);
 const karHalo=glow(0x36dcff,1.25,karG);karHalo.position.set(0,.24,0);

 // --- DEV YEŞİL KOL (onay sahnesinde masanın sağında, ekranda yukarı->aşağı net iner) ---
 const kolG=new THREE.Group();kolG.position.set(.76,.99,.02);kolG.rotation.y=.32;masa.add(kolG);
 cizili(new RoundedBoxGeometry(.54,.22,.44,4,.05),mCer,[0,.11,0],kolG,'.014');
 mesh(new THREE.BoxGeometry(.42,.06,.09),duzM(0x071220),[0,.22,0],kolG).castShadow=false;
 const kolPiv=new THREE.Group();kolPiv.position.set(0,.16,0);kolG.add(kolPiv);
 cizili(new THREE.CylinderGeometry(.044,.05,.86,16),std(0xdbe6f2,.22,.82),[0,.43,0],kolPiv,'.012');
 const kolTopM=parlak(0x2ee068,.24,{emissive:0x149c42,emissiveIntensity:.45});
 const kolTop=cizili(S(.18,24,18),kolTopM,[0,.88,0],kolPiv,'.016');
 const kolHalo=glow(0x36e870,1.0,kolPiv);kolHalo.position.set(0,.88,0);

 // --- TEPEDEKİ DEV BURUN ŞEKLİNDE LAMBA (onay sahnesi) ---
 const burunL=new THREE.Group();burunL.position.set(0,3.18,.52);ODA.add(burunL);
 // tavan askısı (ampul duyu gibi değil, ince düz askı)
 cizili(new THREE.CylinderGeometry(.045,.045,1.1,14),koyM,[0,1.06,0],burunL,'.011');
 cizili(new RoundedBoxGeometry(.22,.09,.18,3,.03),mCer,[0,.51,-.04],burunL,'.012');
 // belirgin 3D çizgi film BURUN: dar kemer + öne çıkan burun ucu + iki belirgin yan kanat + iki net koyu burun deliği
 const bLM=new THREE.MeshPhysicalMaterial({color:0xff5a4a,emissive:0xb8241a,emissiveIntensity:.35,roughness:.28,clearcoat:.7});
 const bKemer=cizili(new THREE.CylinderGeometry(.105,.165,.46,20),bLM,[0,.21,.02],burunL,'.018');
 bKemer.scale.set(.95,1.0,1.15);bKemer.rotation.x=-.30;
 cizili(S(.10,16,12),bLM,[0,.43,-.05],burunL,'.014').scale.set(.95,.75,1.0);
 const bUc=cizili(S(.195,26,20),bLM,[0,-.07,.19],burunL,'.018');bUc.scale.set(.98,.90,1.1);
 // orta bölme (septum) - iki deliği net ayırır
 const bSep=mesh(S(.064,14,10),bLM,[0,-.185,.18],burunL);bSep.scale.set(.75,.85,1.0);
 for(const sx of[-1,1]){
  const kan=cizili(S(.155,20,16),bLM,[sx*.205,-.145,.085],burunL,'.018');kan.scale.set(1.05,.90,.96);
  const del=mesh(S(.074,16,12),duzM(0x051c0e),[sx*.132,-.195,.185],burunL);
  del.scale.set(1.12,.64,.72);del.rotation.set(.38,sx*.16,sx*-.26);del.castShadow=false;
 }
 // hare burnun ARKASINDA olsun ki önden kemer, kanatlar ve delikler bembeyaz parlamasın
 const bHalo=glow(0x38e872,2.1,burunL);bHalo.position.set(0,-.04,-.18);
 // ışık huzmeleri (yeşil yanınca parlar)
 const hizG=new THREE.Group();hizG.position.set(0,-.05,-.12);burunL.add(hizG);
 const hizM=duzM(0x6eff9e,{transparent:true,opacity:.85});
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  const r=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.22,4,8),hizM);
  r.position.set(cos(a)*.58,sin(a)*.58,0);r.rotation.z=a+PI/2;hizG.add(r);
 }

 // --- FENER (yakala sahnesinde Kürdan'ın elinde) ---
 const fener=new THREE.Group();q.kollar[1].el.add(fener);
 fener.position.set(0,.12,.04);
 cizili(new THREE.CylinderGeometry(.065,.058,.32,18),parlak(0x283058,.35,{metalness:.4}),[0,0,0],fener,'.012');
 cizili(new THREE.CylinderGeometry(.11,.068,.12,20),parlak(0xf3c34a,.25,{metalness:.65}),[0,.21,0],fener,'.012');
 mesh(new THREE.CircleGeometry(.098,20).rotateX(-PI/2),duzM(0xfffbe0),[0,.272,0],fener).castShadow=false;
 // fener ışık konisi (yumuşak sıcak sarı degrade hüzme: fener ağzında parlak, uzaklaştıkça 0'a sönümlenir — sert kenar yok!)
 const koniT=tex(cv(128,256,g=>{
  const gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'rgba(255,232,140,.82)');
  gr.addColorStop(.28,'rgba(255,222,118,.44)');
  gr.addColorStop(.68,'rgba(255,216,105,.12)');
  gr.addColorStop(.92,'rgba(255,212,96,0)');
  gr.addColorStop(1,'rgba(255,212,96,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,256);
 }));
 const koniG=new THREE.ConeGeometry(1.10,3.8,28,1,true);koniG.translate(0,-1.9,0);koniG.rotateX(PI);
 const koniM=new THREE.MeshBasicMaterial({color:0xffd966,map:koniT,transparent:true,opacity:.36,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 const koni=new THREE.Mesh(koniG,koniM);koni.position.set(0,.28,0);fener.add(koni);

 // --- TER DAMLASI (yakala sahnesinde beynin yanında) ---
 const ter=new THREE.Group();b.govde.add(ter);
 const terM=parlak(0x4ae0ff,.1,{emissive:0x14a0e0,emissiveIntensity:.4,clearcoat:1});
 cizili(S(.11,18,14),terM,[0,0,0],ter,'.013').scale.set(.85,1.12,.85);
 cizili(new THREE.ConeGeometry(.088,.2,16),terM,[0,.14,0],ter,'.013');
 mesh(S(.028,10,8),duzM(0xffffff),[-.032,.025,.08],ter).castShadow=false;

 // =====================================================
 // 2) SABIKA FOTOĞRAFI DUVARI (SAB): itiraf
 // =====================================================
 // Boy çizgili duvar (YAZI/RAKAM YOK!)
 const sabT=tex(cv(1024,1024,g=>{
  const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#c6d3e6');gr.addColorStop(.7,'#dde6f2');gr.addColorStop(1,'#aebfd6');
  g.fillStyle=gr;g.fillRect(0,0,1024,1024);
  // hafif yatay çizgiler (boy ölçüm çizelgesi)
  for(let y=100;y<960;y+=36){
   const ana_=(y-100)%144===0;
   g.strokeStyle=ana_?'#283a5c':'rgba(40,58,92,.45)';
   g.lineWidth=ana_?6:3;
   g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();
   // kenar kısa çentikler
   if(ana_){
    g.fillStyle='#283a5c';
    g.fillRect(28,y-5,52,10);g.fillRect(944,y-5,52,10);
   }
  }
  // hafif vinyet
  const vn=g.createRadialGradient(512,480,180,512,480,680);
  vn.addColorStop(0,'rgba(255,255,255,0)');vn.addColorStop(1,'rgba(16,24,46,.32)');
  g.fillStyle=vn;g.fillRect(0,0,1024,1024);
 }));
 const sabDuv=mesh(new THREE.PlaneGeometry(10,8),std(0xffffff,.85,0,{map:sabT}),[0,3.2,-1.1],SAB);
 sabDuv.castShadow=false;
 // Sabıka zemini: hafif karo dokulu koyu stüdyo zemini + yerde sarı yıldız duruş işareti + ön planda kamera ayağı
 const sabZemT=tex(cv(512,512,g=>{
  g.fillStyle='#24324c';g.fillRect(0,0,512,512);
  g.strokeStyle='rgba(16,24,42,.55)';g.lineWidth=4;
  for(let i=0;i<=512;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke()}
  g.fillStyle='rgba(255,255,255,.03)';
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)g.fillRect(x*128+3,y*128+3,122,122);
 }),true,[5,4]);
 const sabZem=mesh(new THREE.PlaneGeometry(14,12).rotateX(-PI/2),std(0xffffff,.82,.05,{map:sabZemT}),[0,0,2.5],SAB);
 sabZem.castShadow=false;
 // üstte sorgu lambası çerçevesi (siluet derinliği)
 cizili(new THREE.BoxGeometry(10,.18,.12),parlak(0x1b2742,.5),[0,.09,-1.04],SAB,'.012');

 // Yerde sarı yıldız şeklinde duruş işareti + sarı zemin şeridi (yazısız!)
 const yildizT=tex(cv(512,512,g=>{
  g.clearRect(0,0,512,512);
  // kesikli çember
  g.strokeStyle='rgba(247,201,72,.82)';g.lineWidth=14;g.setLineDash([28,18]);
  g.beginPath();g.arc(256,256,210,0,PI*2);g.stroke();g.setLineDash([]);
  // 5 köşeli yıldız
  g.fillStyle='rgba(247,201,72,.92)';g.strokeStyle='#14173a';g.lineWidth=10;g.lineJoin='round';
  g.beginPath();
  for(let i=0;i<10;i++){
   const r=i%2?74:172,a=-PI/2+i*PI/5;
   const px=256+cos(a)*r,py=256+sin(a)*r;
   i?g.lineTo(px,py):g.moveTo(px,py);
  }
  g.closePath();g.fill();g.stroke();
 }));
 const yildiz=mesh(new THREE.PlaneGeometry(1.38,1.38).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:yildizT,transparent:true,depthWrite:false}),[-.62,.012,1.18],SAB);
 yildiz.castShadow=false;
 // ince sarı bant çizgisi (sorgu çizgisi)
 mesh(new THREE.PlaneGeometry(5.2,.07).rotateX(-PI/2),duzM(0xf7c948,{transparent:true,opacity:.72}),[0,.01,2.08],SAB).castShadow=false;

 // Ön planda klasik fotoğraf makinesi + üçayak (tripod) silueti (alttaki boş zemini doldurur, karakterleri kapatmaz!)
 const trip=new THREE.Group();trip.position.set(.86,-.52,5.35);trip.rotation.y=-.36;SAB.add(trip);
 const trM=parlak(0x162038,.42,{metalness:.45}),trAlt=parlak(0x2d3f64,.35,{metalness:.55});
 for(const[ang,tilt]of[[.35,.26],[2.45,.26],[4.55,.26]]){
  const bck=cizili(new THREE.CylinderGeometry(.024,.032,.98,12),trM,[cos(ang)*.14,.42,sin(ang)*.14],trip,'.008');
  bck.rotation.z=-cos(ang)*tilt;bck.rotation.x=sin(ang)*tilt;
 }
 cizili(new THREE.CylinderGeometry(.07,.085,.12,16),trAlt,[0,.84,0],trip,'.01');
 cizili(new RoundedBoxGeometry(.44,.28,.24,3,.03),trM,[0,1.04,0],trip,'.012');
 cizili(new THREE.CylinderGeometry(.095,.105,.14,18).rotateX(PI/2),trAlt,[0,1.04,-.14],trip,'.01');
 // üstte flaş çanağı
 cizili(new THREE.CylinderGeometry(.02,.02,.18,10),trAlt,[.14,1.22,0],trip,'.008');
 cizili(new THREE.CylinderGeometry(.11,.035,.08,18).rotateX(PI/2),std(0xd8e2f0,.25,.75),[.14,1.32,-.04],trip,'.01');

 // Boş sabıka levhası (beynin elinde, YAZISIZ — ağzı kapatmayacak boyda!)
 const levha=new THREE.Group();SAB.add(levha);
 cizili(new RoundedBoxGeometry(.88,.44,.05,3,.025),parlak(0x1c2542,.55),[0,0,0],levha,'.014');
 // iç çerçeve çizgileri (boş levha estetiği, yazı yok)
 const lT=tex(cv(512,256,g=>{
  g.fillStyle='#1b233d';g.fillRect(0,0,512,256);
  g.strokeStyle='#dce6f7';g.lineWidth=10;g.strokeRect(18,18,476,220);
  g.strokeStyle='rgba(220,230,247,.38)';g.lineWidth=4;
  g.beginPath();g.moveTo(46,98);g.lineTo(466,98);g.moveTo(46,158);g.lineTo(466,158);g.stroke();
 }));
 mesh(new THREE.PlaneGeometry(.78,.36),std(0xffffff,.6,0,{map:lT}),[0,0,.028],levha).castShadow=false;

 // Flaş parlaması (ekran önü beyaz parıltı sprite'ı)
 const flasSp=glow(0xffffff,9,s);flasSp.visible=false;

 // --- YAKALA: DUVARDA DEV BEYİN GÖLGESİ + FENER IŞIK DAİRESİ ---
 const golgeT=tex(cv(512,512,g=>{
  g.clearRect(0,0,512,512);
  // belirgin sıcak sarı fener ışık dairesi (duvarda film-noir kontrastı)
  const sp=g.createRadialGradient(256,258,28,256,258,246);
  sp.addColorStop(0,'rgba(255,228,132,.56)');
  sp.addColorStop(.50,'rgba(255,212,102,.32)');
  sp.addColorStop(.80,'rgba(255,196,82,.10)');
  sp.addColorStop(1,'rgba(255,190,70,0)');
  g.fillStyle=sp;g.fillRect(0,0,512,512);
  // dev beyin gölgesi silueti (kaldırılmış iki kol + kıvrımlı beyin kafası + bacaklar)
  g.save();
  g.filter='blur(4px)';
  g.fillStyle='rgba(4,7,18,.90)';
  // beyin gövdesi (büyük yumuşak bulut)
  g.beginPath();g.ellipse(256,274,116,94,0,0,PI*2);g.fill();
  for(const[bx,by,br]of[[188,214,48],[256,194,52],[324,214,48],[158,274,42],[354,274,42]]){
   g.beginPath();g.arc(bx,by,br,0,PI*2);g.fill();
  }
  // havada iki kol + el
  g.lineWidth=26;g.lineCap='round';g.strokeStyle='rgba(4,7,18,.90)';
  g.beginPath();g.moveTo(154,278);g.quadraticCurveTo(106,208,140,114);g.stroke();
  g.beginPath();g.moveTo(358,278);g.quadraticCurveTo(406,208,372,114);g.stroke();
  for(const[ex,ey]of[[140,98],[372,98]]){
   g.beginPath();g.ellipse(ex,ey,24,28,0,0,PI*2);g.fill();
  }
  // iki bacak
  g.lineWidth=28;
  g.beginPath();g.moveTo(212,354);g.lineTo(206,448);g.moveTo(300,354);g.lineTo(306,448);g.stroke();
  g.restore();
 }));
 const golgeM=new THREE.MeshBasicMaterial({map:golgeT,transparent:true,opacity:0,depthWrite:false,fog:false});
 const golgePl=mesh(new THREE.PlaneGeometry(4.8,4.8),golgeM,[.85,2.08,-2.05],ODA);
 golgePl.castShadow=false;golgePl.visible=false;

 // --- ORTAK SIFIRLAMA ---
 const reset=(mod)=>{
  ODA.visible=mod!='sab';
  SAB.visible=mod=='sab';
  b.visible=true;b.position.set(0,0,0);b.rotation.set(0,0,0);b.scale.setScalar(1);
  b.goz.forEach(g=>g.scale.setScalar(1));
  golgePl.visible=false;
  q.visible=false;
  fener.visible=false;
  ter.visible=false;
  levha.visible=false;
  flasSp.visible=false;
  burunL.visible=false;
  kolG.visible=false;
  san.visible=true;
  masa.visible=true;
  ekG.visible=true;
  karHalo.visible=false;
  kolHalo.visible=false;
  bHalo.visible=false;
  hizG.visible=false;

  s.background.copy(mod=='kar'?BG_KAR:mod=='sab'?BG_SAB:BG_ODA);
  s.fog.color.copy(s.background);
  s.environmentIntensity=mod=='kar'?.10:mod=='sab'?.65:.52;
  amb.intensity=mod=='kar'?.14:mod=='sab'?1.05:.88;
  ana.intensity=mod=='kar'?.18:mod=='sab'?2.35:2.05;
  ana.position.set(2.8,6.5,7.5);ana.target.position.set(0,1,0);
  dolgu.intensity=mod=='kar'?.08:mod=='sab'?.5:1.5;
  dugM.forEach(dm=>dm.emissiveIntensity=mod=='kar'?.04:.35);
  yesilL.intensity=0;
  karL.intensity=0;
  fenerL.intensity=0;
  yuzL.intensity=0;
  flasL.intensity=0;
 };

 // =====================================================
 // ÇEKİM 1: panel (32.45 – 34.2)
 // =====================================================
 const panel=(t,k,ag,cam)=>{
  reset('oda');
  // 32.98'de alarm çakar, 33.06 "serin hava geliyor" -> beyin heyecanla doğrulur!
  const alrm=ss(32.92,33.08,t);
  const dog=geri(33.04,33.48,t,1.65);
  const d1=clamp(dog);
  const ant=tepe(32.94,33.12,t);
  const hop=tepe(33.14,33.46,t);
  const zevk=ss(33.42,33.6,t);
  const nabiz=.5+.5*sin((t-32.9)*26);

  // kar tanesi lambası doygun buz mavisi yanıp söner (beyaza patlamaz!)
  const par=alrm*(.4+.6*nabiz);
  karKubM.emissiveIntensity=.22+1.05*par;
  karKubM.color.setHex(par>.25?0x3ce8ff:0x1b7c9c);
  karHalo.visible=par>.08;karHalo.scale.setScalar(.95+.55*par);karHalo.material.opacity=.28+.42*par;
  karL.intensity=2.1*par;karL.position.set(-.68,1.35,1.25);

  // arkadaki ekran: serin rüzgâr okları
  ekranCiz('serin',t,.3+.7*alrm);

  // sandalye beyinle hafif yaylanır
  san.position.set(.05,0,-.34);
  otur.rotation.y=lerp(.16,0,d1)+.03*sin(t*5)*zevk;
  otur.rotation.x=lerp(-.24,.06,d1);

  // beyin: başta sandalyede arkaya yaslı, AYAKLAR MASANIN ÜSTÜNDE -> heyecanla öne doğrulur!
  b.position.set(.05,.58,-.18+lerp(-.1,.34,d1));
  const aySol=L3([-.12,.45,1.16,-1.18],[-.26,-.52,.28,0],d1);
  const aySag=L3([.44,.47,1.12,-1.15],[.26,-.52,.28,0],d1);
  // eller: başta başın arkasında rahat -> sonra heyecanla kar lambasına/öne!
  const elSolP=L3([-.72,1.22,-.15],[-.78,.86+.06*sin(t*16)*zevk,.74],d1);
  const elSagP=L3([.72,1.22,-.15],[.76,.94-.06*sin(t*16)*zevk,.72],d1);
  b.poz(t,{
   y:.09*hop+.04*Math.abs(sin(t*11))*zevk,
   esne:-.12*ant+.16*hop+.06*sonen(t-33.46,18,6),
   don:[lerp(-.26,.16,d1)+.04*sin(t*11)*zevk,lerp(.12,-.06,d1),.05*sin(t*7)*zevk],
   bak:[lerp(.05,-.32,d1),lerp(-.12,-.24,d1)],
   kapak:lerp(.46,0,ss(32.96,33.12,t)),
   kasY:lerp(.05,.95,d1),
   kas:lerp(0,-.25,d1),
   agiz:d1<.35?'gul':d1<.65?'o':'ac',
   a:.78+.18*sin(t*14),
   el:[
    {p:elSolP,r:[lerp(.5,-.8,d1),0,lerp(1.2,.45,d1)],m:'ac',b:[-.3,-.1,.2]},
    {p:elSagP,r:[lerp(.5,-.8,d1),0,lerp(-1.2,-.45,d1)],m:'ac',b:[.3,-.1,.2]}
   ],
   ayak:[aySol,aySag]
  });

  // 3/4 açı: ayaklar masada + sandalye sırtı + kar lambası + arka rüzgâr ekranı hepsi net!
  const cz=lerp(7.55,6.95,ss(33.0,33.8,t));
  const cy=lerp(2.42,2.25,d1);
  kadra(cam,V(lerp(1.55,.85,d1),cy,cz),V(-.05,1.65,.15),35,.41,0,.008*sin(t*2.4));
 };

 // =====================================================
 // ÇEKİM 2: onay (34.2 – 35.55)
 // =====================================================
 const onay=(t,k,ag,cam)=>{
  reset('oda');
  kolG.visible=true;
  burunL.visible=true;

  // 34.60 "açık": dev yeşil kol yukarıdan aşağı iner, burun lambası yeşil yanar, beyin kendini alkışlar
  const ant=tepe(34.24,34.44,t);
  const indir=clamp((t-34.42)/.19);
  const inS=eo(0,1,indir);
  const otur_=sonen(t-34.60,24,7);
  const acik=ss(34.57,34.63,t);
  const alkis=ss(34.72,34.88,t);

  // kol açısı Z ekseninde: başlangıçta yüksek (+0.40), 34.6'da aşağı (-0.56) tam kadraj içinde net hareket!
  kolPiv.rotation.set(0,0,lerp(.40,-.56,inS)-.12*otur_);
  kolTopM.color.setHex(acik>.5?0x24d65c:0xf5be38);
  kolTopM.emissive.setHex(acik>.5?0x0c8834:0xb87210);
  kolTopM.emissiveIntensity=.28+.48*acik;
  kolHalo.visible=acik>.2;kolHalo.scale.setScalar(.8+.4*acik+.14*sin(t*14));kolHalo.material.opacity=.48*acik;

  // tepedeki dev burun lambası: 34.6'da DOYGUN ZÜMRÜT YEŞİL yanar (beyaza patlamaz!)
  bLM.color.setHex(acik>.5?0x1ed85a:0xff5a4a);
  bLM.emissive.setHex(acik>.5?0x0b782e:0x991e16);
  bLM.emissiveIntensity=.28+.42*acik;
  bHalo.visible=acik>.1;bHalo.scale.setScalar(1.85+.6*acik+.18*sin(t*16));bHalo.material.opacity=.42*acik;
  hizG.visible=acik>.2;hizG.scale.setScalar(.72+.4*acik+.08*sin(t*18));hizG.rotation.z=t*.9;
  yesilL.intensity=2.6*acik;

  // kar tanesi lambası solda yumuşak mavi kalsın
  karKubM.emissiveIntensity=.6;karHalo.visible=true;karHalo.scale.setScalar(.85);karHalo.material.opacity=.28;
  ekranCiz(acik>.5?'yesil':'serin',t,1);

  // sandalye
  san.position.set(-.18,0,-.45);otur.rotation.set(0,.05,0);

  // beyin: masanın arkasında yükseltilmiş ki ağzı ve alkışlayan elleri net görünsün
  const hop=alkis*Math.abs(sin((t-34.72)*11))*.14;
  b.position.set(-.15,.58+hop,.12);
  b.updateMatrixWorld(true);

  // kol topunun beyin yerel koordinatındaki yeri (el tam kol topunu kavrar!)
  masa.updateMatrixWorld(true);
  const topW=kolTop.getWorldPosition(V(0,0,0));
  const topL=b.worldToLocal(topW.clone());

  // alkış hareketi: çene/göğüs hizasında (gözleri kapatmadan!)
  const clap=.5+.5*sin((t-34.75)*24);
  const cX=lerp(.10,.36,clap);
  const elSolAlk=[-cX,.68+.04*clap,.88];
  const elSagAlk=[cX,.68+.04*clap,.88];
  const elSolHaz=[-.82,1.08+.14*ant,.52];
  const elSagKol=[topL.x-.03,topL.y+.02,topL.z];

  const elSolP=L3(elSolHaz,elSolAlk,alkis);
  const elSagP=L3(elSagKol,elSagAlk,alkis);

  b.poz(t,{
   y:0,
   esne:.14*ant-.22*tepe(34.50,34.72,t)+.08*sonen(t-34.62,20,6)+.06*sin((t-34.75)*24)*alkis,
   don:[lerp(-.06,.16,inS)*(1-alkis)-.05*alkis,lerp(-.24,0,alkis),.08*sin(t*11)*alkis],
   bak:[lerp(.55,0,alkis),lerp(-.15,.42,alkis)],
   kasY:.75+.25*acik,
   kas:-.2,
   agiz:acik>.5?'ac':'gul',
   a:.82,
   el:[
    {p:elSolP,r:[lerp(-.4,.35,alkis),lerp(0,1.25,alkis),lerp(.8,-.18,alkis)],m:'ac',b:[-.32,-.16,.24]},
    {p:elSagP,r:[lerp(-.6,.35,alkis),lerp(0,-1.25,alkis),lerp(-.4,.18,alkis)],m:alkis>.35?'ac':'yum',b:[.32,-.14,.24]}
   ],
   ayak:[[-.26,-.52,.12,0],[.26,-.52,.12,0]]
  });

  // kamera: tepedeki dev yeşil burun lambası, beyin, dev yeşil kol hepsi dolu kadrajda!
  const sars=sonen(t-34.60,42,10)*.05;
  kadra(cam,V(lerp(.25,.0,alkis),2.5+sars,lerp(8.1,8.45,alkis)),V(.08,2.08,.25),37,.41,0,0);
 };

 // =====================================================
 // ÇEKİM 3: yakala (35.55 – 36.58)
 // =====================================================
 const yakala=(t,k,ag,cam)=>{
  reset('kar');
  ekranCiz('karanlik',t,0);
  san.visible=false;
  masa.visible=false;
  fener.visible=true;
  ter.visible=true;

  // Karanlık noir oda ama karakterler canlı ve net okunur (sarıya boyanmadan!)
  amb.intensity=.8;
  ana.intensity=1.05;
  ana.position.set(-1.5,5.5,7.0);

  // 35.55 - 35.76: fener hızla beyni yakalar, beyin şokla sıçrayıp donakalır
  const yak=eo(35.55,35.75,t);
  const sok=ss(35.62,35.78,t);
  const tit=sok*sin(t*46)*.014;
  const fenerAc=ss(35.55,35.64,t);

  // Beyin: sağda (x 540-1010 px), Kürdan ile aynı derinlikte (z=0), y 430-1150 px doldurur
  const bPos=V(.97,0,0);
  b.position.copy(bPos);
  b.rotation.y=-.24;
  b.scale.setScalar(.98);
  // Gözleri kocaman!
  const gozOlc=lerp(1.08,1.30,sok);
  b.goz.forEach(g=>g.scale.setScalar(gozOlc));

  const zpl=tepe(35.60,35.84,t)*.24;
  b.poz(t,{
   y:zpl,
   x:tit,
   esne:.18*tepe(35.62,35.83,t)-.07*sonen(t-35.82,22,7),
   don:[-.05*sok,0,.04*sin(t*36)*sok],
   bak:[-.56,.04],
   kapak:0,
   kasY:1.0*sok,
   kas:-.78*sok,
   agiz:sok>.25?'o':'gul',
   a:1.0,
   el:[
    {p:L3([-.74,.74,.32],[-.54,1.94+tit,.18],sok),r:[0,0,.22],m:'ac',b:[-.28,.06,.12]},
    {p:L3([.74,.74,.32],[.54,1.94-tit,.18],sok),r:[0,0,-.22],m:'ac',b:[.28,.06,.12]}
   ],
   ayak:[[-.24,0,.06,0],[.24,0,.06,0]]
  });

  // Ter damlası: beynin sağ şakağında net görünür
  const td=ss(35.72,36.55,t);
  ter.visible=t>35.70;
  ter.position.set(.62,lerp(.42,-.04,td),.45);
  ter.scale.setScalar(ss(35.70,35.82,t)*1.32);

  // Kürdan: solda (x 60-520 px), ekrana 3/4 dönük, kaşı kalkık, muzaffer, aynı derinlikte
  kur(t,{
   agiz:ag,
   gul:1,
   kas:.24,
   kasY:-.25,
   tek:1.55,
   dik:.08,
   bak:[.48,.05],
   kafa:[-.06,-.10,-.04+.025*sin(t*6)],
   esne:.04*sonen(t-35.64,18,6)
  });
  q.position.set(-.96,0,.02);
  q.rotation.y=.52;
  q.scale.setScalar(.88);
  // Sol kol (ekran solu) belde muzaffer duruş
  kol(0,[-.56,.74,.08],[-.36,.52,.20],eu(0,0,.55));
  // Sağ kol (ekran sağı) feneri tutar — beyne yapışık değil, aralarında belirgin boşluk!
  const fnEl=L3([.28,.90,.28],[.31,.94,.34],yak);
  kol(1,[.46,.80,.18],fnEl,eu(0,0,0));

  // Feneri beyne doğru tut: hüzme yarı saydam sarı, beyne uzanır ama yüzünü boyamaz!
  q.updateMatrixWorld(true);
  const fW0=q.kollar[1].el.localToWorld(V(0,.12,.04));
  // Hüzme beynin hafif arkasına/gövdesine yönelsin ki yüzün önüne sarı perde çekmesin
  const hedefKoni=V(lerp(1.9,bPos.x+.25,yak),lerp(1.75,bPos.y+1.22,yak),-.42);
  const dirW=hedefKoni.clone().sub(fW0).normalize();
  const parQ=q.kollar[1].el.getWorldQuaternion(new THREE.Quaternion());
  fener.quaternion.copy(parQ.invert()).multiply(new THREE.Quaternion().setFromUnitVectors(Y,dirW));

  // Yarı saydam sarı hüzme (NormalBlending -> net görünür ama yüzü boyamaz!)
  koniM.blending=THREE.NormalBlending;
  koniM.color.setHex(0xffe466);
  koniM.opacity=.46*fenerAc;
  koni.scale.set(.68,.72,.68);

  // Fener ışığı: yumuşak sıcak dolgu, yüzü boyamadan beyni aydınlatır
  q.updateMatrixWorld(true);
  const fW=fener.localToWorld(V(0,.28,0));
  fenerL.color.setHex(0xfff1cc);
  fenerL.position.copy(fW);
  fenerL.target.position.set(lerp(1.8,bPos.x,yak),bPos.y+1.15,.15);
  fenerL.angle=PI*.26;
  fenerL.penumbra=.85;
  fenerL.intensity=1.55*fenerAc;

  // Kürdan'ın yüzü ve beynin yüzü temiz aydınlansın
  yuzL.color.setHex(0xfff4e4);
  yuzL.intensity=2.4;
  yuzL.position.set(-.75,1.85,2.9);

  // Arkada duvarda beynin dev gölgesi + fener ışık dairesi!
  const gAc=ss(35.60,35.75,t);
  golgePl.visible=gAc>.02;
  golgeM.opacity=.95*gAc;
  golgePl.position.set(lerp(1.55,.88,yak)+tit*1.8,2.04+zpl*.75,-2.05);
  golgePl.scale.setScalar(1.0+.04*tepe(35.62,35.84,t));

  // Yakın kamera: Kürdan solda (x 60-520), Beyin sağda (x 540-1010), ikisi de y 430-1150 px!
  const cz=lerp(10.85,10.55,ss(35.58,36.52,t));
  kadra(cam,V(0,1.28,cz),V(0,1.18,0),38,.422,0,-.006*yak);
 };

 // =====================================================
 // ÇEKİM 4: itiraf (43.6 – 45.3)
 // =====================================================
 const itiraf=(t,k,ag,cam)=>{
  reset('sab');
  levha.visible=true;

  // 44.30'da FLAŞ PATLAR! Sonrasında beyin masum sırıtıp omuz silker
  const flas=Math.exp(-Math.pow((t-44.30)/.085,2));
  const sonra=ss(44.32,44.56,t);
  const silk=sonra*(1+.16*sonen(t-44.52,16,5));

  // Beyin solda boy çizgili duvarın önünde (x 60-1000 px güvenli alan)
  b.position.set(-.60,0,.10);
  b.rotation.y=.08;
  const gzBak=sonra>.3?[0,.12]:[sin(t*4.5)*.65,.05];
  const omuzY=.12*clamp(silk);
  b.poz(t,{
   y:omuzY,
   esne:-.06*tepe(44.28,44.44,t)+.07*sonen(t-44.42,18,6),
   don:[.02,.04*sin(t*3),lerp(0,.21,clamp(silk))],
   bak:gzBak,
   kapak:tepe(44.27,44.37,t)*.85, // flaşta göz kısma
   kasY:lerp(.25,1.0,clamp(silk)),
   kas:lerp(-.15,-.55,clamp(silk)),
   agiz:sonra>.25?'gul':'duz',
   el:[
    {p:[-.44,.42+omuzY*1.25,.58],r:[-.18,0,.22*clamp(silk)],m:'yum',b:[-.26,-.14,.14]},
    {p:[.44,.42+omuzY*1.25,.58],r:[-.18,0,-.22*clamp(silk)],m:'yum',b:[.26,-.14,.14]}
   ],
   ayak:[[-.24,0,.06,0],[.24,0,.06,0]]
  });

  // Boş sabıka levhası aşağıda: beynin masum sırıtışı 100% açık!
  levha.position.set(-.60,.43+omuzY*1.25,.68);
  levha.rotation.set(-.08,.08,.11*clamp(silk));

  // Kürdan sağda: kollarını kavuşturmuş, bıkkın/alaycı, başını sallar!
  const kafaSal=.28*sin((t-43.6)*7.8);
  kur(t,{
   agiz:ag,
   gul:.25,
   kas:.45,
   kasY:.05,
   tek:1.0,
   kapak:.32,
   dik:.12,
   bak:[-.55,.04],
   kafa:[.04,kafaSal-.22,-.07+.04*sin(t*4)],
   esne:.02*sin(t*5)
  });
  q.position.set(.68,0,.16);
  q.rotation.y=-.22;
  const nf=.02*sin(t*5);
  kol(0,[-.62,.62,.34],[.20,.74+nf,.66],eu(0,0,-1.45));
  kol(1,[.62,.64,.36],[-.24,.64+nf,.70],eu(0,0,1.5));

  // Flaş etkisi (44.3) — keskin ama siluet okunur
  flasL.intensity=8.5*flas;
  ana.intensity=2.35+2.4*flas;
  flasSp.visible=flas>.05;
  flasSp.position.set(0,1.6,4.2);
  flasSp.scale.setScalar(5+5*flas);
  flasSp.material.opacity=.45*flas;

  const sars=flas*.035*sin(t*90);
  // Daha alçak kamera + daha geniş yatay marj (x 60-1000 px): kenardan kesilme yok, altta yıldız işareti + kamera ayağı
  kadra(cam,V(.14,1.14+sars,lerp(11.35,10.95,clamp(k))),V(.14,1.02,0),36,.48,0,0);
 };

 // masa konumunu panel/onay öncesi düzeltmek için sarıcı:
 const _panel=(t,k,ag,cam)=>{masa.position.set(0,0,1.25);panel(t,k,ag,cam)};
 const _onay=(t,k,ag,cam)=>{masa.position.set(0,0,1.25);onay(t,k,ag,cam)};

 return{s,panel:_panel,onay:_onay,yakala,itiraf};
}
