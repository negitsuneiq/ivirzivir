// Ilısu Barajı dış görünüşleri. Baraj bölümünde 1 birim = 10 m, kasaba köşesinde 1 birim = 1 m.
// Eksenler: baraj x boyunca, göl -z tarafında, boş vadi (hava tarafı) +z tarafında.
import {THREE,seed,rnd,clamp,lerp,ss,noise,fbm,cv,tex,noiseCv,V,std} from './lib.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,H=13.5,KW=.62,EG=1.4,DOLU=12.2,SX=-97; // kret kotu, kret yarı genişliği, eğim, dolu göl kotu, dolusavak ekseni
// ---------- gök, pus, su ortak GLSL ----------
const U={uG:{value:V(-1,.3,0).normalize()},uAk:{value:0},uP:{value:.0022},uSu:{value:DOLU},uT:{value:0}};
const GOK=`uniform vec3 uG;uniform float uAk,uP;
vec3 gokR(vec3 d){float y=max(d.y,0.),s=clamp(dot(normalize(vec3(d.x,1e-4,d.z)),normalize(vec3(uG.x,0.,uG.z)))*.5+.5,0.,1.);
 vec3 uf=mix(mix(vec3(.60,.56,.52),vec3(1.05,.70,.40),pow(s,2.5)),mix(vec3(.50,.30,.30),vec3(1.25,.50,.17),pow(s,3.)),uAk);
 vec3 or=mix(vec3(.36,.50,.62),mix(vec3(.30,.27,.38),vec3(.72,.36,.27),s*s),uAk),ze=mix(vec3(.07,.20,.42),vec3(.06,.10,.26),uAk);
 vec3 c=mix(uf,or,smoothstep(0.,.20,y));c=mix(c,ze,smoothstep(.10,.75,y));float g=max(dot(d,uG),0.);
 return c+vec3(1.,.60,.26)*(pow(g,9.)*.15+pow(g,80.)*.5);}
`;
const PUS=`{vec3 D=vW-cameraPosition;float L=length(D);D/=L;float f=1.-exp(-pow(L*uP,1.35));gl_FragColor.rgb=mix(gl_FragColor.rgb,gokR(normalize(vec3(D.x,.02+max(D.y,0.)*.5,D.z)))*.92,clamp(f,0.,.97));}
`;
let NT;const nt=()=>NT||(NT=(()=>{const t=tex(noiseCv(512,8,[0,0,0],[255,255,255],6),false);t.anisotropy=8;return t})());
const hava=(m,ek='',ekU={},on='')=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,U,{tN:{value:nt()}},ekU);
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vGN;').replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 w=vec4(transformed,1.);vec3 nn=objectNormal;
  #ifdef USE_INSTANCING
  w=instanceMatrix*w;nn=mat3(instanceMatrix)*nn;
  #endif
  vW=(modelMatrix*w).xyz;vGN=normalize(mat3(modelMatrix)*nn);}`);
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vGN;uniform sampler2D tN;uniform float uSu;\n'+GOK+on).replace('#include <color_fragment>','#include <color_fragment>\n{'+ek+'}').replace('#include <tonemapping_fragment>',PUS+'#include <tonemapping_fragment>')};m.customProgramCacheKey=()=>'vadi'+ek+on;return m};
function gokKubbe(s){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,tN:{value:nt()}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;gl_Position.z*=.99999;}',
 fragmentShader:'varying vec3 d;uniform sampler2D tN;'+GOK+`void main(){vec3 v=normalize(d);vec3 c=gokR(v);float sd=max(dot(v,uG),0.);c+=vec3(1.,.88,.62)*pow(smoothstep(.9988,.99985,sd),2.)*3.;
 float y=max(v.y,0.);vec2 p=v.xz/(y+.16);float n=texture2D(tN,p*vec2(.055,.12)+.3).r*.7+texture2D(tN,p*vec2(.17,.36)).r*.3;float k=smoothstep(.50,.80,n)*smoothstep(.015,.14,y)*(1.-smoothstep(.35,.8,y));
 c=mix(c,mix(vec3(.95,.80,.66),vec3(1.2,.55,.32),uAk)*(.75+.5*pow(sd,3.)),k*.55);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const q=new THREE.Mesh(new THREE.SphereGeometry(800,32,20),m);q.frustumCulled=false;q.renderOrder=-10;s.add(q);return q}
let DN;const dalgaN=()=>DN||(DN=(()=>{const n=256,h=new Float32Array(n*n);seed(5);const W=[];for(let i=0;i<90;i++){const a=rnd()*2*PI,f=2+rnd()*rnd()*30;W.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),rnd()*7,1/f])}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(const w of W)v+=w[3]*Math.sin((x*w[0]+y*w[1])/n*2*PI+w[2]);h[y*n+x]=v}
 const g=(x,y)=>h[((y+n)%n)*n+(x+n)%n],t=tex(cv(n,n,c=>{const d=c.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d.data[i]=127.5+clamp((g(x+1,y)-g(x-1,y))*2.2,-1,1)*127;d.data[i+1]=127.5+clamp((g(x,y+1)-g(x,y-1))*2.2,-1,1)*127;d.data[i+2]=255;d.data[i+3]=255}c.putImageData(d,0,0)}),false);t.anisotropy=8;return t})());
// su yüzeyi: hf(x,z) taban yüksekliği dokuya pişer (kıyı rengi, köpük). ol: dalga ölçeği
function su(par,hf,x0,x1,z0,z1,ol,tn,derin=5){const n=384,D=new Uint16Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)D[j*n+i]=THREE.DataUtils.toHalfFloat(hf(lerp(x0,x1,(i+.5)/n),lerp(z0,z1,(j+.5)/n)));
 const ht=new THREE.DataTexture(D,n,n,THREE.RedFormat,THREE.HalfFloatType);ht.minFilter=ht.magFilter=THREE.LinearFilter;ht.needsUpdate=true;
 const m=new THREE.ShaderMaterial({transparent:true,uniforms:{...U,tH:{value:ht},tD:{value:dalgaN()},tN:{value:nt()},B:{value:new THREE.Vector4(x0,z0,x1-x0,z1-z0)},ol:{value:ol},dr:{value:derin},bul:{value:0},gu:{value:1},yan:{value:0}},
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec3 vW;uniform sampler2D tH,tD,tN;uniform vec4 B;uniform float ol,dr,uT,bul,gu,yan;'+GOK+`void main(){vec3 D=vW-cameraPosition;float L=length(D);D/=L;vec2 p=vW.xz*ol;
 vec2 a=texture2D(tD,p*.05+vec2(.012,.02)*uT).rg-.5,b=texture2D(tD,p.yx*.021-vec2(.006,.009)*uT).rg-.5,c=texture2D(tD,p*.23+vec2(-.03,.04)*uT).rg-.5;float ge=texture2D(tN,p*.004+uT*.0012).r;
 vec2 q=(a*.6+vec2(b.y,b.x)*.55+c*.4)*(.10+.30*ge*ge);q*=mix(1.,.35,smoothstep(.0,.9,L*uP));vec3 N=normalize(vec3(q.x,1.,q.y));
 float dep=max(vW.y-texture2D(tH,(vW.xz-B.xy)/B.zw).r,0.)/dr;float F=.02+.98*pow(1.-max(dot(-D,N),0.),5.);F=min(F,.82);vec3 R=reflect(D,N);R.y=abs(R.y)+.03;R=normalize(R);
 vec3 gv=mix(vec3(.045,.30,.31),vec3(.008,.085,.135),smoothstep(.0,1.1,dep));gv=mix(gv,vec3(.16,.17,.12),bul);gv*=mix(1.,.62,uAk)*(.85+.4*ge);
 vec3 Y=gokR(R)*.86;if(yan>.5){float yk=vW.y+R.y/max(-R.z,.02)*max(vW.z-9.,0.);float tn=texture2D(tN,vec2(vW.x*.05+N.x,yk*.06)).r;Y=mix(vec3(.23,.165,.105)*(.55+.9*tn),Y,smoothstep(12.5,14.5,yk));}vec3 C=mix(gv,Y,F);float g=max(dot(R,uG),0.);C+=vec3(1.,.72,.40)*(pow(g,240.)*3.5+pow(g,30.)*.16)*gu;
 float ko=smoothstep(.055,.0,dep-.02*ge)*.45*smoothstep(.25,.6,texture2D(tN,p*.12+uT*.01).r);C=mix(C,vec3(.80,.76,.68),ko);
 gl_FragColor=vec4(C,mix(.45,.985,smoothstep(0.,.45,dep)));
 `+PUS+`#include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);const q=new THREE.Mesh(g,m);q.frustumCulled=false;par.add(q);return q}
// ---------- geometri yardımcıları ----------
const ekle=(par,g,m,g1=true)=>{const q=new THREE.Mesh(g,m);q.castShadow=g1;q.receiveShadow=true;par.add(q);return q};
const kutu=(w,h,d,x,y,z,c,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);return boya(g,c)};
const boya=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const kay=(sd,n=1,bas=1)=>{const g=new THREE.IcosahedronGeometry(1,n),p=g.attributes.position;seed(sd);const E=[];for(let i=0;i<9;i++){const a=rnd()*2*PI,z=rnd()*2-1,r=Math.sqrt(1-z*z);E.push([r*Math.cos(a),z,r*Math.sin(a),.58+.25*rnd()])}for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1;for(const e of E){const d=x*e[0]+y*e[1]+z*e[2];if(d*k>e[3])k=e[3]/d}p.setXYZ(i,x*k*1.15,y*k*bas,z*k)}g.computeVertexNormals();return g};
function sacar(par,g,m,L,golge=true,bol=0){if(bol){const M=new Map();for(const a of L){const k=Math.floor(a[0]/bol);(M.get(k)||M.set(k,[]).get(k)).push(a)}for(const l of M.values())sacar(par,g,m,l,golge).frustumCulled=true;return}const q=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);if(a[4])o.rotation.set(...a[4]);else o.rotation.set(0,0,0);Array.isArray(a[3])?o.scale.set(...a[3]):o.scale.setScalar(a[3]);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(a[5]!==undefined)q.setColorAt(i,a[5].isColor?a[5]:c.set(a[5]))});q.castShadow=golge;q.receiveShadow=true;q.frustumCulled=false;par.add(q);return q}
function izgara(par,h,R,N,mat,mx,cx=0,cz=0){const P=[],I=[],w=u=>R*(mx*u+(1-mx)*u*u*u);for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=cx+w(i/N*2-1),z=cz+w(j/N*2-1);P.push(x,h(x,z),z);if(i<N&&j<N){const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const q=ekle(par,g,mat);q.frustumCulled=false;return q}
// ---------- vadi arazisi (birim 10 m) ----------
const mrk=z=>z>0?-58*ss(15,150,z)+40*ss(150,420,z):46*ss(-80,-230,z)-95*ss(-210,-520,z);
const nehX=z=>mrk(z)+7*Math.sin(z*.035)*ss(20,70,Math.abs(z));
const savY=z=>z<0?9.6:lerp(11.1,1.6,Math.pow(clamp(z/74),.92)); // dolusavak tabanı
function araziH(x,z){const u=Math.abs(z),yk=ss(26,90,u),d0=Math.abs(x-mrk(z)),b=(fbm(x*.016+9,z*.016+4,3)-.45)*2,gen=z<0?.16*Math.max(0,-z-60):0;
 const d=d0+b*26*yk-Math.min(gen,34),r=ss(50,105,d);let sirt=1-Math.abs(fbm(x*.021+3,z*.021+8,5)*2-.95);
 let h=1.05+.45*noise(x*.11,z*.11)+r*(20+yk*(b*11+(sirt-.7)*22))+ss(100,330,d)*(16+26*fbm(x*.006+1,z*.006,4));
 h+=r*(fbm(x*.09,z*.09,4)-.47)*5.5*(.35+.65*yk);h+=ss(420,850,Math.hypot(x,z))*55*fbm(x*.005+5,z*.005+2,4);h=Math.max(h,.85);
 const ne=Math.abs(x-nehX(z));h-=ss(8.5,4.2,ne+1.4*noise(z*.2,3))*2.1*(1-r);
 // santral kuyruk suyu
 if(z>20&&z<74)h=lerp(h,Math.min(h,-.7),ss(5,3,Math.abs(z-33-26*ss(34,-2,x)))*ss(38,33,x)*ss(nehX(z)-2,nehX(z)+3,x));
 // yol yarması ve dolusavak
 h=lerp(h,H-.06,ss(20,2.4,u)*ss(80,86,Math.abs(x))*ss(190,120,Math.abs(x)));
 const s=ss(11.5,8.6,Math.abs(x-SX));if(z>-45&&z<92)h=lerp(h,Math.min(h,savY(z)-.5),s*ss(-45,-25,z)*ss(92,78,z));return h}
const ARAZI=`float n1=texture2D(tN,vW.xz*.0075*OL).r,n2=texture2D(tN,vW.zx*.052*OL).r,n3=texture2D(tN,vW.xz*.34*OL).r,eg=1.-normalize(vGN).y;
 vec3 ot=mix(vec3(.52,.355,.155),vec3(.36,.235,.105),smoothstep(.3,.75,n1));ot=mix(ot,vec3(.23,.21,.075),smoothstep(.52,.78,n2)*.65);
 float kt=texture2D(tN,vec2(vW.y*.045*OL+n2*.05,n1*.12)).r;vec3 ka=mix(vec3(.27,.195,.125),vec3(.56,.43,.28),smoothstep(.3,.72,kt));
 vec3 c=mix(ot,ka,smoothstep(.10,.34,eg+(n2-.5)*.18));c*=.62+.42*n3+.36*n2;`;
const taT=()=>{const W=1024,P=[];seed(31);for(let i=0;i<900;i++)P.push([rnd()*W,rnd()*W,13+rnd()*rnd()*34,rnd(),rnd()*7]);const f=b=>cv(W,W,g=>{g.fillStyle=b?'#000':'#2a241e';g.fillRect(0,0,W,W);P.forEach(([x,y,r,k,a],i)=>{const v=b?90+165*(i/900)*(.6+.4*k):70+k*78+30*i/900;for(const dx of[-W,0,W])for(const dy of[-W,0,W]){if(x+dx<-60||x+dx>W+60||y+dy<-60||y+dy>W+60)continue;const n=5+(k*3|0),p=[];for(let j=0;j<n;j++){const q=a+j/n*2*PI,l=r*(.75+.4*(((k*97+j*.37)%1)));p.push([x+dx+Math.cos(q)*l*1.15,y+dy+Math.sin(q)*l])}const gr=g.createLinearGradient(x+dx-r,y+dy-r,x+dx+r*.6,y+dy+r);const s=(q)=>`rgb(${v*q*1.04|0},${v*q*.95|0},${v*q*.85|0})`;gr.addColorStop(0,b?`rgb(${v|0},${v|0},${v|0})`:s(1.25));gr.addColorStop(1,b?`rgb(${v*.7|0},${v*.7|0},${v*.7|0})`:s(.72));g.fillStyle=gr;g.beginPath();p.forEach((q,j)=>j?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()}})});return[tex(f(0)),tex(f(1),false)]};

export function vadi(env){
 const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.22;
 const gok=gokKubbe(s),gun=new THREE.DirectionalLight(0xffd3a0,3.6);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);s.add(gun,gun.target);const hemi=new THREE.HemisphereLight(0xb4cfee,0x86643f,1);s.add(hemi);
 const B=new THREE.Group(),K=new THREE.Group();s.add(B,K);
 // ===== baraj köşesi =====
 const arM=hava(std(0xffffff,.96,0,{envMapIntensity:.6}),ARAZI+`if(vW.z<-2.){float ka2=smoothstep(12.9,12.3,vW.y+(n2-.5)*.5);vec3 ca=mix(vec3(.42,.33,.22),vec3(.30,.235,.155),n2)*(.7+.5*n3);c=mix(c,ca,ka2*.75);c*=mix(1.,.5,smoothstep(uSu+.9,uSu,vW.y));}
  else{float ye=smoothstep(2.4,.9,vW.y)*smoothstep(.12,.02,eg);c=mix(c,mix(vec3(.12,.17,.045),vec3(.30,.27,.09),n2)*(.6+.7*n3),ye*.8);{vec2 q=mat2(.86,.5,-.5,.86)*vW.xz/vec2(13.,7.5);q.x+=.5*step(1.,mod(q.y,2.));vec2 i=floor(q),f=fract(q);float r=fract(sin(dot(i,vec2(12.9,78.2)))*4375.5);vec3 ta=r<.35?vec3(.13,.19,.045):r<.6?vec3(.44,.32,.12):r<.8?vec3(.23,.24,.07):vec3(.27,.175,.10);ta*=.8+.35*n3+.12*sin(q.y*70.)*(1.-smoothstep(40.,120.,length(vW-cameraPosition)));vec2 e=min(f,1.-f)*vec2(13.,7.5);ta=mix(vec3(.40,.31,.18),ta,smoothstep(.12,.3,min(e.x,e.y)));c=mix(c,ta,smoothstep(.10,.03,eg)*smoothstep(2.6,1.7,vW.y)*smoothstep(.9,1.05,vW.y)*smoothstep(38.,46.,vW.z));}c=mix(c,vec3(.36,.31,.23)*(.6+.7*n3),smoothstep(.98,.7,vW.y));}diffuseColor.rgb=c;`,{},'#define OL 1.\n');
 izgara(B,araziH,880,400,arM,.13).castShadow=false;
 // gövde: hava tarafı kademeli taş yamaç
 const [tc,tb]=taT(),PR=[[KW,H-.05],[KW+EG*4.2,H-4.25]];{const y=H-4.25,z=PR[1][0];PR.push([z+.75,y],[z+.75+EG*4.4,y-4.4]);const q=PR[3];PR.push([q[0]+.75,q[1]],[q[0]+.75+EG*(q[1]+2),-2])}
 const hz=y=>{for(let i=1;i<PR.length;i++)if(y>=PR[i][1]&&PR[i-1][1]!=PR[i][1])return lerp(PR[i][0],PR[i-1][0],(y-PR[i][1])/(PR[i-1][1]-PR[i][1]));return PR.at(-1)[0]};
 const supur=(P,x0,x1,n,uvk)=>{const p=[],uv=[],I=[];let L=0;for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=p.length/3;for(let j=0;j<=n;j++){const x=lerp(x0,x1,j/n);p.push(x,a[1],a[0],x,b[1],b[0]);uv.push(x*uvk,-L*uvk,x*uvk,-(L+l)*uvk);if(j<n){const q=o+j*2;I.push(q,q+1,q+2,q+2,q+1,q+3)}}L+=l}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();return g};
 const tasM=hava(std(0xffffff,.93,0,{map:tc,bumpMap:tb,bumpScale:5,envMapIntensity:.5}),`float n1=texture2D(tN,vW.xy*.02).r,n2=texture2D(tN,vW.xy*vec2(.012,.16)).r;diffuseColor.rgb*=mix(vec3(1.0,.90,.78),vec3(1.5,1.3,1.06),smoothstep(.3,.7,n1*.5+n2*.5))*.85;if(vGN.y>.98)diffuseColor.rgb=vec3(.27,.21,.145)*(.8+.4*n1);`);
 ekle(B,supur(PR,-88,92,30,1/4),tasM);
 // iri taşlar
 {const kM=hava(std(0xffffff,.9,0,{envMapIntensity:.5}),'float n=texture2D(tN,vW.xy*.9+vW.z*.7).r;diffuseColor.rgb*=.62+.75*n;');const G=[kay(1,0),kay(2,0),kay(3,0)],L=[[],[],[]];seed(77);const R=['#8d8071','#75695d','#9c8b76','#66605a','#a89a84'];
  const koy=(x,y,k)=>{const h=araziH(x,hz(y));if(y<h-.3)return;const a=[x,y-.04*k,hz(y)+.02,[k*(.8+rnd()*.6),k*(.6+rnd()*.35),k*(.8+rnd()*.5)],[rnd()*6,rnd()*6,rnd()*6],new THREE.Color(R[rnd()*5|0]).multiplyScalar(.8+.4*rnd())];L[rnd()*3|0].push(a)};
  for(let i=0;i<21000;i++)koy(-10+(rnd()+rnd()-1)*25,.3+rnd()*12.95,.075+.13*rnd()**2.5);for(let i=0;i<13000;i++)koy(-86+rnd()*176,.3+rnd()*13,.11+.16*rnd()*rnd());
  for(let i=0;i<1500;i++){const x=-10+(rnd()-.5)*40;koy(x,.1+rnd()*rnd()*1.3,.14+.32*rnd()*rnd())}
  // nehir kıyısı çakıl ve kayaları
  for(let i=0;i<900;i++){const z=24+rnd()*60,x=nehX(z)+(rnd()<.5?-1:1)*(4.4+rnd()*rnd()*7),h=araziH(x,z);if(h>3)continue;const k=.05+.26*rnd()**3;L[rnd()*3|0].push([x,h+k*.15,z,[k*1.2,k*.7,k],[rnd(),rnd()*6,rnd()],new THREE.Color(R[rnd()*5|0]).multiplyScalar(1.15)])}
  G.forEach((g,i)=>sacar(B,g,kM,L[i],true,14))}
 // su tarafı beton kalkan
 const beM=hava(std(0xffffff,.8,0,{envMapIntensity:.7}),`float sx=vW.x/1.5,id=floor(sx),f=fract(sx),h=fract(sin(id*91.7)*4375.85),fw=max(fwidth(sx),1e-4);float n=texture2D(tN,vW.xy*vec2(.05,.03)).r,n2=texture2D(tN,vW.xy*vec2(.55,.09)+id*.37).r,n3=texture2D(tN,vW.xy*vec2(.9,.9)).r;
  vec3 c=vec3(.66,.62,.54)*(.84+.24*h)*(.80+.24*n+.18*n3);c*=1.-.30*smoothstep(.45,.85,n2)*smoothstep(13.,6.,vW.y);
  float dy=fract(vW.y/1.7+h*.7);c*=1.-.10*(1.-smoothstep(.0,.03,min(dy,1.-dy)));
  c=mix(c,vec3(.36,.34,.25)*(.7+.5*n2),smoothstep(12.6,11.6,vW.y+n*.6)*.22);
  float j=min(f,1.-f);c*=1.-.80*(1.-smoothstep(.024,.024+fw*1.2,j))*clamp(.09/fw,.35,1.);c*=mix(1.,.50,smoothstep(uSu+2.6,uSu+.05,vW.y+n2*1.6)*step(vW.y,12.6));diffuseColor.rgb=c;`);
 const BP=[[-KW-EG*(H+2),-2],[-KW,H]],bz=y=>-KW-EG*(H-y);ekle(B,supur(BP,-88,92,30,1),beM);
 const duz=hava(std(0xffffff,.85,0,{vertexColors:true,envMapIntensity:.6}),'float n=texture2D(tN,vW.xz*.4+vW.y*.3).r;diffuseColor.rgb*=.8+.4*n;');
 {const c='#b9b0a0',G=[];// topuk plağı
  G.push(kutu(110,1.0,1.7,0,.95,bz(1.0)-.3,'#a99f8d'));
  // kret: yol, parapet, korkuluk, çizgiler
  G.push(kutu(180,.12,KW*2,2,H-.02,0,'#4c4a48'),kutu(180,.17,.13,2,H+.02,KW-.08,c),kutu(180,.17,.13,2,H+.02,-KW+.16,c),kutu(180,.34,.09,2,H+.12,-KW+.02,'#cfc6b4'));
  for(const k of[-1,1])G.push(kutu(180,.02,.022,2,H+.045,k*.37,'#e9e4d8'));for(let x=-87;x<91;x+=1.2)G.push(kutu(.5,.02,.026,x,H+.045,0,'#e9e4d8'));
  for(const k of[-1,1])G.push(kutu(40,.07,KW*2,k*110+(k<0?0:2),H-.02,0,'#4c4a48'));
  for(let x=-87;x<92;x+=.9)G.push(kutu(.03,.13,.03,x,H+.16,KW-.06,'#8b8f92'));G.push(kutu(180,.02,.03,2,H+.21,KW-.06,'#a4a8ab'));
  // lambalar
  for(let x=-84;x<90;x+=4.2)G.push(kutu(.035,1.05,.035,x,H+.55,-KW+.16,'#7d8184'),kutu(.03,.03,.36,x,H+1.06,-KW+.32,'#7d8184'),kutu(.06,.035,.13,x,H+1.045,-KW+.52,'#f4e6c0'));
  // santral
  const sx=36,sz=33,y0=.9;G.push(kutu(15,1.6,5,sx,y0+.5,sz,'#a89f8f'),kutu(14,2.3,3.4,sx,y0+2.4,sz-.6,'#cdc2ae'),kutu(14.4,.25,3.8,sx,y0+3.6,sz-.6,'#7b6f62'));for(let i=0;i<9;i++)G.push(kutu(.9,1.2,.1,sx-6+i*1.5,y0+2.5,sz+1.1,'#2d3f49'));for(let i=0;i<6;i++)G.push(kutu(1.3,.8,.12,sx-6+i*2.4,y0+.2,sz+2.5,'#1f2a30'));
  // dolusavak: tabanı, yan duvarları, ayakları, kapakları
  for(let i=0;i<30;i++){const z0=-6+i*80/30,z1=z0+80/30,a=savY(z0),b=savY(z1),L=Math.hypot(z1-z0,b-a),g=new THREE.BoxGeometry(16,.4,L+.05);g.rotateX(-Math.atan2(b-a,z1-z0));g.translate(SX,(a+b)/2-.2,(z0+z1)/2);if(z1>0)G.push(boya(g,i%2?'#c9c0ae':'#c2b9a7'));for(const k of[-1,1]){const w=new THREE.BoxGeometry(.35,2,L+.1);w.rotateX(-Math.atan2(b-a,z1-z0));w.translate(SX+k*8.1,(a+b)/2+.6,(z0+z1)/2);G.push(boya(w,'#b7ad9b'))}}
  for(let i=0;i<=8;i++)G.push(kutu(.35,4.4,4.6,SX-8+i*2,H-2.2,-.2,'#c6bca9'));for(let i=0;i<8;i++)G.push(kutu(1.66,2.6,.25,SX-7+i*2,11.6,-1.6,'#4d6470'));
  ekle(B,mergeGeometries(G),duz)}
 // araçlar
 const arG=mergeGeometries([kutu(.46,.09,.19,0,.09,0,'#ffffff'),kutu(.25,.08,.165,-.02,.17,0,'#23282c'),kutu(.24,.015,.15,-.02,.215,0,'#ffffff'),...[-.14,.14].map(x=>kutu(.09,.09,.2,x,.045,0,'#151515'))]);
 const arc=sacar(B,arG,hava(std(0xffffff,.4,.1,{vertexColors:true})),Array.from({length:12},(_,i)=>[0,0,0,1,,['#e8e4da','#8f2f26','#2f4f68','#c9c9c5','#3a3d40','#d9a441'][i%6]]));
 // çalılar ve kavaklar
 {seed(12);const L=[],Kv=[],bM=hava(std(0xffffff,.95,0,{envMapIntensity:.4}),'float n=texture2D(tN,vW.xy*.8+vW.z*.5).r;diffuseColor.rgb*=(.5+.8*n)*(.6+.5*smoothstep(-.4,.8,vGN.y));');
  for(let i=0;i<26000&&L.length<6500;i++){const r=300*Math.pow(rnd(),.62),a=rnd()*2*PI,x=r*Math.cos(a),z=r*Math.sin(a)*1.2;if(Math.abs(x)<88&&Math.abs(z)<27||Math.abs(x-SX)<10&&z>-40&&z<92)continue;const h=araziH(x,z);if(h<(z<0?12.9:1.2)||Math.abs(z)<3&&h<14)continue;if(noise(x*.05+3,z*.05)+rnd()*.5<.72)continue;const k=.18+.34*rnd()*rnd();L.push([x,h+k*.35,z,[k*1.2,k*.9,k*1.2],[0,rnd()*6,0],new THREE.Color('#5d6434').lerp(new THREE.Color('#8a7a44'),rnd()*.8)])}
  sacar(B,kay(6,1),bM,L,false,70);for(let i=0;i<1500;i++){const z=30+rnd()*230,sd=rnd()<.5?-1:1,x=nehX(z)+sd*(9.5+rnd()*rnd()*16),h=araziH(x,z);if(h>4||h<.7||x>18&&z<60||Math.abs(x)<16&&z<62)continue;const k=.5+.7*rnd();Kv.push([x,h+k*.85,z,[k*.34,k,k*.34],[0,rnd()*6,0],new THREE.Color('#5a7034').lerp(new THREE.Color('#a59038'),rnd()*.7)])}sacar(B,kay(9,1),bM,Kv,true,60)}
 const gol=su(B,(x,z)=>Math.max(araziH(x,z),Math.abs(x)<88?H-(-KW-z)/EG:-9),-880,880,-880,-.1,1,0,4),neh=su(B,araziH,-300,300,14,500,2.2,0,1.3);neh.position.y=.35;neh.material.uniforms.yan.value=1;neh.material.uniforms.gu.value=0;
 // ===== kasaba köşesi (1 birim = 1 m) =====
 const kasH=(x,z)=>{const n=fbm(x*.03+2,z*.03+7,4)-.47,uc=ss(20,-95,z+x*.12),sag=ss(30,75,x+.25*z+22*(noise(z*.03,5)-.5)+n*30);let h=1.6+uc*27+n*5*ss(20,0,z);h=lerp(h,Math.floor(h/3)*3+3*ss(.55,1,h/3%1),.55*ss(15,-5,z)); // teraslar
  const du=ss(-92,-122,z+n*46-10*noise(x*.05,2)),uf=fbm(x*.012+1,z*.012+4,4);h=lerp(h,h+34+26*uf+12*noise(x*.05,z*.05),du);h=lerp(h,Math.max(h,40+18*noise(x*.04,z*.04)+n*14),sag*ss(28,-2,z+n*30)*.97);
  h+=ss(-160,-420,z)*(30+70*uf);h+=ss(150,420,Math.abs(x))*(20+50*uf);const ne=ss(14,27,z+4*noise(x*.05,1)),kar=ss(120,175,z);h=lerp(h,-5,ne*(1-kar));return h};
 const kaM=hava(std(0xffffff,.96,0,{envMapIntensity:.5}),ARAZI.replace('c*=.62','float k5=texture2D(tN,vec2((vW.x+vW.z)*.035,vW.y*.012)).r;c=mix(c,c*(.55+.9*k5),smoothstep(.25,.5,eg));c*=.62')+'c=mix(c,c*vec3(1.05,.98,.9),.5)*mix(1.,.55,smoothstep(uSu+1.6,uSu+.1,vW.y));diffuseColor.rgb=c;',{},'#define OL .16\n');
 izgara(K,kasH,700,330,kaM,.16,0,-20);
 const evM=hava(std(0xffffff,.95,0,{vertexColors:true,envMapIntensity:.5}),`float n=texture2D(tN,vW.xz*.05+vW.y*.04).r,n2=texture2D(tN,(vW.xy+vW.z*vec2(1.,0.))*.22).r;vec2 q=vec2(vW.x+vW.z,vW.y)*vec2(1.7,3.4);q.x+=step(1.,mod(q.y,2.))*.5;vec2 e=abs(fract(q)-.5);float de=smoothstep(.40,.49,max(e.x,e.y))*(1.-smoothstep(60.,150.,length(vW-cameraPosition)))*step(abs(vGN.y),.5);diffuseColor.rgb*=(.66+.4*n+.3*n2)*(1.-.2*de)*mix(1.,.5,smoothstep(uSu+1.3,uSu+.1,vW.y));`);
 // ev çeşitleri: düz dam, saçak, pencere, kapı
 const ev=t=>{const w=[8,10,7,11][t],d=[7,8,7,8][t],h=[4,6.6,6.4,4.2][t],c=['#cdb48a','#c4a87d','#d4bd96','#bda27a'][t],G=[kutu(w,h+6,d,0,h/2-3,0,c),kutu(w+.5,.35,d+.5,0,h,0,'#a98d66'),kutu(w,.5,.35,0,h+.4,d/2-.1,c),kutu(w,.5,.35,0,h+.4,-d/2+.1,c),kutu(.35,.5,d,w/2-.1,h+.4,0,c),kutu(.35,.5,d,-w/2+.1,h+.4,0,c)],kt=h>5?2:1;
  const pen=(x,y,on,r)=>{const g=[kutu(1.0,1.5,.16,x,y,on,'#2a2019',0),kutu(1.4,.2,.3,x,y-.85,on,'#dcc9a4'),kutu(1.4,.22,.3,x,y+.86,on,'#dcc9a4')];if(r)g.forEach(q=>q.rotateY(r));G.push(...g)};
  for(let k=0;k<kt;k++)for(let i=0;i<3;i++){const x=(i-1)*w*.3,y=1.9+k*3.1;if(k==0&&i==1){G.push(kutu(1.3,2.3,.18,x,1.15,d/2,'#4a3524'),kutu(1.8,.3,.32,x,2.45,d/2,'#dcc9a4'))}else pen(x,y,d/2)}
  for(let k=0;k<kt;k++)for(const r of[PI/2,-PI/2])for(const x of[-d*.22,d*.22])pen(x,1.9+k*3.1,w/2,r);if(t==1)G.push(kutu(4.5,3,4,-2.4,h+1.5,-1.6,'#cbb086'),kutu(4.9,.3,4.4,-2.4,h+3.1,-1.6,'#a98d66'));if(t==3)G.push(kutu(3.6,.2,2.4,3,2.9,d/2+1.2,'#7a5a3a'),kutu(.18,3,.18,1.5,1.4,d/2+2.2,'#6a4d32'),kutu(.18,3,.18,4.6,1.4,d/2+2.2,'#6a4d32'));return mergeGeometries(G)};
 const MN=[-6,-14];{seed(44);const L=[[],[],[],[]],yer=[];for(let i=0;i<4000&&yer.length<112;i++){const z=6-rnd()*102,x=-78+rnd()*122;if(kasH(x,z)>33||kasH(x,z)<2||Math.hypot(x-MN[0],z-MN[1])<12)continue;const e=Math.abs(kasH(x+4,z)-kasH(x-4,z))+Math.abs(kasH(x,z+4)-kasH(x,z-4));if(e>9||yer.some(q=>Math.hypot(q[0]-x,(q[1]-z)*1.05)<10.2))continue;yer.push([x,z]);const y=Math.max(kasH(x,z),kasH(x,z-3)-1);L[rnd()*4|0].push([x,y-.1,z,.9+rnd()*.22,[0,(rnd()-.5)*.5+(rnd()<.2?PI/2:0),0],new THREE.Color().setScalar(.82+.3*rnd())])}L.forEach((l,i)=>sacar(K,ev(i),evM,l))}
 // minare + küçük cami
 const my=kasH(...MN)-.5;{const G=[],c='#d3bb90',si=(r0,r1,h,y,k=c,n=20)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n);g.translate(MN[0],my+y+h/2,MN[1]);G.push(boya(g,k))};G.push(kutu(5.4,9,5.4,MN[0],my+3,MN[1],'#c4a97e'));si(2.7,2.1,1.2,7.5,'#dcc7a0');si(2.05,1.85,17,8.5);for(const y of[11,15.5,20])si(2.16,2.16,.5,y,'#a8895f');for(let y=12;y<20;y+=4.4)for(let i=0;i<12;i++){const a=i/12*2*PI,g=new THREE.BoxGeometry(.5,2.3,.3);g.translate(0,0,1.95);g.rotateY(a);g.translate(MN[0],my+y+1.4,MN[1]);G.push(boya(g,'#b79a6e'))}
  si(1.9,2.9,1.3,25.2,'#c9ae82');si(2.95,2.95,.9,26.5,'#dcc7a0');si(1.45,1.35,6,27);si(1.6,1.6,.4,32.8,'#a8895f');const k=new THREE.SphereGeometry(1.5,20,12,0,2*PI,0,PI/2);k.scale(1,1.35,1);k.translate(MN[0],my+33.2,MN[1]);G.push(boya(k,'#b99c70'));G.push(kutu(.12,1.4,.12,MN[0],my+35.7,MN[1],'#8a7a50'));
  G.push(kutu(13,12,11,MN[0]+10.5,my,MN[1]-1,'#ccb288'),kutu(13.5,.4,11.5,MN[0]+10.5,my+6,MN[1]-1,'#a98d66'));const kb=new THREE.SphereGeometry(4.6,28,14,0,2*PI,0,PI/2);kb.scale(1,.85,1);kb.translate(MN[0]+10.5,my+7.2,MN[1]-1);G.push(boya(kb,'#bfa67d'));const ks=new THREE.CylinderGeometry(4.8,4.8,1.2,28);ks.translate(MN[0]+10.5,my+6.7,MN[1]-1);G.push(boya(ks,'#d3bb90'));for(let i=0;i<3;i++)G.push(kutu(1.7,3.4,.2,MN[0]+6.8+i*3.7,my+2.6,MN[1]+4.55,'#32261c'));
  // eski köprü ayakları
  {const h=new THREE.Shape();[[-17,-6],[-17,5],[-15.5,5],[-15.5,7.5],[-13,7.5],[-13,9.6],[-9,10.6],[0,12.6],[6,11.4],[6,10],[9,10],[9,8],[12,8],[12,4.5],[14.5,4.5],[14.5,-6],[8,-6],[8,0]].forEach((q,i)=>i?h.lineTo(...q):h.moveTo(...q));h.absarc(0,1.5,8,0,PI);h.lineTo(-8,-6);const g=new THREE.ExtrudeGeometry(h,{depth:5,bevelEnabled:true,bevelSize:.25,bevelThickness:.25,bevelSegments:1,curveSegments:20});g.translate(0,0,-2.5);g.rotateY(.42);g.translate(-13,0,43);G.push(boya(g,'#b0956a'));
   const t=new THREE.TorusGeometry(8.4,.55,6,28,PI);t.translate(0,1.5,2.75);g.boundingBox=null;t.rotateY(.42);t.translate(-13,0,43);G.push(boya(t,'#8f744e'))}
  ekle(K,mergeGeometries(G),evM)}
 // kaya mağaraları, ağaçlar
 {seed(8);const L=[],A=[],o=new THREE.Vector3();for(let i=0;i<9000&&L.length<70;i++){const x=-70+rnd()*170,z=-30-rnd()*110,h=kasH(x,z),hx=(kasH(x+1,z)-kasH(x-1,z))/2,hz_=(kasH(x,z+1)-kasH(x,z-1))/2;if(Math.hypot(hx,hz_)<1.3||h<32||h>66)continue;o.set(-hx,.0,-hz_).normalize();if(o.z<.2)continue;if(noise(x*.09,h*.12)<.5)continue;const mk=.55+rnd()*.5;L.push([x-o.x*.25,h,z-o.z*.25,[mk,mk*1.25,1],[0,Math.atan2(o.x,o.z),0]])}sacar(K,(()=>{const h=new THREE.Shape();h.moveTo(-1,-1);h.lineTo(1,-1);h.lineTo(1,.2);h.absarc(0,.2,1,0,PI);const g=new THREE.ExtrudeGeometry(h,{depth:1.6,bevelEnabled:false,curveSegments:8});g.translate(0,0,-.8);return g})(),hava(std(0x140d08,1,0,{envMapIntensity:0})),L,false);
  for(let i=0;i<900&&A.length<75;i++){const x=-80+rnd()*120,z=12-rnd()*100,h=kasH(x,z);if(h>30||h<1.4||Math.hypot(x-MN[0]-5,z-MN[1])<14)continue;const k=1.6+rnd()*1.5;A.push([x,h+k*1.1,z,[k,k*1.5,k],[0,rnd()*6,0],new THREE.Color('#5a6436').lerp(new THREE.Color('#8a7c42'),rnd()*.6)])}sacar(K,kay(9,2),hava(std(0xffffff,.95),'float n=texture2D(tN,vW.xy*.2+vW.z*.13).r;diffuseColor.rgb*=.45+.9*n;'),A)}
 const kSuM=su(K,kasH,-700,700,-300,400,.32,0,7);
 // ---------- ortak ayar ----------
 const o3=new THREE.Object3D(),dA=new THREE.Vector3();
 const ayar=(cam,t,{kas=false,g,isik=g,ak=0,pus=.0022,gol:gy=DOLU,hedef=[0,5,0],r=60,siddet=3.6,renk=0xffd3a0,h=1,bul=0})=>{gol.material.uniforms.bul.value=bul;B.visible=!kas;K.visible=kas;U.uG.value.set(...g).normalize();U.uAk.value=ak;U.uP.value=pus;U.uSu.value=gy;U.uT.value=t;gol.position.y=gy;kSuM.position.y=gy;gun.color.set(renk);gun.intensity=siddet;hemi.intensity=h;
  dA.set(...isik).normalize();gun.target.position.set(...hedef);gun.position.copy(gun.target.position).addScaledVector(dA,r*2.6);const c=gun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=r*5.5;c.updateProjectionMatrix();gun.shadow.bias=-.0004;gun.shadow.normalBias=r*.0016;
  if(!kas){for(let i=0;i<12;i++){const y=i%2?1:-1,hz=(1.5+.35*noise(i,2)),x=((i*15.7+y*t*hz)%176+176)%176-85;o3.position.set(x,H+.04,y*.19);o3.rotation.y=y>0?0:PI;o3.updateMatrix();arc.setMatrixAt(i,o3.matrix)}arc.instanceMatrix.needsUpdate=true}
  gok.position.copy(cam.position)};
 const bak=(cam,t,p,l,fov,sal=.05)=>{cam.fov=fov;cam.up.set(0,1,0);cam.position.set(p[0]+sal*Math.sin(t*.7),p[1]+sal*.6*Math.sin(t*.9+1),p[2]);cam.lookAt(l[0],l[1],l[2]);cam.updateProjectionMatrix()};
 const ar=(T,k)=>{if(k<=T[0][0])return T[0].slice(1);for(let i=1;i<T.length;i++)if(k<=T[i][0]){const a=T[i-1],b=T[i],u=ss(a[0],b[0],k);return a.slice(1).map((v,j)=>lerp(v,b[j+1],u))}return T.at(-1).slice(1)};
 const Nk={govde:()=>V(-10,7,hz(7)),kret:()=>V(0,H+.2,0),gol:()=>V(0,U.uSu.value,-70),vadi:()=>V(-20,1.5,70),kalkan:()=>V(0,7,bz(7)),nehir:()=>V(nehX(42),.4,42),kasaba:()=>V(-20,14,-30),minare:()=>V(MN[0],my+34,MN[1])};
 return{s,nokta:a=>Nk[a](),
  kanca(t,k,cam){k=clamp(k);const x0=nehX(42);const u=ss(.34,.80,k),v=ss(0,.45,k),w=ss(.7,1,k);
   bak(cam,t,[lerp(x0,-9,u),lerp(1.15,7,ss(.28,.55,k))+lerp(0,18,ss(.42,.82,k))+w*2,lerp(37,33,v)-lerp(0,12,u)-w*4],[lerp(-9.5,-10,u),lerp(6.4,11.5,ss(.2,.62,k))-w*2,lerp(8,-38,u)],lerp(56,56,u));
   ayar(cam,t,{g:[-.30,.25,-.92],isik:[-.74,.50,.40],hedef:[-8,6,8],r:40,pus:.0015,siddet:3.8,h:.8})},
  gol(t,k,cam){k=clamp(k);const x=lerp(-62,-50,k);bak(cam,t,[x,H+lerp(13,15,k),lerp(4.6,3.8,k)],[x+48,4,lerp(6,5.4,k)],62);
   ayar(cam,t,{g:[.55,.33,-.80],isik:[-.35,.50,.60],hedef:[x+42,6,8],r:58,pus:.0015,h:.8})},
  kalkan(t,kSu,k,cam){k=clamp(k);const e=clamp(kSu);bak(cam,t,[lerp(-13,-5,k),lerp(21,17,ss(0,1,k)),lerp(-58,-50,k)],[lerp(-2,0,k),lerp(4.6,3.4,e),-8],44);
   ayar(cam,t,{g:[-.75,.36,.50],isik:[-.62,.50,-.55],gol:lerp(DOLU,.55,e),bul:.65*ss(.6,1,e),hedef:[0,6,-10],r:44,pus:.0015,siddet:3.3,h:.8})},
  dolum(t,kSu,k,cam){k=clamp(k);const y=lerp(.4,22.5,clamp(kSu));bak(cam,t,[lerp(-24,-12,k),lerp(37,42,k),lerp(98,88,k)],[lerp(-7,-6,k),lerp(11,13,k),-22],46,.12);
   ayar(cam,t,{kas:true,g:[-.80,.22,-.55],isik:[-.80,.42,.28],ak:.45,gol:y,hedef:[-8,14,-25],r:95,pus:.0015,siddet:3.3,renk:0xffc793,h:.75})},
  bugun(t,k,cam){k=clamp(k);bak(cam,t,[lerp(70,82,k),lerp(43,54,k),lerp(104,120,k)],[lerp(-20,-25,k),2,-10],54,.1);
   ayar(cam,t,{g:[-.60,.15,-.78],isik:[-.86,.40,.22],ak:1,hedef:[-10,6,10],r:100,pus:.0013,siddet:3.3,renk:0xffa05c,h:.6})}
 }}
