// STÜDYO: sarı sonsuz fon. atla, burun, dik (telefon), uzat, kapat (sol göz ekranda solda: goz[0]), bak (artı solda)
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,puff} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan,KR} from './kurdan.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0);
const geri=(a,b,x,c=1.9)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2}; // hedefi aşıp oturur
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const yay=(x,f=16,s=7)=>x<0?0:1-Math.exp(-s*x)*cos(f*x);
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const tepe=(a,b,x)=>sin(PI*clamp((x-a)/(b-a)));
const cizgiM=k=>{const m=new THREE.MeshBasicMaterial({color:0x14173a,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k};`)};m.customProgramCacheKey=()=>'s1ciz'+k;return m};
const cizili=(g,m,p,par,k='.018')=>{const q=mesh(g,m,p,par);q.add(new THREE.Mesh(g,cizgiM(k)));return q};
// bir noktayı ekranda istenen yere (sx -1..1, f 0 üst..1 alt) koyacak biçimde kamerayı kurar
const kadra=(cam,p,h,fov,f=.4,sx=0,yat=0)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat)};

export function studyo(env){
 const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;s.background=new THREE.Color(0xf7c948);s.fog=new THREE.Fog(0xf7c948,14,34);
 const gun=new THREE.DirectionalLight(0xfff0d8,2.3);gun.position.set(3,7,9);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);const sc=gun.shadow.camera;sc.left=sc.bottom=-6;sc.right=sc.top=6;sc.near=1;sc.far=30;gun.shadow.normalBias=.015;gun.shadow.radius=4;s.add(gun);
 // yer: renk tam 0xf2b93a kalsın diye ışıksız; gölge ayrı, şeffaf düzlemde
 const duzlem=new THREE.PlaneGeometry(120,120).rotateX(-PI/2),zem=new THREE.Mesh(duzlem,new THREE.MeshBasicMaterial({color:0xf2b93a,toneMapped:false}));zem.position.y=-.012;s.add(zem);
 const gol=new THREE.Mesh(duzlem,new THREE.ShadowMaterial({color:0x7a3d00,opacity:.3}));gol.position.y=-.004;gol.receiveShadow=true;s.add(gol);
 const q=kurdan();s.add(q);const kurk=q.kollar[0].children[0].material,krem=q.kollar[0].el.children[0].material;
 q.uc.children[0].children[0].visible=false; // fular ucunun çizgisi yakın planda titriyor
 // kol kemikleri: boyu değişince çizgisi bozulmayan silindir + eklem küreleri
 const SIL=new THREE.CylinderGeometry(.072,.072,1,18,1,true);
 for(const g of q.kollar){for(const m of[g.children[0],g.dirsek.children[0]]){m.geometry=SIL;m.children[0].geometry=SIL}
  cizili(new THREE.SphereGeometry(.073,18,14),kurk,[0,0,0],g);cizili(new THREE.SphereGeometry(.073,18,14),kurk,[0,0,0],g.dirsek)}
 // patiler: tombul parmak uçları + işaret parmağı
 const pati=q.kollar.map((g,i)=>{const yn=i?-1:1;const ayak=new THREE.Group(),par=new THREE.Group();g.el.add(ayak,par);for(const[x,y]of[[-.068,.072],[0,.098],[.068,.072]])cizili(new THREE.SphereGeometry(.044,16,12),krem,[x,y,.012],ayak,'.009');
  const ped=mesh(new THREE.SphereGeometry(.052,16,12),std(KR.pembe,.7),[0,-.018,.09],ayak);ped.scale.set(1.1,.9,.45);
  cizili(new THREE.CapsuleGeometry(.042,.13,6,12),krem,[yn*.052,.15,.01],par,'.012'); // işaret parmağı başparmak tarafında; ötekiler bükülü
  for(const[x,y]of[[-.012,.088],[-.07,.062]])cizili(new THREE.SphereGeometry(.046,16,12),krem,[yn*x,y,.03],par,'.009');  // el büyüyünce çizgisi kalınlaşmasın
  const uK={value:.018},cm=new THREE.MeshBasicMaterial({color:0x14173a,side:THREE.BackSide});cm.onBeforeCompile=s=>{s.uniforms.uK=uK;s.vertexShader='uniform float uK;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*uK;')};cm.customProgramCacheKey=()=>'s1el';
  g.el.traverse(o=>{if(o.isMesh&&o.material.side===THREE.BackSide)o.material=cm});return{ayak,par,uK}});
 const buyuk=(i,x,y=x,z=x)=>{q.kollar[i].el.scale.set(x,y,z);pati[i].uK.value=.018/Math.max(.6,(x+y)/2)};
 // telefon: markasız yuvarlak levha; ekranı +z
 const TW=.58,TH=1.12;const tel=new THREE.Group();s.add(tel);cizili(new RoundedBoxGeometry(TW,TH,.075,5,.07),std(0x2a2f66,.3,.35),[0,0,0],tel,'.016');
 const ekran=new THREE.Mesh(new THREE.PlaneGeometry(TW-.07,TH-.11),new THREE.MeshBasicMaterial({toneMapped:false,map:tex(cv(256,512,g=>{const r=g.createLinearGradient(0,0,0,512);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#dfe8ff');g.fillStyle=r;g.beginPath();g.roundRect(0,0,256,512,26);g.fill();g.fillStyle='#14141c';g.fillRect(36,248,76,18);g.fillRect(65,219,18,76);g.beginPath();g.arc(190,257,22,0,7);g.fillStyle='#ee6c4d';g.fill()})),transparent:true}));ekran.position.z=.0385;tel.add(ekran);
 const kam=mesh(new RoundedBoxGeometry(.22,.22,.03,3,.014),std(0x555b9a,.3,.4),[-.13,.38,-.045],tel);for(const[x,y]of[[-.045,.045],[.045,-.045]])mesh(new THREE.CylinderGeometry(.038,.038,.02,20).rotateX(PI/2),std(0x0a0a14,.15,.6),[x,y,-.02],kam);
 // dev artı
 const arti=new THREE.Group();s.add(arti);const am=new THREE.MeshBasicMaterial({color:0x07070c,toneMapped:false,fog:false});for(const[w,h]of[[.56,.135],[.135,.56]])mesh(new RoundedBoxGeometry(w,h,.13,3,.025),am,[0,0,0],arti).castShadow=false;
 // toz ve hız çizgileri
 const toz=[...Array(10)].map(()=>{const p=puff(0xffffff,.4,s);p.material.toneMapped=false;p.material.fog=false;return p});
 const parM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,fog:false});const ciz=[...Array(8)].map(()=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(.022,.3,4,8),parM);s.add(m);return m});

 // --- yardımcılar ---
 const bas=(t,p)=>{for(const o of[tel,arti,...toz,...ciz])o.visible=false;pati.forEach(x=>{x.ayak.visible=true;x.par.visible=false});for(const i of[0,1]){buyuk(i,1);pati[i].par.scale.y=1;q.goz[i].scale.setScalar(1);q.goz[i].bebek.rotation.y=0;q.bacak[i].rotation.z=0}q.position.set(0,0,0);q.rotation.set(0,0,0);q.poz(t,p);q.updateMatrixWorld(true)};
 // kol: dirsek ve el gövde (govde) koordinatında; kemikler çizgi film gibi uzar
 const kol=(i,E,H)=>{const g=q.kollar[i],d=g.dirsek,a=V(...E).sub(g.position),b=V(...H).sub(V(...E)),la=a.length(),lb=b.length();g.quaternion.setFromUnitVectors(NY,a.normalize());d.quaternion.setFromUnitVectors(NY,b.normalize().applyQuaternion(g.quaternion.clone().invert()));
  g.children[0].scale.y=la;g.children[0].position.y=-la/2;d.position.y=-la;d.children[0].scale.y=lb;d.children[0].position.y=-lb/2;g.el.position.y=-lb};
 // elin gövdedeki duruşu
 const elYon=(i,Q)=>{const g=q.kollar[i];g.el.quaternion.copy(g.quaternion).multiply(g.dirsek.quaternion).invert().multiply(Q)};
 const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
 const DIN=[[[-.54,.66,.08],[-.58,.43,.16]],[[.54,.66,.08],[.58,.43,.16]]]; // dinlenen kol [dirsek,el]
 const kolP=(i,p,yon)=>{kol(i,p[0],p[1]);elYon(i,yon||eu(0,0,0))};
 const KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
 const govdeN=v=>{q.updateMatrixWorld(true);return q.govde.worldToLocal(v.clone())};
 const dunya=(x,y,z)=>{q.updateMatrixWorld(true);return q.govde.localToWorld(V(x,y,z))};
 const tozla=(x,c,r=1,sure=.5)=>{if(x<=0||x>=sure)return;const m=eo(0,sure,x);toz.forEach((p,i)=>{const a=i/10*6.283+.3;p.visible=true;p.position.set(c.x+cos(a)*(.35+m*r),c.y+.3+.36*m+.08*m*(i%3),c.z+sin(a)*(.25+m*r*.6));p.scale.setScalar(.55+m*.9);p.material.opacity=1-(x/sure)**2})};

 // === atla 0–1.95 ===
 const atla=(t,k,ag,cam)=>{const T=.45,u=clamp(t/T),hava=t<T,x=t-T;
  const ez=hava?.2*sin(PI*u*.9)+.04:x<.07?lerp(.1,-.3,x/.07):-.3*Math.exp(-9*(x-.07))*cos(19*(x-.07));
  const b=tepe(1.25,1.6,t),zip=.22*b,gos=ss(1.28,1.4,t),ben=ss(.7,.84,t)*(1-ss(1.18,1.32,t)),w=sin(t*13);
  bas(t+.9,{agiz:hava?.75:Math.max(ag,t<.75?.25:0),gul:1,kasY:hava?1:.7+.25*w*.4,tek:gos*.7,dik:hava?.9:.15+.5*Math.exp(-7*x),bak:[0,hava?-.2:0],kafa:[hava?-.12:-.05+.07*sin(t*9)+.14*gos,hava?.25*(1-u):.1*sin(t*5),hava?.2*(1-u):.11*sin(t*6.3)],bac:hava?[-1.1,.6]:[0,0],esne:ez+.08*sonen(t-1.6,18,6)-.07*tepe(1.14,1.27,t),egil:.1*gos-.05*ben});
  q.position.set(hava?lerp(-2.25,0,eo(0,1,u)*.4+u*.6):0,hava?lerp(.25,0,u)+4*.45*u*(1-u):zip,0);q.rotation.z=hava?-.45*(1-u):0;q.rotation.y=hava?.5*(1-u):.08*sin(t*3);
  // kollar: havada yukarı; konunca açılır; "beni" göğsüne, "ekrana" öne, "dokunmadan" parmak sallar
  const yuk=[[[-.9,1.15,.15],[-1.05,1.72,.25]],[[.9,1.15,.15],[1.05,1.72,.25]]],ac=[[[-.78,.72,.25],[-1.12,.98+.07*w,.45]],[[.78,.72,.25],[1.12,.98-.07*w,.45]]],in_=yay(x,15,7);
  const go=[[-.6,.55,.45],[-.17,.7,.6]],on=[[.62,.72,.45],[.6,.9,1.35]],say=[[.85,.8,.35],[1.0+.17*sin(t*17),1.28,.62]];
  let a0=hava?yuk[0]:KP(yuk[0],ac[0],in_),a1=hava?yuk[1]:KP(yuk[1],ac[1],in_);a0=KP(a0,go,ben);const e=geri(1.22,1.38,t),dk=ss(1.74,1.86,t);a1=KP(KP(a1,on,e),say,dk);
  kolP(0,a0,eu(0,0,.4*(1-ben)));kolP(1,a1,eu(lerp(0,1,e*(1-dk)),0,lerp(-.4,0,e)-.35*dk*sin(t*17)));
  if(gos>.5){pati[1].par.visible=true;pati[1].ayak.visible=false;buyuk(1,1.3+.3*(1-dk))}
  tozla(x,V(0,0,.1),1.1,.5);
  if(hava)for(let i=0;i<5;i++){const m=ciz[i];m.visible=u>.05&&u<.9;m.position.copy(q.position).add(V(-.95-(i%2)*.25,.5+i*.33,0));m.rotation.z=PI/2-.5*(1-u)+.15;m.scale.set(1,1-u*.6,1)}
  const e2=ss(.5,1.95,t),sars=sonen(x,55,11)*.05;kadra(cam,V(0,2.35,lerp(11.4,10.2,e2)),V(0,1.2+sars,0),30,.41,0,.012*sin(t*2.3))};

 // === burun 1.95–3.5 ===
 const burun=(t,k,ag,cam)=>{const gel=ss(1.98,2.33,t),ger=geri(2.48,2.72,t,1.5),x=t-2.33,carp=tepe(2.32,2.5,t),mey=geri(2.56,2.8,t,2.4),cek=tepe(1.95,2.1,t),w=sin(t*12);
  const zz=lerp(lerp(0,7,gel*gel*(3-2*gel)),1.0,ger)-.35*cek;
  bas(t+.4,{agiz:Math.max(ag,.06),gul:1,kas:lerp(-.3,.65,mey),kasY:lerp(.9,.35,mey),tek:.8*mey,dik:.15+.55*carp+.2*mey,bak:[0,0],kafa:[lerp(.05,-.14,mey)+.03*sin(t*9)*mey,lerp(0,.05*sin(t*6),mey),lerp(.05*sin(t*7),.13,mey)],bac:[.5*sin(t*22)*(1-gel),-.5*sin(t*22)*(1-gel)],esne:-.09*carp+.1*sonen(t-2.74,17,6)-.1*cek});
  q.position.set(0,0,zz);q.rotation.y=.08*sin(t*4)*mey;
  const hz=[[[-.7,.75,.0],[-.75,.6,-.25]],[[.7,.75,.0],[.75,.6,-.25]]],ac=[[[-.82,.86,.18],[-1.2,1.2+.05*w,.35]],[[.82,.86,.18],[1.2,1.2-.05*w,.35]]];
  for(const i of[0,1]){const z=i?1:-1;kolP(i,KP(KP(DIN[i],hz[i],gel),ac[i],mey),eu(-.2*mey,0,-z*.5*mey));buyuk(i,1+.45*clamp(mey))}
  tozla(t-2.6,V(0,0,zz),1.0,.45);
  if(t>2.55&&t<2.95)for(let i=0;i<8;i++){const m=ciz[i],a=[.3,.56,.82,1.08][i%4],e=i<4?1:-1,r=1.25+.45*eo(2.55,2.95,t);m.visible=true;m.position.set(e*cos(a)*r*.95,1.5+sin(a)*r,zz);m.rotation.z=e*(a-PI/2);m.scale.setScalar(1-ss(2.75,2.95,t))}
  // yakında burun ekranın ortasında; sonra göğüs planı
  const yk=gel*(1-clamp(ger));kadra(cam,V(0,1.38,9),V(0,1.355,0),40,lerp(.4,.445,yk),0,.03*sonen(x,30,8)+.02*yk)};

 // telefonu dünyaya yerleştirir
 const telKoy=(p,y,z,x=0)=>{tel.visible=true;tel.position.copy(p);tel.rotation.set(x,y,z,'YXZ')};
 // === dik 3.5–4.55 === telefonu alt ucundan tutar; karnının önünde yatıkken bilek dönüşüyle dikilir
 const dik=(t,k,ag,cam)=>{const don=ss(3.6,3.84,t)+.16*sonen(t-3.81,17,7),d1=clamp(don),hop=tepe(3.62,3.94,t),x=t-3.94,on=tepe(3.5,3.63,t),bk=ss(3.98,4.15,t);
  bas(t+.2,{agiz:ag,gul:1,kas:-.15,kasY:.4+.5*hop+.3*sonen(x,12,3),tek:.7*bk,dik:.15+.5*hop,bak:[lerp(.8,0,bk),lerp(-.6,0,bk)+.5*d1*(1-bk)],kafa:[lerp(.1,-.04,d1),lerp(.24,.05,bk),lerp(-.06,.1,bk)+.04*sin(t*5)],bac:[-.7*hop,.4*hop],esne:.1*hop-.14*on-.2*sonen(x,17,7)});
  q.position.set(-.48,.13*hop,0);q.rotation.y=.12;
  const aci=lerp(PI/2,0,don),el=V(lerp(.78,.97,d1),lerp(.66,.56,d1)+.16*hop-.04*sonen(x,18,6),1.0),C=el.clone().add(V(-sin(aci),cos(aci),0).multiplyScalar(TH/2+.03));
  telKoy(C,-.1,aci,-.04);
  kolP(1,[[.8,lerp(.62,.55,d1),.42],govdeN(el.add(V(0,0,.05))).toArray()],eu(0,PI-.1,-aci*.8));buyuk(1,1.4);
  kolP(0,KP(DIN[0],[[-.85,.62,.2],[-.5,.45,.45]],ss(3.9,4.1,t)),eu(0,0,.4));
  tozla(x,V(-.48,0,0),.8,.4);
  kadra(cam,V(.06,2.1,lerp(11.3,10.8,k)),V(.06,1.17,0),30,.405,0,.015*sonen(x,30,7))};

 // === uzat 4.55–5.66 ===
 const uzat=(t,k,ag,cam)=>{const geriC=ss(4.55,4.72,t),it=geri(4.72,5.04,t,2.3),x=t-5.04,on=geriC*(1-clamp(it)),tit=sonen(x,30,6);
  bas(t+.9,{agiz:ag,gul:1,kas:.15*on,kasY:.3+.4*clamp(it),dik:.15+.4*tepe(4.75,5.15,t),bak:[-.1,-.05],kafa:[-.04-.1*on+.06*clamp(it),.1*clamp(it),-.06*on],egil:.09*clamp(it)-.1*on,bac:[-.4*clamp(it),.35*clamp(it)],esne:-.12*on+.1*sonen(t-4.78,16,6)});
  q.position.set(-1.05,0,0);q.rotation.y=1.16;
  const H=L3(L3([-.5,.82,1.3],[-.5,.84,1.05],geriC),[-.62,1.12+.03*tit,2.45],it),E=L3(L3([-.82,.62,.5],[-.95,.62,.2],geriC),[-.66,.98,1.25],it);
  const C=dunya(H[0]+.02,H[1]+.62,H[2]+.06);
  telKoy(C,q.rotation.y+PI-.62,.04*tit,0);
  kolP(0,[E,H],eu(0,PI-.3,0));buyuk(0,1.45);
  kolP(1,[[.8,.66,.05],[.52,.52,.22]]);
  if(t>4.8&&t<5.2)for(let i=0;i<4;i++){const m=ciz[i];m.visible=true;m.position.copy(dunya(-.66,[1.62,1.42,.84,.66][i],1.65-.2*(i%2)+.25*ss(4.8,5.2,t)));m.rotation.z=PI/2;m.scale.setScalar(tepe(4.8,5.2,t)*1.4)}
  kadra(cam,V(lerp(.6,.86,eo(4.7,5.15,t)),2.2,lerp(11.6,12.6,eo(4.7,5.15,t))),V(lerp(-.3,-.03,eo(4.7,5.15,t)),1.2,0),30,.4,0,0)};

 // göz durumu: sol(ekranda) göz kapanır, dişli göz hep açık
 const goz=(kapa,ac=1)=>{const g=q.goz[0],d=q.goz[1];g.kapak.visible=kapa>.02;g.kapak.rotation.x=lerp(-1.25,1.45,clamp(kapa));d.kapak.visible=false;d.scale.setScalar(ac)};
 // ekranın solundaki gözü örten pati: hedef kafa koordinatında, kafayla birlikte döner; elin sırtı izleyiciye bakar
 const ort=(u,E,dx=0)=>{const v=clamp(u),f=sin(PI*v);q.updateMatrixWorld(true);const H=govdeN(q.kafa.localToWorld(V(-.262+dx,-.005,.8+.05*(u-v)*9))),p=KP(DIN[0],[E,H.toArray()],u);
  p[1][2]+=.35*f;p[1][0]-=.2*f;p[0][0]-=.1*f; // yüzün önünden kavisle
  kolP(0,p,eu(q.kafa.rotation.x*v,q.kafa.rotation.y*v-.12*v+PI*clamp(v*2.5),-.1*v-q.kafa.rotation.z*v));buyuk(0,1+1.5*v,1+1.45*v,1+.25*v)};

 // === kapat 5.66–7.5 === önce göz kapanır, sonra pati örter (6.2'de tam); 6.84 "sağ": öbür pati açık gözü gösterir
 const kapat=(t,k,ag,cam)=>{const hz=tepe(5.66,5.84,t),u=ss(5.8,6.12,t)+.1*sonen(t-6.08,18,9),x=t-6.12,ac=ss(6.74,6.92,t)+.3*sonen(t-6.88,16,7),g=ss(6.68,6.94,t)+.12*sonen(t-6.9,15,6);
  bas(t,{agiz:ag,gul:1,kas:0,kasY:.15+.25*hz+.3*ac,tek:.5*ac,dik:.1+.3*tepe(6.06,6.4,t),bak:[0,0],kafa:[.015*sin(t*3),.02*sin(t*2.1)-.05*ac,-.07*ss(5.8,6.12,t)+.05*ac],esne:-.05*hz-.035*sonen(x,20,8)+.03*sonen(t-6.86,18,7)});
  goz(ss(5.82,5.97,t),1+.13*ac);
  ort(u,[-.74,.84,.74]);
  const gz=govdeN(q.goz[1].getWorldPosition(V(0,0))),ucu=.035*sin((t-6.9)*13)*ss(6.9,7,t),H=[gz.x+.44+ucu,gz.y-.5-ucu,gz.z+.16],w=clamp(g);
  kolP(1,KP(DIN[1],[[.8,.66,.5],H],g),new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(Y,V(-.66,.75,0).normalize()),w));
  buyuk(1,1+.5*w);pati[1].par.visible=false;pati[1].ayak.visible=true; // açık pati: tek parmak kaba işarete benziyordu
  const h=V(.01,1.55,.7),D=lerp(6.4,5.75,ss(5.66,7.5,t));kadra(cam,V(h.x,h.y+.2,h.z+D),h,30,.368,0,.008*sin(t*2))};

 // === bak 7.5–10.15 ===
 const bak=(t,k,ag,cam)=>{const x=t-7.5,p=ss(7.6,7.86,t)+.14*sonen(t-7.83,15,6),p1=clamp(p),sakin=1-ss(8.9,9.25,t),it=tepe(7.5,7.68,t),dur=sin(t*11)*sakin*ss(8,8.2,t);
  kadra(cam,V(0,1.9,11.94),V(0,1.5,0),30,.4);cam.updateProjectionMatrix();cam.updateMatrixWorld(); // kamera sabit
  const ek=(px,py,z)=>{const v=V(px/540-1,1-py/960,.5).unproject(cam).sub(cam.position);return cam.position.clone().addScaledVector(v,(z-cam.position.z)/v.z)};
  bas(t+.35,{agiz:ag,gul:1,kas:0,kasY:.35,tek:.5,dik:.12+.15*it,bak:[-1,.02],kafa:[.02+.02*dur,-.34,-.04+.015*dur],esne:-.07*it+.06*sonen(t-7.72,16,6)});
  q.position.set(.78,0,0);q.rotation.y=-.1;goz(1,1.1);
  const b=q.goz[1].bebek;b.position.set(-.088,.01,.1);b.rotation.y=-.4; // açık göz iyice artıya döner
  ort(1,[-.68,.72,.66],.06);
  const A=ek(230,700,.4);arti.visible=true;arti.position.copy(A);arti.scale.setScalar(1.25*(1+.07*sonen(x,18,6)));
  const H=govdeN(ek(475+9*dur,930-5*dur,1.25)),yon=govdeN(ek(215,625,1.15)).sub(H).normalize();
  kolP(1,KP(DIN[1],[[.5,.58,.8],H.toArray()],p),new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(Y,yon),p1));
  pati[1].par.visible=p>.4;pati[1].ayak.visible=p<=.4;buyuk(1,1+.75*p1);pati[1].par.scale.y=1.15};
 return{s,atla,burun,dik,uzat,kapat,bak}}
