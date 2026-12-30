import json,numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000; E=json.load(open('ev.json')); D=json.load(open('timing.json'))['dur']; N=int(D*S); L=E['L']; rng=np.random.default_rng(3)
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(int(d*S))/S
def env(n,a,r): e=np.ones(n);A=max(1,int(a*S));R=max(1,int(r*S));e[:A]=np.linspace(0,1,A)[:n];e[-R:]*=np.linspace(1,0,R)**1.6;return e
F=np.zeros((2,N+S*4)); M=np.zeros((2,N+S*4))
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:B.shape[1]-k];B[0,k:k+len(x)]+=x*g*np.sqrt((1-p)/2)*1.41;B[1,k:k+len(x)]+=x*g*np.sqrt((1+p)/2)*1.41
def whoosh(d=.55,lo=300,hi=2600):
    n=rng.standard_normal(int(d*S));o=np.zeros_like(n);c=8
    for i in range(c): 
        f=lo*(hi/lo)**(np.sin((i+.5)/c*np.pi)); w=np.maximum(0,1-np.abs(np.linspace(0,c,len(n))-(i+.5)));o+=flt(n,[f*.6,f*1.5],'band')*w
    return o*np.hanning(len(n))
def boom(d=1.6,f0=95,f1=34): t=T(d);f=f1+(f0-f1)*np.exp(-t*9);return np.sin(2*np.pi*np.cumsum(f)/S)*np.exp(-t*3.2)
def ping(f=1150,d=1.6,k=3.2): t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*5))*np.exp(-t*k)*np.minimum(1,t/.004)
def click(f=900): t=T(.09);return np.sin(2*np.pi*f*t)*np.exp(-t*60)
def rumble(d,f=140): return flt(rng.standard_normal(int(d*S)),f)*env(int(d*S),.05,d*.7)*5
def bubbles(d,n):
    o=np.zeros(int(d*S)+S)
    for _ in range(n): a=int(rng.random()*d*S);t=T(.05+rng.random()*.08);f=350+rng.random()*900;b=np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*38);o[a:a+len(b)]+=b*(.3+rng.random()*.7)
    return o
def sea(d): n=rng.standard_normal(int(d*S));t=T(d);return flt(n,[200,1400],'band')*(.55+.45*np.sin(2*np.pi*.33*t))*env(len(n),.3,.5)
def zap(d): 
    t=T(d);n=rng.standard_normal(len(t));g=(np.repeat(rng.random(len(t)//400+1),400)[:len(t)]>.35);return (np.sign(np.sin(2*np.pi*100*t))*.25+flt(n,2500,'high')*.6*g)*env(len(t),.02,.12)
def under(d): return flt(rng.standard_normal(int(d*S)),170)*env(int(d*S),.4,.6)*3
def riser(d): t=T(d);return (np.sin(2*np.pi*np.cumsum(180*(5**(t/d)))/S)*.25+flt(rng.standard_normal(len(t)),[600,4000],'band')*.4)*(t/d)**2
def scrape(d): n=flt(rng.standard_normal(int(d*S)),[250,1700],'band');t=T(d);return n*(.5+.5*np.abs(np.sin(2*np.pi*2.3*t)*np.sin(2*np.pi*5.1*t)))*env(len(n),.3,.15)
# efektler
put(F,under(L[2]+.2),0,.30);put(F,rumble(.7),max(0,E['KOP']-.35),.55);put(F,boom(),E['KOP'],.95);put(F,rumble(1.8,300),E['KOP'],.6);put(F,zap(.5),E['KOP'],.28,-.2);put(F,zap(.22),E['KOP']+.75,.12,.3);put(F,boom(1.8,60,30),L[1]-.1,.5)
for i in (2,8,12): put(F,whoosh(.8,160,1100),L[i]-.32,.38,(-1)**i*.25)
put(F,whoosh(.7,160,1200),E['son']-.3,.3)
put(F,ping(780,1.6,4),E['c0']-.05,.16,-.4);put(F,riser(E['c1']-E['c0']),E['c0'],.06);put(F,ping(520,1.6,3.2),E['c1'],.24,.3);put(F,boom(.6,120,60),E['c1'],.4);put(F,ping(780,1.2,5),E['c2']-.1,.12,-.4)
for k in range(9): put(F,click(1000+k*70),L[3]+.95+k*.12,.13)
put(F,sea(L[5]-L[4]),L[4],.34);put(F,bubbles(1.8,26),L[4]+.3,.13);put(F,under(L[8]-L[6]),L[6],.25);put(F,flt(scrape(E['cc']-L[6]),700),L[6],.34)
t=T(.9);put(F,sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in((410,5),(873,7),(1530,9),(2310,13))),E['cc'],.10);put(F,boom(.9,110,45),E['cc'],.6);t=T(.9);put(F,flt(np.sign(np.sin(2*np.pi*np.cumsum(60+60*t)/S)),900)*env(len(t),.05,.4),E['cc']+.05,.05)
put(F,sea(L[12]-L[8]),L[8],.26)
for a,b in((E['a0'],E['a1']),(L[9],E['E'][9]+.3),(L[11]+.1,E['E'][11])):
    d=max(.4,b-a);t=T(d);put(F,flt((np.sin(2*np.pi*82*t)+.5*np.sign(np.sin(2*np.pi*41*t)))*(.7+.3*np.sin(2*np.pi*11*t)),700)*env(len(t),.15,.2),a,.12,.2)
put(F,ping(784,.6,8),E['a1'],.12);put(F,ping(1175,.8,7),E['a1']+.1,.12);put(F,flt(bubbles(.5,14),900),E['b0']+.5,.2);put(F,boom(.5,170,70),E['b0']+.5,.3)
put(F,boom(.5,150,80),L[10]+.6,.3)
put(F,zap(E['kt']+.65-E['ar']),E['ar'],.0);put(F,flt(zap(E['kt']+.65-E['ar']),2200),E['ar'],.13);put(F,boom(.8,90,45),E['ar'],.45);put(F,ping(587,1.4,4),L[14]+.1,.13,-.2);put(F,ping(880,1.6,3.5),L[14]+.24,.13,.2);put(F,whoosh(1.0,140,800),E['gd']-.2,.3);put(F,flt(bubbles(L[15]-E['gd'],14),800),E['gd'],.09)
for k in range(4): put(F,click(620),L[15]+.35+k*.35,.2)
put(F,whoosh(1.0,200,1800),E['yo']-.1,.22,.4)
for k in range(28): put(F,click(700+rng.random()*900),L[16]+.2+k*.065,.05,rng.random()-.5)
put(F,ping(587,1.8,2.8),E['son'],.14);put(F,boom(.9),E['son'],.45)
# müzik: re minör, 100 bpm
bt=.6; bar=bt*4; hz=lambda m:440*2**((m-69)/12)
CH=[[50,57,62,65,69],[46,53,58,62,65],[53,57,60,65,72],[48,55,60,64,67]]; HI=[[50,57,62,66,69],[55,59,62,67,71],[57,61,64,69,73],[50,57,62,66,69]]
def pad(ns,d):
    t=T(d+.9);o=np.zeros((2,len(t)))
    for n in ns:
        for c in (0,1):
            for det in (-.06,.05): 
                f=hz(n+det*(1 if c else -1));o[c]+=sum(np.sin(2*np.pi*f*h*t+n*h+c)/h**1.7 for h in range(1,6))
    return o*env(len(t),.7,.95)
def pluck(n): t=T(.7);f=hz(n);return sum(np.sin(2*np.pi*f*h*t)/h*np.exp(-t*(6+h*4)) for h in range(1,7))*np.minimum(1,t/.003)

# bölümler: gizem → araştırma → av → kopukluk → ince iş → çözüm → soru (sus) → final
sec=[(0,0,CH),(L[2]-.1,1,CH),(L[4],2,[CH[2],CH[3],CH[0],CH[1]]),(L[6],3,CH),(E['cc'],4,[CH[1],CH[3],CH[0],CH[2]]),(L[10],1,[CH[0],CH[1]]),(L[11],3,[CH[2],CH[3],CH[1],CH[3]]),(L[12],0,[CH[1],CH[0]]),(E['ar'],1,[CH[1],CH[3]]),(L[14],4,HI),(L[15],-1,[HI[1]]),(E['yo'],4,HI),(E['son'],5,[HI[0]])]
for q,(a,lv,C0) in enumerate(sec):
    z=sec[q+1][0] if q+1<len(sec) else D; n=max(1,round((z-a)/bar*2)/2); bl=(z-a)/max(1,round((z-a)/bar)); nb=max(1,round((z-a)/bar)); s=bl/4
    for b in range(nb):
        t0=a+b*bl;C=C0[b%len(C0)];p=pad(C,bl);k=int(t0*S);m=min(p.shape[1],M.shape[1]-k);M[:,k:k+m]+=p[:,:m]*(.035 if lv<0 else .06+.006*max(lv,0))
        tt=T(bl);f=hz(C[0]-12)
        if lv>=0: put(M,(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*env(len(tt),.03,.4),t0,.12+.03*lv)
        if lv in(1,2,3,4):
            pat={1:[0,6,10],2:[0,3,6,8,11,14],3:range(0,16,2),4:range(16)}[lv]
            for i in pat: put(M,pluck(C[[1,2,3,4,3,2,4,3][(i+b)%8]]+12),t0+i*s/4,(.10 if lv<3 else .06)*(1.25 if i%4==0 else .85),.45*np.sin(i*1.9))
        if lv>=3 and lv<5:
            for i in range(4):
                x=T(.28);put(M,np.sin(2*np.pi*np.cumsum(46+75*np.exp(-x*38))/S)*np.exp(-x*13),t0+i*s,.34)
                if lv==4: put(M,flt(rng.standard_normal(int(.05*S)),7000,'high')*np.exp(-T(.05)*80),t0+i*s+s/2,.06,.3)
                if lv==4 and i%2: y=T(.2);put(M,flt(rng.standard_normal(len(y)),[900,5000],'band')*np.exp(-y*22),t0+i*s,.13)
ir=rng.standard_normal((2,int(1.8*S)))*np.exp(-T(1.8)*3.4);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
def rev(X,w): return np.stack([X[c]+w*fftconvolve(X[c],ir[c])[:X.shape[1]] for c in(0,1)])
M=rev(M,.35)[:,:N];F=rev(F,.22)[:,:N]
fs,v=wavfile.read('ses/voice.wav');v=v.astype(float)/(32768 if v.dtype==np.int16 else 1);v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=flt(v,75,'high');v+=.18*flt(v,3200,'high');v/=np.abs(v).max()/.9
e=flt(np.abs(v),6);e=np.clip(e/np.percentile(e,80),0,1);g=1-.5*e
M*=.75/np.percentile(np.abs(M),99.9);F*=.8/np.percentile(np.abs(F),99.95)
P=flt(F,[1000,4200],'band',1);F=F-P*.45*e
bed=M*.36+F*.32
def rms(x,w=.12): k=np.ones(int(w*S))/int(w*S); return np.sqrt(np.maximum(0,fftconvolve(x**2,k,'same')))+1e-6
vr=rms(v,.35); on=np.clip(fftconvolve((rms(v,.05)>vr.max()*.08).astype(float),np.ones(int(.12*S))/int(.12*S),'same'),0,1)
br=rms(bed.mean(0)); lim=np.minimum(1,np.maximum(vr,np.percentile(vr,40))*10**(-12.5/20)/br); lim=np.minimum(lim,np.roll(lim,-int(.03*S))); k=np.hanning(int(.12*S));lim=fftconvolve(lim,k/k.sum(),'same')
G=1-on*(1-lim); bed=bed*G; print('konusurken ses/fon dB',np.median(20*np.log10(vr/rms(bed.mean(0)))[on>.9]).round(1), np.percentile(20*np.log10(vr/rms(bed.mean(0)))[on>.9],5).round(1))
mx=v+bed;f=int(.6*S);mx[:,-f:]*=np.linspace(1,0,f)**1.2
mx=np.tanh(mx*1.05)
wavfile.write('mix.wav',S,(mx.T/np.abs(mx).max()*.89*32767).astype(np.int16));print('ok',N/S)
