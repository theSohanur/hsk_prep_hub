import json,re,warnings
warnings.filterwarnings('ignore')
from seg import *
def tri(s):
    z,e,b=[x.strip() for x in s.split('|')]
    b=b.replace('。','।')
    return {'z':z,'e':e,'b':b,'t':tokenize(z)}
data={'words':words,'sent':json.load(open(D+'sent.json'))}
# re-tokenize sentences with latest rules
for s in data['sent']: s['t']=tokenize(s['z'])
def blocks(fn):
    cur=None;out=[]
    for line in open(D+fn,encoding='utf8'):
        line=line.rstrip('\n')
        if line.startswith('#'):
            cur={'l':int(line[1:]),'lines':[]};out.append(cur)
        elif line.strip(): cur['lines'].append(line)
    return out
dl=[]
for b in blocks('dialogues.txt'):
    d={'l':b['l'],'a':[],'opts':[]}
    for ln in b['lines']:
        k,v=ln.split(':',1)
        if k in('A','B'): d['a'].append(dict(tri(v),s=k))
        elif k=='Q': d['q']=tri(v)
        else: d['opts'].append(dict(tri(v),ok=k=='+'))
    dl.append(d)
data['dlg']=dl
ps=[]
for b in blocks('passages.txt'):
    p={'l':b['l'],'qs':[]}
    for ln in b['lines']:
        k,v=ln.split(':',1)
        if k=='T': p['t']=tri(v)
        elif k=='Q': p['qs'].append({'q':tri(v),'opts':[]})
        else: p['qs'][-1]['opts'].append(dict(tri(v),ok=k=='+'))
    ps.append(p)
data['pas']=ps
gr=[];cur=None
for line in open(D+'grammar.txt',encoding='utf8'):
    line=line.strip()
    if not line: continue
    if line.startswith('## '):
        l,t,pat=line[3:].split('|'); cur={'l':int(l),'title':t,'pat':pat,'ex':[]}; gr.append(cur)
    elif line.startswith('bn:'): cur['bn']=line[3:].strip()
    elif line.startswith('en:'): cur['en']=line[3:].strip()
    elif line.startswith('ex:'): cur['ex'].append(tri(line[3:]))
data['gram']=gr
sv=[];cur=None
for line in open(D+'survival.txt',encoding='utf8'):
    line=line.strip()
    if not line: continue
    if line.startswith('## '):
        z,b=line[3:].split('|'); cur={'z':z,'b':b,'items':[]}; sv.append(cur)
    else: cur['items'].append(tri(line))
data['surv']=sv
json.dump(data,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in data.items()})
# review: print all non-sentence texts compact
def show(x): return ''.join(t['z']+('['+t['p'].replace(' ','')+']' if t['p'] else '') for t in x['t'])
import sys
if len(sys.argv)>1:
    for d in dl:
        for a in d['a']+[d['q']]+d['opts']: print(show(a))
    for p in ps:
        print(show(p['t']))
        for q in p['qs']:
            for a in [q['q']]+q['opts']: print(show(a))
    for g in gr:
        for a in g['ex']: print(show(a))
    for c in sv:
        for a in c['items']: print(show(a))
