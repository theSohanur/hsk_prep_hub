import shutil,glob,os
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # = the dev/ folder
REPO=os.path.dirname(ROOT)  # = repo root (published files)
DL=os.environ.get('HSK_DL',os.path.join(ROOT,'dl'))  # downloaded source packages (only some scripts need them)
R=REPO
html=open(ROOT+'/site/index.html').read()
import re
html=re.sub(r'<script src="app\.js\?v=\d+"></script>','<script>window.HSK_DATA_BASE=\'data/\';</script>\n<script src="app.js"></script>\n<script>if(\'serviceWorker\' in navigator&&(location.protocol===\'https:\'||location.hostname===\'localhost\'||location.hostname===\'127.0.0.1\')){addEventListener(\'load\',()=>navigator.serviceWorker.register(\'./sw.js\').catch(()=>{}))}</script>',html)
head='<meta name="theme-color" content="#c8302a">\n<meta name="description" content="HSK ১–৫ প্রস্তুতি: চাইনিজ, পিনইন, বাংলা, English আর সাউন্ড">\n<link rel="manifest" href="manifest.json">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="HSK Hub">\n<title>HSK Prep Hub</title>'
html=html.replace('<title>HSK Prep Hub</title>',head)
html=html.replace('উপরের লাল বার থেকে সংস্করণ বদলাতে পারো।','উপরের লাল বার থেকে সংস্করণ বদলাতে পারো। এটা স্বাধীন ওয়েবসাইট ভার্সন, তাই AI ফিডব্যাকের অংশগুলো এখানে নেই।')
assert 'HSK_DATA_BASE' in html
open(R+'/index.html','w').write(html)
shutil.copy(ROOT+'/site/app.js',R+'/app.js')
for f in ['words','sent','dlg','pas','gram','surv','ex']: shutil.copy(f'{ROOT}/site/{f}.json',f'{R}/data/{f}.json')
print('repo built')
