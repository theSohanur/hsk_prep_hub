import json,re,jieba,logging
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # = the dev/ folder
REPO=os.path.dirname(ROOT)  # = repo root (published files)
DL=os.environ.get('HSK_DL',os.path.join(ROOT,'dl'))  # downloaded source packages (only some scripts need them)
jieba.setLogLevel(logging.ERROR)
from pypinyin import pinyin, Style
D=ROOT+'/data/'
words=json.load(open(D+'words.json'))
V={w['z']:w['p'] for w in words if '…' not in w['z']}
EXTRA={'这儿':'zhèr','那儿':'nàr','下面':'xià mian','上面':'shàng mian','一个':'yí ge','有点儿':'yǒu diǎnr','天气预报':'tiān qì yù bào','好像':'hǎo xiàng','考上':'kǎo shàng','快要':'kuài yào','手机号':'shǒu jī hào','晴天':'qíng tiān','明年':'míng nián','汉字':'hàn zì','借走':'jiè zǒu','成功':'chéng gōng','回来':'huí lai','听懂':'tīng dǒng','找到':'zhǎo dào','吃完':'chī wán','做完':'zuò wán','写完':'xiě wán','越来越':'yuè lái yuè','不能':'bù néng','去不去':'qù bu qù','忙不忙':'máng bu máng','有没有':'yǒu méi yǒu','这里':'zhè lǐ','那里':'nà lǐ','头疼':'tóu téng','吃饭':'chī fàn','爬楼':'pá lóu','小王':'xiǎo wáng','王明':'wáng míng','李':'lǐ','王':'wáng','我们班':None,'外面':'wài mian','每天':'měi tiān','以后':'yǐ hòu','才能':'cái néng','就要':'jiù yào'}
for w in words:
    if '…' in w['z']:
        for zz,pp in zip([x for x in w['z'].split('……') if x],[x.strip() for x in w['p'].split('…') if x.strip()]): V[zz]=pp
V['才']='cái'
for k,v in EXTRA.items():
    if v: V[k]=v

EXTRA2={'睡一觉':'shuì yí jiào','点儿':'diǎnr','好点儿':'hǎo diǎnr','喝点儿':'hē diǎnr','买点儿':'mǎi diǎnr','早点儿':'zǎo diǎnr','女孩儿':'nǚ háir','大卫':'dà wèi','日本':'rì běn','地铁站':'dì tiě zhàn','留学生':'liú xué shēng','南京':'nán jīng','上海':'shàng hǎi','大概':'dà gài','假':'jià','一天':'yì tiān','买单':'mǎi dān','路口':'lù kǒu','走路':'zǒu lù','爬楼梯':'pá lóu tī','部分':'bù fen','有空':'yǒu kòng','第二':'dì èr','第二天':'dì èr tiān','一张':'yì zhāng','加个':'jiā ge','辣不辣':'là bu là','哪里':'nǎ li','师傅':'shī fu','咳嗽':'ké sou','找不到':'zhǎo bu dào','听不懂':'tīng bu dǒng','是不是':'shì bu shì','要不要':'yào bu yào','你们':'nǐ men','他们':'tā men','早饭':'zǎo fàn','晚饭':'wǎn fàn','饭菜':'fàn cài','山上':'shān shang','下山':'xià shān','今年':'jīn nián','语言':'yǔ yán','英语':'yīng yǔ','孟加拉语':'mèng jiā lā yǔ','孟加拉国':'mèng jiā lā guó','银行卡':'yín háng kǎ','手机卡':'shǒu jī kǎ','宿舍':'sù shè','导师':'dǎo shī','一遍':'yí biàn','情况':'qíng kuàng','这样':'zhè yàng','健身房':'jiàn shēn fáng','坚持':'jiān chí','风景':'fēng jǐng','淋湿':'lín shī','全':'quán','湿':'shī','建议':'jiàn yì','收到':'shōu dào','清真':'qīng zhēn','研究生':'yán jiū shēng','专业':'zhuān yè','控制工程':'kòng zhì gōng chéng','河海大学':'hé hǎi dà xué','可是':'kě shì','刚':'gāng','怕':'pà','拍':'pāi','吵':'chǎo','话':'huà','文中':'wén zhōng','一些':'yì xiē','车':'chē','前':'qián','左':'zuǒ','停':'tíng','卡':'kǎ'}
V.update(EXTRA2)
PUNCT=set('，。？！：“”、——；… ')
def py_of(chunk):
    if chunk in V: return V[chunk]
    out=[x[0] for x in pinyin(chunk,style=Style.TONE)]
    return ' '.join(out)
def tokenize(s):
    toks=[];i=0
    while i<len(s):
        c=s[i]
        if c in PUNCT:
            j=i
            while j<len(s) and s[j] in PUNCT: j+=1
            toks.append({'z':s[i:j],'p':''}); i=j; continue
        m=None
        for L in (4,3,2,1):
            if s[i:i+L] in V: m=s[i:i+L]; break
        if m:
            toks.append({'z':m,'p':V[m]}); i+=len(m); continue
        # unknown run until next vocab/punct: use jieba on remainder chunk
        j=i+1
        while j<len(s) and s[j] not in PUNCT and not any(s[j:j+L] in V for L in (4,3,2)) : j+=1
        for w in jieba.cut(s[i:j]):
            toks.append({'z':w,'p':py_of(w)})
        i=j
    # non-han tokens: no pinyin
    for t in toks:
        if t['p'] and not re.search('[\u4e00-\u9fff]',t['z']): t['p']=''
    # split jieba merges ending in 得/地 (structural)
    nt=[]
    for t in toks:
        if len(t['z'])>1 and t['z'][-1] in '得' and t['z'] not in V and t['z'] not in ('觉得','记得','得到'):
            nt.append({'z':t['z'][:-1],'p':py_of(t['z'][:-1])}); nt.append({'z':'得','p':'de'})
        else: nt.append(t)
    toks=nt
    def tone(s):
        for ch,tn in (('āēīōūǖ',1),('áéíóúǘ',2),('ǎěǐǒǔǚ',3),('àèìòùǜ',4)):
            if any(c in s for c in ch): return tn
        return 5
    # char-aligned list
    cells=[]
    for t in toks:
        if not t['p']: continue
        syl=t['p'].split()
        t['_s']=syl
        if len(syl)==len(t['z']):
            for i,c in enumerate(t['z']): cells.append((c,t,i))
        else:
            cells.append((None,t,len(syl)-1))
    for k,(c,t,i) in enumerate(cells):
        if c not in ('不','一') or k+1>=len(cells): continue
        if t['p'] in (V.get(t['z']),) and t['z']!=c and c=='不' and t['_s'][i]!='bù': continue
        nc,nt2,ni=cells[k+1]; ns=nt2['_s'][ni]
        if c=='不' and t['_s'][i]=='bù' and tone(ns)==4: t['_s'][i]='bú'
        if c=='一' and t['_s'][i]=='yī':
            prev=cells[k-1][0] if k>0 else ''
            if prev not in ('第','十','零','百','千','万') and (nc or '') not in '月号日一二三四五六七八九十零百千' and not (t['z'] in V and t['z']!='一'):
                t['_s'][i]='yí' if tone(ns)==4 else 'yì'
        t['p']=' '.join(t['_s'])
    for t in toks:
        t.pop('_s',None)
        # neutral 个 after numerals inside merged tokens
        if '个' in t['z'] and len(t['z'])>1 and len(t['p'].split())==len(t['z']):
            s=t['p'].split()
            for i,c in enumerate(t['z']):
                if c=='个' and i>0 and t['z'][i-1] in '一两几这那哪三四五六七八九十半': s[i]='ge'
            t['p']=' '.join(s)
    for a,b in zip(toks,toks[1:]):
        if b['z']=='个' and a['z'] and a['z'][-1] in '一两几这那哪三四五六七八九十半': b['p']='ge'
    return toks
