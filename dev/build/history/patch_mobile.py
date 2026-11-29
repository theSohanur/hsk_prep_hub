def ed(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)

# ---------- route: bottom nav, practice hub, howto placement, lead clamp ----------
ed('src/2home.js',[
("  const h=(location.hash||'#home').slice(1);const v=VIEWS.find(x=>x[0]===h)?h:'home';",
 "  const h=(location.hash||'#home').slice(1);const v=(VIEWS.find(x=>x[0]===h)||h==='practice')?h:'home';\n  renderBnav(v);"),
("  ({home:viewHome,guide:viewGuide,","  ({practice:viewPractice,home:viewHome,guide:viewGuide,"),
("  {const lead=$('#app .lead');if(lead&&HOWTO[v])lead.insertAdjacentHTML('afterend',howToHTML(v))}",
 "  {const lead=$('#app .lead');if(lead&&HOWTO[v]){let anchor=lead;const nx=lead.nextElementSibling;if(nx&&nx.classList.contains('row')&&nx.querySelector('.seg'))anchor=nx;anchor.insertAdjacentHTML('afterend',howToHTML(v))}\n   if(isPhone()&&lead){lead.classList.add('clamp');requestAnimationFrame(()=>{if(lead.scrollHeight>lead.clientHeight+4){lead.insertAdjacentHTML('afterend','<button type=\"button\" class=\"morebtn\" data-more>আরও পড়ো</button>')}})}}"),
])
ed('src/1core.js',[
("let installEvt=null;",
 "const isPhone=()=>matchMedia('(max-width:600px)').matches;\n/* bring an element (feedback, next button) into view on small screens */\nfunction reveal(el){if(!el)return;const r=el.getBoundingClientRect();const bn=document.getElementById('bnav');const bottom=innerHeight-(bn&&bn.offsetParent?bn.offsetHeight:0)-8;if(r.bottom>bottom||r.top<0)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:r.height>bottom*0.8?'start':'end'})}\nfunction buzz(ok){try{if(isPhone()&&navigator.vibrate)navigator.vibrate(ok?12:[30,40,30])}catch(e){}}\n/* iOS/Android: unlock speech on the first touch so later auto-play works */\naddEventListener('pointerdown',function unlock(){try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}removeEventListener('pointerdown',unlock,true)},true);\ndocument.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(!m)return;const l=m.previousElementSibling;if(l)l.classList.remove('clamp');m.remove()});\nlet installEvt=null;"),
])
# ---------- bottom nav + practice hub ----------
open('src/7mobile.js','w').write(r'''/* ---------- phone navigation ---------- */
const BNAV=[['home','হোম','家',['home']],['vocab','শব্দ','词',['vocab']],['tones','টোন','音',['tones']],['practice','অনুশীলন','练',['practice','guide','grammar','listening','reading','writing','speaking','survival']],['mock','মক টেস্ট','考',['mock']]];
function renderBnav(v){const n=$('#bnav');if(!n)return;n.innerHTML=BNAV.map(([k,t,i,grp])=>`<a href="#${k}" class="${grp.includes(v)?'on':''}" ${grp.includes(v)?'aria-current="page"':''}><span class="bi" aria-hidden="true">${i}</span><span>${t}</span></a>`).join('')}
function viewPractice(app){
  const items=[['guide','শুরু করো','始','নতুন? কোথা থেকে শুরু করবে, প্রতিদিন কী করবে'],['listening','Listening','听',DESC.listening],['reading','Reading','读',DESC.reading],['writing','Writing','写',DESC.writing],['speaking','Speaking','说',DESC.speaking],['grammar','ব্যাকরণ','法',DESC.grammar],['survival','চীনে দৈনন্দিন','生',DESC.survival]];
  app.innerHTML=`<h1>অনুশীলন</h1><p class="muted" style="margin-bottom:14px">কোন দক্ষতা অনুশীলন করবে বেছে নাও। এখন চলছে <b>${verName()}</b>, লেভেল: <b>${ST.set.lv==='all'?'সব':'HSK '+bnNum(ST.set.lv)}</b>।</p>
  <div class="stack">${items.map(([k,t,i,d])=>`<a class="card sec prow" href="#${k}"><span class="ico">${i}</span><span><b style="font-size:18px">${t}</b><br><span class="muted small">${d}</span></span><span class="chev" aria-hidden="true">›</span></a>`).join('')}</div>`;
}
''')

# ---------- home: next step card into the hero ----------
s=open('src/2home.js').read()
a=s.index("  <div class=\"card nextcard\"");b=s.index("\n",s.index("data-next-go>",a))
nextcard=s[a:b]
s=s[:a]+s[b+1:]
s=s.replace("   <div class=\"statrow\">","   <div class=\"card nextcard\" style=\"margin:4px 0 6px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;color:var(--ink)\"><div><div class=\"small muted\">আজ তোমার পরের কাজ</div><h3 style=\"font-size:19px;margin:2px 0 4px\">${esc(ns.t)}</h3><p class=\"muted small\" style=\"margin:0\">${esc(ns.d)}</p></div><a class=\"btn pri\" href=\"${ns.href}\" data-next-go>${esc(ns.btn)} →</a></div>\n   <div class=\"statrow\">",1)
s=s.replace("  const WW=WV();","  const ns=nextStep();const WW=WV();",1)
s=s.replace("  const ns=nextStep();const isNew=","  const isNew=",1)
s=s.replace("<p class=\"lead\">এখন চলছে <b>${verName()}</b>","<p class=\"lead herolead\">এখন চলছে <b>${verName()}</b>",1)
# flashcard: grade buttons before the example
old_back=s[s.index("<div class=\"back\" id=\"back\" hidden>"):s.index("</div></div></div>`;\n    $('#flip')")]
new_back=old_back
ex_part=new_back[new_back.index("    ${ex?"):new_back.index("    <p class=\"small muted\" style=\"margin-top:12px\">নিজেকে")]
grade_part=new_back[new_back.index("    <p class=\"small muted\" style=\"margin-top:12px\">নিজেকে"):]
new_back=new_back.replace(ex_part,'').replace(grade_part,grade_part+'</div>\n'+ex_part.rstrip('\n'))
s=s.replace(old_back,new_back)
s=s.replace("$('#flip').addEventListener('click',()=>{$('#back').hidden=false;$('#flip').hidden=true;say(w.z.replace(/…/g,''))});","$('#flip').addEventListener('click',()=>{$('#back').hidden=false;$('#flip').hidden=true;say(w.z.replace(/…/g,''));reveal($('#gradeRow'))});")
s=s.replace('<div class="row" style="justify-content:center"><button class="btn" type="button" data-g="0">','<div class="row" id="gradeRow" style="justify-content:center"><button class="btn" type="button" data-g="0">')
# vocab quiz reveal
s=s.replace("$('#nx').addEventListener('click',()=>{i++;ask()});$('#nx').focus()}));","$('#nx').addEventListener('click',()=>{i++;ask();reveal($('#vbody'))});buzz(ok);reveal($('#fb'));$('#nx').focus({preventScroll:true})}));")
# vocab list pagination
s=s.replace("$('#wl').innerHTML=list.slice(0,240).map(","const lim=vLim;$('#wl').innerHTML=list.slice(0,lim).map(")
s=s.replace("}).join('')+(list.length>240?`<p class=\"muted\">আরও ${bnNum(list.length-240)}টি আছে, খোঁজ দিয়ে ছোট করো।</p>`:'');};","}).join('')+(list.length>lim?`<button type=\"button\" class=\"btn\" id=\"vMore\" style=\"grid-column:1/-1\">আরও দেখাও (বাকি ${bnNum(list.length-lim)}টি)</button>`:'');const vm=$('#vMore');if(vm)vm.addEventListener('click',()=>{vLim+=120;draw()})};")
s=s.replace("$('#vq').addEventListener('input',draw);draw();","$('#vq').addEventListener('input',()=>{vLim=60;draw()});vLim=60;draw();")
s=s.replace("let vMode='list';","let vMode='list',vLim=60;")
open('src/2home.js','w').write(s)

# ---------- practice feedback reveal ----------
ed('src/4qs.js',[
("$('[data-next]',box).addEventListener('click',()=>onDone&&onDone(ok,ans,true));$('[data-next]',box).focus({preventScroll:true});onDone&&onDone(ok,ans,false)};",
 "$('[data-next]',box).addEventListener('click',()=>{onDone&&onDone(ok,ans,true);reveal(box.closest('.card'))});$('[data-next]',box).focus({preventScroll:true});buzz(ok);reveal(fbEl);onDone&&onDone(ok,ans,false)};"),
("<div class=\"row\" style=\"margin-top:10px\"><button class=\"btn pri\" type=\"button\" data-next>পরের অনুচ্ছেদ</button></div>`;$('[data-next]',box).addEventListener('click',()=>onDone&&onDone(true,null,true))}}));",
 "<div class=\"row\" style=\"margin-top:10px\"><button class=\"btn pri\" type=\"button\" data-next>পরের অনুচ্ছেদ</button></div>`;reveal(fbEl);$('[data-next]',box).addEventListener('click',()=>{onDone&&onDone(true,null,true);reveal(box.closest('.card'))})}}));"),
])
ed('src/3tones.js',[
("$('#nx').addEventListener('click',ask);$('#nx').focus()}));","$('#nx').addEventListener('click',()=>{ask();reveal($('#tb .card'))});buzz(ok);reveal(fb);$('#nx').focus({preventScroll:true})}));"),
])
