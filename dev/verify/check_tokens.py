import json,re,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # = the dev/ folder
DL=os.environ.get('HSK_DL',os.path.join(ROOT,'dl'))
sys.path.insert(0,ROOT+'/verify')
exec(open(ROOT+'/verify/check.py').read().split("rep={")[0])
d=json.load(open(ROOT+'/data/data.json'))
items=[]
for s in d['sent']: items.append(s)
for x in d['dlg']: items+=x['a']+[x['q']]+x['opts']
for x in d['pas']: items.append(x['t']); [items.extend([q['q']]+q['opts']) for q in x['qs']]
for g in d['gram']: items+=g['ex']
for c in d['surv']: items+=c['items']
def sandhi_ok(a,b):
    if len(a)!=len(b): return False
    for x,y in zip(a,b):
        if x[:-1]!=y[:-1]: return False
        if x[-1]==y[-1] or '5' in (x[-1],y[-1]): continue
        if x[:-1] in ('yi','bu'): continue
        return False
    return True
bad={}
for it in items:
    for t in it['t']:
        if not t['p']: continue
        z=t['z'];mine=expand_er(tm2num(t['p']))
        cands=[expand_er(normnum(e['pinyin'])) for e in C.get(z,[])]
        if not cands:
            # per-char check
            cands=[]
            chars=[c for c in z]
            if len(chars)==len(mine):
                ok=all(any(sandhi_ok([mine[i]],[expand_er(normnum(e['pinyin']))[0]]) for e in C.get(chars[i],[]) if len(normnum(e['pinyin']))==1) for i in range(len(chars)))
                if not ok: bad[z]=(t['p'],'charcheck')
            continue
        if not any(sandhi_ok(mine,c) for c in cands): bad[z]=(t['p'],[' '.join(c) for c in cands][:3])
for k,v in bad.items(): print(k,v)
print('tokens flagged',len(bad))
