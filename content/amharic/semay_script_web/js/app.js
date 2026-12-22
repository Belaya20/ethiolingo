/* SEMAY Script: UI logic. Content comes from data/content.js (window.SEMAY). */
const D=window.SEMAY,$=s=>document.querySelector(s),au=new Audio();let stop=false,zoom=1;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2000)};
const play=p=>{au.pause();au.src=p;return au.play().catch(()=>{})};
async function queue(items,mark,btn){if(btn.dataset.run){stop=true;au.pause();au.dispatchEvent(new Event('ended'));return}
 stop=false;btn.dataset.run=1;btn.textContent='■ Stop';
 for(let i=0;i<items.length&&!stop;i++){mark(i);await new Promise(r=>{au.onended=r;au.onerror=r;play(items[i].audio)})}
 au.onended=au.onerror=null;mark(-1);delete btn.dataset.run;btn.textContent='▶ Play all'}
const NP=['1-10','11-20','tens-and-hundreds','large'],NT=['፩–፲ · 1 to 10','፲፩–፳ · 11 to 20','፴–፻፻ · 30 to 10,000','Large numbers · million to billion'];
const h=(s)=>{$('#v').innerHTML=s};
function zoomBar(sel){return `<div class="bar"><button onclick="zoom=Math.min(2.4,zoom+.15);document.querySelector('${sel}').style.fontSize=zoom+'em'">A+</button><button onclick="zoom=Math.max(.7,zoom-.15);document.querySelector('${sel}').style.fontSize=zoom+'em'">A−</button></div>`}
function nav(prev,next){return `<div class="nav"><button onclick="location.hash='${prev}'">◀ Back</button><button onclick="location.hash='home'">⌂ Home</button>${next?`<button onclick="location.hash='${next}'">Next ▶</button>`:'<span></span>'}</div>`}
const R={
home(){$('#title').textContent='የግዕዝ ቁጥሮች';h(`<div class="home" style="background-image:url(${D.img.back})"><figure><img src="${D.img.alpha}" alt="Alphabet" onclick="location.hash='alphabet'"><figcaption>ፊደል · Alphabet</figcaption></figure><figure><img src="${D.img.num}" alt="Numbers" onclick="location.hash='numbers1'"><figcaption>ቁጥሮች · Numbers</figcaption></figure></div>`)},
alphabet(){$('#title').textContent='ፊደል · Alphabet';const L=D.letters,m={};L.forEach(l=>m[l.row*10+l.col]=l);
 const cnt=k=>L.filter(l=>l.status==k).length;let g='',rows=Math.max(...L.map(l=>l.row)),T={1:'Base families · 35 rows × 7 orders',36:'Labialized forms · 5 orders',40:'Extra forms'};
 for(let r=1;r<=rows;r++){if(T[r])g+=`<h3>${T[r]}</h3>`;for(let c=1;c<=7;c++){const l=m[r*10+c];g+=l?`<div class="cell ${l.audio?'':'no'}" data-i="${L.indexOf(l)}">${l.char}${l.status=='needs_recording'?'<i style="background:var(--warn)"></i>':l.status!='ok'?'<i style="background:var(--chk)"></i>':''}</div>`:'<div></div>'}}
 h(`<div class="bar"><button id="all">▶ Play all</button><span>${L.length} letters · ${L.filter(l=>l.audio).length} with sound</span><span><span class="dot" style="background:var(--warn)"></span>needs recording (${cnt('needs_recording')})</span><span><span class="dot" style="background:var(--chk)"></span>listening check (${cnt('needs_listening_check')})</span></div><div class="grid">${g}</div>`);
 const els=[...document.querySelectorAll('.cell')];els.forEach(e=>e.onclick=()=>{const l=L[e.dataset.i];if(l.audio){toast('ፊደል: '+l.char);play(l.audio)}else toast('ፊደል: '+l.char+' · audio not recorded yet')});
 const items=els.filter(e=>L[e.dataset.i].audio);$('#all').onclick=ev=>queue(items.map(e=>L[e.dataset.i]),i=>{els.forEach(e=>e.classList.remove('now'));if(i>=0){items[i].classList.add('now');items[i].scrollIntoView({block:'center',behavior:'smooth'})}},ev.target)},
numbers(p){$('#title').textContent='ቁጥሮች · '+NT[p];const N=D.numerals.filter(n=>n.group==NP[p]);
 h(`<div class="bar"><button id="all">▶ Play all</button><span>${N.length} numbers</span></div><div class="list">${N.map(n=>`<div class="num"><b>${n.numeral}</b><div>${n.name}${n.review?`<small>To verify: ${n.review}</small>`:''}</div><span class="v">${n.value.toLocaleString('en-US')}</span></div>`).join('')}</div>${nav(p?'numbers'+p:'home',p<3?'numbers'+(p+2):'table')}`);
 const els=[...document.querySelectorAll('.num')];els.forEach((e,i)=>e.onclick=()=>{toast(N[i].numeral+' · '+N[i].value.toLocaleString('en-US'));play(N[i].audio)});
 $('#all').onclick=ev=>queue(N,i=>els.forEach((e,j)=>e.classList.toggle('now',j==i)),ev.target)},
table(){$('#title').textContent='የግእዝ ቁጥሮች · Table';h(`<div class="bar">${D.t.th}</div>${zoomBar('#t')}<div class="txt" id="t" style="font-size:${zoom}em">${D.t.table}</div>${nav('numbers4')}`)},
about(){$('#title').textContent=D.t.aboutT;h(`${zoomBar('#t')}<div class="txt" id="t" style="font-size:${zoom}em">${D.t.about}</div>`)},
us(){$('#title').textContent='ስለ እኛ · About us';h(`<div class="txt">${D.t.us}</div>`)},
rate(){$('#title').textContent='ኮከብ ይስጡ · Rate';h(`<p>ኮከብ ይስጡ · Rate this app</p><div class="stars">${[1,2,3,4,5].map(n=>`<button data-n="${n}">☆</button>`).join('')}</div><p class="bar">In the Android app this also opened the Google Play page.</p>`);
 document.querySelectorAll('.stars button').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;document.querySelectorAll('.stars button').forEach(x=>x.textContent=+x.dataset.n<=n?'★':'☆');toast(D.t.r1+' '+n+' '+D.t.r2)})}};
function render(){stop=true;au.pause();$('#menuList').hidden=true;const k=(location.hash.slice(1)||'home'),m=k.match(/^numbers([1-4])$/);zoom=1;
 $('#back').style.visibility=k=='home'?'hidden':'visible';m?R.numbers(+m[1]-1):(R[k]||R.home)();scrollTo(0,0)}
$('#back').onclick=()=>{history.length>1?history.back():location.hash='home'};$('#menu').onclick=e=>{e.stopPropagation();$('#menuList').hidden=!$('#menuList').hidden};document.onclick=()=>$('#menuList').hidden=true;
$('#theme').onclick=()=>{const d=document.documentElement,dark=getComputedStyle(d).colorScheme.includes('dark');d.dataset.theme=dark?'light':'dark';try{localStorage.setItem('th',d.dataset.theme)}catch(e){}};
try{const t=localStorage.getItem('th');if(t)document.documentElement.dataset.theme=t}catch(e){}
addEventListener('hashchange',render);render();
