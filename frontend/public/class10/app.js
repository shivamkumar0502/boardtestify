{
const $=i=>document.getElementById(i),app=$('app'),sheet=$('sheet'),L='ABCD';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={next:'M9 5l7 7-7 7',mark:'M6 4h12v16l-6-4.500L6 20z',find:'M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M16 16l5 5',play:'M9 6l9 6-9 6z',redo:'M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500',ok:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12l3 3 5-6'};
const pic={science:'<path d="M32 10h20M36 10v24L16 70q-3 6 4 6h44q7 0 4-6L48 34V10M26 54h32"/>',maths:'<path d="M12 72h60L12 14zM24 60h20L24 41z"/>',social:'<circle cx="42" cy="36" r="26"/><path d="M16 36h52M42 10c-16 14-16 38 0 52M42 10c16 14 16 38 0 52M42 62v12M26 76h32"/>',hindi:'<path d="M8 20h68M58 20v52M20 32c14-8 24 6 8 14 18 0 16 22 0 22-8 0-12-4-14-8M36 46h22"/>',sanskrit:'<path d="M22 60h40q-4 12-20 12T22 60zM42 14c14 18 12 34 0 38-12-4-14-20 0-38z"/>',english:'<path d="M10 68 28 18l18 50M17 50h22M74 42v26"/><circle cx="62" cy="55" r="12"/>'};

// Phone me save hone wala data: A = har prashn ka pichhla uttar (1 sahi, 0 galat), S = save kiye, W = adhyay ka chalu set
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
let A=get('bt10a',{}),S=get('bt10s',[]),W=get('bt10w',{}),last=get('bt10l',''),mode=get('bt10o',{}).mode==='t'?'t':'p';
let D,V=null,term='',grp={},done={};const C={};
const old=get('bt10z',null);if(old?.key&&!old.end&&!W[old.key]){W[old.key]={m:old.mode==='t'?'t':'p',a:old.ans||{}};last=last||old.key}
const chs=s=>s.groups.flatMap(g=>g.chapters),sub=id=>D.subjects.find(s=>s.id===id);
const cid=q=>q.replace(/-q[^-]*$/,''),sid=q=>q.split('-')[0];
const chap=id=>{const s=sub(sid(id)),c=s&&chs(s).find(c=>c.id===id);return c&&{s,c}};
const count=()=>{done={};for(const q in A)if(A[q])done[cid(q)]=(done[cid(q)]||0)+1;const n=wrong().length;$('nm').textContent=n?n>99?'99+':n:''};
const wrong=()=>Object.keys(A).filter(q=>!A[q]&&chap(cid(q)));
const dn=c=>Math.min(done[c.id]||0,c.n),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const load=id=>C[id]??=fetch(`data/${id}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>C[id]=j).catch(e=>{delete C[id];throw e});
const Q=id=>C[sid(id)]?.[cid(id)]?.find(q=>q.id===id);
const bar=(a,b)=>`<progress max="${b||1}" value="${a}" aria-hidden="true"></progress>`;
const go=h=>{if(location.hash.slice(1)===h)show();else location.hash=h};
let st;const snack=t=>{$('snack').textContent=t;$('snack').classList.add('s');clearTimeout(st);st=setTimeout(()=>$('snack').classList.remove('s'),2200)};
const save=()=>{if(V?.ch){W[V.ch]={m:V.m,a:V.a,...(V.end?{end:1}:{})};put('bt10w',W)}};

const row=(c,x)=>{const d=dn(c),w=W[c.id],n=w&&!w.end?Object.keys(w.a).length:0;return`<button class="ch${d===c.n?' full':''}" data-go="${c.id}"><i>${c.no}</i><span>${esc(c.name)}<small>${x?x+', ':''}${n?`${n}/${c.n} हल किए`:d?`${d}/${c.n} सही`:c.n+' प्रश्न'}</small>${d?bar(d,c.n):''}</span>${ic(I.next)}</button>`};
function hits(){const t=term.trim().toLowerCase();if(!t)return'';
  const r=D.subjects.flatMap(s=>chs(s).filter(c=>`${c.name} ${s.name} ${s.english}`.toLowerCase().includes(t)).map(c=>row(c,esc(s.name))));
  return r.length?r.slice(0,40).join(''):'<p class="pad">यह अध्याय नहीं मिला। नाम का एक शब्द लिखकर देखें।</p>'}
function home(){
  const l=last&&chap(last),w=l&&W[last],n=w&&!w.end?Object.keys(w.a).length:0;
  app.innerHTML=`<div class="hero in"><h2>कौन-सा विषय पढ़ना है?</h2><label class="find">${ic(I.find)}<input id="find" type="search" placeholder="अध्याय खोजें" aria-label="अध्याय खोजें" autocomplete="off" value="${esc(term)}"></label></div>
  <div class="in"><div id="hits">${hits()}</div><div id="rest" ${term.trim()?'hidden':''}>
  ${l?`<button class="cont" data-go="${last}"><span><small>${n?'यहाँ से जारी रखें':'पिछला अध्याय'}</small><b>${esc(l.c.name)}</b><small>${n?`${n}/${l.c.n} प्रश्न हल किए`:esc(l.s.name)}</small></span><i class="play">${ic(I.play)}</i></button>`:''}
  <h2 class="h">सभी विषय</h2><div class="subs">${D.subjects.map(s=>{const a=chs(s);return`<button class="sub c-${esc(s.id)}" data-go="${s.id}"><h3>${esc(s.name)}</h3><small>${a.length} अध्याय</small><svg viewBox="0 0 84 84" aria-hidden="true">${pic[s.id]||''}</svg>${bar(sum(a,dn),sum(a,c=>c.n))}</button>`}).join('')}</div>
  <footer>बिना लॉगिन, बिल्कुल मुफ्त। यह अभ्यास ऐप है, बिहार बोर्ड (BSEB) का आधिकारिक ऐप नहीं।</footer></div></div>`}
function subject(s){
  const g=grp[s.id]??-1,many=s.groups.length>1;load(s.id)?.catch?.(()=>{});
  app.innerHTML=`${many?`<div class="chips in"><button class="chip" data-g="-1" aria-pressed="${g<0}">सभी</button>${s.groups.map((x,k)=>`<button class="chip" data-g="${k}" aria-pressed="${g===k}">${esc(x.name)}</button>`).join('')}</div>`:''}<div class="in">
  ${s.groups.map((x,k)=>g>=0&&g!==k?'':`${many&&g<0?`<h2 class="gt">${esc(x.name)}</h2>`:''}<div class="chs">${x.chapters.map(c=>row(c)).join('')}</div>`).join('')}</div>`}

// ---- ek adhyay ke sabhi prashn ek saath ----
const shown=id=>V.end||(V.m==='p'&&V.a[id]!=null);
function card(id,k){
  const q=Q(id),a=V.a[id],s=shown(id),ok=a===q.answer,sv=S.includes(id);
  return`<div class="qh"><h2>${k+1}. ${esc(q.question)}</h2><button class="ib ${sv?'on':''}" data-save="${esc(id)}" aria-pressed="${sv}" aria-label="प्रश्न ${k+1} सेव करें">${ic(I.mark)}</button></div>
  ${q.options.map((o,j)=>`<button class="o ${s&&j===q.answer?'ok':s&&j===a?'no':!s&&j===a?'me':''}" data-o="${j}" ${s?'disabled':`aria-pressed="${j===a}"`}><i>${L[j]}</i><span>${esc(o)}</span></button>`).join('')}
  <div aria-live="polite">${s?`<div class="ex ${ok?'g':'r'}"><b>${ok?'सही उत्तर':a==null?`आपने छोड़ दिया। सही उत्तर ${L[q.answer]} है।`:`गलत। सही उत्तर ${L[q.answer]} है।`}</b>${esc(q.explanation)}</div>`:''}</div>`}
const right=()=>V.ids.filter(id=>V.a[id]===Q(id).answer).length,ansd=()=>V.ids.filter(id=>V.a[id]!=null).length;
function dock(){
  const n=ansd(),t=V.ids.length,e=$('dock');if(!e)return;
  e.innerHTML=V.end?`<button class="tonal" data-pal>सभी नंबर</button><button class="fill" data-again>फिर से हल करें</button>`:`<button class="cnt" data-pal aria-label="${n}/${t} हल किए, सभी नंबर देखें"><b>${n}/${t}</b> हल किए${bar(n,t)}</button>${n===t||V.m==='t'?`<button class="fill" data-end>${V.m==='t'?'जमा करें':'परिणाम देखें'}</button>`:`<button class="tonal" data-jump>अगला बाकी</button>`}`}
function score(){
  const t=V.ids.length,r=right(),n=ansd(),c=V.ch&&chap(V.ch),all=c&&chs(c.s),nx=c&&all[all.indexOf(c.c)+1];
  return`<div class="score"><strong>${r}/${t}</strong><p>${r===t?'सब सही! ':r/t>=.7?'बहुत अच्छा! ':''}${n-r} गलत, ${t-n} छोड़े</p><div class="btns">${r<t?'<button class="fill" data-wrong>केवल गलत फिर करें</button>':''}${nx?`<button class="tonal" data-go="${nx.id}">अगला अध्याय</button>`:''}</div></div>`}
function paint(){
  app.innerHTML=`${V.ch&&!V.end?`<div class="tool in nr"><div class="seg"><button data-mode="p" aria-pressed="${V.m==='p'}">अभ्यास</button><button data-mode="t" aria-pressed="${V.m==='t'}">टेस्ट</button></div></div>`:''}
  <div class="in nr">${V.end?score():`<p class="hint">${V.m==='t'?'उत्तर "जमा करें" दबाने के बाद दिखेंगे।':V.ch?'विकल्प दबाते ही सही उत्तर दिखेगा।':V.note}</p>`}${V.ids.map((id,k)=>`<section class="qc" id="q${k}" data-k="${k}">${card(id,k)}</section>`).join('')}</div><div class="dock in nr" id="dock"></div>`;dock()}
const redo=k=>{$('q'+k).innerHTML=card(V.ids[k],k)};
const jump=k=>$('q'+k)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
const mark=(id,ok)=>{A[id]=ok?1:0};
function answer(k,o){
  const id=V.ids[k];if(shown(id))return;const q=Q(id);V.a[id]=o;
  if(V.m==='p'){mark(id,o===q.answer);put('bt10a',A);count();try{navigator.vibrate?.(o===q.answer?15:[25,40,25])}catch{}}
  save();redo(k);dock();(V.m==='p'?$('q'+k).querySelector('[data-save]'):$('q'+k).querySelector(`[data-o="${o}"]`)).focus({preventScroll:true})}
function finish(){for(const id of V.ids)if(V.a[id]!=null)mark(id,V.a[id]===Q(id).answer);put('bt10a',A);count();V.end=true;save();paint();scrollTo(0,0)}
function pal(){
  sheet.innerHTML=`<h2>सभी प्रश्न</h2><div class="pal">${V.ids.map((id,k)=>{const a=V.a[id];return`<button class="${a==null?V.end?'r':'':shown(id)?a===Q(id).answer?'g':'r':'a'}" data-at="${k}">${k+1}</button>`}).join('')}</div><div class="btns">${V.end?'':`<button class="fill" data-end>${V.m==='t'?'जमा करें':'परिणाम देखें'}</button>`}<button class="tonal" data-close>बंद करें</button></div>`;sheet.showModal()}
const empty=(t,p,i,b='<button class="fill" data-go="">विषय चुनें</button>')=>{app.innerHTML=`<div class="em">${ic(i)}<h2>${t}</h2><p>${p}</p>${b}</div>`};
const fail=()=>{document.body.className='';V=null;empty('प्रश्न लोड नहीं हुए','इंटरनेट जाँचें और फिर से कोशिश करें।',I.redo,'<button class="fill" data-retry>फिर से कोशिश करें</button>')};

const up=()=>{const h=location.hash.slice(1);return h.includes('-')?sid(h):''};
async function show(){
  const h=location.hash.slice(1),f=h.includes('-')&&chap(h),s=sub(h),bag=h==='mistakes'||h==='saved';if(sheet.open)sheet.close();
  document.body.className=f?'solve':s||bag?'':'home';$('back').hidden=!f&&!s;
  $('ttl').textContent=f?f.c.name:s?s.name:h==='mistakes'?'गलतियाँ':h==='saved'?'सेव किए प्रश्न':'BoardTestify';
  document.querySelectorAll('#nav button').forEach(b=>{b.dataset.go===(bag?h:'')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  V=null;
  if(!f&&!bag)return s?subject(s):home();
  const ids=bag?(h==='saved'?S:wrong()).filter(q=>chap(cid(q))):[];
  if(bag&&!ids.length)return h==='saved'?empty('कोई प्रश्न सेव नहीं है','प्रश्न के पास बने निशान को दबाएँ, वह यहाँ आ जाएगा।',I.mark):empty('अभी कोई गलती नहीं','जो प्रश्न गलत होंगे, वे यहाँ जमा होंगे।',I.ok);
  app.innerHTML='<p class="pad">प्रश्न खुल रहे हैं…</p>';
  try{await Promise.all((bag?[...new Set(ids.map(sid))]:[f.s.id]).map(load))}catch{if(location.hash.slice(1)===h)fail();return}
  if(location.hash.slice(1)!==h)return;
  if(bag){document.body.className='solve bag';$('back').hidden=false;V={ids:ids.filter(Q).slice(0,100),a:{},m:'p',note:h==='saved'?'आपके सेव किए प्रश्न।':'सही उत्तर देने पर प्रश्न इस सूची से हट जाएगा।'};if(!V.ids.length)return home()}
  else{const l=C[f.s.id][h].map(q=>q.id),w=W[h],a={};for(const q in w?.a||{})if(l.includes(q))a[q]=w.a[q];V={ch:h,ids:l,a,m:w?.m||mode,end:!!w?.end};last=h;put('bt10l',h)}
  paint();
  const k=V.end||!ansd()?-1:V.ids.findIndex(id=>V.a[id]==null);if(k>0)$('q'+k).scrollIntoView()}
const restart=ids=>{V={...V,ids:ids||(V.ch?C[sid(V.ch)][V.ch].map(q=>q.id):V.ids),a:{},end:false};if(ids){V.ch=null;V.note='केवल गलत और छूटे प्रश्न।';V.m='p'}save();paint();scrollTo(0,0)};
addEventListener('hashchange',()=>{if(!D)return;scrollTo(0,0);show();app.focus({preventScroll:true})});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||getComputedStyle(b).overflow!=='hidden')return;const r=b.getBoundingClientRect(),d=2*Math.max(r.width,r.height),x=document.createElement('span');x.className='rp';x.style.width=x.style.height=d+'px';x.style.left=e.clientX-r.left-d/2+'px';x.style.top=e.clientY-r.top-d/2+'px';b.append(x);setTimeout(()=>x.remove(),500)});
document.addEventListener('click',e=>{
  if(e.target===sheet)return sheet.close();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('retry'in d)return D?show():boot();if(!D)return;
  if(b.id==='back')return go(up());
  if('go'in d)return go(d.go);
  if(d.g){grp[location.hash.slice(1)]=+d.g;const x=app.querySelector('.chips').scrollLeft;show();app.querySelector('.chips').scrollLeft=x;return scrollTo(0,0)}
  if(d.save){const on=!S.includes(d.save);S=on?[d.save,...S]:S.filter(x=>x!==d.save);put('bt10s',S);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);return snack(on?'प्रश्न सेव हो गया':'सेव से हटाया')}
  if('close'in d)return sheet.close();
  if(!V)return;
  if(d.o)return answer(+b.closest('.qc').dataset.k,+d.o);
  if(d.mode){if(d.mode===V.m)return;mode=d.mode;put('bt10o',{mode});const had=ansd();V.m=mode;V.a={};save();paint();scrollTo(0,0);app.querySelector(`[data-mode=${mode}]`).focus();return snack(`${mode==='t'?'टेस्ट':'अभ्यास'} शुरू${had?', पुराने उत्तर हटाए':''}`)}
  if('pal'in d)return pal();
  if(d.at){sheet.close();return jump(+d.at)}
  if('jump'in d){const y=[...app.querySelectorAll('.qc')].find(x=>x.getBoundingClientRect().top>150)?.dataset.k||0,f=(k)=>V.a[V.ids[k]]==null;let k=V.ids.findIndex((_,k)=>k>=y&&f(k));if(k<0)k=V.ids.findIndex((_,k)=>f(k));return jump(k)}
  if('end'in d){if(sheet.open)sheet.close();return finish()}
  if('again'in d)return restart();
  if('wrong'in d)return restart(V.ids.filter(id=>V.a[id]!==Q(id).answer));
});
document.addEventListener('input',e=>{if(e.target.id==='find'){term=e.target.value;$('hits').innerHTML=hits();$('rest').hidden=!!term.trim()}});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({term,grp}));
const boot=d=>fetch('data/index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{D=j;if(d?.term)term=d.term;if(d?.grp)grp=d.grp;count();return show()}).catch(fail);
hot?.ready?hot.ready(boot):boot(hot?.data);
if(/(^|\.)boardtestify\.com$|^localhost$/.test(location.hostname))navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
