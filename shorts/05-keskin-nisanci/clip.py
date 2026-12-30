# ham kayıtları kırp, nefesleri at, birleştir → ses/voice.wav + clip.json
import json,torch,torchaudio as ta,sys
M=json.load(open('ses/meta.json')); T0=.12; tempo=float(sys.argv[1]) if len(sys.argv)>1 else 1.05
import subprocess,os; out=[];cl={};t=T0;n=len(M);SR=48000;parts=[]
for i in range(n):
    w,sr=ta.load(f'ses/r{i:02d}.wav'); w=w[0]; h=int(sr*.02); W=M[str(i)]['words']
    db=[20*torch.log10(w[j:j+h].pow(2).mean().sqrt()+1e-6).item() for j in range(0,len(w),h)]; pk=sorted(db)[int(len(db)*.95)]
    a0=int(max(0,W[0][1]-.18)/.02); a=next((j for j in range(a0,len(db)) if db[j]>pk-24),a0); a=max(0,a-2)
    le=W[-1][2]; j=min(len(db)-1,int(max(W[-1][1]+.12,le-.3)/.02)); lim=min(len(db)-1,int((le+.35)/.02)); e=j
    q=0
    for k in range(j,lim):
        if db[k]>pk-27: e=k;q=0
        else:
            q+=1
            if q>=4: break
    e=min(len(db),e+4); p=w[a*h:e*h].clone(); f=int(sr*.05); p[-f:]*=torch.linspace(1,0,f); f=int(sr*.01); p[:f]*=torch.linspace(0,1,f)
    ta.save('ses/_.wav',p[None],sr); subprocess.run(['ffmpeg','-v','error','-y','-i','ses/_.wav','-af',f'atempo={tempo},loudnorm=I=-17:TP=-2:LRA=7','-ar',str(SR),'-ac','1',f'ses/c{i:02d}.wav'],check=True)
    c,_=ta.load(f'ses/c{i:02d}.wav'); c=c[0]; parts.append((t,c)); cl[str(i)]=dict(t=round(t,3),a=a*.02,len=len(c)/SR,tempo=tempo); print(i,round(a*.02,2),round(e*.02,2),'/',round(len(w)/sr,2),'whisper son',round(le,2),'->',round(len(c)/SR,2)); t+=len(c)/SR+(.24 if i not in(2,10,12,13) else .38)
v=torch.zeros(int((t+1.2)*SR))
for s,c in parts: k=int(s*SR); v[k:k+len(c)]+=c
ta.save('ses/voice.wav',v[None],SR); json.dump(cl,open('ses/clip.json','w')); print('toplam',t)
