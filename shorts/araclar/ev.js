// node ev.js KLASOR -> KLASOR/ev.json (sahneleri yüklemeden, timing.json + kurgu.js'ten)
const fs=require('fs'),d=process.argv[2],T=JSON.parse(fs.readFileSync(d+'/timing.json')),L=T.L,DUR=T.dur;let g=fs.readFileSync(d+'/kurgu.js','utf8').split('//---\n')[1];
const pre="const at=(i,w,n=0)=>{const x=L[i].w.filter(a=>a[0].toLocaleLowerCase('tr').startsWith(w))[n];if(!x)throw new Error('kelime yok '+i+' '+w);return x[1]};const sh=[],add=(t0)=>sh.push({t0}),E=i=>i+1<L.length?L[i+1].s:DUR,get=()=>({}),SR='',KZ='',BZ='',BY='';";
const r=new Function('L','DUR',pre+g+';return {...EV,L:L.map(l=>l.s),E:L.map(l=>l.e),SHOTS:sh.map(x=>x.t0)}')(L,DUR);fs.writeFileSync(d+'/ev.json',JSON.stringify(r));console.log(d,DUR,JSON.stringify(r));
