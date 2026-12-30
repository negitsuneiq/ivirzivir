const {chromium}=require('playwright'),fs=require('fs');const b64=f=>'data:'+(f.endsWith('otf')?'font/otf':'image/png')+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
const I={};for(const k of['nn0','nd0'])I[k]=b64(k+'.png');
await p.setContent(`<style>@font-face{font-family:K;src:url(${b64('font.otf')})}body{margin:0}</style><canvas id=c width=1080 height=1920></canvas>`);
const r=await p.evaluate(async I=>{await document.fonts.load('60px K');const im={};for(const k in I){im[k]=new Image();im[k].src=I[k];await im[k].decode()}
const c=document.getElementById('c'),g=c.getContext('2d'),W=1080,H=1920;let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const txt=(t,x,y,z,col,rot=0,al='center')=>{g.save();g.translate(x,y);g.rotate(rot);g.font=z+'px K';g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=z*.18;g.shadowOffsetY=z*.05;g.lineWidth=z*.2;g.strokeStyle='#05080f';g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
const fit=(t,w)=>{g.font='100px K';return 100*w/g.measureText(t).width};
const glow=(x,y,r,a,b)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,a);q.addColorStop(.25,b);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
const pill=(t,x,y,z,bg,fc)=>{g.save();g.font=z+'px K';const w=g.measureText(t).width+z*1.2,h=z*1.75;g.translate(x,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=24;g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.25);g.fill();g.shadowColor='transparent';g.fillStyle=fc;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,z*.05);g.restore()};
const vg=k=>{const q=g.createRadialGradient(W/2,H*.5,H*.3,W/2,H*.5,H*.68);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(0,4,12,${k})`);g.fillStyle=q;g.fillRect(0,0,W,H)};
const out=[];
// 3 NISANCI
g.filter='contrast(1.08) saturate(1.15) brightness(1.12)';g.drawImage(im.nn0,0,0,W,H);g.save();g.filter='blur(16px)';g.fillStyle='rgba(12,10,28,.8)';g.beginPath();g.ellipse(662,1075,58,165,.05,0,7);g.fill();g.restore();g.filter='none';
{const q=g.createLinearGradient(0,0,0,820);q.addColorStop(0,'rgba(10,12,40,.88)');q.addColorStop(.6,'rgba(10,12,40,.5)');q.addColorStop(1,'rgba(10,12,40,0)');g.fillStyle=q;g.fillRect(0,0,W,820)}
vg(.4);
const cx=315,cy=1290,r=268;g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=50;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,r+16,0,7);g.fill();g.restore();
g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();g.filter='contrast(1.1) brightness(1.2)';g.drawImage(im.nd0,120,130,850,850,cx-r,cy-r,2*r,2*r);g.filter='none';g.restore();
g.strokeStyle='#ff3b30';g.lineWidth=30;g.beginPath();g.arc(cx,cy,r+4,0,7);g.stroke();g.lineCap='butt';for(const[w,cl]of[[52,'#05080f'],[34,'#ff3b30']])for(const d of[1]){g.strokeStyle=cl;g.lineWidth=w;g.beginPath();g.moveTo(cx-r*.7,cy-d*r*.7);g.lineTo(cx+r*.7,cy+d*r*.7);g.stroke()}
txt('DÜRBÜN',W/2,330,fit('DÜRBÜN',900),'#fff');txt('YOK!',W/2,560,fit('YOK!',640),'#ffd23f');pill('EN ÜNLÜ KESKİN NİŞANCI',W/2,1640,66,'#e5322d','#fff');
out.push(c.toDataURL('image/png'));return out},I);
['kapak_nisanci'].forEach((n,i)=>fs.writeFileSync(n+'.png',Buffer.from(r[i].split(',')[1],'base64')));await b.close()})();
