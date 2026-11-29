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
WP={}
for w in d['words']:
    if '…' in w['z'] or w.get('k'): continue
    seg.V.setdefault(w['z'],w['p']);WP.setdefault(w['z'],w['p'])
exec(open(ROOT+'/build/ex_extra.py').read()) if __import__('os').path.exists(ROOT+'/build/ex_extra.py') else None
FIX=globals().get('FIX',{})
ex={}
files=sorted(glob.glob(D+'ex[45]*.txt'))
problems=[]
for f in files:
    for n,line in enumerate(open(f,encoding='utf8'),1):
        line=line.strip()
        if not line: continue
        k,z,en,b=[x.strip() for x in line.split('|')]
        if k not in z: problems.append((f[-8:],n,k,'word not in sentence'))
        t=tokenize(z)
        # per-sentence pinyin fixes: FIX[(sentence_substring)] = {token:pinyin}
        for sub,mp in FIX.items():
            if sub in z:
                for x in t:
                    if x['z'] in mp: x['p']=mp[x['z']]
        for i,x in enumerate(t):
            if x['z']=='得' and i+1<len(t) and i>0 and t[i-1]['z'] in('我','您','你','他','她','我们','当然','就') and t[i+1]['z'] in('跟','把','去','好好','先','早','马上','赶紧','多'): x['p']='děi'
        for i,x in enumerate(t):
            nx=t[i+1]['z'] if i+1<len(t) else ''; pv=t[i-1]['z'] if i>0 else ''
            if x['z']=='得' and nx=='了': x['p']='dé'
            if x['z']=='长' and (nx in('得','大') or pv in('班','校','家','院','部')): x['p']='zhǎng'
            if x['z']=='地' and nx in('上','里','下'): x['p']='dì'
            if x['z']=='只' and (pv in('这','那','几','哪','每','一','两','三','四','五','六','七','八','九','十','半') or re.match('^[一二三四五六七八九十两几]+$',pv or 'x')): x['p']='zhī'
        ex[k]={'z':z,'e':en,'b':b.replace('。','।'),'t':t}
need=set()
for L in (4,5):
    try: need|={a for a,_ in json.load(open(D+f'need{L}.json'))}
    except: pass
json.dump(ex,open(D+'ex.json','w'),ensure_ascii=False,separators=(',',':'))
with open(ROOT+'/site/ex.json','w') as fo: fo.write('{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in ex.items())+'\n}\n')
print('examples',len(ex),'problems',problems[:20])
POLY2=set('系尽结便和薄片弹提仔散转角盛参称藏削露吐扇塞似恶臭劲卡斗冲供横济降将禁圈强曲舍宿挑吓鲜晕载扎胖折中钻作模给奇校待划露泊倒只')
POLY=set('了得地长重行还都只便着觉发好为少种数调教假背倒空干量处传相差当乐朝曾冲应便血落省兴难看要分正'.replace(' ',''))
if '-w' in sys.argv: POLY=POLY2
if '-v' in sys.argv or '-w' in sys.argv:
    for k,v in ex.items():
        s=' '.join(x['z']+'['+x['p'].replace(' ','')+']' if x['p'] and (len(x['z'])==1 and x['z'] in POLY) else x['z'] for x in v['t'])
        if any(len(x['z'])==1 and x['z'] in POLY for x in v['t']): print(k,'::',s)
