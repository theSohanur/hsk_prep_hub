/* ---------- router ---------- */
const VIEWS=[
 ['home','হোম','家'],['guide','শুরু করো','始'],['vocab','শব্দভান্ডার','词'],['tones','পিনইন ও টোন','音'],['grammar','ব্যাকরণ','法'],
 ['listening','Listening','听'],['reading','Reading','读'],['writing','Writing','写'],['speaking','Speaking','说'],
 ['mock','মক টেস্ট','考'],['survival','চীনে দৈনন্দিন','生']];
const DESC={guide:'নতুন? কোথা থেকে শুরু করবে, প্রতিদিন কী করবে, ধাপে ধাপে',vocab:'HSK ১–৫-এর সব শব্দ: ফ্ল্যাশকার্ড, কুইজ আর বারবার রিভিশন',tones:'৪টা টোন, initials/finals, টোন বদলের নিয়ম আর শোনার ড্রিল',grammar:'HSK ১–৫-এর ৪০টি গ্রামার পয়েন্ট, বাংলায় ব্যাখ্যা',listening:'শব্দ, বাক্য, সংলাপ আর সত্য/মিথ্যা শোনার অনুশীলন',reading:'শূন্যস্থান, উত্তর মেলানো আর অনুচ্ছেদ পড়া',writing:'শব্দ সাজিয়ে বাক্য, পিনইন দেখে অক্ষর, AI দিয়ে বাক্য যাচাই',speaking:'শুনে বলো, উচ্চারণ মিলিয়ে দেখো, AI ফিডব্যাক',mock:'HSK-3-এর আসল ফরম্যাটে টাইমড পরীক্ষা',survival:'ক্যাম্পাস, ব্যাংক, খাবার, যাতায়াতের দরকারি বাক্য'};
let cleanup=[];
function route(){
  stopSay();cleanup.forEach(f=>{try{f()}catch(e){}});cleanup=[];SAYS.clear();
  const h=(location.hash||'#home').slice(1);const v=(VIEWS.find(x=>x[0]===h)||h==='practice')?h:'home';
  renderBnav(v);
  $('#nav').innerHTML=VIEWS.map(([k,t])=>`<a href="#${k}" class="${k===v?'on':''}">${t}</a>`).join('');
  const on=$('#nav a.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'});
  $('#heroSlot').innerHTML='';
  $('#verTop').innerHTML='<span class="mo">HSK</span>'+[['2','2.0'],['3','3.0']].map(([k,t])=>`<button type="button" data-ver="${k}" class="${ST.set.ver===k?'on':''}" aria-label="HSK ${t}"><span class="lg">HSK </span>${t}</button>`).join('');
  $('#lvTop').innerHTML='<span>লেভেল:</span>'+[['all','সব'],['1','১'],['2','২'],['3','৩'],['4','৪'],['5','৫']].map(([k,t])=>`<button type="button" data-lv="${k}" class="${ST.set.lv===k?'on':''}">${k==='all'?t:'<span class="lg">HSK </span>'+t}</button>`).join('');
  const app=$('#app');app.innerHTML='';app.className='wrap fade';void app.offsetWidth;
  ({practice:viewPractice,home:viewHome,guide:viewGuide,vocab:viewVocab,tones:viewTones,grammar:viewGrammar,listening:viewListening,reading:viewReading,writing:viewWriting,speaking:viewSpeaking,mock:viewMock,survival:viewSurvival})[v](app);
  {const lead=$('#app .lead');if(lead&&HOWTO[v]){let anchor=lead;const nx=lead.nextElementSibling;if(nx&&nx.classList.contains('row')&&nx.querySelector('.seg'))anchor=nx;anchor.insertAdjacentHTML('afterend',howToHTML(v))}
   if(isPhone()&&lead){lead.classList.add('clamp');if(lead.scrollHeight>lead.clientHeight+4){lead.insertAdjacentHTML('afterend','<button type="button" class="morebtn" data-more>আরও পড়ো</button>')}}}
  $$('.needs-ai').forEach(el=>el.hidden=!sampleCap);
  if(h!==v||!location.hash)window.scrollTo(0,0);
}
addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
/* mouse wheel scrolls horizontal strips sideways */
document.addEventListener('wheel',e=>{const el=e.target.closest('nav.tabs,.seg,.hdsel,#mkNav');if(!el||el.scrollWidth<=el.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;el.scrollLeft+=e.deltaY;e.preventDefault()},{passive:false});

/* ---------- settings ---------- */
$('#setBtn').addEventListener('click',()=>{
  openDlg(`<h2>সেটিংস</h2>
  <label class="toggle"><input type="checkbox" id="sPy" ${ST.set.py?'checked':''}> পিনইন দেখাও</label>
  <label class="toggle"><input type="checkbox" id="sPb" ${ST.set.pb?'checked':''}> পিনইনের নিচে বাংলা উচ্চারণ দেখাও</label>
  <label class="toggle"><input type="checkbox" id="sBn" ${ST.set.bn?'checked':''}> বাংলা অর্থ দেখাও</label>
  <label class="toggle"><input type="checkbox" id="sEn" ${ST.set.en?'checked':''}> English অর্থ দেখাও</label>
  <div style="margin-top:12px"><label for="sRate">উচ্চারণের গতি: <b id="sRateV">${ST.set.rate}</b></label><input type="range" id="sRate" min="0.5" max="1.3" step="0.05" value="${ST.set.rate}" style="width:100%;accent-color:var(--red)"></div>
  ${installEvt?'<div class="row" style="margin-top:10px"><button class="btn pri sm" type="button" id="sInstall">অ্যাপ হিসেবে ইনস্টল করো</button></div>':''}<div class="row" style="margin-top:6px"><button class="btn sm" type="button" id="sTest">ভয়েস পরীক্ষা: 你好，欢迎学习汉语！</button></div>
  <p class="small muted" style="margin-top:6px">ভয়েস: ${esc(zhVoice?zhVoice.name+' ('+zhVoice.lang+')':(ttsCap?'Claude voice':'চাইনিজ ভয়েস পাওয়া যায়নি'))}</p>
  <div style="margin-top:12px"><label for="sTarget">লক্ষ্য তারিখ (HSK পরীক্ষা বা ক্লাস শুরু)</label><input type="date" id="sTarget" value="${esc(ST.set.target)}"></div>
  <div class="row" style="margin-top:16px"><button class="btn sm" type="button" id="sReset" style="color:var(--bad)">সব অগ্রগতি মুছে ফেলো</button></div>`);
  const upd=()=>{ST.set.py=$('#sPy').checked;ST.set.pb=$('#sPb').checked;ST.set.bn=$('#sBn').checked;ST.set.en=$('#sEn').checked;ST.set.rate=+$('#sRate').value;ST.set.target=$('#sTarget').value||ST.set.target;$('#sRateV').textContent=ST.set.rate;save()};
  $$('#dlgBody input').forEach(i=>i.addEventListener('change',upd));$('#sRate').addEventListener('input',upd);
  $('#sTest').addEventListener('click',()=>say('你好，欢迎学习汉语！'));
  const si=$('#sInstall');if(si)si.addEventListener('click',async()=>{try{installEvt.prompt();await installEvt.userChoice}catch(e){}installEvt=null;si.remove()});
  let armed=false;$('#sReset').addEventListener('click',e=>{if(!armed){armed=true;e.target.textContent='নিশ্চিত? আবার চাপ দাও';return}ST.srs={};ST.mocks=[];ST.stats={};ST.streak={last:0,n:0};save();e.target.textContent='মুছে ফেলা হয়েছে'});
  $('#dlg').addEventListener('close',()=>route(),{once:true});
});

/* ---------- SRS ---------- */
const INTV=[0,0,1,3,7,16,35];
const wk=w=>w.k||w.z;const srsOf=z=>ST.srs[z];
function grade(z,g){const c=ST.srs[z]||[0,0];let b=c[0];if(g===0)b=1;else if(g===1)b=Math.max(1,b);else b=Math.min(6,b+1);ST.srs[z]=[b,today()+(g===0?0:g===1?DAY:INTV[b]*DAY)];bump('vocab',g>0)}
const mastered=l=>WV().filter(w=>(l?wl(w)===l:true)&&(srsOf(wk(w))||[0])[0]>=4).length;
const dueCount=()=>WV().filter(w=>{const s=srsOf(wk(w));return s&&s[1]<=today()}).length;

/* ---------- home ---------- */
function viewHome(app){
  const ns=nextStep();const WW=WV();const di=Math.floor(Date.now()/DAY)%WW.length;const w=WW[(di*37)%WW.length];
  const days=Math.max(0,Math.ceil((new Date(ST.set.target).getTime()-today())/DAY));
  const ms=ST.mocks.filter(m=>(m.v||'2')===ST.set.ver);const best=ms.length?Math.max(...ms.map(m=>m.total)):null;
  const learned=WV().filter(w=>ST.srs[wk(w)]).length;
  $('#heroSlot').innerHTML=`<section class="hero"><div class="wrap herog">
   <div><h1>HSK ১–৫: প্রতিটা শব্দে চাইনিজ, পিনইন, বাংলা, English আর সাউন্ড</h1>
   <p class="lead herolead">এখন চলছে <b>${verName()}</b> (${V3()?'২০২৫ সালের নতুন সিলেবাস, ১৩ ডিসেম্বর ২০২৬ থেকে পরীক্ষা':'পুরনো সিলেবাস'})। শব্দ শেখা থেকে শুরু করে HSK-3-এর টাইমড মক টেস্ট পর্যন্ত সবকিছু এক জায়গায়। উপরের লাল বার থেকে HSK 2.0 আর 3.0-এর মধ্যে বদলাতে পারো।</p>
   <div class="card nextcard" style="margin:4px 0 6px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;color:var(--ink)"><div><div class="small muted">আজ তোমার পরের কাজ · ${ST.set.lv==='all'?'সব লেভেল':'HSK '+bnNum(ST.set.lv)} বাছাই করা</div><h3 style="font-size:19px;margin:2px 0 4px">${esc(ns.t)}</h3><p class="muted small" style="margin:0">${esc(ns.d)}</p></div><a class="btn pri" href="${ns.href}" data-next-go>${esc(ns.btn)} →</a></div>
   <div class="statrow">
    <div class="stat"><b>${bnNum(learned)}<small style="font-size:15px;font-weight:400">/${bnNum(WV().length)}</small></b><span>শব্দ শুরু করেছ</span></div>
    <div class="stat"><b>${bnNum(dueCount())}</b><span>আজ রিভিশন বাকি</span></div>
    <div class="stat"><b>${best==null?'—':bnNum(best)}</b><span>সেরা মক স্কোর</span></div>
    <div class="stat"><b>${bnNum(days)}</b><span>দিন বাকি লক্ষ্য তারিখে</span></div>
   </div></div>
   <div class="wod"><div class="tzrow">${[...w.z.replace(/…/g,'')].slice(0,3).map(c=>`<div class="tz"><span class="hz">${esc(c)}</span></div>`).join('')}</div>
    <div><div class="wodtag">আজকের শব্দ · ${verName()} লেভেল ${bnNum(wl(w))}</div><div class="w-py py">${pyHTML(w.p)}</div><div class="bn" style="font-size:20px">${esc(w.b)}</div><div class="en">${esc(w.e)}</div>
    <div class="row" style="margin-top:10px">${spk(w.z.replace(/…/g,''))}<button class="btn sm" type="button" id="wodMore">উদাহরণ দেখো</button></div></div></div>
  </div></section>`;
  $('#wodMore').addEventListener('click',()=>wordDetail(w));
  const isNew=Object.keys(ST.srs).length<10&&!ST.mocks.length;
  app.innerHTML=`${isNew?`<div class="card" style="border:2px solid var(--red);margin-bottom:18px"><h2>নতুন? এখান থেকে শুরু করো</h2><p>একদম শুরু থেকে HSK-5 পর্যন্ত কীভাবে পড়বে, প্রতিদিন কতক্ষণ কী করবে, সব ধাপে ধাপে লেখা আছে। প্রতিটা সেকশনের উপরেও "কীভাবে করবে?" অংশে ছোট নির্দেশনা পাবে।</p><a class="btn pri" href="#guide">শেখার গাইড দেখো</a></div>`:''}
  <h2>কোন লেভেল অনুশীলন করবে? <span class="lv" style="font-size:15px;vertical-align:middle">${verName()}</span></h2><p class="lead">একটা বেছে নিলে শব্দভান্ডার, ব্যাকরণ, Listening, Reading, Writing আর Speaking-এ শুধু সেই লেভেলের জিনিস আসবে। উপরের লাল বার থেকেও যেকোনো সময় বদলাতে পারবে। প্রতিটা লেভেলে আগের লেভেলের শব্দগুলো বাদ দিয়ে শুধু নতুন শব্দ দেখানো হয়। পরীক্ষায় অবশ্য নিচের লেভেলের শব্দগুলোও জানা লাগবে।</p>
  <div class="lvpick">${[1,2,3,4,5].map(l=>{const tot=WV().filter(x=>wl(x)===l).length;return `<button type="button" class="card ${ST.set.lv===String(l)?'on':''}" data-lv="${l}" data-go="vocab"><b>HSK ${bnNum(l)}</b><span class="small" style="display:block;margin-bottom:2px">${bnNum(tot)}টি নতুন শব্দ${l>1?` <span class="muted">(১${l>2?'–'+bnNum(l):'+২'} মিলিয়ে ${bnNum(WV().filter(x=>wl(x)<=l).length)}টি)</span>`:''}</span><span class="muted small">${bnNum(S.filter(x=>cl(x)===l).length)}টি বাক্য · ${bnNum(GR.filter(x=>x.l===l).length)}টি গ্রামার</span></button>`}).join('')}</div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));margin-bottom:22px">
   <div class="card"><h3>লেভেল অনুযায়ী আয়ত্ত করা শব্দ</h3><p class="small muted">প্রতিটা লেভেলে শুধু সেই লেভেলের নতুন শব্দ গোনা হয়েছে। ফ্ল্যাশকার্ডে চারবার ঠিক বললে শব্দটা "আয়ত্ত" ধরা হয়।</p>
   ${[1,2,3,4,5].map(l=>{const tot=WV().filter(x=>wl(x)===l).length,m=mastered(l);return `<div class="mrow" style="margin-top:10px"><span>HSK ${bnNum(l)}</span><div class="meter"><i style="width:${tot?m/tot*100:0}%"></i></div><span>${bnNum(m)}/${bnNum(tot)}</span></div>`}).join('')}
   <div class="row" style="margin-top:16px"><a class="btn pri" href="#vocab">${dueCount()?'আজকের রিভিশন শুরু করো':'নতুন শব্দ শেখো'}</a><span class="pill">টানা ${bnNum(ST.streak.n||0)} দিন</span></div></div>
   <div class="card"><h3>মক টেস্টের ইতিহাস</h3>${ST.mocks.length?`<div class="scroll"><table><thead><tr><th>তারিখ</th><th>সংস্করণ</th><th class="num">শোনা</th><th class="num">পড়া</th><th class="num">লেখা</th><th class="num">মোট</th></tr></thead><tbody>${ST.mocks.slice(-5).reverse().map(m=>`<tr><td>${esc(new Date(m.d).toLocaleDateString('bn-BD'))}</td><td>${m.v==='3'?'3.0':'2.0'}</td><td class="num">${bnNum(m.l)}</td><td class="num">${bnNum(m.r)}</td><td class="num">${bnNum(m.w)}</td><td class="num"><b class="${m.v==='3'?'':m.total>=180?'pass':'fail'}">${bnNum(m.total)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="muted">এখনো কোনো মক টেস্ট দাওনি। সপ্তাহে অন্তত একটা দিলে বোঝা যাবে কোথায় দুর্বলতা আছে।</p>`}<a class="btn" href="#mock" style="margin-top:12px">মক টেস্ট দাও</a></div>
  </div>
  <h2>সব সেকশন</h2><p class="lead">যেকোনো লেখার পাশের স্পিকার বাটনে চাপ দিলে চাইনিজ উচ্চারণ শুনতে পাবে। পিনইন, বাংলা বা English লুকাতে চাইলে উপরের সেটিংসে যাও।</p>
  <div class="grid">${VIEWS.slice(1).map(([k,t,i])=>`<a class="card sec" href="#${k}"><div class="ico">${i}</div><h3>${t}</h3><p class="muted small" style="margin:0">${DESC[k]}</p></a>`).join('')}</div>`;
}

/* ---------- vocab ---------- */
let vMode='list',vLim=60;
function viewVocab(app){
  app.innerHTML=`<h1>শব্দভান্ডার <span class="lv" style="font-size:16px;vertical-align:middle">${verName()}</span></h1><p class="lead">${verName()}-এর লেভেল ১–৫-এ মোট ${bnNum(WV().length)}টি শব্দ। ফ্ল্যাশকার্ডে ভুল করা শব্দ বেশি বেশি ফিরে আসবে, আর যেগুলো পারো সেগুলো কয়েক দিন পরপর আসবে।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}<div class="seg" id="vm">${[['list','তালিকা'],['flash','ফ্ল্যাশকার্ড'],['quiz','কুইজ']].map(([k,t])=>`<button type="button" data-m="${k}" class="${vMode===k?'on':''}">${t}</button>`).join('')}</div></div><div id="vbody"></div>`;
  $('#vm').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;vMode=b.dataset.m;route();reveal($('#vbody'))});
  const body=$('#vbody');const pool=WV().filter(w=>lvOK(wl(w)));
  if(vMode==='list')vocabList(body,pool);else if(vMode==='flash')vocabFlash(body,pool);else vocabQuiz(body,pool);
}
function vocabList(body,pool){
  body.innerHTML=`<input type="search" id="vq" placeholder="খোঁজো: 学习, xuexi, study, পড়া…" aria-label="শব্দ খোঁজো" style="margin-bottom:14px"><p class="small muted" id="vc"></p><div class="wl" id="wl"></div>`;
  const draw=()=>{const q=$('#vq').value.trim().toLowerCase();const qp=plain(q);
    const list=pool.filter(w=>!q||w.z.includes(q)||plain(w.p).includes(qp)||w.e.toLowerCase().includes(q)||w.b.includes(q));
    $('#vc').textContent=`${bnNum(list.length)}টি শব্দ`;
    const lim=vLim;$('#wl').innerHTML=list.slice(0,lim).map(w=>{const s=srsOf(wk(w));return `<div class="wi" role="button" tabindex="0" data-w="${esc(wk(w))}"><span class="hz">${esc(w.z.replace(/……/g,'…'))}</span><span class="m"><span class="py">${pyHTML(w.p)}</span><br><span class="bn">${esc(w.b)}</span><br><span class="en">${esc(w.e)}</span></span><span style="display:grid;gap:8px;justify-items:center">${spk(w.z.replace(/…/g,''),'sm')}<span class="dot ${s?'b'+s[0]:''}" title="অগ্রগতি"></span></span></div>`}).join('')+(list.length>lim?`<button type="button" class="btn" id="vMore" style="grid-column:1/-1">আরও দেখাও (বাকি ${bnNum(list.length-lim)}টি)</button>`:'');const vm=$('#vMore');if(vm)vm.addEventListener('click',()=>{vLim+=120;draw()})};
  $('#vq').addEventListener('input',()=>{vLim=60;draw()});vLim=60;draw();
  $('#wl').addEventListener('click',e=>{if(e.target.closest('[data-say]'))return;const c=e.target.closest('[data-w]');if(c)wordDetail(KMAP.get(c.dataset.w))});
  $('#wl').addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest('[data-w]');if(c)wordDetail(KMAP.get(c.dataset.w))}});
}
function vocabFlash(body,pool){
  const t=today();
  const due=shuffle(pool.filter(w=>{const s=srsOf(wk(w));return s&&s[1]<=t}));
  const fresh=pool.filter(w=>!srsOf(wk(w))).slice(0,10);
  let q=[...due,...fresh];let done=0;const total=q.length;
  if(!q.length){body.innerHTML=`<div class="card fc"><h2>আজকের সব কার্ড শেষ!</h2><p class="muted">এই লেভেলে আজ রিভিশনের কিছু বাকি নেই। লেভেল বদলাও বা কুইজ দাও।</p></div>`;return}
  const show=()=>{
    if(!q.length){body.innerHTML=`<div class="card fc"><h2>সেশন শেষ</h2><p>${bnNum(total)}টি কার্ড রিভিশন হয়েছে। কাল আবার এসো, তখন বাকি কার্ডগুলো আসবে।</p><button class="btn pri" type="button" id="again">আরও ১০টা নতুন শব্দ</button></div>`;$('#again').addEventListener('click',()=>vocabFlash(body,pool));return}
    const w=q[0];const ex=examplesFor(w.z,1)[0];
    body.innerHTML=`<div class="card fc"><div class="prog"><span>${bnNum(done)}/${bnNum(total)}</span><span>${srsOf(wk(w))?'রিভিশন':'নতুন শব্দ'} · লেভেল ${bnNum(wl(w))}</span></div>
    <div class="tzrow">${[...w.z.replace(/…/g,'')].slice(0,4).map(c=>`<div class="tz"><span class="hz">${esc(c)}</span></div>`).join('')}</div>
    <div class="row" style="justify-content:center">${spk(w.z.replace(/…/g,''))}<button class="btn pri" type="button" id="flip">উত্তর দেখো</button></div>
    <div class="back" id="back" hidden><div class="big-py py">${pyHTML(w.p)}</div><div class="bn" style="font-size:21px">${esc(w.b)}</div><div class="en">${esc(w.e)}</div>
    <p class="small muted" style="margin-top:12px">নিজেকে জিজ্ঞেস করো: অর্থ আর উচ্চারণ দুটোই কি মনে ছিল?</p>
    <div class="row" id="gradeRow" style="justify-content:center"><button class="btn" type="button" data-g="0">ভুলে গেছি</button><button class="btn" type="button" data-g="1">কষ্ট করে মনে পড়ল</button><button class="btn pri" type="button" data-g="2">পারি</button></div>
    ${ex?`<div class="ex" style="text-align:left;margin-top:12px">${spk(ex.z,'sm')}<div>${pyWrap(tokHTML(ex,{hl:w.z}))}${trHTML(ex)}</div></div>`:''}</div></div>`;
    $('#flip').addEventListener('click',()=>{$('#back').hidden=false;$('#flip').hidden=true;say(w.z.replace(/…/g,''));reveal($('#gradeRow'))});
    $$('[data-g]',body).forEach(b=>b.addEventListener('click',()=>{const g=+b.dataset.g;grade(wk(w),g);q.shift();if(g===0)q.push(w);else done++;show()}));
  };show();
}
function vocabQuiz(body,pool){
  let mode='zh2m';
  const start=()=>{
    const qs=sampleN(pool,10);let i=0,score=0;
    const ask=()=>{
      if(i>=qs.length){bump('vocabquiz',true);body.innerHTML=`<div class="card fc"><h2>স্কোর: ${bnNum(score)}/${bnNum(qs.length)}</h2><p class="muted">${score>=8?'দারুণ! পরের লেভেলে যাও।':score>=5?'ভালো হচ্ছে, ভুলগুলো ফ্ল্যাশকার্ডে আবার দেখো।':'চিন্তা নেই, আগে ফ্ল্যাশকার্ডে শব্দগুলো শিখে নাও।'}</p><button class="btn pri" type="button" id="qa">আবার ১০টা প্রশ্ন</button></div>`;$('#qa').addEventListener('click',start);return}
      const w=qs[i];const opts=shuffle([w,...sampleN(pool.filter(x=>x.z!==w.z&&x.b!==w.b),3)]);
      const label=x=>mode==='m2zh'?`<span class="hz">${esc(x.z)}</span>`:`<span class="bn">${esc(x.b)}</span><br><span class="en small">${esc(x.e)}</span>`;
      const prompt=mode==='zh2m'?`<div class="tzrow" style="--s:110px">${[...w.z.replace(/…/g,'')].slice(0,4).map(c=>`<div class="tz"><span class="hz">${esc(c)}</span></div>`).join('')}</div>${ST.set.py?`<div class="big-py py">${pyHTML(w.p)}</div>`:''}`
        :mode==='m2zh'?`<div class="bn" style="font-size:24px">${esc(w.b)}</div><div class="en">${esc(w.e)}</div>`
        :`<p class="muted">শুনে অর্থ বাছাই করো</p><div class="row" style="justify-content:center">${spk(w.z.replace(/…/g,''))}</div>`;
      body.innerHTML=`<div class="card fc"><div class="prog"><span>প্রশ্ন ${bnNum(i+1)}/${bnNum(qs.length)}</span><span>স্কোর ${bnNum(score)}</span></div>${prompt}<div class="opts">${opts.map((o,k)=>`<button class="opt" type="button" data-k="${k}">${label(o)}</button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
      if(mode==='au2m')say(w.z.replace(/…/g,''));
      $$('.opt',body).forEach(b=>b.addEventListener('click',()=>{const o=opts[+b.dataset.k];const ok=o===w;if(ok)score++;bump('vocabquiz',ok);
        $$('.opt',body).forEach((x,k)=>{x.disabled=true;if(opts[k]===w)x.classList.add('ok')});if(!ok)b.classList.add('bad');
        const fb=$('#fb');fb.className='fb show '+(ok?'ok':'bad');fb.innerHTML=`<div class="row">${spk(w.z.replace(/…/g,''),'sm')}<span class="hz" style="font-size:24px">${esc(w.z)}</span><span class="py">${pyHTML(w.p)}</span><span class="bn">${esc(w.b)}</span></div><button class="btn pri" type="button" id="nx" style="margin-top:10px">পরের প্রশ্ন</button>`;
        if(!ok){const s=srsOf(wk(w));if(s){s[0]=1;s[1]=today();save()}}
        $('#nx').addEventListener('click',()=>{i++;ask();reveal($('#vbody'))});buzz(ok);reveal($('#fb'));$('#nx').focus({preventScroll:true})}));
    };ask();
  };
  body.innerHTML=`<div class="row" style="margin-bottom:14px"><div class="seg" id="qm">${[['zh2m','চাইনিজ → অর্থ'],['m2zh','অর্থ → চাইনিজ'],['au2m','শুনে → অর্থ']].map(([k,t])=>`<button type="button" data-q="${k}" class="${k===mode?'on':''}">${t}</button>`).join('')}</div></div><div id="qz"></div>`;
  const qz=$('#qz');const orig=body;body=qz;
  $('#qm').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;mode=b.dataset.q;$$('#qm button').forEach(x=>x.classList.toggle('on',x===b));start()});
  start();
}
