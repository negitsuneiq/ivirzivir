import {vadi} from './vadi.js';import {tas,cokme,silindir,serit,kuvvet} from './kesit.js';import {turbe} from './turbe.js';
//---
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
