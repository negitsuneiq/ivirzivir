# python hiza.py KLASOR  : ses/el.mp3 (tek parça anlatım) -> ses/voice.wav + timing.json (kelime zamanları, faster-whisper ile)
import sys,os,re,json,difflib,subprocess
os.chdir(sys.argv[1]);O=.12
subprocess.run(['ffmpeg','-v','error','-y','-i','ses/el.mp3','-af',f'adelay={int(O*1000)}:all=1,loudnorm=I=-17:TP=-2:LRA=9','-ar','48000','-ac','1','ses/voice.wav'],check=True)
from faster_whisper import WhisperModel
import numpy as np
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ses/voice.wav','-ar','16000','-ac','1','-f','f32le','-'],check=True,capture_output=True).stdout,np.float32)
seg,_=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=2).transcribe(x,language='tr',word_timestamps=True,beam_size=5)
W=[(w.word.strip(),w.start,w.end) for s in seg for w in s.words]
n=lambda s:re.sub(r'[^a-zçğıöşü0-9]','',s.replace('İ','i').replace('I','ı').replace('â','a').lower())
L=[l.split() for l in open('metin.txt').read().splitlines() if l.strip()];F=[w for l in L for w in l];a=''.join(map(n,F));b='';tm=[]
for w,s,e in W:
    k=n(w);b+=k;tm+=[(s+(e-s)*j/max(1,len(k)),s+(e-s)*(j+1)/max(1,len(k))) for j in range(len(k))]
mp={}
for x,y,z in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks():
    for q in range(z): mp[x+q]=tm[y+q]
p=0;S=[];Z=[]
for w in F:
    k=len(n(w));h=[j for j in range(p,p+k) if j in mp];S.append(mp[h[0]][0] if h and h[0]-p<=1 else None);Z.append(mp[h[-1]][1] if h else None);p+=k
i=0
while i<len(S):
    if S[i] is None:
        j=i
        while j<len(S) and S[j] is None: j+=1
        l=S[i-1] if i else 0;r=S[j] if j<len(S) else (W[-1][2]);
        for q in range(i,j): S[q]=l+(r-l)*(q-i+1)/(j-i+1);Z[q]=None
        print('tahmini:',F[i:j]);i=j
    else: i+=1
for i in range(1,len(S)): S[i]=max(S[i],S[i-1]+.05)
out=[];i=0
for l in L:
    s=S[i:i+len(l)];e=Z[i+len(l)-1] or s[-1]+.4
    if i+len(l)<len(S): e=min(e,S[i+len(l)]-.02)
    out.append(dict(s=round(s[0],3),e=round(e,3),w=[[w,round(s[j],3),round(s[j+1] if j+1<len(l) else e,3)] for j,w in enumerate(l)]));i+=len(l)
json.dump(dict(L=out,dur=round(out[-1]['e']+(1.9),2)),open('timing.json','w'),ensure_ascii=False)
print('oran',round(difflib.SequenceMatcher(None,a,b,autojunk=False).ratio(),3),'sure',out[-1]['e'],[o['s'] for o in out]);print(' '.join(w for w,_,_ in W))
