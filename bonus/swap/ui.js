const $=id=>document.getElementById(id),KEY='dezoito-swap-v1';
// One game per board and level. log holds the swaps that Undo can put back; used counts every swap, also undone ones.
let S={cur:'j1',seen:false,games:{}},sel=-1,over=-1,look=null,tip=null,sent=[];
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.games)S=o}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const G=()=>S.games[S.cur];
function clear(){sel=over=-1;look=tip=null;sent=[];calm();$('board').classList.remove('won')}
function deal(){S.games[S.cur]=scramble(S.cur[0],+S.cur[1]);fresh()}
function fresh(){const g=G();Object.assign(g,{val:g.start.slice(),log:[],used:0,hints:0,sec:0,moved:false,done:false})}
function go(k){S.cur=k;use(k[0]=='j'?JUNIOR:CLASSIC);if(!G())deal();clear();build();draw();intro();save()}
const P=(x,y)=>x*100+' '+y*100,tri=t=>`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z`,mid=t=>[(t.x+t.dx*.31)*100,(t.y+t.dy*.32)*100];
const boxAt=(x,y)=>`<rect x="${x*100-17}" y="${y*100-17}" width="34" height="34" rx="4"/><path d="M${x*100-9} ${y*100+1}l6 7l12-15"/>`;
let cells=[],boxes=[];
function build(){const N=HALF*200;$('board').setAttribute('viewBox',`-8 -8 ${N+16} ${N+16}`);
  $('board').innerHTML=T.map((t,i)=>`<g class="cell${t.x%2?' alt':''}" data-i="${i}" role="button" tabindex="${i?-1:0}" style="--d:${Math.hypot(t.x-HALF,t.y-HALF).toFixed(1)}"><path d="${tri(t)}"/><text x="${mid(t)[0]}" y="${mid(t)[1]}"></text></g>`).join('')
   +`<path class="lines" d="${T.map(tri).join('')}"/><path id="ring" class="lines"/>`
   +SQ.map((s,k)=>`<g class="box" data-b="${k}"><circle cx="${s.x*100}" cy="${s.y*100}" r="26" fill="transparent"/>${boxAt(s.x,s.y)}</g>`).join('');
  cells=[...$('board').querySelectorAll('.cell')];boxes=[...$('board').querySelectorAll('.box')]}
const square=s=>`M${P(s.x-1,s.y-1)}h200v200h-200Z`;
// A diamond's edge. Half diamonds also get their flat side.
const diamond=d=>d.m.map(i=>{const t=T[i],e=2*HALF;return`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`+(t.y%e?'':`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}`)+(t.x%e?'':`M${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`)}).join('');
function draw(){const g=G(),v=g.val,ok=DI.map(d=>sum(v,d)==18),at=sel>=0?sel:look&&look.i>=0?look.i:-1,near=new Set(at>=0?DI[T[at].di].m:look&&look.sq?look.sq.m:[]);
  cells.forEach((e,i)=>{const c=e.classList,t=T[i];c.toggle('lock',!!g.lock[i]);c.toggle('ok',ok[t.di]);c.toggle('near',near.has(i));c.toggle('pick',i==sel||!!tip&&i==tip.i);c.toggle('over',i==over);c.toggle('aim',!!tip&&i==tip.j);
    c.toggle('sent',sent.includes(i));e.lastChild.textContent=v[i];e.setAttribute('aria-label',`${v[i]}${g.lock[i]?', locked':''}, row ${t.r+1}, column ${t.c+1}`);e.setAttribute('aria-pressed',i==sel)});
  boxes.forEach((e,k)=>{e.classList.toggle('ok',goodSquare(v,SQ[k]));e.classList.toggle('look',!!look&&look.sq==SQ[k])});
  $('ring').setAttribute('d',tip?tip.sq?square(tip.sq):tip.di?diamond(tip.di):'':at>=0?diamond(DI[T[at].di]):look&&look.sq?square(look.sq):'');
  $('used').textContent='Swaps: '+g.used;$('par').textContent='Fewest: '+g.par;
  for(const b of 'jc')$('b-'+b).setAttribute('aria-pressed',b==S.cur[0]);for(const l of '1234')$('l'+l).setAttribute('aria-pressed',l==S.cur[1]);
  $('hint').disabled=g.done;$('undo').disabled=g.done||!g.log.length;clock()}
const clock=()=>{const s=G().sec;$('time').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0')};
function say(text,...btns){const m=$('msg'),p=document.createElement('p');p.textContent=text;document.body.classList.toggle('asks',btns.length>0);m.replaceChildren(p,...btns.map(([l,f])=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;return b}))}
const intro=()=>G().done?won():say(S.cur[0]=='j'&&!G().used?'Tap two white numbers to swap them, or drag one onto the other.':'Tap a number to see its diamond’s total and what its squares are missing.');
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const missing=s=>[1,2,3,4,5,6,7,8].filter(n=>!s.m.some(i=>G().val[i]==n)),twice=s=>[1,2,3,4,5,6,7,8].filter(n=>s.m.filter(i=>G().val[i]==n).length>1);
function about(i){const d=DI[T[i].di],n=sum(G().val,d),q=T[i].sq.map(s=>missing(SQ[s])).map(a=>a.length?list(a):'nothing');
  return`${d.m.map(j=>G().val[j]).join(' + ')} = ${n}${n==18?'':n<18?`, ${18-n} too low`:`, ${n-18} too high`}. `+(q.length==1?`Its square is missing ${q[0]}.`:q.every(x=>x==q[0])?`Both its squares are missing ${q[0]}.`:`Its squares are missing ${q.join('; and ')}.`)}
function won(){const g=G(),extra=g.used-g.par,n=!extra?3:extra<=Math.ceil(g.par/2)?2:1;
  say(`Solved in ${g.used} swaps${extra?`. The fewest possible was ${g.par}`:', the fewest possible'}. Time ${$('time').textContent}${g.hints?`, with ${g.hints} hint${g.hints>1?'s':''}`:''}.`,['New puzzle',newBoard],['Play it again',again]);
  const s=document.createElement('span');s.className='stars';s.setAttribute('role','img');s.setAttribute('aria-label',n+' of 3 stars');s.textContent='★'.repeat(n)+'☆'.repeat(3-n);$('msg').prepend(s)}
function newBoard(){deal();clear();build();draw();intro();save()}
function again(){fresh();clear();draw();intro();save()}
function swap(a,b){const g=G();if(g.done)return;clear();
  if(g.val[a]==g.val[b]){sel=b;draw();return say(`Both are ${g.val[a]}, so swapping them changes nothing.`)}
  [g.val[a],g.val[b]]=[g.val[b],g.val[a]];g.log.push([a,b]);g.used++;g.moved=true;sent=[a,b];
  if(works(g.val)){g.done=true;draw();$('board').classList.add('won');confetti();won()}else{draw();intro()}save()}
function tap(i){const g=G();if(g.done)return;tip=null;sent=[];
  if(g.lock[i]){if(sel>=0)return draw(),say('That number is locked, so it stays where it is.');look=look&&look.i==i?null:{i};draw();return look?say('Locked. '+about(i)):intro()}
  look=null;if(sel==i){sel=-1;draw();return intro()}
  if(sel>=0)return swap(sel,i);sel=i;draw();say(about(i))}
function tapBox(k){const s=SQ[k];if(G().done)return;tip=null;sent=[];sel=-1;look=look&&look.sq==s?null:{sq:s};draw();
  if(!look)return intro();const m=missing(s);say(m.length?`This square has more than one ${list(twice(s))} and is missing ${list(m)}.`:'This square has 1 to 8, with no repeats.')}
$('hint').onclick=()=>{const g=G(),h=findHint(g);if(!h)return;clear();tip=h;g.hints++;g.moved=true;draw();save();say(`${h.why} Swap yellow and orange.`,['Swap them',()=>swap(h.i,h.j)],['Not now',()=>{clear();draw();intro()}])};
$('undo').onclick=()=>{const g=G(),p=g.log.pop();if(!p)return;clear();[g.val[p[0]],g.val[p[1]]]=[g.val[p[1]],g.val[p[0]]];sent=p;draw();say('That swap is undone, but it still counts.');save()};
$('new').onclick=()=>{const g=G();g.done||!g.used?newBoard():say('Leave this puzzle and get a new one?',['New puzzle',newBoard],['Start this one over',again],['Keep playing',intro])};
for(const b of 'jc')$('b-'+b).onclick=()=>go(b+S.cur[1]);for(const l of '1234')$('l'+l).onclick=()=>go(S.cur[0]+l);
// A press that moves is a drag, any other is a tap. A second finger is a pinch and cancels it.
let press=null;const svg=$('board'),ghost=$('ghost');
const cellAt=(x,y)=>{const c=document.elementFromPoint(x,y)?.closest('.cell');return c&&svg.contains(c)?+c.dataset.i:-1};
const drop=()=>{if(press&&press.drag){sel=over=-1;draw();intro()}press=null;ghost.hidden=true};
svg.onpointerdown=e=>{if(!e.isPrimary)return drop();if(e.button)return;const c=e.target.closest('.cell'),b=e.target.closest('.box');if(!c&&!b)return;
  press={id:e.pointerId,x:e.clientX,y:e.clientY,i:c?+c.dataset.i:-1,b:b?+b.dataset.b:-1,drag:false};svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{const p=press;if(!p||e.pointerId!=p.id)return;const g=G();
  if(!p.drag){if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<9)return;p.moved=true;if(p.i<0||g.lock[p.i]||g.done)return;p.drag=true;look=tip=null;sent=[];sel=p.i;ghost.textContent=g.val[p.i];ghost.hidden=false;draw()}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';const t=cellAt(e.clientX,e.clientY),o=t>=0&&t!=p.i&&!g.lock[t]?t:-1;if(o!=over){if(over>=0)cells[over].classList.remove('over');over=o;if(o>=0)cells[o].classList.add('over')}};
svg.onpointerup=e=>{const p=press;if(!p||e.pointerId!=p.id)return;if(!p.drag){press=null;if(!p.moved)p.b>=0?tapBox(p.b):tap(p.i);return}
  const to=over;drop();if(to>=0)swap(p.i,to)};
svg.onpointercancel=drop;
svg.onkeydown=e=>{const c=e.target.closest('.cell');if(!c)return;const i=+c.dataset.i,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key=='Enter'||e.key==' '){e.preventDefault();tap(i)}
  else if(d){e.preventDefault();const[x,y]=mid(T[i]);let w=-1,b=1e9;T.forEach((t,j)=>{const[a,c]=mid(t),f=(a-x)*d[0]+(c-y)*d[1],o=Math.abs((a-x)*d[1])+Math.abs((c-y)*d[0]);if(f>15&&f+2*o<b){b=f+2*o;w=j}});if(w>=0){cells[i].tabIndex=-1;cells[w].tabIndex=0;cells[w].focus()}}};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z'){e.preventDefault();$('undo').click()}});
setInterval(()=>{const g=G();if(g.moved&&!g.done&&!document.hidden&&!$('how').open){g.sec++;clock();if(g.sec%5==0)save()}},1000);
document.addEventListener('visibilitychange',save);
// How to play pictures: the middle square of the junior board, and one diamond.
use(JUNIOR);{const s=SQ[4],o=(f,i,n)=>{const t={...T[i],x:T[i].x-s.x+1,y:T[i].y-s.y+1};return`<path d="${tri(t)}" fill="${f}" stroke="#13213f" stroke-width="4"/><text x="${mid(t)[0]}" y="${mid(t)[1]}" fill="#1747a0" text-anchor="middle" dominant-baseline="central" style="font:700 42px var(--hand)">${n}</text>`};
  $('ex1').innerHTML=s.m.map((i,k)=>o(T[i].x%2?'#e6f1fd':'#fff',i,[3,8,1,6,5,2,7,4][k])).join('')+`<g class="box ok">${boxAt(1,1)}</g>`;
  const p=[[-1,-1,7],[1,-1,2],[-1,1,4],[1,1,5]];$('ex2').innerHTML=p.map(([a,b,n])=>`<path d="M100 100L${100+a*100} 100L100 ${100+b*100}Z" fill="#aeeccb" stroke="#13213f" stroke-width="4"/><text x="${100+a*32}" y="${100+b*32}" fill="#1747a0" text-anchor="middle" dominant-baseline="central" style="font:700 42px var(--hand)">${n}</text>`).join('')}
$('b-how').onclick=()=>$('how').showModal();$('how-x').onclick=()=>$('how').close();$('how').onclick=e=>{if(e.target==$('how'))$('how').close()};
go(S.cur);if(!S.seen){S.seen=true;save();$('how').showModal()}
