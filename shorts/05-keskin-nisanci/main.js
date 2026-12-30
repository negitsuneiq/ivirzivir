import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {orman} from './orman.js';import {durbunsuz,cam as mercek,nisangah,nefes,karBulut} from './detay.js';import {defter,soylenti,uyanis,ciftlik} from './ic.js';
const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L.map(l=>({...l,w:l.w.map(w=>[w[0].replace('Heyhe','Häyhä'),w[1],w[2]])})),DUR=T.dur;
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,2000);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f(env));const OR=()=>get('o',orman),DU=()=>get('d',durbunsuz),ME=()=>get('m',mercek),NI=()=>get('n',nisangah),NE=()=>get('f',nefes),KB=()=>get('k',karBulut),DE=()=>get('e',defter),SO=()=>get('s',soylenti),UY=()=>get('u',uyanis),CI=()=>get('c',ciftlik);
const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const sh=[];const add=(t0,sc,up,hud=()=>{})=>sh.push({t0,sc,up,hud});const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const say=(t,a,b,n)=>Math.round(n*eo(a,b,t));
const etiket=(t,t0,ad,p,dx,dy,o={})=>{const k=pop(t,t0);if(!k)return;const q=pr(p);const x=clamp(q[0]+dx,170,W-170),y=clamp(q[1]+dy,250,1080);lead(x,y,q[0],q[1],o.c||'#ffd23f',k);pill(ad,x,y,{k,s:46,c:'#ffd23f',...o})};
const SR='#ffd23f',KZ='#ff6a5a',BZ='#9fd8ff',BY='#fff';
const or=(t0,f,hud)=>add(t0,()=>OR().s,f,hud);const cizgi=(a,b)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])>60)okcu(a,b)};
// 0 kanca: orman, sonra dürbün sökülür
const tu=at(0,'tüfeğine')-.25,sok=at(0,'dürbün')-.05;
or(0,t=>OR().kanca(t,u(0,tu,t),cam),t=>{const k=pop(t,.15);k&&pill('ORADA BİRİ VAR',W/2,300,{k,s:58,c:SR})});
add(tu,()=>DU().s,t=>DU().upd(t,u(sok,E(0)+.1,t),u(tu,E(0),t),cam),t=>{const k=pop(t,sok);k&&big('DÜRBÜN YOK',W/2,1420,140,SR,1,k)});
// 1 ordu
or(L[1].s,t=>OR().ordu(t,u(L[1].s,E(1),t),cam),t=>{const k=pop(t,L[1].s+.1),k2=pop(t,at(1,'kızıl'));k2?pill('KIŞ SAVAŞI: SOVYETLER → FİNLANDİYA',W/2,300,{k:k2,s:40,c:KZ}):k&&big('1939',W/2,320,190,BY,1,k)});
// 2 çiftçi
const by=at(2,'altmış')-.25;or(L[2].s,t=>OR().ciftci(t,ss(by-.1,by+.6,t),u(L[2].s,E(2),t),cam),t=>{const k=pop(t,by),ad=pop(t,at(2,'simo')-.1);if(ad)big('SIMO HÄYHÄ',W/2,250,130,SR,1,ad);if(k){const n=OR().nokta,p=pr(n('bas')),q=pr(n('ayak')),x=Math.max(170,Math.min(p[0],q[0])-230);cizgi([x,p[1]],[x,Math.min(q[1],1120)]);const y=(p[1]+Math.min(q[1],1120))/2;pill('1,60 m',clamp(x-10,170,W-140),clamp(y,400,960),{k,s:50,c:SR})}});
// 3 soğuk mercek
const bu=at(3,'dürbünün')-.2,fl=at(3,'parlar')-.3;add(L[3].s,()=>ME().s,t=>ME().upd(t,ss(bu-.3,at(3,'buğulanır')+.6,t)*(1-.35*ss(fl-.4,fl,t)),u(fl-.15,E(3)+.1,t),u(L[3].s,E(3),t),cam),t=>{const k=pop(t,at(3,'eksi')-.1),k2=pop(t,at(3,'buğulanır')-.1),k3=pop(t,fl);if(k3)big('PARLAR',W/2,320,150,SR,1,k3);else if(k2)big('BUĞULANIR',W/2,320,140,BZ,1,k2);else if(k)big('−40 °C',W/2,320,180,BZ,1,k)});
// 4 baş
const kl=at(4,'başını')-.2;or(L[4].s,t=>OR().bas(t,ss(kl,at(4,'kaldırman')+.3,t),u(L[4].s,E(4),t),cam),t=>{const k=pop(t,L[4].s+.15),k2=pop(t,at(4,'yukarı'));k2?pill('BAŞ YUKARIDA: KOLAY HEDEF',W/2,300,{k:k2,s:48,c:KZ}):k&&pill('DÜRBÜNLE BAKARSAN',W/2,300,{k,s:50,c:BY})});
// 5 nişangâh + görünmez
const gz=at(5,'karların')-.15;add(L[5].s,()=>NI().s,t=>NI().upd(t,.3+.15*u(L[5].s,at(5,'kendi')+.25,t)+.55*ss(at(5,'kendi')+.25,at(5,'kullandı')+.1,t),cam),t=>{const k=pop(t,at(5,'kendi'));k&&pill('TÜFEĞİN KENDİ NİŞANGÂHI',W/2,300,{k,s:48,c:SR})});
or(gz,t=>OR().gorunmez(t,ss(0,1,u(gz,E(5)-.1,t)),u(gz,E(5),t),cam),t=>{const k=pop(t,at(5,'görünmez'));k&&big('NEREDE?',W/2,320,150,BY,1,k)});
// 6 iki şey
or(L[6].s,t=>OR().iki(t,u(L[6].s,E(6),t),cam),t=>{const k=pop(t,at(6,'iki'));k&&big('2 TEHLİKE',W/2,320,150,KZ,1,k)});
// 7 nefes
const k1=at(7,'ağzına')-.55;add(L[7].s,()=>NE().s,t=>NE().upd(t,ss(L[7].s-.2,L[7].s+.7,t),ss(k1,at(7,'doldurmaktı')+.5,t),u(L[7].s,E(7),t),cam),t=>{const k=pop(t,at(7,'nefesinin')),k2=pop(t,at(7,'ağzına'));k2?pill('ÇÖZÜM: AĞZINDA KAR',W/2,300,{k:k2,s:54,c:BZ}):k&&big('1. BUHAR',W/2,320,140,KZ,1,k)});
// 8 kar bulutu
const a1=at(8,'ateş')+.1,sk=at(8,'bunun')-.05,a2=at(8,'sertleştirdi')+.35;add(L[8].s,()=>KB().s,t=>KB().upd(t,u(a1,sk+.5,t),ss(sk-.05,a2-.1,t),u(a2,E(8)+.6,t),u(L[8].s,E(8),t),cam),t=>{const k=pop(t,a1+.15),k2=pop(t,at(8,'sıkıştırıp')-.1);k2?pill('ÇÖZÜM: SIKIŞTIRILMIŞ KAR',W/2,300,{k:k2,s:50,c:BZ}):k&&big('2. KAR BULUTU',W/2,320,116,KZ,1,k)});
// 9 defter
const gu=at(9,'günah')-.35;add(L[9].s,()=>DE().s,t=>DE().upd(t,u(L[9].s,gu,t),ss(gu-.4,E(9)-.3,t),u(L[9].s,E(9),t),cam),t=>{const k=pop(t,at(9,'beş')-.1),k2=pop(t,gu+.2);k2?big('“GÜNAH LİSTESİ”',W/2,310,104,KZ,1,k2):k&&big('≈ 500',W/2,320,180,BY,1,k)});
// 10 yaralanma + söylenti
const sy=at(10,'her')-.15;or(L[10].s,t=>OR().vurul(t,u(L[10].s,sy,t),cam),t=>{const k=pop(t,L[10].s+.3);k&&pill('6 MART 1940',W/2,300,{k,s:58,c:BY})});
add(sy,()=>SO().s,t=>SO().upd(t,u(sy,E(10)-.2,t),u(sy,E(10),t),cam),t=>{const k=pop(t,at(10,'öldüğü')-.1);k&&big('“ÖLDÜ”',W/2,320,170,KZ,1,k)});
// 11 uyanış
const br=at(11,'barış')-.3;add(L[11].s,()=>UY().s,t=>UY().upd(t,ss(L[11].s+.2,at(11,'açtı')+.5,t),u(br-.4,E(11)+.3,t),u(L[11].s,E(11),t),cam),t=>{const k=pop(t,at(11,'hafta')-.1),k2=pop(t,br+.2);k2?big('BARIŞ',W/2,320,190,SR,1,k2):k&&pill('13 MART 1940',W/2,300,{k,s:58,c:BY})});
// 12 son
const son=L[12].s;add(son,()=>CI().s,t=>CI().upd(t,u(son,DUR,t),cam),t=>{const k=pop(t,at(12,'doksan')-.1),k2=pop(t,son+.3);k?(big('96 YAŞINA',W/2,250,140,SR,1,k),big('KADAR YAŞADI',W/2,390,110,'#fff',1,k)):k2&&pill('ÇİFTLİĞİNE DÖNDÜ',W/2,300,{k:k2,s:54,c:BY})});
function okcu(a,b){const n=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.strokeStyle=g.fillStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();for(const [p,d] of[[a,Math.PI],[b,0]]){g.save();g.translate(...p);g.rotate(n+d);g.beginPath();g.moveTo(8,0);g.lineTo(-26,-19);g.lineTo(-26,19);g.fill();g.restore()}g.restore()}
const EV={sok,ordu:L[1].s,ciftci:L[2].s,soguk:L[3].s,flas:fl,bas:L[4].s,nisan:L[5].s,gorunmez:gz,iki:L[6].s,nefes:L[7].s,kar1:k1,atis1:a1,sikistir:sk,atis2:a2,defter:L[9].s,gunah:gu,vurul:L[10].s,soylenti:sy,uyanis:L[11].s,baris:br,son};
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
 const x=(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);begen(g,t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
