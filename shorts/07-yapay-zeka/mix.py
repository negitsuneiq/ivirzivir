# python mix.py [ev.json timing.json ses/voice.wav mix.wav]   -> çıktı + <çıktı>_fon.wav (yalnız müzik+efekt)
# ses yerine "-" verilirse: konuşma yerine zamanlamadan üretilmiş sahte zarf kullanılır, <çıktı> yalnız fon olur.
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import minimum_filter1d
from scipy.io import wavfile
A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000; E=json.load(open(A[0])); TJ=json.load(open(A[1])); D=TJ['dur']; N=int(D*S); L=E['L']; Z=E['E']; rng=np.random.default_rng(52); TP=2*np.pi
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=S,output='sos'),x)
def T(d): return np.arange(max(8,int(d*S)))/S
def env(n,a,r): e=np.ones(n);p=min(n,max(1,int(a*S)));q=min(n,max(1,int(r*S)));e[:p]*=np.linspace(0,1,p);e[-q:]*=np.linspace(1,0,q)**1.6;return e
def nz(d): return rng.standard_normal(len(T(d)))
def nrm(x): return x/(np.abs(x).max()+1e-9)
hz=lambda m:440*2**((m-69)/12)
F=np.zeros((2,N+S*6)); G=np.zeros((2,N+S*6)); M=np.zeros((2,N+S*6))  # F efekt, G uzak/yankılı efekt, M müzik
def put(B,x,t,g=1,p=0):
    k=int(max(0,t)*S);x=x[:max(0,B.shape[1]-k)];p=np.clip(p,-1,1);B[0,k:k+len(x)]+=x*g*np.sqrt((1-p)/2)*1.41;B[1,k:k+len(x)]+=x*g*np.sqrt((1+p)/2)*1.41
def gez(B,x,t,g,p0,p1): # soldan sağa gezen ses
    k=int(max(0,t)*S);x=x[:max(0,B.shape[1]-k)];p=np.linspace(p0,p1,len(x));B[0,k:k+len(x)]+=x*g*np.sqrt((1-p)/2)*1.41;B[1,k:k+len(x)]+=x*g*np.sqrt((1+p)/2)*1.41
def dal(n,f): m=int(n/S*f)+3;return np.interp(np.arange(n)/S*f,np.arange(m),rng.random(m))
def kelime(i,w,yok): # satır i'de w ile başlayan kelimenin başı
    return next((x[1] for x in TJ['L'][i]['w'] if x[0].replace('İ','i').lower().startswith(w)),yok)
# ---- çalgılar
def kec(m,d=2.4,v=.6): # keçeli piyano
    t=T(d);f=hz(m);y=0
    for h,g,k in((1,1,1.3),(2,.42*v,2.1),(3,.2*v,3.2),(4,.09*v,4.8),(5,.04*v,6)): y=y+g*np.sin(TP*f*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*k)
    return (y+flt(nz(d),500)*np.exp(-t*60)*.25)*np.minimum(1,t/.008)*env(len(t),.006,.4)
def ep(m,d=1.8,v=.6): # yumuşak elektrikli piyano: sıcak, hafif titreşimli
    t=T(d);f=hz(m);i=v*1.5*np.exp(-t*4.5)+.12
    y=np.sin(TP*f*t+i*np.sin(TP*f*t))+.35*np.sin(TP*f*1.003*t)+.10*v*np.sin(TP*f*5*t)*np.exp(-t*20)
    return y*np.exp(-t*1.7)*(1+.10*np.sin(TP*4.7*t))*np.minimum(1,t/.006)*env(len(t),.005,.3)*.7
def tel(m,d=.7,v=.6): # yuvarlak sentez teli
    t=T(d);f=hz(m);y=sum(np.sin(TP*f*h*t)/h**1.25*np.exp(-t*(4.5+3.4*h/(.4+v))) for h in range(1,7));return y*np.minimum(1,t/.004)*env(len(t),.003,.15)*.75
def cam(m,d=1.6,v=0): # cam çıngırak, uçları yumuşak
    t=T(d);f=hz(m);return (np.sin(TP*f*t)*np.exp(-t*3.6)+.28*np.sin(TP*f*2.76*t)*np.exp(-t*9)+.3*np.sin(TP*f*.5*t)*np.exp(-t*4))*np.minimum(1,t/.005)*env(len(t),.004,.3)
def ped(m,d,a=.8,r=1.0,lp=1100,lp2=None): # analog pad
    t=T(d);n=len(t);f=hz(m);y=0
    for c in(-1,0,1):
        ph=TP*f*(1+c*.0028)*t+c*1.7
        for h in range(1,8): y=y+np.sin(h*ph+h*c)/h**1.2
    y0=flt(y,lp)
    if lp2: k=np.linspace(0,1,n)**1.5;y0=y0*(1-k)+flt(y,lp2)*k
    return y0*(.85+.15*np.sin(TP*.35*t+m))*env(n,min(a,d*.45),min(r,d*.45))*.28
def bas(m,d,v=1): # derin bas; telefonda da duyulsun diye üst harmonikli
    t=T(d);f=hz(m);return np.tanh(1.7*(np.sin(TP*f*t)+.38*np.sin(TP*2*f*t)*np.exp(-t*2)+.14*np.sin(TP*3*f*t)*np.exp(-t*5)))*np.exp(-t*.8)*env(len(t),.012,min(.16,d*.4))*.62*v
def kik(v=1): t=T(.42);return (np.sin(TP*np.cumsum(48+72*np.exp(-t*34))/S)*np.exp(-t*9)+flt(nz(.42),900)*np.exp(-t*120)*.35)*np.minimum(1,t/.003)*v
def tik(f=2600,v=1): t=T(.05);return (flt(nz(.05),[f*.65,f*1.45],'band')*np.exp(-t*130)*1.4+np.sin(TP*f*.55*t)*np.exp(-t*170)*.35)*np.minimum(1,t/.0015)*v
def tahta(f=720,v=1): t=T(.12);return (np.sin(TP*f*t)*np.exp(-t*55)+.5*np.sin(TP*f*1.62*t)*np.exp(-t*75)+flt(nz(.12),[400,2200],'band')*np.exp(-t*90)*.6)*np.minimum(1,t/.002)*v
def hisir(v=1): t=T(.09);return flt(nz(.09),[2200,5200],'band')*np.minimum(1,t/.018)*np.exp(-t*48)*v
# ---- ızgara: 92 vuruş/dk; her bölüm kendi olayında başlar, tempo tam sayı vuruşa hafifçe esner (kesik yok)
B0=60/92
def izg(a,z,b=B0): n=max(1,round((z-a)/b));return np.linspace(a,z,n+1)
hm=lambda s=.005:rng.normal(0,s)
def ritim(v,kk='x..x',rr='.x.x',yog=2,g=1,s0=0,tf=2600):
    for i in range(len(v)-1):
        b=v[i+1]-v[i];j=(i+s0)%4
        if kk[j]=='x': put(M,kik(),v[i],.62*g)
        if rr[j]=='x': put(M,tahta(rng.uniform(690,740)),v[i]+hm(.003),.17*g,.18)
        for q in range(yog):
            sw=.06*b if q%2 else 0
            if yog>2 and rng.random()<.12: continue
            put(M,tik(tf*rng.uniform(.88,1.12)),v[i]+b*q/yog+sw+hm(.003),(.17 if q else .10)*g*rng.uniform(.6,1.1),.45*np.sin(i*2.3+q*1.7))
        if yog>=4:
            for q in(1,3): put(M,hisir(),v[i]+b*q/4,.05*g,-.3)
def akor(ms,x,d,g=.3,c=ep,sac=.018,v=.55):
    for j,m in enumerate(ms): put(M,c(m,d,v),x+j*sac,g*(.9 if j else 1),-.35+.7*j/max(1,len(ms)-1))
def padlar(ms,x,d,g=.4,lp=1100,a=.8,r=1.0,lp2=None):
    for j,m in enumerate(ms): put(M,ped(m,d,a,r,lp,lp2),x,g/len(ms)**.6,-.7+1.4*j/max(1,len(ms)-1))
def ezgi(v,ns,alt=2,g=.24,c=tel,d=.8,vv=.6,pan=.4): # ns: None = es
    k=0
    for i in range(len(v)-1):
        for q in range(alt):
            m=ns[k%len(ns)];b=v[i+1]-v[i]
            if m: put(M,c(m,d,vv*rng.uniform(.8,1.1)),v[i]+b*q/alt+(.05*b if q%2 else 0)+hm(),g*rng.uniform(.85,1.08),pan*np.sin(k*1.9))
            k+=1
# re majör / si minör ailesi: (bas, akor)
Bm=(35,[54,57,62,66]);Gj=(31,[54,59,62,66]);Dj=(38,[54,57,61,64]);Aa=(33,[52,57,59,64]);Fm=(30,[52,57,61,64]);Em=(28,[55,59,62,66]);Dd=(38,[50,57,62,66]);As=(33,[52,57,62,64])
def bolum(v,ak,per=4,g=1,padg=.34,lp=1100,basr='x.x.',c=ep,cg=.26,cal='x...'):
    for i in range(len(v)-1):
        b=v[i+1]-v[i];r,ms=ak[(i//per)%len(ak)]
        if i%per==0:
            z=v[min(len(v)-1,i+per)]
            if padg: padlar(ms,v[i]-.05,z-v[i]+.45,padg*g,lp,.35,.45)
        if cal[i%4]=='x': akor(ms,v[i]+hm(),max(1.2,b*min(per,3)),cg*g,c)
        if basr[i%4]=='x': put(M,bas(r+12 if r<33 else r,b*1.55),v[i],.50*g)
        if basr[i%4]=='-': put(M,bas((r+12 if r<33 else r)+7,b*.45),v[i]+b*.5,.36*g)
k=E;gi,bo,sa,li,ha,ko,uz,ba,yu,de,pa,co,bs,ad,se,ek,do,ds,me,ya,du,si,pl,ht,uy,kn,so=[k[x] for x in 'giris bol sayi liste harita komsu uzak bakis yuz deniz para coz bos aday sec ekle dongu dongusonu metin yanlis duzelt siir plan hata uydur kontrol son'.split()]
cv=kelime(0,'cevap',gi*.48); kf=kelime(11,'kafiyeyi',pl+.6); on_=kelime(11,'önceden',ht-1.2); D1=L[1]
# ================= MÜZİK
SORU=[69,None,71,74,None,78,76,None]   # soru ezgisi: yukarı tırmanır, havada kalır; sonda cevabı gelir
# 0 merak: seyrek keçeli tuşlar, tıkırtı
v=izg(0.02,gi);padlar([47,54,62],0,gi+.4,.30,700,.4,.5)
ezgi(v,SORU,2,.30,kec,2.0,.6,.3);put(M,kec(47,3,.6),.02,.36);ritim(v[2:],'x...','..x.',2,.6)
for i in range(4,len(v)-1,4): put(M,kec(43,3,.6),v[i],.34)
# giris: süzgeç açılır, genişler
put(M,bas(31,max(.9,D1-gi),1),gi+.35,.55);padlar([55,59,62,66,69],gi-.1,D1-gi+.7,.55,420,.7,.5,2600)
for j,m in enumerate((62,66,69,74,78)): put(M,tel(m,1.1,.6),gi+.35+j*B0/4,.17,-.6+.3*j)
# 1 parçalama: ilk gerçek ritim
v=izg(D1,li);bolum(v,[Dd,Bm,Gj,As],2,1,.30,1100,'x-x.');ritim(v,'x.xx','.x.x',2,.9);ezgi(v[1:],[74,None,None,78,None,76,None,None],2,.15,tel,.6)
# 2 liste + harita: rüya gibi, açık gökyüzü
v=izg(li,ha);bolum(v,[Bm,Em],2,.9,.26,900,'x...');ritim(v,'x...','..x.',2,.7);ezgi(v,[74,71,69,66,64,62,59,57],2,.15,tel,.5,.4)
v=izg(ha,ba);bolum(v,[Gj,As,Fm,Bm],3 if len(v)>10 else 2,1,.46,1700,'x...',cg=.20);ezgi(v,[66,74,78,81,78,74],3,.12,cam,1.5,.5,.8);ritim(v[2:],'x...','....',2,.5)
# 4 birbirine bakma: sağ-sol soru cevap
v=izg(ba,yu);bolum(v,[Gj,As],2,.9,.26,1100,'x-x.');ritim(v,'x.x.','.x.x',2,.85)
for i in range(len(v)-1): b=v[i+1]-v[i];put(M,tel([74,78,76,81][i%4],.5),v[i],.18,-.7);put(M,tel([78,81,83,86][i%4]-5 if i%4==3 else [78,81,81,78][i%4],.5),v[i]+b*.5,.14,.7)
v=izg(yu,co);bolum(v,[Em,(33,[55,59,62,64])],3,.85,.28,900,'x...');ritim(v,'x..x','..x.',2,.7);ezgi(v,[71,None,69,None,67,None,66,None],2,.15,kec,1.4)
v=izg(co,bs);bolum(v,[Dd,Gj],2,1,.38,1500,'x-x.');ezgi(v,[69,74,78,None],2,.18,ep,1.2);ritim(v,'x.x.','.x.x',2,.8)
# 6 hazır cevap yok: boşalır
padlar([45,57,62,64],bs-.05,ad-bs+.3,.24,650,.4,.6);v=izg(bs,ad);ezgi(v,[None,None,69,None,None,None,71,None],2,.20,kec,2)
for i in range(1,len(v)-1): put(M,tik(1900),v[i],.12,.3*(-1)**i)
# 7 aday: basamak basamak
v=izg(ad,do);bolum(v,[Bm,Gj,As],2,.95,.30,1100,'x-xx');ritim(v,'x.xx','.x.x',2,.95);ezgi(v,[62,64,66,69,71,74,76,78],2,.16,tel,.5)
# 8 döngü: hız 1 kattan 2 kata çıkar, katman katman yoğunlaşır
d=ds-do;n=max(8,4*round(d/B0*1.5/4));ph=np.arange(n+1)/n;dv=do+d*(-1+np.sqrt(1+3*ph))
for i in range(n):
    b=dv[i+1]-dv[i];q=i/n;r,ms=[Bm,Gj,Dd,As][(i*4//n)%4];r=r+12 if r<33 else r
    put(M,kik(),dv[i],.55+.2*q);put(M,bas(r,b*.5),dv[i],.42);put(M,bas(r+12,b*.42),dv[i]+b*.5,.34)
    if i%2: put(M,tahta(720),dv[i],.18+.08*q,.2)
    if i%(n//4)==0: padlar(ms,dv[i]-.05,dv[min(n,i+n//4)]-dv[i]+.35,.34+.14*q,1000+1600*q,.12,.3);akor(ms,dv[i],1.2,.22)
    al=2 if q<.25 else 4;no=[ms[0]+12,ms[1]+12,ms[2]+12,ms[3]+12]
    for s in range(al): put(M,tel(no[(i*al+s)%4]+(12 if q>.7 and s%2 else 0),.35,.5+.3*q),dv[i]+b*s/al,.13+.07*q,.6*np.sin((i*al+s)*1.6))
    for s in range(4 if q>.12 else 2): al2=4 if q>.12 else 2;put(M,tik(2500+500*q),dv[i]+b*s/al2,(.10+.07*q)*rng.uniform(.6,1.1),.5*(-1)**s);put(M,hisir(),dv[i]+b*(s+.5)/al2,.05*q)
# 9 metinler: patlamadan sonra geniş, sıcak, yarı tempo
padlar([43,55,59,62,69],me-.02,(ya-me)*.5+.5,.60,1900,.06,.6);padlar([45,52,57,61,64],me+(ya-me)*.5,(ya-me)*.5+.3,.46,1700,.3,.5)
v=izg(me,ya);ritim(v,'x...','..x.',2,.75)
for i in range(0,len(v)-1,4): r=31 if i<(len(v)-1)/2 else 33;put(M,bas(r+12,B0*2.6),v[i],.36)
for i in range(10): put(M,tel([90,86,83,81,78,74,78,74,71,69][i],.8,.6),me+i*(.10+.012*i),.19*(1-i/12),.6*np.sin(i*1.6))
ezgi(v,[78,None,76,74,None,None,71,None,73,None,76,None],2,.22,ep,1.8)
# 10 yanılma ve düzeltme
v=izg(ya,du);bolum(v,[Em,(34,[52,55,61,64])],2,.8,.28,800,'x...');ritim(v,'x...','..x.',2,.6)
v=izg(du,si);padlar([50,57,61,66],du-.1,si-du+.5,.42,900,.4,.5,2000);ezgi(v,[62,66,69,73,74,78],4,.13,tel,.5);put(M,bas(38,si-du),du,.42)
# 11 şiir: yalın, şarkı gibi keçeli piyano; plan anında açılır
v=izg(si,pl);bolum(v,[Bm,Fm,Gj,As],2,.75,.22,800,'x...',kec,.26,'x.x.');ezgi(v,[None,None,74,None,73,None,69,None,66,None,69,None,71,None,None,None],2,.20,kec,2);ritim(v[2:],'....','....',2,.45)
v=izg(pl,ht);bolum(v,[Gj,As,Dd],2,.95,.42,1500,'x...',kec,.26,'x.x.');ezgi(v,[78,None,76,74,76,None,73,None],2,.24,kec,2.2);ritim(v,'x...','..x.',2,.6)
# 12 hata: kendinden fazla emin küçük bando, sonra bant kayar gibi bozulur (aşağıda bük)
v=izg(ht,uy)
for i in range(len(v)-1):
    b=v[i+1]-v[i];r,ms=[Dd,As][(i//2)%2]
    put(M,kik(),v[i],.6);put(M,bas(38 if i%2==0 else 45,b*.6),v[i],.5);akor([m+12 for m in ms[1:]],v[i]+b*.5,.5,.22,tel,.004,.8)
    if i%2: put(M,tahta(700),v[i],.2)
ezgi(v,[74,74,78,None,81,None,78,None],2,.22,tel,.6,.9,.15);padlar([50,57,62,66],ht,uy-ht+.2,.30,1300,.1,.3)
padlar([50,56,59,65],uy-.05,kn-uy+.2,.50,900,.08,.3);akor([62,65,68,71],uy,1.4,.24,ep,.03);put(M,bas(38,max(.6,kn-uy)),uy,.45)
# 13 kontrol: temiz, güvenli toparlanış
v=izg(kn,so);bolum(v,[Gj,As],2,1,.40,1500,'x-x.');ritim(v,'x.xx','.x.x',2,.85);ezgi(v,[71,None,74,None,76,None,78,None,76,None],2,.20,ep,1.4)
# 14 son satır: neredeyse sessiz, tek ince ses; söz bitince soru ezgisi bu kez yuvasına iner
f_=Z[-1]+.08;padlar([57,62],so,f_-so+.3,.15,600,.5,.6);put(M,kec(62,3,.4),so+.05,.18)
for x,m,g in((0,69,.30),(.17,71,.28),(.34,74,.32)): put(M,ep(m,1.4,.5),f_+x,g,-.2+x)
akor([50,57,61,66],f_+.48,1.9,.26,kec,.03);put(M,bas(38,1.3),f_+.48,.36);padlar([50,57,62],f_+.4,max(1.0,D-f_-.4),.26,1000,.2,1.0)
put(M,tel(81,.5,.4),f_+.86,.17,.4);put(M,tel(86,.6,.35),f_+.97,.13,-.4)   # göz kırpma
# ================= EFEKT
def hava(d,lo=200,hi=1400,te=.6): # içi süpüren yumuşak hava; te: en yüksek nokta
    n=len(T(d));x=np.linspace(0,1,n);w=np.where(x<te,(x/te)**2.2,((1-x)/(1-te))**1.6);y=nz(d);return (flt(y,[lo,(lo+hi)/2],'band')*.8+flt(y,[(lo+hi)/2,hi],'band')*w)*w
def dalis(): t=T(1.5);return np.sin(TP*np.cumsum(46+95*np.exp(-t*3.2))/S)*np.exp(-t*2.4)*np.minimum(1,t/.05)*.9+flt(nz(1.5),340)*np.exp(-t*4)*np.minimum(1,t/.03)*1.1
def tus(): f=rng.uniform(1250,1700);t=T(.06);return (np.sin(TP*f*t)*np.exp(-t*140)*.45+flt(nz(.06),[700,2600],'band')*np.exp(-t*150)+.5*np.sin(TP*210*t)*np.exp(-t*90))*np.minimum(1,t/.0015)
def kabar(f=520,k_=1.7,d=.13): t=T(d);return np.sin(TP*np.cumsum(f*(1+(k_-1)*(t/d)**.7))/S)*np.sin(np.pi*np.minimum(1,t/d))**1.2*np.exp(-t*9)
def otur(f=165): t=T(.32);return (np.sin(TP*np.cumsum(f*(1+.35*np.exp(-t*60)))/S)*np.exp(-t*17)+.35*np.sin(TP*f*2.7*t)*np.exp(-t*34)+flt(nz(.32),[300,1800],'band')*np.exp(-t*75)*.8)*np.minimum(1,t/.003)
def catir(d=.3): # blok ayrılması: küçük kuru çıtırtılar
    n=int(d*S);y=np.zeros(n)
    for i in range(int(d*55)):
        q=int(rng.random()**1.4*n*.85);b=T(.02);b=flt(nz(.02),[500,2400],'band')*np.exp(-b*260);b=b[:n-q];y[q:q+len(b)]+=b*rng.random()**1.5
    return nrm(y)
def isil(d,ms=(81,86,88,93)):
    t=T(d);y=0
    for m in ms: y=y+np.sin(TP*hz(m)*t+rng.random()*6)*(.5+.5*np.sin(TP*rng.uniform(1.5,3.2)*t+rng.random()*6))
    return y*np.hanning(len(t))**1.4/len(ms)
def bag(m0,m1,d=.34): t=T(d);x=t/d;f=hz(m0)*(hz(m1)/hz(m0))**np.minimum(1,x*1.6);return np.sin(TP*np.cumsum(f)/S+.5*np.sin(TP*6*t))*np.hanning(len(t))**.8*np.exp(-x*1.2)
def damla(f0): t=T(.2);return np.sin(TP*np.cumsum(f0*(1+.9*(t/.2)**1.5))/S)*np.exp(-t*24)*np.minimum(1,t/.004)
def su(d): n=len(T(d));return (flt(nz(d),[250,900],'band')*(.3+.7*dal(n,3))+flt(nz(d),[900,2300],'band')*.35*dal(n,6)**2)*env(n,min(.25,d*.3),min(.6,d*.45))
def para_(): # yuvarlak bozuk para çınlaması + masada dönüp durma
    t=T(1.1);y=sum(g*np.sin(TP*f*t+f)*np.exp(-t*q) for f,g,q in((2093,.5,6),(2637,.38,7),(3300,.16,10),(1046,.3,9)))*np.minimum(1,t/.003);x=.32;st=.13
    while st>.028:
        q=int(x*S);b=T(.1);b=(np.sin(TP*1980*b)*.4+np.sin(TP*2490*b)*.25)*np.exp(-b*55)*np.minimum(1,b/.002);b=b[:len(y)-q];y[q:q+len(b)]+=b*st*4;x+=st;st*=.82
    return flt(y,4200)*env(len(t),.002,.3)
def dusus(f0=420,f1=150,d=.45): t=T(d);return np.sin(TP*np.cumsum(f0*(f1/f0)**(t/d))/S)*np.hanning(len(t))**.7*np.exp(-t*3)
def sayfa(d=.5): n=len(T(d));x=np.linspace(0,1,n);return flt(flt(nz(d),[450,1900],'band'),1500,o=1)*np.sin(np.pi*x**.7)**1.6*(.72+.28*dal(n,7))*1.2+flt(nz(d),[180,500],'band')*np.sin(np.pi*x)**2*.6
def kalem(d): n=len(T(d));return flt(nz(d),[600,1700],'band')*np.abs(np.sin(TP*2.9*T(d)+2*dal(n,2)))**.7*(.25+.75*dal(n,7))*env(n,.04,.08)
def olmadi(): # nazik hata: iki yumuşak alçalan tahta-tuş
    y=np.zeros(int(.8*S))
    for x,m in((0,58),(.17,54)): t=T(.5);b=(np.sin(TP*hz(m)*t)+.4*np.sin(TP*hz(m)*3.93*t)*np.exp(-t*28)+.3*np.sin(TP*hz(m)*2*t))*np.exp(-t*9)*np.minimum(1,t/.006);i=int(x*S);y[i:i+len(b)]+=b
    return y
def tamam(a=74,b=81): y=np.zeros(int(1.5*S));q=cam(a,1.0);y[:len(q)]+=q*.8;q=cam(b,1.3);i=int(.13*S);y[i:i+len(q)]+=q[:len(y)-i];return y
def acma(): # mikrofon anahtarı: tok, iki parçalı klik
    y=np.zeros(int(.3*S))
    for x,g,f in((0,1,190),(.055,.6,260)): t=T(.12);b=(flt(nz(.12),[500,2600],'band')*np.exp(-t*110)+.7*np.sin(TP*f*t)*np.exp(-t*45))*np.minimum(1,t/.002)*g;i=int(x*S);y[i:i+len(b)]+=b
    return y
ar=lambda a,b,k_:a+(b-a)*k_   # sahne eğrisinin k_ anı (aralıklar kurgu.js, k_ değerleri sahne modülleriyle eş)
# 0 telefon: "Gökyüzü neden mavi?" 19 tuş, gönder, üç nokta
kz=max(.8,cv-.1-.05)
for i in range(19): put(F,tus(),.05+kz*(i+.6)/19+hm(.008),.40*rng.uniform(.65,1),rng.uniform(-.15,.15))
put(F,kabar(420,2.0,.17),cv-.04,.32,.15);put(F,hava(.35,400,1800),cv-.02,.10,.2)
for j in range(3): put(F,kabar(560+70*j,1.15,.10),min(gi-.9,cv+.55)+.17*j,.17,-.15+.1*j)
x0=max(cv+.3,gi-.75);put(F,hava(gi-x0+.55,160,1500,.75),x0,.50,-.4);put(F,hava(gi-x0+.55,160,1500,.75),x0,.50,.4)
put(F,dalis(),gi+.28,.75);put(G,dalis(),gi+.28,.35);put(G,isil(1.3,(78,81,85)),gi+.5,.22)
# 1 parçala, sayıya dön
a,b=bo-.35,kelime(1,'böldü',bo+.65)+.35
for j in range(4): put(F,tik(1500+90*j),ar(a,b,.10+.035*j),.35,-.5+.33*j)
x=ar(a,b,.26);put(F,catir(.32),x-.05,.30);put(F,otur(150),x,.42)
for j in range(5): put(F,tahta(430+75*j),ar(a,b,.62+.05*j),.38,-.7+.35*j)
b=kelime(1,'sayıları',sa+1.6)+.4
for j in range(5):
    p=-.7+.35*j;x=ar(sa,b,.10+.13*j)
    for q in range(5): put(F,tik(1450+150*q),x+q*.055,.25,p)
    put(F,tel([74,78,71,81,76][j],.25,.4),x+.28,.17,p)
# 2 liste, harita, komşu, uzak
x=li+.12;i=0
while x<ha-.35: put(F,tik(2100-9*i),x,.30*(.7+.3*rng.random()),.25*np.sin(i));put(F,tel(86-(i%12)*2,.12,.3),x,.06);x+=.062+.0012*i;i+=1
put(F,hava(1.5,180,1200,.45),ha-.25,.34,-.5);put(F,hava(1.5,180,1200,.45),ha-.25,.34,.5);put(G,isil(2.6),ha,.42);put(G,isil(1.8,(78,85,90)),ha+1.2,.24,.5)
kq=lambda q:ar(ko,Z[3],q)
put(F,kabar(480,1.5),kq(.10),.28,-.3);put(F,kabar(400,1.5),kq(.17),.28,.3);put(F,bag(69,76),kq(.30),.24);put(F,cam(81,1.2),kq(.40),.18)
put(F,hava(1.2,150,700,.5),uz-.1,.36,.7);put(G,dusus(360,120,.9),uz+.05,.28,.8);put(F,otur(105),kq(.70),.42,.7);t=T(max(.8,ba-uz-.3));put(F,(np.sin(TP*100*t)+.4*np.sin(TP*200*t)+.2*np.sin(TP*300*t))*env(len(t),.3,.4),uz+.35,.06,.8)
# 4 bakışma: bağlar
bn=[(62,69),(66,74),(69,76),(71,78),(74,81),(69,78)];
for j,(a,b) in enumerate(bn): x=ar(ba+.1,yu-.2,.02+.105*j);put(F,bag(a,b),x,.36,-.8+.32*j);put(F,tel(b,.4,.4),x+.2,.19,-.6+.24*j)
put(F,otur(140),yu+.12,.42)
put(F,damla(520),de-.05,.36,-.35);put(F,damla(760),de+.10,.24,-.15);put(F,damla(640),de+.42,.20,-.5);y=su(max(1.1,pa-de+.1));put(F,y,de-.15,.36,-.55);put(F,su(max(1.1,pa-de+.1)),de-.1,.22,.2);put(F,otur(180),de+.02,.20,-.3)
put(F,para_(),pa,.30,.35);put(F,otur(180),pa-.05,.22,.3)
put(G,isil(max(1.2,bs-co-.5),(74,78,81)),co+.1,.18);put(F,bag(62,74,.5),co+.25,.17,-.7);put(F,bag(66,74,.5),co+.5,.17,.7);put(F,tamam(74,78),max(co+.9,bs-1.0),.24)
# 6 boş satır: içi boş ses
put(F,dusus(300,130,.6),kelime(6,'hazır',bs+1)-.05,.40);put(G,otur(110),kelime(6,'yok',ad-.6),.40)
# 7 adaylar + puan çubukları (Güneş en uzun, Patates neredeyse sıfır)
a,b=ad-.1,kelime(7,'puanlıyor',ad+1.1)+.2
for j,sr in enumerate((1,.7,.5,.2)): put(F,kabar(360+40*j,1.6),ar(a,b,.10+.12*j),.28,-.6+.4*j);[put(F,tel(m,.3,.45),ar(a,b,.42+.06*j)+q*max(.035,(b-a)*.42/9),.13,-.6+.4*j) for q,m in enumerate([62,64,66,69,71,74,76,78,81][:round(9*sr)])]
a,b=se-.1,kelime(7,'seçiyor',se+.6)+.2;x=ar(a,b,.5);put(F,tahta(880),x,.42,-.3);put(F,cam(78,1.0),x+.03,.22,-.3)
for j in range(3): put(F,dusus(400-50*j,160,.35),ar(a,b,.6)+.08*j,.18,-.1+.35*j)
a,b=kelime(7,'sona',ek-.4)-.15,ek+.35;x=ar(a,b,.72);put(F,hava(max(.35,x-a),250,1300,.8),a,.24);put(F,otur(175),x,.55);put(F,cam(74,.9),x+.03,.13)
# 8 döngü: her adımda tarama + oturma, adımlar müzikle birlikte hızlanır
w=.8**np.arange(8);w=np.concatenate([[0],np.cumsum(w)])/w.sum()*.93;a,b=do+.1,ds-.4 # 8 tur, her biri bir öncekinin 0,8'i
iz=np.sort(np.concatenate([dv[:-1]+(dv[1:]-dv[:-1])*q/4 for q in range(4)]))
for i in range(8):
    x0,x1=ar(a,b,w[i]),ar(a,b,w[i+1]);gez(F,hava(max(.12,(x1-x0)*.6),450,1700,.6),x0,.13,-.7,.7)
    x=ar(x0,x1,.88);x=iz[np.argmin(np.abs(iz-x))]   # oturma anı müziğin en yakın onaltılığına
    put(F,otur(160+9*i),x,.42);put(F,tel([62,66,69,71,74,78,81,86][i],.35,.5),x,.17,-.6+.17*i)
put(F,hava(1.7,200,1500,.5),ds-.8,.15)
# 9 sayfalar
put(G,dalis(),me+.04,.10);sn=ya-me
for i,x in enumerate(np.arange(me+.10,ya-.6,.62)): x+=hm(.05);gez(F,sayfa(rng.uniform(.75,.95)),x,.13,*((-.9,.1) if i%2 else (.9,-.1)))
put(F,hava(max(1,sn*.6),150,700,.5),me+.1,.09)
for j,q in enumerate((.40,.73,.93)): x=ar(me,Z[9],q);put(F,hava(.35,300,1200,.8),x-.3,.14);put(F,otur(170+8*j),x,.46);put(F,cam([74,76,78][j],.9),x+.03,.12)  # "içti", "doğdu", "sıcak" boşluğa oturur
# 10 yanlış, düğme dalgası, doğru
yn=kelime(10,'yanıldığında',ya+.6);x=ar(ya,yn+.2,.5);put(F,otur(150),x,.35);put(F,olmadi(),ar(ya,yn+.2,.68),.38)
dd=max(1.0,si-du-.15)
for i in range(26): q=((i+.25*rng.random())/26)**.85;put(F,tahta(hz([62,64,66,69,71,74,76,78][min(7,int(q*8))]),1),du+.05+q*dd*.92,.27*rng.uniform(.3,1)*(.45+.55*np.sin(np.pi*q)),-.9+1.8*q+rng.normal(0,.12))
gez(F,hava(dd,200,1000,.5),du,.36,-.8,.8);x=ar(du,Z[10]-.2,.30);put(F,tahta(560),x,.34);put(F,tamam(74,78),ar(du,Z[10]-.2,.50),.20)
# 11 şiir: kâğıt, büyüteç, kafiye ışığı, kalem
put(F,sayfa(.6),si+.05,.36,-.2);put(F,hava(.7,250,1100,.6),kelime(11,'araştırmacılar',si+1.5)+.1,.16,.3);put(G,isil(.9,(78,81)),kelime(11,'içine',si+2),.22,.2)
put(F,sayfa(.4),pl-.15,.14);put(F,tamam(78,83),kf+.1,.18,.45);put(G,isil(1.2),kf,.24,.4)
x=on_-.05
while x<ht-.3: put(F,kalem(.34),x,.27,-.5+.8*(x-on_)/max(.5,ht-on_));x+=.42
# 12 uydurma: gösterişli, sonra balon gibi söner
a,b=ht,kelime(12,'uydurabiliyor',uy)+.4;x=ar(a,b,.12);put(G,isil(1.3,(74,78,81,86)),x,.34);put(F,otur(120),x,.40);put(F,tamam(78,81),x+.15,.14)
x=ar(a,b,.77);put(F,catir(.5),x,.24,.1);put(F,dusus(330,95,.8),x+.05,.28);put(F,olmadi(),x+.25,.28)
# 13 kontrol: büyüteç, çarpı, kitap, onay
kk_=lambda q:ar(kn+.1,Z[13]-.4,q)
put(F,hava(.5,250,1200,.65),kn+.02,.42,.4);put(F,kalem(.13),kk_(.27),.38,-.1);put(F,kalem(.13),kk_(.27)+.15,.38,.1);put(F,dusus(320,110,.4),kk_(.42),.26,-.4);put(F,sayfa(.5),kk_(.56),.36,.2);put(F,otur(150),kk_(.74),.26,.1);put(F,tamam(74,81),kk_(.86),.32,.1)
# 14 stüdyo
put(F,acma(),so+.08,.38,.1);d=max(1,Z[-1]-so+.5);put(F,flt(nz(d),[90,420],'band')*env(len(T(d)),.3,.6),so+.1,.07)
put(F,kabar(430,1.7,.15),ar(so,D,.46),.16,.3)   # kulaklıklı küçük blok başını uzatır
put(F,tik(1500,1),10.95,.22,-.1);put(F,kabar(620,1.25,.09),10.95,.13,-.1)   # beğeni: çok hafif tık
# ================= YANKI, BOZULMA, DENGE
def ir(d,k_,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k_);x=flt(flt(x,lp),240,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w,dry=1): return np.stack([dry*X[c]+w*fftconvolve(X[c],h[c])[:X.shape[1]] for c in(0,1)])
t=np.arange(M.shape[1])/S;am=np.interp(t,[ht+.6*(uy-ht),uy,kn-.03,kn-.029],[0,.45,1,0]);gc=np.interp(t,[uy,kn-.02],[0,1]);of=.016*am*np.sin(TP*1.7*(t-ht))+.55*gc**2*(t<kn-.02)*min(1,(kn-uy)/1.1) # bant yavaşlaması
gk=np.interp(t,[uy,kn-.12,kn-.02,kn],[1,.85,0,1]);mm=(t>ht)&(t<kn)
for c in(0,1): M[c][mm]=np.interp(t[mm]-of[mm],t,M[c])*gk[mm]
gk=np.interp(t,[so-.12,so+.02,so+.03],[1,.25,1]);M*=gk
i1,i2=ir(1.8,3.2,3400),ir(2.8,2.0,2200)
M=flt(M,38,'high');M=rev(M,i1,.38)[:,:N];F=(rev(F,i1,.13)+rev(G,i2,.9,.3))[:,:N];F=flt(F,5200)
SAHTE=A[2]=='-'
if SAHTE: # konuşma benzeri zarf
    v=np.zeros(N);w=flt(flt(rng.standard_normal(N),130,'high'),450,o=1)
    for l in TJ['L']:
        for _,a,b in l['w']: a,b=int(a*S),min(N,int(b*S));v[a:b]=w[a:b]*np.hanning(b-a)**.35
else:
    fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v
    if fs!=S: v=resample_poly(v,S,fs)
    v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.18*flt(v,3200,'high')
v/=np.abs(v).max()/.9
def rms(x,w=.12): k_=np.ones(int(w*S))/int(w*S);return np.sqrt(np.maximum(0,fftconvolve(x**2,k_,'same')))+1e-6
def yum(x,w): h=np.hanning(int(w*S));return fftconvolve(np.pad(x,len(h),mode='edge'),h/h.sum(),'same')[len(h):-len(h)]
vs=rms(v,.05);son_=np.percentile(vs[vs>vs.max()*.08],70);on=np.clip(yum((rms(v,.18)>son_*.12).astype(float),.22),0,1)
e=np.clip(rms(v,.1)/son_,0,1)
M=M-flt(M,[1000,4000],'band',1)*.4*e;F=F-flt(F,[1200,4200],'band',1)*.3*e    # söze yer aç
# müzik: yavaş dengeleyici + bölüm otomasyonu; hedef sözün altında (dB)
mr=rms(M.mean(0),1.6);ref=np.percentile(mr,60);sv=(ref/np.maximum(mr,ref*.12))**.62
bx=[(0,1),(gi-.1,.5),(gi+.4,2),(D1+.3,0),(li,-.5),(ha,.5),(ba,0),(yu,-1),(co,.5),(bs-.1,.5),(bs+.2,-4),(ad-.1,-4),(ad+.1,0),(do,-.8),(ds-.5,1.3),(ds,-.5),(ds+.8,.8),(me+1.8,.3),(ya,-1),(du,0),(si,-1.5),(pl,.5),(ht,-2.6),(uy,-2),(kn-.05,-2.5),(kn+.05,.3),(so-.1,.3),(so+.15,-9),(Z[-1]-.05,-9),(Z[-1]+.12,1.5),(D,1.5)]
oto=lambda b:10**(np.interp(np.arange(N)/S,np.maximum.accumulate([a for a,_ in b]),[c for _,c in b])/20)
MU=M*sv*oto(bx)*(son_*10**(-21/20)/ref)
EF=np.tanh(F*1.1)*son_*1.05
ac=1+(10**(8.5/20)-1)*(1-on)                    # söz yokken müzik açılır
fl=lambda db,b:yum(minimum_filter1d(np.minimum(1,son_*10**(db/20)/b),int(.05*S)),.09)  # hızlı tavan
gE=on*fl(-13.8,rms(EF.mean(0),.06))+(1-on)*fl(-6.5,rms(EF.mean(0),.06))
bed=MU*ac+EF*gE;bed*=on*fl(-14,rms(bed.mean(0),.08))+(1-on)*fl(-6,rms(bed.mean(0),.08))
fo=np.ones(N);f=int(min(1.05,max(.6,D-Z[-1]-.3))*S);fo[-f:]=np.cos(np.linspace(0,np.pi/2,f))**1.7;bed*=fo
# ---- ses yüksekliği (BS.1770) ve tepe sınırlayıcı
def lufs(x):
    y=[lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],c)) for c in x]
    c=np.cumsum(np.pad(sum(q**2 for q in y),(1,0)));w=int(.4*S);i=np.arange(0,x.shape[1]-w,w//4);p=(c[i+w]-c[i])/w+1e-12;lk=lambda q:-.691+10*np.log10(q)
    p=p[lk(p)>-70];p=p[lk(p)>lk(p.mean())-10];return lk(p.mean())
def sinir(x,tv=.855):
    pk=np.max([np.abs(resample_poly(c,4,1)).reshape(-1,4).max(1) for c in x],0);w=int(.006*S);g=np.minimum(1,tv/np.maximum(pk,1e-9));g=minimum_filter1d(g,2*w+1)
    r=np.exp(-1/(.09*S));dg=1-g;y=lfilter([1-r],[1,-r],dg);dg=np.maximum(dg,y);h=np.hanning(w*2+1);return x*(1-fftconvolve(dg,h/h.sum(),'same'))
mix=np.stack([v,v])+bed;gn=10**((-14-lufs(mix))/20)
for _ in range(4): o=sinir(mix*gn);gn*=10**((-14-lufs(o))/20)
o=sinir(mix*gn)
def yaz(p,x): wavfile.write(p,S,(np.clip(x,-.9,.9).T*32767).astype(np.int16))
m_=on>.95;r=20*np.log10(rms(v,.4)/rms(bed.mean(0),.4))
print('ses/fon dB orta',np.median(r[m_]).round(1),'%5',np.percentile(r[m_],5).round(1),'%95',np.percentile(r[m_],95).round(1),'LUFS',round(lufs(o),2),'fon LUFS',round(lufs(bed*gn),1))
if '-v' in A[4:]:
    for i,(a,b) in enumerate(zip(L,L[1:]+[D])): s_=slice(int(a*S),int(b*S));q=m_[s_];db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);print(i,'ses-fon',np.median(r[s_][q]).round(1),'müzik',db((MU*ac)[:,s_]),'efekt',db((EF*gE)[:,s_]))
    a_=rms((MU*ac).mean(0),.3);b_=rms((EF*gE).mean(0),.05);print('efekt tepesi - müzik dB:',{q:round(20*np.log10(b_[int((x-.1)*S):int((x+.6)*S)].max()/np.median(a_[int((x-.1)*S):int((x+.6)*S)])),1) for q,x in E.items() if not isinstance(x,list)})
if SAHTE: yaz(A[3],bed*gn)
else: yaz(A[3],o);yaz(A[3].replace('.wav','_fon.wav'),bed*gn)
print('ok',N/S)
