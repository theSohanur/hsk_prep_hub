import json
D='/home/claude/hsk/data/'
e=json.load(open('/tmp/dl/hsk30/package/data/words-2025.json'))['entries']
d=json.load(open(D+'data.json'))
new3={w:(l,p) for l,w,p in json.load(open(D+'new3.json'))}
OV={'汉字':'hàn zì','小朋友':'xiǎo péng you','好玩儿':'hǎo wánr','有点儿':'yǒu diǎnr','面条儿':'miàn tiáor','女孩儿':'nǚ háir','小孩儿':'xiǎo háir','男孩儿':'nán háir','一块儿':'yí kuàir','红绿灯':'hóng lǜ dēng','聊天儿':'liáo tiānr','不见':'bú jiàn','不用':'bú yòng','不但':'bú dàn','不要':'bú yào','不错':'bú cuò'}
words=[w for w in d['words'] if 'n' not in w or w.get('src')!='v3']
for w in words:
    w.setdefault('l',None)
    w['n']=None if w.get('k') else (e.get(w['z']) if e.get(w['z'],9)<=3 else None)
for f in ('n1','n2','n3'):
    for line in open(D+f+'.txt',encoding='utf8'):
        line=line.strip()
        if not line: continue
        z,en,bn=line.split('|')
        l,p=new3[z]
        words.append({'z':z,'p':OV.get(z,p),'e':en,'b':bn,'l':None,'n':l,'src':'v3'})
miss=set(new3)-{w['z'] for w in words}; assert not miss,miss
d['words']=words
import collections
print('2.0',collections.Counter(w['l'] for w in words if w['l']),'3.0',collections.Counter(w['n'] for w in words if w['n']))
def lvl(toks):
    m=0
    for t in toks:
        if not t.get('p'): continue
        L=e.get(t['z'])
        if L is None:
            # char fallback
            Ls=[e.get(c) for c in t['z'] if e.get(c)]
            L=max(Ls) if Ls else None
        if L: m=max(m,min(L,3))
    return max(m,1)
for s in d['sent']: s['n']=lvl(s['t'])
for x in d['dlg']: x['n']=lvl([t for a in x['a']+[x['q']] for t in a['t']])
for x in d['pas']: x['n']=lvl(x['t']['t'])
print('sent 3.0',collections.Counter(s['n'] for s in d['sent']),'dlg',collections.Counter(s['n'] for s in d['dlg']),'pas',collections.Counter(s['n'] for s in d['pas']))
json.dump(d,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
for k,v in d.items():
    with open(f'/home/claude/hsk/site/{k}.json','w') as f:
        f.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in v)+'\n]\n')
