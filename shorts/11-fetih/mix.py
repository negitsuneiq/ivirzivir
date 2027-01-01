# python mix.py [ev.json timing.json ses/voice.wav mix.wav]  -> 48 kHz stereo mix.wav + mix_fon.wav (yalnız müzik+efekt). Ses yerine '-' verilirse yalnız fon.
# Her ses kodla sıfırdan üretilir; bütün ezgiler bu video için yazıldı. Olay anları ev.json'dan adıyla, kelime anları timing.json'dan okunur.
import json,sys,time,functools,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
t0=time.time();A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000;E=json.load(open(A[0]));TJ=json.load(open(A[1]));D=TJ['dur'];N=int(D*S);U=N+S*5;TP=2*np.pi;rng=np.random.default_rng(1453);VL=.1
SH=E['SHOTS']+[D]
if len(SH)!=25: print('UYARI: çekim sayısı değişmiş, müzik bölümlerini denetle:',len(SH)-1)
def at(i,w,n=0): return [x[1] for x in TJ['L'][i]['w'] if x[0].replace('I','ı').replace('İ','i').lower().startswith(w)][n]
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
def osc(f,amps): # f: frekans eğrisi, amps: (kat, güç)
    ph=TP*np.cumsum(f)/S;return sum(g*np.sin(h*ph+h*h*.7)*np.clip((7500-h*f)/2000,0,1) for h,g in amps if h*f.min()<7500)
def zurna(f,a): # çift kamış: geniz sesi, tizi törpülü
    f=f*(1+.005*(yum(dal(len(f),17),.03)-.5));x=osc(f,[(h,1/h**.55) for h in range(1,15)])
    return (flt(x,[850,1500],'band',1)+.75*flt(x,[1900,2900],'band',1)+.12*flt(x,700))*a*.24
def ney(f,a): # kamış üfleme, çok soluklu
    n=len(f);return (osc(f,((1,1),(2,.28),(3,.3),(4,.05),(5,.07)))*(.85+.15*dal(n,7))+flt(rng.standard_normal(n),[700,2600],'band')*.2*(1.5-a))*a*.3
def fagot(f,a): # komik bas kamış
    x=osc(f,[(h,1/h**.4) for h in range(1,20)]);return (flt(x,[330,620],'band',1)+.35*flt(x,[1000,1500],'band',1)+.25*flt(x,300))*a*.34
def cizgi(f,B,s,g=1,p=0,kis=.94,tr=0,b=0,sus=1): # tek solukta ezgi; notalar kayarak bağlanır
    L=[k.split(':') for k in s.split() if k!='|'];a0=B(b);n=int((B(b+sum(float(u) for _,u in L))-a0+.12)*S);P=np.zeros(n);G=np.zeros(n);son=None
    for q,u in L:
        i,j=int((B(b)-a0)*S),int((B(b+float(u))-a0)*S);b+=float(u);d=(j-i)/S
        if q=='r': P[i:]=son or 60;continue
        m=nota(q)+tr
        if son is None: P[:]=m
        P[i:]=m;t=np.arange(j-i)/S;son=m
        if sus and d>.3: P[i+int(.05*S):i+int(.11*S)]+=1.5  # çarpma süsü
        if d>.25: P[i:j]+=.2*np.sin(TP*5.6*t)*np.clip((t-.12)/.2,0,1)
        e=i+int((j-i)*kis);G[i:e]=(.8+.2*np.exp(-t*8))[:e-i];G[max(i,e-int(.02*S)):e]*=.4
    put(M,f(hz(yum(P,.032)),yum(G,.035)),a0,g,p);return b
def kay(f,m0,m1,d,us=1,v=0): t=T(d);return f(hz(m0+(m1-m0)*(t/d)**us+v*np.sin(TP*7*t)),env(len(t),.03,.08)*.9)
def tin(m,d,hs,sn,sh,vur,g): # çekilen/vurulan ses ailesi
    t=T(d);f=hz(m);return (sum(a*np.sin(TP*f*h*t+h)*np.exp(-t*(sn+h*sh)) for h,a in hs if f*h<7500)+flt(nz(d),[300,2000],'band')*np.exp(-t*130)*vur)*np.minimum(1,t/.0018)*env(len(t),.001,d*.25)*g
@functools.lru_cache(None)
def ud(m): return tin(m,1.,[(h,np.sin(np.pi*h*.17)/h**.8) for h in range(1,14)],3.2,1.7,.3,.8)
@functools.lru_cache(None)
def piz(m): return tin(m,.55,[(h,np.sin(np.pi*h*.3)/h) for h in range(1,11)],9,3.2,.35,.9)
@functools.lru_cache(None)
def kanun(m): return tin(m-.04,1.3,[(h,.8/h**1.1) for h in range(1,9)],3,1.6,.1,.32)+tin(m+.04,1.3,[(h,.8/h**1.1) for h in range(1,9)],3,1.6,.1,.32)
@functools.lru_cache(None)
def oyuncak(m): return tin(m,.9,((1,1),(3,.22),(5.4,.1)),6,2.2,.08,.45)  # oyuncak piyano
@functools.lru_cache(None)
def tuba(m): t=T(.42);x=osc(hz(m)*(1-.03*np.exp(-t*50)),[(h,1/h**1.1) for h in range(1,9)]);return x*env(len(t),.012,.2)*np.exp(-t*3.5)*.55
@functools.lru_cache(None)
def mizika(m,d): # körüklü: iki ayrı akortlu dil
    t=T(d);return sum(flt(osc(hz(m+c)*np.ones(len(t)),[(h,1/h**.75) for h in range(1,13)]),[350,2400],'band',1) for c in(-.07,.07))*env(len(t),.02,.05)*(.9+.1*np.sin(TP*5*t))*.17
@functools.lru_cache(None)
def boru(m,d): # toplu bakır: üç boru, yumuşak atak, açılan tını
    t=T(d);o=.35+.65*np.minimum(1,t/.14)*np.exp(-t*.5);r=0
    for c in(-.06,0,.07):
        x=osc(hz(m+c)*(1-.012*np.exp(-t*35)+.0025*np.sin(TP*5*t+c*40)),[(h,1/h**.9) for h in range(1,13)]);r=r+flt(x,650)*(1-o)+flt(x,1900)*o
    return r*env(len(t),.045,min(.2,d*.35))*.13
@functools.lru_cache(None)
def yay(m,d): # yaylı topluluğu
    t=T(d);x=sum(osc(hz(m+c)*(1+.003*np.sin(TP*(4.6+c*3)*t+c*30)),[(h,1/h) for h in range(1,12)]) for c in(-.09,-.03,.04,.1));return flt(x,2300)*env(len(t),min(.22,d*.3),min(.35,d*.35))*.075
def titrek(m,d,g0=.2,g1=1,h=12): d=round(d,3);t=T(d);return yay(m,d)*(.3+.7*np.abs(np.sin(np.pi*h*t)))*np.linspace(g0,g1,len(t))*2
@functools.lru_cache(None)
def dum(b=1.): # davul, tokmak; b büyüdükçe kös
    t=T(.55*b);f=TP*np.cumsum((74+70*np.exp(-t*42))/b**.5)/S;return (np.sin(f)*np.exp(-t*8/b)+.4*np.sin(1.62*f)*np.exp(-t*13/b)+flt(nz(.55*b),[140,800/b],'band')*np.exp(-t*48)*.7)*np.minimum(1,t/.003)*env(len(t),.001,.1)
def cub(v=1): t=T(.1);return (np.sin(TP*330*t)*np.exp(-t*60)*.5+flt(nz(.1),[700,3600],'band')*np.exp(-t*75)*.8)*np.minimum(1,t/.0015)*v*.5  # davulun çubuk yüzü
def zil(d=1.7,g=1): t=T(d);return flt(nz(d),[1800,6500],'band')*np.exp(-t*2.8)*np.minimum(1,t/.02)*env(len(t),.001,.5)*.2*g
def kutuk(m=62,v=1): t=T(.2);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*34)+.5*np.sin(TP*f*2.57*t)*np.exp(-t*55)+.18*np.sin(TP*f*4.9*t)*np.exp(-t*90)+flt(nz(.2),[250,1500],'band')*np.exp(-t*85)*.5)*np.minimum(1,t/.002)*env(len(t),.001,.05)*v*.7  # içi dolu kütük tıkırtısı
NT={c:i for c,i in zip('CDEFGAB',(0,2,4,5,7,9,11))}
def nota(s): return NT[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*int(s[-1])+12
def olcu(a,z,n,hiz=1): # a-z arasına n birim yayar; hiz>1: sona doğru hızlanır
    u=np.linspace(0,1,2000);c=np.concatenate([[0],np.cumsum(1/(1+(hiz-1)*u[:-1]))]);return lambda b:a+(z-a)*np.interp(b/n,u,c/c[-1])
def cal(f,B,s,g=1,p=0,kis=.95,tr=0,b=0): # "D5:1 r:2 A4+D5:3"; uzun sesli çalgılar süre alır
    for k in s.split():
        if k=='|': continue
        n,u=k.split(':');u=float(u)
        if n!='r':
            q=n.split('+')
            for j in q: m=nota(j)+tr;put(M,f(m,round((B(b+u)-B(b))*kis,3)) if f in(boru,yay,mizika) else f(m),B(b),g/len(q)**.6,p)
        b+=u
    return b
def vur(B,kal,g=.6,b=0,u=1,k=1.): # D düm, d hafif, t çubuk, k hafif çubuk, X düm+zil
    for i,c in enumerate(kal):
        x=B(b+i*u)
        if c in'DdX': put(M,dum(k),x,g*(.55 if c=='d' else 1.1))
        if c in'tk': put(M,cub(1 if c=='t' else .5),x,g,.2)
        if c=='X': put(M,zil(1.4,.8),x,g,-.2)

# ---- MÜZİK
e=E
# 1) "denizdeyiz": salınan 6/8 mızıka (sol majör)
B=olcu(.02,SH[1],18);DNZ='G4:2 B4:1 D5:2 E5:1 | D5:1 B4:1 G4:1 A4:3 | C5:1 E5:1 D5:1 F#4:1 A4:1 D5:1'
cal(mizika,B,DNZ,1,-.1);cal(oyuncak,B,'r:3 G5:1 r:2 | r:3 D5:1 F#5:1 A5:1 | r:6',.5,.35)
for i,(r,ak) in enumerate(((43,(59,62)),(43,(59,62)),(38,(57,60)),(45,(57,60)),(48,(60,64)),(38,(57,60)))):
    put(M,tuba(r),B(i*3),.9,-.05)
    for m in ak: put(M,mizika(m,.1),B(i*3+2),.5,.2)
vur(B,'d.kd.kd.kd.kd.kd.k',.5)
# şüphe: ezgi tökezler, körüğün havası kaçar, HOP
a,c=SH[1],e['acil'];q=(c-a)/5
for i,m in enumerate((67,66,65)): put(M,mizika(m,q*.55),a+i*q,.9-.1*i,-.1);put(M,piz(m-24),a+i*q,.9,.1)
put(M,kay(fagot,57,34,c-a-3*q-.03,1.6,.2),a+3*q,1,.1)
put(M,dum(1.5),c,1.3);put(M,tuba(31),c,1.1)
# 2) gizlice tırmanış: her adım bir yukarı, yarım geri
z=SH[3];B=olcu(SH[2],z,8);cal(piz,B,'D4:1 F4:1 E4:1 G4:1 F#4:1 A4:1 G#4:1 B4:1',1,-.2);cal(tuba,B,'D2:2 E2:2 F#2:2 G#2:2',.9,.1);cal(piz,B,'r:1 A3:2 B3:2 C#4:2 D#4:1',.6,.3);vur(B,'.k.k.k.k',.5)
# kaptana soru: çekingen fagot; "Çek!"te gümleme; telaşlı kürek
c=e['cek'];B=olcu(z+.05,c-.08,10);cizgi(fagot,B,'r:1 D3:1 F3:1 E3:1 G3:1.5 r:.5 | A3:1 G3:1 D#4:1.6 r:.4',.9,-.1,.8,sus=0);cal(piz,B,'D4:1 r:3 C#4:1 r:2 A4:1 r:2',.7,.3)
for m in(38,45,50,53): put(M,boru(m,.55),c,.7,(m-45)/30)
put(M,dum(1.8),c,.8);z=SH[4];B=olcu(at(1,'dedi'),z,8);cal(kanun,B,'A4:1 Bb4:1 C#5:1 D5:1 E5:1 F5:1 G5:1 A5:1',1,.2);vur(B,'dkdkdkdk',.5)
# 3) kuşatma: re hicaz, ağır davul, bakır ve yaylı
a,z=SH[4],SH[6];B=olcu(a,SH[5],8);KUS='D4:2 A4:1 G4:.5 A4:.5 | Bb4:1.5 A4:.5 F#4:1 G4:1'
put(M,zil(2.5),a,1,.2);cal(boru,B,KUS,1.05,-.15);cal(boru,B,'D3+F#3:4 | G2+D3:2 D3+A3:2',.8,.2);cal(yay,B,'D2+A2+D3:4 | G2+D3+Bb3:2 D2+A2+F#3:2',1.3,.1)
vur(B,'D..dD.d.'+'D..dDddd',.75,0,.5,1.7)
k=e['karaka'];B=olcu(SH[5],k,6);cal(boru,B,'G4:1 F#4:.5 Eb4:.5 D4:1.5 r:.5 | C4:.5 D4:.5 Eb4:1',1,-.15);cal(yay,B,'C2+G2+Eb3:2 D2+A2+F#3:2 C2+G2+C3:2',1.3,.1);vur(B,'D..dD...D.dd',.7,0,.5,1.7)
# dev gemiler: bemol iki üstünde kabaran tehdit
for m,x in((27,0),(39,-.3),(46,.3),(51,-.1),(55,.2)): put(M,titrek(m,z-k+.1,.4,1,9),k,.8,x)
B=olcu(k,z,4);cal(boru,B,'Eb3+Bb3:1.5 D3+A3:.5 Eb3+G3+Bb3:1.8',1,0);vur(B,'D.D.dddd',.7,0,.5,1.8)
# 4) Sultan'ın planı: ney yalnız, yaylı dem; "karadan"da bakırla altın gibi açılır
a,c,z=e['sultan'],e['cizgi'],SH[7];put(M,dum(2.),a,1);put(M,zil(2.2,.7),a,1)
for m,x in((38,0),(45,-.2),(50,.2)): put(M,yay(m,round(a-SH[6]+.3,3)),SH[6],1.1,x)
B=olcu(a,c,6);cizgi(ney,B,'A4:1.5 C5:.5 Bb4:1 A4:.5 G4:.5 | A4:1 F#4:1',1.15,.1);cal(yay,B,'D2+A2+D3+F#3:2 G2+D3+Bb3:2 | A2+E3+C#4:2',1.5,-.05,1.05);cal(boru,B,'D3:2 G2:2 A2:2',.6,-.2);vur(B,'D...d...D.dd',.6,0,.5,1.8)
B=olcu(c,z,4);cal(boru,B,'D4+A4:1 F#4+A4:.5 A4+D5:.5 D4+F#4+A4+D5:2',1.3,-.1);cal(yay,B,'D2+A2+F#3+A3:4',1.5,.1,1.05);cal(kanun,B,'D4:.25 F#4:.25 A4:.25 D5:.25 F#5:.25 A5:.25 D6:.5',.9,.3);vur(B,'X..dD...',.8,0,.5,1.7)
# 5) imece: çalışma ezgisi (la hüseyni havası), kütükler ritmin içinde
IM='A4:1 C5:.5 D5:.5 E5:1 D5:1 | C5:.5 D5:.5 B4:1 A4:2 | '
def imece(B,n,b=0,g=1):
    for i in range(b,b+n):
        put(M,kutuk((57,64,60,67)[i%4],.9 if i%2==0 else .6),B(i),g*.9,(-.35,.35)[i%2])
        if i%4==3: put(M,kutuk(69,.5),B(i+.5),g*.8,.1)
        if i%2==0: put(M,ud((33,40,36,40)[i//2%4]+(12 if i%4 else 12)),B(i),g,-.05)
        else:
            for m in(57,60,64): put(M,ud(m),B(i),g*.28,.3)
KT=e['kutuk']-.04+.142*np.arange(10)  # kütüklerin yere düştüğü anlar (s3.js: K0, KD, KS); ezginin temposu bunlara oturur
a,y=SH[7],SH[10];B=lambda b:np.interp(b,(0,7,11.5,16),(a,KT[0],KT[-1],y));imece(B,16);cal(ud,B,IM+'G4:.5 A4:.5 B4:.5 C5:.5 D5:1 B4:1 | C5:.5 B4:.5 G#4:1 A4:2',1.1,-.2,tr=0);cizgi(ney,B,'E5:4 | D5:2 C5:2 | D5:4 | B4:2 E5:2',.5,.25);vur(B,'D.k.d.k.D.k.d.kk',.6)
# kayış: müzik Kürdan'la kayar gider
c=e['kay'];x=e['yapis'];put(M,kay(fagot,45,57,c-y+.05,.6),y,.8)
B=olcu(c+.3,x-.05,12,1.7);cal(piz,B,'A5:1 G#5:1 G5:1 F#5:1 F5:1 E5:1 D#5:1 D5:1 C#5:1 C5:1 B4:1 A#4:1',.7,.2);vur(B,'kkkkkkkkkkkk',.4);put(M,tuba(33),x,1.2)
# kızak: ağırlık oturur, asılma, yürüyüş
a,c,z=SH[11],SH[12],SH[13];B=olcu(a,c,12);imece(B,12,0,.8);cal(boru,B,'A2+E3:3 r:1 | A3+E4:1.5 r:.5 G3+D4:1.5 r:.5 | A3+E4:1.5 r:.5 E3+B3+G#3:1.7',1,-.15);cal(ud,B,'r:3 E5:1 | C5:.5 D5:.5 E5:1 D5:.5 B4:.5 G4:1 | A4:.5 B4:.5 C5:1 B4:.5 C5:.5 D5:1',1.,.2);vur(B,'D...D.d.D.dd',.8,k=1.3)
B=olcu(c,z,10);imece(B,10,0,1.1);cizgi(zurna,B,IM+'D5:.5 C5:.5 B4:.5 G#4:.5',.75,-.1);cal(boru,B,'A3+E4:2 C4+G4:2 | D4+G4:1 E3+B3:1 A3+E4:2 | E3+B3:2',.7,.2);cal(ud,B,IM,.8,.3);vur(B,'DkdkDkdkDd',.7)
# 6) minik gemi: aynı ezgi oyuncak piyanoda; soru, sonra fagotun cevabı
a,c,z=SH[13],at(6,'ben'),at(6,'tabii');B=olcu(a,c,10);cal(oyuncak,B,IM+'D5:.5 B4:.5 G#4:1',1,.15,tr=12);cal(piz,B,'A3:1 E4:1 A3:1 E4:1 | G3:1 D4:1 A3:1 E4:1 | E3:1 B3:1',.9,-.2)
B=olcu(c,z,4);cal(piz,B,'E4:.5 A4:.5 C5:.5 D#5:1.5',1,.1);cizgi(fagot,B,'r:2.4 D#3:1.4',.5,-.2,sus=0)
h=e['hop'];B=olcu(z,h,4);cizgi(fagot,B,'E3:1 D#3:1 D3:1 A2:.8',1.1,0,.75,sus=0);put(M,piz(81),h+.02,.8,.2);B=olcu(h+.12,SH[14],4);cal(kanun,B,'E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 C#5:.5 E5:.5 G5:.5',1,.2);vur(B,'dddddddd',.6,0,.5)
# 7) HAVADA KÜREK: davul-zurna, 9/8 (2+2+2+3), re majör
a,z=SH[14],SH[15];B=olcu(a,z,18)
HV='A5:1 F#5:1 D5:1 E5:1 F#5:.5 G5:.5 A5:1 B5:1 G5:.5 A5:.5 F#5:1 | G5:1 E5:1 C#5:1 E5:1 A5:.5 G5:.5 F#5:1 E5:.5 C#5:.5 D5:2'
cizgi(zurna,B,HV,1.7,-.15,.93);cizgi(zurna,B,HV,.6,.35,.9);cal(kanun,B,HV,.7,.3)
cal(tuba,B,'D2:2 A2:2 D2:2 G2:3 | A2:2 E2:2 A2:2 D2:2 D2:1',1.1);cal(boru,B,'D3+A3+F#4:1.6 r:.4 A3+D4:1.6 r:.4 D3+A3:1.6 r:.4 G3+B3+D4:2.6 r:.4 | A3+C#4+E4:1.6 r:.4 E3+A3:1.6 r:.4 A3+E4:1.6 r:.4 D3+A3+F#4:2.8',.45,.1)
vur(B,'XkdkDkDdk'+'DkdkDkXdd',1,k=1.2);put(M,dum(1.4),e['davul'],1.2)
# 8) tarihçi: ciddi, ağır kanun ve ney; kitap açılınca dem
a,c,z=SH[15],e['kitap'],SH[16]
for m,x in((50,-.2),(57,.2)): put(M,yay(m,round(c-a,3)),a,.9,x)
put(M,kanun(62),a+.05,1);put(M,kanun(69),a+.35,.8,.2)
B=olcu(c,z,8);cal(yay,B,'D3+A3+F4:4 | G2+D3+Bb3:2 A2+E3+C#4:2',1.2);cal(kanun,B,'D4:.5 A4:.5 D5:.5 F5:.5 E5:1 D5:1 | Bb4:.5 D5:.5 G5:.5 F5:.5 E5:2',.9,-.25);cizgi(ney,B,'r:2 A4:2 | Bb4:1 A4:.5 G4:.5 A4:1.8',.7,.2)
# 9) zorlu yokuş; tepe; aşağı hızlanan koşu; Haliç
a,c,z=SH[16],SH[17],e['slap'];B=olcu(a,c,4)
for i,m in enumerate((38,39,40,41)): put(M,boru(m,.26),B(i),1,-.1);put(M,boru(m+7,.26),B(i),.8,.1);put(M,dum(1.5),B(i),.9);put(M,kay(fagot,m,m+1,.22),B(i)+.02,.6)
d=e['dusus'];put(M,titrek(69,d-c,.5,1,15),c,.9);put(M,titrek(75,d-c,.5,1,15),c,.7,.2)
B=olcu(d,z-.04,32,1.8);R='D5:1 C#5:1 Bb4:1 A4:1 '+'C#5:1 Bb4:1 A4:1 G4:1 '+'Bb4:1 A4:1 G4:1 F4:1 '+'A4:1 G4:1 F4:1 E4:1 '
cal(kanun,B,R,1,.2,tr=12);cal(kanun,B,R,1,.2,b=16,tr=7);cal(piz,B,R+R,.8,-.2);cal(tuba,B,'D3:4 C#3:4 Bb2:4 A2:4 G2:4 F2:4 E2:4 C#2:4',1);vur(B,'DkkkdkkkDkkkdkkkDkdkDkdkDdDdDdDd',.65)
z2=SH[19];B=olcu(z+.02,z2,7);put(M,zil(1.8),z,1);cal(boru,B,'A3+D4+A4:1 A3+F#4:.5 B3+G4:.5 D4+A4:1 D4+F#4+B4:1 D4+F#4+A4:2.6',1.2,-.1);cal(yay,B,'D2+A2+F#3+D4:3 G2+D3+B3:1 D2+A2+F#3:3',1.3,.1);vur(B,'D.dDd..',.8,k=1.5)
# 10) nöbetçi: sinsi pizzicato; ovuştururken durur
a,o,p,z=SH[19],e['ovus'],e['ovus2']+.5,SH[20];B=olcu(a+.05,o,4);cal(piz,B,'G3:.5 r:.5 Bb3:.5 D4:.5 C#4:1 r:.5 D4:.5',1.1,-.2);cal(tuba,B,'G2:2 D2:2',.7)
B=olcu(o,p,4);cal(piz,B,'r:2.6 C4:.4 Eb4:.4 F#4:.6',1,.1);B=olcu(p,z,7);cal(piz,B,'r:4 C5:.5 Bb4:.5 F#4:.5 G4:.5 D4:1',1.1,.1);cizgi(fagot,B,'r:4 G2:.5 Bb2:.5 C#3:.5 D3:1.2',.9,-.2,.7,sus=0);cal(tuba,B,'r:4 G2:2 D2:1',.7)
# savunma: iki yana koşuşan telaş (sol-sağ nöbetleşe)
a,z=SH[20],SH[21];B=olcu(a,z,16,1.15)
for i,s in enumerate(('G4:.5 A4:.5 Bb4:.5 G4:.5 ','D5:.5 C5:.5 Bb4:.5 A4:.5 ','G4:.5 Bb4:.5 D5:.5 G5:.5 ','F#5:.5 D5:.5 C5:.5 A4:.5 ')*2): cal(piz,B,s,1,(-.5,.5)[i%2],b=i*2,tr=0 if i<4 else 1)
cal(tuba,B,'G2:2 D2:2 G2:2 D2:2 G#2:2 D#2:2 G#2:2 A2:2',.9);vur(B,'d.kkd.kkd.kkdkkkd.kkd.kkdkkkdddd',.5,0,.5)
# 11) toplar: kararan dem, patlamadan önce sus
a,c,z=SH[21],e['atesle'],SH[22]
for m,x in((33,0),(45,-.2),(46,.2)): put(M,titrek(m,c-a-.12,.3,1,10),a,1,x)
for m,x in((38,0),(45,-.2),(50,.2)): put(M,yay(m,round(z-c-.35,3)),c+.4,1,x)
B=olcu(c+.5,z,4);vur(B,'d.dd',.5,k=1.5)
# 12) zafer: kuşatma ezgisi majöre döner, geniş bakır
a,c,z=SH[22],e['sevinc'],SH[23];B=olcu(a,c,4);put(M,zil(2.4),a,1.1,.2)
cal(boru,B,'D4+A4:1 D4+F#4+D5:1 E4+A4+C#5:.5 F#4+A4+D5:.5 G4+B4+E5:1',1.3,-.1);cal(yay,B,'D2+A2+F#3+D4:2 A2+E3+C#4:1 G2+D3+B3:1',1.6,.1,1.05);vur(B,'D.d.D.ddD.d.D.dd'[:8]+'D.d.DdDd',.9,0,.25,1.6)
B=olcu(c,z,4);put(M,zil(2.4),c,1.3,-.2);cal(boru,B,'A4+D5+F#5:1 G4+B4+E5:.5 A4+D5:.5 F#4+A4+D5:2',1.4,-.1);cal(boru,B,'D3+A3:1 G3:1 D3+A3:2',1,.2);cal(yay,B,'D2+A2+F#4+A4:1 G2+D3+B3:1 D2+A2+F#3+D4:2',1.7,.1,1.1);cal(kanun,B,'D5:.25 F#5:.25 A5:.25 D6:.25 B5:.25 G5:.25 A5:.25 F#5:.25 D5:1',.7,.3);vur(B,'D.ddD.d.X...d...',.9,0,.25,1.6)
# 13) akşam: ilk ezgi yavaş ve sıcak; düşüşte kesilir
a,z=SH[23],e['devril'];B=olcu(a+.1,z-.02,17)
cizgi(ney,B,DNZ.rsplit('|',1)[0]+'C5:1 B4:1 A4:1 B4:1 r:1',1,-.1,.96);cal(ud,B,'G2:1 D3:1 B3:1 D4:1 B3:1 D3:1 | D3:1 A3:1 F#3:1 D3:1 A3:1 C4:1 | C3:1 G3:1 E4:1 G2:1 B3:1',.9,.2);cal(yay,B,'G2+D3+B3:6 | D3+A3+F#3:6 | C3+G3+E4:3 G2+D3+B3:2',1.1,0,1.08);cal(mizika,B,'B3+D4:6 | A3+C4:6 | G3+E4:3 G3+D4:2',.35,.1)
q=e['fiskir'];k=min(q+.4,D-.72);put(M,piz(50),k,1.2,-.1);put(M,tuba(38),k,1);put(M,piz(55),k+.24,1.3,.1);put(M,tuba(31),k+.24,1.1);put(M,oyuncak(79),k+.24,.7,.2);put(M,oyuncak(83),k+.24,.5,.1)

# ---- EFEKTLER
def zar(d,f0,f1,k=12): t=T(d);return np.sin(TP*np.cumsum(f1+(f0-f1)*np.exp(-t*30))/S)*np.exp(-t*k)*np.minimum(1,t/.003)*env(len(t),.001,.05)
def gurp(f=900,k=45): t=T(.25);return (flt(nz(.25),[120,f],'band')*np.exp(-t*k)+zar(.25,140,60,20)*.5)*np.minimum(1,t/.003)
def esinti(d,f0,f1,us=1.2): # geçen hava: merkez frekansı kayan gürültü
    t=T(d);x=nz(d);w=t/d;return (flt(x,[f0*.6,f0*1.6],'band')*(1-w)+flt(x,[f1*.6,f1*1.6],'band')*w)*np.sin(np.pi*w**us)**1.5
def dalga(d,h=.45): n=len(T(d));return (flt(rng.standard_normal(n),[200,900],'band')+flt(rng.standard_normal(n),[900,2600],'band')*.35)*(.35+.65*yum(dal(n,h*3),.3))*env(n,.15,.15)
def damla(f): t=T(.11);return np.sin(TP*np.cumsum(f*(1+1.1*(t/.11)**2))/S)*np.exp(-t*32)*np.minimum(1,t/.004)
def sicra(b=1.,n=14): # suya düşme: derin "glup" + perde + damlalar
    d=1.1*b;t=T(d);x=flt(nz(d),[150,1100],'band')*np.exp(-t*7/b)*np.minimum(1,t/.012)+flt(nz(d),[1000,3800],'band')*np.exp(-t*5/b)*np.minimum(1,t/.07)*.45;y=zar(.35,190/b,70/b,11);x[:len(y)]+=y*.8
    for _ in range(n): q=damla(rng.uniform(450,1100));i=int(rng.uniform(.2,.85)*d*S);q=q[:len(x)-i];x[i:i+len(q)]+=q*rng.uniform(.08,.22)
    return x*env(len(x),.001,.3*b)
def gicir(d,f0=230,f1=300): # ahşap/halat gıcırtısı: takılıp kurtulan sürtünme
    t=T(d);f=(f0+(f1-f0)*t/d)*(1+.05*(dal(len(t),25)-.5))/7;ph=np.cumsum(f)/S%1;x=np.exp(-ph*9)-.11;return (flt(x,[300,800],'band')+.5*flt(x,[1000,1900],'band'))*np.sin(np.pi*t/d)*(.5+.5*dal(len(t),14))
def islik(f0,f1,d,us=1.3,v=.01): t=T(d);f=f0*(f1/f0)**((t/d)**us)*(1+v*np.sin(TP*9*t));return (osc(f,((1,1),(2,.12)))+flt(nz(d),[700,2400],'band')*.06)*env(len(t),.05,.08)
def boing(f=170,d=.5): t=T(d);return osc(f*(1+.5*t/d+.22*np.sin(TP*13*t)*np.exp(-t*4)),((1,1),(2,.5),(3,.3)))*np.exp(-t*6)*env(len(t),.004,.1)
def marti(): # uzakta martı
    d=.34;t=T(d);return flt(osc(850+450*np.sin(np.pi*(t/d)**.6),((1,1),(2,.6),(3,.25))),2600)*np.sin(np.pi*t/d)**.8
def keci(d=.68): # "meee": kapalı başlar, açılınca titrer
    t=T(d);w=np.clip((t-.06)/.05,0,1);q=.5+.5*np.sin(TP*(10.5-2*t/d)*t);x=osc((330-70*(t/d)**2)*(1+.11*w*(q-.5)),[(h,1/h**.15) for h in range(1,20)])
    return (flt(x,350)*(1-w)*.5+(.7*flt(x,[560,850],'band',1)+.9*flt(x,[1500,2100],'band',1)+.35*flt(x,[2500,3200],'band',1))*w*(.3+.7*q))*env(len(t),.03,.22)
def zincir(d,n): # iri halkalar: pes demir
    x=np.zeros(int((d+.5)*S));t=T(.4)
    for i in range(n): f=rng.uniform(260,520);q=sum(np.sin(TP*f*h*t)*np.exp(-t*(13+6*h))*g for h,g in((1,1),(2.76,.5),(5.4,.18)))*np.minimum(1,t/.002);k=int((i+rng.uniform(0,.5))/n*d*S);x[k:k+len(q)]+=q*rng.uniform(.5,1)
    return x
def heyy(d=.5,f=130,say=7): # kalabalık "hey": yumuşak ünlü kümesi
    t=T(d);r=0
    for _ in range(say): g=f*rng.uniform(.85,1.35);x=osc(g*(1+.12*np.sin(np.pi*np.minimum(1,t/d*1.3)))*(1+.01*np.sin(TP*5*t+g)),[(h,1/h**.6) for h in range(1,20)]);r=r+np.roll(x*env(len(t),.06,.2),int(rng.uniform(0,.04)*S))
    return (flt(r,[420,680],'band')+.4*flt(r,[1500,2100],'band'))*env(len(t),.05,.2)
def ovma(y): # yumuşak ovuşturma: kumaş sesi + pes, tombul "vık"
    t=T(.13);f=(330,450) if y else (450,330);a=np.sin(np.pi*t/.13);o=osc(np.linspace(*f,len(t)),((1,1),(2,.35),(3,.15)));return (o*.5+flt(nz(.13),[400,1500],'band')*.8)*a
def tik(f=700): t=T(.05);return (np.sin(TP*f*t)+.3*np.sin(TP*f*2.1*t))*np.exp(-t*90)*np.minimum(1,t/.002)
def adim(t,db,p,f=700): fx(gurp(f,80)[:int(.12*S)],t,db,p)
def parla(t,db,n=7):
    for i in range(n): put(F,oyuncak(74+(0,4,7,12,16,19,24)[i%7])*VL*10**(db/20)*1.2,t+i*.06,1,-.4+.8*i/n)
def kur(f,d=.34): # kürek gıcırtısı + savruluş
    x=esinti(d,350,800);y=gicir(d*.7,f,f*1.25);x[:len(y)]+=y*rms(x,.1).max()/rms(y,.1).max()*.8;return x
# sahte deniz: su, martı, kürek; HOP'ta hepsi susar, yerine kır böcekleri
c=e['acil'];fx(dalga(SH[1]+.5),0,-17);fx(marti(),.55,-20,.5);fx(marti(),.95,-23,.6);fx(marti(),2.6,-21,-.5)
fx(tik(1000),e['selam'],-20)
for i in range(3): fx(kur(210),.75+i*.95,-15,-.3);fx(sicra(.4,4),1.05+i*.95,-17,.3)
for i,x in enumerate((.18,.5)): t=T(.3);fx(flt(nz(.3),[500,2600],'band')*(.4+.6*dal(len(t),40))*np.sin(np.pi*t/.3),SH[1]+x,-12,(-.3,.3)[i])  # kürek çalıda
fx(esinti(.5,500,1400,2),c-.38,-9);fx(gurp(600,20),c,-4)
t=T(SH[3]-c-.3);cv=(np.sin(TP*17*t)>.1)*(np.sin(TP*1.6*t)>-.2);fx(np.sin(TP*3300*t)*yum(cv.astype(float),.012)*env(len(t),.1,.4),c+.15,-25,.4)
fx(keci(),e['kec']+.14,-9,.35)
# tırmanış
for i in range(3): fx(gicir(.5,150+25*i,210+25*i),SH[2]+.15+i*.8,-13,(-.3,.3,0)[i])
fx(esinti(SH[3]-SH[2],250,420),SH[2],-19);fx(gicir(.3,260,330),SH[3]+.05,-15,.2)
for x in(8.75,10.95): fx(tik(620),x,-19)
c=e['cek'];fx(heyy(.55,95,3),c+.05,-15);fx(esinti(.95,280,700,.8),c+.06,-10)
x=at(1,'dedi')
for i in range(5): fx(kur(260+20*i,.15),x+i*.15,-10,(-.4,.4)[i%2])
# kuşatma
fx(heyy(1.,110,9),SH[4]+.3,-20,-.3);q=e['devir']
for i,(x,g) in enumerate(((0,-5),(.13,-8),(.22,-9),(.36,-12),(.44,-14))): fx(kutuk(56+i*3)+gurp(800)[:len(T(.2))]*.6,q+x,g-1,.3)
q=e['zincir'];fx(zincir(.75,9),q,-9);fx(dalga(3.3),SH[5]+.2,-21);q=e['tok'];fx(gurp(500,26),q,-5);fx(zincir(.35,4),q+.03,-9,.2)
fx(zar(.9,70,52,3),e['karaka'],-14);fx(gicir(.9,90,130),e['karaka']+.1,-10,-.3);fx(gicir(.7,110,80),e['karaka']+.95,-13,.3);fx(islik(500,330,.2),at(2,'var')+.08,-17)
# plan
t=T(.5);fx(gurp(450,22),at(3,'denizden')+.05,-9);fx(zincir(.25,3),at(3,'denizden')+.05,-15)
c=e['cizgi'];fx(esinti(.9,500,1600),c,-13,.2);parla(c+.1,-17,7)
# yol: kazma, tokmak, kütük, yağ (ritim ızgarasında)
a,y=SH[7],SH[10];g=(y-a)/16
for i in range(0,6,2): t=T(.2);fx(flt(nz(.2),[500,2400],'band')*np.sin(np.pi*t/.2)**2*(.5+.5*dal(len(t),60)),a+i*g,-14,.4)
for i,x in enumerate((.3,.76,1.3)): fx(gurp(500,30),a+x,-9+i,-.3)  # tokmakla zıplama
for i,q in enumerate(KT): fx(kutuk(52+(0,7,2,9,4,11,5,12,7,14)[i])+zar(.2,120,70)*.5,q,-6-1.5*(i%2),-.4+.09*i)
q=e['yag'];t=T(.62);fx(flt(nz(.62),[250,900],'band')*env(len(t),.08,.2),q,-16)
for i in range(6): fx(damla(210+35*(i%3)),q+.02+i*.095,-9,.1)
# kayma: yumuşak ıslık, patinaj, şap
q,x=e['kay'],e['yapis'];fx(islik(400,700,.22,1),q,-12)
for i in range(8): adim(q+.22+i*.075,-12,(-.3,.3)[i%2],1400)
fx(islik(820,260,x-q-.84,1.1),q+.82,-14,.1);fx(esinti(x-q-.5,350,1000,2),q+.5,-12);fx(gurp(1500,24),x,-5);t=T(.25);fx(flt(nz(.25),[300,1800],'band')*np.exp(-t*16)*np.minimum(1,t/.01),x+.02,-7);fx(islik(300,620,.3),x+.38,-13)
# kızak
q=e['otur'];fx(gicir(.6,170,110),q-.55,-11);fx(gurp(420,14),q,-3);fx(kutuk(50),q+.03,-7);q=e['halat'];fx(heyy(.5,125),q,-10,-.2);fx(gicir(.7,240,380),q+.1,-11,.3);fx(heyy(.5,130),q+.78,-11,.2);fx(gicir(.5,260,420),q+.85,-13,-.3)
a,z=SH[12],SH[13];d=z-a;t=T(d);fx(flt(nz(d),[60,260],'band')*(.5+.5*np.abs(np.sin(np.pi*t/(d/10))))*env(len(t),.1,.2),a,-10)
for i in range(5): fx(gicir(.28,140+15*i,190+15*i),a+i*d/5+.1,-15,(-.3,.3)[i%2])
for i in range(9): adim(a+.25+i*.13,-15,.4-.09*i)
# minik gemi
q=at(6,'küçük');fx(islik(700,1250,.16,1),q+.02,-14);fx(gicir(.3,420,520),q+.3,-15)
for i,x in enumerate((0,.36,.7)): fx(esinti(.22,400,900),at(6,'hangi')+x,-13,(-.5,.5,0)[i])
fx(gicir(.35,380,300),at(6,'tabii'),-12);q=e['hop'];fx(boing(),q,-5);fx(gurp(700,40),q+.4,-7)
# havada kürek
q=e['yelken'];fx(esinti(.45,250,700,.7),q-.1,-7);fx(gurp(700,24),q+.12,-7);fx(gurp(300,12),e['davul'],-5)
for i in range(5): fx(kur(200,.4),e['davul']-.2+i*.45,-12,(-.5,.5)[i%2])
fx(heyy(.45,135,9),SH[15]-.42,-8)
# kitap
q=e['kitap'];fx(gicir(.35,180,240),q-.1,-14);fx(gurp(420,18),q+.25,-6)
for i in range(3): t=T(.2);fx(flt(nz(.2),[600,3000],'band')*np.sin(np.pi*(t/.2)**.7)**2,q+.5+i*.16,-15,.3-.3*i)
t=T(.9);fx(flt(nz(.9),[1200,3400],'band')*(np.sin(TP*4.5*t)**2)*env(len(t),.05,.2),q+1.15,-21,.3)
# yokuş
a=SH[16];
for i in range(3): fx(gicir(.42,130+25*i,190+30*i),a+.05+i*.46,-10,(-.2,.2,0)[i])
q,z=e['dusus'],e['slap'];d=z-q;t=T(d);fx(flt(nz(d),[70,420],'band')*(.3+.7*t/d)*(.6+.4*np.abs(np.sin(np.pi*np.cumsum(5+14*t/d)/S)))*env(len(t),.25,.05),q,-10);fx(islik(360,640,d*.8,1.,.015),q+.05,-20,.1);fx(esinti(d,300,1200,2.5),q,-11)
fx(sicra(1.5,26),z,-4);fx(sicra(.8,10),z+.4,-9,.4);fx(dalga(SH[20]-z),z+.5,-17);fx(heyy(.7,135,9),z+.62,-11,-.2)
# nöbetçi
t=T(.6);f=300*(1-.35*t/.6);x=osc(f,[(h,1/h**.9) for h in range(1,14)]);fx(flt(x,[400,1000],'band')*np.sin(np.pi*t/.6)**1.3,SH[19]+.02,-13,.3)
for n,q in enumerate((e['ovus']+.15,e['ovus2']+.5)):
    for i in range(4+n): fx(ovma(i%2),q+i*.15,-12+n,(-.15,.15)[i%2])
fx(tik(800),e['ovus2']+1.33,-10);fx(tik(950),e['ovus2']+1.45,-11)
# savunma
q=e['kos'];z=SH[21];n=int((z-q-.1)/.1)
for i in range(n): adim(q+i*.1,-12,.6*np.sin(i*.42),900)
c=q+1;  # iki nöbetçi toslar (s2.js: car)
fx(kutuk(67)+gurp(600)[:len(T(.2))],c,-5);fx(boing(230,.35),c+.03,-9);fx(zincir(.2,3),c+.05,-15,.2)
# toplar: fitil, derin ve yumuşak patlama, taş tozu, takla
q=e['atesle'];t=T(q-SH[21]);fx(flt(nz(q-SH[21]),[1300,3600],'band')*(.5+.5*dal(len(t),30))*env(len(t),.1,.05),SH[21],-20,-.3)
t=T(1.9);fx((np.sin(TP*np.cumsum(44+50*np.exp(-t*9))/S)*np.exp(-t*3)+.5*np.sin(TP*np.cumsum(88+60*np.exp(-t*12))/S)*np.exp(-t*5)+flt(nz(1.9),[50,420],'band')*np.exp(-t*3.2)*1.2)*np.minimum(1,t/.035)**1.5*env(len(t),.001,.6),q,-2)
t=T(.8);fx(flt(nz(.8),[300,1300],'band')*dal(len(t),35)**2*np.exp(-t*4)*np.minimum(1,t/.08),q+.35,-12,.4)
for i in range(3): fx(gurp(600,45),q+.3+i*.16,-7-i,-.4+.2*i)
# fetih: sevinç, martılar
q=e['sevinc'];fx(heyy(1.3,140,12),q+.05,-10,-.2);fx(heyy(1.1,170,9),q+.25,-13,.3)
for x,p in((.5,.5),(.85,.6),(1.3,-.5)): fx(marti(),q+x,-17,p)
# akşam: dingin su; kahramanca göğüs; devriliş
a,q,z=SH[23],e['devril'],e['slap2'];fx(dalga(D-a,.3),a,-20);fx(marti(),a+1.3,-22,-.6);fx(gicir(.5,150,120),a+.4,-20,.2);fx(gicir(.35,160,230),q-.5,-13)
fx(islik(1050,420,z-q+.02,1),q,-7);fx(sicra(1.15,16),z,-1);q=e['fiskir']
t=T(.45);fx((flt(nz(.45),[500,1900],'band')*np.minimum(1,t/.05)+flt(nz(.45),[1900,3600],'band')*.3)*(.7+.3*np.sin(TP*23*t))*env(len(t),.02,.2),q,-5,.15)
for i in range(4): fx(damla(520+110*(i*3%4)),q+.42+i*.11,-14,.3-.2*i)

# ---- YANKI, DENGE
def ir(d,k,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k);x=flt(flt(x,lp),250,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w): return np.stack([X[c]+w*fftconvolve(X[c],h[c])[:U] for c in(0,1)])[:,:N]
M=flt(rev(M,ir(1.6,4,3200),.3),40,'high');F=flt(rev(F,ir(.9,7,3800),.12),36,'high')
SES=A[2]!='-'
if SES:
    fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v
    if fs!=S: v=resample_poly(v,S//np.gcd(S,fs),fs//np.gcd(S,fs))
    v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.12*flt(v,3200,'high')
    r=rms(v,.06);kon=maximum_filter1d((r>r.max()*.07).astype(float),int(.12*S));on=yum(kon,.16);m=kon>.5
    v*=VL/np.sqrt(np.mean(KW(v)[m]**2));c=rms(v,.25);v*=np.minimum(1,np.percentile(c,85)/c)**.4
    fi=np.interp(np.arange(N)/S,[SH[2]-.1,SH[2],SH[3]-.1,SH[3]],[0,1,1,0]);v*=10**(2.5*fi/20)  # fısıltı biraz öne
else: v=np.zeros(N);on=np.zeros(N);m=on>.5
# müzik: bölüm düzeyi eşitlenir, konuşmada kısılır, boşlukta yükselir
br=np.sqrt((rms(KW(M[0]),1.1)**2+rms(KW(M[1]),1.1)**2)/2);ref=np.percentile(br,70)
OT=[(0,1),(SH[1],1),(SH[2],-3.5),(SH[3]-.1,-3),(SH[3]+.1,-.5),(SH[4]-.2,0),(SH[4]+.1,2),(SH[7]-.2,2),(SH[7]+.2,0),(SH[12],1),(SH[13],1),(SH[13]+.3,-1),(e['hop'],0),(SH[14],4.5),(SH[15]-.1,4.5),(SH[15]+.3,-2),(SH[16],0),(e['dusus'],1.5),(SH[19]-.1,2),(SH[19]+.2,-.5),(SH[21],0),(SH[22]-.1,0),(SH[22]+.1,3.5),(SH[23]-.2,3),(SH[23]+.5,-1.5),(e['devril'],-1),(D,-1)]
oto=np.interp(np.arange(N)/S,*zip(*OT))  # bölüm bölüm ek düzey (dB)
M*=VL/ref*np.clip(ref/br,.3,4)**.7*10**((-21*on-7.5*(1-on)+oto)/20);F*=10**(-4.5*on/20)
for a,z in((e['acil']+.35,SH[2]),(e['cek']-.1,e['cek']),(e['atesle']-.1,e['atesle']+.35),(e['devril'],e["fiskir"]+.3)): # gerçek duruşlar: müzik susar
    i,j=int(a*S),int(z*S);h=min(int(.03*S),(j-i)//3);M[:,i:j]*=np.concatenate([np.linspace(1,0,h),np.zeros(j-i-2*h),np.linspace(0,1,h)])
for X,o in((M,.35),(F,.3)): X-=flt(X,[1000,4200],'band',1)*o*on  # ünsüzlere yer
fon=M+F;p=rms(KW(fon.mean(0)),.06);tv=VL*10**((-13.5*on)/20);g=np.minimum(1,tv/p)**.85;fon=fon*yum(-maximum_filter1d(-g,int(.03*S)),.04)
fo=np.ones(N);h=int(.22*S);fo[-h:]=np.cos(np.linspace(0,np.pi/2,h));fon*=fo;X=fon+v
def lufs(X):
    y=KW(X);w=int(.4*S);c=np.cumsum(np.pad((y**2).sum(0),(1,0)));k=np.arange(0,X.shape[1]-w,int(.1*S));p=(c[k+w]-c[k])/w;q=p[p>10**((-70+.691)/10)];q=q[q>q.mean()*.1];return -.691+10*np.log10(q.mean())
def tepe(X): return 20*np.log10(max(np.abs(resample_poly(x,4,1)).max() for x in X))
def sinir(X,c): a=maximum_filter1d(np.abs(X).max(0),int(.006*S));g=np.minimum(1,c/np.maximum(a,1e-9));h=np.hanning(int(.005*S));return X*np.minimum(1,fftconvolve(g,h/h.sum(),'same'))
gn=10**((-14-lufs(X))/20);tv=.805
for _ in range(5): Y=sinir(X*gn,tv);gn*=10**((-14-lufs(Y))/20)
Y=sinir(X*gn,tv)
def yaz(p,x): wavfile.write(p,S,np.round(np.clip(x.T,-1,1)*32767).astype(np.int16))
yaz(A[3],Y);yaz(A[3].removesuffix('.wav')+'_fon.wav',fon*gn)
# ---- ÖLÇÜM
db=lambda x:20*np.log10(x);rm,rf=rms(KW(M.mean(0)),.2),rms(KW(F.mean(0)),.1)
if not SES: print(f'yalnız fon | süre {N/S} sn | LUFS {lufs(Y):.2f} | tepe {tepe(Y):.2f} dB');sys.exit()
a=db(rms(KW(v),.4)/rms(KW(fon.mean(0)),.4))
print(f'süre {N/S} sn | LUFS {lufs(Y):.2f} | gerçek tepe {tepe(Y):.2f} dB | ses-fon farkı medyan {np.median(a[m]):.1f} p5 {np.percentile(a[m],5):.1f} dB')
print('satır satır fark:',' '.join(f"{np.median(a[int(l['s']*S):int(l['e']*S)][m[int(l['s']*S):int(l['e']*S)]]):.0f}" for l in TJ['L']))
print('çekim: müzik ort/efekt tepe:',' '.join(f'{x:g}:{db(rm[int(x*S):int(y*S)].mean()/VL):.0f}/{db(rf[int(x*S):int(y*S)].max()/VL):.0f}' for x,y in zip(SH,SH[1:])))
q=np.diff(np.pad(m.astype(int),1),1);i0=np.r_[0,np.where(q==-1)[0]];i1=np.r_[np.where(q==1)[0],N]
print('boşluklar:',' '.join(f'{x/S:.1f}-{y/S:.1f}:{db(rm[x:y].mean()/VL):.0f}/{db(rf[x:y].max()/VL):.0f}' for x,y in zip(i0,i1) if y-x>.25*S))
print('işlem süresi',round(time.time()-t0,1),'sn')
