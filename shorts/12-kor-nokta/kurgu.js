import {studyo} from './s1.js';import {goz} from './s2.js';import {beyin} from './s3.js';import {agizAc} from './agiz.js';
const K={a:studyo,b:goz,c:beyin};
//---
const cek=(a,b,k,fn,hud=()=>{},sert=1,z=t=>t)=>{add(a,()=>get(k,K[k]).s,t=>get(k,K[k])[fn](z(t),u(a,b,t),agizAc(t),cam),hud);sh[sh.length-1].sert=sert};
const dev=(t,t0,ad,s=130,c=BY,y=280)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*900/g.measureText(ad).width),c,1,k)}};
const kucuk=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,o.x||W/2,o.y||280,{k,s:54,c:SR,...o})};
const TEST0=10.15,TEST1=at(3,'işte')-.12,BEG=at(5,'sana')-.1,YOR=at(7,'kaç')-.09,FIK=at(7,'sıradaki')-.06,ZIP=L[7].e-.06;
// 1) kanca
cek(0,1.95,'a','atla');
cek(1.95,3.5,'a','burun',t=>dev(t,at(0,'yok')-.05,'YOK ET BENİ!',140,KZ));
// 2) hazırlık
cek(3.5,4.55,'a','dik',t=>kucuk(t,at(1,'telefonu'),'1. TELEFON DİK'));
cek(4.55,5.66,'a','uzat',t=>kucuk(t,at(1,'kolunu')-.05,'2. KOLUNU UZAT'));
cek(5.66,7.5,'a','kapat',t=>{kucuk(t,at(1,'sol'),'SOL: KAPALI',{x:270,y:330,c:KZ});kucuk(t,at(1,'sağ')-.05,'SAĞ: AÇIK',{x:800,y:330,c:'#7be08a'})});
cek(7.5,TEST0,'a','bak',t=>dev(t,at(1,'soldaki')-.05,'ARTIYA BAK',135,SR));
// 3) test: cati.js çizer
cek(TEST0,TEST1,'a','bak');sh[sh.length-1].test=1;
// 4) açıklama
cek(TEST1,27.25,'b','bulundu',t=>dev(t,at(3,'kör')-.05,'KÖR NOKTA',165,SR));
cek(27.25,30.85,'b','kesit',t=>t>at(4,'görme')-.1&&kucuk(t,at(4,'görme')-.05,'GÖRME SİNİRİ'));
cek(30.85,33.05,'b','hucre',t=>dev(t,at(4,'hücre')-.05,'HÜCRE YOK!',150,KZ));
cek(33.05,36.02,'c','boya',t=>kucuk(t,at(5,'boşluğu')-.05,'BEYİN BOŞLUĞU BOYAR'));
cek(36.02,37.95,'c','sus');
cek(37.95,41.37,'c','iki',t=>kucuk(t,at(6,'biri')-.05,'BİRİ DİĞERİNİ KAPATIR'));
cek(41.37,43.28,'c','kandir',t=>{dev(t,at(7,'vücudun')-.05,'VÜCUDUN SENİ',120,BY,225);dev(t,at(7,'kandırıyor')-.05,'KANDIRIYOR!',140,SR,360)});
cek(43.28,YOR,'c','basa',t=>{dev(t,at(7,'başa')-.05,'BAŞA SAR!',165,BY);kucuk(t,at(7,'sar')+.15,'DAHA YAVAŞ YAKLAŞTIR',{y:410})},1,t=>t-.18);
// 5) yorum çağrısı: soru, sonraki video fikri, altta yazılan örnek yorum
const yaz=(t,t0,t1,m)=>{const k=pop(t,t0)*(1-u(t1-.12,t1,t));if(k<=.01)return;const n=Math.round(m.length*u(t0+.12,t0+.55,t)),w=720,h=132;g.save();g.translate(470,1385);g.scale(k,k);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';g.fillStyle='#ee6c4d';g.beginPath();g.arc(-w/2+66,0,44,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-w/2+66,-12,15,0,7);g.fill();g.beginPath();g.arc(-w/2+66,30,25,Math.PI,0);g.fill();f(800,46);g.fillStyle='#1b1f4b';g.textAlign='left';g.textBaseline='middle';const s=m.slice(0,n);g.fillText(s,-w/2+130,4);if(Math.floor(t*3)%2==0)g.fillRect(-w/2+136+g.measureText(s).width,-28,5,56);g.restore()};
cek(YOR,FIK,'a','burun',t=>{dev(t,at(7,'kaç')-.05,'KAÇ CM’DE',130,BY,225);dev(t,at(7,'kayboldum')-.05,'KAYBOLDUM?',140,SR,365);yaz(t,at(7,'kaç')+.1,FIK,'?? cm’de kayboldun!')},1,t=>t-YOR+2.48);
cek(FIK,DUR,'c','fikir',t=>{if(t<ZIP)t<at(7,'yorumlara')-.05?dev(t,at(7,'sıradaki'),'SIRADAKİ VİDEO?',130,SR):dev(t,at(7,'yorumlara')-.05,'YORUMLARA YAZ!',130,BY);yaz(t,at(7,'sıradaki')+.1,ZIP+.1,'Sıradaki konu: ...')},1,t=>t-ZIP+45.9);
const EV={atla:0,kon:.45,burun:1.95,dik:3.6,uzat:4.6,kapat:at(1,'kapat')-.05,bak:7.5,test0:TEST0,test1:TEST1,bulundu:TEST1,kesit:27.25,sinir:at(4,'görme'),hucre:30.85,boya:33.05,sus:36.02,iki:37.95,kandir:41.37,basa:43.28,yorum:YOR,fikir:FIK,zipla:ZIP,abone:8.75,begen:BEG+.95};
