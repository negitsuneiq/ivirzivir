// Baraj videosu: yakın ve kesit sahneleri (tas, cokme, silindir, serit, kuvvet). 1 birim = 1 m (kuvvet: 10 m)
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,noiseCv,V,std,mesh,puff} from './lib.js';
import {gok,isik} from './ortak.js';
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const K={},bir=(k,f)=>K[k]||(K[k]=f()),C=c=>new THREE.Color(c),W0=new THREE.Vector3(),E0=new THREE.Euler();
// ---------- dokular
const kayaT=()=>bir('kt',()=>{const n=noiseCv(512,9,[96,92,88],[236,228,216],6);return tex(cv(512,512,g=>{g.drawImage(n,0,0);seed(31);for(let i=0;i<1300;i++){g.fillStyle=rnd()>.5?'rgba(40,36,34,.16)':'rgba(255,246,230,.3)';g.beginPath();g.ellipse(rnd()*512,rnd()*512,.6+rnd()*2.4,.6+rnd()*1.6,rnd()*3,0,7);g.fill()}}))});
const betonT=()=>bir('bt',()=>{const n=noiseCv(512,5,[196,194,188],[240,238,232],6);return tex(cv(512,512,g=>{g.drawImage(n,0,0);seed(32);for(let i=0;i<1500;i++){g.fillStyle=rnd()>.6?'rgba(90,86,80,.28)':'rgba(255,255,255,.25)';g.beginPath();g.arc(rnd()*512,rnd()*512,.5+rnd()*1.3,0,7);g.fill()}}))});
// kırık beton kesiti: çakıllı
const cakilT=()=>bir('ct',()=>tex(cv(1024,1024,g=>{g.fillStyle='#b9b4a9';g.fillRect(0,0,1024,1024);seed(33);for(let i=0;i<1500;i++){const x=rnd()*1024,y=rnd()*1024,r=5+rnd()*rnd()*30,l=112+rnd()*95|0;g.fillStyle=`rgb(${l+6},${l},${l-10})`;for(const dx of[-1024,0,1024])for(const dy of[-1024,0,1024]){if(x+dx<-40||x+dx>1064||y+dy<-40||y+dy>1064)continue;g.beginPath();for(let j=0;j<7;j++){const a=j/7*6.283,q=r*(.75+.35*Math.abs(Math.sin(i*3.1+j*2.3)));g[j?'lineTo':'moveTo'](x+dx+Math.cos(a)*q,y+dy+Math.sin(a)*q*.8)}g.fill()}}})));
// ---------- üç eksenli doku: UV gerektirmez. o.dunya: dünya konumu, yoksa nesne konumu; o.derin:[z0,z1] arkaya doğru kararma
function uc(mat,o){const u=mat.userData.u={kM:{value:o.map},kS:{value:o.sc||1},kB:{value:o.bump??1},kD:{value:new THREE.Vector2(...(o.derin||[-1e5,-1e4]))},kP:{value:0},kPc:{value:C(o.parla||0xffb060)},kI:{value:o.islak||null},kIr:{value:new THREE.Vector4(...(o.islakKutu||[0,0,1,1]))},kIy:{value:1e3}};
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kp,kn,kw;').replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 kp=position*length(instanceMatrix[0].xyz)+vec3(float(gl_InstanceID)*.37,float(gl_InstanceID)*.73,0.);kn=normal;kw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 #else
 kw=(modelMatrix*vec4(position,1.)).xyz;kp=${o.dunya===false?'position':'kw'};kn=${o.dunya===false?'normal':'mat3(modelMatrix)*normal'};
 #endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 kp,kn,kw;uniform sampler2D kM;uniform float kS,kB,kP;uniform vec2 kD;uniform vec3 kPc;float kH,kIs;${o.islak?'uniform sampler2D kI;uniform vec4 kIr;uniform float kIy;':''}
 vec3 uc3(vec3 p,vec3 n){vec3 w=pow(abs(normalize(n)),vec3(5.));w/=w.x+w.y+w.z;return texture2D(kM,p.zy).rgb*w.x+texture2D(kM,p.xz).rgb*w.y+texture2D(kM,p.xy).rgb*w.z;}`)
 .replace('#include <map_fragment>',`vec3 kt=uc3(kp*kS,kn);vec3 kt2=uc3(kp*kS*3.7+.3,kn);kH=dot(kt+kt2*.5,vec3(.333));diffuseColor.rgb*=kt*(.62+.5*kt2);diffuseColor.rgb*=mix(.1,1.,smoothstep(kD.x,kD.y,kw.z));kIs=0.;
 ${o.islak?'kIs=texture2D(kI,(kw.xy-kIr.xy)/kIr.zw).r*smoothstep(kIy-.1,kIy+.5,kw.y);diffuseColor.rgb*=mix(1.,.5,kIs);':''}`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor*(1.25-.35*kt.r),.05,1.),.3,kIs*.9);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec2 dh=clamp(vec2(dFdx(kH),dFdy(kH)),-.2,.2)*kB*(1.-.6*kIs);vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-gr);}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=kPc*kP*(.35+.65*kt.r)*(diffuseColor.rgb+.06);')};
 mat.customProgramCacheKey=()=>'uc'+(o.dunya===false)+!!o.islak;return mat}
const kayaMat=(o={})=>uc(std(o.c||0xffffff,.9,0),{map:kayaT(),sc:.5,bump:.09,...o});
const betonMat=(o={})=>uc(std(o.c||0xded9cd,.82,0,o.m||{}),{map:betonT(),sc:.25,bump:.03,...o});
// ---------- köşeli kaya: rastgele düzlemlerle kesilmiş küre, yumuşak pahlı kenarlar, yarıçap ~1
const kayaG=(sd,det)=>bir('kg'+sd+'_'+det,()=>{seed(sd*97+5);const n=[],N=11;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996+sd,r=Math.sqrt(1-y*y);n.push([V(Math.cos(a)*r+(rnd()-.5)*.7,y+(rnd()-.5)*.7,Math.sin(a)*r+(rnd()-.5)*.7).normalize(),.7+rnd()*.3])}
 let g=new THREE.IcosahedronGeometry(1,det);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);const p=g.attributes.position,d=V(0,0,0),S=30;for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();let s=Math.exp(-S*1.22);for(const[m,q]of n){const c=d.dot(m);if(c>.08)s+=Math.exp(-S*q/c)}let r=-Math.log(s)/S;if(det>5)r+=(fbm(d.x*3+d.z*2+sd,d.y*3-d.z*1.7+9,4)-.47)*.1;d.multiplyScalar(r);p.setXYZ(i,d.x,d.y,d.z)}g.computeVertexNormals();return g});
const RENK=[0x86827e,0x958a7e,0x706d6c,0xa89c8a,0x7d766f,0x92908c,0x66605c];
// L: [{p,r,e?:[x,y,z] ölçek}] -> tek nesne; koy(i,p,quat,olcekV)
function kayalar(L,mat,par,o={}){const cs=o.cesit||6,det=o.det??4,ms=[],A=L.map((l,i)=>i);seed(o.sd||77);L.forEach((l,i)=>{l.q=l.q||new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*6.28,rnd()*6.28,rnd()*6.28));l.f=rnd();l.c=C((o.renk||RENK)[rnd()*(o.renk||RENK).length|0]).multiplyScalar(.85+rnd()*.35);l.s=l.s||V(l.r,l.r,l.r)});
 for(let c=0;c<cs;c++){const n=A.filter(i=>i%cs==c).length;const m=new THREE.InstancedMesh(kayaG(c+1,det),mat,Math.max(1,n));m.count=n;m.castShadow=o.golge??true;m.receiveShadow=true;m.frustumCulled=false;par.add(m);ms.push(m)}
 const M=new THREE.Matrix4(),q={L,ms,koy(i,p,r,s){M.compose(p,r,s);ms[i%cs].setMatrixAt(i/cs|0,M)},bitti(){for(const m of ms)m.instanceMatrix.needsUpdate=true}};
 L.forEach((l,i)=>{q.koy(i,l.p,l.q,l.s);ms[i%cs].setColorAt(i/cs|0,l.c)});return q}
// kutuya sıkışık küre dizilimi (çakışma gidermeli)
function paket(x0,x1,y0,y1,z0,z1,a,b,dol,sd,it=90){seed(sd);const L=[],hc=(x1-x0)*(y1-y0)*(z1-z0)*dol;let v=0;while(v<hc){const r=a+(b-a)*Math.pow(rnd(),1.4);v+=4.19*r*r*r;L.push({r,p:V(lerp(x0+r,x1-r,rnd()),lerp(y0+r,y1-r,rnd()),lerp(z0+r,Math.max(z0+r,z1-r),rnd()))})}
 for(let k=0;k<it;k++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j],dx=B.p.x-A.p.x,R=A.r+B.r;if(dx>R||dx<-R)continue;const dy=B.p.y-A.p.y;if(dy>R||dy<-R)continue;const dz=B.p.z-A.p.z,d2=dx*dx+dy*dy+dz*dz;if(d2>=R*R||d2<1e-9)continue;const d=Math.sqrt(d2),f=(R-d)/d*.45;A.p.x-=dx*f;A.p.y-=dy*f;A.p.z-=dz*f;B.p.x+=dx*f;B.p.y+=dy*f;B.p.z+=dz*f}
  for(const l of L){l.p.x=clamp(l.p.x,x0+l.r,x1-l.r);l.p.y=clamp(l.p.y,y0+l.r,y1-l.r);l.p.z=clamp(l.p.z,z0+l.r,Math.max(z0+l.r,z1-l.r))}}
 for(const l of L){const s=l.r*1.13;l.s=V(s*(.95+rnd()*.2),s*(.88+rnd()*.2),s)}return L}
const GN='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float q2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float f2(vec2 p){return q2(p)*.55+q2(p*2.1+5.)*.3+q2(p*4.3+9.)*.15;}';
const SON='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// akan su kordonu (tüp uv.x boyunca)
const akMat=(o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},hz:{value:o.hz||2.2},uz:{value:o.uz||1},am:{value:o.am||.03},g:{value:1}},vertexShader:GN+`uniform float t,hz,uz,am;varying vec2 u;varying vec3 n,e;void main(){u=vec2(uv.x*uz,uv.y);float w=q2(vec2(u.x*2.6-t*hz,uv.y*3.))-.35;vec3 p=position+normal*w*am*2.;vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
 fragmentShader:GN+`uniform float t,hz,g;varying vec2 u;varying vec3 n,e;void main(){vec2 p=vec2(u.x*2.2-t*hz,u.y*8.);float a=f2(p),b=f2(vec2(u.x*4.-t*hz*1.7,u.y*20.));float d0=max(dot(normalize(n),e),0.);vec3 N=normalize(n+vec3(a-.5,b-.5,0.)*1.3);float sp=pow(max(dot(reflect(-normalize(vec3(-.45,.75,.55)),N),e),0.),22.);float st=smoothstep(.42,.75,a*.5+b*.55);vec3 c=mix(vec3(.10,.24,.28),vec3(.62,.78,.8),st)+sp*vec3(1.,.92,.78)*1.6;gl_FragColor=vec4(c,clamp((.2+st*.75+sp)*smoothstep(.05,.6,d0),0.,.95)*g);${SON}}`});
// yatay su yüzü
const yuzMat=(o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:o.dw??false,uniforms:{t:{value:0},sc:{value:o.sc||1},g:{value:o.g||.8},a:{value:C(o.a||0x0b4a5c)},b:{value:C(o.b||0xf0cfa0)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:GN+`uniform float t,sc,g;uniform vec3 a,b;varying vec3 w;float hh(vec2 p){return f2(p+vec2(t*.35,t*.2))+f2(p*1.7-vec2(t*.3,-t*.25))*.6;}void main(){vec2 p=w.xz*sc;float d=.08,h=hh(p);vec3 n=normalize(vec3((h-hh(p+vec2(d,0.)))*1.1,1.*.55,(h-hh(p+vec2(0.,d)))*1.1));vec3 e=normalize(cameraPosition-w);float f=.04+.96*pow(1.-max(dot(n,e),0.),4.);float sp=pow(max(dot(reflect(-normalize(vec3(-.6,.45,-.4)),n),e),0.),60.);vec3 c=mix(a,b,clamp(f*.62,0.,.6))+a*smoothstep(.75,1.1,h)*.9+sp*vec3(1.,.8,.5);gl_FragColor=vec4(c,mix(g,1.,f));${SON}}`});
// kesit su yüzü (düşey ön yüz): derinlikle koyulaşır, ışık huzmesi
const kesSu=(o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},ust:{value:0},dr:{value:o.dr||10},g:{value:o.g||.8},sc:{value:o.sc||1},kr:{value:1}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:GN+`uniform float t,ust,dr,g,sc,kr;varying vec3 w;void main(){float d=ust-w.y;float dl=.02/sc*(sin(w.x*3.*sc+t*1.6)+sin(w.x*5.3*sc-t*2.1));if(d<dl)discard;float k=clamp(d/dr,0.,1.);vec3 c=mix(vec3(.03,.25,.3),vec3(.004,.035,.075),pow(k,.75));float r=f2(vec2((w.x+d*.45)*.9*sc+t*.12,d*.05*sc+t*.05));c+=vec3(.12,.24,.22)*smoothstep(.45,.85,r)*exp(-k*2.6)*.7;float l=1.-smoothstep(0.,.09/sc,d-dl);c=mix(c,vec3(.85,.96,.95),l*.85);gl_FragColor=vec4(c*kr,mix(g,1.,max(l,k*.5)));${SON}}`});
// kuru tepeler
function tepeler(s,o={}){const R=o.R||400,g=new THREE.PlaneGeometry(R*2,R*2,110,110);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z),k=ss(R*(o.ic||.2),R*.75,o.f?o.f(x,z)*R:d),q=fbm(x/R*7+3,z/R*7+8,5);if(o.on!=null)p.setZ(i,Math.min(z,o.on));p.setY(i,(o.y||0)+k*R*(o.h||.3)*(q*1.7-.28)+(q-.5)*R*.01);}g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const q=noise(p.getX(i)/R*40,p.getZ(i)/R*40),e=1-n.getY(i);const a=C(0xbf9a5e).lerp(C(0x9a7f55),q).lerp(C(0x7b6654),ss(.12,.4,e));c.push(a.r,a.g,a.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=mesh(g,uc(std(0xffffff,1,0,{vertexColors:true}),{map:kayaT(),sc:7/R,bump:.6}),[0,0,0],s);m.castShadow=false;return m}
// çalışan insanlar (örneklemeli): L=[[x,y,z,yon]]
function isciler(n,par){const c=(g,h)=>{const q=g.index?g.toNonIndexed():g,a=[];const k=C(h);for(let i=0;i<q.attributes.position.count;i++)a.push(k.r,k.g,k.b);q.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return q},T=(g,x,y,z)=>(g.translate(x,y,z),g);const g=mergeGeometries([c(T(new THREE.CapsuleGeometry(.09,.62,3,8),-.1,.42,0),0x2f3a4c),c(T(new THREE.CapsuleGeometry(.09,.62,3,8),.1,.42,0),0x2f3a4c),c(T(new THREE.CapsuleGeometry(.2,.4,4,10),0,1.12,0),0xf06a1c),c(T(new THREE.CapsuleGeometry(.065,.45,3,8),-.27,1.1,.06),0xf06a1c),c(T(new THREE.CapsuleGeometry(.065,.45,3,8),.27,1.1,.06),0xf06a1c),c(T(new THREE.SphereGeometry(.12,12,10),0,1.6,0),0xb98a63),c(T(new THREE.SphereGeometry(.15,12,8,0,7,0,1.6),0,1.63,0),0xf4f1e8)]);const m=new THREE.InstancedMesh(g,std(0xffffff,.85,0,{vertexColors:true}),n);m.castShadow=true;m.frustumCulled=false;par.add(m);const M=new THREE.Matrix4(),Q=new THREE.Quaternion();m.koy=(i,x,y,z,a,s=1)=>{M.compose(V(x,y,z),Q.setFromEuler(E0.set(0,a,0)),V(s,s,s));m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true};return m}
const el=(cam,a,b,fov)=>{cam.up.set(0,1,0);cam.position.copy(a);cam.fov=fov;cam.lookAt(b)};
const salla=(t,s=1)=>V(Math.sin(t*.7)*.05*s,Math.sin(t*.9+1)*.035*s,0);

// ================= satır 1: taşların arasından geçen su
export function tas(env){const s=new THREE.Scene(),I=isik(s,env,9,V(-7,11,9));s.background=C(0x0b0908);s.fog=new THREE.Fog(0x1a130d,14,30);I.gunes.intensity=4.2;I.hemi.intensity=.55;s.environmentIntensity=.35;
 const X=3.4,L=paket(-X,X,0,10.5,-2.6,.55,.27,.66,.66,11,110);
 // su yolları: ön sıradaki taşların yüzünden süzülür, aralara girip çıkar
 const yol=[],bas=[-1.55,-.95,-.3,.35,.95,1.6,-1.2,.05,1.25,.65,-.6];bas.forEach((x,i)=>{seed(200+i);const p=V(x,10.2,.1),P=[];for(let k=0;k<900&&p.y>.12;k++){p.y-=.028;p.z+=(.12+.3*Math.sin(p.y*1.7+i*2)-p.z)*.02;p.x+=(x*.9-p.x)*.004;for(let j=0;j<3;j++)for(const l of L){const d=W0.subVectors(p,l.p),R=l.r*1.06+.03;const m=d.length();if(m<R)p.addScaledVector(d,(R-m)/m*.7)}if(k%7==0)P.push(p.clone())}yol.push(P)});
 const isl=tex(cv(512,1024,g=>{g.fillStyle='#000';g.fillRect(0,0,512,1024);g.lineCap=g.lineJoin='round';for(const[w,a]of[[62,.16],[40,.25],[20,.4]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w;for(const P of yol){g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo']((p.x+X)/(2*X)*512,1024-p.y/11*1024));g.stroke()}}g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,1024-.55/11*1024,512,60)}),false);
 const mt=kayaMat({derin:[-1.1,.25],islak:isl,islakKutu:[-X,0,2*X,11],sc:.42,bump:.12});kayalar(L,mt,s,{det:9,sd:5});
 // havuz çevresi: önde dağınık taşlar
 seed(61);const O=[];for(const[x,z,r]of[[-1.75,1.1,.42],[1.7,1.3,.5],[-1.15,2.0,.26],[1.2,2.5,.3],[-2.1,2.4,.5],[2.3,2.6,.55],[-.2,3.3,.22],[.75,1.15,.2],[-1.6,3.4,.4],[1.7,3.7,.42]])O.push({r,p:V(x,.08,z)});kayalar(O,mt,s,{det:9,sd:9});
 const zm=mesh(new THREE.PlaneGeometry(16,14),kayaMat({c:0x6b6256,sc:.5,bump:.2}),[0,-.35,3],s);zm.rotation.x=-Math.PI/2;mesh(new THREE.PlaneGeometry(20,24),std(0x0a0807,1),[0,8,-2.7],s);
 const am=akMat({hz:2.6,uz:9,am:.032}),tp=[];yol.forEach((P,i)=>{const e=P[P.length-1];P.push(V(e.x,.02,e.z+.05));const c=new THREE.CatmullRomCurve3(P);for(let j=0;j<3;j++){const Q=j?new THREE.CatmullRomCurve3(P.map((p,k)=>V(p.x+Math.sin(k*(.35+j*.2)+i*2+j*3)*.075,p.y,p.z+.02))):c;const m=new THREE.Mesh(new THREE.TubeGeometry(Q,260,j?.024+.008*(i%2):.045+.016*(i%3),9,false),am);m.frustumCulled=false;m.renderOrder=3;s.add(m);tp.push([m,i])}});
 const hv=yuzMat({sc:1.6,g:.62,a:0x14606c,b:0xd9e6dc}),hz=new THREE.Mesh(new THREE.PlaneGeometry(16,12),hv);hz.rotation.x=-Math.PI/2;hz.position.set(0,.17,5.2);hz.renderOrder=2;s.add(hz);const hz2=hz;hz2.position.z=4.2;
 // köpük ve damlalar
 const kp=[];yol.forEach((P,i)=>{const e=P[P.length-1];for(let j=0;j<3;j++){const q=puff(0xe6f6f8,.3,s);q.renderOrder=4;kp.push([q,e.x,e.z,i,j])}});
 const dN=130,dm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:0xd9f6fa,roughness:.08,emissive:0x3f8a96,emissiveIntensity:.5}),dN);dm.frustumCulled=false;s.add(dm);seed(88);const dl=[...Array(dN)].map((_,i)=>[i%yol.length,rnd(),rnd()*6.28,.4+rnd()*.9,rnd()]);const M=new THREE.Matrix4(),Q0=new THREE.Quaternion();
 const mv=new THREE.PointLight(0x7fe0ee,5,5,1.6);s.add(mv);
 const upd=(t,k,cam)=>{k=clamp(k);const f=ss(-.15,.8,k),on=lerp(8.6,-.6,Math.pow(f,.9));mt.userData.u.kIy.value=on;am.uniforms.t.value=t;hv.uniforms.t.value=t*1.6;
  tp.forEach(([m,i])=>{const y=on+Math.sin(i*2.4)*.45,n=m.geometry.index.count;const u=clamp((10.2-y)/10.2);m.geometry.setDrawRange(0,Math.floor(u*260)*54);});
  const var_=ss(.5,-.3,on);kp.forEach(([q,x,z,i,j])=>{const a=(t*1.5+j/3+i*.37)%1;q.position.set(x+Math.sin(i*5+j*2)*.12*a,.22+.05*a,z+.12+a*.35);q.scale.setScalar(.22+a*.5);q.material.opacity=var_*(1-a)*.8});
  dl.forEach(([i,a,b,h,r],j)=>{const P=yol[i],e=P[P.length-1],u=(t*1.7+a)%1,z=var_>.05?(.008+.012*r)*(1-u*.4):0;M.compose(V(e.x+Math.cos(b)*u*.45,.18+h*1.5*u*(1-u),e.z+.12+Math.abs(Math.sin(b))*u*.5),Q0,V(z,z*1.3,z));dm.setMatrixAt(j,M)});dm.instanceMatrix.needsUpdate=true;
  const y=lerp(6.6,1.35,ss(0,.95,k));mv.position.set(0,Math.max(.8,on+.3),1.6);const a=V(lerp(.9,-.45,k),y+lerp(.6,1.15,k),lerp(7.2,7.9,k)).add(salla(t,.8));el(cam,a,V(0,y-.55,0),42)};
 return{s,upd,nokta:a=>({tas:V(.5,4,.6),su:V(0,.6,.8)}[a]||V(0,1,0))}}

// ================= satır 4: taş oturur, altı boşalan plaka çatlar
export function cokme(env){const s=new THREE.Scene(),I=isik(s,env,11,V(-5,11,10));gok(s,{ust:0x3f78ad,alt:0xf3cf9c});s.fog=new THREE.Fog(0x2a4a55,30,120);I.gunes.intensity=3.6;const A=.5,G=new THREE.Group();G.rotation.z=A;s.add(G);const T=.62,HX=2.9;
 const L=paket(-8,8,-9.5,-T-.02,-2.4,.12,.26,.6,.64,21,80),mt=kayaMat({derin:[-1.5,.05],sc:.42,bump:.12}),R=kayalar(L,mt,G,{det:7,sd:15});mesh(new THREE.PlaneGeometry(30,16),std(0x0a0807,1),[0,-8.6,-2.5],G);
 // plaka: 4 parça, birleşim çizgileri pürüzlü
 const cat=(x0,sd,e)=>{seed(sd);const P=[];for(let i=0;i<=9;i++)P.push([x0+(i%9?(rnd()-.5)*.24:0)+e*(i/9-.5),-T*i/9]);return P},c0=cat(-HX,3,.12),c1=cat(.05,7,.3),c2=cat(HX,5,-.12);
 const bm=betonMat({c:0xd8d3c6,sc:.3}),ck=std(0xffffff,.92,0,{map:cakilT(),bumpMap:cakilT(),bumpScale:1.5});ck.map.repeat.set(.42,.42);
 const par=(a,b,p)=>{const S=new THREE.Shape();const l=a||[[-12,0],[-12,-T]],r=b||[[12,0],[12,-T]];l.forEach(([x,y],i)=>S[i?'lineTo':'moveTo'](x-p,y));[...r].reverse().forEach(([x,y])=>S.lineTo(x-p,y));const e=new THREE.ExtrudeGeometry(S,{depth:7,bevelEnabled:false});e.translate(0,0,-6.85);const u=e.attributes.uv,q=e.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)+p,q.getY(i));const m=mesh(e,[ck,bm],[p,0,0],G);return m};
 const p0=par(null,c0,0),p1=par(c0,c1,-HX),p2=par(c1,c2,HX),p3=par(c2,null,0);
 // donatı çubukları: orta çatlakta açığa çıkar
 const dm=std(0x6e3f28,.6,.7),dn=[];for(let i=0;i<4;i++){const d=mesh(new THREE.CylinderGeometry(.022,.022,.7,8),dm,[0,-T*.55,-.25-i*.5],G);d.rotation.z=Math.PI/2;dn.push(d)}
 // kılcal çatlaklar: ön yüzde ince koyu şeritler
 const kl=[];const kil=(x,y,ax,ay,n,w,sd,pr)=>{seed(sd);const P=[],ix=[];let px=x,py=y;for(let i=0;i<=n;i++){const q=w*(1-i/n*.85);P.push(px-q*ay,py+q*ax,.158,px+q*ay,py-q*ax,.158);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);px+=ax*.07+(rnd()-.5)*.06;py+=ay*.07+(rnd()-.5)*.05;py=clamp(py,-T+.01,-.01)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x17120e,side:THREE.DoubleSide}));m.position.x=-pr.position.x;pr.add(m);kl.push([m,n])};
 kil(-.1,-.32,-.94,.33,13,.02,1,p1);kil(-.05,-.45,-.97,-.1,16,.017,2,p1);kil(.2,-.2,.95,.2,12,.02,3,p2);kil(.12,-.4,.96,-.12,17,.018,4,p2);kil(-HX+.8,-.02,.35,-.93,7,.012,5,p1);kil(HX-.8,-.02,-.3,-.95,7,.012,6,p2);kil(-1.6,-T+.01,.25,.96,6,.01,7,p1);kil(1.5,-T+.01,-.3,.95,6,.01,8,p2);
 // üstteki göl: kesit yüzü + yüzey
 const sm=kesSu({dr:9,g:.86}),sg=new THREE.Mesh(new THREE.BufferGeometry(),sm);sg.frustumCulled=false;sg.position.z=.12;sg.renderOrder=2;G.add(sg);const UST=5.1;sm.uniforms.ust.value=UST;const ym=yuzMat({sc:1.2,g:.9}),yu=new THREE.Mesh(new THREE.PlaneGeometry(40,60),ym);yu.rotation.x=-Math.PI/2;yu.position.set(-12,UST,-30);yu.renderOrder=1;s.add(yu);
 const ic=new THREE.Mesh(new THREE.PlaneGeometry(28,16),new THREE.MeshBasicMaterial({color:0x07303c,fog:false}));ic.position.set(0,8,-6.8);G.add(ic);
 // sızan su
 const am=akMat({hz:3,uz:3,am:.05}),sz=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.BufferGeometry(),am);m.frustumCulled=false;m.renderOrder=3;s.add(m);sz.push(m)}
 const pr=[];seed(44);for(let i=0;i<26;i++){const m=mesh(kayaG(1+i%5,4),bm,[0,0,0],s);pr.push([m,rnd(),rnd(),rnd(),rnd()])}
 const tz=[];for(let i=0;i<9;i++)tz.push(puff(0xb9a78e,1,s));const w=V(0,0,0),AS=V(-Math.sin(A),-Math.cos(A),0),q=new THREE.Quaternion(),qq=new THREE.Quaternion();
 const yer=(x,y)=>Math.exp(-Math.pow(x/2.05,4))*ss(-6.5,-.4,y);
 const upd=(t,kO,kC,k,cam)=>{kO=clamp(kO);kC=clamp(kC);sm.uniforms.t.value=ym.uniforms.t.value=am.uniforms.t.value=t;
  L.forEach((l,i)=>{const g=yer(l.p.x,l.p.y),kk=ss(l.f*.3,.7+l.f*.3,kO),d=g*1.15*kk;w.copy(l.p).addScaledVector(AS,d);const tt=Math.sin(kk*Math.PI)*g*Math.sin(t*34+i)*.012;w.x+=tt+Math.sin(i*7)*.1*g*kk;q.setFromEuler(E0.set(Math.sin(i*3)*.5*g*kk,Math.sin(i*5)*.4*g*kk,Math.sin(i*11)*.6*g*kk));qq.copy(q).multiply(l.q);R.koy(i,w,qq,l.s)});R.bitti();
  const c=eo(.25,1,kC),a=.15*c;p1.rotation.z=-a;p2.rotation.z=a;p1.position.x=-HX-.14*c;p2.position.x=HX+.14*c;const tr=kC>0&&kC<1?Math.sin(t*70)*.006*(1-kC):0;p1.position.y=tr;p2.position.y=-tr;
  dn.forEach(d=>{d.visible=c>.02;d.position.y=-T*.5-HX*Math.sin(a)});kl.forEach(([m,n],i)=>{m.geometry.setDrawRange(0,Math.floor(n*ss(i*.05,.35+i*.07,kC))*6)});
  // çatlağın dünya konumu ve oyuk tabanı
  const sk=HX*Math.sin(a),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-14,0,0,-HX,0,0,0,-sk,0,HX,0,0,14,0,0,14,16,0,HX,16,0,0,16,0,-HX,16,0,-14,16,0],3));bg.setIndex([0,1,8,0,8,9,1,2,7,1,7,8,2,3,6,2,6,7,3,4,5,3,5,6]);sg.geometry.dispose();sg.geometry=bg;const ca=G.localToWorld(V(.05,-T-HX*Math.sin(a),0)),su=ss(.45,1,kC);sz.forEach((m,i)=>{m.visible=su>.02;if(!m.visible)return;const x=ca.x+(i-1.5)*.09,z=-.1-i*.28,h=(.95+.12*i)*clamp(su*1.6)+.05;m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x+.12,ca.y+.55,z),V(x+.03,ca.y+.1,z),V(x-.02,ca.y-h*.5,z+.04),V(x-.08,ca.y-h,z+.08)]),24,(.05+.02*(i%2))*(.4+.6*su),8,false)});
  pr.forEach(([m,a,b,c2,d])=>{const u=clamp((kC-.28-a*.25)/.4);m.visible=u>0;const x=ca.x+(b-.5)*.7,h=1.05+c2*.25,y=ca.y+.1-Math.min(h,u*u*3.2);m.position.set(x+(b-.5)*u*.7,y,.05-d*1.1);m.scale.setScalar(.03+.075*c2*c2);m.rotation.set(u*7*a,u*5,b*6)});
  tz.forEach((p,i)=>{const a=i%2?ss(.1,.5,kO)*(1-ss(.6,1.1,kO)):ss(.25,.4,kC)*(1-ss(.6,1.05,kC));const o=G.localToWorld(V((i-4)*.5,-T-.55-(i%3)*.15,.35));p.position.copy(o);p.position.y-=.1*Math.sin(i+t);p.scale.setScalar(1.1+(i%3)*.4+(i%2?kO:kC)*.7);p.material.opacity=a*.34});
  const kk=clamp(k),v=ss(0,1,kk);el(cam,V(lerp(-1.5,.7,v),lerp(1.7,.55,v),lerp(12.2,8.7,v)).add(salla(t)).add(V(0,Math.sin(t*60)*.03*(kC>.2&&kC<.5?1:0),0)),V(-.1,lerp(-1.15,-1.45,v),0),44)};
 return{s,upd,nokta:a=>G.localToWorld({plaka:V(-1.6,-.3,.2),bosluk:V(0,-1.35,.2),catlak:V(0,-.4,.2),tas:V(0,-3.2,.2),su:V(-1,2.5,.2)}[a]||V(0,0,0))}}

// ================= satır 5: taş tabakası ve titreşimli silindir
function silindirAraci(){const q=new THREE.Group(),b=new THREE.MeshPhysicalMaterial({color:0xd9541e,roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),k=std(0x24272b,.6,.3),ce=uc(std(0xc4c8ca,.33,.8),{map:betonT(),sc:.5,bump:.004,dunya:false}),cm=new THREE.MeshPhysicalMaterial({color:0x223640,roughness:.08,metalness:.2,transparent:true,opacity:.62}),ls=std(0x1c1c1d,.92);
 const kt=(w,h,d,m,x,y,z,r=.05)=>mesh(new RoundedBoxGeometry(w,h,d,3,r),m,[x,y,z],q);
 const D=q.tambur=new THREE.Group();D.position.set(0,.78,0);q.add(D);const sl=mesh(new THREE.CylinderGeometry(.78,.78,2.1,56),ce,null,D);sl.rotation.x=Math.PI/2;for(const z of[1.052,-1.052]){const f=mesh(new THREE.TorusGeometry(.72,.045,10,48),ce,[0,0,z],D);const d=mesh(new THREE.CylinderGeometry(.36,.42,.06,28),k,[0,0,z*.99],D);d.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i/8*6.283;mesh(new THREE.CylinderGeometry(.035,.035,.05,8),ce,[Math.cos(a)*.27,Math.sin(a)*.27,z*1.025],D).rotation.x=Math.PI/2}for(let i=0;i<5;i++){const a=i/5*6.283;const r=mesh(new THREE.BoxGeometry(.3,.07,.03),k,[Math.cos(a)*.56,Math.sin(a)*.56,z*.985],D);r.rotation.z=a}}
 for(const z of[1.2,-1.2]){kt(1.95,.24,.13,b,-.12,.8,z,.05);const g=mesh(new THREE.CylinderGeometry(.17,.17,.16,20),k,[0,.78,z],q);g.rotation.x=Math.PI/2}kt(.2,.34,2.53,b,.93,.8,0,.06);kt(.24,.42,2.53,b,-1.08,.8,0,.06);kt(.8,.35,.6,k,-1.5,.78,0);
 kt(1.0,1.0,1.7,k,-2.25,1.0,0,.08);kt(2.0,.95,1.55,b,-3.7,1.45,0,.16);kt(.5,.6,1.5,k,-4.6,1.05,0,.1);for(let i=0;i<6;i++)for(const z of[.785,-.785])kt(.9,.04,.02,k,-3.95,1.2+i*.1,z,.008);
 // kabin
 kt(1.5,.12,1.6,k,-2.2,1.55,0,.04);kt(1.42,.5,1.5,b,-2.2,1.82,0,.06);const cam=kt(1.36,.98,1.44,cm,-2.2,2.52,0,.04);cam.castShadow=false;for(const x of[-1.55,-2.86])for(const z of[.72,-.72])kt(.08,1.1,.08,k,x,2.55,z,.02);kt(1.72,.12,1.72,b,-2.2,3.1,0,.05);const tl=mesh(new THREE.CylinderGeometry(.07,.08,.14,14),new THREE.MeshStandardMaterial({color:0xffa020,emissive:0xff8800,emissiveIntensity:1.5}),[-2.5,3.23,.5],q);q.tepe=tl;
 const op=std(0x2d3a4a,.9);mesh(new THREE.CapsuleGeometry(.2,.42,4,12),op,[-2.35,2.25,0],q);mesh(new THREE.SphereGeometry(.13,16,12),std(0xb98a63,.8),[-2.33,2.68,0],q);mesh(new THREE.SphereGeometry(.155,16,8,0,7,0,1.6),std(0xf4f1e8,.6),[-2.33,2.72,0],q);
 for(const z of[.4,-.4]){const f=mesh(new THREE.CylinderGeometry(.09,.09,.06,16),new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:0xffe2a0,emissiveIntensity:1.2}),[-1.44,1.85,z*1.4],q);f.rotation.z=Math.PI/2}mesh(new THREE.CylinderGeometry(.05,.05,.7,12),k,[-3.2,2.2,-.45],q);
 q.tek=[];for(const z of[.86,-.86]){const w=new THREE.Group();w.position.set(-3.65,.76,z);q.add(w);const l=mesh(new THREE.TorusGeometry(.52,.25,14,36),ls,null,w);l.scale.z=1.05;const g=mesh(new THREE.CylinderGeometry(.34,.34,.3,24),ce,null,w);g.rotation.x=Math.PI/2;for(let i=0;i<22;i++){const a=i/22*6.283,d=mesh(new THREE.BoxGeometry(.1,.07,.46),ls,[Math.cos(a)*.755,Math.sin(a)*.755,0],w);d.rotation.set(0,0,a+Math.PI/2);d.rotateY(i%2?.4:-.4)}q.tek.push(w)}return q}
export function silindir(env){const s=new THREE.Scene(),I=isik(s,env,11,V(-9,10,8));const sk=gok(s,{gunes:V(-.7,.2,-.75)});s.fog=new THREE.Fog(0xd9bd98,40,330);tepeler(s,{R:300,ic:.2,h:.2,y:-13});
 const ON=1.62,H0=.74,H1=.42,XA=-15,XB=15;// tabaka: gevşek H0, ezilmiş H1
 // alttaki sıkışmış tabakalar (ön kesit yüzü)
 const kt=.95,AL=[];seed(51);for(let j=0;j<8;j++){const y=-kt*(j+.5)-.02;for(let x=-10;x<8;){const r=.15+rnd()*.13;x+=r*1.6;for(const o of[-.27,0,.27])AL.push({p:V(x+rnd()*.1,y+o+(rnd()-.5)*.05,ON-.2-rnd()*.12),r,s:V(r*1.2,r*.62,r),j})}}
 const TON=[0x8d8073,0x6d6660,0x97866f,0x787068],md=kayaMat({sc:.6,bump:.08});const kq=kayalar(AL,md,s,{det:4,sd:8});AL.forEach((l,i)=>kq.ms[i%6].setColorAt(i/6|0,C(TON[l.j%4]).multiplyScalar(.8+l.f*.4)));
 const gm=kayaMat({c:0xa8977d,sc:.35,bump:.2});for(let j=0;j<8;j++){mesh(new THREE.BoxGeometry(40,kt-.07,30),kayaMat({c:TON[j%4],sc:.5,bump:.2}),[0,-kt*(j+.5)-.035,ON-.24-15],s);mesh(new THREE.BoxGeometry(40,.07,30),gm,[0,-kt*j-.035,ON-.1-15],s)}
 // arkadaki (önceki geçişte ezilmiş) yüzey
 const sm=betonMat({c:0x9d8c74,sc:.35});sm.userData.u.kM.value=kayaT();sm.userData.u.kB.value=.25;const ar=mesh(new THREE.BoxGeometry(40,H1-.03,28),sm,[0,(H1-.03)/2,-1.25-14],s),ez=mesh(new THREE.BoxGeometry(1,H1-.05,ON+1.25-.12),sm,[0,(H1-.05)/2,(ON-1.25-.12)/2],s);
 seed(52);const AR=[];for(let i=0;i<520;i++){const r=.1+rnd()*.17;AR.push({r,p:V(-14+rnd()*26,H1-.05,-1.5-Math.pow(rnd(),1.4)*14),s:V(r*1.2,r*.42,r*1.1),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,rnd()*6,0))})}kayalar(AR,md,s,{det:3,sd:9});
 // işlenen şerit
 const L=paket(-8.5,8.5,0,H0+.12,-1.3,ON,.13,.27,.62,53,60),R=kayalar(L,md,s,{det:4,sd:10}),dz=new THREE.Quaternion();L.forEach(l=>{l.fq=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,l.f*6.28,0));l.ust=l.p.y>H0*.5});
 const ar_=silindirAraci();s.add(ar_);const tz=[];for(let i=0;i<16;i++)tz.push(puff(0xd8bd95,1,s));const w=V(0,0,0),q=new THREE.Quaternion(),S=V(1,1,1);
 // uzakta yükselen dolgu ve başka tabakalar
 for(let i=0;i<5;i++){const m=mesh(new THREE.BoxGeometry(70-i*5,1.1,16),kayaMat({c:TON[i%4],sc:.12,bump:.5}),[-26-i*3,.5+i*1.1,-30-i*2.2],s);m.castShadow=false}
 const upd=(t,k,cam)=>{k=clamp(k);const x=lerp(-2.9,3.0,ss(.02,1.12,k)*.55+k*.45),yF=lerp(-3.5,11,ss(-.12,.42,k)),tt=Math.sin(t*95)*.014;ar_.position.set(x,H1-.02+tt,0);ar_.tambur.rotation.z=-x/.78;for(const z of ar_.tek)z.rotation.z=-x/.76;ar_.tepe.material.emissiveIntensity=.6+2.2*Math.pow(Math.max(0,Math.sin(t*7)),4);
  const xe=x-.05;ez.scale.x=xe-XA;ez.position.x=(xe+XA)/2;
  L.forEach((l,i)=>{const e=ss(.62,-.12,l.p.x-x+(l.f-.5)*.1),d=clamp((yF-l.p.x)/3.2-l.f*.35),h=(1-d)*(1-d)*4.2;const r=l.r;S.set(l.s.x*lerp(1,1.16,e),l.s.y*lerp(1,.5,e),l.s.z*lerp(1,1.1,e));const yb=l.ust?H1-S.y*.86:Math.min(l.p.y*.5,H1-S.y);w.set(l.p.x-(1-d)*1.1,lerp(l.p.y,yb,e)+h+(e>0&&e<1?tt*2:0),l.p.z);q.copy(l.q).slerp(l.fq,e);if(d<1){q.multiply(dz.setFromEuler(E0.set((1-d)*3*l.f,0,(1-d)*4)))}if(d<=0)S.setScalar(0);R.koy(i,w,q,S)});R.bitti();
  tz.forEach((p,i)=>{const u=(t*.55+i/16*3)%1;if(i<9){p.position.set(x+.75-u*1.6+Math.sin(i*4)*.3,.55+u*.75,-1+((i*.37)%1)*2.7);p.scale.setScalar(.7+u*1.9);p.material.opacity=.3*(1-u)*Math.min(1,u*5)}else{const a=ss(0,.08,k)*(1-ss(.4,.55,k));p.position.set(clamp(yF-2.5-(i-9)*.8,-3,6),.7+u*.9,-.8+(i%3)*1);p.scale.setScalar(1.3+u*2);p.material.opacity=.32*a*(1-u)*Math.min(1,u*5)}});
  const v=ss(0,1,k);el(cam,V(lerp(8.9,10.6,v),lerp(3.4,2.9,v),lerp(8.4,6.9,v)).add(salla(t,1.4)).add(V(0,tt*.7,0)),V(lerp(-1.3,.95,v),lerp(.45,.5,v),0),44)};
 return{s,upd,nokta:a=>({silindir:ar_.position.clone().add(V(-1,3.2,0)),tabaka:V(1.5,-1.2,ON),gevsek:ar_.position.clone().add(V(2.4,.5,1)),ezilmis:ar_.position.clone().add(V(-3,.1,1.4))}[a]||V(0,0,0))}}

// ================= satır 6: şerit şerit beton + derz contası
export function serit(env){const s=new THREE.Scene();const D=new THREE.Group(),J=new THREE.Group();s.add(D,J);const I=isik(s,env,75,V(-9,11,8));I.gunes.shadow.bias=-.0006;const sk=gok(s,{gunes:V(-.75,.22,-.65)});s.fog=new THREE.Fog(0xd9bd98,160,900);
 // ---- D: yüz. Yerel: x boyunca kret, y eğim yukarı, z yüzeye dik
 const A=.62,LL=150,W=15,F=new THREE.Group();F.rotation.x=A-Math.PI/2;D.add(F);const TB=1.1;const tp=tepeler(D,{R:700,ic:.2,h:.32,y:-3});tp.position.z=80;
 const fl=kayaMat({c:0xa08d74,sc:.09,bump:1.4,dunya:false});mesh(new THREE.BoxGeometry(420,LL+6,12),fl,[0,LL/2,-6],F);seed(71);const KL=[];for(let i=0;i<2600;i++){const r=.35+rnd()*.75;KL.push({r,p:V((rnd()-.5)*230,rnd()*LL,-.1),s:V(r,r,r*.6)})}kayalar(KL,kayaMat({sc:.3,bump:.3}),F,{det:2,sd:12});
 const tv=V(0,LL,0).applyEuler(F.rotation),kr=new THREE.Group();kr.position.copy(tv);D.add(kr);mesh(new THREE.BoxGeometry(420,5,14),kayaMat({c:0x9a8a74,sc:.1,bump:1}),[0,-2.3,-7.5],kr);mesh(new THREE.BoxGeometry(420,.3,11),std(0x5b5650,.95),[0,.35,-7.5],kr);
 const bz=[],YR=[];const kb=std(0x3a4148,.5,.6),tu=std(0xd9541e,.5,.2),pl=std(0x7d8389,.55,.6);
 for(let i=-6;i<=6;i++){const g=new THREE.Group();g.position.x=i*W;F.add(g);const bm=betonMat({c:0xcfccc4,sc:.045,dunya:false}),m=mesh(new THREE.BoxGeometry(W-.42,1,TB),bm,[0,0,TB/2],g);
  const yt=tex(cv(8,128,c=>{const r=c.createLinearGradient(0,0,0,128);r.addColorStop(0,'rgba(74,74,70,.85)');r.addColorStop(1,'rgba(74,74,70,0)');c.fillStyle=r;c.fillRect(0,0,8,128)}));const y=new THREE.Mesh(new THREE.PlaneGeometry(W-.42,22),new THREE.MeshStandardMaterial({map:yt,transparent:true,roughness:.35,depthWrite:false}));y.position.z=TB+.06;y.receiveShadow=true;g.add(y);
  const f=new THREE.Group();g.add(f);// kayar kalıp
  mesh(new THREE.BoxGeometry(W+.4,2.4,.5),pl,[0,1.2,TB+.32],f);for(const yy of[.3,2.1]){mesh(new THREE.BoxGeometry(W+.6,.22,.22),tu,[0,yy,TB+2.2],f);for(let j=0;j<=8;j++)mesh(new THREE.BoxGeometry(.16,.16,1.7),tu,[(j/8-.5)*W,yy,TB+1.35],f);for(let j=0;j<8;j++){const d=mesh(new THREE.BoxGeometry(.13,.13,2.45),tu,[((j+.5)/8-.5)*W,yy,TB+1.35],f);d.rotation.y=j%2?.83:-.83}}mesh(new THREE.BoxGeometry(W,2.2,.12),kb,[0,1.2,TB+2.35],f);
  mesh(new THREE.BoxGeometry(W-1,1.6,.14),kb,[0,-4.2,TB+.75],f);for(const x of[-1,1])mesh(new THREE.BoxGeometry(.14,5,.14),kb,[x*W*.42,-2.2,TB+.8],f);
  const hl=[];for(const x of[-1,1]){const h=mesh(new THREE.BoxGeometry(.16,1,.16),kb,[x*W*.36,0,TB+1.2],g);hl.push(h)}
  const ol=mesh(new THREE.CylinderGeometry(.55,.55,1,10,1,true,Math.PI*.5,Math.PI),std(0xb8bdc0,.4,.7,{side:THREE.DoubleSide}),[0,0,.95],g);ol.rotation.y=Math.PI/2;
  const vn=new THREE.Group();vn.position.set(i*W,.5,-4.5);kr.add(vn);mesh(new RoundedBoxGeometry(6,2.6,3,2,.2),i%2?tu:std(0xe8e2d4,.6),[-1.5,1.5,0],vn);const ta=mesh(new THREE.CylinderGeometry(1.1,1.1,3.4,20),kb,[3.6,1.4,0],vn);ta.rotation.z=Math.PI/2;
  bz.push({i,g,m,y,f,hl,ol,vn})}
 const is=isciler(13*4,F);const is2=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2-A,0,0));const iM=new THREE.Matrix4(),iQ=new THREE.Quaternion();
 const fy=(i,k)=>{const tek=Math.abs(i)%2;const a=tek?.4+.05*((i+7)%3):-.16+.055*((i*5+30)%4);return clamp((k-a)/.62)*(LL-1)};
 // ---- J: derz kesiti (ayrı köşe, y=0 plaka üstü, 1 birim ~ 10 cm)
 const jT=3.8,jc=std(0xffffff,.92,0,{map:cakilT(),bumpMap:cakilT(),bumpScale:1.2}),jb=betonMat({c:0xe4dfd3,sc:.16,dunya:false});const jg=()=>{const S=new THREE.Shape();S.moveTo(0,-.18);S.lineTo(.18,0);S.lineTo(14,0);S.lineTo(14,-jT);S.lineTo(0,-jT);const e=new THREE.ExtrudeGeometry(S,{depth:16,bevelEnabled:false});e.translate(0,0,-16);const u=e.attributes.uv,p=e.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.16,p.getY(i)*.16);return e};
 const sg=mesh(jg(),[jc,jb],[0,0,0],J),so=mesh(jg(),[jc,jb],[0,0,0],J);so.scale.x=-1;jc.side=jb.side=THREE.DoubleSide;
 const JL=paket(-7,7,-10,-jT-.12,-3,-.05,.35,.8,.62,81,70);kayalar(JL,kayaMat({derin:[-2.2,-.3],sc:.35,bump:.14}),J,{det:7,sd:22});mesh(new THREE.PlaneGeometry(30,14),std(0x0a0807,1),[0,-10.5,-3.1],J);
 const lm=new THREE.MeshPhysicalMaterial({color:0x20262c,roughness:.42,clearcoat:.5,clearcoatRoughness:.4}),bk=new THREE.MeshStandardMaterial({color:0xd9793f,roughness:.26,metalness:1,envMapIntensity:3.2});const kc=mesh(new THREE.BufferGeometry(),lm,[0,0,0],J),bc=mesh(new THREE.BufferGeometry(),bk,[0,0,0],J);
 // orta çizgi + kalınlık -> kapalı kesit -> derinlemesine uzat
 const uzat=(P,w)=>{const a=[],b=[];P.forEach((p,i)=>{const q=P[Math.max(0,i-1)],r=P[Math.min(P.length-1,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1,h=(typeof w=='function'?w(i/(P.length-1),p):w)/2;a.push(new THREE.Vector2(p[0]-dy/l*h,p[1]+dx/l*h));b.push(new THREE.Vector2(p[0]+dy/l*h,p[1]-dx/l*h))});const e=new THREE.ExtrudeGeometry(new THREE.Shape([...a,...b.reverse()]),{depth:8,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:2});e.translate(0,0,-7.92);return e};
 const js=kesSu({dr:7,g:.8,sc:1}),jy=5.2;js.uniforms.ust.value=jy;const jsu=new THREE.Mesh(new THREE.PlaneGeometry(30,jy+.2),js);jsu.position.set(0,(jy+.2)/2,-.02);jsu.renderOrder=2;J.add(jsu);const gs=new THREE.Mesh(new THREE.PlaneGeometry(1,1),js);gs.renderOrder=2;J.add(gs);const jyz=yuzMat({sc:.8,g:.9}),jyu=new THREE.Mesh(new THREE.PlaneGeometry(60,60),jyz);jyu.rotation.x=-Math.PI/2;jyu.position.set(0,jy,-30.1);J.add(jyu);const jar=new THREE.Mesh(new THREE.PlaneGeometry(60,jy),new THREE.MeshBasicMaterial({color:0x07303c,fog:false}));jar.position.set(0,jy/2,-15.9);J.add(jar);
 const kab=points_(J,46);const fd=std(0x9a8a72,1);
 // esneme okları
 const om=new THREE.MeshStandardMaterial({color:0xffae1c,emissive:0xff8a00,emissiveIntensity:.22,roughness:.4}),o1=okG(1.5,.34,om),o2=okG(1.5,.34,om);J.add(o1,o2);
 let cn=V(0,0,0);
 const upd=(t,kD,kC,k,cam)=>{const yk=kC>0;D.visible=!yk;J.visible=yk;sk.visible=true;
  if(!yk){kD=clamp(kD);s.fog.near=160;s.fog.far=900;s.environmentIntensity=.32;I.gunes.position.set(-68,82,60);I.gunes.target.position.set(0,LL*.45*Math.sin(A),-LL*.45*Math.cos(A));I.gunes.position.add(I.gunes.target.position);const c=I.gunes.shadow.camera;if(c.right!=75){c.left=c.bottom=-75;c.right=c.top=75;c.far=525;c.updateProjectionMatrix();I.gunes.shadow.normalBias=.12}
   bz.forEach((b,n)=>{const h=fy(b.i,kD),v=h>.3;b.m.visible=v;b.m.scale.y=Math.max(h,.01);b.m.position.y=h/2;b.y.visible=v&&h<LL-1.5;b.y.position.y=h-11;b.y.scale.y=1;if(h<22){b.y.scale.y=h/22;b.y.position.y=h/2}const bas=h>.05&&h<LL-1.2;b.f.visible=bas;b.f.position.y=h-1;b.ol.visible=bas;b.hl.forEach(q=>{q.visible=bas;q.scale.y=LL-h;q.position.y=(LL+h)/2+1});b.ol.scale.y=LL-h-2;b.ol.position.y=(LL+h)/2+1;b.ol.position.x=2.5*Math.sin(t*1.3+b.i);
    for(let j=0;j<4;j++){iQ.copy(is2).multiply(new THREE.Quaternion().setFromEuler(E0.set(0,Math.sin(t*1.2+j*2+b.i)*.7+(j%2?0:3),0)));const sc=bas?1.35:0;iM.compose(V(b.i*W+(j-1.5)*3.1+Math.sin(t*.8+j)*.4,h-1+(j%2?1.3:-4.2),j%2?TB+2.42:TB+.85),iQ,V(sc,sc,sc));is.setMatrixAt(n*4+j,iM)}});is.instanceMatrix.needsUpdate=true;
   const u=ss(0,1,clamp(k)),h=lerp(.33,.6,u)*LL,p=V(lerp(-6,2,u),h,0).applyEuler(F.rotation);el(cam,p.clone().add(V(lerp(-46,40,u),lerp(30,17,u),lerp(84,150,u))).add(salla(t,8)),p.add(V(0,lerp(-7,-13,u),0)),43);return}
  // yakın plan
  const u=clamp(kC),e=ss(.18,.75,u)*(1+.05*Math.sin(t*5)*ss(.75,.9,u)),g=lerp(.42,1.02,e),dy=lerp(0,-.32,ss(.3,.8,u));sg.position.set(g,dy,0);so.position.set(-g,0,0);
  I.gunes.target.position.set(0,-1,0);I.gunes.position.set(-7,10,12);const c=I.gunes.shadow.camera;if(c.right!=10){c.left=c.bottom=-10;c.right=c.top=10;c.far=60;c.updateProjectionMatrix();I.gunes.shadow.normalBias=.03}s.environmentIntensity=.6;s.fog.near=40;s.fog.far=200;
  // kauçuk conta: iki kanat betonda, ortadaki halka açılır
  const y0=-1.25,R0=lerp(.36,.2,e),P=[],kn=2.35;const yy=x=>y0+dy*ss(-g,g,x);for(let i=0;i<=60;i++){const x=lerp(-g-kn,-g*.98,i/60);P.push([x,yy(x)])}const N=26;for(let i=1;i<N;i++){const a=i/N,x=lerp(-g,g,a)+Math.sin(a*6.283)*-.13*(1-e),b=Math.pow(Math.sin(a*Math.PI),1.4);P.push([x,yy(x)-b*R0*2.1])}for(let i=0;i<=60;i++){const x=lerp(g*.98,g+kn,i/60);P.push([x,yy(x)])}
  const n=P.length;kc.geometry.dispose();kc.geometry=uzat(P,(v,p)=>{const d=Math.abs(p[0])-g;if(d<0)return lerp(.3,.21,e);const dis=[.55,1.15,1.75].reduce((a,q)=>a+Math.exp(-Math.pow((d-q)/.09,2)),0);return .26+.26*dis+(d>2.15?.34*ss(2.1,2.25,d):0)});
  // bakır W levha: plaka altında
  const B=[],yb=-jT+.34,by=x=>yb+dy*ss(-g,g,x);B.push([-g-2.2,by(-9)+.55],[-g-2.18,by(-9)+.03]);for(let i=0;i<=8;i++)B.push([lerp(-g-2.1,-g,i/8),by(-9)]);for(let i=1;i<24;i++){const a=i/24,x=lerp(-g,g,a);B.push([x,by(x)+Math.pow(Math.sin(a*Math.PI),1.1)*lerp(.85,.45,e)])}for(let i=0;i<=8;i++)B.push([lerp(g,g+2.1,i/8),by(9)]);B.push([g+2.18,by(9)+.03],[g+2.2,by(9)+.55]);bc.geometry.dispose();bc.geometry=uzat(B,.12);
  // derzin içindeki su, contaya kadar
  const alt=y0+dy*.5-.05;gs.scale.set(g*2,.02-alt,1);gs.position.set(0,(alt+.02)/2,-.12);js.uniforms.t.value=jyz.uniforms.t.value=t;kab.set(t,g,alt);
  const oe=ss(.12,.3,u)*(1-ss(.93,1,u)*.0);for(const[o,z]of[[o1,-1],[o2,1]]){o.visible=oe>.01;o.position.set(z*(g+.32+e*.12),-.62+(z>0?dy:0),.45);o.rotation.set(0,0,z>0?-Math.PI/2:Math.PI/2);o.scale.setScalar(Math.max(.01,oe*.62))}
  cn=V(0,yy(0)-R0,0);const v=ss(0,1,u);el(cam,V(lerp(-2.6,1.7,v),lerp(3.4,1.7,v),lerp(13.8,11.8,v)).add(salla(t)),V(0,lerp(-2.0,-2.3,v),0),41)};
 return{s,upd,nokta:a=>a=='conta'?cn.clone():a=='bakir'?V(0,-jT+.9,0):a=='derz'?V(0,0,0):V(0,LL*.55,TB).applyEuler(F.rotation)}}
function points_(par,n){seed(91);const g=new THREE.SphereGeometry(1,8,6),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xbfeef0,transparent:true,opacity:.55}),n);m.frustumCulled=false;m.renderOrder=3;par.add(m);const L=[...Array(n)].map(()=>[rnd(),rnd(),rnd(),rnd()]),M=new THREE.Matrix4(),Q=new THREE.Quaternion();m.set=(t,g,alt)=>{L.forEach(([a,b,c,d],i)=>{const u=(b+t*(.1+.1*c))%1,w=i<14,r=.025+.05*c*d;M.compose(V(w?(a-.5)*g*1.5:(a-.5)*9,w?lerp(alt+.1,.6,u):lerp(.2,4.9,u),.02),Q,V(r,r,r));m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true};return m}
// kalın ok: ucu +Y yönünde, kuyruğu 0'da; boy L, yarı genişlik w
function okG(L,w,mat){const h=Math.min(L*.45,w*2.4),S=new THREE.Shape([[-w*.45,0],[w*.45,0],[w*.45,L-h],[w,L-h],[0,L],[-w,L-h],[-w*.45,L-h]].map(p=>new THREE.Vector2(...p))),e=new THREE.ExtrudeGeometry(S,{depth:w*.5,bevelEnabled:true,bevelSize:w*.1,bevelThickness:w*.1,bevelSegments:3});e.translate(0,0,-w*.25);const m=new THREE.Mesh(e,mat);m.castShadow=true;return m}

// ================= satır 7 ve 12: barajın kesiti (1 birim = 10 m)
export function kuvvet(env){const s=new THREE.Scene(),I=isik(s,env,24,V(-8,12,10));gok(s,{gunes:V(-.7,.22,-.7)});s.fog=new THREE.Fog(0xd9bd98,70,420);I.gunes.intensity=3.5;
 const H=13.5,E=1.4,KW=1.1,T=.55,ZB=46;// su yüzü: x=-KW/2-E*(H-y)
 const XS=y=>-KW/2-E*(H-y),XH=y=>KW/2+E*(H-y);
 const tb=tepeler(s,{R:330,ic:.15,h:.1,y:-.2,on:-.7,f:(x,z)=>ss(-ZB+5,-ZB-24,z)*.8});tb.position.y=-.1;
 // gövde (koyu dolgu) + kesit yüzünde gerçek taşlar
 const gS=new THREE.Shape([[XS(0),0],[XH(0),0],[KW/2,H],[-KW/2,H]].map(p=>new THREE.Vector2(...p))),gg=new THREE.ExtrudeGeometry(gS,{depth:ZB,bevelEnabled:false});gg.translate(0,0,-ZB-.32);const gm=kayaMat({c:0x8a7d6d,sc:.22,bump:.5,parla:0xffa040});mesh(gg,gm,null,s);
 seed(101);const L=[];const st=.78;for(let j=0;j<Math.floor(H/st);j++)for(let i=-40;i<40;i++){const y=(j+.5)*st+(rnd()-.5)*.16,x=(i+(j%2)*.5)*st*1.05+(rnd()-.5)*.2;const m=Math.min((x-XS(y))*.581,(XH(y)-x)*.581,y,H-y);if(m<.15)continue;const r=Math.min(.52,m*.95)*(.78+rnd()*.3);L.push({r,p:V(x,y,-.25-rnd()*.1),s:V(r*1.12,r*.92,r)})}
 const km=kayaMat({sc:.6,bump:.12,parla:0xff9a35});kayalar(L,km,s,{det:5,sd:31});
 // hava tarafı yamacında iri taşlar
 seed(102);const Y=[];for(let i=0;i<1100;i++){const y=rnd()*(H-.2),r=.18+rnd()*.26;Y.push({r,p:V(XH(y)-.05,y,-.5-Math.pow(rnd(),1.3)*ZB)})}kayalar(Y,km,s,{det:2,sd:32});
 // beton kalkan: şeritler
 const bm=betonMat({c:0xece7db,sc:.3,parla:0x14b4e6}),n=Math.atan2(1,E),LY=Math.hypot(E*H,H),kg=new THREE.Group();kg.position.set(XS(0),0,0);kg.rotation.z=n;s.add(kg);const bw=1.6;for(let i=0;i<Math.ceil(ZB/bw);i++)mesh(new THREE.BoxGeometry(LY+.1,T,bw-.07),bm,[LY/2,T/2,-bw*(i+.5)+.06],kg);mesh(new THREE.BoxGeometry(LY,T*.7,ZB),std(0x4d4a45,1),[LY/2,T*.35-.02,-ZB/2-.05],kg);
 // topuk ve kret yolu
 mesh(new THREE.BoxGeometry(1.5,.9,ZB),bm,[XS(0)-.45,-.2,-ZB/2+.08],s);const yl=std(0x4b4844,.95);mesh(new THREE.BoxGeometry(KW+.5,.16,ZB+.1),yl,[0,H+.08,-ZB/2+.1],s);for(const x of[-1,1])mesh(new THREE.BoxGeometry(.12,.34,ZB+.12),bm,[x*(KW/2+.22),H+.26,-ZB/2+.12],s);for(let i=0;i<20;i++)mesh(new THREE.BoxGeometry(.05,.02,1),std(0xe9e2cf,.8),[0,H+.175,-1-i*2.2],s);
 // ana kaya kesiti
 const zk=kayaMat({c:0x7d6a56,sc:.09,bump:.5}),zt=[[0,-1.3,0xa58f70],[-1.3,-3.4,0x857362],[-3.4,-6.5,0x6f6254],[-6.5,-30,0x5d5349]];zt.forEach(([a,b,c],i)=>{const S=new THREE.Shape(),dl=(x,i)=>i?Math.sin(x*.21+i*2)*.4+(fbm(x*.3,i*7,3)-.5)*.9:0;S.moveTo(-70,a+dl(-70,i));for(let x=-69;x<=70;x++)S.lineTo(x,a+dl(x,i));for(let x=70;x>=-70;x--)S.lineTo(x,i<3?b+dl(x,i+1):-60);const e=new THREE.ExtrudeGeometry(S,{depth:ZB+30,bevelEnabled:false});e.translate(0,-.002,-ZB-30);mesh(e,kayaMat({c,sc:.16+.03*i,bump:.35}),null,s)});
 // su
 const sm=kesSu({dr:15,g:.8,sc:.45}),sg=new THREE.Mesh(new THREE.BufferGeometry(),sm);sg.frustumCulled=false;sg.renderOrder=2;s.add(sg);const ym=yuzMat({sc:.5,g:.78,a:0x0d5262,b:0xa9bcb8}),yu=new THREE.Mesh(new THREE.PlaneGeometry(1,1),ym);yu.rotation.x=-Math.PI/2;yu.renderOrder=1;s.add(yu);
 // oklar
 const om=new THREE.MeshStandardMaterial({color:0xffae1c,emissive:0xff8a00,emissiveIntensity:.22,roughness:.35}),dm=new THREE.MeshStandardMaterial({color:0xf03c18,emissive:0xff2000,emissiveIntensity:.25,roughness:.35});
 const ok=[[10.4,2.3],[7.6,3.3],[4.8,4.3],[2.0,5.2]].map(([y,l],i)=>{const m=okG(l,.62,om);m.renderOrder=4;m.castShadow=false;s.add(m);return{m,y,l,i}}),as=[-10,-6,-2].map((x,i)=>{const m=okG(4.4+i*.6,.95,dm);m.renderOrder=4;s.add(m);return{m,x,l:4.4+i*.6,i}});
 const bs=new THREE.Mesh(new THREE.PlaneGeometry(1,1.5),new THREE.MeshBasicMaterial({map:tex(cv(256,64,g=>{const r=g.createLinearGradient(0,0,0,64);r.addColorStop(0,'rgba(255,120,60,1)');r.addColorStop(1,'rgba(255,90,30,0)');g.fillStyle=r;g.fillRect(0,0,256,64);g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.2,'#000');q.addColorStop(.8,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,64)})),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));bs.scale.x=30;bs.position.set(-4,-.8,.06);s.add(bs);
 const b0=bm.color.clone(),b1=C(0x1b6f86);let sv=0;const su=(t,k,g=.8)=>{const y=sv=lerp(.35,12.3,clamp(k)),x=XS(y)-T/Math.sin(n);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([-70,0,0,XS(0)-T/Math.sin(n),0,0,x+.02,y+.1,0,-70,y+.1,0],3));G.setIndex([0,1,2,0,2,3]);sg.geometry.dispose();sg.geometry=G;sg.position.z=.03;sm.uniforms.ust.value=y;sm.uniforms.t.value=ym.uniforms.t.value=t;sm.uniforms.g.value=g;ym.uniforms.g.value=g;yu.scale.set(x+90,ZB,1);yu.position.set((x-90)/2,y,-ZB/2+.02)};
 const los=v=>{sm.uniforms.kr.value=lerp(1,.45,v);I.gunes.intensity=lerp(3.5,1.3,v);I.hemi.intensity=lerp(.95,.42,v);s.environmentIntensity=lerp(.32,.16,v)};const upd=(t,kS,kO,k,cam)=>{los(0);su(t,ss(0,1,kS));km.userData.u.kP.value=gm.userData.u.kP.value=0;bm.userData.u.kP.value=0;bm.color.copy(b0);kO=clamp(kO);const na=n+Math.PI/2;// yüzeyin dışa normali
  ok.forEach(({m,y,l,i})=>{const b=eo(.04+i*.07,.3+i*.07,kO);m.visible=b>.01;const nx=-Math.sin(n),ny=Math.cos(n),vs=.16*Math.sin(t*4-i*.7)*ss(.4,.6,kO);const ax=XS(y)+nx*(T+.08),ay=y+ny*(T+.08);const L_=l*b+vs*.0,g=.18+vs;m.scale.set(.5+.5*b,b,1);m.position.set(ax+nx*(L_+g),ay+ny*(L_+g),.75);m.rotation.z=n+Math.PI});
  as.forEach(({m,x,l,i})=>{const b=eo(.5+i*.07,.8+i*.07,kO),vs=.18*Math.sin(t*4-1.5)*ss(.8,.95,kO);m.visible=b>.01;m.scale.set(.5+.5*b,b,1);m.position.set(x,l*b+.3+vs,.95);m.rotation.z=Math.PI});bs.material.opacity=ss(.62,.9,kO)*(.62+.2*Math.sin(t*4-1.5));
  const u=ss(0,1,clamp(k));el(cam,V(lerp(-24,-14,u),lerp(19,15,u),lerp(45,46,u)).add(salla(t,5)),V(lerp(-10.5,-9.2,u),lerp(2.6,2.2,u),-1),44)};
 const vurgu=(t,kT,kK,k,cam)=>{su(t,1,lerp(.8,.6,ss(0,.6,kK)));for(const o of ok)o.m.visible=false;for(const o of as)o.m.visible=false;bs.material.opacity=0;const a=ss(0,.5,kT)*(1-.88*ss(0,.4,kK)),b=ss(0,.5,kK);km.userData.u.kP.value=a*(2+.3*Math.sin(t*3.5));gm.userData.u.kP.value=a*1.1;los(b*.9);bm.color.copy(b0).lerp(b1,b*.85);bm.userData.u.kP.value=b*(5+.8*Math.sin(t*3.5));
  const u=ss(0,1,clamp(k));el(cam,V(lerp(-15,-39,u),lerp(15,24,u),lerp(52,39,u)).add(salla(t,5)),V(lerp(-4.5,-7.5,u),lerp(2,1.6,u),lerp(-1,-4,u)),44)};
 return{s,upd,vurgu,nokta:a=>({su:V(-20,sv*.6,.1),govde:V(0,6,.2),kalkan:V(XS(7)-.3,7.3,.2),kret:V(0,H+.5,0),taban:V(-3,0,.2),ok:V(XS(7.6)-2.2,10.6,.8)}[a]||V(0,0,0))}}
