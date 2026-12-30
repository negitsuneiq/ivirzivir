const {chromium}=require('playwright'),fs=require('fs');const b64=f=>'data:'+(f.endsWith('otf')?'font/otf':'image/png')+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
const I={};for(const k of['kab0','dip0','leg0','leg1','a0'])I[k]=b64(k+'.png');
await p.setContent(`<style>@font-face{font-family:K;src:url(${b64('font.otf')})}body{margin:0}</style><canvas id=c width=1080 height=1920></canvas>`);
const r=await p.evaluate(async I=>{await document.fonts.load('60px K');const im={};for(const k in I){im[k]=new Image();im[k].src=I[k];await im[k].decode()}
const c=document.getElementById('c'),g=c.getContext('2d'),W=1080,H=1920;let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const txt=(t,x,y,z,col,rot=0,al='center')=>{g.save();g.translate(x,y);g.rotate(rot);g.font=z+'px K';g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=z*.18;g.shadowOffsetY=z*.05;g.lineWidth=z*.2;g.strokeStyle='#05080f';g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
const fit=(t,w)=>{g.font='100px K';return 100*w/g.measureText(t).width};
const glow=(x,y,r,a,b)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,a);q.addColorStop(.25,b);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
const pill=(t,x,y,z,bg,fc)=>{g.save();g.font=z+'px K';const w=g.measureText(t).width+z*1.2,h=z*1.75;g.translate(x,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=24;g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.25);g.fill();g.shadowColor='transparent';g.fillStyle=fc;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,z*.05);g.restore()};
const vg=k=>{const q=g.createRadialGradient(W/2,H*.5,H*.3,W/2,H*.5,H*.68);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(0,4,12,${k})`);g.fillStyle=q;g.fillRect(0,0,W,H)};
const out=[];
// 1 KABLO
g.filter='brightness(1.7) saturate(1.5)';g.drawImage(im.dip0,0,0,W,H);g.filter='none';g.fillStyle='#030b18';g.globalAlpha=0;g.fillRect(0,0,W,H);g.globalAlpha=1;
g.globalCompositeOperation='lighter';const X=540,Y=960+KY();function KY(){return 120}
glow(X,Y,900,'rgba(60,170,255,.55)','rgba(20,90,170,.32)');g.globalCompositeOperation='source-over';
g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=40;g.shadowOffsetY=30;g.drawImage(im.kab0,0,KY(),W,H);g.restore();
g.globalCompositeOperation='lighter';const TIP=window.TIP||[[455,1160],[625,1010]];
for(const [x,y] of TIP){glow(x,y,230,'rgba(190,235,255,.95)','rgba(60,170,255,.4)')}
const arc=(w,col,j)=>{const [[x0,y0],[x1,y1]]=TIP;g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.beginPath();g.moveTo(x0,y0);for(let i=1;i<9;i++){const u=i/9;g.lineTo(x0+(x1-x0)*u+(R()-.5)*j,y0+(y1-y0)*u+(R()-.5)*j)}g.lineTo(x1,y1);g.stroke()};
for(let k=0;k<3;k++){const s0=s;arc(26,'rgba(50,140,255,.25)',95);s=s0;arc(10,'rgba(120,205,255,.7)',95);s=s0;arc(4,'#fff',95)}
glow(X,Y,330,'rgba(255,255,255,.5)','rgba(120,200,255,.25)');
for(let i=0;i<70;i++){const a=R()*6.28,d=60+Math.pow(R(),1.6)*430,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d,l=10+R()*40;g.strokeStyle=i%3?'rgba(140,220,255,.9)':'rgba(255,205,120,.95)';g.lineWidth=2+R()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
g.globalCompositeOperation='source-over';vg(.75);
txt('İNTERNET KABLOSU',W/2,330,fit('İNTERNET KABLOSU',900),'#fff');txt('KOPTU!',W/2,515,fit('KOPTU!',900),'#ffd23f');pill('4 KM DERİNDE',W/2,1500,76,'#e5322d','#fff');
out.push(c.toDataURL('image/png'));
// 2 BACAK
g.filter='contrast(1.06) saturate(1.12)';g.drawImage(im.leg0,0,0,W,H);{const q=document.createElement('canvas');q.width=W;q.height=H;const h=q.getContext('2d');h.filter='blur(26px)';h.drawImage(im.leg0,-60,-60,W+120,H+120);h.filter='none';h.globalCompositeOperation='destination-in';const z=h.createLinearGradient(0,560,0,760);z.addColorStop(0,'#000');z.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=z;h.fillRect(0,0,W,H);g.drawImage(q,0,0)}
g.filter='none';
// titreşim izleri
g.save();g.beginPath();g.rect(500,500,340,1360);g.clip();g.globalAlpha=.3;g.drawImage(im.leg1,16,0,W,H);g.restore();
const ust=g.createLinearGradient(0,0,0,900);ust.addColorStop(0,'rgba(8,20,12,.92)');ust.addColorStop(.62,'rgba(8,20,12,.6)');ust.addColorStop(1,'rgba(8,20,12,0)');g.fillStyle=ust;g.fillRect(0,0,W,900);
g.lineCap='round';for(const [x,d] of[[500,-1],[800,1]])for(let i=0;i<3;i++){const y0=1360,rr=60+i*42;for(const[w,cl]of[[24,'#05080f'],[13,'#ffd23f']]){g.strokeStyle=cl;g.lineWidth=w;g.beginPath();g.arc(x,y0+60,rr,d>0?-.6:Math.PI-.6,d>0?.6:Math.PI+.6);g.stroke()}}
// büyüteç: damar
const cx=300,cy=1010,r=265;g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=50;g.fillStyle='#fff';g.beginPath();g.moveTo(cx+r*.75,cy-r*.75);g.lineTo(655,1010);g.lineTo(cx+r*.75,cy+r*.75);g.fill();g.beginPath();g.arc(cx,cy,r+16,0,7);g.fill();g.restore();
g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();g.filter='contrast(1.1) saturate(1.15) brightness(1.1)';g.drawImage(im.a0,cx-r*1.15,cy-r*2.05,r*2.3,r*2.3*16/9);g.restore();
g.fillStyle='#fff';g.strokeStyle='#e5322d';g.lineWidth=9;g.beginPath();g.arc(655,1010,17,0,7);g.fill();g.stroke();
vg(.45);
{const z=fit('SALLAMA!',930);g.font=z+'px K';const w1=g.measureText('SALLA').width,w2=g.measureText('MA').width,w3=g.measureText('!').width,x=(W-w1-w2-w3)/2,y=430;txt('SALLA',x,y,z,'#ffd23f',0,'left');txt('MA',x+w1,y,z,'#b9c2c9',0,'left');txt('!',x+w1+w2,y,z,'#ffd23f',0,'left');for(const[w,cl]of[[46,'#05080f'],[28,'#ff3b30']]){g.strokeStyle=cl;g.lineWidth=w;g.beginPath();g.moveTo(x+w1-8,y+62);g.lineTo(x+w1+w2+4,y-66);g.stroke()}}
txt('BACAĞINI',W/2,265,fit('BACAĞINI',620),'#fff');pill('KAN AKIŞI 6 KAT!',W/2,600,70,'#e5322d','#fff');
out.push(c.toDataURL('image/png'));return out},I);
['kapak_kablo','kapak_bacak'].forEach((n,i)=>fs.writeFileSync(n+'.png',Buffer.from(r[i].split(',')[1],'base64')));await b.close()})();
