import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {deep} from './deep.js';import {side} from './side.js';import {hose,splice,globe} from './macro.js';import * as topo from 'topojson-client';
const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L,DUR=T.dur;const wd=await (await fetch('node_modules/world-atlas/land-110m.json')).json();const land=topo.feature(wd,wd.objects.land).features.flatMap(f=>f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates);
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,200);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f());const D=()=>get('d',()=>deep(env)),S=()=>get('s',()=>side(env)),HO=()=>get('h',()=>hose(env)),SP=()=>get('p',()=>splice(env)),GL=()=>get('g',()=>globe(env,land));
const at=(i,w)=>{const x=L[i].w.find(a=>a[0].toLocaleLowerCase('tr').startsWith(w));if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const TB=at(0,'koptu')-0; // kopma anı
const KOP=.55; // ilk saniyede kopsun
const pr=(v)=>{const p=v.clone().project(cam);return [(p.x*.5+.5)*W,(-p.y*.5+.5)*H]};
const f=(w,s)=>{g.font=`${w} ${s}px Inter`};
function pill(t,x,y,o={}){const s=o.s||46;f(900,s);const w=g.measureText(t).width+s*1.1,h=s*1.75;x=clamp(x,w/2+36,W-w/2-36);g.save();g.globalAlpha=o.a??1;const k=o.k??1;g.translate(x,y);g.scale(k,k);g.fillStyle=o.bg||'rgba(4,16,28,.86)';g.strokeStyle=o.c||'#57d3ff';g.lineWidth=5;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.28);g.fill();g.stroke();g.fillStyle=o.fc||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,s*.05);g.restore()}
function big(t,x,y,s,c,a=1,k=1){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(k,k);f(900,s);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*.17;g.strokeStyle='rgba(2,10,18,.92)';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()}
function lead(x0,y0,x1,y1,c='#57d3ff',a=1){g.save();g.globalAlpha=a;g.strokeStyle=c;g.fillStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.beginPath();g.arc(x1,y1,11,0,7);g.fill();g.restore()}
const arrow=(x0,y0,x1,y1,c,w=9)=>{const a=Math.atan2(y1-y0,x1-x0);g.save();g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.setLineDash([22,16]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([]);for(const [x,y,d] of[[x0,y0,Math.PI],[x1,y1,0]]){g.save();g.translate(x,y);g.rotate(a+d);g.beginPath();g.moveTo(24,0);g.lineTo(-14,-22);g.lineTo(-14,22);g.fill();g.restore()}g.restore()};
const pop=(t,t0)=>{const x=clamp((t-t0)/.28);return x<=0?0:1+Math.sin(x*Math.PI)*.12*(1-x)-(1-x)*(1-x)*.6};
const kmh=1200;
// [başlangıç, çizim, üst yazı]
const sh=[];const add=(t0,sc,up,hud)=>sh.push({t0,sc,up,hud});
const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const dk=t=>ss(L[1].s-.15,L[1].s+1.1,t);
add(0,()=>D().s,t=>D().kop(t,KOP,cam,dk(t)),t=>{if(t<L[1].s){const k=pop(t,.75);k&&pill('4.000 METRE DERİNDE',W/2,330,{k,s:50})}else{const t1=at(1,'kopan');const k=pop(t,t1);k&&big('?',W/2+Math.sin(t*2)*30,560,430,'#ffd23f',.95,k)}});
const c0=at(2,'ışık'),c1=at(2,'çarpar'),c2=L[2].e+.05;const go=t=>ss(0,1,u(c0-.1,c1,t))*.15+.85*u(c0-.1,c1,t),back=t=>u(c1+.12,c2+.1,t);
add(L[2].s,()=>S().s,t=>{const w=ss(E(2)-.1,E(2)+1.0,t);S().isik(t,Math.max(.012,go(t)),t<c1+.12?0:Math.min(back(t),.985)*(w>0?1:1),w,cam);},t=>{const o=S();if(t<E(2)-.1){const p=t<c1?'KARA İSTASYONU':'';if(t<c0+.7){const k=pop(t,L[2].s+.25);const[x,y]=pr(V(-19.6,4.6,-1.7));k&&pill('KARA İSTASYONU',x,y-40,{k,s:44})}else if(t<c1)pill('IŞIK DARBESİ',W/2,400,{s:50,k:pop(t,c0+.7)});else{pill(t<c1+.5?'KOPUK UÇ!':'YANKI GERİ DÖNÜYOR',W/2,400,{s:50,c:'#ffa63d',k:pop(t,c1)})}}
 else{const w=ss(E(2)-.1,E(2)+1.0,t);if(w>.95){const a=pr(V(-18.0,o.cy(-18.0)+2.0,o.zc)),b=pr(V(o.X0,o.cy(o.X0)+1.0,o.zc));const v=eo(L[3].s+.9,at(3,'kopuğun')+.2,t);const ms=(2*kmh/204*v).toFixed(1).replace('.',',');pill('GİDİŞ + DÖNÜŞ: '+ms+' ms',W/2,330,{s:48,k:pop(t,L[3].s+.9)});const k=pop(t,at(3,'kaç'));if(k){arrow(a[0]+24,a[1],b[0]-14,b[1]-24,'#ffd23f');big('≈1.200 km',W/2+60,480,128,'#ffd23f',1,k);f(800,34);g.textAlign='center';g.fillStyle='rgba(255,255,255,.85)';g.fillText('örnek mesafe',W/2+60,575)}}}});
let dv;add(L[4].s,()=>S().s,t=>{dv=S().dalgic(t,u(L[4].s,E(4),t),cam)},t=>{const a=at(4,'dalgıç');const k=pop(t,a);if(k){const[x,y]=pr(dv);if(y>150)pill('DALGIÇ İNEMEZ',x+40,y-60,{k,c:'#ff5a45',s:46});const d=lerp(0,4000,ss(.45,1,u(L[4].s,E(4),t)));}
 const e=u(L[4].s,E(4),t),d=Math.round(4000*ss(.42,1,e)/50)*50;pill(d.toLocaleString('tr')+' m',W-190,300,{s:56,c:'#ffd23f',fc:'#ffd23f'})});
add(L[5].s,()=>HO().s,t=>HO().upd(t-L[5].s,u(L[5].s,E(5)+.2,t),cam),t=>{const k=pop(t,at(5,'kablo')),k2=pop(t,at(5,'bahçe'));k&&pill('İNTERNET KABLOSU',W/2-40,430,{k,s:52});k2&&pill('BAHÇE HORTUMU',W/2+60,1420,{k:k2,s:52,c:'#7bdc6b'})});
const cc=at(7,'gerilirse');const KD=t=>u(L[6].s,cc,t),KC=t=>eo(cc,cc+.9,t);
add(L[6].s,()=>D().s,t=>D().kanca(t,KD(t),KC(t),cam),t=>{const k=pop(t,at(6,'kancalı'));if(k&&t<L[7].s)pill('KANCALI DEMİR',W/2,330,{k,s:50});if(t>=L[7].s){const v=lerp(.24,.9,KC(t))+Math.sin(t*31)*.015,hot=v>.6,x=150,y=300,w=W-300;g.save();g.fillStyle='rgba(4,16,28,.86)';g.strokeStyle=hot?'#ff5a45':'#57d3ff';g.lineWidth=5;g.beginPath();g.roundRect(x,y,w,150,30);g.fill();g.stroke();f(900,38);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText('HALAT GERİLİMİ',x+36,y+44);g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.roundRect(x+36,y+84,w-72,34,17);g.fill();g.fillStyle=hot?'#ff5a45':'#57d3ff';g.beginPath();g.roundRect(x+36,y+84,(w-72)*v,34,17);g.fill();g.restore();const k3=pop(t,at(7,'yakaladın'));k3&&big('YAKALADIN!',W/2,560,120,'#ffd23f',1,k3)}});
let ob;const a0=L[8].s+.1,a1=at(8,'test'),b0=at(8,'şamandıraya')-.2;
const on=(t)=>{const a=ss(0,1,u(a0,a1,t)),b=ss(0,1,u(b0-.1,at(8,'denizde')+.15,t)),c=ss(0,1,u(L[9].s-.05,L[9].e+.35,t)),n=ss(0,1,u(L[11].s+.1,L[11].e+.2,t));const z=ss(L[10].s-.1,L[10].s+.9,t),z2=ss(L[11].s,L[11].s+.8,t);const up=ss(0,1,a),c9=ss(L[9].s-.15,L[9].s+.25,t),up2=ss(0,1,c);return{a,b,c,n,cx:lerp(lerp(lerp(3.4,5.6,up),8.2,c9),5.6,z),cy:lerp(lerp(lerp(lerp(-9.2,-1.6,up),lerp(-9.4,-2.6,up2),c9),-1.9,z),-4.6,z2),cz:lerp(lerp(lerp(11,13,b),12.5,c9),lerp(15,13.2,u(L[10].s,L[10].e,t)),z)*(1-z2)+20.5*z2,dx:Math.sin(t*.4)*.8}};
add(L[8].s,()=>S().s,t=>{ob=S().onar(t,on(t),cam)},t=>{const l=pr(ob.L),r=pr(ob.R);if(t<L[9].s){if(t<b0){const k=pop(t,a0+.15);k&&pill('1. UÇ',l[0]-170,l[1]-10,{k,s:46});const k2=pop(t,a1);k2&&pill('TEST: SAĞLAM ✓',W/2,560,{k:k2,s:60,c:'#6fe07a'})}else{const k=pop(t,at(8,'şamandıraya'));const b=pr(ob.bp);k&&pill('ŞAMANDIRA',b[0]+10,b[1]-190,{k,s:46,c:'#ff8a3d'})}}
 else if(t<L[10].s){const k=pop(t,L[9].s+.15);k&&pill('2. UÇ',r[0]+130,r[1]+40,{k,s:46})}
 else if(t<L[11].s){const k=pop(t,at(10,'kavuşmaz'));if(k){arrow(l[0]+40,l[1]+70,r[0]-36,r[1]+90,'#ff5a45',11);big('YETİŞMİYOR',(l[0]+r[0])/2,l[1]+220,92,'#ff5a45',1,k)}}
 else{const k=pop(t,at(11,'yeni'));if(k&&ob.N){const n=pr(ob.N);pill('YENİ KABLO',W/2,1300,{k,s:52,c:'#ff8a3d',fc:'#ffb27a'})}}});
add(L[12].s,()=>SP().s,t=>SP().kablo(t-L[12].s,u(L[12].s,E(12),t),cam),t=>{const k=pop(t,at(12,'saç'));k&&pill('CAM LİF: SAÇ TELİ KADAR',W/2,400,{k,s:50})});
const ar=at(13,'elektrik'),kt=at(13,'kaynatırsın');
add(L[13].s,()=>SP().s,t=>SP().lif(t-L[13].s,ss(0,1,u(L[13].s+.2,ar+.1,t)),ss(ar,ar+.15,t)*(1-ss(kt+.45,kt+.75,t)),ss(kt,kt+.6,t),0,cam),t=>{const k=pop(t,L[13].s+.3);if(t<ar)k&&pill('CAM LİF · ÇOK YAKINDAN',W/2,400,{k,s:48});else pill('ELEKTRİK ARKI',W/2,400,{k:pop(t,ar),s:54,c:'#ffa63d'})});
const gd=at(14,'kabloyu')-.05;
add(L[14].s,()=>SP().s,t=>SP().lif(t-L[13].s,1,0,1,eo(L[14].s,gd-.05,t),cam),t=>{const k=pop(t,at(14,'geçiyorsa')-.25);k&&pill('IŞIK GEÇİYOR ✓',W/2,400,{k,s:54,c:'#6fe07a'})});
add(gd,()=>S().s,t=>{const e=u(gd,E(14)+.1,t);S().onar(t,{a:1,b:1,c:1,n:1,d:ss(0,.86,e),cx:5.6,cy:lerp(-4.8,-6.6,e),cz:lerp(20,16.5,e),isik:1},cam)},t=>{});
const yo=at(15,'çünkü');
add(L[15].s,()=>GL().s,t=>GL().upd(t,u(L[15].s,E(15),t),ss(yo,yo+.9,t),0,cam),t=>{if(t<yo){const b=pr(GL().br.getWorldPosition(V(0,0,0)));const k=pop(t,L[15].s+.3);k&&(lead(b[0]+30,b[1]-170,b[0],b[1],'#ff5a45'),pill('KOPAN HAT',b[0]+30,b[1]-210,{k,s:46,c:'#ff5a45'}))}else pill('VERİ BAŞKA KABLOLARDAN GİDER',W/2,330,{k:pop(t,yo),s:44})});
const son=at(16,'sırada');
add(L[16].s,()=>GL().s,t=>GL().upd(t,1,1,u(L[16].s,son-.25,t),cam),t=>{const v=Math.round(200*eo(L[16].s+.15,at(16,'kez'),t));big('≈'+v,W/2,310,190,'#ffd23f',1);f(900,52);g.textAlign='center';g.fillStyle='#fff';g.fillText('ARIZA / YIL',W/2,445)});
add(son-.08,()=>D().s,t=>D().saglam(t,u(son,DUR,t),cam),t=>{const k=pop(t,son+.1);if(k){big('SIRADA NEYİ',W/2,400,112,'#ffd23f',1,k);big('TAMİR EDELİM?',W/2,525,112,'#ffd23f',1,k)}const k2=pop(t,at(16,'yoruma'));k2&&pill('YORUMA YAZ',W/2,680,{k:k2,s:58})});
sh.sort((a,b)=>a.t0-b.t0);
// altyazı grupları
const caps=[];L.forEach(l=>{let c=[];const fl=()=>{c.length&&caps.push(c);c=[]};l.w.forEach(w=>{const n=c.map(x=>x[0]).join(' ').length+w[0].length;if(c.length>=3||n>17)fl();c.push(w);if(/[.,?!]$/.test(w[0]))fl()});fl()});
function caption(t){let i=caps.findIndex((c,k)=>t>=c[0][1]-.04&&t<(caps[k+1]?.[0][1]-.04||DUR));if(i<0)return;const c=caps[i];if(t>c[c.length-1][2]+.45)return;const s=84;f(900,s);const tx=c.map(w=>w[0].replace(/[.,]$/,''));const sp=24,ws=tx.map(x=>g.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(tx.length-1);const k=Math.min(1,900/tot)*(.92+.08*eo(0,.1,t-c[0][1]+.04));g.save();g.translate(W/2-20,1180);g.scale(k,k);let x=-tot/2;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';tx.forEach((w,j)=>{const a=t>=c[j][1]-.03&&(j==tx.length-1||t<c[j+1][1]-.03);g.lineWidth=17;g.strokeStyle='rgba(2,8,14,.95)';g.strokeText(w,x,0);g.fillStyle=a?'#ffd23f':'#fff';g.fillText(w,x,0);x+=ws[j]+sp});g.restore()}
const XF=.16;
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,4,10,.5)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={KOP,c0,c1,c2,cc,a0,a1,b0,ar,kt,gd,yo,son,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
