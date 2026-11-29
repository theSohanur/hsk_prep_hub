/* ---------- phone navigation ---------- */
const BNAV=[['home','হোম','家',['home']],['vocab','শব্দ','词',['vocab']],['tones','টোন','音',['tones']],['practice','অনুশীলন','练',['practice','guide','grammar','listening','reading','writing','speaking','survival']],['mock','মক টেস্ট','考',['mock']]];
function renderBnav(v){const n=$('#bnav');if(!n)return;n.innerHTML=BNAV.map(([k,t,i,grp])=>`<a href="#${k}" class="${grp.includes(v)?'on':''}" ${grp.includes(v)?'aria-current="page"':''}><span class="bi" aria-hidden="true">${i}</span><span>${t}</span></a>`).join('')}
function viewPractice(app){
  const items=[['guide','শুরু করো','始','নতুন? কোথা থেকে শুরু করবে, প্রতিদিন কী করবে'],['listening','Listening','听',DESC.listening],['reading','Reading','读',DESC.reading],['writing','Writing','写',DESC.writing],['speaking','Speaking','说',DESC.speaking],['grammar','ব্যাকরণ','法',DESC.grammar],['survival','চীনে দৈনন্দিন','生',DESC.survival]];
  app.innerHTML=`<h1>অনুশীলন</h1><p class="muted" style="margin-bottom:14px">কোন দক্ষতা অনুশীলন করবে বেছে নাও। এখন চলছে <b>${verName()}</b>, লেভেল: <b>${ST.set.lv==='all'?'সব':'HSK '+bnNum(ST.set.lv)}</b>।</p>
  <div class="stack">${items.map(([k,t,i,d])=>`<a class="card sec prow" href="#${k}"><span class="ico">${i}</span><span><b style="font-size:18px">${t}</b><br><span class="muted small">${d}</span></span><span class="chev" aria-hidden="true">›</span></a>`).join('')}</div>`;
}
