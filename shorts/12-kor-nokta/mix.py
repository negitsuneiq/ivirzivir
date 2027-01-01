# python mix.py [ev.json timing.json ses/voice.wav mix.wav]  -> 48 kHz stereo mix.wav + mix_fon.wav (yalnız müzik+efekt). Ses yerine '-' verilirse yalnız fon.
# Her ses kodla sıfırdan üretilir; ezgiler bu video için yazıldı. Olay anları ev.json'dan adıyla, kelime anları timing.json'dan okunur.
# Döngü: sondaki çınlama ve yankı başa eklenir, böylece video başa sarınca ses kesilmez.
import json,sys,time,functools,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
t0=time.time();A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000;E=json.load(open(A[0]));TJ=json.load(open(A[1]));D=TJ['dur'];N=int(round(D*S));U=N+S*4;TP=2*np.pi;rng=np.random.default_rng(1212);VL=.1
def at(i,w,n=0): return [x[1] for x in TJ['L'][i]['w'] if x[0].replace('I','ı').replace('İ','i').lower().startswith(w)][n]
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(max(16,int(d*S)))/S
def nz(d): return rng.standard_normal(len(T(d)))
def env(n,a,r): e=np.ones(n);a=min(n,max(1,int(a*S)));r=min(n,max(1,int(r*S)));e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.linspace(1,0,r)**1.5;return e
def dal(n,f): m=int(n/S*f)+3;return np.interp(np.arange(n)/S*f,np.arange(m),rng.random(m))  # yavaş rastgele eğri 0..1
KW=lambda x:lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x))
def yum(x,w,mod='edge'): k=np.hanning(int(w*S));p=len(k);return fftconvolve(np.pad(x,(p,p),mod),k/k.sum(),'same')[p:-p]
def rms(x,w,mod='constant'): return np.sqrt(np.maximum(0,yum(x**2,w,mod)))+1e-6
hz=lambda m:440*2**((m-69)/12)
db=lambda x:20*np.log10(x)
M,F,P=np.zeros((2,U)),np.zeros((2,U)),np.zeros((2,U))  # müzik, efekt, deney dokusu
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:max(0,U-k)];B[0,k:k+len(x)]+=x*g*np.sqrt(1-p);B[1,k:k+len(x)]+=x*g*np.sqrt(1+p)
def fx(x,t,d,p=0): # efekt: en gür anı, konuşma düzeyine göre d dB
    y=np.pad(x,(0,4000));put(F,x*VL*10**(d/20)/rms(KW(y),.08).max(),t,1,p)

# ---- ÇALGILAR (hepsi önbellekli, kısa)
def zar(d,f,k): t=T(d);return np.sin(TP*f*t)*np.exp(-t*k)
@functools.lru_cache(None)
def marimba(m,d=0): t=T(.9);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*(5+m*.03))+.28*np.sin(TP*f*3.93*t)*np.exp(-t*22)*(f<1500)+.25*np.sin(TP*f*2*t)*np.exp(-t*12)+flt(nz(.9),[300,1500],'band')*np.exp(-t*120)*.3)*np.minimum(1,t/.003)*env(len(t),.001,.2)*.7
@functools.lru_cache(None)
def pizz(m,d=0): # çekilen tel
    t=T(.7);f=hz(m);x=sum(np.sin(np.pi*h*.27)/h**.9*np.sin(TP*f*h*(1+.0001*h*h)*t)*np.exp(-t*(5+h*2.8+m*.05)) for h in range(1,11) if f*h<5500)
    return (x+flt(nz(.7),[250,1400],'band')*np.exp(-t*110)*.25)*np.minimum(1,t/.0025)*env(len(t),.001,.15)*.62
@functools.lru_cache(None)
def bas(m,d=0): t=T(.6);f=hz(m);return sum(np.sin(TP*f*h*t)*np.exp(-t*(5+h*2.2))*g for h,g in((1,1),(2,.6),(3,.28),(4,.12)))*np.minimum(1,t/.005)*env(len(t),.001,.15)*.8
@functools.lru_cache(None)
def klarnet(m,d): # tahta, yumuşak: tek sayılı üst sesler
    t=T(d);f=hz(m)*(1+.003*np.sin(TP*5*t)*np.clip((t-.15)/.2,0,1)-.012*np.exp(-t*45));ph=TP*np.cumsum(f)/S
    return (sum(g*np.sin(h*ph) for h,g in((1,1),(2,.07),(3,.42),(4,.05),(5,.2),(7,.08)) if h*f.mean()<6000)+flt(nz(d),[500,1800],'band')*.02)*env(len(t),.018,.05)*.3
@functools.lru_cache(None)
def cam(m,d=0): # cam çan: uzun, tizi az
    t=T(2.2);f=hz(m);return sum(g*np.sin(TP*f*r*(1+c)*t)*np.exp(-t*k) for c in(-.0008,.0008) for r,g,k in((1,.5,2.2),(2.0,.16,4),(3.01,.07,8)) if f*r<5200)*np.minimum(1,t/.006)*env(len(t),.001,.6)*.6
@functools.lru_cache(None)
def sicak(m,d,a=.25): t=T(d);return sum(sum(np.sin(h*TP*hz(m+c*.05)*t+c+h)/h**1.4*np.exp(-h*hz(m)/2200) for h in range(1,8)) for c in(-1,0,1))*env(len(t),min(a,d*.4),min(.5,d*.4))*.12
def islik(m0,m1,d,us=1.,titr=0): t=T(d);f=hz(m0+(m1-m0)*(t/d)**us+titr*np.sin(TP*6*t));return (np.sin(TP*np.cumsum(f)/S)+flt(nz(d),[600,1800],'band')*.04)*env(len(t),.03,.07)*.3
def dum(v=1): t=T(.35);return (np.sin(TP*np.cumsum(62+60*np.exp(-t*40))/S)*np.exp(-t*12)+flt(nz(.35),[150,700],'band')*np.exp(-t*60)*.3)*np.minimum(1,t/.004)*v
def sik(v=1): t=T(.1);return (zar(.1,520,60)*.5+zar(.1,905,85)*.35+flt(nz(.1),[900,3000],'band')*np.exp(-t*95)*.4)*np.minimum(1,t/.002)*v*.5  # parmak şıklatma
def firca(v=1): t=T(.16);return flt(nz(.16),[1200,4500],'band')*np.sin(np.pi*np.minimum(1,t/.16))**2*v*.13
NT={c:i for c,i in zip('CDEFGAB',(0,2,4,5,7,9,11))}
def nota(s): return NT[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*int(s[-1])+12
def olcu(a,z,n,sw=.62): # a-z arasına n sekizlik; sw: salınım (ikinci sekizlik geç gelir)
    v=(z-a)/(n/2)
    def B(b): k=np.floor(b/2);r=b/2-k;return a+v*(k+(r*2*sw if r<.5 else sw+(r-.5)*2*(1-sw)))
    return B
def cal(f,B,s,g=1,p=0,kis=.85,b=0): # "D5:1 r:2 A4+D5:3" (birim: sekizlik)
    for k in s.split():
        if k=='|': continue
        n,u=k.split(':');u=float(u)
        if n!='r':
            q=n.split('+')
            for j in q: put(M,f(nota(j),round((B(b+u)-B(b))*kis,3)),B(b),g/len(q)**.6,p)
        b+=u
def esl(B,s,g=.8,pa=.3): # um-pa eşlik: her akor 4 sekizlik: bas, akor, beşli, akor
    b=0
    for k in s.split():
        m=k[-1]=='m';r=nota(k.rstrip('m7')+'2');r-=12*(r>45);ak=[r+24,r+(27 if m else 28),r+(34 if '7' in k else 31)]
        put(M,bas(r),B(b),g,-.08);put(M,bas(r+7 if r<38 else r-5),B(b+2),g*.75,-.08)
        for q in(1,3):
            for x in ak: put(M,pizz(x),B(b+q),pa,.25)
        b+=4
def vur(B,n,kal,g=.5):
    for i in range(n):
        c=kal[i%len(kal)]
        if c=='D': put(M,dum(),B(i),g)
        if c=='s': put(M,sik(),B(i),g,.2)
        if c in'sf': put(M,firca(),B(i),g,-.25)

# ---- MÜZİK
e=E
# 1) oyunbaz açılış: fa majör, salınımlı; konma anı ilk vuruş
B=olcu(e['kon'],e['test0'],40)
cal(marimba,B,'C5:1 r:1 A4:1 C5:1 F5:2 D5:1 C5:1 | Bb4:1 r:1 G4:1 Bb4:1 E5:2 D5:1 B4:1 | C5:1 E5:1 G5:1 Bb5:1 A5:2 F5:1 r:1 | D5:1 r:1 F5:1 D5:1 C#5:1 D5:1 G#4:1 A4:1 | G4:2 E4:2 F4:2',1,-.15)
cal(klarnet,B,'r:8 | r:6 D5:1 B4:1 | C5:1 E5:1 G5:1 Bb5:1 A5:2 F5:1 r:1 | r:4 C#5:1 D5:1 G#4:1 A4:1 | G4:3',.5,.25,.6)
esl(B,'F F Gm C7 C7 F Dm Gm C7',.85,.28);vur(B,34,'D.sfD.s.',.5);put(M,bas(41),B(36),.6)
# 2) deney: tek akor (fa-do-sol-la), yavaş soluk; vuruş ve ezgi yok
a,z=e['test0']-1,e['test1'];d=z-a+.35;t=T(d);w=np.clip(t/(z-a),0,1)
nab=.88+.12*np.cos(TP*(t-1)/2.1)  # 2,1 saniyelik yumuşak nabız
def doku(m): # akort titreşimi olmayan düz ton: düzeyi yalnız nabız belirler
    return sum((.92+.08*np.sin(TP*t*(.11+.03*h)+m))*np.sin(h*TP*hz(m)*t+h+m)/h**1.4*np.exp(-h*hz(m)/2200) for h in range(1,7))*env(len(t),1.2,.5)*.33
for m,g,p in((41,.9,0),(48,.7,-.2),(55,.6,.25),(57,.6,-.3),(60,.5,.3)): put(P,doku(m)*(nab**1.3 if m==41 else nab),a,g,p)
for m,g,p in((64,.34,-.35),(67,.28,.35)): put(P,doku(m)*nab*w**1.5,a,g,p)  # sona doğru fark edilmeden açılır
# 3) buluş: la majöre parlak geçiş
a,z=e['bulundu']+.03,e['kesit'];B=olcu(a,z,10)
cal(marimba,B,'A4+C#5+E5:1 A5:1 C#6:2 B5:1 A5:1 F#5:1 A5:1 E5:2',1,-.15);cal(klarnet,B,'E5:1 A5:1 C#6:2 B5:1 A5:1 F#5:1 A5:1 E5:2',.5,.2,.8)
esl(B,'A D',.9,.3);cal(bas,B,'A2:1 r:1',.8,0,1,8);vur(B,10,'DfsfDfsfDf',.5)
for m in(57,61,64): put(M,sicak(m,z-a+.2,.1),a,.6)
# 4) gözün içi: re lidyen cam çanlar; sinir anında akor yükselir; hücre yok -> seyrek
a,s,z=e['kesit'],e['sinir'],e['hucre']
for x,y,n,ak,pd in((a,s,6,(62,66,69,73,76,73),(38,50,57,61)),(s,z,10,(64,68,71,76,80,76,74,71,68,71),(38,52,56,59))):
    for i,m in enumerate(ak): put(M,cam(m),x+i*(y-x)/n,.75,-.5+(i%5)*.25)
    for j,m in enumerate(pd): put(M,sicak(m,y-x+.35),x,.9,-.3+.2*j)
z2=e['boya']
for j,m in enumerate((43,50,59,66)): put(M,sicak(m,z2-z+.1),z,.9,-.3+.2*j)
for i,(m,u) in enumerate(((78,0),(73,.22),(74,.44),(69,.68),(61,.86))): put(M,cam(m),z+u*(z2-z),.75,(-.3,.3)[i%2])
# 5) boyacı beyin: re minör, muzip klarnet; 'sus'ta kesilir
a,z=e['boya'],e['sus'];B=olcu(a,z,12)
cal(klarnet,B,'D5:1 r:1 F5:1 E5:1 D5:1 C#5:1 D5:1 A4:1 | Bb4:1 D5:1 C#5:1 E5:1',.95,.15,.6);cal(pizz,B,'r:1 A4:1 r:2 r:1 A4:1 r:2 | r:1 G4:1 r:1 A4:1',.7,-.3)
esl(B,'Dm Dm A7',.9,.28);vur(B,12,'D.sfD.s.',.5)
tt=[e['sus'],e['sus']+.55];z=e['iki']  # bir vuruş gerçek sessizlik
for i,m in enumerate((57,58,57,61)): put(M,pizz(m),tt[1]+.05+i*(z-tt[1]-.05)/4,.9,-.3+.2*i)  # parmak ucunda
put(M,bas(45),tt[1]+.05,.5)
# 6) iki göz: solda klarnet, sağda marimba; 'kapatıyor'da aynı notada buluşur
a,z=e['iki'],e['kandir'];B=olcu(a,z,14,.56);k=at(6,'kapatıyor')
cal(klarnet,B,'D5:2 F5:1 D5:1 C5:3 E5:1 G5:2 F5:4',.7,-.55,1);cal(marimba,B,'r:2 Bb4:1 D5:1 r:1 E5:1 C5:1 Bb4:1 E5:2 F5:1 A5:1 C6:2',.95,.55)
for q,y,ak in((a,B(4),(46,53,58,62)),(B(4),B(10),(48,55,58,64)),(B(10),z+.1,(41,53,57,60,65))):
    for j,m in enumerate(ak): put(M,sicak(m,y-q+.2,.12),q,1,-.3+.2*j)
    put(M,bas(ak[0]-12 if ak[0]>45 else ak[0]),q,.9)
for i,m in enumerate((65,69,72,77)): put(M,cam(m),k+i*.07,.5,-.3+.2*i)
# 7) kandırma: sinsi adımlar ve beynin ıslığı
a,z=e['kandir'],e['basa'];B=olcu(a,z,8,.6)
cal(pizz,B,'F3:1 r:1 Ab3:1 G3:1 Gb3:1 r:1 F3:1 E3:1',1.1,-.2);cal(bas,B,'F2:4 Db2:2 C2:2',.9);vur(B,8,'..f...f.',.5)
put(M,islik(77,80,B(3)-B(1),.7,.15),B(1),.45,.35);put(M,islik(79,72,B(7)-B(4),1.6,.15),B(4),.45,.35)
# 8) başa sar: açılış ezgisi tersten, do yedili üstünde; son vuruş bir sonraki turun konuşu
a,z=e['basa'],e['fikir'];B=olcu(a,z,14)  # geri sarma, sonra soran ezgi
cal(marimba,B,'G4:1 E4:1 C4:1 Bb3:1 C4:1 E4:1 r:2 G4:1 A4:1 Bb4:2 A4:1 C5:1',.9,-.15);cal(bas,B,'C2:4 r:4 C2:3 E2:3',.8);vur(B,14,'D..f..s.D..f.s',.5)
a=e['fikir'];B=olcu(a,D+e['kon'],16)
cal(marimba,B,'B4:1 D5:1 E5:2 Bb4:1 G4:1 r:1 Bb4:1 | C5:1 D5:1 F5:2',.95,-.15);cal(klarnet,B,'r:4 Bb4:1 G4:1 r:1 Bb4:1 | C5:1 D5:1 F5:1',.45,.25,.6)
esl(B,'Gm C7 F',.85,.28);vur(B,11,'D.sfD.s.',.5)
cal(pizz,B,'G4:1 A4:1 Bb4:1 B4:1',.8,-.1,1,12);cal(bas,B,'C2:2 C3:1 B2:1',.8,-.08,1,12)  # do -> fa: başa bağlar

# ---- EFEKTLER
def pit(f=620): t=T(.12);return (np.sin(TP*np.cumsum(f*(1+.8*np.minimum(1,t/.05)))/S)*np.exp(-t*36)+flt(nz(.12),[600,2200],'band')*np.exp(-t*170)*.3)*np.minimum(1,t/.003)
def tik(f=950): t=T(.06);return (np.sin(TP*f*t)*np.exp(-t*110)+flt(nz(.06),[800,2600],'band')*np.exp(-t*200)*.2)*np.minimum(1,t/.003)
def vus(d,a=300,b=1700,us=1.): n=len(T(d));u=np.linspace(0,1,n)**us;o=np.sin(np.pi*u);x=nz(d);return (flt(x,[a,a*2],'band')*(1-o)+flt(x,[b*.5,b],'band')*o)*o**1.5
def yay_(f=170,d=.55,yon=1): t=T(d);return sum(np.sin(h*TP*np.cumsum(f*(1+.45*np.exp(-t*3)*np.sin(TP*10*t)+yon*.5*t/d))/S)/h**1.4 for h in range(1,6))*np.exp(-t*5)*np.minimum(1,t/.006)
def kon_(): t=T(.4);return (np.sin(TP*np.cumsum(55+75*np.exp(-t*25))/S)*np.exp(-t*11)+flt(nz(.4),[150,900],'band')*np.exp(-t*30)*.5)*np.minimum(1,t/.004)
def puf(): t=T(.55);return (flt(nz(.55),[180,1300],'band')*np.exp(-t*9)+.5*np.sin(TP*np.cumsum(130*np.exp(-t*6)+60)/S)*np.exp(-t*11))*np.minimum(1,t/.022)*env(len(t),.001,.2)
def parla(x,d,k=7,ms=(74,78,81,85,86,88,90)):
    for i in range(k): fx(cam(ms[i%len(ms)])[:int(.9*S)]*env(int(.9*S),.001,.4),x+i*.055,d-i*.5,-.6+1.2*i/k)
def fircala(d,b=1500): n=len(T(d));return flt(nz(d)*(.45+.55*dal(n,70)),[350,b],'band')*np.sin(np.pi*np.linspace(0,1,n)**.7)**1.3
# açılış: düşüş ıslığı (sondaki zıplayışın devamı), konma
fx(islik(84,65,e['kon']-.04,1.4),.02,-10);fx(kon_(),e['kon'],-4);fx(yay_(150,.45,-.3),e['kon']+.03,-12)
fx(vus(.4),e['burun']-.1,-11);fx(pit(520),at(0,'yok'),-11,-.2)
fx(vus(.3),e['dik']-.02,-10,.2);fx(tik(700),e['dik']+.33,-8,.2);fx(vus(.55,250,1300),e['uzat'],-10,-.1);fx(pit(700),e['uzat']+.5,-12)
t=T(.2);fx(np.sin(TP*np.cumsum(330-500*t)/S)*np.sin(np.pi*t/.2)+flt(nz(.2),[200,900],'band')*np.exp(-t*35)*.5,e['kapat']-.05,-9,-.35)  # pençe göze: yumuşak 'pat'
fx(pit(820),at(1,'sağ'),-12,.35)
for ad in('abone','begen'): fx(tik(),e[ad],-16)
# buluş
fx(puf(),e['bulundu']+.01,-11);parla(e['bulundu']+.12,-13,6,(69,73,76,81,85,88));fx(yay_(200,.4),at(3,'bu'),-13,.2)
fx(vus(1.2,220,1200),e['kesit']-.25,-13,-.2);parla(e['sinir']+.02,-9);parla(at(4,'çıktığı'),-15,5,(76,80,83,88,80))
# hücresiz yer: küçük düşüş, fener, cevapsız dokunuşlar
fx(islik(76,62,.3,1.3),e['hucre']+.02,-15,.1);fx(kon_(),e['hucre']+.33,-11);fx(tik(620),at(4,'ışığı'),-11,.2);fx(tik(840),at(4,'ışığı')+.07,-13,.2)
for i,x in enumerate((at(4,'hücre'),at(4,'yok'))): fx(zar(.2,(240,190)[i],22)*np.minimum(1,T(.2)/.005),x,-13,-.2)
# rulo fırça: dört sürüş
for i in range(4): fx(fircala(.5,(1500,1900)[i%2]),e['boya']+.15+i*(e['sus']-e['boya']-.3)/4,-8,(-.45,.45)[i%2])
fx(pit(560),e['sus']+.34,-9,.2)
fx(vus(.5,250,1200),e['iki']-.1,-14,-.6);fx(vus(.5,250,1200),e['iki'],-14,.6);fx(pit(480),at(6,'biri'),-13,-.5);fx(pit(600),at(6,'diğerinin'),-13,.5);parla(k,-13,6,(77,81,84,89,84,89))
# geri sarma: hızlanan vuş + geriye dönen çark tıkırtısı; zıplama yayı
fx(vus(1.1,250,1900,.6)[::-1],e['basa']-.05,-9,-.2);q=e['basa']
for i in range(11): q+=.05+.012*i;fx(tik(520-18*i),q,-15-.3*i,.5*np.cos(i))
fx(vus(.7,250,1500),at(7,'başa')-.1,-12,.3);[fx(tik(700+40*(i%3)),b+.14+i*.04,-20,-.15) for b in(at(7,'kaç')+.1,at(7,'sıradaki')+.1) for i in range(11)];fx(pit(560),at(7,'yorumlara')-.03,-14,0);fx(yay_(170,.6),e['zipla'],-8);fx(islik(65,86,.5,.7),e['zipla']+.06,-14);fx(vus(.5),e['zipla']+.05,-10)

# ---- YANKI, DÖNGÜ, DENGE
def ir(d,k,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k);x=flt(flt(x,lp),250,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w):
    Y=np.stack([X[c]+w*fftconvolve(X[c],h[c])[:U] for c in(0,1)]);Y=flt(flt(Y,38,'high'),7500);Z=Y[:,:N].copy();Z[:,:U-N]+=Y[:,N:];return Z  # kuyruk başa sarar
M,F,P=rev(M,ir(1.5,4.2,4000),.28),rev(F,ir(.9,7,3800),.12),rev(P,ir(1.5,3.5,2500),.3)
SES=A[2]!='-'
if SES:
    fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v;v=v*10**(np.interp(np.arange(len(v))/S,[E['test1']-.2,E['test1'],E['test1']+.7,E['test1']+1.4],[0,-3.5,-3,0])/20)  # telefon yüze yakınken irkiltmesin
    if fs!=S: v=resample_poly(v,S//np.gcd(S,fs),fs//np.gcd(S,fs))
    v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.12*flt(v,3200,'high')
    r=rms(v,.06);kon=maximum_filter1d((r>r.max()*.07).astype(float),int(.12*S));on=yum(maximum_filter1d(kon,int(.1*S)),.3);m=kon>.5
    v*=VL/np.sqrt(np.mean(KW(v)[m]**2));c=rms(v,.25);v*=np.minimum(1,np.percentile(c,85)/c)**.4
else: v=np.zeros(N);on=np.zeros(N);m=on>.5
X=np.arange(N)/S;a,z=e['test0'],e['test1']
def duz(X,w): return np.sqrt((rms(KW(X[0]),w,'wrap')**2+rms(KW(X[1]),w,'wrap')**2)/2)
br=duz(M,1.0);ref=np.percentile(br,65)
OT=[(0,0),(e['bak'],0),(a-1.2,-1),(a,-4),(z,-4),(z+1.2,1),(e['kesit'],1),(e['hucre'],0),(e['boya'],0),(e['sus'],0),(tt[1],1),(e['iki']-.1,1),(e['iki'],1),(e['kandir']-.1,0),(e['kandir']+.1,3),(e['basa']-.1,3),(e['basa'],-1),(e['yorum'],0),(e['fikir'],0),(e['zipla'],0),(D,0)]
oto=np.interp(X,*zip(*OT));M*=VL/ref*np.clip(ref/br,.3,3.5)**.7*10**((-19.5*on-12.5*(1-on)+oto)/20)
M*=np.interp(X,[0,a-.3,a+.7,z-.01,z,D],[1,1,0,0,1,1])  # deneyde ezgi kuyruğu bile kalmaz
for q,y in(tt,): # gerçek sessizlik
    i,j=int(q*S),int(y*S);k=int(.03*S);M[:,i:j]*=np.concatenate([np.linspace(1,0,k),np.zeros(j-i-2*k),np.linspace(0,1,k)])
ya=yum(on,1.1)  # dokunun kısılması çok yavaş: pompalama duyulmasın
P*=VL/np.median(duz(P,2.1)[int((a+2)*S):int((z-2)*S)])*10**((-20.5*ya-17.5*(1-ya)+np.interp(X,[a,z],[-1,1.2]))/20)
P*=np.interp(X,[0,z,z+.25,D],[1,1,0,0])
F*=10**(-5*on/20)
for Q,o in((M,.35),(F,.3)): Q-=flt(Q,[1000,4200],'band',1)*o*on  # ünsüzlere yer
fon=M+F;p=rms(KW(fon.mean(0)),.06);tv=VL*10**((-12*on-6*(1-on))/20);g=np.minimum(1,tv/p)**.85;fon=fon*yum(-maximum_filter1d(-g,int(.03*S)),.04)+P
Y0=fon+v
def lufs(X):
    y=KW(X);w=int(.4*S);c=np.cumsum(np.pad((y**2).sum(0),(1,0)));k=np.arange(0,X.shape[1]-w,int(.1*S));p=(c[k+w]-c[k])/w;q=p[p>10**((-70+.691)/10)];q=q[q>q.mean()*.1];return -.691+10*np.log10(q.mean())
def tepe(X): return db(max(np.abs(resample_poly(x,4,1)).max() for x in X))
def sinir(X,c): a=maximum_filter1d(np.abs(X).max(0),int(.006*S));g=np.minimum(1,c/np.maximum(a,1e-9));h=np.hanning(int(.005*S));return X*np.minimum(1,fftconvolve(g,h/h.sum(),'same'))
gn=10**((-14-lufs(Y0))/20);tv=.805
for _ in range(5): Y=sinir(Y0*gn,tv);gn*=10**((-14-lufs(Y))/20)
Y=sinir(Y0*gn,tv)
def yaz(p,x): wavfile.write(p,S,np.round(np.clip(x.T,-1,1)*32767).astype(np.int16))
yaz(A[3],Y);yaz(A[3].removesuffix('.wav')+'_fon.wav',fon*gn)
# ---- ÖLÇÜM
if not SES: print(f'yalnız fon | süre {N/S} sn | LUFS {lufs(Y):.2f} | tepe {tepe(Y):.2f} dB');sys.exit()
ff=rms(KW(fon.mean(0)),.4);a=db(rms(KW(v),.4)/ff)
print(f'süre {N/S:.3f} sn | LUFS {lufs(Y):.2f} | gerçek tepe {tepe(Y):.2f} dB | ses-fon farkı medyan {np.median(a[m]):.1f} p5 {np.percentile(a[m],5):.1f} dB')
def dil(x,y): return slice(int(x*S),int(y*S))
print('satır satır fark:',' '.join(f"{np.median(a[q][m[q]]):.1f}" for l in TJ['L'] for q in[dil(l['s'],l['e'])]))
BL=['atla','burun','dik','uzat','kapat','bak','test0','bulundu','kesit','hucre','boya','sus','iki','kandir','basa','zipla']
print('bölüm: fark | fon düzeyi (ses ort. göre dB):',' '.join(f"{b}:{np.median(a[q][m[q]]) if m[q].any() else 99:.0f}|{db(np.sqrt(np.mean(ff[q]**2))/VL):.0f}" for b,y in zip(BL,[e[b] for b in BL[1:]]+[D]) for q in[dil(e[b],y)]))
q=np.diff(np.pad(m.astype(int),1),1);i0=np.r_[0,np.where(q==-1)[0]];i1=np.r_[np.where(q==1)[0],N];h=rms(KW(fon.mean(0)),.1)
print('boşluklarda fon (ort/en gür):',' '.join(f'{x/S:.1f}-{y/S:.1f}:{db(h[x:y].mean()/VL):.0f}/{db(h[x:y].max()/VL):.0f}' for x,y in zip(i0,i1) if y-x>.25*S))
j=np.abs(fon[:,0]-fon[:,-1]).max();print(f'döngü: eklem sıçraması {j/np.abs(np.diff(fon)).max():.2f} (en büyük örnek farkına oran), son .3 sn {db(h[-int(.3*S):].mean()/VL):.0f} dB, ilk .2 sn {db(h[:int(.2*S)].mean()/VL):.0f} dB')
print('işlem süresi',round(time.time()-t0,1),'sn')
