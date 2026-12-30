const $=id=>document.getElementById(id);
// The practice board: Dezoito's own shape, one size below Junior. 28 cells, 4 squares, 7 diamonds.
use(geometry(2,1,[]));
const SOL=[...'4461716428357151372486465187'].map(Number);
// Guided steps, each about one cell. sq and di are what is lit, as places in SQ and DI. free: the cells the player finishes alone.
// lesson.test.js checks that every step's cell follows from what the board shows at that moment.
const STEPS=[
 {i:2,sq:[0],t:'Rule 1: squares',p:'The 8 triangles around a small dark box make a square. Each square holds 1 to 8, with no repeats. Which number is missing here?',yes:'It’s 6',why:'Now this square has every number from 1 to 8.'},
 {i:18,di:4,t:'Rule 2: diamonds',p:'The 4 triangles inside dashed lines make a diamond. Each diamond adds up to 18. Here 8 + 5 + 3 = 16, so what’s missing?',yes:'It’s 2',why:'8 + 5 + 3 + 2 = 18. Unlike a square, a diamond may repeat a number.'},
 {i:26,di:1,t:'Edges wrap around',p:'The half at the top and the half at the bottom make one diamond, so these 4 add up to 18 too. 4 + 1 + 5 = 10. What’s missing?',yes:'It’s 8',why:'4 + 1 + 5 + 8 = 18. The left and right edges pair up the same way.'},
 {i:17,sq:[1,3],t:'Squares overlap',p:'The left square still needs 1 and 7. This triangle is in the bottom square too, and that one already has a 1. So what goes here?',yes:'It’s 7',why:'Ruling numbers out like this is how you solve most of Dezoito.'}];
const FREE=[12,15,21,23],BLANK=[...STEPS.map(s=>s.i),...FREE];
let val,stage,sel,bad;
const P=(x,y)=>x*100+' '+y*100,tri=t=>`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z`;
$('board').setAttribute('viewBox','-8 -8 416 416');
$('board').innerHTML=T.map((t,i)=>`<g class="cell${t.x%2?' alt':''}${BLANK.includes(i)?'':' given'}" data-i="${i}" style="--d:${Math.hypot(t.x-2,t.y-2).toFixed(1)}"><path d="${tri(t)}"/><text x="${(t.x+t.dx*.31)*100}" y="${(t.y+t.dy*.32)*100}"></text></g>`).join('')
 +`<path class="lines" stroke-dasharray="13 8" d="${T.map(t=>`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`).join('')}"/>`
 +`<path class="lines" d="${T.map(t=>`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`).join('')}M100 0h200M100 400h200M0 100v200M400 100v200"/>`
 +SQ.map(s=>`<rect x="${s.x*100-12}" y="${s.y*100-12}" width="24" height="24" fill="#13213f" pointer-events="none"/>`).join('')+'<path id="ring" class="lines"/>';
const cells=[...$('board').querySelectorAll('.cell')];
$('pad').innerHTML=[1,2,3,4,5,6,7,8].map(n=>`<button data-n="${n}">${n}</button>`).join('');
const say=(t,p,c='')=>{const h=document.createElement('h2'),q=document.createElement('p');h.textContent=t;q.textContent=p;$('msg').className=c;$('msg').replaceChildren(h,q)};
const show=id=>{for(const k of ['pad','next','end'])$(k).hidden=k!=id};
const ring=d=>DI[d].m.map(i=>{const t=T[i],e=(a,b)=>`M${P(...a)}L${P(...b)}`;return e([t.x+t.dx,t.y],[t.x,t.y+t.dy])+(t.y%4?'':e([t.x,t.y],[t.x+t.dx,t.y]))+(t.x%4?'':e([t.x,t.y],[t.x,t.y+t.dy]))}).join('');
const alone=()=>stage==STEPS.length,left=()=>FREE.filter(i=>!val[i]);
function draw(){const s=STEPS[stage],on=alone()?null:new Set(s?s.sq?s.sq.flatMap(k=>SQ[k].m):DI[s.di].m:[]),near=new Set(alone()?sel<0?[]:PEER[sel]:s&&s.sq?s.sq.flatMap(k=>SQ[k].m):[]);
  cells.forEach((e,i)=>{const c=e.classList,open=alone()&&!val[i];c.toggle('sel',i==sel);c.toggle('near',near.has(i));c.toggle('dim',!!on&&!on.has(i)&&stage<STEPS.length);c.toggle('bad',bad.includes(i));c.toggle('open',open);
    e.lastChild.textContent=val[i]||(i==sel||open?'?':'');e.lastChild.setAttribute('class',val[i]?'':'q');
    const t=T[i];e.setAttribute('aria-label',`Row ${t.r+1}, column ${t.c+1}: ${val[i]||'empty'}`);if(open){e.setAttribute('role','button');e.tabIndex=0}else{e.setAttribute('role','img');e.removeAttribute('tabindex')}});
  $('ring').setAttribute('d',alone()?sel<0?'':ring(T[sel].di):s&&s.di!=null?ring(s.di):'');
  $('dots').innerHTML=Array.from({length:STEPS.length+1},(_,k)=>`<i class="${k<=stage?'on':''}"></i>`).join('');$('dots').setAttribute('aria-label',`Step ${Math.min(stage,STEPS.length)+1} of ${STEPS.length+1}`)}
function step(n){stage=n;bad=[];sel=-1;
  if(alone()){show('pad');say('Your turn','Four triangles are left, and the same two rules solve them. Tap an empty one, then pick its number.')}
  else{const s=STEPS[stage];sel=s.i;show('pad');say(s.t,s.p)}draw()}
// What the board says about the chosen cell, as the panel in the real game does.
function about(i){const d=DI[T[i].di].m,gap=d.filter(j=>!val[j]).length,sum=d.reduce((a,j)=>a+val[j],0),q=T[i].sq.map(s=>[1,2,3,4,5,6,7,8].filter(n=>!SQ[s].m.some(j=>val[j]==n)).join(' and '));
  return `The red diamond: ${d.map(j=>val[j]||'?').join(' + ')}${gap>1?', so not enough to go on yet':` = 18, and it has ${sum} so far`}. The yellow square${q.length>1?'s still need '+q[0]+'; and '+q[1]:' still needs '+q[0]}.`}
function pick(i){if(!alone()||val[i])return;sel=i;bad=[];say('Your turn',about(i));draw()}
// Unlike the real game, the lesson says at once what a wrong number breaks.
function whyNot(i,n){const same=PEER[i].filter(j=>val[j]==n),d=DI[T[i].di].m,o=d.filter(j=>j!=i),sum=o.reduce((a,j)=>a+val[j],0);
  if(alone()||STEPS[stage].sq){if(same.length){bad=same.slice(0,1);const s=T[i].sq.length>1?'A square it’s in':'Its square';return `${s} already has a ${n}, shown in red. Try another number.`}}
  if(o.every(j=>val[j]))return `${o.map(j=>val[j]).join(' + ')} + ${n} = ${sum+n}, and a diamond has to make 18. Try another number.`;
  return 'That one doesn’t fit here. Try another number.'}
function put(n){if($('pad').hidden)return;if(sel<0)return say('Your turn','Tap an empty triangle first, then its number.');const i=sel;bad=[];
  if(n!=SOL[i]){const why=whyNot(i,n);say(`Not ${n}`,why,'no');return draw()}
  val[i]=n;
  if(!alone()){const s=STEPS[stage];say(s.yes,s.why,'yes');show('next');$('go').textContent=stage==STEPS.length-1?'Finish the board':'Next';$('go').focus({preventScroll:true});sel=-1;return draw()}
  sel=-1;const k=left().length;if(k){say('Right!',`${k} to go. Tap another empty triangle.`,'yes');return draw()}
  stage++;draw();show('end');$('board').classList.add('won');confetti();try{localStorage.setItem('dezoito-lesson','1')}catch{}
  say('You can play Dezoito!','Real boards are bigger, and they keep mistakes to themselves until the board is full. Logic solves every one, with no guessing.','yes')}
// The words get the room their longest text needs, so the board never changes size between steps.
function room(){const m=$('msg');m.style.minHeight='';let h=parseFloat(getComputedStyle(m).minHeight)||0;
  for(const s of [...STEPS.flatMap(s=>[s.p,s.why]),'The red diamond: 8 + 4 + ? + ? = 18, so not enough to go on yet. The yellow squares still need 1 and 6; and 6 and 7.']){m.replaceChildren(Object.assign(document.createElement('h2'),{textContent:'X'}),Object.assign(document.createElement('p'),{textContent:s}));h=Math.max(h,m.offsetHeight)}
  m.style.minHeight=h+'px'}
let wide=innerWidth+'x'+innerHeight;function fit(){const was=[...$('msg').childNodes];room();$('msg').replaceChildren(...was)}
addEventListener('resize',()=>{const w=innerWidth+'x'+innerHeight;if(w!=wide){wide=w;fit()}});document.fonts?.ready.then(fit);
function start(){val=SOL.map((n,i)=>BLANK.includes(i)?0:n);calm();fit();$('board').classList.remove('won');step(0)}
$('go').onclick=()=>step(stage+1);$('again').onclick=start;
$('pad').onclick=e=>{const n=e.target.dataset.n;if(n)put(+n)};
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c)pick(+c.dataset.i)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.target.closest?.('.cell');if(/^[1-8]$/.test(e.key))put(+e.key);else if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pick(+c.dataset.i)}});
start();
