import * as THREE from 'three';
export {THREE};
let _s=12345; export const seed=s=>{_s=s}; export const rnd=()=>{_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}, eo=(a,b,x)=>{const t=clamp((x-a)/(b-a));return 1-Math.pow(1-t,3)};
const H=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(H(i,j),H(i+1,j),u),lerp(H(i,j+1),H(i+1,j+1),u),v)};
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5}return s};
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const tex=(c,srgb=true,rep)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=4;return t};
export const noiseCv=(n,sc,a,b,o=5)=>cv(n,n,(g)=>{const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,w=(p,q)=>fbm(p*sc,q*sc,o);let k=lerp(lerp(w(u,v),w(u+1,v),1-u),lerp(w(u,v+1),w(u+1,v+1),1-u),1-v);k=clamp((k-.25)*2);const i=(y*n+x)*4;for(let c=0;c<3;c++)d.data[i+c]=lerp(a[c],b[c],k);d.data[i+3]=255}g.putImageData(d,0,0)});
export const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
export const std=(c,r=.7,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const mesh=(g,m,p,parent)=>{const q=new THREE.Mesh(g,m);if(p)q.position.set(...p);q.castShadow=q.receiveShadow=true;parent&&parent.add(q);return q};
const glowT=tex(cv(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.65)');r.addColorStop(.45,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}));
const puffT=tex(cv(128,128,(g)=>{seed(4);for(let i=0;i<40;i++){const x=64+(rnd()-.5)*60,y=64+(rnd()-.5)*60,R=14+rnd()*20,r=g.createRadialGradient(x,y,0,x,y,R);r.addColorStop(0,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}}));
export const glow=(c,s,parent)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));q.scale.setScalar(s);parent&&parent.add(q);return q};
export const puff=(c,s,parent)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:c,depthWrite:false,transparent:true}));q.scale.setScalar(s);parent&&parent.add(q);return q};
export class Tube{constructor(r,mat,parent,n=140,k=10){this.r=r;this.n=n;this.k=k;this.m=new THREE.Mesh(new THREE.BufferGeometry(),mat);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;parent.add(this.m)}
 set(pts){this.c=new THREE.CatmullRomCurve3(pts,false,'centripetal');this.m.geometry.dispose();this.m.geometry=new THREE.TubeGeometry(this.c,this.n,this.r,this.k,false);return this.c}}
export const points=(n,f,c,size,parent,op=.6)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){const p=f(i);a.set(p,i*3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowT,color:c,size,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));p.frustumCulled=false;parent.add(p);return p};
