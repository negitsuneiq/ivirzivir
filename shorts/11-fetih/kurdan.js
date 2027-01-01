// KÜRDAN: kanalın maskotu. Boyu ~2 birim, ayak tabanı y=0, +Z'ye bakar. Her kare q.poz({...}) ile baştan ayarlanır (deterministik).
import {THREE,seed,rnd,clamp,lerp,ss,cv,tex,V} from './lib.js';
export const KR={kahve:0x6b4226,acik:0x8f5f38,krem:0xfde6c4,lacivert:0x1b1f4b,turuncu:0xee6c4d,sari:0xf7c948,pembe:0xf3a08c};
const M=(c,r=.6,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.2,clearcoatRoughness:.5,...o});
// logodaki gibi lacivert çizgi: normali boyunca şişirilmiş ters yüz
const CIZ=k=>{const m=new THREE.MeshBasicMaterial({color:0x14173a,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k.toFixed(4)};`)};m.customProgramCacheKey=()=>'ciz'+k;return m};
const ciz=CIZ(.02),ciz2=CIZ(.013);
const ek=(g,m,p,par,c=ciz)=>{const q=new THREE.Mesh(g,m);p&&q.position.set(...p);q.castShadow=true;q.receiveShadow=true;if(c){const o=new THREE.Mesh(g,c);q.add(o)}par.add(q);return q};
const S=(r,a=36,b=26)=>new THREE.SphereGeometry(r,a,b);
const duz=(g,r)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/(2*r)+.5,p.getY(i)/(2*r)+.5);return g};
const R=.66;
const yuzCv=()=>cv(1024,1024,g=>{g.fillStyle='#7a4c2b';g.fillRect(0,0,1024,1024);const y=()=>{g.beginPath();g.moveTo(512,330);g.bezierCurveTo(470,215,250,190,190,420);g.bezierCurveTo(120,720,300,930,512,930);g.bezierCurveTo(724,930,904,720,834,420);g.bezierCurveTo(774,190,554,215,512,330);g.closePath()};y();g.fillStyle='#fde6c4';g.fill();g.lineWidth=22;g.lineJoin='round';g.strokeStyle='#14173a';g.stroke();
 for(const x of[268,756]){const q=g.createRadialGradient(x,705,10,x,705,80);q.addColorStop(0,'rgba(243,140,120,.85)');q.addColorStop(.7,'rgba(243,150,130,.6)');q.addColorStop(1,'rgba(243,160,140,0)');g.fillStyle=q;g.beginPath();g.ellipse(x,705,80,58,0,0,7);g.fill()}});
const karinCv=()=>cv(512,512,g=>{g.fillStyle='#7a4c2b';g.fillRect(0,0,512,512);g.beginPath();g.ellipse(256,262,168,205,0,0,7);g.fillStyle='#fde6c4';g.fill();g.lineWidth=11;g.strokeStyle='#14173a';g.stroke()});
const disli=(n,r,k,d)=>{const s=new THREE.Shape(),N=n*4;for(let i=0;i<N;i++){const a=(i-.5)/N*6.2832,q=(i%4<2)?r+k:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})};
function dikenler(par,r,n,gec,boy,en,tohum){seed(tohum);const g=new THREE.ConeGeometry(en,1,7,1);g.translate(0,.5,0);const L=[],D=new THREE.Object3D();for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y),d=V(Math.cos(a)*q,y,Math.sin(a)*q);if(gec(d))L.push({d,b:boy*(.85+.35*rnd()),f:rnd()*6.28,c:rnd()})}
 const a=new THREE.InstancedMesh(g,M(0xffffff,.65),L.length),o=new THREE.InstancedMesh(g,ciz2,L.length);a.castShadow=true;a.frustumCulled=o.frustumCulled=false;L.forEach((l,i)=>a.setColorAt(i,new THREE.Color(l.c>.45?KR.kahve:l.c>.2?0x59351d:KR.acik)));par.add(a,o);const Y=V(0,1,0);
 return (dik,t)=>{L.forEach((l,i)=>{D.position.copy(l.d).multiplyScalar(r*.93);const e=l.d.clone().add(V(0,-.22*(1-dik),-.38*(1-dik))).normalize();D.quaternion.setFromUnitVectors(Y,e);const k=1+.25*dik;D.scale.set(k*.95,l.b*(1+.75*dik+.03*Math.sin(t*3+l.f)+dik*.06*Math.sin(t*47+l.f)),k*.95);D.updateMatrix();a.setMatrixAt(i,D.matrix);o.setMatrixAt(i,D.matrix)});a.instanceMatrix.needsUpdate=o.instanceMatrix.needsUpdate=true}}
export function kurdan(o={}){const q=new THREE.Group(),gv=q.govde=new THREE.Group();q.add(gv);const ka=M(KR.acik,.7),kr=M(KR.krem,.6),lc=M(KR.lacivert,.25,{clearcoat:1}),be=M(0xffffff,.15,{clearcoat:1});
 // gövde
 const gg=new THREE.Group();gg.position.y=.64;gv.add(gg);ek(duz(S(.43),.43),M(0xffffff,.65,{map:tex(karinCv())}),[0,0,0],gg).scale.set(1,1.06,.92);
 const d1=dikenler(gg,.42,120,d=>d.z<-.05||(d.z<.25&&Math.abs(d.x)>.85),.26,.085,5);
 // bacaklar
 q.bacak=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.2,.34,0);gv.add(g);ek(new THREE.CapsuleGeometry(.085,.12,6,16),ka,[0,-.1,0],g);const a=ek(S(.13),ka,[0,-.245,.07],g);a.scale.set(1,.68,1.45);return g});
 // kollar: x eksi=öne/yukarı, z=yana, dirsek eksi=öne bük
 q.kollar=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.37,.86,.06);gv.add(g);ek(new THREE.CapsuleGeometry(.075,.19,6,16),ka,[0,-.13,0],g);const d=new THREE.Group();d.position.y=-.27;g.add(d);ek(new THREE.CapsuleGeometry(.068,.15,6,16),ka,[0,-.1,0],d);const e=new THREE.Group();e.position.y=-.25;d.add(e);ek(S(.105),kr,[0,0,0],e);ek(new THREE.CapsuleGeometry(.034,.05,5,10),kr,[-s*.08,.0,.055],e).rotation.z=s*.9;g.dirsek=d;g.el=e;return g});
 // sarı fular
 const fl=q.fular=new THREE.Group();fl.position.set(0,1.03,.02);gv.add(fl);const fm=M(0xe2452f,.8,{side:THREE.DoubleSide});const ft=ek(new THREE.TorusGeometry(.3,.075,14,40),fm,[0,0,0],fl);ft.rotation.x=Math.PI/2;const us=new THREE.Shape();us.moveTo(-.17,0);us.quadraticCurveTo(0,.05,.17,0);us.lineTo(0,-.3);us.closePath();const ug=q.uc=new THREE.Group();ug.position.set(0,-.02,.34);fl.add(ug);ek(new THREE.ExtrudeGeometry(us,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3}),fm,[0,0,0],ug);
 // kafa
 const k=q.kafa=new THREE.Group();k.position.y=1.52;gv.add(k);const bas=ek(duz(S(R,56,42),R),M(0xffffff,.6,{map:tex(yuzCv())}),[0,0,0],k);bas.scale.set(1.04,.98,.94);
 const d2=dikenler(k,R,330,d=>{if(d.y<-.3&&d.z>-.12)return false;if(d.z<.12)return !(d.z>-.1&&Math.abs(d.y-.2)<.17&&Math.abs(d.x)>.8);const a=d.x/.86,b=(d.y+.02)/.9;return d.y>.52&&d.z<.62||a*a+b*b>1},.36,.115,11);
 for(const s of[-1,1]){const e=ek(S(.155),ka,[s*.64,.21,.2],k);e.scale.set(1.05,1.05,.6);const i=ek(S(.085),M(KR.pembe,.7),[s*.64,.2,.285],k,null);i.scale.set(1,1,.5)}
 // gözlük + gözler
 const gz=q.gozluk=new THREE.Group();gz.position.set(0,.03,.56);k.add(gz);
 q.goz=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.245,0,0);g.rotation.y=s*.2;gz.add(g);const a=ek(S(.205),be,[0,0,0],g,null);a.scale.z=.45;a.castShadow=false;const c=ek(new THREE.TorusGeometry(.215,.032,14,48),lc,[0,0,.045],g,null);
  const b=g.bebek=new THREE.Group();b.position.z=.09;g.add(b);if(s>0){const d=g.disli=ek(disli(8,.085,.034,.02),M(KR.turuncu,.4),[0,0,0],b,null);const p=ek(S(.05),lc,[0,0,.02],b,null);p.scale.z=.5;ek(S(.018),new THREE.MeshBasicMaterial({color:0xffffff}),[.02,.022,.045],b,null)}else{const p=ek(S(.105),lc,[0,0,0],b,null);p.scale.z=.35;ek(S(.034),new THREE.MeshBasicMaterial({color:0xffffff}),[.035,.04,.032],b,null)}
  const kp=new THREE.Mesh(new THREE.SphereGeometry(.212,32,16,0,6.2832,0,Math.PI/2),M(KR.krem,.6,{side:THREE.DoubleSide}));const kg=new THREE.Group();kg.scale.z=.8;g.add(kg);kg.add(kp);g.kapak=kp;return g});
 ek(new THREE.CapsuleGeometry(.024,.05,4,10),lc,[0,.03,.06],gz,null).rotation.z=Math.PI/2;
 q.kas=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.25,.34,.575);g.rotation.y=s*.25;k.add(g);const c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.11,-.015),V(0,.045),V(.11,-.015)),14,.026,10),lc);g.add(c);for(const e of[-1,1]){const u=new THREE.Mesh(S(.026,12,10),lc);u.position.set(e*.11,-.015,0);g.add(u)}return g});
 const br=ek(S(.085),lc,[0,-.165,.655],k,null);br.scale.set(1.15,.82,.75);ek(S(.02),new THREE.MeshBasicMaterial({color:0xffffff}),[-.03,-.14,.715],k,null);
 // ağız
 const ag=q.agiz=new THREE.Group();ag.position.set(0,-.35,.555);ag.rotation.x=.42;k.add(ag);const ic=new THREE.Mesh(S(.12),M(0x5a1220,.6)),dl=new THREE.Mesh(S(.075),M(0xe8677a,.5)),ds=new THREE.Mesh(new THREE.BoxGeometry(.1,.045,.03),be),ck=new THREE.Mesh(S(.135),lc);ag.add(ck,ic,dl,ds);
 const gl=[];for(const e of[1,.35,-.6]){const c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.13,.035*e,-.012),V(0,-.075*e,.03),V(.13,.035*e,-.012)),18,.019,10),lc);ag.add(c);gl.push(c)}
 // poz: agiz 0..1, gul 1 gülen/.3 düz/-1 üzgün, kas kızgın + / şaşkın -, kasY, tek (sağ kaş kalkık), kapak 0 açık..1 kapalı, bak[x,y], dik dikenler 0..1,
 //  sag/sol kol [x,z,dirsek], bac [sağ,sol], kafa [x,y,z], egil gövde x, esne (ezil-uza) , gozlukY kayma, disli açı
 q.poz=(t,p={})=>{const f={agiz:0,gul:1,kas:0,kasY:0,tek:0,kapak:.0,bak:[0,0],dik:0,sag:[0,.25,-.3],sol:[0,.25,-.3],bac:[0,0],kafa:[0,0,0],egil:0,esne:0,gozlukY:0,disli:t*1.2,...p};
  d1(f.dik,t);d2(f.dik,t);[[0,f.sag,-1],[1,f.sol,1]].forEach(([i,a,s])=>{q.kollar[i].rotation.set(a[0],0,s*a[1]);q.kollar[i].dirsek.rotation.set(a[2]??0,0,0)});q.bacak.forEach((b,i)=>b.rotation.x=f.bac[i]);
  k.rotation.set(...f.kafa);gv.rotation.x=f.egil;const e=f.esne+.006*Math.sin(t*2.6);gv.scale.set(1-e*.5,1+e,1-e*.5);
  const kirp=Math.max(0,1-Math.abs(((t+1.3)%3.1)-.09)/.09),kp=Math.max(f.kapak,kirp);q.goz.forEach(g=>{g.bebek.position.set(f.bak[0]*.075,f.bak[1]*.07,.09-.03*(f.bak[0]**2+f.bak[1]**2)*.5);g.kapak.rotation.x=lerp(-1.25,1.45,clamp(kp));g.kapak.visible=kp>.02});q.goz[1].disli.rotation.z=f.disli;gz.position.y=.03-f.gozlukY*.16;gz.rotation.x=f.gozlukY*.3;gz.rotation.z=f.gozlukY*.12;
  q.kas.forEach((g,i)=>{const s=i?1:-1;g.rotation.z=s*f.kas*.5;g.position.y=.335+f.kasY*.09+(i?f.tek*.08:0)});
  const a=clamp(f.agiz);ck.visible=ic.visible=dl.visible=a>.04;ds.visible=a>.12;ck.scale.set(.92+.18*a,.25+.95*a,.34);ic.scale.set(.9+.2*a,.2+.92*a,.42);dl.position.set(0,-.065*a,.02);dl.scale.set(1,.3+.5*a,.5);ds.position.set(0,.075*a+.008,.045);ds.scale.y=.6+.5*a;gl[0].visible=a<=.04&&f.gul>.6;gl[1].visible=a<=.04&&f.gul<=.6&&f.gul>=0;gl[2].visible=a<=.04&&f.gul<0;
  ug.rotation.x=-.12+.05*Math.sin(t*2.1)+(f.ruzgar||0)*(-.6+.25*Math.sin(t*9));return q};
 q.yuru=(f,g=1)=>[Math.sin(f)*.75*g,-Math.sin(f)*.75*g];q.konus=(t,s=1)=>s*clamp(.42+.4*Math.sin(t*17)+.3*Math.sin(t*11.3+1));
 q.poz(0);return q}
export function deneme(env){const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;s.background=new THREE.Color(0xf7c948);const l=new THREE.DirectionalLight(0xfff0d8,2.4);l.position.set(3,6,6);l.castShadow=true;l.shadow.mapSize.set(2048,2048);s.add(l);const z=new THREE.Mesh(new THREE.PlaneGeometry(30,30).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xf2b93a,roughness:.9}));z.receiveShadow=true;s.add(z);const q=kurdan();s.add(q);
 const P=[{},{agiz:.9,kasY:1,dik:1,sag:[-2.1,.75,-.5],sol:[-2.1,.75,-.5],bak:[0,-.6]},{gul:.3,kas:-.5,tek:1,bak:[.8,.5],sol:[-1.3,.1,-1.6],kafa:[0,.35,.12]},{agiz:.5,kas:.8,sag:[-1.5,.2,-.2],egil:.15,kafa:[0,-.5,0]},{gul:-1,kapak:.45,gozlukY:1,bak:[0,-1]}];
 return {s,upd(t,cam){q.rotation.y=t==5?2.4:t==0?0:-.25;q.poz(t==5?1:t+.5,P[t]||{});cam.fov=30;cam.position.set(0,1.5,6.2);cam.lookAt(0,1.15,0)}}}
