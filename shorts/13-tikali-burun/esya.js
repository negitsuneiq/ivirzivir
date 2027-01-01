// Ortak eşya: beyin(), sapka(), buyutec(), olcer() + yardımcılar
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,puff} from './lib.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {kurdan,KR} from './kurdan.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0),LC=0x14173a;
export const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
export const tepe=(a,b,x)=>sin(PI*clamp((x-a)/(b-a)));
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const cizM={};const cizgiM=k=>{if(cizM[k])return cizM[k];const m=new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k};`)};m.customProgramCacheKey=()=>'s3ciz'+k;return cizM[k]=m};
export const cizili=(g,m,p,par,k='.018')=>{const q=mesh(g,m,p,par);if(k)q.add(new THREE.Mesh(g,cizgiM(k)));return q};
export const parlak=(c,r=.35,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.7,clearcoatRoughness:.25,...o});
export const duzM=(c,o={})=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false,...o});
export const kadra=(cam,p,h,fov,f=.4,sx=0,yat=0)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat)};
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
export function beyin(){const b=new THREE.Group(),gv=b.govde=new THREE.Group();b.add(gv);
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

// ============ DEDEKTİF ŞAPKASI ============ q.kafa.add(sapka())
export function sapka(){const h=new THREE.Group();h.position.set(0,.47,-.06);h.rotation.x=-.1;h.scale.setScalar(1.04);const k=parlak(0x8a5630,.75,{clearcoat:.1,side:THREE.DoubleSide});
 const p=(a)=>new THREE.LatheGeometry(a.map(v=>new THREE.Vector2(...v)),56);
 const g=p([[.0005,.6],[.2,.62],[.42,.66],[.55,.6],[.62,.4],[.68,.12],[.7,.02]]);{const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i);if(y>.3){const e=ss(.3,.62,y);q.setY(i,y-.17*e*Math.exp(-((x/.16)**2)));q.setX(i,x*(1-.16*e*ss(-.1,.6,z)))}}g.computeVertexNormals()}
 cizili(g,k,[0,0,0],h,'.02');
 const b=p([[.66,.03],[.8,.0],[.98,.0],[1.08,.04],[1.1,.07],[1.07,.07],[.97,.035],[.8,.04],[.66,.07]]);{const q=b.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);q.setY(i,q.getY(i)+.13*(x/1.1)**2-.05*ss(.3,1.1,z))}b.computeVertexNormals()}
 cizili(b,k,[0,0,0],h,'.018');cizili(p([[.69,.03],[.715,.05],[.7,.17],[.67,.19]]),parlak(0x1b1f4b,.5),[0,0,0],h,'.01');return h}
// ============ BÜYÜTEÇ ============ sapın tutulan yeri 0,0,0; mercek merkezi y=.62, yarıçap .3; önü +Z
export function buyutec(){const h=new THREE.Group();cizili(new THREE.CapsuleGeometry(.06,.34,8,18),parlak(0xee6c4d,.35),[0,0,0],h,'.014');cizili(new THREE.CylinderGeometry(.035,.035,.14,14),std(0xd9dee8,.25,.8),[0,.27,0],h,'.01');cizili(new THREE.TorusGeometry(.3,.045,16,52),std(0xf3c34a,.25,.75),[0,.62,0],h,'.014');
 const c=mesh(new THREE.CircleGeometry(.29,48),new THREE.MeshPhysicalMaterial({color:0xcfeaff,transparent:true,opacity:.2,roughness:.05,depthWrite:false,side:THREE.DoubleSide}),[0,.62,0],h);c.castShadow=false;const r=mesh(new THREE.TorusGeometry(.22,.016,8,20,.9),duzM(0xffffff,{transparent:true,opacity:.75}),[0,.62,.02],h);r.rotation.z=1.9;r.castShadow=false;h.cam=c;return h}
// ============ BURUN ÖLÇER ============ o.set(v,[titreme]) v: 0 tıkalı .. 1 açık. Merkezi 0,0,0, kadran yarıçapı .5, önü +Z
export function olcer(){const h=new THREE.Group();const d=tex(cv(512,512,g=>{g.fillStyle='#fdf6e6';g.fillRect(0,0,512,512);g.translate(256,290);const A=Math.PI;for(const[a,b,c]of[[1,1.36,'#ff5a4a'],[1.36,1.64,'#ffc93c'],[1.64,2,'#4fd37a']]){g.beginPath();g.arc(0,0,178,A*a,A*b);g.lineWidth=62;g.strokeStyle=c;g.stroke()}g.strokeStyle='#14173a';g.lineWidth=8;for(let i=0;i<=10;i++){const a=A*(1+i/10);g.beginPath();g.moveTo(Math.cos(a)*146,Math.sin(a)*146);g.lineTo(Math.cos(a)*(i%5?170:190),Math.sin(a)*(i%5?170:190));g.stroke()}g.font='900 50px Inter';g.textAlign='center';g.fillStyle='#d93025';g.fillText('TIKALI',-112,92);g.fillStyle='#1f9d4d';g.fillText('AÇIK',118,92)}));
 cizili(new THREE.CylinderGeometry(.56,.56,.2,64).rotateX(PI/2),parlak(0x1f8f96,.35),[0,0,-.08],h,'.022');cizili(new THREE.TorusGeometry(.53,.055,18,64),std(0xf3c34a,.28,.7),[0,0,.03],h,'.014');const y=mesh(new THREE.CircleGeometry(.5,64),new THREE.MeshStandardMaterial({map:d,roughness:.5,emissive:0xffffff,emissiveMap:d,emissiveIntensity:.18}),[0,0,.03],h);y.castShadow=false;
 const ib=new THREE.Group();ib.position.set(0,-.033,.06);h.add(ib);const ig=new THREE.Shape();ig.moveTo(-.032,-.07);ig.lineTo(.032,-.07);ig.lineTo(.006,.35);ig.lineTo(-.006,.35);ig.closePath();const im=mesh(new THREE.ExtrudeGeometry(ig,{depth:.02,bevelEnabled:false}),parlak(0x14173a,.4),[0,0,0],ib);im.castShadow=false;const gb=mesh(new THREE.CylinderGeometry(.055,.055,.05,24).rotateX(PI/2),parlak(0xee6c4d,.3),[0,0,.02],ib);gb.castShadow=false;
 h.lamba=mesh(S(.07,20,14),new THREE.MeshStandardMaterial({color:0xff5a4a,emissive:0xff2a1a,emissiveIntensity:1}),[0,.66,-.03],h);h.ibre=ib;h.set=(v,tit=0)=>{ib.rotation.z=(0.5-clamp(v,-.03,1.03))*PI*.92+tit;const a=v>.6;h.lamba.material.color.set(a?0x4fd37a:0xff5a4a);h.lamba.material.emissive.set(a?0x18a84a:0xff2a1a)};h.set(0);return h}
// ============ DENEME ============
export function vitrin(env){const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;s.background=new THREE.Color(0x10142e);const l=new THREE.DirectionalLight(0xfff0d8,2.6);l.position.set(3,6,6);l.castShadow=true;s.add(l);const q=kurdan();q.kafa.add(sapka());q.position.x=-1.3;s.add(q);const b=beyin();b.position.set(1.2,0,0);s.add(b);const o=olcer();o.position.set(1.1,2.9,0);s.add(o);const m=buyutec();q.kollar[1].el.add(m);m.rotation.x=PI;
 return{s,upd(t,cam){q.rotation.y=t*.7;q.poz(t,{sol:[-1.9,.3,-.6]});b.poz(t,{agiz:'ac',a:.7});o.set(t%2?1:0);cam.fov=34;cam.position.set(0,1.9,8.6);cam.lookAt(0,1.75,0)}}}
