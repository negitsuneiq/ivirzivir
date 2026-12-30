// kurgu.js + ortak çatı (kur.py üretir; kurguyu kurgu.js'te değiştir)
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {telefon,parca,harita} from './soru.js';import {bakis,yuz,aday,dongu} from './dikkat.js';import {metinler,ayar,siir,hata,ses} from './egitim.js';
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
const TE=()=>get('t',telefon),PA=()=>get('p',parca),HA=()=>get('h',harita),BA=()=>get('b',bakis),YU=()=>get('y',yuz),AD=()=>get('a',aday),DO=()=>get('d',dongu),ME=()=>get('m',metinler),AY=()=>get('r',ayar),SII=()=>get('s',siir),HT=()=>get('x',hata),SS=()=>get('z',ses);
const S=i=>L[i].s,ust=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,W/2,300,{k,s:54,c:SR,...o})},dev=(t,t0,ad,s=150,c=BY,y=320)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*930/g.measureText(ad).width),c,1,k)}};
// 0
const gr=at(0,'içeride')-.45;add(0,()=>TE().s,t=>TE().upd(t,(.6*u(.05,at(0,'cevap')-.25,t)+.4*u(at(0,'cevap')-.25,at(0,'peki'),t)),ss(gr,E(0),t),u(0,E(0),t),cam),t=>t>gr&&dev(t,gr+1.15,'İÇERİDE NE OLDU?',104,SR));
// 1
const sy=at(1,'çünkü')+.1;add(S(1),()=>PA().s,t=>PA().upd(t,ss(at(1,'parçalara')-.35,at(1,'böldü')+.35,t),ss(sy,at(1,'sayıları')+.4,t),u(S(1),E(1),t),cam),t=>{const b=at(1,'sayıları')-.1;t<b?ust(t,at(1,'parçalara')-.1,'1. PARÇALARA BÖL'):dev(t,b,'KELİME DEĞİL, SAYI',94,BZ)});
// 2-3
const hr=at(2,'bunu')-.1;const hs=t=>HA().upd(t,ss(S(2)+.1,hr-.3,t),ss(hr-.2,E(2)-.2,t),u(S(3)-.15,E(3)-.3,t),u(S(2),E(3),t),cam);
add(S(2),()=>HA().s,hs,t=>{t<hr?ust(t,at(2,'uzun')-.1,'SAYI LİSTESİ',{c:BZ}):ust(t,at(2,'haritadaki')-.1,'2. ANLAM HARİTASI')});
const bz=at(3,'buzdolabı')-.15;sh[sh.length-1].hud=(h=>t=>{if(t<S(3))h(t);else if(t<bz)ust(t,at(3,'komşu')-.1,'YAKIN = BENZER ANLAM',{y:170});else ust(t,at(3,'uzakta')-.2,'UZAK = ALAKASIZ',{c:KZ,y:170})})(sh[sh.length-1].hud);
// 4-5
const yz=at(4,'mesela')-.1;add(S(4),()=>BA().s,t=>BA().upd(t,ss(S(4)+.1,yz-.2,t),u(S(4),yz,t),cam),t=>ust(t,at(4,'birbirine')-.1,'3. BİRBİRİNE BAK'));
add(yz,()=>YU().s,t=>YU().upd(t,ss(at(4,'denizde')-.2,at(4,'denizde')+.35,t),ss(at(4,'yoksa')-.1,at(4,'sayı')+.3,t),ss(S(5)+.1,E(5)-.3,t),u(yz,E(5),t),cam),t=>ust(t,at(5,'yanındaki')-.1,'İPUCU: KOMŞU KELİMELER',{s:48,y:150}));
// 6-7
add(S(6),()=>AD().s,t=>AD().upd(t,ss(S(7)-.1,at(7,'puanlıyor')+.2,t),ss(at(7,'birini')-.1,at(7,'seçiyor')+.2,t),ss(at(7,'sona')-.15,at(7,'ekliyor')+.35,t),u(S(6),E(7),t),cam),t=>{t<S(7)?dev(t,at(6,'hazır')-.1,'HAZIR CEVAP YOK',110,KZ):ust(t,at(7,'adayları')-.1,'4. PUANLA, SEÇ, EKLE',{y:170})});
// 8
add(S(8),()=>DO().s,t=>DO().upd(t,u(S(8)+.1,E(8)-.4,t),u(S(8),E(8),t),cam),t=>ust(t,at(8,'parça')-.2,'HER SEFERİNDE BİR PARÇA',{c:'#35d6d0',s:48,y:165}));
// 9
add(S(9),()=>ME().s,t=>ME().upd(t,u(S(9),E(9),t),cam),t=>{const b=at(9,'milyarlarca')-.1;t<b?ust(t,S(9)+.15,'NEREDEN ÖĞRENDİ?',{c:BY}):dev(t,b,'BOŞLUĞU TAHMİN ET',98,SR)});
// 10
add(S(10),()=>AY().s,t=>AY().upd(t,ss(S(10),at(10,'yanıldığında')+.2,t),ss(at(10,'azıcık')-.5,E(10)-.2,t),u(S(10),E(10),t),cam),t=>{const b=at(10,'milyarlarca')-.1;t>=b&&dev(t,b,'MİLYARLARCA AYAR',104,BZ)});
// 11
const pl=at(11,'şiir')-.15;add(S(11),()=>SII().s,t=>SII().upd(t,ss(pl,at(11,'kafiyeyi')+.3,t),ss(at(11,'önceden')-.1,E(11)-.2,t),u(S(11),E(11),t),cam),t=>{t<pl?ust(t,at(11,'araştırmacılar')-.1,'İÇİNE BAKTILAR',{c:BZ}):dev(t,at(11,'kafiyeyi')-.1,'ÖNCE KAFİYE!',130,SR)});
// 12-13
add(S(12),()=>HT().s,t=>HT().upd(t,ss(S(12),at(12,'uydurabiliyor')+.4,t),ss(S(13)+.1,E(13)-.4,t),u(S(12),E(13),t),cam),t=>{t<S(13)?dev(t,at(12,'uydurabiliyor')-.1,'UYDURABİLİR',140,KZ):ust(t,at(13,'kontrol')-.35,'SEN DE KONTROL ET',{c:'#6fe08a',s:58})});
// 14
add(S(14),()=>SS().s,t=>SS().upd(t,u(S(14),DUR,t),cam),t=>dev(t,at(14,'yapay')-.1,'BU SES DE YAPAY ZEKÂ',88,SR));
const EV={giris:gr,bol:at(1,'parçalara'),sayi:sy,liste:S(2),harita:hr,komsu:S(3),uzak:bz,bakis:S(4),yuz:yz,deniz:at(4,'denizde'),para:at(4,'sayı'),coz:S(5),bos:S(6),aday:S(7),sec:at(7,'birini'),ekle:at(7,'ekliyor'),dongu:S(8),dongusonu:E(8),metin:S(9),yanlis:S(10),duzelt:at(10,'azıcık')-.5,siir:S(11),plan:pl,hata:S(12),uydur:at(12,'uydurabiliyor'),kontrol:S(13),son:S(14)};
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
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);begen(g,t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
