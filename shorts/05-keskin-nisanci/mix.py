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
# 72 bpm; her bölüm kendi olayında başlar
B=60/72; hm=lambda:rng.normal(0,.007)
def kan(m,d=3.2,v=.7): # kantele: çelik tel, parlak ama yumuşak uçlu, iki telli hafif akort farkı
    f=hz(m);n=int(d*S);t=T(d);y=np.zeros(n)
    for c in(-.6,.6):
        ff=f*(1+c/1000);p=int(S/ff);fr=S/ff-p;x=np.zeros(n);b=flt(rng.standard_normal(p),1500+2600*v,o=1);x[:p]=nrm(b-b.mean());a=np.zeros(p+2);g=.9965 if m<62 else .994;a[0]=1;a[p]=-g*(1-fr);a[p+1]=-g*fr;y+=nrm(lfilter([1],a,x))
    return flt(y,4200,o=1)*.5*np.minimum(1,t/.002)*np.exp(-t*.5)*env(n,.001,.7)
def kec(m,d=2.6,v=.6): # keçeli piyano
    t=T(d);f=hz(m);y=0
    for h,g,k in((1,1,1.1),(2,.42*v,1.9),(3,.2*v,3),(4,.09*v,4.5),(5,.04*v,6)): y=y+g*np.sin(TP*f*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*k)
    return (y+flt(nz(d),500)*np.exp(-t*60)*.25)*np.minimum(1,t/.009)*env(len(t),.006,.5)
def yay(m,d,a=1.0,r=1.2,lp=1500,tit=.0): # yaylı dem
    t=T(d);n=len(t);f=hz(m);y=0
    for c in(-1,0,1):
        ph=np.cumsum(f*(1+c*.0017)*(1+.0022*np.sin(TP*(4.6+c*.3)*t+c)*np.minimum(1,t/1.5)))/S
        for h in range(1,9): y=y+np.sin(TP*h*ph+h*c)/h**1.15
    y=y*(.8+.2*dal(n,3))+flt(nz(d),[300,900],'band')*.5*dal(n,5)
    return flt(y,lp)*env(n,min(a,d*.45),min(r,d*.45))*.3
def dav(v=1,f=62): # uzak çerçeve davul
    t=T(1.0);return (np.sin(TP*np.cumsum(f*(1+.45*np.exp(-t*30)))/S)*np.exp(-t*7)+.45*np.sin(TP*f*2.3*t)*np.exp(-t*13)+flt(nz(1.0),[120,700],'band')*np.exp(-t*26)*.7)*np.minimum(1,t/.004)*v
def koro(ms,x,d,g,lp=1500,a=1.0,r=1.4): 
    for j,m in enumerate(ms): put(M,yay(m,d,a,r,lp),x,g/len(ms)**.6,-.5+j/max(1,len(ms)-1) if len(ms)>1 else 0)
def desen(a,z,ns,adim,g=.3,c=kan,pan=.4,v=.7,son=.15):
    x=a;i=0
    while x<z-son:
        m=ns[i%len(ns)]
        if m: put(M,c(m,min(3.4,max(1.0,z-x+1.3)),v*rng.uniform(.8,1.1)),x+hm(),g*rng.uniform(.85,1.08),pan*np.sin(i*1.9))
        x+=adim;i+=1
# ---- efektler
def ruz(d,s=0): n=len(T(d));return (flt(nz(d),[170,520],'band')*(.25+.75*dal(n,.5))+flt(nz(d),[480,1050],'band')*.3*dal(n,.8)**2)*env(n,min(1,d*.3),min(1.2,d*.35))
def gic(d=.22,f=1): # kar gıcırtısı: sık sıkışma taneleri
    n=len(T(d));y=np.zeros(n)
    for i in range(int(d*120)):
        k=int(rng.random()*n*.85);b=T(.02);b=flt(nz(.02),[350*f,1700*f],'band')*np.exp(-b*230);b=b[:n-k];y[k:k+len(b)]+=b*rng.random()
    return nrm(y)*np.hanning(n)**.5+.3*np.sin(TP*90*T(d))*np.hanning(n)*.4
def vida(d): # dürbün vidası: metal metale yumuşak dönüş
    y=np.zeros(int(d*S));x=0
    while x<d-.12: 
        t=T(.09);b=(np.sin(TP*930*t)*.5+np.sin(TP*1480*t)*.35+np.sin(TP*2260*t)*.15)*np.exp(-t*60)*np.minimum(1,t/.002)+flt(nz(.09),[500,2000],'band')*np.exp(-t*45)*.6;i=int(x*S);y[i:i+len(b)]+=b*rng.uniform(.5,1);x+=.085+rng.random()*.03
    return y
def metal(): t=T(.5);return (np.sin(TP*410*t)*np.exp(-t*16)+.5*np.sin(TP*1010*t)*np.exp(-t*22)+.25*np.sin(TP*1730*t)*np.exp(-t*30)+flt(nz(.5),700)*np.exp(-t*40)*.8)*np.minimum(1,t/.003)
def buz(d): 
    n=int(d*S);y=np.zeros(n)
    for i in range(int(d*11)):
        k=int(rng.random()**.8*n*.9);t=T(.05);b=np.sin(TP*rng.uniform(1100,2900)*t)*np.exp(-t*110)*.6+flt(nz(.05),[900,3000],'band')*np.exp(-t*160);b=b[:n-k];y[k:k+len(b)]+=b*rng.random()**2
    return y*env(n,min(.8,d*.3),min(1.,d*.4))
def isilti(d): 
    t=T(d);y=0
    for m in(81,86,88,93): y=y+np.sin(TP*hz(m)*t+rng.random()*6)*(.5+.5*np.sin(TP*rng.uniform(1.5,3)*t+rng.random()*6))
    return y*np.hanning(len(t))**1.5
def solu(d,lo=350,hi=1300): return flt(nz(d),[lo,hi],'band')*np.hanning(len(T(d)))**1.4
def tufek(kuru): # uzak, yumuşatılmış atış
    t=T(1.1);b=flt(nz(1.1),[160,1150] if not kuru else [220,1700],'band')*(np.exp(-t*(16 if not kuru else 26))+.10*np.exp(-t*4.5))*np.minimum(1,t/.009);return nrm(b)+.38*np.sin(TP*np.cumsum(105+110*np.exp(-t*45))/S)*np.exp(-t*20)*np.minimum(1,t/.004)
def tozkar(d): n=len(T(d));t=T(d);return flt(nz(d),[260,1500],'band')*np.minimum(1,t/.12)*np.exp(-t*1.9)*(.7+.3*dal(n,7))*env(n,.05,.5)
def pat(): t=T(.24);return flt(nz(.24),[130,900],'band')*np.exp(-t*24)*np.minimum(1,t/.008)+.6*np.sin(TP*95*t)*np.exp(-t*26)
def kalem(d): n=len(T(d));return flt(nz(d),[700,2300],'band')*np.abs(np.sin(TP*2.6*T(d)+2*dal(n,2)))**.7*(.25+.75*dal(n,6))*env(n,.05,.1)
def tel_(d): t=T(d);y=0;  return sum(np.sin(TP*110*h*t+.6*np.sin(TP*.23*t*h))/h**.9*(.5+.5*np.sin(TP*.31*h*t+h)) for h in range(1,8))*env(len(t),.6,.8)
def can(): # uzak kilise çanı
    t=T(4.5);f=233;return sum(g*np.sin(TP*f*r*t+r)*np.exp(-t*k_) for r,g,k_ in((.5,.5,.6),(1,1,.8),(1.19,.5,1.1),(1.5,.35,1.4),(2,.45,1.8),(2.74,.14,3)))*np.minimum(1,t/.012)*env(len(t),.01,1)
def damla(): t=T(.16);f=rng.uniform(620,1150);return np.sin(TP*np.cumsum(f*(1+.6*t/.16))/S)*np.exp(-t*32)*np.minimum(1,t/.004)
def kus(): # yumuşak ıslık
    y=np.zeros(int(.8*S));x=0;f0=rng.uniform(1700,2300)
    for i in range(rng.integers(2,5)):
        d=rng.uniform(.09,.16);t=T(d);f=f0*rng.uniform(.88,1.15)*(1+rng.uniform(-.14,.14)*t/d);b=np.sin(TP*np.cumsum(f)/S)*np.hanning(len(t));j=int(x*S);b=b[:len(y)-j];y[j:j+len(b)]+=b;x+=d+rng.uniform(.03,.08)
    return y
def gol(d): n=len(T(d));t=T(d);return flt(nz(d),[180,750],'band')*(.3+.7*np.sin(TP*.42*t)**2*dal(n,2))*env(n,.7,.8)
def gum(): t=T(2.0);return (np.sin(TP*np.cumsum(44+50*np.exp(-t*18))/S)+.5*np.sin(TP*np.cumsum(98+40*np.exp(-t*18))/S)*np.exp(-t*2))*np.exp(-t*3.2)*np.minimum(1,t/.006)+flt(nz(2.0),420)*np.exp(-t*7)*1.2
k=E;sk,od,ci,sg,fl,ba,ni,gz,ik,nf,k1,a1,si,a2,de,gu,vu,sy,uy,br_,so=[k[x] for x in 'sok ordu ciftci soguk flas bas nisan gorunmez iki nefes kar1 atis1 sikistir atis2 defter gunah vurul soylenti uyanis baris son'.split()]
def R(a,z,g): d=max(.8,z-a);put(F,ruz(d),a,g,-.45);put(F,ruz(d),a,g,.45)
R(-0.0,od+.4,.30);R(od-.2,ik+.3,.24);R(ik,de+.2,.17);R(vu-1.1,uy+.9,.32)
put(F,vida(max(.4,min(.85,od-sk-.3))),max(0,sk-.35),.34,.2);put(F,metal(),sk+.55,.30,.25);put(F,gic(.3),sk+.95,.30)
# ordu: kar içinde kol yürüyüşü, giderek yaklaşır
x=od+.05;i=0
while x<ci-.1:
    for j in range(5): put(F,gic(.2,.8),x+rng.random()*.09,(.16+.16*(x-od)/(ci-od)),rng.uniform(-.8,.8))
    put(G,dav(.5,75),x+.03,.22);x+=B*.75;i+=1
put(F,gic(.3),ci+.25,.34,.15);put(F,gic(.26),ci+1.05,.26,-.1)
y=buz(max(1.2,fl-sg+.3));put(F,y,sg+.4,.17,.2);put(G,y,sg+.4,.30,-.2);put(F,isilti(1.1),fl-.15,.10,.2);put(G,isilti(1.2),fl-.1,.06)
put(F,gic(.4,.8),ba+.5,.30,.2);put(F,gic(.35,.7),ni+.35,.24,-.2)
put(F,solu(1.0,300,1100),nf+.25,.20);put(F,solu(1.0,300,1100),nf+1.6,.15) if k1-nf>2.4 else 0
put(F,gic(.42,1.1),k1-.1,.48,.1);put(F,gic(.25,1.2),k1+.5,.26,.1)
put(F,tufek(0),a1,.44);put(G,tufek(0),a1+.09,.20);put(F,tozkar(1.7),a1+.05,.55,-.3);put(F,tozkar(1.7),a1+.07,.55,.3)
x=si;i=0
while x<min(a2-.3,si+1.8): put(F,pat(),x,.52,-.15+.3*(i%2));put(F,gic(.14),x+.02,.16);x+=.34;i+=1
put(F,tufek(1),a2,.46);put(G,tufek(1),a2+.09,.16)
# defter: gaz lambası odası, kalem
d=vu-de;put(F,flt(nz(d),[90,300],'band')*(.5+.5*dal(len(T(d)),9))*env(len(T(d)),.5,.4),de,.10)
x=de+.5
while x<gu-.5: put(F,kalem(.55),x,.08,.25);x+=.8
put(F,kalem(.9),gu-.05,.13,.25)
put(F,gum(),vu+.02,.80);put(G,gum(),vu+.02,.4)
d=max(1,uy-sy+.2);put(F,tel_(d),sy-.25,.075,-.3)
# uyanış
for i in range(int((so-uy)*1.6)): put(F,damla(),uy+.3+rng.random()*(so-uy-.2),.13*rng.uniform(.4,1),rng.uniform(-.6,.6))
put(G,can(),br_-.1,.30,.25);put(G,can(),br_+1.5,.24,.25);put(G,can(),br_+3.1,.18,.25) if so-br_>2.5 else 0
d=D-so+.3;put(F,gol(d),so-.3,.30,-.3);put(F,gol(d),so-.3,.30,.3)
x=so+.2
while x<D-1: put(G,kus(),x,.13,rng.uniform(-.7,.7));x+=rng.uniform(.6,1.2)
# ---- MÜZİK (re minör -> re majör)
koro([38,50,57],0,od+.8,.55,1500,.25,1.0)
for j,(b,m) in enumerate(((.0,69),(.5,65),(1.5,64),(2,62),(3,57),(3.5,60))): 
    if b*B<od-.5: put(M,kan(m,3,.9),.06+b*B,.40,-.3+.12*j)
put(M,dav(1),.05,.55);put(M,dav(.7),.05+B*2,.5)
# ordu: ağır yürüyüş
koro([38,45,53],od-.2,ci-od+.8,.62,1300,.5);x=od;i=0
while x<ci-.2: put(M,dav(1 if i%2==0 else .6,58),x,.85);put(M,kec([50,45,46,45][i%4],1.4,.8),x,.38);x+=B;i+=1
desen(od+B*1.5,ci,[62,None,65,None,64,None,58,None],B/2,.22)
# çiftçi: yalnız, insan
koro([46,53,62],ci,sg-ci+.8,.40);desen(ci+.05,sg,[74,None,72,69,65,None,67,69],B/2,.30,v=.6);put(M,kec(46,3,.6),ci,.32)
for j in range(int((sg-ci)/(2*B))): put(M,dav(.5),ci+2*B*j,.38)
# açıklama: merak, tıkır tıkır kısa kantele
def merak(a,z,ak,g=.21):
    x=a;i=0
    while x<z-.15:
        c=ak[int((x-a)/(4*B))%len(ak)]
        if i%8 in(0,2,3,5,6): put(M,kan(c[[1,2,3,2,4,3,2,3][i%8]],.6 if i%4 else 1.6,.6)*1,x+hm(),g*(1.15 if i%8==0 else .9),.5*np.sin(i*2.1))
        if i%8==0: put(M,kec(c[0],2.4,.6),x,.30);put(M,dav(.55),x,.34)
        x+=B/2;i+=1
dm,bb,gm,am=[50,62,65,69,74],[46,62,65,70,74],[43,58,62,67,74],[45,57,64,69,72]
merak(sg,ba,[dm,bb]);koro([50,57],sg,ba-sg+.6,.26);merak(ba,ni,[gm,am]);koro([43,55],ba,ni-ba+.6,.26)
merak(ni,gz,[bb,[41,60,65,69,72]]);koro([46,58,65],ni,ik-ni+.3,.36);desen(gz,ik-.3,[77,74,72,69,65],B/2,.22,v=.5)
# iki şey daha: tek uzun ses
koro([57,69],ik-.15,nf-ik+.7,.30,850,.9,.8);put(M,kec(69,3,.4),ik+.02,.22);put(M,kan(57,3,.7),ik+.02,.26)
merak(nf,k1,[dm,gm],.22);koro([38,50],nf,a1-nf,.34);desen(k1,a1-.25,[69,None,67,65,62],B/2,.26)
koro([45,57,64],a1+.35,a2-a1-.3,.32);desen(si-.05,a2-.2,[64,65,69,None,70,69],B/2,.23);x=si
while x<a2-.35: put(M,dav(.5),x,.35);x+=B
koro([38,50,62],a2+.3,de-a2,.34);put(M,kec(50,2.5,.6),a2+.35,.28);put(M,kan(69,2.5,.6),a2+.35+B/2,.24)
# defter: ağır, yavaş piyano
koro([50,57,65],de,vu-de+.3,.26,1300,.9,.9);akl=[([38,57,62,65],0),([46,58,62,65],0),([43,58,62,70],0),([45,57,61,64],0)];x=de+.05;i=0
while x<vu-.4:
    c=akl[i%4][0]
    for j,m in enumerate(c): put(M,kec(m,3.0,.55),x+j*.02,.27 if j else .30,-.2+.13*j)
    if x+B<vu-.4: put(M,kec([69,65,67,64][i%4],2.2,.5),x+B,.24,.2)
    if x+1.5*B<vu-.4: put(M,kan([62,58,62,61][i%4],2.6,.45),x+1.5*B,.20,-.3)
    x+=2*B;i+=1
put(M,dav(1,52),gu-.05,.55)
# yaralanma: yalnız rüzgâr; söylenti: tek çok ince ses
koro([57,58],sy,uy-sy+.3,.20,1500,.8,.6);put(M,kan(62,3,.5),sy+.3,.17)
# uyanış: re majör
D1,G1,A1,Bm=[50,62,66,69,74],[43,59,62,67,74],[45,61,64,69,73],[47,59,62,66,74]
koro([50,57,66],uy-.2,br_-uy+.8,.46,1700,.7);put(M,kec(50,3,.6),uy,.32);desen(uy+.1,br_-.1,[62,66,69,74,73,69,66,None],B/2,.27,v=.6)
koro([43,59,62,71],br_-.1,(so-br_)*.55+.6,.62,2000,.4);koro([45,57,64,69],br_+(so-br_)*.55,(so-br_)*.45+.6,.58,2000,.4)
for j,m in enumerate((55,59,62,67,71,74)): put(M,kan(m,3.2,.7),br_+j*.045,.24,-.5+.2*j)
put(M,dav(.8),br_,.45);put(M,kec(43,3,.7),br_,.38);desen(br_+B,so-.1,[78,76,74,None,76,73],B/2,.25,v=.6)
# son: halk ezgisi gibi, sonra uzayıp söner
f_=max(so+2*B,Z[-1]-.7);x=so;i=0;ez=[74,None,76,78,76,None,74,71,69,None,71,74,73,None,69,None]
while x<f_-.2:
    c=[D1,G1,Bm,A1][(i//4)%4]
    if ez[i%16]: put(M,kan(ez[i%16],2.6,.7),x+hm(),.32,.2)
    if i%2==0: put(M,kan(c[1+(i//2)%3],2.4,.5),x+hm(),.20,-.4)
    if i%4==0: put(M,kec(c[0],2.6,.6),x,.34);put(M,dav(.5),x,.32);koro(c[1:4],x,2*B+.8,.34,1700,.3,.8)
    x+=B/2;i+=1
for j,m in enumerate((50,57,62,66,69,74,78)): put(M,kan(m,4.5,.6),f_+j*.075,.27,-.5+.16*j)
put(M,kec(38,4,.6),f_,.42);koro([50,57,62,66],f_-.1,max(1.2,D-f_+.4),.42,1700,.2,1.2)
# ---- yankı ve denge
def ir(d,k_,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k_);x=flt(flt(x,lp),220,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:X.shape[1]] for c in(0,1)])
i1,i2=ir(2.0,2.8,3600),ir(3.0,1.9,1500)
M=flt(M,45,'high');M=M-.42*flt(M,150,'low',1);M=rev(M,i1,.5)[:,:N];F=(rev(F,i1,.12)+rev(G,i2,1.0,.25))[:,:N]
fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=flt(v,75,'high');v+=.18*flt(v,3200,'high');v/=np.abs(v).max()/.9
e=flt(np.abs(v),6);e=np.clip(e/np.percentile(e,80),0,1)
sat=lambda X,g:np.tanh(X*g/np.percentile(np.abs(X),99.7))
M=sat(M,.8);F=np.tanh(F*1.0)*.9;F=F-flt(F,[1000,4200],'band',1)*.45*e
M=M-flt(M,[1100,4000],'band',1)*.4*e  # konuşurken tellere yer aç
P2=flt(F,[1000,4500],"band",1);bed=M*.40+(F-P2*.4)*.30
def rms(x,w=.12): k_=np.ones(int(w*S))/int(w*S);return np.sqrt(np.maximum(0,fftconvolve(x**2,k_,'same')))+1e-6
vr=rms(v,.35);w=np.ones(int(.12*S))/int(.12*S);on=np.clip(fftconvolve((rms(v,.05)>vr.max()*.08).astype(float),w,'same'),0,1)
br=rms(bed.mean(0));lim=np.minimum(1,np.maximum(vr,np.percentile(vr,40))*10**(-15.3/20)/br);lim=np.minimum(lim,np.roll(lim,-int(.03*S)));h=np.hanning(int(.30*S));lim=fftconvolve(lim,h/h.sum(),'same')
bx=[(0,0),(od-.1,0),(od+.3,-.6),(ci,-2.5),(sg,-4),(ik-.3,-4),(ik,-5),(nf,-4),(a1-.1,-3.5),(a1,-6.5),(a1+.9,-6),(a1+1.3,-3.5),(a2-.1,-3),(a2,-2.5),(a2+.6,-3),(de,-4),(vu-.1,-4),(vu,-1),(vu+1.2,-3.5),(uy-.1,-4),(br_,-4),(so,-5),(Z[-1]-.2,-4.5),(Z[-1]+.4,-1),(D,-1)]
xs=np.maximum.accumulate([a for a,_ in bx]);oto=10**(np.interp(np.arange(N)/S,xs,[b for _,b in bx])/20)
tav=np.minimum(1,np.percentile(br,72)/br);h_=np.hanning(int(.5*S));tav=fftconvolve(tav,h_/h_.sum(),'same')  # konuşma aralarında şişmesin
bed=bed*np.minimum(1-on*(1-lim),tav)*oto;r=20*np.log10(vr/rms(bed.mean(0)))[on>.9];print('konusurken ses/fon dB',np.median(r).round(1),np.percentile(r,5).round(1))
fo=np.ones(N);f=int(max(.6,D-Z[-1]-.15)*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**1.7;v=v/np.maximum(fo,.2)
def yaz(p,x): wavfile.write(p,S,(x.T/np.abs(x).max()*.89*32767).astype(np.int16))
yaz(A[3],np.tanh((v+bed)*fo*1.05));yaz(A[3].replace('.wav','_fon.wav'),bed*fo);print('ok',N/S)
