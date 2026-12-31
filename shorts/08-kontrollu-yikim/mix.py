# python mix.py [ev.json timing.json ses/voice.wav mix.wav]  -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt, mikste duyulduğu düzeyde)
# ses yerine "-" verilirse yalnız fon üretilir (kısma, timing.json'daki sözcük zamanlarına göre yapılır).
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000;E=json.load(open(A[0]));TJ=json.load(open(A[1]));D=TJ['dur'];N=int(D*S);L=E['L'];Z=E['E'];rng=np.random.default_rng(88);TP=2*np.pi
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(max(8,int(d*S)))/S
def env(n,a,r): e=np.ones(n);a_=min(n,max(1,int(a*S)));r_=min(n,max(1,int(r*S)));e[:a_]*=np.linspace(0,1,a_)**1.3;e[-r_:]*=np.linspace(1,0,r_)**1.6;return e
def nz(d): return rng.standard_normal(len(T(d)))
def nrm(x): return x/(np.abs(x).max()+1e-9)
hz=lambda m:440*2**((m-69)/12)
U=N+S*6;F,G,M=(np.zeros((2,U)) for _ in range(3))  # F efekt, G uzak efekt (çok yankı), M müzik
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:max(0,B.shape[1]-k)];B[0,k:k+len(x)]+=x*g*np.sqrt(1-p);B[1,k:k+len(x)]+=x*g*np.sqrt(1+p)
def gen(B,f,t,g): put(B,f(),t,g,-.55);put(B,f(),t,g,.55)   # iki bağımsız örnekle geniş görüntü
def dal(n,f): m=int(n/S*f)+3;return np.interp(np.arange(n)/S*f,np.arange(m),rng.random(m))
def tane(d,sik,f,poz=None): # tane tane sesler; f() tek tane üretir
    n=len(T(d));y=np.zeros(n)
    for i in range(int(d*sik)):
        k=int((rng.random() if poz is None else poz())*n*.96);b=f()[:n-k];y[k:k+len(b)]+=b*(.15+.85*rng.random()**2)
    return y
def yay(m,d,a=1.0,r=1.2,lp=1400):
    t=T(d);n=len(t);f=hz(m);y=0
    for c in(-1,0,1):
        ph=np.cumsum(f*(1+c*.0017)*(1+.002*np.sin(TP*(4.5+c*.3)*t+c)*np.minimum(1,t/1.5)))/S
        for h in range(1,9): y=y+np.sin(TP*h*ph+h*c)/h**1.2
    return flt(y*(.8+.2*dal(n,3)),lp)*env(n,min(a,d*.45),min(r,d*.45))*.3
def koro(ms,x,d,g,lp=1400,a=.8,r=1.2):
    for j,m in enumerate(ms): put(M,yay(m,d,a,r,lp),x,.72*g/len(ms)**.6,-.5+j/(len(ms)-1) if len(ms)>1 else 0)
def dum(v=1,f=74): # bendir ortası
    t=T(1.1);return (np.sin(TP*np.cumsum(f*(1+.5*np.exp(-t*32)))/S)*np.exp(-t*6)+.5*np.sin(TP*f*2.14*t)*np.exp(-t*11)+flt(nz(1.1),[140,800],'band')*np.exp(-t*24)*1.3+.3*flt(nz(1.1),[350,1300],'band')*np.exp(-t*9)*(.6+.4*np.sin(TP*f*t)))*np.minimum(1,t/.004)*v
def ruz(d): n=len(T(d));return (flt(nz(d),[160,520],'band')*(.25+.75*dal(n,.5))+flt(nz(d),[480,1000],'band')*.3*dal(n,.8)**2)*env(n,min(1,d*.3),min(1.2,d*.35))*2
def tas_(b=1): # tek taş oturması; b büyüklük
    t=T(.5);f=rng.uniform(150,250)/b;y=sum(g*np.sin(TP*f*r*t+r)*np.exp(-t*k) for r,g,k in((1,1,24),(1.83,.55,34),(2.9,.35,48),(4.3,.16,65)));return (y+flt(nz(.5),[160,1100],'band')*np.exp(-t*48)*1.5)*np.minimum(1,t/.003)
def surt(d,lo=140,hi=750,sik=65): # taş sürtünmesi / çakıl ezilmesi
    def f(): t=T(.035);return flt(nz(.035),[lo,hi],'band')*np.exp(-t*110)*np.minimum(1,t/.002)*3
    n=len(T(d));return tane(d,sik,f)*(.35+.65*dal(n,6))*env(n,min(.3,d*.3),min(.4,d*.4))
def catla(): # beton çatlaması: tok kopuş + koşan küçük kırıklar
    d=1.3;t=T(d);y=nrm(flt(nz(d),[150,1200],'band')*(np.exp(-t*24)+.12*np.exp(-t*6)))*np.minimum(1,t/.03)+.6*np.sin(TP*np.cumsum(82+70*np.exp(-t*30))/S)*np.exp(-t*9)*np.minimum(1,t/.02)
    for k_ in np.cumsum(rng.uniform(.03,.085,9)): 
        b=T(.07);b=flt(nz(.07),[350,2000],'band')*np.exp(-b*85)*np.minimum(1,b/.002);k=int(k_*S);y[k:k+len(b)]+=b*rng.uniform(.4,.9)*np.exp(-k_*2)
    return y
def makine(d,f0,f1,ses=1): # dizel: ateşleme darbeleri, tok
    n=len(T(d));t=T(d);f=np.interp(t,[0,d*.35,d],[f0,f1,f1])*(1+.02*(dal(n,3)-.5));ph=np.cumsum(f)/S;y=sum(np.sin(TP*h*ph+h*h*.7)/h**.55 for h in range(1,15))
    return (flt(flt(y,75,'high'),620)*.28+flt(nz(d),[120,650],'band')*(.5+.5*np.sin(TP*ph))**3*.9)*env(n,.35,.45)*ses
def gum(): t=T(1.9);return (np.sin(TP*np.cumsum(46+48*np.exp(-t*18))/S)+.5*np.sin(TP*np.cumsum(104+40*np.exp(-t*18))/S)*np.exp(-t*2))*np.exp(-t*3.3)*np.minimum(1,t/.008)+flt(nz(1.9),380)*np.exp(-t*7)*1.2
def hidro(d): n=len(T(d));t=T(d);f=np.interp(t,[0,d],[118,166]);ph=np.cumsum(f)/S;return (sum(np.sin(TP*h*ph)/h for h in range(1,6))*.22+flt(nz(d),[350,1300],'band')*.4)*env(n,.3,.35)

def pat(b=1): # tek patlama: boğuk, tok
    t=T(1.6);return (np.sin(TP*np.cumsum(44+90*np.exp(-t*26))/S)*np.exp(-t*4.5)+flt(nz(1.6),[90,900],'band')*np.exp(-t*15)*1.5+flt(nz(1.6),260)*np.exp(-t*3.2)*1.6)*np.minimum(1,t/.004)*b
def cokus(d): # uzun gümbürtü + moloz
    n=len(T(d));t=T(d);e=np.interp(t,[0,d*.25,d*.6,d],[.2,1,.75,0]);return (flt(nz(d),190)*2.6+flt(nz(d),[160,800],'band')*(.5+.5*dal(n,7))*.9+tane(d,22,lambda:tas_(rng.uniform(1,2.4)))*.55)*e
def matkap(d): # darbeli delici
    n=len(T(d));t=T(d);v=(.5+.5*np.sin(TP*23*t))**5;return (flt(nz(d),[180,1500],'band')*v*2.2+np.sin(TP*92*t)*v*.5+surt(d,250,1300,60)*.5)*env(n,.12,.2)
def tik(v=1): t=T(.09);return (np.sin(TP*1150*t)*np.exp(-t*95)+.6*np.sin(TP*720*t)*np.exp(-t*70))*np.minimum(1,t/.002)*v
def klik(): t=T(.12);return (flt(nz(.12),[400,2200],'band')*np.exp(-t*70)*1.6+np.sin(TP*260*t)*np.exp(-t*45)*.6)*np.minimum(1,t/.002) # fotoğraf geçişi
def tik_lar(a,z,g,hiz=.5):
    x=a;i=0
    while x<z-.05: put(M,tik(1 if i%2==0 else .6),x,g,.2 if i%2 else -.2);x+=hiz;i+=1
def bas_(m,d=.42,v=1): # kısa pes tel
    t=T(d);f=hz(m);y=sum(np.sin(TP*f*h*t)/h**1.1*np.exp(-t*(3+h*1.6)) for h in range(1,9));return flt(y,900)*env(len(t),.006,.12)*v*.5
def cam(m,d=1.7,v=1): # tok vibrafon
    t=T(d);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*2.6)+.35*np.sin(TP*3.98*f*t)*np.exp(-t*11)+.12*np.sin(TP*2*f*t)*np.exp(-t*4))*np.minimum(1,t/.004)*v*.4
def nabiz(a,z,ns,g=.4,B=.3): # sekizlik pes yürüyüş
    k=max(1,round((z-a)/B));b=(z-a)/k
    for i in range(k):
        n=ns[i%len(ns)]
        if n: put(M,bas_(n,.4,1 if i%4==0 else .72),a+i*b,g)
def davul(a,z,g=.45,kal='D...D.D.',B=.3):
    k=max(1,round((z-a)/B));b=(z-a)/k
    for i in range(k):
        if kal[i%len(kal)]=='D': put(M,dum(1,60),a+i*b,g)
        elif kal[i%len(kal)]=='k': put(M,tik(.8),a+i*b,g*.5,.3)
def ezg(a,z,ns,g=.26,B=.6):
    k=max(1,round((z-a)/B));b=(z-a)/k
    for i in range(k):
        n=ns[i%len(ns)]
        if n: put(M,cam(n),a+i*b,g,-.2+.1*(i%5))
e=E;sv=lambda a,z,m=.5:max(m,z-a)
# EFEKTLER
put(F,pat(),.05,.5);gen(F,lambda:cokus(5.2),.2,.36)
for x in(e['f1'],e['f2'],e['f3'],e['f4']): put(F,klik(),x,.4)
put(F,pat(.8),e['cok']+.1,.4);gen(F,lambda:cokus(sv(e['cok'],e['geri'])+.2),e['cok'],.27)
d=sv(e['geri'],e['soy']);r=cokus(d+.3)[::-1];put(F,r,e['geri'],.34,-.3);put(F,r,e['geri'],.34,.3)
for i in range(16): put(F,tas_(rng.uniform(.8,1.5)),e['soy']+.6+i*.23,.2,rng.uniform(-.6,.6))
gen(F,lambda:surt(sv(e['soy'],e['kart1'])),e['soy']+.4,.16);put(F,klik(),e['kart1'],.5)
q=(e['koy']-e['delik'])*.96/4
for i in range(4): put(F,matkap(q*.55),e['delik']+i*q+q*.1,.34,-.1)
q=sv(e['koy'],e['sayac']-1.4)/4
for i in range(4): put(F,surt(.3,200,900),e['koy']+i*q,.2);put(F,klik(),e['koy']+i*q+q*.8,.38)
for i in range(14): put(F,tik(.7),e['sayac']+i*.075,.16)
for i in range(9): gen(F,lambda:surt(.26,180,800,80),e['sargi']+.15+i*.33,.28)
for i in range(3): put(F,tik(1.4),e['sayim']+i*(e['biter']-e['sayim'])/3,.42);put(F,dum(1,58),e['sayim']+i*(e['biter']-e['sayim'])/3,.3)
q=(e['kart2']+.2-e['zincir'])/1.12
for i in range(9): put(F,pat(.75),e['zincir']+max(0,(i*.194-.42+.5))*q,.27,.6-i*.15)
put(F,klik(),e['kart2'],.45)
for i in range(5): put(F,pat(.8),e['alt']+.65+i*.36,.3,.5-i*.2)
put(F,catla(),e['dus']+.1,.34);gen(F,lambda:cokus(sv(e['yer'],e['yon'])+1.1),e['yer']-.5,.44);put(F,gum(),e['yer']+.5,.4)
for i in range(4): put(F,pat(.6),e['yon']+.35+i*.32,.24,.5-i*.3)
for x in(e['bak'],e['b3'],e['b4']): put(F,klik(),x,.42)
gen(F,lambda:cokus(3.4),e['b3'],.27)
gen(F,lambda:ruz(sv(e['soru'],e['esen'])+1),e['soru'],.26)
d=sv(e['esen'],e['devril'])+.4;put(F,makine(d,22,26),e['esen'],.18,-.2);put(F,makine(d,22.6,26.4),e['esen'],.18,.2);put(F,hidro(sv(e['makine'],e['devril'])),e['makine'],.32)
for i in range(6): put(F,tas_(2),e['makine']+.3+i*.5,.24,rng.uniform(-.4,.4))
put(F,catla(),e['devril'],.42);gen(F,lambda:surt(2,90,500,80),e['devril']+.1,.34);put(F,pat(1.2),e['carp'],.55);gen(F,lambda:cokus(4),e['carp']-.15,.42);gen(F,lambda:ruz(5),e['sonuc'],.2)
put(F,klik(),e['kapanis'],.4);gen(F,lambda:cokus(2.4),e['kapanis'],.2);put(F,pat(.7),e['son']+.15,.3);gen(F,lambda:cokus(sv(e['son'],D)),e['son']+.2,.27)
# MÜZİK: do minör, gergin saat; sonda majöre açılır
c1,g0=e['geri'],e['soy']
koro([36,43,51,55],0,e['cok']+.5,.6,1300,.05);nabiz(0,e['cok'],[36,None,36,48,36,None,39,43],.42);davul(0,e['cok'],.5)
koro([44,51,56],e['cok'],c1-e['cok']+.2,.45,1000,.4,.3)
nabiz(g0,e['delik'],[36,None,43,None,39,None,43,46],.36);tik_lar(g0,e['delik'],.10,.6);ezg(g0,e['delik'],[63,None,67,65,None,63,62,None],.24);koro([48,55,60],g0,e['delik']-g0+.5,.32)
nabiz(e['delik'],e['sayac']-1.4,[41,None,41,48,None,41,44,None],.36);koro([41,53,56],e['delik'],e['sayac']-1.4-e['delik']+.4,.34);ezg(e['delik'],e['sayac']-1.4,[68,None,None,67,65,None],.2)
a=e['sayac']-1.4;nabiz(a,e['sargi'],[44,None,44,51,44,None,48,51],.38);koro([44,51,60],a,e['sargi']-a+.4,.36);davul(a,e['sargi'],.34,'D.k.D.k.');ezg(a,e['sargi'],[72,None,70,68,None,67],.2)
koro([43,50,59],e['sargi'],e['sayim']-e['sargi']+.2,.42,1100);nabiz(e['sargi'],e['sayim'],[43,None,None,43,None,None,43,None],.34)
koro([42,43],e['sayim'],e['biter']-e['sayim'],.3,700,.8,.1)
koro([36,43,54],e['zincir'],e['alt']-e['zincir']+.3,.4,900,.3);nabiz(e['zincir'],e['alt'],[36],.3,.3);tik_lar(e['kart2'],e['alt'],.12,.5)
nabiz(e['alt'],e['dus'],[36,None,36,None,39,None,36,None],.4);koro([39,46,55],e['alt'],e['yer']-e['alt']+.2,.38);davul(e['alt'],e['dus'],.4)
koro([36,43,48,55,63],e['yer'],e['yon']-e['yer']+.5,.6,1500,.1);davul(e['yer'],e['yon'],.5,'D...')
nabiz(e['yon'],e['soru'],[44,None,51,None,46,None,53,48],.38);koro([44,51,60],e['yon'],e['bak']-e['yon']+.3,.36);koro([46,53,62],e['bak'],e['soru']-e['bak']+.3,.42);davul(e['yon'],e['soru'],.36,'D.k.D.k.');ezg(e['yon'],e['soru'],[72,None,75,74,None,70,72,None],.22)
koro([35,36],e['soru'],e['esen']-e['soru']+.6,.42,600,.3)
koro([36,42,51],e['esen'],e['devril']-e['esen']+.1,.34,800,1.2,.2);tik_lar(e['esen'],e['devril'],.13,.6);nabiz(e['makine'],e['devril'],[36,None],.3)
koro([36,37,43],e['devril'],e['carp']-e['devril'],.5,1200,1.4,.1)
koro([41,48,56,60],e['carp']+.9,e['kapanis']-e['carp']-.6,.36,1000,1.2);ezg(e['sonuc']+.6,e['kapanis'],[68,None,67,None,65,None,63,None],.2,.7)
koro([44,51,60,63],e['kapanis'],e['son']-e['kapanis']+.3,.5,1500,.3);nabiz(e['kapanis'],e['son'],[44,None,51,None],.36)
f_=max(e['son']+1,Z[-1]-.3);koro([43,50,59,62],e['son'],f_-e['son']+.3,.5,1500,.3);nabiz(e['son'],f_,[43,None,50,None],.36);davul(e['son'],f_,.4)
koro([36,43,52,55,60],f_,max(1.3,D-f_+.3),.6,1700,.12,1.4)
for j,n in enumerate((60,64,67,72)): put(M,cam(n,2.4),f_+j*.07,.26,-.3+j*.2)
put(M,dum(1,56),f_,.5)

# ======== YANKI, DENGE
def ir(d,k,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k);x=flt(flt(x,lp),220,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:U] for c in(0,1)])
i1,i2=ir(1.9,3.0,3200),ir(3.0,1.9,1500)
M=flt(M,42,'high');M=M-.35*flt(M,150,'low',1);M=rev(M,i1,.45)[:,:N];F=flt((rev(F,i1,.14)+rev(G,i2,1.,.3))[:,:N],38,'high')
KW=lambda x:lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x))
def rms(x,w): k=np.hanning(int(w*S));return np.sqrt(np.maximum(0,fftconvolve(x**2,k/k.sum(),'same')))+1e-6
def yum(x,w): k=np.hanning(int(w*S));p=len(k);return fftconvolve(np.pad(x,(p,p),'edge'),k/k.sum(),'same')[p:-p]
SV=A[2]!='-'
if SV:
    fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v
    if fs!=S: v=resample_poly(v,S//np.gcd(S,fs),fs//np.gcd(S,fs))
    v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.15*flt(v,3200,'high')
    r=rms(v,.06);kon=(r>r.max()*.07).astype(float)
else:
    kon=np.zeros(N)
    for l in TJ['L']:
        for w in l['w']: kon[int(w[1]*S):int(w[2]*S)]=1
kon=maximum_filter1d(kon,int(.12*S));on=yum(kon,.16)
VL=.1  # konuşmanın K-ağırlıklı düzeyi buna eşitlenir
if SV: v*=VL/np.sqrt(np.mean(KW(v)[kon>.5]**2));c=rms(v,.25);v=v*np.minimum(1,(np.percentile(c,85)/c))**.4
M=M*.20;F=F*.20
for X,o in((M,.38),(F,.40)): X-=flt(X,[1000,4200],'band',1)*o*on  # konuşurken ünsüzlere yer aç
fon=M+F
def ozet(ad,X): r=rms(KW(X.mean(0)),.4);print(ad,' '.join(f'{20*np.log10(r[int(a*S):int(min(z,D)*S)].mean()):.0f}' for a,z in zip(L,L[1:]+[D])))
ozet('müzik',M);ozet('efekt',F)
# fonu bölüm düzeyine yaklaştır (dinamiğin üçte biri kalır), konuşmada -19 dB, aralarda yükselt
br=np.sqrt(rms(KW(fon[0]),1.0)**2/2+rms(KW(fon[1]),1.0)**2/2);o=[(0,1),(e['geri'],.5),(e['soy'],-.5),(e['yer'],.5),(e['yer']+.2,1.5),(e['yon'],0),(e['soru'],-1.5),(e['devril']-.1,-1),(e['carp'],1.8),(e['carp']+1.6,-1.5),(e['kapanis'],0),(D,0)]
xs=np.maximum.accumulate([a for a,_ in o]);oto=np.interp(np.arange(N)/S,xs,[b for _,b in o])
hedef=VL*10**((-19.6*on-10*(1-on)+oto)/20);kz=(VL*10**(-17/20)/br)**.72*np.maximum(.1,hedef/(VL*10**(-17/20)));fon=fon*np.minimum(kz,4)
# konuşma altında kısa sivrilikleri yumuşat
p=np.sqrt(rms(KW(fon.mean(0)),.06)**2);tv=VL*10**((-13.5*on-4.5*(1-on))/20);g=np.minimum(1,tv/p)**.8;g=yum(-maximum_filter1d(-g,int(.03*S)),.05);fon=fon*g
# beğeni işareti (10,95. sn): yumuşak tık
t=T(.16);b=(np.sin(TP*640*t)*np.exp(-t*42)+.4*np.sin(TP*960*t)*np.exp(-t*55))*np.minimum(1,t/.004);
for i in(int(8.75*S),int(10.95*S)): fon[:,i:i+len(b)]+=b*VL*.42
fo=np.ones(N);f=int(min(1.6,max(1.0,D-Z[-1]-.3))*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**1.6;fon=fon*fo
X=fon+v if SV else fon
def lufs(X):
    y=KW(X);w=int(.4*S);c=np.cumsum(np.pad((y**2).sum(0),(1,0)));k=np.arange(0,X.shape[1]-w,int(.1*S));p=(c[k+w]-c[k])/w;q=p[p>10**((-70+.691)/10)];q=q[q>q.mean()*.1];return -.691+10*np.log10(q.mean())
def tepe(X): return max(np.abs(resample_poly(x,4,1)).max() for x in X)
def sinir(X,c): a=maximum_filter1d(np.abs(X).max(0),int(.006*S));g=np.minimum(1,c/np.maximum(a,1e-9));h=np.hanning(int(.005*S));return X*np.minimum(1,fftconvolve(g,h/h.sum(),'same')) 
def yaz(p,x): wavfile.write(p,S,np.round(np.clip(x.T,-1,1)*32767).astype(np.int16))
hed=-14 if SV else -20;gn=10**((hed-lufs(X))/20);tv=.82
for _ in range(5): Y=sinir(X*gn,tv);gn*=10**((hed-lufs(Y))/20)
Y=sinir(X*gn,tv);print('LUFS',round(lufs(Y),2),'gerçek tepe dB',round(20*np.log10(tepe(Y)),2))
yaz(A[3],Y);yaz(A[3].replace('.wav','_fon.wav'),fon*gn if SV else fon*1.75)
if SV:
    m=kon>.5;a=20*np.log10(rms(KW(v),.4)/rms(KW(fon.mean(0)),.4))
    print('ses-fon farkı dB (K): medyan',np.median(a[m]).round(1),'p5',np.percentile(a[m],5).round(1),'| ham:',round(20*np.log10(np.sqrt((v[m]**2).mean()/(fon.mean(0)[m]**2).mean())),1));print('satır satır',' '.join(f'{np.median(a[int(s*S):int(e*S)]):.0f}' for s,e in zip(L,Z)))
print('ok',N/S)
