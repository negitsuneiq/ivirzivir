// BEYİN: boya (duvardaki boşluğu boyar), sus (şşt), iki (iki göz birbirinin açığını kapatır), kandir (ıslık), basa (geri sar, zıplayıp çıkar)
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,puff} from './lib.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {kurdan,KR} from './kurdan.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0),LC=0x14173a;
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const tepe=(a,b,x)=>sin(PI*clamp((x-a)/(b-a)));
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const cizM={};const cizgiM=k=>{if(cizM[k])return cizM[k];const m=new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k};`)};m.customProgramCacheKey=()=>'s3ciz'+k;return cizM[k]=m};
const cizili=(g,m,p,par,k='.018')=>{const q=mesh(g,m,p,par);if(k)q.add(new THREE.Mesh(g,cizgiM(k)));return q};
const parlak=(c,r=.35,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.7,clearcoatRoughness:.25,...o});
const duzM=(c,o={})=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false,...o});
const kadra=(cam,p,h,fov,f=.4,sx=0,yat=0)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat)};
const S=(r,a=32,b=22)=>new THREE.SphereGeometry(r,a,b);

// ============ BEYİN KARAKTERİ ============ boy ~1,7; ayak tabanı y=0; +Z'ye bakar; gövde merkezi y=1,02
const RX=.8,RY=.64,RZ=.66,GY=1.02;
const yuzZ=(x,y)=>RZ*Math.sqrt(Math.max(.02,1-(x/RX)**2-(y/RY)**2));
function beyinG(){seed(77);const D=[];for(let i=0;i<22;i++){const y=2*rnd()-1,a=rnd()*6.2832,q=Math.sqrt(1-y*y);D.push([cos(a)*q*8.2,y*8.2,sin(a)*q*8.2,rnd()*6.2832])}
 let g=S(1,200,150);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-5);const p=g.attributes.position,c=new Float32Array(p.count*3),A=new THREE.Color(0xff93b4),B=new THREE.Color(0xc63a72),K=new THREE.Color(0xff5f86),Q=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
  const yuz=z>0?1-ss(.72,1.12,Math.hypot(x/.66,(y+.14)/.5)):0; // yüz bölgesi düz kalır
  let f=0;for(const d of D)f+=cos(d[0]*(ax+.3)+d[1]*y+d[2]*z+d[3]);f=Math.abs(f)/Math.sqrt(11);
  const kiv=Math.pow(clamp(f/.85),.55),yr=Math.exp(-((x/.075)**2))*(1-yuz)*ss(-.75,-.2,y+Math.max(0,z)*.4);
  const h=(1-yuz)*(.105*(kiv-.72))-.2*yr+.035*yuz*0,alt=y<0?1-.14*ss(0,-.9,y):1,yan=1+.05*ss(.3,-.3,y)*(1-ss(-.4,-.9,y));
  const r=1+h;p.setXYZ(i,x*RX*r*yan,y*RY*r*alt,z*RZ*r);
  Q.copy(B).lerp(A,lerp(ss(.1,.72,kiv)*(1-.85*yr),1,yuz));const ya=z>0?Math.exp(-(((ax-.56)/.115)**2+((y+.27)/.1)**2)):0;Q.lerp(K,.8*ya);Q.toArray(c,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g}
// kauçuk uzuv: iki uç + bükülme noktası
function uzuv(par,r,m){const a=new THREE.Mesh(new THREE.BufferGeometry(),m),o=new THREE.Mesh(a.geometry,cizgiM('.016'));a.castShadow=a.receiveShadow=true;a.frustumCulled=o.frustumCulled=false;par.add(a,o);return(A,C,B)=>{a.geometry.dispose();a.geometry=o.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,C,B),16,r,10,false)}}
// beyaz eldiven: parmaklar +Y, avuç +Z; i=0 ekranın solu. mod: ac, yum, isaret
function eldiven(par,s){const g=new THREE.Group();par.add(g);const m=parlak(0xffffff,.5,{clearcoat:.25});cizili(S(.125),m,[0,.03,0],g,'.015').scale.set(1,1.05,.72);
 const k=cizili(new THREE.TorusGeometry(.083,.036,12,26).rotateX(PI/2),m,[0,-.105,0],g,'.013');
 const P=[-1,0,1].map(i=>{const f=new THREE.Group();f.position.set(i*.078,.115-(i?.02:0),0);f.rotation.z=-i*.2;g.add(f);const c=cizili(new THREE.CapsuleGeometry(.043,.1,6,14),m,[0,.06,0],f,'.014');return f});
 const b=new THREE.Group();b.position.set(-s*.1,.0,.02);b.rotation.z=s*.95;g.add(b);cizili(new THREE.CapsuleGeometry(.042,.07,6,14),m,[0,.06,0],b,'.014');
 g.mod=a=>{P.forEach((f,i)=>{const kiv=a=='yum'?1:a=='isaret'?(i==(s<0?2:0)?-.12:1):.06;f.rotation.x=kiv>.5?2.0:kiv;f.position.z=kiv>.5?.05:0;f.scale.setScalar(kiv<0?1:1);f.scale.y=kiv<0?1.3:kiv>.5?.8:1;f.rotation.z=kiv<0?0:-(i-1)*.2});b.rotation.x=a=='ac'?0:.7};g.mod('ac');return g}
function beyinKur(){const b=new THREE.Group(),gv=b.govde=new THREE.Group();b.add(gv);
 const et=parlak(0xffffff,.34,{vertexColors:true,clearcoat:.85,clearcoatRoughness:.2}),kol=parlak(0xf27aa0,.45),lc=parlak(KR.lacivert,.25),be=parlak(0xffffff,.15),koyu=parlak(0x8c1f4d,.4);
 cizili(beyinG(),et,[0,0,0],gv,'.02');
 // gözler
 b.goz=[-1,1].map(s=>{const g=new THREE.Group(),x=s*.185,y=.0;g.position.set(x,y,yuzZ(x,y)-.035);g.rotation.y=s*.16;gv.add(g);const a=cizili(S(.165),be,[0,0,0],g,'.016');a.scale.set(1,1.22,.5);a.castShadow=false;
  const p=g.bebek=new THREE.Group();g.add(p);const q=mesh(S(.088),lc,[0,0,0],p);q.scale.set(1,1.12,.35);q.castShadow=false;mesh(S(.03),duzM(0xffffff),[.03,.038,.028],p).castShadow=false;mesh(S(.014),duzM(0xffffff),[-.03,-.035,.026],p).castShadow=false;
  const kg=new THREE.Group();kg.scale.set(1,1.22,.6);g.add(kg);const k=new THREE.Mesh(new THREE.SphereGeometry(.176,32,16,0,6.2832,0,PI/2),parlak(0xff86aa,.4,{side:THREE.DoubleSide}));kg.add(k);g.kapak=k;return g});
 b.kas=[-1,1].map(s=>{const g=new THREE.Group();gv.add(g);const e=new THREE.CatmullRomCurve3([V(-.1,-.02),V(0,.025),V(.1,-.02)]);mesh(new THREE.TubeGeometry(e,14,.027,10),koyu,[0,0,0],g);for(const u of[-1,1])mesh(S(.027,12,10),koyu,[u*.1,-.02,0],g);return g});
 // ağızlar
 const ag=b.agiz=new THREE.Group();ag.position.set(0,-.27,yuzZ(0,-.27)+.012);ag.rotation.x=.35;gv.add(ag);
 const egri=(w,h)=>{const g=new THREE.Group(),e=new THREE.QuadraticBezierCurve3(V(-w,h,-.02),V(0,-h*1.6,.02),V(w,h,-.02));mesh(new THREE.TubeGeometry(e,18,.019,10),lc,[0,0,0],g);for(const u of[0,1])mesh(S(.019,10,8),lc,e.getPoint(u).toArray(),g);ag.add(g);return g};
 const gul=egri(.12,.035),duz=egri(.055,.006),o=new THREE.Group();ag.add(o);const od=mesh(new THREE.TorusGeometry(.046,.024,12,26),parlak(0xe2557f,.35),[0,0,.025],o);mesh(S(.04),lc,[0,0,.01],o).scale.z=.4;
 const ac=new THREE.Group();ag.add(ac);mesh(S(.1),lc,[0,0,-.005],ac).scale.set(1.1,.85,.34);mesh(S(.084),parlak(0x6a1030,.6),[0,0,.006],ac).scale.set(1.1,.85,.36);mesh(S(.055),parlak(0xff7d96,.5),[0,-.032,.018],ac).scale.set(1.1,.55,.4);
 // uzuvlar
 const K=[0,1].map(()=>uzuv(b,.046,kol)),B=[0,1].map(()=>uzuv(b,.055,kol));b.el=[-1,1].map(s=>eldiven(b,s));
 b.ayak=[-1,1].map(s=>{const g=new THREE.Group();b.add(g);cizili(S(.15),parlak(KR.lacivert,.35),[0,.085,.05],g,'.015').scale.set(.95,.68,1.35);const t=mesh(S(.15),parlak(0xffffff,.5),[0,.035,.05],g);t.scale.set(1.0,.28,1.4);cizili(new THREE.CylinderGeometry(.072,.078,.06,18),parlak(KR.turuncu,.5),[0,.18,-.02],g,'.012');return g});
 // poz: y yukarı kayma, esne ezil-uza, don [x,y,z] gövde, bak, kapak, kasY, kas(+kızgın/-üzgün), tek, agiz gul|duz|o|ac, a 0..1,
 //  el:[sol,sağ]={p:[x,y,z],r:[x,y,z],m,b:[bükülme]}, ayak:[[x,y,z,rx],..]
 const HAL={y:0,x:0,esne:0,don:[0,0,0],bak:[0,0],kapak:0,kasY:0,kas:0,tek:0,agiz:'gul',a:.6};
 b.poz=(t,p={})=>{const f={...HAL,...p},e=f.esne+.01*sin(t*3.1);gv.position.set(f.x,GY+f.y+e*.5,0);gv.rotation.set(...f.don);gv.scale.set(1-e*.55,1+e,1-e*.55);gv.updateMatrix();
  const kirp=Math.max(0,1-Math.abs(((t+.55)%2.3)-.08)/.08),kp=Math.max(f.kapak,kirp);b.goz.forEach(g=>{g.bebek.position.set(f.bak[0]*.068,f.bak[1]*.085,.08-.014*(f.bak[0]**2+f.bak[1]**2));g.bebek.rotation.y=f.bak[0]*.35;g.kapak.rotation.x=lerp(-1.3,1.4,clamp(kp));g.kapak.visible=kp>.02});
  b.kas.forEach((g,i)=>{const s=i?1:-1,y=.29+f.kasY*.07+(i?f.tek*.07:0),x=s*.2;g.position.set(x,y,yuzZ(x,y)+.035);g.rotation.set(-.45,s*.25,s*f.kas*.5)});
  gul.visible=f.agiz=='gul';duz.visible=f.agiz=='duz';o.visible=f.agiz=='o';ac.visible=f.agiz=='ac';o.scale.setScalar(.75+.6*f.a);ac.scale.set(.75+.25*f.a,.35+.75*f.a,1);
  const el=f.el||[{},{}],ay=f.ayak||[[-.24,0,.05,0],[.24,0,.05,0]];
  [-1,1].forEach((s,i)=>{const h={p:[s*.98,.62,.22],r:[0,0,s*-2.7],m:'ac',...el[i]},om=V(s*.7,-.13,.12).applyMatrix4(gv.matrix),H=V(...h.p),g=b.el[i];g.position.copy(H);g.rotation.set(...h.r);g.mod(h.m);const bl=V(0,-.12,0).applyEuler(g.rotation).add(H),bk=h.b?V(...h.b):V(s*.2,-.16,.1);K[i](om,om.clone().add(bl).multiplyScalar(.5).add(bk),bl);
   const A=ay[i],k=V(s*.24,-.5,.02).applyMatrix4(gv.matrix);b.ayak[i].position.set(A[0],A[1],A[2]);b.ayak[i].rotation.x=A[3]||0;const bt=V(A[0],A[1]+.18,A[2]-.02);B[i](k,k.clone().add(bt).multiplyScalar(.5).add(V(s*.03,0,.06)),bt)})};
 b.poz(0);return b}

export function beyin(env){
 const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;const SARI=new THREE.Color(0xf7c948),GECE=new THREE.Color(0x1b1f4b);s.background=SARI;s.fog=new THREE.Fog(0xf7c948,14,34);
 const gun=new THREE.DirectionalLight(0xfff0d8,2.3);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);const sc=gun.shadow.camera;sc.left=sc.bottom=-5;sc.right=sc.top=5;sc.near=1;sc.far=30;gun.shadow.normalBias=.015;gun.shadow.radius=4;s.add(gun,gun.target);
 const DUV=new THREE.Group(),IKI=new THREE.Group(),STU=new THREE.Group();s.add(DUV,IKI,STU);
 // ortak yer: düz renk + yalnız gölge
 const duzlem=new THREE.PlaneGeometry(120,120).rotateX(-PI/2),zem=new THREE.Mesh(duzlem,new THREE.MeshBasicMaterial({color:0xf2b93a,toneMapped:false}));zem.position.y=-.012;STU.add(zem);
 const gol=new THREE.Mesh(duzlem,new THREE.ShadowMaterial({color:0x7a3d00,opacity:.3}));gol.position.y=-.004;gol.receiveShadow=true;s.add(gol);
 // === Kürdan + patiler ===
 const q=kurdan();s.add(q);const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;q.uc.children[0].children[0].visible=false;
 const SIL=new THREE.CylinderGeometry(.072,.072,1,18,1,true);for(const g of q.kollar){for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}cizili(S(.073,18,14),kurk,[0,0,0],g);cizili(S(.073,18,14),kurk,[0,0,0],g.dirsek)}
 const pati=q.kollar.map(g=>{const ayak=new THREE.Group(),par=new THREE.Group();g.el.add(ayak,par);for(const[x,y]of[[-.068,.072],[0,.098],[.068,.072]])cizili(S(.044,16,12),krem,[x,y,.012],ayak,'.009');const ped=mesh(S(.052,16,12),std(KR.pembe,.7),[0,-.018,.09],ayak);ped.scale.set(1.1,.9,.45);cizili(new THREE.CapsuleGeometry(.042,.13,6,12),krem,[0,.15,0],par,'.012');return{ayak,par}});
 const kol=(i,E,H,Q)=>{const g=q.kollar[i],d=g.dirsek,a=V(...E).sub(g.position),b=V(...H).sub(V(...E)),la=a.length(),lb=b.length();g.quaternion.setFromUnitVectors(NY,a.normalize());d.quaternion.setFromUnitVectors(NY,b.normalize().applyQuaternion(g.quaternion.clone().invert()));g.children[0].scale.y=la;g.children[0].position.y=-la/2;d.position.y=-la;d.children[0].scale.y=lb;d.children[0].position.y=-lb/2;g.el.position.y=-lb;g.el.quaternion.copy(g.quaternion).multiply(d.quaternion).invert().multiply(Q||eu(0,0,0))};
 const DIN=[[[-.62,.66,.16],[-.66,.42,.34]],[[.62,.66,.16],[.66,.42,.34]]];
 const kur=(t,p)=>{q.visible=true;q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);pati.forEach((x,i)=>{x.ayak.visible=true;x.par.visible=false;q.kollar[i].el.scale.setScalar(1);q.goz[i].scale.setScalar(1)});q.poz(t,p)};
 const beyn=beyinKur();s.add(beyn);
 const yerel=(p)=>V(...p).sub(beyn.position).divideScalar(beyn.scale.x).toArray();

 // === DUVAR === delik, duvarın kendi dokusunda kesiktir; boya maskesi kesiği kapatır: desen kendiliğinden birebir oturur
 const DX=-.72,DY=1.85,DRX=1.27,DRY=1.5,M0=[-2.5,0],MS=90,MW=306,MH=342;
 const mc=document.createElement('canvas');mc.width=MW;mc.height=MH;const mg=mc.getContext('2d'),mt=new THREE.CanvasTexture(mc);mt.wrapS=mt.wrapT=THREE.ClampToEdgeWrapping;mt.generateMipmaps=false;mt.minFilter=THREE.LinearFilter;
 const desenCv=cv(512,512,g=>{g.fillStyle='#fbc22f';g.fillRect(0,0,512,512);const ben=(x,y,r,c)=>{g.fillStyle=c;for(const i of[-512,0,512])for(const j of[-512,0,512]){g.beginPath();g.arc(x+i,y+j,r,0,7);g.fill()}};ben(128,128,58,'#fff3cf');ben(384,384,58,'#fff3cf');ben(384,128,34,'#ee6c4d');ben(128,384,34,'#ee6c4d')}),DP=1.15;
 const desen=tex(desenCv);desen.anisotropy=8;const wg=new THREE.PlaneGeometry(16,12);{const p=wg.attributes.position,u=wg.attributes.uv;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)+6);u.setXY(i,p.getX(i)/DP,p.getY(i)/DP)}}
 const dm=std(0xffffff,.92,0,{map:desen});dm.onBeforeCompile=o=>{o.uniforms.uM={value:mt};o.vertexShader='varying vec2 vW;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position.xy;');
  o.fragmentShader='varying vec2 vW;uniform sampler2D uM;\n'+o.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 e=(vW-vec2(${DX},${DY}))/vec2(${DRX},${DRY});float a=atan(e.y,e.x);float h=length(e)-1.-.012*sin(a*7.)-.01*sin(a*11.+2.);vec2 mu=(vW-vec2(${M0[0].toFixed(2)},0.))*${MS.toFixed(1)}/vec2(${MW.toFixed(1)},${MH.toFixed(1)});float m=(mu.x<0.||mu.x>1.||mu.y<0.||mu.y>1.)?0.:texture2D(uM,mu).r;
  if(m<.5){if(h<-.03)discard;if(h<.0)diffuseColor.rgb=vec3(.007,.0086,.042);}}`)};
 const duvar=new THREE.Mesh(wg,dm);duvar.receiveShadow=true;DUV.add(duvar);
 const sup=mesh(new THREE.BoxGeometry(16,.24,.08),std(0xfff1d2,.6),[0,.12,.04],DUV);sup.castShadow=false;const supc=mesh(new THREE.BoxGeometry(16,.025,.09),duzM(LC),[0,.25,.045],DUV);supc.castShadow=false;
 const zd=mesh(new THREE.PlaneGeometry(16,10).rotateX(-PI/2),std(0xd98a3a,.8,0,{map:tex(cv(512,512,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,512,512);for(let i=0;i<4;i++){g.fillStyle=['#fff','#f3e3d0','#fbeede','#ecd9c2'][i];g.fillRect(i*128,0,128,512);g.fillStyle='#a8703c';g.fillRect(i*128,0,5,512)}}),true,[9,1])}),[0,-.01,5],DUV);zd.castShadow=false;
 const bosM=duzM(0xf6f3ec),nis=new THREE.Group();DUV.add(nis);{const a=new THREE.Mesh(new THREE.PlaneGeometry(9,7),bosM);a.position.set(DX,2.5,-3);nis.add(a);const f=new THREE.Mesh(new THREE.BoxGeometry(9,1,3),bosM);f.position.set(DX,-.06,-1.52);nis.add(f);const g=new THREE.Mesh(new THREE.PlaneGeometry(9,3).rotateX(-PI/2),new THREE.ShadowMaterial({color:0x3a3560,opacity:.28}));g.position.set(DX,.445,-1.52);g.receiveShadow=true;nis.add(g)}
 const YB=.44;
 // rulo fırça
 const rulo=new THREE.Group();s.add(rulo);const rk=new THREE.Group();rulo.add(rk);const rt=tex(desenCv,true,[.62,.64]);cizili(new THREE.CylinderGeometry(.135,.135,.74,28),std(0xffffff,.6,0,{map:rt}),[0,0,0],rk,'.018');for(const y of[-.385,.385])cizili(new THREE.CylinderGeometry(.07,.07,.05,18),parlak(KR.lacivert),[0,y,0],rk,'.01');
 const tel=std(0x9aa3c8,.25,.8);cizili(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.38,0),V(0,.47,.02),V(.1,.5,.08),V(.24,.42,.16),V(.27,.12,.2),V(.32,0,.22)],false,'catmullrom',.3),50,.024,10),tel,[0,0,0],rulo,'.012');
 const sap1=cizili(new THREE.CylinderGeometry(.033,.033,1,14),std(0xdfe4f5,.3,.3),[0,0,0],s,'.013'),sap2=cizili(new THREE.CylinderGeometry(.052,.052,1,16),parlak(KR.turuncu,.4),[0,0,0],s,'.015');
 const cubuk=(m,a,b)=>{const d=b.clone().sub(a),l=d.length();m.visible=true;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(Y,d.divideScalar(l));m.scale.set(1,l,1)};
 // boya kovası
 const kova=new THREE.Group();DUV.add(kova);cizili(new THREE.CylinderGeometry(.25,.2,.4,30),parlak(0xe9edf8,.35),[0,.2,0],kova,'.016');const kb=mesh(new THREE.CylinderGeometry(.225,.225,.02,30),parlak(0xfbc22f,.2),[0,.4,0],kova);for(const[x,l]of[[-.09,.2],[.02,.12],[.1,.25]]){mesh(new THREE.CapsuleGeometry(.035,l,6,12),parlak(0xfbc22f,.25),[x,.4-l/2,.215-.03*(l*2)],kova)}
 // patinin duvardan çıktığı yerdeki boya halkası
 const halka=[0,1].map(()=>{const m=cizili(new THREE.TorusGeometry(.17,.045,14,36),std(0xfbc22f,.35),[0,0,0],DUV,'.012');m.scale.z=.6;return m});

 const SAT=[.66,1.26,1.86,2.46,3.06],XR=.64,XL=-2.12,T0=33.74,TR=.3,TC=.055; // 5 satır, alttan üste
 const yol=t=>{const n=SAT.length,P=[[XR,SAT[0]]];let x=XR,y=SAT[0];for(let i=0;i<n;i++){const a=T0+i*(TR+TC),b=i%2?XL:XR,c=i%2?XR:XL;if(t<a)break;const u=clamp((t-a)/TR),e=lerp(u,ss(0,1,u),.6);x=lerp(b,c,e);y=SAT[i];P.push([x,y]);if(t>a+TR&&i<n-1){y=lerp(SAT[i],SAT[i+1],clamp((t-a-TR)/TC));P.push([x,y])}}return{x,y,P}};
 const TS=T0+5*TR+4*TC; // ~35.46
 const maske=(t)=>{mg.fillStyle=t>=TS?'#fff':'#000';mg.fillRect(0,0,MW,MH);if(t>T0&&t<TS){mg.strokeStyle='#fff';mg.lineWidth=.76*MS;mg.lineCap='butt';mg.lineJoin='miter';mg.beginPath();yol(t).P.forEach(([x,y],i)=>mg[i?'lineTo':'moveTo']((x-M0[0])*MS,MH-y*MS));mg.stroke()}mt.needsUpdate=true};

 // === İKİ GÖZ === koyu perde; iki görüş alanı perdede pencere açar, boşluklar perdenin kendisidir
 const cA=new THREE.Color(0x19c3c9),cB=new THREE.Color(0xff6f52),BAZ=1.36,uI={aM:{value:new THREE.Vector3()},bM:{value:new THREE.Vector3()},aG:{value:new THREE.Vector3()},bG:{value:new THREE.Vector3()},cA:{value:cA},cB:{value:cB},g:{value:GECE},net:{value:0},iz:{value:0},isin:{value:0}};
 const perde=new THREE.Mesh(new THREE.PlaneGeometry(30,24),new THREE.ShaderMaterial({transparent:true,depthWrite:true,uniforms:uI,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec2 p;uniform vec3 aM,bM,aG,bG,cA,cB,g;uniform float net,iz,isin;
  float yd(vec3 m){return max(length(p-m.xy)-m.z,m.y-p.y);}
  float sm(float d){float w=fwidth(d)*.9;return 1.-smoothstep(-w,w,d);}
  float isn(vec3 m,float ex){float k=(p.y-.62)/(m.y-.62);if(k<0.||k>1.||m.z<.03)return 0.;float c=mix(ex,m.x,k),w=mix(.1,m.z*.97,k);return (1.-smoothstep(w-.05,w+.02,abs(p.x-c)))*(.3+.7*k);}
  float hal(vec3 G){vec2 d=p-G.xy;float a=atan(d.y,d.x);return (1.-smoothstep(.012,.03,abs(length(d/vec2(1.,1.18))-G.z)))*smoothstep(-.1,.1,sin(a*11.));}
  void main(){float dA=yd(aM),dB=yd(bM),gA=length((p-aG.xy)/vec2(1.,1.18))-aG.z,gB=length((p-bG.xy)/vec2(1.,1.18))-bG.z;
  float A=sm(dA),B=sm(dB),sA=A*(1.-sm(gA)),sB=B*(1.-sm(gB));
  float yum=1.-smoothstep(0.,3.6,length(p-vec2(0.,1.9)));vec3 zem=g*(.75+.9*yum);
  vec3 c=zem+isin*.34*(cA*isn(aM,-.8)+cB*isn(bM,.8));float al=1.;
  float gap=max(A*sm(gA)*(1.-sB),B*sm(gB)*(1.-sA));c=mix(c,vec3(.006,.006,.026),gap);
  float iki=sA*sB,tek=max(sA,sB)-iki;vec3 tc=mix(cB,cA,step(sB,sA));
  c=mix(c,tc,step(.001,tek)*tek);al=mix(al,mix(.72,.5,net),tek);al*=1.-iki;
  float u=min(dA,dB);float ken=1.-smoothstep(.022,.04,abs(u));vec3 kc=mix(cA,cB,step(dB,dA));c=mix(c,mix(kc,vec3(1.),.72),ken);al=max(al,ken);
  float icA=(1.-smoothstep(.01,.024,abs(dA)))*step(dB,-.03),icB=(1.-smoothstep(.01,.024,abs(dB)))*step(dA,-.03),ic=max(icA,icB)*.75*(1.-net);c=mix(c,vec3(1.),ic*(1.-ken));al=max(al,ic);
  float h=max(hal(aG)*A,hal(bG)*B)*iz;c=mix(c,vec3(1.),h);al=max(al,h);
  gl_FragColor=vec4(c,al);
  #include <colorspace_fragment>
  }`}));perde.position.set(0,4,-.6);perde.renderOrder=3;IKI.add(perde);
 const arka=new THREE.Mesh(new THREE.PlaneGeometry(9,7),duzM(0xffffff,{map:tex(cv(1024,800,g=>{const r=g.createRadialGradient(512,420,40,512,420,560);r.addColorStop(0,'#fff6d6');r.addColorStop(1,'#ffd65e');g.fillStyle=r;g.fillRect(0,0,1024,800);g.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<16;i++){const a=i*PI/8;g.beginPath();g.moveTo(512,420);g.lineTo(512+900*cos(a),420+900*sin(a));g.lineTo(512+900*cos(a+.19),420+900*sin(a+.19));g.fill()}}))}));arka.position.set(0,2,-4.2);IKI.add(arka);
 const ikz=new THREE.Mesh(new THREE.PlaneGeometry(30,14).rotateX(-PI/2),duzM(0xffffff,{map:tex(cv(8,256,g=>{const r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,'#2b3172');r.addColorStop(.35,'#232860');r.addColorStop(1,'#161a42');g.fillStyle=r;g.fillRect(0,0,8,256)}))}));ikz.position.set(0,-.01,6.4);IKI.add(ikz);
 const GR=.66;const dev=[-1,1].map(i=>{const g=new THREE.Group();IKI.add(g);const k=new THREE.Group();k.position.y=GR;g.add(k);const ak=cizili(S(GR,48,36),parlak(0xffffff,.18),[0,0,0],k,'.028');
  const b=new THREE.Group();k.add(b);const ic=mesh(S(GR*1.012,48,20),parlak(0xffffff,.2),[0,0,0],b);ic.geometry=new THREE.SphereGeometry(GR*1.006,48,16,0,6.2832,0,.62).rotateX(PI/2);const kc=i<0?['#0b6f86','#19c3c9','#8ff0e6']:['#b8321f','#ff6f52','#ffc28a'];
  ic.geometry.attributes.uv.needsUpdate=true;{const p=ic.geometry.attributes.position,u=ic.geometry.attributes.uv,r=GR*sin(.62)*1.006;for(let j=0;j<p.count;j++)u.setXY(j,p.getX(j)/r*.5+.5,p.getY(j)/r*.5+.5)}
  ic.material.map=tex(cv(512,512,g=>{g.fillStyle='#14173a';g.fillRect(0,0,512,512);const r=g.createRadialGradient(256,256,90,256,256,238);r.addColorStop(0,kc[2]);r.addColorStop(.45,kc[1]);r.addColorStop(1,kc[0]);g.fillStyle=r;g.beginPath();g.arc(256,256,236,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=5;for(let j=0;j<40;j++){const a=j*PI/20;g.beginPath();g.moveTo(256+130*cos(a),256+130*sin(a));g.lineTo(256+205*cos(a+.03),256+205*sin(a+.03));g.stroke()}g.fillStyle='#0b0d24';g.beginPath();g.arc(256,256,122,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(315,178,46,0,7);g.fill();g.beginPath();g.arc(205,322,20,0,7);g.fill()}));ic.castShadow=false;
  const et=parlak(i<0?0x8fdedb:0xffab8c,.4,{side:THREE.DoubleSide}),lk=(h)=>{const o=new THREE.Group();k.add(o);const ge=new THREE.SphereGeometry(GR*1.045,44,20,0,6.2832,0,PI/2);cizili(ge,et,[0,0,0],o,'.022');const t=mesh(new THREE.TorusGeometry(GR*1.045,.03,10,60).rotateX(PI/2),parlak(LC,.4),[0,0,0],o);return o};
  const ust=lk(),alt=lk();const kas=new THREE.Group();k.add(kas);const e=new THREE.QuadraticBezierCurve3(V(-.27,-.02,0),V(0,.1,.05),V(.27,-.02,0));mesh(new THREE.TubeGeometry(e,18,.05,10),parlak(LC,.4),[0,0,0],kas);for(const u of[0,1])mesh(S(.05,12,10),parlak(LC,.4),e.getPoint(u).toArray(),kas);
  return{g,k,b,ust,alt,kas,i}});

 // === STÜDYO: dev geri-sar oku, notalar, toz ===
 const ok=new THREE.Group();STU.add(ok);{const R=1.62,w=.2,a0=-PI*.42,a1=a0+PI*1.52,sh=new THREE.Shape();sh.absarc(0,0,R+w,a0,a1,false);const u=(r,a)=>[cos(a)*r,sin(a)*r];sh.lineTo(...u(R+w*2.35,a1));sh.lineTo(...u(R*1.04,a1+.46));sh.lineTo(...u(R-w*2.35,a1));sh.lineTo(...u(R-w,a1));sh.absarc(0,0,R-w,a1,a0,true);sh.closePath();
  const ge=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:3,curveSegments:60});ge.translate(0,0,-.08);const m=mesh(ge,parlak(0xffffff,.35),[0,0,0],ok);
  // çizgi: aynı şeklin biraz şişkin lacivert arkası
  const g2=new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelSize:.09,bevelThickness:.02,bevelSegments:2,curveSegments:60});g2.translate(0,0,-.16);mesh(g2,duzM(LC),[0,0,0],ok).castShadow=false}
 const nota=[0,1,2].map(i=>{const g=new THREE.Group();STU.add(g);const m=duzM(LC);for(const x of i==1?[-.09,.13]:[0]){const b=new THREE.Mesh(S(.075),m);b.scale.set(1.15,.82,.5);b.rotation.z=.35;b.position.x=x;g.add(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.34,8),m);c.position.set(x+.068,.17,0);g.add(c)}if(i==1){const k=new THREE.Mesh(new THREE.BoxGeometry(.25,.06,.03),m);k.position.set(.088,.33,0);g.add(k)}else{const k=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.12,4,8),m);k.position.set(.115,.29,0);k.rotation.z=.75;g.add(k)}return g});
 const toz=[...Array(9)].map(()=>{const p=puff(0xffffff,.4,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const tozla=(x,o,en=1,sure=.5)=>{toz.forEach((p,i)=>{const a=i/9*6.2832+.3,m=eo(0,1,x/sure);p.visible=x>0&&x<sure;p.position.set(o.x+cos(a)*m*en,o.y+.12+.22*m*(i%3)/2,o.z+sin(a)*m*en*.6+.3);p.scale.setScalar(.5+m*.8);p.material.opacity=1-clamp(x/sure)**2})};

 const temel=(ad)=>{DUV.visible=ad=='duvar';IKI.visible=ad=='iki';STU.visible=ad=='stu';gol.visible=true;gol.material.opacity=ad=='iki'?.5:.3;gol.material.color.set(ad=='iki'?0x05061a:0x7a3d00);s.background=ad=='iki'?GECE:SARI;s.fog.color.copy(s.background);s.environmentIntensity=.55;gun.intensity=2.3;gun.position.set(3,7,9);gun.target.position.set(0,0,0);
  beyn.visible=true;beyn.position.set(0,0,0);beyn.rotation.set(0,0,0);beyn.scale.setScalar(1);rulo.visible=sap1.visible=sap2.visible=false;halka.forEach(h=>h.visible=false);toz.forEach(p=>p.visible=false);nota.forEach(n=>n.visible=false);ok.visible=false;kova.visible=true};

 // === boya 33.05–36.02 ===
 const boya=(t,k,ag,cam)=>{temel('duvar');maske(t);const gir=eo(33.05,33.62,t),Y_=yol(t),bit=ss(TS+.02,TS+.32,t),is=ss(33.6,33.72,t)*(1-bit),sat=clamp((Y_.y-SAT[0])/2.4);
  // rulo
  const on=1-ss(33.5,33.72,t),R=V(lerp(lerp(Y_.x,lerp(3.4,1.42,eo(33.05,33.62,t))-1.2,on),.5,bit),lerp(lerp(Y_.y,1.0,on),3.0,bit)+.15*tepe(TS,TS+.32,t),.17+.75*on+.75*bit);
  const bx=lerp(3.4,1.42,gir)+.17*(Y_.x+.74)/1.38*is-.06*is,yur=(1-gir)*sin(t*30),B=V(bx,0,1.25);beyn.position.copy(B);beyn.scale.setScalar(1.02);
  rulo.visible=true;rulo.position.copy(R);rulo.rotation.set(0,0,lerp(0,-.35,bit));rk.rotation.y=-R.x/.135;
  const E0=rulo.localToWorld?(rulo.updateMatrixWorld(true),rulo.localToWorld(V(.32,0,.22))):R,H1=V(B.x-.6,lerp(lerp(.66,.95,sat),.95,bit),B.z+.62),d=H1.clone().sub(E0).normalize(),H2=H1.clone().addScaledVector(d,.42);H2.y=Math.max(H2.y,.4);
  const ds=H2.clone().sub(H1).normalize();cubuk(sap1,E0,H1);cubuk(sap2,H1.clone().addScaledVector(ds,-.3),H2.clone().addScaledVector(ds,.24));
  const v=cos(PI*clamp(((t-T0)%(TR+TC))/TR))*is,bk=clamp((R.x-B.x)/2.2,-1,0),son=ss(35.62,35.78,t);
  beyn.poz(t,{y:.03*Math.abs(yur)+.03*Math.abs(v)*is,esne:.05*sin((t-T0)/(TR+TC)*6.2832)*is-.09*tepe(33.55,33.75,t)+.1*sonen(t-35.66,17,6),don:[-.08*sat*is,lerp(-.5,.02,son),.1*(Y_.x+.74)/1.38*is+.05*yur],bak:[lerp(-.95,0,son),lerp(lerp(-.25,.75,sat),.0,son)],kasY:.3+.5*son,kas:.35*is,agiz:son>.5?'ac':is>.5?'gul':'gul',a:.7*son,
   el:[{p:yerel(H1.toArray()),r:[-1.2,0,.9],m:'yum',b:[-.12,-.2,.15]},{p:yerel(H2.toArray()),r:[-1.2,0,-.5],m:'yum',b:[.22,-.16,.2]}],ayak:[[-.24,.1*Math.max(0,yur),.05+.14*yur,0],[.24,.1*Math.max(0,-yur),.05-.14*yur,0]]});
  // Kürdan delikte: gülümser, boya ayağına gelince irkilir, kollarını kaldırır, en son bakakalır
  const fark=ss(33.78,33.95,t),kork=ss(34.35,34.6,t),w=sin(t*15);kur(t+1.2,{gul:fark>.5?-1:1,agiz:lerp(0,.35,fark)*(1-kork)+.7*kork,kasY:.3+.8*fark,kas:-.6*fark,dik:.1+.35*fark+.45*kork,bak:[clamp((R.x-DX)*.8*fark,-1,1),lerp(0,clamp((R.y-2)*.7,-1,1),fark)],kafa:[.14*fark*(1-kork),.16*clamp(R.x-DX,-1,1)*fark,.05*sin(t*8)*fark],esne:.07*sonen(t-33.8,20,5)+.05*kork});
  q.scale.setScalar(1.02);q.position.set(DX,YB+.01,-1.35);
  const sal=[[[.72,.95,.25],[.98,1.42+.0*w,.45]],[[-.7,.66,.2],[-.72,.42,.35]]],yk=i=>{const z=i?1:-1;return[[z*.8,.92,.3],[z*1.06,1.36+.05*sin(t*26+i*2),.5]]};
  kol(0,...KP(sal[1],yk(0),kork),eu(0,0,.3));kol(1,...KP(sal[0],yk(1),kork),eu(0,0,-.3-.35*w*(1-fark)));if(t>TS+.05)q.visible=false;
  kova.position.set(.42,0,.95);
  const z=lerp(15.3,14.5,ss(33.05,36,t));kadra(cam,V(.05,2.3,z),V(.02,1.85,0),30,.385,0,.004*sin(t*2))};

 // === sus 36.02–37.95 ===
 const sus=(t,k,ag,cam)=>{temel('duvar');maske(99);const don=eo(36.02,36.22,t),par=ss(36.12,36.3,t)*(1-ss(37.5,37.64,t)*0),pat=ss(36.62,36.86,t)+.12*sonen(t-36.84,18,6),gor=ss(37.2,37.3,t)*(1-ss(37.5,37.6,t)),mas=ss(36.66,36.8,t),son=ss(37.52,37.62,t);
  beyn.position.set(1.0,0,1.25);beyn.scale.setScalar(1.06);beyn.rotation.y=-.1;kova.visible=false;
  const sag=mas*(1-gor)*(1-son),bx=sag?lerp(0,sin((t-36.68)*9)*.9,sag):0,p2=.03*sin(t*9);
  beyn.poz(t+.4,{x:-.03*par,y:0,esne:-.07*tepe(36.02,36.2,t)+.07*sonen(t-36.2,18,6)-.05*gor+.07*sonen(t-37.56,20,6),don:[.03,lerp(-.5,-.06,don)-.28*gor,-.07*par+.03*sin(t*4)],bak:[lerp(bx,-1,gor),lerp(.12*mas,.25,gor)],kapak:.28*(1-mas)*par+.0,kasY:.45*par+.5*mas+.5*gor,kas:-.35*mas-.3*gor,tek:.6*(1-mas),agiz:mas<.5?'o':gor>.5?'duz':son>.5?'gul':'o',a:mas<.5?.15:.05,
   el:[{p:L3([-1.0,.6,.3],[-.045,.68+.012*sin(t*22)*(1-mas),.86],par),r:[lerp(0,-.06,par),PI*.0+lerp(0,PI-.35,par),lerp(2.6,.1,par)],m:par>.35?'isaret':'ac',b:[-.42,-.34,.34]},{p:[.9,.55,-.25],r:[.4,0,2.6],m:'ac',b:[.3,-.05,-.05]}]});
  kur(t,{});q.position.set(-.95,.5,-1.45);q.rotation.y=.0;
  // yalnız pati duvardan çıkar: gövde duvarın arkasında
  const w=sin(t*13)*ss(36.85,36.95,t)*(1-gor),H=[.72+.05*w,1.35,lerp(.9,1.98,pat)-.12*gor],HH=[H[0]-.02,1.3,1.1];kol(1,HH,H,eu(.25,0,-.05-.45*w));q.kollar[1].el.scale.setScalar(1.75);
  const h=halka[0];h.visible=pat>.15;h.position.set(-.95+.71,.5+1.315,.012);h.scale.set(.62+.25*pat+.06*sonen(t-36.7,24,4),.62+.25*pat-.06*sonen(t-36.7,24,4),.6);
  kadra(cam,V(.62,1.75,lerp(10.4,9.9,ss(36.02,37.95,t))),V(.55,1.15,.6),30,.43,0,0)};

 // === iki 37.95–41.37 ===
 const iki=(t,k,ag,cam)=>{temel('iki');beyn.visible=false;gun.position.set(2.5,7,8);
  const ac=eo(38.0,38.25,t)+.12*sonen(t-38.2,17,6),ciks=ss(38.3,38.62,t)+.1*sonen(t-38.6,16,6),a=ss(39.26,39.72,t),b=ss(39.86,40.42,t),net=ss(40.5,40.75,t),sev=ss(40.5,40.62,t);
  const RA=lerp(1.04,1.72,a)*Math.max(0,ciks),RB=lerp(1.04,1.72,b)*Math.max(0,ciks),xa=lerp(-1.13,-.28,a)+.03*sonen(t-39.72,16,6),xb=lerp(1.13,.28,b)-.03*sonen(t-40.42,16,6);
  uI.aM.value.set(xa,BAZ,RA);uI.bM.value.set(xb,BAZ,RB);uI.aG.value.set(xa+lerp(-.2,-.2,a)*Math.min(1,ciks),BAZ+lerp(.52,.86,a)*Math.min(1,ciks),lerp(.27,.38,a)*Math.max(.001,ciks));uI.bG.value.set(xb+.26*Math.min(1,ciks),BAZ+lerp(.4,.5,b)*Math.min(1,ciks),lerp(.27,.36,b)*Math.max(.001,ciks));
  uI.net.value=net;uI.iz.value=ss(40.1,40.3,t)*(1-ss(40.75,41.05,t));uI.isin.value=clamp(ciks);
  dev.forEach((e,j)=>{const i=e.i,kay=j?b:a,tt=j?39.86:39.26,z=-.1*tepe(tt-.12,tt+.1,t)+.07*sonen(t-tt-.1,17,6)-.08*tepe(38,38.2,t)+.06*sonen(t-40.5,18,5),hop=.14*tepe(40.5,40.8,t)+.1*tepe(40.85,41.1,t);e.g.visible=true;e.g.position.set(i*.8,hop,.35);e.g.scale.set(1-z*.5,1+z,1-z*.5);e.k.rotation.z=i*-.05*sin(t*3+j);
   const px=j?xb:xa,kirp=Math.max(0,1-Math.abs(((t+.7+j*.0)%1.9)-.07)/.07),acik=clamp(ac)*(1-kirp)*(1-.0*sev),bx=clamp((px-i*.8)*.5,-.5,.5)*clamp(ciks),by=.1+.34*clamp(ciks);e.b.rotation.set(-by,bx+i*-.1,0,'YXZ');
   e.ust.rotation.x=lerp(1.25,-.62-.1*sev,acik);e.alt.rotation.x=lerp(PI-.0+1.25,PI+.62-.32*sev*1,acik);
   e.kas.position.set(0,GR*1.12+.05*acik+.05*tepe(tt,tt+.5,t),.36);e.kas.rotation.set(0,0,i*-.14)});
  kur(t+2,{agiz:sev*(.45+.35*Math.abs(sin(t*9))),gul:b>.5?1:.3,kas:-.3*(1-b),kasY:.2+.6*sev,dik:.1+.5*tepe(40.45,40.9,t),bak:[lerp(-.6,0,a)*(1-b)+.5*a*(1-b),-.1],kafa:[0,.06*sin(t*2)*(1-sev),.08*sin(t*7)*sev],esne:.1*sonen(t-40.5,17,5)});
  q.scale.setScalar(1.12);q.position.set(0,.47+.12*tepe(40.5,40.8,t),-2);
  for(const i of[0,1]){const z=i?1:-1;kol(i,...KP(DIN[i],[[z*.78,.82,.35],[z*.86,1.2+.06*sin(t*16+i*3),.72]],sev),eu(0,0,-z*.25));q.kollar[i].el.scale.setScalar(1+.35*sev)}
  kadra(cam,V(0,2.2,lerp(15.3,14.9,k)),V(0,1.36,-.6),30,.428)};

 // === kandir 41.37–43.1 ===
 const kandir=(t,k,ag,cam)=>{temel('stu');const gel=eo(41.37,41.6,t),ka=ss(42.15,42.3,t)*(1-ss(42.5,42.62,t)),salla=sin((t-41.37)*7.2);
  kur(t,{agiz:ag,gul:.3,kas:.55,kasY:.05,tek:1.1,kapak:.3,dik:.12+.2*tepe(41.4,41.8,t),bak:[.98,.0],kafa:[.05,.38,-.1+.03*sin(t*5)],esne:-.06*tepe(41.37,41.55,t)+.05*sonen(t-41.55,17,6)});
  q.position.set(-.78,0,0);q.rotation.y=.12;const nf=.02*sin(t*5);
  kol(0,[-.62,.62,.34],[.2,.74+nf,.66],eu(0,0,-1.45));kol(1,[.62,.64,.36],[-.24,.64+nf,.7],eu(0,0,1.5));
  q.bacak[1].rotation.x=-.45*Math.max(0,sin(t*12)); // sabırsız ayak
  beyn.position.set(.98,0,.25);beyn.scale.setScalar(1.0);beyn.rotation.y=.12;const ileri=.05*salla;
  beyn.poz(t+1.1,{x:ileri*.6,y:.035*Math.abs(salla),esne:.03*sin(t*14.4),don:[-.1,lerp(.25,.0,ka)+.05*salla,-.07*salla],bak:[lerp(.7,-1,ka),lerp(.8,.0,ka)],kasY:.9,kas:-.4,tek:.3,agiz:'o',a:.35+.3*Math.abs(sin(t*9)),
   el:[{p:[-.62,.58,-.42],r:[.3,0,2.4],m:'ac',b:[-.34,-.05,.0]},{p:[.62,.58,-.42],r:[.3,0,-2.4],m:'ac',b:[.34,-.05,.0]}],ayak:[[-.24,.0,.05,-.25*Math.max(0,salla)],[.24,0,.05,-.25*Math.max(0,-salla)]]});
  nota.forEach((n,i)=>{const f=((t-41.3)/1.05+i/3)%1,a=ss(0,.15,f)*(1-ss(.78,1,f));n.visible=t>41.45+i*.1&&a>.02;n.position.set(1.05+.5*f*(i%2?1:-.15)+.1*sin(f*9+i),1.55+1.05*f,.85);n.rotation.z=.25*sin(t*6+i*2);n.scale.setScalar(1.15*a)});
  kadra(cam,V(0,2.0,lerp(12.3,11.7,k)),V(.02,1.15,0),30,.42,0,0)};

 // === basa 43.1–46.78 === son kareler boş sarı stüdyo; kamera s1.atla'nın ilk karesiyle aynı
 const basa=(t,k,ag,cam)=>{temel('stu');beyn.visible=false;const gir=ss(43.1,43.4,t)+.16*sonen(t-43.36,15,6),cok=ss(45.9,46.05,t)*(1-ss(46.05,46.13,t)),u=clamp((t-46.07)/.36),hava=t>46.07,cik=ss(45.98,46.45,t),a=(t-43.3)*6.6;
  const b=ss(45.05,45.2,t)*(1-ss(45.7,45.85,t)); // "daha yavaş": avuç aşağı yatıştırır
  kur(t+.2,{agiz:hava?.8:ag,gul:1,kas:-.1,kasY:.35+.3*b+.5*cok,tek:.7*(1-b),dik:.15+.6*(hava?1:0)+.2*cok,bak:hava||cok>.4?[0,.9]:[0,0],kafa:[hava?-.15:-.03+.05*sin(t*6)+.12*cok,.07*sin(t*2.4),.08*sin(t*3.3)*(1-cok)],bac:hava?[.35,-.25]:[0,0],esne:hava?.26*(1-u*.4):-.32*cok+.05*sonen(t-43.3,16,5)+.018*sin(t*13.2)*(1-cik)});
  q.position.y=hava?u*(1.5+6.5*u):0;if(t>=46.5)q.visible=false;
  const par=[[.72,.86,.5],[.98+.17*cos(a),1.42+.17*sin(a),.62]],asa=[[.72,.66,.5],[.72,.72+.07*sin(t*13),.95]],yuk=i=>[[(i?1:-1)*.82,1.12,.15],[(i?1:-1)*.95,1.7,.25]],cmk=i=>[[(i?1:-1)*.75,.6,-.1],[(i?1:-1)*.85,.5,-.45]];
  let k1=KP(par,asa,b),k0=KP(DIN[0],[[-.66,.58,.1],[-.44,.48,.38]],1);k0=KP(k0,[[-.72,.66,.5],[-.72,.72+.07*sin(t*13),.95]],b);k1=KP(k1,cmk(1),cok);k0=KP(k0,cmk(0),cok);if(hava){const e=clamp(u*5);k1=KP(cmk(1),yuk(1),e);k0=KP(cmk(0),yuk(0),e)}
  kol(1,...k1,eu(-.9*b,0,-.1-.12*cos(a)*(1-b)));kol(0,...k0,eu(-.9*b,0,.2));const isr=false; // açık pati
  pati[1].par.visible=isr;pati[1].ayak.visible=!isr;q.kollar[1].el.scale.setScalar(isr?1.5:1.3);q.kollar[0].el.scale.setScalar(1+.3*b);
  const bo=gir*(1-cik);ok.visible=bo>.015;ok.position.set(0,1.42,-1.3);ok.scale.setScalar(Math.max(.01,bo));ok.rotation.z=(t-43.1)*2.1+2.6*cik*cik; // + yön = saatin tersi
  tozla(t-46.07,V(0,0,0),1.0,.45);
  const e=ss(45.4,46.5,t);kadra(cam,V(0,2.35,lerp(11.9,11.4,e)),V(0,1.2,0),30,lerp(.42,.41,e),0,0)};
 const fikir=(t,k,ag,cam)=>{basa(t,k,ag,cam);ok.visible=false}; // aynı oyun, oksuz
 return{s,boya,sus,iki,kandir,basa,fikir}}
