# python mix.py [ev.json timing.json ses/voice.wav mix.wav]  -> 48 kHz stereo mix.wav + mix_fon.wav (yalnız müzik+efekt). Ses yerine '-' verilirse yalnız fon.
# Her ses kodla sıfırdan üretilir; 7/8'lik ezgiler bu video için yazıldı. Olay anları ev.json'dan adıyla, kelime anları timing.json'dan okunur.
import json,sys,time,functools,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile
t0=time.time();A=sys.argv[1:]+['ev.json','timing.json','ses/voice.wav','mix.wav'][len(sys.argv)-1:]
S=48000;E=json.load(open(A[0]));TJ=json.load(open(A[1]));D=TJ['dur'];N=int(D*S);U=N+S*5;TP=2*np.pi;rng=np.random.default_rng(1018);VL=.1
SH=E['SHOTS']+[D];LS=[l['s'] for l in TJ['L']];LE=[l['e'] for l in TJ['L']]
if len(SH)!=24: print('UYARI: çekim sayısı değişmiş, müzik bölümlerini denetle:',len(SH)-1)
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
def harm(f,d,n,amp,vib=0,vh=5.2): # f sayı ya da eğri; amp(h,frekans)
    t=T(d);f=np.broadcast_to(f,t.shape)*(1+vib*np.sin(TP*vh*t)*np.minimum(1,t/.3));ph=TP*np.cumsum(f)/S;f0=f.mean()
    return sum(amp(h,h*f0)*np.sin(h*ph+h*h*.6) for h in range(1,n+1) if h*f0<7500)
def form(f,L): return sum(g*np.exp(-((f-c)/w)**2) for c,w,g in L)
GOV=((300,.5),(520,1),(960,.9),(1550,.5),(2600,.3))  # kemençe gövdesinin çınladığı yerler
def tel(f): # yayın sürdüğü tel: testere dalga + sabit gövde
    n=len(f);f=f*(1+.004*(yum(dal(n,14),.03)-.5));ph=TP*np.cumsum(f)/S;x=sum(np.sin(h*ph)/h*np.clip((6500-h*f)/1500,0,1) for h in range(1,22) if h*f.min()<6500)
    return sum(g*flt(x,[c*.84,c*1.19],'band',1) for c,g in GOV)+.12*flt(x,2500)
def kemence(f,a): # üstte ezgi, altta dörtlü aralıkla ikinci tel, yay hışırtısı
    n=len(f);return ((tel(f)+.38*tel(f*.7492))*(1-.12*yum(dal(n,18),.03))+flt(rng.standard_normal(n),[900,2800],'band')*.07)*a*.34
def kaval(f,a): # nefesli, buğulu üfleme
    n=len(f);ph=TP*np.cumsum(f)/S;x=sum(g*np.sin(h*ph) for h,g in((1,1),(2,.5),(3,.17),(4,.08),(5,.03)));return (x*(.88+.12*dal(n,8))+flt(rng.standard_normal(n),[500,2200],'band')*.13*(1.6-a))*a*.3
def kay(m0,m1,d,us=1,v=.008): t=T(d);return kemence(hz(m0+(m1-m0)*(t/d)**us)*(1+v*np.sin(TP*6*t)),env(len(t),.04,.1)*.9)  # kemençe kaydırma
def cizgi(f,B,s,g,p,kis,tr,b): # tek solukta çalınan ezgi: notalar birbirine kayar, yay/nefes kesilmez
    L=[k.split(':') for k in s.split() if k!='|'];b1=b+sum(float(u) for _,u in L);a0=B(b);n=int((B(b1)-a0+.12)*S);P=np.zeros(n);G=np.zeros(n);son=None
    for q,u in L:
        i,j=int((B(b)-a0)*S),int((B(b+float(u))-a0)*S);b+=float(u)
        if q=='r': P[i:]=son or 69;continue
        m=nota(q)+tr
        if son is None: P[:]=m
        P[i:]=m;t=np.arange(j-i)/S;d=(j-i)/S;son=m
        if d>.27 and f is kemence: P[i+int(.04*S):i+int(.1*S)]+=2  # çarpma
        if d>.24: P[i:j]+=.16*np.sin(TP*5.8*t)*np.clip((t-.1)/.2,0,1)
        e=j if kis>=.9 else i+int((j-i)*kis);G[i:e]=(.8+.2*np.exp(-t*9))[:e-i];G[max(i,e-int(.018*S)):e]*=.45
    return put(M,f(hz(yum(P,.03)),yum(G,.04)),a0,g,p) or b
@functools.lru_cache(None)
def pizz(m,d=.5): # çekilen tel
    t=T(.8);f=hz(m);x=sum(np.sin(np.pi*h*.23)/h**.75*np.sin(TP*f*h*(1+.00012*h*h)*t)*np.exp(-t*(4.5+h*2.6+m*.05)) for h in range(1,13) if f*h<7000)
    return (x+flt(nz(.8),[250,1600],'band')*np.exp(-t*110)*.35)*np.minimum(1,t/.0018)*env(len(t),.001,.15)*.62
@functools.lru_cache(None)
def santur(m,d=1): t=T(1.7);f=hz(m);return sum(g*np.sin(TP*f*(1+c)*h*t)*np.exp(-t*(2.4+h*1.9)) for c in(-.0009,.0009) for h,g in((1,.5),(2,.3),(3,.14),(4,.07)) if f*h<7000)*np.minimum(1,t/.002)*env(len(t),.001,.4)*.5
@functools.lru_cache(None)
def tulum(m,d): # kamışlı, düz ve gür
    x=sum(harm(hz(m+c),d,14,lambda h,f:(form(f,((900,420,1),(1900,520,.45)))+.15)/h**.35*np.exp(-f/4500)) for c in(-.05,.06));return x*env(len(x),.012,.03)*.13
@functools.lru_cache(None)
def boru(m,d): x=harm(hz(m)*(1-.015*np.exp(-T(d)*40)),d,10,lambda h,f:form(f,((380,330,1),(900,450,.4)))+.05/h,.003);return x*env(len(x),.035,.12)*(.75+.25*np.exp(-T(d)*6))*.36
@functools.lru_cache(None)
def bas(m,d): t=T(.7);f=hz(m);return sum(np.sin(TP*f*h*t)*np.exp(-t*(4+h*2.2))*g for h,g in((1,1),(2,.6),(3,.3),(4,.14),(5,.07)))*np.minimum(1,t/.004)*env(len(t),.001,.15)*.8
@functools.lru_cache(None)
def sicak(m,d): x=sum(harm(hz(m+c*.05),d,9,lambda h,f:1/h**1.3*np.exp(-f/2800),.003,4.5+c*.5) for c in(-1,0,1));return x*env(len(x),min(.3,d*.3),min(.4,d*.3))*.11
def titrek(m,d,g0=.2,g1=1,hiz=13): t=T(d);return harm(hz(m),d,9,lambda h,f:1/h**1.05*np.exp(-f/2800),.002)*(.35+.65*np.abs(np.sin(np.pi*hiz*t)))*np.linspace(g0,g1,len(t))*env(len(t),.05,.06)*.3  # gergin tremolo
def dum(v=1): t=T(.5);return (np.sin(TP*np.cumsum(66+55*np.exp(-t*38))/S)*np.exp(-t*8.5)+.35*np.sin(TP*np.cumsum(128+40*np.exp(-t*30))/S)*np.exp(-t*14)+flt(nz(.5),[150,900],'band')*np.exp(-t*55)*.6)*np.minimum(1,t/.003)*v
def tek(v=1): t=T(.12);return (np.sin(TP*410*t)*np.exp(-t*55)*.6+np.sin(TP*655*t)*np.exp(-t*75)*.35+flt(nz(.12),[900,4200],'band')*np.exp(-t*85)*.6)*np.minimum(1,t/.0015)*v*.55  # ince çubuk
def deff(v=1): # def: deri + minik ziller
    t=T(.22);z=sum(np.sin(TP*f*t+f) for f in(3150,3890,4720,5610))*.07;return (flt(nz(.22),[300,1300],'band')*np.exp(-t*50)*.6+(z+flt(nz(.22),[2800,6500],'band')*.35)*np.exp(-t*24)*.55*(1-.5*np.exp(-t*60)))*np.minimum(1,t/.003)*v*.45
def zil(d=1.6): t=T(d);return flt(nz(d),[2200,7500],'band')*np.exp(-t*3.2)*np.minimum(1,t/.012)*env(len(t),.001,.4)*.2
NT={c:i for c,i in zip('CDEFGAB',(0,2,4,5,7,9,11))}
def nota(s): return NT[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*int(s[-1])+12
def olcu(a,z,n,hiz=1): # a-z arasına n sekizlik yayar; hiz>1: sona doğru o kadar hızlanır
    u=np.linspace(0,1,2000);c=np.concatenate([[0],np.cumsum(1/(1+(hiz-1)*u[:-1]))]);return lambda b:a+(z-a)*np.interp(b/n,u,c/c[-1])
def cal(f,B,s,g=1,p=0,kis=.92,tr=0,b=0): # "D5:1 r:2 A4+D5:3" (birim: sekizlik)
    if f in(kemence,kaval): return cizgi(f,B,s,g,p,kis,tr,b)
    for k in s.split():
        if k=='|': continue
        n,u=k.split(':');u=float(u)
        if n!='r':
            q=n.split('+')
            for j in q: put(M,f(nota(j)+tr,round((B(b+u)-B(b))*kis,3)),B(b),g/len(q)**.6,p)
        b+=u
    return b
def esl(B,s,g=.9,pa=.38,b=0,c=pizz,ok=0): # 7/8 eşlik (2+2+3): bas 1, 3 ve 5'te, akor 3, 6 ve 7'de
    for k in s.split():
        mi=k[-1]=='m';r=nota(k.rstrip('m')+'2')+ok;r=r-12 if r>45 else r;ak=[r+12,r+19,r+(15 if mi else 16)+12*(r<40)]
        put(M,bas(r,1),B(b),g,-.08);put(M,bas(r+12,1),B(b+2),g*.5,-.08);put(M,bas(r+7 if r<40 else r-5,1),B(b+4),g*.8,-.08)
        for q,v in((2,1),(5,1),(6,.7)):
            for m in ak: put(M,c(m,.5),B(b+q),pa*v,.25)
        b+=7
def vur(B,n,kal,g=.5,b=0,u=1): # D düm, d hafif düm, t tek, s def, S def+tek
    for i in range(int(n/u)):
        c=kal[i%len(kal)];x=B(b+i*u)
        if c in'Dd': put(M,dum(1 if c=='D' else .6),x,g*1.15)
        if c in'tS': put(M,tek(),x,g*.8,.2)
        if c in'sSD': put(M,deff(.9 if c=='S' else .5),x,g,-.25)

# ---- MÜZİK (bölüm sınırları çekimlerden ve olaylardan)
# 1) ipte panik: dar aralıklı tremolo, telaşlı kalp; ip kayınca düşen kemençe
p=E['pit'];a=E['acilis']
put(M,dum(),0,.9);put(M,kay(69,81,.42,.6),.02,.9,-.1)
for m,x in((62,-.3),(63,.3),(69,.1)): put(M,titrek(m,p-.15,.75,1),.12,.55,x)
for i in range(int((p-.5)/.3)): put(M,pizz((50,51,56,51)[i%4]),.45+i*.3,.8,-.3);put(M,dum(.4),.45+i*.3,.5)
put(M,kay(82,62,.42,1.5),p+.03,1,.1)
for m,x in((64,-.3),(65,.3),(71,.1)): put(M,titrek(m,a-p-.55,.4,1.2,15),p+.5,.6,x)
for i in range(7): put(M,tek(.3+.1*i),a-.5+i*.07,.6,.2)
# 2) ihtişam: iki büyük vuruş
b=at(0,'arkamdaki')-.02;z=SH[3]
for x,d,ak in((a,b-a+.1,(38,50,57,62,66)),(b,z-b+.1,(36,48,55,64,67))):
    for i,m in enumerate(ak): put(M,boru(m,d),x,.75,-.3+.15*i);put(M,sicak(m+12,d),x,.7,.3-.15*i)
    put(M,dum(),x,1.3);put(M,dum(.7),x+.17,1);put(M,zil(),x,.9,.2)
B=olcu(a,z,14);cal(kemence,B,'D5:2 A5:2 F#5:1 A5:1 D6:1 | E5:1 G5:1 C6:2 B5:1 G5:2',.75,.15)
# 3) Kürdan'ın ezgisi (re, miksolidyen)
KU='A4:1 D5:1 F#5:2 E5:1 D5:1 B4:1 | D5:1 E5:1 A5:2 G5:1 F#5:2 | '
B=olcu(z,SH[5],35)
cal(kemence,B,KU+'G5:1 F#5:1 E5:2 C5:1 E5:1 G5:1 | F#5:1 E5:1 C5:1 A4:1 D5:3 | A5:1 r:1 A4:1 r:1 D5:1',.95,-.12,.8)
esl(B,'D G C D');cal(pizz,B,'A3+C#4:1 r:1 A3+E4:1 r:1 D3+D4:2',.8,.2,b=28);vur(B,32,'D.d.DsS',.5);cal(pizz,B,'r:7 r:5 F#5:1 A5:1 r:7 r:4 D5:1 F#5:1 A5:1',.5,.4)
# 4) mağara: kaval + uzun dem; kilise olunca santurla aydınlanır
g0,g1=SH[5],SH[7];B=olcu(g0+.1,g1,21)
for m,x in((38,0),(45,-.2),(50,.2)): put(M,sicak(m,g1-g0+.3),g0,.95,x)
cal(kaval,B,'r:1 A4:2 Bb4:1 A4:3 | G4:1 A4:1 F4:2 Eb4:3 | D4:2 F4:1 G4:1 A4:3',1,.15,1.02)
cal(santur,B,'D5:2 r:2 Eb5:3 | r:2 A5:2 G5:3 | r:2 D5:2',.5,-.35);vur(B,20,'d......d...d..',.3)
g2=SH[8];x=at(3,'güzel');B=olcu(g1,x,7)
for k,d,ak in((g1,x-g1+.15,(43,50,59,62)),(x,g2-x+.3,(38,57,62,66))):
    for m in ak: put(M,sicak(m,d),k,1)
cal(santur,B,'G4:1 B4:1 D5:1 E5:1 G5:1 A5:1 B5:1 D6+F#5:2',.6,.2);cal(kaval,B,'B4:2 D5:2 E5:3 F#5:2',.9,-.1,1)
# 5) mutfak nereye? parmak ucunda; uçurumda ezgi kayıp gider; sonra telaşlı örme
a=E['bosluk'];B=olcu(g2,a,14)
cal(pizz,B,'D4:1 r:1 F4:1 E4:1 G#4:1 A4:1 r:1 | D4:1 r:1 F4:1 E4:1 Bb4:1 A4:1 G#4:1',1,-.2);esl(B,'Dm A',.7,.25);vur(B,14,'d.s.ds.',.35);cal(kaval,B,'r:5 A5:.5 G#5:1.5 | r:5 D6:.5 C#6:1.5',.55,.3,.8)
z=SH[9];put(M,kay(86,57,.5,1.4,.02),a+.02,.9)
for m,x in((74,-.3),(75,.3)): put(M,titrek(m,z-a-.4,.8,.5,15),a+.42,.38,x)
y=E['yikil'];B=olcu(z,y,14,1.25)
cal(kemence,B,'D5:1 E5:.5 F5:.5 D5:1 A4:1 F5:1 G5:.5 A5:.5 F5:1 | G5:1 A5:.5 Bb5:.5 G5:1 D5:1 A5:1 B5:1 C#6:1',.9,-.1,.85);esl(B,'Dm A',.9,.4);vur(B,14,'D.d.DSS',.5)
s1=LS[5]+.3;SUS=[(y,s1)]
# 6) ustalar: önce dikkatli, sonra tam inşa havası (re dor)
z=SH[12];B=olcu(s1,z,21)
cal(pizz,B,'D4:1 r:1 A4:1 G4:1 F4:1 r:2 | C4:1 r:1 G4:1 F4:1 E4:1 r:2 | D4:1 F4:1 A4:1 C5:1 D5:1 E5:1 F5:1',1,-.2);esl(B,'Dm C Dm',.75,.22);vur(B,21,'d..sd..',.35)
B=olcu(z,SH[14],28);IN='D5:1 D5:1 E5:1 F5:1 A5:2 G5:1 | F5:1 E5:1 D5:1 C5:1 E5:3 | C5:1 C5:1 E5:1 G5:1 F5:1 E5:1 D5:1 | B4:1 D5:1 C5:1 A4:1 D5:3'
cal(kemence,B,IN,.95,-.12,.85);esl(B,'Dm Am C Dm',1,.4);vur(B,28,'D.d.DSs',.55);cal(boru,B,'D3+A3:7 | C3+A3:7 | C3+G3:7 | G3+D3:4 D3+A3:3',.35,.2)
B=olcu(SH[14],SH[15],21)  # yük: ağır ve sağlam
cal(boru,B,'D3:2 A3:2 F3:3 | G3:2 D4:2 Bb3:3 | C4:2 A3:2 D3+A3:3',.9,-.2,.85);cal(pizz,B,'r:2 D5:1 r:2 A4:1 F4:1 | r:2 D5:1 r:2 Bb4:1 G4:1 | r:2 C5:1 r:1 D5:1 F#5:1 A5:1',.7,.3);esl(B,'Dm Gm D',1.1,.2);vur(B,21,'D.t.dt.',.5)
# 7) merak: soru soran kaval; boş sayfada düşen nota
a,z=SH[15],E['bos'];B=olcu(a,z,14)
cal(kaval,B,'r:1 D5:1 F5:1 A5:1 G#5:3 | r:1 D5:1 F5:1 G5:1 Bb5:1 A5:2',.9,.2);esl(B,'Dm Gm',.6,.2);vur(B,14,'d..s.s.',.3);cal(pizz,B,'r:5 E4:1 F4:1 | r:5 C#4:1 D4:1',.7,-.3)
for i,m in enumerate((69,68,65)): put(M,pizz(m-12),z+.12+i*.2,.9,-.1)
put(M,kay(62,57,.3),z+.66,.5,.1)
# 8) taşı taşıma: zorlanan tırmanış, geri kayış, yassılma
a,c,z=SH[16],E['cek'],SH[17]
for i,m in enumerate((50,53,55,56,57)): x=a+.03+i*(c-a)/5;put(M,pizz(m),x,.9,-.2);put(M,boru(m-12,.14),x,.8,.1);put(M,dum(.7),x,.6)
put(M,kay(74,50,E['yassi']-c-.03,1.3,.02),c+.02,1);SUS+=[(E['yassi'],at(7,'bir',1)+.02)]
x=at(7,'bir',1)
for i,(m,d) in enumerate(((57,.17),(56,.17),(53,.4))): put(M,kay(m,m-(.3,.3,2)[i],d),x+.06+i*.2,.8,-.1)
# 9) su: akan santur, sakin kaval (fa lidyen -> do)
B=olcu(z,SH[18],28)
for i,ak in enumerate(((53,60,64,69),(55,59,62,67),(52,59,60,67),(53,60,65,69))):
    for j,k in enumerate((0,1,2,3,2,1,2)): put(M,santur(ak[k]+12),B(i*7+j),.5*(.85+.3*(j in(0,2,4))),-.4+.2*k)
    put(M,bas(ak[0]-12,1),B(i*7),.8)
    for m in ak[:3]: put(M,sicak(m,B(i*7+7)-B(i*7)+.15),B(i*7),.75)
cal(kaval,B,'A4:2 C5:2 E5:3 | D5:1 E5:1 B4:2 G4:3 | C5:2 E5:1 G5:1 B5:2 A5:1 | G5:1 F5:1 C5:1 A4:1 C5:3',1,.15,1);vur(B,28,'d.s.ss.',.26)
# 10) büyüme: tulum, borular, davul; pencereler yanınca re majör
a,z=SH[18],SH[19];w=E['pencere'];f=olcu(a,w,21);h=olcu(w,z,7);B=lambda b:f(b) if b<21 else h(b-21)
cal(tulum,B,'A4:2 D5:2 F5:3 | E5:1 F5:1 G5:2 C5:3 | A5:2 G5:2 F5:1 E5:1 G5:1 | F#5:3 A5:4',1,-.15,.97);cal(kemence,B,'D5:1 A5:1 D5:1 A5:1 F5:1 A5:1 F5:1 | C5:1 G5:1 C5:1 G5:1 E5:1 G5:1 E5:1 | F5:1 C6:1 F5:1 C6:1 A5:1 C6:1 A5:1 | F#5:1 D6:1 A5:1 D6:5',.5,.3,.85)
cal(boru,B,'D3+A3:7 | C3+G3+E4:7 | F3+C4:4 G3+D4:3 | D3+A3+F#4:6.5',1,.1,1);cal(sicak,B,'D4+A4+F5:7 | C4+G4+E5:7 | F4+A4+C5:4 G4+B4+D5:3 | D4+A4+F#5:6.5',1,0,1.05);esl(B,'Dm C F D',1,.25);vur(B,14,'D.SdDSS',.5);vur(B,7,'DdSdDdD',.55,14);vur(B,5,'D...D',.7,21);put(M,zil(),w,1,.2);put(M,zil(),a,.6,-.2)
# 11) gerilim: kalp gibi davul, dar tremolo; "zınk"ta kesilir
a,z,c=SH[19]+.05,E['zink'],SH[21];x=a+.25;i=0
while x<z-.3: put(M,dum(.8),x,.85);put(M,dum(.5),x+.19,.8);x+=.92-.33*(x-a)/(z-a);i+=1
for m,p in((38,0),(39,.1),(50,-.2)): put(M,sicak(m,z-a),a,1.1,p)
k=SH[20]
for q,d,ak in((a+.4,k-a-.4,(57,58)),(k,(z-k)/2,(60,61)),(k+(z-k)/2,(z-k)/2,(63,64,70))):
    for j,m in enumerate(ak): put(M,titrek(m,d,.5,1,12),q,.5,-.3+.3*j)
SUS+=[(z,z+.28)]
for m in(38,39): put(M,sicak(m,c-z-.2),z+.3,.9)
for i in range(3): put(M,pizz(51-i),z+.5+i*.27,.7,-.2)
# 12) kazıklar: her vuruş bir basamak çıkar
KZ=[E[f'kaz{i}'] for i in range(1,6)];B=olcu(c,KZ[0],14)
cal(pizz,B,'D4:1 r:1 D4:1 F4:1 A4:1 r:2 | D4:1 E4:1 F4:1 G4:1 A4:1 B4:1 C#5:1',.95,-.2);vur(B,14,'d.s.ds.d.s.SSS',.4);esl(B,'Dm A',.7,.2)
for i,x in enumerate(KZ):
    n=(KZ+[E['kaz5']+.6])[i+1];r,ak,mel=((38,(62,65,69),'A4 D5 F5 E5'),(41,(60,65,69),'C5 F5 A5 G5'),(43,(59,62,67),'D5 G5 B5 A5'),(45,(61,64,69),'E5 A5 C#6 B5'),(38,(62,66,69),'F#5 A5 D6 A5'))[i]
    put(M,dum(),x,1.2);put(M,bas(r,1),x,1)
    for m in(r,*[q-12 for q in ak]): put(M,boru(m,(n-x)*.8),x,.6)
    cal(kemence,lambda b:x+b*(n-x)/4,' '.join(q+':1' for q in mel.split()),.8,-.1)
    for j in range(4): put(M,deff(.6) if j else tek(),x+j*(n-x)/4,.5,.25)
x=KZ[4]+.6;z=SH[22]
for m in(38,50,57,62,66): put(M,sicak(m,z-x+.25),x,1)
for i,m in enumerate((62,66,69,74)): put(M,santur(m),x+i*.11,.6,-.3+.2*i)
# 13) zafer: Kürdan'ın ezgisi tam takım; ip düşünce komik nota, yumuşak bitiş
q=E['ipdus'];B=olcu(z,q,21)
cal(kemence,B,KU+'F#5:1 G5:1 A5:2 D6:2',1,-.15,.85);cal(tulum,B,KU+'F#5:1 G5:1 A5:2 D6:2',.5,.2,.9)
cal(boru,B,'D3+A3+F#4:7 | G3+B3+D4:4 A3+E4:3 | D3+A3+F#4:6',.8,.1,.95);cal(sicak,B,'D4+A4:7 | G4+B4:4 A4+C#5:3 | D4+F#4+A4:6',.8);esl(B,'D G D',1,.4);vur(B,19,'D.SdDSS',.55);put(M,zil(),z,.9,.2)
put(M,kay(74,66,.24,1.3),q+.03,.5)
x=max(q+.45,LE[12]+.16);put(M,pizz(50),x,1.1);put(M,pizz(38),x,1);put(M,kay(61.3,62,.14),x+.19,.45,.2)
for i,m in enumerate((50,57,62,66,69,74)): put(M,santur(m),x+.5+i*.085,.55-.03*i,-.4+.15*i)
for m in(50,57,66): put(M,sicak(m,1.3),x+.45,.5)

# ---- EFEKTLER
def zar(d,f,k): t=T(d);return np.sin(TP*f*t)*np.exp(-t*k)
def gicir(d,f0=42,f1=85): # ip gıcırtısı: takıl-kay
    n=len(T(d));f=np.interp(T(d),[0,d*.5,d],[f0,f1,f0*.9])*(.8+.4*dal(n,7));w=np.diff(np.floor(np.cumsum(f)/S),prepend=0)
    return sum(g*flt(w,[c*.93,c*1.07],'band') for c,g in((390,1),(740,.8),(1240,.4)))*(.3+.7*dal(n,6))*env(n,.08,.2)
def ruzgar(d,lo=260,hi=900,a=.4,r=.6):
    n=len(T(d));x=nz(d);o=yum(dal(n,1.6),.3);return (flt(x,[lo,lo*2],'band')*(1-o)+flt(x,[hi*.6,hi*1.3],'band')*o*.8)*(.35+.65*dal(n,1.3))*env(n,a,r)
def pit(f=620): t=T(.12);return (np.sin(TP*np.cumsum(f*(1+.9*np.minimum(1,t/.05)))/S)*np.exp(-t*36)+flt(nz(.12),[700,3000],'band')*np.exp(-t*170)*.5)*np.minimum(1,t/.002)
def tik(f=1400): t=T(.05);return (np.sin(TP*f*t)*np.exp(-t*120)+flt(nz(.05),[1200,4000],'band')*np.exp(-t*220)*.3)*np.minimum(1,t/.0015)
def tas(f=300,d=.2): # taş taşa değer
    t=T(d);return (sum(g*np.sin(TP*f*r*t+r)*np.exp(-t*k) for r,g,k in((1,1,38),(1.71,.6,50),(2.9,.35,70)))+flt(nz(d),[350,2600],'band')*np.exp(-t*75)*.9)*np.minimum(1,t/.0018)
def tokm(f=250): t=T(.22);return (zar(.22,f,26)+.5*zar(.22,f*2.4,45)+flt(nz(.22),[500,2400],'band')*np.exp(-t*100)*.7)*np.minimum(1,t/.0015)  # tokmak
def gum(d=1.4): t=T(d);return (np.sin(TP*np.cumsum(46+70*np.exp(-t*22))/S)*np.exp(-t*4)+.5*np.sin(TP*np.cumsum(112+60*np.exp(-t*25))/S)*np.exp(-t*8)+flt(nz(d),[120,1100],'band')*np.exp(-t*18)+flt(nz(d),300)*np.exp(-t*5))*np.minimum(1,t/.003)
def can(f=1318,d=1.1): t=T(d);return sum(g*np.sin(TP*f*r*t)*np.exp(-t*k) for r,g,k in((1,1,4),(2.01,.3,7),(2.76,.2,10)))*np.minimum(1,t/.003)*env(len(t),.001,.2)
def alev(): t=T(.42);return flt(nz(.42),[250,1500],'band')*(1-np.exp(-t*45))*np.exp(-t*11)*(.6+.4*dal(len(t),30))  # kandil tutuşur
def vus(d,a=350,b=1900): n=len(T(d));o=np.sin(np.pi*np.linspace(0,1,n));x=nz(d);return (flt(x,[a,a*2],'band')*(1-o)+flt(x,[b*.5,b],'band')*o)*o**1.5
def kagit(d,yog=24):
    n=len(T(d));y=flt(nz(d),[1000,4500],'band')*dal(n,9)**3*.5
    for i in range(int(d*yog)): q=rng.uniform(.012,.05);b=flt(nz(q),[900,5000],'band')*np.exp(-T(q)*70)*rng.random()**1.5*2;k=int(rng.random()*(n-len(b)-1));y[k:k+len(b)]+=b
    return y*env(n,min(.15,d*.2),min(.3,d*.3))
def dokul(d,n,k=2,lo=170,hi=620): # taş/çakıl dökülmesi
    y=np.zeros(len(T(d))+S//2)
    for u in np.sort(rng.random(n)**k): b=tas(np.exp(rng.uniform(np.log(lo),np.log(hi))))*rng.uniform(.3,1)*(1-.6*u);j=int(u*d*S);y[j:j+len(b)]+=b
    return y
def surt(d,a=130,b=520): n=len(T(d));return flt(nz(d)*(.25+.75*(dal(n,42)>.45))*(.5+.5*dal(n,15)),[a,b],'band')*env(n,.06,.1)  # taş sürtünmesi
def yay_(f=160,d=.7): t=T(d);return sum(np.sin(h*TP*np.cumsum(f*(1+.5*np.exp(-t*3)*np.sin(TP*9.5*t)+.3*t))/S)/h**1.3 for h in range(1,6))*np.exp(-t*5)*np.minimum(1,t/.004)
def pof(): t=T(.45);return flt(nz(.45),[150,1100],'band')*np.exp(-t*15)*np.minimum(1,t/.012)+np.sin(TP*np.cumsum(150*np.exp(-t*7)+45)/S)*np.exp(-t*12)*.9*np.minimum(1,t/.006)
def su(d): # şırıltı: yumuşak akış + baloncuklar
    n=len(T(d));y=flt(nz(d),[350,1900],'band')*(.55+.45*dal(n,9))*.45
    for i in range(int(d*45)):
        q=rng.uniform(.03,.09);t=T(q);f=np.exp(rng.uniform(np.log(260),np.log(780)));b=np.sin(TP*np.cumsum(f*(1+t/q*.3))/S)*np.sin(np.pi*t/q)**2*rng.random()**2*.45;k=int(rng.random()*(n-len(b)-1));y[k:k+len(b)]+=b
    return y*env(n,.25,.5)
def gok(d=2.6): # gök gürlemesi
    t=T(d);n=len(t);return (flt(nz(d),[45,120],'band')*1.5+flt(nz(d),[130,700],'band')*(.5+np.exp(-t*4)))*(.25+.75*dal(n,6))*np.exp(-t*1.3)*env(n,.06,.8)
def tak(i): # çelik kazık: tok gövde, kısa yumuşak çınlama
    t=T(.9);r=1+.035*i;return (sum(g*np.sin(TP*f*r*t+f)*np.exp(-t*k) for f,g,k in((205,1,9),(418,.7,10),(687,.55,11),(1120,.32,14),(1730,.14,20)))+flt(nz(.9),[200,2000],'band')*np.exp(-t*60)*1.3+np.sin(TP*np.cumsum(60+60*np.exp(-t*30))/S)*np.exp(-t*12)*1.2)*np.minimum(1,t/.0022)*env(len(t),.001,.2)
def damla(f=900): t=T(.16);return np.sin(TP*np.cumsum(f*(1+.7*np.minimum(1,t/.06)))/S)*np.exp(-t*26)*np.minimum(1,t/.004)
def parla(x,db,k=8): # ışıltı
    for i in range(k): fx(can((1175,1480,1760,2349)[i%4]*(1+(i>3)*.335),.6),x+i*.05,db-i*.5,-.6+1.2*i/k)
e=E
# ip
fx(ruzgar(e['acilis']+1.6),0,-9,.2);fx(ruzgar(2.5,400,1100),.3,-14,-.5);fx(gicir(.7),.2,-9,-.2);fx(gicir(.8,50,95),1.25,-8,.2)
fx(pit(),e['pit'],-2,.1);fx(tik(900),e['pit']+.02,-8);fx(yay_(190,.5),e['pit']+.1,-9);fx(vus(.5),e['acilis']-.3,-9);fx(gum(1.6),e['acilis'],-5)
fx(gicir(.5),SH[3]+.1,-14,.3);fx(pit(520),at(1,'gülme'),-13,-.3);fx(tik(1250),8.75,-13);fx(tik(1250),10.95,-13);fx(vus(.3),e['parla']-.2,-13);parla(e['parla'],-11)
# mağara
fx(alev(),e['fener'],-7,.2)
for i in range(4): fx(tas(210+20*(i%2),.12),e['fener']+.3+i*.34,-14,-.3+.2*i)
for i,x in enumerate((.9,2.6,3.7,5.3)): fx(damla((880,1050,790,960)[i]),SH[5]+x,-14,(-.6,.5,.2,-.4)[i])
fx(pit(560),e['uyan'],-9,-.4);fx(pit(640),e['uyan']+.06,-9,.4);fx(can(1175,.9),e['uyan']+.1,-15)
for i in range(7): fx(alev(),e['kandil']+i*.13,-10,-.6+.2*i);fx(can((587,740,880,988,1175,1319,1480)[i],.9),e['kandil']+i*.13+.06,-18,-.6+.2*i)
for i in range(5): fx(vus(.12),12.7+i*.13,-16,.6-.3*i)  # yarasa kanadı
x=at(3,'güzel')
for i in range(3): t=T(.1);fx(flt(nz(.1),[500,2200],'band')*np.exp(-t*60)*np.minimum(1,t/.002),x+.28+i*.17,-14,.1)
t=T(.5);fx(sum(np.sin(TP*f*t)*np.exp(-t*k)*g for f,k,g in((520,9,1),(1130,14,.4),(1790,20,.15)))*np.minimum(1,t/.003)+flt(nz(.5),[400,1800],'band')*np.exp(-t*70)*.6,e['tencere'],-10,-.3)
fx(pof(),at(3,'yatak')+.03,-10,.3);fx(ruzgar(1.5,300,1000,.12,.5),e['bosluk'],-8);fx(dokul(.9,9,1,300,700),e['bosluk']+.05,-11,.3)
for i in range(4): fx(vus(.17),e['bosluk']+.25+i*.19,-14,.5*(-1)**i)
# duvar örülür, yıkılır
z=LE[4]-1.15 if LE[4]-1.15<e['yikil']-.6 else e['yikil']-.6
for i in range(10): fx(tas(rng.uniform(230,340)),e['orgu']+(z-e['orgu'])*i/9.,-8.5,-.5+.11*i)
y=e['yikil'];fx(surt(.45),y-.42,-9);fx(gum(1.6),y+.08,-3);fx(dokul(1.0,42,1.5),y+.03,-4,.1);fx(flt(nz(1.3),[150,900],'band')*env(len(T(1.3)),.05,1.1),y+.1,-10)
# ustalar
for i in range(5):
    x=(27.4,27.68,27.95,29.02,29.26)[i];fx(tokm(205 if i==2 else 260),x,-7,-.2);i==2 and fx(dokul(.45,14,1,300,800),x+.05,-10,.2)
fx(tokm(330),e['saglam'],-5);parla(e['saglam']+.04,-12,6)
for i in range(4): x=30.72+i*.255;fx(tokm(370),x,-8,.15);fx(dokul(.14,5,1,400,900),x+.03,-13,-.3)
fx(surt(.3),e['otur']-.3,-12);fx(tas(135,.35),e['otur'],-3);fx(gum(.6)*env(len(T(.6)),.001,.3),e['otur'],-9)
a=at(6,'kemerler');n=9
for i in range(n): fx(tas(230*(1+.07*min(i,n-1-i))),a+i*(SH[14]-.15-a)/n,-9.5,-.6+1.2*i/n)
fx(gum(1.0),e['yuk'],-5);fx(tas(120,.35),e['yuk'],-6);fx(vus(.6,250,1200),at(6,'iki'),-11,-.5);fx(vus(.6,250,1200),at(6,'iki')+.08,-11,.5);fx(gum(.7),at(6,'kayaya'),-11)
fx(yay_(150,.5),e['zipla'],-8);fx(gum(.7),e['zipla']+.45,-8)
# merak
fx(kagit(1.3),at(7,'taşları'),-13,-.3);fx(kagit(e['bos']-at(7,'çok')-.1,34),at(7,'çok'),-10,.2);fx(kagit(.3,60),e['bos']-.08,-7)
t=T(.75);fx(harm(185*(1+.12*np.sin(TP*2.3*t)),.75,9,lambda h,f:1/h**.9)*(.4+.6*np.sin(np.pi*t/.75))*env(len(t),.1,.25),e['bos']+.2,-15,.5)
# taşın altında
c,y=e['cek'],e['yassi']
for i in range(3): fx(gum(.4)*env(len(T(.4)),.001,.2),SH[16]+.08+i*(c-SH[16])/3,-10)
fx(surt(y-c+.03,110,450),c,-5);fx(pof(),y,-1);fx(tas(125,.3),y,-7);fx(dokul(.4,7,1,300,700),y+.12,-13,.3)
# su kemeri
a=e['kemer'];n=10
for i in range(n): fx(tas(215+14*i),a+i*(e['su']-.15-a)/n,-10,-.6+1.2*i/n)
fx(su(SH[18]-e['su']+.35),e['su']-.05,-7,.1);fx(vus(.5),e['su']-.2,-12,-.3)
# büyüme
a,w=e['buyu'],e['pencere'];n=18
for i in range(n): fx(tas(rng.uniform(180,330)),a+(w-.1-a)*(i/n)**.8,-10,.6*(-1)**i*(.3+.7*i/n))
fx(vus(1.0,250,1400),a+.3,-15,-.4);fx(vus(1.0,250,1400),a+1.5,-15,.4);parla(w,-11,8)
# dağ kıpırdar
fx(gok(),e['gurle'],-4,-.1);fx(gok(1.8),e['gurle']+1.05,-9,.4)
a,z=SH[20],e['zink'];fx(tas(420,.15),a+.05,-7);fx(dokul(.5,12,1,350,900),a+.1,-11,.3);fx(surt(z-a-.9,140,650)*np.linspace(.4,1,len(T(z-a-.9))),a+.9,-10)
fx(gum(1.2),z,-4.5);fx(tas(150,.4),z,-4);fx(dokul(.7,10,1,350,800),z+.15,-12,-.3)
# kazıklar
a=at(11,'on');d=e['kaz1']-a-.08;t=T(d);fx((harm(95+25*t/d,d,10,lambda h,f:form(f,((300,200,1),(800,300,.4))))*(.7+.3*np.sin(TP*23*t))+flt(nz(d),[300,1300],'band')*.25)*env(len(t),.12,.1),a,-11,.2)
for i in range(1,6): x=e[f'kaz{i}'];fx(tak(i),x,-1.5,(-.3,.25,-.15,.3,0)[i-1]);fx(dokul(.25,5,1,350,800),x+.09,-14,.3*(-1)**i)
t=T(.6);fx(flt(nz(.6),[400,1300],'band')*np.sin(np.pi*t/.6)**1.5,e['kaz5']+.62,-12)
# final
fx(tik(1000),at(12,'dev'),-12);parla(at(12,'kürdanlar'),-13,6);fx(can(1568,.8),at(12,'ben')+.05,-14,.3)
q=e['ipdus'];fx(pit(480),q,-4,.1)
for i,g in enumerate((0,4,8)): t=T(.16);fx((flt(nz(.16),[180,1100],'band')*np.exp(-t*40)+zar(.16,125,35)*.7)*np.minimum(1,t/.004),q+.17+i*.085,-8-g,.15)

# ---- YANKI, DENGE
def ir(d,k,lp): x=rng.standard_normal((2,int(d*S)))*np.exp(-T(d)*k);x=flt(flt(x,lp),250,'high');return x/np.sqrt((x**2).sum(1,keepdims=True))
def rev(X,h,w): return np.stack([X[c]+w*fftconvolve(X[c],h[c])[:U] for c in(0,1)])[:,:N]
M=flt(rev(M,ir(1.5,4.2,4200),.3),40,'high');F=flt(rev(F,ir(.9,7,4000),.12),36,'high')
SES=A[2]!='-'
if SES:
    fs,v=wavfile.read(A[2]);v=v.astype(float)/(32768 if v.dtype==np.int16 else 2**31 if v.dtype==np.int32 else 1);v=v.mean(1) if v.ndim>1 else v
    if fs!=S: v=resample_poly(v,S//np.gcd(S,fs),fs//np.gcd(S,fs))
    v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,75,'high');v+=.12*flt(v,3200,'high')
    r=rms(v,.06);kon=maximum_filter1d((r>r.max()*.07).astype(float),int(.12*S));on=yum(kon,.16);m=kon>.5
    v*=VL/np.sqrt(np.mean(KW(v)[m]**2));c=rms(v,.25);v*=np.minimum(1,np.percentile(c,85)/c)**.4
else: v=np.zeros(N);on=np.zeros(N);m=on>.5
# müzik: bölüm düzeyi eşitlenir, konuşmada kısılır, boşlukta yükselir
br=np.sqrt((rms(KW(M[0]),1.1)**2+rms(KW(M[1]),1.1)**2)/2);ref=np.percentile(br,70)
y=E['yikil'];z=E['zink'];OT=[(0,1),(E['acilis']-.1,1),(E['acilis'],2.5),(SH[3],0),(SH[5]-.2,0),(SH[5]+.3,-2),(SH[7],-1),(SH[8],-.5),(SH[9],1),(y,1),(s1,-1),(SH[12],1),(SH[15],0),(SH[15]+.3,-1.5),(SH[17],-1),(SH[18]-.1,0),(SH[18]+.5,2),(SH[19]-.3,3),(SH[19]+.3,-1),(z,1),(z+.3,-3),(SH[21],0),(E['kaz1'],2),(SH[22],2),(E['ipdus'],2),(E['ipdus']+.4,-1),(D,-2)]
oto=np.interp(np.arange(N)/S,*zip(*OT))  # bölüm bölüm ek düzey (dB)
M*=VL/ref*np.clip((ref/br),.3,4)**.7*10**((-21.5*on-7.5*(1-on)+oto)/20);F*=10**(-4.5*on/20)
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
yaz(A[3],Y);yaz(A[3].removesuffix('.wav')+'_fon.wav',fon*gn)
# ---- ÖLÇÜM
if not SES: print(f'yalnız fon | süre {N/S} sn | LUFS {lufs(Y):.2f} | tepe {tepe(Y):.2f} dB');sys.exit()
db=lambda x:20*np.log10(x);a=db(rms(KW(v),.4)/rms(KW(fon.mean(0)),.4))
print(f'süre {N/S} sn | LUFS {lufs(Y):.2f} | gerçek tepe {tepe(Y):.2f} dB | ses-fon farkı medyan {np.median(a[m]):.1f} p5 {np.percentile(a[m],5):.1f} dB')
print('satır satır fark:',' '.join(f"{np.median(a[int(l['s']*S):int(l['e']*S)][m[int(l['s']*S):int(l['e']*S)]]):.0f}" for l in TJ['L']))
rm,rf=rms(KW(M.mean(0)),.1),rms(KW(F.mean(0)),.1);q=np.diff(np.pad(m.astype(int),1),1);i0=np.r_[0,np.where(q==-1)[0]];i1=np.r_[np.where(q==1)[0],N]
print('boşluklar (müzik/efekt, konuşma ort. göre dB):',' '.join(f'{x/S:.1f}-{y/S:.1f}:{db(rm[x:y].mean()/VL):.0f}/{db(rf[x:y].max()/VL):.0f}' for x,y in zip(i0,i1) if y-x>.3*S))
print('işlem süresi',round(time.time()-t0,1),'sn')
