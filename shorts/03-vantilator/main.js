import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {daire} from './oda.js';import {motor,ter,pencere} from './yakin.js';
const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L,DUR=T.dur;
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,2000);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f(env));const DA=()=>get('d',daire),MO=()=>get('m',motor),TE=()=>get('t',ter),PE=()=>get('p',pencere);
const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const sh=[];const add=(t0,sc,up,hud=()=>{})=>sh.push({t0,sc,up,hud});const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const say=(t,a,b,n)=>Math.round(n*eo(a,b,t));
const etiket=(t,t0,ad,p,dx,dy,o={})=>{const k=pop(t,t0);if(!k)return;const q=pr(p);const x=clamp(q[0]+dx,170,W-170),y=clamp(q[1]+dy,250,1080);lead(x,y,q[0],q[1],o.c||'#ffd23f',k);pill(ad,x,y,{k,s:46,c:'#ffd23f',...o})};
const TK='#35d6d0',MC='#ff7a4a';
const derece=(v,x,y,c,k=1)=>big(v.toFixed(1).replace('.',',')+'°',x,y,150,c,1,k);
// 0 kanca
const isi=at(0,'hatta');add(0,()=>DA().s,t=>DA().giris(t,u(0,E(0),t),cam),t=>{const k=pop(t,.1);if(t<isi)k&&big('SOĞUTMAZ!',W/2,330,150,'#fff',1,k);else{const q=pop(t,isi);derece(29+.1*Math.round(ss(isi+.2,L[0].e,t)*2),W/2,330,MC,q);q&&pill('ODA SICAKLIĞI (ÖRNEK)',W/2,455,{s:44,k:q,c:MC})}});
// 1 motor
const mo=at(1,'elektrik');add(L[1].s,()=>MO().s,t=>MO().upd(t,ss(L[1].s+.15,mo+.4,t),u(L[1].s,E(1),t),cam),t=>{const k=pop(t,mo),k2=pop(t,at(1,'ısıya'));k2?big('ISI',W/2,330,170,MC,1,k2):k&&pill('ELEKTRİK',W/2,320,{k,s:56,c:'#ffd23f'})});
// 2 ter
const es=at(2,'esinti'),sn=at(2,'yani');
add(L[2].s,()=>TE().s,t=>TE().upd(t,ss(es,at(2,'buharlaştırıyor')+.7,t),u(L[2].s,sn,t),cam),t=>{const k=pop(t,at(2,'teri')-.1),q=pop(t,L[2].s+.2);if(t<es)q&&big('?',W/2,370,330,'#ffd23f',.95,q);else k&&pill('TER BUHARLAŞIR, CİLT SERİNLER',W/2,320,{k,s:44,c:TK})});
add(sn-.05,()=>DA().s,t=>DA().sensin(t,u(sn,E(2),t),cam),t=>{const k=pop(t,at(2,'oda')),k2=pop(t,at(2,'sensin'));k&&pill('ODA: HÂLÂ SICAK',W/2,300,{k,s:50,c:MC});k2&&pill('SEN: SERİN',W/2,420,{k:k2,s:58,c:TK})});
// 3 şart
const sa=L[3].s,di=at(3,'dışarının');add(sa,()=>DA().s,t=>DA().sart(t,u(sa,E(3),t),cam),t=>{const k=pop(t,at(3,'tek')),a=pop(t,di),b=pop(t,at(3,'içeriden'));if(a){big('DIŞARISI 22°',W/2,300,100,TK,1,a);b&&big('İÇERİSİ 29°',W/2,420,100,MC,1,b)}else k&&pill('TEK ŞART',W/2,320,{k,s:60,c:'#ffd23f'})});
// 4 çevir
const ca=at(4,'camı')-.15,dn=at(4,'pervaneyi')-.1;add(L[4].s,()=>DA().s,t=>DA().cevir(t,ss(ca,dn+.15,t),ss(0,1,u(dn,E(4)-.15,t)),cam),t=>{const k=pop(t,ca),k2=pop(t,at(4,'sokağa'));k2?pill('2. VANTİLATÖR SOKAĞA BAKSIN',W/2,310,{k:k2,s:46,c:'#ffd23f'}):k&&pill('1. CAMI AÇ',W/2,310,{k,s:56,c:'#ffd23f'})});
// 5 karşı oda
const ka=at(5,'camını')-.4,kp=at(5,'aradaki')-.6;add(L[5].s,()=>DA().s,t=>DA().karsi(t,ss(ka,ka+.75,t),u(kp,E(5)-.1,t),cam),t=>{const k=pop(t,at(5,'karşı')),k2=pop(t,kp+.5);k2?pill('4. ARADAKİ KAPILARI AÇ',W/2,310,{k:k2,s:50,c:'#ffd23f'}):k&&pill('3. KARŞI ODANIN CAMINI AÇ',W/2,310,{k,s:48,c:'#ffd23f'})});
// 6 akış
const ak=L[6].s;add(ak,()=>DA().s,t=>{DA().akis(t,ss(ak+.3,E(6)+.2,t),u(ak,E(6),t),cam);cam.fov*=1.13},t=>{const k=pop(t,at(6,'sıcak')),k2=pop(t,at(6,'serin'));k2?pill('SERİN HAVA GİRER',W/2,310,{k:k2,s:56,c:TK}):k&&pill('SICAK HAVA ÇIKAR',W/2,310,{k,s:56,c:MC})});
// 7-8 püf noktası
const ge=at(7,'yarım')-.15,su=L[8].s;add(L[7].s,()=>PE().s,t=>PE().upd(t,ss(ge,at(7,'geri')+.45,t),ss(su-.1,at(8,'peşinden')+.3,t),cam),t=>{const k=pop(t,L[7].s+.1),k1=pop(t,at(7,'cama')),k2=pop(t,ge+.35);if(k2){const n=PE().nokta,a=pr(n('fanUcu')),b=pr(n('camUcu'));if(Math.hypot(a[0]-b[0],a[1]-b[1])>90)okcu(a,b);if(t<su){big('≈ YARIM METRE',W/2,310,106,'#ffd23f',1,k2)}else{const q=pop(t,at(8,'çevresindeki')-.1);q?pill('ÇEVREDEKİ HAVAYI DA SÜRÜKLER',W/2,310,{k:q,s:44,c:MC}):big('≈ YARIM METRE',W/2,310,106,'#ffd23f',1,1)}}else if(k1)pill('CAMA YAPIŞTIRMA',W/2,310,{k:k1,s:56,c:'#ff5a45'});else k&&pill('PÜF NOKTASI',W/2,310,{k,s:60,c:'#ffd23f'})});
// 9 sabah
const sb=L[9].s,kn=at(9,'camları')-.1;add(sb,()=>DA().s,t=>DA().sabah(t,ss(0,1,u(kn,at(9,'kapat')+.5,t)),u(sb,E(9),t),cam),t=>{const k=pop(t,sb+.15),k2=pop(t,at(9,'serinlik'));k2?pill('SERİNLİK İÇERİDE KALIR',W/2,310,{k:k2,s:52,c:TK}):k&&pill('SABAH: HEPSİNİ KAPAT',W/2,310,{k,s:52,c:'#ffd23f'})});
// 10 son
const son=L[10].s;add(son,()=>DA().s,t=>DA().son(t,u(son,DUR,t),cam),t=>{const k=pop(t,son+.1);if(k){big('BU YAZ',W/2,330,120,'#fff',1,k);big('DENE!',W/2,470,170,'#ffd23f',1,k)}const k2=pop(t,at(10,'yoruma')-.3);k2&&pill('SONUCU YORUMA YAZ',W/2,630,{k:k2,s:52,c:'#ffd23f'})});
function okcu(a,b){const n=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.strokeStyle=g.fillStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();for(const [p,d] of[[a,Math.PI],[b,0]]){g.save();g.translate(...p);g.rotate(n+d);g.beginPath();g.moveTo(8,0);g.lineTo(-26,-19);g.lineTo(-26,19);g.fill();g.restore()}g.restore()}
const EV={motor:L[1].s,ter:es,sart:sa,cam:ca,don:dn,karsi:ka,kapi:kp,akis:ak,geri:ge,suruk:su,sabah:sb,kapan:kn,son};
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
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(4,6,16,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);begen(g,t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
