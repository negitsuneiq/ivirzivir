// ÜRETİLDİ (birlestir.js): elle değiştirme, kurgu.js'i değiştir
// ortak çatı: birlestir.js, aşağıdaki iki yer tutucunun yerine kurgu.js'i koyup main.js üretir
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ip} from './s1.js';import {magara} from './s2.js';import {usta} from './s3.js';import {dag} from './s4.js';import {agizAc} from './agiz.js';
const K={a:ip,b:magara,c:usta,d:dag};

const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L,DUR=T.dur;
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,2000);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f(env));
const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const sh=[];const add=(t0,sc,up,hud=()=>{})=>sh.push({t0,sc,up,hud});const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const say=(t,a,b,n)=>Math.round(n*eo(a,b,t));
const etiket=(t,t0,ad,p,dx,dy,o={})=>{const k=pop(t,t0);if(!k)return;const q=pr(p);const x=clamp(q[0]+dx,170,W-170),y=clamp(q[1]+dy,250,1080);lead(x,y,q[0],q[1],o.c||'#ffd23f',k);pill(ad,x,y,{k,s:46,c:'#ffd23f',...o})};
const SR='#ffd23f',KZ='#ff6a5a',BZ='#9fd8ff',BY='#fff';
const cizgi=(a,b)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])>60)okcu(a,b)};
// çekim(başlangıç, bitiş, modül, fonksiyon, yazı, sert kesme)
const cek=(a,b,k,fn,hud=()=>{},sert=1)=>{add(a,()=>get(k,K[k]).s,t=>get(k,K[k])[fn](t,u(a,b,t),agizAc(t),cam),hud);sh[sh.length-1].sert=sert};
const dev=(t,t0,ad,s=130,c=BY,y=300)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*900/g.measureText(ad).width),c,1,k)}};
const kucuk=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,W/2,o.y||290,{k,s:54,c:SR,...o})};
cek(0,2.45,'a','asili',t=>dev(t,-.3,'300 METRE!',150,SR));
cek(2.45,3.7,'a','donus');
cek(3.7,6.05,'a','acil',t=>dev(t,at(0,'manastır')-.1,'SÜMELA',170,SR));
cek(6.05,8,'a','tanit',t=>dev(t,at(1,'kürdan')-.05,'KÜRDAN',150,SR,230));
cek(8,11.4,'a','kurdan');
cek(11.4,13.55,'b','magara',t=>kucuk(t,at(2,'mağara')-.05,'DOĞAL MAĞARA'));
cek(13.55,17.72,'b','ruya',t=>kucuk(t,at(2,'efsane')-.05,'EFSANEYE GÖRE'));
cek(17.72,20.45,'b','kilise',t=>kucuk(t,at(3,'kilise'),'KAYA KİLİSESİ'));
cek(20.45,24.1,'b','bosluk',t=>t<at(3,'yatak')-.1?kucuk(t,at(3,'mutfak'),'MUTFAK?'):t<at(3,'önümüz')-.1?kucuk(t,at(3,'yatak'),'YATAK?'):dev(t,at(3,'boşluk')-.15,'BOŞLUK!',150,KZ));
cek(24.1,25.85,'b','duvar');
cek(25.85,27.03,'b','yikil',t=>dev(t,at(4,'üç'),'3 SANİYE',150,KZ));
cek(27.03,30.55,'c','saglam',t=>kucuk(t,at(5,'sağlam')-.05,'SAĞLAM KAYA'));
cek(30.55,32.72,'c','oyma',t=>kucuk(t,at(5,'oyup'),'KAYAYI OY'));
cek(32.72,34.85,'c','kemerler',t=>kucuk(t,at(6,'kemerler')-.05,'DESTEK KEMERLERİ'));
cek(34.85,38.82,'c','yuk',t=>kucuk(t,at(6,'yükü')-.05,'YÜK İKİ YANA'));
cek(38.82,43.08,'c','merak',t=>dev(t,at(7,'nasıl')-.05,'NASIL?',150,SR));
cek(43.08,45.62,'c','dene');
cek(45.62,51.18,'d','su',t=>kucuk(t,at(8,'kemer')-.05,'SU KEMERİ'));
cek(51.18,55.25,'d','buyume',t=>dev(t,at(9,'yetmiş')-.05,'72 ODA',170,SR));
cek(55.25,57.2,'d','catlak');
cek(57.2,61.65,'d','tehdit',t=>dev(t,at(10,'üç')-.05,'360 TON',170,KZ));
cek(61.65,66.9,'d','kazik',t=>t<65.95&&dev(t,63.32,'16 METRE ÇELİK',120,SR,240));
cek(66.9,DUR,'a','final',t=>t<at(12,'ben')-.15&&dev(t,at(12,'dev')-.05,'DEV KÜRDANLAR',130,SR));
const EV={pit:2.5,acilis:3.75,parla:9.9,fener:11.5,uyan:16.2,kandil:18.1,tencere:20.9,bosluk:23,orgu:24.3,yikil:26.5,tik:28,saglam:29.5,oyma:30.7,otur:32.1,yuk:35.4,zipla:37.9,bos:42.15,cek:44,yassi:44.5,kemer:47.4,su:49.2,buyu:51.3,pencere:54.2,gurle:55.5,zink:60.3,kaz1:63.5,kaz2:64.1,kaz3:64.6,kaz4:65.2,kaz5:65.8,ipdus:70.3,ipyigil:71,kazparla:67.95};

function okcu(a,b){const n=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.strokeStyle=g.fillStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();for(const [p,d] of[[a,Math.PI],[b,0]]){g.save();g.translate(...p);g.rotate(n+d);g.beginPath();g.moveTo(8,0);g.lineTo(-26,-19);g.lineTo(-26,19);g.fill();g.restore()}g.restore()}
const pr=(v)=>{const p=v.clone().project(cam);return [(p.x*.5+.5)*W,(-p.y*.5+.5)*H]};
const f=(w,s)=>{g.font=`${w} ${s}px Inter`};
function pill(t,x,y,o={}){const s=o.s||46;f(900,s);const w=g.measureText(t).width+s*1.1,h=s*1.75;x=clamp(x,w/2+36,W-w/2-36);g.save();g.globalAlpha=o.a??1;const k=o.k??1;g.translate(x,y);g.scale(k,k);g.fillStyle=o.bg||'rgba(4,16,28,.86)';g.strokeStyle=o.c||'#57d3ff';g.lineWidth=5;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.28);g.fill();g.stroke();g.fillStyle=o.fc||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,s*.05);g.restore()}
function big(t,x,y,s,c,a=1,k=1){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(k,k);f(900,s);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*.17;g.strokeStyle='rgba(2,10,18,.92)';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()}
function lead(x0,y0,x1,y1,c='#57d3ff',a=1){g.save();g.globalAlpha=a;g.strokeStyle=c;g.fillStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.beginPath();g.arc(x1,y1,11,0,7);g.fill();g.restore()}
const arrow=(x0,y0,x1,y1,c,w=9)=>{const a=Math.atan2(y1-y0,x1-x0);g.save();g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.setLineDash([22,16]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([]);for(const [x,y,d] of[[x0,y0,Math.PI],[x1,y1,0]]){g.save();g.translate(x,y);g.rotate(a+d);g.beginPath();g.moveTo(24,0);g.lineTo(-14,-22);g.lineTo(-14,22);g.fill();g.restore()}g.restore()};
const pop=(t,t0)=>{const x=clamp((t-t0)/.28);return x<=0?0:1+Math.sin(x*Math.PI)*.12*(1-x)-(1-x)*(1-x)*.6};
sh.sort((a,b)=>a.t0-b.t0);
// altyazı grupları
const caps=[];L.forEach(l=>{let c=[];const fl=()=>{c.length&&caps.push(c);c=[]};l.w.forEach(w=>{const n=c.map(x=>x[0]).join(' ').length+w[0].length;if(c.length>=3||n>17)fl();c.push(w);if(/[.,?!:]$/.test(w[0]))fl()});fl()});
function caption(t){let i=caps.findIndex((c,k)=>t>=c[0][1]-.04&&t<(caps[k+1]?.[0][1]-.04||DUR));if(i<0)return;const c=caps[i];if(t>c[c.length-1][2]+.45)return;const s=84;f(900,s);const tx=c.map(w=>w[0].replace(/[.,:]$/,''));const sp=24,ws=tx.map(x=>g.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(tx.length-1);const k=Math.min(1,900/tot)*(.92+.08*eo(0,.1,t-c[0][1]+.04));g.save();g.translate(W/2-20,1180);g.scale(k,k);let x=-tot/2;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';tx.forEach((w,j)=>{const a=t>=c[j][1]-.03&&(j==tx.length-1||t<c[j+1][1]-.03);g.lineWidth=17;g.strokeStyle='rgba(2,8,14,.95)';g.strokeText(w,x,0);g.fillStyle=a?'#ffd23f':'#fff';g.fillText(w,x,0);x+=ws[j]+sp});g.restore()}
const XF=.16;
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(4,7,16,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=c.sert?9:(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);if(!q.has('temiz')){c.hud(t);caption(t);begen(g,t)}
 return cv.toDataURL(fmt,.94)};
window.ready=true;
