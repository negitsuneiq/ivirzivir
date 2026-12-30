import json,difflib,re,sys,os
L=[l.strip() for l in open('metin.txt') if l.strip()]; M=json.load(open('ses/meta.json')) if os.path.exists('ses/meta.json') and 'fake' not in sys.argv else {}
cl=json.load(open('ses/clip.json')) if os.path.exists('ses/clip.json') and 'fake' not in sys.argv else {}
n=lambda s:re.sub(r'[^a-zçğıöşü0-9]','',s.replace('İ','i').replace('I','ı').lower()); out=[];t=.25 if 'fake' in sys.argv else 0
for i,l in enumerate(L):
    W=l.split()
    if str(i) in cl:
        c=cl[str(i)]; ww=[w for w in M[str(i)]['words']]; a=''.join(n(w) for w in W); b='';tm=[]
        for w,s,e in ww:
            k=n(w); b+=k; tm+=[s+(e-s)*j/max(1,len(k)) for j in range(len(k))]
        sm=difflib.SequenceMatcher(None,a,b,autojunk=False); mp={}
        for x,y,z in sm.get_matching_blocks():
            for q in range(z): mp[x+q]=tm[y+q]
        p=0; st=[]
        for w in W:
            k=len(n(w)); v=next((mp[j]-(j-p)*.05 for j in range(p,p+k) if j in mp),None); st.append(v); p+=k
        for j,v in enumerate(st):
            if v is None: st[j]=(st[j-1]+.3) if j else c['a']
        f=lambda v:c['t']+max(0,(v-c['a']))/c['tempo']; s=[f(v) for v in st]; s[0]=c['t']; end=c['t']+c['len']
        for j in range(1,len(s)): s[j]=max(s[j],s[j-1]+.06)
        out.append(dict(s=c['t'],e=end,w=[[w,round(s[j],3),round(s[j+1] if j+1<len(s) else end,3)] for j,w in enumerate(W)])); T=end
    else:
        c=len(l)/15.5; tot=sum(len(w)+1 for w in W); x=t; ws=[]
        for w in W: d=c*(len(w)+1)/tot; ws.append([w,round(x,3),round(x+d,3)]); x+=d
        out.append(dict(s=t,e=t+c,w=ws)); T=t+c; t+=c+.15
json.dump(dict(L=out,dur=round(T+1.3,2)),open('timing.json','w'),ensure_ascii=False); print('dur',T+.7,[round(o['s'],1) for o in out])
