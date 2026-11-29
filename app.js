(()=>{
'use strict';
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const sampleN=(a,n)=>shuffle(a).slice(0,n);
const bnNum=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const DAY=864e5, today=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const PUNCT=/[，。？！：“”、—；…\s,.?!:;"'\/]/g;
const PART=new Set(['的','了','吗','吧','呢','得','过','着','地','啊']);

/* ---------- storage ---------- */
const KEY='hskhub.v1';
let ST={sv:{},srs:{},mocks:[],seen:{},stats:{},set:{py:true,pb:true,en:true,bn:true,rate:0.85,target:'2027-03-01',lv:'all',ver:'3'},streak:{last:0,n:0}};
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);ST={...ST,...o,set:{...ST.set,...(o.set||{})}}}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
function bump(sec,ok){const s=ST.stats[sec]||(ST.stats[sec]={n:0,ok:0});s.n++;if(ok)s.ok++;const t=today();if(ST.streak.last!==t){ST.streak.n=(ST.streak.last===t-DAY)?ST.streak.n+1:1;ST.streak.last=t}save()}

/* ---------- pinyin & tones ---------- */
const TONES=[['āēīōūǖĀĒĪŌŪǕ',1],['áéíóúǘÁÉÍÓÚǗ',2],['ǎěǐǒǔǚǍĚǏǑǓǙ',3],['àèìòùǜÀÈÌÒÙǛ',4]];
function toneOf(s){for(const[ch,t]of TONES)for(const c of ch)if(s.includes(c))return t;return 5}
/* ---------- pinyin -> Bangla pronunciation (approximate; tones are shown by colour) ---------- */
const BI={b:'ব',p:'প',m:'ম',f:'ফ',d:'দ',t:'ত',n:'ন',l:'ল',g:'গ',k:'ক',h:'হ',j:'জ',q:'ছ',x:'শ',zh:'ঝ',ch:'চ',sh:'ষ',r:'র',z:'জ',c:'ৎস',s:'স'};
const BF={a:'া',ai:'াই',an:'ান',ang:'াং',ao:'াও',e:'ো',ei:'েই',en:'েন',eng:'েং',i:'ি',ia:'িয়া',ian:'িয়েন',iang:'িয়াং',iao:'িয়াও',ie:'িয়ে',in:'িন',ing:'িং',iong:'িয়ুং',iu:'িউ',o:'ুও',ong:'ুং',ou:'ৌ',u:'ু',ua:'ুয়া',uai:'ুয়াই',uan:'ুয়ান',uang:'ুয়াং',ui:'ুয়েই',un:'ুন',uo:'ুও','ü':'ূ','üe':'ুয়ে','üan':'ুয়ান','ün':'ূন'};
const BY={yi:'ই',yin:'ইন',ying:'ইং',ya:'ইয়া',ye:'ইয়ে',yao:'ইয়াও',you:'ইউ',yan:'ইয়েন',yang:'ইয়াং',yong:'ইয়ুং',yu:'ঊ',yue:'উয়ে',yuan:'উয়ান',yun:'ঊন',
 wu:'উ',wa:'ওয়া',wo:'ওয়ো',wai:'ওয়াই',wei:'ওয়েই',wan:'ওয়ান',wen:'ওয়েন',wang:'ওয়াং',weng:'ওয়েং',
 a:'আ',ai:'আই',an:'আন',ang:'আং',ao:'আও',e:'অ',ei:'এই',en:'এন',eng:'এং',er:'আর',o:'ও',ou:'ও',
 zi:'জ্',ci:'ৎস্',si:'স্',zhi:'ঝি',chi:'চি',shi:'ষি',ri:'রি'};
function bnSyl(s){
  let t=s.toLowerCase().replace(/[ǖǘǚǜü]/g,'v').normalize('NFD').replace(/[̀-ͯ]/g,'');
  if(!/^[a-z]+$/.test(t))return s;
  let er='';if(t.length>2&&t.endsWith('r')&&t!=='er'){er='র';t=t.slice(0,-1)}
  if(BY[t])return BY[t]+er;
  const m=t.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxzcsr])(.+)$/);if(!m)return s;
  let f=m[2].replace('v','ü');
  if('jqx'.includes(m[1])&&/^u/.test(f))f=f.replace(/^u/,'ü');
  if(m[1]==='y')return s;
  const fs=BF[f];if(!fs)return s;
  return BI[m[1]]+fs+er;
}
const bnPy=p=>String(p||'').split(/\s+/).filter(Boolean).map(bnSyl);
function pyHTML(p){const L=String(p||'').split(/\s+/).filter(Boolean);const main=L.map(s=>`<span class="t${toneOf(s)}">${esc(s)}</span>`).join(' ');
  if(!ST.set.pb)return main;
  const b=L.map(s=>/[a-züêǖǘǚǜ]/i.test(s)?`<span class="t${toneOf(s)}">${esc(bnSyl(s))}</span>`:esc(s)).join(' ');
  return `${main}<span class="pb">${b}</span>`}
const plain=p=>String(p||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v').replace(/\s+/g,'').toLowerCase();
function sentPy(t){return t.filter(x=>x.p).map(x=>x.p).join(' ')}
/* render a tokenised sentence with pinyin over each word */
function tokHTML(item,{click=false,hide=null,hl=''}={}){
  return `<span class="sent zh">${item.t.map((x,i)=>x.p?`<span class="tok${click?' click':''}${hl&&x.z.includes(hl)?' hl':''}" data-ti="${i}"><span class="tp">${pyHTML(x.p)}</span><span>${esc(x.z)}</span></span>`:`<span class="tok"><span class="tp">&nbsp;</span><span>${esc(x.z)}</span></span>`).join('')}</span>`;
}
function trHTML(item){return `<div class="tr">${ST.set.bn?`<div class="bn">${esc(item.b)}</div>`:''}${ST.set.en?`<div class="en">${esc(item.e)}</div>`:''}</div>`}
function pyWrap(html){return `<div class="${ST.set.py?'':'hidepy'}">${html}</div>`}

/* ---------- speech ---------- */
const ICON_SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
let zhVoice=null, ttsCap=null, sampleCap=null, dictCap=null, voiceWarned=false;
function pickVoice(){if(!('speechSynthesis' in window))return;const vs=speechSynthesis.getVoices();const zh=vs.filter(v=>/^zh/i.test(v.lang)&&!/HK|TW|yue/i.test(v.lang));zhVoice=zh.find(v=>/Xiaoxiao|Xiaoyi|Yunxi|Natural|Online/i.test(v.name))||zh.find(v=>/Google/i.test(v.name))||zh.find(v=>/CN/i.test(v.lang))||zh[0]||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
let speakToken=0;
function say(text,{rate,pitch=1}={}){
  text=String(text).replace(/[★\/]/g,' ');
  const r=rate||ST.set.rate;
  const my=++speakToken;
  return new Promise(res=>{
    if(zhVoice&&'speechSynthesis' in window){
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text);u.lang=zhVoice.lang;u.voice=zhVoice;u.rate=r;u.pitch=pitch;
      u.onend=u.onerror=()=>res(my===speakToken);speechSynthesis.speak(u);return;
    }
    if(ttsCap){ttsCap.speak(text,{language:'zh-CN',rate:Math.min(1.5,Math.max(0.7,r))}).then(()=>res(true),()=>res(false));return}
    if('speechSynthesis' in window){
      speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=r;u.onend=u.onerror=()=>res(true);speechSynthesis.speak(u);
      if(!voiceWarned){voiceWarned=true;toast('চাইনিজ ভয়েস খুঁজে পাইনি। Chrome বা Edge ব্রাউজারে খুললে উচ্চারণ ঠিকমতো শুনতে পাবে।')}
      return;
    }
    toast('এই ব্রাউজারে সাউন্ড চালানো যাচ্ছে না।');res(false);
  });
}
/* speak a sequence of lines (dialogue), alternating pitch for speakers */
async function sayLines(lines,rate){
  if(!zhVoice&&ttsCap){try{await ttsCap.speak(lines.map(l=>({text:l.z,voice:l.s==='B'?'rounded':'airy',language:'zh-CN'})),{rate:Math.min(1.5,Math.max(0.7,rate||ST.set.rate))})}catch(e){}return}
  for(const l of lines){const ok=await say(l.z,{rate,pitch:l.s==='B'?0.8:1.15});if(!ok)return;await new Promise(r=>setTimeout(r,250))}
}
function stopSay(){speakToken++;try{speechSynthesis.cancel()}catch(e){};try{ttsCap&&ttsCap.stop()}catch(e){}}
const SAYS=new Map();let sayId=0;
function spk(text,cls=''){const id='s'+(++sayId);SAYS.set(id,text);return `<button type="button" class="say ${cls}" data-say="${id}" aria-label="শোনো">${ICON_SPK}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;const t=SAYS.get(b.dataset.say);if(t==null)return;e.stopPropagation();b.classList.add('playing');say(t).then(()=>b.classList.remove('playing'))});

/* ---------- toast ---------- */
const isPhone=()=>matchMedia('(max-width:600px)').matches;
/* bring an element (feedback, next button) into view on small screens */
function reveal(el){if(!el)return;const r=el.getBoundingClientRect();const bn=document.getElementById('bnav');const bottom=innerHeight-(bn&&bn.offsetParent?bn.offsetHeight:0)-10;let d=0;if(r.top<0)d=r.top-12;else if(r.bottom>bottom)d=r.height>bottom-24?r.top-12:r.bottom-bottom;if(d)scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function buzz(ok){try{if(isPhone()&&navigator.vibrate)navigator.vibrate(ok?12:[30,40,30])}catch(e){}}
/* iOS/Android: unlock speech on the first touch so later auto-play works */
addEventListener('pointerdown',function unlock(){try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}removeEventListener('pointerdown',unlock,true)},true);
document.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(!m)return;const l=m.previousElementSibling;if(l)l.classList.remove('clamp');m.remove()});
let installEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
let toastT;
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:12px;max-width:min(520px,92vw);z-index:50;font-size:15px;box-shadow:0 10px 30px rgba(0,0,0,.3)';document.body.appendChild(t)}t.textContent=msg;t.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>t.style.display='none',4200)}

/* ---------- capabilities ---------- */
if(window.claude&&claude.use){
  claude.use('tts').then(t=>{ttsCap=t}).catch(()=>{});
  claude.use('sample').then(s=>{sampleCap=s;$$('.needs-ai').forEach(el=>el.hidden=!s)}).catch(()=>{});
  claude.use('dictation').then(d=>{dictCap=d}).catch(()=>{});
}
async function askAI(prompt,outEl,btn){
  if(!sampleCap){outEl.textContent='AI এখন পাওয়া যাচ্ছে না।';outEl.classList.add('show');return}
  outEl.classList.add('show');outEl.textContent='ভাবছি…';if(btn)btn.disabled=true;
  try{const r=await sampleCap(prompt,{onText:({text})=>{outEl.textContent=text},modelTier:'quick',cache:false});outEl.textContent=r.text}
  catch(e){outEl.textContent=e&&e.code==='rate_limited'?'একটু পরে আবার চেষ্টা করো।':e&&e.code==='not_granted'?'AI ব্যবহারের অনুমতি দেওয়া হয়নি।':'উত্তর আনা গেল না, আবার চেষ্টা করো।'}
  finally{if(btn)btn.disabled=false}
}
const AI_SYS='তুমি একজন ধৈর্যশীল চীনা ভাষার শিক্ষক। শিক্ষার্থী বাংলাভাষী, HSK ১–৫ লেভেলের প্রস্তুতি নিচ্ছে। উত্তর দেবে সহজ বাংলায়, সংক্ষেপে (১২০ শব্দের মধ্যে)। চাইনিজ লিখলে সাথে পিনইন (টোন চিহ্নসহ) দেবে। কোনো মার্কডাউন হেডিং ব্যবহার করবে না।\n\n';

/* ---------- speech recognition ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let srBlocked=false;
function listenZh({onText,onDone,onErr}){
  if(SR&&!srBlocked){
    try{
      const r=new SR();r.lang='zh-CN';r.interimResults=true;r.continuous=false;let final='';
      r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;final=t;onText(t)};
      r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){srBlocked=true;onErr(dictCap?'blocked-retry':'blocked')}else onErr(e.error)};
      r.onend=()=>onDone(final);r.start();return{stop:()=>{try{r.stop()}catch(e){}}};
    }catch(e){srBlocked=true}
  }
  if(dictCap){
    let txt='';const offs=[];
    offs.push(dictCap.onPartial(({text})=>onText(txt+text)));
    offs.push(dictCap.onFinal(({text})=>{txt+=text;onText(txt)}));
    offs.push(dictCap.onState(({state})=>{if(state==='idle'){onDone(txt);offs.forEach(f=>typeof f==='function'&&f())}}));
    dictCap.start().catch(e=>{onErr(e&&e.code==='not_granted'?'not_granted':'dictation');});
    return{stop:()=>{dictCap.stop().catch(()=>{})}};
  }
  onErr('none');return null;
}
/* character-level LCS diff of target vs said */
function diffChars(target,said){
  const a=[...target.replace(PUNCT,'')],b=[...said.replace(PUNCT,'')];
  const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const hit=new Array(a.length).fill(false);let i=0,j=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){hit[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
  const n=hit.filter(Boolean).length;
  return{score:a.length?Math.round(n/a.length*100):0,html:a.map((c,k)=>`<span class="${hit[k]?'m':'x'}">${esc(c)}</span>`).join(''),missed:a.filter((c,k)=>!hit[k]).join('')};
}

/* ---------- data ---------- */
let W=[],S=[],DLG=[],PAS=[],GR=[],SV=[],EX={},WMAP=new Map(),KMAP=new Map();
function lvOK(l){const f=ST.set.lv;return f==='all'||l===+f}
const V3=()=>ST.set.ver==='3';
const wl=w=>V3()?w.n:w.l;
const cl=x=>V3()?(x.n||x.l):x.l;
const WV=()=>W.filter(w=>wl(w));
const verName=()=>V3()?'HSK 3.0':'HSK 2.0';
let MOCK_MAX=0;
function byLevel(arr){if(MOCK_MAX)arr=arr.filter(x=>cl(x)<=MOCK_MAX);const f=ST.set.lv;if(f==='all')return arr;let p=arr.filter(x=>cl(x)===+f);if(!p.length)p=arr.filter(x=>cl(x)<=+f);return p.length?p:arr}
function lvFilter(){return `<div class="seg" data-lvseg>${[['all','সব লেভেল'],['1','HSK ১'],['2','HSK ২'],['3','HSK ৩'],['4','HSK ৪'],['5','HSK ৫']].map(([v,t])=>`<button type="button" data-lv="${v}" class="${ST.set.lv===v?'on':''}">${t}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const v=e.target.closest('[data-ver]');if(v){ST.set.ver=v.dataset.ver;save();route();toast((v.dataset.ver==='3'?'এখন নতুন HSK 3.0-এর শব্দতালিকা':'এখন পুরনো HSK 2.0-এর শব্দতালিকা')+` (লেভেল ১–৫-এ মোট ${bnNum(WV().length)}টি শব্দ)`);return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;e.preventDefault();ST.set.lv=b.dataset.lv;save();const go=b.dataset.go;if(go&&location.hash!=='#'+go){location.hash=go}else route();toast(ST.set.lv==='all'?'এখন সব লেভেলের প্রশ্ন আসবে':'এখন শুধু HSK '+bnNum(ST.set.lv)+'-এর প্রশ্ন আসবে')});
function examplesFor(z,n=2){const own=EX[z]?[EX[z]]:[];return own.concat(S.filter(s=>s.t.some(t=>t.z===z)&&s.z!==(own[0]&&own[0].z))).slice(0,n)}

/* ---------- dialog (modal) ---------- */
function openDlg(html){const d=$('#dlg');$('#dlgBody').innerHTML=html+`<div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" type="button" data-close>বন্ধ করো</button></div>`;try{d.showModal()}catch(e){d.setAttribute('open','')}}
document.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target.id==='dlg'){const d=$('#dlg');try{d.close()}catch(_){d.removeAttribute('open')}}});
function wordDetail(w){
  const ex=examplesFor(w.z,3);
  openDlg(`<div class="row" style="align-items:flex-start;gap:16px"><div class="tzrow" style="--s:96px">${[...w.z.replace(/…/g,'')].map(c=>`<div class="tz"><span class="hz">${esc(c)}</span></div>`).join('')}</div>
  <div><div class="big-py py">${pyHTML(w.p)}</div><div class="bn" style="font-size:19px">${esc(w.b)}</div><div class="en">${esc(w.e)}</div><div class="row" style="margin-top:8px">${spk(w.z.replace(/…/g,''))}<span class="lv">${wl(w)?verName()+' · লেভেল '+bnNum(wl(w)):'HSK 2.0 · লেভেল '+bnNum(w.l)}</span></div></div></div>
  ${ex.length?`<h3 style="margin-top:18px">উদাহরণ বাক্য</h3>${ex.map(s=>`<div class="ex">${spk(s.z,'sm')}<div>${pyWrap(tokHTML(s,{hl:w.z}))}${trHTML(s)}</div></div>`).join('')}`:''}`);
}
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
/* ---------- beginner guide ---------- */
const HOWTO={
 vocab:['ডান দিকের বাটন থেকে <b>ফ্ল্যাশকার্ড</b> বাছো। প্রতিদিন ১০টা নতুন শব্দ আসবে, সাথে আগের শেখা শব্দের রিভিশন।','অক্ষরটা দেখে আগে নিজে মনে করার চেষ্টা করো: এর উচ্চারণ কী, অর্থ কী? তারপর <b>উত্তর দেখো</b> চাপো।','সত্যি মনে থাকলে <b>পারি</b>, কষ্ট হলে <b>কষ্ট করে মনে পড়ল</b>, ভুলে গেলে <b>ভুলে গেছি</b> চাপো। ভুলে যাওয়া শব্দ আজই আবার আসবে, যেগুলো পারো সেগুলো কয়েক দিন পরপর আসবে।','স্পিকার বাটনে চাপ দিয়ে প্রতিটা শব্দ জোরে জোরে বলো। সপ্তাহে একবার <b>কুইজ</b> দিয়ে নিজেকে যাচাই করো।'],
 tones:['প্রথমে <b>শেখো</b> ট্যাবে ৪টা টোনের ছবি দেখো, আর mā má mǎ mà শুনে নকল করো।','<b>Initials ও Finals</b> ট্যাবে প্রতিটা ঘরে চাপ দিয়ে শোনো। বিশেষ করে zh/z, ch/c, sh/s, q, x আর ü-তে বেশি সময় দাও।','<b>শোনার ড্রিল</b>-এ প্রতিদিন ৫ মিনিট টোন চেনার অনুশীলন করো। ৮০%-এর বেশি ঠিক হলে দুই সিলেবলের শব্দে যাও।'],
 grammar:['লেভেল অনুযায়ী একটা একটা করে পয়েন্ট খোলো। প্রথমে বাংলা ব্যাখ্যা পড়ো, তারপর উদাহরণগুলো শোনো।','প্রতিটা উদাহরণ জোরে বলো, তারপর একই ছাঁচে নিজে একটা বাক্য বানাও।','বাক্যের যেকোনো শব্দে চাপ দিলে তার অর্থ দেখাবে।'],
 listening:['শুরু করো <b>শব্দ</b> দিয়ে, তারপর <b>বাক্য চেনা</b>, <b>সত্য/মিথ্যা</b> আর শেষে <b>সংলাপ</b>।','প্রথমবার স্বাভাবিক গতিতে শোনো। না বুঝলে <b>ধীরে</b> বাটনে চাপ দাও।','উত্তর দেওয়ার পর লেখাটা পড়ো, আর না বোঝা শব্দগুলো খেয়াল করো। এরপর আরেকবার শুনে মিলিয়ে নাও।'],
 reading:['<b>শূন্যস্থান</b> দিয়ে শুরু করো, এটা সবচেয়ে সহজ।','প্রথমে পিনইন দেখে পড়ো। অভ্যাস হয়ে গেলে সেটিংস থেকে পিনইন বন্ধ করে দাও, কারণ আসল পরীক্ষায় পিনইন থাকে না।','<b>অনুচ্ছেদে</b> অচেনা শব্দে চাপ দিলে অর্থ দেখাবে। পুরোটা বুঝতে চাইলে <b>অনুবাদ দেখো</b> চাপো।'],
 writing:['<b>বাক্য সাজাও</b>-এ টুকরোগুলোতে চাপ দিয়ে ঠিক ক্রমে বসাও। মনে রাখবে: কে → কখন → কোথায় → কী করে।','<b>পিনইন দেখে অক্ষর</b>-এর জন্য কম্পিউটার বা ফোনে চাইনিজ (পিনইন) কিবোর্ড চালু করে নাও। প্রথমদিকে অপশন দেখে উত্তর দিলেও চলবে।','নিয়মিত হাতে খাতায় অক্ষর লেখো। নতুন HSK 3.0-তে হাতে অক্ষর লেখার গুরুত্ব বেড়েছে।'],
 speaking:['স্পিকারে চাপ দিয়ে বাক্যটা শোনো, তারপর <b>এবার তুমি বলো</b> চাপো আর জোরে বলো।','লাল দাগ দেওয়া অক্ষরগুলো ঠিকমতো শোনা যায়নি। সেগুলো আবার শুনে বলো।','মাইক কাজ না করলে ফোনের ভয়েস টাইপিং দিয়ে চাইনিজে বলে নিচের বক্সে পেস্ট করো।'],
 mock:['শব্দ আর অনুশীলন কিছুটা হয়ে গেলে প্রথম মক টেস্ট দাও। প্রথমবার স্কোর কম এলে চিন্তা কোরো না।','মক দেওয়ার সময় শান্ত জায়গায় বসো আর হেডফোন লাগাও। মাঝপথে থামবে না।','ফলাফলের নিচে প্রতিটা ভুল উত্তর দেখো, আর যে অংশে নম্বর কম সেই সেকশনে বেশি অনুশীলন করো। সপ্তাহে একটা মক যথেষ্ট।'],
 survival:['উপরে প্রথমে "সবচেয়ে জরুরি · ১০০" রাখো। রোজ ৫–১০টা বাক্য শোনো, নিজে জোরে বলো, যেটা পারো সেটায় ✓ চাপো।','১০০টা হয়ে গেলে "আরও কাজের · ২০০" আর তারপর "সব · ৪০০+" চালু করো। কোনো একটা পরিস্থিতিতে (হাসপাতাল, ব্যাংক ইত্যাদি) যাওয়ার আগে সেই বিভাগটা আলাদা করে দেখে নাও।']};
function howToHTML(v){const steps=HOWTO[v];if(!steps)return'';const fresh=!(ST.stats[v]&&ST.stats[v].n>0)&&!(v==='vocab'&&Object.keys(ST.srs).length);
  const op=fresh&&!isPhone();return `<details class="g howto" ${op?'open':''} style="margin-bottom:16px"><summary><b>কীভাবে করবে?</b><span class="small muted">${op?'প্রথমবার এসেছ, তাই খোলা আছে':fresh?'প্রথমবার? চাপ দিয়ে দেখে নাও':'চাপ দিলে খুলবে'}</span></summary><div class="gb"><ol style="margin:0;padding-left:1.3em">${steps.map(s=>`<li style="margin-bottom:6px">${s}</li>`).join('')}</ol></div></details>`}

/* what to do next, based on progress */
function nextStep(){
  const tn=(ST.stats.tones||{}).n||0;const sel=ST.set.lv;const t=today();
  const ofLv=l=>WV().filter(w=>wl(w)===l);const started=a=>a.filter(w=>ST.srs[wk(w)]).length;
  const dueIn=a=>a.filter(w=>{const x=ST.srs[wk(w)];return x&&x[1]<=t}).length;
  const L=l=>'HSK '+bnNum(l);
  /* tones first, but only for real beginners (all levels or level 1) */
  if(tn<20&&(sel==='all'||sel==='1'))return{t:'পিনইন আর টোন দিয়ে শুরু করো',d:'চাইনিজ শেখার প্রথম ধাপ হলো ৪টা টোন চেনা। ১৫–২০ মিনিট টোন ল্যাবে কাটাও, তারপর শব্দ শেখা শুরু করো।',href:'#tones',btn:'টোন ল্যাব খোলো'};
  if(sel!=='all'){
    const l=+sel,a=ofLv(l),due=dueIn(a),st=started(a);
    if(due>0)return{t:`${L(l)}: আজ ${bnNum(due)}টা শব্দের রিভিশন বাকি`,d:'আগে রিভিশন শেষ করো, তারপর নতুন শব্দ। রিভিশন বাদ দিলে শেখা শব্দ ভুলে যাবে।',href:'#vocab',btn:'রিভিশন শুরু করো',lv:sel,mode:'flash'};
    if(st<a.length)return{t:`${L(l)}-এর নতুন শব্দ শেখো`,d:`এই লেভেলে ${bnNum(a.length)}টার মধ্যে ${bnNum(st)}টা শুরু করেছ। আজ ১০টা নতুন শব্দ শেখো, তারপর ${L(l)}-এর Listening আর গ্রামার অনুশীলন করো।`,href:'#vocab',btn:`${L(l)} ফ্ল্যাশকার্ড`,lv:sel,mode:'flash'};
    const m=a.filter(w=>(ST.srs[wk(w)]||[0])[0]>=4).length;
    if(m<a.length*0.7)return{t:`${L(l)}-এর অনুশীলন চালিয়ে যাও`,d:`এই লেভেলের সব শব্দ শুরু করেছ, আয়ত্ত হয়েছে ${bnNum(m)}/${bnNum(a.length)}টা। প্রতিদিন রিভিশনের পাশাপাশি ${L(l)}-এর Listening, Reading আর Writing অনুশীলন করো।`,href:'#practice',btn:`${L(l)} অনুশীলন`,lv:sel};
    if(l<5)return{t:`${L(l)} প্রায় শেষ! এবার ${L(l+1)}`,d:`এই লেভেলের ৭০%-এর বেশি শব্দ আয়ত্ত হয়েছে। উপরের লাল বার থেকে ${L(l+1)} বেছে নতুন শব্দ শুরু করো।`,href:'#vocab',btn:`${L(l+1)} শুরু করো`,lv:String(l+1),mode:'flash'};
    return{t:'মক টেস্ট দাও',d:'HSK ৫-এর বেশিরভাগ শব্দ আয়ত্ত হয়েছে, দারুণ! HSK-3-এর মক টেস্ট দিয়ে নিজেকে যাচাই করো, আর নিয়মিত রিভিশন চালিয়ে যাও।',href:'#mock',btn:'মক টেস্ট খোলো'};
  }
  const due=dueCount();
  if(due>0)return{t:`আজ ${bnNum(due)}টা শব্দের রিভিশন বাকি`,d:'আগে রিভিশন শেষ করো, তারপর নতুন শব্দ। রিভিশন বাদ দিলে শেখা শব্দ ভুলে যাবে।',href:'#vocab',btn:'রিভিশন শুরু করো',mode:'flash'};
  for(const l of[1,2,3,4,5]){const a=ofLv(l);if(started(a)<a.length)return{t:`${L(l)}-এর নতুন শব্দ শেখো`,d:`এই লেভেলে ${bnNum(a.length)}টার মধ্যে ${bnNum(started(a))}টা শুরু করেছ। আজ ১০টা নতুন শব্দ শেখো, তারপর একই লেভেলের Listening আর গ্রামার অনুশীলন করো। নির্দিষ্ট লেভেল ধরে পড়তে চাইলে উপরের লাল বার থেকে বেছে নাও।`,href:'#vocab',btn:`${L(l)} ফ্ল্যাশকার্ড`,lv:String(l),mode:'flash'}}
  return{t:'মক টেস্ট দাও',d:'সব শব্দ শুরু করে ফেলেছ! এখন সপ্তাহে একটা মক টেস্ট দাও আর দুর্বল অংশে অনুশীলন করো।',href:'#mock',btn:'মক টেস্ট খোলো'};
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-next-go]');if(!a)return;const n=nextStep();if(n.lv)ST.set.lv=n.lv;if(n.mode)vMode=n.mode;save()});

function viewGuide(app){
  const v3=V3();const total=WV().length;
  app.innerHTML=`<h1>কীভাবে শুরু করবে</h1><p class="lead">একদম নতুন হলেও চিন্তা নেই। নিচের ধাপগুলো ক্রমানুসারে মানলেই ধাপে ধাপে HSK ১ থেকে ৫ পর্যন্ত প্রস্তুত হয়ে যাবে (মক টেস্ট এখন HSK-3 ফরম্যাটে)। প্রতিদিন ৩০–৪৫ মিনিট সময় দিলেই যথেষ্ট, তবে প্রতিদিন দেওয়াটা জরুরি।</p>
  <div class="card"><h2>প্রথমে একটা জিনিস ঠিক করো: কোন সংস্করণ?</h2>
  <p>উপরের লাল বারে <b>HSK 2.0</b> আর <b>HSK 3.0</b> বাটন আছে। ১৩ ডিসেম্বর ২০২৬ থেকে নতুন HSK 3.0 পরীক্ষা চালু হচ্ছে, তাই এর পরে পরীক্ষা দিলে <b>HSK 3.0</b> বেছে নাও (এখন এটাই বাছাই করা আছে)। ইউনিভার্সিটি কোনটা চায়, একবার জেনে নিও।</p>
  <p class="muted small">এখন চলছে: <b>${verName()}</b> · লেভেল ১–৫-এ মোট ${bnNum(total)}টি শব্দ</p></div>

  <h2 style="margin-top:24px">শেখার ধাপ</h2>
  <div class="stack">${[
   ['১','পিনইন আর টোন শেখো','প্রথম ৫–৭ দিন','#tones','টোন ল্যাব','চাইনিজে একই শব্দ টোন বদলালে অর্থ বদলে যায়। তাই শব্দ শেখার আগে ৪টা টোন আর পিনইনের ধ্বনিগুলো চিনে নাও। প্রতিদিন ১৫ মিনিট "শোনার ড্রিল" করো।'],
   ['২','HSK ১-এর শব্দ শেখো','প্রতিদিন ১০টা নতুন শব্দ','#vocab','শব্দভান্ডার',`উপরের লাল বারে <b>লেভেল ১</b> বেছে শব্দভান্ডার → ফ্ল্যাশকার্ড খোলো। প্রতিদিন আগে রিভিশন, তারপর ১০টা নতুন শব্দ। HSK ১ শেষ করতে প্রায় ${bnNum(v3?30:15)} দিন লাগবে।`],
   ['৩','একই লেভেলের গ্রামার পড়ো','সপ্তাহে ২–৩টা পয়েন্ট','#grammar','ব্যাকরণ','শব্দ শেখার পাশাপাশি সেই লেভেলের গ্রামার পয়েন্টগুলো পড়ো। প্রতিটা উদাহরণ শুনে জোরে বলো।'],
   ['৪','Listening আর Reading অনুশীলন','প্রতিদিন ১০–১৫ মিনিট','#listening','Listening','যত শব্দ শিখছ, সেই লেভেলেই Listening (শব্দ → বাক্য → সংলাপ) আর Reading (শূন্যস্থান → অনুচ্ছেদ) করো।'],
   ['৫','Writing আর Speaking','প্রতিদিন ৫–১০ মিনিট','#writing','Writing','বাক্য সাজানো আর পিনইন থেকে অক্ষর লেখা অনুশীলন করো। Speaking-এ বাক্য শুনে জোরে বলো। নতুন HSK 3.0-তে লেভেল ৩ থেকে Speaking পরীক্ষাও আছে।'],
   ['৬','পরের লেভেলে যাও','লেভেলের ৭০%+ শব্দ আয়ত্ত হলে','#home','অগ্রগতি দেখো','হোম পেজে লেভেল অনুযায়ী অগ্রগতি দেখায়। কোনো লেভেলের বেশিরভাগ শব্দ আয়ত্ত হলে উপরের বার থেকে পরের লেভেল বাছো আর ২–৫ নম্বর ধাপ আবার করো।'],
   ['৭','মক টেস্ট দাও','HSK ২ শেষ হলে, তারপর সপ্তাহে একবার','#mock','মক টেস্ট','পুরো পরীক্ষার মতো করে টাইমার ধরে মক দাও। ফলাফল দেখে কোন অংশে দুর্বলতা আছে বুঝে নাও।']
  ].map(([n,t,when,href,btn,d])=>`<div class="card" style="display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;align-items:start"><div class="ico hz" style="width:52px;height:52px;border:1.5px solid var(--grid);border-radius:12px;display:grid;place-items:center;font-size:24px;color:var(--red);font-weight:700">${n}</div><div><h3 style="margin-bottom:2px">${t}</h3><div class="small muted" style="margin-bottom:6px">${when}</div><p>${d}</p><a class="btn sm" href="${href}">${btn} →</a></div></div>`).join('')}</div>

  <h2 style="margin-top:24px">প্রতিদিনের রুটিন (৩০–৪৫ মিনিট)</h2>
  <div class="card"><div class="scroll"><table><thead><tr><th>সময়</th><th>কী করবে</th><th>কোথায়</th></tr></thead><tbody>
   <tr><td class="num">৫ মিনিট</td><td>টোন ড্রিল (প্রথম মাসে)</td><td><a href="#tones">পিনইন ও টোন</a></td></tr>
   <tr><td class="num">১৫ মিনিট</td><td>রিভিশন + ১০টা নতুন শব্দ</td><td><a href="#vocab">শব্দভান্ডার</a></td></tr>
   <tr><td class="num">১০ মিনিট</td><td>Listening</td><td><a href="#listening">Listening</a></td></tr>
   <tr><td class="num">৫–১০ মিনিট</td><td>Reading বা Writing (একদিন পরপর)</td><td><a href="#reading">Reading</a> / <a href="#writing">Writing</a></td></tr>
   <tr><td class="num">৫ মিনিট</td><td>জোরে বলা</td><td><a href="#speaking">Speaking</a></td></tr>
  </tbody></table></div>
  <p class="small muted" style="margin-top:10px">এই গতিতে চললে ${v3?'HSK 3.0-এর লেভেল ৩ পর্যন্ত ১,০০০ শব্দ শিখতে প্রায় ৪–৫ মাস':'HSK 2.0-এর লেভেল ৩ পর্যন্ত ৬০০ শব্দ শিখতে প্রায় ২–৩ মাস'} লাগবে, রিভিশনসহ।</p></div>

  <h2 style="margin-top:24px">কিছু দরকারি টিপস</h2>
  <div class="stack">${[
   ['শব্দের পাশে রঙিন লেখাটা কী?','ওটা পিনইন, মানে চাইনিজ উচ্চারণ ইংরেজি অক্ষরে লেখা। রং দেখে টোন বোঝা যায়: <span class="t1">লাল = ১ম</span>, <span class="t2">কমলা = ২য়</span>, <span class="t3">সবুজ = ৩য়</span>, <span class="t4">নীল = ৪র্থ</span>, <span class="t5">ধূসর = হালকা টোন</span>।'],
   ['পিনইনের নিচের বাংলা উচ্চারণটা কীভাবে পড়ব?','পিনইনের ঠিক নিচে বাংলা অক্ষরে প্রায় একই উচ্চারণ লেখা থাকে, রংও টোন অনুযায়ী একই। যেমন <span class="t3">nǐ</span> <span class="t3">hǎo</span> → <span class="t3">নি</span> <span class="t3">হাও</span>। এটা আনুমানিক, কারণ বাংলা অক্ষরে টোন লেখা যায় না, আর কিছু চাইনিজ ধ্বনি বাংলায় নেই। তাই সবসময় সাথে অডিও শুনে মিলিয়ে নাও।<br><b>কঠিন ধ্বনি:</b> <b>zh = ঝ</b> (জিভ উল্টে, "জ্র"-এর মতো), <b>ch = চ</b> (জিভ উল্টে, জোরে ফুঁ দিয়ে), <b>sh = ষ</b> (জিভ উল্টে "শ"), <b>x = শ</b> (জিভের সামনের অংশ, হাসির মতো), <b>q = ছ</b>, <b>j = জ</b>, <b>z = জ</b>, <b>c = ৎস</b> (ফুঁ দিয়ে), <b>r = র</b> (জিভ উল্টে, "ঝ়"-এর কাছাকাছি)। <b>b, d, g</b> চাইনিজে ফুঁ ছাড়া বলতে হয় (ব, দ, গ-এর মতো লেখা, কিন্তু নরম করে), আর <b>p, t, k</b> ফুঁ দিয়ে।<br><b>স্বর:</b> <b>ূ (ü)</b> বলতে ঠোঁট গোল করে "ই" বলো (জূ, ছূ, শূ, লূ, নূ)। <b>e = ো</b> (গলার ভেতর থেকে, "অ"-ঘেঁষা), <b>zi, ci, si</b> (জ্, ৎস্, স্) আর <b>zhi, chi, shi, ri</b> (ঝি, চি, ষি, রি)-এর স্বরটা আসলে পরিষ্কার "ই" নয়, গুনগুনে এক ধরনের শব্দ। জিভ যেখানে আছে সেখানেই রেখে শব্দটা বের করো।<br>সেটিংসে "পিনইনের নিচে বাংলা উচ্চারণ দেখাও" বন্ধ করলে এটা লুকিয়ে যাবে।'],
   ['উচ্চারণ শোনা যাচ্ছে না','Chrome বা Edge ব্রাউজার ব্যবহার করো। সেটিংসে গিয়ে "ভয়েস পরীক্ষা" চাপো। ফোনে না শোনা গেলে ফোনের সেটিংসে Text-to-Speech-এ চাইনিজ ভাষা ডাউনলোড করে নাও।'],
   ['পিনইন বা অনুবাদ লুকাতে চাই','উপরের <b>সেটিংস</b> থেকে পিনইন, বাংলা আর English আলাদাভাবে চালু বা বন্ধ করা যায়। প্রথমদিকে সব চালু রাখো, পরে ধীরে ধীরে বন্ধ করো।'],
   ['আমার অগ্রগতি কোথায় সেভ হয়?','যে ব্রাউজারে খুলছ সেখানেই সেভ থাকে। তাই সবসময় একই ফোন বা একই ব্রাউজার থেকে পড়লে সুবিধা হবে।'],
   ['একদিন বাদ গেলে কী হবে?','কোনো সমস্যা নেই। পরের দিন আগে জমে থাকা রিভিশনগুলো শেষ করো, তারপর নতুন শব্দ।']
  ].map(([q,a])=>`<details class="g"><summary><b>${q}</b></summary><div class="gb">${a}</div></details>`).join('')}</div>
  <div class="row" style="margin-top:22px"><a class="btn pri" href="#tones">প্রথম ধাপ শুরু করো: টোন ল্যাব</a><a class="btn" href="#home">হোমে ফেরো</a></div>`;
}
/* ---------- phone navigation ---------- */
const BNAV=[['home','হোম','家',['home']],['vocab','শব্দ','词',['vocab']],['tones','টোন','音',['tones']],['practice','অনুশীলন','练',['practice','guide','grammar','listening','reading','writing','speaking','survival']],['mock','মক টেস্ট','考',['mock']]];
function renderBnav(v){const n=$('#bnav');if(!n)return;n.innerHTML=BNAV.map(([k,t,i,grp])=>`<a href="#${k}" class="${grp.includes(v)?'on':''}" ${grp.includes(v)?'aria-current="page"':''}><span class="bi" aria-hidden="true">${i}</span><span>${t}</span></a>`).join('')}
function viewPractice(app){
  const items=[['guide','শুরু করো','始','নতুন? কোথা থেকে শুরু করবে, প্রতিদিন কী করবে'],['listening','Listening','听',DESC.listening],['reading','Reading','读',DESC.reading],['writing','Writing','写',DESC.writing],['speaking','Speaking','说',DESC.speaking],['grammar','ব্যাকরণ','法',DESC.grammar],['survival','চীনে দৈনন্দিন','生',DESC.survival]];
  app.innerHTML=`<h1>অনুশীলন</h1><p class="muted" style="margin-bottom:14px">কোন দক্ষতা অনুশীলন করবে বেছে নাও। এখন চলছে <b>${verName()}</b>, লেভেল: <b>${ST.set.lv==='all'?'সব':'HSK '+bnNum(ST.set.lv)}</b>।</p>
  <div class="stack">${items.map(([k,t,i,d])=>`<a class="card sec prow" href="#${k}"><span class="ico">${i}</span><span><b style="font-size:18px">${t}</b><br><span class="muted small">${d}</span></span><span class="chev" aria-hidden="true">›</span></a>`).join('')}</div>`;
}
})();
