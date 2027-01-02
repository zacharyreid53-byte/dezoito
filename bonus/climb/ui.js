// Climb: boards in order of how many numbers are missing. Three lives for the whole run; a full board that is wrong costs one.
const $=id=>document.getElementById(id),KEY='dezoito-climb-v1',LIVES=3;
const SIZE={j:[JUNIOR,'Junior'],c:[CLASSIC,'Classic'],x:[XL,'XL']},STEPS=['j1','j2','j3','j4','c1','x1','c2','x2','c3','x3','c4','x4'],stepOf=n=>STEPS[Math.min(n,STEPS.length)-1];
// run: n is the board's number from 1, stage is play, won (this board is right, the next one waits) or over.
let S={best:0,seen:false,run:null},sel=-1,noting=false,bad=new Set(),log=[],veil=false;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o=='object')S={...S,...o}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},R=()=>S.run,cleared=()=>R().n-(R().stage=='won'?0:1);
function board(n,lives){const k=stepOf(n);use(SIZE[k[0]][0]);const p=generate(+k[1]);S.run={n,lives,stage:'play',given:p.given,sol:p.sol,val:p.given.slice(),notes:p.given.map(()=>0)};show();save()}
function show(){use(SIZE[stepOf(R().n)[0]][0]);sel=-1;noting=false;bad.clear();log=[];calm();$('board').classList.remove('won');build();draw();talk()}
const P=(x,y)=>x*100+' '+y*100,tri=t=>`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z`,mid=t=>[(t.x+t.dx*.31)*100,(t.y+t.dy*.32)*100];
let cells=[];
function build(){const N=HALF*200;$('board').setAttribute('viewBox',`-8 -8 ${N+16} ${N+16}`);
  $('board').innerHTML=T.map((t,i)=>`<g class="cell${t.x%2?' alt':''}" data-i="${i}" role="button" tabindex="${i?-1:0}" style="--d:${Math.hypot(t.x-HALF,t.y-HALF).toFixed(1)}"><path d="${tri(t)}"/><g></g></g>`).join('')
   +`<path class="lines" d="${T.map(tri).join('')}"/>`+SQ.map(s=>`<rect class="dot" x="${s.x*100-12}" y="${s.y*100-12}" width="24" height="24"/>`).join('')+'<path id="ring" class="lines"/>';
  cells=[...$('board').querySelectorAll('.cell')]}
// A diamond's edge. Half diamonds also get their flat side.
const diamond=d=>d.m.map(i=>{const t=T[i],e=2*HALF;return`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`+(t.y%e?'':`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}`)+(t.x%e?'':`M${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`)}).join('');
// Notes, laid out as in the main game.
function mark(t,mask){const L=[];for(let n=1;n<9;n++)if(mask>>n-1&1)L.push(n);
  const k=L.length,f=k<4?28:k<7?23:19,rows=k<4?[k]:k<7?[3,k-3]:[4,3,k-7],w=f*.72;let o='',p=0;if(t.dy<0)rows.reverse();
  rows.forEach((c,r)=>{for(let q=0;q<c;q++){const a=8+w/2+q*w,b=(k<4?26:15)+(t.dy<0?rows.length-1-r:r)*f*.86;
    const x=t.dx>0?a:100-(8+w/2+(c-1-q)*w),y=t.dy>0?b:100-b;
    o+=`<text class="n" font-size="${f}" style="font-size:${f}px" x="${(t.dx>0?t.x:t.x-1)*100+x}" y="${(t.dy>0?t.y:t.y-1)*100+y}">${L[p++]}</text>`}});return o}
const HEART='<path d="M12 20.500C3 14.500 2 10.500 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 2.500-1 6.500-10 12.500z"/>';
function draw(hit){const r=R(),near=new Set(sel<0?[]:PEER[sel]),k=stepOf(r.n),playing=r.stage=='play'&&!veil;
  cells.forEach((e,i)=>{const t=T[i],c=e.classList,v=r.val[i];c.toggle('lock',!!r.given[i]);c.toggle('near',near.has(i));c.toggle('sel',i==sel);c.toggle('bad',bad.has(i));
    e.lastChild.innerHTML=v?`<text x="${mid(t)[0]}" y="${mid(t)[1]}">${v}</text>`:r.notes[i]?mark(t,r.notes[i]):'';
    e.setAttribute('aria-label',`${v||'Empty'}${r.given[i]?', clue':''}${bad.has(i)?', wrong':''}, row ${t.r+1}, column ${t.c+1}`);e.tabIndex=i==Math.max(sel,0)?0:-1});
  $('ring').setAttribute('d',sel<0?'':diamond(DI[T[sel].di]));
  $('floor').textContent='Board '+r.n;$('kind').textContent=`${SIZE[k[0]][1]} Level ${k[1]}`;
  $('steps').innerHTML=STEPS.map((_,i)=>`<i class="${i<cleared()?'past':i==r.n-1||r.n>12&&i==11?'now':''}" style="height:${20+i*80/11}%"></i>`).join('');
  $('hearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<r.lives?'':'gone'}${hit&&i==r.lives?' hit':''}">${HEART}</svg>`).join('');$('hearts').setAttribute('aria-label',`${r.lives} of ${LIVES} lives left`);
  for(const b of $('pad').children)b.classList.toggle('noting',noting);
  $('notes').setAttribute('aria-pressed',noting);$('undo').disabled=!log.length;document.body.classList.toggle('idle',!playing);document.body.classList.toggle('veil',veil)}
function say(text,...btns){const m=$('msg'),p=document.createElement('p');p.textContent=text;document.body.classList.toggle('asks',btns.length>0);m.replaceChildren(p,...btns.map(([l,f])=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;return b}))}
const boards=n=>n==1?'1 board':n+' boards',list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const best=()=>S.best?` Your best is ${boards(S.best)}.`:'';
// What the message says when nothing special just happened.
function talk(){const r=R();
  if(veil)return r.n==1&&r.lives==LIVES&&!touched()?say('Three lives. How many boards can you clear?'+best(),['Start climbing',start]):say(`You’re on board ${r.n} with ${r.lives==1?'1 life':r.lives+' lives'} left.`+best(),['Keep climbing',start]);
  if(r.stage=='won')return say(r.n==12?'You reached the top! From here on, every board is an XL level 4.':`Board ${r.n} cleared.`+(r.n==S.best&&r.n>1?' That’s your best climb.':''),['Next board',()=>board(r.n+1,r.lives)]);
  if(r.stage=='over')return say(r.n<2?'That was your last life. Every climb starts somewhere.':`Last life gone. You cleared ${boards(r.n-1)}`+(r.n-1<S.best?`. Your best is ${S.best}.`:', your best climb!'),['Climb again',()=>board(1,LIVES)]);
  if(r.val.every(x=>x))return say(`The board is full. A mistake costs ${r.lives==1?'your last life':'a life'}.`,['Check it',check]);
  if(sel<0)return say('Pick a cell, then a number.');
  const d=DI[T[sel].di],v=d.m.map(i=>r.val[i]).filter(x=>x),sum=v.reduce((a,b)=>a+b,0),left=d.m.length-v.length;
  const miss=s=>[1,2,3,4,5,6,7,8].filter(n=>!SQ[s].m.some(i=>r.val[i]==n)),q=T[sel].sq.map(miss).map(a=>a.length?list(a):'nothing');
  say(`Diamond: ${v.length?v.join(' + ')+(v.length>1?' = '+sum:''):'empty'}${left?`, ${18-sum} to go`:''}. `+(q.length==1?`Square needs ${q[0]}.`:`Squares need ${q.join('; and ')}.`))}
const touched=()=>R().val.some((x,i)=>x!=R().given[i])||R().notes.some(x=>x);
function start(){veil=false;draw();talk()}
function change(f){const r=R();log.push([r.val.slice(),r.notes.slice()]);if(log.length>300)log.shift();f(r);bad.clear();draw();talk();save()}
const live=()=>R().stage=='play'&&!veil;
function put(n){const r=R(),i=sel;if(!live())return;if(i<0)return say('Pick a cell first.');if(r.given[i])return say('That number is a clue, so it stays.');
  if(noting){if(r.val[i])return say('Erase the number first to write notes here.');if(!(r.notes[i]>>n-1&1)&&bits(r.notes[i])>=6)return say('A cell can hold up to 6 notes. Tap one again to remove it.');return change(()=>{r.notes[i]^=1<<n-1})}
  change(()=>{r.val[i]=r.val[i]==n?0:n;r.notes[i]=0;if(r.val[i])for(const j of PEER[i])r.notes[j]&=~(1<<n-1)})}
function check(){const r=R();if(!live()||!r.val.every(x=>x))return;const wrong=r.val.map((x,i)=>i).filter(i=>r.val[i]!=r.sol[i]);sel=-1;log=[];
  if(!wrong.length){r.stage='won';S.best=Math.max(S.best,r.n);draw();$('board').classList.add('won');confetti();talk();return save()}
  r.lives--;bad=new Set(wrong);
  if(!r.lives){r.stage='over';draw(true);talk();return save()}
  for(const i of wrong)r.val[i]=0;draw(true);save();
  say(`${wrong.length==1?'1 number was':wrong.length+' numbers were'} wrong, so that cost a life. ${wrong.length==1?'It’s':'They’re'} off the board. Everything else is right.`)}
function tap(i){if(!live())return;sel=sel==i?-1:i;draw();talk()}
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c)tap(+c.dataset.i)};
$('pad').innerHTML=[1,2,3,4,5,6,7,8].map(n=>`<button>${n}</button>`).join('');$('pad').onclick=e=>{const b=e.target.closest('button');if(b)put(+b.textContent)};
$('notes').onclick=()=>{noting=!noting;draw()};
$('erase').onclick=()=>{const r=R(),i=sel;if(live()&&i>=0&&!r.given[i]&&(r.val[i]||r.notes[i]))change(()=>{r.val[i]=r.notes[i]=0})};
$('undo').onclick=()=>{const p=log.pop();if(!p||!live())return;[R().val,R().notes]=p;draw();talk();save()};
$('over').onclick=()=>{if(!live())return;const r=R();if(r.val.every((x,i)=>x==r.given[i])&&!r.notes.some(x=>x))return say('There’s nothing to erase yet.');
  say('Erase all your entries on this board?',['Start over',()=>{change(r=>{r.val=r.given.slice();r.notes=r.given.map(()=>0)});say('Board cleared. Undo brings it back.')}])};
$('again').onclick=()=>{if(live())say(`End this climb after ${boards(cleared())} and start again from board 1?`,['Start again',()=>board(1,LIVES)],['Keep going',talk])};
$('board').onkeydown=e=>{const c=e.target.closest('.cell');if(!c)return;const i=+c.dataset.i,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key=='Enter'||e.key==' '){e.preventDefault();tap(i)}
  else if(d&&live()){e.preventDefault();const[x,y]=mid(T[i]);let w=-1,b=1e9;T.forEach((t,j)=>{const[a,c]=mid(t),f=(a-x)*d[0]+(c-y)*d[1],o=Math.abs((a-x)*d[1])+Math.abs((c-y)*d[0]);if(f>15&&f+2*o<b){b=f+2*o;w=j}});if(w>=0){sel=w;draw();talk();cells[w].focus()}}};
addEventListener('keydown',e=>{if($('how').open)return;if(e.ctrlKey||e.metaKey){if(e.key.toLowerCase()=='z'){e.preventDefault();$('undo').click()}return}
  if(e.key>='1'&&e.key<='8')put(+e.key);else if(e.key=='Backspace'||e.key=='Delete'){e.preventDefault();$('erase').click()}else if(e.key.toLowerCase()=='n'&&live())$('notes').click()});
// How to play pictures: the middle square of the junior board, and one diamond.
use(JUNIOR);{const s=SQ[4],o=(f,i,n)=>{const t={...T[i],x:T[i].x-s.x+1,y:T[i].y-s.y+1};return`<path d="${tri(t)}" fill="${f}" stroke="#13213f" stroke-width="4"/><text x="${mid(t)[0]}" y="${mid(t)[1]}" fill="#1747a0" text-anchor="middle" dominant-baseline="central" style="font:700 42px var(--hand)">${n}</text>`};
  $('ex1').innerHTML=s.m.map((i,k)=>o(T[i].x%2?'#e6f1fd':'#fff',i,[3,8,1,6,5,2,7,4][k])).join('')+'<rect class="dot" x="88" y="88" width="24" height="24"/>';
  const p=[[-1,-1,7],[1,-1,2],[-1,1,4],[1,1,5]];$('ex2').innerHTML=p.map(([a,b,n])=>`<path d="M100 100L${100+a*100} 100L100 ${100+b*100}Z" fill="#fff" stroke="#13213f" stroke-width="4"/><text x="${100+a*32}" y="${100+b*32}" fill="#1747a0" text-anchor="middle" dominant-baseline="central" style="font:700 42px var(--hand)">${n}</text>`).join('')}
$('b-how').onclick=()=>$('how').showModal();$('how-x').onclick=()=>$('how').close();$('how').onclick=e=>{if(e.target==$('how'))$('how').close()};
if(R()&&R().sol){veil=R().stage=='play';show()}else{veil=true;board(1,LIVES)}
if(!S.seen){S.seen=true;save();$('how').showModal()}
