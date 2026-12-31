const $=id=>document.getElementById(id),KEY='dezoito-boss-v1',WINS='dezoito-boss-badges',P=(x,y)=>x*100+' '+y*100;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// One game, this week's: {week,given,sol,val,notes,sec,hints,checks,done}. Badges: {week:'seconds:1 if without help'}.
// The main page copies the badges to and from the player's account; the board itself stays on this device.
const today=()=>ymd(monday(new Date())),mmss=s=>(s>=3600?(s/3600|0)+':'+pad2((s/60|0)%60):(s/60|0))+':'+pad2(s%60);
let g,wins=read(WINS)||{},undo=[],sel=-1,noting=false,ring=null,wrong=new Set(),cells=[],zoomed=false;
const save=()=>write(KEY,g);
function open(){const w=today(),o=read(KEY);use(FIELD);
  if(o?.week==w&&['given','sol','val','notes'].every(k=>o[k]?.length==T.length))g=o;
  else{const p=board(w);g={week:w,given:p.given,sol:p.sol,val:p.given.slice(),notes:p.given.map(()=>0),sec:0,hints:0,checks:0,done:false};
    // Beaten on another device, or this device forgot the board: show it finished.
    if(wins[w]){g.val=p.sol.slice();g.sec=parseInt(wins[w]);g.done=true}}
  undo=[];sel=-1;ring=null;wrong.clear();calm();$('board').classList.toggle('won',false);document.body.classList.toggle('over',g.done);
  $('name').textContent=boss(g.week)[0];say('');draw();save()}
// Board
const N=FIELD.h*2;
function build(){const m=(FIELD.h-FIELD.w)*100,n=FIELD.h*200;$('board').setAttribute('viewBox',`-8 -8 ${n+16} ${n+16}`);
  $('board').innerHTML=T.map((t,i)=>`<g class="cell${t.x%2?' alt':''}" data-i="${i}" role="button" tabindex="-1" style="--d:${Math.hypot(t.x-FIELD.h,t.y-FIELD.h).toFixed(1)}"><path d="M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z"/><g></g></g>`).join('')
  +`<path class="lines" stroke-dasharray="13 8" d="${T.map(t=>`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`).join('')}"/><path class="lines" d="${T.map(t=>`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`).join('')}"/>`
  +SQ.map(s=>`<rect x="${s.x*100-12}" y="${s.y*100-12}" width="24" height="24" fill="#13213f" pointer-events="none"/>`).join('')+'<path id="ring" class="lines"/>';
  cells=[...$('board').querySelectorAll('.cell')]}
$('pad').innerHTML=[1,2,3,4,5,6,7,8].map(n=>`<button id="d${n}" data-n="${n}">${n}</button>`).join('');
function mark(t,mask){const L=[];for(let n=1;n<9;n++)if(mask>>n-1&1)L.push(n);
  const k=L.length,f=k<4?28:k<7?23:19,rows=k<4?[k]:k<7?[3,k-3]:[4,3,k-7],w=f*.72;let o='',p=0;if(t.dy<0)rows.reverse();
  rows.forEach((c,r)=>{for(let q=0;q<c;q++){const a=8+w/2+q*w,b=(k<4?26:15)+(t.dy<0?rows.length-1-r:r)*f*.86,x=t.dx>0?a:100-(8+w/2+(c-1-q)*w),y=t.dy>0?b:100-b;
    o+=`<text class="n" style="font-size:${f}px" x="${(t.dx>0?t.x:t.x-1)*100+x}" y="${(t.dy>0?t.y:t.y-1)*100+y}">${L[p++]}</text>`}});return o}
function draw(){const v=g.val,near=new Set(sel<0?[]:PEER[sel]);
  cells.forEach((e,i)=>{const t=T[i],giv=!!g.given[i],cl=e.classList;cl.toggle('given',giv);cl.toggle('near',near.has(i));cl.toggle('sel',i==sel);cl.toggle('bad',wrong.has(i));
    e.lastChild.innerHTML=v[i]?`<text x="${(t.x+t.dx*.31)*100}" y="${(t.y+t.dy*.32)*100}">${v[i]}</text>`:g.notes[i]?mark(t,g.notes[i]):'';
    e.setAttribute('aria-label',`Row ${t.r+1}, column ${t.c+1}, ${t.dy>0?'upper':'lower'} ${t.dx>0?'left':'right'}: ${v[i]?v[i]+(giv?', clue':''):'empty'}`);e.tabIndex=i==(sel<0?0:sel)?0:-1});
  $('ring').setAttribute('d',sel<0?'':ring?`M${P(ring.x-1,ring.y-1)}h200v200h-200z`:DI[T[sel].di].m.map(i=>{const t=T[i];return `M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`}).join(''));
  const all=g.given.filter(x=>!x).length,left=v.filter(x=>!x).length,hp=$('hp');hp.classList.toggle('out',g.done);hp.firstChild.style.width=(g.done?100:Math.max(left/all*100,left||!g.done?2:0))+'%';hp.setAttribute('aria-valuemax',all);hp.setAttribute('aria-valuenow',left);
  if($('face').dataset.is!=g.week+g.done){$('face').dataset.is=g.week+g.done;$('face').innerHTML=face(g.week,g.done)}
  $('notes').setAttribute('aria-pressed',noting);$('undo').disabled=!undo.length;$('n-badges').textContent=Object.keys(wins).length;$('b-badges').setAttribute('aria-label',`Your badges: ${Object.keys(wins).length}`);clock();
  if(!said)tell()}
// How long the boss stays, and the time so far
function ends(){const ms=monday(new Date(),1)-new Date(),d=Math.floor(ms/864e5),h=Math.floor(ms/36e5);return d>1?d+' days':d==1?'1 day':h>1?h+' hours':'under 2 hours'}
function clock(){$('left').textContent=g.week!=today()?'Time’s up':g.done?'Beaten':ends()+' left'}
// The line under the board: news first, otherwise the chosen diamond and what its squares still need.
let said=false;
function say(t,label,fn){said=!!t;const m=$('msg');m.textContent='';if(!t)return;const p=document.createElement('p');p.textContent=t;m.append(p);if(label){const b=document.createElement('button');b.textContent=label;b.onclick=fn;m.append(b)}}
function tell(){const p=document.createElement('p'),b=document.createElement('b'),v=g.val;let t;
  if(g.done){b.textContent=`Beaten in ${mmss(g.sec)}`;t=g.week==today()?`The next boss arrives in ${ends()}.`:''}
  else if(sel<0){b.textContent='Pick a cell';t=`${v.filter(x=>!x).length} to go. Time so far: ${mmss(g.sec)}.`}
  else{const d=DI[T[sel].di],e=d.m.filter(i=>!v[i]).length;b.textContent=d.m.map(i=>v[i]||'?').join(' + ')+(e?`, needs 18`:` = ${d.m.reduce((a,i)=>a+v[i],0)}`);
    const q=T[sel].sq.map(s=>[1,2,3,4,5,6,7,8].filter(n=>!SQ[s].m.some(i=>v[i]==n)).join(' ')||'nothing');
    t=(q.length==2?`Its squares still need ${q[0]}, and ${q[1]}.`:q.length?`Its square still needs ${q[0]}.`:'In no square, only the diamond.')+(d.wrap?' Wraps across the board.':'')}
  p.append(b,t);$('msg').replaceChildren(p)}
// On a small screen the triangles are too small to tap well, so the first tap moves in on that spot.
const small=()=>$('view').clientWidth/N<44;
function zoom(on,i=sel){zoomed=on;$('plate').classList.toggle('zoom',on);$('zoom').setAttribute('aria-pressed',on);if(on&&i>=0)show(i,true)}
function show(i,center){if(!zoomed||i<0)return;const p=$('view'),a=cells[i].getBoundingClientRect(),b=p.getBoundingClientRect(),m=24;
  if(center||a.left<b.left+m||a.right>b.right-m||a.top<b.top+m||a.bottom>b.bottom-m)p.scrollBy(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)}
function fit(){const s=small();$('zoom').hidden=!s;$('tools').classList.toggle('big',!s);if(!s&&zoomed)zoom(false)}
function select(i,focus){sel=i;ring=null;said=false;draw();if(focus)cells[i].focus({preventScroll:true});if(!zoomed&&small()&&!g.done)zoom(true,i);else show(i)}
const snap=()=>JSON.stringify([g.val,g.notes]);
function change(fn){if(g.done)return;const b=snap(),n=g.val.filter(x=>x).length;fn();if(snap()==b)return;undo.push(b);const o=JSON.parse(b)[0];wrong=new Set([...wrong].filter(i=>g.val[i]==o[i]));ring=null;say('');
  if(g.val.filter(x=>x).length>n){$('foe').classList.remove('hit');void $('foe').offsetWidth;$('foe').classList.add('hit')}finish();draw();save()}
const findWrong=()=>g.val.map((x,i)=>x&&x!=g.sol[i]?i:-1).filter(i=>i>=0);
function finish(){if(g.val.some(x=>!x))return;const w=findWrong();
  if(w.length){wrong=new Set(w);return say(`${boss(g.week)[0]} is still standing! ${w.length} ${w.length>1?'numbers are':'number is'} wrong, shown in red.`)}
  g.done=true;sel=-1;undo=[];zoom(false);document.body.classList.add('over');$('board').classList.add('won');wins={...wins,...read(WINS)};const star=!g.hints&&!g.checks;wins[g.week]=wins[g.week]||g.sec+':'+(star?1:0);write(WINS,wins);save();confetti();
  $('medal').innerHTML=badge(g.week,star);$('won-t').textContent=`You beat ${boss(g.week)[0]}!`;
  $('won-p').textContent=`It took you ${mmss(g.sec)}${star?', without Hint or Check, so your badge has the gold star':''}. The badge is yours to keep. The next boss arrives in ${ends()}.`;$('won').showModal()}
function put(n,force){const i=sel;if(g.done)return;if(i<0)return say('Pick a cell first.');if(g.given[i])return say('That number is a clue, so it stays.');
  change(()=>{if(noting&&!force){if(!g.val[i])g.notes[i]^=1<<n-1;return}g.val[i]=g.val[i]==n&&!force?0:n;g.notes[i]=0;if(g.val[i])for(const j of PEER[i])g.notes[j]&=~(1<<n-1)})}
const erase=()=>{if(sel>=0&&!g.given[sel])change(()=>{g.val[sel]=0;g.notes[sel]=0})};
function back(){if(!undo.length||g.done)return;[g.val,g.notes]=JSON.parse(undo.pop());wrong.clear();ring=null;say('');finish();draw();save()}
// The next step from the filled cells, tried from the easiest kind of reasoning to the hardest.
function nextStep(v){const C=v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,255));
  for(const d of DI){const e=d.m.filter(i=>!v[i]);if(e.length==1){const s=d.m.reduce((a,i)=>a+v[i],0);return{i:e[0],n:18-s,why:`The other 3 cells in this diamond add up to ${s}, so this one is ${18-s}.`}}}
  for(const s of SQ)for(let n=1;n<9;n++){if(s.m.some(i=>v[i]==n))continue;const w=s.m.filter(i=>!v[i]&&C[i]>>n-1&1);if(w.length==1)return{i:w[0],n,sq:s,why:`In the outlined square, this is the only cell that can hold ${n}.`}}
  const one=()=>C.findIndex((m,i)=>!v[i]&&bits(m)==1);let i=one();if(i>=0)return{i,n:low(C[i]),why:`Its squares already use every number except ${low(C[i])}.`};
  for(let t=0;t<90;t++){let why='The diamond totals and the squares together leave only',r=sums(C);if(!r){r=subsets(C);why='Pairs or triples in its squares, plus the totals, leave only'}if(r<=0)break;
    i=one();if(i<0){singles(C);i=one()}if(i>=0)return{i,n:low(C[i]),why:`${why} ${low(C[i])} here.`}}
  i=v.indexOf(0);return{i,n:g.sol[i],why:`This one is ${g.sol[i]}.`}}
// The first Hint or Check on a board costs the star, so it asks first.
const asks=(what,f)=>()=>{if(g.done)return;if(g.hints||g.checks)return f();say(`Using ${what} means no gold star on this badge.`,'Use it',f)};
$('hint').onclick=asks('Hint',()=>{if(g.val.every(x=>x))return;
  // Work from the correct numbers only, and never point at a filled cell, so a hint gives no mistake away.
  const v=g.val.slice();findWrong().forEach(i=>v[i]=0);let h=nextStep(v);if(g.val[h.i]){const i=sel>=0&&!g.val[sel]?sel:g.val.indexOf(0);h={i,n:g.sol[i],why:`This one is ${g.sol[i]}.`}}
  select(h.i);ring=h.sq||null;g.hints++;say(h.why,'Fill it in',()=>{sel=h.i;put(h.n,true)});draw();save()});
$('check').onclick=asks('Check',()=>{const w=findWrong(),left=g.val.filter(x=>!x).length;g.checks++;wrong=new Set(w);say(w.length?`${w.length} ${w.length>1?'numbers are':'number is'} wrong, shown in red.`:`No mistakes so far. ${left} to go.`);draw();save()});
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c&&!g.done)select(+c.dataset.i,true)};
$('pad').onclick=e=>{const n=e.target.dataset.n;if(n)put(+n)};$('erase').onclick=erase;$('undo').onclick=back;$('notes').onclick=()=>{noting=!noting;draw()};$('zoom').onclick=()=>zoom(!zoomed);
// The badge: the beaten boss in a gold ring
function badge(week,star){const [,c]=boss(week),pts=(r,n)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n,q=i%2?r:r*.9;return(70+Math.sin(a)*q).toFixed(1)+' '+(70-Math.cos(a)*q).toFixed(1)}).join('L');
  return `<path d="M${pts(66,12)}Z" fill="#ffc62e" stroke="#13213f" stroke-width="4" stroke-linejoin="round"/><circle cx="70" cy="70" r="49" fill="${c}" stroke="#13213f" stroke-width="4"/><circle cx="70" cy="70" r="49" fill="#ffffffa6"/><g transform="translate(36 34) scale(.68)">${face(week,1)}</g>`
  +(star?'<path d="M112 88l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd83d" stroke="#13213f" stroke-width="4" stroke-linejoin="round"/>':'')}
const when=w=>{const[y,m,d]=w.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
function streak(){let n=0,i=wins[today()]?0:-1;while(wins[ymd(monday(new Date(),i))]){n++;i--}return n}
$('b-badges').onclick=()=>{const L=Object.keys(wins).sort().reverse(),n=streak();$('tally').textContent=L.length?`${L.length} ${L.length>1?'bosses':'boss'} beaten${n>1?`, ${n} weeks in a row`:''}.`:`None yet. Beat ${boss(g.week)[0]} to earn your first.`;
  $('shelf').innerHTML=L.map(w=>{const[s,q]=String(wins[w]).split(':');return `<li><svg viewBox="0 0 140 140" role="img" aria-label="${+q?'With a gold star':'Badge'}">${badge(w,+q)}</svg><b>${boss(w)[0]}</b>${when(w)}<br>${mmss(+s||0)}</li>`}).join('');$('badges').showModal()};
for(const k of['how','badges','won'])$(k+'-x').onclick=()=>$(k).close();
$('won').addEventListener('close',()=>draw());
$('b-how').onclick=()=>$('how').showModal();
// Clears every entry and note. The time goes on, and Undo still brings the board back.
$('restart').onclick=()=>{if(g.done)return;if(g.val.every((x,i)=>x==g.given[i])&&!g.notes.some(x=>x))return say('There’s nothing to erase yet.');
  say('Erase all your entries and start over? The time keeps counting.','Start over',()=>{change(()=>{g.val=g.given.slice();g.notes=g.given.map(()=>0)});say('Board cleared. Undo brings it back.')})};
{const s=SQ[0],d=DI.find(d=>!d.wrap),tri=(i,x,y,n)=>{const t=T[i];return `<path d="M${P(t.x-x,t.y-y)}L${P(t.x+t.dx-x,t.y-y)}L${P(t.x-x,t.y+t.dy-y)}Z" fill="${t.x%2?'#ffffff':'#a5e9ea'}" stroke="#13213f" stroke-width="4"/><text x="${(t.x+t.dx*.31-x)*100}" y="${(t.y+t.dy*.32-y)*100}">${n}</text>`};
 $('ex1').innerHTML=s.m.map((i,q)=>tri(i,s.x-1,s.y-1,[6,5,8,3,2,7,4,1][q])).join('')+'<rect x="88" y="88" width="24" height="24" fill="#13213f"/>';$('ex2').innerHTML=d.m.map((i,q)=>tri(i,d.x-1,d.y-1,[3,4,4,7][q])).join('')}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey){if(k=='z'){e.preventDefault();back()}return}if(e.altKey)return;
  if(/^[1-8]$/.test(k))put(+k);else if(k=='n')$('notes').click();else if(k=='backspace'||k=='delete'){e.preventDefault();erase()}
  else if((k=='enter'||k==' ')&&e.target.classList?.contains('cell')){e.preventDefault();select(+e.target.dataset.i,true)}
  else if(k.startsWith('arrow')&&!g.done){e.preventDefault();if(sel<0)return select(0,true);const[ax,ay]={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k],o=T[sel],X=t=>t.x+t.dx*.33,Y=t=>t.y+t.dy*.33;let b=-1,bs=9e9;
    T.forEach((t,i)=>{const dx=X(t)-X(o),dy=Y(t)-Y(o),al=dx*ax+dy*ay,pe=Math.abs(dx*ay)+Math.abs(dy*ax);if(al>.2&&al+2.2*pe<bs){bs=al+2.2*pe;b=i}});if(b>=0)select(b,true)}});
// The clock runs while the board is in view. A board still open when the week turns can be finished; the new boss waits.
let late=false;
setInterval(()=>{if(document.hidden||document.querySelector('dialog[open]'))return;if(g.week!=today()&&!late){late=true;clock();say(g.done?'A new boss has arrived.':'A new boss has arrived. You can still finish this one, but only until you leave it.','Meet it',()=>{late=false;open()})}
  if(!g.done){g.sec++;if(g.sec%5==0)save();if(sel<0&&!said)tell()}},1000);
addEventListener('pagehide',save);addEventListener('resize',fit);
use(FIELD);build();open();fit();document.fonts?.ready.then(fit);
if(!read('dezoito-boss-seen')){write('dezoito-boss-seen',1);$('how').showModal()}
