# ses/voice.wav -> agiz.js : Kürdan'ın ağız açıklığı (0..1), 30 kare/sn
import numpy as np,json
from scipy.io import wavfile
s,x=wavfile.read('ses/voice.wav');x=x/32768;n=s//30;r=np.array([np.sqrt((x[i*n:(i+1)*n]**2).mean()) for i in range(len(x)//n)]);r=np.clip((r/np.percentile(r[r>.01],90)-.06),0,1)**.7;r=np.convolve(np.pad(r,1),[.2,.6,.2],'valid')
open('agiz.js','w').write('// üretildi: agizver.py\nconst A='+json.dumps([round(float(v),2) for v in r])+';\nexport const agizAc=t=>{const q=Math.max(0,t*30-.5),i=Math.floor(q),f=q-i;return (A[i]||0)*(1-f)+(A[i+1]||0)*f};\n')
