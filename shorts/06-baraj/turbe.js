// Zeynel Bey Türbesi sahneleri. 1 birim = 1 metre. Taşıma yönü +X, kamera +Z tarafında.
import {THREE,seed,rnd,clamp,lerp,ss,noise,fbm,cv,tex,noiseCv,V,std,mesh,puff} from './lib.js';
import {gok,tuglaTex} from './ortak.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,C=c=>new THREE.Color(c),YOL=9,GUN=V(-.8,.44,.42).normalize(),SIS=0xe2c39a;
const boya=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=C(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const kutu=(w,h,d,x,y,z,c)=>boya(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
const lat=(p,n=72)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
// ---------- sırlı tuğla dokusu: f(i,j) -> 0 tuğla, 1 turkuaz, 2 lacivert, -1 boşluk ----------
function sirli(nx,ny,px,f,o={}){const W=nx*px,H=ny*px,hash=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+(o.sd||0))*43758.5453;return v-Math.floor(v)};
 const kir=noiseCv(256,6,[96,90,84],[255,255,255]);
 const ciz=b=>cv(W,H,g=>{g.fillStyle=b?'rgb(70,245,0)':'#8d7355';g.fillRect(0,0,W,H);
  for(let j=0;j<ny;j++){const y=H-(j+1)*px;for(let i=0;i<nx;i++){let c=f(i,j);if(c<0)continue;const dus=c>0&&fbm(i*.11+(o.sd||0),j*.13,3)>.665&&hash(i,j)>.3;if(dus)c=0;const e=px*.09;let x=i*px,w=px;
    if(!c){if((i+j)%2===0){if(i+1<nx&&f(i+1,j)===0)w=2*px}else if(i>0&&f(i-1,j)===0)continue}
    const v=hash(i*3+1,j),r=hash(j,i+5);
    if(b)g.fillStyle=c?`rgb(235,${70+v*50|0},0)`:`rgb(${dus?120:170+v*60|0},225,0)`;
    else if(c===1)g.fillStyle=`rgb(${10+v*22|0},${138+v*44|0},${150+r*34|0})`;else if(c===2)g.fillStyle=`rgb(${6+v*10|0},${44+v*24|0},${138+r*50|0})`;
    else{const l=.84+v*.26;g.fillStyle=`rgb(${198*l|0},${(150+r*10)*l|0},${102*l|0})`}
    g.fillRect(x+e,y+e,w-2*e,px-2*e)}}
  if(!b){g.globalCompositeOperation='multiply';g.globalAlpha=.5;for(let x=0;x<W;x+=H*1.5)g.drawImage(kir,x,0,H*1.5,H);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(f(i,j)<0)g.clearRect(i*px,H-(j+1)*px,px,px)});
 const a=tex(ciz(0)),b=tex(ciz(1),false);a.anisotropy=b.anisotropy=8;return std(0xffffff,1,0,{map:a,bumpMap:b,roughnessMap:b,bumpScale:2.2,alphaTest:o.delik?.5:0,envMapIntensity:1.1})}
const uc=(i,p)=>Math.abs(((i%p)+p)%p-p/2);           // üçgen dalga 0..p/2
const zik=(i,j,y0)=>{const d=j-y0-uc(i,10);return d};
const elmas=(i,j)=>{const d=uc(i+10,20)+uc(j,20),e=Math.min(d,20-d),A=d<10;if(e>=9)return 1;if(e===7)return 2;if(e===4)return A?1:2;if(e<=2)return A?2:(e<=1?1:0);return 0};
// ---------- türbe: taban y=0, tepe y≈16 ----------
const R=4.3,Y0=1.2,NX=200,NY=62,HC=2*PI*R/NX,BH=NY*HC,YB=Y0+BH; // gövde 1.2..9.57
const kemer=(w,h,t)=>{const s=[];s.push([-w,0],[-w,h]);for(let i=1;i<=10;i++){const u=i/10;s.push([-w*(1-u)*(1+.42*u),h+t*Math.sin(u*PI/2)*(.86+.14*u)])}for(let i=9;i>=0;i--){const q=s[2+i-1]||[-w,h];if(i>0)s.push([-s[1+i][0],s[1+i][1]])}s.push([w,h],[w,0]);return s};
function turbeYap(){const T=new THREE.Group();
 const tasM=(u,v,c=0xf1e2c6)=>{const t=tuglaTex();return std(c,.92,0,{map:tex(t.c,true,[u,v]),bumpMap:tex(t.b,false,[u,v]),bumpScale:2.5})};
 mesh(lat([[4.95,-.6],[4.95,.42],[4.86,.5],[4.62,.5],[4.62,1.08],[4.5,1.2],[4.2,1.2]]),tasM(11,1.5),null,T);
 const gov=sirli(NX,NY,20,(i,j)=>{if(Math.abs(i-99.5)<9.5&&j<36)return -1;if(j===0||j===8||j===53||j===61)return 1;
  if(j<8){const d=zik(i,j,1.5);return d>=0&&d<2?1:d<0?2:0}if(j>53){const d=zik(i+5,j,54.5);return d>=0&&d<2?1:d>=2?2:0}
  if(j===9||j===52)return 0;return elmas(i,j-21)},{delik:true});
 const g=mesh(new THREE.CylinderGeometry(R,R,BH,120,1,true,PI),gov,[0,Y0+BH/2,0],T);
 // korniş + kasnak
 mesh(lat([[4.28,YB-.02],[4.5,YB+.1],[4.56,YB+.3],[4.44,YB+.38],[3.72,YB+.62]]),tasM(11,.4,0xe6c79c),null,T);
 const RK=3.7,K0=YB+.55,nk=160,hk=2*PI*RK/nk,KN=11;
 const kas=sirli(nk,KN,16,(i,j)=>{if(j===0||j===10)return 2;const d=j-2.5-uc(i,10);if(d>=-1&&d<1)return 1;return d<-1&&d>=-3?0:uc(i,10)===0&&j===6?2:0},{sd:4});
 mesh(new THREE.CylinderGeometry(RK,RK,KN*hk,96,1,true),kas,[0,K0+KN*hk/2,0],T);const K1=K0+KN*hk;
 // miğfer kubbe
 const pr=[[3.55,.0],[3.8,.0],[3.92,.14],[3.86,.26],[3.92,.45],[4.05,.95],[4.0,1.5],[3.72,2.15],[3.2,2.85],[2.5,3.45],[1.72,3.95],[1.02,4.35],[.5,4.68],[.2,5.0],[.05,5.35]];
 const eg=new THREE.CatmullRomCurve3(pr.map(p=>V(p[0],p[1])),false,'centripetal').getPoints(44).map(p=>[Math.max(.0,p.x),K1+p.y]);
 const kub=sirli(160,46,14,(i,j)=>{if(j===2||j===11)return 1;if(j>2&&j<11){const d=j-3-uc(i,16);return d>=0&&d<2?2:d<0&&d>-2?1:0}if(j>13&&j<40){const e=uc(i+(j>>1),20);return e===0&&j%2===0?1:0}return j>=42?1:0},{sd:9});
 mesh(lat(eg,96),kub,null,T);mesh(new THREE.SphereGeometry(.16,16,12),std(0x9a7a3c,.35,.8),[0,K1+5.42,0],T);const TEPE=K1+5.6;
 // kapı çerçevesi (taçkapı)
 const pw=1.62,ph=5.35,k=kemer(.92,2.55,1.35),sh=new THREE.Shape([[-pw,0],[pw,0],[pw,ph],[-pw,ph]].map(p=>new THREE.Vector2(...p)));sh.holes.push(new THREE.Path(k.map(p=>new THREE.Vector2(...p))));
 const cx=24,cy=40,pm=sirli(cx,cy,24,(i,j)=>{const a=Math.min(i,cx-1-i),b=cy-1-j,m=Math.min(a,b);if(m===0)return 2;if(m===1)return 0;if(m===2)return 1;if(b<11&&a>3&&b>3){const d=(i+j)%4,e=(i-j+80)%4;return d===0&&e===0?1:d===0||e===0?2:0}return m===3?0:0},{sd:2});
 for(const q of[pm.map,pm.bumpMap]){q.repeat.set(1/(2*pw),1/ph);q.offset.set(.5,0)}
 const eg2=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});mesh(eg2,[pm,tasM(.4,.8,0xe0c49c)],[0,Y0-.1,R+.35-1.1],T);
 const kh=new THREE.Shape(kemer(1.02,2.6,1.4).map(p=>new THREE.Vector2(...p)));const kp=mesh(new THREE.ShapeGeometry(kh),std(0x3a2414,.75,0,{map:tex(cv(128,128,g=>{g.fillStyle='#b58a5c';g.fillRect(0,0,128,128);seed(5);for(let i=0;i<4;i++){g.fillStyle='#4a3018';g.fillRect(i*32,0,3,128)}for(let i=0;i<240;i++){g.fillStyle=`rgba(60,34,14,${rnd()*.3})`;g.fillRect(rnd()*128,rnd()*128,1.5,20+rnd()*40)}}),true,[1,1])}),[0,Y0-.1,R-.62],T);
 mesh(new THREE.BoxGeometry(3.3,.22,.9),tasM(1,.2),[0,Y0-.26,R+.42],T);mesh(new THREE.BoxGeometry(2.6,.3,.7),tasM(1,.2),[0,.65,R+.75],T);mesh(new THREE.BoxGeometry(2.6,.3,.8),tasM(1,.2),[0,.27,R+1.05],T);
 T.tepe=TEPE;return T}
// ---------- çelik kuşak ve taşıma ızgarası (türbe yerelinde, taban y=0) ----------
function kusakYap(par){const G=new THREE.Group();par.add(G);const c1=0xd9dde0,c2=0xaab2b8,g=[],od=[],rk=5.18;
 const yy=[1.75,4.35,6.95,9.35];for(const y of yy)g.push(boya(lat([[rk-.13,y-.17],[rk+.2,y-.17],[rk+.2,y-.11],[rk+.08,y-.1],[rk+.08,y+.1],[rk+.2,y+.11],[rk+.2,y+.17],[rk-.13,y+.17],[rk-.13,y-.17]],64),c1));
 for(let i=0;i<14;i++){const a=(i+.5)/14*2*PI,s=Math.sin(a),c=Math.cos(a);const q=x=>x.rotateY(a);g.push(q(boya(new THREE.BoxGeometry(.2,9.5,.2).translate(0,4.72,rk+.12),c2)));
  for(const y of yy)od.push(q(boya(new THREE.BoxGeometry(.5,.3,.82).translate(0,y,R+.4),0x9b6d3d)));}
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI,A=V(Math.sin(a)*rk,4.35,Math.cos(a)*rk),m=Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),B=V(Math.sin(a)*6.35/m,0,Math.cos(a)*6.35/m),D=B.clone().sub(A),L=D.length(),b=new THREE.CylinderGeometry(.13,.13,L,10);b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()));b.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);g.push(boya(b,c2));g.push(kutu(.6,.12,.6,B.x,.06,B.z,c1))}
 // tabla + enine I kirişler
 g.push(kutu(13.6,.12,13.6,0,-.05,0,0x8f969b));for(const s of[1,-1]){g.push(kutu(13.9,.42,.14,0,-.2,s*6.85,c1),kutu(.14,.42,13.9,s*6.85,-.2,0,c1));for(let i=-7;i<=7;i++)g.push(kutu(.09,.34,.12,i*.92,-.2,s*6.95,c2),kutu(.12,.34,.09,s*6.95,-.2,i*.92,c2))}
 for(let i=-3;i<=3;i++){const x=i*1.8;g.push(kutu(.5,.07,14.6,x,-.965,0,c1),kutu(.12,.5,14.6,x,-.7,0,c2),kutu(.5,.07,14.6,x,-.44,0,c1));for(const s of[1,-1])g.push(kutu(.46,.5,.06,x,-.7,s*7.2,c2))}
 mesh(mergeGeometries(g),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45}),null,G);mesh(mergeGeometries(od),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),null,G);return G}
// ---------- çok tekerlekli taşıyıcılar: 4 sıra x 11 dingil ----------
const SZ=[-5.0,-1.68,1.68,5.0],ND=11,DA=1.52,TR=.52;
function tasiyiciYap(par){const G=new THREE.Group();par.add(G);const kir=0xc2401c,koy=0x2b2f34,g=[],L=ND*DA+.3;
 for(const z of SZ){g.push(kutu(L,.34,1.15,0,-.24,z,kir),kutu(L,.1,2.35,0,-.05,z,koy),kutu(L,.24,.12,0,-.16,z+1.16,kir),kutu(L,.24,.12,0,-.16,z-1.16,kir));for(let i=0;i<=ND;i++)g.push(kutu(.1,.26,2.3,(i-ND/2)*DA,-.2,z,0x9c3216));for(let i=0;i<ND*2;i++)g.push(kutu(.3,.07,.02,(i-ND+.5)*DA/2,-.16,z+1.228,i%2?0xf2f0e8:0xd8261a));
  // güç ünitesi (önde)
  const x=L/2+1.15;g.push(kutu(2.2,.95,2.2,x,.12,z,kir),kutu(2.24,.12,2.24,x,.62,z,koy),kutu(.05,.55,1.7,x+1.1,.12,z,0x1c1f22));for(let i=0;i<5;i++)g.push(kutu(.07,.04,1.7,x+1.12,-.08+i*.1,z,0x6c7378));for(const s of[1,-1])g.push(kutu(.06,.14,.24,x+1.12,.45,z+s*.92,0xfff2c0));for(let i=0;i<4;i++)g.push(kutu(.34,.34,.02,x-.66+i*.44,.12,z+1.105,0x33373b))}
 const d=mesh(mergeGeometries(g),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15}),null,G);
 // teker: jant bijonlu, dönüşü okunur
 const w=[],ax=q=>q.rotateX(PI/2);w.push(boya(ax(lat([[.3,-.17],[.47,-.17],[TR,-.11],[TR,.11],[.47,.17],[.3,.17]],24)),0x1d1d1f));for(let i=0;i<14;i++){const a=i/14*2*PI;w.push(boya(new THREE.BoxGeometry(.035,.09,.3).translate(0,TR-.035,0).rotateZ(a),0x2f2f31))}
 for(const s of[1,-1]){w.push(boya(ax(lat(s>0?[[0,.1],[.13,.1],[.16,.05],[.27,.08],[.31,.175]]:[[.31,-.175],[.27,-.08],[.16,-.05],[0,-.1]],20)),0xe3ddcf));for(let i=0;i<5;i++){const a=i/5*2*PI;w.push(boya(new THREE.BoxGeometry(.1,.07,.03).translate(0,.215,s*.085).rotateZ(a),0x3a3a3a))}}
 const n=SZ.length*ND*4,tk=new THREE.InstancedMesh(mergeGeometries(w),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}),n);tk.castShadow=tk.receiveShadow=true;tk.frustumCulled=false;G.add(tk);
 const kg=mergeGeometries([kutu(.3,1,.24,0,.5,0,0x6d747a),kutu(.5,.12,.5,0,.94,0,0x3a3f44)]),kol=new THREE.InstancedMesh(kg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.3}),SZ.length*ND*2);kol.castShadow=kol.receiveShadow=true;kol.frustumCulled=false;G.add(kol);
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),e1=V(1,1,1);
 // yol: gidilen metre, ust: tabla üst yüksekliği
 G.ayarla=(x,ust,yol)=>{G.position.x=x;d.position.y=ust;let i=0,j=0;for(const z of SZ)for(let a=0;a<ND;a++){const px=(a-(ND-1)/2)*DA;for(const s of[1,-1]){M.compose(V(px,TR,z+s*.66),Q.identity(),V(1,ust-.4-TR,1));kol.setMatrixAt(j++,M);for(const r of[1,-1]){Q.setFromEuler(E.set(0,0,-yol/TR+a*.7+z));M.compose(V(px,TR,z+s*.66+r*.3),Q,e1);tk.setMatrixAt(i++,M)}}}tk.instanceMatrix.needsUpdate=kol.instanceMatrix.needsUpdate=true};return G}
// ---------- işçiler: örneklenmiş gövde + uzuvlar ----------
function isciYap(par,n){const m=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),kap=(r,l,c,y)=>boya(new THREE.CapsuleGeometry(r,l,4,10).translate(0,y,0),c),ten=0xb98058;
 const gv=(yl,bar)=>{const t=new THREE.CapsuleGeometry(.175,.34,6,14);t.scale(1.12,1,.78);t.translate(0,1.17,0);const k=[boya(t,yl)];for(const y of[1.05,1.22])k.push(boya(new THREE.CylinderGeometry(.2,.2,.05,16,1,true).scale(1.03,1,.72).translate(0,y,0),0xf4f1dc));const b=new THREE.SphereGeometry(.17,12,8);b.scale(1.05,.75,.8);k.push(boya(b.translate(0,.9,0),0x27324a));k.push(kap(.055,.06,ten,1.5));const h=new THREE.SphereGeometry(.105,14,12);h.scale(.92,1.15,1);k.push(boya(h.translate(0,1.63,0),ten));k.push(boya(new THREE.SphereGeometry(.135,16,8,0,7,0,PI/2).scale(1,.95,1.08).translate(0,1.66,0),bar),boya(new THREE.CylinderGeometry(.15,.16,.02,16).translate(0,1.66,.025),bar));return mergeGeometries(k)};
 const I=(g,k)=>{const q=new THREE.InstancedMesh(g,m(),k);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;par.add(q);return q};
 const n1=Math.ceil(n/2),G=[I(gv(0xf07018,0xf6f3ea),n1),I(gv(0xc9d820,0xf2b81c),n-n1)];
 const ub=I(kap(.085,.3,0x27324a,-.21),n*2),al=I(mergeGeometries([kap(.065,.32,0x27324a,-.19),kutu(.1,.09,.26,0,-.41,.05,0x2a2018)]),n*2),ko=I(kap(.052,.2,0x35538a,-.14),n*2),on=I(mergeGeometries([kap(.045,.18,0x35538a,-.12),boya(new THREE.SphereGeometry(.055,8,8).translate(0,-.27,0),ten)]),n*2);
 const A=new THREE.Matrix4(),B=new THREE.Matrix4(),D=new THREE.Matrix4(),tr=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),rx=a=>new THREE.Matrix4().makeRotationX(a),rz=a=>new THREE.Matrix4().makeRotationZ(a);
 // L: [{x,z,yon,faz|null,sag,sol,yana}]  kol açıları: negatif = öne/yukarı
 return L=>{let c=[0,0];L.forEach((p,i)=>{const f=p.faz,y=f==null?0:.03*Math.abs(Math.cos(f))-.03;A.makeRotationY(p.yon).setPosition(p.x,(p.y||0)+y,p.z);G[i%2].setMatrixAt(c[i%2]++,A);
  for(const s of[0,1]){const w=s?-1:1,F=f==null?null:f+s*PI,k=F==null?.04*w:Math.sin(F)*.45,d=F==null?.03:.12+.65*Math.max(0,Math.cos(F));B.copy(A).multiply(tr(w*.095,.86,0)).multiply(rx(-k));ub.setMatrixAt(i*2+s,B);D.copy(B).multiply(tr(0,-.4,0)).multiply(rx(d));al.setMatrixAt(i*2+s,D);
   const kk=s?p.sag:p.sol,a=kk!=null?kk:F==null?-.05:Math.sin(F)*.4;B.copy(A).multiply(tr(w*.235,1.4,0)).multiply(rz(w*(p.yana||.1))).multiply(rx(a));ko.setMatrixAt(i*2+s,B);D.copy(B).multiply(tr(0,-.27,0)).multiply(rx(-(kk!=null?.25:.35)));on.setMatrixAt(i*2+s,D)}});
  for(const q of[...G,ub,al,ko,on])q.instanceMatrix.needsUpdate=true}}
// ---------- arazi ----------
let NT;const gurT=()=>NT||(NT=tex(noiseCv(512,9,[0,0,0],[255,255,255],6),false));
function zeminMat(yol,magara){const m=new THREE.MeshStandardMaterial({roughness:.96,envMapIntensity:.6});m.onBeforeCompile=s=>{s.uniforms.uN={value:gurT()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vWN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW,vWN;uniform sampler2D uN;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`).replace('#include <color_fragment>',`{vec3 N=normalize(vWN);float eg=1.-N.y,L=length(vW-cameraPosition),yk=1.-smoothstep(25.,90.,L);
 float a=texture2D(uN,vW.xz*.011).r,b=texture2D(uN,vW.xz*.083+.3).r,c=texture2D(uN,vW.xz*.61).r,d=texture2D(uN,vW.xz*2.3).r;
 vec3 k=mix(vec3(.50,.35,.185),vec3(.66,.50,.28),smoothstep(.25,.75,a*.6+b*.4));k=mix(k,vec3(.36,.29,.13),smoothstep(.55,.8,b*.7+c*.3)*.55);
 k*=.62+.5*c+mix(.13,.36*d,yk);k*=.86+.3*smoothstep(.3,.7,a);
 float kt=texture2D(uN,vec2((vW.x+vW.z)*.006,vW.y*.085+a*.2)).r,kt2=texture2D(uN,vec2((vW.x-vW.z)*.05,vW.y*.3)).r;vec3 ta=mix(vec3(.45,.33,.21),vec3(.80,.66,.46),smoothstep(.2,.8,kt))*(.72+.45*kt2);
 float dk=${yol==3?'smoothstep(.0,.35,eg)':'smoothstep(.1,.3,eg+(b-.5)*.1)'};
 ${magara?`vec2 q=vec2((vW.x+vW.z*.5)/3.4,vW.y/3.3);q.x+=hs(vec2(floor(q.y),3.))*.7;vec2 h=floor(q),f=(fract(q)-.5)*vec2(3.4,3.3);float r=hs(h),mw=.38+.4*hs(h+9.);f.x+=(hs(h+7.)-.5)*1.2;f.y+=.5;float yr=length(vec2(f.x/mw,max(f.y,0.)/(mw*1.9)));float mg=step(.62,r*.75+.4*texture2D(uN,h*.043).r)*(1.-smoothstep(.85,1.05,yr))*smoothstep(-.12,.0,f.y)*step(3.,vW.y)*step(vW.y,20.);ta=mix(ta,vec3(.05,.032,.022),mg*.92);`:''}
 k=mix(k,ta,dk);
 k=mix(k,vec3(.30,.25,.14)*(.8+.4*c),(1.-smoothstep(-1.7,-.5,vW.y))*${yol==3?'0.':'.75'});
 ${yol==1?`float w=smoothstep(8.6,10.6,abs(vW.z+(b-.5)*2.6));float iz=0.;for(int i=0;i<4;i++){float z0=-5.+float(i)*3.33;iz+=(1.-smoothstep(.45,.75,abs(abs(vW.z-z0)-.66)));}float ds=texture2D(uN,vec2(vW.x*1.7,vW.z*.7)).r;vec3 yl=vec3(.70,.54,.345)*(.80+.2*b+.24*d*yk+.1*c);yl*=1.-clamp(iz,0.,1.)*(.13+.16*ds);k=mix(yl,k,w);`:''}
 ${yol==0?`float pt=1.-smoothstep(.0,1.,abs(vW.x-1.4*sin(vW.z*.13)+ (b-.5)*1.5)/1.5);pt*=smoothstep(4.,7.,vW.z);float cv=1.-smoothstep(5.,10.5,length(vW.xz)+(b-.5)*5.);k=mix(k,vec3(.70,.55,.36)*(.8+.25*c+.2*d),max(pt*.75,cv*.7));`:''}
 diffuseColor.rgb=k;}`)};m.customProgramCacheKey=()=>'zemin'+yol+magara;return m}
function araziYap(h,x0,x1,z0,z1,nx,nz,mat,par){ // merkeze sıklaşan ızgara
 const P=[],I=[],w=(u,a,b)=>{const s=u*2-1,k=.16*s+.84*s*s*s;return k<0?-k*a:k*b};for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=w(i/nx,x0,x1),z=w(j/nz,z0,z1);P.push(x,h(x,z),z);if(i<nx&&j<nz){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=mesh(g,mat,null,par);m.castShadow=false;m.frustumCulled=false;return m}
// ---------- su ----------
const suU={uT:{value:0}};
function suYap(par,w,d,x,y,z,akis,derin=0x0d4a5c,acik=0x2f9aa0){const m=new THREE.ShaderMaterial({uniforms:{...suU,uN:{value:gurT()},uG:{value:GUN},uS:{value:C(SIS)},uD:{value:C(derin)},uA:{value:C(acik)},uK:{value:new THREE.Vector2(...akis)},uF:{value:new THREE.Vector2(90,900)}},vertexShader:'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 vW;uniform float uT;uniform sampler2D uN;uniform vec3 uG,uS,uD,uA;uniform vec2 uK,uF;float n(vec2 p){return texture2D(uN,p*vec2(.03,.07)+uK*uT*.03).r*.6+texture2D(uN,p*vec2(.11,.23)-uK.yx*uT*.05+.4).r*.4;}
 void main(){vec3 v=vW-cameraPosition;float L=length(v);v/=L;vec2 e=vec2(.5,0.);float g=mix(1.,.12,smoothstep(30.,170.,L)),a=n(vW.xz);vec3 N=normalize(vec3((a-n(vW.xz+e))*.55*g,1.,(a-n(vW.xz+e.yx))*.55*g));vec3 r=reflect(v,N);float y=clamp(r.y,0.,1.);vec3 gk=mix(vec3(.93,.70,.45),vec3(.13,.32,.55),pow(clamp(y*2.2,0.,1.),.6));float f=.04+.96*pow(1.-max(dot(-v,N),0.),4.);vec3 c=mix(mix(uD,uA,smoothstep(.35,.7,mix(a,.5,1.-g))),gk,clamp(f,0.,.6));c+=vec3(1.,.78,.5)*pow(max(dot(r,uG),0.),90.)*1.5;c=mix(c,uS,smoothstep(uF.x,uF.y,L));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),m);q.position.set(x,y,z);q.frustumCulled=false;par.add(q);return q}
// ---------- bitki ve taş ----------
let BG;const bitki=()=>{if(BG)return BG;seed(31);const ot=[];for(let i=0;i<16;i++){const g=new THREE.ConeGeometry(.022,.55+.35*rnd(),3,1);g.translate(0,.3,0);g.rotateX(.15+.5*rnd());g.rotateY(rnd()*7);g.translate((rnd()-.5)*.3,0,(rnd()-.5)*.3);ot.push(boya(g,[0xd2a95c,0xb98d42,0xe0bf78][i%3]))}
 const ca=[];for(let i=0;i<46;i++){const a=rnd()*7,r=Math.sqrt(rnd())*.75,y=.15+rnd()*.75*(1-r*.6),g=new THREE.IcosahedronGeometry(.16+.13*rnd(),0);g.scale(1,.7,1);g.rotateX(rnd()*3);g.translate(Math.cos(a)*r,y,Math.sin(a)*r);ca.push(boya(g,[0x5f6a34,0x74783c,0x4c5a2c,0x88854a][i%4]))}
 const ts=k=>{const g=new THREE.IcosahedronGeometry(.5,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),s=.72+.6*noise(v.x*2.4+k*9+9,v.y*2.4+v.z*3.1+5);v.multiplyScalar(s);for(const n of[V(.8,.5,.3),V(-.5,.7,.5),V(.1,.4,-.9),V(-.7,.1,-.6)]){n.normalize();const d=v.dot(n)-.33;if(d>0)v.addScaledVector(n,-d)}p.setXYZ(i,v.x,v.y*.75,v.z)}g.computeVertexNormals();return boya(g,0xffffff)};
 const cy=[];for(let i=0;i<150;i++){const a=rnd()*7,r=Math.sqrt(rnd())*.72,y=.1+.85*rnd()*(1-r*r*.9),g=new THREE.OctahedronGeometry(.075+.07*rnd(),0);g.scale(1,.55,1);g.rotateX(rnd()*3);g.rotateY(rnd()*6);g.translate(Math.cos(a)*r,y,Math.sin(a)*r);cy.push(boya(g,C([0x5f6a34,0x74783c,0x4c5a2c,0x9a9250][i%4]).multiplyScalar(.45+.75*y)))}
 return BG={cy:mergeGeometries(cy),ot:mergeGeometries(ot),ca:mergeGeometries(ca),ts:[ts(1),ts(2)]}};
function serp(par,g,L,h,o={}){const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:o.cift?THREE.DoubleSide:THREE.FrontSide}),L.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),c=C(0);L.forEach(([x,z,s,a],i)=>{Q.setFromEuler(E.set(0,a*7,0));const sy=s*(o.yk||1)*(.8+.4*a);M.compose(V(x,h(x,z)-(o.gom||0)*s,z),Q,V(s,sy,s));m.setMatrixAt(i,M);m.setColorAt(i,c.set(o.renk||0xffffff).multiplyScalar(.75+.45*a))});m.castShadow=!!o.golge;m.receiveShadow=true;m.frustumCulled=false;par.add(m);return m}
const sac=(n,f)=>{const L=[];let i=0;while(L.length<n&&i++<n*8){const p=f();if(p)L.push(p)}return L};
// ===================== SAHNE =====================
export function turbe(env){const s=new THREE.Scene();
 // kendi gök yansıması (oda yansıması yerine)
 const eq=new THREE.CanvasTexture(cv(256,128,g=>{const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'#8fa9ba');r.addColorStop(.38,'#d8cdb4');r.addColorStop(.5,'#ffdca6');r.addColorStop(.52,'#a88458');r.addColorStop(1,'#80603c');g.fillStyle=r;g.fillRect(0,0,256,128)}));eq.mapping=THREE.EquirectangularReflectionMapping;eq.colorSpace=THREE.SRGBColorSpace;s.environment=eq;s.environmentIntensity=.55;
 s.fog=new THREE.Fog(SIS,95,620);gok(s,{gunes:V(-.9,.12,.3),ust:0x4a9ad8,alt:0xffd293});
 const gun=new THREE.DirectionalLight(0xffc684,4.3);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);{const c=gun.shadow.camera;c.left=c.bottom=-24;c.right=c.top=24;c.near=10;c.far=140}gun.shadow.bias=-.0004;gun.shadow.normalBias=.05;gun.shadow.radius=2.5;s.add(gun,gun.target);s.add(new THREE.HemisphereLight(0xe6d6c0,0x9a6c3c,.6));
 const isik=(x,y)=>{gun.target.position.set(x,y,0);gun.position.copy(gun.target.position).addScaledVector(GUN,75)};
 const T=turbeYap();s.add(T);const K=kusakYap(T),S=tasiyiciYap(s);
 // --- vadi arazisi (kiy: 0 doğal, 1 düzlenmiş yol) ---
 const zr=x=>-33+7*Math.sin(x*.021+.6)+2*Math.sin(x*.07),hV=kiy=>(x,z)=>{const d=z-zr(x);let y;
  if(d>0){y=lerp(-3.4,0,ss(9,20,d));const u=.9*(fbm(x*.09+3,z*.09+8,4)-.47)+.16*(fbm(x*.7,z*.7,2)-.37),r=Math.hypot(x,z);y+=u*ss(5.5,12,r)*ss(8,18,d)*(kiy?ss(10,14,Math.abs(z)):1);y+=ss(60,240,Math.abs(x))*26*fbm(x*.012,z*.012+4,4)}
  else{const e=-d,k=e+22*(fbm(x*.022+5,z*.012,4)-.47)+6*(noise(x*.13,3)-.5);y=lerp(-3.4,1.2,ss(9,17,e));const kt=[[30,34,8],[42,46,9],[62,68,9],[105,220,20]],ac=.6+.6*ss(8,85,Math.abs(x+z*.12+6));for(const[a,b,h]of kt)y+=h*ss(a,b,k)*ac*(.75+.5*noise(x*.018+h,z*.01));y+=1.5*(fbm(x*.1,z*.1,3)-.45)*ss(12,25,e)}return y};
 const ortakA=[-260,260,-420,46];const h0=hV(0),h1=hV(1);
 const A0=araziYap(h0,...ortakA,230,380,zeminMat(0,true),s),A1=araziYap(h1,...ortakA,230,380,zeminMat(1,true),s);const su=suYap(s,620,60,0,-1.75,-33,[.9,.12],0x0f4f58,0x3a9a94);
 const B=bitki(),gA=new THREE.Group(),gB=new THREE.Group(),gO=new THREE.Group(),gD=new THREE.Group();s.add(gA,gB,gO,gD);seed(71);
 const yolDis=(x,z)=>Math.abs(x-1.4*Math.sin(z*.13))>1.7||z<4;
 serp(gA,B.ot,sac(900,()=>{const x=(rnd()-.5)*60,z=-14+rnd()*52,r=Math.hypot(x,z);return r>6.6&&yolDis(x,z)&&fbm(x*.15,z*.15,3)>.38&&[x,z,.6+.7*rnd(),rnd()]}),h0,{cift:true});
 serp(gA,B.ts[0],sac(110,()=>{const x=(rnd()-.5)*56,z=-17+rnd()*52,r=Math.hypot(x,z);return r>7.5&&yolDis(x,z)&&[x,z,.25+1.1*rnd()**4,rnd()]}),h0,{golge:true,gom:.12,renk:0xa98a64});
 serp(gA,B.cy,sac(34,()=>{const x=(rnd()-.5)*70,z=-12+rnd()*44,r=Math.hypot(x,z);return r>9.5&&Math.abs(x)>4.5&&[x,z,.6+.7*rnd(),rnd()]}),h0,{golge:true,gom:.1});
 serp(gB,B.ot,sac(520,()=>{const x=(rnd()-.5)*70,z=rnd()>.45?11.5+rnd()*22:-11-rnd()*6;return fbm(x*.15,z*.15,3)>.36&&[x,z,.6+.7*rnd(),rnd()]}),h1,{cift:true});
 serp(gB,B.ts[1],sac(150,()=>{const x=(rnd()-.5)*70,z=(rnd()>.4?1:-1)*(10.4+rnd()*rnd()*16);return z>-17&&[x,z,.25+.75*rnd()**3,rnd()]}),h1,{golge:true,gom:.12,renk:0xa98a64});
 serp(gO,B.ca,sac(130,()=>{const x=(rnd()-.5)*200,y=rnd()>.35,z=zr(x)+(y?12.5+rnd()*4:-13-rnd()*9);return[x,z,1+1.5*rnd(),rnd()]}),h0,{gom:.1,yk:1.15,renk:0xd6e0a8});
 // yol kenarı şerit direkleri (hareket ölçeği)
 {const g=[];for(let i=-14;i<=14;i++)for(const z of[-9.9,10.1]){const x=i*3.4+1;for(let j=0;j<4;j++)g.push(boya(new THREE.CylinderGeometry(.05,.05,.28,8).translate(x,.14+j*.28,z),j%2?0xf4efe4:0xc92c1c));g.push(kutu(3.4,.075,.012,x+1.7,1.0,z,i%2?0xf4efe4:0xd2351f))}mesh(mergeGeometries(g),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),null,gB)}
 // geçici ayaklar (yalnız yükleme)
 const ayak=new THREE.Group();s.add(ayak);{const g=[];for(const x of[-5.4,-1.8,1.8,5.4])for(const z of[-6.7,-3.34,0,3.34,6.7]){g.push(kutu(1.3,.16,.8,x,.08,z,0xb9b0a0));for(let j=0;j<6;j++)g.push(kutu(j%2?.95:.22,.28,j%2?.2:.72,x+(j%2?0:.34),.3+j*.29,z+(j%2?.24:0),0xa87b48),kutu(j%2?.95:.22,.28,j%2?.2:.72,x-(j%2?0:.34),.3+j*.29,z-(j%2?.24:0),0x94683a));g.push(kutu(.9,.1,.7,x,1.95,z,0x7d858b))}mesh(mergeGeometries(g),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),null,ayak)}
 const NI=10,isci=(()=>{const g=new THREE.Group();s.add(g);const f=isciYap(g,NI);return{g,f}})();
 const toz=[];for(let i=0;i<20;i++){const q=puff(0xe6c79a,3,s);q.renderOrder=5;toz.push(q)}
 // --- yeni yeri: tepe ve göl ---
 const hD=(x,z)=>{const r=Math.hypot(x*.8,z>0?z*.35:z),a=ss(15,85,r+7*(fbm(x*.05,z*.05,3)-.45));let y=-46*a+(1.5*(fbm(x*.08+2,z*.08,4)-.47))*ss(10,20,r);const e=-z+30*(fbm(x*.008+2,2,3)-.45);y+=ss(300,560,e)*(26+78*fbm(x*.006,z*.004+9,4));y+=ss(70,230,Math.abs(x)-.25*Math.max(0,-z))*70*fbm(x*.014,z*.012+7,4);return y};
 araziYap(hD,-420,420,-900,60,220,260,zeminMat(3,false),gD);suYap(gD,1600,1100,0,-26,-480,[.25,.1],0x0b3f66,0x2a8fa6).material.uniforms.uF.value.set(160,1500);
 {const t=tuglaTex(),tm=(u,v,c)=>std(c,.9,0,{map:tex(t.c,true,[u,v]),bumpMap:tex(t.b,false,[u,v]),bumpScale:2}),dis=(r,y0,y1)=>{mesh(new THREE.CylinderGeometry(r,r,y1-y0,80,1,true),tm(Math.round(r*2.6),(y1-y0)/1.2,0xf3e6cc),[0,(y0+y1)/2,0],gD);const c=new THREE.CircleGeometry(r,80),u=c.attributes.uv;mesh(c.rotateX(-PI/2),tm(r/1.2,r/.6,0xeadcc0),[0,y1,0],gD)};dis(9.6,-1.5,.28);dis(7.7,.2,.56);}
 seed(90);serp(gD,B.ot,sac(520,()=>{const x=(rnd()-.5)*50,z=-14+rnd()*50,r=Math.hypot(x,z);return r>10.3&&[x,z,.6+.7*rnd(),rnd()]}),hD,{cift:true});serp(gD,B.cy,sac(40,()=>{const x=(rnd()-.5)*56,z=-15+rnd()*44,r=Math.hypot(x,z);return r>13&&Math.abs(x)>5&&[x,z,.7+.8*rnd(),rnd()]}),hD,{golge:true,gom:.1});serp(gD,B.ts[0],sac(80,()=>{const x=(rnd()-.5)*50,z=-14+rnd()*46,r=Math.hypot(x,z);return r>11&&[x,z,.25+.9*rnd()**4,rnd()]}),hD,{golge:true,gom:.12,renk:0xa98a64});
 const mod=(m,t)=>{suU.uT.value=t;const v=m==='vadi',y=m==='yukle'||m==='git',d=m==='vardi';A0.visible=gA.visible=v;A1.visible=gB.visible=y;su.visible=gO.visible=v||y;gD.visible=d;K.visible=S.visible=isci.g.visible=y;ayak.visible=m==='yukle';for(const q of toz)q.visible=y;T.rotation.y=0;s.fog.near=d?160:95;s.fog.far=d?1700:620};
 const kam=(cam,a,r,y,hx,hy,fov)=>{cam.position.set(hx+Math.sin(a)*r,y,Math.cos(a)*r);cam.up.set(0,1,0);cam.fov=fov;cam.lookAt(hx,hy,0)};
 const TAB=2.0,YK=1.0; // ızgara altı zeminden 2 m; türbe tabanı ızgara altından 1 m yukarıda
 const o={s,turbe:T,
 vadi(t,k,cam){k=clamp(k,-.2,1.2);mod('vadi',t);T.position.set(0,0,0);T.rotation.y=.12;isik(0,6);kam(cam,lerp(-.36,.28,k),lerp(54,49,k),lerp(9.5,12,k)+.05*Math.sin(t*.7),0,4.1,40)},
 yukle(t,kK,k,cam){kK=clamp(kK);k=clamp(k,-.2,1.2);mod('yukle',t);const g=ss(0,.58,kK),x=lerp(-23,0,1-Math.pow(1-g,1.6)),kal=ss(.62,1,kK),ust=1.72+.86*kal,yy=Math.max(TAB,ust);T.position.set(0,yy+YK,0);S.ayarla(x,ust,x);isik(0,8);
  const L=[[9.6,8.6,-1.9,-2.7,-2.5],[-8.8,9.2,2.6,null,-1.2],[-3.4,8.9,3.0,null,null],[2.6,9.3,-2.9,null,-1.1],[11.3,7.2,-1.7,null,null],[-10.6,8.8,2.2,null,null],[5.4,9.0,-2.7,null,null],[-6,-9,.4,null,null],[4,-9.1,-.3,null,null],[10.5,-8.7,-.9,null,null]];
  isci.f(L.map(([a,z,yon,p,q],i)=>({x:a,z,yon:yon+.12*Math.sin(t*.8+i*2),faz:null,sag:p==null?null:p+.3*Math.sin(t*4),sol:q==null?null:q+.15*Math.sin(t*2+i),yana:p==null?.12:.3})));
  toz.forEach((q,i)=>{const hz=i%2?1:0,f=((t*.35+i*.37)%1+1)%1,gg=(hz?(1-g)*ss(0,.05,kK+.05):ss(.6,.7,kK)*(1-.6*ss(.85,1,kK)));const X=hz?x-8+(i%5)*3.6-f*2:-7+(i%10)*1.6;q.position.set(X,.35+f*1.2,hz?7.2+(i%3)*.5:7.4+f*1.2);q.scale.setScalar(1.6+f*3);q.material.opacity=.55*gg*Math.sin(PI*f)});
  kam(cam,lerp(.62,.4,k),lerp(52,46,k),lerp(7.2,5.4,k),0,lerp(6.2,6.4,k),44)},
 git(t,kY,k,cam){kY=clamp(kY,-.5,1.5);k=clamp(k,-.2,1.2);mod('git',t);const x=kY*YOL-YOL/2,ust=2.58;T.position.set(x,ust+YK+.012*Math.sin(x*3.1),0);S.ayarla(x,ust,kY*YOL);isik(x,8);
  const L=[[10.6,8.4,.95],[7.2,8.9,1],[3.4,8.3,1.02],[-.8,8.8,.98],[-4.6,8.4,1.03],[-8.2,8.9,1],[-11,8.2,.97],[5,-8.6,1],[-3,-8.8,1],[13.6,1.5,1]];
  isci.f(L.map(([a,z,h],i)=>({x:x+a+.25*Math.sin(kY*3+i*2.1),z,yon:PI/2+.06*Math.sin(i*5+t*.6),faz:(kY*YOL+a*3.7)*h/1.35*2*PI,sag:i===9?-2.6+.25*Math.sin(t*3):null,yana:.1})));
  toz.forEach((q,i)=>{const f=((t*.3+i*.291)%1+1)%1;q.position.set(x-9+(i%7)*2.6-f*4.5,.3+f*1.5,i%3?7+(i%4)*.5:-7);q.scale.setScalar(1.8+f*4);q.material.opacity=.6*Math.sin(PI*f)*(i%7<3?1:.6)});
  const hx=x*.72+.6;kam(cam,lerp(.5,.72,k),lerp(46,50,k),lerp(4.4,6.8,k)+.04*Math.sin(t*1.3),hx,lerp(6.5,6.1,k),44)},
 vardi(t,k,cam){k=clamp(k,-.2,1.2);mod('vardi',t);T.position.set(0,.56,0);T.rotation.y=.1;isik(0,6);kam(cam,lerp(.34,.1,k),lerp(46,54,k),lerp(12,17,k),0,lerp(4.7,4.2,k),42)},
 nokta(ad){const p=T.position,y=T.tepe,m={tepe:V(0,y+.6,0),turbe:V(0,y*.5,0),kubbe:V(0,12.8,4),taban:V(0,0,5),cini:V(-2.6,6,3.6),kusak:V(3.7,6.95,3.7),tasiyici:V(0,1.6-p.y,6.3),teker:V(-4,TR-p.y,6.4)}[ad]||V(0,y,0);if(ad==='tasiyici'||ad==='teker')return m.add(V(S.position.x,p.y,0));return m.applyAxisAngle(V(0,1,0),T.rotation.y).add(p)}};
 return o}
