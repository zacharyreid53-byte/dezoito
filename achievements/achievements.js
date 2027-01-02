// Achievements. Everything is worked out from what the game already keeps (S.log, S.solved, S.daily, the Arcade's record and the Boss
// Board's badges), so past games count too. One that is earned stays earned: S.at keeps 'won-<id>': when (ms), and S.at goes to the account.
// Never change an id or a goal that players may have met; new ones can be added anywhere. add.py puts this inside the game's own script.
{const ring=(c,art,on)=>{const p=(r,n)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n,q=i%2?r:r*.9;return(70+Math.sin(a)*q).toFixed(1)+' '+(70-Math.cos(a)*q).toFixed(1)}).join('L');
  // The same gold ring as the Boss Board's badges (badge() in bonus/boss/ui.js)
  return`<svg viewBox="0 0 140 140" aria-hidden="true"${on?'':' class="off"'}><path d="M${p(66,12)}Z" fill="${on?'#ffc62e':'#b9c4d8'}" stroke="#13213f" stroke-width="4" stroke-linejoin="round"/><circle cx="70" cy="70" r="49" fill="${on?c:'#b9c4d8'}" stroke="#13213f" stroke-width="4"/><circle cx="70" cy="70" r="49" fill="#ffffffa6"/>${art}</svg>`},
 K='stroke="#13213f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"',N=K+' fill="none"',
 text=(n,y=72,z=n.length>2?38:50)=>`<text x="70" y="${y}" style="font-size:${z}px">${n}</text>`,
 flame=n=>`<path d="M72 26C76 42 104 54 104 82A34 32 0 0 1 36 82C36 68 46 62 50 50C56 54 58 58 59 63C68 54 72 42 72 26Z" fill="#ffd83d" ${K}/>`+text(n,86,n.length>2?28:34),
 star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-20L6-6 21-5 10 5 13 20 0 12-13 20-10 5-21-5-6-6Z" fill="#ffd83d" ${K}/>`,
 face='<path d="M48 54L40 34 60 46M92 54L100 34 80 46" fill="#fff" '+K+'/><path d="M56 42H84L102 58V80L84 98H56L38 80V58Z" fill="#b9c4d8" '+K+'/><path d="M50 60l11 11m0-11l-11 11M79 60l11 11m0-11l-11 11" '+N+'/><path d="M58 85q6-7 12 0t12 0" '+N+'/>',
 no=`<path d="M40 100L100 40" stroke="#e0245e" stroke-width="8" stroke-linecap="round"/>`;
// What the goals count
const keyOf=r=>r[0],main=r=>!r[0].includes('/'),levelOf=k=>/^d\d/.test(k)?dailyLevel(k.slice(1)):lv(k),sizeOf=k=>/^[dp]\d/.test(k)?'c':bd(k);
function facts(){const won=games().filter(r=>r[8]),at=S.at||{},days=Object.keys(S.daily||{}).sort(),solvedKeys=Object.keys(S.solved||{}),mine=won.filter(main),keys=[...mine.map(keyOf),...solvedKeys];
  let run=0,top=0,was='';for(const d of days){run=was&&ymd(day(was,1))==d?run+1:1;top=Math.max(top,run);was=d}
  const boss=Object.keys(at).filter(k=>/^boss\d/.test(k)),sets={};for(const k of solvedKeys){const l=lkey(k);sets[l]=(sets[l]||0)+1}
  const fast=Math.min(...days.filter(d=>S.comp?.[d]!==false).map(d=>S.daily[d]));
  return{wins:Math.max(won.length,solvedKeys.length+days.length),daily:days.length,streak:Math.max(top,streak(),window.DZSTREAK?.().top||0),
    four:keys.some(k=>levelOf(k)==4),alone:mine.some(r=>levelOf(r[0])==4&&!r[3]&&!r[4]),straight:mine.some(r=>levelOf(r[0])>2&&!r[5]),first:won.filter(firstWin).length,
    sizes:new Set(keys.map(sizeOf)).size,set:Math.max(0,...Object.values(sets)),under:m=>fast<m*60,
    boss:boss.length,star:boss.some(k=>String(at[k]).endsWith(':1')),arcade:new Set(won.filter(r=>!main(r)).map(r=>{const g=r[0].split('/')[0];return ARCADE[g]?g:'shapes'})).size}}
// [id, name, what to do, how far along (a number, or true once done), goal, picture]
const wins=(n,name)=>['wins'+n,name,n==1?'Win your first game':`Win ${n} games`,f=>f.wins,n,text(''+n)],row=(n,name)=>['streak'+n,name,`Reach a ${n}-day daily streak`,f=>f.streak,n,flame(''+n)];
const GROUPS=[['Games won','#5b9bff',[wins(1,'First win'),wins(10,'Warmed up'),wins(50,'Regular'),wins(100,'Century'),wins(250,'Devoted'),wins(500,'Legend')]],
 ['Daily puzzle','#ff7a59',[['daily1','Good morning','Solve a daily puzzle',f=>f.daily,1,`<circle cx="70" cy="74" r="17" fill="#ffd83d" ${K}/><path d="M70 36v9M43 47l6 7M97 47l-6 7M32 74h9M99 74h9M38 98h64" ${N}/>`],
  row(3,'On a roll'),row(7,'Full week'),row(30,'Full month'),row(100,'Hundred days'),row(365,'Full year'),
  ['fast10','Quick thinking','Solve a daily puzzle in under 10 minutes',f=>f.under(10),1,`<circle cx="70" cy="74" r="29" fill="#fff" ${K}/><path d="M70 74V57M70 74l11 7M62 35h16M70 35v10" ${N}/>`],
  ['fast5','Lightning','Solve a daily puzzle in under 5 minutes',f=>f.under(5),1,`<path d="M78 30L42 78H66L60 110 98 60H74Z" fill="#ffd83d" ${K}/>`]]],
 ['Skill','#35c4c6',[['four','Top level','Win a level 4 puzzle',f=>f.four,1,`<path d="M70 30L110 70 70 110 30 70Z" fill="#fff" ${K}/>`+text('4',73,44)],
  ['alone','On your own','Win a level 4 puzzle without Hint or Check',f=>f.alone,1,`<path d="M58 88C58 78 47 74 47 58A23 23 0 0 1 93 58C93 74 82 78 82 88Z" fill="#ffd83d" ${K}/><path d="M60 101H80" ${N}/>`+no],
  ['straight','Never look back','Win a level 3 or 4 puzzle without Undo',f=>f.straight,1,`<path d="M54 42L38 58 54 74M40 58H82A18 18 0 0 1 82 94H60" ${N}/>`+no],
  ['first25','Right first time','Win 25 games on the first attempt',f=>f.first,25,`<circle cx="70" cy="70" r="33" fill="#fff" ${K}/><circle cx="70" cy="70" r="18" fill="#ff7a59" ${K}/><circle cx="70" cy="70" r="4" fill="#13213f"/>`],
  ['sizes','Every size','Win on a Junior, a Classic and an XL board',f=>f.sizes,3,`<path d="M36 36H104V104H36Z" fill="#fff" ${K}/><path d="M36 58H82V104M36 80H60V104" ${N}/>`],
  ['set50','Full set','Solve all 50 puzzles of one Traditional level',f=>f.set,50,`<path d="M38 38H102V102H38Z" fill="#fff" ${K}/><path d="M52 71L65 84 90 56" ${N}/>`]]],
 ['Arcade','#b46bff',[['boss1','Boss beaten','Beat a boss on the Boss Board',f=>f.boss,1,face],['boss5','Boss hunter','Beat 5 bosses',f=>f.boss,5,`<g transform="translate(0 6)">${face}</g><path d="M46 46L42 20 58 32 70 16 82 32 98 20 94 46Z" fill="#ffd83d" ${K}/>`],
  ['star','Gold star','Beat a boss without Hint or Check',f=>f.star,1,star(70,72,1.75)],
  ['arcade4','Try everything','Win 4 different Arcade games',f=>f.arcade,4,`<path d="M42 42h20v20H42z" fill="#ff7a59" ${K}/><circle cx="88" cy="52" r="11" fill="#ffd83d" ${K}/><path d="M52 76L64 98H40Z" fill="#4fe0df" ${K}/><path d="M88 75L100 87 88 99 76 87Z" fill="#fff" ${K}/>`]]]];
const ALL=GROUPS.flatMap(([,c,l])=>l.map(a=>({id:a[0],name:a[1],what:a[2],far:a[3],goal:a[4],art:on=>ring(c,a[5],on)}))),when=a=>S.at?.['won-'+a.id];
// A look at what is newly earned. Never in the middle of a game or over an open window: then it looks again later.
let timer=0;const soon=(ms=900)=>{clearTimeout(timer);timer=setTimeout(look,ms)};
function look(){if(document.hidden)return;if(live&&!G().done)return;if(dialog()||counting)return soon(2500);
  try{const f=facts(),fresh=ALL.filter(a=>!when(a)&&+a.far(f)>=a.goal);if(!fresh.length)return;S.at=S.at||{};for(const a of fresh)S.at['won-'+a.id]=Date.now();save();cheer(fresh)}catch(e){console.warn('achievements',e)}}
let hide=0;function cheer(l){const t=$('ach-new'),n=l.length,top=l.at(-1);$('ach-in').innerHTML=top.art(true)+`<span><small>${n>1?n+' achievements earned':'Achievement earned'}</small><b>${n>1?top.name+' and '+(n-1)+' more':top.name}</b></span>`;
  t.hidden=false;t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(hide);hide=setTimeout(()=>{t.hidden=true},6000)}
function shelf(){const f=facts(),got=ALL.filter(when);$('ach-n').textContent=`${got.length} of ${ALL.length} earned`;
  $('ach-l').innerHTML=GROUPS.map(([name,,l])=>`<h3>${name}</h3><ul>`+l.map(([id])=>{const a=ALL.find(x=>x.id==id),t=when(a),n=Math.min(+a.far(f)||0,a.goal);
    return`<li${t?' class="got"':''}>${a.art(t)}<div><b>${a.name}</b><span>${a.what}</span>${t?`<small>Earned ${new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</small>`:a.goal>1?`<i aria-hidden="true"><u style="width:${n/a.goal*100}%"></u></i><small>${n} of ${a.goal}</small>`:'<small>Not earned yet</small>'}</div></li>`}).join('')+'</ul>').join('')}
const open=()=>{$('ach-new').hidden=true;shelf();$('ach').showModal();$('ach').scrollTop=0};
// The way in: a button in Your stats, with the newest badges
const peek=()=>{const got=ALL.filter(when).reverse().sort((a,b)=>when(b)-when(a)),l=got.slice(0,3);$('b-ach').innerHTML=`<span><b>Achievements</b><small>${got.length} of ${ALL.length} earned</small></span><span class="pics">${(l.length?l:ALL.slice(0,3)).map(a=>a.art(!!when(a))).join('')}</span>`};
new MutationObserver(()=>{if($('stats').open)peek()}).observe($('stats'),{attributeFilter:['open']});
$('b-ach').onclick=$('ach-in').onclick=open;
new MutationObserver(()=>{if($('board').classList.contains('won'))soon()}).observe($('board'),{attributeFilter:['class']});
addEventListener('pageshow',()=>soon());document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon()});
if(window.DZ){const{put}=window.DZ;window.DZ.put=(...a)=>{put(...a);soon()}}
soon()}
