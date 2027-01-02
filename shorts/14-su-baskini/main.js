// ÜRETİLDİ (birlestir.js): elle değiştirme, kurgu.js'i değiştir
// ortak çatı: birlestir.js, aşağıdaki iki yer tutucunun yerine kurgu.js'i koyup main.js üretir
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {macera} from './s1.js';import {sunger} from './s2.js';import {kapisahne} from './s3.js';import {son} from './s4.js';import {agizAc} from './agiz.js';
const K={a:macera,b:sunger,c:kapisahne,d:son};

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
const yaz=(t,t0,t1,m)=>{const k=pop(t,t0)*(1-u(t1-.12,t1,t));if(k<=.01)return;const n=Math.round(m.length*u(t0+.12,t0+.55,t)),w=720,h=132;g.save();g.translate(470,1385);g.scale(k,k);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';g.fillStyle='#ee6c4d';g.beginPath();g.arc(-w/2+66,0,44,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-w/2+66,-12,15,0,7);g.fill();g.beginPath();g.arc(-w/2+66,30,25,Math.PI,0);g.fill();f(800,46);g.fillStyle='#1b1f4b';g.textAlign='left';g.textBaseline='middle';const s=m.slice(0,n);g.fillText(s,-w/2+130,4);if(Math.floor(t*3)%2==0)g.fillRect(-w/2+136+g.measureText(s).width,-28,5,56);g.restore()};

// 0 kanca: yazı ilk karede hazır
cek(0,1.45,'a','kanca',t=>dev(t,-1,'EVİ SU BASTI!',140,BY));
cek(1.45,3.05,'a','kacar',t=>{dev(t,at(0,'yatağınla')-.05,'YATAĞINLA',130,BY,235);dev(t,at(0,'kaçabilir')-.05,'KAÇABİLİR MİSİN?',130,SR,370)});
// 1 oda
cek(3.05,4.65,'a','boru');
cek(4.65,6.1,'a','havuz',t=>dev(t,at(1,'havuz')-.05,'ODA DEĞİL, HAVUZ',125,BZ));
cek(6.1,8.4,'a','yuzuyor',t=>dev(t,at(1,'yüzüyor')-.05,'YATAĞIM YÜZÜYOR!',130,SR));
// 2 sünger
cek(8.4,10,'b','dalis');
cek(10,11.7,'b','hava',t=>dev(t,10.05,'HAVA BOŞLUKLARI',130,BY));
cek(11.7,14.2,'b','tasir',t=>dev(t,at(2,'taşıyabilir')-.05,'BAŞTA TAŞIR',140,SR));
cek(14.2,16.75,'a','kurek',t=>dev(t,at(2,'tam')-.05,'TAM YOL İLERİ!',140,BY));
// 3 batış
cek(16.75,19.1,'b','dolar',t=>dev(t,at(3,'çektikçe')-.05,'SU ÇEKTİ, AĞIRLAŞTI',125,BZ));
cek(19.1,20.2,'a','batiyor',t=>dev(t,at(3,'gemim')-.05,'GEMİM BATIYOR!',135,KZ));
cek(20.2,21.4,'a','kapiya');
// 4 kapı
cek(21.4,23.6,'c','cekis',t=>dev(t,at(4,'açılmıyor')-.05,'AÇILMIYOR!',150,KZ));
cek(23.6,25,'c','iceri',t=>dev(t,at(4,'içeri')-.05,'İÇERİ AÇILIYOR',135,SR));
cek(25,28.4,'c','kesit',t=>{if(t<at(4,'sadece')-.05){kucuk(t,25.3,'ODA',{x:300,y:200,c:BZ});kucuk(t,25.5,'KORİDOR: KURU',{x:770,y:200,s:46,c:'#fff'})}else dev(t,at(4,'sadece')-.05,'SADECE 50 CM SU',130,BZ,215)});
cek(28.4,31.45,'c','oklar',t=>{dev(t,28.45,'50 CM SU =',120,BZ,225);dev(t,at(4,'yaklaşık')-.05,'YAKLAŞIK 110 KG',135,SR,360)});
cek(31.45,34.2,'c','adam');
// 5 uyarı: iki simge
const simge=(t,t0,x,y,ren,ciz,ad)=>{const k=pop(t,t0);if(!k)return;g.save();g.translate(x,y);g.scale(k,k);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=22;g.shadowOffsetY=8;g.fillStyle=ren;g.beginPath();g.roundRect(-165,-165,330,330,56);g.fill();g.shadowColor='transparent';g.lineWidth=12;g.strokeStyle='#14173a';g.stroke();g.lineCap=g.lineJoin='round';ciz();g.restore();pill(ad,x,y+225,{k,s:48,c:'#fff'})};
const cikis=()=>{g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=18;g.beginPath();g.moveTo(5,-60);g.lineTo(5,-108);g.lineTo(-105,-108);g.lineTo(-105,108);g.lineTo(5,108);g.lineTo(5,60);g.stroke();g.lineWidth=24;g.beginPath();g.moveTo(-50,0);g.lineTo(108,0);g.stroke();g.beginPath();g.moveTo(62,-48);g.lineTo(114,0);g.lineTo(62,48);g.stroke()};
const priz=()=>{g.fillStyle='#fff';g.beginPath();g.arc(0,0,98,0,7);g.fill();g.lineWidth=9;g.strokeStyle='#14173a';g.beginPath();g.arc(0,0,72,0,7);g.stroke();g.fillStyle='#14173a';for(const s of[-1,1]){g.beginPath();g.arc(s*40,0,15,0,7);g.fill()}for(const[w,c]of[[32,'#fff'],[20,'#e23b2e']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(-98,-98);g.lineTo(98,98);g.stroke()}};
cek(34.2,37.4,'d','uyari',t=>{simge(t,at(5,'yükselmeden')-.05,300,400,'#1f9d57',cikis,'ERKEN ÇIK');simge(t,at(5,'elektriğe')-.05,750,400,'#2b3a8c',priz,'DOKUNMA')});
// 6 yedek plan
cek(37.4,39.1,'d','cikar',t=>dev(t,at(6,'yedek')-.05,'YEDEK PLAN!',145,SR));
cek(39.1,40.98,'d','atla',t=>t<40.3&&dev(t,at(6,'şişme')-.05,'ŞİŞME YATAK',140,BY));
cek(40.98,42.6,'d','pat',t=>t<41.75&&dev(t,40.9,'PAT!',290,KZ,1090));
cek(42.6,44.7,'d','bakis');
// 7 yorum
cek(44.7,DUR,'d','soru',t=>{if(t<at(7,'yorumlara')-.05){dev(t,at(7,'sen')-.05,'SEN NEYLE',130,BY,235);dev(t,at(7,'kaçardın')-.3,'KAÇARDIN?',145,SR,370);yaz(t,at(7,'neyle'),46.1,'Ben leğenle ...')}else{dev(t,at(7,'yorumlara')-.03,'SIRADAKİ VİDEO?',125,SR,290);yaz(t,at(7,'yorumlara')+.05,DUR+9,'Şunu da yap: ...')}});
const EV={kanca:0,sicra:.02,dusus:.75,kacar:1.45,boru:3.05,havuz:4.65,ordek:5.2,yuzuyor:6.1,pati:7.2,zipla:7.7,dalis:8.4,hava:10,tasir:11.7,kurek:14.2,kulac1:14.6,kulac2:15.3,ileri:15.9,dolar:16.75,batiyor:19.1,kapiya:20.2,cekis:21.4,gicirti:21.5,sessiz_bas:21.5,sessiz_son:22.4,asil2:22.8,iceri:23.6,carp:24.5,kesit:25,olcu:27.5,oklar:28.4,titre:30.9,adam:31.45,yasla:32.9,uyari:34.2,simge1:at(5,'yükselmeden'),simge2:at(5,'elektriğe'),cikar:37.4,ufle:38.4,sisti:39,zipla2:39.6,kon:40.4,geril:40.5,pat:40.98,durgun:41.6,bakis:42.6,sok:43.5,soru:44.7,ordek2:46.5,abone:8.75,begen:10.95};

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
function caption(t){let i=caps.findIndex((c,k)=>t>=c[0][1]-.04&&t<(caps[k+1]?.[0][1]-.04||DUR));if(i<0)return;const c=caps[i];const so=c[c.length-1][2],kes=sh.find(x=>x.t0>so-.12);if(t>so+.45||(kes&&t>=kes.t0&&t>so-.12))return;const s=84;f(900,s);const tx=c.map(w=>/\.\.\.$/.test(w[0])?w[0]:w[0].replace(/[.,:]$/,''));const sp=24,ws=tx.map(x=>g.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(tx.length-1);const k=Math.min(1,900/tot)*(.92+.08*eo(0,.1,t-c[0][1]+.04));g.save();g.translate(W/2-20,1180);g.scale(k,k);let x=-tot/2;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';tx.forEach((w,j)=>{const a=t>=c[j][1]-.03&&(j==tx.length-1||t<c[j+1][1]-.03);g.lineWidth=17;g.strokeStyle='rgba(2,8,14,.95)';g.strokeText(w,x,0);g.fillStyle=a?'#ffd23f':'#fff';g.fillText(w,x,0);x+=ws[j]+sp});g.restore()}
const XF=.16;
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(4,7,16,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=c.sert?9:(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);if(!q.has('temiz')){c.hud(t);caption(t);begen(g,t)}
 return cv.toDataURL(fmt,.94)};
window.ready=true;
