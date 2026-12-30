// kurgu.js + ortak çatı (kur.py üretir; kurguyu kurgu.js'te değiştir)
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {vadi} from './vadi.js';import {tas,cokme,silindir,serit,kuvvet} from './kesit.js';import {turbe} from './turbe.js';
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
const VA=()=>get('v',vadi),TA=()=>get('t',tas),CO=()=>get('c',cokme),SI=()=>get('i',silindir),SE=()=>get('e',serit),KU=()=>get('k',kuvvet),TU=()=>get('u',turbe);
const S=i=>L[i].s,ust=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,W/2,o.y||300,{k,s:54,c:SR,...o})},dev=(t,t0,ad,s=150,c=BY,y=320)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*930/g.measureText(ad).width),c,1,k)}};
// 0 kanca
add(0,()=>VA().s,t=>VA().kanca(t,u(0,E(0),t),cam),t=>{const b=at(0,'dicle')-.1;t<b?dev(t,.1,'TAŞ YIĞINI',130,SR):ust(t,b,'DİCLE NEHRİ',{c:BZ})});
// 1 taş
add(S(1),()=>TA().s,t=>TA().upd(t,u(S(1),E(1),t),cam),t=>{const b=at(1,'aralarından')-.1;t<b?ust(t,S(1)+.1,'ILISU BARAJI’NIN İÇİ'):dev(t,b,'SU GEÇER',140,BZ)});
// 2 göl
add(S(2),()=>VA().s,t=>VA().gol(t,u(S(2),E(2),t),cam),t=>dev(t,at(2,'neden')-.1,'NEDEN AKMIYOR?',108,BY));
// 3 kalkan
add(S(3),()=>VA().s,t=>VA().kalkan(t,ss(S(3)+.1,at(3,'kalkan')+.1,t),u(S(3),E(3),t),cam),t=>dev(t,at(3,'betondan')-.1,'BETON KALKAN',124,SR));
// 4 çökme
const ct=at(4,'çatlar')-.35;add(S(4),()=>CO().s,t=>CO().upd(t,ss(S(4)+.5,at(4,'altı')+.5,t),ss(ct,ct+.55,t),u(S(4),E(4),t),cam),t=>{t<ct?ust(t,at(4,'yerine')-.1,'TAŞLAR ÇÖKERSE…',{c:BY}):dev(t,ct+.1,'KIRILIR',160,KZ)});
// 5 silindir
add(S(5),()=>SI().s,t=>SI().upd(t,u(S(5),E(5),t),cam),t=>ust(t,at(5,'kat')-.1,'1. ÖNCE TAŞI SIKIŞTIR'));
// 6 şerit
const kn=at(6,'aralarına')-.2;add(S(6),()=>SE().s,t=>SE().upd(t,u(S(6),kn-.1,t),ss(kn,E(6)-.4,t),t<kn?u(S(6),kn,t):u(kn,E(6),t),cam),t=>{t<kn?ust(t,at(6,'şerit')-.1,'2. ŞERİT ŞERİT DÖK'):ust(t,at(6,'esneyen')-.1,'ESNEYEN CONTA',{c:BZ})});
// 7 kuvvet
const ok=at(7,'su')-.15;add(S(7),()=>KU().s,t=>KU().upd(t,ss(S(7),ok-.2,t),ss(ok,at(7,'iter')+.3,t),u(S(7),E(7),t),cam),t=>{const b=at(7,'barajı')-.1;t<b?ust(t,at(7,'ağırlığı')-.1,'SUYUN AĞIRLIĞI',{c:BZ}):dev(t,b,'AŞAĞI BASTIRIR',112,SR)});
// 8 türbe
add(S(8),()=>TU().s,t=>TU().vadi(t,u(S(8),E(8),t),cam),t=>{const b=at(8,'yaklaşık')-.1;t>b&&(dev(t,b,'≈ 550 YILLIK',116,SR,190))});
// 9 taşıma
const yu=at(9,'tekerlekli')+.1,gi=at(9,'yükleyip')+.45,va=E(9)-.75;
add(S(9),()=>TU().s,t=>TU().yukle(t,ss(yu-.6,gi-.1,t),u(S(9),gi,t),cam),t=>dev(t,at(9,'tonluk')-.35,'1.100 TON',130,SR,170));
add(gi,()=>TU().s,t=>TU().git(t,.6*u(gi,va+.2,t),u(gi,va,t),cam),t=>dev(t,at(9,'kilometre')-.4,'2 KM',140,BY,170));
sh[sh.length-1].sert=1;
add(va,()=>TU().s,t=>TU().vardi(t,u(va,E(9),t),cam),t=>ust(t,va+.05,'YENİ YERİ',{c:BY,y:190}));
// 10 dolum
add(S(10),()=>VA().s,t=>VA().dolum(t,ss(S(10)+.2,E(10)-.3,t),u(S(10),E(10),t),cam),t=>ust(t,at(10,'eski')-.1,'ESKİ HASANKEYF (TEMSİLÎ)',{c:BY,s:46}));
// 11 bugün
add(S(11),()=>VA().s,t=>VA().bugun(t,u(S(11),E(11)+1,t),cam),t=>dev(t,at(11,'milyarlarca')-.1,'ILISU BARAJI',130,BY));
// 12 kapanış
const kl=at(12,'suyu')-.1;add(S(12),()=>KU().s,t=>KU().vurgu(t,ss(S(12)+.1,at(12,'taş')+.1,t),ss(kl+.3,at(12,'kalkan')+.2,t),u(S(12),DUR,t),cam),t=>{const b=at(12,'ince')-.1;t<b?ust(t,at(12,'taş')-.1,'TAŞ: AYAKTA TUTAR'):ust(t,b,'KALKAN: SUYU DURDURUR',{c:BZ,s:50})});
const EV={tas:S(1),su:at(1,'aralarından'),gol:S(2),kalkan:S(3),cokme:S(4),catlak:ct,silindir:S(5),serit:S(6),conta:kn,kuvvet:S(7),ok,turbe:S(8),yukle:yu,git:gi,vardi:va,dolum:S(10),bugun:S(11),son:S(12),sonkalkan:kl};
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
