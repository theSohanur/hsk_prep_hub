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
