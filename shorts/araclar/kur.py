import sys
s=open('kar/main.js').read()
bas=s[s.index("const q=new URLSearchParams"):s.index("const _={};")]
bas=bas.replace(".map(l=>({...l,w:l.w.map(w=>[w[0].replace('Heyhe','Häyhä'),w[1],w[2]])}))","")
yard=s[s.index("const at=(i,w"):s.index("// 0 kanca")]
yard=yard.replace("const or=(t0,f,hud)=>add(t0,()=>OR().s,f,hud);","")
son=s[s.index("function okcu("):]
import re
son=son.replace("const x=(t-c.t0)/XF;","const x=c.sert?9:(t-c.t0)/XF;");assert "c.sert" in son
son=re.sub(r"const EV=\{.*?\};\n","",son)
for d in('baraj','yz'):
    k=open(d+'/kurgu.js').read(); im,go=k.split('//---\n')
    open(d+'/main.js','w').write("// kurgu.js + ortak çatı (kur.py üretir; kurguyu kurgu.js'te değiştir)\nimport {begen} from './begen.js';import {THREE,clamp,lerp,ss,eo,V} from './lib.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';"+im+bas+"const _={};const get=(k,f)=>_[k]||(_[k]=f(env));\n"+yard+go+son)
