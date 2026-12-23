/* SEMAY Oromo: screens, routing and audio. Content comes from data/content.js (window.SEMAY_OROMO). */
const $=s=>document.querySelector(s),L=window.SEMAY_OROMO.letters,au=new Audio(),vo=v=>v=='male'?'♂':'♀';
const TYPES={all:'All',vowel:'Vowels',consonant:'Consonants',digraph:'Digraphs'};let flt='all',run=0;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1800)};
const stopAll=()=>{run++;au.pause();au.dispatchEvent(new Event('ended'));document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'))};
const say=(p,el)=>new Promise(r=>{au.onended=au.onerror=r;au.src=p;el&&el.classList.add('now');au.play().catch(r)}).then(()=>el&&el.classList.remove('now'));
async function seq(steps,btn){const on=btn.dataset.my&&btn.dataset.on;stopAll();document.querySelectorAll('.pl').forEach(b=>{b.dataset.on='';b.textContent=b.dataset.t});if(on)return;
 const my=run;btn.dataset.on=1;btn.dataset.my=my;btn.textContent='■ Stop';
 for(const s of steps){if(my!==run)break;s.el.scrollIntoView({block:'center',behavior:'smooth'});await say(s.p,s.el);await new Promise(r=>setTimeout(r,180))}
 if(btn.dataset.my==my){btn.dataset.on='';btn.textContent=btn.dataset.t}}
const card=l=>`<div class="card" id="c-${l.id}"><span class="vo" title="${l.letter_voice} voice">${vo(l.letter_voice)}</span><a class="op" href="#letter-${l.id}" title="Open flashcard" aria-label="Open ${l.upper}">⤢</a>
<button class="big" data-p="${l.letter_audio}" data-id="${l.id}" aria-label="Play letter ${l.upper}">${l.upper}<small>${l.lower}</small></button>
<button class="wd" data-p="${l.word_audio}" data-id="${l.id}" aria-label="Play word ${l.word}">🔊 ${l.word} <span class="vo" style="position:static">${vo(l.word_voice)}</span></button></div>`;
const R={
home(){$('#title').textContent='Afaan Oromoo';$('#v').innerHTML=`<div class="home"><h2>Afaan Oromoo</h2><button class="start" id="go" aria-label="Start"><img src="assets/img/oromo-flag-button.png" alt=""></button><p>Tap the flag to start</p><p>${L.length} letters · ${L.length*2} recordings</p></div>`;$('#go').onclick=()=>location.hash='alphabet'},
alphabet(){$('#title').textContent='Qubee · Alphabet';const c=k=>k=='all'?L.length:L.filter(l=>l.type==k).length;
 $('#v').innerHTML=`<div class="tools">${Object.keys(TYPES).map(k=>`<button class="chip" data-f="${k}" aria-pressed="${k==flt}">${TYPES[k]} ${c(k)}</button>`).join('')}</div>
<div class="tools"><button class="pl" id="pa" data-t="▶ Letters">▶ Letters</button><button class="pl" id="pb" data-t="▶ Letters + words">▶ Letters + words</button></div>
<p class="leg">♂ male voice · ♀ female voice (taken from the recording file names). Tap a letter or its word to hear it. ⤢ opens a flashcard.</p>
<div class="grid">${L.filter(l=>flt=='all'||l.type==flt).map(card).join('')}</div>`;
 document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{stopAll();flt=b.dataset.f;R.alphabet()});
 const items=L.filter(l=>flt=='all'||l.type==flt),el=(l,k)=>document.querySelector(`#c-${l.id} ${k}`);
 $('#pa').onclick=e=>seq(items.map(l=>({p:l.letter_audio,el:el(l,'.big')})),e.target);
 $('#pb').onclick=e=>seq(items.flatMap(l=>[{p:l.letter_audio,el:el(l,'.big')},{p:l.word_audio,el:el(l,'.wd')}]),e.target)},
letter(id){const i=L.findIndex(l=>l.id==id);if(i<0)return R.alphabet();const l=L[i],pv=L[(i+L.length-1)%L.length],nx=L[(i+1)%L.length];$('#title').textContent=`${l.upper} · ${l.word}`;
 $('#v').innerHTML=`<div class="fl"><button class="L" data-p="${l.letter_audio}" aria-label="Play letter">${l.upper}<small>${l.lower}</small></button><div class="W">${l.word}</div>
<div class="row"><button class="pl" data-p="${l.letter_audio}">🔊 Letter ${vo(l.letter_voice)}</button><button class="pl" data-p="${l.word_audio}">🔊 Word ${vo(l.word_voice)}</button><button id="both">Both</button></div>
<div class="nav"><a href="#letter-${pv.id}"><button>◀ ${pv.upper}</button></a><a href="#alphabet"><button>Alphabet</button></a><a href="#letter-${nx.id}"><button>${nx.upper} ▶</button></a></div></div>`;
 $('#both').onclick=async()=>{stopAll();const my=run;await say(l.letter_audio,document.querySelector('.L'));if(my===run){await new Promise(r=>setTimeout(r,200));if(my===run)await say(l.word_audio,document.querySelector('.W'))}}}};
function render(){stopAll();const k=location.hash.slice(1)||'home',m=k.match(/^letter-([a-z]+)$/);$('#back').style.visibility=k=='home'?'hidden':'visible';
 m?R.letter(m[1]):(R[k]&&k!='letter'?R[k]():R.home());scrollTo(0,0)}
$('#v').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;stopAll();const l=L.find(x=>x.id==b.dataset.id);say(b.dataset.p,b.matches('.big,.wd')?b:null);if(l)toast(b.matches('.wd')?l.word:l.upper+' '+l.lower)});
addEventListener('keydown',e=>{const m=location.hash.match(/^#letter-([a-z]+)$/);if(!m)return;const i=L.findIndex(l=>l.id==m[1]);
 if(e.key=='ArrowRight')location.hash='letter-'+L[(i+1)%L.length].id;if(e.key=='ArrowLeft')location.hash='letter-'+L[(i+L.length-1)%L.length].id;if(e.key==' '){e.preventDefault();say(L[i].letter_audio)}});
$('#back').onclick=()=>{const h=location.hash;location.hash=history.length>1&&!/^#letter/.test(h)?'home':'alphabet'};
$('#theme').onclick=()=>{const d=document.documentElement,dark=getComputedStyle(d).colorScheme.includes('dark');d.dataset.theme=dark?'light':'dark';try{localStorage.setItem('th',d.dataset.theme)}catch(e){}};
try{const t=localStorage.getItem('th');if(t)document.documentElement.dataset.theme=t}catch(e){}
addEventListener('hashchange',render);render();
