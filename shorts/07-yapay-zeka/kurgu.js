import {telefon,parca,harita} from './soru.js';import {bakis,yuz,aday,dongu} from './dikkat.js';import {metinler,ayar,siir,hata,ses} from './egitim.js';
//---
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
