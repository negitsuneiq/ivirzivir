// Damar içi sahneleri: atar, hucre, kesit, pompa, kapak
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,noiseCv,V,std,mesh,glow} from './lib.js';
const mod=(a,n)=>((a%n)+n)%n,TAU=Math.PI*2;
// kenar parlaması: ışığın dokunun içinden geçtiği hissi
const rim=(m,c,p=2.5,g=1)=>{const C=new THREE.Color(c);const on=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{on&&on.call(m,s,r);s.uniforms.rC={value:C};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rC;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=rC*${g.toFixed(2)}*pow(1.-abs(dot(normalize(vViewPosition),normal)),${p.toFixed(2)});`)};m.customProgramCacheKey=()=>'r'+p+g+(m.ek||'');return m};
// iki yanı çukur alyuvar, yarıçap 1, ekseni Y
const alyuvarGeo=(sg=22)=>{const p=[],n=sg<20?6:9;for(let i=0;i<=n;i++){const x=sg<20?Math.sin(i/n*Math.PI/2):i/n;p.push([x,x>=1?0:Math.sqrt(1-x*x)*(.1+.8*x*x-.45*x**4)])}const q=[...p.map(a=>[a[0],-a[1]]),...p.slice(0,-1).reverse()].map(a=>new THREE.Vector2(Math.max(a[0],0),a[1]));return new THREE.LatheGeometry(q,sg)};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=V(0,0,0),_s=V(1,1,1),_r=new THREE.Matrix4(),_k=new THREE.Matrix4();
class Kan{constructor(par,n,r,o={}){this.n=n;this.r=r;const m=rim(new THREE.MeshStandardMaterial({color:o.c||0xb01016,roughness:.36,envMapIntensity:.7,transparent:!!o.saydam}),o.rc||0xff4a30,2.2,o.g||.55);this.m=new THREE.InstancedMesh(o.geo||alyuvarGeo(o.sg),m,n);this.m.frustumCulled=false;par.add(this.m);seed(o.sd||9);this.q=[];const c=new THREE.Color();for(let i=0;i<n;i++){this.q.push([rnd(),rnd(),rnd(),rnd()*TAU,rnd()*TAU,rnd()-.5,rnd()-.5,rnd()]);c.setScalar(.72+rnd()*.5);this.m.setColorAt(i,c)}}
 // ax: uzatma ekseni (0 x,1 y,2 z)
 put(i,x,y,z,a,b,k=1,uz=1,ax=1){_e.set(a,b,a*.7);_q.setFromEuler(_e);_s.setScalar(this.r*k);_p.set(0,0,0);_m.compose(_p,_q,_s);if(uz!==1){_k.makeScale(ax==0?uz:1,ax==1?uz:1,ax==2?uz:1);_m.premultiply(_k)}_m.setPosition(x,y,z);this.m.setMatrixAt(i,_m)}
 bit(){this.m.instanceMatrix.needsUpdate=true}}
// ---------- parametrik damar duvarı: position=(aci, y, k)  k=0 iç, 1 dış; yarıçap uR, kalınlık uT ----------
const duvarU=(R,T)=>({uR:{value:R},uT:{value:T},uPh:{value:0},uHis:{value:0},uGev:{value:0}});
const parMat=(m,U,hucreli)=>{m.ek=hucreli?'h':'d';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uR,uT,uPh,uHis,uGev;${hucreli?'attribute vec4 aL;varying vec4 vL;varying float vW;':''}`).replace('#include <beginnormal_vertex>',`float th=position.x;vec3 er=vec3(sin(th),0.,cos(th)),et=vec3(cos(th),0.,-sin(th));vec3 objectNormal=normalize(normal.x*et+vec3(0.,normal.y,0.)+normal.z*er);
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`).replace('#include <begin_vertex>',`float rr=uR+position.z*uT;float yy=position.y;
${hucreli?'vL=aL;vW=uHis*pow(.5+.5*sin(aL.w*1.9-uPh+aL.z*.8),4.);rr-=max(0.,-position.z)*uT*.55*vW;yy+=max(0.,-position.z)*uT*(1.3*vW+.5*uHis);':''}
vec3 transformed=er*rr+vec3(0.,yy,0.);`);
 if(hucreli)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vL;varying float vW;uniform float uGev;').replace('#include <color_fragment>',`#include <color_fragment>
 float nk=1.-smoothstep(.55,1.,length(vec2(vL.x/.52,vL.y/.3)));float kn=max(abs(vL.x),abs(vL.y));diffuseColor.rgb*=mix(.82,1.16,vL.z)*(1.-.55*smoothstep(.72,1.,kn));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.06,.16),nk*.72);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=vec3(1.,.27,.05)*vW*(.8-.35*nk)*(1.-.6*smoothstep(.6,1.,kn));`)};return m};
const pGeo=(P,N,UV,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);return g};
// f(u,v)->[aci,y,k], n normal, uv
const yama=(nu,nv,f,n,uv)=>{const P=[],N=[],T=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv;P.push(...f(u,v));N.push(...n);T.push(...uv(u,v))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}return pGeo(P,N,T,I)};
const duz=(g,U)=>{const p=g.attributes.position,n=g.attributes.normal,I=g.index.array,R=U.uR.value,T=U.uT.value,f=i=>{const a=p.getX(i),r=R+p.getZ(i)*T;return V(Math.sin(a)*r,p.getY(i),Math.cos(a)*r)};for(let k=0;k<I.length;k+=3){const a=f(I[k]),b=f(I[k+1]),c=f(I[k+2]),i=I[k],h=p.getX(i),m=V(Math.cos(h)*n.getX(i)+Math.sin(h)*n.getZ(i),n.getY(i),-Math.sin(h)*n.getX(i)+Math.cos(h)*n.getZ(i));if(b.sub(a).cross(c.sub(a)).dot(m)<0){const q=I[k+1];I[k+1]=I[k+2];I[k+2]=q}}return g};
// kesit yüzü dokusu: v=0 iç
const katT=(()=>{let t;return()=>t||(t=tex(cv(1024,384,(g,W,H)=>{seed(21);const y=k=>H-k*H;const im=(a,b,c)=>{g.fillStyle=c;g.fillRect(0,y(b),W,(b-a)*H)};im(.68,1,'#d9a08a');im(.1,.68,'#a52a26');im(0,.1,'#f0b7a2');
 const dal=(k,c,w,A,f)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let x=0;x<=W;x+=4)g.lineTo(x,y(k)+Math.sin(x/W*TAU*f)*A);g.stroke()};
 for(let r=0;r<9;r++){const k=.155+r*.058;for(let i=0;i<17;i++){const x=(i+(r%2)*.5+rnd()*.2)/17*W,l=W/17*.52,h=8.5+rnd()*2,c=rnd();for(const X of[x,x-W]){const G=g.createLinearGradient(0,y(k)-h,0,y(k)+h);G.addColorStop(0,`rgb(${205+c*30},${78+c*25},${66+c*20})`);G.addColorStop(1,`rgb(${140+c*20},28,30)`);g.fillStyle=G;g.beginPath();g.moveTo(X-l,y(k));g.quadraticCurveTo(X,y(k)-h*2,X+l,y(k));g.quadraticCurveTo(X,y(k)+h*2,X-l,y(k));g.fill();g.fillStyle='rgba(80,12,34,.6)';g.beginPath();g.ellipse(X,y(k),l*.26,h*.33,0,0,7);g.fill()}}}
 for(let i=0;i<46;i++){dal(.7+rnd()*.3,`rgba(${rnd()<.5?'255,226,200':'176,104,88'},${.25+rnd()*.35})`,1.5+rnd()*2.5,2+rnd()*4,5+Math.floor(rnd()*9))}
 dal(.105,'#ffe2c4',7,4,30);dal(.685,'#f7d2b2',6,3,22);dal(.045,'rgba(190,80,70,.5)',2,1,30)}),true),t.wrapT=THREE.ClampToEdgeWrapping,t)})();
// a: yarım açıklık (radyan) duvarın kapladığı -> aci merkez c, y0..y1
function duvar(par,U,o){const{c,a,y0,y1}=o,kes=parMat(new THREE.MeshPhysicalMaterial({map:katT(),bumpMap:katT(),bumpScale:1.2,roughness:.42,clearcoat:.55,clearcoatRoughness:.35,envMapIntensity:.6,side:THREE.DoubleSide}),U),R=U.uR.value,q=o.sik||.55;rim(kes,0xff7a55,2.6,.22);
 const add=(g,m)=>{const x=new THREE.Mesh(duz(g,U),m);x.frustumCulled=false;par.add(x);return x};const th=u=>c-a+2*a*u;
 for(const[y,n]of[[y1,1],[y0,-1]])add(yama(90,1,(u,v)=>[th(u),y,v],[0,n,0],(u,v)=>[u*2*a*R*q,v]),kes);
 if(a<3.14)for(const[u0,n]of[[0,-1],[1,1]])add(yama(24,1,(u,v)=>[th(u0),lerp(y0,y1,u),v],[n,0,0],(u,v)=>[u*(y1-y0)*q,v]),kes);
 const dis=parMat(new THREE.MeshPhysicalMaterial({color:o.disR||0xc9836e,map:o.disT||disT(),bumpMap:disT(),bumpScale:2,roughness:.5,clearcoat:.4,envMapIntensity:.5,side:THREE.DoubleSide}),U);rim(dis,0xff8866,2.4,.25);add(yama(70,20,(u,v)=>[th(u),lerp(y0,y1,v),1],[0,0,1],(u,v)=>[u*2*a*R*.3,v*(y1-y0)*.3]),dis);
 const ic=parMat(new THREE.MeshStandardMaterial({color:o.icR||0x7a1c1e,roughness:.5,side:THREE.DoubleSide}),U);add(yama(70,14,(u,v)=>[th(u),lerp(y0,y1,v),0],[0,0,-1],(u,v)=>[u,v]),ic);return{kes,dis,ic}}
let _dT;const disT=()=>_dT||(_dT=tex(noiseCv(256,7,[214,170,160],[255,240,228]),true));
// endotel halısı
function hali(par,U,o){const{c,a,y0,y1,w,b}=o,A=b*.42,R=U.uR.value,wa=w/R,P=[],N=[],L=[],T=[],I=[],nu=o.nu||6,nv=o.nv||12,dy=A+b;seed(o.sd||3);const ny=Math.ceil((y1-y0)/dy)+2,nt=Math.ceil(a/wa)+1;
 const H=(u,v)=>(1-Math.pow(Math.abs(u),3))*(1-Math.pow(Math.abs(v),4))*.75+.42*Math.exp(-(u*u/.18+v*v/.06));
 for(let r=0;r<ny;r++)for(let i=0;i<nt;i++){const T0=c-a+(2*i+(r%2))*wa,Y0=y0+r*dy;const R0=rnd();const s=P.length/3;for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){const u=k/nu*2-1,v=j/nv*2-1,av=Math.abs(v)*b,g=av<A?1:(b-av)/(b-A);let t=T0+u*wa*g*.97,y=Y0+v*b*.985;const n1=noise(t*R*2.1+9,y*1.5+4)-.5,n2=noise(t*R*2.6+40,y*2+17)-.5;t+=n1*wa*1.15;y+=n2*b*.5;const h=H(u,v),e=.02,hu=(H(u+e,v)-H(u-e,v))/(2*e),hv=(H(u,v+e)-H(u,v-e))/(2*e),K=o.h;t=clamp(t,c-a,c+a);y=clamp(y,y0,y1);P.push(t,y,-h*K/U.uT.value);const nx=-hu*K/(w*Math.max(g,.3)),nyy=-hv*K/b,ln=Math.hypot(nx,nyy,1);N.push(nx/ln,nyy/ln,-1/ln);L.push(u,v,R0,Y0);T.push(u,v)}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){const q=s+j*(nu+1)+k;I.push(q,q+nu+2,q+1,q,q+nu+1,q+nu+2)}}
 const g=pGeo(P,N,T,I);g.setAttribute('aL',new THREE.Float32BufferAttribute(L,4));const m=parMat(new THREE.MeshPhysicalMaterial({color:o.renk||0xd04f40,roughness:.38,clearcoat:.7,clearcoatRoughness:.28,envMapIntensity:.6,side:THREE.DoubleSide}),U,true);rim(m,0xff8a66,2.6,.3);const x=new THREE.Mesh(duz(g,U),m);x.frustumCulled=false;par.add(x);return x}
const isik=(s,c,i,p)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(...p);s.add(l);return l};
const nok=(s,c,i,p,d=0,dc=1.6)=>{const l=new THREE.PointLight(c,i,d,dc);l.position.set(...p);s.add(l);return l};
const sahne=(env,bg,ei)=>{const s=new THREE.Scene();s.background=new THREE.Color(bg);s.environment=env;s.environmentIntensity=ei;return s};
const arka=(s,ic,dis,y=0)=>{const t=tex(cv(288,512,(g,W,H)=>{const r=g.createRadialGradient(W/2,H*.38,10,W/2,H*.4,H*.62);r.addColorStop(0,ic);r.addColorStop(1,dis);g.fillStyle=r;g.fillRect(0,0,W,H)}));s.background=t};
// ================= 1. atardamarın içi =================
export function atar(env){const s=sahne(env,0x2a0406,.28);s.fog=new THREE.FogExp2(0x5a0f10,.13);const L=17,g=new THREE.Group();s.add(g);
 const cx=z=>.95*(1-Math.cos(z*.17))-.12*Math.sin(z*.5),cy=z=>.55*(1-Math.cos(z*.13))+.1*Math.sin(z*.45);
 const P=[],N=[],T=[],I=[],nu=72,nz=110;for(let j=0;j<=nz;j++)for(let i=0;i<=nu;i++){const z=-1.5+j/nz*(L+3),a=i/nu*TAU;const h=.035*Math.sin(a*5+Math.sin(z*.8))+.05*(fbm(Math.cos(a)*2+5,Math.sin(a)*2+z*.8+9,3)-.45),r=1.12+h;P.push(cx(z)+Math.cos(a)*r,cy(z)+Math.sin(a)*r,-z);N.push(0,0,1);T.push(i/nu*4,z*.28)}for(let j=0;j<nz;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}
 const geo=pGeo(P,N,T,I);geo.computeVertexNormals();{const n=geo.attributes.normal;for(let j=0;j<=nz;j++){const a=j*(nu+1),b=a+nu;for(const f of['X','Y','Z']){const m=n['get'+f](a)+n['get'+f](b);n['set'+f](a,m/2);n['set'+f](b,m/2)}}}
 const dt=tex(cv(512,512,(c,W,H)=>{c.fillStyle='#c4463c';c.fillRect(0,0,W,H);seed(31);for(let r=0;r<17;r++)for(let i=0;i<16;i++){const x=(i+(r%2)/2)*32,y=r*32-8,k=rnd();for(const X of[x,x-W,x+W])for(const Y of [y]){c.fillStyle=`rgb(${190+k*40},${66+k*26},${56+k*22})`;c.beginPath();c.moveTo(X,Y-26);c.bezierCurveTo(X+18,Y-10,X+18,Y+10,X,Y+26);c.bezierCurveTo(X-18,Y+10,X-18,Y-10,X,Y-26);c.fill();c.strokeStyle='rgba(110,14,18,.55)';c.lineWidth=2.4;c.stroke();c.fillStyle='rgba(120,20,40,.4)';c.beginPath();c.ellipse(X,Y,4,8,0,0,7);c.fill()}}}));
 const wm=rim(new THREE.MeshPhysicalMaterial({map:dt,bumpMap:dt,bumpScale:2.2,roughness:.4,clearcoat:.35,clearcoatRoughness:.4,envMapIntensity:.3,side:THREE.DoubleSide}),0xc02a1a,2,.22);const w=new THREE.Mesh(geo,wm);w.frustumCulled=false;g.add(w);
 const K=new Kan(g,560,.105,{sd:12,c:0xb3121a}),ak=new Kan(g,7,.145,{sd:5,c:0xf3dccb,rc:0xffd9b8,g:.5,geo:(()=>{const q=new THREE.SphereGeometry(1,40,28),p=q.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),n=1+.12*(noise(v.x*5+8,v.y*5+v.z*4+20)-.5)*2;p.setXYZ(i,v.x*n,v.y*n,v.z*n)}q.computeVertexNormals();return q})()}),pl=new Kan(g,46,.034,{sd:8,c:0xf0c9a4,rc:0xffe2b8,geo:new THREE.SphereGeometry(1,8,6).scale(1,.5,1)});
 const cz=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,5,1),new THREE.MeshBasicMaterial({color:0xff9a70,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}),110);cz.frustumCulled=false;g.add(cz);
 const l1=nok(s,0xffd2b0,7,[.3,.7,.6],9),l2=nok(s,0xff7a50,14,[cx(7),cy(7)+.4,-7],9),l3=nok(s,0xffb080,26,[cx(12.5),cy(12.5),-12.5],10);const gl=glow(0xff6a40,5.5,s);gl.position.set(cx(14.5),cy(14.5),-14.5);
 const yer=(B,i,yol,hiz,t,mr)=>{const q=B.q[i],rr=Math.sqrt(q[1])*mr,a=q[3]+.12*Math.sin(t*.4+q[4]);const z=mod(q[0]*L+yol*L*(1-.55*rr*rr)*(.9+q[7]*.2),L)-.3;let r=rr;const yk=1-ss(.6,2.4,z);r=lerp(r,.62+.33*r,yk);const k=ss(.25,.9,z)*(1-ss(L-2.2,L-.5,z));return[cx(z)+Math.cos(a)*r,cy(z)+Math.sin(a)*r,-z,k,q]};
 return{s,nokta:n=>V(cx(5),cy(5),-5),upd(t,yol,hiz,e,cam){const nb=.5+.5*Math.sin(t*TAU*1.15),pu=1+.012*Math.pow(nb,3)*(.4+.6*hiz);w.scale.set(pu,pu,1);
  for(const[B,mr,uz]of[[K,.93,1+.85*hiz],[ak,.72,1],[pl,.95,1+.5*hiz]]){for(let i=0;i<B.n;i++){const[x,y,z,k,q]=yer(B,i,yol,hiz,t,mr);const d=yol*9*(.4+q[7]*.6)+t*.25;B.put(i,x,y,z,q[3]+q[5]*d,q[4]+q[6]*d,k,uz,2)}B.bit()}
  for(let i=0;i<110;i++){const q=K.q[i+200],z=mod(q[1]*L+yol*L*1.5,L),r=.25+.68*q[2],a=q[4],k=hiz*ss(1.4,3,z)*(1-ss(L-4,L-1,z));_e.set(Math.PI/2,0,0);_q.setFromEuler(_e);_s.set(.0045*k,.35+1.1*hiz,.0045*k);_p.set(cx(z)+Math.cos(a)*r,cy(z)+Math.sin(a)*r,-z);_m.compose(_p,_q,_s);cz.setMatrixAt(i,_m)}cz.instanceMatrix.needsUpdate=true;cz.material.opacity=.3*hiz;
  const p=.55+.45*hiz;l1.intensity=lerp(1.5,4.2,hiz);l2.intensity=lerp(1.2,5.5,hiz);l3.intensity=lerp(1.5,9,hiz)*(.92+.08*nb);s.environmentIntensity=lerp(.13,.26,hiz);gl.material.opacity=.15+.55*hiz;gl.scale.setScalar(4+2*hiz);s.fog.density=.15-.04*hiz;s.fog.color.setRGB(lerp(.05,.17,hiz),lerp(.004,.018,hiz),lerp(.007,.014,hiz));s.background.copy(s.fog.color);
  cam.fov=lerp(62,70,hiz);const E=e*.5;cam.position.set(cx(E)-.1+.05*Math.sin(t*.5),cy(E)-.12+.04*Math.sin(t*.37),-E+.1);const z=5.2;cam.lookAt(cx(z)-.05,cy(z)-.62,-z);cam.rotateZ(.06*Math.sin(t*.3))}}}
// ================= 2. endotel yakın çekim =================
export function hucre(env){const s=sahne(env,0x2a0a0a,.3);s.fog=new THREE.FogExp2(0x2c0709,.075);const g=new THREE.Group();s.add(g);g.rotation.x=-Math.PI/2;// y -> -z (akış derine)
 const U=duvarU(1.75,.85),R0=1.75,T0=.85,c=Math.PI,a=1.62,y0=0,y1=11;duvar(g,U,{c,a,y0,y1,sik:.42});hali(g,U,{c,a:a,y0,y1,w:.15,b:.5,h:.075});
 // y=0 kesit yüzü kameraya bakar (grup dönünce +z)
 isik(s,0xffe0c4,2.1,[2.5,5,4]);isik(s,0xff6a48,1.1,[-5,2,-3]);const l1=nok(s,0xffb890,9,[0,.4,-4],9),l2=nok(s,0xff7a50,14,[0,.8,-8.5],8);const gl=glow(0xff5a35,7,s);gl.position.set(0,.3,-11);gl.material.opacity=.5;
 const K=new Kan(s,230,.12,{sd:44,c:0xb8141b});const Z=11.5;
 const nS=130,sg=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xffe08a,toneMapped:false}),nS);sg.frustumCulled=false;s.add(sg);const pg=new THREE.BufferGeometry(),pp=new Float32Array(nS*3);pg.setAttribute('position',new THREE.BufferAttribute(pp,3));const gt=glow(0xffffff,1).material.map;const ph=new THREE.Points(pg,new THREE.PointsMaterial({map:gt,color:0xffb347,size:.26,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));ph.frustumCulled=false;s.add(ph);seed(71);const Q=[];for(let i=0;i<nS;i++)Q.push([rnd(),rnd(),rnd(),rnd()]);
 const R=()=>U.uR.value,T=()=>U.uT.value;const yer=(th,r,z)=>V(Math.sin(th)*r,-0+ -(-Math.cos(th))*r*1,z);
 return{s,nokta:n=>n=='kas'?V(-Math.sin(.5)*(R()+T()*.42),-Math.cos(.5)*(R()+T()*.42),.02):V(.25,-R()+.1,-2.2),upd(t,yol,his,gev,e,cam){U.uR.value=R0*(1+.2*gev);U.uT.value=T0*(1-.26*gev);U.uHis.value=his;U.uPh.value=t*4.2;U.uGev.value=gev;l1.intensity=9+4*his;
  for(let i=0;i<K.n;i++){const q=K.q[i],rr=Math.sqrt(q[1])*(R()-.42),th=q[3];let x=Math.cos(th)*rr,y=Math.sin(th)*rr;if(y>.25)y=.25-(y-.25)*.45;const v=1-.4*(rr/R())**2,d=mod(q[0]*Z+yol*Z*v*(.9+.2*q[7]),Z);const k=ss(.05,.8,d)*(1-ss(Z-2,Z-.3,d));const w=yol*8*(.4+q[7]);K.put(i,x,y,-d-.12,q[3]+q[5]*w+t*.2*q[5],q[4]+q[6]*w,k,1.18,2)}K.bit();
  for(let i=0;i<nS;i++){const q=Q[i],f=mod(q[0]+t*.42,1),on=i<nS*.72;const th=(q[1]-.5)*2.5,z=on?.035+q[2]*.02:-.4-q[2]*3.6,r=on?R()-.03+T()*.66*f:R()-.1-.0*f-.16*Math.sin(f*Math.PI);const k=ss(0,.12,f)*(1-ss(.7,1,f))*ss(q[3]*.35,q[3]*.35+.25,gev);const wx=.03*Math.sin(t*3+q[3]*9);_p.set(Math.sin(th+wx)*r,-Math.cos(th+wx)*r,z);_q.identity();_s.setScalar(.021*k);_m.compose(_p,_q,_s);sg.setMatrixAt(i,_m);if(k<.02)_p.set(0,-90,0);pp[i*3]=_p.x;pp[i*3+1]=_p.y;pp[i*3+2]=_p.z+.01}sg.instanceMatrix.needsUpdate=true;pg.attributes.position.needsUpdate=true;ph.material.opacity=.7*gev;
  cam.fov=44;const z=lerp(5.1,4.5,ss(0,1,e))+gev*.18,x=lerp(1.25,.75,e);cam.position.set(x,1.75,z);cam.lookAt(.02,-1.78,-.6)}}}
// ================= 3. iki damar yan yana =================
export function kesit(env){const s=sahne(env,0x140508,.42);arka(s,'#5a1f1c','#14060a');const H=1.62,A0=-5.2,mk=(x,aci,sd)=>{const g=new THREE.Group();g.position.x=x;s.add(g);const U=duvarU(.35,.26);duvar(g,U,{c:Math.PI+aci,a:1.98,y0:A0,y1:H,sik:.95});hali(g,U,{c:Math.PI+aci,a:1.98,y0:A0,y1:H,w:.055,b:.17,h:.022,sd,nu:4,nv:6});const K=new Kan(g,310,.068,{sd:sd+30,c:0xa50d15,g:.3,sg:14});
  return{g,U,K,x}};
 const A=mk(-.86,.12,4),B=mk(.86,-.12,6);isik(s,0xffe6d0,2.3,[2.2,4,5]);isik(s,0xff7a55,1.6,[-4,1,-2]);isik(s,0x9fb8ff,.5,[4,-1,-3]);const lA=nok(s,0xffc09a,1.6,[-.86,.4,1.9],4),lB=nok(s,0xffc09a,1.6,[.86,.4,1.9],4);
 const gB=glow(0xff7a45,3.6,s);gB.position.set(.9,0,-1.3);
 const R=o=>o.U.uR.value;
 return{s,nokta:n=>{const o=n=='sol'?A:B;return V(o.x,H+.12,0)},upd(t,yS,yG,g,e,cam,gA=g){const nb=Math.pow(.5+.5*Math.sin(t*TAU*1.15),3);for(const[o,gn,yol]of[[A,.07*gA,yS],[B,.75*g,yG]]){o.U.uR.value=.35*(1+gn)*(1+.01*nb);o.U.uT.value=.26*(1-gn*.5);const L=H-A0;for(let i=0;i<o.K.n;i++){const q=o.K.q[i],rr=Math.sqrt(q[1])*(R(o)-.1),v=1-.5*(rr/R(o))**2,y=mod(q[0]*L-yol*L*v*(.92+.16*q[7]),L)+A0,k=ss(A0,A0+.28,y)*(1-ss(H-.28,H,y)),w=yol*7*(.4+q[7]);const th=q[3]+.1*Math.sin(t*.5+q[4]);o.K.put(i,Math.sin(th)*rr,y,Math.cos(th)*rr,q[3]+q[5]*w,q[4]+q[6]*w,k)}o.K.bit()}
  gB.material.opacity=.16+.5*g;lB.intensity=1.7+1.5*g;lA.intensity=1.5;
  cam.fov=40;const a=lerp(-.1,.1,e);cam.position.set(Math.sin(a)*8.3,3.1,Math.cos(a)*8.3);cam.lookAt(0,-.72,0)}}}
// ================= 4. baldır pompası =================
export function pompa(env){const s=sahne(env,0x3a1d16,.5);arka(s,'#a8684a','#2a130f');const g=new THREE.Group();s.add(g);
 // x ileri (ön), y yukarı. Arka/ön dış çizgi:
 const I=(T,y)=>{for(let i=0;i<T.length-1;i++)if(y<=T[i+1][0]){const u=clamp((y-T[i][0])/(T[i+1][0]-T[i][0])),v=u*u*(3-2*u);return lerp(T[i][1],T[i+1][1],v)}return T[T.length-1][1]};
 const pb=[[-3.4,-.4],[-2.6,-.36],[-2,-.38],[-1.2,-.52],[-.3,-.86],[.45,-1.04],[1.2,-.95],[1.9,-.74],[2.6,-.72],[3.4,-.9]],pf=[[-3.4,.5],[-2.6,.4],[-2,.4],[-1,.5],[.2,.62],[1.2,.66],[1.8,.74],[2.4,.8],[3.4,.82]];
 let S=0;const siR=y=>Math.exp(-(((y-.45)/.85)**2));const xb=y=>I(pb,y)-.1*S*siR(y),xf=y=>I(pf,y);const Y0=-3.3,Y1=3.3;
 // deri kabuğu (arka yarı) + kesik kenar
 const nu=36,nv=70,kab=new THREE.BufferGeometry(),kp=new Float32Array((nu+1)*(nv+1)*3),ki=[],ku=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)ku.push(i/nu*2,j/nv*4);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ki.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}kab.setAttribute('position',new THREE.BufferAttribute(kp,3));kab.setAttribute('uv',new THREE.Float32BufferAttribute(ku,2));kab.setIndex(ki);
 const dm=rim(new THREE.MeshPhysicalMaterial({color:0xe0a184,roughness:.55,clearcoat:.15,side:THREE.DoubleSide,envMapIntensity:.6}),0xff7a50,2.4,.3);const kb=new THREE.Mesh(kab,dm);kb.frustumCulled=false;g.add(kb);
 const serit=(m)=>{const q=new THREE.BufferGeometry(),p=new Float32Array((nv+1)*2*2*3),u=[],ix=[];for(let k=0;k<2;k++)for(let j=0;j<=nv;j++)u.push(j/nv*6,0,j/nv*6,1);for(let k=0;k<2;k++)for(let j=0;j<nv;j++){const a=(k*(nv+1)+j)*2;ix.push(a,a+1,a+3,a,a+3,a+2)}q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array((nv+1)*12).map((_,i)=>i%3==2?1:0),3));q.setIndex(ix);const x=new THREE.Mesh(q,m);x.frustumCulled=false;g.add(x);return p.ob=x,{x,p}};
 const yagT=tex(cv(512,64,(c,W,H)=>{c.fillStyle='#f0c878';c.fillRect(0,0,W,H);seed(3);for(let i=0;i<420;i++){const x=rnd()*W,y=rnd()*H,r=5+rnd()*7;const q=c.createRadialGradient(x-2,y-2,1,x,y,r);q.addColorStop(0,'#ffeab0');q.addColorStop(.8,'#eebd68');q.addColorStop(1,'#c98a48');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}));
 const yag=serit(new THREE.MeshPhysicalMaterial({map:yagT,roughness:.45,clearcoat:.4,side:THREE.DoubleSide})),der=serit(std(0xf0b498,.55,0,{side:THREE.DoubleSide}));
 // zemin fasya
 const fas=serit(std(0x5c1512,.6,0,{side:THREE.DoubleSide}));
 // kas dokusu: boyuna lif demetleri, uçlarda kiriş
 const kasT=(sd,kb=.12,kt=.2)=>tex(cv(512,1024,(c,W,H)=>{c.fillStyle='#a3231f';c.fillRect(0,0,W,H);seed(sd);for(let i=0;i<300;i++){const x=rnd()*W,w=2+rnd()*9,k=rnd();c.strokeStyle=`rgba(${120+k*110},${18+k*52},${18+k*44},.5)`;c.lineWidth=w;c.beginPath();const f=rnd()*6;for(let y=0;y<=H;y+=32)c.lineTo(x+Math.sin(y/H*5+f)*5,y);c.stroke()}for(let i=0;i<26;i++){const x=(i+rnd()*.5)/26*W;c.strokeStyle='rgba(70,6,8,.6)';c.lineWidth=2+rnd()*2;c.beginPath();for(let y=0;y<=H;y+=32)c.lineTo(x+Math.sin(y/H*4+i)*4,y);c.stroke();c.strokeStyle='rgba(255,170,145,.32)';c.lineWidth=1.5;c.beginPath();for(let y=0;y<=H;y+=32)c.lineTo(x+4+Math.sin(y/H*4+i)*4,y);c.stroke()}
  for(let i=0;i<260;i++){const x=rnd()*W,a=kb*(.55+rnd()*.9),b=kt*(.45+rnd()*1.0);c.lineWidth=2+rnd()*3;for(const[p,q]of[[0,a*H],[H,H-b*H]]){const G=c.createLinearGradient(0,p,0,q);G.addColorStop(0,'rgba(246,226,205,.95)');G.addColorStop(.6,'rgba(240,205,180,.7)');G.addColorStop(1,'rgba(230,150,130,0)');c.strokeStyle=G;c.beginPath();c.moveTo(x,p);c.lineTo(x,q);c.stroke()}}}));
 const kasM=t=>rim(new THREE.MeshPhysicalMaterial({map:t,bumpMap:t,bumpScale:1.3,roughness:.4,clearcoat:.6,clearcoatRoughness:.35,envMapIntensity:.55}),0xff6a48,2.3,.32);
 // kas gövdesi: merkez cx(y), yarıçap ax(y), derinlik az(y)
 const govde=(m,f,y0,y1)=>{const a=40,b=64,q=new THREE.BufferGeometry(),p=new Float32Array((a+1)*(b+1)*3),u=[],ix=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)u.push(i/a*2,j/b);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;ix.push(k,k+1,k+a+2,k,k+a+2,k+a+1)}q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(ix);const x=new THREE.Mesh(q,m);x.frustumCulled=false;g.add(x);
  return()=>{for(let j=0;j<=b;j++){const v=j/b,y=lerp(y0,y1,v),[c,r,d,z,yy]=f(y,v);for(let i=0;i<=a;i++){const t=i/a*TAU,o=((j*(a+1))+i)*3;p[o]=c-Math.cos(t)*r;p[o+1]=yy??y;p[o+2]=z+Math.sin(t)*d}}q.attributes.position.needsUpdate=true;q.computeVertexNormals();const n=q.attributes.normal;for(let j=0;j<=b;j++){const k=j*(a+1),l=k+a,X=n.getX(k)+n.getX(l),Y=n.getY(k)+n.getY(l),W=n.getZ(k)+n.getZ(l),L=Math.hypot(X,Y,W)||1;n.setXYZ(k,X/L,Y/L,W/L);n.setXYZ(l,X/L,Y/L,W/L)}}};
 const prof=(v,p,q)=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(v,p))),q);
 const xv=y=>.13+.05*Math.sin(y*.8+.4)-.0*S;// toplardamar ekseni
 // gastroknemius: en arka, üst yarı; soleus: önünde, daha aşağı. s: kasılınca kısalır (alt uç yukarı) ve kalınlaşır
 const gu=[];gu.push(govde(kasM(kasT(41,.17,.08)),(y,v)=>{const lo=-1.35+.2*S,yy=lerp(lo,2.75,v),pr=prof(v,.86,.8),r=(.05+.27*pr)*(1+.24*S*pr),xk=xb(yy)+.17;return[xk+r,r,(.06+.42*pr)*(1+.12*S*pr),.02,yy]},0,1));
 gu.push(govde(kasM(kasT(57,.1,.1)),(y,v)=>{const lo=-1.95+.16*S,yy=lerp(lo,1.75,v),pr=prof(v,.95,.75),r=(.035+.205*pr)*(1+.34*S*pr),xk=xv(yy)-.115+.095*S*pr;return[xk-r,r,(.05+.34*pr)*(1+.1*S*pr),-.05,yy]},0,1));
 // tibialis anterior (öndeki ince kas)
 gu.push(govde(kasM(kasT(63,.2,.1)),(y,v)=>{const yy=lerp(-2.6,1.75,v),pr=prof(v,.75,.7),r=.02+.075*pr;return[xf(yy)-.17-r,r,.05+.2*pr,-.02,yy]},0,1));
 // Aşil kirişi
 const kir=kasM(tex(cv(128,512,(c,W,H)=>{c.fillStyle='#efdcc4';c.fillRect(0,0,W,H);seed(8);for(let i=0;i<120;i++){c.strokeStyle=rnd()<.5?'rgba(255,248,232,.6)':'rgba(190,150,125,.45)';c.lineWidth=1+rnd()*2;const x=rnd()*W;c.beginPath();c.moveTo(x,0);c.lineTo(x+(rnd()-.5)*8,H);c.stroke()}})));gu.push(govde(kir,(y,v)=>{const yy=lerp(-3.4,-.95+.18*S,v);return[xb(yy)+.2+.1*ss(.55,1,v),.075*(1-.95*ss(.88,1,v)),.12*(1-.97*ss(.84,1,v)),.02,yy]},0,1));
 // kaval kemiği
 const kem=rim(new THREE.MeshPhysicalMaterial({color:0xf0dfc2,roughness:.5,clearcoat:.3,bumpMap:disT(),bumpScale:1}),0xffd0a0,2.5,.2);const kf=govde(kem,(y,v)=>{const yy=lerp(-3.4,2.55,v),r=.115+.15*ss(1.3,2.3,yy)+.05*ss(-2.3,-3,yy);return[xf(yy)-.44+.03*ss(1.3,2.3,yy)-.04,r*(1-ss(.985,1,v)*.9),r*1.05,-.08,yy]},0,1);kf();
 // toplardamar
 const vN=80,vK=20,vg=new THREE.BufferGeometry(),vp=new Float32Array((vN+1)*(vK+1)*3),vi=[];for(let j=0;j<vN;j++)for(let i=0;i<vK;i++){const a=j*(vK+1)+i;vi.push(a,a+vK+2,a+1,a,a+vK+1,a+vK+2)}vg.setAttribute('position',new THREE.BufferAttribute(vp,3));vg.setIndex(vi);
 const vr=y=>.112*(1-.66*S*siR(y))*(1+.16*S*Math.exp(-(((y-2)/.5)**2)));const zv=.16;
 const va=new THREE.Mesh(vg,rim(new THREE.MeshStandardMaterial({color:0x5a0b12,roughness:.6,side:THREE.BackSide}),0x8a1a1a,1.5,.3)),vo=new THREE.Mesh(vg,rim(new THREE.MeshPhysicalMaterial({color:0xb04a50,roughness:.12,transparent:true,opacity:.26,clearcoat:1,envMapIntensity:1.1,depthWrite:false}),0xff9a88,1.8,.9));va.frustumCulled=vo.frustumCulled=false;vo.renderOrder=3;g.add(va,vo);
 const K=new Kan(g,230,.042,{sd:77,c:0x7c0810,rc:0xe02a1c,g:.4,sg:12});
 isik(s,0xffe2c2,2.7,[-3,4,5]);isik(s,0xffb080,1.2,[4,1,3]);isik(s,0xff8a5a,1.8,[-4,1,-4]);const lp=nok(s,0xffb090,1.4,[.3,.6,1.4],4);
 const L=6.4;
 return{s,nokta:n=>n=='yukari'?V(xv(2.05),2.05,zv):V(xb(.45)+.42,.45,.45),upd(t,sk,e,cam,yol){S=clamp(sk);const Y=yol??(t*.35+.22*S);
  for(let j=0;j<=nv;j++){const y=lerp(Y0,Y1,j/nv),B=xb(y),F=xf(y),c=(B+F)/2,a=(F-B)/2;for(let i=0;i<=nu;i++){const h=Math.PI*i/nu,o=(j*(nu+1)+i)*3;kp[o]=c-Math.cos(h)*a;kp[o+1]=y;kp[o+2]=-Math.sin(h)*a*.85}
   const d=.045,yk=.13;const yaz=(p,k,x0,x1,z)=>{const o=(k*(nv+1)+j)*6;p[o]=x0;p[o+1]=y;p[o+2]=z;p[o+3]=x1;p[o+4]=y;p[o+5]=z};yaz(der.p,0,B,B+d,.012);yaz(der.p,1,F-d,F,.012);yaz(yag.p,0,B+d,B+yk+.03,.006);yaz(yag.p,1,F-yk,F-d,.006);yaz(fas.p,0,B+yk,c,-.12);yaz(fas.p,1,c,F-yk+.02,-.12)}
  kab.attributes.position.needsUpdate=true;kab.computeVertexNormals();for(const o of[der,yag,fas])o.x.geometry.attributes.position.needsUpdate=true;for(const f of gu)f();
  for(let j=0;j<=vN;j++){const y=lerp(Y0,Y1,j/vN),r=vr(y),x=xv(y)+.05*S*siR(y);for(let i=0;i<=vK;i++){const h=i/vK*TAU,o=(j*(vK+1)+i)*3;vp[o]=x+Math.cos(h)*r;vp[o+1]=y;vp[o+2]=zv-.0+Math.sin(h)*lerp(r,.1,.5*S*siR(y))}}vg.attributes.position.needsUpdate=true;vg.computeVertexNormals();
  for(let i=0;i<K.n;i++){const q=K.q[i],y=mod(q[0]*L+Y*L*.35*(.92+.16*q[7]),L)-L/2,r=vr(y)-.034,rr=Math.sqrt(q[1])*Math.max(r,.004),x=xv(y)+.05*S*siR(y),w=Y*3,k=lerp(1,.7,S*siR(y));K.put(i,x+Math.cos(q[3])*rr,y,zv+Math.sin(q[3])*rr,q[3]+q[5]*w,q[4]+q[6]*w,k)}K.bit();lp.intensity=1.3+1.5*S;
  cam.fov=32;const a=lerp(-.5,-.2,e);cam.position.set(Math.sin(a)*7.2-.1,.9,Math.cos(a)*7.2);cam.lookAt(-.12,-.18,0);const z=lerp(1,.93,e);cam.fov*=z}}}
// ================= 5. toplardamar kapağı =================
export function kapak(env){const s=sahne(env,0x1a070b,.38);arka(s,'#54202a','#13060b');const R=.82,g=new THREE.Group();s.add(g);const H=3,U=duvarU(R,.17);const ma=duvar(g,U,{c:Math.PI,a:1.95,y0:-H-.9,y1:H,sik:.8,disR:0xb0707c,icR:0x6a1c26});hali(g,U,{c:Math.PI,a:1.95,y0:-H-.9,y1:H,w:.085,b:.24,h:.016,sd:8,nu:4,nv:6,renk:0xb0525a});
 // ön cam
 const cam0=rim(new THREE.MeshPhysicalMaterial({color:0xffb0a8,roughness:.08,transparent:true,opacity:.06,clearcoat:1,depthWrite:false,envMapIntensity:.8}),0xff9d90,2.2,.55),cg=new THREE.CylinderGeometry(R*1.01,R*1.01,2*H,40,1,true,-(Math.PI-1.95),2*(Math.PI-1.95));const cm=new THREE.Mesh(cg,cam0);cm.renderOrder=6;g.add(cm);
 // kapakçıklar: komissür ekseni e1, yan ekseni e2
 const ro=1.32,e1=[Math.sin(ro),Math.cos(ro)],e2=[Math.cos(ro),-Math.sin(ro)];const Yk=.28,D=.95,A=34,B=22;
 // y ekseni boyunca noktayı ver: sd yan(+1/-1), o açıklık 0 kapalı..1 açık
 const nk=(a,b,sd,o,t)=>{const fi=a*Math.PI/2,sa=Math.sin(fi),ca=Math.cos(fi),Rk=R*.985,m=1-a*a;const wy=Yk-D*Math.pow(ca,.8),wa=sa*Rk,wn=ca*Rk;const fl=o*.02*Math.sin(t*11+a*3+sd)*m;const fn=lerp(.012,ca*Rk*.8,o)+fl,fy=Yk+lerp(-.03*m,.1*m,o),fa=sa*Rk;let al=lerp(wa,fa,b),n=lerp(wn,fn,b),y=lerp(wy,fy,b);const c=1-o,bl=Math.sin(Math.PI*Math.pow(b,.85));n-=bl*ca*Rk*(.2*c-.03*o);y-=bl*m*.26*c;const lb=Math.sin(Math.PI*b)*o*.03*m;n-=lb;n=Math.max(n,.012);return[al*e1[0]+n*sd*e2[0],y,al*e1[1]+n*sd*e2[1]]};
 const km=rim(new THREE.MeshPhysicalMaterial({color:0xf7cdb8,roughness:.26,transparent:true,opacity:.66,clearcoat:.9,clearcoatRoughness:.2,envMapIntensity:.8,side:THREE.DoubleSide,depthWrite:true}),0xffc9a8,1.7,.55);
 const kp=[1,-1].map(sd=>{const q=new THREE.BufferGeometry(),p=new Float32Array((A+1)*(B+1)*3),ix=[];for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i;ix.push(a,a+1,a+A+2,a,a+A+2,a+A+1)}q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setIndex(ix);const x=new THREE.Mesh(q,km);x.frustumCulled=false;x.renderOrder=4;g.add(x);
  const kn=new THREE.Mesh(new THREE.BufferGeometry(),rim(new THREE.MeshPhysicalMaterial({color:0xffe6d4,roughness:.3,clearcoat:.8}),0xffe0c8,2,.4));kn.frustumCulled=false;g.add(kn);return{sd,q,p,x,kn}});
 // hücreler: dinlenme yeri P; faz A: P -> P+L+d, faz B: d kadar geri düşüş
 const r=.088,K=new Kan(g,400,r,{sd:90,c:0x6c060f,rc:0xd8231c,g:.42,sg:16}),L=2*H;
 const yuz=(x,z)=>{// kapalı kapağın üst yüzünün yüksekliği (yaklaşık): en yakın örnek
  const al=x*e1[0]+z*e1[1],n0=x*e2[0]+z*e2[1],sd=n0<0?-1:1;let en=9,Y=Yk;for(let j=0;j<=B;j++)for(let i=0;i<=16;i++){const p=nk(i/8-1,j/B,sd,0,0),d=(p[0]-x)**2+(p[2]-z)**2;if(d<en){en=d;Y=p[1]}}return Y};
 const P=[];{seed(123);const kon=[];for(let i=0;i<K.n;i++){let x,z,y,ok=0;const ust=i<K.n*.62;for(let d=0;d<60&&!ok;d++){const h=rnd()*TAU,q=Math.sqrt(rnd())*(R-.13);x=Math.cos(h)*q;z=Math.sin(h)*q;if(ust){y=yuz(x,z)+r*1.05+Math.pow(rnd(),1.7)*(H-.4)}else y=-H+rnd()*(H+Yk-D-.42);ok=y<H&&kon.every(k=>(k[0]-x)**2+(k[1]-y)**2+(k[2]-z)**2>(r*1.25)**2)}kon.push([x,y,z]);P.push([x,y,z,.22+.12*rnd()])}}
 isik(s,0xffe4d4,2.4,[-2.5,4,4.5]);isik(s,0xff6a5a,1.5,[4,0,-3]);isik(s,0xffc0a0,.8,[3,2,4]);const li=nok(s,0xff9a80,3.2,[0,-1,1.9],4),lu=nok(s,0xffb8a0,1.6,[0,1.3,1.9],4);
 const oyna=f=>f<.5?ss(.0,.13,f):1-ss(.5,.64,f);
 return{s,nokta:n=>V(0,Yk,0),upd(t,f,e,cam){f=mod(f,1);const o=oyna(f);for(const c of kp){let k=0;const kn=[];for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const p=nk(i/A*2-1,j/B,c.sd,o,t);c.p[k++]=p[0];c.p[k++]=p[1];c.p[k++]=p[2];if(j==B&&i%2==0)kn.push(V(...p))}c.q.attributes.position.needsUpdate=true;c.q.computeVertexNormals();c.kn.geometry.dispose();c.kn.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kn),44,.013,7,false)}
  const git=ss(.03,.5,f)*.55+.45*clamp((f-.03)/.47),dus=ss(.5,.74,f);for(let i=0;i<K.n;i++){const p=P[i],q=K.q[i];let y=f<.5?p[1]+(L+p[3])*git:p[1]+p[3]*(1-dus);y=mod(y+H,L)-H;let al=p[0]*e1[0]+p[2]*e1[1],n=p[0]*e2[0]+p[2]*e2[1];
   if(f<.5){const w=ss(Yk-D-.35,Yk-D+.15,y)*(1-ss(Yk+.1,Yk+.6,y)),mx=.44+.0*o;const al2=al*.8,nm=Math.min(Math.abs(n),mx*Math.sqrt(Math.max(0,1-(al2/R)**2)))*Math.sign(n);const gir=ss(0,.05,git)*1;al=lerp(al,al2,w*gir);n=lerp(n,nm,w*gir)}
   const sal=.012*Math.sin(t*1.7+q[3]*3),k=ss(-H,-H+.4,y)*(1-ss(H-.4,H,y)),w=(f<.5?git:1-.06*dus)*TAU;K.put(i,al*e1[0]+n*e2[0]+sal,y+sal*.5,al*e1[1]+n*e2[1],q[3]+Math.round(q[5]*3)*w,q[4]+Math.round(q[6]*3)*w,k)}K.bit();li.intensity=2.4+2*o;
  cam.fov=38;const a=lerp(-.16,.14,e);cam.position.set(Math.sin(a)*6.1,2.15,Math.cos(a)*6.1);cam.lookAt(0,-.36,0)}}}
