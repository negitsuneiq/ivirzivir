// ortak çatı: birlestir.js, aşağıdaki iki yer tutucunun yerine kurgu.js'i koyup main.js üretir
import {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
/*IMPORT*/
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
/*KURGU*/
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
// TEST EKRANI: düz zemin, artı (130,700), Kürdan (900,700) en fazla 140x140. Her kare aynıdır; yazı, kamera, gölge yok.
const kim=new Image();kim.src='kurdan_test.png';await kim.decode();
function test(){g.globalAlpha=1;g.fillStyle='#f3f1ec';g.fillRect(0,0,W,H);g.fillStyle='#000';g.fillRect(130-45,700-9,90,18);g.fillRect(130-9,700-45,18,90);const o=136/Math.max(kim.width,kim.height),w=kim.width*o,h=kim.height*o;g.imageSmoothingQuality='high';g.drawImage(kim,900-w/2,700-h/2,w,h)}
const vg=(()=>{const r=g.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.5,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(4,7,16,.42)');return r})();
window.DUR=DUR;window.SHOTS=sh.map(x=>x.t0);window.EV={...EV,L:L.map(l=>l.s),E:L.map(l=>l.e)};
window.PRE=1;window.frame=(t,fmt='image/jpeg')=>{let i=0;while(i+1<sh.length&&t>=sh[i+1].t0)i++;const c=sh[i];
 if(c.test){test();return cv.toDataURL(fmt,.97)}
 const draw=(o,k,a)=>{o.up(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();re.render(o.sc(),cam);g.globalAlpha=a;const w=W*k,h=H*k;g.imageSmoothingQuality='high';g.drawImage(re.domElement,(W-w)/2,(H-h)/2,w,h);g.globalAlpha=1};
 const x=c.sert?9:(t-c.t0)/XF;if(i>0&&x<1){draw(sh[i-1],1+.12*x,1);draw(c,1.12-.12*eo(0,1,x),clamp(x*1.15))}else draw(c,1,1);
 g.fillStyle=vg;g.fillRect(0,0,W,H);if(!q.has('temiz')){c.hud(t);if(t<TEST0||t>=at(3,'işte')-.04)caption(t);if(t<10)begen(g,t);begen(g,t,{abone:false,t0:BEG})}
 return cv.toDataURL(fmt,.94)};
window.ready=true;
