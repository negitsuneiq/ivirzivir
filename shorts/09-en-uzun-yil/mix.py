# python mix.py [timing.json ses/voice.wav mix.wav [fon.wav]]  -> 48 kHz stereo; fon.wav verilirse yalnız müzik+efekt de yazılır
# Her ses kodla sıfırdan üretilir; ezgiler bu video için yazıldı. Zamanlar saniye.
import json,sys,re,time,functools,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
t0=time.time();A=sys.argv[1:]+['timing.json','ses/voice.wav','mix.wav',''][len(sys.argv)-1:]
S=48000;TJ=json.load(open(A[0]));D=TJ['dur'];N=int(D*S);U=N+S*5;TP=2*np.pi;rng=np.random.default_rng(445);VL=.1
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(max(16,int(d*S)))/S
def nz(d): return rng.standard_normal(len(T(d)))
def env(n,a,r): e=np.ones(n);a=min(n,max(1,int(a*S)));r=min(n,max(1,int(r*S)));e[:a]*=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r)**1.5;return e
def dal(n,f): m=int(n/S*f)+3;return np.interp(np.arange(n)/S*f,np.arange(m),rng.random(m))  # yavaş rastgele eğri 0..1
KW=lambda x:lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x))
def rms(x,w): k=np.hanning(int(w*S));return np.sqrt(np.maximum(0,fftconvolve(x**2,k/k.sum(),'same')))+1e-6
def yum(x,w): k=np.hanning(int(w*S));p=len(k);return fftconvolve(np.pad(x,(p,p),'edge'),k/k.sum(),'same')[p:-p]
hz=lambda m:440*2**((m-69)/12)
M,F=np.zeros((2,U)),np.zeros((2,U))  # müzik, efekt
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:max(0,U-k)];B[0,k:k+len(x)]+=x*g*np.sqrt(1-p);B[1,k:k+len(x)]+=x*g*np.sqrt(1+p)
def fx(x,t,db,p=0): # efekt: en gür anı, konuşma düzeyine göre db
    y=np.pad(x,(0,4000));put(F,x*VL*10**(db/20)/rms(KW(y),.08).max(),t,1,p)

# ---- ÇALGILAR
def harm(f,d,n,amp,vib=0,vh=5.2): # f sayı ya da eğri; amp(h,frekans)
    t=T(d);f=np.broadcast_to(f,t.shape)*(1+vib*np.sin(TP*vh*t)*np.minimum(1,t/.35));ph=TP*np.cumsum(f)/S;f0=f.mean()
    return sum(amp(h,h*f0)*np.sin(h*ph+h*h*.6) for h in range(1,n+1) if h*f0<9000)
def form(f,L): return sum(g*np.exp(-((f-c)/w)**2) for c,w,g in L)
@functools.lru_cache(None)
def tuba(m,d): x=harm(hz(m)*(1-.03*np.exp(-T(d)*45)),d,10,lambda h,f:form(f,((190,190,1),(420,200,.4)))+.06/h);return x*env(len(x),.018,.07)*(.65+.35*np.exp(-T(d)*9))*.8
@functools.lru_cache(None)
def pizz(m,d=.5):
    t=T(.65);f=hz(m);return (sum(np.sin(TP*f*h*t)*np.exp(-t*(6+h*3.2+m*.06))/h**1.15 for h in range(1,10))+flt(nz(.65),[300,1400],'band')*np.exp(-t*90)*.5)*np.minimum(1,t/.002)*env(len(t),.001,.1)*.6
@functools.lru_cache(None)
def fagot(m,d): x=harm(hz(m),d,20,lambda h,f:form(f,((480,170,1),(1150,260,.38),(2100,500,.1)))+.12/h,.003);return x*env(len(x),.014,.05)*(.75+.25*np.exp(-T(d)*10))*.42
@functools.lru_cache(None)
def pirinc(m,d): # trompet: atakta parlar
    x=harm(hz(m)*(1-.02*np.exp(-T(d)*50)),d,7,lambda h,f:1/h**.7,.004);y=harm(hz(m)*(1-.02*np.exp(-T(d)*50)),d,16,lambda h,f:(h>4)/h**.85*np.exp(-f/5200),.004)
    return (x+y*(.35+.65*np.exp(-T(d)*8)))*env(len(x),.016,.06)*(.72+.28*np.exp(-T(d)*8))*.2
@functools.lru_cache(None)
def trombon(m,d): x=harm(hz(m),d,14,lambda h,f:form(f,((520,420,1),(1500,600,.35)))+.1/h,.004);return x*env(len(x),.025,.07)*.34
@functools.lru_cache(None)
def flut(m,d): x=harm(hz(m),d,4,lambda h,f:(1,.3,.14,.04)[h-1],.006);x=x+flt(nz(d),[900,3200],'band')*.04;return x*env(len(x),.02,.05)*.34
@functools.lru_cache(None)
def celes(m,d=1): t=T(1.6);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*3)+.3*np.sin(TP*2*f*t)*np.exp(-t*5)+.22*np.sin(TP*4.02*f*t)*np.exp(-t*12))*np.minimum(1,t/.002)*env(len(t),.001,.3)*.5
@functools.lru_cache(None)
def ksil(m,d=1): t=T(.35);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*15)+.45*np.sin(TP*3*f*t)*np.exp(-t*32)+.15*np.sin(TP*6.1*f*t)*np.exp(-t*60))*np.minimum(1,t/.0015)*.55
@functools.lru_cache(None)
def yayli(m,d): x=sum(harm(hz(m)*(1+c*.0018),d,10,lambda h,f:1/h**1.25*np.exp(-f/3500),.003,4.7+c*.4) for c in(-1,0,1));return x*env(len(x),min(.25,d*.3),min(.35,d*.3))*.11
def timp(m,v=1): t=T(1.3);f=hz(m)*(1+.12*np.exp(-t*30));p=TP*np.cumsum(f)/S;return (np.sin(p)*np.exp(-t*4.5)+.5*np.sin(1.5*p)*np.exp(-t*7)+.3*np.sin(1.98*p)*np.exp(-t*9)+flt(nz(1.3),[150,900],'band')*np.exp(-t*45)*.8)*np.minimum(1,t/.003)*env(len(t),.001,.2)*v*.75
def tramp(v=1): t=T(.22);return (flt(nz(.22),[900,6500],'band')*np.exp(-t*24)*.55+np.sin(TP*195*t)*np.exp(-t*38)*.7)*np.minimum(1,t/.001)*v*.55
def buyuk(v=1): t=T(.6);return (np.sin(TP*np.cumsum(58+45*np.exp(-t*35))/S)*np.exp(-t*8)+flt(nz(.6),[100,500],'band')*np.exp(-t*30)*.6)*np.minimum(1,t/.003)*v
def zil(d=1.5,v=1): t=T(d);return flt(nz(d),[2600,9500],'band')*(np.exp(-t*14)*.6+np.exp(-t*3)*.4)*np.minimum(1,t/.004)*env(len(t),.001,.3)*v*.3
def tahta(f=900): t=T(.1);return (np.sin(TP*f*t)*np.exp(-t*60)+.5*np.sin(TP*f*1.52*t)*np.exp(-t*80))*np.minimum(1,t/.001)*.5
def wah(m0,m1,d): # sürdinli trombon "vaa"
    t=T(d);x=harm(hz(np.linspace(m0,m1,len(t))),d,18,lambda h,f:1/h**.6,.012,6);o=np.sin(np.pi*np.minimum(1,t/d)**.7)
    return (flt(x,[300,700],'band')*(1-o)+flt(x,[600,1700],'band')*o*1.5)*env(len(t),.02,.06)*.5
NT={c:i for c,i in zip('CDEFGAB',(0,2,4,5,7,9,11))}
def nota(s): return NT[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*int(s[-1])+12
def vurus(a,z,n,hiz=1): # n vuruşu a-z arasına yayar; hiz>1: sonda o kadar hızlı
    u=np.linspace(0,1,2000);c=np.concatenate([[0],np.cumsum(1/(1+(hiz-1)*u[:-1]))]);return lambda b:a+(z-a)*np.interp(b/n,u,c/c[-1])
def cal(f,B,s,g=1,p=0,kis=.9,tr=0,b=0): # "C4:1 r:.5 C4+E4:1" -> çal
    for k in s.split():
        if k=='|': continue
        n,u=k.split(':');u=float(u)
        if n!='r':
            q=n.split('+')
            for j in q: put(M,f(nota(j)+tr,round((B(b+u)-B(b))*kis,3)),B(b),g/len(q)**.6,p)
        b+=u
    return b
def umpa(B,s,g=.9,pa=.4,b=0,c=pizz): # "C2/Eb3+G3" her öğe 1 vuruş: um, sonra pa
    for k in s.split():
        u,q=k.split('/')
        if u!='r': put(M,tuba(nota(u),round((B(b+.5)-B(b))*.85,3)),B(b),g,-.1)
        if q!='r':
            for j in q.split('+'): put(M,c(nota(j),.12),B(b+.5),pa,.25)
        b+=1
def vur(B,n,kal,g=.5,u=.25,b=0): # B davul, t trampet, T vurgulu, x tahta, r trampet yuvarlama
    for i in range(int(n/u)):
        c=kal[i%len(kal)];x=B(b+i*u)
        if c=='B': put(M,buyuk(),x,g*1.1)
        elif c in'tT': put(M,tramp(1 if c=='T' else .5),x,g,.15)
        elif c=='x': put(M,tahta(),x,g,.3)
        elif c=='r':
            w=(B(b+i*u+u)-x)/3
            for j in range(3): put(M,tramp(.35+.12*j),x+j*w,g,.15)
def yuvar(a,z,f,g0,g1,ad=.055): # timpani/trampet yuvarlama
    n=int((z-a)/ad)
    for i in range(n): put(M,f(),a+i*ad,g0+(g1-g0)*(i/n)**1.5,.1*(-1)**i)

# ---- MÜZİK
# 1) 0,9-5,9 komik ağır marş (do minör): fagot + tuba; "sürdü!" ardından timpani
put(M,timp(36),.3,1);B=vurus(.9,5.35,9)
umpa(B,'C2/Eb3+G3 G1/Eb3+G3 C2/Eb3+Ab3 D2/F#3+A3 G1/D3+G3 G1/B2+F3 C2/Eb3+G3 G1/D3+F3 C2/Eb3+G3')
cal(fagot,B,'C3:1 r:.5 G3:.5 Ab3:.75 G3:.25 F#3:1 G3:1 r:.5 Eb3:.5 D3:.75 Eb3:.25 B2:.75 G2:.25 C3:1',1,-.25,.8);cal(trombon,B,'r:1 C3:1 r:1 C3:1 B2:1 r:3 C3:1',.45,.3);vur(B,9,'B..tT..tB..tTrtt',.42)
for i,x in enumerate((5.42,5.62,5.78)): put(M,timp((43,43,36)[i]),x,.9)
# 2) 5,9-13,9 kibirli fanfar (si bemol), sonda surat asan trombon
B=vurus(5.95,12.75,14)
cal(pirinc,B,'F4:.5 F4:.25 F4:.25 Bb4:1.5 F4:.5 D5:1 | C5:.5 D5:.5 Eb5:1 D5:.5 Bb4:.5 C5:1 | F4:.5 F4:.25 F4:.25 D5:1.5 Eb5:.5 F5:1 | Eb5:.5 C5:.5 A4:1',1,-.2)
cal(pirinc,B,'D4:.5 D4:.25 D4:.25 F4:1.5 D4:.5 Bb4:1 | A4:.5 Bb4:.5 G4:1 F4:.5 G4:.5 A4:1 | D4:.5 D4:.25 D4:.25 Bb4:1.5 G4:.5 Bb4:1 | G4:.5 G4:.5 F4:1',.7,.25)
cal(trombon,B,'Bb2+F3:1 Bb2+F3:2 Bb2:1 | F2+C3:1 Eb3+Bb2:1 Bb2:1 F2+F3:1 | Bb2:1 G2+D3:2 D3:1 | C3+Eb3:1 F2+C3:1',.8,.1)
umpa(B,'Bb1/F3+Bb3 F1/F3+Bb3 Bb1/F3+Bb3 D2/F3+Bb3 F1/Eb3+A3 Eb2/G3+Bb3 Bb1/F3+Bb3 F1/F3+A3 Bb1/F3+Bb3 G1/G3+Bb3 G1/D3+G3 D2/F3+Bb3 C2/Eb3+G3 F1/Eb3+A3',.8,.25);vur(B,14,'BttrT.ttB.trTttt',.5);put(M,zil(),B(1),.7);put(M,zil(),B(9),.7)
for x,m in((B(0),41),(B(1),46),(B(3),41),(B(8),41),(B(9),46),(B(13),41)): put(M,timp(m),x,.7)
put(M,wah(57,56,.26),12.82,1);put(M,wah(54,53,.26),13.12,1);put(M,fagot(41,.16),13.66,1)
# 3) 14-16 köy şenliği (fa majör, 6/8); 16,02'de kesilir; vah-vah trombon; sonra topal hâli
B=vurus(14,16.35,14)
cal(flut,B,'C5:.667 D5:.333 F5:.667 A5:.333 G5:.333 A5:.333 G5:.334 F5:1 D5:.667 F5:.333 G5:.667 Bb5:.333 A5:.333 G5:.333 F5:.334 G5:1 A5:.667 C6:.333 D6:.667 C6:.333 A5:.333 G5:.333 A5:.334 F5:1 F5:1 F5:1',1.1,.2)
cal(fagot,B,'F3:.667 C3:.333 A3:.667 C3:.333 Bb3:.667 D3:.333 A3:1 Bb3:.667 D3:.333 Bb3:.667 D3:.333 C4:.667 E3:.333 C4:1 F3:1 Bb3:1 C4:1 F3:1',.7,-.3)
umpa(B,'F2/A3+C4 C2/A3+C4 Bb1/Bb3+D4 F2/A3+C4 Bb1/Bb3+D4 G1/Bb3+D4 C2/Bb3+E4 C2/Bb3+E4 F2/A3+C4 Bb1/Bb3+D4 C2/Bb3+E4 F2/A3+C4',.8,.45);vur(B,12,'B.xT.x',.5,1/3)
M[:,int(16.0*S):int(16.03*S)]*=np.linspace(1,0,int(16.03*S)-int(16.0*S));M[:,int(16.03*S):]=0
SUS=[(16.02,16.44)]
for x,a,b,d in((16.46,58,57.6,.15),(16.63,56,55.6,.15),(16.80,54,51.5,.42)): put(M,wah(a,b,d),x,1.3,.1)
B=vurus(17.4,21.3,9);umpa(B,'D2/F3+A3 r/r A1/E3+G3 r/r Bb1/D3+F3 r/r G1/Bb2+D3 r/r A1/C#3+G3',.7,.5)
cal(fagot,B,'A3:.667 Bb3:.333 A3:.5 r:.5 G3:.667 A3:.333 E3:.5 r:.5 F3:.667 G3:.333 D3:.5 r:.5 D3:.5 C3:.5 Bb2:.5 r:.5 A2:.6',.8,-.2,.7)
# 4) 21,6-29,9 sinsi pizzicato (re minör, kromatik); boşluklara fagot laf atar
B=vurus(21.9,29.5,16)
cal(pizz,B,'D3:.5 r:.5 F3:.5 r:.5 E3:.5 Eb3:.5 D3:.5 r:.5 | A2:.5 r:.5 C#3:.5 r:.5 D3:.5 E3:.5 F3:.5 r:.5 | G3:.5 r:.5 Bb3:.5 r:.5 A3:.5 Ab3:.5 G3:.5 r:.5 | E3:.5 G3:.5 C#3:.5 E3:.5 A2:.5 r:1.5',1.2,-.2)
cal(pizz,B,'r:.5 A3+D4:.5 r:.5 A3+D4:.5 r:.5 G#3+D4:.5 r:1 | r:.5 G3+C#4:.5 r:.5 G3+C#4:.5 r:1 A3+D4:1 | r:.5 D4+G4:.5 r:.5 D4+G4:.5 r:.5 D4+F4:.5 r:1 | r:.5 Bb3+C#4:.5 r:.5 Bb3+C#4:.5',.5,.35)
cal(fagot,B,'r:3.5 A2:.25 Bb2:.25 A2:.5 r:3 D3:.25 Eb3:.25 D3:.5 r:3 G#2:.5 A2:.5',.8,.15,.6);vur(B,14,'x.....x.x...x.xx',.22)
# 5) 29,9-36,9 gizemli-umutlu çelesta (fa lidyen -> do majör)
B=vurus(30,36.7,12)
cal(celes,B,'A5:.5 B5:.5 C6:.5 E6:.5 D6:1 B5:1 | G5:.5 A5:.5 B5:.5 D6:.5 C6:1 E5:1 | F5:.5 A5:.5 C6:.5 E6:.5 D6:.5 G6:1.5',.8,.2)
cal(celes,B,'F4:1 C5:1 G4:1 D5:1 | E4:1 B4:1 A4:1 C5:1 | F4:1 C5:1 G4:1 B4:1',.45,-.3)
cal(yayli,B,'F3+C4+A4:2 G3+B3+D4:2 | E3+B3+G4:2 A3+C4+E4:2 | F3+C4+A4:2 G3+D4+B4:2',1,0,1.1);cal(fagot,B,'r:3 G2:1 r:3 A2:1 r:2 G2:.5 A2:.5 B2:1',.5,-.1,.85)
# 6) 36,9-45,4 hızlanan telaş (mi minör); 40,6'da nefes, sonra daha da hızlı
B=vurus(36.95,40.55,10,1.7)
cal(ksil,B,'E4:.25 E4:.25 F#4:.25 G4:.25 B4:.5 E4:.5 | F#4:.25 F#4:.25 G4:.25 A4:.25 C5:.5 F#4:.5 | G4:.25 A4:.25 B4:.25 C5:.25 D#5:.5 B4:.5 | E5:.25 D#5:.25 E5:.25 F#5:.25 G5:.5 E5:.5 | F#5:.25 G5:.25 A5:.25 A#5:.25 B5:1',.8,.2)
umpa(B,'E2/G3+B3 B1/G3+B3 D#2/A3+C4 B1/A3+C4 E2/G3+B3 F#2/A3+D#4 G2/B3+E4 E2/B3+E4 A#1/C#4+E4 B1/B3+D#4');vur(B,10,'BtttTttt',.42)
put(M,pirinc(64,.35),40.62,.7,-.2);put(M,pirinc(71,.35),40.62,.7,.2);put(M,timp(40),40.62,.8);yuvar(41.0,41.7,lambda:tramp(.6),.1,.5)
B=vurus(41.7,45.3,16,1.5)
cal(ksil,B,'E5:.25 D#5:.25 E5:.25 B4:.25 G4:.5 B4:.5 C5:.25 B4:.25 C5:.25 A4:.25 F#4:.5 A4:.5 | F5:.25 E5:.25 F5:.25 C5:.25 A4:.5 C5:.5 D5:.25 C#5:.25 D5:.25 A#4:.25 G4:.5 A#4:.5 | F#5:.25 F5:.25 F#5:.25 C#5:.25 A#4:.5 C#5:.5 G5:.25 F#5:.25 G5:.25 D5:.25 B4:.5 D5:.5 | G4:.25 A4:.25 B4:.25 C5:.25 D5:.25 E5:.25 F5:.25 F#5:.25 G5:1',.8,.2)
umpa(B,'E2/G3+B3 B1/G3+B3 A1/A3+C4 D#2/A3+C4 F2/A3+C4 C2/A3+C4 A#1/A#3+D4 D2/A#3+D4 F#2/A#3+C#4 C#2/A#3+C#4 G2/B3+D4 D2/B3+D4 G1/B3+F4 G1/B3+F4 G1/D4+F4');vur(B,16,'BtttTtrt',.45)
cal(trombon,B,'r:8 F#3:.5 r:.5 F#3:.5 r:.5 G3:.5 r:.5 G3:.5 r:.5 G3:3',.6,-.3);yuvar(44.1,45.35,lambda:timp(43,.5),.15,.7,.07)
# 7) 45,4-53,1 parlak zafer (do majör), tam takım
B=vurus(45.42,52.9,16)
cal(pirinc,B,'G4:.5 C5:1 E5:.5 D5:.75 C5:.25 D5:1 | E5:1.5 G5:.5 F5:.5 E5:.5 D5:1 | C5:.5 F5:1 A5:.5 G5:.75 F5:.25 E5:1 | D5:.5 E5:.5 F5:.5 B4:.5 C5:2',1,-.2)
cal(pirinc,B,'E4:.5 G4:1 C5:.5 B4:.75 A4:.25 B4:1 | C5:1.5 E5:.5 D5:.5 C5:.5 B4:1 | A4:.5 C5:1 F5:.5 E5:.75 D5:.25 C5:1 | A4:.5 C5:.5 D5:.5 G4:.5 G4:2',.7,.25)
cal(yayli,B,'C4+E4+G4:2 G3+D4+B4:2 A3+E4+C5:2 G3+D4+B4:2 F3+C4+A4:2 C4+G4+E5:2 F3+A3+D4:1 G3+B3+F4:1 C4+E4+G4:2',.9,0,1.1)
cal(trombon,B,'C3:2 G2+D3:2 A2+E3:2 G2+D3:2 F2+C3:2 C3+G3:2 D3:1 G2:1 C3+G3:1.5',.8,.1)
umpa(B,'C2/E3+G3 G1/E3+G3 G1/D3+G3 D2/D3+G3 A1/E3+A3 E2/E3+A3 G1/D3+G3 B1/D3+G3 F2/F3+A3 C2/F3+A3 C2/E3+G3 E2/E3+G3 D2/F3+A3 G1/F3+B3 C2/E3+G3 C2/r',.85,.3);vur(B,15,'BttrT.ttB.trTtrt',.45)
for b in(0,4,8,14): put(M,zil(1.8),B(b),.9,.2);put(M,timp(36 if b!=4 else 45),B(b),.9)
# 8) 53,1-58 kibirli mini fanfar (re majör), iki takımla
B=vurus(53.15,57.35,8)
cal(pirinc,B,'D4:.25 D4:.25 A4:.5 D5:.75 C#5:.25 D5:.5 F#5:.5 E5:1 | B4:.25 B4:.25 E5:.5 G5:.5 E5:.5 C#5:1 A4:1',.9,-.25);cal(fagot,B,'D3:.5 F#3:.5 A3:.75 G3:.25 F#3:.5 D3:.5 C#3:1 | E3:.5 G3:.5 B3:.5 G3:.5 A3:1 A2:.5',.9,.3,.7)
umpa(B,'D2/F#3+A3 A1/F#3+A3 B1/F#3+B3 A1/E3+A3 E2/G3+B3 G1/G3+B3 A1/E3+A3 A1/r',.8,.35);vur(B,7,'B.ttTrtt',.42)
for m,p in((62,-.3),(66,0),(69,.3),(74,.1)): put(M,pirinc(m,.55),57.36,.6,p)
put(M,tuba(38,.5),57.36,1);put(M,timp(38),57.36,.9);put(M,timp(38),57.72,.7)
# 9) 58-62 yavaşlayıp kısılır: seyrek pizzicato, tek nota tremolo; sonra sessizlik
for i,(x,m) in enumerate(((58.95,50),(59.25,49),(59.65,48),(60.15,47),(60.85,46))): put(M,pizz(m),x,1-.13*i,-.1)
t=T(3.1);x=harm(hz(70),3.1,9,lambda h,f:1/h**1.2*np.exp(-f/3000))*(.45+.55*np.abs(np.sin(np.pi*11*t)))*(.3+.7*(t/3.1))*env(len(t),.8,.12);put(M,x,58.85,.17,-.15);put(M,x,58.863,.17,.2)
SUS.append((61.98,62.84))
# bitiş: pıt pıt ... plonk
for x,m in((63.15,74),(63.3,77)): put(M,pizz(m),x,.9,.1)
for m,g in((38,1.3),(50,1),(57,.5)): put(M,pizz(m),64.3,g,0)
put(M,tuba(38,.16),64.3,.9);put(M,tahta(520),64.3,.5)

# ---- EFEKTLER
def gum(b=1): t=T(1.5);return (np.sin(TP*np.cumsum(44+75*np.exp(-t*22))/S)*np.exp(-t*4)+.5*np.sin(TP*np.cumsum(110+60*np.exp(-t*25))/S)*np.exp(-t*8)+flt(nz(1.5),[120,1400],'band')*np.exp(-t*20)*1.3*b+flt(nz(1.5),300)*np.exp(-t*5))*np.minimum(1,t/.003)
def hisir(d,yog=26): # kâğıt hışırtısı: kısa kırışmalar
    n=len(T(d));y=flt(nz(d),[1200,5500],'band')*dal(n,9)**3*.5
    for i in range(int(d*yog)):
        q=rng.uniform(.012,.05);b=flt(nz(q),[900,6500],'band');b=b*np.exp(-T(q)*70)*rng.random()**1.5*2.2;k=int(rng.random()*(n-len(b)-1));y[k:k+len(b)]+=b
    return y*env(n,min(.15,d*.2),min(.3,d*.3))
def kat(v=1,lo=500): t=T(.16);return (flt(nz(.16),[lo,5000],'band')*np.exp(-t*48)+np.sin(TP*210*t)*np.exp(-t*50)*.5)*np.minimum(1,t/.0015)*v  # kâğıt tak/şap
def yirt(d): n=len(T(d));t=T(d);y=flt(nz(d),[700,5200],'band')*(.3+.7*(np.sin(TP*np.cumsum(np.linspace(55,120,n))/S)>.1))*dal(n,40)*np.linspace(.4,1,n);return y*env(n,.02,.05)
def tok(f=320): t=T(.16);return (np.sin(TP*f*t)*np.exp(-t*32)+.6*np.sin(TP*f*2.3*t)*np.exp(-t*50)+flt(nz(.16),[400,2000],'band')*np.exp(-t*90)*.6)*np.minimum(1,t/.0015)
def pit(f=700): t=T(.11);return np.sin(TP*np.cumsum(f*(1+.9*np.minimum(1,t/.05)))/S)*np.exp(-t*38)*np.minimum(1,t/.003)
def pop(f=420): t=T(.13);return (np.sin(TP*np.cumsum(f*(1+1.6*np.minimum(1,t/.045)))/S)*np.exp(-t*30)+flt(nz(.13),[800,3000],'band')*np.exp(-t*160)*.5)*np.minimum(1,t/.002)
def can(f=1318,d=1.1,v=1): t=T(d);return sum(g*np.sin(TP*f*r*t)*np.exp(-t*k) for r,g,k in((1,1,4),(2.76,.4,8),(5.4,.16,16)))*np.minimum(1,t/.002)*env(len(t),.001,.2)*v
def boing(): t=T(.75);return sum(np.sin(h*TP*np.cumsum(165*(1+.55*np.exp(-t*3)*np.sin(TP*9.5*t)+.3*t))/S)/h for h in range(1,6))*np.exp(-t*4.5)*np.minimum(1,t/.004)
def gicir(d): # tahta gıcırtısı: takıl-kay
    n=len(T(d));f=np.interp(T(d),[0,d*.5,d],[48,95,40])*(.8+.4*dal(n,7));w=np.diff(np.floor(np.cumsum(f)/S),prepend=0)
    return sum(g*flt(w,[c*.93,c*1.07],'band') for c,g in((430,1),(810,.8),(1350,.45)))*(.3+.7*dal(n,6))*env(n,.08,.2)
def metal(): t=T(1.2);return (sum(g*np.sin(TP*f*t+f)*np.exp(-t*k) for f,g,k in((212,1,5),(347,.8,6),(561,.7,8),(893,.5,11),(1410,.35,16),(2230,.2,26)))+flt(nz(1.2),[500,4000],'band')*np.exp(-t*60)*1.4)*np.minimum(1,t/.0015)*env(len(t),.001,.2)
def cekic(): t=T(.4);return (sum(g*np.sin(TP*f*t)*np.exp(-t*k) for f,g,k in((1180,.5,20),(1890,.35,26),(260,1,26)))+flt(nz(.4),[400,3500],'band')*np.exp(-t*80)*1.2)*np.minimum(1,t/.0012)
def tik(f=1500): t=T(.04);return (np.sin(TP*f*t)*np.exp(-t*140)+flt(nz(.04),[1500,5000],'band')*np.exp(-t*220)*.6)*np.minimum(1,t/.0008)
def vus(d,a=400,b=2600): # havayı yaran örtü
    n=len(T(d));u=np.linspace(0,1,n);o=np.sin(np.pi*u);x=nz(d);return (flt(x,[a,a*2],'band')*(1-o)+flt(x,[b*.5,b],'band')*o)*o**1.5
def islik(d,f0,f1): n=len(T(d));t=T(d);f=np.geomspace(f0,f1,n)*(1+.012*np.sin(TP*7*t));return (np.sin(TP*np.cumsum(f)/S)+.15*np.sin(2*TP*np.cumsum(f)/S))*env(n,.03,.05)
UN={'o':((480,110,1),(850,130,.5),(2500,300,.06)),'a':((750,140,1),(1250,180,.6),(2600,350,.12)),'e':((520,110,1),(1850,220,.45),(2600,300,.15)),'m':((280,90,1),(1000,200,.08))}
def kalabalik(d,ses='oaem',n=16,hece=4.5,kavis=None,lo=105,hi=260): # kişi kişi sentez; kavis(u): perde çarpanı
    t=T(d);u=t/d;y=np.zeros((2,len(t)))
    for i in range(n):
        f=np.exp(rng.uniform(np.log(lo),np.log(hi)))*(1+.22*(dal(len(t),3.5)-.5) if hece else 1+.03*(dal(len(t),2)-.5))
        if kavis is not None: f=f*kavis(u)
        x=0
        for j in range(3 if hece else 1):
            vw=UN[ses[rng.integers(len(ses))]];g=harm(f,d,18,lambda h,q:(form(q,vw)+.02)/h**.35,.008,rng.uniform(4.5,6.5));x=x+g*(dal(len(t),hece)**2 if hece else 1)
        x=np.roll(x*env(len(x),.1,.1),0);s=int(rng.uniform(0,.1)*S);x=np.concatenate([np.zeros(s),x])[:len(t)];p=rng.uniform(-.8,.8);y[0]+=x*np.sqrt(1-p);y[1]+=x*np.sqrt(1+p)
    return y
def fx2(y,t,db):
    g=VL*10**(db/20)/rms(KW(np.pad(y.mean(0),(0,4000))),.15).max();k=int(t*S)
    F[:,k:k+y.shape[1]]+=y*g
# 1 takvim düşüşü
fx(gum(1.4),.28,-3);fx(hisir(2.7),2.3,-12,.25);fx(hisir(.7,40),1.65,-9,-.3)
# 2 zıplayan levha, alnına yapışan kâğıt
x=11.3;d=.5
for i in range(7): fx(tok(300+22*i),x,-9-i*1.1,-.3+.12*i);x+=d;d*=.74
fx(kat(1.2,350),13.4,-3);fx(tok(190),13.4,-9)
# 3 köy
y=kalabalik(2.05,'oaeae',20,5.5,None,130,340);k=int(.03*S);y[:,-k:]*=np.linspace(1,0,k);fx2(y,13.97,-9)
fx(pit(760),16.4,-5);fx(boing(),17.9,-9,.2);fx(gicir(1.25),19.25,-4,-.2);fx(tok(240),20.48,-8,.3)
# 4 rahipler
t=T(.25);fx((flt(nz(.25),[300,3200],'band')*np.exp(-t*70)+np.sin(TP*145*t)*np.exp(-t*28))*np.minimum(1,t/.001),21.8,-4)
for i in range(7): fx(pizz((62,65,61,64,60,63,59)[i]-12),23.05+i*.3,-12,-.5+.15*i)
for i in range(6): fx(kat(1,700),25.75+i*.3,-10,-.4+.16*i)
for x in(28.2,28.7,29.2): fx(yirt(.24),x,-10,.3)
fx(islik(.52,1500,330),29.4,-9,.1);fx(tok(130),29.95,-5,.1);fx(kat(.7,300),29.95,-9)
# 5 gök bilimci
for i in range(8): fx(tok(rng.uniform(260,520)),32.4+.11*i**.85+rng.uniform(0,.02),-10-i*.5,rng.uniform(-.6,.6))
fx(hisir(.9,45),32.45,-11);fx(metal(),36.2,-2)
# 6 çekiç, sayaç, kalabalık
for x in(37.38,37.9,38.43): fx(cekic(),x,-8 if x<38.4 else -5,.2)
def tiktik(a,z,i0,i1):
    x=a;i=0
    while x<z: u=(x-a)/(z-a);fx(tik(1500+350*u+120*(i%2)),x,-12,.25*(-1)**i);x+=i0+(i1-i0)*u;i+=1
tiktik(39.2,39.65,.075,.05);tiktik(39.9,40.56,.07,.028)
fx(can(1568),40.6,-5);fx2(kalabalik(1.0,'o',18,0,lambda u:np.interp(u,[0,.35,1],[.88,1.18,.9])),40.72,-5)
y=kalabalik(3.3,'aeo',18,7.5,None,140,360)
for i in range(44): b=tok(rng.uniform(95,170))*rng.uniform(.5,1)*3;k=int((i*.073+rng.uniform(0,.03))*S);b=b[:y.shape[1]-k];y[rng.integers(2),k:k+len(b)]+=b
fx2(y*env(y.shape[1],.25,.35),41.7,-12);fx(hisir(.5,50),43.9,-9,.4);fx(kat(1),43.95,-8,.4)
# 7 yeni düzen
fx(vus(.55),45.8,-9)
for i in range(10): fx(can((1568,1760,2093,2349,2637)[i%5]*(1+(i>4)*.5),.7),46.4+i*.055,-15-i*.4,-.6+.13*i)
y=kalabalik(1.5,'aae',20,0,lambda u:np.interp(u,[0,.3,1],[.95,1.25,1.1]),150,340);al=np.zeros_like(y)
for i in range(120): b=flt(nz(.03),[700,3200],'band')*np.exp(-T(.03)*150);k=int(rng.random()**.8*(y.shape[1]-len(b)));al[rng.integers(2),k:k+len(b)]+=b*rng.uniform(.5,1)
fx2((y/y.std()+al/al.std()*.5)*env(y.shape[1],.15,.5),46.5,-11)
fx(gum(.6)[:int(.5*S)]*env(int(.5*S),.001,.2),48.5,-7);fx(can(1046,.8),48.5,-11)
for i,x in enumerate((49.55,49.95,50.35,50.75)): fx(pop(330*(1,1.125,1.25,1.5)[i]),x,-5 if i==0 else -8,-.45+.3*i)
fx(can(2093,.9),51.2,-10,.3)
# 8 adını taşıyan ay
fx(pit(620),53.57,-8);fx(gum(1.2),56.25,-3);fx(can(1760,1.0),57.8,-8,.2)
# 9 Mart
x=58.95;i=0
while x<60.5: fx(kat(.8,900)*np.minimum(1,T(.16)/.006),x,-10+.25*i*.6,.15*(-1)**i);x+=.035+.25*((x-58.95)/1.6)**2.2;i+=1
t=T(.3);g=np.sin(TP*np.cumsum(np.interp(t,[0,.07,.12,.2,.3],[210,120,110,330,420]))/S)*np.interp(t,[0,.02,.09,.12,.17,.24,.3],[0,1,.5,.15,1,.3,0]);fx(g+flt(nz(.3),[300,900],'band')*.08*env(len(t),.02,.2),61.3,-6)
for i in range(5): fx(pizz((50,53,49,52,48)[i]),63.7+i*.16,-9,-.5+.2*i)

# ---- YANKI, DENGE
def ir(d,k,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k);x=flt(flt(x,lp),250,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w): return np.stack([X[c]+w*fftconvolve(X[c],h[c])[:U] for c in(0,1)])[:,:N]
M=flt(rev(M,ir(1.5,4.2,4200),.3),40,'high');F=flt(rev(F,ir(.9,7,4000),.12),36,'high')
fs,v=wavfile.read(A[1]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v
if fs!=S: v=resample_poly(v,S//np.gcd(S,fs),fs//np.gcd(S,fs))
v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.12*flt(v,3200,'high')
r=rms(v,.06);kon=maximum_filter1d((r>r.max()*.07).astype(float),int(.12*S));on=yum(kon,.16);m=kon>.5
v*=VL/np.sqrt(np.mean(KW(v)[m]**2));c=rms(v,.25);v*=np.minimum(1,np.percentile(c,85)/c)**.4
# müzik: bölüm düzeyi eşitlenir, konuşmada kısılır, boşlukta yükselir
br=np.sqrt((rms(KW(M[0]),1.1)**2+rms(KW(M[1]),1.1)**2)/2);ref=np.percentile(br,70)
oto=np.interp(np.arange(N)/S,[0,5.9,14,16,16.4,17.1,21.6,29.9,36.9,45.4,53.1,58,58.6,61.9,62.8,D],[0,1,1,1,2,-1,-1,-1.5,0,2,1,0,-2.5,-3,0,0])
M*=VL/ref*np.clip((ref/br),.3,4)**.7*10**((-21.5*on-5.5*(1-on)+oto)/20);F*=10**(-4.5*on/20)
for a,z in SUS: # gerçek sessizlik
    i,j=int(a*S),int(z*S);k=int(.03*S);M[:,i:j]*=np.concatenate([np.linspace(1,0,k),np.zeros(j-i-2*k),np.linspace(0,1,k)])
for X,o in((M,.35),(F,.3)): X-=flt(X,[1000,4200],'band',1)*o*on  # ünsüzlere yer
fon=M+F;p=rms(KW(fon.mean(0)),.06);tv=VL*10**((-11*on-0*(1-on))/20);g=np.minimum(1,tv/p)**.85;fon=fon*yum(-maximum_filter1d(-g,int(.03*S)),.04)
fo=np.ones(N);k=int(.18*S);fo[-k:]=np.cos(np.linspace(0,np.pi/2,k));fon*=fo;X=fon+v
def lufs(X):
    y=KW(X);w=int(.4*S);c=np.cumsum(np.pad((y**2).sum(0),(1,0)));k=np.arange(0,X.shape[1]-w,int(.1*S));p=(c[k+w]-c[k])/w;q=p[p>10**((-70+.691)/10)];q=q[q>q.mean()*.1];return -.691+10*np.log10(q.mean())
def tepe(X): return 20*np.log10(max(np.abs(resample_poly(x,4,1)).max() for x in X))
def sinir(X,c): a=maximum_filter1d(np.abs(X).max(0),int(.006*S));g=np.minimum(1,c/np.maximum(a,1e-9));h=np.hanning(int(.005*S));return X*np.minimum(1,fftconvolve(g,h/h.sum(),'same'))
gn=10**((-14-lufs(X))/20);tv=.805
for _ in range(5): Y=sinir(X*gn,tv);gn*=10**((-14-lufs(Y))/20)
Y=sinir(X*gn,tv)
def yaz(p,x): wavfile.write(p,S,np.round(np.clip(x.T,-1,1)*32767).astype(np.int16))
yaz(A[2],Y)
if A[3]: yaz(A[3],fon*gn)
# ---- ÖLÇÜM
db=lambda x:20*np.log10(x);a=db(rms(KW(v),.4)/rms(KW(fon.mean(0)),.4))
print(f'süre {N/S} sn | LUFS {lufs(Y):.2f} | gerçek tepe {tepe(Y):.2f} dB | ses-fon farkı medyan {np.median(a[m]):.1f} p5 {np.percentile(a[m],5):.1f} dB')
print('satır satır fark:',' '.join(f"{np.median(a[int(l['s']*S):int(l['e']*S)][m[int(l['s']*S):int(l['e']*S)]]):.0f}" for l in TJ['L']))
rm,rf=rms(KW(M.mean(0)),.1),rms(KW(F.mean(0)),.1);q=np.diff(np.pad(m.astype(int),1),1);i0=np.r_[0,np.where(q==-1)[0]];i1=np.r_[np.where(q==1)[0],N]
print('boşluklar (müzik/efekt, konuşma ort. göre dB):',' '.join(f'{x/S:.1f}-{y/S:.1f}:{db(rm[x:y].mean()/VL):.0f}/{db(rf[x:y].max()/VL):.0f}' for x,y in zip(i0,i1) if y-x>.3*S))
print('işlem süresi',round(time.time()-t0,1),'sn')
