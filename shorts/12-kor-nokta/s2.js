// GÖZ: bulundu (sarı stüdyo, koyu boşluk), kesit (SAĞ gözün yatay kesiti, gözbebeğinden arka duvara), hucre (retina yüzeyi, hücresiz alan)
// Eksenler (kesit): göz +Z'ye bakar, +Y yukarı. Sağ gözde kişinin solu = BURUN tarafı = +X. Görme siniri +X,-Z yönünden çıkar.
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,cv,tex,V,std,mesh,glow,puff} from './lib.js';
import {kurdan} from './kurdan.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,Y=V(0,1,0),NY=V(0,-1,0);
const geri=(a,b,x,c=1.9)=>{const t=clamp((x-a)/(b-a));return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const tepe=(a,b,x)=>sin(PI*clamp((x-a)/(b-a)));
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),KP=(a,b,k)=>[L3(a[0],b[0],k),L3(a[1],b[1],k)];
const kadra=(cam,p,h,fov,f=.4,sx=0,yat=0)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);const k=Math.tan(fov*PI/360);cam.rotateX(-Math.atan((1-2*f)*k));cam.rotateY(Math.atan(sx*k*.5625));cam.rotateZ(yat)};
// zaman anahtarları arasında yumuşak (Hermite) geçiş: K=[[t,a,b,c..],..]
const yol=(K,t)=>{const n=K.length;if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;const e=(j,c)=>j<=0||j>=n-1?0:(K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]),h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,u2=u*u,u3=u2*u;
 return K[i].slice(1).map((v,c)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*h*e(i,c+1)+(3*u2-2*u3)*K[i+1][c+1]+(u3-u2)*h*e(i+1,c+1))};
const zemT=(a,b,c,x=.5,y=.4)=>{const q=tex(cv(270,480,g=>{const r=g.createRadialGradient(270*x,480*y,10,270*x,480*y,330);r.addColorStop(0,a);r.addColorStop(.5,b);r.addColorStop(1,c);g.fillStyle=r;g.fillRect(0,0,270,480)}));return q};

// --- ışıyan hücreler: kendi ışığıyla parlayan gölgelendirici. uL çevresindekiler uA kadar uyanır.
const hucreM=()=>new THREE.ShaderMaterial({uniforms:{uT:{value:0},uL:{value:V(0,0,0)},uR:{value:1},uA:{value:0},uS:{value:0},uB:{value:1},uW:{value:0},uSis:{value:new THREE.Color(0x1a1450)},uF:{value:new THREE.Vector2(1e4,2e4)}},
 vertexShader:`uniform float uT,uR,uA,uS,uW;uniform vec3 uL;attribute float aF;varying vec3 vN,vP,vC;varying float vH,vI,vD;
 void main(){vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float l=uA*(1.-smoothstep(uR*.35,uR,distance(b.xyz,uL)));vI=l;vec3 p=position;vH=p.y;p.y*=1.+.22*l*(.8+.2*sin(uT*22.+aF));p.xz*=1.+.12*l;
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);float h=p.y*p.y;w.x+=uS*h*(sin(uT*2.3+aF+b.z*.6)+.9*l*sin(uT*19.+aF));w.z+=uS*.7*h*cos(uT*1.9+aF*1.7+b.x*.5);
 vI+=uW*pow(.5+.5*sin(b.x*2.1+b.y*1.7-b.z*2.6-uT*5.+aF*.12),4.);
 vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vP=w.xyz;vC=instanceColor;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform float uB;uniform vec3 uSis;uniform vec2 uF;varying vec3 vN,vP,vC;varying float vH,vI,vD;
 void main(){vec3 N=normalize(vN),E=normalize(cameraPosition-vP);float d=.5+.5*dot(N,normalize(vec3(.35,.9,.45))),r=pow(1.-max(dot(N,E),0.),2.5),s=pow(max(dot(N,normalize(E+vec3(.3,.8,.35))),0.),38.);
 vec3 c=vC*(.16+.84*smoothstep(-.1,1.,vH))*(.5+.6*d)*uB;c+=vC*r*.55*uB+vec3(s*.5)*uB;c+=(vC*1.9+vec3(.16,.13,.06))*vI*(.3+.7*vH);c=mix(c,uSis,smoothstep(uF.x,uF.y,vD));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const P2=a=>a.map(p=>new THREE.Vector2(...p));
// boy 1: çubuk (uzun, ince) ve koni (tombul, sivrilen); ayakta yuvarlak, boyunda incelme
const cubukG=(r,n)=>new THREE.LatheGeometry(P2([[r*1.05,0],[r*1.15,.1],[r*.95,.22],[r*.55,.32],[r*.95,.42],[r,.6],[r,.86],[r*.75,.96],[.0001,1]]),n);
const koniG=(r,n)=>new THREE.LatheGeometry(P2([[r*.8,0],[r*1.05,.12],[r*.9,.26],[r*.6,.36],[r*1.1,.46],[r*.95,.62],[r*.62,.84],[r*.4,.95],[.0001,1]]),n);
const CUB=[0x2f7bff,0x6a4dff,0x22c3f0,0x8f4dff,0x24a7ff].map(c=>new THREE.Color(c)),KON=[0xff5a3c,0xffc52e,0x3fe08a,0xff4fa0].map(c=>new THREE.Color(c));
const tarla=(g,m,L,par)=>{const q=new THREE.InstancedMesh(g,m,L.length),f=new Float32Array(L.length),D=new THREE.Object3D();q.geometry=g.clone();L.forEach((l,i)=>{D.position.copy(l.p);D.quaternion.setFromUnitVectors(Y,l.d);D.scale.set(l.r,l.h,l.r);D.updateMatrix();q.setMatrixAt(i,D.matrix);q.setColorAt(i,l.c);f[i]=l.f});q.geometry.setAttribute('aF',new THREE.InstancedBufferAttribute(f,1));q.frustumCulled=false;par.add(q);return q};
// cam gibi kabuk: kenarı parlak, ortası saydam
const camM=(c,a,b,g=3)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:new THREE.Color(c)},uO:{value:1},uK:{value:new THREE.Vector3(a,b,g)}},
 vertexShader:`varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 uC,uK;uniform float uO;varying vec3 vN,vP;void main(){vec3 N=normalize(vN),E=normalize(cameraPosition-vP);float f=pow(1.-max(dot(N,E),0.),uK.z);vec3 R=reflect(-E,N);float p=smoothstep(.965,.985,dot(R,normalize(vec3(-.45,.75,.62))))+.5*smoothstep(.988,.995,dot(R,normalize(vec3(.5,.35,.85))));gl_FragColor=vec4(mix(uC,vec3(1.),clamp(p,0.,1.)),clamp(uK.x+uK.y*f+p*.85,0.,1.)*uO);
 #include <colorspace_fragment>
 }`});
// hücresiz alan: soluk krem, ortaya toplanan sinir telleri
const diskT=tex(cv(1024,1024,g=>{const r=g.createRadialGradient(512,512,0,512,512,512);r.addColorStop(0,'#fffdf2');r.addColorStop(.3,'#ffeecb');r.addColorStop(.8,'#fbdcae');r.addColorStop(1,'#f3c58e');g.fillStyle=r;g.fillRect(0,0,1024,1024);seed(77);g.lineCap='round';for(let i=0;i<150;i++){const a=i/150*6.2832+(rnd()-.5)*.03,a2=a+(rnd()-.5)*.16,r0=95+rnd()*70,r1=430+rnd()*80;g.strokeStyle=rnd()>.5?'rgba(255,253,240,.6)':'rgba(238,172,112,.3)';g.lineWidth=3+rnd()*6;g.beginPath();g.moveTo(512+cos(a)*r1,512+sin(a)*r1);g.quadraticCurveTo(512+cos(a2)*300,512+sin(a2)*300,512+cos(a)*r0,512+sin(a)*r0);g.stroke()}const k=g.createRadialGradient(512,512,0,512,512,150);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(1,'rgba(255,250,230,0)');g.fillStyle=k;g.fillRect(0,0,1024,1024)}));

export function goz(env){
 const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;
 const gun=new THREE.DirectionalLight(0xfff0d8,2.3);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);{const c=gun.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;c.near=.5;c.far=30}gun.shadow.normalBias=.015;gun.shadow.radius=4;s.add(gun,gun.target);
 const sariF=new THREE.Fog(0xf7c948,14,34),sariB=new THREE.Color(0xf7c948),gece=zemT('#5a4fc4','#2b2a78','#12123a'),gece2=zemT('#4a3fb0','#251f6a','#120f3a',.5,.3);
 const A=new THREE.Group(),B=new THREE.Group(),C=new THREE.Group();s.add(A,B,C);

 // ===== KÜRDAN ve yardımcıları =====
 const q=kurdan();s.add(q);
 const kol=(i,E,H)=>{const g=q.kollar[i],d=g.dirsek,a=V(...E).sub(g.position),b=V(...H).sub(V(...E)),la=a.length(),lb=b.length();g.quaternion.setFromUnitVectors(NY,a.normalize());d.quaternion.setFromUnitVectors(NY,b.normalize().applyQuaternion(g.quaternion.clone().invert()));g.children[0].scale.y=Math.max(.8,la/.27);g.children[0].position.y=-la/2;d.position.y=-la;d.children[0].scale.y=Math.max(.8,lb/.25);d.children[0].position.y=-lb*.44;g.el.position.y=-lb};
 const elYon=(i,Q)=>{const g=q.kollar[i];g.el.quaternion.copy(g.quaternion).multiply(g.dirsek.quaternion).invert().multiply(Q)};
 const eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
 const kolP=(i,p,y)=>{kol(i,p[0],p[1]);elYon(i,y||eu(0,0,0))};
 const DIN=[[[-.54,.66,.08],[-.58,.43,.16]],[[.54,.66,.08],[.58,.43,.16]]];
 const poz=(t,p,b=1)=>{q.visible=true;q.scale.setScalar(b);q.position.set(0,0,0);q.rotation.set(0,0,0);for(const i of[0,1])q.kollar[i].el.scale.setScalar(1);q.poz(t,p)};
 const govdeN=v=>{q.updateMatrixWorld(true);return q.govde.worldToLocal(v.clone())};
 const toz=[...Array(14)].map(()=>puff(0xffffff,.4,s));
 const sahne=(x)=>{A.visible=x==0;B.visible=x==1;C.visible=x==2;q.visible=false;fener.visible=false;toz.forEach(p=>p.visible=false);s.fog=x?null:sariF;s.background=x?(x==1?gece:gece2):sariB;s.environmentIntensity=.55;gun.target.position.set(0,0,0)};
 // el feneri: +Y yönüne ışır, elde durur
 const fener=new THREE.Group();q.kollar[1].el.add(fener);{const fm=std(0xee6c4d,.3,.1),lm=std(0x1b1f4b,.3,.3);mesh(new THREE.CylinderGeometry(.065,.065,.34,18),fm,[0,.1,.03],fener);mesh(new THREE.CylinderGeometry(.13,.07,.14,20),lm,[0,.33,.03],fener);mesh(new THREE.TorusGeometry(.128,.018,8,24).rotateX(PI/2),std(0xf7c948,.3,.3),[0,.4,.03],fener);const c=new THREE.Mesh(new THREE.CircleGeometry(.118,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xfff6c8,toneMapped:false}));c.position.set(0,.403,.03);fener.add(c);fener.cam=c}

 // ===== A: SARI STÜDYO + BOŞLUK =====
 const stuG=new THREE.PlaneGeometry(120,120).rotateX(-PI/2),zem=new THREE.Mesh(stuG,new THREE.MeshBasicMaterial({color:0xf2b93a,toneMapped:false}));zem.position.y=-.012;A.add(zem);const stuGol=new THREE.Mesh(stuG,new THREE.ShadowMaterial({color:0x7a3d00,opacity:.3}));stuGol.position.y=-.004;stuGol.receiveShadow=true;A.add(stuGol);
 const bosT=tex(cv(512,512,g=>{const r=g.createRadialGradient(256,256,0,256,256,254);r.addColorStop(0,'rgba(8,8,30,1)');r.addColorStop(.62,'rgba(16,17,52,1)');r.addColorStop(.78,'rgba(27,31,75,.9)');r.addColorStop(.9,'rgba(40,36,84,.38)');r.addColorStop(1,'rgba(60,50,90,0)');g.fillStyle=r;g.fillRect(0,0,512,512)}));
 const bos=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bosT,transparent:true,depthWrite:false,fog:false,toneMapped:false}));A.add(bos);
 const halT=tex(cv(512,512,g=>{g.translate(256,256);g.lineCap='round';seed(5);for(let i=0;i<3;i++){g.beginPath();for(let j=0;j<=60;j++){const a=i*2.094+j/60*2.6,r=60+j*2.3;g[j?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}g.strokeStyle='rgba(120,110,220,.34)';g.lineWidth=13;g.stroke()}}));
 const hal=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:halT,transparent:true,depthWrite:false,fog:false,toneMapped:false}));hal.renderOrder=1;A.add(hal);
 const pulG=[new THREE.SphereGeometry(.05,12,8),new THREE.BoxGeometry(.09,.09,.03)],pul=[...Array(22)].map((_,i)=>mesh(pulG[i%2],std([0xee6c4d,0xffffff,0x1b1f4b,0x3fc9c0][i%4],.5),[0,0,0],A));

 const bulundu=(t,k,ag,cam)=>{sahne(0);gun.position.set(3,7,9);gun.intensity=2.3;
  const T0=25.0,x=t-T0,ic=geri(T0,T0+.26,t,2.6),yan=geri(26.12,26.42,t,1.7),z1=tepe(25.3,25.62,t),z2=tepe(25.64,25.9,t),hz=tepe(25.2,25.31,t)+.7*tepe(26.02,26.14,t),sen=ss(25.84,25.96,t)*(1-ss(26.1,26.24,t)),w=sin(t*13),zy=.42*z1+.26*z2+.16*tepe(26.14,26.4,t),sev=ss(25.05,25.2,t)*(1-ss(25.8,25.92,t)),son=tepe(26.68,26.98,t);
  const B1=.86*Math.max(.001,ic);
  poz(t+.35,{agiz:ag,gul:1,kas:-.15,kasY:.45+.5*sev+.35*son,tek:.6*yan,dik:.15+.7*Math.exp(-5*Math.max(0,x))+.35*z1,bak:[lerp(0,-.25,yan)*(1-son),0],kafa:[-.06-.08*sev+.05*sen,lerp(.06*w*sev,-.24,yan),.09*sin(t*9)*sev+.12*yan],bac:[-.5*z1+.35*z2,.4*z1-.5*z2],esne:.13*(z1+z2)-.16*hz+.12*sonen(t-25.62,20,8)+.1*sonen(t-25.9,20,8)+.09*sonen(t-26.42,19,7),egil:.1*sen},B1);
  q.visible=x>0;q.position.set(.66*yan,zy+.5*(1-clamp(ic)),lerp(-.6,.5,clamp(ic)));q.rotation.y=.5*(1-clamp(ic))+.1*yan;
  const yuk=s=>[[s*.92,1.15,.2],[s*(1.08+.06*w*s),1.7+.06*w,.3]],al=i=>i?1:-1;
  let a0=KP(DIN[0],yuk(-1),sev),a1=KP(DIN[1],yuk(1),sev);a1=KP(a1,[[.62,.72,.45],[.5,.92,1.15]],sen);a0=KP(a0,[[-.6,.6,.3],[-.22,.62,.55]],sen);
  a0=KP(a0,[[-.86,.84,.12],[-1.3,1.12+.1*son+.03*sin(t*10),-.02]],yan);a1=KP(a1,[[.66,.72,.05],[.44,.55,.3]],yan);
  kolP(0,a0,eu(0,0,.5*sev+1.2*yan));kolP(1,a1,eu(1.2*sen,0,-.5*sev));q.kollar[0].el.scale.setScalar(1+.3*yan);q.kollar[1].el.scale.setScalar(1+.35*sen);
  // boşluk arkada durur, o çıkınca yaylanır, "kör noktan" derken büyür
  const nb=1+.16*sonen(x,17,5)+.1*son+.015*sin(t*3),sag=lerp(0,-.42,yan);bos.position.set(sag,1.36,-1.4);bos.scale.set(3.25*nb,3.75*(nb-.06*sonen(x,17,5)),1);hal.position.set(sag,1.36,-1.38);hal.scale.set(2.5*nb,2.9*nb,1);hal.rotation.z=-t*1.6;
  // puf: toz ve konfeti
  toz.forEach((p,i)=>{const a=i/14*6.283+.2,m=eo(0,.55,x),r=.25+(1.05+.35*(i%3))*m;p.visible=x>-.02&&x<.6;p.position.set(cos(a)*r,1.05+sin(a)*r*.95,.9+.1*(i%3));p.scale.setScalar(.9+.8*m);p.material.color.setHex(i%3?0xffffff:0xffe9a8);p.material.opacity=1-ss(.12,.6,x)});
  pul.forEach((p,i)=>{const a=i*2.39996,v=1.5+(i*7%5)*.34,g=x*1.0;p.visible=x>.03&&x<1.25;p.position.set(cos(a)*v*eo(0,.9,g)*.95,Math.max(.06,1.15+sin(a)*v*eo(0,.8,g)+.8*g-2.6*g*g),.4+.5*sin(i*3.1));p.rotation.set(t*7+i,t*5,i);p.scale.setScalar(1-ss(.85,1.25,x))});
  kadra(cam,V(0,2.15,lerp(11.3,10.7,ss(24.9,27.25,t))-.25*son),V(0,1.25+.02*sonen(t-25.62,40,10),0),30,.395,0,.01*sin(t*2.1))};

 // ===== B: GÖZ KESİTİ =====
 const RD=2,RI=1.82,AC=.57,BETA=.47,D=V(sin(BETA),0,-cos(BETA)),DA=.175; // DA: hücresiz alanın açısal yarıçapı
 const alt=new THREE.Group(),ust=new THREE.Group(),on=new THREE.Group();B.add(alt,ust,on);
 const yarim=(r,u,a0=AC,a1=PI,nx=64,ny=48)=>new THREE.SphereGeometry(r,nx,ny,u?PI:0,PI,a0,a1-a0).rotateX(PI/2);
 const akM=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.22,clearcoat:1,clearcoatRoughness:.12,vertexColors:true}),retM=std(0x4a1f8a,.6,0,{side:THREE.BackSide,emissive:0x3a1478,emissiveIntensity:.75});
 const boya=(g)=>{const p=g.attributes.position,c=[],b=new THREE.Color(0xfffaf2),l=new THREE.Color(0x8fb6d8),a=new THREE.Color(0xffd9c0);for(let i=0;i<p.count;i++){const th=Math.acos(clamp(p.getZ(i)/RD,-1,1)),k=b.clone().lerp(l,.75*(1-ss(AC,AC+.13,th))).lerp(a,.55*ss(1.9,3.0,th));c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
 // sinir: kesit düzleminde kıvrılan kalın kablo; iki yarım
 const SE=new THREE.CatmullRomCurve3([D.clone().multiplyScalar(1.74),D.clone().multiplyScalar(2.05),D.clone().multiplyScalar(2.6),V(1.78,0,-3.25),V(2.9,0,-4.0),V(4.6,0,-4.5),V(7,0,-4.7)]);
 const sinR=f=>lerp(.315,.36,ss(.03,.12,f))+.012*sin(f*90)*ss(.1,.2,f);
 const yarimBoru=(u,n=90,m=18)=>{const P=[],I=[],U=[];for(let i=0;i<=n;i++){const f=i/n,p=SE.getPointAt(f),tg=SE.getTangentAt(f),yn=V(-tg.z,0,tg.x),r=sinR(f);for(let j=0;j<=m;j++){const a=j/m*PI*(u?1:-1);P.push(p.x+yn.x*cos(a)*r,sin(a)*r,p.z+yn.z*cos(a)*r);U.push(f*14,j/m);if(i<n&&j<m){const e=i*(m+1)+j;u?I.push(e,e+1,e+m+1,e+1,e+m+2,e+m+1):I.push(e,e+m+1,e+1,e+1,e+m+1,e+m+2)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
 const sinM=new THREE.MeshPhysicalMaterial({color:0xffd27a,roughness:.3,clearcoat:.8,clearcoatRoughness:.2,side:THREE.DoubleSide,emissive:0xff9a2e,emissiveIntensity:.1});
 // kesit yüzeyleri (y=0 düzlemi): katman halkaları ve sinirin boyuna kesiti
 const halka=(r0,r1,c,y,o={})=>{const par=[[AC,PI-BETA-DA*.98,-1],[AC,PI+BETA-DA*.98,1]];// -1: şakak tarafı değil, +X; açı +Z'den ölçülür
  for(const[a0,a1,z]of par){const P=[],I=[],n=70;for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),x=-z*sin(a),w=cos(a);P.push(x*r0,y,w*r0,x*r1,y,w*r1);if(i<n){const e=i*2;I.push(e,e+1,e+2,e+1,e+3,e+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));const q=mesh(g,std(c,.35,0,{side:THREE.DoubleSide,...o}),[0,0,0],alt);q.castShadow=false}};
 halka(1.88,RD,0xfff6ea,0);halka(1.835,1.88,0xff8a66,0,{emissive:0xff5a3a,emissiveIntensity:.25});halka(1.785,1.835,0xb46bff,0,{emissive:0x8a3dff,emissiveIntensity:.5});
 const telT=tex(cv(512,256,g=>{g.fillStyle='#ffdf9a';g.fillRect(0,0,512,256);seed(9);for(let i=0;i<17;i++){const y=8+i*15;g.strokeStyle=['#ffb648','#fff3cf','#ff9f4a'][i%3];g.lineWidth=8;g.beginPath();for(let x=0;x<=512;x+=16)g.lineTo(x,y+3*sin(x/512*6.2832*2+i));g.stroke()}g.fillStyle='#fff8ea';g.fillRect(0,0,512,16);g.fillRect(0,240,512,16)}));
 const telM=std(0xffffff,.4,0,{map:telT,side:THREE.DoubleSide,emissive:0xffb040,emissiveMap:telT,emissiveIntensity:.15});
 {const P=[],I=[],U=[],n=90;for(let i=0;i<=n;i++){const f=i/n,p=SE.getPointAt(f),tg=SE.getTangentAt(f),r=sinR(f);for(const e of[-1,1]){P.push(p.x-tg.z*e*r,.004,p.z+tg.x*e*r);U.push(f*7,e*.5+.5)}if(i<n){const e=i*2;I.push(e,e+1,e+2,e+1,e+3,e+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setIndex(I);mesh(g,telM,[0,0,0],alt).castShadow=false}
 // soluk alan (iki yarım) ve kenar halkası
 const disM=new THREE.MeshStandardMaterial({map:diskT,roughness:.5,side:THREE.DoubleSide,emissive:0xffe2b0,emissiveMap:diskT,emissiveIntensity:.5});
 const RK=1.775,diskG=u=>{const g=new THREE.SphereGeometry(RK,48,14,u?PI:0,PI,PI-DA,DA).rotateX(PI/2),p=g.attributes.position,v=g.attributes.uv,m=RK*sin(DA)*2;for(let i=0;i<p.count;i++)v.setXY(i,p.getX(i)/m+.5,p.getY(i)/m+.5);return g.rotateY(-BETA)};
 const kenM=std(0xffc98a,.35,0,{emissive:0xff9a4a,emissiveIntensity:.4}),kenG=u=>new THREE.TorusGeometry(RK*sin(DA),.022,10,48,PI).rotateZ(u?0:PI).translate(0,0,-RK*cos(DA)).rotateY(-BETA);
 // hücreler: küre iç yüzeyi, sinir çıkışı boş
 const hm=hucreM();hm.uniforms.uSis.value.set(0x2b2a78);seed(21);const LC=[[],[]],LK=[[],[]];{const N=8600;for(let i=0;i<N;i++){const zc=1-2*(i+.5)/N;if(zc>.34)continue;const a=i*2.39996+(rnd()-.5)*.02,rr=Math.sqrt(1-zc*zc),d=V(cos(a)*rr+(rnd()-.5)*.014,sin(a)*rr+(rnd()-.5)*.014,zc).normalize();const ang=d.angleTo(D);if(ang<DA+.022||Math.abs(d.y)<.012)continue;
   const fov=d.angleTo(V(-.06,0,-1).normalize()),kn=rnd()<.13+.7*Math.exp(-fov*fov/.03),c=(kn?KON[(rnd()*4)|0]:CUB[clamp(Math.floor(noise(d.x*2.2+9,d.y*2.2+d.z+5)*5+rnd()*1.3-.3),0,4)]).clone().multiplyScalar(.85+.3*rnd());
   (kn?LK:LC)[d.y>0?1:0].push({p:d.clone().multiplyScalar(1.812),d:d.clone().negate(),r:1,h:(kn?.1:.125)*(.85+.3*rnd()),c,f:rnd()*6.28})}}
 [alt,ust].forEach((g,u)=>{const o=mesh(boya(yarim(RD,u)),akM,[0,0,0],g);o.receiveShadow=false;mesh(yarim(RI,u),retM,[0,0,0],g).castShadow=false;const b=mesh(yarimBoru(u),sinM,[0,0,0],g);b.receiveShadow=false;mesh(diskG(u),disM,[0,0,0],g).castShadow=false;mesh(kenG(u),kenM,[0,0,0],g).castShadow=false;tarla(cubukG(.029,7),hm,LC[u],g);tarla(koniG(.033,7),hm,LK[u],g)});
 // ön takım: iris, gözbebeği, mercek, kirpiksi halka, kornea
 const RIR=RD*sin(AC)+.01,ZI=1.6;
 const irT=tex(cv(2048,512,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#0c2a52');r.addColorStop(.1,'#1470b8');r.addColorStop(.42,'#22b6d6');r.addColorStop(.68,'#62e0c4');r.addColorStop(.84,'#ffc84a');r.addColorStop(.95,'#f08a2c');r.addColorStop(1,'#3a1c10');g.fillStyle=r;g.fillRect(0,0,w,h);seed(31);for(let i=0;i<620;i++){const x=rnd()*w,y0=h*(.06+.25*rnd()),y1=h*(.62+.36*rnd()),q=rnd();g.strokeStyle=q>.66?'rgba(235,255,250,.34)':q>.33?'rgba(6,50,110,.3)':'rgba(120,255,235,.26)';g.lineWidth=2+rnd()*6;const e=(rnd()-.5)*40;for(const o of[-w,0,w]){g.beginPath();g.moveTo(x+o,y0);g.bezierCurveTo(x+o+e,y0+120,x+o-e,y1-120,x+o,y1);g.stroke()}}
  g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,h*.72+16*sin(x/w*6.2832*18)+9*sin(x/w*6.2832*31));g.strokeStyle='rgba(255,236,170,.6)';g.lineWidth=7;g.stroke();const d=g.createLinearGradient(0,0,0,h*.13);d.addColorStop(0,'rgba(8,16,48,1)');d.addColorStop(1,'rgba(8,16,48,0)');g.fillStyle=d;g.fillRect(0,0,w,h*.13)}));
 const NA=120,NR=10,irG=new THREE.BufferGeometry();{const n=(NA+1)*(NR+1),U=[],I=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){U.push(i/NA,1-j/NR);if(i<NA&&j<NR){const e=j*(NA+1)+i;I.push(e,e+NA+1,e+1,e+1,e+NA+1,e+NA+2)}}irG.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));irG.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));irG.setIndex(I)}
 const irKur=rp=>{const p=irG.attributes.position;for(let j=0;j<=NR;j++){const v=j/NR,r=lerp(RIR,rp,v),z=ZI+.1*sin(v*PI*.85)+(j==NR?-.03:0);for(let i=0;i<=NA;i++){const a=i/NA*6.28318,b=.012*sin(a*40)*sin(v*PI);p.setXYZ(j*(NA+1)+i,cos(a)*r,sin(a)*r,z+b)}}p.needsUpdate=true;irG.computeVertexNormals()};irKur(.45);
 const iris=mesh(irG,new THREE.MeshPhysicalMaterial({map:irT,roughness:.35,clearcoat:.7,clearcoatRoughness:.2,emissive:0xffffff,emissiveMap:irT,emissiveIntensity:.42}),[0,0,0],on);iris.castShadow=false;iris.receiveShadow=false;iris.frustumCulled=false;
 const irA=mesh(irG,std(0x3a2270,.6,0,{side:THREE.BackSide,emissive:0x2a1660,emissiveIntensity:.5}),[0,0,-.03],on);irA.frustumCulled=false;irA.castShadow=false;
 const bebM=new THREE.MeshBasicMaterial({color:0x07071c,transparent:true,depthWrite:false}),beb=new THREE.Mesh(new THREE.CircleGeometry(1,64),bebM);beb.position.z=ZI-.06;beb.renderOrder=2;on.add(beb);
 const merM=camM(0xfff0bd,.34,.6,2),mer=new THREE.Mesh(new THREE.SphereGeometry(.74,48,32),merM);mer.scale.z=.5;mer.position.z=1.08;mer.renderOrder=1;on.add(mer);
 const kirM=std(0xc77bff,.4,0,{emissive:0x7a2fd0,emissiveIntensity:.45});mesh(new THREE.TorusGeometry(1.14,.085,14,72),kirM,[0,0,1.36],on).castShadow=false;
 {const g=new THREE.CapsuleGeometry(.014,.3,4,6),m=new THREE.InstancedMesh(g,std(0xffe7f4,.4,0,{emissive:0xffb8e0,emissiveIntensity:.35}),44),O=new THREE.Object3D();for(let i=0;i<44;i++){const a=i/44*6.2832;O.position.set(cos(a)*.92,sin(a)*.92,1.22+(i%2)*.06);O.quaternion.setFromUnitVectors(Y,V(cos(a),sin(a),.35).normalize());O.updateMatrix();m.setMatrixAt(i,O.matrix)}on.add(m)}
 const KR_=1.3,korA=Math.asin((RIR+.015)/KR_),korM=camM(0xbfe9ff,.05,.75,2.4),kor=new THREE.Mesh(new THREE.SphereGeometry(KR_,64,24,0,6.2832,0,korA).rotateX(PI/2),korM);kor.position.z=RD*cos(AC)-KR_*cos(korA)+.0;kor.renderOrder=5;on.add(kor);
 const limb=mesh(new THREE.TorusGeometry(RIR+.005,.035,12,90),std(0x5f93c4,.25,0),[0,0,RD*cos(AC)],on);limb.castShadow=false;
 // sinir çıkışı parıltısı, yayılan halkalar, oraya akan ışık taneleri
 const DP=D.clone().multiplyScalar(1.62),pr1=glow(0xffc46a,1,B),pr2=glow(0xfff2cf,1,B);
 const dal=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,80),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.quaternion.setFromUnitVectors(V(0,0,1),D.clone().negate());B.add(m);return m});
 const dx=V(0,1,0).cross(D).normalize(),tane=[...Array(26)].map((_,i)=>{const g=glow(i%2?0xffe08a:0x9ff0ff,.1,B);g.a=i*2.39996;g.f=(i*.618)%1;return g});
 const akim=[...Array(7)].map(()=>glow(0xffd070,.5,B));
 const yerG=glow(0x6a5cff,1,B);
 const kure=(el,d,az)=>[d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)],DR=PI/180;
 // zaman, konum(3), bakış(3), fov, yatay kayma
 const YOL=[[27.25,...kure(50*DR,15.2,-.34),.25,-.1,-.55,26,0],[28.08,...kure(58*DR,14,-.2),.25,-.1,-.6,26,0],[28.36,...kure(30*DR,11,-.08),.08,0,-.1,28,0],[28.58,...kure(3*DR,7.2,0),0,0,0,35,0],[28.86,0,0,1.95,0,0,-1.6,52,0],[29.05,0,0,.95,.2,0,-1.7,60,0],[29.5,.02,.02,.42,.7,0,-1.58,60,0],[30.2,.2,.03,.05,DP.x,0,DP.z,58,0],[30.85,.3,.03,-.2,DP.x,0,DP.z,56,0]];
 const kesit=(t,k,ag,cam)=>{sahne(1);gun.position.set(-3.2,7.5,5.5);gun.intensity=2.2;
  const y=yol(YOL,t),ps=V(y[0],y[1],y[2]);const ac=ss(28.5,28.72,t),par=ss(28.5,28.72,t)*(1-.55*ss(30.2,30.6,t)),at=.5+.5*sin((t-28.6)*9),x=t-28.5;
  // üst yarı yukarıdan iner, "tık" diye oturur
  ust.visible=t>28.14;const du=clamp((t-28.14)/.26);ust.position.y=5.5*(1-du*du)*(t<28.4)+.05*Math.abs(sonen(t-28.4,26,14));const tk=.035*sonen(t-28.4,30,11),gr=geri(27.2,27.5,t,1.6);B.scale.set(1+tk,1-tk,1+tk).multiplyScalar(lerp(.93,1,gr));
  const rp=lerp(.43,.66,geri(28.5,28.74,t,1.4))+.012*sin(t*5)*(1-ac);irKur(rp);beb.scale.setScalar(rp+.03);
  const uz=ps.z,ne=1-ss(28.58,28.78,t);bebM.opacity=.93*ne;beb.visible=ne>.01;const ms=1-ss(28.62,28.8,t);merM.uniforms.uO.value=ms;mer.visible=ms>.01;const ks=1-ss(28.62,28.78,t);korM.uniforms.uO.value=ks;kor.visible=ks>.01;
  on.visible=uz>.5;
  hm.uniforms.uT.value=t;hm.uniforms.uB.value=lerp(1.15,.95,ac);hm.uniforms.uW.value=.5;hm.uniforms.uA.value=.55*par*(.7+.3*at);hm.uniforms.uL.value.copy(DP);hm.uniforms.uR.value=.85;
  disM.emissiveIntensity=.38+.5*par*(.75+.25*at);kenM.emissiveIntensity=.4+1.5*par;sinM.emissiveIntensity=.1+.14*sin(t*7)**2*(1-ac);telM.emissiveIntensity=.15;
  pr1.visible=pr2.visible=par>.01;pr1.position.copy(DP);pr2.position.copy(DP);pr1.scale.setScalar(1.7+.2*at);pr1.material.opacity=.5*par;pr2.scale.setScalar(.5+.06*at);pr2.material.opacity=.5*par;
  dal.forEach((m,i)=>{const f=((x*1.15+i/3)%1+1)%1;m.visible=par>.02&&x>i*.25;m.position.copy(D).multiplyScalar(1.6-.12*f);m.scale.setScalar(.31+.5*f);m.material.opacity=.75*(1-f)**1.5*par});
  tane.forEach((g,i)=>{const f=(g.f+(t-28)*.75)%1,an=lerp(.62,.03,f**1.2);g.visible=t>28.8;const d=D.clone().multiplyScalar(cos(an)).addScaledVector(dx,sin(an)*cos(g.a+f*.7)).addScaledVector(Y,sin(an)*sin(g.a+f*.7));g.position.copy(d.multiplyScalar(1.64));g.scale.setScalar(.085+.05*sin(f*PI));g.material.opacity=.95*ss(0,.15,f)*(1-ss(.9,1,f))*ss(28.8,29.1,t)});
  // açık hâlde sinir boyunca dışarı akan ışık
  akim.forEach((g,i)=>{const f=((t-27)*.5+i/7)%1;g.visible=t<28.6;const p=SE.getPointAt(f*.75);g.position.set(p.x,.14,p.z);g.scale.setScalar(.62);g.material.opacity=.6*ss(0,.08,f)*(1-ss(.85,1,f))});
  yerG.visible=t<28.7;yerG.position.set(0,-2.6,-1.5);yerG.scale.setScalar(11);yerG.material.opacity=.3;
  kadra(cam,ps,V(y[3],y[4],y[5]),y[6],.395,y[7],.012*sin(t*1.7)*ac)};

 // ===== C: RETİNA YÜZEYİ =====
 const RB=2.05,zy=(x,z)=>.016*Math.max(0,Math.hypot(x,z)-RB)**2; // kenarlara doğru çanak gibi yükselir
 {const g=new THREE.PlaneGeometry(44,44,60,60).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,zy(p.getX(i),p.getZ(i))-.03);g.computeVertexNormals();mesh(g,std(0x38208c,.7,0,{emissive:0x2a1478,emissiveIntensity:.55}),[0,0,0],C).castShadow=false}
 const dz=mesh(new THREE.CircleGeometry(RB,80).rotateX(-PI/2),std(0xffffff,.55,0,{map:diskT,emissive:0xffe2b0,emissiveMap:diskT,emissiveIntensity:.22}),[0,.004,0],C);dz.castShadow=false;
 const dk=mesh(new THREE.TorusGeometry(RB,.07,14,90).rotateX(PI/2),std(0xffc98a,.35,0,{emissive:0xff9a4a,emissiveIntensity:.25}),[0,0,0],C);
 const hc=hucreM();hc.uniforms.uSis.value.set(0x2a2280);hc.uniforms.uF.value.set(13,24);seed(63);{const a=[],b=[];for(let i=0;i<1900;i++){const r=.243*Math.sqrt(i*1.0+2),an=i*2.39996+(rnd()-.5)*.05,x=cos(an)*r+(rnd()-.5)*.09,z=sin(an)*r+(rnd()-.5)*.09,rr=Math.hypot(x,z);if(rr<RB+.2||z>5.2)continue;const kn=rnd()<.3,c=(kn?KON[(rnd()*4)|0]:CUB[clamp(Math.floor(noise(x*.35+9,z*.35+5)*5+rnd()*1.4-.4),0,4)]).clone().multiplyScalar(.85+.3*rnd()),e=.05*(rr-RB);
   (kn?b:a).push({p:V(x,zy(x,z)-.04,z),d:V(-x/rr*Math.min(.3,e),1,-z/rr*Math.min(.3,e)).normalize(),r:.95+.2*rnd(),h:(kn?.72:1.0)*(.85+.3*rnd()),c,f:rnd()*6.28})}tarla(cubukG(.1,12),hc,a,C);tarla(koniG(.125,12),hc,b,C)}
 const huzM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uO:{value:1}},vertexShader:`varying float vY;varying vec3 vN,vE;void main(){vY=position.y;vec4 v=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vE=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float uO;varying float vY;varying vec3 vN,vE;void main(){float f=pow(abs(dot(normalize(vN),normalize(vE))),1.4);gl_FragColor=vec4(vec3(1.,.93,.62),uO*f*mix(.62,.06,vY));}`});
 const huz=new THREE.Mesh(new THREE.CylinderGeometry(1,.14,1,40,1,true).translate(0,.5,0),huzM);huz.frustumCulled=false;C.add(huz);
 const lekT=tex(cv(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,126);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.7,'rgba(255,248,210,.85)');r.addColorStop(.86,'rgba(255,230,150,.35)');r.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=r;g.fillRect(0,0,256,256)}));
 const lek=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:lekT,transparent:true,depthWrite:false,color:0xfff0b8,opacity:.9}));C.add(lek);const isi=glow(0xffe3a0,3,C);

 const hucre=(t,k,ag,cam)=>{sahne(2);gun.position.set(-3,8,5);gun.intensity=1.55;s.environmentIntensity=.45;
  const T=31.1,B2=.84,hv=t<T,u=clamp((t-30.8)/(T-30.8)),x=t-T,ya=t>31.36,acil=ya?1:0,sl=geri(32.38,32.58,t,2.2),om=tepe(32.4,32.62,t)*.5+.5*ss(32.4,32.55,t)*(1-ss(32.86,33.04,t)),bk=ss(31.98,32.12,t)*(1-ss(32.3,32.42,t));
  // ışığın düştüğü yer: önce sol hücreler, arkadan sağa dolanır, sonra boş zemine iner
  const H=yol([[31.3,-2.55,.35],[31.5,-2.6,.1],[31.72,-1.5,-2.6],[31.9,1.9,-2.3],[32.0,1.95,-.9],[32.14,-.05,1.12],[32.4,.05,1.2],[33.05,.1,1.18]],t),hd=V(H[0],.03+zy(H[0],H[1]),H[1]),bosta=1-ss(RB-.35,RB+.25,Math.hypot(hd.x,hd.z)),yon=Math.atan2(hd.x,hd.z),on_=ss(31.28,31.4,t);
  const don=clamp(yon,-1.0,1.0)*on_*(1-bosta);
  poz(t+.6,{agiz:ag,gul:t>32.3?.3:hv?0:1,kas:-.35*sl,kasY:hv?1:.35+.35*(1-bosta)+.5*om,tek:.6*bk+.7*sl,dik:hv?1:.15+.6*Math.exp(-7*x),bak:[clamp(hd.x*.4,-.9,.9)*(1-sl),-.75*bosta*(1-sl)*on_],kafa:[lerp(0,.3,bosta*on_*(1-sl))-.05*sl,don*.45,.17*sl*(.4+.6*om)+.03*sin(t*5)],bac:hv?[-.7+.3*sin(t*30),.5-.3*sin(t*30)]:[0,0],esne:hv?.16:-.26*Math.exp(-9*x)*cos(19*x)+.1*om-.06*tepe(32.3,32.42,t),egil:.1*bosta*on_*(1-sl)},B2);
  q.position.set(-.05,hv?4.4*(1-u*u):0,-.1);q.rotation.y=don*.5;q.rotation.z=hv?.25*sin(u*5)*(1-u):0;
  const el0=.0,w=sin(t*24);
  // sağ el (ekranda sağ): fener; sol el serbest. Omuz silkerken iki avuç yana açılır
  const hy=govdeN(hd),yn=V(hy.x,hy.y-.75,hy.z).normalize();let F=[[.62,.72,.3],[.5+.26*yn.x,.82+.08*yn.y,.62+.12*yn.z]];F=KP([[.9,1.1,.15],[1.05,1.55+.05*w,.25]],F,ss(T-.02,T+.2,t));F=KP(F,[[.74,.74,.25],[1.02,.98+.08*om,.5]],sl);
  let G=KP([[-.9,1.1,.15],[-1.05,1.55-.05*w,.25]],[[-.62,.7,.1],[-.66,.5,.3]],ss(T-.02,T+.2,t));G=KP(G,[[-.74,.74,.25],[-1.06,.98+.08*om,.5]],sl);
  kol(0,...G);elYon(0,eu(-.5*sl,0,1.1*sl));kol(1,...F);
  const hel=V(...F[1]),nis=hy.clone().sub(hel).normalize(),qn=new THREE.Quaternion().setFromUnitVectors(Y,nis);elYon(1,hv||x<.18?eu(0,0,-.4):qn);q.kollar[1].el.scale.setScalar(1.25);q.kollar[0].el.scale.setScalar(1.15);
  fener.visible=true;fener.cam.visible=ya;q.updateMatrixWorld(true);
  const uc=fener.localToWorld(V(0,.42,.03)),vv=hd.clone().sub(uc),dl=vv.length(),acR=lerp(1.0,.62,bosta);
  huz.visible=lek.visible=isi.visible=ya;huz.position.copy(uc);huz.quaternion.setFromUnitVectors(Y,vv.normalize());huz.scale.set(acR,dl,acR);huzM.uniforms.uO.value=.8*(t<31.42?.55+.45*(Math.floor(t*60)%2):1);
  lek.position.copy(hd).add(V(0,.02,0));lek.scale.setScalar(acR*1.12);lek.material.opacity=.75*bosta;lek.visible=ya&&bosta>.02;isi.position.copy(hd).add(V(0,.6,0));isi.scale.setScalar(3.6);isi.material.opacity=.42*(1-bosta);
  const U=hc.uniforms;U.uT.value=t;U.uS.value=.07;U.uB.value=.62;U.uW.value=.07;U.uL.value.copy(hd);U.uR.value=1.75;U.uA.value=acil*(1-bosta);
  toz.forEach((p,i)=>{const a=i/14*6.283,m=eo(0,.5,x);p.visible=x>0&&x<.5;p.position.set(cos(a)*(.4+m*.9),.1+.14*m*(i%3),sin(a)*(.35+m*.8));p.scale.setScalar(.4+.6*m);p.material.color.setHex(0xfff1d8);p.material.opacity=.9*(1-x/.5)});
  const y=ss(30.85,33.05,t);kadra(cam,V(lerp(-.7,.35,y),lerp(5.6,4.9,y),lerp(10.6,9.3,y)),V(0,.55+.05*sonen(x,40,9),-.1),30,.405,0,.01*sin(t*2))};
 return{s,bulundu,kesit,hucre}}
