/* ---------- question generators ---------- */
const PRON=new Set(['我','你','他','她','它','我们','您','这','那']);
const wordsByLen=(n,l)=>W.filter(w=>!w.z.includes('…')&&[...w.z].length===n&&wl(w)&&(!l||wl(w)<=l));
const sentText=t=>t.map(x=>x.z).join('');
const simpleSent=s=>!/[，“”：；、—]/.test(s.z.slice(0,-1));
function poolSent(){return byLevel(S)}
function poolDlg(){return byLevel(DLG)}
function genTF(){
  for(let tries=0;tries<30;tries++){
    const s=pick(poolSent());const truth=Math.random()<.5;
    if(truth)return{type:'tf',audio:s.z,stmt:s,ok:true,src:s};
    const idx=s.t.map((x,i)=>i).filter(i=>{const x=s.t[i];return x.p&&WMAP.has(x.z)&&!PART.has(x.z)&&!PRON.has(x.z)&&!/^[一二三四五六七八九十两几]$/.test(x.z)});
    if(!idx.length)continue;const i=pick(idx);const old=s.t[i];
    const cand=wordsByLen([...old.z].length,3).filter(w=>w.z!==old.z&&!s.z.includes(w.z));if(!cand.length)continue;
    const nw=pick(cand);const t=s.t.map((x,k)=>k===i?{z:nw.z,p:nw.p}:x);
    return{type:'tf',audio:s.z,stmt:{z:sentText(t),t,e:'',b:''},ok:false,src:s,changed:[old.z,nw.z]};
  }
  return genTF();
}
function genHear(){const s=pick(poolSent());const len=[...s.z].length;const others=sampleN(S.filter(x=>x!==s&&Math.abs([...x.z].length-len)<=4),2);const opts=shuffle([s,...others]);return{type:'hear',audio:s.z,opts:opts.map(o=>({...o,ok:o===s})),src:s}}
function genDlg(d){d=d||pick(poolDlg());return{type:'dlg',d,opts:shuffle(d.opts)}}
function genReply(d){d=d||pick(poolDlg());const others=sampleN(DLG.filter(x=>x!==d),3).map(x=>({...x.a[1],ok:false}));return{type:'reply',d,opts:shuffle([{...d.a[1],ok:true},...others])}}
function genFill(){
  for(let k=0;k<40;k++){const s=pick(poolSent());const idx=s.t.map((x,i)=>i).filter(i=>s.t[i].p&&WMAP.has(s.t[i].z)&&!PRON.has(s.t[i].z));if(!idx.length)continue;
    const i=pick(idx);const ans=s.t[i];const n=[...ans.z].length;const cand=wordsByLen(n,3).filter(w=>w.z!==ans.z&&!s.z.includes(w.z));if(cand.length<3)continue;
    return{type:'fill',s,i,opts:shuffle([{z:ans.z,p:ans.p,ok:true},...sampleN(cand,3).map(w=>({z:w.z,p:w.p,ok:false}))])}}
}
function chunkify(s){
  let toks=s.t.filter(x=>x.p);const end=s.t[s.t.length-1].p?'':s.t[s.t.length-1].z;
  let ch=[];toks.forEach(x=>{if(ch.length&&(PART.has(x.z)||x.z==='们'))ch[ch.length-1]={z:ch[ch.length-1].z+x.z,p:ch[ch.length-1].p+' '+x.p};else ch.push({...x})});
  while(ch.length>6){let bi=0,bl=1e9;for(let i=0;i<ch.length-1;i++){const l=[...ch[i].z].length+[...ch[i+1].z].length;if(l<bl){bl=l;bi=i}}ch.splice(bi,2,{z:ch[bi].z+ch[bi+1].z,p:ch[bi].p+' '+ch[bi+1].p})}
  return{chunks:ch,end};
}
function genArr(){for(let k=0;k<40;k++){const s=pick(poolSent().filter(simpleSent));if(!s)break;const{chunks,end}=chunkify(s);if(chunks.length<3)continue;let sh=shuffle(chunks.map((c,i)=>({...c,i})));if(sh.every((c,i)=>c.i===i))sh=sh.reverse();return{type:'arr',s,chunks,end,shuffled:sh}}return null}
function genPy(){
  for(let k=0;k<40;k++){const s=pick(poolSent());const idx=s.t.map((x,i)=>i).filter(i=>{const x=s.t[i];return x.p&&WMAP.has(x.z)&&[...x.z].length<=2&&!PART.has(x.z)});if(!idx.length)continue;
    const i=pick(idx);const ans=s.t[i];const cand=wordsByLen([...ans.z].length,3).filter(w=>w.z!==ans.z&&!s.z.includes(w.z));
    return{type:'py',s,i,ans,opts:shuffle([ans.z,...sampleN(cand,3).map(w=>w.z)])}}
}
function genPas(p){p=p||pick(byLevel(PAS));return{type:'pas',p}}

/* ---------- question renderer ----------
   mode 'practice': instant feedback + transcript. mode 'exam': record answer only. */
function zhOpt(o,exam){return `<span class="zh" style="font-size:20px">${esc(o.z)}</span>${!exam&&ST.set.py&&o.p?`<br><span class="py small">${pyHTML(o.p)}</span>`:''}${!exam&&o.t&&ST.set.py?`<br><span class="py small">${pyHTML(sentPy(o.t))}</span>`:''}`}
function renderQ(box,q,{mode='practice',onDone,saved,plays}={}){
  const exam=mode==='exam';let answered=false;
  const playsLeft=()=>exam?Math.max(0,2-(plays.n||0)):99;
  const audioBar=(lbl='শোনো')=>`<div class="row" style="margin:6px 0 12px"><button class="btn pri" type="button" data-play>▶ ${lbl}</button>${exam?`<span class="small muted" data-pl>সর্বোচ্চ দুইবার শোনা যাবে · বাকি ${bnNum(playsLeft())}</span>`:`<button class="btn sm" type="button" data-slow>ধীরে</button>`}</div>`;
  const playFn=async(slow)=>{
    if(exam){if(playsLeft()<=0)return;plays.n=(plays.n||0)+1;const pl=$('[data-pl]',box);if(pl)pl.textContent=`সর্বোচ্চ দুইবার শোনা যাবে · বাকি ${bnNum(playsLeft())}`}
    const rate=slow?0.6:undefined;
    if(q.type==='dlg'){await sayLines(q.d.a,rate);await new Promise(r=>setTimeout(r,400));await say('问：'+q.d.q.z,{rate})}
    else say(q.audio,{rate});
  };
  let body='';
  if(q.type==='tf')body=`<p class="muted">বাক্যটা শোনো। তারপর বলো, নিচের ★ চিহ্ন দেওয়া বাক্যটা শোনা কথার সাথে মেলে কিনা।</p>${audioBar()}<div class="card" style="background:var(--bg)">★ ${exam?`<span class="zh sent">${esc(q.stmt.z)}</span>`:pyWrap(tokHTML(q.stmt))}</div><div class="opts"><button class="opt" type="button" data-a="1">✓ মেলে (对)</button><button class="opt" type="button" data-a="0">✗ মেলে না (错)</button></div>`;
  else if(q.type==='hear')body=`<p class="muted">যে বাক্যটা শুনবে, সেটা বাছাই করো।</p>${audioBar()}<div class="opts">${q.opts.map((o,k)=>`<button class="opt" type="button" data-a="${k}">${zhOpt(o,exam)}</button>`).join('')}</div>`;
  else if(q.type==='dlg')body=`<p class="muted">সংলাপটা আর শেষের প্রশ্নটা শোনো, তারপর সঠিক উত্তর বাছাই করো।</p>${audioBar('সংলাপ শোনো')}<div class="opts">${q.opts.map((o,k)=>`<button class="opt" type="button" data-a="${k}">${zhOpt(o,exam)}${!exam&&ST.set.bn?`<br><span class="small bn">${esc(o.b)}</span>`:''}</button>`).join('')}</div>`;
  else if(q.type==='reply')body=`<p class="muted">প্রথম বাক্যের সবচেয়ে মানানসই উত্তর কোনটা?</p><div class="card" style="background:var(--bg)"><div class="row">${exam?'':spk(q.d.a[0].z,'sm')}<div>${exam?`<span class="zh sent">${esc(q.d.a[0].z)}</span>`:pyWrap(tokHTML(q.d.a[0]))}</div></div></div><div class="opts">${q.opts.map((o,k)=>`<button class="opt" type="button" data-a="${k}">${zhOpt(o,exam)}</button>`).join('')}</div>`;
  else if(q.type==='fill'){const t=q.s.t.map((x,k)=>k===q.i?{z:'（ ＿＿ ）',p:''}:x);
    body=`<p class="muted">খালি জায়গায় সঠিক শব্দটা বসাও।</p><div class="card" style="background:var(--bg)">${exam?`<span class="zh sent">${esc(sentText(t))}</span>`:pyWrap(tokHTML({t}))}</div><div class="opts">${q.opts.map((o,k)=>`<button class="opt" type="button" data-a="${k}" style="text-align:center">${zhOpt(o,exam)}</button>`).join('')}</div>`}
  else if(q.type==='pas'){const P=q.p;
    body=`<div class="card" style="background:var(--bg)">${exam?`<p class="zh" style="font-size:19px;line-height:1.9">${esc(P.t.z)}</p>`:`${pyWrap(tokHTML(P.t,{click:true}))}<div class="row" style="margin-top:8px">${spk(P.t.z,'sm')}<button class="btn sm" type="button" data-trx>অনুবাদ দেখো</button></div><div data-trbox hidden>${trHTML(P.t)}</div>`}</div>
    ${P.qs.map((qq,qi)=>`<div style="margin-top:16px" data-qi="${qi}"><b class="zh" style="font-size:18px">${bnNum(qi+1)}. ${esc(qq.q.z)}</b>${!exam&&ST.set.bn?` <span class="small muted">(${esc(qq.q.b)})</span>`:''}<div class="opts">${qq.opts.map((o,k)=>`<button class="opt" type="button" data-pa="${qi}:${k}">${zhOpt(o,exam)}</button>`).join('')}</div></div>`).join('')}`}
  else if(q.type==='arr')body=`<p class="muted">টুকরোগুলোতে চাপ দিয়ে সঠিক ক্রমে সাজাও। ভুল হলে বসানো টুকরোতে চাপ দিলে আবার ফিরে যাবে।</p><div class="chips target" data-tgt aria-label="তোমার বাক্য"></div><div class="chips" data-src style="margin-top:10px;border-color:transparent"></div><div class="row" style="margin-top:12px">${exam?'':'<button class="btn pri" type="button" data-chk>যাচাই করো</button>'}<button class="btn sm" type="button" data-clr>মুছে আবার সাজাও</button></div>`;
  else if(q.type==='py'){const t=q.s.t.map((x,k)=>k===q.i?{z:'＿',p:''}:x);
    body=`<p class="muted">পিনইন দেখে খালি জায়গার চাইনিজ অক্ষর লেখো (চাইনিজ কিবোর্ড লাগবে), অথবা অপশন থেকে বাছাই করো।</p><div class="card" style="background:var(--bg)"><span class="zh sent">${esc(sentText(t.slice(0,q.i)))}<span class="py" style="font-size:.8em;color:var(--red);font-weight:700">（${esc(q.ans.p)}）＿</span>${esc(sentText(t.slice(q.i+1)))}</span></div>
    <div class="row" style="margin-top:12px"><input type="text" data-pyin placeholder="অক্ষর লেখো, যেমন 学习" style="max-width:240px" lang="zh-CN"><button class="btn ${exam?'':'pri'}" type="button" data-pychk>${exam?'উত্তর রাখো':'যাচাই করো'}</button><button class="btn sm" type="button" data-pyopt>অপশন দেখাও</button></div><div class="opts" data-pyopts hidden>${q.opts.map(o=>`<button class="opt" type="button" data-pz="${esc(o)}" style="text-align:center"><span class="hz">${esc(o)}</span></button>`).join('')}</div>`}
  box.innerHTML=body+`<div class="fb" data-fb></div>`;
  const pb=$('[data-play]',box);if(pb)pb.addEventListener('click',()=>playFn(false));const sb=$('[data-slow]',box);if(sb)sb.addEventListener('click',()=>playFn(true));
  if(!exam&&pb)setTimeout(()=>playFn(false),250);
  const fbEl=$('[data-fb]',box);
  const transcript=()=>{
    if(q.type==='tf')return `<div class="ex">${spk(q.audio,'sm')}<div>${pyWrap(tokHTML(q.src))}${trHTML(q.src)}</div></div>${q.ok?'':`<p class="small">বদলানো শব্দ: <span class="zh">${esc(q.changed[0])}</span> → <span class="zh">${esc(q.changed[1])}</span></p>`}`;
    if(q.type==='hear')return `<div class="ex">${spk(q.audio,'sm')}<div>${pyWrap(tokHTML(q.src))}${trHTML(q.src)}</div></div>`;
    if(q.type==='dlg')return q.d.a.map(l=>`<div class="dline"><span class="who ${l.s==='B'?'b':''}">${l.s}</span><div>${pyWrap(tokHTML(l))}${trHTML(l)}</div></div>`).join('')+`<div class="dline"><span class="who">问</span><div>${pyWrap(tokHTML(q.d.q))}${trHTML(q.d.q)}</div></div>`;
    if(q.type==='reply')return q.d.a.map(l=>`<div class="dline"><span class="who ${l.s==='B'?'b':''}">${l.s}</span><div>${pyWrap(tokHTML(l))}${trHTML(l)}</div></div>`).join('');
    if(q.type==='fill'||q.type==='py'||q.type==='arr')return `<div class="ex">${spk(q.s.z,'sm')}<div>${pyWrap(tokHTML(q.s))}${trHTML(q.s)}</div></div>`;
    return '';
  };
  const finish=(ok,ans)=>{answered=true;if(exam){onDone&&onDone(ok,ans);return}
    fbEl.className='fb show '+(ok?'ok':'bad');fbEl.innerHTML=`<div class="row" style="justify-content:space-between"><b>${ok?'ঠিক উত্তর!':'ভুল হয়েছে।'}</b><button class="btn pri" type="button" data-next>পরের প্রশ্ন →</button></div>${transcript()}`;
    $('[data-next]',box).addEventListener('click',()=>{onDone&&onDone(ok,ans,true);reveal(box.closest('.card'))});$('[data-next]',box).focus({preventScroll:true});buzz(ok);reveal($('[data-next]',box));onDone&&onDone(ok,ans,false)};
  const markOpts=(btn,correctIdx,chosen)=>{const os=$$('.opt[data-a]',box);if(exam){os.forEach(x=>x.classList.remove('ok'));btn.classList.add('ok');return}os.forEach((x,k)=>{x.disabled=true;if(k===correctIdx)x.classList.add('ok')});if(chosen!==correctIdx)btn.classList.add('bad')};
  $$('.opt[data-a]',box).forEach(b=>b.addEventListener('click',()=>{if(answered&&!exam)return;const a=+b.dataset.a;let ok,ci;
    if(q.type==='tf'){ci=q.ok?0:1;ok=(a===1)===q.ok;markOpts(b,ci,a===1?0:1)}else{ci=q.opts.findIndex(o=>o.ok);ok=a===ci;markOpts(b,ci,a)}
    if(q.type==='tf'&&!exam){const os=$$('.opt[data-a]',box);os.forEach(x=>{x.disabled=true;x.classList.remove('ok','bad')});os[q.ok?0:1].classList.add('ok');if(!ok)b.classList.add('bad')}
    finish(ok,a)}));
  if(saved!=null&&exam&&q.type!=='pas'&&q.type!=='arr'&&q.type!=='py'){const os=$$('.opt[data-a]',box);const k=q.type==='tf'?(saved===1?0:1):saved;if(os[k])os[k].classList.add('ok')}
  if(q.type==='pas'){const res=saved||{};const tb=$('[data-trx]',box);if(tb)tb.addEventListener('click',()=>{$('[data-trbox]',box).hidden=false;tb.hidden=true});
    Object.entries(res).forEach(([qi,k])=>{const b=$(`[data-pa="${qi}:${k}"]`,box);if(b)b.classList.add('ok')});
    $$('[data-pa]',box).forEach(b=>b.addEventListener('click',()=>{const[qi,k]=b.dataset.pa.split(':').map(Number);const qq=q.p.qs[qi];const ci=qq.opts.findIndex(o=>o.ok);
      if(exam){$$(`[data-pa^="${qi}:"]`,box).forEach(x=>x.classList.remove('ok'));b.classList.add('ok');res[qi]=k;onDone&&onDone(null,{...res});return}
      if(res[qi]!=null)return;res[qi]=k;$$(`[data-pa^="${qi}:"]`,box).forEach((x,j)=>{x.disabled=true;if(j===ci)x.classList.add('ok')});if(k!==ci)b.classList.add('bad');bump('reading',k===ci);
      if(Object.keys(res).length===q.p.qs.length){const n=q.p.qs.filter((qq,i)=>qq.opts.findIndex(o=>o.ok)===res[i]).length;fbEl.className='fb show '+(n===q.p.qs.length?'ok':'bad');fbEl.innerHTML=`<b>${bnNum(n)}/${bnNum(q.p.qs.length)} ঠিক</b>${q.p.qs.map(qq=>`<div class="small" style="margin-top:6px">${esc(qq.q.b)} → <b>${esc(qq.opts.find(o=>o.ok).b)}</b></div>`).join('')}<div style="margin-top:8px">${trHTML(q.p.t)}</div><div class="row" style="margin-top:10px"><button class="btn pri" type="button" data-next>পরের অনুচ্ছেদ</button></div>`;reveal(fbEl);$('[data-next]',box).addEventListener('click',()=>{onDone&&onDone(true,null,true);reveal(box.closest('.card'))})}}));
    wireTokClicks(box)}
  if(q.type==='arr'){let order=Array.isArray(saved)?[...saved]:[];const tgt=$('[data-tgt]',box),src=$('[data-src]',box);
    const draw=()=>{tgt.innerHTML=order.map((i,k)=>`<button class="chip zh" type="button" data-rm="${k}">${esc(q.shuffled[i].z)}</button>`).join('')+(order.length===q.shuffled.length?`<span class="zh" style="font-size:20px;align-self:center">${esc(q.end)}</span>`:'');
      src.innerHTML=q.shuffled.map((c,i)=>order.includes(i)?'':`<button class="chip zh" type="button" data-ad="${i}">${esc(c.z)}</button>`).join('');
      if(exam)onDone&&onDone(null,[...order]);};
    box.addEventListener('click',e=>{const a=e.target.closest('[data-ad]'),r=e.target.closest('[data-rm]');if(answered&&!exam)return;if(a){order.push(+a.dataset.ad);draw()}else if(r){order.splice(+r.dataset.rm,1);draw()}});
    $('[data-clr]',box).addEventListener('click',()=>{if(answered&&!exam)return;order=[];draw()});
    const chk=$('[data-chk]',box);if(chk)chk.addEventListener('click',()=>{if(order.length<q.shuffled.length){toast('সবগুলো টুকরো বসাও');return}const ok=arrOK(q,order);bump('writing',ok);finish(ok,order)});
    draw();}
  if(q.type==='py'){const inp=$('[data-pyin]',box);if(typeof saved==='string')inp.value=saved;
    const go=v=>{v=v.trim();if(!v){toast('উত্তর লেখো বা অপশন থেকে বাছাই করো');return}if(exam){onDone&&onDone(null,v);toast('উত্তর রাখা হয়েছে');return}if(answered)return;const ok=v===q.ans.z;bump('writing',ok);inp.disabled=true;finish(ok,v)};
    $('[data-pychk]',box).addEventListener('click',()=>go(inp.value));inp.addEventListener('keydown',e=>{if(e.key==='Enter')go(inp.value)});
    $('[data-pyopt]',box).addEventListener('click',()=>{$('[data-pyopts]',box).hidden=false});
    $$('[data-pz]',box).forEach(b=>b.addEventListener('click',()=>{inp.value=b.dataset.pz;$$('[data-pz]',box).forEach(x=>x.classList.remove('ok'));if(exam)b.classList.add('ok');go(b.dataset.pz);if(!exam){$$('[data-pz]',box).forEach(x=>{x.disabled=true;if(x.dataset.pz===q.ans.z)x.classList.add('ok')});if(b.dataset.pz!==q.ans.z)b.classList.add('bad')}}));}
}
const arrOK=(q,order)=>order.map(i=>q.shuffled[i].z).join('')===q.chunks.map(c=>c.z).join('');
function qCorrect(q,a){
  if(a==null)return false;
  if(q.type==='tf')return (a===1)===q.ok;
  if(['hear','dlg','reply','fill'].includes(q.type))return q.opts[a]&&q.opts[a].ok;
  if(q.type==='arr')return Array.isArray(a)&&a.length===q.shuffled.length&&arrOK(q,a);
  if(q.type==='py')return String(a).trim()===q.ans.z;
  return false;
}
/* practice loop */
function practice(box,gen,sec){
  let n=0,ok=0;const head=document.createElement('div');head.className='prog';const qb=document.createElement('div');
  box.innerHTML='';const card=document.createElement('div');card.className='card';card.append(head,qb);box.append(card);
  const next=()=>{const q=gen();if(!q){qb.innerHTML='<p class="muted">এই লেভেলে প্রশ্ন পাওয়া যায়নি। লেভেল বদলে দেখো।</p>';return}head.innerHTML=`<span>অনুশীলন · ${bnNum(n+1)} নম্বর</span><span>ঠিক ${bnNum(ok)}/${bnNum(n)}</span>`;
    renderQ(qb,q,{onDone:(good,_a,go)=>{if(go){next();return}if(q.type!=='pas'&&q.type!=='arr'&&q.type!=='py')bump(sec,good);n++;if(good)ok++;head.innerHTML=`<span>অনুশীলন · ${bnNum(n)} নম্বর</span><span>ঠিক ${bnNum(ok)}/${bnNum(n)}</span>`}})};
  next();
}

/* ---------- listening ---------- */
let lMode='word';
function viewListening(app){
  app.innerHTML=`<h1>Listening</h1><p class="lead">HSK-3-এর Listening অংশে ৪০টা প্রশ্ন, সময় প্রায় ৩৫ মিনিট। প্রতিটা অডিও দুইবার করে বাজানো হয়। এখানে ইচ্ছেমতো বারবার, এমনকি ধীরেও শুনতে পারবে।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}<div class="seg" id="lm">${[['word','শব্দ'],['hear','বাক্য চেনা'],['tf','সত্য/মিথ্যা'],['dlg','সংলাপ']].map(([k,t])=>`<button type="button" data-l="${k}" class="${k===lMode?'on':''}">${t}</button>`).join('')}</div></div><div id="lb"></div>`;
  $('#lm').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;lMode=b.dataset.l;route();reveal($('#lb'))});
  const lb=$('#lb');
  if(lMode==='word'){const pool=WV().filter(w=>lvOK(wl(w))&&!w.z.includes('…'));
    practice(lb,()=>{const w=pick(pool);const opts=shuffle([w,...sampleN(pool.filter(x=>x.z!==w.z&&[...x.z].length===[...w.z].length),3)]);return{type:'hear',audio:w.z,opts:opts.map(o=>({z:o.z,p:o.p,b:o.b,ok:o===w})),src:{z:w.z,t:[{z:w.z,p:w.p}],e:w.e,b:w.b}}},'listening')}
  else if(lMode==='hear')practice(lb,genHear,'listening');
  else if(lMode==='tf')practice(lb,genTF,'listening');
  else practice(lb,()=>genDlg(),'listening');
}

/* ---------- reading ---------- */
let rMode='fill';
function viewReading(app){
  app.innerHTML=`<h1>Reading</h1><p class="lead">HSK-3-এর Reading অংশে ৩০টা প্রশ্ন, সময় ৩০ মিনিট। আসল পরীক্ষায় পিনইন থাকে না। তাই চাইলে সেটিংস থেকে পিনইন বন্ধ করে অনুশীলন করো।</p>
  <div class="row" style="margin-bottom:16px">${lvFilter()}<div class="seg" id="rm">${[['fill','শূন্যস্থান'],['reply','উত্তর মেলাও'],['pas','অনুচ্ছেদ']].map(([k,t])=>`<button type="button" data-r="${k}" class="${k===rMode?'on':''}">${t}</button>`).join('')}</div></div><div id="rb"></div>`;
  $('#rm').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;rMode=b.dataset.r;route();reveal($('#rb'))});
  const rb=$('#rb');
  if(rMode==='fill')practice(rb,genFill,'reading');else if(rMode==='reply')practice(rb,()=>genReply(),'reading');else{let i=0;const ps=shuffle(byLevel(PAS));practice(rb,()=>genPas(ps[i++%ps.length]),'reading')}
}
