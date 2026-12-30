// İşaretin görünümünü değiştirince çalıştır: node uret.js <Inter 800 font dosyası> -> ../begeni.mov (1080x1920, saydam)
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'begen-')),b=await chromium.launch(),p=await b.newPage();
const kod=fs.readFileSync(path.join(__dirname,'begen.js'),'utf8').replace('export function','function');
await p.setContent(`<style>@font-face{font-family:Inter;font-weight:800;src:url(data:font/otf;base64,${fs.readFileSync(process.argv[2]).toString('base64')})}</style><canvas id=c width=1080 height=1920></canvas><script>${kod};window.kare=async i=>{await document.fonts.load('800 54px Inter');const c=document.getElementById('c'),g=c.getContext('2d');g.clearRect(0,0,1080,1920);begen(g,i/30,{t0:0});return c.toDataURL('image/png')}</script>`);
for(let i=0;i<=108;i++)fs.writeFileSync(`${d}/${String(i).padStart(3,'0')}.png`,Buffer.from((await p.evaluate(i=>kare(i),i)).split(',')[1],'base64'));
await b.close();execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',`${d}/%03d.png`,'-c:v','png','-pix_fmt','rgba',path.join(__dirname,'..','begeni.mov')]);fs.rmSync(d,{recursive:true})})();
