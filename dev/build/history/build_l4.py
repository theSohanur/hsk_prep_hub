import json,warnings,sys
warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/claude/hsk/build')
import seg
from seg import tokenize
D='/home/claude/hsk/data/'
d=json.load(open(D+'data.json'))
for w in d['words']:
    if '…' in w['z'] or w.get('k'): continue
    seg.V.setdefault(w['z'],w['p'])
seg.V.update({'评价':'píng jià','不妨':'bù fáng','汉语角':'hàn yǔ jiǎo','辅导班':'fǔ dǎo bān','适当':'shì dàng','屏幕':'píng mù','发票':'fā piào','报到':'bào dào','尽力':'jìn lì','遵守':'zūn shǒu','有意义':'yǒu yì yì','意义':'yì yì','博物馆':'bó wù guǎn','安装':'ān zhuāng','机器':'jī qì','到达':'dào dá','办卡':'bàn kǎ','有时候':'yǒu shí hou'})
e=json.load(open('/tmp/dl/hsk30/package/data/words-2025.json'))['entries']
def tri(s):
    z,en,b=[x.strip() for x in s.split('|')];t=tokenize(z)
    for i,x in enumerate(t):
        if x['z']=='得' and i>0 and t[i-1]['z'] in('我','您','你') and i+1<len(t) and t[i+1]['z'] in('跟','把','去'): x['p']='děi'
    return {'z':z,'e':en,'b':b.replace('。','।'),'t':t}
def lvl(toks):
    m=0
    for t in toks:
        if not t.get('p'): continue
        L=e.get(t['z'])
        if L is None:
            Ls=[e.get(c) for c in t['z'] if e.get(c)];L=max(Ls) if Ls else None
        if L: m=max(m,min(L,4))
    return max(m,1)
sec=None;blocks={'SENT':[],'DLG':[],'PAS':[],'GRAM':[]};cur=None
for line in open(D+'l4content.txt',encoding='utf8'):
    line=line.rstrip('\n')
    if line.startswith('## ') and line[3:] in blocks: sec=line[3:];continue
    if not line.strip(): continue
    blocks[sec].append(line)
# remove previously added L4 content
d['sent']=[s for s in d['sent'] if s['l']!=4];d['dlg']=[x for x in d['dlg'] if x['l']!=4];d['pas']=[x for x in d['pas'] if x['l']!=4];d['gram']=[g for g in d['gram'] if g['l']!=4]
for ln in blocks['SENT']:
    l,z,en,b=ln.split('|');it=tri(z+'|'+en+'|'+b);it['l']=4;it['n']=max(4,lvl(it['t'])) if False else lvl(it['t']);d['sent'].append(it)
def parse_qblocks(lines):
    out=[];cur=None
    for ln in lines:
        if ln.startswith('#'): cur={'lines':[]};out.append(cur)
        else: cur['lines'].append(ln)
    return out
for b in parse_qblocks(blocks['DLG']):
    x={'l':4,'a':[],'opts':[]}
    for ln in b['lines']:
        k,v=ln.split(':',1)
        if k in('A','B'): x['a'].append(dict(tri(v),s=k))
        elif k=='Q': x['q']=tri(v)
        else: x['opts'].append(dict(tri(v),ok=k=='+'))
    x['n']=lvl([t for a in x['a']+[x['q']] for t in a['t']]);d['dlg'].append(x)
for b in parse_qblocks(blocks['PAS']):
    p={'l':4,'qs':[]}
    for ln in b['lines']:
        k,v=ln.split(':',1)
        if k=='T': p['t']=tri(v)
        elif k=='Q': p['qs'].append({'q':tri(v),'opts':[]})
        else: p['qs'][-1]['opts'].append(dict(tri(v),ok=k=='+'))
    p['n']=lvl(p['t']['t']);d['pas'].append(p)
cur=None
for ln in blocks['GRAM']:
    if ln.startswith('## '):
        l,t,pat=ln[3:].split('|');cur={'l':int(l),'title':t,'pat':pat,'ex':[]};d['gram'].append(cur)
    elif ln.startswith('bn:'): cur['bn']=ln[3:].strip()
    elif ln.startswith('en:'): cur['en']=ln[3:].strip()
    elif ln.startswith('ex:'): cur['ex'].append(tri(ln[3:]))
json.dump(d,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
for k,v in d.items():
    with open(f'/home/claude/hsk/site/{k}.json','w') as f: f.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in v)+'\n]\n')
import collections
print({k:len(v) for k,v in d.items()})
print('sent n',collections.Counter(s['n'] for s in d['sent'] if s['l']==4),'dlg n',[x['n'] for x in d['dlg'] if x['l']==4],'pas n',[x['n'] for x in d['pas'] if x['l']==4])
show=lambda x:''.join(t['z']+('['+t['p'].replace(' ','')+']' if t['p'] else '') for t in x['t'])
for s in d['sent']:
    if s['l']==4: print(show(s))
for x in d['dlg']:
    if x['l']==4:
        for a in x['a']+[x['q']]: print(show(a))
for x in d['pas']:
    if x['l']==4: print(show(x['t']))
for g in d['gram']:
    if g['l']==4:
        for a in g['ex']: print(show(a))
