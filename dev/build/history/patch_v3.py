def ed(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)>=1,(p,a[:60]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('site/index.html',[
 ('<div class="lvtop" id="lvTop" role="group" aria-label="লেভেল বাছাই"></div>','<div class="lvtop" id="verTop" role="group" aria-label="HSK সংস্করণ"></div>\n      <div class="lvtop" id="lvTop" role="group" aria-label="লেভেল বাছাই"></div>'),
 ('শব্দতালিকা: পুরনো HSK (2.0) লেভেল ১–৩, মোট ৫৯৪টি শব্দ।','শব্দতালিকা: পুরনো HSK 2.0 (লেভেল ১–৩, ৫৯৭টি শব্দ) আর নতুন HSK 3.0 (২০২৫ সালের সিলেবাস, লেভেল ১–৩, ৯৮৮টি শব্দ)। উপরের লাল বার থেকে সংস্করণ বদলাতে পারো।'),
 ('app.js?v=5','app.js?v=6'),
])
ed('src/2home.js',[
 ("  $('#lvTop').innerHTML='<span>লেভেল:</span>'","  $('#verTop').innerHTML=[['2','HSK 2.0'],['3','HSK 3.0']].map(([k,t])=>`<button type=\"button\" data-ver=\"${k}\" class=\"${ST.set.ver===k?'on':''}\">${t}</button>`).join('');\n  $('#lvTop').innerHTML='<span>লেভেল:</span>'"),
 ("<p class=\"lead\">শব্দ শেখা থেকে শুরু করে HSK-3-এর টাইমড মক টেস্ট পর্যন্ত সবকিছু এক জায়গায়। HSK-3 পাসের নম্বর ৩০০-তে ১৮০।</p>",
  "<p class=\"lead\">এখন চলছে <b>${verName()}</b> (${V3()?'২০২৫ সালের নতুন সিলেবাস, ১৩ ডিসেম্বর ২০২৬ থেকে পরীক্ষা':'পুরনো সিলেবাস'})। শব্দ শেখা থেকে শুরু করে HSK-3-এর টাইমড মক টেস্ট পর্যন্ত সবকিছু এক জায়গায়। উপরের লাল বার থেকে HSK 2.0 আর 3.0-এর মধ্যে বদলাতে পারো।</p>"),
 ("<h2>কোন লেভেল অনুশীলন করবে?</h2>","<h2>কোন লেভেল অনুশীলন করবে? <span class=\"lv\" style=\"font-size:15px;vertical-align:middle\">${verName()}</span></h2>"),
 ("<th>তারিখ</th><th class=\"num\">শোনা</th>","<th>তারিখ</th><th>সংস্করণ</th><th class=\"num\">শোনা</th>"),
 ("<tr><td>${esc(new Date(m.d).toLocaleDateString('bn-BD'))}</td>","<tr><td>${esc(new Date(m.d).toLocaleDateString('bn-BD'))}</td><td>${m.v==='3'?'3.0':'2.0'}</td>"),
 ("<b class=\"${m.total>=180?'pass':'fail'}\">","<b class=\"${m.v==='3'?'':m.total>=180?'pass':'fail'}\">"),
 ("const best=ST.mocks.length?Math.max(...ST.mocks.map(m=>m.total)):null;","const ms=ST.mocks.filter(m=>(m.v||'2')===ST.set.ver);const best=ms.length?Math.max(...ms.map(m=>m.total)):null;"),
 ("<h1>শব্দভান্ডার</h1><p class=\"lead\">HSK ১–৩-এর ${bnNum(W.length)}টি শব্দ।","<h1>শব্দভান্ডার <span class=\"lv\" style=\"font-size:16px;vertical-align:middle\">${verName()}</span></h1><p class=\"lead\">${verName()}-এর লেভেল ১–৩-এ মোট ${bnNum(WV().length)}টি শব্দ।"),
])
s=open('src/5more.js').read()
start=s.index("let MK=null,mkTimer=null;");end=s.index("function secCount(k)")
s=s[:start]+'''let MK=null,mkTimer=null;
const MK_DEF={'2':[['L','Listening (শোনা)',35*60],['R','Reading (পড়া)',30*60],['W','Writing (লেখা)',15*60]],'3':[['L','Listening (শোনা)',23*60],['R','Reading (পড়া)',30*60],['W','Writing (লেখা)',20*60]]};
const mkSecs=()=>MK_DEF[MK?MK.v:ST.set.ver];
function buildMock(){
  const keep=ST.set.lv;ST.set.lv='all';const v=ST.set.ver;
  const dl=shuffle(DLG);const nd=v==='3'?10:20;
  const L=[...Array(10)].map(genHear).concat([...Array(10)].map(genTF),dl.slice(0,nd).map(d=>genDlg(d)));
  const rd=[...dl.slice(nd),...dl.slice(0,nd)].slice(0,10);
  const R=rd.map(d=>genReply(d)).concat([...Array(10)].map(genFill),sampleN(PAS,5).map(p=>genPas(p)));
  const Wq=[...Array(5)].map(genArr).filter(Boolean).concat([...Array(5)].map(genPy));
  ST.set.lv=keep;
  return{v,q:{L,R,W:Wq},a:{L:{},R:{},W:{}},plays:{},sec:0,idx:0,end:Date.now()+MK_DEF[v][0][2]*1000,done:false,start:Date.now()};
}
'''+s[end:]
s=s.replace("MK_SECS[MK.sec][2]","mkSecs()[MK.sec][2]").replace("MK_SECS[MK.sec]","mkSecs()[MK.sec]").replace("MK.sec>=MK_SECS.length","MK.sec>=mkSecs().length")
s=s.replace("ST.mocks.push({d:Date.now(),l,r,w,total:l+r+w})","ST.mocks.push({d:Date.now(),l,r,w,total:l+r+w,v:MK.v})")
a=s.index("  app.innerHTML=`<h1>HSK-3 মক টেস্ট</h1>");b=s.index("  $('#mkGo')")
s=s[:a]+'''  const v3=V3();
  app.innerHTML=`<h1>HSK-3 মক টেস্ট <span class="lv" style="font-size:16px;vertical-align:middle">${verName()}</span></h1><p class="lead">${v3?'নতুন HSK 3.0-এর লিখিত পরীক্ষার কাঠামো অনুযায়ী ৩টা অংশ, মোট ৭০টা প্রশ্ন।':'পুরনো HSK 2.0-এর মতো ৩টা অংশ, মোট ৮০টা প্রশ্ন।'} প্রতিটা অংশের জন্য আলাদা টাইমার আছে, সময় শেষ হলে অংশটা নিজে থেকেই জমা হয়ে যাবে। প্রতিবার নতুন করে প্রশ্ন বানানো হয়। অন্য সংস্করণের মক দিতে চাইলে উপরের লাল বার থেকে বদলে নাও।</p>
  <div class="card"><div class="scroll"><table><thead><tr><th>অংশ</th><th>কী থাকবে</th><th class="num">প্রশ্ন</th><th class="num">সময়</th></tr></thead><tbody>
  <tr><td><b>Listening</b></td><td>শুনে সঠিক বাক্য বাছাই (আসল পরীক্ষায় এখানে ছবি থাকে), সত্য/মিথ্যা যাচাই, সংলাপ শুনে প্রশ্নের উত্তর। প্রতিটা অডিও সর্বোচ্চ দুইবার শোনা যাবে।</td><td class="num">${bnNum(v3?30:40)}</td><td class="num">${v3?'২৩':'৩৫'} মি.</td></tr>
  <tr><td><b>Reading</b></td><td>উত্তর মেলানো, শূন্যস্থান পূরণ, অনুচ্ছেদ পড়ে প্রশ্নের উত্তর</td><td class="num">${bnNum(30)}</td><td class="num">৩০ মি.</td></tr>
  <tr><td><b>Writing</b></td><td>শব্দ সাজিয়ে বাক্য বানানো, পিনইন দেখে অক্ষর লেখা</td><td class="num">${bnNum(10)}</td><td class="num">${v3?'২০':'১৫'} মি.</td></tr>
  </tbody></table></div>
  ${v3?`<p style="margin-top:12px">নতুন HSK 3.0-তে লেভেল ৩ থেকে লিখিত পরীক্ষার সাথে আলাদা <b>Speaking পরীক্ষাও</b> দিতে হয়। সেটার প্রস্তুতির জন্য <a href="#speaking">Speaking সেকশন</a> ব্যবহার করো। এখানে প্রতিটা অংশ ১০০ নম্বরে দেখানো হবে। নতুন ফরম্যাটের অফিসিয়াল প্রশ্নের ধরন আর পাস নম্বর আমি পুরোপুরি নিশ্চিত হতে পারিনি, তাই প্রতিটা অংশে অন্তত ৬০% পাওয়ার লক্ষ্য রাখো।</p>`:`<p style="margin-top:12px">প্রতিটা অংশে ১০০ নম্বর, মোট ৩০০। পাস করতে লাগবে <b>১৮০</b>। আসল পরীক্ষার মতো এখানেও পিনইন আর অনুবাদ দেখাবে না।</p>`}
  <div class="note">হেডফোন লাগিয়ে নাও। শুরু করার আগে সেটিংসে গিয়ে একবার ভয়েস পরীক্ষা করে নিও।</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" type="button" id="mkGo">মক টেস্ট শুরু করো</button></div></div>`;
'''+s[b:]
s=s.replace("const total=sc.L.score+sc.R.score+sc.W.score;const pass=total>=180;","const total=sc.L.score+sc.R.score+sc.W.score;const v3=MK.v==='3';const pass=v3?Math.min(sc.L.score,sc.R.score,sc.W.score)>=60:total>=180;")
old="<b class=\"${pass?'pass':'fail'}\">${pass?'পাস! (১৮০+)':'এখনো পাস নম্বরে পৌঁছায়নি (দরকার ১৮০)'}</b>"
assert old in s
s=s.replace(old,"<b class=\"${pass?'pass':'fail'}\">${v3?(pass?'সব অংশে ৬০%-এর বেশি, ভালো অবস্থানে আছ!':'কোনো অংশে ৬০%-এর কম পেয়েছ, ওই অংশে আরও অনুশীলন দরকার'):(pass?'পাস! (১৮০+)':'এখনো পাস নম্বরে পৌঁছায়নি (দরকার ১৮০)')}</b><div class=\"small muted\">${verName()} ফরম্যাট</div>")
open('src/5more.js','w').write(s)
