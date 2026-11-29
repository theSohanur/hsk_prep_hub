/* ---------- writing ---------- */
let wMode='arr';
function viewWriting(app){
  app.innerHTML=`<h1>Writing</h1><p class="lead">HSK-3-এর Writing অংশে ১০টা প্রশ্ন, সময় ১৫ মিনিট। প্রথম ৫টায় শব্দ সাজিয়ে বাক্য বানাতে হয়, পরের ৫টায় পিনইন দেখে চাইনিজ অক্ষর লিখতে হয়। পরীক্ষার আগে কম্পিউটারে চাইনিজ পিনইন কিবোর্ড চালু করে অভ্যাস করে নিও।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}<div class="seg" id="wm">${[['arr','বাক্য সাজাও'],['py','পিনইন দেখে অক্ষর'],['ai','নিজে বাক্য লেখো']].map(([k,t])=>`<button type="button" data-w="${k}" class="${k===wMode?'on':''}">${t}</button>`).join('')}</div></div><div id="wb"></div>`;
  $('#wm').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;wMode=b.dataset.w;route();reveal($('#wb'))});
  const wb=$('#wb');
  if(wMode==='arr')practice(wb,genArr,'writing');else if(wMode==='py')practice(wb,genPy,'writing');else writeAI(wb);
}
function writeAI(wb){
  const pool=WV().filter(w=>lvOK(wl(w))&&!w.z.includes('…')&&!PART.has(w.z));
  const next=()=>{const w=pick(pool);const model=examplesFor(w.z,1)[0];
    wb.innerHTML=`<div class="card"><p class="muted">নিচের শব্দটা ব্যবহার করে নিজের মতো একটা চাইনিজ বাক্য লেখো।${sampleCap?' AI তোমার বাক্য যাচাই করে বাংলায় ভুলগুলো বুঝিয়ে দেবে।':''}</p>
    <div class="row" style="gap:16px"><span class="hz" style="font-size:44px">${esc(w.z)}</span><div><div class="py big-py">${pyHTML(w.p)}</div><div class="bn">${esc(w.b)}</div><div class="en small">${esc(w.e)}</div></div>${spk(w.z)}</div>
    <textarea id="wtx" lang="zh-CN" placeholder="এখানে চাইনিজে লেখো…" style="margin-top:14px;font-size:20px"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn pri needs-ai" type="button" id="wchk" ${sampleCap?'':'hidden'}>AI দিয়ে যাচাই করো</button>${model?'<button class="btn" type="button" id="wmod">মডেল বাক্য দেখো</button>':''}<button class="btn" type="button" id="wsay">আমার বাক্য শোনো</button><button class="btn sm" type="button" id="wnx">অন্য শব্দ</button></div>
    <div class="ai" id="wout"></div><div id="wmodel" hidden>${model?`<div class="ex" style="margin-top:12px">${spk(model.z,'sm')}<div>${pyWrap(tokHTML(model))}${trHTML(model)}</div></div>`:''}</div></div>`;
    const chk=$('#wchk');if(chk)chk.addEventListener('click',()=>{const t=$('#wtx').value.trim();if(!t){toast('আগে একটা বাক্য লেখো');return}bump('writing',true);
      askAI(AI_SYS+`শিক্ষার্থীকে "${w.z}" (${w.p}, অর্থ: ${w.b}) শব্দটা দিয়ে একটা বাক্য লিখতে বলা হয়েছিল। সে লিখেছে: "${t}"\nএভাবে উত্তর দাও:\n১) স্কোর: x/১০\n২) সঠিক রূপ (চাইনিজ) + পিনইন + বাংলা অর্থ\n৩) কী কী ভুল ছিল আর কেন, সংক্ষেপে বাংলায়\n৪) একই শব্দ দিয়ে শিক্ষার্থীর লেভেলের আরেকটা সহজ উদাহরণ বাক্য\nবাক্য একদম ঠিক হলে প্রশংসা করো।`,$('#wout'),chk)});
    const md=$('#wmod');if(md)md.addEventListener('click',()=>{$('#wmodel').hidden=false;md.hidden=true});
    $('#wsay').addEventListener('click',()=>{const t=$('#wtx').value.trim();if(t)say(t)});
    $('#wnx').addEventListener('click',next);
  };next();
}

/* ---------- speaking ---------- */
let spIdx=null;
function viewSpeaking(app){
  const pool=poolSent();if(spIdx==null||!pool[spIdx])spIdx=Math.random()*pool.length|0;const s=pool[spIdx];
  app.innerHTML=`<h1>Speaking</h1><p class="lead">প্রথমে বাক্যটা শোনো, তারপর নিজে জোরে বলো। তুমি যা বললে সেটা লেখায় রূপান্তর হবে, আর কোন অক্ষরগুলো মেলেনি সেগুলো লাল দাগে দেখাবে। মুখে বলার আলাদা পরীক্ষা HSKK-এর প্রস্তুতিতেও এটা কাজে লাগবে।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}</div>
  <div class="card"><div class="prog"><span>লেভেল ${bnNum(cl(s))} · বাক্য ${bnNum(spIdx+1)}/${bnNum(pool.length)}</span></div>
  ${pyWrap(tokHTML(s,{click:true}))}${trHTML(s)}
  <div class="row" style="margin-top:14px">${spk(s.z)}<button class="btn sm" type="button" id="spSlow">ধীরে শোনো</button><button class="btn pri" type="button" id="spRec">🎙 এবার তুমি বলো</button></div>
  <p class="small muted" id="spState" style="margin-top:8px"></p>
  <div style="margin-top:8px"><label for="spTxt" class="small muted">মাইক কাজ না করলে চাইনিজে টাইপ করো, বা ফোনের ভয়েস টাইপিং (চাইনিজ) দিয়ে বলে এখানে পেস্ট করো:</label><div class="row" style="margin-top:6px"><input type="text" id="spTxt" lang="zh-CN" style="flex:1;font-size:19px"><button class="btn" type="button" id="spCmp">মিলিয়ে দেখো</button></div></div>
  <div id="spRes" style="margin-top:14px"></div>
  <div class="spnav"><button class="btn" type="button" id="spPrev">← আগেরটা</button><button class="btn" type="button" id="spRnd">যেকোনো একটা</button><button class="btn pri" type="button" id="spNext">পরেরটা →</button></div></div>`;
  wireTokClicks(app);
  const go=d=>{spIdx=(spIdx+d+pool.length)%pool.length;route();reveal($('#app .card'))};
  $('#spPrev').addEventListener('click',()=>go(-1));$('#spNext').addEventListener('click',()=>go(1));$('#spRnd').addEventListener('click',()=>{spIdx=Math.random()*pool.length|0;route();reveal($('#app .card'))});
  $('#spSlow').addEventListener('click',()=>say(s.z,{rate:0.55}));
  const showRes=said=>{if(!said.trim())return;setTimeout(()=>reveal($('#spRes')),50);const d=diffChars(s.z,said);bump('speaking',d.score>=80);
    $('#spRes').innerHTML=`<div class="row" style="align-items:baseline;gap:14px"><span class="big-score ${d.score>=80?'pass':d.score>=50?'':'fail'}" style="font-size:44px">${bnNum(d.score)}%</span><span class="muted">${d.score>=90?'চমৎকার উচ্চারণ!':d.score>=70?'ভালো হয়েছে, লাল অক্ষরগুলো আরেকবার শুনে বলো।':'আরেকবার ধীরে শুনে চেষ্টা করো।'}</span></div>
    <div class="diff zh sent" style="margin-top:6px">${d.html}</div><p class="small muted">যা শোনা গেছে: <span class="zh">${esc(said)}</span></p>
    <div class="row needs-ai" ${sampleCap?'':'hidden'}><button class="btn" type="button" id="spAI">উচ্চারণ নিয়ে AI-এর পরামর্শ</button></div><div class="ai" id="spOut"></div>`;
    const ai=$('#spAI');if(ai)ai.addEventListener('click',()=>askAI(AI_SYS+`শিক্ষার্থীকে এই বাক্যটা বলতে বলা হয়েছিল: "${s.z}" (${sentPy(s.t)})। স্পিচ রিকগনিশন শুনেছে: "${said}"। যে অক্ষরগুলো মেলেনি: "${d.missed||'নেই'}"।\nকোন শব্দে সম্ভবত ভুল উচ্চারণ বা ভুল টোন হয়েছে, তা বলো। বাংলাভাষীদের জন্য উচ্চারণের ব্যবহারিক টিপস দাও (যেমন zh/z, q/ch, x/sh, ü আর টোনের পার্থক্য)। সর্বোচ্চ ৫টা বুলেট।`,$('#spOut'),ai))};
  $('#spCmp').addEventListener('click',()=>showRes($('#spTxt').value));
  $('#spTxt').addEventListener('keydown',e=>{if(e.key==='Enter')showRes($('#spTxt').value)});
  let rec=null;const st=$('#spState'),rb=$('#spRec');
  rb.addEventListener('click',()=>{
    if(rec){rec.stop();return}
    stopSay();st.textContent='শুনছি… এখন চাইনিজে বলো।';rb.textContent='■ থামাও';
    rec=listenZh({onText:t=>{$('#spTxt').value=t;st.textContent='শুনছি: '+t},
      onDone:t=>{rec=null;rb.textContent='🎙 এবার তুমি বলো';st.textContent='';if(t)showRes(t)},
      onErr:e=>{rec=null;rb.textContent='🎙 এবার তুমি বলো';st.textContent=e==='blocked-retry'?'ব্রাউজারের মাইক এই পেজে চলছে না। আবার বাটনে চাপ দাও, তখন অন্য উপায়ে শোনার চেষ্টা করব।':e==='none'||e==='blocked'?'এই পেজে মাইক ব্যবহার করা যাচ্ছে না। নিচের বক্সে চাইনিজে টাইপ করো, বা ফোনের ভয়েস টাইপিং ব্যবহার করো।':e==='not_granted'?'মাইকের অনুমতি দেওয়া হয়নি।':e==='no-speech'?'কিছু শোনা যায়নি, আবার চেষ্টা করো।':'শোনা গেল না ('+e+')। আবার চেষ্টা করো।'}});
  });
  cleanup.push(()=>{if(rec)rec.stop()});
}

/* ---------- mock test ---------- */
let MK=null,mkTimer=null;
const MK_DEF={'2':[['L','Listening (শোনা)',35*60],['R','Reading (পড়া)',30*60],['W','Writing (লেখা)',15*60]],'3':[['L','Listening (শোনা)',23*60],['R','Reading (পড়া)',30*60],['W','Writing (লেখা)',20*60]]};
const mkSecs=()=>MK_DEF[MK?MK.v:ST.set.ver];
function buildMock(){
  const keep=ST.set.lv;ST.set.lv='all';MOCK_MAX=3;const v=ST.set.ver;
  const dl=shuffle(DLG.filter(x=>cl(x)<=3));const nd=v==='3'?10:20;
  const L=[...Array(10)].map(genHear).concat([...Array(10)].map(genTF),dl.slice(0,nd).map(d=>genDlg(d)));
  const rd=[...dl.slice(nd),...dl.slice(0,nd)].slice(0,10);
  const R=rd.map(d=>genReply(d)).concat([...Array(10)].map(genFill),sampleN(PAS.filter(x=>cl(x)<=3),5).map(p=>genPas(p)));
  const Wq=[...Array(5)].map(genArr).filter(Boolean).concat([...Array(5)].map(genPy));
  ST.set.lv=keep;MOCK_MAX=0;
  return{v,q:{L,R,W:Wq},a:{L:{},R:{},W:{}},plays:{},sec:0,idx:0,end:Date.now()+MK_DEF[v][0][2]*1000,done:false,start:Date.now()};
}
function secCount(k){return MK.q[k].reduce((n,q)=>n+(q.type==='pas'?q.p.qs.length:1),0)}
function secScore(k){let c=0;MK.q[k].forEach((q,i)=>{const a=MK.a[k][i];if(q.type==='pas'){q.p.qs.forEach((qq,qi)=>{if(a&&a[qi]===qq.opts.findIndex(o=>o.ok))c++})}else if(qCorrect(q,a))c++});return{c,n:secCount(k),score:Math.round(c/secCount(k)*100)}}
function viewMock(app){
  clearInterval(mkTimer);
  if(MK&&!MK.done){mockRun(app);return}
  if(MK&&MK.done){mockResult(app);return}
  const v3=V3();
  app.innerHTML=`<h1>HSK-3 মক টেস্ট <span class="lv" style="font-size:16px;vertical-align:middle">${verName()}</span></h1><p class="lead">${v3?'নতুন HSK 3.0-এর লিখিত পরীক্ষার কাঠামো অনুযায়ী ৩টা অংশ, মোট ৭০টা প্রশ্ন।':'পুরনো HSK 2.0-এর মতো ৩টা অংশ, মোট ৮০টা প্রশ্ন।'} প্রতিটা অংশের জন্য আলাদা টাইমার আছে, সময় শেষ হলে অংশটা নিজে থেকেই জমা হয়ে যাবে। প্রতিবার নতুন করে প্রশ্ন বানানো হয়। অন্য সংস্করণের মক দিতে চাইলে উপরের লাল বার থেকে বদলে নাও।</p>
  <div class="card"><div class="scroll"><table><thead><tr><th>অংশ</th><th>কী থাকবে</th><th class="num">প্রশ্ন</th><th class="num">সময়</th></tr></thead><tbody>
  <tr><td><b>Listening</b></td><td>শুনে সঠিক বাক্য বাছাই (আসল পরীক্ষায় এখানে ছবি থাকে), সত্য/মিথ্যা যাচাই, সংলাপ শুনে প্রশ্নের উত্তর। প্রতিটা অডিও সর্বোচ্চ দুইবার শোনা যাবে।</td><td class="num">${bnNum(v3?30:40)}</td><td class="num">${v3?'২৩':'৩৫'} মি.</td></tr>
  <tr><td><b>Reading</b></td><td>উত্তর মেলানো, শূন্যস্থান পূরণ, অনুচ্ছেদ পড়ে প্রশ্নের উত্তর</td><td class="num">${bnNum(30)}</td><td class="num">৩০ মি.</td></tr>
  <tr><td><b>Writing</b></td><td>শব্দ সাজিয়ে বাক্য বানানো, পিনইন দেখে অক্ষর লেখা</td><td class="num">${bnNum(10)}</td><td class="num">${v3?'২০':'১৫'} মি.</td></tr>
  </tbody></table></div>
  ${v3?`<p style="margin-top:12px">নতুন HSK 3.0-তে লেভেল ৩ থেকে লিখিত পরীক্ষার সাথে আলাদা <b>Speaking পরীক্ষাও</b> দিতে হয়। সেটার প্রস্তুতির জন্য <a href="#speaking">Speaking সেকশন</a> ব্যবহার করো। এখানে প্রতিটা অংশ ১০০ নম্বরে দেখানো হবে। নতুন ফরম্যাটের অফিসিয়াল প্রশ্নের ধরন আর পাস নম্বর আমি পুরোপুরি নিশ্চিত হতে পারিনি, তাই প্রতিটা অংশে অন্তত ৬০% পাওয়ার লক্ষ্য রাখো।</p>`:`<p style="margin-top:12px">প্রতিটা অংশে ১০০ নম্বর, মোট ৩০০। পাস করতে লাগবে <b>১৮০</b>। আসল পরীক্ষার মতো এখানেও পিনইন আর অনুবাদ দেখাবে না।</p>`}
  <div class="note">হেডফোন লাগিয়ে নাও। শুরু করার আগে সেটিংসে গিয়ে একবার ভয়েস পরীক্ষা করে নিও।</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" type="button" id="mkGo">মক টেস্ট শুরু করো</button></div></div>`;
  $('#mkGo').addEventListener('click',()=>{MK=buildMock();route()});
}
function mockRun(app){
  const[k,title,secs]=mkSecs()[MK.sec];const qs=MK.q[k];const q=qs[MK.idx];
  const answered=i=>{const a=MK.a[k][i];if(a==null)return false;if(qs[i].type==='pas')return Object.keys(a).length===qs[i].p.qs.length;if(Array.isArray(a))return a.length===qs[i].shuffled.length;return true};
  app.innerHTML=`<div class="card" style="position:sticky;top:0;z-index:5;margin-bottom:14px"><div class="row" style="justify-content:space-between"><div><b>${title}</b> <span class="muted small">অংশ ${bnNum(MK.sec+1)}/৩</span></div><span class="timer" id="mkT"></span></div>
  <div class="row" style="gap:6px;margin-top:10px" id="mkNav">${qs.map((x,i)=>`<button type="button" class="btn sm" data-j="${i}" style="min-width:40px;${i===MK.idx?'background:var(--ink);color:var(--bg);':answered(i)?'border-color:var(--jade);background:var(--jadesoft);':''}">${bnNum(i+1)}</button>`).join('')}</div></div>
  <div class="card"><div class="prog"><span>প্রশ্ন ${bnNum(MK.idx+1)}/${bnNum(qs.length)}${q.type==='pas'?' (দুটো প্রশ্ন)':''}</span></div><div id="mkQ"></div>
  <div class="row" style="justify-content:space-between;margin-top:18px"><button class="btn" type="button" id="mkPrev" ${MK.idx===0?'disabled':''}>← আগের প্রশ্ন</button>${MK.idx<qs.length-1?'<button class="btn pri" type="button" id="mkNext">পরের প্রশ্ন →</button>':'<button class="btn pri" type="button" id="mkSub">এই অংশ জমা দাও</button>'}</div></div>`;
  const pk=k+MK.idx;MK.plays[pk]=MK.plays[pk]||{n:0};
  renderQ($('#mkQ'),q,{mode:'exam',saved:MK.a[k][MK.idx],plays:MK.plays[pk],onDone:(_ok,a)=>{MK.a[k][MK.idx]=a;const b=$(`#mkNav [data-j="${MK.idx}"]`);}});
  $('#mkNav').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;MK.idx=+b.dataset.j;stopSay();mockRun(app)});
  const pv=$('#mkPrev');pv.addEventListener('click',()=>{MK.idx--;stopSay();mockRun(app)});
  const nx=$('#mkNext');if(nx)nx.addEventListener('click',()=>{MK.idx++;stopSay();mockRun(app);window.scrollTo(0,0)});
  let armed=false;const sb=$('#mkSub');if(sb)sb.addEventListener('click',()=>{const left=qs.filter((_,i)=>!answered(i)).length;if(left&&!armed){armed=true;sb.textContent=`${bnNum(left)}টা বাকি, তবুও জমা দেবে?`;return}submitSec(app)});
  const tick=()=>{const ms=MK.end-Date.now();const t=$('#mkT');if(!t){clearInterval(mkTimer);return}if(ms<=0){clearInterval(mkTimer);toast('সময় শেষ! অংশটা জমা হয়ে গেছে।');submitSec(app);return}const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);t.textContent=`⏱ ${bnNum(m)}:${bnNum(String(s).padStart(2,'0'))}`;t.classList.toggle('low',ms<120000)};
  clearInterval(mkTimer);tick();mkTimer=setInterval(tick,1000);cleanup.push(()=>clearInterval(mkTimer));
}
function submitSec(app){stopSay();clearInterval(mkTimer);MK.sec++;MK.idx=0;
  if(MK.sec>=mkSecs().length){MK.done=true;const l=secScore('L').score,r=secScore('R').score,w=secScore('W').score;ST.mocks.push({d:Date.now(),l,r,w,total:l+r+w,v:MK.v});bump('mock',l+r+w>=180);save();mockResult(app);window.scrollTo(0,0);return}
  MK.end=Date.now()+mkSecs()[MK.sec][2]*1000;mockRun(app);window.scrollTo(0,0)}
function mockResult(app){
  const sc={L:secScore('L'),R:secScore('R'),W:secScore('W')};const total=sc.L.score+sc.R.score+sc.W.score;const v3=MK.v==='3';const pass=v3?Math.min(sc.L.score,sc.R.score,sc.W.score)>=60:total>=180;
  const line=(ok,html)=>`<div class="ex" style="grid-template-columns:28px minmax(0,1fr)"><b class="${ok?'pass':'fail'}">${ok?'✓':'✗'}</b><div>${html}</div></div>`;
  const rev=k=>MK.q[k].map((q,i)=>{const a=MK.a[k][i];
    if(q.type==='pas')return q.p.qs.map((qq,qi)=>{const ci=qq.opts.findIndex(o=>o.ok);return line(a&&a[qi]===ci,`<span class="zh">${esc(qq.q.z)}</span> → <b class="zh">${esc(qq.opts[ci].z)}</b> <span class="small muted">${esc(qq.q.b)} → ${esc(qq.opts[ci].b)}</span>`)}).join('');
    const ok=qCorrect(q,a);let h='';
    if(q.type==='tf')h=`${spk(q.audio,'sm')} <span class="zh">${esc(q.src.z)}</span><br><span class="small">★ <span class="zh">${esc(q.stmt.z)}</span> → <b>${q.ok?'মেলে':'মেলে না'}</b> · ${esc(q.src.b)}</span>`;
    else if(q.type==='hear')h=`${spk(q.audio,'sm')} <span class="zh">${esc(q.src.z)}</span> <span class="small muted">${esc(q.src.b)}</span>`;
    else if(q.type==='dlg')h=`${spk(q.d.a.map(x=>x.z).join(''),'sm')} <span class="zh small">${q.d.a.map(x=>esc(x.s+'：'+x.z)).join(' ')}</span><br><span class="zh">${esc(q.d.q.z)}</span> → <b class="zh">${esc(q.opts.find(o=>o.ok).z)}</b> <span class="small muted">${esc(q.d.q.b)} → ${esc(q.opts.find(o=>o.ok).b)}</span>`;
    else if(q.type==='reply')h=`<span class="zh">${esc(q.d.a[0].z)}</span> → <b class="zh">${esc(q.d.a[1].z)}</b> <span class="small muted">${esc(q.d.a[1].b)}</span>`;
    else h=`<span class="zh">${esc(q.s.z)}</span>${q.type==='py'?` <span class="small">(${esc(q.ans.p)} = <b class="zh">${esc(q.ans.z)}</b>${a?`, তুমি লিখেছ: <span class="zh">${esc(a)}</span>`:''})</span>`:''} <span class="small muted">${esc(q.s.b)}</span>`;
    return line(ok,h)}).join('');
  app.innerHTML=`<h1>মক টেস্টের ফলাফল</h1>
  <div class="card"><div class="row" style="gap:28px;align-items:flex-end"><div><div class="big-score ${pass?'pass':'fail'}">${bnNum(total)}<span style="font-size:24px" class="muted">/৩০০</span></div><b class="${pass?'pass':'fail'}">${v3?(pass?'সব অংশে ৬০%-এর বেশি, ভালো অবস্থানে আছ!':'কোনো অংশে ৬০%-এর কম পেয়েছ, ওই অংশে আরও অনুশীলন দরকার'):(pass?'পাস! (১৮০+)':'এখনো পাস নম্বরে পৌঁছায়নি (দরকার ১৮০)')}</b><div class="small muted">${verName()} ফরম্যাট</div></div>
  <div style="flex:1;min-width:240px">${[['L','শোনা'],['R','পড়া'],['W','লেখা']].map(([k,t])=>`<div class="mrow" style="margin-top:8px"><span>${t}</span><div class="meter"><i style="width:${sc[k].score}%;background:${sc[k].score>=60?'var(--jade)':'var(--red)'}"></i></div><span>${bnNum(sc[k].score)}/১০০</span></div>`).join('')}</div></div>
  <p class="muted" style="margin-top:12px">${['L','R','W'].map(k=>sc[k]).reduce((a,b)=>a.score<=b.score?a:b)===sc.L?'সবচেয়ে বেশি উন্নতির সুযোগ Listening-এ। প্রতিদিন সংলাপ আর সত্য/মিথ্যা অনুশীলন করো।':sc.R.score<=sc.W.score?'সবচেয়ে বেশি উন্নতির সুযোগ Reading-এ। শূন্যস্থান আর অনুচ্ছেদ অনুশীলন বাড়াও, পিনইন বন্ধ রেখে পড়ো।':'সবচেয়ে বেশি উন্নতির সুযোগ Writing-এ। বাক্য সাজানো আর পিনইন থেকে অক্ষর লেখা বেশি করে অনুশীলন করো।'}</p>
  <div class="row"><button class="btn pri" type="button" id="mkNew">নতুন মক টেস্ট দাও</button><a class="btn" href="#home">হোমে ফেরো</a></div></div>
  ${[['L','Listening'],['R','Reading'],['W','Writing']].map(([k,t])=>`<details class="g" style="margin-top:14px"><summary><b>${t}</b><span class="pill">${bnNum(sc[k].c)}/${bnNum(sc[k].n)} ঠিক</span></summary><div class="gb">${rev(k)}</div></details>`).join('')}`;
  $('#mkNew').addEventListener('click',()=>{MK=buildMock();route()});
}

/* ---------- boot ---------- */
(async()=>{
  try{
    const get=f=>fetch(f).then(r=>{if(!r.ok)throw new Error(f);return r.json()});
    if(window.HSK_DATA){const D=window.HSK_DATA;[W,S,DLG,PAS,GR,SV]=[D.words,D.sent,D.dlg,D.pas,D.gram,D.surv];EX=D.ex||{}}
    else{const B=window.HSK_DATA_BASE||'';[W,S,DLG,PAS,GR,SV]=await Promise.all(['words.json','sent.json','dlg.json','pas.json','gram.json','surv.json'].map(f=>get(B+f)));get(B+'ex.json').then(x=>{EX=x||{}}).catch(()=>{})}
    W.forEach(w=>{KMAP.set(w.k||w.z,w);if(!w.k)WMAP.set(w.z,w);if(w.z.includes('…'))w.z.split(/…+/).filter(Boolean).forEach(p=>{if(!WMAP.has(p))WMAP.set(p,w)})});
    route();
  }catch(e){$('#app').innerHTML='<div class="card"><h2>ডেটা লোড করা যায়নি</h2><p class="muted">পেজটা আবার রিফ্রেশ করে দেখো।</p></div>';console.error(e)}
})();
