// The daily leaderboard and the subscription, for the website only. The game reports the daily through 'dezoito-daily' events
// and gives subscribers Freeplay through window.DZ.member. Rankings and subscriptions are decided by the server (functions/).
{const API='__API__',$=i=>document.getElementById(i),slot=$('board-slot'),box=$('lb-in'),MEM='dezoito-member',DONE='dezoito-done',get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}};
// Inside the Android app (android/) nothing is sold until Zach has joined Google's US alternative billing program: before that, Google Play
// doesn't allow Stripe there. Then set APPSALES to true. What was bought on the website works in the app as always.
const APPSALES=false;
// The app opens the site with ?app=android; the note lasts as long as that window, so ordinary Chrome on the same phone keeps its offers.
const APP=(()=>{try{const q=new URLSearchParams(location.search);if(q.get('app')=='android'||document.referrer.startsWith('android-app://app.web.dezoito')){sessionStorage.setItem('dezoito-app','android');if(q.has('app')){q.delete('app');history.replaceState(history.state,'',location.pathname+(q.size?'?'+q:'')+location.hash)}}return sessionStorage.getItem('dezoito-app')=='android'}catch{return false}})();
const HIDE=APP&&!APPSALES;
const ELSEWHERE='This isn’t sold in the app. If you got it on the Dezoito website, sign in here with the same login and it opens.';
let user=null,known=false,acc,mine=null,data=null,day=null,shown=null,wins={},note='',busy=false,naming=false,turn=0;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null));return e};
const clock=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`,move=(d,n)=>{const[y,m,q]=d.split('-').map(Number),t=new Date(Date.UTC(y,m-1,q+n));return t.toISOString().slice(0,10)};
const pretty=d=>{const[y,m,q]=d.split('-').map(Number);return new Date(y,m-1,q).toLocaleDateString('en-US',{month:'long',day:'numeric'})};
const TERMS=first=>(first?'Free for 7 days, then $1.99 a month':'$1.99 a month')+' until you cancel. Cancel any time under your profile icon.';
const fine=t=>el('p',{className:'lb-fine'},t+' ',el('a',{href:'terms.html',textContent:'Terms'}));
async function api(what,body={},keep){const t=await(await acc).token();if(!t)throw Error('login');
  const r=await fetch(API+'/'+what,{method:'POST',keepalive:!!keep,headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error||'server'),{status:r.status});return j}
const later=ms=>new Promise(f=>setTimeout(f,ms));
async function sure(f){for(let n=0;;n++)try{return await f()}catch(e){if(e.status&&e.status<500||n>2)throw e;await later(700*3**n)}}

// Logins. account.js is only fetched for players who are signed in, or who ask to be.
function join(){return acc=acc||import('./account.js').then(m=>{m.onUser(u=>{user=u;known=true;mine=data=null;if(!u){member(null);put(DONE,null)}look()});m.beforeDelete.push(async()=>{await api('forget');put(MEM,null);put(DONE,null)});return m}).catch(e=>{acc=null;throw e})}
// What this player paid for. Kept only so that a visit without a connection still works; the server decides.
// The Arcade games' names, as players see them. The server has its own in ITEMS, and terms.html names them too.
const GAMES={mines:'Minesweeper',shapes:'Shaped Play',mystery:'Wild Sums',color:'Color Dezoito'},ONCE=['trad','shapes'],OWNED=['trad',...Object.keys(GAMES)],any=()=>!!mine&&(mine.active||OWNED.some(k=>mine[k]));
// ONCE: what is sold as a one-time purchase. OWNED: what a player may own, because until December 30, 2026 the other Arcade games were sold one by
// one too. Those players keep them. For everyone else the subscription opens them, while it runs.
function member(m){put(MEM,m);const on=m?.until>Date.now();window.DZPAID?.({free:on,...Object.fromEntries(OWNED.map(k=>[k,!!m?.[k]||on&&k in GAMES]))})}
member(get(MEM));

// Timing the daily
let line=Promise.resolve();
const report=(d,keep)=>line=line.catch(()=>{}).then(async()=>{await join();if(!user)return null;return sure(()=>api('event',d,keep))}).catch(e=>{console.warn('leaderboard',e.message);throw e});
async function finished(d){put(DONE,{...d,uid:user?.uid,at:Date.now()});return flush()}
async function flush(){const d=get(DONE);if(!d||!user)return;if(d.uid&&d.uid!=user.uid)return put(DONE,null);
  try{const r=await report({...d,wait:(Date.now()-d.at)/1000});put(DONE,null);wins[d.date]=r}catch(e){if(e.status&&e.status<500){put(DONE,null);wins[d.date]={ranked:false,why:e.message}}}
  data=null;if(mine)mine.day=null;look()}
addEventListener('dezoito-daily',({detail:d})=>{const{what,date,sec,val}=d,casual=d.competitive===false;
  if(what=='show'||what=='done'){if(date!=day){day=date;data=null;shown=null}wins.last=what=='done'||window.DZ.get().S.slots.d?.done?{date,sec,casual}:null}
  if(what!='show'&&signed()){if(what=='done')finished({what,date,sec,casual,val});else report({what,date,sec,casual},what=='pause').catch(()=>{})}
  if(what=='show'||what=='done')look()});
const signed=()=>{try{return!!(user||!known&&localStorage.getItem('dezoito-account'))}catch{return!!user}};

// What the Daily section shows
async function look(){const me=++turn;if(signed()&&!user&&!acc){join().catch(()=>{});return draw()}if(!user)return draw();
  try{mine=mine&&mine.day==day?mine:{...await api('me',{date:day||new Date().toISOString().slice(0,10)}),day};if(me!=turn)return;member(any()?{until:mine.active?mine.until:0,...Object.fromEntries(OWNED.map(k=>[k,mine[k]]))}:null);if(mine.active&&day){const want=shown||day;if(data?.date!=want){draw();const b=await api('board',{date:want});if(me!=turn)return;data=b}}note=''}
  catch(e){if(me!=turn)return;console.warn('leaderboard',e.message);note='The leaderboard couldn’t load. Check your connection.'}draw()}
// A daily finished without internet waits in DONE, and goes out as soon as there is a connection.
addEventListener('online',()=>{if(signed())join().then(()=>user&&(flush(),look())).catch(()=>{})});
const act=(f,wrong='That didn’t work. Please try again.')=>async()=>{if(busy)return;if(!navigator.onLine){note='You’re offline. Connect to the internet, then try again.';return draw()}busy=true;note='';draw();try{await f()}catch(e){console.warn('leaderboard',e.message);note=typeof wrong=='function'?wrong(e):wrong}busy=false;draw()};
const checkout=async(what,item,play)=>{const{url}=await api(what,{...item?{item}:{},...play?{play}:{}});try{sessionStorage.setItem('dezoito-from',JSON.stringify({what,tab:document.querySelector('#tabs [aria-current]')?.id,at:location.hash,past:window.DZPAST?.asked()}))}catch{}location.href=url;await later(8e3)};
// In the app Google shows its own notice first. The app does that (BuyActivity), then opens the game again with a token for the
// sale, or with the reason why not. Only an answer to a purchase begun here in the last 10 minutes counts.
const ASK='dezoito-app-buy',leave=(what,item)=>act(async()=>{if(!APP||what=='manage')return checkout(what,item);
  const state=crypto.randomUUID();put(ASK,{state,what,item,at:Date.now(),tab:document.querySelector('#tabs [aria-current]')?.id,hash:location.hash});
  location.href='intent://buy?state='+state+'#Intent;scheme=dezoito;package=app.web.dezoito;end';await later(3e3)});
const NOPLAY=c=>({1:'',2:'Google Play couldn’t be reached. Check your connection, then try again.',12:'Google Play couldn’t be reached. Check your connection, then try again.',3:'Buying in the app works only in the United States for now.','-2':'Update the Google Play Store on this phone, then try again.'})[c]??'Google Play couldn’t start the purchase. Please try again.';
// To pay, a player must be signed in. Someone who already is may tap before their login has loaded, so wait for it; anyone else gets the login window.
const need=(what,item)=>async()=>{if(!user&&signed()){busy=true;draw();try{await join();for(let n=0;n<60&&!user&&signed();n++)await later(100)}catch{}busy=false;draw()}
  if(user)return leave(what,item)();$('me').click()};
$('me')?.addEventListener('click',()=>join().catch(()=>{}));
const btn=(t,f,c='')=>el('button',{textContent:t,onclick:f,className:c,disabled:busy});
const instead=()=>[el('p',{textContent:ELSEWHERE}),user||signed()?null:btn('Sign in',()=>$('me').click(),'lb-go')].filter(Boolean);
function offer(){const w=wins.last,first=mine?mine.trial:true,won=!!w&&w.date==day&&!w.casual,n=mine?.finished||0;
  return[el('h3',{textContent:won?`${clock(w.sec)}. Is that the time to beat?`:'One puzzle. Everyone playing. Where do you land?'}),
    el('p',{textContent:won?'Everyone gets the same puzzle today, and the leaderboard knows exactly where you finished. Find out who you beat, and who you’re chasing tomorrow.':'Everyone gets the same puzzle each day, against the same clock. Solve it, see your rank the moment you finish, find out who you beat, and come back tomorrow to climb.'}),
    n>1?el('p',{className:'lb-n',textContent:`${n} players are on today’s leaderboard${mine&&won&&wins[day]?.ranked?', and you’re one of them':''}.`}):null,
    el('p',{textContent:'You’ll also unlock past daily puzzles, Freeplay, Climb, Beat the Bomb, Rokko, Minesweeper, Wild Sums, Shaped Play and Color Dezoito for as long as you subscribe.'}),
    ...HIDE?instead():[btn(first?'Start my free trial':'Subscribe for $1.99 a month',need('subscribe'),'lb-go'),
    fine(TERMS(first)+(user?'':' You’ll sign in first.'))]]}
const WHY={casual:'You used help or more than 3 undos, so this one isn’t competitive.',nostart:'You weren’t signed in, or had no internet, when you pressed Start, so this one isn’t ranked. Tomorrow’s will be.',toofast:'That time was too fast to rank.'};
function table(){if(!data)return[note?null:el('p',{textContent:'Loading…'})];const d=data,y=d.you,today=d.date==day;
  const row=r=>el('tr',{className:r.me?'lb-me':''},el('td',{textContent:r.rank}),el('td',{},el('span',{textContent:r.name||(r.me?'You':'Unnamed player')}),r.me&&r.name?el('small',{textContent:' You'}):null),el('td',{textContent:clock(r.sec)}));
  const lead=y?!today?`You finished number ${y.rank} of ${d.total}.`:(y.rank==1?(d.total>1?`You’re in first place out of ${d.total}. Hold on to it.`:'You’re the first to finish. Now see if anyone can catch you.'):`You’re number ${y.rank} of ${d.total}${y.rank<d.total?`, faster than ${Math.floor((d.total-y.rank)/(d.total-1)*100)}% of the others`:''}.`):d.why?(d.mine!=null&&d.why=='casual'?`You finished in ${clock(d.mine)}. `:'')+(WHY[d.why]||''):today?(wins[day]?.why?WHY[wins[day].why]||'':wins.last?.date==day?WHY.nostart:'Finish today’s puzzle to take your place.'):'You didn’t finish this one.';
  const go=n=>()=>{shown=move(d.date,n);data=null;look()};
  return[el('div',{className:'lb-top'},btn('‹',go(-1),'lb-a'),el('h3',{textContent:today?'Today':pretty(d.date)}),btn('›',go(1),'lb-a')),
    el('p',{className:'lb-lead',textContent:lead}),
    d.rows.length?el('table',{},el('thead',{},el('tr',{},el('th',{textContent:'Rank'}),el('th',{textContent:'Player'}),el('th',{textContent:'Time'}))),el('tbody',{},...d.rows.map(row),y&&!d.rows.some(r=>r.me)?row(y):null)):el('p',{textContent:'Nobody has finished this one yet.'}),
    el('p',{className:'lb-fine',textContent:'Only competitive times are ranked: up to 3 undos.'}),name(),
    mine.status=='past_due'?el('p',{className:'lb-fine',textContent:'Your last payment didn’t go through. Tap the profile icon to update your card.'}):null]}
function name(){if(mine.name&&!naming)return el('p',{className:'lb-who'},`You play as ${mine.name}. `,btn('Change',()=>{naming=true;draw();$('lb-name').focus()}));
  const i=el('input',{id:'lb-name',maxLength:16,autocomplete:'off',spellcheck:false,value:mine.name||''}),f=el('form',{},el('label',{htmlFor:'lb-name',textContent:'Pick your leaderboard name'}),el('div',{},i,btn('Save',null)));
  f.onsubmit=e=>{e.preventDefault();const n=i.value;act(async()=>{mine.name=(await api('name',{name:n})).name;naming=false;data=await api('board',{date:data.date})},e=>({taken:'Someone already has that name. Try another.',name:'Use 3 to 16 letters or numbers, and keep it friendly.'})[e.message]||'That didn’t save. Please try again.')()};return f}
// The home screen must fit without scrolling, so it only gets one button; the rest opens in a window.
const open=()=>{if(!$('lb').open)$('lb').showModal()};
window.DZBOARD=()=>{open();look()}; // for the leaderboard icon at the top
function label(){const w=wins.last,y=!!data&&data.date==day&&data.you;if(mine?.active)return y?(y.rank==1?'You’re in first place':`You’re number ${y.rank} of ${data.total}`):'Today’s leaderboard';return w&&w.date==day&&!w.casual?`${clock(w.sec)}. See where you rank`:'See where you rank'}
function draw(){shops();if(!slot)return;slot.replaceChildren(el('button',{id:'lb-open',textContent:label(),onclick:open}));$('lb-open').setAttribute('aria-haspopup','dialog');
  const typed=$('lb-name')?.value;box.replaceChildren(...(mine?.active?table():signed()&&!mine&&!note?[el('p',{textContent:'Loading…'})]:note&&signed()&&!mine?[]:offer()).filter(Boolean),el('p',{id:'lb-m',textContent:note},...(note&&user&&!busy&&!data?[' ',btn('Try again',look)]:[])));
  box.querySelector('#lb-m').setAttribute('role','status');const i=$('lb-name');if(i&&typed!=null&&typed!=i.value)i.value=typed;
  const a=box.querySelectorAll('.lb-a');if(a.length){a[0].setAttribute('aria-label','Day before');a[1].setAttribute('aria-label','Day after');a[1].disabled=!data||data.date>=day}}

// The two locked windows: Freeplay comes with the subscription, Traditional 3 to 50 is one payment.
const TRAD='$4.99',EXTRA='$1.99';
const says=(id,t)=>{const p=$(id)?.querySelector(':scope>p');if(p)p.textContent=t};
says('pro','One subscription opens Freeplay, with endless new puzzles on every board and level, Climb, where the boards get harder and you have three lives, Beat the Bomb, a race against a burning fuse, Rokko, which is played on hexagons, the daily leaderboards, every past daily puzzle, and Minesweeper, Wild Sums, Shaped Play and Color Dezoito.');
says('trad','The first 2 puzzles of every level are free, and there are 576 more waiting: puzzles 3 to 50 on every board and level, from Junior to XL. Pay once and they’re yours for good.');
// Deleting the account ends what was paid for, so its window says so first.
const lose=el('p',{id:'lb-lose',hidden:true,textContent:'It also ends your subscription at once, and anything you bought is gone for good.'});$('me-sure')?.querySelector('p')?.after(lose);
// What this player pays for sits under the profile icon, above signing out.
const plan=el('div',{id:'lb-plan',hidden:true});$('me-in')?.querySelector('.row')?.before(plan);
const on=t=>new Date(t).toLocaleDateString('en-US',{month:'long',day:'numeric'});
function plans(){plan.hidden=!any();if(plan.hidden)return plan.replaceChildren();const own=[mine.trad&&'Traditional puzzles 3 to 50',...Object.keys(GAMES).map(k=>mine[k]&&GAMES[k])].filter(Boolean);
  // Someone with a redeem code owns everything. A subscription that they had before keeps running until they cancel it.
  const paid=mine.paid??mine.active;if(mine.gift)return plan.replaceChildren(...[el('p',{textContent:'Everything in Dezoito is unlocked in your account, for good.'}),paid&&!mine.ends?el('p',{textContent:'You’re still paying for a subscription that you no longer need. You can cancel it here.'}):null,paid?btn('Manage subscription',leave('manage')):null,el('p',{className:'lb-m',textContent:note})].filter(Boolean));
  plan.replaceChildren(...[mine.active?el('p',{textContent:mine.ends?`Your subscription ends on ${on(mine.until)}.`:mine.status=='past_due'?'Your last payment didn’t go through. Update your card '+(HIDE?'on the Dezoito website.':'under Manage subscription.'):mine.status=='trialing'?`Your free trial runs until ${on(mine.until)}, then it’s $1.99 a month.`:`Your subscription renews on ${on(mine.until)} for $1.99.`}):null,
    own.length?el('p',{textContent:`You own ${own.length>1?own.slice(0,-1).join(', ')+' and ':''}${own.at(-1)}.`}):null,mine.active?HIDE?el('p',{textContent:'To change or cancel your subscription, open the Dezoito website and tap the profile icon there.'}):btn('Manage subscription',leave('manage')):null,el('p',{className:'lb-m',textContent:note})].filter(Boolean))}
// Redeem codes: one form under the profile icon, and the Redeem a code boxes take them too. A code belongs to a login, so a player who isn't
// signed in gets the login window first, and the code is used right after.
const CODE='dezoito-code',isCode=t=>/^DZ[A-Z0-9]{12}$/.test(t.toUpperCase().replace(/[^A-Z0-9]/g,'')),codeM=el('p',{className:'lb-m'}),codeI=el('input',{id:'lb-code',autocomplete:'off',spellcheck:false,maxLength:24});
codeI.autocapitalize='characters';codeM.setAttribute('role','status');
const codeF=el('form',{id:'lb-codes',hidden:true},el('label',{htmlFor:'lb-code',textContent:'Redeem a code'}),el('div',{},codeI,el('button',{textContent:'Redeem'})));
const madeM=el('p',{className:'lb-made'}),makeB=el('button',{id:'lb-make',type:'button',textContent:'Make a redeem code',hidden:true});madeM.setAttribute('role','status');plan.after(codeF,codeM,makeB,madeM);
async function redeem(code,m){m.textContent='Checking your code…';try{await join();for(let n=0;n<60&&!user&&signed();n++)await later(100);
    if(!user){try{sessionStorage.setItem(CODE,code)}catch{}m.textContent='Sign in, and your code will be used right after.';for(const d of document.querySelectorAll('dialog[open]'))if(d.id!='me-d')d.close();if(!$('me-d').open)$('me').click();return}
    try{sessionStorage.removeItem(CODE)}catch{}await sure(()=>api('redeem',{code}));mine=null;await look();m.textContent='';codeI.value='';for(const d of document.querySelectorAll('dialog[open]'))if(d.id!='me-d')d.close();if(!$('me-d').open)$('me').click();codeM.textContent='Your code worked. Everything is unlocked.'}
  catch(e){console.warn('code',e.message);m.textContent=({badcode:'That code didn’t match. Check it and try again.',usedcode:'Someone has already used that code.'})[e.message]||'That didn’t work. Check your connection, then try again.'}}
codeF.onsubmit=e=>{e.preventDefault();const t=codeI.value.trim();if(!t)codeM.textContent='Type your code first.';else if(!isCode(t))codeM.textContent='That code didn’t match. Check it and try again.';else redeem(t,codeM)};
addEventListener('submit',e=>{const w=/^(\w+)-f$/.exec(e.target.id||'')?.[1],i=w&&$(w+'-c');if(!i||!isCode(i.value))return;e.preventDefault();e.stopImmediatePropagation();redeem(i.value,$(w+'-m')).then(()=>{if(mine?.gift)i.value=''})},true);
makeB.onclick=async()=>{makeB.disabled=true;madeM.textContent='';try{const{code}=await api('makecode'),b=el('button',{type:'button',textContent:navigator.share?'Share':'Copy'}),text=`Here’s a code that unlocks everything in Dezoito: ${code}\nOpen ${location.origin}, sign in, tap the profile icon and enter it under Redeem a code.`;
    b.onclick=()=>navigator.share?navigator.share({text}).catch(()=>{}):navigator.clipboard.writeText(text).then(()=>{b.textContent='Copied'},()=>{});madeM.replaceChildren(el('b',{textContent:code}),el('span',{textContent:'It works once and isn’t shown again.'}),b)}
  catch(e){console.warn('code',e.message);madeM.textContent='That didn’t work. Please try again.'}makeB.disabled=false};
function codes(){codeF.hidden=!user||!!mine?.gift;makeB.hidden=!mine?.maker;if(!mine?.maker)madeM.replaceChildren();
  let c=null;try{c=sessionStorage.getItem(CODE)}catch{}if(c&&user){try{sessionStorage.removeItem(CODE)}catch{}redeem(c,codeM)}}
function shops(){plans();codes();lose.hidden=!any();const first=mine?mine.trial:true,extra=user?'':' You’ll sign in first.',set=(id,...k)=>{const e=$(id);if(e){e.replaceChildren(...HIDE?instead():k,el('p',{className:'lb-m',textContent:note}));e.hidden=false}};
  const sell=()=>[btn(first?'Start my free trial':'Subscribe for $1.99 a month',need('subscribe'),'lb-go'),fine(TERMS(first)+extra)];set('pro-buy',...sell());
  set('trad-buy',btn(`Unlock them all for ${TRAD}`,need('buy'),'lb-go'),fine('One-time purchase, not a subscription.'+extra));
  for(const[k,t]of Object.entries(GAMES))if(ONCE.includes(k))set(k+'-buy',btn(`Unlock ${t} for ${EXTRA}`,need('buy',k),'lb-go'),fine('One-time purchase, yours for good. The subscription opens it too, while you subscribe.'+extra));else set(k+'-buy',el('p',{textContent:`${t} comes with the subscription, together with the other games here and the daily leaderboards.`}),...sell())}

// The Arcade says its prices; in the app it only says that a game is locked.
if(HIDE){for(const e of document.querySelectorAll('.price,#un-every'))e.hidden=true;for(const e of document.querySelectorAll('.un .offer,#b-free .offer'))e.textContent='Locked';const plain=()=>{for(const e of document.querySelectorAll('.un[aria-label*="$"]'))e.setAttribute('aria-label',e.dataset.name+', locked')};
  new MutationObserver(plain).observe($('extras')?.parentNode||document.body,{subtree:true,attributes:true,attributeFilter:['aria-label']});plain()}

// Back from Stripe, to the section the player left. Stripe's message to the server can take a few seconds.
const asked=new URLSearchParams(location.search),back=asked.get('subscribed'),got=asked.get('bought');let from=null;try{from=JSON.parse(sessionStorage.getItem('dezoito-from'));sessionStorage.removeItem('dezoito-from')}catch{}
const wait=async f=>{await join();for(let n=0;n<8&&!f();n++){await later(1500);mine=null;await look()}return f()};
const thanks=(id,k,yes,soon)=>wait(()=>mine?.[k]).then(on=>{const d=$(id);if(!d)return;for(const e of d.querySelectorAll(':scope>:not(.top)'))e.style.display='none';d.append(el('p',{id:'lb-thanks',textContent:on?yes:soon}));if(!d.open)d.showModal()}).catch(e=>console.warn('leaderboard',e.message));
const land=tab=>{if(location.search)history.replaceState(null,'',location.pathname);const b=$(tab);if(b&&!b.hasAttribute('aria-current'))b.click();if(from?.at&&from.tab==tab&&location.hash!=from.at)location.hash=from.at};
if(back!=null&&from?.past){land('b-d');window.DZPAST.show(from.past);if(back=='1')thanks('pro','active','You’re in! Every past daily puzzle is open, and so are the leaderboards and every Arcade game.','Your subscription is on its way. Reload in a minute if it hasn’t opened.');else if(signed())join().then(flush).catch(()=>{})}
else if(back!=null){const x=from?.tab=='b-extras';land(x?'b-extras':'b-d');if(x){if(back=='1')thanks('pro','active','You’re in! The daily leaderboards and every Arcade game are open.','Your subscription is on its way. Reload in a minute if it hasn’t opened.')}
  else{open();if(back=='1')wait(()=>mine?.active).then(on=>{note=on?'You’re in. Welcome to the leaderboard!':'Your subscription is on its way. Reload in a minute if it hasn’t opened.';draw()}).catch(()=>{})}}
else if(got!=null){const game=Object.hasOwn(GAMES,got)?GAMES[got]:null;land(from?.tab||(game?'b-extras':'b-trad'));if(game)thanks(got,got,`Thank you! ${game} is unlocked, for good.`,`Thank you! ${game} is on its way. Reload in a minute if it hasn’t opened.`);
  else if(got=='1')thanks('trad','trad','Thank you! All 576 puzzles are unlocked, on every board and level, for good.','Thank you! Your puzzles are on their way. Reload in a minute if they haven’t opened.')}
else if(APP&&asked.has('state')){const q=get(ASK);put(ASK,null);history.replaceState(null,'',location.pathname);
  if(q&&q.state==asked.get('state')&&Date.now()-q.at<6e5){land(q.tab||'b-trad');if(q.hash&&location.hash!=q.hash)location.hash=q.hash;const box=q.what=='subscribe'?(q.tab=='b-d'?null:'pro'):q.item||'trad';if(!box)open();else $(box)?.showModal();
    if(asked.has('play'))join().then(async()=>{for(let n=0;n<60&&!user;n++)await later(100);if(user)await act(()=>checkout(q.what,q.item,asked.get('play')))()}).catch(()=>{});else{note=NOPLAY(asked.get('noplay'));draw()}}}
else if(from?.what=='manage'&&signed()){land(from.tab);$('me').click();join().then(flush).catch(()=>{})}
else if(signed())join().then(flush).catch(()=>{});
draw();window.DZ.daily()}
