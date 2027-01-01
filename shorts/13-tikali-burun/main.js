// ÜRETİLDİ (birlestir.js): elle değiştirme, kurgu.js'i değiştir
// ortak çatı: birlestir.js, aşağıdaki iki yer tutucunun yerine kurgu.js'i koyup main.js üretir
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buro} from './s1.js';import {ev} from './s2.js';import {burunici} from './s3.js';import {beyinoda} from './s4.js';import {agizAc} from './agiz.js';
const K={a:buro,b:ev,c:burunici,d:beyinoda};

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
const cek=(a,b,k,fn,hud=()=>{})=>{add(a,()=>get(k,K[k]).s,t=>get(k,K[k])[fn](t,u(a,b,t),agizAc(t),cam),hud);sh[sh.length-1].sert=1};
const dev=(t,t0,ad,s=130,c=BY,y=290)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*900/g.measureText(ad).width),c,1,k)}};
const kucuk=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,o.x||W/2,o.y||290,{k,s:54,c:SR,...o})};
// geri sarma çizgileri
const sar=(t,a,b)=>{const k=u(a,b,t);if(k<=0||k>=1)return;g.save();g.globalAlpha=.5*(1-k*.6);g.fillStyle='#dff3ff';for(let i=0;i<9;i++){const y=(i*223+Math.floor(t*30)*97)%H;g.fillRect(0,y,W,5+(i*7)%16)}g.restore()};
const flas=(t,t0)=>{const k=1-u(t0,t0+.3,t);if(t>=t0&&k>0){g.save();g.globalAlpha=k*.85;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore()}};
const YM='#4fd37a';
// 0 kanca
cek(0,3.6,'a','kanca',t=>t<1.66?dev(t,at(0,'açıldı')-.05,'AÇILDI!',165,YM):dev(t,at(0,'tıkalı')-.05,'TIKALI?!',165,KZ));
cek(3.6,5.1,'a','suphe',t=>dev(t,at(0,'yalan')-.05,'BİRİ YALANCI',135,SR));
// 1 dedektif, geri sarma
cek(5.1,7.05,'a','dedektif',t=>dev(t,at(1,'kürdan')-.05,'DAVA: TIKALI BURUN',120,BY));
cek(7.05,8.1,'b','geri',t=>{sar(t,7.05,8.1);dev(t,7.15,'GERİ SAR',150,BY)});
cek(8.1,9.95,'b','tas');
// 2 karanfil
cek(9.95,11.3,'b','telefon');
cek(11.3,13,'b','karanfil',t=>kucuk(t,at(2,'karanfil')-.05,'1. DENEME: KARANFİL'));
cek(13,14,'b','yandi',t=>dev(t,at(2,'yandı')-.05,'YANDI!',170,KZ));
cek(14,15,'b','uyustu');
cek(15,16.45,'b','tinmadi',t=>dev(t,at(2,'hiç')-.05,'HÂLÂ TIKALI',140,KZ));
// 3 nane
cek(16.45,18.45,'b','pastil',t=>kucuk(t,at(3,'naneli')-.05,'2. DENEME: NANE',{c:YM}));
cek(18.45,20.1,'b','serin',t=>dev(t,at(3,'buz')-.05,'BUZ GİBİ!',160,BZ));
cek(20.1,21,'b','acildi',t=>dev(t,at(3,'açıldı')-.05,'AÇILDI!',175,YM));
// 4 burnun içi
cek(21,23.45,'b','alet',t=>dev(t,at(4,'tıkalı')-.05,'TIKALI?!',160,KZ));
cek(23.45,24.85,'c','gir');
cek(24.85,26.85,'c','sumuk',t=>kucuk(t,at(4,'sümük')-.05,'SÜMÜK: SUÇSUZ',{c:YM}));
cek(26.85,28.15,'c','damar',t=>dev(t,at(4,'damar')-.05,'ŞİŞEN DAMARLAR',130,KZ));
// 5 soğuk alarmı
cek(28.15,30.3,'c','nane');
cek(30.3,32.45,'c','alarm',t=>dev(t,at(5,'soğuk')-.05,'SOĞUK ALARMI',140,BZ));
// 6 beyin
cek(32.45,34.2,'d','panel');
cek(34.2,35.55,'d','onay',t=>dev(t,at(6,'açık')-.05,'“BURUN AÇIK”',140,YM));
cek(35.55,36.58,'d','yakala',t=>dev(t,at(6,'yakalandı')-.05,'YAKALANDI!',155,SR));
// 7 deney
cek(36.58,39.45,'a','sira',t=>dev(t,at(7,'altmış')-.02,'62 KİŞİ',165,SR));
cek(39.45,41.6,'a','nane62',t=>{kucuk(t,at(7,'nane')-.05,'NANE',{x:290,c:YM});kucuk(t,at(7,'nane')+.15,'SADE',{x:790,c:'#fff'})});
cek(41.6,43.6,'a','olcum62',t=>{dev(t,at(7,'açılma')-.05,'AÇILMA YOK',145,KZ);kucuk(t,at(7,'açılma')+.25,'Cardiff deneyi, 1990',{y:170,s:40,c:'#fff'})});
// 8 kapanış
cek(43.6,45.3,'d','itiraf',t=>{flas(t,44.3);dev(t,at(8,'vücudun')-.05,'VÜCUDUN SENİ',120,BY,235);dev(t,at(8,'kandırıyor')-.05,'KANDIRIYOR!',140,SR,370)});
const yaz=(t,t0,t1,m)=>{const k=pop(t,t0)*(1-u(t1-.12,t1,t));if(k<=.01)return;const n=Math.round(m.length*u(t0+.12,t0+.8,t)),w=760,h=132;g.save();g.translate(480,1385);g.scale(k,k);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';g.fillStyle='#1f8f96';g.beginPath();g.arc(-w/2+66,0,44,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-w/2+66,-12,15,0,7);g.fill();g.beginPath();g.arc(-w/2+66,30,25,Math.PI,0);g.fill();f(800,46);g.fillStyle='#1b1f4b';g.textAlign='left';g.textBaseline='middle';const s=m.slice(0,n);g.fillText(s,-w/2+130,4);if(Math.floor(t*3)%2==0)g.fillRect(-w/2+136+g.measureText(s).width,-28,5,56);g.restore()};
cek(45.3,48.4,'a','soru',t=>{dev(t,at(8,'burnun')-.05,'BURNUN TIKANINCA',115,BY,235);dev(t,at(8,'evde')-.05,'NE YAPARLARDI?',130,SR,365);yaz(t,at(8,'evde'),48.4,'Annem hemen ...')});
cek(48.4,DUR,'a','kapanis',t=>{if(t<50.75){dev(t,at(8,'sıradaki')-.03,'SIRADAKİ DAVA?',135,SR);yaz(t,at(8,'davayı'),50.9,'Şunu da araştır: ...')}});
const EV={kanca:0,zonk:1.78,suphe:3.6,dedektif:5.1,lamba:5.2,geri:7.05,tas:8.1,telefon:9.95,karanfil:11.3,koydu:at(2,'koydum'),alev:13.15,uyustu:14,tinmadi:15,pastil:16.45,yut:17.75,serin:18.45,acildi:20.1,alet:21,tik1:21.7,gir:23.45,jole:24.85,damar:26.85,nane:28.15,alarm:30.3,bas:at(5,'basmış'),panel:32.45,onay:at(6,'açık'),yakala:35.55,sira:36.58,nane62:39.45,olcum62:41.6,itiraf:43.6,flas:44.3,soru:45.3,kapanis:48.4,gidik:50.6,hapsu:51.05,sapka:51.8,abone:8.75,begen:10.95};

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
