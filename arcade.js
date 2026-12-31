// Arcade progress. The Arcade games are pages of their own and each keeps its games in localStorage. This script, on the main page
// and on every game page, keeps a second copy with times in dezoito-arcade: that copy goes to the player's account and feeds the stats.
//   {g:{'heart/1/<id>':entry}, log:{'<id>-<attempt>':row}, best:{climb:n}}
// entry, a game under way: {t:last played (ms), g:the game as its page saves it, f:started, a:attempt, c:checks, u:undos, m:times wrong}
// entry, one that ended:   {t, x:1, w:1 if it was won, a, s:seconds}
// row, as in S.log: ['heart/1', started, seconds, hints, checks, undos, wrong, attempt, won]
// Two devices can have different games on the same level. The last one played shows on both; the other waits and shows once that one ends.
// bonus/hook.py puts this in the game pages at publishing. A new game needs a line in GAMES.
window.ARC=(()=>{
const BOX='dezoito-arcade',WINS='dezoito-boss-badges',LOG=2000,ENDED=300,WAIT=3,ls=window.localStorage;
const read=k=>{try{return JSON.parse(ls.getItem(k))}catch{return null}},write=(k,v)=>{try{ls.setItem(k,JSON.stringify(v));return true}catch{return false}};
const L=n=>()=>n,by=o=>k=>o[k[0]],four=/^[1-4]$/,V='val sol given notes'.split(' ');
// The shaped boards grew on 2026-12-31. Games begun on the first, smaller ones can still be finished, so both sizes count.
const FIRST={heart:118,fish:78,cat:136,star:122,butterfly:112,dog:126,duck:110,rocket:100};
// [the page's key, cells on the board (or the sizes it can have), names a saved game can have, the lists that must be that long]
const GAMES=Object.fromEntries([
  ...Object.entries({heart:186,fish:132,cat:160,star:174,butterfly:172,dog:176,duck:160,rocket:146,turtle:126,whale:142,crown:146,mushroom:172,sailboat:158,rabbit:188,apple:182,color:56}).map(([k,n])=>[k,[`dezoito-${k}-v1`,L([n,FIRST[k]]),four,V]]),
  ['rokko',['dezoito-hex-v1',by({s:42,l:114}),/^[sl][1-4]$/,V]],['octagon',['dezoito-oct-v1',by({s:72,l:128}),/^[sl][1-4]$/,V]],
  ['mystery',['dezoito-mystery-v1',by({j:56,c:92,x:112}),/^[jcx][1-4]$/,V]],
  ['mines',['dezoito-mines-v1',by({j:56,c:92}),/^[jc][1-4]$/,['mine','K']]],['bomb',['dezoito-bomb-v1',by({j:56,c:92}),/^[jc][1-4]$/,['val','sol','given','at']]],['swap',['dezoito-swap-v1',by({j:56,c:92}),/^[jc][1-4]$/,['val','sol','start','lock']]],
  ['christmas',['dezoito-christmas-v1',k=>({tree:96,candle:58,'candy-cane':64,snowman:88,gingerbread:90,ornament:100,stocking:114,bell:114,wreath:118,reindeer:106,snowflake:136,gift:142})[k],/^[a-z-]+$/,V]],
  ['climb',['dezoito-climb-v1',()=>0,/^run$/,V]],['boss',['dezoito-boss-v1',L(188),/^\d{4}-\d\d-\d\d$/,V]]]);
const inGames=n=>n=='mines'||n=='swap'||n=='bomb';
const list=(n,S)=>!S||typeof S!='object'?[]:n=='climb'?S.run?[['run',S.run]]:[]:n=='boss'?S.week?[[S.week,S]]:[]:Object.entries((inGames(n)?S.games:S.slots)||{});
const good=(n,k,g)=>{const[,len,names,arrays]=GAMES[n],sizes=n=='climb'?[56,92,112]:[].concat(len(k));return names.test(k)&&sizes.some(N=>!!N&&arrays.every(f=>g?.[f]?.length==N))};
// A puzzle's own number, the same on every device, worked out from what it starts with.
function idOf(g){const s=JSON.stringify([g.given||g.start,g.mine||0,g.sol||0]);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
const won=g=>!!g.done,over=g=>won(g)||g.stage=='over';
const begun=(n,g)=>inGames(n)?!!g.moved:n=='climb'&&(g.n>1||g.lives<3)||!!(g.hints||g.checks)||g.val.some((x,i)=>x!=g.given[i])||g.notes.some(x=>x);
const sig=g=>JSON.stringify({...g,sec:0}),copy=g=>JSON.parse(JSON.stringify(g));
const amount=(n,g)=>n=='climb'?g.n*1000+(g.stage=='won'?999:g.val.filter(x=>x).length):g.sec||0;
const wrongFull=g=>!!g.given&&!!g.sol&&!g.start&&g.val.every(x=>x)&&g.val.some((x,i)=>x!=g.sol[i]);
const empty=()=>({g:{},log:{},best:{}}),box=()=>{const b=read(BOX);return b&&typeof b=='object'?{...empty(),...b}:empty()};
const slotOf=k=>k.slice(0,k.lastIndexOf('/')),key=(n,k,id)=>`${n}/${k}/${id}`;

function row(b,n,k,id,e,g){if(e.r)return;const r=id+'-'+(e.a||1),w=won(g)||n=='climb'&&g.stage=='won';if(b.log[r]?.[8]||!w&&!begun(n,g))return;
  b.log[r]=[n=='climb'?'climb/'+g.n:n+'/'+k,e.f,g.sec||0,g.hints||0,(e.c||0)+(g.checks||0),e.u||0,n=='mines'?g.hits||0:n=='bomb'?3-g.lives:e.m||0,e.a||1,w?1:0]}
// Writes a game down as it is now. t is when it was last played.
function put(b,n,k,id,g,t){const at=key(n,k,id);let e=b.g[at];
  if(e?.x){if(over(g))return;const again=!(g.sec>=(e.s||0))||!g.sec;e=e.w?{f:t,a:(e.a||1)+1,...!again&&{r:1}}:{f:e.f||t,a:e.a||1}}   // r: a win taken back with Undo, so it isn't counted twice
  else if(e&&(g.sec<(e.g.sec||0)||e.g.moved&&!g.moved))e={f:t,a:(e.a||1)+1};
  e=e||{f:t<1e12?Date.now()-(g.sec||0)*1000:t-(g.sec||0)*1000,a:1};
  const full=wrongFull(g);if(full&&!e.full)e.m=(e.m||0)+1;if(full)e.full=1;else delete e.full;
  if(n=='climb'){e.l=e.l||g.lives;e.m=Math.max(e.m||0,e.l-g.lives)}
  row(b,n,k,id,e,g);
  b.g[at]=over(g)?{t,x:1,...won(g)&&{w:1},a:e.a||1,s:g.sec||0,f:e.f}:{...e,t,g:copy(g)}}

// Joining two copies. The later one wins, but a win is never undone by an older attempt still open elsewhere.
const text=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function later(k,x,y){if(!x||!y)return x||y;const beats=(p,q)=>p.x&&p.w&&!q.x&&(p.a||1)>=(q.a||1);if(beats(x,y))return x;if(beats(y,x))return y;
  if(k.startsWith('boss/')&&!x.x&&!y.x){const o=(x.g.sec||0)!=(y.g.sec||0)?x.g.sec>y.g.sec?x:y:x.t>=y.t?x:y,h=Math.max(x.g.hints||0,y.g.hints||0),c=Math.max(x.g.checks||0,y.g.checks||0);return h==(o.g.hints||0)&&c==(o.g.checks||0)?o:{...o,g:{...o.g,hints:h,checks:c}}}
  if(x.t!=y.t)return x.t>y.t?x:y;const s=e=>e.x?1e9:e.g.sec||0;return s(x)!=s(y)?s(x)>s(y)?x:y:text(x)>=text(y)?x:y}
const better=(x,y)=>!x||!y?x||y:!x[8]!=!y[8]?x[8]?x:y:x[2]!=y[2]?x[2]>y[2]?x:y:text(x)>=text(y)?x:y;
function each(a={},b={},f){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=f(k,a[k],b[k]);return o}
// Keeps the copy small: per level the newest few games under way, the newest ended ones, this week's boss, the newest rows.
function tidy(b){const E=Object.entries(b.g).sort(([i,x],[j,y])=>y.t-x.t||(i<j?-1:1)),n={},boss=E.map(([k])=>k).filter(k=>k.startsWith('boss/')).sort().at(-1);let ended=0;
  b.g=Object.fromEntries(E.filter(([k,e])=>k.startsWith('boss/')?slotOf(k)==slotOf(boss):e.x?ended++<ENDED:(n[slotOf(k)]=(n[slotOf(k)]||0)+1)<=WAIT));
  const R=Object.entries(b.log);if(R.length>LOG)b.log=Object.fromEntries(R.sort(([i,x],[j,y])=>y[1]-x[1]||(i<j?-1:1)).slice(0,LOG));return b}
const merge=(a,b)=>!b?a:!a?b:tidy({...b,...a,g:each(a.g,b.g,later),log:each(a.log,b.log,(k,x,y)=>better(x,y)),best:each(a.best,b.best,(k,x=0,y=0)=>Math.max(x,y))});

// Wild Sums saved its games as '1' to '4' when it only had the Classic board; its page has the same step.
function stored(n){const S=read(GAMES[n][0]);if(n!='mystery'||!S?.slots||!four.test(S.cur))return S;const o={};for(const k in S.slots)o['c'+k]=S.slots[k];
  const a=o.c1;if(a?.val&&(a.done||begun(n,a)))a.kept=true;return{...S,cur:'c'+S.cur,slots:o}}
// Takes in what the pages saved without this script: everything from before it existed.
function absorb(b){for(const n in GAMES){const S=stored(n);if(n=='climb'&&S?.best>(b.best.climb||0))b.best.climb=S.best;
  for(const[k,g]of list(n,S)){if(!good(n,k,g)||!over(g)&&!begun(n,g))continue;const id=idOf(g),e=b.g[key(n,k,id)];
    if(!e)put(b,n,k,id,g,over(g)?Date.now():1+(g.sec||0));   // a small time: any game played since is newer
    else if(!e.x&&(over(g)||amount(n,g)>amount(n,e.g)))put(b,n,k,id,g,Date.now())}}
  return tidy(b)}
const save=b=>{if(ls.getItem(BOX)!=JSON.stringify(b))write(BOX,b)};
function get(){const b=absorb(box());save(b);return b}
// Puts the games that should show into the pages' own saves. Returns the names of the games that changed.
const fresh=n=>n=='climb'?{best:0,seen:true,run:null}:inGames(n)?{cur:'',flag:false,seen:true,games:{}}:{cur:'',slots:{},sel:-1,notes:false,last:{}};
function show(b,dry){const top={},changed=[];for(const[k,e]of Object.entries(b.g))if(!e.x){const s=slotOf(k);if(!top[s]||e.t>top[s].t||e.t==top[s].t&&k>top[s].k)top[s]={k,t:e.t,g:e.g}}
  for(const n in GAMES){let S=stored(n);const was=text(S),had=Object.fromEntries(list(n,S)),mine=Object.keys(top).filter(s=>s.startsWith(n+'/')).map(s=>[s.slice(n.length+1),top[s]]).filter(([k,e])=>good(n,k,e.g));
    if(n=='boss'){const[k,e]=mine[0]||[];if(e&&!(S?.week>k)&&!(S?.week==k&&S.done))S=e.g;else if(S?.week&&!S.done&&good(n,S.week,S)&&b.g[key(n,S.week,idOf(S))]?.x)S=null}
    else if(n=='climb'){const e=mine[0]?.[1],r=S?.run,x=r&&good(n,'run',r)&&b.g[key(n,'run',idOf(r))]?.x;S=S||(e||b.best.climb?fresh(n):S);if(S){if(e)S.run=e.g;else if(x&&r.stage!='over')S.run=null;S.best=Math.max(S.best||0,b.best.climb||0)}}
    else{const idle=!Object.entries(had).some(([k,g])=>good(n,k,g)&&(over(g)||begun(n,g)));if(!S&&mine.length)S=fresh(n);if(S){const G=inGames(n)?S.games=S.games||{}:S.slots=S.slots||{};
      for(const[k,e]of mine)if(!(had[k]&&good(n,k,had[k])&&text(had[k])==text(e.g))){G[k]=e.g;if(S.cur==k&&'sel'in S)S.sel=-1}
      // Ended on another device: that board makes room for a new one.
      for(const k in had)if(!top[n+'/'+k]&&good(n,k,had[k])&&!over(had[k])&&b.g[key(n,k,idOf(had[k]))]?.x)delete G[k];
      if(mine.length&&(idle||!G[S.cur]))S.cur=mine.sort((x,y)=>y[1].t-x[1].t)[0][0];if(!G[S.cur])S.cur=Object.keys(G)[0]||'';if(!S.cur)S=null}}
    if(text(S)!=was){changed.push(n);if(!dry)try{S?write(GAMES[n][0],S):ls.removeItem(GAMES[n][0])}catch{}}}
  return changed}
function set(b){save(b);return show(b)}
function clear(){try{for(const n in GAMES)ls.removeItem(GAMES[n][0]);ls.removeItem(BOX);ls.removeItem(WINS);ls.removeItem('dezoito-bomb-best')}catch{}}
// Boss Board's badges, in the form the account has them.
const badges=()=>Object.fromEntries(Object.entries(read(WINS)||{}).map(([k,v])=>['boss'+k,v]));

// On a game's own page: its save() calls saved(S) each time.
const me=document.currentScript?.dataset.game,held={},seen={};let played=false,open=false,dirty=false,tap={c:0,u:0},onsave=()=>{};
function saved(S){if(!me||!open)return;try{const b=box(),t=Date.now(),cur=me=='climb'?'run':me=='boss'?S?.week:S?.cur;let wins=false,news=false;
  for(const[k,g]of list(me,S)){if(!good(me,k,g))continue;const id=idOf(g),at=key(me,k,id),old=held[k]&&held[k]!=id&&b.g[key(me,k,held[k])],s=sig(g);let e=b.g[at];
    // Another puzzle took its place: the player left the old one behind.
    if(old&&!old.x){b.g[key(me,k,held[k])]={t,x:1,a:old.a||1,f:old.f,s:old.g.sec||0};news=true}held[k]=id;
    const taps=k==cur&&(tap.c||tap.u)&&e&&!e.x,back=e&&(e.x?!over(g):g.sec<(e.g.sec||0));
    if(s!=seen[at]||back||taps){if(taps){e.c=(e.c||0)+tap.c;e.u=(e.u||0)+tap.u}
      if(over(g)?!e?.x:e&&!e.x||begun(me,g)){wins=wins||over(g);put(b,me,k,id,g,t);news=true}}
    else if(e&&!e.x&&g.sec>(e.g.sec||0)){e.g.sec=g.sec;row(b,me,k,id,e,g);news=true}
    if(k==cur)tap={c:0,u:0};if(seen[at]!=null&&s!=seen[at])played=true;seen[at]=s}
  if(me=='climb'&&S.best>(b.best.climb||0)){b.best.climb=S.best;news=true}
  if(news){save(tidy(b));dirty=true;onsave(wins)}}catch(e){console.warn('arcade',e)}}
if(me&&GAMES[me]){
  // Before the page's own script reads its save, put the right games there.
  try{show(get());for(const[k,g]of list(me,stored(me)))if(good(me,k,g)){held[k]=idOf(g);seen[key(me,k,held[k])]=sig(g)}}catch(e){console.warn('arcade',e)}open=true;
  document.addEventListener('click',e=>{const x=e.target.closest?.('#undo,#check');if(!x||x.disabled)return;if(x.id=='undo')tap.u++;else if(me!='boss')tap.c++},true);
  // Signed in: this page saves to the account by itself, because players often leave from here.
  let on;try{on=ls.getItem('dezoito-account')}catch{}
  if(on)addEventListener('load',()=>setTimeout(()=>fetch('./account.js',{cache:'no-cache'}).catch(()=>{}).then(()=>import('./account.js')).catch(()=>{}),800))}
return{get,set,merge,show,saved,clear,badges,text,me,
  // For account.js on a game page. After a sync: a newer game from another device shows right away, if this one wasn't touched yet.
  synced(b){save(b);if(me&&!played){let last=0;try{last=+sessionStorage.getItem('dezoito-again')}catch{}if(show(b,true).includes(me)&&Date.now()-last>2e4){try{sessionStorage.setItem('dezoito-again',Date.now())}catch{}open=false;show(b);location.reload()}}},
  get dirty(){return dirty},set dirty(v){dirty=v},set onsave(f){onsave=f},
  log:()=>get().log}})();
