# python mix.py [ev.json timing.json ses/voice.wav mix.wav]  -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt, mikste duyulduğu düzeyde)
# ses yerine "-" verilirse yalnız fon üretilir (kısma, timing.json'daki sözcük zamanlarına göre yapılır).
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000;E=json.load(open(A[0]));TJ=json.load(open(A[1]));D=TJ['dur'];N=int(D*S);L=E['L'];Z=E['E'];rng=np.random.default_rng(47);TP=2*np.pi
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
# ======== ÇALGILAR
def tel(f,n,v,g): # Karplus-Strong, mızrap eşiğe yakın
    q=S/f-1;p=int(q);fr=q-p;s=.32;x=np.zeros(n);b=flt(rng.standard_normal(p+40),1300+2600*v,o=1)[40:];b=nrm(b-b.mean());b=b-.7*np.roll(b,int(p*.16));x[:p]=b
    a=np.zeros(p+4);a[0]=1;a[p:p+4]=-g*np.convolve([1-fr,fr],[s/2,1-s,s/2]);return lfilter([1],a,x)
def bag(m,d=2.2,v=.7,cift=True): # bağlama: iki tel birlik + alt oktav, tekne tınısı
    n=int(d*S);t=T(d);f=hz(m);y=tel(f*1.0009,n,v,.9965)+.8*tel(f*.9993,n,v,.9965)
    if cift and m>57: y+=.42*tel(f/2,n,v*.8,.997)
    y=nrm(y);y=y+.5*flt(y,[190,420],'band',1)+.25*flt(y,[600,1100],'band',1)
    y=y+flt(nz(d),[350,1500],'band')*np.exp(-t*140)*.18*v  # mızrap dokunuşu
    return flt(y,3800,o=1)*.45*np.minimum(1,t/.0015)*np.exp(-t*.9)*env(n,.001,min(.6,d*.5))
def ney(nota,B,v=.7,cik=.7): # nota: [(perde,vuruş)] tek nefeste, kaydırmalı
    sr=[b*B for _,b in nota];d=sum(sr)+cik;n=len(T(d));t=T(d);pc=np.zeros(n);am=np.ones(n);x=0
    for i,((m,_),q) in enumerate(zip(nota,sr)):
        a=int(x*S);pc[a:]=m
        if i: w=int(.05*S);k=np.arange(max(0,a-w),min(n,a+w));am[k]*=1-.28*(1-np.abs(k-a)/w)
        loc=t[a:]-x;pc[a:]+=.17*np.sin(TP*4.9*loc)*np.clip((loc-.35)/.6,0,1)
        x+=q
    pc[:int(.12*S)]-=.7*np.linspace(1,0,int(.12*S))**2
    h=np.hanning(int(.075*S));pc=fftconvolve(np.pad(pc,(len(h),len(h)),'edge'),h/h.sum(),'same')[len(h):-len(h)]
    ph=np.cumsum(TP*hz(pc))/S;nf=.82+.18*dal(n,3)
    y=np.sin(ph)+.55*np.sin(2*ph+.4)*nf+.42*np.sin(3*ph+1)*nf**2+.13*np.sin(4*ph)+.07*np.sin(5*ph+2)
    hava=(flt(nz(d),[450,2300],'band')*(.5+.5*dal(n,6))+.5*flt(nz(d),[1500,3400],'band',1))*(.24+.34*np.exp(-t*8))*(1+.6*np.sin(ph))
    return (y*nf+hava)*am*env(n,.16,cik)*v*.42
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
def tek(v=1): # bendir kenarı
    t=T(.4);return (np.sin(TP*330*t)*np.exp(-t*26)*.5+np.sin(TP*515*t)*np.exp(-t*32)*.3+flt(nz(.4),[450,1900],'band')*np.exp(-t*42)*.8)*np.minimum(1,t/.003)*v
hm=lambda:rng.normal(0,.006)
VUR=.70  # ~86 vuruş/dk; her bölüm tam sayıda vuruşa sığacak kadar esner, böylece kesmeler hep güçlü zamana denk gelir
def olc(a,z): n=max(1,round((z-a)/VUR));return (z-a)/n,n
def usul(a,z,g=.5,kal='D.kTk.D.',hafif=1): # düyek kökenli kalıp, sekizlik
    b,n=olc(a,z)
    for i in range(2*n):
        c=kal[i%len(kal)];x=a+i*b/2+hm()
        if c=='D': put(M,dum(rng.uniform(.9,1.05)),x,g)
        elif c in'Tk': put(M,tek(1 if c=='T' else .5),x,g*.7*hafif,.25 if c=='T' else -.25)
def ezgi(a,z,ns,g=.3,v=.7,pan=-.15,son=.1,d=2.2,adim=.5): # ns: sekizlikler; None es, demet=(çarpma,asıl)
    b,n=olc(a,z);x=a;i=0
    while x<z-son:
        m=ns[i%len(ns)]
        if m:
            if isinstance(m,tuple): put(M,bag(m[0],.12,v*.8,False),x-.055,g*.45,pan);m=m[1]
            put(M,bag(m,d*rng.uniform(.8,1.1),v*rng.uniform(.8,1.15)*(1 if i%2==0 else .78)),x+hm(),g*rng.uniform(.88,1.08)*(1.15 if i%4==0 else 1 if i%2==0 else .74),pan)
        x+=b*adim;i+=1
def tezene(m,a,z,g): # hızlanan-yumuşak tremolo
    x=a
    while x<z: q=(x-a)/max(.1,z-a);put(M,bag(m,.5,.45),x+hm(),g*(.35+.65*q),.1);x+=.115
def yayvan(ms,x,g=.3,v=.7,d=4,ara=.045):
    for j,m in enumerate(ms): put(M,bag(m,d,v,False),x+j*ara,g,-.45+.9*j/len(ms))
# ======== EFEKTLER (0..1 dolayı genlik)
def ruz(d): n=len(T(d));return (flt(nz(d),[160,520],'band')*(.25+.75*dal(n,.5))+flt(nz(d),[480,1000],'band')*.3*dal(n,.8)**2)*env(n,min(1,d*.3),min(1.2,d*.35))*2
def kabar(lo=350,hi=1100,s=30): t=T(.13);f=rng.uniform(lo,hi);return np.sin(TP*np.cumsum(f*(1+rng.uniform(.2,.8)*t/.13))/S)*np.exp(-t*s)*np.minimum(1,t/.005)
def akar(d,parlak=.5,a=.4,r=.5): # akan su: yumuşak gürültü + kabarcıklar
    n=len(T(d));return (flt(nz(d),[220,900],'band')*(.5+.5*dal(n,5))*1.1+flt(nz(d),[800,2300],'band',1)*(.4+.6*dal(n,9))*.35*parlak+tane(d,34,lambda:kabar(300,1000))*.45)*env(n,a,r)
def suzul(d): # taşların arasından süzülme: ince, damlalı
    n=len(T(d));return (tane(d,30,lambda:kabar(480,1500,38))*.8+flt(nz(d),[500,1700],'band')*.22*(.4+.6*dal(n,7)))*env(n,.35,.5)
def dalga(d,per=1.7): # kıyı şıpırtısı
    n=len(T(d));t=T(d);return (flt(nz(d),[180,850],'band')*(.2+.8*np.sin(np.pi*t/per)**4)*1.5+tane(d,9,lambda:kabar(300,800))*.4)*env(n,.5,.7)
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
def titrek(d): # titreşimli silindir: 27 Hz tokmak + altında ezilen taş
    n=len(T(d));t=T(d);ph=np.cumsum(27+1.2*(dal(n,1)-.5))/S;v=(.5+.5*np.sin(TP*ph))**4;e=np.interp(t,[0,d*.3,d*.75,d],[.45,1,.9,.45])
    return (makine(d,31,34)*.7+flt(nz(d),[90,650],'band')*v*3.4+np.sin(TP*2*ph)*v*.35+surt(d,220,1100,90)*.7)*e*env(n,.25,.35)
def beton(d): # ıslak harç dökümü
    n=len(T(d));return (flt(nz(d),[110,620],'band')*(.35+.65*dal(n,6))*1.3+tane(d,15,lambda:kabar(110,260,18))*.9+surt(d,300,1300,45)*.35)*env(n,.4,.5)
def lastik(d): # conta esnemesi: tutunup kayan kauçuk; perdesiz, boğuk, gerildikçe sıklaşır
    n=len(T(d));t=T(d);y=np.zeros(n);x=0
    while x<d-.06:
        q=x/d;b=T(.055);f=rng.uniform(.88,1.12)*(210+170*q);b=(flt(nz(.055),[f*.7,f*2.6],'band')*2.2+.35*np.sin(TP*f*b))*np.exp(-b*70)*np.minimum(1,b/.004);k=int(x*S);b=b[:n-k];y[k:k+len(b)]+=b*rng.uniform(.4,1);x+=rng.uniform(.7,1.3)*(.042-.024*np.sin(np.pi*min(1,q*1.1)/1.5))
    return (y+flt(nz(d),[130,420],'band')*.35*dal(n,8))*np.sin(np.pi*t/d)**.7*1.1
def basinc(d,v0=.3): # ağır su basıncı
    n=len(T(d));t=T(d);return (flt(nz(d),[38,150],'band')*2.6+flt(nz(d),[130,330],'band')*1.0*(.5+.5*dal(n,2))+np.sin(TP*49*t)*.35+np.sin(TP*98.6*t)*.2)*np.interp(t,[0,d*.6,d],[v0,1,.8])*env(n,.5,.6)
def gum(): t=T(1.9);return (np.sin(TP*np.cumsum(46+48*np.exp(-t*18))/S)+.5*np.sin(TP*np.cumsum(104+40*np.exp(-t*18))/S)*np.exp(-t*2))*np.exp(-t*3.3)*np.minimum(1,t/.008)+flt(nz(1.9),380)*np.exp(-t*7)*1.2
def hidro(d): n=len(T(d));t=T(d);f=np.interp(t,[0,d],[118,166]);ph=np.cumsum(f)/S;return (sum(np.sin(TP*h*ph)/h for h in range(1,6))*.22+flt(nz(d),[350,1300],'band')*.4)*env(n,.3,.35)
def teker(d): n=len(T(d));return (surt(d,170,1100,110)*.9+flt(nz(d),[90,360],'band')*(.4+.6*dal(n,4)))*env(n,.4,.5)
tas,su,go,ka,co,ca,si,se,cn,ku,ok,tu,yu,gi,va,do,bu,so,sk=[E[x] for x in 'tas su gol kalkan cokme catlak silindir serit conta kuvvet ok turbe yukle git vardi dolum bugun son sonkalkan'.split()]
ok=max(ok,ku+.15);t9=L[9];sv=lambda a,z,m=.6:max(m,z-a)
# 0 nehir + taş yamaç, krete çıkarken rüzgâr
d=sv(0,tas)+.3;gen(F,lambda:akar(d,.7,.15,1.6),0,.26);gen(F,lambda:ruz(d*.6),d*.4,.24);put(F,gum(),.03,.45)
for x,p in((.25,.3),(.62,-.4),(.80,.1)): put(F,tas_(1.5),x,.24,p)
# 1 taşların arasından süzülen su
for i in range(6): put(F,tas_(rng.uniform(1,1.7)),tas+.1+i*.27+rng.random()*.12,.26*(1-i*.08),rng.uniform(-.6,.6))
gen(F,lambda:surt(1.4),tas+.05,.16);d=sv(su,go)+.45;gen(F,lambda:suzul(d),su-.35,.42);gen(F,lambda:akar(d,.5),su-.25,.13)
# 2 göl ve boş vadi
d=sv(go,ka)+.4;gen(F,lambda:dalga(d),go-.1,.27);gen(F,lambda:ruz(d),go-.15,.22)
# 3 su çekilir, beton yüz çıkar
d=sv(ka,co)+.3;gen(F,lambda:akar(d*.75,.6,.3,1.2),ka-.05,.27);gen(F,lambda:basinc(d*.8,.7),ka,.11);gen(F,lambda:ruz(d*.6),ka+d*.4,.16)
# 4 oturma ve çatlak
d=sv(co,ca);gen(F,lambda:surt(max(.6,d-.4),110,600,75),co+.35,.24)
for i in range(9): put(F,tas_(rng.uniform(1,2)),co+.45+(d-.8)*rng.random()**.8,.30,rng.uniform(-.6,.6))
put(F,catla(),ca,.34,-.1);put(G,catla(),ca+.05,.18);put(F,tas_(2),ca+.62,.26,.3);put(F,tas_(1.6),ca+.85,.18,-.3)
# 5 silindir
d=sv(si,se)+.25;gen(F,lambda:surt(.9,200,1100,80),si-.05,.2);put(F,titrek(d),si-.05,.30,-.2);put(F,titrek(d),si-.05,.30,.2)
# 6 beton dökümü, conta
d=sv(se,cn)+.2;gen(F,lambda:beton(d),se-.05,.34);put(F,makine(d,24,24),se,.07,.4)
d=min(1.9,sv(cn,ku));put(F,lastik(d),cn+.1,.62,.1);put(F,lastik(max(.5,d*.5)),cn+.1+d*.6,.36,-.25)
# 7 suyun ağırlığı
d=sv(ku,tu)+.4;gen(F,lambda:basinc(d,.3),ku-.1,.34);gen(F,lambda:akar(min(d,2.4),.4,.4,1.0),ku,.17);put(F,gum(),ok,.42);put(F,gum(),min(tu-.9,ok+(tu-ok)*.62),.36);gen(F,lambda:surt(1.2,110,480,50),tu-1.5,.13)
# 8 türbe: yalnız rüzgâr ve uzak nehir
d=sv(tu,t9)+.4;gen(F,lambda:ruz(d),tu-.2,.30);gen(G,lambda:akar(d,.2,1,1),tu-.1,.045)
# 9 dev taşıyıcı
d=sv(t9,gi)+.3;put(F,makine(d,17,21),t9+.05,.20,-.25);put(F,makine(d,18,20.5),t9+.05,.20,.25);put(F,hidro(max(.7,gi-yu+.3)),yu-.4,.30,.1);put(F,tas_(2.2),yu-.45,.24)
d=sv(gi,va)+.35;put(F,makine(d,20,26),gi-.1,.30,-.25);put(F,makine(d,21,26.5),gi-.1,.30,.25);gen(F,lambda:teker(d),gi-.1,.36)
put(F,gum(),va+.05,.40);put(F,tas_(2.4),va+.05,.34);gen(F,lambda:ruz(1.2),va,.2)
# 10 su yükselir
d=sv(do,bu)+.5;w=lambda:np.interp(T(d),[0,d*.8,d],[.45,1,.8]);gen(F,lambda:akar(d,.25,.8,.9)*w(),do-.1,.24);gen(F,lambda:dalga(d,2.1)*w(),do,.26);gen(F,lambda:basinc(d,.2),do,.10)
# 11-12 geniş göl, rüzgâr; kalkanda su
d=sv(bu,so)+.5;gen(F,lambda:ruz(d),bu-.3,.27);gen(F,lambda:dalga(d,1.9),bu-.1,.24)
for i in range(3): put(F,tas_(1.8),so+.25+i*.2,.24,-.4+.4*i)
d=max(1.5,D-so);gen(F,lambda:ruz(d),so,.18);d=max(1.2,D-sk);gen(F,lambda:dalga(d,2.0),sk-.1,.30)
# ======== MÜZİK — re uşşak (mi biraz pes), kapanış re rast (ferah)
e_=63.7;h_=70.6
# 0 açılış: geniş dem, tok davul, bağlama çağrısı
koro([38,45,50,57],0,tas+.7,.60,1500,.12,1.0);yayvan((50,57,62),.02,.30);usul(0,tas,.62,'D...T.k.D.D.T...')
ezgi(0,tas,[None,69,69,67,(67,69),None,72,69,(69,67),None,65,67,(65,e_),None,62,None],.36,.8,son=.4)
# 1 taşlar: alçak, tıkır tıkır
koro([38,50],tas,go-tas+.6,.40);ezgi(tas,go,[50,57,62,57,e_,57,62,60],.26,.55,d=1.2);usul(tas,go,.34,'D.k.T.k.')
# 2 soru: davul susar, ney asılı kalır
koro([45,52,57],go,ka-go+.5,.42);b,n=olc(go,ka);put(M,ney([(69,1.5),(70,.5),(69,max(1,n-2))],b,.60,.5),go+.05,.42,.2);ezgi(go,ka,[57,None,None,None,64,None,None,None],.24,.5)
# 3 kalkan: adım adım yükselir
koro([38,50,57],ka,co-ka+.5,.40);koro([53,62],ka+(co-ka)*.4,(co-ka)*.6+.4,.42,1700,1.0);ezgi(ka,co,[62,None,e_,65,67,None,69,72,74,None],.32,.7);usul(ka,co,.40,'D...T...D.D.')
# 4 gerilim: yarım ses sürtünmesi, çatlakta kesilir
koro([38,50,51],co,ca-co+.15,.40,900,.6,.25);ezgi(co,ca,[50,None,51,None,50,None,48,None],.26,.5,son=.35);usul(co,ca,.36,'D.......');koro([38,45],ca+.45,si-ca,.34,900,.5,.6)
# 5 iş başlıyor: düyek
R1=[62,62,(65,67),65,e_,65,62,60];R2=[62,65,67,(67,69),67,65,e_,62]
koro([38,50,57],si,se-si+.5,.36);usul(si,se,.56);ezgi(si,se,R1,.32,.75,d=1.3)
# 6 şerit şerit; contada yumuşar
koro([43,55,58],se,(cn-se)*.5+.5,.38);koro([41,53,60],se+(cn-se)*.5,(cn-se)*.5+.4,.40);usul(se,cn,.50);ezgi(se,cn,R2+[67,69,72,(69,70),69,67,65,67],.32,.75,d=1.4)
koro([45,57,60],cn,ku-cn+.4,.42);ezgi(cn,ku,[69,None,67,None,65,None,e_,None],.28,.55);usul(cn,ku,.28,'D...k...')
# 7 ağırlık: pes, büyük davul
koro([38,45,50,53],ku,tu-ku+.5,.56,1200,.5);usul(ku,tu,.66,'D..kD...',.6);ezgi(ku,tu,[74,None,72,None,(69,70),69,67,None,65,None,e_,None,62,None,None,None],.34,.75,son=.3);ezgi(ku,tu,[50,None,None,None,45,None,None,None],.26,.6)
# 8 türbe: ney taksimi
b,n=olc(tu,t9);koro([38,45,57],tu,t9-tu+.6,.40,1100,1.0);h=max(4,n-1)
put(M,ney([(69,1.5),(h_,.25),(69,.75),(67,.5),(65,1)],b,.8,.5),tu+.15,.52,.12);put(M,ney([(65,.5),(67,.5),(65,.5),(e_,.75),(62,max(1,n-7.2))],b,.75,.7),tu+.15+4.4*b,.52,.12)
ezgi(tu+b,t9,[50,None,57,None,None,None,None,None],.22,.45,d=3)
# 9 taşıma: ağırbaşlı yürüyüş
koro([38,50,57],t9,gi-t9+.5,.44);usul(t9,gi,.60,'D...D.k.');ezgi(t9,gi,[62,None,e_,None,65,None,67,None],.30,.65);koro([43,50,58],gi,va-gi+.3,.46);usul(gi,va,.60,'D.T.');ezgi(gi,va,[69,67,69,72],.32,.75);koro([45,57,64],va,do-va+.7,.46,1500,.1);yayvan((57,64,69),va+.04,.26)
# 10 ağıt
b,n=olc(do,bu);q=(bu-do)/2;koro([38,53,57],do,q+.6,.46,1200,.8);koro([46,50,58],do+q,q*.55+.5,.46,1200,.5);koro([45,52,57],do+q*1.55,q*.45+.5,.44,1300,.4,.6)
put(M,ney([(74,1.25),(72,.5),(69,1.25),(70,.5),(69,.5),(67,.5),(65,.75),(64,max(.8,n-5.6))],b,.8,.5),do+.1,.50,-.12);ezgi(do,bu,[50,None,57,None,62,None,57,None,46,None,53,None,45,None,57,None],.22,.45,d=2.8)
# 11 ferah: re rast
tezene(69,bu-.55,bu-.03,.16);q=(so-bu)/2;koro([38,50,57,62,65.9],bu,q+.6,.66,1900,.25);koro([43,50,59,62,67],bu+q,q+.4,.66,1900,.3);yayvan((50,57,62,65.9,69),bu,.28);usul(bu,so,.60,'D.kTk.D.D.TkT.k.')
ezgi(bu,so,[74,None,73,74,(74,76),None,74,71,69,None,71,(71,74),71,69,65.9,None],.36,.8)
# 12 kapanış
f_=max(sk+.6,Z[-1]-.35);koro([45,57,61,64],so,sk-so+.5,.50,1600,.4);usul(so,sk,.44,'D...T.k.');ezgi(so,sk,[69,None,67,65.9,64,None],.32,.65)
koro([43,55,59,62],sk,f_-sk+.4,.48,1700,.3,.6);ezgi(sk,f_,[67,65.9,64,None],.30,.6)
yayvan((38,50,57,62,65.9,69,74),f_,.30,.65,4.5,.06);put(M,dum(1,66),f_,.42);koro([38,50,57,62,66],f_-.05,max(1.2,D-f_+.3),.56,1700,.2,1.4);put(M,ney([(74,max(1,(D-f_-.9)/VUR))],VUR,.55,.8),f_+.1,.34,.2)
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
br=np.sqrt(rms(KW(fon[0]),1.0)**2/2+rms(KW(fon[1]),1.0)**2/2);o=[(0,.2),(tas,.2),(go,-1),(ka,0),(co,-1),(ca-.1,-1),(ca,.8),(ca+.7,.5),(si,.5),(se,0),(ku,0),(tu,-1.5),(t9,.5),(do,-1.8),(bu-.2,-1.5),(bu,.8),(so,.3),(Z[-1],.3),(Z[-1]+.4,-1.5),(D,-1.5)]
xs=np.maximum.accumulate([a for a,_ in o]);oto=np.interp(np.arange(N)/S,xs,[b for _,b in o])
hedef=VL*10**((-19.6*on-10*(1-on)+oto)/20);kz=(VL*10**(-17/20)/br)**.72*np.maximum(.1,hedef/(VL*10**(-17/20)));fon=fon*np.minimum(kz,4)
# konuşma altında kısa sivrilikleri yumuşat
p=np.sqrt(rms(KW(fon.mean(0)),.06)**2);tv=VL*10**((-13.5*on-4.5*(1-on))/20);g=np.minimum(1,tv/p)**.8;g=yum(-maximum_filter1d(-g,int(.03*S)),.05);fon=fon*g
# beğeni işareti (10,95. sn): yumuşak tık
t=T(.16);b=(np.sin(TP*640*t)*np.exp(-t*42)+.4*np.sin(TP*960*t)*np.exp(-t*55))*np.minimum(1,t/.004);i=int(10.95*S)
if i+len(b)<N: fon[:,i:i+len(b)]+=b*VL*.42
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
