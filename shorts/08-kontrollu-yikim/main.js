// ÜRETİLDİ (birlestir.js): elle değiştirme, kurgu.js'i değiştir
// ortak çatı: birlestir.js, aşağıdaki iki yer tutucunun yerine kurgu.js'i koyup main.js üretir
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {yikim} from './bina.js';import {kolon} from './kolon.js';import {esen} from './esen.js';import {tam,kart} from './foto.js';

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
const YI=()=>get('y',yikim),KO=()=>get('k',kolon),ES=()=>get('e',esen);
const S=i=>L[i].s,ust=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,W/2,o.y||300,{k,s:54,c:SR,...o})},dev=(t,t0,ad,s=150,c=BY,y=320)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*930/g.measureText(ad).width),c,1,k)}};
const bos=t=>YI().dur(t,0,cam),COL='Foto: Columbus Belediyesi (kamu malı)',canl=t=>{g.save();g.font='800 28px Inter';g.textAlign='left';g.textBaseline='middle';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.7)';g.strokeText('Temsilî canlandırma',44,1052);g.fillStyle='rgba(255,255,255,.9)';g.fillText('Temsilî canlandırma',44,1052);g.restore()};
// 0 gerçek fotoğraflar, tam ekran
const FT=[['b1',0],['b2',.95],['b3',1.75],['b4',2.6],['b5',3.75]];
add(0,()=>YI().s,bos,t=>{let i=0;while(i<4&&t>=FT[i+1][1])i++;const[a,t0]=FT[i],z=1.02+.05*(t-t0);tam(g,a,{z,ox:.62,oy:.5,kredi:COL});if(i){const q=clamp(1-(t-t0)/.12);g.fillStyle=`rgba(255,255,255,${.55*q})`;g.fillRect(0,0,W,H)}
 const b=at(0,'on')-.15,c=at(0,'on',1)-.15;t<b?ust(t,.02,'GERÇEK FOTOĞRAFLAR',{bg:'#e5322d',c:'#fff'}):t<c?dev(t,b,'16 KAT',170,BY):dev(t,c,'12 SANİYE',170,SR)});
// 1 patlayıcı değildi
add(S(1),()=>YI().s,t=>YI().coz(t,lerp(.1,3.1,u(S(1),E(1),t)),u(S(1),E(1),t),cam,0),t=>{const b=at(1,'patlayıcı')-.1,k=pop(t,b);if(k){dev(t,b,'PATLAYICI',140,BY);const q=eo(b+.35,b+.75,t);if(q>0){g.strokeStyle='#ff3b2e';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(130,345);g.lineTo(lerp(130,950,q),lerp(345,295,q));g.stroke();g.lineCap='butt'}}});
// 2 geri sar, soy
const gs=S(2),so0=at(2,'önce')-.1,so1=at(2,'geriye')-.1;
add(gs,()=>YI().s,t=>YI().coz(t,lerp(3.1,-1,ss(gs,so0-.1,t)),1-.3*u(gs,so0,t),cam,0),t=>ust(t,gs+.05,'◀◀ GERİ SAR'));sh[sh.length-1].sert=1;
add(so0,()=>YI().s,t=>YI().soy(t,ss(so0+.5,so1+.1,t),u(so0,E(2),t),cam),t=>{t<so1?ust(t,at(2,'soyulur')-.1,'1. BİNAYI SOY'):0;kart(g,'bw',pop(t,so1),{w:880,h:640,y:560,r:-.025,z:1.35,ox:.42,oy:.62,yer:'Las Vegas, yıkımdan önce',kredi:'Foto: Tydence Davis, CC BY 2.0'})});
// 3 delik, patlayıcı
const ic=at(3,'içlerine')-.1;add(S(3),()=>KO().s,t=>KO().upd(t,.02+.96*u(S(3),ic,t),0,0,u(S(3),ic,t),cam),t=>ust(t,at(3,'delik')-.1,'2. KOLONU DEL'));
add(ic,()=>KO().s,t=>KO().upd(t,1,ss(ic,E(3)-.3,t)*.999,0,u(ic,E(3),t),cam,1),t=>ust(t,ic+.1,'3. PATLAYICIYI KOY'));
// 4 dört yüzden fazla
const hb=at(4,'her')-.1,dy=at(4,'dört')-.1;add(S(4),()=>YI().s,t=>YI().alt(t,-9,ss(S(4)+.4,dy+.5,t),u(S(4),hb,t),cam),t=>{if(t>dy){const n=say(t,dy,dy+1.1,400);dev(t,dy,n+(n>=400?'+':'')+' DELİK',150,SR)}});
add(hb,()=>KO().s,t=>KO().upd(t,1,1,0,.4+.6*u(hb,E(4),t),cam,1),t=>dev(t,at(4,'yarım')-.1,'YARIM KİLODAN AZ',110,BY));
// 5 sargı
const s6=S(6)-.7;
add(S(5),()=>KO().s,t=>KO().upd(t,1,1,.001+ss(S(5)+.1,s6-.35,t),u(S(5),E(5),t),cam),t=>ust(t,at(5,'sarılır')-.1,'4. KOLONU SAR'));
// 6 geri sayım, sırayla patlama
const bt=at(6,'biter')+.15,am=at(6,'ama')-.05,ar=at(6,'aralarında')-.05;
add(s6,()=>YI().s,t=>YI().dur2(t,u(s6,am,t),cam),t=>{const n=3-Math.floor(clamp((t-s6)/(bt-s6),0,.999)*3),d=(bt-s6)/3,t0=s6+(3-n)*d;if(t<bt)dev(t,t0,String(n),330,SR,420)});
add(am,()=>YI().s,t=>YI().alt(t,lerp(-.5,.62,u(am,ar+.2,t)),.7,u(am,ar,t),cam),t=>ust(t,at(6,'aynı')-.1,'HEPSİ AYNI ANDA DEĞİL'));
add(ar,()=>YI().s,t=>YI().alt(t,lerp(.62,.75,u(ar,E(6),t)),.7,1,cam),t=>{kart(g,'c1',pop(t,ar+.05),{w:900,h:620,y:600,r:.02,z:1.25,ox:.55,oy:.55,yer:'Louisiana, ABD, 2024',kredi:'Foto: Ebenap (CC0)'});dev(t,at(6,'yarım')-.1,'½ SANİYE ARA',96,SR,190)});sh[sh.length-1].sert=1;
// 7 alt kat, yerçekimi
const tş=at(7,'bina')-.05,yc=at(7,'gerisini')-.05;add(S(7),()=>YI().s,t=>YI().alt(t,lerp(-.35,.5,u(S(7)+.5,tş,t)),1,u(S(7),tş,t),cam),t=>ust(t,at(7,'alt')-.1,'ÖNCE ALT KAT',{c:KZ}));
add(tş,()=>YI().s,t=>YI().coz(t,t<yc?lerp(.2,1.05,u(tş,yc,t)):lerp(1.05,4.6,u(yc,E(7),t)),u(tş,E(7),t),cam),t=>{t<yc?0:dev(t,at(7,'yerçekimi')-.1,'YERÇEKİMİ',150,BZ)});
// 8 yön: animasyon, sonra gerçek kareler
const bk=at(8,'bak')-.05,sa=at(8,'indi')-.35,ge=at(8,'gerisini')-.1,pe=at(8,'peşinden')-.1;
add(S(8),()=>YI().s,t=>YI().yon(t,lerp(-.5,1.5,u(S(8)+.2,bk,t)),u(S(8),bk,t),cam),t=>{[8,5.3,2.7,0].forEach((i,j)=>{const t0=S(8)+.35+j*.32,k=pop(t,t0);if(k){const p=pr(YI().nokta(i,0));big(String(j+1),clamp(p[0],80,W-80),p[1]+80,96,SR,1,k)}});ust(t,at(8,'yönü')-.1,'SIRA = YÖN')});
add(bk,()=>YI().s,bos,t=>{const a=t<sa?'b2':t<ge?'b3':'b4';tam(g,a,{z:1.03+.03*(t-bk),ox:.62,kredi:'Columbus, ABD, 2004 · '+COL});const k=pop(t,at(8,'sağ')-.15);if(k&&t<ge){big('1',860,640,190,SR,1,k);dev(t,at(8,'sağ')-.15,'ÖNCE SAĞ',140,SR,250)}if(t>=ge){big('2',300,640,190,BY,1,pop(t,ge));dev(t,pe,'SONRA GERİSİ',130,BY,250)}});
// 9 soru
add(S(9),()=>ES().s,t=>ES().upd(t,t-devr(),u(S(9),S(10),t)*.3,cam,0),t=>dev(t,S(9)+.1,'YA TERS GİDERSE?',120,KZ,250));
// 10 Esenyurt
const da=at(10,'bir',1)-.1,sn=E(10);function devr(){return da}
add(S(10),()=>ES().s,t=>ES().upd(t,(t-da)*1.25,.3+.7*u(S(10),sn,t),cam,0),t=>{canl();ust(t,S(10)+.1,'28 ARALIK · ESENYURT')});sh[sh.length-1].sert=1;
const mk=at(10,'patlayıcıyla')-.1;add(mk,()=>ES().s,t=>ES().upd(t,(t-da)*1.25,u(mk,da-.35,t),cam,3),t=>{canl();ust(t,mk+.1,'İŞ MAKİNESİYLE YIKIM')});
add(da-.35,()=>ES().s,t=>ES().upd(t,(t-da)*1.25,.6+.4*u(da-.4,sn,t),cam,0),t=>{canl();dev(t,at(10,'beş')-.35,'E-5’E DEVRİLDİ',120,KZ,250)});
// 11 sonuç
add(S(11),()=>ES().s,t=>ES().upd(t,(t-da)*1.25,u(S(11),E(11),t),cam,2),t=>{canl();const b=at(11,'bazı')-.1,c=at(11,'soruşturma')-.1;t<b?ust(t,at(11,'ölen')-.1,'ÖLEN, YARALANAN YOK',{c:'#7be08a'}):t<c?ust(t,b,'ARAÇLAR HASAR GÖRDÜ'):ust(t,c,'SORUŞTURMA SÜRÜYOR')});
// 12 kapanış
const zo=at(12,'zor')-.1;add(S(12),()=>YI().s,bos,t=>tam(g,'s1',{z:1.05+.03*(t-S(12)),ox:.44,kredi:'Gerçek fotoğraf · ABD Enerji Bakanlığı'}));
add(zo,()=>YI().s,t=>YI().yon(t,lerp(-.4,4.6,u(zo,DUR-1.2,t))+Math.max(0,t-DUR+1.2)*.6,u(zo,DUR,t),cam),t=>dev(t,at(12,'nereye')-.1,'NEREYE DÜŞECEK?',120,SR,250));
const EV={f1:FT[1][1],f2:FT[2][1],f3:FT[3][1],f4:FT[4][1],cok:S(1),geri:gs,soy:so0,kart1:so1,delik:S(3),koy:ic,sayac:dy,kilo:hb,sargi:S(5),sayim:s6,biter:bt,zincir:am,kart2:ar,alt:S(7),dus:tş,yer:yc,yon:S(8),bak:bk,b3:sa,b4:ge,soru:S(9),esen:S(10),makine:mk,devril:da,carp:da+2.12,sonuc:S(11),kapanis:S(12),son:zo};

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
