// node kapak_uc.js : temiz kareler (kb.jpg baraj 65 sn, ky.jpg yz 3,3 sn, kv.jpg vantilatör 5,8 sn) -> üç kapak
const {chromium}=require('playwright'),fs=require('fs');const b64=f=>'data:'+(f.endsWith('otf')?'font/otf':'image/jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});const I={};for(const k of['kb','ky','kv'])I[k]=b64(k+'.jpg');
await p.setContent(`<style>@font-face{font-family:K;src:url(${b64('font.otf')})}body{margin:0}</style><canvas id=c width=1080 height=1920></canvas>`);
const r=await p.evaluate(async I=>{await document.fonts.load('60px K');const im={};for(const k in I){im[k]=new Image();im[k].src=I[k];await im[k].decode()}
const c=document.getElementById('c'),g=c.getContext('2d'),W=1080,H=1920;
const txt=(t,x,y,z,col)=>{g.save();g.translate(x,y);g.font=z+'px K';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=z*.18;g.shadowOffsetY=z*.05;g.lineWidth=z*.2;g.strokeStyle='#05080f';g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
const fit=(t,w)=>{g.font='100px K';return 100*w/g.measureText(t).width};
const pill=(t,y,z)=>{g.save();g.font=z+'px K';const w=g.measureText(t).width+z*1.2,h=z*1.75;g.translate(W/2,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=24;g.fillStyle='#e5322d';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.25);g.fill();g.shadowColor='transparent';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,z*.05);g.restore()};
const kar=(k,s,x,y,f,ust)=>{g.fillStyle='#05080f';g.fillRect(0,0,W,H);g.filter=f;if(y>0)g.drawImage(im[k],0,0,1080,14,0,0,W,y+4);g.drawImage(im[k],x,y,W*s,H*s);g.filter='none';const q=g.createLinearGradient(0,0,0,900);q.addColorStop(0,`rgba(5,10,26,${ust})`);q.addColorStop(.6,`rgba(5,10,26,${ust*.55})`);q.addColorStop(1,'rgba(5,10,26,0)');g.fillStyle=q;g.fillRect(0,0,W,900)};
const out=[];const al=()=>out.push(c.toDataURL('image/png'));
kar('kb',1.12,-60,330,'contrast(1.08) saturate(1.3) brightness(1.12)',.8);txt('İÇİ TAŞ',W/2,330,fit('İÇİ TAŞ',860),'#fff');txt('DOLU!',W/2,575,fit('DOLU!',720),'#ffd23f');pill('SU NEDEN AKIP GİTMİYOR?',1640,62);al();
kar('ky',1.2,-108,480,'contrast(1.05) saturate(1.2) brightness(1.15)',.8);txt('İÇERİDE',W/2,300,fit('İÇERİDE',860),'#fff');txt('NE OLUYOR?',W/2,490,fit('NE OLUYOR?',900),'#ffd23f');pill('YAPAY ZEKÂNIN İÇİ',1640,72);al();
kar('kv',1.1,-70,260,'contrast(1.08) saturate(1.35) brightness(1.1)',.75);txt('ODANI',W/2,320,fit('ODANI',760),'#fff');txt('SOĞUTMAZ!',W/2,545,fit('SOĞUTMAZ!',920),'#ffd23f');pill('HATTA AZICIK ISITIR',1640,70);al();
return out},I);['baraj','yz','van'].forEach((n,i)=>fs.writeFileSync('kapak_'+n+'.png',Buffer.from(r[i].split(',')[1],'base64')));await b.close()})();
