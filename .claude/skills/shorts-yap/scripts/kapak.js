// node kapak.js TEMIZ_KARE.jpg FONT.otf CIKIS.jpg "BEYAZ SATIR" "SARI SATIR" "KIRMIZI ŞERİT" [yakınlık=1.12] [x] [y=330]
// Temiz kare: TEMIZ=1 node render.js test SANIYE 1 -> t/000.jpg
const {chromium}=require('playwright'),fs=require('fs');const [,,kare,font,out,A,B,P,z=1.12,x,y=330]=process.argv;const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(`<style>@font-face{font-family:K;src:url(${b64(font,'font/otf')})}</style><canvas id=c width=1080 height=1920></canvas>`);
const r=await p.evaluate(async([src,A,B,P,z,x,y])=>{await document.fonts.load('60px K');const im=new Image();im.src=src;await im.decode();const g=document.getElementById('c').getContext('2d'),W=1080,H=1920;
const fit=(t,w,m)=>{g.font='100px K';return Math.min(m,100*w/g.measureText(t).width)};
const txt=(t,y,s,c)=>{g.save();g.translate(W/2,y);g.font=s+'px K';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=s*.18;g.shadowOffsetY=s*.05;g.lineWidth=s*.2;g.strokeStyle='#05080f';g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=c;g.fillText(t,0,0);g.restore()};
g.fillStyle='#05080f';g.fillRect(0,0,W,H);g.filter='contrast(1.08) saturate(1.3) brightness(1.12)';if(y>0)g.drawImage(im,0,0,im.width,14,0,0,W,y+4);g.drawImage(im,x,y,W*z,H*z);g.filter='none';
const q=g.createLinearGradient(0,0,0,900);q.addColorStop(0,'rgba(5,10,26,.8)');q.addColorStop(.6,'rgba(5,10,26,.44)');q.addColorStop(1,'rgba(5,10,26,0)');g.fillStyle=q;g.fillRect(0,0,W,900);
const a=fit(A,900,240),c=fit(B,900,240);txt(A,330,a,'#fff');txt(B,330+(a+c)*.56,c,'#ffd23f');
if(P){const s=fit(P,860,72);g.font=s+'px K';const w=g.measureText(P).width+s*1.2,h=s*1.75;g.translate(W/2,1640);g.fillStyle='#e5322d';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.25);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(P,0,s*.05)}
return document.getElementById('c').toDataURL('image/jpeg',.93)},[b64(kare,'image/jpeg'),A,B,P,+z,x===undefined?-(z-1)*540:+x,+y]);fs.writeFileSync(out,Buffer.from(r.split(',')[1],'base64'));await b.close();console.log('TAMAM',out)})();
