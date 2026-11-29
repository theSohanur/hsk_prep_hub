import json,re,collections
D='/home/claude/hsk/data/'
d=json.load(open(D+'data.json'))
new=json.load(open(D+'new5.json'));N={w['z']:w for w in new}
e=json.load(open('/tmp/dl/hsk30/package/data/words-2025.json'))['entries']
o5=set(json.load(open('/tmp/dl/hsk2/package/HSK2.0_words_level5.json')))
gl={}
for f in ('n5a','n5b','n5c','n5d','n5e','n5f'):
    for line in open(D+f+'.txt',encoding='utf8'):
        line=line.strip()
        if not line: continue
        z,en,bn=line.split('|');assert z not in gl,('dup',z);gl[z]=(en,bn)
miss=set(N)-set(gl);extra=set(gl)-set(N)
print('missing gloss',miss,'extra',extra)
OV={'扇':'shàn','系领带':'jì lǐng dài','不见得':'bú jiàn de','调':'diào','结实':'jiē shi','弹':'tán','血':'xuè','重':'zhòng','弹钢琴':'tán gāng qín','数':'shù'}
def clean(p):
    p=p.lower().replace('-',' ')
    p=re.sub(r'\s+r\b','r',p)
    return re.sub(r'\s+',' ',p).strip()
words=[w for w in d['words'] if w.get('src')!='v5']
have={w['z'] for w in words if not w.get('k')}
for w in words:
    if w.get('k'): continue
    if e.get(w['z'])==5 and not w.get('n'): w['n']=5
    if w['z'] in o5 and not w.get('l'): w['l']=5
for z,w in N.items():
    en,bn=gl[z]
    words.append({'z':z,'p':OV.get(z,clean(w['p'])),'e':en,'b':bn,'l':w['l'],'n':w['n'],'src':'v5'})
d['words']=words
print('2.0',sorted(collections.Counter(w['l'] for w in words if w['l']).items()),'3.0',sorted(collections.Counter(w['n'] for w in words if w['n']).items()),'total',len(words))
json.dump(d,open(D+'data.json','w'),ensure_ascii=False,separators=(',',':'))
