# ham2.mp3: son satır sonradan ayrı üretildi; ham.mp3 SON anında kesilip o eklenir. ham.mp3 (ElevenLabs, tek parça) + testte uzun sessizlikler -> el.mp3, voice.wav, ../timing.json. Kelime anları ElevenLabs'in verdiği zamanlar.
import json,subprocess,numpy as np
S=48000;O=.12
BOS=[(8.86,1.3),(11.95,1.3),(14.75,1.5),(17.5,1.7)]  # (ham dosyada yer, eklenen sessizlik)
Z="""0.08 0.56 0.64 1.04 1.2 1.6 1.68 2.24 2.32 2.48 2.6 3.28
3.52 3.92 3.96 4.08 4.16 4.44 4.56 4.88 4.96 5.52 5.6 5.68 5.76 6.08 6.16 6.64 6.72 6.88 6.96 7.36 7.44 7.84 7.92 8.32 8.44 8.64
9.04 9.52 9.68 9.92 10 10.56 10.64 10.96 11.04 11.7 12.469 12.64 12.72 13.32 13.52 13.92 14 14.4 15.267 16.04 16.32 16.56 16.64 17.16
17.968 18.32 18.4 18.76 19.093 19.36 19.44 19.8 19.92 20.24 20.32 20.48 20.56 21.16
21.44 21.84 21.92 22.68 22.72 22.96 23.04 23.52 23.6 23.92 24 24.08 24.2 24.32 24.6 24.96 25 25.28 25.36 25.6 25.68 26.08 26.16 26.4 26.48 27.08
27.2 27.52 27.56 27.6 27.68 27.76 27.88 28.36 28.4 29.04 29.12 29.36 29.44 30.091 30.16 30.48 30.6 30.8 30.88 31.04 31.12 32.01
32.07 32.24 32.28 32.56 32.64 33.32 33.36 33.6 33.64 34.08 34.16 34.48 34.56 35.4
0.08 0.56 0.64 0.88 0.92 1.8 2.2 2.96 3.04 3.28 3.36 3.88 4.208 4.28 4.32 4.72 4.8 5.48 5.76 6.16 6.32 6.48 6.52 6.56 6.64 7.08 7.2 7.6 7.68 8.2"""
SON=35.46;AT=[(1.73,1.97),(3.9,4.04),(5.5,5.64)]  # ham2'den atılan boşluklar
kay2=lambda t:round(kay(SON)+t-sum(b-a for a,b in AT if t>a),3)
kay=lambda t:round(t+O+sum(d for a,d in BOS if t>a),3)
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ses/ham.mp3','-ar',str(S),'-ac','1','-f','f32le','-'],check=True,capture_output=True).stdout,np.float32).copy()
oku=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(S),'-ac','1','-f','f32le','-'],check=True,capture_output=True).stdout,np.float32).copy()
y2=oku('ses/ham2.mp3');db=lambda q:np.sqrt((q[np.abs(q)>.01]**2).mean());y2*=db(x[int(SON*S):])/db(y2);x=x[:int(SON*S)];x[int(35.34*S):]=0;par=[np.zeros(int(O*S),np.float32)];p=0
for a,d in BOS+[(len(x)/S,0)]:
    y=x[int(p*S):int(a*S)].copy();n=int(.03*S);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);par+=[y,np.zeros(int(d*S),np.float32)];p=a
    r=x[int((a-.05)*S):int((a+.05)*S)];print(a,'kesim yeri duzeyi',round(20*np.log10(np.sqrt((r**2).mean())+1e-9)) if len(r) else '-')
p=0
for a,b in AT+[(len(y2)/S,0)]:
    y=y2[int(p*S):int(a*S)].copy();n=int(.02*S);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);par.append(y);p=b
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','1','-i','-','-b:a','192k','ses/el.mp3'],input=np.concatenate(par).tobytes(),check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','ses/el.mp3','-af','loudnorm=I=-17:TP=-2:LRA=9','-ar',str(S),'-ac','1','ses/voice.wav'],check=True)
L=[]
for m,z in zip(open('metin.txt').read().splitlines(),Z.splitlines()):
    w=m.split();z=list(map(float,z.split()));assert len(z)==2*len(w),(m,len(z))
    kk=kay2 if len(L)==7 else kay;q=[[a,kk(z[2*i]),kk(z[2*i+1])] for i,a in enumerate(w)];L.append(dict(s=q[0][1],e=q[-1][2],w=q))
json.dump(dict(L=L,dur=round(L[-1]['e']+.7,2)),open('timing.json','w'),ensure_ascii=False);print([(l['s'],l['e']) for l in L],L[-1]['e']+.7)
