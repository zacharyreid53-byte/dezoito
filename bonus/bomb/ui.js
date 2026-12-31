const $=id=>document.getElementById(id),KEY='dezoito-bomb-v1',KEY2='dezoito-bomb-best';
// One game per board and level. at: 0 yours to fill, 1 given, 2 defused, 3 exploded. stage: ready, play, pause, won, over.
// The records and the sound switch have a key of their own, because the Arcade record replaces S when a game comes from the player's account.
let S={cur:'j1',seen:false,games:{}},M={sound:true,best:{}},sel=-1,wait=0,bad=-1;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.games)S=o;const m=JSON.parse(localStorage.getItem(KEY2));if(m&&m.best)M=m}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},keep=()=>{try{localStorage.setItem(KEY2,JSON.stringify(M))}catch{}},G=()=>S.games[S.cur],lv=()=>+S.cur[1];
function deal(){const p=generate(lv());S.games[S.cur]={given:p.given,sol:p.sol};fresh()}
function fresh(){const g=G();Object.assign(g,{val:g.given.slice(),at:g.given.map(n=>n?1:0),bomb:-1,left:0,max:1,lives:LIVES,hits:0,ms:0,sec:0,moved:false,done:false,stage:'ready'})}
// Only Junior level 1 is free. The rest comes with the subscription; the main page notes here whether it is open.
let OWNED;try{OWNED=localStorage.getItem('dezoito-free-open')=='1'}catch{}document.documentElement.classList.toggle('trial',!OWNED);
$('trial-x').onclick=()=>$('trial').close();$('trial-go').onclick=()=>{location.href='./#bomb'};
function go(k){if(!OWNED&&k!='j1')return $('trial').showModal();S.cur=k;use(k[0]=='j'?JUNIOR:CLASSIC);if(!G())deal();if(G().stage=='play')G().stage='pause';reset()}
function reset(){sel=G().bomb;wait=0;bad=-1;calm();build();draw();intro();save()}
const P=(x,y)=>x*100+' '+y*100,tri=t=>`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}Z`,mid=t=>[(t.x+t.dx*.31)*100,(t.y+t.dy*.32)*100];
let cells=[];
function build(){const N=HALF*200;$('board').setAttribute('viewBox',`-8 -8 ${N+16} ${N+16}`);
  $('board').innerHTML=T.map((t,i)=>`<g class="cell${t.x%2?' alt':''}" data-i="${i}" role="button" tabindex="${i?-1:0}"><path d="${tri(t)}"/><text x="${mid(t)[0]}" y="${mid(t)[1]}"></text></g>`).join('')
   +`<path class="lines" d="${T.map(tri).join('')}"/><path id="ring" class="lines"/>`+SQ.map(s=>`<rect class="box" x="${s.x*100-17}" y="${s.y*100-17}" width="34" height="34" rx="4"/>`).join('')
   +'<g id="bomb" hidden><g><path class="wick" d="M15 -9Q24 -17 34 -13"/><circle class="spark" cx="36" cy="-13" r="6"/><circle r="20"/><path class="shine" d="M-12 -4A13 13 0 0 1 -4 -12"/></g></g><g id="burst"></g>';
  cells=[...$('board').querySelectorAll('.cell')]}
// A diamond's edge. Half diamonds also get their flat side.
const diamond=d=>d.m.map(i=>{const t=T[i],e=2*HALF;return`M${P(t.x+t.dx,t.y)}L${P(t.x,t.y+t.dy)}`+(t.y%e?'':`M${P(t.x,t.y)}L${P(t.x+t.dx,t.y)}`)+(t.x%e?'':`M${P(t.x,t.y)}L${P(t.x,t.y+t.dy)}`)}).join('');
const clock=s=>{return(s/60|0)+':'+String(s%60).padStart(2,'0')};
const over=g=>g.stage=='won'||g.stage=='over';
function draw(){const g=G(),live=g.stage=='play',show=live||over(g),near=live&&sel>=0?DI[T[sel].di]:null;
  document.body.classList.toggle('playing',live);$('plate').classList.toggle('veiled',!show);
  cells.forEach((e,i)=>{const c=e.classList,t=T[i],b=live&&i==g.bomb;c.toggle('lock',g.at[i]==1);c.toggle('ok',g.at[i]==2);c.toggle('burnt',g.at[i]==3);c.toggle('near',!!near&&near.m.includes(i));c.toggle('pick',live&&i==sel);c.toggle('hot',b);c.toggle('no',i==bad);
    e.lastChild.textContent=show&&g.val[i]||'';e.setAttribute('aria-label',`${b?'Bomb':show?g.val[i]||'Empty':'Hidden'}${g.at[i]==2?', defused':g.at[i]==3?', exploded':''}, row ${t.r+1}, column ${t.c+1}`)});
  $('ring').setAttribute('d',near?diamond(near):'');
  const b=$('bomb'),on=live&&g.bomb>=0;b.toggleAttribute('hidden',!on);if(on){const t=T[g.bomb];b.setAttribute('transform',`translate(${(t.x+t.dx*.28)*100} ${(t.y+t.dy*.28)*100}) scale(${t.dx} ${t.dy})`)}
  $('lives').innerHTML='<b>'+'♥'.repeat(g.lives)+'</b><i>'+'♥'.repeat(LIVES-g.lives)+'</i>';$('lives').setAttribute('aria-label',`${g.lives} of ${LIVES} lives left`);
  $('hits').textContent=`Defused: ${g.hits}`;$('togo').textContent=`To fill: ${g.val.filter(n=>!n).length}`;
  for(const x of 'jc')$('b-'+x).setAttribute('aria-pressed',x==S.cur[0]);for(const l of '1234')$('l'+l).setAttribute('aria-pressed',l==S.cur[1]);
  $('sound').setAttribute('aria-pressed',M.sound);$('sound').setAttribute('aria-label','Sound '+(M.sound?'on':'off'));$('erase').disabled=!(live&&sel>=0&&sel!=g.bomb&&!g.at[sel]&&g.val[sel]);
  cover();tick()}
function tick(){const g=G(),s=Math.ceil(g.left/1000),on=g.stage=='play'&&g.bomb>=0;$('secs').textContent=on?s:'';$('rope').style.width=(on||g.stage=='pause'&&g.bomb>=0?Math.max(0,g.left/g.max*100):g.stage=='ready'?100:0)+'%';
  document.body.classList.toggle('panic',on&&s<=10);$('time').textContent=clock(g.sec)}
function say(text){$('msg').textContent=text}
const many=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
function cover(){const g=G(),b=M.best[S.cur],c=$('cover');c.hidden=g.stage=='play';if(c.hidden)return;c.className=g.stage;
  $('c-title').textContent={ready:'Ready?',pause:'Paused',won:'Bomb beaten!',over:'Boom!'}[g.stage];
  $('c-text').textContent={ready:b?`Best: ${many(b.lives,'life').replace('lifes','lives')} left, ${clock(b.sec)}`:'The first bomb lands when you start.',pause:'The bomb is waiting for you.',
    won:`${many(g.hits,'bomb')} defused in ${clock(g.sec)}, with ${g.lives==1?'1 life':g.lives+' lives'} left.${g.record?' That’s your best yet.':''}`,over:`Out of lives. You defused ${many(g.hits,'bomb')} in ${clock(g.sec)}.`}[g.stage];
  $('c-go').textContent={ready:'Start',pause:'Resume',won:'New puzzle',over:'Try again'}[g.stage];$('c-new').hidden=g.stage=='won'||g.stage=='ready';$('c-new').textContent='New puzzle';$('c-again').hidden=g.stage!='pause'}
function intro(){const g=G();say(g.stage=='ready'?'Solve the cell with the bomb before its fuse burns down. Then the next one lands.':g.stage=='pause'?'The numbers stay hidden while the clock is stopped.':g.stage=='won'?'The whole board is right.':g.stage=='over'?'Trying again puts the same puzzle back, with bombs in new places.':'')}
// Sound: short beeps made in the page. Browsers allow them only after a tap, and Start is one.
let au=null;function beep(f,len=.08,type='square',vol=.05,to=f){if(!M.sound)return;try{au=au||new(window.AudioContext||window.webkitAudioContext)();au.resume();const o=au.createOscillator(),v=au.createGain(),t=au.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(au.destination);o.start(t);o.stop(t+len)}catch{}}
// The next bomb. With the board full, wrong numbers finally show: they come off and get the bombs. None wrong is a win.
function land(){const g=G();
  if(!g.val.includes(0)){const w=g.val.map((n,i)=>i).filter(i=>g.val[i]!=g.sol[i]);if(!w.length)return win();for(const i of w)g.val[i]=0;say(`The board is full, but ${w.length==1?'1 of your numbers was wrong. It’s':w.length+' of your numbers were wrong. They’re'} off the board, and here comes the bomb.`)}
  const a=aim(g,lv()),all=g.given.filter(n=>!n).length;g.bomb=a.i;g.max=g.left=1000*fuse(lv(),a.d,1-g.val.filter(n=>!n).length/all);sel=a.i;bad=-1;beep(330,.12,'triangle',.12,660);draw();save()}
function win(){const g=G(),b=M.best[S.cur];g.stage='won';g.done=true;g.record=!b||g.lives>b.lives||g.lives==b.lives&&g.sec<b.sec;if(g.record)M.best[S.cur]={lives:g.lives,sec:g.sec};keep();sel=-1;draw();intro();confetti();[523,659,784,1047].forEach((f,k)=>setTimeout(()=>beep(f,.18,'triangle',.14),k*110));save()}
function flash(i,boom){const t=T[i],[x,y]=mid(t),n=boom?14:8,r=boom?190:80;$('burst').innerHTML=Array.from({length:n},(_,k)=>{const a=k/n*6.283+.2,d=r*(k%2?1:.65);return`<path d="M-9 8L9 8L0 -10Z" fill="${boom?['#ffd83d','#ff7a59','#e0245e'][k%3]:['#ffd83d','#0b7a55'][k%2]}" style="transform:translate(${x}px,${y}px);--x:${x+Math.cos(a)*d}px;--y:${y+Math.sin(a)*d}px"/>`}).join('');
  if(boom){const p=$('plate');p.classList.remove('shake');p.getBoundingClientRect();p.classList.add('shake')}}
function boom(){const g=G(),i=g.bomb,k=ready(g.val.map((n,j)=>n==g.sol[j]?n:0)).get(i);g.val[i]=g.sol[i];g.at[i]=3;g.lives--;g.bomb=-1;g.left=0;sel=-1;bad=-1;beep(160,.7,'sawtooth',.22,30);flash(i,true);
  if(!g.lives){g.stage='over';draw();intro();return save()}
  say(`Boom! It was ${g.sol[i]}. ${k&&k.why||'It needed another number near it first.'}`);wait=3200;draw();save()}
function put(n){const g=G();if(g.stage!='play')return;if(sel<0)return say('Tap an empty cell first.');const i=sel;if(g.at[i])return;
  if(i!=g.bomb){g.val[i]=g.val[i]==n?0:n;beep(440,.04,'triangle',.06);if(!g.val.includes(0))land();else draw();return save()}
  if(n==g.sol[i]){g.val[i]=n;g.at[i]=2;g.hits++;g.bomb=-1;sel=-1;wait=650;beep(700,.16,'triangle',.14,1200);flash(i);say(`Defused with ${many(Math.ceil(g.left/1000),'second')} to spare.`);g.left=0;draw();return save()}
  g.left-=CUT*1000;beep(120,.2,'sawtooth',.12);if(g.left<=0)return boom();bad=i;say(`Not ${n}. That burned ${CUT} seconds off the fuse.`);draw();setTimeout(()=>{if(bad==i){bad=-1;cells[i]?.classList.remove('no')}},450);save()}
function tap(i){const g=G();if(g.stage!='play')return;sel=g.at[i]?(g.bomb>=0?g.bomb:-1):i;draw()}
function start(){const g=G();if(g.stage=='won'){deal();return reset()}if(g.stage=='over'){fresh();calm()}
  g.stage='play';g.moved=true;last=performance.now();sel=g.bomb;say(lv()==1?'Work out the bomb’s number and tap it.':'If the bomb isn’t clear yet, fill in other cells first.');if(g.bomb<0)land();else draw();save()}
function pause(){if(G().stage!='play')return;G().stage='pause';draw();intro();save()}
$('c-go').onclick=start;$('c-new').onclick=()=>{deal();reset()};$('c-again').onclick=()=>{fresh();reset()};$('pause').onclick=pause;
$('erase').onclick=()=>{const g=G();if(g.stage=='play'&&sel>=0&&sel!=g.bomb&&!g.at[sel]){g.val[sel]=0;draw();save()}};
$('sound').onclick=()=>{M.sound=!M.sound;draw();keep();beep(660,.08,'triangle',.12)};
$('nums').onclick=e=>{const b=e.target.closest('[data-n]');if(b)put(+b.dataset.n)};
for(const b of 'jc')$('b-'+b).onclick=()=>go(b+S.cur[1]);for(const l of '1234')$('l'+l).onclick=()=>go(S.cur[0]+l);
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c)tap(+c.dataset.i)};
addEventListener('keydown',e=>{if($('how').open||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.target.closest?.('.cell'),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(/^[1-8]$/.test(e.key))put(+e.key);else if(e.key=='Backspace'||e.key=='Delete')$('erase').click();else if(e.key=='Escape')pause();
  else if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tap(+c.dataset.i)}
  else if(d&&G().stage=='play'&&(c||e.target==document.body)){e.preventDefault();const i=c?+c.dataset.i:Math.max(sel,0),[x,y]=mid(T[i]);let w=-1,b=1e9;T.forEach((t,j)=>{const[a,q]=mid(t),f=(a-x)*d[0]+(q-y)*d[1],o=Math.abs((a-x)*d[1])+Math.abs((q-y)*d[0]);if(f>15&&f+2*o<b){b=f+2*o;w=j}});if(w>=0){cells[i].tabIndex=-1;cells[w].tabIndex=0;cells[w].focus();if(!G().at[w])tap(w)}}});
// The clock. It stops when the game is paused, hidden or left; the fuse also rests between bombs.
let last=performance.now(),beat=0;
setInterval(()=>{const now=performance.now(),d=Math.min(now-last,1000);last=now;const g=G();if(g.stage!='play'||$('how').open)return;g.ms+=d;g.sec=g.ms/1000|0;
  if(g.bomb<0){wait-=d;if(wait<=0)land();else tick();return}
  const s=Math.ceil(g.left/1000);g.left-=d;if(g.left<=0)return boom();const n=Math.ceil(g.left/1000);if(n!=s){if(n<=10)beep(n<=3?1100:880,.05);if(++beat%3==0)save()}tick()},100);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});addEventListener('pagehide',pause);
$('b-how').onclick=()=>{pause();$('how').showModal()};$('how-x').onclick=()=>$('how').close();$('how').onclick=e=>{if(e.target==$('how'))$('how').close()};
go(OWNED?S.cur:'j1');if(!S.seen){S.seen=true;save();$('how').showModal()}
