import json,sqlite3,unicodedata,re,collections
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # = the dev/ folder
DL=os.environ.get('HSK_DL',os.path.join(ROOT,'dl'))
W=json.load(open(ROOT+'/data/data.json'))['words']
ced=json.load(open(DL+'/cj/package/cedict.json'))
C=collections.defaultdict(list)
for e in ced: C[e['simplified']].append(e)
db=sqlite3.connect(DL+'/nh/package/db/hsk-words.sqlite')
NH={}
for lv,s,p,d in db.execute('select level,simplified,pronunciation,definitions from Words'): NH.setdefault(s,(lv,p,d))
voc=json.load(open(DL+'/hsk3.1-syllabus/package/vocabulary.json'))
S21={}
for x in voc:
    for t in (x if isinstance(x[0],list) else [x]): S21.setdefault(t[2],set()).add(t[3])
e25=json.load(open(DL+'/hsk30/package/data/words-2025.json'))['entries']
MARKS={'̄':1,'́':2,'̌':3,'̀':4}
def tm2num(p):
    out=[]
    for syl in p.replace('…',' ').split():
        d=unicodedata.normalize('NFD',syl.lower()).replace('u\u0308','v');t=5;base=''
        for ch in d:
            if ch in MARKS: t=MARKS[ch]
            elif unicodedata.category(ch)!='Mn': base+=ch
        base=base.replace('ü','v')
        out.append(base+str(t))
    return out
def normnum(p):
    return [s.lower().replace('u:','v').replace('ü','v') for s in p.split() if re.search('[a-z]',s.lower())]
def expand_er(sy):
    # 'dianr3' -> ['dian3','r5']
    r=[]
    for s in sy:
        m=re.match(r'^([a-z]+?)r([1-5])$',s)
        if m and s not in('er2','er3','er4','er5','er1') : r+= [m.group(1)+m.group(2),'r5']
        else: r.append(s)
    return r
def loose(a): return [re.sub(r'[1-5]$','',x) for x in a]
def eq_strict(a,b): return a==b
def eq_tone_loose(a,b):
    if len(a)!=len(b): return False
    for x,y in zip(a,b):
        if x[:-1]!=y[:-1]: return False
        if x[-1]!=y[-1] and '5' not in (x[-1],y[-1]): return False
    return True
rep={'lvl2':[],'lvl3':[],'py':[],'py_soft':[],'nocedict':[],'mean':[]}
STOP=set('to a an the of be one s sb sth in on for and or with as at by (of) etc'.split())
def words(s): return set(w for w in re.findall(r"[a-z]+",s.lower()) if w not in STOP and len(w)>2)
for w in W:
    z=w['z'].replace('……','').replace('…','')
    if '…' in w['z']: continue
    mine=expand_er(tm2num(w['p']))
    # levels
    if w.get('l') and not w.get('k'):
        nh=NH.get(z)
        if not nh: rep['lvl2'].append((z,w['l'],'not in source'))
        elif nh[0]!=w['l']: rep['lvl2'].append((z,w['l'],nh[0]))
    if w.get('n'):
        if e25.get(z)!=w['n']: rep['lvl3'].append((z,w['n'],e25.get(z)))
    # pinyin candidates
    cands=[expand_er(normnum(e['pinyin'])) for e in C.get(z,[])]
    if z in NH: cands.append(expand_er(normnum(NH[z][1])))
    for p in S21.get(z,[]): cands.append(expand_er(tm2num(' '.join(re.findall(r"[^\s']+",p)) if ' ' in p else p)))
    if not C.get(z): rep['nocedict'].append(z)
    strict=any(eq_strict(mine,c) for c in cands)
    soft=any(eq_tone_loose(mine,c) for c in cands)
    if not soft: rep['py'].append((z,w['p'],[' '.join(c) for c in cands][:3]))
    elif not strict: rep['py_soft'].append((z,w['p']))
    # meaning overlap
    defs=' '.join(' '.join(e['english']) for e in C.get(z,[]))+' '+(NH.get(z,('', '', ''))[2] or '')
    mw=words(w['e']); dw=words(defs)
    if mw and not (mw & dw): rep['mean'].append((z,w['p'],w['e'],defs[:140]))
for k,v in rep.items(): print(k,len(v))
json.dump(rep,open(ROOT+'/verify/report.json','w'),ensure_ascii=False,indent=0)
