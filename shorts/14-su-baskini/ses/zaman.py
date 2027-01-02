# ham.mp3 (ElevenLabs, tek parça) + ölçülmüş sessizliklere eklenen boşluklar -> el.mp3, voice.wav, ../timing.json. Kelime anları ElevenLabs'in verdiği zamanlar.
import json,subprocess,numpy as np
S=48000;O=.06
BOS=[(16.34,.3),(20.95,.9),(32.66,.2),(39.1,1.4),(41.28,.5)]  # (ham dosyada yer, eklenen sessizlik): kürek, kapı çekişi, PAT
Z="""0.08 0.32 0.4 0.48 0.64 1.16 1.44 1.84 1.92 2.32 2.4 2.84
3.05 3.2 3.28 3.84 4 4.52 4.64 4.88 4.96 5.2 5.28 5.8 6.08 6.24 6.28 6.32 6.4 7.04 7.2 7.6 7.64 8.28
8.5 8.88 8.96 9.2 9.28 9.52 9.6 9.76 9.84 10.48 10.56 10.96 11.12 11.2 11.24 11.6 11.68 12 12.08 12.32 12.4 12.56 12.64 13.2 13.28 14.1 14.22 14.56 14.64 15.24 15.28 15.52 15.6 15.76 15.84 16.3
16.56 16.72 16.8 17.12 17.2 17.28 17.36 17.76 17.84 18.7 18.87 19.12 19.2 19.84 19.89 20.28 20.32 20.9
21.15 21.4 21.44 22.25 22.4 22.72 22.8 23.04 23.12 23.84 23.88 23.92 24 24.16 24.2 24.32 24.4 24.72 24.8 25.3 25.48 25.68 25.76 26.16 26.24 26.4 26.48 27.12 27.2 27.28 27.36 27.64 27.68 28.16 28.24 28.4 28.48 28.56 28.64 28.96 29.04 29.12 29.2 29.52 29.64 30.15 30.26 30.64 30.72 31.12 31.2 31.36 31.44 31.52 31.64 31.76 31.84 32.6
32.84 32.92 32.96 33.36 33.44 33.52 33.6 34.24 34.32 34.68 34.72 35.12 35.2 35.28 35.32 35.95
36.1 36.4 36.48 36.56 36.64 36.88 36.96 37.2 37.28 37.72 37.76 38.08 38.12 38.6 39.8 40.4 40.48 41.25
41.49 41.68 41.76 42 42.08 42.7 42.75 43.12 43.2 43.5"""
kay=lambda t:round(t+O+sum(d for a,d in BOS if t>a),3)
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ses/ham.mp3','-ar',str(S),'-ac','1','-f','f32le','-'],check=True,capture_output=True).stdout,np.float32).copy()
par=[np.zeros(int(O*S),np.float32)];p=0
for a,d in BOS+[(len(x)/S,0)]:
    y=x[int(p*S):int(a*S)].copy();n=int(.03*S);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);par+=[y,np.zeros(int(d*S),np.float32)];p=a
    r=x[int((a-.05)*S):int((a+.05)*S)];print(a,'kesim yeri duzeyi',round(20*np.log10(np.sqrt((r**2).mean())+1e-9)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','1','-i','-','-b:a','192k','ses/el.mp3'],input=np.concatenate(par).tobytes(),check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','ses/el.mp3','-af','loudnorm=I=-17:TP=-2:LRA=9','-ar',str(S),'-ac','1','ses/voice.wav'],check=True)
L=[]
for m,z in zip(open('metin.txt').read().splitlines(),Z.splitlines()):
    w=m.split();z=list(map(float,z.split()));assert len(z)==2*len(w),(m,len(z))
    q=[[a,kay(z[2*i]),kay(z[2*i+1])] for i,a in enumerate(w)];L.append(dict(s=q[0][1],e=q[-1][2],w=q))
json.dump(dict(L=L,dur=round(L[-1]['e']+.95,2)),open('timing.json','w'),ensure_ascii=False)
for l in L:print(*[f'{a}{s}' for a,s,_ in l['w']])
print('süre',L[-1]['e']+.95)
