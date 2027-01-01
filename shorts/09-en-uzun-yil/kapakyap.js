// node kapakyap.js : t/000.jpg (TEMIZ=1 node render.js test SANIYE 1) -> kapak.jpg
const {chromium}=require('playwright'),fs=require('fs'),b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(`<style>@font-face{font-family:K;src:url(${b64('font.otf','font/otf')})}</style><canvas id=c width=1080 height=1920></canvas>`);
const r=await p.evaluate(async src=>{await document.fonts.load('60px K');const im=new Image();im.src=src;await im.decode();const g=document.getElementById('c').getContext('2d'),W=1080,H=1920,D=400;
g.filter='saturate(1.15) contrast(1.05)';g.save();g.translate(0,D);g.scale(1,-1);g.drawImage(im,0,0,1080,D,0,0,1080,D);g.restore();g.drawImage(im,0,0,1080,H-D,0,D,1080,H-D);g.filter='none';
const q=g.createLinearGradient(0,0,0,1000);q.addColorStop(0,'rgba(60,8,16,.96)');q.addColorStop(.62,'rgba(60,8,16,.8)');q.addColorStop(1,'rgba(60,8,16,0)');g.fillStyle=q;g.fillRect(0,0,W,1000);
const txt=(t,y,w,m,c)=>{g.font='100px K';const s=Math.min(m,100*w/g.measureText(t).width);g.save();g.translate(W/2,y);g.font=s+'px K';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=s*.15;g.shadowOffsetY=s*.05;g.lineWidth=s*.17;g.strokeStyle='#14060a';g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=c;g.fillText(t,0,0);g.restore()};
txt('BU YIL',290,900,125,'#fff');txt('445 GÜN',500,960,400,'#ffd23f');
g.font='92px K';const t='SEZAR ÇILDIRDI!',w=g.measureText(t).width+110;g.translate(W/2,1560);g.rotate(-.035);g.fillStyle='#e5322d';g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-w/2,-85,w,170,38);g.fill();g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,5);
return document.getElementById('c').toDataURL('image/jpeg',.93)},b64('t/000.jpg','image/jpeg'));fs.writeFileSync('kapak.jpg',Buffer.from(r.split(',')[1],'base64'));await b.close()})();
