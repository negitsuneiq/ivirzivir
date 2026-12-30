import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,cv,tex,noiseCv,V,std,mesh,glow,puff,Tube,points} from './lib.js';
export function ship(){const q=new THREE.Group();const w=std(0xf2f4f5,.45),hullM=std(0xb3261e,.42,.1),dk=std(0x3a4247,.7),gl=std(0x12222e,.12,.4),ye=std(0xf0a818,.5);
 const nx=60,nk=20,ps=[],cs=[],ix=[];for(let i=0;i<=nx;i++){const u=i/nx,x=lerp(-3.4,3.8,u);const w0=.66*(u<.08?.86+.14*u/.08:1)*(u>.6?Math.pow(Math.max(0,1-Math.pow((u-.6)/.4,2.1)),.75):1)+.012;const tp=.42+(u>.72?Math.pow((u-.72)/.28,1.6)*.62:0),bt=-.72+(u>.8?Math.pow((u-.8)/.2,2)*.75:0)+(u<.1?(.1-u)*3:0);for(let k=0;k<=nk;k++){const a=k/nk*Math.PI;const c=Math.cos(a),sn=Math.sin(a);const z=Math.sign(c)*Math.pow(Math.abs(c),.42)*w0*(1-.25*Math.pow(sn,3)*(u>.6?1:0)),y=lerp(tp,bt,Math.pow(sn,.55));ps.push(x+(u>.8?(y-tp)*.55*(u-.8)/.2:0),y,z);const col=y<-.12?[.5,.05,.03]:y<-.05?[.85,.85,.85]:[.035,.12,.24];cs.push(...col);if(i<nx&&k<nk){const p=i*(nk+1)+k;ix.push(p,p+1,p+nk+1,p+1,p+nk+2,p+nk+1)}}}
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));hg.setIndex(ix);hg.computeVertexNormals();const hm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.1,side:THREE.DoubleSide});mesh(hg,hm,null,q);
 {const p=[],id=[];for(let i=0;i<=nx;i++){const a=i*(nk+1)*3,b=a+nk*3;p.push(ps[a],ps[a+1]-.04,ps[a+2],ps[b],ps[b+1]-.04,ps[b+2]);if(i<nx){const k=i*2;id.push(k,k+2,k+1,k+1,k+2,k+3)}}const d=new THREE.BufferGeometry();d.setAttribute('position',new THREE.Float32BufferAttribute(p,3));d.setIndex(id);d.computeVertexNormals();dk.side=THREE.DoubleSide;mesh(d,dk,null,q)}
 const b=(x,y,z,a,h,d,m)=>mesh(new THREE.BoxGeometry(a,h,d),m,[x,y,z],q);
 b(1.15,.86,0,1.5,.85,1.15,w);b(1.2,1.5,0,1.2,.5,1.05,w);b(1.25,1.95,0,.95,.42,1.25,w);b(1.74,1.98,0,.03,.2,1.1,gl);b(1.25,1.98,.63,.8,.18,.02,gl);b(1.25,1.98,-.63,.8,.18,.02,gl);
 for(let i=0;i<5;i++){b(.6+i*.27,.95,.58,.13,.13,.02,gl);if(i<4)b(.75+i*.27,1.5,.53,.13,.13,.02,gl)}
 const f=mesh(new THREE.CylinderGeometry(.17,.2,.7,18),std(0x1c5f8c,.5),[.35,1.55,0],q);mesh(new THREE.CylinderGeometry(.02,.03,1.2,8),w,[1.2,2.7,0],q);b(1.2,2.85,0,.05,.05,.7,w);
 for(const x of [-.55,-1.55]){const d=new THREE.Group();d.position.set(x,.95,0);q.add(d);const c=mesh(new THREE.CylinderGeometry(.36,.36,.72,28),std(0x23282c,.5),null,d);c.rotation.x=Math.PI/2;for(let i=0;i<9;i++){const r=mesh(new THREE.TorusGeometry(.375,.03,6,30),std(i%2?0x2d3338:0x16191c,.5),[0,0,-.32+i*.08],d)}for(const z of[-.4,.4]){mesh(new THREE.TorusGeometry(.45,.045,10,32),ye,[0,0,z],d);for(let k=0;k<3;k++){const r=mesh(new THREE.BoxGeometry(.88,.06,.04),ye,[0,0,z],d);r.rotation.z=k*1.047}}}
 // kıç makarası ve vinç
 b(-2.6,.75,0,.18,.6,.18,ye);const jib=b(-3.05,1.35,0,1.5,.12,.12,ye);jib.rotation.z=-.35;const sv=mesh(new THREE.TorusGeometry(.24,.07,10,28),std(0x8f999f,.3,.9),[-3.62,.62,0],q);b(-3.42,.55,0,.4,.1,.5,dk);
 for(let i=0;i<14;i++){for(const z of[-.62,.62])mesh(new THREE.CylinderGeometry(.012,.012,.26,5),w,[-3.1+i*.27,.58,z],q)}for(const z of[-.62,.62])b(-1.35,.71,z,3.6,.02,.02,w);
 q.sv=V(-3.88,.5,0);return q}
export const DEP=-12.5;
export function side(env){
 const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.45;
 const sky=cv(16,512,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#3f86bd');r.addColorStop(.55,'#a9d2e6');r.addColorStop(1,'#eadfc8');g.fillStyle=r;g.fillRect(0,0,w,h)});s.background=tex(sky);
 const floor=x=>x<-17?1.0+ (x<-19?(fbm(x*.4,2)-.5)*.4:0):lerp(1.0,DEP,ss(-17.5,-5,x))+(fbm(x*.6,5)-.5)*.5*ss(-16,-10,x);
 const Zb=-7;
 // zemin kesiti
 const sh=new THREE.Shape();sh.moveTo(-34,-70);for(let i=0;i<=240;i++){const x=-34+i*68/240;sh.lineTo(x,floor(x))}sh.lineTo(34,-70);
 const soil=cv(1024,1024,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h;const l=fbm(u*2,v*30+fbm(u*5,v*4)*3,4),n=fbm(u*150,v*150,3),pb=Math.max(0,noise(u*70,v*90)-.8)*3.2,ck=Math.pow(1-Math.abs(fbm(u*9,v*14,4)-.5)*2,14);const k=.38+l*.8+(n-.5)*.75+pb-ck*.28;const i=(y*w+x)*4;d.data[i]=112*k;d.data[i+1]=82*k;d.data[i+2]=58*k;d.data[i+3]=255}g.putImageData(d,0,0)});
 const st=tex(soil);st.wrapS=st.wrapT=THREE.MirroredRepeatWrapping;st.repeat.set(1/13,1/13);const eg=new THREE.ExtrudeGeometry(sh,{depth:-Zb,bevelEnabled:false,curveSegments:1});eg.translate(0,0,Zb);
 const top=noiseCv(256,8,[150,134,104],[205,188,150]);const tt=tex(top);tt.repeat.set(1/6,1/6);
 const soilM=std(0xffffff,.95,0,{map:st}),topM=std(0xffffff,.95,0,{map:tt});const em=mesh(eg,[soilM,topM],null,s);
 // çim
 const lg=new THREE.PlaneGeometry(17,40,60,60);lg.rotateX(-Math.PI/2);mesh(lg,std(0x7d9a55,.95,0,{map:tex(noiseCv(256,10,[150,160,120],[255,255,225]),true,[4,8])}),[-26.3,1.06,-20.2],s).position.y=1.12;
 // istasyon
 const B=new THREE.Group();B.position.set(-19.6,1.1,-1.7);s.add(B);const w=std(0xe9e4d8,.7),rf=std(0x5b6970,.6),gl=std(0x173246,.1,.4);
 mesh(new THREE.BoxGeometry(2.7,1.5,2.2),w,[0,.75,0],B);mesh(new THREE.BoxGeometry(2.95,.16,2.45),rf,[0,1.56,0],B);mesh(new THREE.BoxGeometry(.5,.95,.05),rf,[-.8,.48,1.12],B);for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.4,.42,.05),gl,[-.1+i*.55,.95,1.12],B);mesh(new THREE.BoxGeometry(.7,.35,.7),rf,[.6,1.8,-.3],B);mesh(new THREE.CylinderGeometry(.03,.05,2.6,8),rf,[-.9,2.9,-.4],B);const dish=mesh(new THREE.SphereGeometry(.42,24,12,0,6.28,0,1.0),w,[-.2,2.15,.1],B);dish.rotation.x=-2.1;
 seed(3);const leaf=[0x4f7a3a,0x5d8c43,0x456d36];for(let i=0;i<26;i++){const x=-21.5-rnd()*9,z=-1.5-rnd()*14,h=.7+rnd()*.9;mesh(new THREE.CylinderGeometry(.06,.09,h,7),std(0x6b4a30),[x,1.1+h/2,z],s);for(let k=0;k<3;k++)mesh(new THREE.IcosahedronGeometry(.42+rnd()*.3,2),std(leaf[k],.9),[x+(rnd()-.5)*.5,1.2+h+k*.28,z+(rnd()-.5)*.5],s)}
 // deniz: arka perde, ön cam, yüzey
 const wat=(a,b,c)=>tex(cv(8,512,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,a);r.addColorStop(.35,b);r.addColorStop(1,c);g.fillStyle=r;g.fillRect(0,0,w,h)}));
 const wp=(z,m)=>{const g=new THREE.PlaneGeometry(68,-DEP+1.5);const q=new THREE.Mesh(g,m);q.position.set(0,(DEP-1.5)/2,z);s.add(q);return q};
 wp(Zb+.05,new THREE.MeshBasicMaterial({map:wat('#3f9fc4','#0f5480','#041a30')}));
 const front=wp(-.02,new THREE.MeshBasicMaterial({map:wat('rgba(90,190,220,.34)','rgba(20,90,140,.36)','rgba(3,20,45,.5)'),transparent:true,depthWrite:false}));front.renderOrder=5;
 // cam zemin altında görünmesin diye kesit önde
 const SG=new THREE.PlaneGeometry(90,120,220,200);SG.rotateX(-Math.PI/2);SG.translate(28,0,-60);const SM=new THREE.MeshPhysicalMaterial({color:0x1f7aa0,roughness:.12,metalness:.05,transparent:true,opacity:.9,envMapIntensity:1.6,side:THREE.DoubleSide,bumpMap:tex(noiseCv(256,14,[0,0,0],[255,255,255],4),false,[26,34]),bumpScale:1.6});const surf=new THREE.Mesh(SG,SM);surf.receiveShadow=true;s.add(surf);const sp0=SG.attributes.position.array.slice();
 const wave=(x,z,t)=>Math.sin(x*.8+t*1.6)*.07+Math.sin(z*.55+x*.35+t*1.2)*.08+Math.sin(x*2.1-t*2.2+z)*.025;
 const S=ship();S.scale.setScalar(.92);s.add(S);
 const cab=std(0x111416,.4,.1,{envMapIntensity:2}),or=std(0xff7a1a,.42,0,{emissive:0xff5a00,emissiveIntensity:.25});
 const L=new Tube(.085,cab,s,260,10),R=new Tube(.085,cab,s,200,10),N=new Tube(.095,or,s,200,10),rope=new Tube(.03,std(0xe5d6ac,.8),s,30,6);
 const buoy=new THREE.Group();s.add(buoy);mesh(new THREE.SphereGeometry(.38,28,18),std(0xff5a1f,.4),null,buoy);mesh(new THREE.TorusGeometry(.385,.05,10,30),std(0xffffff,.5),null,buoy).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.025,.025,.9,8),std(0xdddddd,.4),[0,.7,0],buoy);const bl=glow(0xffe08a,.9,buoy);bl.position.y=1.2;
 // dalgıç
 const D=new THREE.Group();s.add(D);const su=std(0x1b2126,.6),fin=std(0xf2b01e,.5);const cap=(r,l,m,p,rz=0,rx=0)=>{const q=mesh(new THREE.CapsuleGeometry(r,l,8,16),m,p,D);q.rotation.set(rx,0,rz);return q};
 cap(.2,.5,su,[0,0,0]);mesh(new THREE.SphereGeometry(.17,20,16),su,[0,.52,0],D);mesh(new THREE.SphereGeometry(.13,20,16),std(0x7fd0ea,.08,.3),[0,.54,.09],D);const tk=cap(.11,.45,std(0xd9dde0,.3,.6),[0,.05,-.27]);const arms=[cap(.07,.4,su,[-.33,.1,.08],-.7),cap(.07,.4,su,[.33,.1,.08],.7)];const legs=[cap(.085,.55,su,[-.12,-.65,0]),cap(.085,.55,su,[.12,-.65,0])];for(const x of[-.12,.12]){const f=mesh(new THREE.BoxGeometry(.17,.04,.45),fin,[x,-1.05,.14],D);f.rotation.x=.5}const lamp=glow(0xfff2c0,.6,D);lamp.position.set(.5,-.12,.35);D.scale.setScalar(.9);
 const bub=[];for(let i=0;i<16;i++)bub.push(glow(0xcdefff,.12,s));
 const pul=glow(0x7fe9ff,2.0,s),tr=[];for(let i=0;i<14;i++)tr.push(glow(0x35c4ff,.8,s));const hit=glow(0xff4a30,2.4,s);[pul,...tr,hit].forEach(q=>q.renderOrder=9);
 const sun=new THREE.DirectionalLight(0xfff0d8,2.6);sun.position.set(10,18,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-16,near:1,far:60});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;s.add(sun,sun.target);s.add(new THREE.HemisphereLight(0xcfe8f5,0x5a4632,.9));
 const rays=[];for(let i=0;i<6;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.1+i%3*.5,11),new THREE.MeshBasicMaterial({map:tex(cv(64,256,(g)=>{const r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,'rgba(190,240,255,.5)');r.addColorStop(1,'rgba(190,240,255,0)');g.fillStyle=r;g.fillRect(0,0,64,256);const k=g.createLinearGradient(0,0,64,0);k.addColorStop(0,'#000');k.addColorStop(.5,'rgba(0,0,0,0)');k.addColorStop(1,'#000');g.fillStyle=k;g.fillRect(0,0,64,256)})),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.35}));q.rotation.z=.22;s.add(q);rays.push(q)}
 seed(9);const mot=points(500,()=>[(rnd()-.5)*50+4,DEP*rnd(),-.4-rnd()*5.5],0xa9dcf0,.07,s,.45);
 const zc=-1.2,cy=x=>floor(x)+.1; const run=(a,b,n)=>{const o=[];for(let i=0;i<=n;i++){const x=lerp(a,b,i/n);o.push(V(x,cy(x),zc))}return o};
 const cat=(p,q,sag,n=16)=>{const o=[];for(let i=1;i<=n;i++){const u=i/n;o.push(V(lerp(p.x,q.x,u),lerp(p.y,q.y,u)-sag*Math.sin(u*Math.PI),lerp(p.z,q.z,u)))}return o};
 const X0=4,X1=6.2; // kopuk uçlar
 // yükselen uç eğrisi: dir -1 sol kablo, +1 sağ kablo
 const rise=(k,end,dir)=>{const x0=dir<0?X0:X1,tx=end.x+dir*lerp(.4,5.5,k);const base=dir<0?run(-18.4,Math.min(tx,x0-.3),70):run(Math.max(tx,x0+.3),32,60).reverse();const a=base[base.length-1];const o=base.concat(cat(a,end,(1-k)*0+lerp(0,1.6,k),18).map((v,i)=>{const u=(i+1)/18;const h=Math.pow(u,1.0+.9*k);return V(lerp(a.x,end.x,Math.pow(u,1-.35*k)),lerp(a.y,end.y,h),v.z)}));return o};
 function base(t,shipX,cam){[pul,...tr,hit,D,buoy,R.m,N.m,rope.m,...bub].forEach(o=>o.visible=false);S.position.set(shipX,.3+Math.sin(t*1.3)*.06,-2.2+0);S.rotation.z=Math.sin(t*1.1)*.018;S.rotation.x=Math.sin(t*.9)*.03;const p=SG.attributes.position;for(let i=0;i<p.count;i++){p.array[i*3+1]=wave(sp0[i*3],sp0[i*3+2],t)}p.needsUpdate=true;SG.computeVertexNormals();rays.forEach((q,i)=>{q.position.set(cam.position.x-6+i*2.6+Math.sin(t*.5+i)*.3,-5.3,-6+i*.5);q.material.opacity=.2+.12*Math.sin(t*.8+i*2)});mot.position.x=Math.sin(t*.2)*.4;sun.position.set(cam.position.x+8,18,16);sun.target.position.set(cam.position.x,-3,-3)}
 const sheave=()=>S.localToWorld(S.sv.clone());
 return {s,S,X0,X1,cy,zc,
  // ışık darbesi: u 0..1 gidiş, r 0..1 dönüş, w geniş plan
  isik(t,u,r,w,cam){const c0=run(-18.4,X0,90);const c=L.set(c0);const far=X0-(-18.4);const uu=r>0?1-r:u;const pt=c.getPointAt(clamp(uu,.001,.999));const tx=lerp(pt.x,pt.x,1);
   const cp=V(lerp(tx+.6,-10,w),lerp(pt.y+1.5,9,w),lerp(9.5,31,w));cam.fov=46;cam.position.copy(cp);if(w>0)cam.position.x=lerp(tx+.6,-33,w);cam.lookAt(lerp(tx,-9.2,w),lerp(pt.y+.35,-4.6,w),lerp(zc,-1.2,w));base(t,-60,cam);R.m.visible=true;R.set(run(X1,32,60));S.visible=false;
   if(u>0&&r<1){pul.visible=true;pul.position.copy(pt);pul.position.y+=.1;pul.material.color.set(r>0?0xffb14a:0x7fe9ff);tr.forEach((q,i)=>{const v=clamp(uu+(r>0?1:-1)*(i+1)*.006,.001,.999);q.visible=true;q.position.copy(c.getPointAt(v));q.position.y+=.1;q.material.color.set(r>0?0xff8a1f:0x35c4ff);q.scale.setScalar(.95*(1-i/15));q.material.opacity=.8*(1-i/15)})}
   const h=r>0?Math.exp(-r*9):0;if(h>.02||w>.3){hit.visible=true;hit.position.copy(c.getPointAt(.999));hit.position.y+=.15;hit.scale.setScalar(w>.3?1.7+.3*Math.sin(t*7):2.2+h*2);hit.material.opacity=w>.3?.9:h}
   return {a:V(-18.4,cy(-18.4)+.4,zc),b:V(X0,cy(X0)+.5,zc)}},
  // gemi + dalgıç inişi e 0..1
  dalgic(t,e,cam){L.set(run(-18.4,X0,90));cam.fov=46;const y=lerp(2.2,DEP+3.2,ss(.42,1,e));cam.position.set(lerp(8.2,5.6,ss(0,.6,e)),y,lerp(15.5,10.5,e));cam.lookAt(lerp(6.8,5.4,ss(0,.5,e)),lerp(.2,DEP+1.2,ss(.42,1,e)),-1.8);S.visible=true;base(t,lerp(8.6,6.6,eo(0,.45,e)),cam);R.m.visible=true;R.set(run(X1,32,60));D.visible=true;D.position.set(4.6,lerp(-1.1,-3.1,ss(.1,.6,e)),-.9);D.rotation.set(.12,.35+Math.sin(t)*.1,Math.sin(t*1.4)*.06);legs.forEach((l,i)=>l.rotation.x=Math.sin(t*5+i*3.14)*.3);
   bub.forEach((b,i)=>{const a=(t*.8+i/16)%1;b.visible=true;b.position.set(D.position.x+.05+Math.sin(i*5+t*3)*.12,D.position.y+.7+a*2.2,-.8);b.material.opacity=(1-a)*.8;b.scale.setScalar(.08+a*.12)});return D.position.clone().add(V(0,1.1,0))},
  // uç çekme. a: sol uç 0..1, b: şamandıra 0..1, c: sağ uç 0..1, n: yeni kablo 0..1, d: dibe inme 0..1, m: kamera
  onar(t,o,cam){const {a=0,b=0,c=0,n=0,d=0}=o;S.visible=true;const sx=lerp(8.0,11.6,ss(0,1,b));
   cam.fov=46;const cx=o.cx??6,cyy=o.cy??-4.6,cz=o.cz??20.5;cam.position.set(cx+(o.dx||0),cyy+1.6,cz);cam.lookAt(cx,cyy,-1.5);base(t,sx,cam);S.position.y+=0;S.updateMatrixWorld();const sv=sheave();const bp=V(3.2,.12+wave(3.2,-1.6,t),-1.6);
   const endL=V(X0,cy(X0),zc).lerp(sv,ss(0,1,a)).lerp(bp.clone().add(V(0,-.25,0)),b);
   const lp=(p,q)=>p.map((v,i)=>{const f=q[Math.min(q.length-1,Math.round(i*(q.length-1)/(p.length-1)))];return v.clone().lerp(f,d)});
   let l=rise(Math.pow(a,.6),endL,-1);if(a<=0)l=run(-18.4,X0,88);const cL=L.set(d>0?lp(l,run(-18.4,X0-1.2,l.length-1)):l);
   const endR=V(X1,cy(X1),zc).lerp(sv,ss(0,1,c));let r=rise(Math.pow(c,.6),endR,1);if(c<=0)r=run(X1,32,60).reverse();R.m.visible=true;const cR=R.set(d>0?lp(r,run(X1+1.2,32,r.length-1).reverse()):r);
   if(a>0&&a<1){rope.m.visible=true;rope.set([endL.clone(),endL.clone().lerp(sv,.5),sv.clone().add(V(0,.02,0))])}if(c>0&&c<1&&c>.001){rope.m.visible=true;rope.set([endR.clone(),endR.clone().lerp(sv,.5),sv.clone().add(V(0,.02,0))])}
   buoy.visible=b>.02&&d<.4;buoy.position.copy(endL).add(V(0,.25,0));buoy.scale.setScalar(eo(.02,.2,b)*(1-ss(.1,.4,d))+.001);buoy.rotation.z=Math.sin(t*1.7)*.12;bl.material.opacity=.4+.6*(Math.sin(t*6)>0);
   let cN=null;if(n>0){N.m.visible=true;const p=cL.getPoint(1),q=cR.getPoint(1);const full=[p,...cat(p,q,lerp(6.6,.6,d),30)];if(d>0)full.forEach((v,i)=>{const u=i/30,k=Math.min(1,Math.sin(u*Math.PI)*3);v.z+=Math.sin(u*Math.PI*3)*1.0*d*Math.sin(u*Math.PI);v.y=Math.max(lerp(v.y,cy(v.x)+.02,ss(.6,1,d)*k),k>0?cy(v.x)+.02:-99)});if(n<1)full.reverse();const k=Math.max(2,n*30);const pts=[];for(let i=0;i<=40;i++){const u=i/40*k;const j=Math.min(29,Math.floor(u));pts.push(full[j].clone().lerp(full[j+1],u-j))}cN=N.set(pts)}
   if(o.isik){const all=[cL,cN,cR].filter(Boolean);tr.forEach((q,i)=>{const u=(t*.5+i/14)%1;const x=u*3;const j=Math.min(2,Math.floor(x));let f=x-j;const cc=all[j];if(!cc)return;f=j===0?lerp(.72,1,f):j===2?1-f*.35:f;q.visible=true;q.position.copy(cc.getPoint(f));q.scale.setScalar(1.0);q.material.color.set(0x5fdcff);q.material.opacity=.9*o.isik})}
   return {L:cL.getPoint(1),R:cR.getPoint(1),N:cN&&cN.getPoint(.5),bp}}
 }}
