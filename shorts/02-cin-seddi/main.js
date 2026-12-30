import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {harc,tekne,kristal} from './harc.js';import {duvar,kalip,col} from './duvar.js';import {kule,kapi} from './kule.js';
const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L,DUR=T.dur;
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,2000);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f(env));const DU=()=>get('d',duvar),HA=()=>get('h',harc),TE=()=>get('t',tekne),KR=()=>get('k',kristal),KA=()=>get('ka',kalip),CO=()=>get('c',col),KU=()=>get('ku',kule),KP=()=>get('kp',kapi);
const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const sh=[];const add=(t0,sc,up,hud=()=>{})=>sh.push({t0,sc,up,hud});const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const say=(t,a,b,n)=>Math.round(n*eo(a,b,t));
const etiket=(t,t0,ad,p,dx,dy,o={})=>{const k=pop(t,t0);if(!k)return;const q=pr(p);const x=clamp(q[0]+dx,170,W-170),y=clamp(q[1]+dy,250,1080);lead(x,y,q[0],q[1],o.c||'#ffd23f',k);pill(ad,x,y,{k,s:46,c:'#ffd23f',...o})};
// 0 kesim
const kes=.45,kb=at(0,'toprak');
add(0,()=>DU().s,t=>DU().kesim(t,t<at(0,'kesersen')+.1?.25*u(kes,at(0,'kesersen')+.1,t):.25+.75*ss(0,1,u(at(0,'kesersen')+.1,kb+.25,t)),u(0,E(0),t),cam),t=>{const k=pop(t,kb);if(k)big('TOPRAK!',W/2,400,170,'#ffd23f',1,k);else{const a=pop(t,.12);a&&big('ÇİN SEDDİ',W/2,340,120,'#fff',1-ss(kb-.5,kb-.2,t),a)}pill('MİNG DÖNEMİ, BİRÇOK BÖLÜMDE BÖYLE',W/2,530,{s:32,c:'rgba(255,255,255,.4)',bg:'rgba(0,0,0,.4)',a:ss(kb,kb+.2,t)})});
// 1 harç
const pi=at(1,'pirinç');add(L[1].s,()=>HA().s,t=>HA().upd(t,u(L[1].s,at(1,'harcın')+.1,t),u(pi-.1,E(1)+.3,t),u(L[1].s,E(1),t),cam),t=>{const k=pop(t,pi);k&&big('PİRİNÇ',W/2,330,170,'#fff4d8',1,k)});
// 2 katmanlar
add(L[2].s,()=>DU().s,t=>DU().kat(t,ss(0,1,u(at(2,'kat')-.15,E(2)-.05,t)),u(L[2].s,E(2),t),cam),t=>{const g=at(2,'gel');if(t<g){const k=pop(t,at(2,'nasıl'));k&&big('?',W/2,400,330,'#ffd23f',.95,k)}else{const n=DU().nokta;etiket(t,at(2,'kat'),'TUĞLA',n('tugla'),-150,-170);etiket(t,at(2,'kat',1),'TOPRAK',n('toprak'),0,-330);etiket(t,at(2,'açalım'),'TAŞ TEMEL',n('temel'),170,130)}});
// 3 yağmur
const yag=at(3,'görevi');add(L[3].s,()=>DU().s,t=>DU().yagmur(t,ss(yag-.3,yag+.5,t),u(L[3].s,E(3),t),cam),t=>{const k=pop(t,at(3,'pişmiş')),k2=pop(t,at(3,'içerideki'));k2?pill('TOPRAK KURU KALIR',W/2,330,{k:k2,s:52,c:'#ffd23f'}):k&&pill('1. KAT: PİŞMİŞ TUĞLA',W/2,330,{k,s:52,c:'#ffd23f'})});
// 4 tekne
const dok=at(4,'ustalar')+.1,kr=at(4,'lapası');add(L[4].s,()=>TE().s,t=>TE().upd(t,u(dok,kr,t),u(kr+.15,E(4)+.5,t),u(L[4].s,E(4),t),cam),t=>{const k2=pop(t,at(4,'yapışkan'));k2?pill('+ PİRİNÇ LAPASI',W/2,300,{k:k2,s:56,c:'#fff4d8'}):pill('KİREÇ',W/2,300,{k:pop(t,at(4,'kireç')),s:56,c:'#cfd6da'})});
// 5 kristal
add(L[5].s,()=>KR().s,t=>KR().upd(t,u(L[5].s-.2,at(5,'harcı'),t),u(at(5,'harcı')-.35,at(5,'sağlam'),t),u(L[5].s,E(5),t),cam),t=>{const k=pop(t,L[5].s+.15),k2=pop(t,at(5,'harcı')-.2);k&&pill('SADE KİREÇ',285,440,{k,s:42,c:'#a9c6e6'});k2&&pill('PİRİNÇLİ KİREÇ',790,440,{k:k2,s:42,c:'#ffc861'});k&&pill('TEMSİLİ, MİKROSKOPLA',W/2,1070,{s:30,c:'rgba(255,255,255,.35)',bg:'rgba(0,0,0,.35)'})});
// 6 gövde
add(L[6].s,()=>DU().s,t=>DU().govde(t,u(L[6].s,E(6),t),cam),t=>{const k=pop(t,at(6,'dövülmüş'));k&&pill('2. KAT: DÖVÜLMÜŞ TOPRAK',W/2,330,{k,s:50,c:'#ffb067'})});
// 7 kalıp
const d7=at(7,'kalıba')-.2,tok=at(7,'döve')-.1,kal=at(7,'kalıbı')-.1;
add(L[7].s,()=>KA().s,t=>KA().upd(t,u(d7,tok,t),u(tok,kal,t),ss(0,1,u(kal,E(7)-.1,t)),cam),t=>{const k=pop(t,at(7,'tahta')),k2=pop(t,tok),k3=pop(t,kal);k3?pill('KALIP YUKARI TAŞINIR',W/2,310,{k:k3,s:50,c:'#ffb067'}):k2?pill('TOKMAKLA DÖVÜLÜR',W/2,310,{k:k2,s:52,c:'#ffb067'}):k&&pill('TAHTA KALIP',W/2,310,{k,s:52,c:'#ffb067'})});
// 8 çöl
const saz=at(8,'kamış')-.35;add(L[8].s,()=>CO().s,t=>CO().upd(t,u(saz,E(8)-.15,t),cam),t=>{const k=pop(t,L[8].s+.2),k2=pop(t,at(8,'kamış')),k3=pop(t,at(8,'çakıl'));if(k2){pill('KAMIŞ',W/2-(k3?170:0),320,{k:k2,s:56,c:'#e6c56a'});k3&&pill('ÇAKIL',W/2+150,320,{k:k3,s:56,c:'#b9b4aa'})}else k&&pill('ÇÖL BÖLÜMÜ',W/2,320,{k,s:52,c:'#e6c56a'})});
add(L[9].s,()=>CO().s,t=>CO().eski(t,u(L[9].s,E(9),t),cam),t=>{const k=pop(t,at(9,'iki')-.2);if(k){big('≈'+say(t,at(9,'iki')-.2,at(9,'yaşında')+.1,2000).toLocaleString('tr')+' YAŞINDA',W/2,350,98,'#ffd23f',1,k)}});
// 10-12 haber
add(L[10].s,()=>KU().s,t=>KU().bekci(t-L[10].s,u(L[10].s,E(10),t),cam),t=>{const k=pop(t,at(10,'haberdi'));k&&big('HABER',W/2,340,170,'#ffd23f',1,k)});
const d1=at(11,'bir')-.05,d2=at(11,'iki,')-.35,d3=at(11,'üç')-.1;
add(L[11].s,()=>KU().s,t=>KU().duman(t,Math.min(1,u(d1,d1+1.1,t))+u(d2,d2+.8,t)+u(d3,d3+.8,t),u(L[11].s,E(11),t),cam),t=>{const a=[[at(11,'yüz'),'100 DÜŞMAN','1 DUMAN',d1],[at(11,'beş'),'500 DÜŞMAN','2 DUMAN',d2],[at(11,'bin')-.05,'1.000 DÜŞMAN','3 DUMAN',d3]];const i=a.findLastIndex(x=>t>=x[0]);if(i>=0){const k=pop(t,a[i][0]),k2=pop(t,a[i][3]);big(a[i][1],W/2,270,112,'#fff',1,k);k2&&big('= '+a[i][2],W/2,395,112,'#ffd23f',1,k2)}});
const top=at(12,'atılır')-.35,rl=at(12,'haber');add(L[12].s,()=>KU().s,t=>KU().kosu(t,t<top?.0:t<rl?lerp(.02,.12,u(top,rl,t)):lerp(.12,1,u(rl,E(12)-.05,t)),cam),t=>{const k2=pop(t,rl);k2?pill('HABER KULEDEN KULEYE',W/2,310,{k:k2,s:50,c:'#ff9a4a'}):0});
// 13 kapı
const ordu=L[13].s,kp=at(13,'kapıyı');add(ordu,()=>KP().s,t=>KP().disari(t,u(ordu,kp,t),cam),t=>{const k=pop(t,at(13,'tek'));k&&pill('TEK TUĞLA SÖKÜLMEDİ',W/2,320,{k,s:52,c:'#ffd23f'})});
add(kp-.05,()=>KP().s,t=>KP().upd(t,ss(0,1,u(kp+.1,at(13,'general')+.5,t)),u(at(13,'içerideki'),E(13)+.4,t),cam),t=>{const k=pop(t,kp+.1);k&&big('1644',W/2,320,190,'#ffd23f',1,k)});
// 14 son
const son=L[14].s;add(son,()=>DU().s,t=>DU().genel(t,u(son,DUR,t),cam),t=>{const k=pop(t,son+.1);if(k){big('SIRADA NEYİ',W/2,350,116,'#ffd23f',1,k);big('KESELİM?',W/2,480,140,'#ffd23f',1,k)}const k2=pop(t,at(14,'yoruma'));k2&&pill('YORUMA YAZ',W/2,640,{k:k2,s:58,c:'#ffd23f'})});
const EV={kes,harc:L[1].s,yag,dok,tok,kal,col:L[8].s,d1,d2,d3,top,relay:rl,ordu,kapi:kp,son};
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
function caption(t){let i=caps.findIndex((c,k)=>t>=c[0][1]-.04&&t<(caps[k+1]?.[0][1]-.04||DUR));if(i<0)return;const c=caps[i];if(t>c[c.length-1][2]+.45)return;const s=84;f(900,s);const tx=c.map(w=>w[0].replace(/[.,:]$/,''));const sp=24,ws=tx.map(x=>g.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(tx.length-1);const k=Math.min(1,900/tot)*(.92+.08*eo(0,.1,t-c[0][1]+.04));g.save();g.translate(W/2-20,t>kp&&t<son?1490:1180);g.scale(k,k);let x=-tot/2;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';tx.forEach((w,j)=>{const a=t>=c[j][1]-.03&&(j==tx.length-1||t<c[j+1][1]-.03);g.lineWidth=17;g.strokeStyle='rgba(2,8,14,.95)';g.strokeText(w,x,0);g.fillStyle=a?'#ffd23f':'#fff';g.fillText(w,x,0);x+=ws[j]+sp});g.restore()}
const XF=.16;
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(10,5,0,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
