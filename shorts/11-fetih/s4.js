// Bölüm D: havada kürek, tarihçinin kitabı, yokuş yukarı, yokuş aşağı, Haliç'e iniş, final (ŞLAP). Tek sahne: tek tepe, tek yol, karşıda şehir.
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {kurdan} from './kurdan.js';
import * as F from './fetih.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),C=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),S=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b);
const u=(a,b,t)=>clamp((t-a)/(b-a)),vur=(t,a,s=.2)=>t<a?0:Math.exp(-(t-a)/s),geri=x=>{x=clamp(x);return x<=0?0:x>=1?1:1-Math.pow(1-x,3)*cos(x*7.5)},mix=(a,b,k)=>a.clone().lerp(b,k),RK=c=>new THREE.Color(c);
const r01=(i,j=0)=>{const n=sin(i*91.7+j*47.3+3)*43758.5453;return n-Math.floor(n)};
const sars=(t,g)=>V((sin(t*71)+sin(t*113+1))*.5*g,(sin(t*83+2)+sin(t*127))*.5*g,0);
// --- arazi profili: çıkış (x<-30), düzlük, iniş (x>34), su yüzü WY
const WY=-20,sp=(x,w=2.4)=>x/w>30?x:Math.log(1+Math.exp(x/w))*w,hx=x=>-.34*sp(-30-x)-.47*sp(x-34),hz=(x,z)=>{const d=clamp((Math.abs(z)-4.5)/9);return hx(x)+d*((fbm(x*.07+4,z*.07+9,3)-.42)*5)*ss(80,66,x)};
const OTUR=1.03; // gemi omurgasının yerden yüksekliği (kızak+kütük)
// gemi merkezi X iken duruş: {y,a}
const durus=X=>{const e=4.6,a=hx(X-e),b=hx(X+e);let y=(a+b)/2,l=0;for(let i=-4;i<=4;i++){const d=i/4*e;l=Math.max(l,hx(X+d)-lerp(a,b,(d/e+1)/2))}y+=l+OTUR;let an=Math.atan2(b-a,2*e);const yz=WY-.62,k=ss(yz-1.6,yz+2.4,y);return{y:Math.max(y,lerp(yz,y,k)),a:an*k}};
class Par{constructor(n,g,m,par){this.n=n;this.m=new THREE.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.D=new THREE.Object3D();par.add(this.m)}
 koy(fn){const D=this.D;this.m.visible=!!fn;if(!fn)return;for(let i=0;i<this.n;i++){const p=fn(i);if(p){D.position.set(p[0],p[1],p[2]);const s=Math.max(1e-4,p[3]);D.scale.set(s,s*(p[5]||1),s);D.rotation.set((p[4]||0)*1.3,p[4]||0,0)}else D.scale.setScalar(1e-4);D.updateMatrix();this.m.setMatrixAt(i,D.matrix)}this.m.instanceMatrix.needsUpdate=true}}
class Toz{constructor(n,par,c){this.L=[...Array(n)].map(()=>puff(c,1,par))}koy(fn){this.L.forEach((q,i)=>{const p=fn&&fn(i);q.visible=!!p&&p[4]>.01;if(q.visible){q.position.set(p[0],p[1],p[2]);q.scale.setScalar(p[3]);q.material.opacity=Math.min(1,p[4]);q.material.rotation=i*1.7}})}}
// bir grubu malzeme başına tek geometriye indir, n kopya çiz
function filo(kok,n,par,atla=()=>false){kok.updateMatrixWorld(true);const L=new Map();kok.traverse(o=>{if(!o.isMesh||atla(o))return;const m=o.material,k=(m.map?m.map.image.width+'_'+m.map.uuid:'')+m.color.getHex();if(!L.has(k))L.set(k,{m,g:[]});const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());g.applyMatrix4(o.matrixWorld);L.get(k).g.push(g)});
 const q=new THREE.Group(),I=[];par.add(q);for(const{m,g}of L.values()){const t=g.reduce((a,b)=>a+b.attributes.position.count,0),G=new THREE.BufferGeometry();for(const[ad,s]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(t*s);let o=0;for(const x of g){a.set(x.attributes[ad].array,o);o+=x.attributes[ad].count*s}G.setAttribute(ad,new THREE.BufferAttribute(a,s))}const M=new THREE.InstancedMesh(G,m,n);M.frustumCulled=false;M.castShadow=M.receiveShadow=true;q.add(M);I.push(M)}
 const D=new THREE.Object3D();q.koy=fn=>{for(let i=0;i<n;i++){const p=fn(i);if(p){D.position.set(p[0],p[1],p[2]);D.rotation.set(p[5]||0,p[3]||0,p[4]||0,'YZX');D.scale.setScalar(p[6]||1)}else D.scale.setScalar(1e-4);D.updateMatrix();for(const m of I)m.setMatrixAt(i,D.matrix)}for(const m of I)m.instanceMatrix.needsUpdate=true};return q}
// karalama satırı (okunmaz): dalgalı mürekkep
const karala=(g,x,y,w,c='#4a2c18',b=5)=>{g.strokeStyle=c;g.lineWidth=b;g.lineCap='round';let p=x;while(p<x+w-20){const l=Math.min(30+rnd()*70,x+w-p);g.beginPath();g.moveTo(p,y);for(let a=0;a<l;a+=7)g.lineTo(p+a,y+sin(a*.55+p)*b*1.1+(rnd()-.5)*3);g.stroke();p+=l+16}};
// --- kitabın çift sayfa çizimi: karada yelkenli, havada kürek
const kitapCv=()=>cv(2048,1400,(g,W,H)=>{seed(21);g.fillStyle='#f0dcae';g.fillRect(0,0,W,H);for(let i=0;i<90;i++){const x=rnd()*W,y=rnd()*H,r=40+rnd()*200,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rnd()>.5?'190,140,70':'255,240,205'},.13)`);q.addColorStop(1,'rgba(190,140,70,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
 const mu='#3f2413',ci=(r=7)=>{g.strokeStyle=mu;g.lineWidth=r;g.lineJoin=g.lineCap='round';g.stroke()},dol=c=>{g.fillStyle=c;g.fill()};
 for(const[x,w]of[[50,924],[1074,924]]){g.strokeStyle='#a8452e';g.lineWidth=12;g.strokeRect(x,50,w,H-100);g.strokeStyle='#c9952f';g.lineWidth=5;g.strokeRect(x+18,68,w-36,H-136)}
 g.save();g.beginPath();g.rect(74,74,876,H-148);g.rect(1098,74,876,H-148);g.clip();
 // gökyüzü lekesi, güneş, bulut kıvrımları
 g.fillStyle='rgba(120,170,175,.28)';g.fillRect(0,0,W,640);g.beginPath();g.arc(330,230,80,0,7);dol('#dfa63a');ci(6);for(let i=0;i<14;i++){const a=i/14*6.283;g.beginPath();g.moveTo(330+cos(a)*98,230+sin(a)*98);g.lineTo(330+cos(a)*(i%2?126:146),230+sin(a)*(i%2?126:146));ci(6)}
 for(const[x,y]of[[640,180],[1740,190]]){g.beginPath();for(let i=0;i<4;i++)g.arc(x+i*52,y-(i%2)*22,36,PI,0);dol('#fbf0d2');ci(5)}
 // tepe
 const ty=x=>840-90*sin((x-150)/W*PI*1.05);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,ty(x));g.lineTo(W,H);g.closePath();dol('#a9b36a');ci(8);for(let i=0;i<70;i++){const x=rnd()*W,y=ty(x)+110+rnd()*400;g.beginPath();g.moveTo(x-12,y);g.lineTo(x-5,y-24);g.moveTo(x,y);g.lineTo(x+1,y-30);g.moveTo(x+12,y);g.lineTo(x+8,y-22);g.strokeStyle='#5f6d35';g.lineWidth=5;g.stroke()}
 // kütükler
 for(let i=0;i<15;i++){const x=420+i*92,y=ty(x)-24;g.beginPath();g.arc(x,y,28,0,7);dol('#c48b4a');ci(6);g.beginPath();g.arc(x,y,13,0.5,5.5);ci(4)}
 // gemi
 g.save();g.translate(1010,690);g.rotate(-.015);g.beginPath();g.moveTo(-560,-210);g.quadraticCurveTo(-520,-20,-400,10);g.lineTo(400,10);g.quadraticCurveTo(540,-40,620,-230);g.quadraticCurveTo(470,-130,330,-130);g.lineTo(-330,-130);g.quadraticCurveTo(-480,-130,-560,-210);g.closePath();dol('#a5623a');ci(10);for(const y of[-85,-40]){g.beginPath();g.moveTo(-450,y-15);g.quadraticCurveTo(-380,y,-320,y);g.lineTo(330,y);g.quadraticCurveTo(440,y-4,520,y-40);ci(5)}
 g.beginPath();g.moveTo(-340,-120);g.lineTo(340,-120);g.strokeStyle='#b5402e';g.lineWidth=16;g.stroke();
 g.beginPath();g.moveTo(70,-130);g.lineTo(70,-640);ci(16);g.beginPath();g.moveTo(-300,-620);g.quadraticCurveTo(-330,-380,-290,-215);g.quadraticCurveTo(80,-170,430,-250);g.quadraticCurveTo(80,-380,-300,-620);g.closePath();dol('#f8ecca');g.save();g.clip();for(let i=0;i<6;i++){g.fillStyle='rgba(190,60,40,.8)';g.fillRect(-320+i*130,-680,58,560)}g.restore();ci(9);
 g.beginPath();g.moveTo(70,-640);g.quadraticCurveTo(-20,-670,-90,-636);g.quadraticCurveTo(-20,-630,70,-606);dol('#b5402e');ci(5);
 // kürekçiler ve havadaki kürekler
 for(let i=0;i<7;i++){const x=-290+i*98;g.beginPath();g.moveTo(x-34,-128);g.quadraticCurveTo(x,-215,x+34,-128);g.closePath();dol(['#3f7f8f','#c9952f','#7a5a86'][i%3]);ci(6);g.beginPath();g.arc(x,-205,26,0,7);dol('#eebd8c');ci(5);g.beginPath();g.ellipse(x,-230,34,18,0,0,7);dol('#c8372d');ci(5);g.fillStyle=mu;g.beginPath();g.arc(x-9,-203,4,0,7);g.arc(x+9,-203,4,0,7);g.fill();g.beginPath();g.arc(x,-197,8,.2,2.9);ci(4);
  g.beginPath();g.moveTo(x+18,-160);g.lineTo(x-70,42);ci(11);g.beginPath();g.ellipse(x-80,66,17,40,.42,0,7);dol('#d95b3a');ci(6)}g.restore();
 // önde halat çekenler
 for(let i=0;i<3;i++){const x=1690+i*92,y=ty(x);g.beginPath();g.moveTo(x-10,y-60);g.lineTo(x-38,y-4);g.moveTo(x-6,y-60);g.lineTo(x+20,y-6);ci(11);g.beginPath();g.moveTo(x-30,y-54);g.lineTo(x+10,y-150);g.lineTo(x+38,y-140);g.lineTo(x+14,y-50);g.closePath();dol(['#c9952f','#3f7f8f','#b5402e'][i]);ci(6);g.beginPath();g.arc(x+34,y-172,23,0,7);dol('#eebd8c');ci(5);g.beginPath();g.ellipse(x+38,y-194,30,16,.2,0,7);dol('#c8372d');ci(5)}g.beginPath();g.moveTo(1600,560);g.quadraticCurveTo(1700,690,1950,ty(1950)-112);g.strokeStyle='#8a5a2c';g.lineWidth=12;g.stroke();
 g.restore();
 // yazı yerine karalama (sayfa altı)
 for(const x of[110,1134]){g.fillStyle='#f0dcae';g.globalAlpha=.94;g.fillRect(x-36,1050,876,278);g.globalAlpha=1;g.strokeStyle='#a8452e';g.lineWidth=6;g.beginPath();g.moveTo(x-36,1050);g.lineTo(x+840,1050);g.stroke();for(let j=0;j<4;j++)karala(g,x,1106+j*58,j==3?480:800)}
 g.fillStyle='#b5402e';g.fillRect(1134,1078,70,70);
 const o=g.createLinearGradient(W/2-120,0,W/2+120,0);o.addColorStop(0,'rgba(70,35,10,0)');o.addColorStop(.5,'rgba(70,35,10,.5)');o.addColorStop(1,'rgba(70,35,10,0)');g.fillStyle=o;g.fillRect(W/2-120,0,240,H)});
export function sefer(env){const s=new THREE.Scene(),L=F.isik(s,env,20,V(0,0,0)),gun=F.gokTex(),aks=F.gokTex('#e59a8e','#ffd694');s.background=gun;s.fog=new THREE.Fog(0xe2e6d2,90,330);
 const isikla=(h,r,yon,o={})=>{const{g=2.7,gc=0xffe9c4,he=.75,hc=0xbfe2ff,e=.3}=o,c=L.gunes.shadow.camera;L.gunes.position.copy(h).addScaledVector(yon.clone().normalize(),r*3);L.gunes.target.position.copy(h);L.gunes.target.updateMatrixWorld();c.left=c.bottom=-r;c.right=c.top=r;c.far=r*7;c.updateProjectionMatrix();L.gunes.shadow.normalBias=r*.002;L.gunes.intensity=g;L.gunes.color.set(gc);L.hemi.intensity=he;L.hemi.color.set(hc);s.environmentIntensity=e};
 // ny: hedefin ekrandaki dikey yeri (-1 alt, 1 üst)
 const bak=(cam,p,h,fov,ny=.28,sr)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);if(sr)cam.position.add(sr);cam.lookAt(sr?h.clone().add(sr):h);cam.rotateX(-Math.atan(Math.tan(fov*PI/360)*ny))};
 const koy=(o,par,p,ry=0,rx=0,rz=0,sc=1)=>{if(o.parent!==par)par.add(o);o.position.copy(p);o.rotation.set(rx,ry,rz,'YXZ');o.scale.setScalar(sc);o.visible=true;return o};
 // el -> dünya noktası (iki kemikli kol)
 const tut=(c,i,w,bas=c===q?.25:.27)=>{const gv=c.govde,g=c.kollar[i];gv.updateWorldMatrix(true,false);const v=gv.worldToLocal(w.clone()).sub(g.position),d=v.length(),a=c===q?.27:.28,b=bas,l=Math.min(d,a+b-.01),th=Math.acos(clamp((l*l-a*a-b*b)/(2*a*b),-1,1)),h=V(0,-a-b*cos(th),b*sin(th)).normalize();g.quaternion.setFromUnitVectors(h,v.normalize());g.scale.y=clamp(d/(a+b-.01),1,1.9);g.dirsek.rotation.set(-th,0,0)};
 // ---- KARA DÜNYASI
 const kara=new THREE.Group();s.add(kara);const ze=F.zemin((x,z)=>hz(x+5,z),210,150,{yolZ:0,nx:150,nz:64});ze.position.x=5;kara.add(ze);
 {const k=F.kutukYolu(2).children[0];const n=142,m=new THREE.InstancedMesh(k.geometry,k.material,n),D=new THREE.Object3D();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;kara.add(m);kara.don=s0=>{for(let i=0;i<n;i++){const x=-84+i*1.15;D.position.set(x,hx(x)+.24,0);D.rotation.set(0,0,-s0/.24*.5+i*1.7);D.updateMatrix();m.setMatrixAt(i,D.matrix)}m.instanceMatrix.needsUpdate=true}}
 kara.add(F.orman(170,i=>{const z0=r01(i,1),z=i%3?-(10+z0*52):(27+z0*40),x=-88+r01(i)*158;return[x,hz(x,z)-.3,z,4+r01(i,2)*4.5]}));
 // çalı/çiçek: yakın paralaks
 {const n=150,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,1),std(0xffffff,.95),n),D=new THREE.Object3D();for(let i=0;i<n;i++){const x=-86+r01(i,5)*156,z=(i%2?1:-1)*(3.9+r01(i,6)*5),k=.35+r01(i,7)*.75;D.position.set(x,hz(x,z)+k*.15,z);D.scale.set(k*1.3,k*.9,k*1.2);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,RK([0x4f9a46,0x6fae4a,0x3f8a4c][i%3]))}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;kara.add(m);const c=new THREE.InstancedMesh(S(.11,8,6),std(0xffffff,.8),240);for(let i=0;i<240;i++){const x=-86+r01(i,8)*156,z=(i%2?1:-1)*(3.5+r01(i,9)*8);D.position.set(x,hz(x,z)+.12,z);D.scale.setScalar(.7+r01(i,3)*.7);D.updateMatrix();c.setMatrixAt(i,D.matrix);c.setColorAt(i,RK([0xfff3d0,0xf7c948,0xf08a7a][i%3]))}c.frustumCulled=false;kara.add(c)}
 const gok=[];for(let i=0;i<9;i++){const b=F.bulut(5+r01(i)*4,i+1);gok.push(b);s.add(b)}
 const bulutlar=(M,t)=>gok.forEach((b,i)=>{b.visible=!!M;if(M){const[x,y,z]=M(i);b.position.set(x+t*.4,y,z)}});
 // ---- HALİÇ + KARŞI KIYI
 const su=F.deniz(200,260,F.RENK.halic);su.position.set(168,WY,0);s.add(su);
 const sehir=new THREE.Group();s.add(sehir);{const a=F.sur(48);a.rotation.y=-PI/2;for(let i=-2;i<=2;i++){const b=i?a.clone():a;b.position.set(0,-.6,i*48);sehir.add(b)}const k=F.sehir();k.rotation.y=-PI/2;k.scale.setScalar(1.25);k.position.set(20,5.5,-4);sehir.add(k);const k2=k.clone();k2.children.slice(0,8).forEach(o=>{if(o.geometry.type!='ConeGeometry')o.visible=false});k2.position.set(16,3.5,62);sehir.add(k2);const k3=k2.clone();k3.position.z=-70;sehir.add(k3);const y=mesh(S(1,40,16),std(0x93a765,1),[40,-3,0],sehir);y.scale.set(36,10,130)}sehir.position.set(176,WY,0);
 const gal=F.galata();gal.position.set(66,hx(66)+.5,-46);gal.rotation.y=.5;gal.scale.setScalar(1.15);s.add(gal);
 // filo (hafif kopya) + minik tayfa
 const ornek=F.gemi({tayfa:0});ornek.yelken(.3,1);ornek.kurekler.forEach(k=>k.g.rotation.set(k.z*.1,0,0));{const r=std(F.RENK.sarik,.85),t=std(0xe7c79a,.8);for(let i=0;i<6;i++)for(const y of[0,1]){const p=ornek.oturak(i,y);mesh(C(.22,.34,.85,8),t,[p.x,p.y+.3,p.z],ornek);mesh(S(.33,10,7),r,[p.x,p.y+.98,p.z],ornek)}}
 const NF=46,fl=filo(ornek,NF,s,o=>o.geometry.type=='TubeGeometry'&&o.material.color.getHex()==0xc8452f);
 // ---- ASIL GEMİ
 const gm=F.gemi({bos:[0,0]}),kz=F.kizak();gm.add(kz);s.add(gm);gm.kurekler.forEach(k=>{k.g.position.x-=k.i==0&&k.z>0?1.32:1.08;k.g.children[0].position.z=k.z*.35;k.g.children[0].scale.y=1.295});
 const sapN=(g,i,y,d)=>{const k=g.kurekler[i*2+y];k.g.updateWorldMatrix(true,false);return k.g.localToWorld(V(0,0,-k.z*d))};
 const cek=(t,f,g=1)=>{gm.updateWorldMatrix(true,false);gm.kurekler.forEach(k=>{k.g.rotation.set(k.z*(.2+.3*sin(f)*g),k.z*.4*cos(f)*g,0);k.g.updateWorldMatrix(false,true)});gm.tayfa.forEach(({a,i,y})=>{const e=sin(f+.5);a.poz(t+i*.3,{egil:-.02-.26*cos(f)*g,agiz:g>0?.35+.35*sin(f+1):0,kafa:[-.08+.1*cos(f),0,.08*sin(f*.5+i)],saskin:.1});for(const j of[0,1])tut(a,j,sapN(gm,i,y,(y?j:1-j)?.68:1.02))})};
 const tayfaGor=f=>gm.tayfa.forEach(x=>x.a.visible=f(x));
 // davulcu: pruvada, tayfaya dönük
 const dv=F.adam({tip:'asker',i:1}),DP=V(5.05,F.GUV+.12,0);mesh(B(1.5,.14,1.5),F.ahsapMat(),[5.05,F.GUV+.05,0],gm);gm.add(dv);const dr=new THREE.Group();dv.govde.add(dr);{const k=std(0xc8372d,.5),p=std(0xf6ead0,.8),a=std(0xe0ad3c,.5);mesh(C(.46,.46,.5,30),k,[0,0,0],dr);for(const e of[-1,1]){mesh(C(.44,.44,.02,30),p,[0,e*.255,0],dr);const h=mesh(new THREE.TorusGeometry(.46,.035,8,34),a,[0,e*.24,0],dr);h.rotation.x=PI/2}for(let i=0;i<10;i++){const q=i/10*6.283,h=mesh(C(.016,.016,.52,5),p,[cos(q)*.475,0,sin(q)*.475],dr);h.rotation.set(0,-q,0);h.rotateX((i%2?1:-1)*.35)}const ka=mesh(new THREE.TorusGeometry(.42,.035,6,30),std(0x6e4526,.9),[0,1.02,.0],dv.govde);ka.rotation.set(.5,0,0);ka.scale.set(.85,1,1);ka.visible=false}
 dr.position.set(0,.78,.66);dr.rotation.x=.5;const tok=[0,1].map(i=>{const g=new THREE.Group();mesh(C(.028,.035,.52,8),F.ahsapMat(),[0,-.2,0],g);mesh(S(.085),std(0xf6ead0,.8),[0,-.48,0],g);dv.kollar[i].el.add(g);return g});
 const halka=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,50),new THREE.MeshBasicMaterial({color:0xfff3c8,transparent:true,depthWrite:false}));s.add(m);return m});
 // ---- KÜRDAN
 const q=kurdan(),sr=F.sarikTak(q);s.add(q);const SR0=sr.position.clone(),yuz=q.kafa.children[0].material,kpk=q.goz[0].kapak.material,kpk2=q.goz[1].kapak.material;
 // sarık kuyruğu (rüzgârda uçar)
 const ku=mesh(new THREE.PlaneGeometry(.3,1.5,2,14).translate(0,-.75,0),std(F.RENK.sarik,.85,0,{side:THREE.DoubleSide}),[0,.14,-.42],sr);ku.frustumCulled=false;const kuT=(t,g)=>{const p=ku.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=1-(i/3|0)/14,f=1-k,y=f*1.5;p.setXYZ(i,((i%3)-1)*.14*(1-.3*f)+.16*f*sin(t*17-f*6)*g,-y*(1-g*.85)+.18*f*sin(t*23-f*7)*g,-.1*f-y*g*.92)}p.needsUpdate=true;ku.geometry.computeVertexNormals()};
 const yan=[-1,1].map(e=>{const m=mesh(S(.15,18,12),std(0xf5c6a4,.65),[e*.36,-.24,.44],q.kafa);return m});
 // asker takımı
 const as=[...Array(8)].map((_,i)=>{const a=F.adam({i:i+2});s.add(a);return a}),asTen=as.map(a=>a.kafa.children[0].material.color.clone());
 const hal=[...Array(4)].map(()=>{const m=mesh(C(.05,.05,1,7).translate(0,.5,0),std(F.RENK.halat,.9),[0,0,0],s);return m}),ger=(m,a,b)=>{m.visible=true;m.position.copy(a);const d=b.clone().sub(a);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
 // itme kirişi
 const kir=new THREE.Group();gm.add(kir);mesh(C(.2,.2,7.4,16).rotateX(PI/2),F.ahsapMat(),[-7.05,0,0],kir);for(const z of[-1.05,1.05])mesh(B(1.7,.24,.24),F.ahsapMat(),[-6.2,-.2,z],kir).rotation.z=-.22;
 const ter=new Par(44,S(.07,8,6),std(0xa8e2ff,.1,0,{emissive:0x4fa8d8,emissiveIntensity:.5}),s),dam=new Par(230,S(.085,9,7),std(0xa5dcee,.12,0,{emissive:0x4fa6c4,emissiveIntensity:.35}),s),toz=new Toz(22,s,0xe2cda4),kop=new Toz(26,s,0xffffff);
 const dalga=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,56).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));s.add(m);return m});
 const sutun=new THREE.Group();s.add(sutun);{const m=std(0xc4ebf6,.18,0,{emissive:0x5fb4d0,emissiveIntensity:.3});for(let i=0;i<13;i++){const c=mesh(new THREE.LatheGeometry([[.3,-.05],[.24,.2],[.18,.42],[.15,.6],[.17,.74],[.19,.84],[.15,.94],[.08,.985],[.001,1]].map(p=>new THREE.Vector2(...p)),26),m,[0,0,0],sutun);c.castShadow=false}}
 const slap=(t,t0,p,k,o={})=>{const a=t-t0,on=a>=0&&a<1.5;dam.koy(on?i=>{const g=r01(i,1)*6.283,v=(1.2+3.4*r01(i,2))*k,w=(3.5+6*r01(i,3))*k*(i%3?1:.6),y=w*a-9.5*k*a*a;if(y<-.1)return null;const cg=o.on?Math.max(-.12,cos(g)):cos(g);return[p.x+cg*(v*a+.3*k),p.y+y,p.z+sin(g)*(v*a+.3*k),k*(.5+1.1*r01(i,4))*(1-ss(.9,1.5,a)),0,1.25]}:null);kop.koy(on?i=>{if(o.on&&a>.5)return null;const g=i/26*6.283*3,r=(.5+2.6*eo(0,1.1,a)*(.5+.6*r01(i,5)))*k;return[p.x+cos(g)*r,p.y+.15*k+(.9*sin(Math.min(1,a*1.6)*PI)*r01(i,6))*k,p.z+sin(g)*r,(.7+1.3*a)*k,.8*(1-a/1.4)]}:null);
  const sb=o.on?.42:.62;sutun.visible=a>=0&&a<sb;sutun.position.copy(p);if(sutun.visible)sutun.children.forEach((c,i)=>{const g=i/12*6.283,ic=i==12,hh=(ic?2.7:1.0+1.3*r01(i,7))*k*sin(Math.min(1,a/sb)*PI*.94+.14);c.position.set(ic?0:cos(g)*k*(.55+1.2*a),0,ic?0:sin(g)*k*(.55+1.2*a));c.rotation.set(0,0,0);if(!ic){c.rotation.set(sin(g)*.38,0,-cos(g)*.38)}c.scale.set(k*(ic?1.5:1),Math.max(.01,hh),k*(ic?1.5:1))});
  dalga.forEach((m,i)=>{const b=a-i*.16;m.visible=b>0&&b<1.5&&a<2.2;m.position.set(p.x,p.y+.16+i*.01,p.z);m.scale.setScalar(k*(.6+4.2*eo(0,1.6,b)));m.material.opacity=.75*(1-b/1.5)})};
 // ---- KİTAP
 const kt=new THREE.Group();s.add(kt);{const T=kitapCv(),sol=tex(T),sag=tex(T);for(const[x,o]of[[sol,0],[sag,.5]]){x.repeat.set(.5,1);x.offset.x=o;x.anisotropy=8}const dr=std(0x7a2f22,.6),al=std(0xd9a93a,.35,.6),ka=std(0xe9d4a2,.9),W=3.3,H=4.5;kt.W=W;
  const say=(par,e,mp)=>{const g=new THREE.PlaneGeometry(W,H,24,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=(p.getX(i)+W/2)/W,d=e>0?a:1-a;p.setXYZ(i,e*d*W*.985,p.getY(i),.2+.26*sin(Math.pow(d,.55)*PI)*(1-d*.55))}g.computeVertexNormals();mesh(g,std(0xffffff,.85,0,{map:mp,side:THREE.DoubleSide}),[0,0,0],par)};
  const yap=(e)=>{const g=new THREE.Group();kt.add(g);mesh(B(W+.22,H+.36,.12),dr,[e*(W/2+.08),0,-.06],g);mesh(B(W-.02,H-.04,.2),ka,[e*W/2,0,.1],g);for(const y of[-1,1]){mesh(B(.5,.5,.16),al,[e*(W-.06),y*(H/2-.06),-.06],g)}say(g,e,e<0?sol:sag);return g};kt.sag=yap(1);kt.sol=yap(-1);mesh(C(.2,.2,H+.36,16),dr,[0,0,-.06],kt);
  kt.yap=[0,1,2].map(i=>{const g=new THREE.Group();kt.add(g);mesh(new THREE.PlaneGeometry(W*.96,H*.97).translate(W*.49,0,0),std([0xf0dcae,0xe9d09a,0xf5e6c0][i],.9,0,{side:THREE.DoubleSide}),[0,0,.3],g);return g});
  const ay=F.ahsapMat();for(const x of[-2.1,2.1]){const a=mesh(B(.26,5.2,.26),ay,[x,-.35,-.95],kt);a.rotation.x=.3;if(x<0)kt.ayak=a}mesh(B(6.4,.22,.9),ay,[0,-H/2-.3,.12],kt)}
 // tüy kalem ve mektup
 const tuy=new THREE.Group();{const sh=new THREE.Shape();sh.moveTo(0,.25);sh.bezierCurveTo(.3,.5,.26,1.2,.03,1.75);sh.bezierCurveTo(-.2,1.3,-.2,.6,0,.25);const g=new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false,curveSegments:20});mesh(g,std(0x3f9cc0,.75,0,{side:THREE.DoubleSide}),[0,0,-.01],tuy);mesh(C(.018,.022,2,8),std(0xd8b070,.6),[0,.65,0],tuy);mesh(new THREE.ConeGeometry(.024,.14,8),std(0x2a1c2e,.4),[0,-.4,0],tuy).rotation.x=PI}
 const mek=new THREE.Group();{const c=cv(256,340,g=>{seed(5);g.fillStyle='#f7e8c4';g.fillRect(0,0,256,340);for(let j=0;j<8;j++)karala(g,26,46+j*33,j==7?90:200,'#3c2a55',3.4);g.fillStyle='#d23c2e';g.beginPath();g.arc(200,300,15,0,7);g.fill()});const g=new THREE.PlaneGeometry(.72,.94,10,10);mek.g=g;mesh(g,std(0xffffff,.85,0,{map:tex(c),side:THREE.DoubleSide}),[0,0,0],mek)}const mekT=(t,d)=>{const p=mek.g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,d*sin(p.getX(i)*5+t*3)+.05*Math.pow(p.getY(i)/.47,2)*(1-d*4));p.needsUpdate=true;mek.g.computeVertexNormals()};
 // ---- FİNAL GEMİSİ (yelkensiz, küreksiz sade tekne) ve yüzen sarık
 const gf=F.gemi({tayfa:0,yelkenli:0});gf.kurekler.forEach(k=>k.g.visible=false);s.add(gf);const ys={kafa:new THREE.Group()};{const y=F.sarikTak(ys);y.position.set(0,0,0);y.rotation.set(0,0,0);s.add(ys.kafa)}{const h=new THREE.Group();gf.add(h);gf.halat=h;for(let i=0;i<4;i++){const r=mesh(new THREE.TorusGeometry(.42-.04*i,.07,8,30),std(F.RENK.halat,.9),[1.6,F.GUV+.07+i*.11,1.0],h);r.rotation.x=PI/2}}
 // ---- SIFIRLAMA
 const bas=()=>{kara.visible=su.visible=sehir.visible=gm.visible=true;gal.visible=fl.visible=kt.visible=gf.visible=ys.kafa.visible=tuy.visible=mek.visible=kir.visible=dv.visible=sutun.visible=false;kz.visible=true;s.background=gun;s.fog.color.set(0xe2e6d2);s.fog.near=90;s.fog.far=330;for(const a of[...as,...hal,...halka,...dalga,...yan])a.visible=false;ter.koy(null);dam.koy(null);toz.koy(null);kop.koy(null);tayfaGor(()=>true);yuz.color.set(0xffffff);kpk.color.set(0xfde6c4);kpk2.color.set(0xfde6c4);q.visible=true;q.kafa.scale.setScalar(1);q.gozluk.rotation.y=0;q.gozluk.position.x=0;for(const c of[q,dv,...as])for(const k of c.kollar)k.scale.set(1,1,1);sr.visible=true;sr.position.copy(SR0);sr.rotation.set(-.12,0,0);ku.visible=false;gm.seren.visible=gm.yelkenM.visible=true;as.forEach((a,i)=>a.kafa.children[0].material.color.copy(asTen[i]))};
 const gemiKoy=(X,ek=0,ay=0)=>{const d=durus(X);gm.position.set(X,d.y+ay,0);gm.rotation.set(0,0,d.a+ek);gm.updateMatrixWorld(true);return d},gl=(x,y,z)=>gm.localToWorld(V(x,y,z));
 // Kürdan oturakta, kürek başında
 const kurdanKurek=(t,f,g,p)=>{const o=gm.oturak(0,0);koy(q,gm,V(o.x+.06,o.y-.27,o.z+.06),-PI/2);q.poz(t+1,{bac:[-1.35,-1.35],egil:-.04-.24*cos(f)*g,...p});for(const j of[0,1])tut(q,j,sapN(gm,0,0,j?.72:1.16))};
 // ==== 1 HAVADA KÜREK 41.5–45.5
 const havada=(t,k,agz,cam)=>{bas();sehir.visible=su.visible=false;const X=-20+3.4*(t-41.5),W=6.98,f=(t-42.9)*W,zip=Math.abs(sin(f*.5));gemiKoy(X,.012*sin(t*5),.05*zip);kara.don(X);
  if(t>42.72&&t<43.72)tayfaGor(({i,y})=>i<4||y>0&&i<5);const ac=geri(u(41.72,42.35,t));gm.yelken(t,ac*(1+.08*sin(t*9)));gm.flamaT(t);cek(t,f,1);
  bulutlar(i=>[-40+r01(i)*90,13+r01(i,1)*17,-60-r01(i,2)*30],t);
  // davul
  const vu=x=>{const p=((t-42.9)/.45+x*.5);const a=((p%1)+1)%1;return a<.25?1-a*4:ss(.35,.95,a)*0-(ss(.25,.75,a)-ss(.8,1,a))},ca=t>42.45;koy(dv,gm,DP,-PI/2+.25);const z=ca?Math.max(vu(0),vu(1),0):0;dv.poz(t,{agiz:.5+.4*z,egil:.08*z-.06,kafa:[-.12+.2*z,0,.14*sin(f*.5)],esne:-.05*z});
  for(const j of[0,1]){const v=ca?vu(j):-.6;dv.govde.updateWorldMatrix(true,false);const p=dv.govde.localToWorld(V((j?1:-1)*(.33+.34*Math.max(0,-v)),1.12+Math.max(0,-v)*.42-.02*v,.62-Math.max(0,-v)*.12));tut(dv,j,p);tok[j].rotation.set(-1.5-.5*Math.max(0,-v),0,0)}dr.scale.set(1+.07*z,1-.1*z,1+.07*z);
  const dw=gl(4.45,2.75,0);halka.forEach((m,i)=>{const a=t-(42.9+(Math.floor((t-42.9)/.45)-i)*.45),on=t>42.9&&a<1.0&&t-a>42.85&&t<43.8;m.visible=on;if(on){m.position.copy(dw);m.scale.setScalar(.5+2.6*a);m.material.opacity=.75*(1-a);m.quaternion.copy(cam.quaternion)}});
  const co=ss(43.6,43.85,t);kurdanKurek(t,f,1,{agiz:Math.max(agz,.4+.25*sin(f)),gul:1,kasY:.9,kas:-.25,bak:[.25+.3*sin(f*.5),.2],kafa:[-.06-.1*cos(f),.42,.13*sin(f*.5)],dik:.12*zip,esne:.05*sin(f)});
  toz.koy(i=>{const a=((t*1.3+r01(i))%1);if(i>13)return null;const w=gl(-4.5-a*3.5,-.9+a*.6,(i%2?1:-1)*(1.6+r01(i,2)*1.3));return[w.x,w.y,w.z,.5+a*1.3,.4*(1-a)]});
  isikla(V(X,3,0),12,V(-.75,1.1,1.15),{g:2.9});
  if(t<42.72){const c=ss(41.5,42.72,t);bak(cam,gl(lerp(-13.5,-10.5,c),lerp(1.2,2.0,c),lerp(13,12,c)),gl(-.6,4.3,0),52,.24);return}
  if(t<43.72){const c=u(42.72,43.72,t);bak(cam,gl(lerp(1.3,1.9,c),lerp(3.9,3.6,c),lerp(4.9,4.3,c)),gl(4.8,2.75,.1),42,.26,sars(t,.05*z));halka.forEach(m=>m.quaternion.copy(cam.quaternion));return}
  const c=ss(44.1,45.3,t);bak(cam,mix(gl(-8.0,4.0,4.4),gl(-9.6,5.4,12.2),c),mix(gl(-3.6,2.75,.9),gl(-1.9,2.5,.8),c),lerp(44,46,c),lerp(.3,.26,c))};
 // ==== 2 TARİHÇİ 45.5–49.15
 const tarihci=(t,k,agz,cam)=>{bas();sehir.visible=su.visible=false;const X=-27+1.1*(t-45.5),P=V(-16,hx(-16),9.2);gemiKoy(X);kara.don(X);gm.yelken(t,1);gm.flamaT(t);cek(t,(t-42.9)*5,1);bulutlar(i=>i<4?[-44+i*19,23+r01(i,1)*9,-62-r01(i,2)*20]:[0,-90,0],t);
  const q0=ss(46.42,46.62,t),ik=ss(46.5,46.95,t);P.y=hz(P.x,P.z);
  // kitap düşer, güm, açılır
  const du=Math.pow(u(46.28,46.52,t),2),ag=geri(u(46.56,47.15,t)),gu=vur(t,46.52,.12);kt.visible=t>46.28;kt.scale.setScalar(.76);const KP=V(P.x+.22,P.y+2.75,P.z-2.0);kt.position.copy(KP).add(V(0,9*(1-du)+.12*gu*Math.abs(sin((t-46.52)*30)),0));kt.rotation.set(-.14,-.02,.03*gu*sin((t-46.52)*40));kt.sol.rotation.y=PI*(1-ag)*.995;kt.sol.position.z=.44*(1-ag);kt.ayak.visible=ag>.55;kt.yap.forEach((g,i)=>{const a=eo(46.62+i*.13,47.2+i*.16,t);g.visible=a<.995&&t>46.5;g.rotation.y=-PI*a;g.position.z=.02*i});
  toz.koy(i=>{const a=t-46.52;if(a<0||a>.8)return null;const g=i/22*6.283;return[KP.x+cos(g)*(2.5+3*a),P.y+.3+a*1.2*r01(i),KP.z+1+sin(g)*(1+1.6*a),1+2*a,.7*(1-a/.8)]});
  const say=ss(46.75,47.0,t),ka=vur(t,46.52,.16);koy(q,s,P.clone().add(V(-1.15*ik,.25*ka*Math.abs(sin((t-46.52)*18)),.2*ik)),lerp(0,.3,say));
  const on=ss(47.64,47.8,t)*(1+.0),nod=sin(u(47.7,48.5,t)*PI*3)*.14;q.poz(t,{agiz:t>46.3&&t<46.7?Math.max(agz,.6*ka):agz,gul:.3,kas:lerp(.25,-.15,say),tek:.6*(1-say)+.5*say,kasY:ka*1.2+.2,bak:[lerp(0,.1,say),.05],kafa:[-.03+nod,lerp(0,-.18,say),.05*sin(t*2.2)],dik:ka*1,esne:-.14*ka+.03*(1-ik)*sin(u(45.5,45.9,t)*PI)});
  q.updateMatrixWorld(true);const gv=q.govde,wl=(x,y,z)=>gv.localToWorld(V(x,y,z)),kb=sin(t*7)*.02*(1-say);tut(q,0,mix(wl(-.55,.5,.25),wl(.1,.82+kb,.5),ss(45.55,45.8,t)));
  const ug=V(KP.x+.1+.35*sin(t*3),KP.y+.5+.25*sin(t*3.9),KP.z+1.0),el=mix(wl(.62,.5,.2),wl(.72,1.15,.0),say);tut(q,1,el);tuy.visible=say>.02;if(tuy.visible){koy(tuy,s,el,0,0,0,1.15*say);const d=ug.clone().sub(el).normalize();tuy.quaternion.setFromUnitVectors(V(0,1,0),d);tuy.rotateY(.25*sin(t*3));tuy.position.addScaledVector(d,.1)}
  isikla(P.clone().add(V(0,2.5,-3)),11,V(-.55,1.0,1.5),{g:2.9});
  const c=ss(46.36,46.72,t),z=u(46.7,49.15,t),z0=u(45.5,46.4,t);bak(cam,mix(P.clone().add(V(.15,1.75,6.9-.5*z0)),P.clone().add(V(.4+.15*z,2.5,lerp(12.4,11.6,z))),c),mix(P.clone().add(V(0,1.25,0)),P.clone().add(V(.2,2.3,-1.4)),c),lerp(38,38,c),lerp(.14,.27,c),sars(t,.16*gu))};
 // ==== 3 YOKUŞ YUKARI ZORDU 49.15–50.62
 const mor=(m,k,o)=>m.color.copy(o||RK(0xffffff)).lerp(RK(o?0xb0508a:0xe08ad0),k);
 const zor=(t,k,agz,cam)=>{bas();sehir.visible=su.visible=false;const it=Math.abs(sin((t-49.15)*6.2)),X=-55+.35*k+.12*it-.5*ss(50.3,50.55,t);const d=gemiKoy(X,0,.02*sin(t*40));kara.don(X);gm.yelken(t,1);gm.flamaT(t);kir.visible=true;gm.kurekler.forEach(k=>k.g.rotation.set(k.z*.12,0,0));tayfaGor(({i})=>i<3);gm.tayfa.forEach(({a,i,y})=>{a.poz(t+i,{agiz:.5,egil:.1,saskin:.5,kafa:[.1,(y?-1:1)*.3,0]});for(const j of[0,1])tut(a,j,sapN(gm,i,y,(y?j:1-j)?.68:1.02))});
  bulutlar(i=>[-70+r01(i)*90,9+r01(i,1)*18,-55-r01(i,2)*30],t);const tr=sin(t*62)*.02,mr=.35+.65*ss(49.2,50.1,t);
  // sırtıyla iten Kürdan: ayakları geri geri kayar
  const fz=t*15;koy(q,gm,V(-8.5+tr*.5,-OTUR+.42,0),-PI/2,-.5-.05*it,tr,1.5);mor(yuz,.9*mr);mor(kpk,mr*.8,RK(0xfde6c4));mor(kpk2,mr*.8,RK(0xfde6c4));
  q.poz(t,{agiz:Math.max(agz*.8,.25+.3*it),gul:-1,kas:.95,kasY:-.3,kapak:.3+.24*it,bak:[.1,.3],kafa:[.34+.08*it,.15*sin(t*7),tr*2],esne:-.1*it+.04,dik:.25+.2*it,bac:[-.25+.65*sin(fz),-.25-.65*sin(fz)],gozlukY:.35});
  for(const j of[0,1])tut(q,j,gl(-7.2,.2,(j?1:-1)*.95));
  [[2,-2.15],[3,2.15]].forEach(([i,z],n)=>{const a=as[n];koy(a,gm,V(-8.3,-OTUR+.42,z),-PI/2+(z<0?.1:-.1),-.5-.05*it,0,1.12);a.poz(t+n,{agiz:.5+.3*it,kizgin:1,kapak:.35+.3*it,kafa:[.3,(n?-.25:.25),.1*sin(t*9+n)],yuru:fz*.9+n*2});for(const j of[0,1])tut(a,j,gl(-7.18,.1,z+(j?1:-1)*.5));a.kafa.children[0].material.color.lerp(RK(0xb34a86),.75*mr)});
  // yandan halatla çekenler
  [[1],[-1]].forEach(([e],n)=>{const a=as[n+2];koy(a,gm,V(-5.2,-OTUR,e*3.5),PI/2,.45,0,1.1);a.poz(t+n+3,{yuru:t*9+n,kizgin:1,agiz:.5,kafa:[-.2,e*.6,0]});for(const j of[0,1])tut(a,j,gl(-4.75,.45,e*(3.1+j*.15)));ger(hal[n],gl(-4.9,.4,e*3.15),gl(4.6,1.1,e*1.75));a.kafa.children[0].material.color.lerp(RK(0xb34a86),.6*mr)});
  const kf=q.kafa.getWorldPosition(V());q.updateMatrixWorld(true);q.kafa.getWorldPosition(kf);ter.koy(i=>{const a=(t*2.1+r01(i))%1,n=i%4,w=n<2?kf:as[n-2].kafa.getWorldPosition(V()),g=r01(i,1)*6.283,r=n<2?1.05:.5;return[w.x-.35-a*.5,w.y+.35*r+1.6*a-3.4*a*a+r*.4,w.z+cos(g)*(r+1.5*a),(1.0+.8*r01(i,3))*(1-a*.5),0,1.5]});
  toz.koy(i=>{const a=(t*2.2+r01(i))%1,w=gl(-8.9-a*2,-.95+a*.7,(r01(i,2)-.5)*5.4);return[w.x,w.y,w.z,.5+a*1.3,.6*(1-a)]});
  isikla(gl(-6,1,0),11,V(-1.15,1.25,.85),{g:2.9});bak(cam,gl(-18.2+.6*k,2.3,5.6).add(V(0,.4,0)),gl(-7.5,1.45,.1),42,.2,sars(t,.03+.04*it))};
 // ==== 4 YOKUŞ AŞAĞI 50.62–52.52
 const KAM=V(5.75,2.1,0);const kasa=mesh(B(1.5,.75,.9),F.ahsapMat(),[5.5,1.74,0],gm);
 const asagi=(t,k,agz,cam)=>{bas();sehir.visible=su.visible=true;gal.visible=true;const a=t-50.62,X=29.5+4.2*a+11.5*Math.pow(Math.max(0,a-.22),2.0)*.62,hiz=ss(.25,.9,a);const d=gemiKoy(X,.02*sin(t*31)*hiz,.07*Math.abs(sin(t*23))*hiz);kara.don(X*1.0);gm.yelken(t*1.6,1.05);gm.flamaT(t*2);bulutlar(i=>[-50+r01(i)*70,16+r01(i,1)*26,(r01(i,2)-.5)*110],t);
  gm.kurekler.forEach(k=>k.g.rotation.set(k.z*(-.35+.15*sin(t*19+k.i)),k.z*.25*sin(t*15+k.i*2),0));gm.tayfa.forEach(({a:b,i,y})=>b.poz(t+i,{agiz:.7+.3*sin(t*9+i),saskin:1,egil:-.25,sag:[-2.7+.3*sin(t*21+i),.45,-.3],sol:[-2.7+.3*sin(t*19+i*2),.45,-.3],kafa:[-.15,PI*.0+.5*sin(i+t*3),.1*sin(t*17+i)]}));
  // tayfa burna dönsün: yüzleri görünür
  gm.tayfa.forEach(({a:b})=>b.rotation.y=PI/2);
  koy(q,gm,V(6.0,2.12+.03*sin(t*57)*hiz,0),PI/2,.16-.3*hiz,.03*sin(t*41)*hiz,1);ku.visible=true;kuT(t,.35+.65*hiz);yan.forEach((m,j)=>{const e=j?1:-1;m.visible=hiz>.1;m.position.set(e*(.36+.03*sin(t*47+j)*hiz),-.2+.04*sin(t*53+j*2)*hiz,.43);m.scale.set(1.1+.25*hiz+.14*sin(t*49+j),.95+.18*sin(t*61+j),.62)});
  q.poz(t+1,{agiz:clamp(Math.max(agz,.35+.65*hiz)),gul:-1,kas:-.9,kasY:1,bak:[.12*sin(t*13),-.35],kafa:[.02+.05*sin(t*37)*hiz,.1*sin(t*6),.06*sin(t*29)*hiz],dik:-.32*hiz,esne:.1*hiz+.03*sin(t*45)*hiz,ruzgar:1.5*hiz,gozlukY:-.25*hiz});q.kafa.scale.set(1-.03*hiz+.03*sin(t*51)*hiz,1+.04*hiz,1);sr.rotation.set(-.12-.5*hiz+.05*sin(t*33)*hiz,0,.05*sin(t*27)*hiz);sr.position.set(0,SR0.y+.05*hiz,SR0.z-.24*hiz);
  for(const j of[0,1])tut(q,j,gl(6.47,2.84,(j?1:-1)*.72));
  // frenci askerler: halata asılı, topukları toprağı yarar
  const pz=[];for(let i=0;i<6;i++){const b=as[i],e=i%3==2?1:-1,n=e>0?(i/3|0):[0,1,0,2,3][i],kn=gl(-1.2,1.95,e*1.8),s1=V(X-14,hx(X-14)+1.35,e*13),l=f=>kn.clone().lerp(s1,f),f=.34+.16*n,p=l(f+.06),hop=.3*Math.abs(sin(t*11+i*1.3))*hiz,y=hz(p.x,p.z);
   koy(b,s,V(p.x-.25,y+hop+.02,p.z-.0),PI/2+e*.45,-.7+.16*sin(t*12+i),.12*sin(t*9+i),1.15);b.poz(t+i,{agiz:1,saskin:.9,kafa:[.45,0,0]});b.bacak.forEach((m,n)=>m.rotation.x=-.5+.2*sin(t*25+n*2+i));pz.push([p.x,y,p.z]);tut(b,0,l(f));tut(b,1,l(f-.03));if(i==0||i==2)ger(hal[i],kn,s1)}
  toz.koy(i=>{const n=pz[i%6],g=(t*2.4+r01(i))%1;return[n[0]-.2-g*2.2,n[1]+.25+g*.9,n[2]+(r01(i,2)-.5)*1.2,.6+g*1.9,.75*(1-g)*hiz]});
  isikla(gl(0,2,0),13,V(1.0,1.35,.8),{g:2.9});
  const c=ss(51.0,51.28,t),y1=V(44,1.6,15.5),h1=V(X+.5,hx(36)+3.0,0);if(t<51.08){bak(cam,V(43+2*a,2.2-1*a,16.5),V(33.5+5*a,2.6-2.5*a,0),54,.22,sars(t,.05*hiz));return}
  const z=u(51.08,52.5,t);bak(cam,gl(lerp(12.2,10.8,eo(0,1,z)),lerp(5.2,4.7,z),lerp(2.4,1.6,z)),gl(5.5,2.95,-.35),lerp(46,52,z),.2,sars(t,.11*hiz))};
 // ==== 5 HALİÇ 52.52–54.95
 const halic=(t,k,agz,cam)=>{bas();kara.don((t-52)*6);gal.visible=fl.visible=true;const S0=53.3;bulutlar(i=>[190+r01(i)*40,14+r01(i,1)*26,(i/8-.5)*190],t);
  // ilk gemi: 53.3'te burnu suya girer
  const a=t-S0,X=a<0?72.5+14*a:72.5+17*.75*(1-Math.exp(-a/.75))+3.0*a,da=a<0?0:-.16*Math.exp(-a/.35)*cos(a*8);gemiKoy(X,da,a>0?-.5*Math.exp(-a/.4)*cos(a*8):0);gm.yelken(t,1);gm.flamaT(t);cek(t,(t-52)*6,1);kurdanKurek(t,(t-52)*6,1,{agiz:.9,kasY:1});kz.visible=a<0;
  slap(t,S0,V(81.2,WY,0),2.3,{});su.t(t);
  const son=ss(53.35,54.5,t);fl.koy(i=>{if(i<4){const x=X-20-i*15.5+(a>0?-(X-72.5)+5.5*a:0),d=durus(x);return[x,d.y,0,0,d.a]}const j=i-4,sut=j%6,sr=Math.floor(j/6);const z=(sut-2.5)*16.5+(sr%2?6:-2)+(r01(i)-.5)*4,x=97+sr*10.5+(r01(i,1)-.5)*4;return[x+.5*(t-53),WY-.6+.14*sin(t*1.8+i),z,(r01(i,2)-.5)*.5,.03*sin(t*1.5+i*2),.04*sin(t*1.3+i),1]});
  isikla(V(88,WY+4,0),44,V(-.9,1.25,.9),{g:2.9});s.fog.near=120;s.fog.far=420;
  const c=ss(53.5,54.85,t);bak(cam,mix(V(50,hx(50)+4.2,13.5),V(25,17,12),c),mix(V(73.5,WY+4,0),V(104,WY-1,0),c),lerp(50,50,c),lerp(.16,.1,c),sars(t,.3*vur(t,S0,.16)))};
 // ==== 6 FİNAL 67.5–73.92
 const FP=V(118,WY-.62,-12),RY=1.86;
 const final=(t,k,agz,cam)=>{bas();kara.visible=gm.visible=false;fl.visible=gf.visible=true;s.background=aks;s.fog.color.set(0xf0b98a);s.fog.near=40;s.fog.far=190;su.t(t*.7);bulutlar(i=>[186,8+r01(i)*22,(i/8-.5)*120],t*.5);
  const TD=72.05,TS=72.35,TY=72.8;
  // gemi +Z'ye dönük küpeşte yerine: gemi 90° döner, sancak küpeşte şehre (+X) bakar
  const sal=.02*sin(t*1.5),sy=.05*sin(t*1.2);gf.position.set(FP.x,FP.y+sy,FP.z);gf.rotation.set(sal,PI/2,0,'YXZ');gf.updateMatrixWorld(true);const g=(x,y,z)=>gf.localToWorld(V(x,y,z)); // yerel +z -> dünya +x (şehir yönü)
  fl.koy(i=>{if(i>17)return null;const e=i%2?1:-1;const z=FP.z+e*(13+Math.floor(i/2)*10.5)+(r01(i)-.5)*3,x=FP.x+17+r01(i,1)*17;return[x,WY-.6+.1*sin(t*1.3+i),z,PI/2+(r01(i,2)-.5)*.5,.02*sin(t*1.2+i),.03*sin(t+i)]});
  const rz=gf.yarim(0);const KX=0;
  // evreler
  const gog=ss(68.66,68.9,t)*(1-ss(69.95,70.2,t)),ken=ss(71.35,71.65,t),hem=ss(70.0,70.25,t),dv0=u(TD,TS,t),dev=Math.pow(dv0,1.7),yuk=t>=TD;
  const suda=t>=TS,cik=geri(u(TY-.1,TY+.3,t)),SP=V(FP.x+5.9,WY,FP.z+.05);mekT(t,suda?.03:.02);
  let mp,mr;
  if(!suda){const sal2=.05*sin(t*2.2)*(1-ken),aci=-.06*gog-.24*ken-.05*ken*sin((t-71.6)*9)-2.35*dev;
   const p=g(KX,RY-.3*cos(aci)*1-.25*dev*0-1.1*dev*dev,rz+.02+.3*sin(-aci)*1*.6+1.5*dev);koy(q,s,p,-PI/2,aci,sal2*.4,1);
   const sal3=.16*sin(t*5.2);q.poz(t,{agiz:yuk?1:agz,gul:1,kas:yuk?-.8:ken*-.05,kasY:yuk?1.2:.35*gog+.35*hem,tek:ken*(1-dv0)*.9,kapak:yuk?0:ken*.5+.95*gog*ss(69.2,69.35,t)*0,bak:yuk?[0,-.9]:t<68.6?[-.1,.05-.9*ss(68.35,68.15,t)*ss(67.5,67.7,t)*(t<67.95?0:.0)]:[0,.05],kafa:[-.05*gog-.06*ken+(yuk?.25:0),.12*sin(t*1.7)*(1-yuk),.07*sin(t*3.1)+.1*ken*sin((t-71.5)*4)],dik:yuk?.9:.05,esne:.07*gog+.02*sin(t*4)*hem-.03*ken,egil:0,bac:yuk?[-1.3+.9*sin(t*38),-1.3-.9*sin(t*38)]:[-1.2+sal3,-1.2-sal3]});
   q.updateMatrixWorld(true);const w=(x,y,z)=>q.govde.localToWorld(V(x,y,z));
   // sol el mektupta, sağ el: kalem → göğse vurur → parmak sallar → ense
   const me=mix(w(.5,.78,.5),w(.72,1.0,.25),yuk?1:.0).add(V(0,.02*sin(t*3),0));tut(q,1,me);
   const vr=gog*Math.abs(sin((t-68.7)*8))*.14,sag=mix(mix(w(-.42,.72,.42+.03*sin(t*9)),w(-.1,.8,.5+vr),gog),w(-.72+.1*sin(t*9),1.28,.3),hem*(1-ken)),s2=mix(sag,w(-.86,1.1,-.02),ken);if(yuk)s2.copy(w(-.75,1.2+.2*sin(t*41),.2*cos(t*41)));tut(q,0,s2);
   koy(mek,s,me,0,0,0,1);mek.quaternion.copy(q.quaternion);mek.rotateX(-.25);mek.rotateY(-.35);mek.position.copy(me).add(V(0,.3,0).applyQuaternion(mek.quaternion)).add(V(-.06,0,0));
   koy(tuy,s,s2,0,0,0,.62);tuy.quaternion.copy(q.quaternion);tuy.rotateX(.1);tuy.rotateZ(.35+.3*ken+.75*gog);if(yuk){tuy.position.y+=dv0*.5}
   sr.visible=true;sr.position.y=SR0.y+.35*dev;
  }else{ // suda
   const b=t-TS,bt=.07*sin(t*3.2),yy=lerp(-2.9,-1.06,cik)+bt*cik;q.visible=t>TY-.12;koy(q,s,SP.clone().add(V(0,yy,0)),-PI/2+.12*sin(t*1.9),-.12,.05*sin(t*2.3),1.06);sr.visible=false;
   const fis=ss(TY+.1,TY+.2,t)*(1-ss(73.3,73.45,t)),son=ss(73.35,73.5,t);q.poz(t,{agiz:fis>.05?.3:0,gul:.3,kas:-.35,kasY:.35+.4*fis,kapak:lerp(.0,.42,son),bak:[0,.1],kafa:[-.2-.12*fis,.05*sin(t*2),.1+.03*sin(t*2.6)],dik:-.1,esne:-.06*vur(t,TY+.15,.15),gozlukY:.55});q.gozluk.rotation.z=-.42;q.gozluk.position.x=.05;
   q.updateMatrixWorld(true);const w=(x,y,z)=>q.govde.localToWorld(V(x,y,z));for(const j of[0,1]){const e=j?1:-1;const p=w(e*(.72+.08*sin(t*6+j)),1.05,.62+.1*cos(t*6+j*2));p.y=WY+.16+.05*sin(t*6+j*3);tut(q,j,p)}
   // ağızdan fıskiye
   const az=q.agiz.getWorldPosition(V());ter.koy(fis>.02?i=>{const a=((t*2.6+i/44)%1)*.62,e=(r01(i,1)-.5)*.5;return[az.x-.12-2.7*a,az.y-.02+1.5*a-5*a*a,az.z+e*a*1.9,.95*(.7+.7*r01(i,2))*fis,0,1]}:null);
   // sarık: havada döner, yanına düşer ve yüzer
   const q1=u(TS,73.02,t),sx=SP.clone().add(V(-1.4,0,.84));ys.kafa.visible=true;ys.kafa.scale.setScalar(.92);const sb=vur(t,73.02,.2)*sin((t-73.02)*16);ys.kafa.position.copy(mix(SP.clone().add(V(0,.6,.3)),sx,q1));ys.kafa.position.y=WY+(q1<1?lerp(.6,.2,q1)+4*2.3*q1*(1-q1):.2-.16*sb+.05*sin(t*3+1));ys.kafa.rotation.set(q1<1?q1*12.56:.12*sin(t*2.4),t*.5,.16+(q1<1?0:.1*sin(t*2)));
   // mektup süzülür, suya konar
   const m1=ss(TS-.1,73.35,t);koy(mek,s,SP.clone().add(V(lerp(-.2,-1.5,m1),lerp(2.5,.17,m1)+.04*sin(t*3)*m1,lerp(-.7,-.98,m1)+.5*sin(m1*9)*(1-m1))),0,0,0,1);mek.rotation.set(-PI/2+.9*sin(m1*10)*(1-m1)+.06*sin(t*2.7),0,-PI/2+.3,'YXZ');
  }
  slap(t,TS,V(FP.x+rz+2.6,WY,FP.z),1.35,{on:1});if(t>TY-.1)dalga.slice(0,2).forEach((m,i)=>{const b=((t-TY)*.8+i*.5)%1;m.visible=b>0;m.position.set(SP.x,WY+.15,SP.z);m.scale.setScalar(.9+1.7*b);m.material.opacity=.55*(1-b)});
  isikla(V(FP.x+2,WY+2,FP.z),9,V(-1.15,.95,.9),{g:3.0,gc:0xffc07a,he:.85,hc:0xd9c0ff,e:.34});
  const z=u(67.5,72,t),c=ss(72.1,72.72,t),z2=u(72.7,73.92,t);const A=V(FP.x-5.6+.7*z,WY+2.5,FP.z-1.5+.8*z),H=V(FP.x+1.7,WY+2.15,FP.z+.02),A2=V(FP.x-.9+.35*z2,WY+3.15-.1*z2,FP.z-.1),H2=SP.clone().add(V(-.3,.35,0));
  bak(cam,mix(A,A2,c),mix(H,H2,c),lerp(41,46,c),lerp(.24,.16,c),sars(t,.16*vur(t,TS,.12)))};
 const sar=f=>(t,k,a,cam)=>{kasa.visible=f===asagi;gm.tayfa.forEach(x=>x.a.rotation.y=-PI/2);f(t,k,a,cam);s.updateMatrixWorld(true)};
 return{s,havada:sar(havada),tarihci:sar(tarihci),zor:sar(zor),asagi:sar(asagi),halic:sar(halic),final:sar(final)}}
