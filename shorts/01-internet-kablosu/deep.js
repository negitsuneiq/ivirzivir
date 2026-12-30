import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,fbm,tex,noiseCv,V,std,mesh,glow,puff,Tube,points} from './lib.js';
// Okyanus dibi: kopma, karanlık, kanca, final
export function deep(env){
 const s=new THREE.Scene();s.background=new THREE.Color(0x020b16);s.fog=new THREE.FogExp2(0x020b16,.075);s.environment=env;s.environmentIntensity=.12;
 const gh=(x,z)=>{const d=Math.min(1,Math.abs(z)/2.2);return (fbm(x*.22+9,z*.22+4)-.5)*1.5*d+(fbm(x*1.3,z*1.3)-.5)*.16+Math.max(0,-z-7)*.18*(.5+fbm(x*.15,z*.15))};
 const g=new THREE.PlaneGeometry(56,44,260,200);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,gh(P.getX(i),P.getZ(i)));g.computeVertexNormals();
 const sand=noiseCv(512,10,[92,84,70],[176,160,130]),bump=noiseCv(512,34,[0,0,0],[255,255,255],4);
 mesh(g,std(0xffffff,.95,0,{map:tex(sand,true,[7,6]),bumpMap:tex(bump,false,[12,10]),bumpScale:2.2}),[0,0,0],s);
 const rockM=std(0x6d675f,.92,0,{map:tex(noiseCv(256,6,[95,90,84],[190,180,168])),bumpMap:tex(bump,false,[2,2]),bumpScale:3});
 const rockG=k=>{seed(k*77+3);const q=new THREE.IcosahedronGeometry(1,5),p=q.attributes.position,o=rnd()*50;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),n=.62+.75*fbm(v.x*1.1+o,v.y*1.1+v.z*1.4+o,4);v.multiplyScalar(n);p.setXYZ(i,v.x,v.y*.8,v.z)}q.computeVertexNormals();const nn=q.attributes.normal,mp={},ky=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*2000)).join();for(let i=0;i<p.count;i++){const k=ky(i);(mp[k]=mp[k]||V(0,0,0)).add(V(nn.getX(i),nn.getY(i),nn.getZ(i)))}for(let i=0;i<p.count;i++){const v=mp[ky(i)].clone().normalize();nn.setXYZ(i,v.x,v.y,v.z)}return q};
 const RG=[1,2,3,4,5].map(rockG);
 seed(11);for(let i=0;i<120;i++){const x=(rnd()-.5)*46,z=(rnd()-.5)*30-3;if(Math.abs(z)<1)continue;const r=.06+Math.pow(rnd(),4)*1.1;const m=mesh(RG[i%5],rockM,[x,gh(x,z)+r*.15,z],s);m.scale.setScalar(r);m.rotation.y=rnd()*6}
 const cabM=std(0x15181b,.42,.1,{envMapIntensity:3}),A=new Tube(.105,cabM,s,160,14),B=new Tube(.105,cabM,s,160,14);
 // açılmış uç
 const tip=()=>{const q=new THREE.Group();const c=mesh(new THREE.CylinderGeometry(.075,.075,.16,16),std(0xc9763a,.3,.9),[0,.06,0],q);for(let i=0;i<9;i++){const a=i/9*6.28;const w=mesh(new THREE.CylinderGeometry(.013,.013,.24,6),std(0xaab4bd,.3,.9),[Math.cos(a)*.052,.2,Math.sin(a)*.052],q);w.rotation.set(Math.sin(a)*.35,0,-Math.cos(a)*.35)}
  q.f=[];for(let i=0;i<5;i++){const a=i/5*6.28;const m=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.34,6),new THREE.MeshBasicMaterial({color:0x7fe3ff}));m.position.set(Math.cos(a)*.02,.26,Math.sin(a)*.02);m.rotation.set(Math.sin(a)*.22,0,-Math.cos(a)*.22);q.add(m);q.f.push(m)}q.g=glow(0x4fd4ff,.9,q);q.g.position.y=.42;s.add(q);return q};
 const tA=tip(),tB=tip();
 const pul=[];for(let i=0;i<14;i++){const q=glow(0x48cfff,.55,s);pul.push(q)}
 const boulders=[[.0,.62,0],[1.25,.36,-.5],[-1.0,.3,.7],[.6,.22,1.1]].map((b,i)=>{const m=mesh(RG[i],rockM,[0,0,0],s);m.scale.setScalar(b[1]);m.b=b;return m});
 const dust=[];seed(5);for(let i=0;i<46;i++){const q=puff(0x9a8c74,1,s);q.d=[(rnd()-.5)*2.6,rnd()*.9,(rnd()-.5)*2,.6+rnd()*1.6,rnd()*.25];dust.push(q)}
 const spk=[];for(let i=0;i<46;i++){const q=glow(i%3?0x7fe3ff:0xffd08a,.12,s);const a=rnd()*6.28,e=rnd()*1.3;q.v=V(Math.cos(a)*Math.cos(e),Math.sin(e)*1.3,Math.sin(a)*Math.cos(e)).multiplyScalar(1.2+rnd()*2.8);spk.push(q)}
 seed(8);const snow=points(900,()=>[(rnd()-.5)*22,rnd()*9,(rnd()-.5)*18],0x9fc4d8,.045,s,.5);
 // kanca
 const G=new THREE.Group();s.add(G);const st=std(0x8f999f,.38,.95,{envMapIntensity:4}),yl=std(0xe8a317,.45,.3);
 mesh(new THREE.CylinderGeometry(.085,.11,1.5,18),st,[0,.75,0],G);mesh(new THREE.CylinderGeometry(.13,.13,.3,18),yl,[0,1.15,0],G);mesh(new THREE.TorusGeometry(.13,.035,10,24),st,[0,1.62,0],G);
 for(let i=0;i<5;i++){const a=i/5*6.283+.31;const pts=[];for(let k=0;k<=12;k++){const b=k/12*2.75;pts.push(V(.36-.36*Math.cos(b),.12-.4*Math.sin(b),0))}const h=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.05,10),st,[0,0,0],new THREE.Group());h.parent.rotation.y=a;G.add(h.parent);const c=mesh(new THREE.ConeGeometry(.075,.24,10),st,[pts[12].x+.03,pts[12].y+.09,0],h.parent);c.rotation.z=-.25}
 const rope=new Tube(.035,std(0xd9c9a0,.8),s,60,8);
 const spot=new THREE.SpotLight(0xd8efff,160,26,.5,.65,1.6);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0006;spot.shadow.normalBias=.02;s.add(spot,spot.target);
 const rim=new THREE.DirectionalLight(0x2a7fb8,.7);rim.position.set(-4,8,-8);s.add(rim);const hemi=new THREE.HemisphereLight(0x2b6c94,0x0a0f12,.55);s.add(hemi);const pl=new THREE.PointLight(0x52d0ff,0,7,1.8);s.add(pl);
 const y0=x=>gh(x,0)+.09;
 const line=(a,b,n,f)=>{const o=[];for(let i=0;i<=n;i++){const x=lerp(a,b,i/n);const v=V(x,y0(x),Math.sin(x*.45)*.22);f&&f(v,x,i/n);o.push(v)}return o};
 const setTip=(q,c,u,on)=>{const e=c.getPoint(u),d=c.getTangent(u);if(u<.5)d.negate();q.position.copy(e);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());q.visible=on>0;q.g.material.opacity=on*.9;q.f.forEach(m=>m.material.color.setRGB(.5*on+.12,.85*on+.14,on+.16))};
 function cable(br,t,calm=0){ // br: kopma sonrası süre
  const k=br<0?0:1-Math.exp(-br*5),w=br<0?0:Math.exp(-br*1.6)*Math.sin(br*11);
  const cA=A.set(line(-15,-.0-.75*k,34,(v,x)=>{const d=Math.exp(-Math.pow((x+.75*k)/1.1,2));v.y+=d*(k*.2+w*.3);v.z+=d*(k*.35-w*.25)})),cB=B.set(line(.0+.85*k,15,34,(v,x)=>{const d=Math.exp(-Math.pow((x-.85*k)/1.0,2));v.y+=d*Math.max(0,k*.16-w*.25);v.z-=d*(k*.4+w*.2)}));
  return [cA,cB]}
 const hide=()=>{[...pul,...boulders,...dust,...spk,G,rope.m,tA,tB].forEach(o=>o.visible=false);pl.intensity=0;B.m.visible=true};
 return {s,gh,
  // A+B
  kop(t,tb,cam,dark){hide();const br=t-tb,[cA,cB]=cable(br,t);const fl=br<0?0:clamp(1-br/2.2)*(.55+.45*Math.sin(br*47)*Math.sin(br*31));
   if(br>=0){setTip(tA,cA,1,Math.max(.12,fl));setTip(tB,cB,0,Math.max(.05,fl*.5))}
   pul.forEach((q,i)=>{const u=((i/14+t*.42)%1);const x=lerp(-9,9,u);if(br>=0&&(x>-1||x>-9+18*(((i/14+tb*.42)%1))+br*9))return;if(br>1.2)return;const c=x<0?cA:cB;const uu=x<0?(x+15)/15:x/15;const p=c.getPoint(clamp(uu));q.visible=true;q.position.copy(p);q.position.y+=.1;q.scale.setScalar(.6)});
   boulders.forEach((m,i)=>{const [bx,r,bz]=m.b,ti=tb+i*.09,f=t-ti;m.visible=true;const y=gh(bx,bz)+r*.55;if(f<0){m.position.set(bx-f*1.1,y+6*Math.pow(-f,1.5)*1.2-f*2.2,bz-f*-2.4);m.rotation.set(f*5,f*3,i)}else{const e=1-Math.exp(-f*3);m.position.set(bx+(i%2?.7:-.05)*e,y+Math.abs(Math.sin(f*9))*Math.exp(-f*5)*.35,bz-.9*e*(i?-.6:1));m.rotation.set(e*1.2,0,i+e)}});
   if(br>0){dust.forEach(q=>{const d=q.d,a=br-d[4];if(a<0)return;q.visible=true;const e=1-Math.exp(-a*1.5);q.position.set(d[0]*(.4+e),.15+d[1]*e*1.2,d[2]*(.4+e));q.scale.setScalar(d[3]*(.5+e*1.7));q.material.opacity=.42*Math.exp(-a*.75)*ss(0,.12,a)});
    spk.forEach((q,i)=>{const a=br;if(a>1.1)return;q.visible=true;q.position.set(0,.25,0).addScaledVector(q.v,(1-Math.exp(-a*3))/3*2);q.position.y-=a*a*.35;q.material.opacity=clamp(1-a/1.1);q.scale.setScalar(.15*(1-a*.5))})}
   pl.position.set(0,.7,.4);pl.intensity=br<0?3:Math.max(0,14*Math.exp(-br*7)+fl*4);
   const D=1-dark;spot.intensity=170*lerp(1,.0,dark)+ (dark>0?300*dark:0);spot.angle=lerp(.5,.24,dark);spot.position.set(lerp(3,0,dark),lerp(5.5,9,dark),lerp(5,5,dark));spot.target.position.set(dark?Math.sin(t*1.7)*5*dark:0,0,dark?-1+Math.cos(t*1.1)*2:0);hemi.intensity=.55*D+.3*dark;rim.intensity=.7*D+.35*dark;s.environmentIntensity=.12*D+.01;snow.position.y=-(t*.12%1);
   const kx=br>0?Math.exp(-br*6)*.09:0;const e=ss(0,2.6,t);cam.fov=46;cam.position.set(lerp(2.3,1.2,e)+Math.sin(t*70)*kx,lerp(1.15,1.75,e)+Math.cos(t*83)*kx,lerp(3.1,4.1,e));cam.lookAt(0,.35,0);
   if(dark>0){const q=ss(0,1,dark);cam.position.lerp(V(0,6.4,9.5),q);const l=V(0,.35,0).lerp(V(0,-.6,-2.5),q);cam.lookAt(l)}},
  // kanca: p 0..1 sürükleme, c 0..1 yakalama
  kanca(t,p,c,cam){hide();const cx=4.5,z=lerp(5.4,.36,p)-c*1.0,lift=c*1.25;
   const cc=A.set(line(-15,15,70,(v,x)=>{const d=Math.exp(-Math.pow((x-cx)/lerp(1.2,2.0,c),2));v.y+=d*(lift*1.0-.025*c);v.z+=d*c*(z-.242-v.z)}));B.m.visible=false;
   G.visible=true;const y=gh(cx,z)+.36+lift+Math.sin(t*9)*.025*(1-c);G.position.set(cx,y,z);G.rotation.set(-lerp(1.0,.55,c)+Math.sin(t*7)*.04*(1-c),.2*(1-c),0);
   const top=V(0,1.7,0).applyEuler(G.rotation).add(G.position);rope.m.visible=true;const far=V(cx-.6,13,z-lerp(9,7,c));const mid=top.clone().lerp(far,.5);mid.y-=1.0*(1-c);mid.x+=Math.sin(t*(c>0?38:6))*.03*(1+c);rope.set([top,top.clone().lerp(mid,.5).add(V(0,-.12*(1-c),0)),mid,far]);
   dust.forEach((q,i)=>{const life=1.5,a=((t+i*life/46)%life);const bz=z+a*(1-c)*1.9+.1;if(c>.9&&i%3)return;q.visible=true;q.position.set(cx+q.d[0]*.35*(.4+a),gh(cx,bz)+.12+a*.3,bz+q.d[2]*.12);q.scale.setScalar(.35+a*1.0);q.material.opacity=.36*(1-a/life)*ss(0,.2,a)*(1-c*.75)});
   spot.intensity=230;spot.angle=.5;spot.position.set(cx+4,6.5,z+4);spot.target.position.set(cx,.3,z*.7);hemi.intensity=.6;rim.intensity=1.0;s.environmentIntensity=.14;snow.position.y=-(t*.12%1);pl.position.set(cx-1.5,1.4,-1);pl.intensity=2.5;
   cam.fov=46;cam.position.set(cx+lerp(3.0,2.5,p),1.35+c*.5,z*.62+lerp(3.2,3.4,p));cam.lookAt(cx-.1,.55+lift*.55,z*.72+.2-c*.2)},
  // sağlam kablo, ışık akıyor
  saglam(t,e,cam){hide();const cc=A.set(line(-15,15,60));B.m.visible=false;pul.forEach((q,i)=>{const u=((i/14+t*.3)%1),pt=cc.getPoint(lerp(.12,.9,u));q.visible=true;q.position.copy(pt);q.position.y+=.1;q.scale.setScalar(.8)});
   spot.intensity=190;spot.angle=.55;spot.position.set(3,6,5);spot.target.position.set(0,0,0);hemi.intensity=.7;rim.intensity=1;s.environmentIntensity=.14;pl.position.set(0,.8,.6);pl.intensity=5;snow.position.y=-(t*.12%1);cam.fov=46;cam.position.set(lerp(-1.6,.8,e),lerp(1.0,1.5,e),lerp(3.0,4.0,e));cam.lookAt(0,.35,0)}
 }}
