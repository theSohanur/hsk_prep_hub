/* ---------- tones & pinyin ---------- */
const TSET=[['ma','妈麻马骂'],['ba','八拔把爸'],['yi','衣姨椅意'],['wu','屋无五雾'],['tang','汤糖躺烫'],['shi','诗十使是'],['fei','飞肥匪费'],['qi','七骑起气'],['tong','通同桶痛'],['yan','烟盐眼燕'],['guo','锅国果过'],['jiao','交嚼脚叫']];
const MARK={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù'};
function addTone(s,t){for(const v of ['a','e','ou'])if(s.includes(v)){const c=v[0];return s.replace(c,MARK[c][t-1])}const vs=[...s].map((c,i)=>[c,i]).filter(([c])=>'aeiou'.includes(c));if(!vs.length)return s;const[c,i]=vs[vs.length-1];return s.slice(0,i)+MARK[c][t-1]+s.slice(i+1)}
const INITS=[['b','八','প (বাতাস ছাড়া, নরম)'],['p','爬','প-এর সাথে জোরে বাতাস (ফ নয়)'],['m','妈','ম'],['f','飞','ইংরেজি f'],['d','大','ত আর দ-এর মাঝামাঝি'],['t','他','থ (বাতাসসহ ত)'],['n','你','ন'],['l','来','ল'],['g','哥','ক আর গ-এর মাঝামাঝি'],['k','课','খ (বাতাসসহ ক)'],['h','喝','গলার পেছন থেকে খ/হ'],['j','鸡','জ/চ, জিভের ডগা নিচের দাঁতে'],['q','七','ছ, হাসিমুখে, জিভ নিচের দাঁতে'],['x','西','শ, হাসিমুখে, জিভ নিচের দাঁতে'],['zh','知','জ, জিভ উল্টে তালুতে'],['ch','吃','চ/ছ, জিভ উল্টে, বাতাসসহ'],['sh','是','শ, জিভ উল্টে'],['r','热','র আর ঝ-এর মাঝামাঝি, জিভ উল্টে'],['z','字','দ্জ (বাতাস ছাড়া ৎস)'],['c','菜','ৎস, cats-এর ts-এর মতো'],['s','四','স'],['y','一','ই / য়'],['w','五','উ / ও']];
const FINS=[['a','他','আ'],['o / uo','我','উও'],['e','喝','গলার পেছনে আ-উ (অ্য)'],['i','一','ই (zhi/chi/shi/zi/ci/si-তে অস্পষ্ট)'],['u','五','উ'],['ü','女','ই বলতে বলতে ঠোঁট গোল'],['ai','爱','আই'],['ei','飞','এই'],['ao','好','আও'],['ou','狗','ওউ'],['an','三','আন'],['en','人','অ্যান/এন'],['ang','忙','আং'],['eng','冷','অং'],['ong','中','উং'],['ia','家','ইয়া'],['ie','谢','ইয়ে'],['iu','九','ইয়োউ'],['ian','天','ইয়েন (ইয়ান নয়)'],['in','新','ইন'],['ing','星','ইং'],['ui','对','উয়েই'],['uan','晚','উয়ান'],['un','春','উন'],['üe','学','উয়ে (ü দিয়ে)'],['er','二','আর, জিভ উল্টে']];
const SANDHI=[
 {t:'৩য় টোন + ৩য় টোন → প্রথমটা ২য় টোন',d:'পরপর দুটো ৩য় টোন থাকলে প্রথমটা ২য় টোনের মতো উচ্চারণ হয়। লেখায় চিহ্ন বদলায় না।',ex:[['你好','nǐ hǎo → ní hǎo'],['可以','kě yǐ → ké yǐ'],['很好','hěn hǎo → hén hǎo']]},
 {t:'不 (bù) → ৪র্থ টোনের আগে bú',d:'不-এর পরের শব্দ ৪র্থ টোনে হলে 不 হয়ে যায় ২য় টোন। বাকি সব ক্ষেত্রে bù।',ex:[['不是','bú shì'],['不对','bú duì'],['不好','bù hǎo']]},
 {t:'一 (yī) → ৪র্থ টোনের আগে yí, অন্যগুলোর আগে yì',d:'একা বললে, গুনতে গেলে বা ক্রমবাচক হলে (第一, 十一) yī থাকে।',ex:[['一个','yí ge'],['一起','yì qǐ'],['第一','dì yī']]},
 {t:'হাফ ৩য় টোন',d:'৩য় টোনের পরে ১ম, ২য় বা ৪র্থ টোন এলে ৩য় টোনটা শুধু নিচে নামে, আর উপরে ওঠে না। আসলে ৩য় টোন বেশিরভাগ সময় এভাবেই উচ্চারিত হয়।',ex:[['好吃','hǎo chī'],['老师','lǎo shī'],['晚饭','wǎn fàn']]},
 {t:'নিউট্রাল টোন (হালকা টোন)',d:'কিছু সিলেবল খুব হালকা আর ছোট করে বলা হয়, সেগুলোর কোনো টোন চিহ্ন থাকে না। যেমন 吗, 呢, 吧, 的, 了 আর শব্দের দ্বিতীয় অংশ (妈妈, 谢谢)।',ex:[['妈妈','mā ma'],['谢谢','xiè xie'],['朋友','péng you']]}];
let tMode='learn',tIdx=0;
function viewTones(app){
  app.innerHTML=`<h1>পিনইন ও টোন ল্যাব</h1><p class="lead">চীনা ভাষায় একই সিলেবল টোন বদলালে অর্থও বদলে যায়: mā (মা), má (শণ), mǎ (ঘোড়া), mà (বকা দেওয়া)। পিনইনের রং দেখে টোন চেনা যাবে: <span class="t1">১ম</span>, <span class="t2">২য়</span>, <span class="t3">৩য়</span>, <span class="t4">৪র্থ</span>, <span class="t5">নিউট্রাল</span>।</p>
  <div class="seg" id="tm" style="margin-bottom:16px">${[['learn','শেখো'],['chart','Initials ও Finals'],['drill','শোনার ড্রিল']].map(([k,t])=>`<button type="button" data-t="${k}" class="${tMode===k?'on':''}">${t}</button>`).join('')}</div><div id="tb"></div>`;
  $('#tm').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;tMode=b.dataset.t;route();reveal($('#tb'))});
  const tb=$('#tb');
  if(tMode==='learn'){
    const TDESC=[['১ম টোন','উঁচু, সমান (৫-৫)। গান টানার মতো'],['২য় টোন','নিচ থেকে উপরে ওঠে (৩-৫)। "কী?" প্রশ্নের মতো'],['৩য় টোন','নিচে নেমে আবার উঠে (২-১-৪)'],['৪র্থ টোন','উঁচু থেকে জোরে নিচে (৫-১)। ধমকের মতো']];
    tb.innerHTML=`<div class="card" id="tTop"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">৪টা টোনের আকার: <span class="py" id="tSyl"></span></h2>
      <div class="row"><button class="btn sm" type="button" id="tPrev" aria-label="আগের সিলেবল">← আগের</button><span class="pill" id="tCnt"></span><button class="btn sm pri" type="button" id="tNext" aria-label="পরের সিলেবল">পরের →</button></div></div>
    <p class="muted small" style="margin-top:6px">১ থেকে ৫ হলো গলার স্বরের উচ্চতা (৫ = সবচেয়ে উঁচু)। প্রতিটা ঘরে চাপ দিয়ে শোনো আর নকল করো। তারপর "পরের" চাপো, বা নিচের তালিকা থেকে যেকোনো সিলেবল বেছে নাও।</p>
    <div class="fig" id="tfig" style="min-height:240px"><svg id="tsvg" role="img" aria-label="চারটি টোনের রেখাচিত্র"></svg></div>
    <div class="toneg" id="tCells" style="margin-top:12px"></div>
    <div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn" type="button" id="tAll">▶ চারটা পরপর শোনো</button><button class="btn pri" type="button" id="tNext2">পরের সিলেবল →</button></div></div>
    <div class="card" style="margin-top:16px"><h2>একই সিলেবল, চার টোন</h2><p class="muted small">যেকোনো ঘরে চাপ দিলে শুনতে পাবে, আর সেই সিলেবলটা উপরের চার্টেও চলে আসবে। শুধু টোন বদলালে অক্ষর আর অর্থ কীভাবে বদলায়, খেয়াল করো।</p>
    <div class="scroll"><table><tbody id="tRows">${TSET.map(([s,cs],r)=>`<tr data-row="${r}"><th><button type="button" class="btn sm py" data-pickrow="${r}" title="উপরে দেখাও">${s}</button></th>${[...cs].map((c,k)=>`<td><button type="button" class="tcell" data-sayz="${c}" data-pickrow="${r}" style="width:100%"><span class="hz">${c}</span><b class="t${k+1}" style="font-size:17px">${addTone(s,k+1)}</b></button></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
    <div class="card" style="margin-top:16px"><h2>টোন বদলের নিয়ম</h2>${SANDHI.map(r=>`<div class="ex" style="grid-template-columns:minmax(0,1fr)"><div><h3>${esc(r.t)}</h3><p class="muted">${esc(r.d)}</p><div class="row">${r.ex.map(([z,p])=>`<button type="button" class="tcell" data-sayz="${z}"><span class="hz">${z}</span><span class="py">${esc(p)}</span></button>`).join('')}</div></div></div>`).join('')}</div>`;
    const svg=$('#tsvg');
    const cur=()=>TSET[tIdx];
    const draw=()=>{const Wd=svg.clientWidth,H=svg.clientHeight;if(!Wd)return;const pad=34,cw=(Wd-pad-10)/4;const y=v=>14+(5-v)/4*(H-44);const s0=cur()[0];
      const shapes=[[5,5,5],[3,4,5],[2,1,4],[5,3,1]];let s='';
      for(let v=1;v<=5;v++)s+=`<line x1="${pad}" x2="${Wd-6}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pad-10}" y="${y(v)+5}" text-anchor="end" font-size="13" fill="var(--mute)">${bnNum(v)}</text>`;
      shapes.forEach((sh,k)=>{const x0=pad+cw*k+cw*.18,x1=pad+cw*(k+1)-cw*.18;const xm=(x0+x1)/2;const d=k===2?`M${x0},${y(sh[0])} Q${xm},${y(sh[1])+28} ${x1},${y(sh[2])}`:`M${x0},${y(sh[0])} Q${xm},${y(sh[1])} ${x1},${y(sh[2])}`;
        s+=`<path d="${d}" fill="none" stroke="var(--t${k+1})" stroke-width="5" stroke-linecap="round"/><text x="${xm}" y="${H-6}" text-anchor="middle" font-size="${Wd<520?13:15}" fill="var(--t${k+1})" font-weight="700">${addTone(s0,k+1)}</text>`});
      svg.innerHTML=s};
    const drawTop=()=>{const[s,cs]=cur();$('#tSyl').textContent=s;$('#tCnt').textContent=`${bnNum(tIdx+1)}/${bnNum(TSET.length)}`;
      $('#tCells').innerHTML=[...cs].map((c,k)=>`<button type="button" class="tcell" data-sayz="${c}"><span class="hz" style="font-size:30px">${c}</span><span><b class="t${k+1} py" style="font-size:20px">${addTone(s,k+1)}</b><br><span class="bn small">${TDESC[k][0]}</span><br><span class="small muted">${TDESC[k][1]}</span></span></button>`).join('');
      $$('#tRows tr').forEach(tr=>tr.style.background=+tr.dataset.row===tIdx?'var(--redsoft)':'');draw()};
    const go=d=>{tIdx=(tIdx+d+TSET.length)%TSET.length;drawTop()};
    $('#tPrev').addEventListener('click',()=>go(-1));$('#tNext').addEventListener('click',()=>go(1));$('#tNext2').addEventListener('click',()=>{go(1);$('#tTop').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
    $('#tAll').addEventListener('click',async()=>{const cs=[...cur()[1]];for(const c of cs){const ok=await say(c,{rate:0.75});if(!ok)break;await new Promise(r=>setTimeout(r,350))}});
    $('#tRows').addEventListener('click',e=>{const b=e.target.closest('[data-pickrow]');if(!b)return;tIdx=+b.dataset.pickrow;drawTop();if(!b.dataset.sayz)$('#tTop').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
    const kh=e=>{if(e.target.closest('input,textarea'))return;if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};document.addEventListener('keydown',kh);cleanup.push(()=>document.removeEventListener('keydown',kh));
    const ro=new ResizeObserver(draw);ro.observe(svg);cleanup.push(()=>ro.disconnect());drawTop();
  } else if(tMode==='chart'){
    tb.innerHTML=`<div class="note" style="margin-bottom:14px">বাংলায় দেওয়া উচ্চারণগুলো শুধু কাছাকাছি ধারণা দেওয়ার জন্য। আসল উচ্চারণ শুনে নকল করাটাই সবচেয়ে ভালো উপায়। প্রতিটা ঘরে চাপ দিলে উদাহরণ অক্ষরটা শুনতে পাবে।</div>
    <div class="card"><h2>Initials (শুরুর ধ্বনি)</h2><p class="muted small">j, q, x-এর পরে u লেখা থাকলে সেটা আসলে ü (যেমন 去 qù)। আর zh/ch/sh বনাম z/c/s-এ জিভ উল্টানো আর না উল্টানোর পার্থক্যটা খুব গুরুত্বপূর্ণ।</p>
    <div class="toneg">${INITS.map(([p,c,h])=>`<button type="button" class="tcell" data-sayz="${c}"><b class="py">${p}</b><span><span class="hz">${c}</span><br><span class="small muted">${esc(h)}</span></span></button>`).join('')}</div></div>
    <div class="card" style="margin-top:16px"><h2>Finals (শেষের ধ্বনি)</h2><div class="toneg">${FINS.map(([p,c,h])=>`<button type="button" class="tcell" data-sayz="${c}"><b class="py" style="min-width:52px">${p}</b><span><span class="hz">${c}</span><br><span class="small muted">${esc(h)}</span></span></button>`).join('')}</div></div>`;
  } else toneDrill(tb);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sayz]');if(b)say(b.dataset.sayz)});
function toneDrill(tb){
  let kind='single',score=0,n=0;
  const pats=()=>{const m=new Map();W.forEach(w=>{const s=w.p.split(' ');if(s.length===2&&!w.z.includes('…')){const k=s.map(toneOf).join('-');if(!m.has(k))m.set(k,[]);m.get(k).push(w)}});return m};
  const PM=pats();const bnT=t=>t===5?'হালকা':bnNum(t);
  const ask=()=>{
    let html,correct,opts,audio,ansHTML;
    if(kind==='single'){const[s,cs]=pick(TSET);const t=1+(Math.random()*4|0);audio=cs[t-1];correct=String(t);opts=['1','2','3','4'];ansHTML=`<span class="hz" style="font-size:28px">${cs[t-1]}</span> <b class="t${t} py" style="font-size:22px">${addTone(s,t)}</b>`}
    else{const keys=[...PM.keys()];const k=pick(keys);const w=pick(PM.get(k));audio=w.z;correct=k;opts=shuffle([k,...sampleN(keys.filter(x=>x!==k),3)]);ansHTML=`<span class="hz" style="font-size:28px">${esc(w.z)}</span> <span class="py" style="font-size:20px">${pyHTML(w.p)}</span> <span class="bn">${esc(w.b)}</span>`}
    tb.innerHTML=`<div class="row" style="margin-bottom:14px"><div class="seg" id="dk"><button type="button" data-k="single" class="${kind==='single'?'on':''}">একটা অক্ষরের টোন</button><button type="button" data-k="word" class="${kind==='word'?'on':''}">দুই সিলেবলের শব্দ</button></div></div>
    <div class="card fc"><div class="prog"><span>স্কোর ${bnNum(score)}/${bnNum(n)}</span><span>${kind==='single'?'কোন টোন শুনলে?':'টোনের ধরনটা কী?'}</span></div>
    <div class="row" style="justify-content:center;margin:10px 0">${spk(audio)}<button class="btn sm" type="button" id="slow">ধীরে শোনো</button></div>
    <div class="opts">${opts.map(o=>`<button class="opt" type="button" data-o="${o}" style="text-align:center">${o.split('-').map(t=>`<b class="t${t}">${bnT(+t)}</b>`).join(' + ')}${kind==='single'?` <span class="py t${o}">(${addTone('a',+o)})</span>`:''}</button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
    $('#dk').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;kind=b.dataset.k;score=0;n=0;ask()});
    $('#slow').addEventListener('click',()=>say(audio,{rate:0.55}));
    setTimeout(()=>say(audio),200);
    $$('.opt',tb).forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.o===correct;n++;if(ok)score++;bump('tones',ok);$$('.opt',tb).forEach(x=>{x.disabled=true;if(x.dataset.o===correct)x.classList.add('ok')});if(!ok)b.classList.add('bad');
      const fb=$('#fb');fb.className='fb show '+(ok?'ok':'bad');fb.innerHTML=`<div class="row">${ok?'ঠিক!':'উত্তর:'} ${ansHTML}</div><button class="btn pri" type="button" id="nx" style="margin-top:10px">পরেরটা</button>`;$('#nx').addEventListener('click',()=>{ask();reveal($('#tb .card'))});buzz(ok);reveal(fb);$('#nx').focus({preventScroll:true})}));
  };ask();
}

/* ---------- grammar ---------- */
function viewGrammar(app){
  const list=GR.filter(g=>lvOK(g.l));
  app.innerHTML=`<h1>ব্যাকরণ</h1><p class="lead">HSK ১–৫-এর মূল গ্রামার পয়েন্টগুলো বাংলায় ব্যাখ্যা করা হয়েছে। প্রতিটা উদাহরণ বাক্য শুনতে পাবে। বাক্যের যেকোনো শব্দে চাপ দিলে সেই শব্দের অর্থ দেখাবে।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}</div>
  <div class="stack">${list.map((g,i)=>`<details class="g"${i===0?' open':''}><summary><span class="lv">HSK ${bnNum(g.l)}</span><b>${esc(g.title)}</b><span class="pat">${esc(g.pat)}</span></summary><div class="gb"><p>${esc(g.bn)}</p>${ST.set.en?`<p class="en small">${esc(g.en)}</p>`:''}${g.ex.map(s=>`<div class="ex">${spk(s.z,'sm')}<div>${pyWrap(tokHTML(s,{click:true}))}${trHTML(s)}</div></div>`).join('')}</div></details>`).join('')}</div>
  <div class="card needs-ai" style="margin-top:22px" hidden><h2>শিক্ষককে প্রশ্ন করো</h2><p class="muted">যেকোনো গ্রামার নিয়ে প্রশ্ন বাংলায় লেখো। যেমন: "了 আর 过-এর পার্থক্য কী?" অথবা "把 বাক্য কখন ব্যবহার করব?"</p>
  <textarea id="gq" placeholder="তোমার প্রশ্ন…"></textarea><div class="row" style="margin-top:10px"><button class="btn pri" type="button" id="ga">জিজ্ঞেস করো</button></div><div class="ai" id="gout"></div></div>`;
  wireTokClicks(app,()=>null);
  const ga=$('#ga');if(ga)ga.addEventListener('click',()=>{const q=$('#gq').value.trim();if(!q)return;askAI(AI_SYS+'শিক্ষার্থীর প্রশ্ন: '+q+'\nদুটো ছোট উদাহরণ বাক্য দাও (চাইনিজ + পিনইন + বাংলা অর্থ)।',$('#gout'),ga)});
}
/* tap a token to see its gloss */
function wireTokClicks(root){
  root.addEventListener('click',e=>{const t=e.target.closest('.tok.click');if(!t)return;const sentEl=t.closest('.sent');const z=t.lastElementChild.textContent;const w=WMAP.get(z);
    const p=[...t.querySelectorAll('.tp>span:not(.pb)')].map(x=>x.textContent).join(' ').trim();
    if(w){wordDetail(w);return}
    toast(`${z} · ${p}${''}`);say(z)});
}

/* ---------- survival ---------- */
let svCat=-1;
const SVT=[[1,'সবচেয়ে জরুরি','১০০'],[2,'আরও কাজের','২০০'],[3,'সব','৪০০+']];
document.addEventListener('click',e=>{const b=e.target.closest('.svtick');if(!b)return;ST.sv=ST.sv||{};const z=b.dataset.z;if(ST.sv[z])delete ST.sv[z];else ST.sv[z]=1;bump('survival',!!ST.sv[z]);save();const y=scrollY;route();scrollTo(0,y)});
function viewSurvival(app){
  ST.sv=ST.sv||{};const tier=ST.set.svt||1;
  const vis=c=>c.items.filter(s=>s.l<=tier);
  const allV=SV.flatMap(vis);const done=allV.filter(s=>ST.sv[s.z]).length;
  const cats=svCat<0?SV:[SV[svCat]];
  app.innerHTML=`<h1>চীনে দৈনন্দিন চাইনিজ</h1><p class="lead">চীনে প্রতিদিন যা যা বলতে হয়, সেগুলো এখানে। প্রথমে সবচেয়ে জরুরি ১০০টা শেখো, তারপর ২০০, শেষে ৪০০+। বাক্য শুনে, জোরে বলে, পারলে ✓ চাপো।</p>
  <div class="row" style="margin-bottom:10px"><div class="seg" id="svt">${SVT.map(([k,n,c])=>`<button type="button" data-t="${k}" class="${tier===k?'on':''}">${n} · ${c}</button>`).join('')}</div></div>
  <div class="card" style="padding:12px 16px;margin-bottom:12px"><div class="row" style="justify-content:space-between;gap:10px"><b>তোমার অগ্রগতি</b><span>${bnNum(done)} / ${bnNum(allV.length)}</span></div><div class="meter" style="margin-top:8px"><i style="width:${allV.length?Math.round(done/allV.length*100):0}%"></i></div></div>
  <div class="row" style="margin-bottom:16px"><div class="seg" id="sc"><button type="button" data-c="-1" class="${svCat<0?'on':''}">সব বিভাগ</button>${SV.map((c,i)=>`<button type="button" data-c="${i}" class="${i===svCat?'on':''}">${esc(c.b)} <span class="muted small">${bnNum(vis(c).length)}</span></button>`).join('')}</div></div>
  ${cats.map(c=>`<div class="card" style="margin-bottom:14px"><h2><span class="hz">${esc(c.z)}</span> · ${esc(c.b)}</h2>${vis(c).map(s=>`<div class="ex sv${ST.sv[s.z]?' done':''}">${spk(s.z,'sm')}<div>${pyWrap(tokHTML(s,{click:true}))}${trHTML(s)}<button type="button" class="svtick" data-z="${esc(s.z)}" aria-pressed="${ST.sv[s.z]?'true':'false'}">${ST.sv[s.z]?'✓ পারি':'বলতে পারি?'}</button></div></div>`).join('')}</div>`).join('')}`;
  $('#svt').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;ST.set.svt=+b.dataset.t;save();route()});
  $('#sc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;svCat=+b.dataset.c;route()});
  wireTokClicks(app);
}
