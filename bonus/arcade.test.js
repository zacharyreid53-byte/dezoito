// Arcade progress in the account and in the stats, on two phones. Every game: begin, move to the other phone, win there, count in both stats.
// Needs the Firebase emulators (login/firebase.json, friends/firestore.rules) and dist/ served with a test build of account.js.
// node arcade.test.js http://127.0.0.1:8123/ [folder for pictures]
const {chromium,devices}=require('playwright'),U=process.argv[2]||'http://127.0.0.1:8123/',out=process.argv[3];let bad=0;
const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x===undefined?'':JSON.stringify(x))};
const KEYS={heart:'heart',fish:'fish',cat:'cat',star:'star',butterfly:'butterfly',dog:'dog',duck:'duck',rocket:'rocket',turtle:'turtle',whale:'whale',crown:'crown',mushroom:'mushroom',sailboat:'sailboat',rabbit:'rabbit',apple:'apple',color:'color',rokko:'hex',octagon:'oct',mystery:'mystery',mines:'mines',swap:'swap',climb:'climb',boss:'boss',bomb:'bomb'};
(async()=>{const b=await chromium.launch(),err=[];
const phone=async(clock=0)=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>err.push(p.url()+' '+e.message));p.on('console',m=>{if(/^arcade|sync/.test(m.text()))err.push(m.text())});
  await p.goto(U+'privacy.html');await p.evaluate(()=>{for(const k of['shapes','mines','mystery','color','free'])localStorage.setItem(`dezoito-${k}-open`,'1');localStorage.setItem('dezoito-boss-seen','1');localStorage.setItem('dezoito-settings','{"pro":true}')});return p};
const home=async p=>{await p.goto(U);await p.waitForFunction(()=>window.DZ)},synced=p=>p.waitForFunction(()=>window.TEST&&/Saved to|deleted/.test(document.getElementById('me-s')?.textContent||''));
const login=async(p,who)=>{await home(p);await p.evaluate(()=>document.getElementById('me').click());await p.waitForFunction(()=>window.TEST);await p.evaluate(async who=>{await TEST.act(async()=>{const u=await TEST.mk({email:who+'@example.com'});await TEST.enter(u)})},who);await synced(p);await p.evaluate(()=>document.getElementById('me-d').close())};
const open=async(p,g)=>{await p.goto(U+`bonus-${g}.html`);await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('#how[open]')?.close?.())};
const S=(p,g)=>p.evaluate(k=>JSON.parse(localStorage[`dezoito-${k}-v1`]||'null'),KEYS[g]),box=p=>p.evaluate(()=>JSON.parse(localStorage['dezoito-arcade']||'null'));
const cur=(g,s)=>!s?null:g=='climb'?s.run:g=='boss'?s:(s.games||s.slots)[s.cur];
// One move, or with all set the whole game.
const play=(p,g,all)=>p.evaluate(async([g,k,all])=>{const $=i=>document.getElementById(i),read=()=>{const s=JSON.parse(localStorage[k]);return g=='climb'?s.run:g=='boss'?s:(s.games||s.slots)[s.cur]},hit=(i,t='click')=>document.querySelector(`.cell[data-i="${i}"]`).dispatchEvent(new MouseEvent(t,{bubbles:true}));
  if(g=='climb'&&document.body.classList.contains('veil'))$('msg').querySelector('button').click();if(!localStorage[k]){$('notes').click();$('notes').click()}let s=read();   // a page saves with the first change
  if(g=='mines'){for(let i=0;i<s.mine.length;i++)if(!s.mine[i]&&read().K[i]==0){hit(i);if(!all)return}return}
  if(g=='bomb'){const nap=()=>new Promise(r=>setTimeout(r,60));while($('c-go').offsetParent)$('c-go').click();for(;;){s=read();if(s.done)return;if(s.bomb<0){await nap();continue}document.querySelector(`#nums [data-n="${s.sol[s.bomb]}"]`).click();if(!all){$('pause').click();return}}}
  if(g=='swap'){for(let n=0;n<200&&!(s=read()).done;n++){$('hint').click();$('msg').querySelector('button').click();if(!all)return}return}
  const pads=g=='climb'?[...$('pad').children]:null;let n=0;for(let i=0;i<s.val.length;i++)if(!s.val[i]){hit(i);pads?pads[s.sol[i]-1].click():$('d'+s.sol[i]).click();if(!all&&++n>1)return}
  if(g=='climb')$('msg').querySelector('button').click()},[g,`dezoito-${KEYS[g]}-v1`,all]);
const send=p=>p.evaluate(()=>TEST.sync()),wait=p=>p.waitForFunction(()=>window.TEST&&window.ARC),row=(b,g)=>Object.values(b.log).filter(r=>r[0].startsWith(g+'/'));
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const x=Date.now().toString(36);

// Games begun before this existed: a phone with saves and no record, signed in, then a second phone.
let A=await phone();await A.route('**/arcade.js',r=>r.fulfill({contentType:'text/javascript',body:''}));for(const g of ['heart','mines','climb','boss','swap','mystery']){await open(A,g);await play(A,g)}const was={};for(const g of ['heart','mines','climb','boss','swap','mystery'])was[g]=cur(g,await S(A,g));
await A.unroute('**/arcade.js');await login(A,'old'+x);for(const g in was){const n=cur(g,await S(A,g));ok('begun before: '+g+' unchanged here',canon(n)==canon(was[g]))}
let B=await phone();await open(B,'heart');await play(B,'heart');const other=cur('heart',await S(B,'heart'));await login(B,'old'+x);
for(const g in was)if(g!='heart')ok('begun before: '+g+' on the second phone',canon(cur(g,await S(B,g)))==canon(was[g]));
const vals=o=>JSON.stringify(o?.given),bx=await box(B),both=Object.values(bx.g).filter(e=>e.g?.given&&[vals(other),vals(was.heart)].includes(vals(e.g)));ok('two different Heart games: both kept',both.length==2,Object.keys(bx.g));
ok('the one just played shows',vals(cur('heart',await S(B,'heart')))==vals(other));
await open(B,'heart');await play(B,'heart',true);await wait(B);await send(B);await home(B);await synced(B);ok('when it ends, the other one shows',JSON.stringify(cur('heart',await S(B,'heart')).val)==JSON.stringify(was.heart.val));
await A.context().close();await B.context().close();

// Every game, there and back
A=await phone();B=await phone();await login(A,'all'+x);await login(B,'all'+x);const games=Object.keys(KEYS);
for(const g of games){await open(A,g);await play(A,g)}await home(A);await synced(A);await send(A);await home(B);await synced(B);
for(const g of games){const a=cur(g,await S(A,g)),q=cur(g,await S(B,g));ok(g+': begun on one phone, there on the other',!!a&&canon({...a,sec:0})==canon({...q,sec:0}),[a,q])}
for(const g of games){await open(B,g);const q=cur(g,await S(B,g));const n=await play(B,g,true).then(()=>S(B,g)),d=cur(g,n);ok(g+': won',d.done||d.stage=='won',d);ok(g+': same puzzle as begun',JSON.stringify(q.given||q.start)==JSON.stringify(d.given||d.start))}
await wait(B);await send(B);await home(A);await synced(A);const la=await box(A);
for(const g of games){const r=row(la,g);ok(g+': one row, won, on the first phone too',r.length==1&&r[0][8]==1&&r[0][7]==1&&r[0][6]==0,r);const a=cur(g,await S(A,g));ok(g+': no longer under way there',!a||a.done||a.stage=='won'||!!g.match(/climb/),a)}
ok('Climb goes on from the same place',(await S(A,'climb')).run.stage=='won'&&(await S(A,'climb')).best==1);ok('boss badge there',Object.keys(await A.evaluate(()=>JSON.parse(localStorage['dezoito-boss-badges']))).length==1);
await A.evaluate(()=>DZSTATS());const top=await A.innerText('#st-top');ok('stats count them',/^17\s*Games won/.test(top),top);ok('a line for the Arcade',/Arcade games won\s*17/.test(await A.innerText('#st-all')));const hist=await A.innerText('#st-log');
for(const n of ['Heart, Level 1','Rokko, Small Level 1','Wild Sums, Junior Level 1','Minesweeper, Junior Level 1','Climb, board 1','Boss Board, week of','Color Dezoito, Level 1','Swap, Junior Level 1','Beat the Bomb, Junior Level 1'])ok('history: '+n,hist.includes(n),hist);
ok('nothing odd in the stats',!/undefined|NaN|Invalid/.test(top+hist)&&!(await A.evaluate(()=>{const d=document.getElementById('stats');return d.scrollWidth>d.clientWidth+1})));if(out){await A.screenshot({path:out+'/stats.png'});await A.evaluate(()=>{const d=document.getElementById('stats');d.scrollTop=d.scrollHeight});await A.screenshot({path:out+'/history.png'})}
// All pages still open with what came from the other phone
for(const g of games){await open(A,g);ok(g+': page opens after it',await A.locator('.cell').count()>40)}

// Saved from the game page itself, without going home, and a newer game shows on a page opened directly
await open(A,'cat');await wait(A);await A.evaluate(()=>TEST.sync());await A.evaluate(()=>document.getElementById('new').click());await play(A,'cat');await A.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await A.waitForTimeout(900);
const cat=cur('cat',await S(A,'cat'));await open(B,'cat');await B.waitForTimeout(3500);ok('played on one phone, shows on the other by itself',JSON.stringify(cur('cat',await S(B,'cat')).val)==JSON.stringify(cat.val));ok('and on its screen',await B.locator('.cell:not(.given) text:not(.n)').count()==2);
// New leaves the old puzzle behind everywhere; Go back brings it back
await B.evaluate(()=>document.getElementById('new').click());await B.evaluate(()=>[...document.querySelectorAll('#msg button')].at(-1).click());await B.waitForTimeout(100);ok('Go back to the last one still works',JSON.stringify(cur('cat',await S(B,'cat')).val)==JSON.stringify(cat.val)&&Object.values((await box(B)).g).some(e=>e.g&&JSON.stringify(e.g.val)==JSON.stringify(cat.val)));
await B.evaluate(()=>document.getElementById('new').click());await B.evaluate(()=>TEST.sync());await home(A);await synced(A);ok('a puzzle left behind goes from the first phone',vals(cur('cat',await S(A,'cat')))!=vals(cat));
// Mistakes, hints, restart
await open(B,'fish');await B.evaluate(()=>document.getElementById('new').click());await B.evaluate(()=>{const $=i=>document.getElementById(i),g=()=>{const s=JSON.parse(localStorage['dezoito-fish-v1']);return s.slots[s.cur]};$('hint').click();$('msg').querySelector('button').click();$('undo').click();$('check').click();const s=g(),e=s.val.map((v,i)=>v?-1:i).filter(i=>i>=0),put=(i,n)=>{document.querySelector(`.cell[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));$('d'+n).click()};
  for(const i of e.slice(1))put(i,s.sol[i]);put(e[0],s.sol[e[0]]%8+1);put(e[0],s.sol[e[0]])});
const fr=row(await box(B),'fish').sort((a,c)=>c[1]-a[1])[0];ok('hint, check, undo and a wrong full board are counted',fr[8]==1&&fr[3]==1&&fr[4]==1&&fr[5]==1&&fr[6]==1,fr);
// The main game is untouched by a game page's sync
await home(A);await A.evaluate(()=>{DZ.get().S.solved={...DZ.get().S.solved,'1#1':77};DZ.put(DZ.get().S,false)});await send(A);await open(B,'dog');await wait(B);await B.evaluate(()=>document.getElementById('new').click());await play(B,'dog');await B.evaluate(()=>TEST.sync());await home(B);await synced(B);ok('Traditional progress stays',await B.evaluate(()=>DZ.get().S.solved['1#1'])==77);
// Leaving the account clears this phone, and signing in brings it back
const before=Object.keys((await box(B)).log).length;await B.evaluate(()=>document.getElementById('me-bye').click());await B.waitForFunction(()=>!localStorage['dezoito-account']);await B.waitForTimeout(200);ok('signed out: the phone is clear',!(await S(B,'dog'))&&!(await box(B)));
await login(B,'all'+x);ok('signed in: all back',Object.keys((await box(B)).log).length==before&&!!(await S(B,'dog')),[before,Object.keys((await box(B)).log).length,Object.keys((await box(B)).g)]);
// Without a login it all still counts
const N=await phone();await open(N,'star');await play(N,'star',true);await home(N);await N.evaluate(()=>DZSTATS());ok('no login: counts too',/^1\s*Games won\s*1\s*First/.test(await N.innerText('#st-top')));ok('no login: account code not loaded',!(await N.evaluate(()=>!!window.TEST)));
ok('no errors',!err.length,err);console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('STOPPED',e);process.exit(1)});
