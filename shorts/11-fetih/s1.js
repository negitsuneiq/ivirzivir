// TEKNE: Kürdan'ın ilk iş günü. acilis (güya deniz), yok (deniz yok!), tirman (yokuş), kaptan (Çek!)
// Gemi hep 17° yokuşta durur; G gemiyle, R yokuşla aynı eğimli eksen takımı. Açılışta kamera da gemiyle eğik, arazi gizli: fark edilmez.
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,V,std,mesh,puff,Tube} from './lib.js';
import {kurdan} from './kurdan.js';
import * as F from './fetih.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,S=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b),C=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
const geri=(a,b,x)=>{const t=clamp((x-a)/(b-a)),c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const pen=(t,a,b,c,d)=>ss(a,b,t)*(1-ss(c,d,t)),L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
// kol: eli gövde içi noktaya götürür, yetmezse çizgi film gibi uzar (Kürdan ve adam için)
const boy=(q,i,u,B0)=>{const g=q.kollar[i],d=g.dirsek,A0=.27;g.children[0].scale.y=u;g.children[0].position.y=-.13*u;d.position.y=-A0*u;d.children[0].scale.y=u;d.children[0].position.y=-.1*u;g.el.position.y=-B0*u};
const el=(q,i,p,bur=0,B0=.25)=>{const A0=.27,g=q.kollar[i],v=p.clone().sub(g.position),d=v.length(),u=Math.max(1,d/(A0+B0-.02)),a=A0*u,b=B0*u,th=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1)),h=V(0,-a-b*cos(th),b*sin(th)).normalize(),y=v.normalize();g.quaternion.setFromUnitVectors(h,y).premultiply(new THREE.Quaternion().setFromAxisAngle(y,bur));g.dirsek.rotation.set(-th,0,0);boy(q,i,u,B0)};
const kadra=(cam,p,h,fov,f=.38,sx=0,up=V(0,1,0),yat=0)=>{cam.fov=fov;cam.up.copy(up);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat);cam.near=.1;cam.far=900};
const A=17*PI/180,YER=-1.05,UP=V(-sin(A),cos(A),0);
// dünya yüksekliği: yol düz yokuş, kenarlarda yumuşak tümsekler
const egim=x=>{const T=Math.tan(A),a=-52,b=46;return x<a?a*T-(1-Math.exp((x-a)*.05))*5:x>b?b*T+(1-Math.exp(-(x-b)*.05))*5:x*T};
const H=(x,z)=>egim(x)+YER/cos(A)+(noise(x*.09+4,z*.09+7)-.5)*3.2*ss(6,20,abs(z))+(noise(x*.03+40,z*.03)-.3)*9*ss(22,60,-z);

function keci(){const q=new THREE.Group(),m=std(0xf6efe0,.9),k=std(0x7d5a40,.9),by=std(0x8a7358,.5),kr=std(0x1b1b22,.3);const gv=mesh(S(.5),m,[0,.98,-.1],q);gv.scale.set(.82,.85,1.35);const y=mesh(S(.3),k,[0,1.12,-.35],q);y.scale.set(1.28,1.02,1.15);
 q.bc=[];for(const x of[-1,1])for(const z of[-.52,.3]){const l=new THREE.Group();l.position.set(x*.24,.76,z);q.add(l);mesh(C(.085,.07,.72),m,[0,-.36,0],l);mesh(C(.08,.09,.13),kr,[0,-.695,0],l);q.bc.push(l)}mesh(S(.13),m,[0,1.25,-.8],q).scale.set(.7,1.3,.8);
 const b=q.bas=new THREE.Group();b.position.set(0,1.5,.5);q.add(b);mesh(C(.19,.27,.6),m,[0,-.2,-.12],b).rotation.x=.5;const kf=mesh(S(.29),m,[0,.14,.1],b);kf.scale.set(.95,1,1);const mz=mesh(S(.2),m,[0,0,.38],b);mz.scale.set(1,.85,1.25);mesh(S(.07),std(0xe59a94,.6),[0,.07,.62],b).scale.set(1.3,.8,.6);
 const c=q.cene=new THREE.Group();c.position.set(0,-.13,.36);b.add(c);mesh(S(.16),m,[0,0,0],c).scale.set(1.05,.55,1.25);const sk=mesh(new THREE.ConeGeometry(.09,.36,10),std(0xcdbb9c,.9),[0,-.2,.05],c);sk.rotation.x=PI-.1;q.ot=[0,1,2,3].map(i=>{const o=mesh(new THREE.ConeGeometry(.028,.42,5),std(0x4f9a3a,.8),[.1+.03*i,.05,.2],c);o.rotation.z=-1.1-.25*i;o.position.x=.28;return o});
 for(const s of[-1,1]){const e=mesh(S(.12),m,[s*.34,.16,.02],b);e.scale.set(1.5,.55,.5);e.rotation.z=-s*.35;const bo=mesh(new THREE.TorusGeometry(.3,.06,8,18,1.9),by,[s*.13,.34,-.18],b);bo.rotation.set(0,PI/2,0);bo.rotation.z=.4;const g=mesh(S(.095),std(0xffe9a0,.3),[s*.17,.24,.3],b);g.scale.z=.6;const p=mesh(new THREE.BoxGeometry(.11,.035,.04),kr,[s*.18,.235,.36],b);p.rotation.y=s*.35;const kp=mesh(S(.102),m,[s*.17,.275,.3],b);kp.scale.set(1,.72,.62)}
 q.poz=(t,bak=0,yu)=>{const f=t*9;q.bc.forEach((l,i)=>l.rotation.x=yu===undefined?0:.55*sin(yu+(i==0||i==3?0:PI)));c.position.x=.07*sin(f);c.position.y=-.14-.045*abs(cos(f));b.rotation.set(.05*sin(t*2)-.05,bak,.06*sin(f*.5))};return q}
function marti(){const q=new THREE.Group(),m=std(0xffffff,.8,0,{side:THREE.DoubleSide});mesh(S(.16),m,[0,0,0],q).scale.set(.8,.7,2);q.k=[-1,1].map(s=>{const g=new THREE.Group();q.add(g);const a=mesh(new THREE.BoxGeometry(.8,.04,.28),m,[s*.45,0,0],g);const u=mesh(new THREE.ConeGeometry(.14,.7,4),std(0x6b7480,.8),[s*1.1,0,-.05],g);u.rotation.z=-s*PI/2;u.scale.z=.35;return g});q.poz=t=>q.k.forEach((g,i)=>g.rotation.z=(i?1:-1)*(.25+.4*sin(t*7)));return q}

export function tekne(env){const s=new THREE.Scene();s.background=F.gokTex();const is=F.isik(s,env,10);s.fog=new THREE.Fog(0xdcebe6,70,330);
 const dol=new THREE.DirectionalLight(0xfff2e0,.75);s.add(dol,dol.target);const isikAt=(h,r)=>{const g=is.gunes,c=g.shadow.camera;g.position.copy(h).add(V(-.75,1.0,1.0).multiplyScalar(r*2));g.target.position.copy(h);c.left=c.bottom=-r;c.right=c.top=r;c.far=r*7;c.updateProjectionMatrix();g.shadow.normalBias=r*.002;dol.position.copy(h).add(V(-10,1,4));dol.target.position.copy(h)};
 // === ARAZİ ===
 const ar=new THREE.Group();s.add(ar);ar.add(F.zemin(H,220,200,{yolZ:0,nx:150,nz:130}));seed(21);
 ar.add(F.orman(230,()=>{let x,z;do{x=(rnd()-.5)*190;z=-10-rnd()*78}while(noise(x*.06+3,z*.06)>.62||(abs(x)<9&&z>-15));return[x,H(x,z)-.4,z,4+rnd()*4.5]}));
 ar.add(F.orman(34,()=>{const x=(rnd()-.5)*150,z=44+rnd()*40;return[x,H(x,z)-.4,z,5+rnd()*4]}));
 {const m=[0x7fae58,0x6a9f5c,0x8fb876].map(c=>std(c,1));[[-90,-150,70,30],[20,-170,90,58],[120,-150,80,66],[-170,-190,100,26],[230,-60,90,60]].forEach(([x,z,w,h],i)=>{const t=mesh(S(1,40,20),m[i%3],[x,-14,z],ar);t.scale.set(w,h,w*.7);t.castShadow=false})}
 // ot öbekleri, çiçek, çalı
 {const n=900,g=new THREE.ConeGeometry(.07,.55,4).translate(0,.25,0),m=new THREE.InstancedMesh(g,std(0xffffff,.9),n),D=new THREE.Object3D();seed(5);for(let i=0;i<n;i++){const x=(rnd()-.5)*64,z=(rnd()>.45?1:-1)*(3.6+rnd()*rnd()*24);D.position.set(x,H(x,z)-.03,z);D.rotation.set((rnd()-.5)*.7,rnd()*3,(rnd()-.5)*.7);D.scale.setScalar(.7+rnd()*.9);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,new THREE.Color([0x5d9a3a,0x79b04a,0x4c8a38][i%3]))}m.castShadow=true;m.frustumCulled=false;ar.add(m);
  const k=180,c=new THREE.InstancedMesh(S(.12,10,8),std(0xffffff,.7),k);for(let i=0;i<k;i++){const x=(rnd()-.5)*56,z=(rnd()>.3?1:-1)*(4+rnd()*20);D.position.set(x,H(x,z)+.2,z);D.rotation.set(0,0,0);D.scale.set(1,.7,1);D.updateMatrix();c.setMatrixAt(i,D.matrix);c.setColorAt(i,new THREE.Color([0xffffff,0xf7c948,0xee6c4d,0xe58fb5][i%4]))}c.frustumCulled=false;ar.add(c)}
 const caliM=[0x4f9540,0x66aa4a,0x3f8238].map(c=>std(c,.95)),cali=(r,n,sd)=>{const q=new THREE.Group();seed(sd);for(let i=0;i<n;i++){const a=i*2.4,d=i?r*.62:0;mesh(new THREE.IcosahedronGeometry(r*(.55+rnd()*.25),2),caliM[i%3],[cos(a)*d,r*.3+(i%2)*r*.35,sin(a)*d],q)}return q};
 for(const[x,z,r]of[[-9,5.2,.8],[6.5,-5.4,1],[-15,-5.5,1.1],[17,6,1]]){const c=cali(r,7,x+40);c.position.set(x,H(x,z)-.1,z);ar.add(c)}
 const KC=[[-.6,7.6],[-13,7.5],[5.4,-7]],kc=KC.map(([x,z])=>{const k=keci();k.position.set(x,H(x,z),z);k.scale.setScalar(x==-.6?1.7:1.25);ar.add(k);return k});
 // === YOL ve GEMİ ===
 const R=new THREE.Group();R.rotation.z=A;s.add(R);const yol=F.kutukYolu(104);yol.position.y=-F.KIZ;R.add(yol);
 const G=new THREE.Group();R.add(G);const g=F.gemi({bos:[1,0]});G.add(g);const kz=F.kizak();g.add(kz);
 const bul=[[46,16,-14,7],[62,30,4,9],[58,9,20,6],[40,26,-34,7],[70,20,-40,10],[30,34,-60,9],[-30,38,-70,10],[90,44,-90,14],[-5,30,-66,8]].map(([x,y,z,r],i)=>{const b=F.bulut(r,i+3);b.position.set(x,y,z);b.rotation.y=i<5?-PI/2:0;b.p0=b.position.clone();R.add(b);return b});
 const mr=[0,1].map(()=>{const m=marti();m.scale.setScalar(1.5);R.add(m);return m});
 // tayfa: Kürdan'ın çevresi boş
 const gizle=new Set(['0,0','0,1','1,1','2,0']);
 // kürek: dayanak oturağın önünde, sap göğüs hizasında. a: eğim (büyürse pala iner), y: açı
 const ozel=g.kurekler.find(k=>k.i==1&&k.z>0),u0=ozel.g;mesh(C(.055,.055,.6,10),std(0xe0b070,.6),[0,0,-1.1],u0).rotation.x=PI/2;
 const KX=g.sira(1),KZ=.86;
 for(const k of g.kurekler){k.dik=mesh(C(.045,.06,.42,8),F.ahsapMat(),[g.sira(k.i)-.79,1.84,k.g.parent.position.z],g)}
 const kurekAt=(k,a,y)=>{k.g.position.set(g.sira(k.i)-.68-k.g.parent.position.x,2.0-1.88,0);k.g.rotation.set(k.z*a,k.z*y,0)};
 const kurdanKurek=(f,a=.36,gn=1)=>{kurekAt(ozel,a+.17*sin(f)*gn,(.3*cos(f)+.13)*gn);ozel.g.position.x-=.08};
 const q=kurdan(),sr=F.sarikTak(q),sr0={p:sr.position.clone(),x:sr.rotation.x};g.add(q);
 // palaya takılan çalı
 const tk=cali(.62,8,77);tk.position.set(0,.12,3.75);u0.add(tk);{const ko=std(0x8a5a34,.95);for(let i=0;i<9;i++){const a=i*.7,r=mesh(new THREE.ConeGeometry(.05,.7+.1*(i%3),5),ko,[cos(a)*.22,-.45,sin(a)*.22],tk);r.rotation.set(PI+sin(a)*.5,0,cos(a)*.5)}mesh(S(.3),ko,[0,-.15,0],tk);for(let i=0;i<5;i++)mesh(S(.11),std([0xffffff,0xf7c948][i%2],.7),[cos(i*1.3)*.62,.5+.2*(i%2),sin(i*1.3)*.62],tk)}
 // savrulan ot/çimen
 const NO=70,otM=new THREE.InstancedMesh(new THREE.ConeGeometry(.045,.4,4),std(0xffffff,.8),NO),OD=new THREE.Object3D();for(let i=0;i<NO;i++)otM.setColorAt(i,new THREE.Color([0x5d9a3a,0x8cc152,0x3f8238,0x8a5a34][i%4]));otM.frustumCulled=false;otM.castShadow=true;g.add(otM);
 const savur=(p,x,g1=1)=>{otM.visible=x>0&&x<1.3;for(let i=0;i<NO;i++){const a=i*2.4,v=1+2.4*noise(i*3.3,1),vy=3+3.4*noise(i*1.7,9);OD.position.set(p.x+cos(a)*v*x*1.1,p.y+vy*x-5.5*x*x,p.z+sin(a)*v*x*.8);OD.rotation.set(x*9+i,i,x*7);OD.scale.setScalar(g1);OD.updateMatrix();otM.setMatrixAt(i,OD.matrix)}otM.instanceMatrix.needsUpdate=true};
 // kaptan + dev ağız
 const kp=F.adam({tip:'kaptan',i:0});g.add(kp);const ka=new THREE.Group();ka.position.set(0,-.3,.27);kp.kafa.add(ka);{const ten=std(0xf0b88c,.65);mesh(S(.3),ten,[0,-.03,-.1],ka).scale.set(1,1.05,.8);const d=mesh(S(.25),std(0x1b1030,.6),[0,0,0],ka);d.scale.set(1.0,1.05,.72);const i=mesh(S(.235),std(0x8a1626,.6),[0,0,.02],ka);i.scale.set(.95,1,.72);const dl=mesh(S(.15),std(0xf07f8c,.5),[0,-.13,.1],ka);dl.scale.set(1,.5,.7);const ds=mesh(new THREE.CapsuleGeometry(.035,.15,4,10).rotateZ(PI/2),std(0xffffff,.3),[0,.165,.125],ka);const kd=mesh(S(.04),std(0xf07f8c,.5),[0,.06,.17],ka);kd.scale.y=1.7}
 // hava dalgası
 const dal=[0,1,2,3,4].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.085,8,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));g.add(m);return m}),cz=[...Array(16)].map((_,i)=>{const m=new THREE.Mesh(C(.022,.004,1,6).rotateX(PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));g.add(m);return m});
 const toz=[...Array(14)].map(()=>puff(0xe7d3a4,1,R));
 // halat çekenler
 const cek=new THREE.Group();G.add(cek);const CK=[];for(let i=0;i<4;i++)for(const y of[0,1]){const w=new THREE.Group(),a=F.adam({tip:i==3&&y==0?'kul':'asker',i:i*2+y+1});w.add(a);a.scale.setScalar(1.25);w.position.set(9.5+i*1.45+y*.5,YER,y?-2.85:2.85);w.rotation.z=-A;a.rotation.y=PI/2;cek.add(w);CK.push({w,a,i,y})}
 const hm=std(0xe0bb78,.85),hl=[0,1].map(()=>new Tube(.075,hm,cek,60,8));
 
 // --- her çekim başında sıfırla
 const Sq=t=>.62*(t-3.72)+.05*sin(t*6);
 const sahne=(t,o)=>{const gz=o.hepsi?new Set():o.kaptan?new Set([...gizle,'2,1']):gizle;g.tayfa.forEach(x=>x.gz=gz.has(x.i+','+x.y));g.kurekler.forEach(k=>k.g.visible=k.dik.visible=k===ozel||!gz.has(k.i+','+(k.z>0?0:1)));ar.visible=yol.visible=kz.visible=!!o.ar;kc.forEach((k,i)=>{k.visible=!!o.keci&&(o.keci==1||i==0);const[x,z]=KC[i];k.position.set(x,H(x,z),z);k.rotation.set(0,0,0)});bul.forEach((b,i)=>b.visible=!o.cek||i>2);cek.visible=!!o.cek;kp.visible=!!o.kaptan;mr.forEach(m=>m.visible=!!o.marti);tk.visible=otM.visible=false;[...dal,...cz,...toz].forEach(m=>m.visible=false);g.tayfa.forEach(x=>x.a.visible=!x.gz);ka.visible=false;kp.kafa.scale.setScalar(1);
  const d=o.ar?Sq(t):0;G.position.set(d,0,0);g.position.set(0,0,0);g.rotation.set(0,0,0);if(o.ar){yol.don(d);g.position.y=.025*abs(sin(t*11));g.rotation.x=.012*sin(t*7.3);g.rotation.z=.006*sin(t*9.1)}else{g.position.y=.16*sin(t*2.3);g.rotation.x=.055*sin(t*1.9+.5);g.rotation.z=.035*sin(t*2.3+1)}
  g.yelken(t,o.yel??1);g.flamaT(t);bul.forEach((b,i)=>b.position.copy(b.p0).add(V(0,0,t*.35*(i%2?1:-.6))));sr.position.copy(sr0.p);sr.rotation.set(sr0.x,0,0);sr.scale.setScalar(1);for(const i of[0,1]){boy(q,i,1,.25);q.kollar[i].el.rotation.set(0,0,0)}};
 // tayfanın çekişi, eller sapta
 const tayfa=(t,f,a=.36,p={})=>{g.kurekler.forEach(k=>{if(k!==ozel)kurekAt(k,a+.17*sin(f+k.i*.15),.46*cos(f+k.i*.15))});s.updateMatrixWorld(true);g.tayfa.forEach(({a:m,i,y,gz})=>{if(gz)return;const fi=f+i*.15;m.poz(t+i*.3,{egil:.16*cos(fi)+.06,agiz:.25+.2*sin(fi),...p});m.updateWorldMatrix(true,true);const k=g.kurekler[i*2+y];[0,1].forEach(j=>{const ic=(j==0)==(y==0);el(m,j,m.govde.worldToLocal(k.g.localToWorld(V(0,0,-k.z*(ic?.86:.58)))),0,.27)})})};
 // Kürdan oturakta; el0/el1: null ise küreği tutar, dizi ise gövde içi nokta. kar: 0 kürekte 1 boşta
 const otur=(t,o)=>{q.position.set(KX+(o.dx||0),F.GUV+.25+(o.dy||0),KZ+(o.dz||0));q.rotation.set(o.yan||0,-PI/2+(o.don||0),0,'YXZ');q.poz(t+(o.kirp??.9),{bac:[-1.35,-1.35],...o.poz});q.updateWorldMatrix(true,true);[0,1].forEach(j=>{const h=q.govde.worldToLocal(ozel.g.localToWorld(V(0,.02,-(j?.6:1.12)))),b=o['el'+j],k=o['k'+j]||0;el(q,j,b?h.lerp(V(...b),k):h,(j?1:-1)*.35)});q.updateWorldMatrix(true,true)};
 // dikenleri kafa eksenindeki w yönüne yatır
 const QT=new THREE.Quaternion(),PT=V(0,0),ST=V(0,0),MT=new THREE.Matrix4(),YT=V(0,1,0);
 const ruzgar=(w,k,t,bo=.8)=>{if(k<.01)return;for(const kok of[q.kafa])for(const m of kok.children)if(m.isInstancedMesh){for(let i=0;i<m.count;i++){m.getMatrixAt(i,MT);MT.decompose(PT,QT,ST);const y=YT.clone().applyQuaternion(QT),h=y.clone().addScaledVector(w,2.2*k).add(V(0,.16*k*sin(t*60+i),.16*k*cos(t*53+i*2))).normalize(),c=Math.max(0,PT.clone().normalize().dot(w)+.4);QT.premultiply(new THREE.Quaternion().setFromUnitVectors(y,h));ST.y*=1+bo*k*c;MT.compose(PT,QT,ST);m.setMatrixAt(i,MT)}m.instanceMatrix.needsUpdate=true}};
 const Gd=(x,y,z)=>R.localToWorld(V(x,y,z).add(V(G.position.x,0,0)));           // gemi ekseni -> dünya (sallantısız)
 const kafaD=()=>q.kafa.getWorldPosition(V(0,0));
 const tozla=(t,n,x0,x1,z,b=1)=>{for(let i=0;i<n;i++){const x=(t*1.1+i*.37)%1,m=toz[i];m.visible=true;m.position.set(G.position.x+lerp(x0,x1,(i*.618)%1)-x*1.2,YER+.2+x*.9,(i%2?1:-.9)*(z+x*.9));m.scale.setScalar(b*(.5+x*1.5));m.material.opacity=.55*(1-x)*Math.min(1,x*6)}};
 R.updateMatrixWorld(true);

 // 0–3.72: güya denizde. İlk karede yüz kadrajı doldurur, sonra küreğe açılır
 const acilis=(t,k,agz,cam)=>{sahne(t,{marti:1});const sel=pen(t,.22,.42,1.2,1.45),f=t*6.6+.6,hv=cos(f),ac=eo(0,1.5,t),gur=pen(t,1.45,1.6,1.8,1.95);tayfa(t,f);kurdanKurek(f,.4);
  mr.forEach((m,i)=>{m.position.set(11+i*4,4.3+i*1.3+.35*sin(t*1.3+i),(i?-2.6:.6)+(i?.55:-.5)*(t-1.8));m.rotation.y=i?2.6:.6;m.poz(t+i*.4)});
  otur(t,{dy:.05*abs(sin(f)),yan:-.05*sin(f*.5),poz:{agiz:agz*.95+.05,gul:1,kasY:.7+.5*sel,egil:.2*hv+.02-.1*gur,esne:.07*sin(f)+.1*gur,bak:[.1,.1],kafa:[-.2*hv-.02-.1*gur,.16*sin(t*2.2)+.1,.1*sin(f*.5)+.12*sel],dik:.15+.2*sel,ruzgar:.8},el1:[.93+.14*sin(t*17),1.66+.05*cos(t*17),.5],k1:sel});
  sr.rotation.z=.05*sin(f);const h=Gd(KX-.15,lerp(3.15,2.78,ac),KZ+.05);isikAt(h,5.5);const yk=Gd(lerp(KX-2.9,KX-4.55,ac),lerp(2.9,3.2,ac)+.1*sin(t*1.4),lerp(1.35,2.35,ac)+.12*sin(t*.9));kadra(cam,yk,h,lerp(50,55,ac),lerp(.39,.44,ac),.0,UP,.035*sin(t*1.9))};

 // 3.72–5.85: kürek çalı getirir; 4.85 hızla açılır
 const yok=(t,k,agz,cam)=>{const rv=ss(4.82,5.18,t),z=t>4.8;sahne(t,{ar:1,keci:1,hepsi:z});const f=t*6.6+.6,kl=eo(3.95,4.35,t),in_=ss(3.72,3.92,t);tayfa(t,f,lerp(.42,.5,rv),z?{saskin:.5*rv}:{});
  const a=lerp(lerp(.5,.66,in_),-.25+.06*sonen(t-4.3,16,5),kl),y=lerp(lerp(.2,-.1,in_),-.2,kl);kurekAt(ozel,a,y);tk.visible=t>3.9;tk.scale.setScalar(lerp(.56,1.25,rv));tk.rotation.set(0,0,.12*sonen(t-4.3,14,4));
  const sok=ss(4.45,4.6,t),zip=z?abs(sin((t-4.85)*9))*.22*Math.exp(-(t-4.85)*1.2):0;
  otur(t,{kirp:1.9,dy:zip,don:lerp(0,.35,in_),poz:{agiz:z?Math.max(agz,.75*rv):agz*.9,gul:sok>.5?-1:.3,kas:-.7*sok,kasY:.2+1.1*sok,tek:1-sok,dik:sok*(z?1:.55),bak:z?[0,0]:[lerp(.1,.95,in_)*(1-sok),lerp(0,-.3,in_)],kafa:z?[-.15,.3+.25*sin(t*13)*(1-ss(5.3,5.6,t)),0]:[.06*kl,lerp(.1,.72,in_)-.45*sok,.1*in_-.1*sok],egil:-.1*sok,esne:.14*sonen(t-4.45,16,5)},el0:[-.85,1.55+.1*sin(t*19),.35],k0:rv,el1:[.85,1.55+.1*cos(t*19),.35],k1:rv});
  g.updateMatrixWorld(true);savur(g.worldToLocal(u0.localToWorld(V(0,0,3.6))).add(V(0,-lerp(0,1.2,clamp(kl)),0)),t-3.95,z?1.3:.7);
  kc.forEach((c,i)=>{const b=c.position,gm=Gd(KX,0,0);c.rotation.y=Math.atan2(gm.x-b.x,gm.z-b.z)+[.0,.3,-.2][i];c.poz(t+i*.6,i?0:lerp(.0,lerp(0,.0,0),1))});
  // yakın plan (gemi ekseni) -> geniş plan (dünya)
  const h0=Gd(KX-.1,2.75,1.9),p0=Gd(KX-3.6,3.9,7.9),h1=Gd(-.1,2.6,0),p1=h1.clone().add(V(-12.5,9.5,24)),e=rv*1+0.03*ss(5.15,5.85,t),as=eo(4.82,5.2,t);
  isikAt(h0.clone().lerp(h1,rv),lerp(6,15,rv));kadra(cam,p0.clone().lerp(p1,as).add(V(0,2.2*sin(PI*as),0)).addScaledVector(p1.clone().sub(h1).normalize(),1.6*ss(5.1,5.85,t)),h0.clone().lerp(h1,as),lerp(44,46,as),.37,0,UP.clone().lerp(V(0,1,0),as).normalize(),.05*sonen(t-5.12,22,5));if(t>4.8)tozla(t,8,-6,6,2.4)};

 // 5.85–8.25: yokuş. Önde halatçılar, arkada gemi
 const tirman=(t,k,agz,cam)=>{sahne(t,{ar:1,cek:1,hepsi:1,keci:2});const f=t*5,as=abs(sin(t*2.6)),cekis=.5+.5*sin(t*5.2);G.position.x+=.1*sin(t*5.2);tayfa(t,f,.36);kurdanKurek(f,.36);
  otur(t,{don:.55,poz:{agiz:agz*.8+.05,gul:.3,kasY:.7,bak:[.3,-.2],kafa:[.05,.5,.1],egil:.05},el1:[.3,1.28,.85],k1:1});R.updateMatrixWorld(true);
  for(let y=0;y<2;y++){const z=y?-1:1,P=[V(6.9,2.35,z*.35),V(7.7,1.2,z*1.3),V(8.6,.35,z*2.3)];for(let i=0;i<=5;i++)P.push(V(9.5+i*1.45,YER+1.12+i*.33*0+.03*sin(t*9+i),z*2.85));P.push(V(17.6,YER+.5,z*2.9),V(18.5,YER+.1,z*3));hl[y].set(P)}
  CK.forEach(({w,a,i,y})=>{const fz=t*6.2+i*1.1+y*1.7;a.poz(t,{egil:.42+.14*cekis,yuru:fz,agiz:.25+.5*cekis,kizgin:.8,kafa:[-.38,(y?.25:-.1)*1,0]});a.position.z=y?-.42:.42;a.updateWorldMatrix(true,true);[0,1].forEach(j=>el(a,j,a.govde.worldToLocal(G.localToWorld(V(w.position.x+(j?.62:.3),YER+1.12,y?-2.85:2.85))),0,.27))});tozla(t,14,-6,16,1.9,1.1);
  const e=ss(5.85,8.25,t),h=Gd(4.3,2.1,0),yk=h.clone().add(V(lerp(-13,-10,e),0,lerp(27,29,e)));yk.y=H(h.x-11,28)+lerp(3.2,4.2,e);{const c=kc[0],x=lerp(-7,1.8,e),z=13,fz=t*15;c.position.set(x,H(x,z)+.1*abs(sin(fz)),z);c.rotation.set(0,PI/2,0);c.rotation.z=0;c.poz(t,-.55*pen(t,6.5,6.8,7.6,7.8)+1.0*pen(t,6.9,7.1,7.5,7.7)*0,fz);c.rotateX(-A)}isikAt(Gd(4,1,0),17);kadra(cam,yk,h,51,.43,0)};

 // 8.25–12.05: "Yanlış yola mı saptık?" — "Çek!"
 const kaptan=(t,k,agz,cam)=>{const x=t-10.64,deli=t>=11.3,bag=pen(t,10.62,10.7,11.15,11.3),nef=ss(10.25,10.6,t)*(1-ss(10.62,10.68,t)),son=ss(11.28,11.34,t),f=deli?(t-11.3)*25:0;sahne(t,{ar:1,kaptan:1,yel:.35});tayfa(t,deli?t*11:t*5);
  kurdanKurek(f,.42,deli?1.3:1);const eg=ss(9.3,9.9,t)*(1-son);
  kp.scale.setScalar(1.3);kp.position.set(KX+1.05-.25*bag+.3*son,F.GUV+.02,-.78-.22*son);kp.rotation.set(0,-PI/2+.42*eg,0);
  const KB=pen(t,8.95,9.15,11.2,11.3);kp.poz(t+.4,{egil:.24*eg-.3*nef+.06*bag,esne:.16*nef-.05*bag,kizgin:.3+.7*ss(9.9,10.3,t),kapak:bag*.5,bak:[lerp(-.0,.8,KB),-.6*KB],kafa:[-.05+.1*eg-.35*nef-.16*bag,.3*KB*(1-.4*bag),.05*bag*sin(t*50)],saskin:0,sag:deli?[-1.1,.25-.35*abs(sin(t*11)),-1]:[0,.55,-1.5],sol:deli?[-1.1,.25-.35*abs(sin(t*11)),-1]:[0,.55,-1.5],agiz:0});
  const bk=geri(10.62,10.76,t)*(1-ss(11.1,11.28,t));kp.kafa.scale.set(1+.42*bk-.05*nef,1+.5*bk+.1*nef,1+.42*bk);if(bk>.02){ka.visible=true;ka.scale.set(bk*1.05,bk*(1.05+.1*sin(t*70)),bk)}
  const so=pen(t,8.3,8.6,9.25,9.5),dn=ss(9.28,9.5,t)*(1-ss(10.66,10.74,t)),ku=ss(8.3,8.5,t);
  const sar=.16*bag*sin(t*55);
  otur(t,{kirp:.55,dz:.16*bag,yan:.2*bag+sar*.15,don:-.35*dn,dy:deli?.1*abs(sin(f)):0,poz:{agiz:bag>.3?.35+.1*sin(t*60):deli?.25+.15*sin(f):agz*.9,gul:deli?-1:.3,kas:deli?-.8:-.75*ku,kasY:deli?1.2:.8,kapak:.8*bag,bak:deli?[.1*sin(f),0]:dn>.5?[-.8,.55]:[lerp(-.1,-.75,ss(8.7,8.9,t)),.3],kafa:[deli?-.28*cos(f):-.12*dn,-.45*dn+.12*bag,.12*so-.17*bag+(deli?.08*sin(f*.5):0)],dik:deli?.3:.05,egil:deli?.3*cos(f):0,esne:-.12*so+.1*ss(9.4,9.5,t)*dn-.12*bag+(deli?.1*sin(f):0),gozlukY:.8*bag+.35*son},
   el1:[.74,2.1+.05*sin(t*8),.62],k1:ss(8.35,8.62,t)*(1-ss(10.66,10.76,t))});
  const wy=V(.95,.12,-.12).normalize();ruzgar(wy,bag+.3*son*(1-ss(11.3,12,t)),t,1.1);sr.position.x=.22*bag;sr.position.y=sr0.p.y+.08*bag;sr.rotation.z=-.5*bag-.28*son+.05*sin(t*60)*bag;sr.scale.set(1+.35*bag,1-.12*bag,1);q.gozluk.rotation.z+=-.2*bag-.12*son;
  // dalga halkaları ve çizgiler
  if(x>0&&x<.62){g.updateMatrixWorld(true);const b=g.worldToLocal(kp.kafa.localToWorld(V(0,-.3,.5))),h=V(KX-.35,2.95,KZ+.1),y=h.clone().sub(b).normalize();dal.forEach((m,i)=>{const e=(x*3.2+i/5)%1;m.visible=true;m.position.copy(b).addScaledVector(y,e*3.4);m.quaternion.setFromUnitVectors(V(0,0,1),y);m.scale.setScalar(.2+1.15*e);m.material.opacity=.95*(1-e*e)*(1-ss(.48,.62,x))});cz.forEach((m,i)=>{const e=(x*4.5+i*.618)%1,a=i*2.4,r=.25+1.0*e;m.visible=x>.03;const n=V(0,1,0).cross(y).normalize(),v=y.clone().cross(n);m.position.copy(b).addScaledVector(y,.3+e*3).addScaledVector(n,cos(a)*r).addScaledVector(v,sin(a)*r);m.quaternion.setFromUnitVectors(V(0,0,1),y);m.scale.set(1,1,.8);m.material.opacity=.8*(1-e)*(1-ss(.48,.62,x))})}
  if(deli)tozla(t,10,-5,3,2.3,1.2);
  const ya=ss(8.25,9.3,t),sh=.07*bag*(1-.3*clamp(x*1.5))+.02*son,h=Gd(KX+.1,2.95,lerp(.25,.02,ya)+.35*son);h.y+=sh*sin(t*83);h.z+=sh*cos(t*71);isikAt(h,6);h.z+=.15;const d=lerp(lerp(5.9,5.7,ya),5.6,son)-.55*bag-.25*ss(9.4,10.6,t)*(1-son);
  kadra(cam,Gd(KX-d,3.75-.3*son,1.5+.2*sin(t*.8)+.1*son),h,52,.37,0,UP,.03*bag*sin(t*40)-.03*ya)};
 return{s,acilis,yok,tirman,kaptan}}
