# python mix.py [ev.json timing.json ses/voice.wav mix.wav]   -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt)
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000; E=json.load(open(A[0])); D=json.load(open(A[1]))['dur']; N=int(D*S); L=E['L']; Z=E['E']; rng=np.random.default_rng(11); TP=2*np.pi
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
# ---- çalgılar
GV=[(butter(2,[f*.86,f*1.16],'band',fs=S,output='sos'),g) for f,g in((196,.8),(330,.7),(560,.5),(930,.3))]
def ks(m,d=2.6,br=.5,bend=0): a=_ks(m,d,br,bend);b=_ks(m+rng.uniform(.02,.05),d,min(.75,br+.15),bend);k=int(rng.uniform(.002,.006)*S);y=a+.45*np.pad(b,(k,0))[:len(a)];y=y*.55+sum(sosfilt(s,y)*g for s,g in GV)*1.1;t_=T(.03);y[:len(t_)]+=flt(nz(.03),1400)*np.exp(-t_*160)*.25;return nrm(y)
def _ks(m,d=2.6,br=.5,bend=0):  # Karplus-Strong tel; bend: perde kayması (yarım ses)
    f=hz(m);P=S/f-.5;p=int(P);n=int(d*S);ex=np.zeros(n);b=rng.uniform(-1,1,p);b=lfilter([1-br],[1,-br],b);b-=b.mean();q=max(1,int(p*.17));b=b-np.roll(b,q);ex[:p]=b
    g=.5*.9985**(110/f*4+.2);fr=P-p;a=np.zeros(p+3);a[0]=1;a[p]=-g*(1-fr);a[p+1]=-g;a[p+2]=-g*fr
    y=lfilter([1],a,ex);y=nrm(y)*np.exp(-T(d)*.6)
    if bend: # sıkma: hafifçe aşağıdan gelip titreşen perde
        t=T(d);c=-.8*bend*np.exp(-(t*7)**2)+.09*np.sin(TP*5.2*t)*np.clip((t-.25)*2,0,1)*np.exp(-t*1.2);pos=np.cumsum(2**(c/12));y=np.interp(np.minimum(pos,n-1),np.arange(n),y)
    return y*env(len(y),.001,.25)
def davul(f=62,d=1.5,h=1): t=T(d);b=np.sin(TP*np.cumsum(f*(1+.55*np.exp(-t*26)))/S)*np.exp(-t*3.4)+.4*np.sin(TP*f*1.59*t)*np.exp(-t*7)+.22*np.sin(TP*f*2.3*t)*np.exp(-t*11);return (b+.35*h*flt(nz(d),650)*np.exp(-t*42)*3)*np.minimum(1,t/.0015)
def kenar(): t=T(.16);return (flt(nz(.16),[500,1700],'band')*2+np.sin(TP*410*t)*.5)*np.exp(-t*34)
def ney(ns): # [(nota, süre)] bağlı xiao çizgisi
    d=sum(x[1] for x in ns);n=len(T(d+.3));m=np.zeros(n);k=0;art=np.zeros(n)
    for a,q in ns: j=int(q*S);m[k:k+j]=a;art[k:k+int(.09*S)]+=np.hanning(int(.09*S))[:max(0,n-k)];k+=j
    m[k:]=ns[-1][0];w=int(.07*S);m=np.convolve(np.pad(m,(w,w),'edge'),np.ones(w)/w,'same')[w:-w];t=np.arange(n)/S
    vib=.16*np.sin(TP*(4.6*t+.25*np.sin(t)))*np.interp((t%1.6),[0,.35,.9,1.6],[.1,.3,1,.8]);ph=TP*np.cumsum(hz(m-12+vib-.18*art))/S;am=env(n,.35,.6)*(.82+.18*dal(n,3))*(1-.35*art)
    y=np.sin(ph)+.38*np.sin(2*ph+.4)+.16*np.sin(3*ph+.9)+.05*np.sin(4*ph);br=flt(rng.standard_normal(n),[500,2000],'band')*(.13+.30*art);return (y+br)*am
def yay(ns,d): # sıcak yaylı dokusu
    t=T(d+1.6);o=np.zeros((2,len(t)))
    for q in ns:
        for c in(0,1):
            for det in(-.07,.02,.08):
                f=hz(q+det*(1 if c else -.9));v=.0035*np.sin(TP*(4.3+det*4)*t+q+c*2);ph=TP*f*t+v*f/4;o[c]+=sum(np.sin(h*ph+q*h+c)/h**1.25*np.exp(-(h*f/1500)**2) for h in range(1,8))
    return o*env(len(t),.9,1.5)/len(ns)
def pad(ns,t0,d,g):
    p=yay(ns,d);g=g*.8;k=int(max(0,t0-.35)*S);m=min(p.shape[1],M.shape[1]-k);M[:,k:k+m]+=p[:,:m]*g
# ---- efektler
def moloz(d,n,lo=250,hi=1300): # düşen taş/toprak parçaları
    o=np.zeros(len(T(d))+S//2)
    for _ in range(n):
        a=int(min(.98,rng.beta(1.2,2.6))*d*S);q=.03+rng.random()*.09;t=T(q);f=lo*(hi/lo)**rng.random();b=(flt(nz(q),[f*.7,f*1.6],'band')*2+.35*np.sin(TP*f*t))*np.exp(-t*(38+rng.random()*40));o[a:a+len(b)]+=b*rng.random()**1.5
    return o
def surtme(d,lo,hi,hiz=9): x=flt(nz(d),[lo,hi],'band');n=len(x);return x*(.25+.75*dal(n,hiz)**2)*env(n,.08,.2)
def tanecik(d,yog,lo,hi,dec=260): # yağmur/toprak taneleri
    n=len(T(d));x=(rng.random(n)<yog/S)*rng.random(n)**2*rng.choice([-1,1],n);k=np.exp(-np.arange(int(.03*S))/S*dec);return flt(fftconvolve(x,k)[:n],[lo,hi],'band')
def gicir(d,f0=95,f1=150,sik=26): # tahta: yapış-kay darbeleri + gövde tınlaması
    n=len(T(d));r=np.linspace(f0,f1,n)/95*sik*(.55+.9*dal(n,5));ph=np.cumsum(r)/S;im=np.diff(np.floor(ph),prepend=0)*(.4+.6*rng.random(n));y=np.zeros(n)
    for f,q,g in((230,14,1),(410,16,.7),(690,18,.4),(1040,18,.16)): b=butter(2,[f*(1-.5/q),f*(1+.5/q)],'band',fs=S,output='sos');y+=nrm(sosfilt(b,im))*g
    return y*env(n,.12,.3)*(.4+.6*dal(n,4))
def ates(d): n=len(T(d));t=T(d);return (flt(nz(d),200)*1.2*(.4+.6*dal(n,7))+flt(tanecik(d,11,250,1200,190),1300)*6)*env(n,.05,.6)
def tutus(d=1.0): t=T(d);return flt(nz(d),[90,520],'band')*3*np.minimum(1,t/.10)*np.exp(-t*3.6)*(.7+.3*np.sin(TP*14*t))
def top(): t=T(2.2);return np.sin(TP*np.cumsum(38+80*np.exp(-t*17))/S)*np.exp(-t*2.4)*1.3+flt(nz(2.2),420)*np.exp(-t*4.5)*5+flt(nz(2.2),1500)*np.exp(-t*30)*2
def tokmak(): t=T(.4);return np.sin(TP*np.cumsum(58+70*np.exp(-t*45))/S)*np.exp(-t*13)+flt(nz(.4),[160,900],'band')*np.exp(-t*36)*1.6
def ruzgar(d): n=len(T(d));c=dal(n,.9);o=flt(nz(d),[160,520],'band')*(.35+c)+flt(nz(d),[520,1100],'band')*c**2*.6;return o*env(n,.7,.8)
def islak(d): n=len(T(d));return surtme(d,220,1100,6)*1.1+np.convolve(moloz(d,int(d*9),150,420)[:n],np.ones(30)/30,'same')*1.2
k,L_=E,L
# KESİM: tek vuruş, sonra taş sürtmesi ve ufalanma
put(F,flt(nz(k['kes']+.05),[120,420],'band')*np.linspace(0,1,len(T(k['kes']+.05)))**2.5,0,.7)
t=T(1.8);put(F,np.sin(TP*np.cumsum(33+75*np.exp(-t*10))/S)*np.exp(-t*2.6),k['kes'],1.3);put(F,surtme(1.25,130,900,16)*np.linspace(1,.25,len(T(1.25))),k['kes']+.04,1.1,-.15);put(F,moloz(2.2,90),k['kes']+.1,.75,.25);put(F,moloz(1.8,40,140,500),k['kes']+.2,.8,-.35)
# harç
for j,q in enumerate((0,.75,1.5)): put(F,islak(.62),k['harc']+q,.34,(-1)**j*.25)
d=max(1.2,Z[4]-L[4]);put(F,islak(d),L[4]+.3,.28,.2)
# yağmur
d=max(1.6,L[4]-k['yag']+.3);n=len(T(d));y=(tanecik(d,2600,500,2600,700)*.9+flt(nz(d),[450,2000],'band')*.05)*env(n,.35,.6)
for _ in range(int(d*9)): q=T(.07);f=rng.uniform(420,900);a_=int(rng.random()*(n-len(q)-1));y[a_:a_+len(q)]+=np.sin(TP*(f*q+f*4*q*q))*np.exp(-q*70)*rng.uniform(.1,.4)
for p in(-.7,.7): put(F,y*.5+np.roll(y,9000)*.5*(1 if p<0 else .7),k['yag']-.15,.36,p)
# toprak dökme, tokmak, kalıp
d=max(.8,min(1.8,k['tok']-k['dok']+.2));put(F,(tanecik(d,2200,180,1400,160)*1.6+flt(nz(d),[140,600],'band')*.5)*env(len(T(d)),.15,.5),k['dok'],.55,-.2)
st=.36;nt=max(3,round((k['kal']-.12-k['tok'])/st));st=(k['kal']-.12-k['tok'])/nt
for i in range(nt): put(F,tokmak(),k['tok']+i*st+rng.normal(0,.008),(.62 if i%2==0 else .46),(-.3,.3)[i%2]); put(F,moloz(.2,5,200,700),k['tok']+i*st,.12)
put(F,gicir(max(.7,min(1.3,Z[7]-k['kal']))),k['kal'],.34,.25)
# çöl
d=max(2,L[10]-k['col']+.3)
for p in(-.8,.8): put(F,ruzgar(d),k['col']-.3,.50,p)
for i in range(5): q=.35+rng.random()*.25;put(F,surtme(q,700,2400,22)*np.hanning(len(T(q))),k['col']+.5+i*.62,.30,(-1)**i*.5)
for i in range(3): put(F,moloz(.5,22,300,1100),k['col']+1.9+i*.5,.30,.3-i*.3)
# dumanlar, top, nöbet zinciri
for i,x in enumerate((k['d1'],k['d2'],k['d3'])): put(F,tutus(),x-.06,.55+.12*i,(-.45,.45,0)[i]);put(F,ates(max(.8,k['top']-x)),x+.1,.20,(-.45,.45,0)[i])
put(F,top(),k['top'],1.0);put(G,flt(top(),260),k['top']+.55,.40,-.6);put(G,flt(top(),190),k['top']+1.1,.22,.6)
nr=6;span=max(.9,Z[12]-k['relay'])
for i in range(nr):
    x=k['relay']+span*(1-(1-i/(nr-1))**1.25)*.95;u=i/(nr-1);y=flt(tutus(.8),1200-900*u);put(F,y,x,.60*(1-u)**1.3,.6*u*(-1)**i);put(G,y,x,.30*(1-.45*u),.6*u*(-1)**i)
# ordu
end=k['son']-.1;d=max(1.5,end-k['ordu']);n=len(T(d));sw=np.interp(T(d),[0,min(1.2,d/3),d-.8,d],[.35,1,.9,0]);y=np.zeros(n+S)
for i in range(int(d/.52)+1):
    for _ in range(16):
        a=int(max(0,i*.52+rng.normal(.03,.032))*S);q=.11;t_=T(q);b=(flt(nz(q),[110,650],'band')*1.4+np.sin(TP*82*t_)*.7)*np.exp(-t_*36)*rng.random();e_=min(len(b),len(y)-a);y[a:a+e_]+=b[:e_] if e_>0 else 0
put(F,y[:n]*sw,k['ordu'],.20)
mr=sum(flt(nz(d),[f*.8,f*1.25],'band')*dal(n,4)**2 for f in(210,330,520));put(F,mr*sw,k['ordu'],.22,-.2)
# kapı
d=max(1.4,min(2.6,end-k['kapi']+.3));put(F,flt(gicir(d,60,85,12),620),k['kapi']-.15,.60,-.1);put(F,flt(surtme(d,70,300,8),300)*1.5,k['kapi']-.1,.8);put(F,davul(44,1.6,.4),k['kapi']+d-.45,.55)
# ---- MÜZİK: re merkezli pentatonik (re fa sol la do)
P5=[0,3,5,7,10]
def pn(i,o=62): return o+12*(i//5)+P5[i%5]
def tel(i,x,g=.3,p=0,b=0,o=62,d=2.6): put(M,ks(pn(i,o),d,rng.uniform(.45,.68),b),x+abs(rng.normal(0,.011)),g*rng.uniform(.72,1.12),p)
def supur(x,a,b,g=.16,dt=.045):
    r=range(a,b) if b>a else range(a,b,-1)
    for j,i in enumerate(r): tel(i,x+j*dt,g*(.7+.3*j/len(r)),-.5+j/len(r),0,50,1.8)
def bol(a,z,m): n=max(1,round((z-a)/m));return n,(z-a)/n
# 0 vurucu açılış + sönüş
put(M,davul(50,2.4),k['kes'],1.15);put(M,davul(74,1.2),k['kes']+.02,.45,.3);supur(k['kes']+.02,12,3,.20,.035);pad([38,45,50],0,L[2],.26)
tel(0,k['kes']+.55,.34,-.2,1,50,3.5)
for x,i,b in((L[1]+.15,7,0),(L[1]+1.15,5,1),(L[1]+2.3,4,0),(L[1]+3.0,3,1)):
    if x<L[2]-.3: tel(i,x,.26,.2*(-1)**i,b)
# 1 soru: ney girer
pad([38,45,53],L[2],L[3]-L[2],.24);q=(L[3]-L[2])/8;put(M,ney([(69,q*2),(72,q),(69,q),(67,q*1.6),(62,q*2)]),L[2]+.1,.115,-.15)
# 2 tuğla: seyrek tel + yumuşak davul
def bolum(a,z,akor,desen,g,dr,m=2.6):
    n,b=bol(a,z,m)
    for j in range(n):
        x=a+j*b;C=akor[j%len(akor)];pad(C,x,b,.21)
        for s,i,bd in desen[j%len(desen)]: tel(i,x+s*b,g*(1.1 if s==0 else .9),.4*np.sin(i*2.1),bd)
        for s,v,f in dr: put(M,davul(f,1.4,.6),x+s*b,v)
bolum(L[3],L[4],[[38,45,50],[36,43,48]],[[(0,2,0),(.25,4,0),(.5,5,1),(.75,4,0)],[(0,3,0),(.375,1,0),(.625,2,1)]],.27,[(0,.30,56)])
# 3 harç/pirinç: çok seyrek, ney
pad([41,48,57],L[4],(L[5]-L[4]),.20);pad([43,50,58],L[5],L[6]-L[5],.21)
for x,i,b in((L[4]+.1,5,1),(L[4]+2.1,3,0),(L[5],6,1),(L[5]+1.7,4,0)): tel(i,x,.25,.25*(-1)**i,b,62,3.2)
q=(L[6]-L[5])/7;put(M,ney([(72,q*1.5),(74,q*.5),(77,q*2),(74,q),(72,q*1.5)]),L[5]+.15,.10,.2)
# 4 gövde + kalıp: ritim
bolum(L[6],k['tok'],[[38,45,50]],[[(0,0,0),(.25,2,0),(.5,3,0),(.75,4,0)]],.28,[(0,.55,54),(.625,.30,62)],2.2)
a,z=k['tok'],L[8];nb=max(1,round((z-a)/(st*4)));b=(z-a)/nb
for j in range(nb):
    x=a+j*b;pad([[38,45,50],[41,48,53],[43,50,55],[36,43,48]][j%4],x,b,.18)
    for s,v,f in((0,.62,52),(.375,.30,66),(.5,.42,58),(.875,.28,66)): put(M,davul(f,1.0),x+s*b,v,.15*np.sin(s*9))
    for s,i in zip((0,.25,.5,.75),([0,3,5,4],[1,4,6,5],[2,5,4,3],[0,3,4,2])[j%4]): tel(i,x+s*b,.25,.45*np.sin(i*1.7),0,62,2.2)
# 5 çöl: hava
pad([38,45,52],L[8],L[9]-L[8],.17);pad([41,48,55],L[9],L[10]-L[9],.20);q=(L[10]-L[8]-.4)/12
put(M,ney([(74,q*2),(77,q),(79,q*2.5),(77,q*.5),(74,q*2),(72,q),(69,q*2.6)]),L[8]+.25,.135,.1);tel(0,L[8]+.05,.28,0,1,50,4);tel(5,L[9],.24,.3,1)
# 6 "asıl silah haberdi"
pad([38,45,50],L[10],L[11]-L[10],.22);x=L[10]+.05
for j,s in enumerate((0,.33,.66)): put(M,davul(48,1.8),x+s*(L[11]-L[10]),.40+.08*j);tel((0,2,0)[j],x+s*(L[11]-L[10]),.30,0,0,50,3)
# 7 duman gerilimi: katmanlanan davul, sonra koşu
ps=[L[11],k['d1'],k['d2'],k['d3'],k['top'],k['relay'],Z[12]+.25]
for j in range(6):
    a,z=ps[j],ps[j+1]
    if z-a<.12: continue
    n,b=bol(a,z,.30 if j<5 else .20);pad([[38,45],[38,45,50],[39,46,51],[41,48,53],[43,50,55],[38,45,50,57]][j],a,z-a,.17+.022*j)
    if j in(1,2,3): put(M,davul(46,1.8),a,.55+.14*j)
    for i in range(n):
        ac=i%4==0;put(M,davul(60 if ac else 72,.8,.8),a+i*b,(.13+.055*j)*(1.5 if ac else .8),.3*np.sin(i*1.3))
        if j>=2 and i%2: put(M,flt(kenar(),900),a+i*b,.05+.015*j,.35)
        if j>=1 and i%2==0: tel([0,1,0,2,0,3,1,2][(i//2)%8]+(j>3)*2,a+i*b,.13+.02*j,-.3,0,50,.9)
put(M,davul(50,2.4),k['top'],.9)
# 8 duruş, ordu, kapı
stop=Z[12]+.25;put(M,davul(44,2.6),stop,.85);pad([38,45],k['ordu'],max(1,k['kapi']-k['ordu']),.13)
n,b=bol(k['ordu'],k['kapi'],1.04)
for i in range(n): put(M,davul(46,1.5,.3),k['ordu']+i*b,.30+.05*i)
pad([36,43,50],k['kapi'],max(1,k['son']-k['kapi']),.20);q=max(.2,(k['son']-k['kapi'])/6);put(M,ney([(69,q*2),(67,q),(65,q*2)]),k['kapi']+.1,.12);tel(2,k['kapi'],.30,0,1,50,3.5)
# 9 final: çözülme (re majör pentatonik)
R=D-k['son'];put(M,davul(50,2.2),k['son'],.8);pad([38,45,50,54,57],k['son'],max(.8,R-1.0),.26)
for j,m_ in enumerate((50,57,62,66,69,74)): put(M,ks(m_,2.8,.45),k['son']+j*.07,.25,-.5+j*.2)
for s,m_ in((.32,69),(.45,71),(.58,74)): put(M,ks(m_,2.4,.45,1),k['son']+s*R,.26,.15)
put(M,davul(56,1.4),k['son']+.58*R,.40)
# ---- yankı ve denge
def ir(d,k_,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k_);x=flt(x,lp);return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:X.shape[1]] for c in(0,1)])
i1,i2=ir(2.2,2.8,4200),ir(3.4,1.7,1500)
M=flt(M,42,'high');M=rev(M,i1,.50)[:,:N];F=(rev(F,i1,.18)+rev(G,i2,1.0,.25))[:,:N]
fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=flt(v,75,'high');v+=.18*flt(v,3200,'high');v/=np.abs(v).max()/.9
e=flt(np.abs(v),6);e=np.clip(e/np.percentile(e,80),0,1)
sat=lambda X,g:np.tanh(X*g/np.percentile(np.abs(X),99.7))
M=sat(M,.8);F=sat(F,.8);F=F-flt(F,[1000,4200],'band',1)*.45*e
P2=flt(F,[1000,4500],"band",1);bed=M*.42+(F-P2*.5)*.21
def rms(x,w=.12): k_=np.ones(int(w*S))/int(w*S);return np.sqrt(np.maximum(0,fftconvolve(x**2,k_,'same')))+1e-6
vr=rms(v,.35);w=np.ones(int(.12*S))/int(.12*S);on=np.clip(fftconvolve((rms(v,.05)>vr.max()*.08).astype(float),w,'same'),0,1)
br=rms(bed.mean(0));lim=np.minimum(1,np.maximum(vr,np.percentile(vr,40))*10**(-14.5/20)/br);lim=np.minimum(lim,np.roll(lim,-int(.03*S)));h=np.hanning(int(.30*S));lim=fftconvolve(lim,h/h.sum(),'same')
bed=bed*(1-on*(1-lim));r=20*np.log10(vr/rms(bed.mean(0)))[on>.9];print('konusurken ses/fon dB',np.median(r).round(1),np.percentile(r,5).round(1))
fo=np.ones(N);f=int(1.0*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**1.3;v=v/np.maximum(fo,.2)
def yaz(p,x): wavfile.write(p,S,(x.T/np.abs(x).max()*.89*32767).astype(np.int16))
yaz(A[3],np.tanh((v+bed)*fo*1.05));yaz(A[3].replace('.wav','_fon.wav'),bed*fo);print('ok',N/S)
