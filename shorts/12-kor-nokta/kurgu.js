import {studyo} from './s1.js';import {goz} from './s2.js';import {beyin} from './s3.js';import {agizAc} from './agiz.js';
const K={a:studyo,b:goz,c:beyin};
//---
const cek=(a,b,k,fn,hud=()=>{},sert=1)=>{add(a,()=>get(k,K[k]).s,t=>get(k,K[k])[fn](t,u(a,b,t),agizAc(t),cam),hud);sh[sh.length-1].sert=sert};
const dev=(t,t0,ad,s=130,c=BY,y=280)=>{const k=pop(t,t0);if(k){f(900,s);big(ad,W/2,y,Math.min(s,s*900/g.measureText(ad).width),c,1,k)}};
const kucuk=(t,t0,ad,o={})=>{const k=pop(t,t0);k&&pill(ad,o.x||W/2,o.y||280,{k,s:54,c:SR,...o})};
const TEST0=10.15,TEST1=at(3,'işte')-.12,BEG=at(5,'sana')-.1;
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
cek(41.37,43.1,'c','kandir',t=>{dev(t,at(7,'vücudun')-.05,'VÜCUDUN SENİ',120,BY,225);dev(t,at(7,'kandırıyor')-.05,'KANDIRIYOR!',140,SR,360)});
cek(43.1,DUR,'c','basa',t=>t<45.85&&dev(t,at(7,'başa')-.05,'BAŞA SAR!',165,BY));
const EV={atla:0,kon:.45,burun:1.95,dik:3.6,uzat:4.6,kapat:at(1,'kapat')-.05,bak:7.5,test0:TEST0,test1:TEST1,bulundu:TEST1,kesit:27.25,sinir:at(4,'görme'),hucre:30.85,boya:33.05,sus:36.02,iki:37.95,kandir:41.37,basa:43.1,zipla:45.9,abone:8.75,begen:BEG+.95};
