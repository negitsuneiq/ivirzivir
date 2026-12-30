// B) Dikkat + cevap üretimi (satır 4-8). 1 birim = 1 blok yüksekliği. Zemin y=0.
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,cv,tex,noiseCv,V,std,mesh,glow,points} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
for(const[w,u]of[[900,'font.otf'],[800,'font8.otf']]){try{const f=new FontFace('Inter',`url(${u})`,{weight:String(w)});await f.load();document.fonts.add(f)}catch(e){console.error('font',e)}}
const SARI=0xffc61e,TURK=0x35d6d0,MAVI=0x8cc8ff,PI=Math.PI;
const rb=(w,h,d,r=.05,s=3)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01));
const olc=(()=>{const g=cv(8,8,()=>{}).getContext('2d');return(y,f)=>{g.font=f;return g.measureText(y).width}})();
/* ---------- blok: mat akrilik, içten ışıklı. q.isik(0..), q.bant(x|null), q.w ---------- */
function blokMat(renk){const c=new THREE.Color(renk),U={uG:{value:1},uB:{value:-99},uS:{value:0},uW:{value:1}};
 const m=std(c.clone().multiplyScalar(.62).lerp(new THREE.Color(c.r*c.r,c.g*c.g,c.b*c.b),.55),.36,0,{envMapIntensity:.5});m.userData.U=U;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vL;uniform float uG,uB,uS,uW;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float fr=pow(1.-nv,2.2);vec2 e=vec2(vL.x/uW,vL.y);float ic=exp(-dot(e*vec2(1.5,2.1),e*vec2(1.5,2.1)));
  vec3 C=diffuseColor.rgb*1.15;diffuseColor.rgb*=mix(.25,1.,clamp(uG,0.,1.));
  totalEmissiveRadiance+=C*uG*(.12+.26*ic+.16*smoothstep(.1,-.5,vL.y)+.95*fr)+vec3(.8,.9,1.)*fr*.10*uG;
  float b=exp(-pow((vL.x+vL.y*.35-uB)*2.3,2.));totalEmissiveRadiance+=(C*1.6+vec3(.55,.75,.9))*b*uS;}`)};return m}
export function blok(yazi,renk,{h=1}={}){const q=new THREE.Group(),F='900 150px Inter',P=256*.98,tw=olc(yazi,F)/P,w=Math.max(1.15,tw+.62),m=blokMat(renk);m.userData.U.uW.value=w;
 q.govde=mesh(rb(w,1,.5,.16,5),m,null,q);const W=Math.ceil((w-.1)*256),koyu=new THREE.Color(renk).multiplyScalar(.13).getStyle();
 const c=cv(W,256,g=>{g.font=F;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.shadowColor=koyu;g.shadowBlur=20;g.shadowOffsetY=5;g.strokeStyle=koyu;g.lineWidth=15;g.globalAlpha=.8;g.strokeText(yazi,W/2,171);g.globalAlpha=1;g.shadowColor='transparent';g.fillStyle='#fff';g.fillText(yazi,W/2,171)});
 const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;q.yazi=new THREE.Mesh(new THREE.PlaneGeometry(w-.1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));q.yazi.position.z=.256;q.yazi.renderOrder=2;q.add(q.yazi);
 q.scale.setScalar(h);q.w=w*h;const U=m.userData.U;q.isik=v=>{U.uG.value=v;q.yazi.material.color.setScalar(lerp(.62,1,clamp(v*1.25)))};
 q.bant=(u,g=1)=>{U.uB.value=lerp(-w*.5-1.2,w*.5+1.2,u);U.uS.value=u<=0||u>=1?0:g};return q}
/* ---------- makine dünyası ---------- */
function dunya(env,o={}){const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.34;const SIS=new THREE.Color(0x173055);s.fog=new THREE.Fog(SIS,22,80);
 const gok=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.0033,.0103,.0368),vec3(.0016,.004,.015),pow(clamp(y*2.4,0.,1.),.6));c+=vec3(.012,.045,.115)*exp(-y*9.)*(.45+.55*exp(-v.x*v.x*7.));vec2 q=v.xy*70.;float z=h(floor(q));c+=vec3(.4,.65,1.)*step(.985,z)*smoothstep(.4,0.,length(fract(q)-.5))*.35;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));gok.frustumCulled=false;gok.renderOrder=-10;s.add(gok);
 // yansıtan zemin: düşük çözünürlüklü ayna + bulanıklık
 const z=new Reflector(new THREE.PlaneGeometry(500,500),{textureWidth:324,textureHeight:576,clipBias:.002,multisample:0,shader:{name:'zemin',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},hl:{value:new THREE.Vector4(...(o.halka||[0,0,6,1]))}},
  vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec4 hl;varying vec4 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float q(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float cz(float d,float e){return smoothstep(e*1.6,0.,abs(d));}
  void main(){vec2 p=u.xy/u.w;float n=q(w.xz*1.3)*.6+q(w.xz*4.)*.4;vec3 r=vec3(0.);float a=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float g=exp(-float(i*i+j*j)*.28);r+=min(texture2D(tDiffuse,p+vec2(float(i)*.0036,float(j)*.0042)*(.7+.8*n)).rgb,vec3(3.))*g;a+=g;}r/=a;
  float D=length(w-cameraPosition),L=length(w.xz-hl.xy);vec3 V=normalize(cameraPosition-w);float F=.30+.6*pow(1.-V.y,3.);
  vec3 c=vec3(.0030,.0078,.021)*(.75+.5*n)+vec3(.0055,.019,.05)*exp(-L*L/(hl.z*hl.z*2.2));c+=r*F*(.75+.35*n);
  float e=.0012*D+.012;vec3 B=vec3(.10,.34,.62);float A=atan(w.z-hl.y,w.x-hl.x);c+=B*hl.w*(cz(L-hl.z,e)*.55+cz(L-hl.z*1.12,e*.7)*.35*step(.35,fract(A*7.64))+cz(L-hl.z*1.7,e)*.16+cz(L-hl.z*2.6,e)*.10)*exp(-D*.012);
  float ray=cz((fract(A*3.8197+.5)-.5)*L/3.8197,e*.7)*smoothstep(hl.z*1.12,hl.z*1.3,L)*.13;c+=B*ray*hl.w;
  c=mix(c,vec3(.0033,.0103,.0368)+vec3(.005,.020,.054),1.-exp(-pow(D/62.,2.)));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}});z.rotation.x=-PI/2;s.add(z);
 // uzakta sönük blok yığınları (derinlik)
 seed(o.sd||31);const N=150,im=new THREE.InstancedMesh(rb(1,1,.5,.1,2),std(0x2c4f86,.45,.1,{emissive:0x12305f,emissiveIntensity:.5}),N),d=new THREE.Object3D(),C=new THREE.Color();let k=0,yer=[];while(k<N){const a=rnd()*PI*2,R=17+rnd()*46,x=Math.cos(a)*R,zz=Math.sin(a)*R-4;if(zz>-9&&Math.abs(x)<12){rnd();continue}const n=1+Math.floor(rnd()*rnd()*6),w=1.6+rnd()*2.4,H=1+rnd()*.7,yaw=(rnd()-.5)*.5;for(let j=0;j<n&&k<N;j++,k++){d.position.set(x+(rnd()-.5)*.5,H*(j+.5),zz);d.rotation.set(0,yaw+(rnd()-.5)*.15,0);d.scale.set(w*(1-.08*j),H*.97,H*1.6);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,C.setHSL(.6-.06*rnd(),.55,.35+rnd()*.35))}if(rnd()<.35)yer.push([x,H*n+.4,zz])}im.frustumCulled=false;s.add(im);
 for(const p of yer.slice(0,14)){const g=glow(0x4f9be8,1.6+Math.abs(p[2])*.03,s);g.position.set(...p);g.material.opacity=.3}
 const toz=points(170,()=>{return[(rnd()-.5)*20,rnd()*11,(rnd()-.5)*20]},0x9ccaff,.09,s,.55);
 const a=new THREE.DirectionalLight(0xfff0dc,2.5);a.position.set(-6,12,11);a.castShadow=true;a.shadow.mapSize.set(2048,2048);const c=a.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.near=1;c.far=40;a.shadow.bias=-.0004;a.shadow.normalBias=.02;a.shadow.radius=5;s.add(a,a.target);
 const ar=new THREE.DirectionalLight(0x3f8cff,2.2);ar.position.set(7,6,-10);s.add(ar);s.add(new THREE.HemisphereLight(0x6fa2ec,0x0a1530,.75));
 {const f=z.onBeforeRender;z.onBeforeRender=(...a)=>{toz.visible=gok.visible=false;f.apply(z,a);toz.visible=gok.visible=true}}
 s.userData.toz=t=>{toz.position.set(Math.sin(t*.13)*.5,Math.sin(t*.21)*.35,Math.cos(t*.11)*.5)};return s}
// F noktası ekranın üstten (1-ny)/2 oranında durur
function kam(cam,F,d,yaw,pitch,fov=46,ny=.26){cam.fov=fov;cam.up.set(0,1,0);cam.position.set(F.x+Math.sin(yaw)*Math.cos(pitch)*d,F.y+Math.sin(pitch)*d,F.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(F);cam.rotateX(-Math.atan(ny*Math.tan(fov*PI/360)))}
/* ışık bağı: b.set(uzama 0..1, t, güç) ; akış A->B */
const BV='varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',BF=`varying vec2 u;varying vec3 n,v;uniform float k,t,g,f;uniform vec3 c;void main(){if(u.x>k)discard;float a=clamp(dot(normalize(n),normalize(v)),0.,1.);float s=fract(u.x*1.0-t*.55+f),p=exp(-pow((s-.5)*7.,2.));float uc=exp(-(k-u.x)*16.)*step(k,.995);float I=(pow(a,2.5)*.30+pow(a,14.)*.75)*(.95+1.4*p+2.2*uc)*g;I*=smoothstep(0.,.03,u.x);gl_FragColor=vec4(mix(c,vec3(1.),pow(a,14.)*.5*(p+uc))*I,1.);
 #include <colorspace_fragment>
 }`;
function bag(par,A,B,yuk,renk=MAVI,r=.085,faz=0){const M=A.clone().lerp(B,.5);M.y+=yuk;const e=new THREE.QuadraticBezierCurve3(A,M,B),m=new THREE.ShaderMaterial({uniforms:{k:{value:0},t:{value:0},g:{value:1},f:{value:faz},c:{value:new THREE.Color(renk)}},vertexShader:BV,fragmentShader:BF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const q=new THREE.Mesh(new THREE.TubeGeometry(e,40,r,8,false),m);q.renderOrder=4;par.add(q);q.e=e;q.set=(k,t,g=1)=>{q.visible=k>.002&&g>.002;m.uniforms.k.value=k>=1?1.01:k;m.uniforms.t.value=t;m.uniforms.g.value=g};return q}
const koyuMat=()=>std(0x10264c,.36,.2,{envMapIntensity:.8});
const serit=(w,h,d,p,par,renk=0x4fa8ff)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:renk}));q.position.set(...p);par.add(q);return q};
/* zemine vuran ışık lekesi */
const leke=(par,renk,w,d,p)=>{const g=glow(renk,1),q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:g.material.map,color:renk,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.4,fog:false}));q.rotation.x=-PI/2;q.position.set(...p);q.renderOrder=1;par.add(q);return q};

/* ================= satır 4 başı ================= */
export function bakis(env){const s=dunya(env,{halka:[0,0,5.7,1]});
 const pl=mesh(new THREE.CylinderGeometry(4.9,5.05,.3,96),koyuMat(),[0,.15,0],s);const cem=new THREE.Mesh(new THREE.TorusGeometry(4.91,.035,8,120),new THREE.MeshBasicMaterial({color:0x58b4ff}));cem.rotation.x=PI/2;cem.position.y=.3;s.add(cem);
 const Y=.3,T=[['Gök',-1.75,-3.3],['yüzü',1.55,-3.3],['neden',0,.0],['mavi',-1.3,3.2],['?',1.95,3.2]],B=T.map(([y,x,z])=>{const b=blok(y,SARI,{h:1.36});b.position.set(x,Y+.68,z);s.add(b);b.l=leke(s,SARI,b.w*1.9,2.6,[x,Y+.012,z+.35]);return b});
 const S=[[0,1],[1,2],[2,3],[3,4],[0,2],[2,4],[0,3],[1,4]],L=S.map(([a,b],i)=>{const A=B[a],C=B[b],p=A.position.clone(),q=C.position.clone();let yuk;
  if(i==0){p.y=q.y=Y+1.36;p.x+=.3;q.x-=.3;yuk=1.5}else if(i==3){p.x+=A.w/2;q.x-=C.w/2;p.z=q.z=3.3;yuk=0}else{p.y=Y+.08;p.z+=.5;q.y=Y+1.15;const dx=q.x-p.x;p.x+=clamp(dx,-1,1)*A.w*.28;q.x-=clamp(dx,-1,1)*C.w*.28;if(i>5){p.x=A.position.x+Math.sign(A.position.x)*A.w*.38;q.x=C.position.x+Math.sign(C.position.x)*C.w*.4}yuk=i>5?.6:.45}
  return bag(s,p,q,yuk,i%3==1?0xbfe2ff:MAVI,.145,i*.37)});
 const pt=B.map(b=>{const g=glow(0xbfe2ff,.8,s);g.position.copy(b.position);g.position.y=Y+1.4;return g});
 return{s,nokta:a=>{const i=T.findIndex(x=>x[0]==a);return i<0?V(0,3,-2.3):B[i].position.clone().setY(Y+1.3)},
 upd(t,kBag,k,cam){kBag=clamp(kBag);k=clamp(k);s.userData.toz(t);
  // her blok sırayla komşularına döner ("birbirine bakıyor")
  B.forEach((b,i)=>{let yaw=0,isk=0;S.forEach(([a,c],j)=>{if(a!=i&&c!=i)return;const kk=ss(j*.075,j*.075+.26,kBag),o=B[a==i?c:a].position,ac=clamp(Math.atan2(o.x-b.position.x,Math.abs(o.z-b.position.z)+2.2),-.6,.6),g=Math.sin(kk*PI);yaw+=ac*g*.55;isk=Math.max(isk,kk)});
   b.rotation.y=clamp(yaw,-.5,.5)+Math.sin(t*.9+i*1.7)*.035;const ziy=Math.sin(t*3.2+i*1.9)*.08;b.isik(.62+.5*isk+ziy*isk);const w=((t*.42+i*.21)%1+1)%1;b.bant(w*1.6,.35*isk);b.l.material.opacity=.13+.2*isk;pt[i].material.opacity=.75*isk;pt[i].scale.setScalar(.9+.35*isk+ziy)});
  L.forEach((l,j)=>l.set(ss(j*.075,j*.075+.26,kBag),t,j<4?2:1.7));cem.material.color.setHex(0x58b4ff).multiplyScalar(.45+.55*kBag);
  kam(cam,V(0,.9,0),lerp(18,16.8,ss(0,1,k)),lerp(-.17,.14,k),lerp(.62,.56,k),46,.23)}}}

/* ================= satır 4-5: yüz ================= */
const rozet=(f)=>cv(512,512,g=>{const r=g.createRadialGradient(256,256,60,256,256,246);r.addColorStop(0,'rgba(20,52,104,.97)');r.addColorStop(1,'rgba(9,26,60,.97)');g.fillStyle=r;g.beginPath();g.arc(256,256,238,0,7);g.fill();g.lineWidth=16;g.strokeStyle='#a9dcff';g.stroke();f(g)});
function yuzucu(){const q=new THREE.Group(),ten=std(0xd9a074,.6),bone=std(0xffffff,.35);const g=mesh(new THREE.CapsuleGeometry(.17,.62,6,14),ten,[-.45,.02,0],q);g.rotation.z=PI/2+.08;mesh(new THREE.SphereGeometry(.2,20,16),ten,[.2,.13,0],q);mesh(new THREE.SphereGeometry(.212,20,12,0,7,0,1.5),bone,[.19,.15,0],q).rotation.z=.35;mesh(new THREE.CapsuleGeometry(.178,.2,6,14),std(0x1d3f9a,.6),[-.72,0,0],q).rotation.z=PI/2+.08;
 q.kol=[1,-1].map(y=>{const k=new THREE.Group();k.position.set(-.08,.06,y*.2);const m=mesh(new THREE.CapsuleGeometry(.065,.55,4,10),ten,[.32,0,0],k);m.rotation.z=PI/2;mesh(new THREE.SphereGeometry(.085,10,8),ten,[.68,0,0],k);q.add(k);return k});
 q.bac=[1,-1].map(y=>{const k=new THREE.Group();k.position.set(-.85,0,y*.09);const m=mesh(new THREE.CapsuleGeometry(.075,.55,4,10),ten,[-.3,0,0],k);m.rotation.z=PI/2;q.add(k);return k});
 q.kop=[0,1,2,3,4].map(()=>{const p=mesh(new THREE.SphereGeometry(.07,10,8),std(0xffffff,.5,0,{emissive:0x9fd4ff,emissiveIntensity:.35}),null,q);return p});
 q.set=t=>{q.kol.forEach((k,i)=>k.rotation.z=-(t*4.2+i*PI));q.bac.forEach((k,i)=>k.rotation.z=Math.sin(t*11+i*PI)*.2);q.kop.forEach((p,i)=>{const u=((t*1.9+i*.2)%1+1)%1;p.position.set(-1.4-u*.22,.02+Math.sin(u*PI)*.3,Math.sin(i*2.4)*.2*(1+u));p.scale.setScalar(1.25*Math.sin(u*PI)+.01)})};return q}
export function yuz(env){const s=dunya(env,{halka:[-.5,.6,6.6,1],sd:44});
 const y=blok('yüz',SARI,{h:1.3}),de=blok('denizde',MAVI,{h:1.12}),li=blok('lira',MAVI,{h:1.12});const G=.2,xd=-(y.w/2+G+de.w/2),xl=y.w/2+G+li.w/2;s.add(y,de,li);
 // ortak kaide
 const ka=mesh(rb(de.w+li.w+y.w+1,.95,1.4,.1),koyuMat(),[(xd-de.w/2+xl+li.w/2)/2,.475,0],s),Y=.95;serit(ka.geometry.parameters.width-.3,.035,.02,[ka.position.x,.82,.705],s);
 y.position.set(0,Y+.65,0);const ly=leke(s,SARI,5.5,3.4,[0,.03,1.5]);
 /* deniz havuzu */
 const hv=new THREE.Group();hv.position.set(xd+.62,0,2.95);s.add(hv);const HW=4.3,HD=2.9,cer=koyuMat();
 for(const[w,d,x,z]of[[HW+.36,.18,0,HD/2+.09],[HW+.36,.18,0,-HD/2-.09],[.18,HD,HW/2+.09,0],[.18,HD,-HW/2-.09,0]])mesh(rb(w,.62,d,.05),cer,[x,.31,z],hv);serit(HW,.03,.02,[0,.5,HD/2+.186],hv,0x35c8ff);
 const sg=new THREE.PlaneGeometry(HW,HD,56,36);sg.rotateX(-PI/2);const su=mesh(sg,new THREE.MeshPhysicalMaterial({color:0x1287c4,roughness:.14,metalness:.05,emissive:0x0a5fa8,emissiveIntensity:.45,envMapIntensity:1.5,vertexColors:true}),[0,.5,0],hv);sg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(sg.attributes.position.count*3).fill(1),3));
 const dal=(x,z,t)=>.1*Math.sin(x*2.1+t*2.2+z*.6)+.055*Math.sin(x*4.1-z*2.7+t*3.1)+.04*Math.sin(z*5.3+x*1.3-t*2.6),yz=yuzucu();yz.scale.setScalar(.9);hv.add(yz);
 /* paralar */
 const pr=new THREE.Group();pr.position.set(xl+.0,0,2.75);s.add(pr);const al=std(0xe9b23c,.3,.95,{envMapIntensity:2.6,emissive:0x6b4205,emissiveIntensity:.45}),py=cv(512,512,g=>{g.fillStyle='#e9b645';g.fillRect(0,0,512,512);g.strokeStyle='#9a6a12';g.lineWidth=12;g.beginPath();g.arc(256,256,214,0,7);g.stroke();for(let i=0;i<60;i++){const a=i/60*6.283;g.fillStyle='#a87719';g.beginPath();g.arc(256+Math.cos(a)*233,256+Math.sin(a)*233,6,0,7);g.fill()}g.font='900 190px Inter';g.textAlign='center';g.lineWidth=16;g.lineJoin='round';g.strokeStyle='#fff0b8';g.strokeText('100',252,318);g.fillStyle='#6d4504';g.fillText('100',256,322)}),yt=tex(py);
 const para=(R,h)=>{const q=new THREE.Group(),e=mesh(new THREE.CylinderGeometry(R,R,h,64),al,null,q);e.rotation.x=PI/2;mesh(new THREE.TorusGeometry(R*.965,h*.32,10,64),al,[0,0,h*.42],q);const f=mesh(new THREE.CircleGeometry(R*.94,48),new THREE.MeshStandardMaterial({map:yt,roughness:.36,metalness:.55,envMapIntensity:2,emissive:0xffffff,emissiveMap:yt,emissiveIntensity:.22}),[0,0,h/2+.006],q);f.castShadow=false;return q};
 const bp=para(1.05,.22);pr.add(bp);const yig=[];for(const[x,z,n]of[[-.95,-.8,4],[.85,-.85,6],[1.2,.2,2]])for(let i=0;i<n;i++){const p=para(.5,.15);p.rotation.set(-PI/2,0,i*1.3+x);p.position.set(x+Math.sin(i*2.2)*.035,.075+i*.152,z);pr.add(p);yig.push(p)}
 const lp=leke(s,0xffc04a,5,3.6,[pr.position.x,.02,pr.position.z+.4]),ld=leke(s,0x2fa8ff,8,5,[hv.position.x,.02,hv.position.z+.6]);
 /* anlam rozeti */
 const RZ=[rozet(g=>{g.font='900 330px Inter';g.textAlign='center';g.fillStyle='#ffd23f';g.fillText('?',256,374)}),
  rozet(g=>{g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';g.fillStyle='#fff';g.beginPath();g.arc(352,206,40,0,7);g.fill();g.lineWidth=44;g.beginPath();g.moveTo(128,262);g.lineTo(238,206);g.lineTo(190,142);g.lineTo(272,120);g.stroke();g.beginPath();g.moveTo(238,206);g.lineTo(300,262);g.stroke();g.strokeStyle='#49c4ff';g.lineWidth=26;for(const Y of[318,378]){g.beginPath();for(let x=96;x<=416;x+=8)g.lineTo(x,Y+Math.sin((x-96)/320*PI*6)*15);g.stroke()}}),
  rozet(g=>{g.font='900 190px Inter';g.textAlign='center';g.fillStyle='#ffd873';g.fillText('100',252,324)})].map((c,i)=>{const T=tex(c),q=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.3),new THREE.MeshBasicMaterial({map:T,transparent:true,toneMapped:false,depthWrite:false}));q.renderOrder=6;s.add(q);return q}),rp=V(0,4.05,0),rh=glow(0x5fb4ff,4.6,s);rh.position.copy(rp).z=-.3;
 const sap=bag(s,V(0,Y+1.3,0),V(0,2.95,0),0,0xffe08a,.07);
 const bd=[0,1,2].map(i=>bag(s,V(xd+(i-1)*.95,Y+1.12,0),V(-.3+i*.18,Y+1.3,0),1.15+.3*(1-i)+.25,0x7fd0ff,.1,i*.33)),bl=[0,1,2].map(i=>bag(s,V(xl+(i-1)*.55,Y+1.12,0),V(.3-i*.18,Y+1.3,0),1.05+.25*i,0xffd58a,.1,i*.33));
 return{s,nokta:a=>a=='denizde'?V(xd,Y+1.3,0):a=='lira'?V(xl,Y+1.3,0):a=='rozet'?V(0,5.3,0):V(0,Y+1.4,0),
 upd(t,kDeniz,kSayi,kCoz,k,cam){[kDeniz,kSayi,kCoz,k]=[kDeniz,kSayi,kCoz,k].map(v=>clamp(v));s.userData.toz(t);
  const D=eo(0,.6,kDeniz),S=eo(0,.6,kSayi),c1=ss(.08,.32,kCoz)*(1-ss(.46,.6,kCoz)),c2=ss(.5,.78,kCoz),fD=Math.max(kDeniz*(1-ss(0,.4,kSayi))*(1-ss(0,.15,kCoz)),c1),fS=Math.max(ss(.2,.7,kSayi)*(1-ss(0,.2,kCoz)),c2);
  de.visible=D>.001;de.position.set(xd-(1-D)*5,Y+.56+Math.sin(D*PI)*.25,0);de.isik(.4+.75*fD);de.bant(((t*.6)%1+1)%1*1.3,.5*fD);
  li.visible=S>.001;li.position.set(xl+(1-S)*5,Y+.56+Math.sin(S*PI)*.25,0);li.isik(.4+.75*fS);li.bant(1-((t*.6)%1+1)%1*1.3,.5*fS);
  const nab=.06*Math.sin(t*3.4);y.isik(1+nab+.35*Math.max(c1,c2));y.rotation.y=Math.sin(t*1.1)*.05*(1-kCoz)+(-.16*fD+.16*fS);y.bant(c1>c2?ss(.2,.42,kCoz):1-ss(.68,.95,kCoz),.9);
  // deniz
  const h=eo(.15,.85,kDeniz);hv.visible=h>.001;hv.scale.setScalar(Math.max(.01,h+.09*Math.sin(clamp(h)*PI)));su.material.emissiveIntensity=.2+.4*fD;ld.material.opacity=.3*h*(.3+.7*fD);
  if(hv.visible){const p=sg.attributes.position,C=sg.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.min(1,(HW/2-Math.abs(x))*4,(HD/2-Math.abs(z))*4),H=dal(x,z,t);p.setY(i,H*(.35+.65*e));const f=ss(.12,.24,H+.05*noise(x*6+t,z*6));C.setXYZ(i,.75+1.6*f+H,.85+1.0*f+H,1+.5*f)}p.needsUpdate=C.needsUpdate=true;sg.computeVertexNormals();
   const a=t*.55+.9,x=Math.sin(a)*.5-.05,z=Math.sin(a*2)*.14+.1,dx=Math.cos(a)*.5,dz=Math.cos(a*2)*.28;yz.position.set(x,.56+dal(x,z,t),z);yz.rotation.set(0,Math.atan2(-dz,dx),Math.sin(t*2.2)*.07);yz.set(t)}
  // para
  const q=eo(.15,.9,kSayi);pr.visible=q>.001;bp.position.set(-.05,1.05+(1-q)*5,.45);bp.rotation.set(-.08,(1-q)*7+Math.sin(t*1.3)*.28,0);yig.forEach((p,i)=>{const e=ss(.1+i*.045,.4+i*.045,kSayi);p.visible=e>.01;p.position.y=.075+(i<4?i:i<10?i-4:i-10)*.152+(1-e)*3.5});lp.material.opacity=.32*q*(.3+.7*fS);ly.material.opacity=.3;
  // rozet
  const w=[1-ss(.45,.6,kDeniz),0,0];w[2]=Math.max(ss(.5,.65,kSayi)*(1-ss(.0,.06,kCoz)),ss(.6,.7,kCoz));w[1]=ss(.45,.6,kDeniz)*(1-w[2])*(1-(ss(.5,.65,kSayi)*(1-ss(0,.06,kCoz))));const net=Math.max(c1,c2);
  RZ.forEach((r,i)=>{const v=w[i];r.visible=v>.01;r.position.copy(rp);r.position.y+=Math.sin(t*1.6)*.07;r.position.z=.02*i;const u=(.86+.2*net)*(.6+.4*v);r.scale.set(u*Math.max(.02,Math.sin(v*PI/2)),u,1);r.quaternion.copy(cam.quaternion);r.material.opacity=v*(i?(.9+.1*net):1)});rh.material.opacity=.25+.45*net;rh.material.color.setHex(0x5fb4ff).lerp(new THREE.Color(0xffc24a),w[2]);sap.set(1,t,.8+.6*net);
  bd.forEach((b,i)=>b.set(Math.max(ss(.5+i*.08,.8+i*.08,kDeniz)*(kCoz>0?0:1),kCoz>0?ss(.1+i*.04,.3+i*.04,kCoz):0),t*1.6,Math.max(.55*fD,1.6*c1)));bl.forEach((b,i)=>b.set(Math.max(ss(.5+i*.08,.8+i*.08,kSayi)*(kCoz>0?0:1),kCoz>0?ss(.48+i*.05,.7+i*.05,kCoz):0),t*1.6,Math.max(.55*fS,1.6*c2)));
  // kamera: yüz -> denizde yüz -> yüz lira -> geniş
  const a=ss(0,.55,kDeniz),b=ss(0,.55,kSayi),c=ss(0,.24,kCoz),m=(p,q,r,u)=>lerp(lerp(lerp(p,q,a),r,b),u,c);
  kam(cam,V(m(0,xd*.5-.45,xl*.55,(xd-de.w/2+xl+li.w/2)/2+.4),m(2.75,1.9,2.0,2.3),m(0,1,.8,.8)),m(11,15.8,13.6,20)-k*.5,m(-.18,-.1,.14,.0)+.05*Math.sin(t*.35),m(.17,.33,.3,.3),46,.27)}}}

/* ---------- basamaklı sahne (aday + döngü ortak) ---------- */
const BH=1.36,BD=1.15,B0=.55;
function basamak(s,n,w,z0){const m=koyuMat(),L=[];for(let i=0;i<n;i++){const h=B0+i*BH,z=z0-i*BD;mesh(rb(w,h,BD+(i<n-1?.1:.35),.06),m,[0,h/2,z-(i<n-1?.05:.17)],s);L.push(serit(w-.24,.035,.02,[0,h-.13,z+BD/2+.004],s))}return{y:i=>B0+i*BH,z:i=>z0-i*BD+.12,L}}

/* ================= satır 6-7: aday ================= */
export function aday(env){const s=dunya(env,{halka:[0,1.5,6.4,1],sd:57}),W=8.8,BS=basamak(s,4,W,0);
 const A=[['Güneş',.62,3],['Hava',.21,2],['Çünkü',.16,1],['Patates',.01,0]],X0=-3.6,BX=0,BL=3.0;
 const Q=A.map(([ad,p,i])=>{const b=blok(ad,TURK,{h:1.12});s.add(b);const r={b,p,i,x:X0+b.w/2,y:BS.y(i)+.56,z:BS.z(i)};
  const kap=mesh(new THREE.CapsuleGeometry(.2,BL,8,20),new THREE.MeshStandardMaterial({color:0x6fa8e8,roughness:.15,transparent:true,opacity:.2,depthWrite:false}),[BX+BL/2,r.y-.18,r.z],s);kap.rotation.z=PI/2;kap.castShadow=false;r.kap=kap;
  r.dol=new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,1,20),new THREE.MeshBasicMaterial({color:MAVI}));r.dol.rotation.z=PI/2;s.add(r.dol);r.uc=glow(0xbfe2ff,1.2,s);
  r.c=cv(320,144,()=>{});r.t=tex(r.c);r.pl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.675),new THREE.MeshBasicMaterial({map:r.t,transparent:true,depthWrite:false,toneMapped:false}));r.pl.renderOrder=5;s.add(r.pl);r.son=-1;r.l=leke(s,TURK,b.w*1.5,1.1,[r.x,BS.y(i)+.012,r.z]);return r});
 const yaz=(r,v,g)=>{const a=v+'|'+g;if(r.son==a)return;r.son=a;const c=r.c.getContext('2d');c.clearRect(0,0,320,144);c.font='900 112px Inter';c.textAlign='left';c.lineJoin='round';c.lineWidth=14;c.strokeStyle='rgba(4,14,36,.85)';c.strokeText('%'+v,12,112);c.fillStyle=g?'#ffffff':'#a9d4ff';c.fillText('%'+v,12,112);r.t.needsUpdate=true};
 // cevap tepsisi
 const TZ=2.75,TY=.44,tp=new THREE.Group();tp.position.z=TZ;s.add(tp);mesh(rb(7.9,.44,1.6,.09),koyuMat(),[0,.22,0],tp);
 const cer=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.3),new THREE.MeshBasicMaterial({map:tex(cv(1400,200,g=>{g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.setLineDash([30,24]);g.beginPath();g.roundRect(10,10,1380,180,40);g.stroke()})),color:TURK,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));cer.rotation.x=-PI/2;cer.position.y=.45;tp.add(cer);
 const et=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.32),new THREE.MeshBasicMaterial({map:tex(cv(600,80,g=>{g.font='900 62px Inter';g.textAlign='center';g.fillStyle='#8ff0ea';g.letterSpacing='14px';g.fillText('CEVAP',307,62)})),transparent:true,depthWrite:false}));et.position.set(-2.4,.21,.806);tp.add(et);
 const HX=X0+Q[0].b.w/2+.1,im=new THREE.Group();const ib=new THREE.Mesh(rb(.13,1,.13,.06),new THREE.MeshBasicMaterial({color:0x9ffaf4}));im.add(ib);const ig=glow(TURK,2.6,im);s.add(im);const tl=leke(s,TURK,6,3,[HX,TY+.02,TZ+.3]);
 const hl=new THREE.Mesh(new THREE.RingGeometry(.86,1,64),new THREE.MeshBasicMaterial({color:0xa8fff8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));hl.rotation.x=-PI/2;hl.position.set(HX,TY+.03,TZ);s.add(hl);
 return{s,nokta:a=>a=='cevap'?V(0,1.3,TZ):a=='puan'?V(BX+BL,BS.y(3)+.9,BS.z(3)):(q=>q?V(q.x,q.y+.6,q.z):V(0,6,-3))(Q.find((r,i)=>A[i][0]==a)),
 upd(t,kAday,kSec,kEkle,k,cam){[kAday,kSec,kEkle,k]=[kAday,kSec,kEkle,k].map(v=>clamp(v));s.userData.toz(t);
  const tar=lerp(-.6,3.4,ss(0,.5,kSec)),sec=ss(.45,.6,kSec),dus=ss(.55,1,kSec),ek=ss(0,.78,kEkle);
  Q.forEach((r,j)=>{const g=r.i==3,u=eo((3-r.i)*.12,(3-r.i)*.12+.38,kAday),pu=ss(.4+(3-r.i)*.06,.82+(3-r.i)*.06,kAday),tara=kSec>0&&kSec<.6?Math.exp(-Math.pow((tar-r.i)*1.7,2)):0,d=g?0:dus,gor=u*(1-d);
   r.b.visible=gor>.004;r.b.position.set(r.x,r.y-1.25*(1-gor),r.z);r.b.rotation.set(0,Math.sin(t*1.1+j)*.03,0);r.b.scale.setScalar(1.12);r.b.isik(.5+.28*r.p*pu+.55*tara+(g?.7*sec:-.42*sec));r.b.bant(0);r.l.material.opacity=gor*(.16+.3*tara+(g?.3*sec*(1-ek):0));
   if(g){const y0=r.y,s1=Math.sin(ek*PI),lan=ss(.78,.86,kEkle)*(1-ss(.86,1,kEkle));r.b.position.set(lerp(r.x,HX,ek),lerp(y0,TY+.56,ek)+s1*1.5+Math.sin(sec*PI)*.0+.18*sec*(1-ek),lerp(r.z,TZ,ss(0,.8,ek)));r.b.rotation.x=s1*.16;r.b.scale.set(1.12*(1+.05*lan),1.12*(1-.09*lan),1.12);r.b.position.y-=.046*lan;r.b.bant(ss(.78,1,kEkle),1)}
   const L=Math.max(.02,r.p/.62*BL)*pu*(g?1-ss(0,.4,kEkle):1-d),go=u*(g?1-ss(0,.5,kEkle):1-d);r.kap.visible=go>.02;r.kap.material.opacity=.22*go;r.dol.visible=L>.01;r.dol.scale.set(1,Math.max(L,.01),1);r.dol.position.set(BX+L/2,r.y-.18,r.z);const cc=g&&sec>0?new THREE.Color(MAVI).lerp(new THREE.Color(0x6ffcf4),sec):new THREE.Color(MAVI);r.dol.material.color.copy(cc).multiplyScalar(g?1:.8-.3*sec);r.uc.visible=L>.01;r.uc.position.set(BX+L,r.y-.18,r.z+.15);r.uc.material.opacity=.7*pu*go;
   yaz(r,Math.round(r.p*100*pu),g&&kAday>.75);r.pl.visible=pu>.02&&go>.02;r.pl.material.opacity=clamp(pu*4)*go;r.pl.position.set(BX+.62,r.y+.33,r.z+.12);r.pl.quaternion.copy(cam.quaternion)});
  BS.L.forEach((l,i)=>l.material.color.setHex(0x4fa8ff).multiplyScalar(.4+.6*(i==3?1:1-dus)));
  // imleç
  const yan=.5+.5*Math.sin(t*6.5),ix=lerp(X0+.3,HX+Q[0].b.w/2+.4,ss(.7,.95,kEkle));im.position.set(ix,TY+.56,TZ);ib.scale.y=.9;ib.material.color.setHex(0x9ffaf4).multiplyScalar(.25+.75*ss(.25,.6,yan));ig.material.opacity=.15+.45*yan;cer.material.opacity=.65+.25*Math.sin(t*2.4);tl.material.opacity=.16+.35*ss(.78,.9,kEkle);
  const hh=ss(.76,1,kEkle);hl.visible=hh>0&&hh<1;hl.scale.set(1.2+hh*3,(1.2+hh*3)*.55,1);hl.material.opacity=(1-hh)*.9;
  const a=ss(0,.45,kAday),e=ss(.15,1,kEkle),m=(p,q,r)=>lerp(lerp(p,q,a),r,e);
  kam(cam,V(m(-1.2,-.1,-1.1),m(.9,3.1,1.4),m(TZ,0,1.7)),m(12.4,18,13.6)-k*.4,m(-.16,.07,-.08)+.035*Math.sin(t*.4),m(.24,.2,.24),46,m(.2,.24,.24))}}}

/* ================= satır 8: döngü ================= */
export function dongu(env){const s=dunya(env,{halka:[0,-1,7.2,1],sd:71}),BS=basamak(s,4,9,0);
 const SR=[['Güneş','ışığı'],['havada','saçılır.'],['En','çok','da'],['mavi','ışık.']],B=[];SR.forEach((r,j)=>{const bs=r.map(y=>blok(y,y=='mavi'?0x4d9dff:TURK,{h:1.18})),top=bs.reduce((a,b)=>a+b.w,0)+(bs.length-1)*.16;let x=-top/2;bs.forEach(b=>{b.x=x+b.w/2;x+=b.w+.16;b.y=BS.y(3-j)+.59;b.z=BS.z(3-j);b.sr=j;s.add(b);b.l=leke(s,b.x&&b===bs[0]&&j==3?0x4d9dff:TURK,b.w*1.5,1.1,[b.x,BS.y(3-j)+.012,b.z]);B.push(b)})});
 const N=B.length; // tur sınırları: ilk blok hazır, sonraki 8 tur gittikçe kısalır
 const su=[];{let a=0;for(let i=0;i<N-1;i++){su.push(a);a+=Math.pow(.8,i)}su.push(a);for(let i=0;i<N;i++)su[i]=su[i]/a*.93}
 // dönen ışık yolu
 const yol=new THREE.CatmullRomCurve3([...Array(48)].map((_,i)=>{const a=i/48*2*PI;return V(Math.sin(a)*4.02,3.75+Math.cos(a)*3.3,-1-Math.cos(a)*2.5)}),true),ym=new THREE.ShaderMaterial({uniforms:{p:{value:0},g:{value:1},e:{value:1}},vertexShader:BV,fragmentShader:`varying vec2 u;varying vec3 n,v;uniform float p,g,e;void main(){float a=clamp(dot(normalize(n),normalize(v)),0.,1.);float q=fract(p-u.x),I=pow(a,2.)*(.10+.35*(1.-e)+1.5*e*exp(-q*7.)*smoothstep(0.,.01,q));gl_FragColor=vec4(mix(vec3(.12,.5,.95),vec3(.6,1.,.98),exp(-q*12.)*e)*I*g,1.);
 #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const yo=new THREE.Mesh(new THREE.TubeGeometry(yol,200,.075,8,true),ym);yo.renderOrder=4;s.add(yo);const kb=glow(0xbffcff,2.2,s);
 const tara=new THREE.Mesh(new THREE.PlaneGeometry(9.4,.9),new THREE.MeshBasicMaterial({color:0x6fd8ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,map:tex(cv(16,128,g=>{const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'#000');r.addColorStop(.5,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,16,128)}))}));tara.renderOrder=5;s.add(tara);
 const im=new THREE.Mesh(rb(.12,1,.12,.05),new THREE.MeshBasicMaterial({color:0x9ffaf4}));s.add(im);
 return{s,sinir:su.slice(),nokta:a=>a=='son'?V(B[N-1].x,B[N-1].y+.6,B[N-1].z):V(B[0].x,B[0].y+.6,B[0].z),
 upd(t,kn,k,cam){kn=clamp(kn);k=clamp(k);s.userData.toz(t);let tur=0;while(tur<N-1&&kn>=su[tur+1])tur++;const bit=tur>=N-1,f=bit?1:(kn-su[tur])/(su[tur+1]-su[tur]),son=bit?ss(.93,1,kn):0;
  // f: 0-.55 hepsini tara, .5-1 yeni blok yerine iner
  const ts=ss(0,.58,f);
  B.forEach((b,i)=>{const var_=i<=tur,ye=i==tur+1&&!bit,u=ye?ss(.48,.92,f):var_?1:0;b.visible=u>.01;b.l.visible=b.visible;if(!b.visible){return}const dus=Math.pow(1-u,2);b.position.set(b.x,b.y-dus*1.5,b.z+dus*3.2);b.rotation.set(-dus*.5,Math.sin(t*1.1+i)*.02,0);b.scale.setScalar(1.18*(.55+.45*u));
   const yeni=i==tur&&i>0?1-ss(0,.5,f):ye?1:0;const by=(3-b.sr);b.bant(var_&&!bit?clamp(ts*2.1-b.sr*.24-.02):bit?ss(.0,1,clamp(son*1.8-b.sr*.25)):0,1.05);b.isik(.72+.45*yeni*u+.3*son);b.l.material.opacity=.2*u+.2*yeni});
  ym.uniforms.p.value=bit?0:ss(0,1,f)*.5+f*.5;const p=yol.getPointAt(((ym.uniforms.p.value%1)+1)%1);kb.position.copy(p);kb.material.opacity=.95*(1-son);ym.uniforms.e.value=1-son;
  tara.visible=!bit&&ts>.01&&ts<.99;const yy=lerp(6,.2,ts);tara.position.set(0,yy,BS.z(0)-(yy-1.0)/BH*BD+.42);tara.material.opacity=.5*Math.sin(ts*PI);tara.quaternion.copy(cam.quaternion);
  const sb=B[tur];const sn=!bit&&B[tur+1].sr!=sb.sr?B[tur+1]:null;im.visible=!bit&&f<.6;im.position.set(sn?sn.x-sn.w/2+.1:sb.x+sb.w/2+.24,sn?sn.y:sb.y,sn?sn.z:sb.z);im.material.color.setHex(0x9ffaf4).multiplyScalar(.45+.55*Math.sin(t*9)**2);
  kam(cam,V(0,lerp(3.5,3.3,k),-1.2),lerp(19.4,18.4,ss(0,1,k)),lerp(-.13,.12,k),lerp(.24,.19,k),46,.25)}}}
