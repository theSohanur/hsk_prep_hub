import json,warnings,sys,glob,re
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # = the dev/ folder
REPO=os.path.dirname(ROOT)  # = repo root (published files)
DL=os.environ.get('HSK_DL',os.path.join(ROOT,'dl'))  # downloaded source packages (only some scripts need them)
warnings.filterwarnings('ignore')
sys.path.insert(0,ROOT+'/build')
import seg
from seg import tokenize
D=ROOT+'/data/'
d=json.load(open(D+'data.json'))
for w in d['words']:
    if '…' in w['z'] or w.get('k'): continue
    seg.V.setdefault(w['z'],w['p'])
exec(open(ROOT+'/build/ex_extra.py').read())
exec(open(ROOT+'/build/sv_extra.py').read()) if __import__('os').path.exists(ROOT+'/build/sv_extra.py') else None
FIX2=globals().get('FIX2',{})
cats=[];cur=None;bad=[]
for f in sorted(glob.glob(D+'sv/sv*.txt')):
    for n,line in enumerate(open(f,encoding='utf8'),1):
        line=line.strip()
        if not line: continue
        if line.startswith('## '):
            z,b,i=line[3:].split('|');cur={'z':z,'b':b,'id':i,'items':[]};cats.append(cur);continue
        tier,z,en,b=[x.strip() for x in line.split('|')]
        t=tokenize(z)
        for sub,mp in {**FIX,**FIX2}.items():
            if sub in z:
                for x in t:
                    if x['z'] in mp: x['p']=mp[x['z']]
        for i,x in enumerate(t):
            nx=t[i+1]['z'] if i+1<len(t) else ''; pv=t[i-1]['z'] if i>0 else ''
            if x['z']=='得' and nx=='了': x['p']='dé'
            if x['z']=='长' and (nx in('得','大') or pv in('班','校','家','院','部')): x['p']='zhǎng'
            if x['z']=='地' and nx in('上','里','下'): x['p']='dì'
            if x['z']=='只' and (pv in('这','那','几','哪','每','一','两','三','四','五','六','七','八','九','十','半') or re.match('^[一二三四五六七八九十两几]+$',pv or 'x')): x['p']='zhī'
        cur['items'].append({'z':z,'e':en,'b':b.replace('。','।') if b.endswith('。') else b,'t':t,'l':int(tier)})
tot=sum(len(c['items']) for c in cats)
from collections import Counter
print('cats',len(cats),'items',tot,Counter(i['l'] for c in cats for i in c['items']))
for c in cats: print(c['id'],len(c['items']),Counter(i['l'] for i in c['items']))
d['surv']=cats
json.dump(d,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
with open(ROOT+'/site/surv.json','w') as f: f.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in cats)+'\n]\n')
