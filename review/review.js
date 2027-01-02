// Game review: remembers each move of a puzzle, and after it is solved compares them with the steps that were open at that moment.
// add.py puts this inside the game's own script, so it uses the game's names (T, SQ, DI, PEER, sums, subsets, S, G, $ and so on).
// While playing:  g.mv = [seconds since the entry before, cell*16+what, ...], g.act = seconds really played (no pauses, not hidden).
//                 what: 0 erased, 1-8 a number, 9 a note changed, 10 a hint for this cell.
// After solving:  S.rv[id] = {p:puzzle, l:level, at:ms, s:seconds, b:numbers filled in, w:seconds of each right number,
//                 k:{kind:[count, seconds]}, m:{kind:seconds stuck while such a step was open}, e:{r,s,x wrong entries}, h:hints, z:[slow spots]}
// Kinds of step, easiest first: d last cell of a diamond, s last cell of a square, p only place for a number, c only number for a cell,
// t diamond totals, g pairs and triples. A stop can also be w: no easy step was left, because a wrong number was in the way.
const RV=(()=>{
const KEEP=500,FULL=30,LONGEST=6000,ORDER='dspctgw',EASY='dspc',hits=m=>bits(m)==1;
const NAME={d:'Last cell of a diamond',s:'Last cell of a square',p:'Only place for a number',c:'Only number for a cell',t:'Diamond totals',g:'Pairs and triples',w:'A wrong number in the way'};
const canReview=()=>!!paid.review,shop=()=>!!window.DZREVIEWBUY;   // Until the whole review is on sale, everyone else gets the tip and no offer.

// Recording
function ev(i,what){const g=G();if(!g.mv||g.done||g.mv.length>LONGEST)return;const t=g.act||0;g.mv.push(t-(g.last||0),i*16+what);g.last=t}
// was: the board before the change, as snap() wrote it. A game begun before reviews existed has no full record, so it gets none.
function move(was){const g=G(),[v,n]=JSON.parse(was);if(!g.mv){if(g.rv||v.some((x,i)=>x!=g.given[i])||n.some(x=>x))return;g.mv=[];g.last=0;g.act=g.act||0}
  const c=g.val.map((x,i)=>x!=v[i]?i:-1).filter(i=>i>=0);if(c.length==1)return ev(c[0],g.val[c[0]]);
  if(!c.length){const i=g.notes.findIndex((x,i)=>x!=n[i]);if(i>=0)ev(i,9)}}

// The steps open on a board. v: only the right numbers; now: what the player saw. A step hidden behind a wrong number doesn't count.
const cand=v=>v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,255));
function easy(v,now){const C=cand(v),out=[],bad=i=>!v[i]&&now[i],add=(k,i,at)=>{if(!now[i]&&!out.some(o=>o.i==i))out.push({k,i,at})};
  DI.forEach((d,q)=>{const e=d.m.filter(i=>!v[i]);if(e.length==1)add('d',e[0],q)});
  SQ.forEach((s,q)=>{const e=s.m.filter(i=>!v[i]);if(e.length==1)add('s',e[0],q)});
  SQ.forEach((s,q)=>{if(s.m.some(bad))return;for(let b=1;b<256;b<<=1){const w=s.m.filter(i=>C[i]&b);if(w.length==1&&!v[w[0]])add('p',w[0],q)}});
  v.forEach((x,i)=>{if(!x&&hits(C[i])&&!PEER[i].some(bad))add('c',i,-1)});
  return out}
// The harder steps: works on until cell i is settled, or, without i, until any empty cell is.
function hard(v,now,i=-1){const C=cand(v);let k='t';
  const got=()=>i>=0?hits(C[i])?i:-1:C.findIndex((m,j)=>!v[j]&&!now[j]&&hits(m));
  for(let n=0;n<80;n++){let r=sums(C);if(!r){r=subsets(C);k='g'}if(r<=0)break;let j=got();if(j<0){if(singles(C)<0)break;j=got()}if(j>=0)return{k,i:j,at:-1}}
  return{k:'g',i,at:-1}}
const kindOf=(i,v,now)=>easy(v,now).find(o=>o.i==i)?.k||hard(v,now,i).k;

// Plays the record back and sums it up.
function sumUp(g){const M=g.mv,E=[];let t=0;for(let q=0;q<M.length;q+=2){t+=M[q];E.push({t,dt:M[q],i:M[q+1]>>4,n:M[q+1]&15})}
  const now=g.given.slice(),right=()=>now.map((x,i)=>x==g.sol[i]?x:0),found=new Set(),P=[];let hid=new Set(); // cells that held a wrong number during the stop: a step there wasn't open all along
let from=0,notes=0,hint=false;
  const reset=t=>{from=t;notes=0;hint=false;hid=new Set()};
  E.forEach((e,q)=>{const{i,n,t}=e;
    if(n==9){notes+=Math.min(e.dt,12);return}if(n==10){hint=true;return}if(now[i]==n)return;
    if(!n){const was=now[i];now[i]=0;if(was==g.sol[i])reset(t);else hid.add(i);return}
    const ok=n==g.sol[i];
    // A wrong number changed within 3 seconds was a slip of the finger.
    if(!ok){const x=E.slice(q+1).find(x=>x.n<9);if(x&&x.i==i&&x.t-t<=3){now[i]=n;return}}
    const seen=now.slice();if(now[i])hid.add(i);now[i]=0;const v=right(),b=now.slice(),shut=b.map((x,j)=>x||(hid.has(j)?9:0));now[i]=n;
    if(ok&&found.has(i))return reset(t);if(ok)found.add(i);
    P.push({t,i,n,ok,from,think:Math.max(0,t-from-notes),hint,v,b,shut,seen});reset(t)});
  const o={p:S.cur=='d'?'d'+g.date:isDuel()?'~':S.cur,l:lkey(S.cur),at:Date.now(),s:t,b:found.size,w:P.filter(p=>p.ok).map(p=>p.t),k:{},m:{},e:{},h:g.hints||0,z:[]};
  for(const p of P)if(p.ok&&!p.hint){const k=kindOf(p.i,p.v,p.b),a=o.k[k]=o.k[k]||[0,0];p.k=k;a[0]++;a[1]+=p.think}
  else if(!p.ok){const d=DI[T[p.i].di].m,sum=d.reduce((a,j)=>a+(j==p.i?p.n:p.b[j]),0),y=PEER[p.i].some(j=>p.b[j]==p.n)?'r':d.every(j=>j==p.i||p.b[j])&&sum!=18?'s':'x';o.e[y]=(o.e[y]||0)+1}
  const th=P.map(p=>p.think).sort((a,b)=>a-b),mid=th[th.length>>1]||0,slow=P.filter(p=>p.think>=Math.max(20,2.5*mid)).sort((a,b)=>b.think-a.think);
  const far=(a,b)=>Math.hypot(T[a].x-T[b].x,T[a].y-T[b].y);
  for(const[q,p]of slow.entries()){const A=easy(p.v,p.shut),best=[...EASY].map(k=>A.filter(o=>o.k==k)).find(a=>a.length);
    const st=best?best.find(o=>o.i==p.i)||best.sort((a,b)=>far(a.i,p.i)-far(b.i,p.i))[0]:(w=>w>=0?{k:'w',i:w,at:-1}:hard(p.v,p.shut,p.ok?p.i:-1))(p.seen.findIndex((x,j)=>x&&!p.v[j]));
    if(st.i<0)continue;o.m[st.k]=(o.m[st.k]||0)+p.think;if(o.z.length<3)o.z.push([p.think,p.from,p.i,p.ok?1:0,st.k,st.i,g.sol[st.i],st.at,p.hint?1:0,p.seen.join('')])}
  return o}
const isDuel=()=>S.cur.includes('~');
function done(){const g=G();if(!g.mv||g.rv)return;try{const o=sumUp(g),L=S.rv=S.rv||{},id=g.id||'r'+Date.now().toString(36);if(!L[id])L[id]=o;g.rv=id;tidy(L)}catch(e){console.warn('review',e)}delete g.mv}
// The newest 500 are kept, and only the newest 30 keep their pictures and curve.
function tidy(L){Object.keys(L).sort((a,b)=>L[b].at-L[a].at).forEach((id,n)=>{if(n>=KEEP)delete L[id];else if(n>=FULL){delete L[id].z;delete L[id].w}})}
const recent=()=>Object.entries(S.rv||{}).sort((a,b)=>b[1].at-a[1].at);

// What to say
const top=m=>Object.keys(m).sort((a,b)=>m[b]-m[a]||ORDER.indexOf(a)-ORDER.indexOf(b))[0];
const OPEN={d:'a diamond with one empty cell',s:'a square with one empty cell',p:'a number with only one place left in its square',c:'a cell with only one number left',t:'no easy step',g:'no easy step',w:'a wrong number in the way'};
const HOW={d:'After every number you place, look at its diamond. If one cell is empty, add up the other 3 and take that from 18.',
  s:'After every number you place, look at its squares. If one cell is empty, count from 1 to 8 and fill in the number that’s missing.',
  p:'Pick one number and ask where it can still go in each square. Start with the numbers you see most, because they have the fewest places left.',
  c:'Look at cells where 2 squares overlap. They can’t repeat a number from either one, so often only one number is left.',
  t:'When the easy cells run out, find a diamond with 2 empty cells. Work out what those 2 must add up to, then rule out the pairs that their squares don’t allow.',
  g:'When 2 cells in a square can only hold the same 2 numbers, no other cell in that square can hold them. Write notes to spot these pairs.',
  w:'When nothing seems to fit, look for a wrong number. Check the squares and the full diamonds around the place where you’re stuck.'};
const SLIP={r:[['number repeated one that was already in its square','numbers repeated one that was already in their square'],'Before you place a number, check every square the cell is in. Many cells are in 2 squares.'],
  s:[['number made a diamond that doesn’t add up to 18','numbers made diamonds that don’t add up to 18'],'Before you fill the last cell of a diamond, add up its other 3 numbers once more.'],
  x:[['number seemed to fit, but was wrong','numbers seemed to fit, but were wrong'],'Wait until only one number fits. Notes help you keep track of the choices.']};
function tip(o){if(o.h>o.b/3)return{fact:`You used ${many(o.h,'hint')}.`,how:'Before you press Hint, look over the board for a diamond or a square with one empty cell. Those are the easiest to fill in.',k:'d'};const k=top(o.m),e=Object.values(o.e).reduce((a,b)=>a+b,0),x=top(o.e);
  if(e>2&&!(o.m[k]>=60))return{fact:`${many(e,'number')} went in wrong.`,how:SLIP[x][1],k:null};
  const S1=o.z?.length==1?'Your longest stop':'Your longest stops';if(k)return{fact:k=='w'?`${S1} came while a wrong number was in the way.`:EASY.includes(k)?`${S1} came while there was ${OPEN[k]} on the board.`:`${S1} came when no easy step was open.`,how:HOW[k],k:k=='w'?null:k};
  const s=Object.keys(o.k).filter(k=>o.k[k][0]>2).sort((a,b)=>o.k[b][1]/o.k[b][0]-o.k[a][1]/o.k[a][0])[0]||'d';
  return{fact:'You kept a steady pace, with no long stops.',how:HOW[s],k:s}}
function why(z,o){const[,,,,k,i,n,at,,b]=z,v=[...b].map(Number);
  if(k=='d')return`The other 3 cells in its diamond add up to ${DI[at].m.reduce((a,j)=>a+(j==i?0:v[j]),0)}, so it had to be ${n}.`;
  if(k=='w')return`It held ${v[i]}, but it needed ${n}.`;
  return{s:`Its square had every number except ${n}.`,p:`In the outlined square, only this cell could hold ${n}.`,c:`Its squares already had every number except ${n}.`,
    t:`The diamond totals and the squares together left only ${n}.`,g:`Pairs or triples in the squares, with the diamond totals, left only ${n}.`}[k]}
const lead=z=>z[4]=='w'?'The circled cell had a wrong number, which hid the next step.':!EASY.includes(z[4])?'No easy step was open, so this was a hard spot. The circled cell was one way on.':z[3]&&z[2]==z[5]?'The circled cell was ready all that time, and you found it in the end.':'All that time, the circled cell was ready to fill in.';

// Pictures
function art(z){const[,,,,k,i,n,at,,b]=z,v=[...b].map(Number),d=DI[T[i].di],wrap=k=='d'&&d.wrap,N=2*HALF,s=wrap?N:Math.min(N,4.4),c=T[i],
    X=wrap?0:Math.max(0,Math.min(N-s,c.x+c.dx*.3-s/2)),Y=wrap?0:Math.max(0,Math.min(N-s,c.y+c.dy*.3-s/2)),ro=k=='s'||k=='p'?SQ[at]:null,lit=new Set(k=='d'?d.m:ro?ro.m:k=='c'?c.sq.flatMap(q=>SQ[q].m):d.m);
  const mid=t=>`x="${(t.x+t.dx*.31)*100}" y="${(t.y+t.dy*.32)*100}"`;
  return`<svg viewBox="${X*100-6} ${Y*100-6} ${s*100+12} ${s*100+12}" role="img" aria-label="Part of the board at that moment. The circled cell needed ${n}.">`
   +T.map((t,j)=>`<path class="${j==i?'me':lit.has(j)?'on':''}" d="M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z"/>`).join('')
   +T.map((t,j)=>j==i?`<circle cx="${(t.x+t.dx*.31)*100}" cy="${(t.y+t.dy*.32)*100}" r="27"/><text class="ans" ${mid(t)}>${n}</text>`:v[j]?`<text ${mid(t)}>${v[j]}</text>`:'').join('')
   +SQ.map(q=>`<rect x="${q.x*100-11}" y="${q.y*100-11}" width="22" height="22"/>`).join('')+(ro?`<path class="ro" d="M${P(ro.x-1,ro.y-1)}h200v200h-200z"/>`:'')+'</svg>'}
// Numbers placed against time. Flat stretches are where nothing went in; the three longest are marked.
const W=380,HH=150,L0=8,R0=8,T0=24,B0=22;
function pace(o){const x=t=>L0+t/Math.max(1,o.s)*(W-L0-R0),y=n=>HH-B0-n/Math.max(1,o.w.length)*(HH-T0-B0);let d=`M${x(0)} ${y(0)}`;o.w.forEach((t,n)=>d+=`H${x(t).toFixed(1)}V${y(n+1).toFixed(1)}`);
  const Z=o.z.map((z,q)=>[z,q+1]);
  return`<svg id="rv-pace" viewBox="0 0 ${W} ${HH}" role="img" aria-label="Numbers placed over time, from 0 to ${o.w.length} in ${mmss(o.s)}">`
   +Z.map(([z,q])=>{const a=x(z[1]),w=Math.max(4,x(z[1]+z[0])-a);return`<rect class="gap" x="${a}" y="${T0-4}" width="${w}" height="${HH-T0-B0+4}" rx="4"/><text class="q" x="${a+w/2}" y="13">${q}</text>`}).join('')
   +`<path class="base" d="M${L0} ${HH-B0}H${W-R0}"/><path class="line" d="${d}"/><path class="hair" d=""/><text x="${L0}" y="${HH-5}">0:00</text><text class="end" x="${W-R0}" y="${HH-5}">${mmss(o.s)}</text></svg>`}
function speed(A){const m=Math.max(...A),lo=0,x=i=>L0+4+i/Math.max(1,A.length-1)*(W-L0-R0-8),y=s=>HH-B0-(s-lo)/Math.max(1,m-lo)*(HH-T0-B0);
  return`<svg id="rv-speed" viewBox="0 0 ${W} ${HH}" role="img" aria-label="Solve times of your last ${A.length} puzzles on this level, oldest first"><path class="base" d="M${L0} ${HH-B0}H${W-R0}"/><path class="line" d="M${A.map((s,i)=>x(i).toFixed(1)+' '+y(s).toFixed(1)).join('L')}"/>`
   +A.map((s,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(s).toFixed(1)}" r="4"/>`).join('')+`<path class="hair" d=""/><text x="${L0}" y="${HH-5}">Oldest</text><text class="end" x="${W-R0}" y="${HH-5}">Newest</text></svg>`}
// Touching or pointing at a chart reads it out in the line above it.
function probe(id,note,f){const e=$(id),c=$(note);if(!e||!c)return;const rest=c.textContent,h=e.querySelector('.hair');
  const at=q=>{const b=e.getBoundingClientRect(),r=f(Math.max(0,Math.min(1,((q.clientX-b.left)/b.width*W-L0)/(W-L0-R0))));h.setAttribute('d',`M${r[0]} ${T0-4}V${HH-B0}`);c.textContent=r[1]};
  e.onpointermove=e.onpointerdown=at;e.onpointerleave=()=>{h.setAttribute('d','');c.textContent=rest}}

// The window
const title=o=>past(o.p)?'Past daily, '+day(o.p.slice(1)).toLocaleDateString('en-US',{month:'short',day:'numeric'}):o.p=='~'?`${label(o.l)}, competition`:o.p[0]=='d'?'Daily, '+day(o.p.slice(1)).toLocaleDateString('en-US',{month:'short',day:'numeric'}):num(o.p)?`${label(lkey(o.p))}, Puzzle ${num(o.p)}`:label(o.p)+', Freeplay';
const on=(o,f)=>{use(geo(o.l));try{return f()}finally{use(geo(S.cur))}};
let cur=null,tab='one',pick='';
const each=(s,n)=>`${Math.max(1,Math.round(s/n))} s`;
const card=t=>`<div class="rv-tip"><b>Your tip</b><p>${t.fact}</p><p>${t.how}</p></div>`;
function lock(){return`<div class="rv-lock"><h3>See the whole review</h3><ul><li>The 3 places where you slowed down, and the step you could have taken</li><li>Your pace, number by number</li><li>What you tend to miss, across all your puzzles</li><li>A practice puzzle picked for you</li></ul><div id="rv-buy"></div></div>`}
function one(o){const t=tip(o),n=Object.values(o.k).reduce((a,b)=>a+b[0],0),e=Object.entries(o.e);
  let h=`<p class="rv-sum"><b>${title(o)}</b>${many(o.b,'number')} in ${mmss(o.s)} of play, about ${each(o.s,o.b)} each</p>`+card(t);if(!canReview())return shop()?h+lock():h;
  if(t.k)h+=`<button class="rv-go" data-k="${t.k}" data-l="${o.l}">Practice this step</button>`;
  if(o.w)h+=`<h3>Your pace</h3><p id="rv-n1">${o.z.length?`The shaded stops are the ${o.z.length>1?o.z.length+' longest':'longest'}.`:'No long stops.'} Touch the line to read it.</p>${pace(o)}`;
  if(o.z?.length)h+='<h3>Where you slowed down</h3>'+on(o,()=>o.z.map((z,q)=>`<div class="rv-spot">${art(z)}<div><b>${q+1}. ${mmss(z[0])} without a new number</b><p>${lead(z)} ${why(z,o)}${z[8]?' You used a hint here.':''}</p></div></div>`).join(''));
  if(n)h+=`<h3>How you found your numbers</h3><table class="rv-t"><tr><th>Step</th><th>Numbers</th><th>Time each</th></tr>${[...ORDER].filter(k=>o.k[k]).map(k=>`<tr><th scope="row">${NAME[k]}</th><td>${o.k[k][0]}</td><td>${each(o.k[k][1],o.k[k][0])}</td></tr>`).join('')}</table>`;
  if(e.length)h+=`<h3>Wrong numbers</h3>`+e.map(([k,c])=>`<p>${c} ${SLIP[k][0][c==1?0:1]}. ${SLIP[k][1]}</p>`).join('');
  return h}
// Solve times come from the game history, so they also cover puzzles from before reviews.
function levels(){const by={};for(const r of games())if(r[8]&&!r[3]&&!r[4]){const l=/^[dp]\d/.test(r[0])?''+dailyLevel(r[0].slice(1)):r[0].split('#')[0];(by[l]=by[l]||[]).push(r[2])}for(const l in by)by[l]=by[l].slice(0,20).reverse();return by}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
function habits(){const R=recent().map(r=>r[1]),A=R.slice(0,10);if(!canReview())return'<p class="rv-sum">Your habits show what slows you down most often, and whether you’re getting faster.</p>'+lock();
  if(!A.length)return'<p class="rv-sum">Solve a puzzle, and what we learn from it shows up here.</p>';
  const m={},e={};for(const o of A){for(const k in o.m)m[k]=(m[k]||0)+o.m[k];for(const k in o.e)e[k]=(e[k]||0)+o.e[k]}
  const all=Object.values(m).reduce((a,b)=>a+b,0),k=top(m),max=m[k];let h='';
  if(k){h+=`<h3>What was open while you were stuck</h3><p>${A.length>1?`In your last ${A.length} puzzles`:'In your last puzzle'}, long stops took ${mmss(all)} in all.</p><div class="rv-bars">${Object.keys(m).sort((a,b)=>m[b]-m[a]).map(k=>`<div><span>${NAME[k]}</span><b>${mmss(m[k])}</b><i style="width:${Math.max(2,m[k]/max*100)}%"></i></div>`).join('')}</div>`
    +`<div class="rv-tip"><b>Work on this</b><p>${HOW[k]}</p></div>`;const j=top(Object.fromEntries(Object.entries(m).filter(([k])=>k!='w')));if(j)h+=`<button class="rv-go" data-k="${j}" data-l="${A[0].l}">Practice: ${NAME[j].toLowerCase()}</button>`}
  else h+='<p class="rv-sum">No long stops lately. Try a harder level.</p>';
  const by=levels(),ls=Object.keys(by).filter(l=>by[l].length>3).sort((a,b)=>by[b].length-by[a].length);
  h+='<h3>Are you getting faster?</h3>';
  if(!ls.length)h+='<p>Solve 4 puzzles on one level, without Hint or Check, to see your speed here.</p>';
  else{if(!ls.includes(pick))pick=ls[0];const a=by[pick],n=Math.min(5,a.length>>1),x=avg(a.slice(-n)),y=avg(a.slice(-2*n,-n)),q=Math.round(Math.abs(y-x)/y*100);
    if(ls.length>1)h+=`<select id="rv-l" aria-label="Level">${ls.map(l=>`<option value="${l}"${l==pick?' selected':''}>${label(l)}</option>`).join('')}</select>`;
    h+=`<p id="rv-n2">${ls.length>1?'':label(pick)+': '}${mmss(x)} on average in your last ${n} puzzles, ${mmss(y)} in the ${n} before${q<3?'. About the same.':`. That’s ${q}% ${x<y?'faster':'slower'}.`}</p>${speed(a)}`}
  const F=recent().filter(([,o])=>o.z).slice(0,10);
  h+=`<h3>Your last reviews</h3><ul class="rv-list">${F.map(([id,o])=>`<li><button data-id="${id}"><b>${title(o)}</b><span>${mmss(o.s)}</span></button></li>`).join('')}</ul>`;return h}
function show(){const R=recent();cur=cur&&S.rv?.[cur]?cur:R[0]?.[0]||null;const o=cur&&S.rv[cur];$('rv-tabs').hidden=!canReview()&&!shop();if($('rv-tabs').hidden)tab='one';$('rv-one').hidden=!o;if(!o)tab='all';else if(!tab)tab='one';
  for(const[b,t]of[['rv-one','one'],['rv-all','all']])$(b).setAttribute('aria-pressed',t==tab);$('rv-in').innerHTML=tab=='one'?one(o):habits();
  if(tab=='one')probe('rv-pace','rv-n1',f=>{const t=f*o.s,n=o.w.filter(w=>w<=t).length;return[L0+f*(W-L0-R0),`${many(n,'number')} after ${mmss(Math.round(t))}`]});
  else{const a=levels()[pick];if(a)probe('rv-speed','rv-n2',f=>{const i=Math.round(f*(a.length-1));return[L0+4+i/Math.max(1,a.length-1)*(W-L0-R0-8),`${mmss(a[i])}, ${i==a.length-1?'your newest puzzle':many(a.length-1-i,'puzzle')+' before the newest'}`]})}
  if(!canReview())window.DZREVIEWBUY?.($('rv-buy'))}
function open(id,t='one'){cur=id||cur;tab=t;show();if(!$('rv').open)$('rv').showModal();$('rv').scrollTop=0}
window.DZREVIEW=()=>open();
$('rv-one').onclick=()=>{tab='one';show()};$('rv-all').onclick=()=>{tab='all';show()};
$('rv-in').onchange=e=>{if(e.target.id=='rv-l'){pick=e.target.value;show()}};
$('rv-in').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id)return open(b.dataset.id);if(b.dataset.k)practice(b.dataset.k,b.dataset.l,b)};
$('rv-open').onclick=()=>open(G().rv);$('st-rv').onclick=()=>{$('stats').close();open(null,'all')};

// How often a puzzle needs each kind of step, always taking the easiest one that is open.
function needs(given){const v=given.slice(),C=masks(given),n={d:0,s:0,p:0,c:0,t:0,g:0};solve(C,3);const sol=C.map(low);
  while(v.includes(0)){const E=easy(v,v);if(E.length){for(const o of E)if(!v[o.i]){v[o.i]=sol[o.i];n[o.k]++}}else{const o=hard(v,v);if(o.i<0)break;v[o.i]=sol[o.i];n[o.k]++}}return n}
// The puzzle, among those not solved yet, with the most steps of one kind. When the numbered ones are used up or locked, a new Freeplay puzzle.
function practice(k,l,b){b.disabled=true;b.textContent='Finding a puzzle…';setTimeout(()=>{let to=null;
  const best=a=>a.map(x=>[needs(x.g)[k],x]).sort((a,b)=>b[0]-a[0])[0]?.[1];
  use(geo(l));try{const a=todo(l).filter(x=>x!=S.cur&&!touched(S.slots[x])).slice(0,16).map(x=>({k:x,g:[...SETS[l][num(x)-1]].map(Number)}));
    if(a.length>2)to=best(a);else if(canFree()){const L=[];for(let n=0;n<4;n++){const p=generate(lv(l));L.push({p,g:p.given})}to=best(L)}else if(a.length)to=best(a)}finally{use(geo(S.cur))}
  if(!to){b.textContent='You’ve solved every puzzle on this level';return}
  $('rv').close();fill(false);const say2=`Practice: ${NAME[k].toLowerCase()}.`;
  if(to.k){go(to.k);say(say2)}else{const old=S.slots[l],oh=hist[l],p=to.p;S.slots[l]=slot(p.level,p.given,p.sol);hist[l]=null;go(l);if(old&&!old.done&&touched(old))say(say2,'Go back to the last one',()=>{S.slots[l]=old;hist[l]=oh;go(l)});else say(say2)}},30)}
return{move,ev,done,open,show,ways:()=>canReview()||shop()}})();
