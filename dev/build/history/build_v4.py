import json,re,collections
D='/home/claude/hsk/data/'
d=json.load(open(D+'data.json'))
new=json.load(open(D+'new4.json'));N={w['z']:w for w in new}
e=json.load(open('/tmp/dl/hsk30/package/data/words-2025.json'))['entries']
o4=set(json.load(open('/tmp/dl/hsk2/package/HSK2.0_words_level4.json')))
gl={}
for f in ('n4a','n4b','n4c'):
    for line in open(D+f+'.txt',encoding='utf8'):
        line=line.strip()
        if not line: continue
        z,en,bn=line.split('|');assert z not in gl,('dup',z);gl[z]=(en,bn)
miss=set(N)-set(gl);extra=set(gl)-set(N)
print('missing gloss',miss,'extra',extra)
OV={'弹':'tán','血':'xuè','重':'zhòng','弹钢琴':'tán gāng qín','数':'shù'}
def clean(p):
    p=p.lower().replace('-',' ')
    p=re.sub(r'\s+r\b','r',p)
    return re.sub(r'\s+',' ',p).strip()
words=[w for w in d['words'] if w.get('src')!='v4']
have={w['z'] for w in words if not w.get('k')}
for w in words:
    if w.get('k'): continue
    if e.get(w['z'])==4 and not w.get('n'): w['n']=4
    if w['z'] in o4 and not w.get('l'): w['l']=4
for z,w in N.items():
    en,bn=gl[z]
    words.append({'z':z,'p':OV.get(z,clean(w['p'])),'e':en,'b':bn,'l':w['l'],'n':w['n'],'src':'v4'})
d['words']=words
print('2.0',sorted(collections.Counter(w['l'] for w in words if w['l']).items()),'3.0',sorted(collections.Counter(w['n'] for w in words if w['n']).items()),'total',len(words))
json.dump(d,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
