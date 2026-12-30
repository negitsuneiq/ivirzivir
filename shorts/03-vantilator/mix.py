# python mix.py [ev.json timing.json ses/voice.wav mix.wav]   -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt)
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000; E=json.load(open(A[0])); D=json.load(open(A[1]))['dur']; N=int(D*S); L=E['L']; Z=E['E']; rng=np.random.default_rng(23); TP=2*np.pi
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
def marimba(m,d=1.1,v=1): # gül ağacı çubuk: 1, 3.93, 9.2 kip + keçe tokmak
    t=T(d);f=hz(m);k=4.2+max(0,m-60)*.10
    y=np.sin(TP*f*t)*np.exp(-t*k)+.20*v*np.sin(TP*f*3.93*t+.3)*np.exp(-t*k*3.6)+.045*v*np.sin(TP*f*9.2*t)*np.exp(-t*60)+.10*np.sin(TP*f*2.003*t)*np.exp(-t*k*1.6)
    return (y+flt(nz(d),900)*np.exp(-t*190)*.5)*np.minimum(1,t/.002)*env(len(t),.001,.12)
def rhodes(m,d,v=.6): # yumuşak elektrikli piyano (FM)
    t=T(d+.7);f=hz(m);I=1.15*v*np.exp(-t*2.6)+.12;y=np.sin(TP*f*t+I*np.sin(TP*f*t+.2))+.10*v*np.sin(TP*f*2*t)*np.exp(-t*3)+.05*v*np.sin(TP*f*7.01*t)*np.exp(-t*18)
    return y*np.exp(-t*.75)*np.minimum(1,t/.006)*env(len(t),.002,.6)
def bas(m,d): t=T(d);f=hz(m);y=np.sin(TP*f*t)+.33*np.sin(TP*2*f*t)*np.exp(-t*3)+.10*np.sin(TP*3*f*t)*np.exp(-t*6);return np.tanh(y*1.2)*np.minimum(1,t/.008)*np.exp(-t*1.1)*env(len(t),.006,.07)
def tekme(): t=T(.32);return np.sin(TP*np.cumsum(47+58*np.exp(-t*40))/S)*np.exp(-t*11)*np.minimum(1,t/.002)
def firca(d=.22,k=20): t=T(d);return (flt(nz(d),[420,3400],'band')*(1-np.exp(-t*140))*np.exp(-t*k)+.25*np.sin(TP*185*t)*np.exp(-t*30))
def sil(d): n=len(T(d));return flt(nz(d),[900,3800],'band')*np.hanning(n)**1.3  # fırçanın dairesel sürtmesi
def calkala(): t=T(.09);return flt(nz(.09),[2500,6000],'band')*np.sin(np.pi*np.minimum(1,t/.085))**2*np.exp(-t*12)
def bol(a,z,m): n=max(1,round((z-a)/m));return n,(z-a)/n
hm=lambda:abs(rng.normal(0,.007))
CH={'F':[41,57,60,64,67],'Dm':[38,53,57,60,64],'Gm':[43,58,62,65,69],'C':[36,52,58,62,69],'Bb':[46,57,62,65,69],'Am':[45,55,60,64,67],'G':[43,59,62,66,69],'Em':[40,55,59,62,66],'Cj':[36,55,59,64,67],'D':[38,54,60,64,69]}
def akor(n,x,d,g=.12,ks_=0): # rhodes akoru, hafif kırık
    for j,m in enumerate(CH[n][1:]): put(M,rhodes(m+ks_,d,.55),x+j*.014,g,-.35+.23*j)
def bolum(a,z,ak,lv,riff=None,ks_=0,sw=.10,ao=.11):
    """lv: 0 yalnız akor+bas, 1 + fırça, 2 + tekme/trampet, 3 dolu. riff: [(8'lik adım, marimba notası)] listeleri"""
    n,b=bol(a,z,60/95*2);e8=b/4
    for h in range(n): # h = yarım ölçü (2 vuruş)
        x=a+h*b;c=ak[(h//2)%len(ak)] if n>2 else ak[h%len(ak)];r=CH[c][0]+ks_
        if h%2==0 or n<=2: akor(c,x,b*(2 if h+1<n and n>2 else 1),ao)
        elif lv>=2: akor(c,x+e8*3+e8*sw,b*.35,ao*.55)
        put(M,bas(r,b*(.72 if lv else .95)),x+hm(),.40)
        if lv>=2: put(M,bas(r+(7 if h%2 else 12),e8*.9),x+e8*(3+sw),.26)
        if lv>=1:
            put(M,sil(b*.52),x,.050,-.35);put(M,sil(b*.52),x+b*.5,.045,.35)
            for s in range(4): put(M,calkala(),x+e8*(s+(sw if s%2 else 0))+hm(),(.05 if s%2 else .025)*(1+.25*lv),.45)
        if lv>=2: put(M,tekme(),x+hm(),.62);put(M,firca(),x+b*.5+hm(),.20,.1)
        if lv>=3: put(M,tekme(),x+e8*(3+sw),.36);put(M,firca(.10,45),x+e8*(1+sw),.07,-.2)
        if riff:
            for s,m in riff[h%len(riff)]: put(M,marimba(m+ks_,1.1,.8),x+e8*(s+(sw if s%2==1 else 0))+hm(),(.20+.02*lv)*rng.uniform(.8,1.1),.4*np.sin(m*1.3))
# ---- efektler
def ugultu(d): # vantilatör: pervane geçişi + motor + hava, yumuşak
    n=len(T(d));t=T(d);w=1+.0025*np.sin(TP*.23*t);ph=TP*np.cumsum(92*w)/S;y=.5*np.sin(ph)+.22*np.sin(2*ph+.6)+.09*np.sin(3*ph)+.18*np.sin(TP*100*t);am=.82+.18*np.sin(ph/5)
    k2=.5+.5*np.sin(ph/4);return y*.27+flt(nz(d),[170,560],'band')*(.35+.65*k2**2)*.55+flt(nz(d),[560,1300],'band')*(.4+.6*k2)*.09
def dugme(): # plastik düğme: iki kademe
    y=np.zeros(len(T(.16)))
    for a,g,f in((0,.6,900),(.055,1,620)):
        t=T(.05);b=(np.sin(TP*f*t)*.6+np.sin(TP*f*2.7*t)*.2+flt(nz(.05),1900)*.7)*np.exp(-t*130);i=int(a*S);y[i:i+len(b)]+=b*g
    t=T(.16);return y+np.sin(TP*150*t)*np.exp(-t*50)*.4
def esinti(d,lo=170,hi=1100,h=.8): n=len(T(d));c=dal(n,h);return flt(nz(d),[lo,hi*.5],'band')*(.4+c)+flt(nz(d),[hi*.5,hi],'band')*c**2*.55
def damla(): q=rng.uniform(.07,.12);t=T(q);f=rng.uniform(420,820);return np.sin(TP*(f*t+f*2.2*t*t))*np.exp(-t*42)*np.minimum(1,t/.003)
def tikirti(f=420,k=60,d=.14): t=T(d);return (np.sin(TP*f*t)+.4*np.sin(TP*f*2.37*t)*np.exp(-t*60)+flt(nz(d),1600)*np.exp(-t*170)*.8+.6*np.sin(TP*140*t))*np.exp(-t*k)*np.minimum(1,t/.0015)
def mentese(d,f0=150,f1=210): # hafif menteşe gıcırtısı
    n=len(T(d));r=np.linspace(f0,f1,n)*.16*(.6+.8*dal(n,5));im=np.diff(np.floor(np.cumsum(r)/S),prepend=0)*(.4+.6*rng.random(n));y=np.zeros(n)
    for f,q,g in((290,12,1),(520,14,.55),(860,16,.2)): y+=nrm(sosfilt(butter(2,[f*(1-.5/q),f*(1+.5/q)],'band',fs=S,output='sos'),im))*g
    return y*np.hanning(n)*(.4+.6*dal(n,4))
def kay(d,lo=90,hi=620): n=len(T(d));return (flt(nz(d),[lo,hi],'band')*(.5+.5*dal(n,14))+.25*np.sin(TP*70*T(d))*dal(n,9))*env(n,.10,.18) # zeminde sürüme
def tok_(f=85,k=20): t=T(.35);return np.sin(TP*np.cumsum(f*(1+.6*np.exp(-t*45)))/S)*np.exp(-t*k)+flt(nz(.35),700)*np.exp(-t*60)*.9
def kumas(d): n=len(T(d));return flt(nz(d),[350,2300],'band')*(.25+.75*dal(n,16)**2)*np.hanning(n)**.8
def cirlak(d): # ağustos böceği/cırcır: çok kısık üçlü nabız
    n=len(T(d));t=T(d);o=np.zeros(n)
    for f,p,g in((3150,.62,1),(2780,.81,.6)): c=((t+p*.3)%p);o+=g*np.sin(TP*f*t)*np.where(c<.17,np.sin(np.pi*np.minimum(1,c/.17))*(.5+.5*np.sin(TP*c/.055-1.57)),0)
    return o*env(n,.8,.8)*(.6+.4*dal(n,.6))
def kus(): # kısa ıslık: 2-4 kayan hece
    y=[];f=rng.uniform(1500,2150)
    for _ in range(rng.integers(2,5)): q=rng.uniform(.06,.13);t=T(q);a,b=f*rng.uniform(.88,1.12),f*rng.uniform(.88,1.18);c=np.linspace(a,b,len(t))+80*np.sin(np.pi*t/q);y+=[np.sin(TP*np.cumsum(c)/S)*np.sin(np.pi*np.minimum(1,t/q))**1.4,np.zeros(int(rng.uniform(.03,.08)*S))]
    return np.concatenate(y)
k=E
# vantilatör açık: 0 → cam, akis → sabah
def fan(a,z,g,ka=.35,kz=.6):
    d=z-a+kz;y=ugultu(d);n=len(y);e_=np.ones(n);A_=int(ka*S);R_=int(kz*S);e_[:A_]*=np.linspace(0,1,A_)**1.5;e_[-R_:]*=np.linspace(1,0,R_)**1.7;put(F,y*e_,a,g,-.1);put(F,np.roll(y,700)*e_,a,g*.8,.25)
put(F,dugme(),.02,.75);fan(.05,L[2]-.05,.30,.5,.8);fan(L[2]-.4,k['sart'],.17,.5,.8);fan(k['sart']-.4,k['cam']-.25,.24,.4,.7);put(F,dugme(),max(0,k['cam']-.25),.6)
put(F,dugme(),k['akis']-.12,.75);fan(k['akis']-.05,L[7]-.75,.26,.7,.5);fan(L[7]+.15,k['geri'],.13,.8,.7);fan(k['geri']-.4,k['sabah']-.1,.26,.4,.8);put(F,dugme(),max(0,k['sabah']-.1),.5)
# motor ısısı: şebeke uğultusu, yavaşça kabaran
d=max(1.2,L[2]-k['motor']);t=T(d);u=t/d;put(F,(np.sin(TP*50*t)*.6+np.sin(TP*100*t)*.5+.2*np.sin(TP*200*t+.4)+.1*np.sin(TP*300*t))*(.35+.65*u**1.5)*env(len(t),.3,.4),k['motor'],.34)
# ter: hafif esinti + minik damlalar
d=max(1.5,k['sart']-k['ter']);put(F,esinti(d,200,1300)*env(len(T(d)),.6,.7),k['ter']-.1,.22,.2)
for i in range(int(d*3.2)): put(F,damla(),k['ter']+.15+rng.random()*(d-.4),rng.uniform(.05,.14),rng.uniform(-.7,.7))
# gece: cırcır, yalnız dışarı görünürken
for a,z,g in((k['sart'],k['cam'],.065),(k['cam'],k['akis'],.085),(k['akis'],L[7],.035)):
    d=max(1,z-a+.5);c=cirlak(d);put(F,c,a-.2,g,-.6);put(F,np.roll(c,11000),a-.2,g*.6,.7)
def pencere(x,g=1,p=0): put(F,tikirti(360,70),x-.22,1.3*g,p);put(F,tikirti(270,55),x-.07,1.5*g,p);put(F,mentese(.75),x,.34*g,p);put(F,esinti(1.6,140,900)*np.hanning(len(T(1.6))),x+.1,.26*g,p)
pencere(k['cam'],1,-.35)
# vantilatörü çevirme
d=max(.6,min(1.3,k['karsi']-k['don']-.1));put(F,kay(d),k['don']-.05,.42,-.2);put(F,tok_(95,24),k['don']+d-.1,.40,-.25)
pencere(k['karsi'],.75,.5)
for i,x in enumerate((k['kapi'],k['kapi']+.42)):
    if x<k['akis']-.05: put(F,tikirti(330,80),x-.1,.30-.08*i,.2+.3*i);put(F,mentese(.6,110,165),x,.20-.05*i,.2+.3*i)
# hava akıp geçiyor: geniş, soldan sağa
d=max(2,L[7]-k['akis']);n=len(T(d))
for p in(-.8,.8): put(F,esinti(d+.4,240,1500,.7)*np.interp(T(d+.4),[0,.9,d-.5,d+.4],[0,1,.6,0]),k['akis']+(.0 if p>0 else .25),.30,p)
# geri çekme, kabaran hava
d=max(.5,min(1.1,k['suruk']-k['geri']));put(F,kay(d,80,520),k['geri']-.05,.46,-.1);put(F,tok_(88,26),k['geri']+d-.12,.36,-.1)
d=max(1.4,k['sabah']-k['suruk'])
for p in(-.7,.7): put(F,esinti(d,220,1300,1.0)*np.interp(T(d),[0,d*.6,d],[.15,1,0])**1.2,k['suruk'],.32,p)
# sabah: kuşlar, camlar, perde
x=k['sabah']-.15
while x<D-.8: b_=flt(kus(),2300);g=rng.uniform(.035,.07)*(1 if x<k['son']-1.6 else .5);p=rng.uniform(-.8,.8);put(F,b_,x,g*.55,p);put(G,b_,x,g*.8,p);x+=rng.uniform(.7,1.5)
put(F,kumas(.8),k['kapan']+.55,.24,-.2);put(F,kumas(.6),k['kapan']+1.15,.17,.35)
for i,x in enumerate((k['kapan'],k['kapan']+.38)): put(F,mentese(.35,200,150),x-.3,.12,-.4+.8*i);put(F,tok_(105,22),x,1.0,-.4+.8*i);put(F,tikirti(300,75),x+.10,.95,-.4+.8*i)
# ---- MÜZİK (fa majör, ~95 bpm, hafif sallantılı; sabah +2)
R1=[[(0,72),(1,69),(3,65)],[(1,67),(2,69),(3,64)],[(0,72),(1,74),(3,69)],[(0,67),(2,60)]]
R2=[[(0,65),(1,69),(2,72),(3,76)],[(1,74),(2,72),(3,69)],[(0,67),(1,70),(2,74),(3,77)],[(0,76),(1,72),(3,67)]]
bolum(0,L[1],['F','Dm'],2,R1)
bolum(L[1],k['ter'],['Bb','C'],0,[[(0,65)],[(3,67)]],ao=.12)
bolum(k['ter'],k['sart'],['Dm','Gm','Am'],1,[[(0,69),(3,72)],[],[(2,74)],[(1,72)]],ao=.13)
bolum(k['sart'],k['cam'],['Bb','F'],1,[[(0,65),(2,69)],[(1,72),(3,69)]])
bolum(k['cam'],k['don'],['Gm'],1,[[(0,70),(1,69),(2,67)],[(0,65),(2,67)]])
bolum(k['don'],k['karsi'],['Am'],2,[[(0,72),(1,69),(2,67),(3,69)]])
bolum(k['karsi'],k['kapi'],['Bb'],2,[[(0,74),(1,70),(2,69),(3,70)]])
a,z=k['kapi'],k['akis']
if z-a>.3:
    akor('C',a,z-a,.13);put(M,bas(36,z-a),a,.42);n,b=bol(a,z,.158)
    for i in range(n): put(M,marimba([60,64,67,70,72,76,79,82][min(7,i*8//n)],.8),a+i*b,.12+.12*i/n,-.4+.8*i/n);put(M,firca(.09,48),a+i*b,.03+.09*i/n,.1)
st=L[7]-.42
bolum(k['akis'],st,['F','Am','Bb','C'],3,R2,ao=.13)
# dur → püf noktası: yalnız marimba tıkırtısı ve bas
put(M,marimba(60,1.2),st,.20)
n,b=bol(L[7]+.25,k['geri'],60/95)
for i in range(n): m=[65,60,64,60,67,60][i%6];put(M,marimba(m,.7,.5),L[7]+.25+i*b,.20,.3*(-1)**i);put(M,marimba(m-12,.7,.4),L[7]+.25+(i+.55)*b,.10,-.2)
bolum(k['geri'],k['suruk'],['Dm'],1,[[(0,69),(2,65)],[(1,67)]],ao=.10)
bolum(k['suruk'],k['sabah'],['Gm','C'],2,[[(0,70),(1,74),(2,77)],[(0,76),(1,74),(2,72),(3,70)]],ao=.13)
bolum(k['sabah'],k['son'],['F','Bb','Gm','C'],3,R2,2,ao=.12)
r=D-k['son'];bolum(k['son'],k['son']+r*.5,['Bb'],1,[[(0,69),(2,72)]],2,ao=.12)
x=k['son']+r*.5;akor('F',x,max(.8,D-x),.15,2);put(M,bas(43,max(.8,D-x)),x,.42)
for j,m in enumerate((67,71,74,78)): put(M,marimba(m,1.6),x+j*.11,.19,-.3+.2*j)
# ---- yankı ve denge
def ir(d,k_,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k_);x=flt(x,lp);return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:X.shape[1]] for c in(0,1)])
i1,i2=ir(1.3,4.2,5000),ir(2.4,2.4,1600)
M=flt(M,42,'high');M=rev(M,i1,.32)[:,:N];F=(rev(F,i1,.12)+rev(G,i2,1.0,.25))[:,:N]
fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=flt(v,75,'high');v+=.18*flt(v,3200,'high');v/=np.abs(v).max()/.9
e=flt(np.abs(v),6);e=np.clip(e/np.percentile(e,80),0,1)
sat=lambda X,g:np.tanh(X*g/np.percentile(np.abs(X),99.7))
M=sat(M,.8);F=sat(F,.8);F=F-flt(F,[1000,4200],'band',1)*.45*e
P2=flt(F,[1000,4500],"band",1);bed=M*.42+(F-P2*.5)*.21
def rms(x,w=.12): k_=np.ones(int(w*S))/int(w*S);return np.sqrt(np.maximum(0,fftconvolve(x**2,k_,'same')))+1e-6
vr=rms(v,.35);w=np.ones(int(.12*S))/int(.12*S);on=np.clip(fftconvolve((rms(v,.05)>vr.max()*.08).astype(float),w,'same'),0,1)
br=rms(bed.mean(0));lim=np.minimum(1,np.maximum(vr,np.percentile(vr,40))*10**(-14.5/20)/br);lim=np.minimum(lim,np.roll(lim,-int(.03*S)));h=np.hanning(int(.30*S));lim=fftconvolve(lim,h/h.sum(),'same')
bx=[(0,0),(L[1]-.3,0),(L[1]+.4,-3),(k['ter'],-2.5),(k['sart'],-3),(k['cam'],-3.5),(k['kapi'],-3),(k['akis'],-1.5),(L[7]-.5,-.5),(L[7]-.15,-8),(L[7]+.15,-6),(L[7]+.5,-4),(k['suruk'],-4.5),(k['sabah']-.3,-.5),(k['sabah'],.5),(k['son'],0),(k['son']+1,-1),(D,-1)]
xs=np.maximum.accumulate([a for a,_ in bx]);oto=10**(np.interp(np.arange(N)/S,xs,[b for _,b in bx])/20)
tav=np.minimum(1,np.percentile(br,72)/br);h_=np.hanning(int(.5*S));tav=fftconvolve(tav,h_/h_.sum(),'same')  # konuşma aralarında şişmesin
bed=bed*np.minimum(1-on*(1-lim),tav)*oto;r=20*np.log10(vr/rms(bed.mean(0)))[on>.9];print('konusurken ses/fon dB',np.median(r).round(1),np.percentile(r,5).round(1))
fo=np.ones(N);f=int(min(1.4,max(.8,D-Z[-1]+.5))*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**1.3;v=v/np.maximum(fo,.2)
def yaz(p,x): wavfile.write(p,S,(x.T/np.abs(x).max()*.89*32767).astype(np.int16))
yaz(A[3],np.tanh((v+bed)*fo*1.05));yaz(A[3].replace('.wav','_fon.wav'),bed*fo);print('ok',N/S)
