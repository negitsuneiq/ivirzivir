import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {sahne} from './insan.js';import {atar,hucre,kesit,pompa,kapak} from './damar.js';
const q=new URLSearchParams(location.search),SC=+(q.get('sc')||1),W=1080,H=1920;
const T=await (await fetch('timing.json')).json(),L=T.L,DUR=T.dur;
const re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*SC,H*SC,false);re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.toneMapping=THREE.ACESFilmicToneMapping;re.toneMappingExposure=1.12;
const pm=new THREE.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(46,W/H,.05,2000);const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const g=cv.getContext('2d');
await Promise.all([document.fonts.load('800 60px Inter'),document.fonts.load('900 60px Inter')]);
const _={};const get=(k,f)=>_[k]||(_[k]=f(env));const IN=()=>get('i',sahne),AT=()=>get('a',atar),HU=()=>get('h',hucre),KE=()=>get('k',kesit),PO=()=>get('p',pompa),KA=()=>get('v',kapak);
const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};
const sh=[];const add=(t0,sc,up,hud=()=>{})=>sh.push({t0,sc,up,hud});const E=i=>i+1<L.length?L[i+1].s:DUR;const u=(a,b,t)=>clamp((t-a)/(b-a));
const say=(t,a,b,n)=>Math.round(n*eo(a,b,t));
const etiket=(t,t0,ad,p,dx,dy,o={})=>{const k=pop(t,t0);if(!k)return;const q=pr(p);const x=clamp(q[0]+dx,170,W-170),y=clamp(q[1]+dy,250,1080);lead(x,y,q[0],q[1],o.c||'#ffd23f',k);pill(ad,x,y,{k,s:46,c:'#ffd23f',...o})};
const YS='#7dff9a',KZ='#ff6a5a',SR='#ffd23f';
const ins=(t0,f,hud)=>add(t0,()=>IN().s,t=>f(t),hud);
// 0 kanca
ins(0,t=>IN().kanca(t,u(0,E(0),t),cam),t=>{const k=pop(t,.1),k2=pop(t,at(0,'deneyi'));if(k2){big('BU DENEYİ',W/2,310,125,SR,1,k2);big('ANLAT',W/2,440,125,SR,1,k2)}else k&&big('“SALLAMA ŞUNU!”',W/2,340,94,'#fff',1,k)});
// 1 deney
const sy=at(1,'üç');ins(L[1].s,t=>IN().deney(t,ss(L[1].s-.1,at(1,'genç')+.35,t),ss(0,1,u(sy,E(1)+.1,t)),u(L[1].s,E(1),t),cam),t=>{const k=pop(t,L[1].s+.1),k2=pop(t,sy);k2?big('3 SAAT',W/2,175,140,SR,1,k2):k&&big(say(t,L[1].s-.1,at(1,'genç')+.35,11)+' KİŞİ',W/2,175,140,'#fff',1,k)});
// 2 iki bacak
const sl=at(2,'öbür')+.15,bi=at(2,'dakikada')-.3;ins(L[2].s,t=>IN().ikiBacak(t,ss(L[2].s+.1,L[2].s+.7,t),ss(sl,sl+.35,t),u(L[2].s,E(2),t),cam),t=>{const k=pop(t,at(2,'sabit')-.1),k2=pop(t,sl+.1),q=pop(t,bi),n=IN().nokta;if(q)pill('5 DAKİKADA BİR, 1 DAKİKA',W/2,300,{k:q,s:52,c:SR});if(k)etk('SABİT','duran',k,KZ,n);if(k2)etk('SALLANAN','sallanan',k2,YS,n)});
function etk(ad,p,k,c,n){const q=pr(n(p));pill(ad,clamp(q[0],210,W-210),clamp(q[1]-230,410,900),{k,s:44,c})}
// 3 duran: diz arkası + damar içi
const ic=at(3,'atardamarda')+.25;ins(L[3].s,t=>IN().dizArkasi(t,ss(L[3].s+.2,ic-.1,t),u(L[3].s,ic,t),cam),t=>{const k=pop(t,at(3,'diz'));k&&pill('DİZ ARKASINDAKİ ATARDAMAR',W/2,300,{k,s:46,c:KZ})});
const y3=t=>{const x=clamp((t-ic)/(E(3)-ic)),D=E(3)-ic;return D*(.12*x-.045*x*x)};// yavaşlayan akış
add(ic,()=>AT().s,t=>AT().upd(t,y3(t),.28*(1-ss(ic,E(3)-.2,t)),u(ic,E(3),t),cam),t=>{const k=pop(t,at(3,'akışı'));if(k){pill('DURAN BACAK',W/2,270,{k,s:46,c:KZ});big('YAVAŞLADI',W/2,400,130,KZ,1,k)}});
// 4 hızlı
const hz=at(4,'akış'),al=at(4,'altı')-.1;const y4=t=>{const d=Math.max(0,t-L[4].s),h=Math.max(0,t-hz+.2);return y3(E(3))+d*.04+.3*(h<.6?h*h/1.2:h-.3)};
add(L[4].s,()=>AT().s,t=>AT().upd(t,y4(t),ss(hz-.2,al+.3,t),u(L[4].s,E(4),t),cam),t=>{const k=pop(t,L[4].s+.1),k2=pop(t,al);k&&pill('SALLANAN BACAK',W/2,270,{k,s:46,c:YS});k2&&big('6 KAT!',W/2,420,210,YS,1,k2)});
// 5-6 hücreler
const hi=at(5,'hisseden')-.2,gv=at(6,'gevşe')-.15,ge=at(6,'genişliyor')-.3;add(L[5].s,()=>HU().s,t=>HU().upd(t,(t-L[5].s)*.24,ss(hi,hi+.9,t),ss(gv,ge+.8,t),u(L[5].s,E(6),t),cam),t=>{const k=pop(t,L[5].s+.1),k1=pop(t,at(5,'hücrelerle')-.4),k2=pop(t,gv),k3=pop(t,ge);if(k3)big('GENİŞLER',W/2,330,140,YS,1,k3);else if(k2)big('“GEVŞE!”',W/2,330,160,SR,1,k2);else if(k1)pill('AKIŞI HİSSEDEN HÜCRELER',W/2,310,{k:k1,s:48,c:SR});else k&&t<at(5,'damarının')&&big('NEDEN?',W/2,330,160,'#fff',1,k)});
// 7 kesit
const c1=at(7,'eskisi')-.3,c2=at(7,'daha')-.3;add(L[7].s,()=>KE().s,t=>KE().upd(t,(t-L[7].s)*.045,(t-L[7].s)*.3,Math.max(.35*ss(c1,c1+.8,t),ss(c2,c2+.9,t)),u(L[7].s,E(7),t),cam),t=>{const n=KE().nokta,k=pop(t,at(7,'duran')),k2=pop(t,at(7,'sallanan'));const y=310,xa=clamp(pr(n('sol'))[0],230,420),xb=clamp(pr(n('sag'))[0],660,W-240);if(k){pill('DURAN',xa,y,{k,s:46,c:KZ});t>c1&&pill('AZ GENİŞLEDİ',xa,y+95,{k:pop(t,c1)||.01,s:36,c:KZ})}if(k2){pill('SALLANAN',xb,y,{k:k2,s:46,c:YS});t>c2&&pill('DAHA ÇOK',xb,y+95,{k:pop(t,c2)||.01,s:36,c:YS})}});
// 8 pompa
const ks=at(8,'kasıldığında')-.35;add(L[8].s,()=>PO().s,t=>{const x=t-ks;const q=Math.max(0,x)/1.15,s=Math.pow(Math.sin(Math.PI*(q%1)),2);PO().upd(t,s,u(L[8].s,E(8),t),cam,(t-L[8].s)*.12+.3*(Math.floor(q)+ss(0,.55,q%1)))},t=>{const k=pop(t,at(8,'baldır')),k2=pop(t,at(8,'yukarıya'));k2?big('KALBE DOĞRU ↑',W/2,320,112,SR,1,k2):k&&pill('BALDIR KASI',W/2,310,{k,s:58,c:SR})});
// 9 kapak
const kp=at(9,'geri')-.25;add(L[9].s,()=>KA().s,t=>KA().upd(t,t<kp?.48*u(L[9].s-.1,kp,t):.48+.5*u(kp,E(9)-.1,t),u(L[9].s,E(9),t),cam),t=>{const k=pop(t,at(9,'küçük')),k2=pop(t,kp+.3);k2?big('GERİ DÜŞEMEZ',W/2,320,116,SR,1,k2):k&&pill('TEK YÖNLÜ KAPAKLAR',W/2,310,{k,s:52,c:SR})});
// 10 yürü
const kk=at(10,'fırsat')-.1;ins(L[10].s,t=>IN().kalk(t,u(kk,E(10)+.3,t),u(L[10].s,E(10),t),cam),t=>{const k=pop(t,at(10,'yürümenin')),k2=pop(t,at(10,'kalk')-.2);k2?big('KALK, DOLAŞ',W/2,190,126,YS,1,k2):k&&pill('YÜRÜMENİN YERİNİ TUTMAZ',W/2,200,{k,s:50,c:KZ})});
// 11 son
const son=L[11].s;ins(son,t=>IN().son(t,u(son,DUR,t),cam),t=>{const k=pop(t,at(11,'bırak'));if(k){big('BIRAK',W/2,320,130,'#fff',1,k);big('SALLANSIN',W/2,460,150,SR,1,k)}const q=pop(t,L[11].e+.1);q&&pill('KAYNAK: MORISHIMA VE ARK., 2016',W/2,600,{k:q,s:34,c:'#cfd6dc'})});
function okcu(a,b){const n=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.strokeStyle=g.fillStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();for(const [p,d] of[[a,Math.PI],[b,0]]){g.save();g.translate(...p);g.rotate(n+d);g.beginPath();g.moveTo(8,0);g.lineTo(-26,-19);g.lineTo(-26,19);g.fill();g.restore()}g.restore()}
const EV={deney:L[1].s,iki:L[2].s,salla:sl,duran:L[3].s,hizli:L[4].s,hucre:L[5].s,gevse:gv,kesit:L[7].s,pompa:L[8].s,kapak:L[9].s,ama:L[10].s,kalk:kk,son};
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
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(8,6,4,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);c.hud(t);caption(t);
 g.save();g.globalAlpha=.0;g.restore();return cv.toDataURL(fmt,.94)};
window.ready=true;
