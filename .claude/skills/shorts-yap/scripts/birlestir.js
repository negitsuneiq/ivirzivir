// node birlestir.js KLASOR : cati.js + kurgu.js -> main.js (kurguyu değiştirince yine çalıştır)
const fs=require('fs'),d=process.argv[2],[im,...g]=fs.readFileSync(d+'/kurgu.js','utf8').split('//---\n');if(!g.length)throw new Error("kurgu.js içinde //--- satırı yok");
const c=fs.readFileSync(d+'/cati.js','utf8');fs.writeFileSync(d+'/main.js',"// ÜRETİLDİ (birlestir.js): elle değiştirme, kurgu.js'i değiştir\n"+c.replace('/*IMPORT*/',()=>im).replace('/*KURGU*/',()=>g.join('//---\n')));console.log('TAMAM',d+'/main.js');
