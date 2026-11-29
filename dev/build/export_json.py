"""Write dev/site/{words,sent,dlg,pas,gram,surv}.json from data/data.json (the master data).
No downloads needed. Run after you edit data.json or after build_surv.py."""
import json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open(ROOT+'/data/data.json',encoding='utf8'))
os.makedirs(ROOT+'/site',exist_ok=True)
for k,v in d.items():
    with open(f'{ROOT}/site/{k}.json','w',encoding='utf8') as f:
        f.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in v)+'\n]\n')
print({k:len(v) for k,v in d.items()})
