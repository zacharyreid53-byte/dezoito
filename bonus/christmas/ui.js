const $=id=>document.getElementById(id),KEY='dezoito-christmas-v1';
let S={cur:'',slots:{},notes:false,won:{}},cur=null,SHAPE=SHAPES[0],sel=-1,hist={},ring=null,wrong=new Set();
const digits=k=>PUZ[k].map(s=>[...s].map(Number));
function makeSlot(k){const[given,sol]=digits(k);return{val:given.slice(),notes:given.map(()=>0),sec:0,done:false,hints:0,given,sol}}
// Solved ones stay solved after Start over. On the website, the Arcade record also knows what was solved on the player's other devices.
const solved=()=>{const w={...S.won};try{for(const r of Object.values(window.ARC?.log()||{}))if(r[8]&&r[0].startsWith('christmas/'))w[r[0].slice(10)]=1}catch{}return w};
const G=()=>S.slots[cur],H=()=>hist[cur]=hist[cur]||{u:[],r:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// Colors: two pale tones to play on, two full ones for the solved picture, and the numbers' color there.
const COL={g:['#d6f1d2','#b3e2a9','#1f8f4a','#187a3d','#fff'],r:['#ffdbd6','#ffbdb5','#d92b35','#bd1f2b','#fff'],w:['#ffffff','#e4edf9','#ffffff','#e6f0fb','#33507d'],o:['#fbe6c4','#f3cd98','#f6b52e','#e9a21c','#5a3600'],
 b:['#ead8c5','#d6b795','#8a5a34','#784b29','#fff'],n:['#e0ebfc','#bdd5f4','#7fb6f2','#6aa5e8','#0d2c57'],t:['#f7e1c8','#e9c69d','#c98342','#b87334','#fff']};
const LIGHT=['#ffe14d','#ff5a4f','#59b8ff','#ffffff','#6be07a'];
const col=(s,t)=>COL[s.pick(t.x+t.dx/3,t.y+t.dy/3)];
// Board
const P=(x,y)=>x*100+' '+y*100,tri=t=>`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z`;
let cells=[];
const badge=d=>d.total==18?'':`<circle class="dot" cx="${d.x*100}" cy="${d.y*100}" r="16"/><text class="tot" x="${d.x*100}" y="${d.y*100}">${d.total}</text>`;
const eye=([x,y])=>`<g class="face" transform="translate(${x*100} ${y*100})"><circle r="21" fill="#fff" stroke="#13213f" stroke-width="4"/><circle r="12" fill="#13213f"/><circle r="5" cx="-5" cy="-6" fill="#fff"/></g>`;
const nose=([x,y,c])=>`<circle class="face" cx="${x*100}" cy="${y*100}" r="22" fill="${c}" stroke="#13213f" stroke-width="4"/>`;
const star=([x,y],on)=>`<path class="face" transform="translate(${x*100} ${y*100-34})" d="${[...Array(10)].map((_,i)=>{const r=i%2?22:50,a=i*Math.PI/5;return(i?'L':'M')+(r*Math.sin(a)).toFixed(1)+' '+(-r*Math.cos(a)).toFixed(1)}).join('')}Z" fill="#ffd83d" stroke="#13213f" stroke-width="4" stroke-linejoin="round"/>`;
const plain=s=>SQ.filter(q=>![...(s.eyes||[]),...(s.nose?[s.nose]:[])].some(e=>e[0]==q.x&&e[1]==q.y));
const extras=s=>(s.eyes||[]).map(eye).join('')+(s.nose?nose(s.nose):'')+(s.star?star(s.star):'');
const view=s=>{const up=s.star?95:20;return[-20,-up,W*100+40,HT*100+20+up]};
function build(){const s=SHAPE,v=view(s),legs={};$('board').setAttribute('viewBox',v.join(' '));$('board').setAttribute('aria-label',s.name+' board');$('plate').style.setProperty('--ar',(v[2]/v[3]).toFixed(3));
  T.forEach(t=>[[t.x+t.dx,t.y],[t.x,t.y+t.dy]].forEach(p=>{legs['M'+P(t.x,t.y)+'L'+P(...p)]=1}));
  $('board').innerHTML=T.map((t,i)=>{const c=col(s,t),a=t.x%2;return `<g class="cell${a?' alt':''}" data-i="${i}" role="button" tabindex="-1" style="--c:${c[a]};--f:${c[2+a]};--t:${c[4]};--d:${Math.hypot(t.x-W/2,t.y-HT/2).toFixed(1)}"><path d="${tri(t)}"/><g></g></g>`}).join('')
  +`<path class="lines" stroke-dasharray="13 8" d="${T.map(t=>`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`).join('')}"/><path class="lines" d="${Object.keys(legs).join('')}"/>`
  +plain(s).map((q,i)=>`<g style="--l:${LIGHT[(q.x+2*q.y+i)%5]};--w:${-(i*.7%3.6).toFixed(1)}s"><circle class="halo" cx="${q.x*100}" cy="${q.y*100}" r="24"/><rect class="box" x="${q.x*100-12}" y="${q.y*100-12}" width="24" height="24"/></g>`).join('')+extras(s)+'<path id="ring" class="lines"/><g id="totals"></g>';
  cells=[...$('board').querySelectorAll('.cell')]}
// The 12 pictures on the first screen
let shown=0;
function home(){let n=0;const W=solved();$('doors').innerHTML=SHAPES.map(s=>{use(s);const q=S.slots[s.k],won=W[s.k],on=q&&!won&&q.val.some((x,i)=>x!=q.given[i]);n+=!!won;const v=view(s);
  return `<a href="#${s.k}" class="panel${won?' done':''}"><svg viewBox="${v.join(' ')}" aria-hidden="true">${T.map(t=>{const c=col(s,t)[(won?2:0)+t.x%2];return `<path d="${tri(t)}" fill="${c}" stroke="${won?'#0004':'#13213f55'}" stroke-width="5"/>`}).join('')}${won?plain(s).map((q,i)=>`<circle cx="${q.x*100}" cy="${q.y*100}" r="19" fill="${LIGHT[(q.x+2*q.y+i)%5]}"/>`).join(''):''}${extras(s)}</svg><b>${s.name}</b><span>${won?'Solved':on?'In progress':'Level '+s.level}</span></a>`}).join('');
  shown=n;$('count').textContent=n==12?'All 12 solved. Merry Christmas!':n?`${n} of 12 solved`:''}
$('pad').innerHTML=[1,2,3,4,5,6,7,8].map(n=>`<button id="d${n}" data-n="${n}">${n}</button>`).join('');
// Pencil notes: rows that start beside the right angle, clear of a total printed there.
function mark(t,mask){const L=[];for(let n=1;n<9;n++)if(mask>>n-1&1)L.push(n);
  const k=L.length,[f,off,b0]=k<3?[27,14,31]:k<7?[20,20,16]:[17,19,14],rows=k<3?[k]:k<7?[Math.min(3,k),k-3].filter(x=>x>0):[4,3,k-7].filter(x=>x),w=f*.72;let o='',p=0;if(t.dy<0)rows.reverse();
  rows.forEach((c,r)=>{const d=t.dy<0?rows.length-1-r:r;for(let q=0;q<c;q++){const e=(d?8:off)+w/2,x=t.dx>0?e+q*w:-e-(c-1-q)*w,y=(b0+d*f*.92)*t.dy;
    o+=`<text class="n" style="font-size:${f}px" x="${(t.x*100+x).toFixed(1)}" y="${(t.y*100+y).toFixed(1)}">${L[p++]}</text>`}});return o}
// A diamond's edge; for half a diamond, also the flat side.
const outline=d=>d.m.map(i=>{const t=T[i];return `M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`+(d.m.length>2?'':d.m.every(j=>T[j].dy==t.dy)?`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}`:`M${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`)}).join('');
function draw(){const g=G(),v=g.val,near=new Set(sel<0?[]:PEER[sel]);
  cells.forEach((e,i)=>{const t=T[i],giv=!!g.given[i],cl=e.classList;
    cl.toggle('given',giv);cl.toggle('near',near.has(i));cl.toggle('sel',i==sel);cl.toggle('bad',wrong.has(i));
    e.lastChild.innerHTML=v[i]?`<text x="${(t.x+t.dx*.31)*100}" y="${(t.y+t.dy*.32)*100}">${v[i]}</text>`:g.notes[i]?mark(t,g.notes[i]):'';
    e.setAttribute('aria-label',`Row ${t.r+1}, column ${t.c+1}, ${t.dy>0?'upper':'lower'} ${t.dx>0?'left':'right'}: ${v[i]?v[i]+(giv?', clue':''):'empty'}`);
    e.tabIndex=i==(sel<0?0:sel)?0:-1});
  $('totals').innerHTML=DI.map(badge).join('');
  const sq=ring;$('ring').setAttribute('d',sel<0?'':sq?`M${P(sq.x-1,sq.y-1)}h200v200h-200z`:outline(DI[T[sel].di]));
  if(g.done){$('sum').textContent=SHAPE.name;$('need').textContent='Solved. Press Start over to play it again.'}
  else if(sel<0){$('sum').textContent='Pick a cell';$('need').textContent='You will see its diamond’s total and what its squares still need.'}
  else{const d=DI[T[sel].di],tot=d.m.reduce((a,i)=>a+v[i],0),e=d.m.filter(i=>!v[i]).length;
    $('sum').textContent=d.m.map(i=>v[i]||'?').join(' + ')+(e?`, needs ${d.total}`:` = ${tot}`);
    const q=T[sel].sq.map(s=>[1,2,3,4,5,6,7,8].filter(n=>!SQ[s].m.some(i=>v[i]==n)).join(' ')||'nothing');
    $('need').textContent=(q.length==2?`Its squares still need ${q[0]} and ${q[1]}.`:q.length?`Its square still needs ${q[0]}.`:'This cell is in no square, only the diamond.').replace(' and ',', and ')}
  $('notes').setAttribute('aria-pressed',S.notes);
  for(const b of['notes','erase','check','hint'])$(b).disabled=g.done;
  $('undo').disabled=!H().u.length;$('redo').disabled=!H().r.length;clock()}
function clock(){const s=G().sec;$('time').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0')}
function say(t,label,fn){const m=$('msg');m.textContent='';if(t){const s=document.createElement('span');s.textContent=t;m.append(s)}if(label){const b=document.createElement('button');b.textContent=label;b.onclick=fn;m.append(b)}if(t)m.scrollIntoView({block:'nearest'})}
function select(i,focus){sel=i;ring=null;draw();if(focus)cells[i].focus({preventScroll:true})}
const snap=()=>JSON.stringify([G().val,G().notes]);
function change(fn){const g=G();if(g.done)return;const b=snap();fn(g);if(snap()==b)return;H().u.push(b);H().r=[];const o=JSON.parse(b)[0];wrong=new Set([...wrong].filter(i=>g.val[i]==o[i]));ring=null;say('');finish();draw();save()}
// Winning confetti: triangles, diamonds and strips in the game's colours, fired from both sides, then gone.
let party=0;
function confetti(){cancelAnimationFrame(party);const c=$('confetti'),x=c.getContext('2d'),W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  c.width=W*q;c.height=H*q;c.hidden=false;x.scale(q,q);
  const col=['#ffd83d','#e5262b','#3fc06a','#9ccbff','#ffffff','#ffffff'],R=(a,b)=>a+Math.random()*(b-a),v=Math.sqrt(H)*31;
  const bits=Array.from({length:W<600?130:220},(_,i)=>{const left=i%2,a=R(.7,1.4);return{x:left?-10:W+10,y:H*R(.6,.85),vx:Math.cos(a)*v*R(.5,1.5)*(left?1:-1)*Math.max(1,W/900),vy:-Math.sin(a)*v*R(.8,1.5),s:R(6,12),r:R(0,6),vr:R(-7,7),f:R(0,6),w:R(4,9),k:Math.random()*3|0,c:col[Math.random()*6|0],t:-R(0,.5)}});
  let last=performance.now();const t0=last;
  const frame=now=>{const d=Math.min(.04,(now-last)/1000);last=now;x.clearRect(0,0,W,H);let live=0;const age=(now-t0)/1000;
    for(const p of bits){p.t+=d;if(p.t<0){live++;continue}p.vx*=1-1.1*d;p.vy=Math.min(p.vy+v*1.15*d,v*.3);p.x+=(p.vx+Math.sin(p.t*3+p.f)*30)*d;p.y+=p.vy*d;p.r+=p.vr*d;if(p.y>H+20)continue;live++;
      x.save();x.globalAlpha=Math.max(0,Math.min(1,(6-age)/1.2));x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t*p.w+p.f));x.fillStyle=p.c;x.beginPath();const s=p.s;
      if(p.k==0){x.moveTo(-s,s*.8);x.lineTo(s,s*.8);x.lineTo(0,-s*.8)}else if(p.k==1){x.moveTo(0,-s);x.lineTo(s*.8,0);x.lineTo(0,s);x.lineTo(-s*.8,0)}else x.rect(-s*.9,-s*.35,s*1.8,s*.7);
      x.fill();x.restore()}
    if(live&&age<6)party=requestAnimationFrame(frame);else c.hidden=true};
  party=requestAnimationFrame(frame)}
function calm(){cancelAnimationFrame(party);$('confetti').hidden=true}
function finish(){const g=G();if(g.val.every(x=>x)&&!findWrong().length){g.done=true;S.won[cur]=1;sel=-1;$('board').classList.add('won');confetti();
  say(`Solved in ${g.sec/60|0}:${String(g.sec%60).padStart(2,'0')}${g.hints?`, with ${g.hints} hint${g.hints>1?'s':''}`:', no hints'}.`,...after())}
  else if(g.val.every(x=>x)){wrong=new Set(findWrong());say(`The board is full. ${wrong.size} ${wrong.size>1?'numbers are':'number is'} wrong, shown in red.`)}}
// What to offer after a solved puzzle: the next unsolved one, or the full set of pictures.
function after(){const W=solved(),i=SHAPES.indexOf(SHAPE),n=[...SHAPES.slice(i+1),...SHAPES.slice(0,i)].find(s=>!W[s.k]);
  return n?['Next: '+n.name,()=>{location.hash=n.k}]:['See all 12 pictures',()=>{location.hash='puzzles'}]}
function put(n,force){const i=sel;if(i<0)return say('Pick a cell first.');if(G().given[i])return say('That number is a clue, so it stays.');
  change(g=>{if(S.notes&&!force){if(!g.val[i])g.notes[i]^=1<<n-1;return}
    g.val[i]=g.val[i]==n&&!force?0:n;g.notes[i]=0;if(g.val[i])for(const j of PEER[i])g.notes[j]&=~(1<<n-1)})}
function erase(){const i=sel;if(i>=0&&!G().given[i])change(g=>{g.val[i]=0;g.notes[i]=0})}
function step(a,b){const h=H();if(!h[a].length)return;calm();h[b].push(snap());[G().val,G().notes]=JSON.parse(h[a].pop());G().done=false;$('board').classList.remove('won');wrong.clear();ring=null;say('');finish();draw();save()}
function go(k){calm();S.cur=cur=k;SHAPE=SHAPES.find(s=>s.k==k);use(SHAPE);if(!S.slots[k])S.slots[k]=makeSlot(k);build();sel=-1;ring=null;wrong.clear();
  $('name').textContent=SHAPE.name;$('lv').textContent='Level '+SHAPE.level;$('board').classList.toggle('won',G().done);say('');if(G().done)say('You solved this one.',...after());else{finish();if(!G().done)sel=G().val.indexOf(0)}draw();save()}
function route(){const k=location.hash.slice(1),p=!!PUZ[k];if(!p){calm();cur=null;home()}$('home').hidden=p;$('play').hidden=!p;if(p)go(k);scrollTo(0,0)}
function nextStep(v){const C=basic(v),had=d=>d.m.reduce((a,i)=>a+v[i],0);
  for(const d of DI){const e=d.m.filter(i=>!v[i]);if(e.length==1){const n=d.total-had(d);return{i:e[0],n,why:d.m.length==2?`This half-diamond adds up to ${d.total}, so this one is ${n}.`:`The other 3 cells in this diamond add up to ${had(d)} and it needs ${d.total}, so this one is ${n}.`}}}
  for(const s of SQ)for(let n=1;n<9;n++){if(s.m.some(i=>v[i]==n))continue;const w=s.m.filter(i=>!v[i]&&C[i]>>n-1&1);if(w.length==1)return{i:w[0],n,sq:s,why:`In the outlined square, this is the only cell that can hold ${n}.`}}
  const one=()=>C.findIndex((m,i)=>!v[i]&&bits(m)==1);
  let i=one();if(i>=0)return{i,n:low(C[i]),why:`Its squares already use every number except ${low(C[i])}.`};
  for(const d of DI){const D=C.slice();if(total(D,d)<0)continue;const j=d.m.find(i=>!v[i]&&bits(D[i])==1);if(j!=null)return{i:j,n:low(D[j]),why:`The empty cells in this diamond must add up to ${d.total-had(d)}. With the numbers their squares allow, only ${low(D[j])} works here.`}}
  for(let t=0;t<300;t++){let r=0,why='Combining nearby diamond totals with the squares leaves only';for(let k=1;k<=4&&!r;k++)r=sums(C,k);
    if(!r){r=subsets(C);why='Matching pairs or triples in a square, plus the diamond totals, leave only'}if(r<=0)break;
    i=one();if(i<0){singles(C);i=one()}if(i>=0)return{i,n:low(C[i]),why:`${why} ${low(C[i])} here.`}}
  i=v.indexOf(0);return{i,n:G().sol[i],why:`This cell is ${G().sol[i]}.`}}
function findWrong(){const g=G();return g.val.map((x,i)=>x&&x!=g.sol[i]?i:-1).filter(i=>i>=0)}
$('hint').onclick=()=>{const g=G();if(g.done)return;if(g.val.every(x=>x))return;
  // Work from the correct numbers only, and never point at a filled cell, so a hint gives no mistake away.
  const w=findWrong(),v=g.val.slice();w.forEach(i=>v[i]=0);let h=nextStep(v);
  if(g.val[h.i]){const i=sel>=0&&!g.val[sel]?sel:g.val.indexOf(0);h={i,n:g.sol[i],why:`This cell is ${g.sol[i]}.`}}
  select(h.i);ring=h.sq||null;g.hints++;draw();save();say(h.why,'Fill it in',()=>{sel=h.i;put(h.n,true)})};
$('check').onclick=()=>{const w=findWrong(),left=G().val.filter(x=>!x).length;wrong=new Set(w);draw();say(w.length?`${w.length} ${w.length>1?'numbers are':'number is'} wrong, shown in red.`:left?`No mistakes so far. ${left} cells to go.`:'All correct.')};
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c&&!G().done)select(+c.dataset.i,true)};
$('pad').onclick=e=>{const n=e.target.dataset.n;if(n)put(+n)};
$('erase').onclick=erase;$('undo').onclick=()=>step('u','r');$('redo').onclick=()=>step('r','u');
$('notes').onclick=()=>{S.notes=!S.notes;draw();save()};$('back').onclick=()=>{location.hash='puzzles'};
const startOver=()=>{const g=G();if(g.done){g.done=false;$('board').classList.remove('won')}change(g=>{g.val=g.given.slice();g.notes=g.given.map(()=>0)});g.sec=0;g.hints=0;clock();save();if(H().u.length)say('Board cleared. Undo brings it back.')};
$('restart').onclick=()=>{const g=G();if(g.done)return startOver();if(g.val.every((x,i)=>x==g.given[i])&&!g.notes.some(x=>x))return say('There’s nothing to erase yet.');say('Erase all your entries and start over?','Start over',startOver)};
addEventListener('keydown',e=>{if(!cur)return;const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){if(k=='z'){e.preventDefault();e.shiftKey?step('r','u'):step('u','r')}else if(k=='y'){e.preventDefault();step('r','u')}return}
  if(e.altKey)return;
  if(/^[1-8]$/.test(k))put(+k);else if(k=='n')$('notes').click();else if(k=='backspace'||k=='delete'){e.preventDefault();erase()}
  else if((k=='enter'||k==' ')&&!G().done&&e.target.classList?.contains('cell')){e.preventDefault();select(+e.target.dataset.i,true)}
  else if(k.startsWith('arrow')&&!G().done){e.preventDefault();if(sel<0)return select(0,true);
    const[ax,ay]={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k],o=T[sel],X=t=>t.x+t.dx*.33,Y=t=>t.y+t.dy*.33;let b=-1,bs=9e9;
    T.forEach((t,i)=>{const dx=X(t)-X(o),dy=Y(t)-Y(o),al=dx*ax+dy*ay,pe=Math.abs(dx*ay)+Math.abs(dy*ax);if(al>.2&&al+2.2*pe<bs){bs=al+2.2*pe;b=i}});if(b>=0)select(b,true)}});
setInterval(()=>{const g=cur&&G();if(g&&!g.done&&!document.hidden){g.sec++;clock();if(g.sec%5==0)save()}},1000);
// Rule pictures
function pictures(){use(SHAPES[0]);const show=(id,o,nums,c,extra)=>{$(id).setAttribute('viewBox',`${o.x*100-106} ${o.y*100-106} 212 212`);$(id).innerHTML=o.m.map((i,q)=>{const t=T[i];return `<path d="${tri(t)}" fill="${COL[c][t.x%2]}" stroke="#13213f" stroke-width="3"/><text x="${(t.x+t.dx*.31)*100}" y="${(t.y+t.dy*.32)*100}">${nums[q]}</text>`}).join('')+extra};
  const s=SQ[5];show('ex1',s,[6,1,8,3,5,2,7,4],'g',`<rect class="box" x="${s.x*100-12}" y="${s.y*100-12}" width="24" height="24"/>`);
  show('ex2',DI.find(d=>d.m.length==4),[3,7,4,4],'r','');const h=DI.find(d=>d.m.length==2);show('ex3',h,[2,7],'o',badge(h))}
function snow(){let o='';for(let i=0;i<90;i++){const x=(i*61.8)%100,y=(i*37.7)%100,r=[1.2,1.8,2.6][i%3];for(const k of[0,-100])o+=`<circle class="flake" cx="${x.toFixed(1)}%" cy="${(y+k).toFixed(1)}%" r="${r}" opacity="${[.35,.5,.7][i%3]}"/>`}$('snow').innerHTML=o}
// Saved games keep only what the player did; the puzzle itself comes from the page.
function mend(o){if(!o?.slots)return null;o.won=o.won||{};for(const k in o.slots){const s=o.slots[k],p=PUZ[k]&&digits(k);if(!p||s?.val?.length!=p[0].length||s.notes?.length!=p[0].length||p[0].some((x,i)=>x&&s.val[i]!=x))delete o.slots[k];else{[s.given,s.sol]=p;if(s.done)o.won[k]=1}}return o}
function start(d){let o=mend(d?.S);if(o)hist=d.hist||{};else try{o=mend(JSON.parse(localStorage.getItem(KEY)))}catch{}
  if(o)S=o;pictures();snow();addEventListener('hashchange',route);route();
  // Puzzles solved on another device arrive with the account a moment after the page opens.
  for(const t of[4e3,9e3])setTimeout(()=>{if(!cur&&Object.keys(solved()).length>shown)home()},t)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,hist}));
if(hot?.ready)hot.ready(start);else start(hot?.data);
