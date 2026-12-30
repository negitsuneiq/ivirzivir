import time,torch,torchaudio as ta,re,json,difflib,os,sys
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
W=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
m=ChatterboxMultilingualTTS.from_pretrained(device="cpu"); sr=m.sr
norm=lambda s:re.sub(r'[^a-zçğıöşü0-9 ]','',s.replace('İ','i').replace('I','ı').lower()).replace('200','iki yüz').replace('1939','bin dokuz yüz otuz dokuz').replace('500','beş yüz').replace('96','doksan altı').replace('4','dört')
L=[l.strip() for l in open('metin.txt') if l.strip()]
only=[int(x) for x in sys.argv[1:]] or range(len(L))
meta=json.load(open('ses/meta.json')) if os.path.exists('ses/meta.json') else {}
for i in only:
    best=None
    for seed in ((7,21,99) if len(sys.argv)==1 else (5,42,77,123,8)):
        torch.manual_seed(seed); w=m.generate(L[i],language_id="tr",exaggeration=0.5,cfg_weight=0.5)
        x=ta.functional.resample(w,sr,16000)[0].numpy()
        seg,_=W.transcribe(x,language="tr",word_timestamps=True,beam_size=5)
        ws=[(z.word.strip(),z.start,z.end) for s in seg for z in s.words]
        if not ws: continue
        r=difflib.SequenceMatcher(None,norm(L[i]).replace(' ',''),norm(' '.join(a[0] for a in ws)).replace(' ','')).ratio()
        if best is None or r>best[0]: best=(r,seed,w,ws)
        if r>.975: break
    r,seed,w,ws=best; ta.save(f'ses/r{i:02d}.wav',w,sr); meta[str(i)]=dict(r=r,seed=seed,words=ws,dur=w.shape[1]/sr)
    json.dump(meta,open('ses/meta.json','w'),ensure_ascii=False); print(i,round(r,3),seed,round(w.shape[1]/sr,2),' '.join(a[0] for a in ws),flush=True)
