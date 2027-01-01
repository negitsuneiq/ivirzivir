// İP: Kürdan ipin ucunda (asili, donus), arkasında manastır (acil, tanit, kurdan), sonda çakılı dev kaya (final)
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {kurdan,KR} from './kurdan.js';
import * as SU from './sumela.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,S=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b);
const geri=(a,b,x)=>{const t=clamp((x-a)/(b-a)),c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2}; // hedefi aşıp oturur
const yay=(x,f=13,s=4.5)=>x<0?0:1-Math.exp(-s*x)*cos(f*x);      // 0 -> 1 yaylanarak
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
// --- kol: eli gövde içi noktaya götürür; yetmezse kol çizgi film gibi uzar (kemikler ayrı ayrı, el bozulmaz)
const A0=.27,B0=.25,Q=()=>new THREE.Quaternion();
const el=(q,i,p,bur=0)=>{const g=q.kollar[i],v=V(...p).sub(g.position),d=v.length(),u=Math.max(1,d/.5),a=A0*u,b=B0*u,th=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
 const h=V(0,-a-b*cos(th),b*sin(th)).normalize(),y=v.normalize();g.quaternion.setFromUnitVectors(h,y).premultiply(Q().setFromAxisAngle(y,bur));g.dirsek.rotation.set(-th,0,0);boy(q,i,u)};
const boy=(q,i,u)=>{const g=q.kollar[i],d=g.dirsek;g.children[0].scale.y=u;g.children[0].position.y=-.13*u;d.position.y=-.27*u;d.children[0].scale.y=u;d.children[0].position.y=-.1*u;g.el.position.y=-.25*u};
// elin gövdeye göre duruşu (Euler)
const elYon=(q,i,x,y,z)=>{const g=q.kollar[i];g.el.quaternion.copy(g.quaternion.clone().multiply(g.dirsek.quaternion).invert().multiply(Q().setFromEuler(new THREE.Euler(x,y,z))))};
// bir noktayı ekranda istenen yere (sx -1..1, f 0 üst..1 alt) koyacak biçimde kamerayı çevirir
const kadra=(cam,p,h,fov,f=.4,sx=0,yat=0)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat)};
const kure=(h,d,az,eg)=>V(h.x+d*sin(az)*cos(eg),h.y+d*sin(eg),h.z+d*cos(az)*cos(eg));
// --- üç kollu halat
function halat(par,r=.03,n=150){const m=[0xf2b544,0xe39a2e,0xf7cc6a].map(c=>std(c,.75)),q=new THREE.Group();par.add(q);const T=[0,1,2,3].map(i=>{const a=new THREE.Mesh(new THREE.BufferGeometry(),m[i%3]);a.castShadow=a.receiveShadow=true;a.frustumCulled=false;q.add(a);return a});
 const teli=(i,P)=>{T[i].geometry.dispose();T[i].geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),P.length*2,r*1.12,6,false)};
 // pts: yol; kop: {s: yol boyunca uzunluk, k:0..1} üçüncü tel s'te kopar
 q.kur=(pts,kop)=>{const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),l=c.getLength(),P=[[],[],[],[]],up=V(.31,.05,.95),x=V(0,0),y=V(0,0);for(let j=0;j<=n;j++){const f=j/n,p=c.getPointAt(f),tg=c.getTangentAt(f),s=f*l;x.crossVectors(up,tg).normalize();y.crossVectors(tg,x);for(let i=0;i<3;i++){const a=s*15+i*2.0944;let R=r*1.05,dx=0,dy=0,dz=0,hedef=i;
  if(kop&&kop.k>0){const e=s-kop.s,w=Math.exp(-((e/.5)**2));if(i==2){const b=.17*kop.k;if(Math.abs(e)<b)continue;hedef=e>0?3:2;const z=Math.exp(-(Math.abs(e)-b)/.13)*kop.k;dx=-z*.55+.07*z*sin(kop.t*23+e*9);dz=z*.3;dy=-Math.sign(e)*-z*.06}else R*=1-.35*w*kop.k}
  P[hedef].push(p.clone().addScaledVector(x,cos(a)*R).addScaledVector(y,sin(a)*R).add(V(dx,dy,dz)))}}
  for(let i=0;i<4;i++){T[i].visible=P[i].length>3;if(T[i].visible)teli(i,P[i])}};return q}
// --- ahşap kürdan: iki ucu sivri, merkezde tutulur
const kurdanG=(l,r)=>new THREE.LatheGeometry([[.0005,-l/2],[r*.55,-l*.4],[r,-l*.27],[r,l*.2],[r*.62,l*.38],[.0005,l/2]].map(p=>new THREE.Vector2(...p)),18);
const cizgiM=k=>{const m=new THREE.MeshBasicMaterial({color:0x14173a,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k};`)};m.customProgramCacheKey=()=>'s1c'+k;return m};
const ahsapCubuk=(l,r,par)=>{const q=new THREE.Group(),g=kurdanG(l,r);mesh(g,std(0xf0b765,.6,0,{emissive:0x8a5a20,emissiveIntensity:.18}),[0,0,0],q);q.add(new THREE.Mesh(g,cizgiM('.011')));par.add(q);return q};
const yildizT=tex(cv(256,256,g=>{g.translate(128,128);const r=g.createRadialGradient(0,0,0,0,0,120);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,240,170,.5)');r.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=r;g.fillRect(-128,-128,256,256);g.fillStyle='#fff';for(const[a,b]of[[124,11],[70,8]]){g.rotate(PI/4*(a<100));for(let i=0;i<4;i++){g.rotate(PI/2);g.beginPath();g.moveTo(-b,0);g.lineTo(0,-a);g.lineTo(b,0);g.fill()}}}));
const yildiz=par=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:yildizT,transparent:true,depthWrite:false,depthTest:false,fog:false}));par.add(q);q.renderOrder=9;return q};
const parla=(q,x,s,a=0)=>{const k=x<0?0:Math.min(1,x/.1)*Math.exp(-Math.max(0,x-.12)*2.6);q.visible=k>.02;q.scale.setScalar(s*(.35+.65*k));q.material.opacity=k;q.material.rotation=a+x*1.4};

export function ip(env){const s=new THREE.Scene(),is=SU.isik(s,env,14);
 // ışığı ve gölge kutusunu konuya taşı
 const isikAt=(h,r,x=-.55,y=.95,z=1.15)=>{const g=is.gunes,c=g.shadow.camera;g.position.copy(h).add(V(x,y,z).multiplyScalar(r*2));g.target.position.copy(h);c.left=c.bottom=-r;c.right=c.top=r;c.far=r*7;c.updateProjectionMatrix();g.shadow.normalBias=r*.002};
 // === DAĞ (ana dünya) ===
 const dag=new THREE.Group();s.add(dag);const r=SU.dagSahne({add:(...a)=>dag.add(...a),set background(v){s.background=v},set fog(v){s.fog=v}});
 // === UÇURUM: 1000 birim sağda, baş döndüren derin vadi ===
 const X0=1000,uc=new THREE.Group();uc.position.x=X0;s.add(uc);const DIP=-150,cx=z=>18*sin(z*.028+.6)+7*sin(z*.071),hy=(x,z)=>{const d=Math.abs(x-cx(z));return DIP+ss(7,110,d)*62+(fbm(x*.03+9,z*.03+4,3)-.45)*34*ss(8,40,d)};
 {const g=new THREE.PlaneGeometry(700,700,130,130).rotateX(-PI/2),p=g.attributes.position,c=[],R=[0x77bb58,0x4f9a55,0xa5cf6a,0x3f8a55].map(v=>new THREE.Color(v));for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hy(x,z));const k=R[0].clone().lerp(R[1],clamp(noise(x*.035,z*.035)*1.6-.3)).lerp(R[2],clamp(noise(x*.05+30,z*.05)*2.2-1.2)).lerp(R[3],clamp(noise(x*.02,z*.02+50)*1.5-.7));c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();mesh(g,std(0xffffff,.95,0,{vertexColors:true}),[0,0,0],uc).castShadow=false}
 const serit=(w,y,m,of=0)=>{const n=160,P=[],I=[],U=[];for(let i=0;i<=n;i++){const z=-340+i/n*680,x=cx(z)+of*(1+.25*sin(z*.05));for(const e of[-1,1]){P.push(x+e*w*(.5+.1*sin(z*.13+e)),y||hy(x,z)+1,z);U.push(e*.5+.5,i/n*40)}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();m.side=THREE.DoubleSide;const q=mesh(g,m,[0,0,0],uc);q.castShadow=false;return q};
 serit(17,DIP+1.6,std(0xe9dcae,.95));const suT=tex(cv(64,256,g=>{g.fillStyle='#35aee6';g.fillRect(0,0,64,256);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3;for(let i=0;i<9;i++){const x=6+(i*23)%52,y=(i*61)%256;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+28);g.stroke()}}));serit(12,DIP+2.1,std(0xffffff,.25,0,{map:suT,emissive:0x1577aa,emissiveIntensity:.3}));
 seed(9);uc.add(SU.orman(1500,()=>{let x,z;do{x=(rnd()-.5)*230;z=(rnd()-.75)*260}while(Math.abs(x-cx(z))<14||noise(x*.05+30,z*.05)>.66);return[x,hy(x,z)-.5,z,6+rnd()*5]}));
 {const dv=std(0xfff0d2,.9),ct=std(0xe0532f,.8);for(const[z,o]of[[-38,17],[-48,20],[-44,-17],[-62,18],[-70,-18],[-28,-18],[-84,19],[-18,19]]){const x=cx(z)+o,h=new THREE.Group();h.position.set(x,hy(x,z),z);h.rotation.y=z;uc.add(h);mesh(new THREE.BoxGeometry(6,4,4.5),dv,[0,2,0],h);const c=mesh(new THREE.ConeGeometry(4.6,3,4).rotateY(PI/4),ct,[0,5.4,0],h);c.scale.z=.8}}
 const duv=SU.kayalik({x0:-130,x1:150,y0:-165,y1:40,nx:150,ny:120,tohum:3});duv.rotation.y=PI/2;duv.position.x=-27;uc.add(duv);
 for(const[x,z,w,h]of[[-150,-420,120,150],[10,-480,120,165],[170,-400,110,140]])mesh(new THREE.ConeGeometry(w,h,7,1),std(0x86b0a8,1,0,{flatShading:true}),[x,DIP+h/2-20,z],uc).castShadow=false;
 const bul=[[-9,-62,-34,7],[14,-46,-38,6],[3,-92,-52,11],[24,-80,-16,9],[-16,-30,-44,4],[13,-24,-60,6]].map(([x,y,z,k],i)=>{const b=SU.bulut(k,i+2);b.position.set(x,y,z);uc.add(b);b.x0=x;return b});
 // === KÜRDAN + koşum + halat ===
 const sal=new THREE.Group(),H=9;s.add(sal);const q=kurdan();sal.add(q);const ht=halat(sal);
 const km=std(0x2f6fd6,.6),mt=std(0xdfe5ea,.25,.85),kem=new THREE.Group();q.govde.add(kem);{const k=mesh(new THREE.TorusGeometry(.445,.05,12,48).rotateX(PI/2),km,[0,.6,0],kem);k.scale.set(1,1.25,.94);k.add(new THREE.Mesh(k.geometry,cizgiM('.014')));for(const e of[-1,1]){const b=mesh(new THREE.TorusGeometry(.135,.028,8,24),km,[e*.2,.33,.0],kem);b.rotation.set(PI/2,e*.35,0)}}
 const KN=[.17,.6,.47];const kar=mesh(new THREE.TorusGeometry(.065,.018,8,24),mt,KN,kem);kar.scale.y=1.35;
 // işaret parmağı (yalnız gerekince)
 const par=q.kollar.map((g,i)=>{const m=q.kollar[0].el.children[0].material,p=new THREE.Group(),c=new THREE.CapsuleGeometry(.04,.14,6,12);mesh(c,m,[0,.15,0],p);const o=new THREE.Mesh(c,cizgiM('.013'));o.position.y=.15;p.add(o);g.el.add(p);return p});
 const cub=ahsapCubuk(1.15,.05,s),agCub=ahsapCubuk(.62,.03,q.kafa);agCub.position.set(.2,-.38,.72);
 const yl=[0,1,2,3,4,5,6].map(()=>yildiz(s));const ter=[...Array(7)].map(()=>{const g=new THREE.LatheGeometry([[.0005,-.06],[.045,-.045],[.058,0],[.035,.06],[.0005,.13]].map(p=>new THREE.Vector2(...p)),12);const m=mesh(g,std(0x8fe0ff,.15,0,{emissive:0x2a9ad0,emissiveIntensity:.4}),[0,0,0],sal);m.castShadow=false;return m});
 const toz=[...Array(9)].map(()=>puff(0xf4dfae,.3,sal));
 const KG=[.84,1.06,.5]; // ipi tutan elin gövdedeki yeri
 // her çekimin başında: herkes sıfırlanır
 const sahne=(u,t)=>{dag.visible=!u;uc.visible=!!u;s.fog.color.set(u?0xcfe6ea:0xdfe3d4);s.fog.near=u?80:110;s.fog.far=u?560:420;[cub,agCub,...par,...yl,...ter,...toz].forEach(o=>o.visible=false);ht.visible=true;r.dev.visible=true;fin.visible=false;for(const i of[0,1]){boy(q,i,1);q.kollar[i].el.rotation.set(0,0,0);q.kollar[i].el.scale.setScalar(1);q.bacak[i].rotation.z=0}r.ruzgar(t);bul.forEach((b,i)=>b.position.x=b.x0+sin(t*.5+i*2)*2+(t-1.5)*(i%2?1.6:-1.3))};
 // asılı poz. o: {nok: tutuş noktası dünya, sx,sz salınım, rot:[x,y,z], poz, serbest:[x,y,z] boş el, bur, kop}
 const as=(t,o)=>{sal.position.copy(o.nok).add(V(0,H,0));sal.rotation.set(o.sz||0,0,o.sx||0);q.position.set(0,0,0);q.rotation.set(...o.rot,'YXZ');q.poz(t+(o.kirp||0),{ruzgar:.5,...o.poz});const G=o.tut||KG;el(q,1,G,.5);elYon(q,1,0,-.4,.15);if(o.el)el(q,0,o.el,o.bur??-.5);
  sal.updateMatrixWorld(true);const gp=p=>sal.worldToLocal(q.govde.localToWorld(V(...p)));const d=gp(G).sub(V(0,-H-(o.dus||0),0));q.position.sub(d);sal.updateMatrixWorld(true);
  const a=gp(KN),b=gp(G),m=gp([(KN[0]+G[0])/2+.02,lerp(KN[1],G[1],.5)-.16,.68]);ht.kur([a,m,b.clone().add(V(-.03,-.1,.03)),b,b.clone().add(V(0,.25,0)),V(0,lerp(b.y,-2,.4),0),V(0,-2,0)],o.kop);return sal.localToWorld(gp([0,1.45,0]))};
 const terle=(t,n,g=1)=>{for(let i=0;i<n;i++){const x=((t*1.5+i/n*1.0)%1+1)%1,e=i%2?1:-1,m=ter[i];m.visible=g>.05;const h=q.kafa.getWorldPosition(V(0,0));sal.worldToLocal(h);m.position.set(h.x+e*(.72+x*.75),h.y+.45+.25*(i%3)+x*.9-x*x*1.5,h.z+.45);m.rotation.z=-e*(.9-x*-1.3);m.scale.setScalar(g*1.5*sin(PI*clamp(x*1.05)))}};

 // 0–2.45
 const U=V(X0+1.0,0,0);
 const asili=(t,k,agz,cam)=>{sahne(1,t);const asg=t<.95?1:t<1.1?1-ss(.95,1.1,t):ss(1.85,1.95,t)*(1-ss(2.2,2.3,t)),w=t*11;
  const b=as(t,{kirp:.89,nok:U,sx:.07*sin(t*2.6+.6),sz:.05*sin(t*1.9),rot:[-.86+.06*sin(t*5),.12+.3*sin(t*2.1+.4),-.2+.12*sin(t*3.1)],el:[-.84+.12*cos(w),.98+.42*sin(w),.72+.2*cos(w)],poz:{agiz:agz*.95+.16,gul:-1,kas:-.75,kasY:1.1,dik:.8,bak:[.1*sin(t*9),lerp(.15,-1,asg)],kafa:[-.16+.1*asg,.1*sin(t*7),.07*sin(t*23)],bac:[.95*sin(t*13),-.95*sin(t*13)],ruzgar:1,esne:.05*sin(t*8)}});terle(t,6);
  const e=ss(0,2.45,t);isikAt(U,4.5);kadra(cam,kure(b,lerp(6.7,5.6,ss(0,1,e)),lerp(-.16,.2,e),lerp(1.0,.86,e)),b,44,.41,-.07,.1*sin(t*2.2+.4))};
 // 2.45–3.7  "pıt" 2.5
 const donus=(t,k,agz,cam)=>{sahne(1,t);const x=t-2.5,d=.5*yay(x),z=clamp(x/.09),kor=ss(0,.08,x)*(1-ss(.5,.65,x));
  const b=as(t,{nok:U,dus:d,sx:.03*sin(t*3)+.05*sonen(x,9,2),sz:0,rot:[-.12-.25*sonen(x,11,4),.08,-.12+.16*sonen(x,10,3)],el:L3([-.8,.75,.7],[-.98,1.3+.12*sin(t*26),.72],ss(0,.1,x)),kop:{s:3.0,k:z,t},poz:{agiz:Math.max(agz,.75*kor),gul:-1,kas:-.8,kasY:1.3,dik:.5+.5*z,bak:[.75*kor,lerp(.1,.95,kor)],kafa:[-.2*kor,.22*kor,-.1*kor+.03*sin(t*40)*z],bac:[-.5+.5*sonen(x,14,3),.35-.6*sonen(x,14,3)],esne:.22*sonen(x,16,4.5)-.0,ruzgar:.8}});
  terle(t,6,ss(.1,.3,x));const C=V(0,-H+1.9-d*.0,0);toz.forEach((p,i)=>{const a=i*2.4,m=eo(0,.5,x);p.visible=x>0&&x<.5;p.position.set(cos(a)*m*.7,C.y-.3+sin(a)*m*.5,.15);p.scale.setScalar(.25+m*.5);p.material.opacity=.9*(1-x/.5)});
  isikAt(U,4.5);const sb=V(U.x-.55,.55-.25*ss(0,.5,x),0),sr=.05*sonen(x,60,9);kadra(cam,kure(sb,lerp(7.6,6.7,ss(2.45,3.7,t)),.1,.42),sb.clone().add(V(0,sr,0)),42,.42,0,.03*sonen(x,30,5))};
 // 3.7–6.05 manastır açılışı. Son kamera C1, Kürdan ekranda ona göre yerleşir
 const C1=V(3,-7,84),MN=V(0,7.5,-3),tc=new THREE.PerspectiveCamera(46,9/16,.1,2000);kadra(tc,C1,MN,46,.3);tc.updateProjectionMatrix();tc.updateMatrixWorld();const bak1=V(.02,1-2*.515,.5).unproject(tc).sub(C1).normalize(),KH=C1.clone().addScaledVector(bak1,9.6),KN1=KH.clone().add(V(.84,-.42,.4));
 const acil=(t,k,agz,cam)=>{sahne(0,t);const e=ss(3.74,5.0,t),ee=e,g=geri(4.3,4.62,t),bk=ss(4.35,4.55,t)*(1-ss(5.0,5.15,t)),v=.1*sin(t*13);
  const b=as(t,{nok:KN1,sx:.035*sin(t*2.2),sz:.02*sin(t*1.7),rot:[-.02,lerp(.85,-.02,ss(3.8,4.6,t)),-.1+.05*sin(t*2.6)],el:L3([-.6,.75,.55],[-1.3,1.72+v,-.05],g),poz:{agiz:agz,gul:1,kasY:.5+.5*bk,tek:.6,dik:.25+.5*(1-ss(4,4.6,t)),bak:[-.7*bk,.8*bk],kafa:[-.12*bk,-.5*bk,.1*sin(t*3)],bac:[.3*sin(t*4),-.3*sin(t*4)]}});
  par[0].visible=g>.3;elYon(q,0,-.25,0,.35+.12*sin(t*13));
  isikAt(KH,4.5);const d1=C1.clone().sub(KH),D=d1.length(),az=Math.atan2(d1.x,d1.z),eg=Math.asin(d1.y/D),p=kure(KH,lerp(5,D,ee*ee*(.4+.6*ee))-1.6*ss(4.9,6.05,t),az+(1-ee)*1.25,lerp(.12,eg,ee));
  kadra(cam,p,b.clone().lerp(KH,ee),lerp(40,46,ee)-2.5*ss(4.9,6.05,t),lerp(.4,.515,ee),.02*ee+.04*sin((t-4.9)*1.6)*ee,.02*sin(t*1.8))};
 const YK=KN1; // tanit + kurdan aynı yerde
 const tanit=(t,k,agz,cam)=>{sahne(0,t);s.fog.near=35;s.fog.far=270;const g=geri(6.1,6.35,t),kz=geri(7.05,7.3,t),kc=clamp(kz),w=sin(t*15),gk=ss(6.55,6.62,t)*(1-ss(6.9,6.97,t)),sl=sin((t-7.1)*19);
  const b=as(t,{nok:YK,sx:.03*sin(t*2.4),rot:[lerp(-.05,.1,kz),.06+.05*sin(t*2)-.05*kz,-.1+.05*sin(t*3)+.05*kc*sl*.5],el:L3([-.7,.8,.5],L3([-1.0+.12*w,1.42,.42],[-.72+.12*sl,1.06,.95],kz),g),poz:{agiz:agz,gul:lerp(1,.3,kc),kas:lerp(-.2,1,kz),kasY:lerp(.7,-.5,kz),dik:.12+.6*kc*.7,bak:[0,.05],kafa:[lerp(-.08,.12,kz),.05*kc*sl,lerp(.16*sin(t*5),0,kc)],bac:[.35*sin(t*5),-.35*sin(t*5)],esne:.1*sonen(t-7.08,16,5)}});
  const kp=q.goz[0].kapak;if(gk>.02){kp.visible=true;kp.rotation.x=lerp(-1.25,1.45,gk)}
  if(kc>.5){par[0].visible=true;elYon(q,0,.15,0,-sl*.5)}else elYon(q,0,0,0,-w*.45);
  const h=V(YK.x-.84,YK.y+.36,YK.z-.4).lerp(b,.35);isikAt(h,4.5);kadra(cam,kure(h,lerp(7.1,6.5,eo(6.05,7,t))-.35*kc,-.2+.12*k,-.06),h,40,.42,.02,.02*sin(t*2))};
 const kurdanS=(t,k,agz,cam)=>{sahne(0,t);s.fog.near=35;s.fog.far=270;const ara=ss(8.05,8.3,t),cek=geri(8.85,9.1,t),uz=geri(9.72,9.95,t),uc1=clamp(uz),kr=ara*(1-clamp(cek)),w=sin(t*24);
  const arka=[-.86+.05*w,1.36+.06*sin(t*31),-.12],goster=[-.62,1.0,.78],ileri=[-.34,.74+.03*sin(t*9),1.7];
  const b=as(t,{nok:YK,sx:.03*sin(t*2.4),rot:[.02+.1*uz,lerp(.05,.22,kr)+.04*sin(t*2)-.1*uc1,-.1+.04*sin(t*3)],el:L3(L3([-.72,1.06,.9],arka,ara),L3(goster,ileri,uz),clamp(cek)),poz:{agiz:agz,gul:1,kas:lerp(-.1,.25,uc1),kasY:.3+.7*clamp(cek)*(1-uc1)+.2*uc1,tek:lerp(.8,.5,uc1),dik:.12+.5*kr*(.6+.4*w),bak:L3(L3([-.95,-.1],[-.85,-.35],clamp(cek)),[0,.05],uc1),kafa:[lerp(.0,.06,uz),lerp(-.28*kr,-.22,clamp(cek))*(1-uc1)+.05*uc1,.14*kr+.04*w*kr-.06*uc1],bac:[.3*sin(t*4),-.3*sin(t*4)],esne:.1*sonen(t-9.74,15,5)}});
  const e=q.kollar[0].el;e.scale.setScalar(1+.12*uc1);elYon(q,0,lerp(-.3,.12,uc1),0,lerp(.5,.3+.05*sin(t*6),uc1)+.5*(1-clamp(cek)));
  cub.visible=t>8.45;e.updateWorldMatrix(true,false);const u=V(0,lerp(-.05,.28,clamp(cek)),.07).applyMatrix4(e.matrixWorld);cub.position.copy(u);e.getWorldQuaternion(cub.quaternion);if(cek<1)cub.scale.setScalar(.9);else cub.scale.setScalar(1);
  cub.updateMatrixWorld();const tp=V(0,.56,.03).applyMatrix4(cub.matrixWorld);yl[0].position.copy(tp);parla(yl[0],t-9.93,1.5);yl[1].position.copy(tp);if(t>10.45)parla(yl[0],t-10.5,1.1,.5);yl[1].position.copy(V(.03,.1,.05).applyMatrix4(cub.matrixWorld));parla(yl[1],t-10.15,.4,.4);
  const h=V(YK.x-.84,YK.y+.36,YK.z-.4).lerp(b,.35);isikAt(h,4.5);kadra(cam,kure(h,lerp(5.7,6.1,ss(8,9.6,t))-.25*ss(9.72,11.4,t),.2-.24*ss(9.2,10,t)+.1*ss(10.1,11.4,t),-.03),h,40,.405,.02+.05*uc1,.02*sin(t*2)+.02*sonen(t-9.95,35,7))};

 // === FİNAL: çakılı dev kaya ===
 const fin=new THREE.Group();dag.add(fin);const FK=V(-27,12,0);FK.z=SU.kayaZ(-27,12)+1.9;const ky=SU.devkaya(2.8,2);ky.position.copy(FK);fin.add(ky);ky.updateMatrixWorld(true);
 const rc=new THREE.Raycaster(),ust=(x,z)=>{rc.set(V(x,FK.y+12,z),V(0,-1,0));const h=rc.intersectObject(ky)[0];return h?h.point.y:FK.y};const on=(x,y)=>{rc.set(V(x,y,FK.z+15),V(0,0,-1));const h=rc.intersectObject(ky)[0];return h?h.point:V(x,y,FK.z)};
 const cel=new THREE.MeshPhysicalMaterial({color:0xc9d4de,roughness:.24,metalness:.8,clearcoat:.5}),kz=[[-1.85,.55],[0,.8],[1.85,.5],[-1.05,-1.0],[1.0,-1.1]].map(([x,y],i)=>{const p=on(FK.x+x,FK.y+y),g=new THREE.Group();g.position.copy(p);g.rotation.set(.1,.0+x*.05,0);fin.add(g);const l=16,R=.2,c=new THREE.LatheGeometry([[R,-13],[R,1.5],[R*.5,2.15],[.001,2.9]].map(a=>new THREE.Vector2(...a)),24).rotateX(PI/2);mesh(c,cel,[0,0,0],g);g.add(new THREE.Mesh(c,cizgiM('.03')));mesh(new THREE.CylinderGeometry(.46,.5,.16,6).rotateX(PI/2),std(0xf0a22e,.5,.3),[0,0,.02],g);g.uc=V(0,0,2.85).applyEuler(g.rotation).add(p);return g});
 const OT=V(FK.x-.55,0,FK.z+.75);OT.y=ust(OT.x,OT.z);
 const final=(t,k,agz,cam)=>{sahne(0,t);r.dev.visible=false;fin.visible=true;sal.position.set(0,0,0);sal.rotation.set(0,0,0);
  const gs=ss(67.75,67.95,t)*(1-ss(69.2,69.5,t)),gz=geri(69.72,69.92,t)*(1-ss(70.22,70.36,t)),by=ss(69.3,69.75,t),dx=t-70.3,sok=ss(70.3,70.42,t),yn=ss(70.95,71.1,t)*(1-ss(71.35,71.5,t)),tr=sin(t*5),om=geri(71.6,71.85,t);
  q.position.copy(OT).add(V(0,-.13,0));q.rotation.set(-.04,lerp(.5,.3,by),0,'YXZ');
  q.poz(t+1.09,{agiz:agz,gul:sok>.5&&t<71.65?-1:1,kas:lerp(.15*by,-.8,sok),kasY:lerp(.35-.5*by,1.2,sok),tek:by*(1-sok),kapak:.5*by*(1-sok),dik:.1+.9*sok*(1-.4*ss(71.4,72,t)),bak:sok>.5?[lerp(.9,0,1-yn),lerp(-.9,.1,1-yn)]:[gs*sin(t*4)*.6,-.45*gs],kafa:[lerp(-.1*by,.05,sok)+.15*gs,.25*gs*sin(t*4)+.35*yn,.12*by*(1-sok)+.05*tr*gs],egil:-.14,bac:[-1.5+.2*sin(t*6),-1.5-.2*sin(t*6)],gozlukY:.5*by*(1-clamp(gz)),esne:.14*sonen(dx,17,5)-.07*clamp(om),ruzgar:.25});
  q.bacak[0].rotation.z=-.15;q.bacak[1].rotation.z=.15;
  el(q,1,L3([.72,.45,-.1],[.95,.62+.13*sin(t*9),.6],gs).map((v,i)=>lerp(v,[.82,1.02+.03*sin(t*7),.55][i],om)),.5);el(q,0,L3(L3([-.72,.45,-.1],[-.95,.62-.13*sin(t*9),.6],gs),[-.6,1.33,.8],clamp(gz)).map((v,i)=>lerp(v,[-.82,1.02+.03*sin(t*7),.55][i],om)),-.6);par[0].visible=gs>.4||gz>.4;par[1].visible=gs>.4;elYon(q,1,.5,0,-2.3);elYon(q,0,lerp(.5,.2,clamp(gz)),0,clamp(gz)>.3?-.45:2.3);for(const i of[0,1])q.kollar[i].el.scale.setScalar(1+.35*gs);
  agCub.visible=by>.05;agCub.scale.setScalar(Math.max(.01,geri(69.3,69.6,t)));agCub.rotation.set(.75,0,-.95+.14*sin(t*8)*(1-sok)-.55*sok);agCub.position.set(.09,-.36,.67).add(V(0,.25,0).applyEuler(agCub.rotation));
  kz.forEach((g,i)=>{yl[i+1].position.copy(g.uc);parla(yl[i+1],t-67.95-i*.16,1.9,i)});
  const h=q.kafa.getWorldPosition(V(0,0));isikAt(FK.clone().lerp(h,by),lerp(9,5,by));
  // ip: önce yukarı gergin, sonra "pıt" düşer
  q.updateWorldMatrix(true,true);const a=q.govde.localToWorld(V(...KN));ipciz(t,a,dx);
  const K0=V(FK.x-.1,OT.y+.35,FK.z+.5),p0=kure(K0,lerp(17.5,13.5,ss(66.9,69,t)),lerp(.95,.5,ss(66.9,69.2,t)),.2),p1=kure(h,6.5-.3*ss(69.7,70.3,t)+.6*sok,.5,.1),e=ss(69.15,69.7,t);kadra(cam,p0.lerp(p1,e),K0.lerp(h,e),lerp(44,40,e),lerp(.39,.41,e),lerp(.12,-.08,e)-.1*ss(70.34,70.85,t),.015*sin(t*2)+.02*sonen(dx-.45,30,6))};
 // final ipi: yanından yukarı gergin; sonra üst ucu boşalır, kayaya kangal olup yığılır
 const YN=V(cos(.5),0,-sin(.5)),KB=OT.clone().addScaledVector(YN,1.18).add(V(0,0,.15)),kang=[...Array(41)].map((_,i)=>{const a=i*.62,R=.34+.05*sin(i*1.7),x=KB.x+cos(a)*R,z=KB.z+sin(a)*R;return V(x,ust(x,z)+.05+i*.0085,z)});
 const ipciz=(t,a,dx)=>{const P=[a,a.clone().addScaledVector(YN,.28).add(V(.12,-.1,.2))],x=Math.max(0,dx);for(let i=0;i<=40;i++){const c=kang[i],h0=i/40*(x>0?7:13),top=V(KB.x-YN.x*.2+.03*sin(t*3+i*.2)*(i/8),KB.y0+.25+h0-15*x*x,KB.z-YN.z*.2),e=x>0?ss(1.1,0,top.y-c.y):0;if(x>0)top.x+=.18*sin(i*.9+t*9)*Math.min(1,x*3);top.y=Math.max(top.y,c.y);P.push(x>0?top.lerp(c,e):top)}ht.kur(P)};KB.y0=ust(KB.x,KB.z);
 return{s,asili,donus,acil,tanit,kurdan:kurdanS,final}}
