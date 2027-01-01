# ses/ham.mp3 + ses/july.mp3 (doğru okunan 'July') -> ses/el.mp3 : cümle aralarına komik "es" ekler (en sessiz noktadan keser)
import numpy as np,subprocess
S=48000;x=np.frombuffer(subprocess.run('ffmpeg -v error -i ses/ham.mp3 -ar 48000 -ac 1 -f f32le -'.split(),capture_output=True,check=True).stdout,np.float32)
E=[(1.78,.3),(5.26,.8),(9.36,.45),(11.22,.9),(13.86,.45),(17.52,.9),(18.62,.4),(25.2,.9),(30.8,.75),(32.76,.25),(34.92,.65),(37.66,.9),(44.43,.5),(49.68,.95),(51.6,.55)]
k=int(.02*S);r=np.sqrt(np.convolve(x**2,np.ones(k)/k,'same'));o=[];a=0
Y=np.frombuffer(subprocess.run('ffmpeg -v error -ss 2.1 -t 0.98 -i ses/july.mp3 -ar 48000 -ac 1 -f f32le -'.split(),capture_output=True,check=True).stdout,np.float32).copy()
i0=int(47.5*S)+int(np.argmin(r[int(47.5*S):int(47.72*S)]));i1=int(48.2*S)+int(np.argmin(r[int(48.2*S):int(48.4*S)]));eski=x[i0:i1];gs=lambda v:np.sqrt(np.mean(v[np.abs(v)>.02]**2));Y*=gs(eski)/gs(Y);f=int(.015*S);Y[:f]*=np.linspace(0,1,f);Y[-f:]*=np.linspace(1,0,f);Y=np.concatenate([np.zeros(int(.08*S),np.float32),Y,np.zeros(max(0,int(1.94*S)-int(.08*S)-len(Y)-(i0-int(46.94*S))),np.float32)]);print('July yaması',i0/S,i1/S,len(Y)/S)
for t,d in E:
    i,j=int((t-.14)*S),int((t+.14)*S);c=i+int(np.argmin(r[i:j]));print(t,round(c/S,3),'dB',round(20*np.log10(r[c]+1e-9)));p=(np.concatenate([x[a:i0],Y,x[i1:c]]) if a<i0<c else x[a:c]).copy();f=int(.012*S);p[-f:]*=np.linspace(1,0,f);p[:f]*=np.linspace(0,1,f);o+=[p,np.zeros(int(d*S),np.float32)];a=c
o.append(x[a:]);y=np.concatenate(o);print(len(y)/S)
subprocess.run('ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i - -b:a 192k ses/el.mp3'.split(),input=y.tobytes(),check=True)
