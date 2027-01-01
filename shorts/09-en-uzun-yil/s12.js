// Açılış ve taht: ezilme(env) -> ezilmeWide, ezilmeYakin · taht(env) -> tahtGiris, tahtYakin, tahtKavga · s12(env) ikisini birleştirir (o.s çekime göre değişir)
import {THREE,seed,rnd,clamp,lerp,ss,eo,cv,tex,V,std,mesh,puff} from './lib.js';
import {sezar,levha,ahsap,sutun,isikla,parsomen,RENK} from './sezar.js';
const D=new THREE.Object3D(),PI=Math.PI,can=(a,b,x)=>{const u=clamp((x-a)/(b-a));return Math.sin(u*PI)},yay=(x,f=22,s=9)=>x<0?0:Math.exp(-s*x)*Math.cos(f*x);
const koy=(im,i,p,r,s)=>{D.position.set(...p);D.rotation.set(...r);Array.isArray(s)?D.scale.set(...s):D.scale.setScalar(s);D.updateMatrix();im.setMatrixAt(i,D.matrix)};
let _sf;const sayfaMat=()=>_sf||(_sf=std(0xffffff,.85,0,{side:THREE.DoubleSide,map:tex(cv(192,240,(g,W,H)=>{parsomen(g,W,H);g.strokeStyle=RENK.murekkep;g.lineWidth=5;g.strokeRect(12,12,W-24,H-24);g.fillStyle='#b3261e';g.fillRect(12,12,W-24,40);g.lineWidth=3;for(let y=0;y<4;y++)for(let x=0;x<4;x++)g.strokeRect(28+x*36,70+y*38,28,28)}))}));
const sayfaGeo=(w=.3,h=.38,b=.06)=>{const g=new THREE.PlaneGeometry(w,h,6,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,b*Math.cos(p.getX(i)/w*3)+b*.5*Math.sin(p.getY(i)/h*4));g.computeVertexNormals();return g};
const grup=(n,g,m,s)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.castShadow=true;s.add(q);return q};
const gok=(a,b,c)=>tex(cv(8,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(.8,c);g.fillStyle=q;g.fillRect(0,0,W,H)}));
const izgara=(yazi)=>(g,W,H)=>{const n=13,m=15,b=W/(n+1.2),ox=(W-n*b)/2,oy=(H-m*b)/2;g.lineWidth=W*.004;for(let j=0;j<m;j++)for(let i=0;i<n;i++){g.fillStyle=j==0?'#b3261e':(i*7+j*3)%11==0?'#e9b44c':'#fff6dc';g.strokeStyle=RENK.murekkep;g.beginPath();g.roundRect(ox+i*b+b*.09,oy+j*b+b*.09,b*.82,b*.82,b*.12);g.fill();g.stroke()}
 if(yazi){g.fillStyle='#fff3cf';g.strokeStyle='#b3261e';g.lineWidth=W*.018;g.beginPath();g.roundRect(W*.09,H*.31,W*.82,H*.36,W*.05);g.fill();g.stroke();g.textAlign='center';g.textBaseline='middle';g.font=`900 ${W*.4}px Inter`;g.fillStyle='#b3261e';g.fillText(yazi,W/2,H*.505)}
 else{const r=W*.2;g.fillStyle='#f0b429';g.strokeStyle='#8a3a12';g.lineWidth=W*.02;g.beginPath();for(let i=0;i<32;i++){const a=i/32*2*PI,R=i%2?r:r*1.5;g.lineTo(W/2+Math.cos(a)*R,H/2+Math.sin(a)*R)}g.closePath();g.fill();g.stroke();g.beginPath();g.arc(W/2,H/2,r*.82,0,7);g.fillStyle='#ffd75e';g.fill();g.stroke()}};
const sifirla=(q,t)=>{q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.set(1,1,1);q.kafa.rotation.set(0,0,0);q.kafa.scale.set(1,1,1);q.govde.rotation.set(0,0,0);q.govde.position.set(0,0,0);q.nefes(t);q.pelerin(t,.1);q.tacDus(0)};
const kirp=t=>can(0,.14,t%2.3-1.2);

export function ezilme(env){const s=new THREE.Scene();s.background=gok('#2f9be8','#9fdcff','#ffeec2');const L=isikla(s,env,7,{guc:2.5,env:.3,yari:.6});L.gunes.shadow.camera.far=60;
 // zemin: sıcak taş döşeme
 const zt=tex(cv(512,512,(g)=>{seed(5);g.fillStyle='#8f5f34';g.fillRect(0,0,512,512);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const x=i*128+(j%2)*64;g.fillStyle=`hsl(${34+rnd()*8},${58+rnd()*14}%,${55+rnd()*10}%)`;for(const d of[0,512]){g.beginPath();g.roundRect(x+d+4,j*128+4,120,120,16);g.fill()}}}),true,[16,16]);
 mesh(new THREE.PlaneGeometry(70,70).rotateX(-PI/2),std(0xffffff,.9,0,{map:zt}),[0,0,0],s);
 // tapınak ve çevre
 const ms=std(0xfbeed6,.7),kr=std(0xd9653a,.8),kz=std(0xc23b2e,.8),tp=new THREE.Group();tp.position.set(0,0,-15);s.add(tp);
 for(let i=0;i<4;i++)mesh(new THREE.BoxGeometry(13.6-i*.7,.3,7-i*.7),ms,[0,.15+i*.3,0],tp);mesh(new THREE.BoxGeometry(9.4,5,3.6),std(0xe8a56a,.8),[0,3.6,-.6],tp);mesh(new THREE.BoxGeometry(1.9,3.6,.2),std(0x6a3420,.8),[0,3,1.25],tp);
 for(let i=0;i<6;i++){const c=sutun(5,.46,0xfff3dd);c.position.set((i-2.5)*2.05,1.2,2.1);tp.add(c)}mesh(new THREE.BoxGeometry(11.9,.8,5.6),ms,[0,6.6,0],tp);mesh(new THREE.BoxGeometry(11.95,.28,5.65),kz,[0,6.6,0],tp);
 const uc=new THREE.Shape();uc.moveTo(-6.3,0);uc.lineTo(6.3,0);uc.lineTo(0,2.3);const ug=new THREE.ExtrudeGeometry(uc,{depth:5.6,bevelEnabled:false});mesh(ug,ms,[0,7,-2.9],tp);const uk=mesh(new THREE.ExtrudeGeometry(uc,{depth:.1,bevelEnabled:false}),kz,[0,7.28,2.72],tp);uk.scale.set(.8,.72,1);for(const d of[-1,1]){const m=mesh(new THREE.BoxGeometry(6.9,.22,6.1),kr,[d*3.2,8.27,0],tp);m.rotation.z=-d*.35}
 seed(21);const ev=[0xf2b56b,0xf7d08a,0xe98f5c,0xf6c9a0];for(const d of[-1,1])for(let i=0;i<4;i++){const w=3.4,h=3.6+rnd()*2.6,x=d*(7.2+i*.5),z=-9.5+i*4.1,m=new THREE.Group();m.position.set(x,0,z);s.add(m);mesh(new THREE.BoxGeometry(w,h,w),std(ev[(i+(d>0?2:0))%4],.85),[0,h/2,0],m);const r=mesh(new THREE.ConeGeometry(2.9,1.1,4),kr,[0,h+.55,0],m);r.rotation.y=PI/4;for(let j=0;j<2;j++)for(let u=0;u<2;u++){mesh(new THREE.BoxGeometry(.1,.95,.6),std(0x5a3322,.8),[-d*1.7,1.4+j*1.7,(u-.5)*1.5],m);mesh(new THREE.BoxGeometry(.6,.95,.1),std(0x5a3322,.8),[(u-.5)*1.5,1.4+j*1.7,1.7],m)}}
 for(const[x,z,h]of[[-4.9,-9,5],[4.9,-9,5],[-5.1,-4.5,4],[5.1,-4.5,4]]){const c=mesh(new THREE.SphereGeometry(.62,18,14),std(0x3f8f45,.9),[x,h/2+.5,z],s);c.scale.y=h/1.24;mesh(new THREE.CylinderGeometry(.5,.38,.7,16),kr,[x,.35,z],s)}
 const bl=new THREE.MeshBasicMaterial({color:0xffffff});for(const[x,y,z,r]of[[-9,15,-40,2.6],[8,18,-42,3.2],[1,22,-45,2.4]])for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(r*(1-.18*Math.abs(i-1.4)),16,12),bl);m.position.set(x+(i-1.5)*r*.95,y,z);m.scale.y=.6;s.add(m)}
 // dev takvim: kök ön alt kenarda (menteşe), yukarı +Y
 const W=3.7,H=3.9,K=1.15,tk=new THREE.Group(),ic=new THREE.Group();s.add(tk);tk.add(ic);const lv=levha(W,H,izgara('445'),{px:260,kal:.14,cer:.2});ic.position.set(0,H/2+.2,-.12);ic.add(lv);
 const kt=(rep,d)=>std(0xffffff,.9,0,{map:tex(cv(64,256,(g)=>{seed(8);g.fillStyle='#f6e6bd';g.fillRect(0,0,64,256);for(let i=0;i<46;i++){g.fillStyle=rnd()>.35?`rgba(120,75,30,${.2+rnd()*.45})`:'#fff8e2';const p=rnd()*(d?64:256);d?g.fillRect(p,0,1+rnd()*1.3,256):g.fillRect(0,p,64,1.5+rnd()*2.5)}}),true,rep)}),ya=kt([2,1],1),al=kt([1,2],0),ah=ahsap(0x9a5f30);
 mesh(new THREE.BoxGeometry(W+.1,H+.1,K),[ya,ya,al,al,ya,ya],[0,0,-K/2-.06],ic);mesh(new THREE.BoxGeometry(W+.4,H+.4,.14),ah,[0,0,-K-.1],ic);
 const z=sezar();s.add(z);
 const toz=grup(64,new THREE.SphereGeometry(1,14,10),std(0xf2dcb0,1,0,{emissive:0x6b5230}),s),sg=sayfaGeo(),sf=grup(46,sg,sayfaMat(),s),yr=grup(26,sg,sayfaMat(),s);seed(31);
 const A=[...Array(64)].map(()=>[rnd(),rnd(),rnd(),rnd()]),B=[...Array(46)].map(()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);for(let i=0;i<26;i++){const d=i%2?1:-1;koy(yr,i,[d*(.95+rnd()*1.7),.035+i*.002,.35+rnd()*2.2],[-PI/2+.05,0,rnd()*6],1)}
 const nf=[0,1,2,3].map(()=>puff(0xffffff,.2,s));const kenar=(y,th,x=0)=>{tk.position.set(x,y,.32);tk.rotation.set(-th,0,0)};
 const yat=(t,ez,hz)=>{z.position.set(0,.13,-1);z.rotation.set(PI/2,0,0);z.kafa.rotation.set(-PI/2+.06+hz[0],hz[1],hz[2]);const q=clamp(ez,.35,1.15);z.kafa.scale.set(lerp(1.35,1,clamp((q-.35)/.65)),q,1);z.tacDus(1);z.pelerin(t,0)};
 const uc2=(t,bas,b)=>{for(let i=0;i<46;i++){const r=B[i];if(b){const p=(r[0]+t*.34*(.7+r[3]*.5))%1,on=i%3==0,y=3.2-p*3.4;koy(sf,i,[(on?(r[1]<.5?-1:1)*(.52+.35*r[3]):(r[1]-.5)*3.4)+.06*Math.sin(t*3+i),y,on?.95+r[2]*.5:.2+r[2]*.5+(y>1?(y-1)*-.1+.3:.5)],[t*2*(r[3]-.3)+i,Math.sin(t*3+i)*.8,t*(r[4]-.5)*3+i],on?.55:.7)}
  else{const u=(t-bas)*(1+.3*r[4]),an=r[0]*2*PI,v=1.6+r[1]*2.6;if(u<=0){koy(sf,i,[0,-9,0],[0,0,0],0);continue}const y=.4+(3+r[2]*3.4)*u-3*u*u;koy(sf,i,[(Math.cos(an)<0?-1:1)*Math.max(.95,Math.abs(Math.cos(an))*(1.7+v*Math.min(u,1.5)*.55)),Math.max(y,.05),.7+Math.abs(Math.sin(an))*v*u*.6],y<.05?[-PI/2,0,i]:[u*7*(r[3]-.3)+i,u*3,u*4*(r[4]-.5)+i],1)}}sf.instanceMatrix.needsUpdate=true};
 const tozla=(u)=>{for(let i=0;i<64;i++){const r=A[i],an=i/64*2*PI+r[0]*.2,R=2+(1.1+1.5*r[1])*eo(0,1,u/.8),b=u<=0?0:(.16+.24*r[2])*Math.min(1,.35+u*9)*(1-ss(.16,.42+r[3]*.35,u));koy(toz,i,[Math.cos(an)*R,.12+b*.5+u*.5*r[3],.0+Math.sin(an)*R*.85],[0,0,0],Math.max(b,1e-4))}toz.instanceMatrix.needsUpdate=true};
 const o={s,
 ezilmeWide(t,k,a,cam){o.s=s;k=clamp(k);nf.forEach(m=>m.visible=false);const sn=k*2.3,vr=.276,u=sn-vr;sifirla(z,t);yr.visible=u>.5;let sar=0;
  if(u<0){const f=Math.pow(k/.12,1.7),y=lerp(2.95,.62,f);kenar(y,lerp(.3,.7,f));const e=clamp((y-.2)/2.35,.25,1);z.position.set(0,0,.0);z.scale.set(lerp(1.45,1,e),e,lerp(1.3,1,e));z.kafa.rotation.x=-.34;z.yuz({kapak:0,kasY:1.5,kasA:-.7,bak:[0,1],agiz:.95});z.kol([-2.55,.55,-.35],[-2.55,.55,-.35]);z.pelerin(t,.35)}
  else{const e=.93-.36*yay(u/1.15,20,6);kenar(e,.72-.05*yay(u,24,6),.02*yay(u,30,5));sar=yay(u,48,7);const kn=ss(.5,.95,u),dn=can(.55,.95,u)+kirp(t);yat(t,e/.93,[-.05*a,.1*Math.sin(t*2.1)*kn,.07*kn+.04*Math.sin(t*3)*a]);
   z.yuz(u<.5?{kapak:0,kasY:1,kasA:-.5,bak:[.5*Math.sin(u*30),.3*Math.cos(u*30)],agiz:.3,gul:-.5}:{kapak:.5+.45*clamp(dn),kasA:.5,kasY:-.15+.3*a,bak:[0,.05],agiz:a,gul:-.9});const vu=.14*Math.abs(Math.sin(t*7))*a;z.kol([-PI-.05-vu,.72,.12],[-PI-.05-vu*.6,.72,.12])}
  tozla(u);uc2(sn,vr,false);const y=ss(.05,.8,u);cam.fov=38;cam.position.set(lerp(.5,-.35,y)+.05*sar,lerp(1.75,2.3,y)+.12*sar,lerp(11.4,7.8,y));cam.lookAt(V(.04*sar,lerp(2.05,.5,y)+.1*sar,0))},
 ezilmeYakin(t,k,a,cam){o.s=s;k=clamp(k);sifirla(z,t);yr.visible=true;const sn=k*3.6,b=yay(sn-1.48,20,6)*(sn>=1.48),ic2=ss(.8,.88,k)*(1-ss(.9,.97,k)*.0),ve=ss(.9,.99,k),e=.93-.17*b+.02*Math.sin(t*9)*a+.04*ic2-.1*ve;kenar(e,.72,0);
  yat(t,e/.93,[-.04-.05*a-.07*ic2+.1*ve,.16*Math.sin(t*1.9)*(1-ic2),.07+.06*Math.sin(t*2.7)+.05*ve]);
  const r=clamp((k-.82)/.14),goz=k>.82?[Math.cos(PI*(1-r))*.95,Math.sin(PI*r)*1.05]:[.25*Math.sin(t*1.3),.1];z.yuz({kapak:k>.82?lerp(.1,.58,ve):.47+.45*kirp(t),kasA:k>.82?lerp(.5,-.35,ic2):.75,kasY:k>.82?.5-.7*ve:-.1+.5*a,bak:goz,agiz:k>.82?Math.max(a,.22*ve+.14*ic2):a,gul:-1});
  const vu=.22*Math.abs(Math.sin(t*8))*a+.3*can(1.2,1.48,sn);z.kol([-PI-.03-vu,.62,.1],[-PI-.03-.5*vu,.62,.1]);
  tozla(-1);uc2(t,0,true);nf.forEach((m,i)=>{const p=clamp((k-.87-i*.018)/.09);m.visible=p>0&&p<1;m.position.set((i-1.5)*.1*p+.03,.17-.1*p,.95+p*.55);m.scale.setScalar(.16+.4*p);m.material.opacity=1.6*(1-p)});
  const sa=.05*b;cam.fov=32;cam.position.set(lerp(.55,.2,k),lerp(.95,.72,k)+sa,lerp(5.3,4.75,k));cam.lookAt(V(0,.38+sa,.4))}};
 return o}

export function taht(env){const s=new THREE.Scene();s.background=new THREE.Color(0x8a3a26);isikla(s,env,6,{guc:1.9,env:.34,yari:.6});
 const al=new THREE.MeshPhysicalMaterial({color:0xf0b429,roughness:.3,metalness:.5,clearcoat:.4,emissive:0x5a3200,emissiveIntensity:.45}),kz=std(0xc4182b,.75),kp=std(0xb01224,.8,0,{side:THREE.DoubleSide}),mr=std(0xf3cd96,.35);
 const zt=tex(cv(512,512,(g)=>{seed(9);for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=(i+j)%2?'#f3d3a2':'#c47a4a';g.fillRect(i*128,j*128,128,128);g.strokeStyle='rgba(255,255,255,.45)';for(let q=0;q<3;q++){g.lineWidth=1+rnd()*2;const x=i*128+rnd()*100,y=j*128+rnd()*100;g.beginPath();g.moveTo(x,y);g.lineTo(Math.min(x+50,i*128+126),Math.min(y+rnd()*50,j*128+126));g.stroke()}}}),true,[9,9]);
 mesh(new THREE.PlaneGeometry(36,36).rotateX(-PI/2),std(0xffffff,.28,0,{map:zt}),[0,0,0],s);
 const dt=tex(cv(512,512,(g)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#c9663a');q.addColorStop(1,'#eda765');g.fillStyle=q;g.fillRect(0,0,512,512);g.strokeStyle='#ffd98a';g.lineWidth=8;g.strokeRect(40,60,432,360);g.fillStyle='#8f2a22';g.fillRect(0,452,512,60);g.fillStyle='#f0b429';g.fillRect(0,444,512,10)}),true,[5,1]);
 mesh(new THREE.PlaneGeometry(26,9),std(0xffffff,.85,0,{map:dt}),[0,4.5,-5],s);
 for(const x of[-5,-3,3,5])for(const zz of[-3.9]){const c=sutun(8,.5,0xfff0d8);c.position.set(x,0,zz);s.add(c)}for(const d of[-1,1]){const c=sutun(8,.5,0xfff0d8);c.position.set(d*4.1,0,-.8);s.add(c)}
 // perdeler
 for(const d of[-1,1]){const g=new THREE.PlaneGeometry(2.5,7.6,50,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/1.25,y=p.getY(i)/7.6+.5,sk=1-.5*Math.exp(-Math.pow((y-.36)/.16,2));p.setXYZ(i,d*(1-(1-x*d)*.5*sk*2)*1.25,p.getY(i),.16*Math.sin(x*19)*(.6+.4*sk))}g.computeVertexNormals();mesh(g,kp,[d*2.05,4.1,-3.2],s);const b=mesh(new THREE.TorusGeometry(.34,.06,10,24),al,[d*2.75,3.05,-3.1],s);b.rotation.x=PI/2;b.scale.x=1.5}
 mesh(new THREE.BoxGeometry(7,.18,.18),al,[0,7.9,-3.1],s);
 // basamaklar ve halı
 for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(5-i*.7,.22,4.2-i*.7),mr,[0,.11+i*.22,-1.3-i*.06],s);const hy=mesh(new THREE.BoxGeometry(1.7,.03,7),kz,[0,.016,4.1],s);hy.castShadow=false;for(let i=0;i<3;i++){const f=-1.3-i*.06+2.1-i*.35;mesh(new THREE.BoxGeometry(1.7,.03,.5),kz,[0,.235+i*.22,f-.22],s);mesh(new THREE.BoxGeometry(1.7,.235,.03),kz,[0,.118+i*.22,f+.012],s)}for(const d of[-1,1])mesh(new THREE.BoxGeometry(.08,.035,7),al,[d*.85,.019,4.1],s);
 // taht (dünya y .66 üstünde), oturak üstü y=.66+.72
 const th=new THREE.Group();th.position.set(0,.66,-1.5);s.add(th);mesh(new THREE.BoxGeometry(1.5,.5,1.1),al,[0,.3,0],th);mesh(new THREE.BoxGeometry(1.2,.3,1.12),kz,[0,.3,.01],th);const ot=mesh(new THREE.BoxGeometry(1.25,.18,1.05),kz,[0,.62,.03],th);
 const sh=new THREE.Shape();sh.moveTo(-.85,0);sh.lineTo(-.85,2.1);sh.quadraticCurveTo(-.8,2.95,0,3.05);sh.quadraticCurveTo(.8,2.95,.85,2.1);sh.lineTo(.85,0);const bg=o=>new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3,...o});mesh(bg(),al,[0,.1,-.78],th);const ic=mesh(bg(),kz,[0,.32,-.7],th);ic.scale.set(.82,.86,1);for(let j=0;j<4;j++)for(let i=0;i<3+(j%2);i++)mesh(new THREE.SphereGeometry(.035,10,8),al,[(i-(2+(j%2))/2)*.36,1.1+j*.42,-.51],th);
 const gn=new THREE.Group();gn.position.set(0,3.3,-.7);th.add(gn);mesh(new THREE.SphereGeometry(.2,20,16),al,[0,0,0],gn);for(let i=0;i<12;i++){const q=i/12*2*PI,m=mesh(new THREE.ConeGeometry(.055,.24,8),al,[Math.cos(q)*.31,Math.sin(q)*.31,0],gn);m.rotation.z=q-PI/2}
 for(const d of[-1,1]){mesh(new THREE.BoxGeometry(.2,.14,1.15),al,[d*.72,1.14,.0],th);mesh(new THREE.CylinderGeometry(.08,.1,.6,16),al,[d*.72,.82,.48],th);mesh(new THREE.SphereGeometry(.15,20,16),al,[d*.72,1.19,.6],th);mesh(new THREE.SphereGeometry(.15,20,16),al,[d*.85,2.35,-.66],th);mesh(new THREE.SphereGeometry(.13,16,12),al,[d*.65,.07,.5],th)}
 const tb=new THREE.Group();tb.position.set(0,.66,-.55);s.add(tb);mesh(new THREE.BoxGeometry(.95,.3,.5),al,[0,.17,0],tb);mesh(new THREE.BoxGeometry(.9,.1,.46),kz,[0,.37,0],tb);
 for(const d of[-1,1]){const g=new THREE.Group();g.position.set(d*1.75,.44,-.9);s.add(g);mesh(new THREE.CylinderGeometry(.05,.16,1.7,14),al,[0,.85,0],g);mesh(new THREE.CylinderGeometry(.3,.12,.22,20),al,[0,1.78,0],g);g.userData.a=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.15-.02*i,.5,10),new THREE.MeshBasicMaterial({color:[0xff7a1a,0xffa52a,0xffd04a,0xff8f22][i]}));m.position.set((i-1.5)*.1,2.06,i%2*.1);g.add(m);g.userData.a.push(m)}s.userData[d]=g}
 const ates=t=>{for(const d of[-1,1])s.userData[d].userData.a.forEach((m,i)=>{const h=1+.25*Math.sin(t*13+i*2+d)+.12*Math.sin(t*23+i);m.scale.set(1,h,1);m.position.y=1.85+.25*h})};
 const z=sezar();s.add(z);
 // oturma parçaları: kumaş uyluklar
 const otr=new THREE.Group();z.govde.add(otr);for(const d of[-1,1]){const m=mesh(new THREE.CapsuleGeometry(.175,.42,8,18),z.mat.gi,[d*.19,.46,.34],otr);m.rotation.x=PI/2;const e=mesh(new THREE.CylinderGeometry(.165,.2,.2,20,1,true),z.mat.gi,[d*.19,.36,.55],otr)}const or=mesh(new THREE.SphereGeometry(.2,20,14),z.mat.gi,[0,.44,.34],otr);or.scale.set(1,.72,1.5);
 const otur=e=>{otr.visible=e;z.bacak.forEach((b,i)=>{const d=i?1:-1;e?b.position.set(d*.19,.33,.57):b.position.set(d*.17,.36,0);b.rotation.set(0,0,0)});th.visible=tb.visible=true};
 // ayaklı takvim
 const lk=new THREE.Group(),lg=new THREE.Group();s.add(lk);lk.add(lg);const lv=levha(.92,1.1,izgara(''),{px:420,kal:.1,cer:.09,renk:0xa8642e});lv.position.y=1.12;lg.add(lv);const ah=ahsap(0x8a4f24),ay=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.3,.55,0);lk.add(g);mesh(new THREE.CylinderGeometry(.05,.065,.5,12),ah,[0,-.24,0],g);const a=mesh(new THREE.SphereGeometry(.13,16,12),ah,[0,-.49,.06],g);a.scale.set(.9,.5,1.4);return g});
 const sf=grup(20,sayfaGeo(.28,.34,.04),sayfaMat(),s);seed(44);const B=[...Array(20)].map(()=>[rnd(),rnd(),rnd(),rnd()]);
 const yg=new THREE.PlaneGeometry(.74,.66,20,16),yp=yg.attributes.position;for(let i=0;i<yp.count;i++){const x=yp.getX(i),y=yp.getY(i),q=x/.6;yp.setXYZ(i,Math.sin(q)*.6,y,Math.cos(q)*.6-.03-.12*Math.max(0,Math.abs(y)-.2)+.06*Math.exp(-(x*x+Math.pow(y-.02,2))*22)+.015*Math.sin(y*17+x*6))}yg.computeVertexNormals();const yz=mesh(yg,sayfaMat(),[0,.42,0],z.kafa);
 const ortak=(t,ot)=>{sifirla(z,t);ates(t);otur(ot);yz.visible=!ot;lk.visible=sf.visible=!ot;if(ot){z.position.set(0,1.09,-1.5);z.pelerin(t,-.05)}z.tac.position.y+=.05;z.tac.rotation.x-=.1};
 const o={s,tahtKonum:V(0,2.9,-1.1),
 tahtGiris(t,k,a,cam){o.s=s;k=clamp(k);ortak(t,true);const g=ss(.58,.66,k)-ss(.93,1,k)*.25,vr=can(.64,.72,k),ba=ss(0,.18,k);z.kafa.rotation.set(.04-.06*g-.03*a,lerp(.5,0,ba)+.07*Math.sin(t*1.7),.03*Math.sin(t*2.3)-.05*g);z.govde.scale.multiplyScalar(1+.03*vr);z.yuz({kapak:.46+.5*kirp(t),kasA:.1,kasY:-.7+.6*a,tek:.5*g,bak:[lerp(.9,0,ba),0],agiz:a,gul:.8});
  z.kol([lerp(-.62,-.82,g)+.1*vr,lerp(.42,-.1,g),lerp(-.75,-1.75,g)],[-.62,.42,-.75+.1*Math.sin(t*5)*a]);z.kollar[0].dirsek.rotation.z=.75*g;
  cam.fov=36;cam.position.set(lerp(-1.3,-.25,ss(0,1,k)),lerp(1.1,1.75,k),lerp(7.6,4.7,ss(0,1,k)));cam.lookAt(V(0,lerp(2.1,2.3,k),-1.2))},
 tahtYakin(t,k,a,cam){o.s=s;k=clamp(k);ortak(t,true);const g=ss(.12,.34,k),b=yay(k-.3,20,7)*(k>.3);z.kafa.rotation.set(.03-.04*a,.14+.1*Math.sin(t*1.8),-.08-.04*g);z.govde.rotation.z=.03*g;z.yuz({kapak:.5+.45*kirp(t),kasA:.15,kasY:-1+.4*a,tek:1,bak:[.15,-.1],agiz:a,gul:1});
  z.kol([-.62,.42,-.75],[lerp(-.7,-.95,g),lerp(.3,1.05,g)+.1*b,lerp(-1.3,-.95,g)+.15*Math.sin(t*6)*a]);
  cam.fov=32;cam.position.set(lerp(1.15,.85,k),lerp(2.45,2.6,k),lerp(3.1,2.75,k));cam.lookAt(V(.16,2.6,-1.3))},
 tahtKavga(t,k,a,cam){o.s=s;k=clamp(k);ortak(t,false);const Z=2.3,sn=k*2.8,at=.3,at2=.52;// 0-.3 sağa kaçar, .3-.52 üstünden atlar, sonra solda sayfa fırlatır
  const j=ss(at,at2,k),yon=lerp(1,-1,j),hp=Math.abs(Math.sin(sn*PI*2.4)),hz=can(at,at2,k),x=lerp(.62+.12*Math.sin(sn*5),-.72,j),y=hz*2.05+(1-hz)*hp*.34*(k<.8?1:.35),yer=Math.pow(1-hp,3)*(1-Math.min(1,hz*3));
  lk.position.set(x,y,Z+.1-.75*hz);lk.rotation.set(0,-yon*.35,-hz*Math.sign(.5-j)*.5+.13*Math.sin(sn*PI*2.4));lg.scale.set(1+.14*yer,1-.18*yer+.08*hz,1);ay.forEach((g,i)=>{g.rotation.set(.5*Math.sin(sn*15+i*PI)*(1-yer),0,(i?1:-1)*.45*hz)});
  const sp=k>=.8,u=(k-.8)*2.8,zx=lerp(-.38,.4,j);z.position.set(zx+(sp?.1*yay(u,20,6):.05*Math.sin(sn*9)),0,Z-.1);z.rotation.y=sp?lerp(-.4,-.05,eo(0,.12,u)):yon*.55;if(!sp)z.yuru(sn*13);z.govde.rotation.x=sp?-.16*yay(u,16,5):.12+.1*Math.sin(sn*9);
  const bh=clamp(hz*1.4);z.kafa.rotation.set(sp?-.22*yay(u,16,5)+.03:-.5*bh,sp?0:yon*.12,sp?.1*ss(.1,.4,u):.06*Math.sin(sn*9));z.tacDus(.25+.75*ss(.28,.5,k));z.pelerin(t,sp?.15:.5);
  const kv=.35*Math.sin(sn*17);if(sp){const d=ss(.05,.3,u);z.kol([lerp(-1.5,0,d),lerp(.3,.22,d),-.2],[lerp(-1.5,0,d),lerp(.3,.22,d),-.2]);z.yuz({kapak:can(.38,.46,u)*.95,kasY:.9,kasA:-.35,bak:[0,-.05],gul:-.4,agiz:0})}
  else{z.kol([-1.35-1.1*bh+kv,.12+.3*bh,-.25],[-1.35-1.1*bh-kv,.12+.3*bh,-.25]);z.yuz({kapak:0,kasA:bh>.3?-.5:.85,kasY:bh>.3?1:.1,bak:[yon*.8,bh],agiz:Math.max(a,.25),gul:-.7})}
  yz.visible=sp;if(sp){const q=eo(0,.07,u),ky=ss(.16,.36,u);yz.position.set(0,lerp(.44,.1,ky),lerp(.5,.0,q));yz.rotation.set(.0,0,lerp(.25,-.07,ky));yz.scale.set(1+.15*yay(u,26,9),1-.1*yay(u,26,9),1)}
  for(let i=0;i<20;i++){const r=B[i],bs=i<10?.06+i*.045:.52+(i-10)*.028,v=(k-bs)*2.8,X=lerp(.62,-.72,ss(at,at2,bs));if(v<0){koy(sf,i,[0,-9,0],[0,0,0],1e-4);continue}const d=i<10?-.1:1,px=X+d*v*(1.1+r[0])+(r[1]-.5)*v,py=1.2+(1.6+r[2]*1.4)*v-2.6*v*v,pz=i<10?Z+.55+r[3]*v*.9:Z-.65-r[3]*.3;koy(sf,i,[px,Math.max(.045+i*.003,py),pz],py<.05?[-PI/2,0,i]:[v*6+i,v*4,i],1)}sf.instanceMatrix.needsUpdate=true;
  const sa=sp?.05*yay(u,45,8):0,yk=ss(.8,.95,k);cam.fov=36;cam.position.set(lerp(-.5,.5,k)+sa,lerp(1.35,1.7,k),lerp(8.3,lerp(7.9,6.2,yk),ss(.5,1,k)));cam.lookAt(V(lerp(0,.3,yk)+sa,lerp(1.15,1.5,yk)+sa+.35*hz,Z))}};
 return o}

export function s12(env){const e=ezilme(env),h=taht(env),o={s:e.s};for(const[q,ad]of[[e,['ezilmeWide','ezilmeYakin']],[h,['tahtGiris','tahtYakin','tahtKavga']]])for(const n of ad)o[n]=(t,k,a,cam)=>{q[n](t,k,a,cam);o.s=q.s};return o}
