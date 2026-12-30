# python mix.py [ev.json timing.json ses/voice.wav mix.wav]   -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt)
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000; E=json.load(open(A[0])); D=json.load(open(A[1]))['dur']; N=int(D*S); L=E['L']; Z=E['E']; rng=np.random.default_rng(41); TP=2*np.pi
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(max(8,int(d*S)))/S
def env(n,a,r): e=np.ones(n);A=min(n,max(1,int(a*S)));R=min(n,max(1,int(r*S)));e[:A]*=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R)**1.6;return e
def nz(d): return rng.standard_normal(len(T(d)))
def nrm(x): return x/(np.abs(x).max()+1e-9)
hz=lambda m:440*2**((m-69)/12)
F=np.zeros((2,N+S*6)); G=np.zeros((2,N+S*6)); M=np.zeros((2,N+S*6))  # F efekt, G uzak efekt (çok yankı), M müzik
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:max(0,B.shape[1]-k)];B[0,k:k+len(x)]+=x*g*np.sqrt((1-p)/2)*1.41;B[1,k:k+len(x)]+=x*g*np.sqrt((1+p)/2)*1.41
# yavaş değişen rastgele eğri 0..1
def dal(n,f): 
    m=int(n/S*f)+3;return np.interp(np.arange(n)/S*f,np.arange(m),rng.random(m))
# ORTAK IZGARA: 120 bpm, sekizlik = 0.25 sn. Ayak yere tam t = k/4 anlarında değer (görüntüde de böyle eşle).
Q=.25; q8=lambda x:round(x/Q)*Q; hm=lambda:rng.normal(0,.003)
# ---- çalgılar
def tel(m,d=.45,v=1): # avuçla susturulmuş tel (Karplus-Strong)
    f=hz(m);p=int(round(S/f));n=int(d*S);x=np.zeros(n);x[:p]=nrm(flt(rng.standard_normal(p),900+1300*v,o=2));g=.965
    a=np.zeros(p+2);a[0]=1;a[p]=-g*.62;a[p+1]=-g*.38;y=lfilter([1],a,x);t=T(d)
    return (nrm(y)*np.exp(-t*7)+.35*np.sin(TP*f*t)*np.exp(-t*9))*np.minimum(1,t/.004)*env(n,.001,.06)*rng.uniform(.78,1.1)
def vib(m,d=1.4,v=.7): # vibrafon: 1 ve 4. kip, motor titremesi
    t=T(d);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*1.9)+.16*v*np.sin(TP*f*4*t)*np.exp(-t*9)+.04*np.sin(TP*f*9.6*t)*np.exp(-t*40))*(1-.22*(.5+.5*np.sin(TP*4*t)))*np.minimum(1,t/.004)*env(len(t),.003,.35)
def bas(m,d): t=T(d);f=hz(m);y=np.sin(TP*f*t)+.45*np.sin(TP*2*f*t)*np.exp(-t*3)+.32*np.sin(TP*3*f*t)*np.exp(-t*5);return np.tanh(y*1.3)*np.minimum(1,t/.006)*np.exp(-t*1.6)*env(len(t),.005,.05)
def tekme(): t=T(.28);return (np.sin(TP*np.cumsum(50+75*np.exp(-t*45))/S)+.25*np.sin(TP*150*t)*np.exp(-t*50))*np.exp(-t*13)*np.minimum(1,t/.002)
def sik(): # parmak şıklatması: iki yakın vuruş, ahşap gövde
    y=np.zeros(int(.16*S))
    for a,g in((0,.35),(.011,1)): t=T(.13);b=(flt(nz(.13),[900,2700],'band')*np.exp(-t*75)*1.7+.35*np.sin(TP*1180*t)*np.exp(-t*85))*np.minimum(1,t/.0012);i=int(a*S);y[i:i+len(b)]+=b*g
    return y
def ped(ms,d,lp=1400): # sıcak yastık
    y=0
    for m in ms: t=T(d);f=hz(m);y=y+np.sin(TP*f*t+.5*np.sin(TP*.21*t+m))+.3*np.sin(TP*f*2.004*t)+.12*np.sin(TP*3*f*t)
    return flt(y,lp)*env(len(T(d)),min(.6,d*.3),min(.8,d*.4))/len(ms)
CH={'Dm':[38,57,60,65,69],'G':[43,59,62,65,69],'F':[41,57,60,64,67],'C':[36,55,60,64,67],'Am':[45,57,60,64,67],'Em':[40,55,59,62,67],'Bb':[46,58,62,65,69],'A':[45,55,59,61,64],'Cs':[36,57,60,64,67]}
def sayi(a,z): return max(1,int(round((z-a)/Q)))
P1=[0,None,2,1,None,3,1,None,0,None,2,3,None,1,2,None] # tel deseni: akor sesi, 16 sekizlik
def groove(a,z,ak,tl=1,te=1,si=1,ba=1,rif=None,vib_=0,gh=0):
    """a..z ortak ızgaraya oturur. tl tel, te tekme, si şık, ba bas, rif {sekizlik:nota} vibrafon, gh hayalet sekizlikler"""
    a,z=q8(a),q8(z);n=sayi(a,z)
    for h in range(n):
        x=a+h*Q;c=CH[ak[(h//8)%len(ak)]];b=h%8;r=c[0]
        if tl:
            j=P1[h%16]
            if j is not None: put(M,tel(c[1+j],.42,.9 if b%4==0 else .6),x+hm(),.30*tl*(1 if b%2==0 else .8),-.45+.3*j)
            elif gh: put(M,tel(c[1]+12,.10,.3),x+hm(),.10*tl,.5)
        if te and b in(0,3,4): put(M,tekme(),x,(.62 if b!=3 else .36)*te)
        if si and b in(2,6): put(M,sik(),x+hm(),.27*si*rng.uniform(.8,1.1),.28)
        if ba:
            w={0:(r,2.2),3:(r+12,.8),4:(r+7,1.6),7:(r+10 if h%16>8 else r+7,.8)}.get(b)
            if w: put(M,bas(w[0],min(w[1]*Q,z-x+.05)),x,.40*ba)
        if vib_ and b==0: 
            for j,m in enumerate(c[2:]): put(M,vib(m+12,1.8,.4),x+j*.012,.055*vib_,-.3+.3*j)
        if rif and h%16 in rif:
            m=rif[h%16];put(M,vib(m,1.1,.8),x+hm(),.20,.35*np.sin(m))
# ---- efektler
def ayak(v=1): # spor ayakkabı ucu, tahta zemin
    t=T(.16);f=rng.uniform(.96,1.04);return (np.sin(TP*165*f*t)*np.exp(-t*38)+.55*np.sin(TP*330*f*t)*np.exp(-t*60)+flt(nz(.16),[250,1500],'band')*np.exp(-t*85)*1.1)*np.minimum(1,t/.0025)*v
def bardak(v=1): # ince belli bardak, kaşık hafif değer
    t=T(.4);f=rng.uniform(.985,1.015);y=0
    for fr,g,k in((1720,.7,17),(2610,.5,22),(3890,.22,32),(5200,.07,45)): y=y+g*np.sin(TP*fr*f*t+rng.random()*6)*np.exp(-t*k)
    return y*np.minimum(1,t/.002)*env(len(t),.002,.05)*v
def tok_(f=85,k=20): t=T(.35);return np.sin(TP*np.cumsum(f*(1+.6*np.exp(-t*45)))/S)*np.exp(-t*k)+.35*np.sin(TP*f*2.6*t)*np.exp(-t*45)+flt(nz(.35),900)*np.exp(-t*60)*.9
def kay(d,lo=110,hi=700): n=len(T(d));return (flt(nz(d),[lo,hi],'band')*(.5+.5*dal(n,14))+.25*np.sin(TP*78*T(d))*dal(n,9))*env(n,.08,.12)
def akis_(d,hizli): # damar içi akış, suya yakın, tıslamasız
    n=len(T(d));t=T(d)
    if hizli: p=np.exp(-((t/Q)%1)*1.4);return flt(nz(d),[190,620],'band')*(.45+.55*p)+flt(nz(d),[620,1250],'band')*(.2+.5*p)*.42
    p=(t%.98)/.98;p=np.exp(-p*5)*(1-np.exp(-p*40));return flt(nz(d),[90,360],'band')*(.18+.9*p)+.35*np.sin(TP*64*t)*p
def kalp(g2=.6): # sıcak pompa: lup-dup
    y=np.zeros(int(.55*S))
    for a,f,g in((0,58,1),(.19,70,g2)): t=T(.3);b=(np.sin(TP*np.cumsum(f*(1+.5*np.exp(-t*40)))/S)+.4*np.sin(TP*2.1*f*t)*np.exp(-t*22))*np.exp(-t*16)*np.minimum(1,t/.006);i=int(a*S);y[i:i+len(b)]+=b*g
    return y
def kas(d): n=len(T(d));return (flt(nz(d),[110,480],'band')*(.4+.6*dal(n,22))+.3*np.sin(TP*np.cumsum(np.linspace(80,115,n))/S))*np.hanning(n)
def tup(): t=T(.2);return (np.sin(TP*np.cumsum(150+190*np.exp(-t*70))/S)*np.exp(-t*34)+flt(nz(.2),800)*np.exp(-t*80)*.7)*np.minimum(1,t/.003)
def isil(d): # hücre sinyali: yavaş açılan yüksek, sıcak seslerin parlaması
    t=T(d);y=0
    for m in(76,79,83,86): f=hz(m);y=y+np.sin(TP*f*t+rng.random()*6)*(.5+.5*np.sin(TP*rng.uniform(.8,1.9)*t+rng.random()*6))**2
    return y*np.hanning(len(t))
k=E; dn,ik,sl,du,hi,hu,ge,ke,po,ka,am,kl,so=[k[x] for x in 'deney iki salla duran hizli hucre gevse kesit pompa kapak ama kalk son'.split()]
def ayaklar(a,z,g):
    i=int(np.ceil(a/Q-.2))
    while i*Q<z: put(F,ayak(),i*Q,g*(1 if i%2==0 else .78)*rng.uniform(.9,1.08),.12);i+=1
ayaklar(0,dn-.05,.85);ayaklar(sl,du-.05,.50);ayaklar(hi,hu-.05,.42);ayaklar(so,D-.75,.62)
# çay bardağı ayağın titreşimiyle tıkırdıyor
for a,z,g in((.0,dn-.1,.20),(so,D-.9,.13)):
    i=int(np.ceil(a/Q))
    while i*Q<z:
        if rng.random()<(.8 if i%2==0 else .4): put(F,bardak(),i*Q+.018+rng.random()*.02,g*rng.uniform(.4,1),-.45)
        i+=1
# laboratuvar: sandalyeler
for x,p in((dn+.05,-.6),(dn+.42,.5),(dn+.95,-.1)):
    if x<ik-.4: put(F,kay(.28),x,.30,p);put(F,tok_(105,26),x+.26,.42,p)
# akış
d=max(1,hi-du+.2);put(F,akis_(d,0)*env(len(T(d)),.5,.3),du-.05,.62)
d=max(1,hu-hi+.5);y=akis_(d,1)*env(len(T(d)),.22,.6)
put(F,y,q8(hi),.46,-.5);put(F,np.roll(y,900),q8(hi),.46,.5)
d=max(1,ke-hu+.2);put(F,akis_(d,1)*env(len(T(d)),.8,.6)*np.interp(T(d),[0,ge-hu,d],[.5,.8,1]),q8(hu),.15)
# sinyal
put(F,isil(max(1.2,ge-hu)),hu+.3,.05,-.3);put(F,isil(1.8),ge-.25,.10,.2);put(G,isil(1.8),ge-.1,.05,.2)
# kesit: duran bacak yarısı donuk, sallanan yarısı açılır
w=json.load(open(A[1]))['L'][7]['w'];iy=next((b for a_,b,c_ in w if a_.lower().startswith('sallanan')),(ke+po)/2)
d=max(.8,iy-ke);put(F,akis_(d,0)*env(len(T(d)),.3,.3),ke,.40,-.3);d=max(.8,po-iy);put(F,akis_(d,1)*env(len(T(d)),.4,.4),q8(iy),.26,.3)
# baldır pompası
x=q8(po);i=0
while x<am-.5: 
    put(F,kalp(),x,.62 if x<ka else .46)
    if x<ka-.2: put(F,kas(.5),x-.12,.32,-.35);put(F,kas(.5),x-.10,.32,.35);put(F,akis_(.5,1)*np.hanning(len(T(.5))),x+.12,.24)
    elif x>=ka: put(F,tup(),x+.5,.85,.1);put(F,akis_(.45,1)*np.hanning(len(T(.45))),x+.05,.24)
    x+=1.0
# kalk ve dolaş
put(F,kay(.42),kl-.12,.62,-.25);put(F,tok_(98,24),kl+.27,.50,-.25)
x=q8(kl+.5);i=0
while x<so-.1: put(F,tok_(118 if i%2 else 104,30),x,.55,-.3+.16*i);x+=.5;i+=1
# ---- MÜZİK
R1={0:81,3:77,5:76,8:74,11:77,13:79};R2={0:79,2:76,3:81,6:79,8:84,11:81,14:79}
# kanca: yalnız ayak + bardak, sonra tel ve şıklatma sokulur
o=q8(min(1.0,dn*.35));groove(o,dn,['Dm'],.55,0,0,0);groove(q8(o+.5 if dn>2 else o),dn,['Dm'],0,0,.8,0)
put(M,bas(45,.22),q8(dn)-.5,.34);put(M,bas(48,.22),q8(dn)-.25,.34)
groove(dn,ik,['Dm','G'],1,.9,.9,1,R1,gh=1)
groove(ik,sl,['Bb'],.5,0,0,.8)
groove(sl,du,['Dm','G'],1,1,1,1,R1,gh=1)
# duran bacak: içi boş, yarı hız
a,z=q8(du),q8(hi);n=max(1,int((z-a)/1.0))
put(M,ped([50,57,65,69],z-a+.9,1100),a-.15,.32);put(M,bas(38,1.6),a,.36)
for h in range(n): put(M,vib([69,65,64,62,60][h%5],1.8,.3),a+h*1.0+.5,.13,.3*(-1)**h)
if z-a>2: put(M,bas(38,1.2),a+2,.30)
# akış açılır (kısa tırmanışla)
for j,m in enumerate((65,69,72,76)): put(M,vib(m,.9,.5),q8(hi)-.5+j*.125,.07+.025*j,-.3+.2*j)
put(M,ped([57,60,65],1.1,1300),q8(hu)-.5,.16);put(M,ped([57,60,64],1.2,1300),q8(ke)-.5,.16)
groove(hi,hu,['F','G','C','Am'],1.1,1.05,1,1.1,R2,1,1)
# hücreler: yakın, ışıltılı
a,z=q8(hu),q8(ke);n=sayi(a,z);ak=['Am','F','C','G']
for h in range(n):
    x=a+h*Q;c=CH[ak[(h//8)%4]];
    if h%8==0: L_=min(2.3,z-x+.2);put(M,ped([m for m in c[1:4]],L_,1300),x,.24);put(M,bas(c[0],min(1.4,L_)),x,.30)
    if h%2==0 or (x>=ge and h%4==3): put(M,vib(c[1+[0,2,3,1][(h//2)%4]]+12,1.5,.5),x+hm(),.105+.03*(x>=ge),.55*np.sin(h*1.7))
    if x>=ge and h%8 in(2,6): put(M,sik(),x,.17,.3)
# sonuç
groove(ke,iy,['Dm'],.75,.0,.5,.8);groove(iy,po,['F','G'],1,.9,.9,1,R2,1)
# baldır: nabız gibi sabit
a,z=q8(po),q8(am-.35);n=sayi(a,z)
for h in range(n):
    x=a+h*Q;c=CH[['Am','F','C','G'][(h//8)%4]]
    put(M,bas(c[0]+(12 if h%4==3 else 0),.22),x,.34 if h%2==0 else .22)
    if h%4==0: put(M,tekme(),x,.55)
    if h%4==2: put(M,sik(),x+hm(),.26,.28)
    if h%8 in(0,3,6): put(M,tel(c[1+(h//3)%4],.42,.8),x+hm(),.27,-.35);put(M,vib(c[2+(h//3)%3]+12,1.1,.5),x,.09,.35)
# dur: tek nota, ince yastık; kalkınca yürüyüş bası
put(M,ped([55,62,67],max(1.2,kl-am+.6),1100),am-.2,.30)
put(M,vib(67,1.6,.4),q8(am)-.25,.14);put(M,bas(43,.4),q8(am)-.25,.3)
a,z=q8(kl),q8(so);yu=[43,47,50,52,53,50,47,43]
for h in range(max(1,int(round((z-a)/.5)))): put(M,bas(yu[h%8],.34),a+h*.5,.36);put(M,sik(),a+h*.5+.25,.18,.3);put(M,tel(CH['G'][1+h%4]+(0),.4,.6),a+h*.5+.25,.20,-.3)
# neşeli kısa son; bitiş vuruşu konuşma bitince
f_=q8(max(Z[-1]-.05,so+.75));f_=min(f_,q8(D-.75));groove(so,f_,['F','C'],1.05,1,1,1,{0:81,3:79,6:76,8:79},1,1)
for j,(m,x) in enumerate(((79,0),(84,Q))): put(M,vib(m,1.4,.8),f_+x,.20,.2*j);put(M,sik(),f_+x,.30,.28)
for x in(0,Q):
    put(M,tekme(),f_+x,.55);put(M,bas(43 if x==0 else 36,.22 if x==0 else .5),f_+x,.42)
    for j,m in enumerate(CH['G' if x==0 else 'Cs'][1:]): put(M,tel(m,.5,.8),f_+x+j*.008,.17,-.4+.25*j)
# ---- yankı ve denge
def ir(d,k_,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k_);x=flt(x,lp);return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:X.shape[1]] for c in(0,1)])
i1,i2=ir(1.0,5.5,4500),ir(2.4,2.4,1600)
M=flt(M,42,'high');M=rev(M,i1,.42)[:,:N];F=(rev(F,i1,.12)+rev(G,i2,1.0,.25))[:,:N]
fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=flt(v,75,'high');v+=.18*flt(v,3200,'high');v/=np.abs(v).max()/.9
e=flt(np.abs(v),6);e=np.clip(e/np.percentile(e,80),0,1)
sat=lambda X,g:np.tanh(X*g/np.percentile(np.abs(X),99.7))
M=sat(M,.8);F=sat(F,.8);F=F-flt(F,[1000,4200],'band',1)*.45*e
M=M-flt(M,[1100,4000],'band',1)*.4*e  # konuşurken tellere yer aç
P2=flt(F,[1000,4500],"band",1);bed=M*.42+(F-P2*.5)*.21
def rms(x,w=.12): k_=np.ones(int(w*S))/int(w*S);return np.sqrt(np.maximum(0,fftconvolve(x**2,k_,'same')))+1e-6
vr=rms(v,.35);w=np.ones(int(.12*S))/int(.12*S);on=np.clip(fftconvolve((rms(v,.05)>vr.max()*.08).astype(float),w,'same'),0,1)
br=rms(bed.mean(0));lim=np.minimum(1,np.maximum(vr,np.percentile(vr,40))*10**(-14.5/20)/br);lim=np.minimum(lim,np.roll(lim,-int(.03*S)));h=np.hanning(int(.30*S));lim=fftconvolve(lim,h/h.sum(),'same')
bx=[(0,-1),(dn-.1,-1),(dn+.1,0),(ik,-2),(sl,-.5),(du-.1,-.5),(du+.4,-3),(hi-.5,-3),(hi+.1,0),(hu,-.5),(hu+.4,-3.5),(ge,-2),(ke-.1,-2),(iy,-1),(po,-1),(ka,-.5),(am-.35,-1),(am-.05,-5),(kl-.3,-5),(kl,-3),(so-.1,-2),(so+.05,-1.5),(Z[-1]-.3,-1.5),(Z[-1],.5),(D,.5)]
xs=np.maximum.accumulate([a for a,_ in bx]);oto=10**(np.interp(np.arange(N)/S,xs,[b for _,b in bx])/20);oto*=np.interp(np.arange(N)/S,[0,2.5,4,Z[-1]-.1,Z[-1]+.3,D],[.8,.8,.7,.7,.95,.95])  # konuşma altında ek kısma
tav=np.minimum(1,np.percentile(br,72)/br);h_=np.hanning(int(.5*S));tav=fftconvolve(tav,h_/h_.sum(),'same')  # konuşma aralarında şişmesin
bed=bed*np.minimum(1-on*(1-lim),tav)*oto;r=20*np.log10(vr/rms(bed.mean(0)))[on>.9];print('konusurken ses/fon dB',np.median(r).round(1),np.percentile(r,5).round(1))
fo=np.ones(N);f=int(min(1.4,max(.8,D-Z[-1]+.5))*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**.8;v=v/np.maximum(fo,.2)
def yaz(p,x): wavfile.write(p,S,(x.T/np.abs(x).max()*.89*32767).astype(np.int16))
yaz(A[3],np.tanh((v+bed)*fo*1.05));yaz(A[3].replace('.wav','_fon.wav'),bed*fo);print('ok',N/S)
