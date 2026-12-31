# Adds the Arcade page to a built page that already has Friends, and puts its games next to it.
# The tab's name is NAME below; the code calls it extras. It takes the place of Freestyle in the menu and holds five things, each with its own unlock, and Swap, which is free:
# Freeplay (Freestyle's new name; it comes with the monthly subscription), Climb, Beat the Bomb and Rokko (same subscription; Beat the Bomb has a free level), Minesweeper, Wild Sums and Color Dezoito (level 1 is
# free to try) and Shaped Play (15 boards on a page of their own).
# Usage: add.py index.html   (run it before payments/page/add.py)
# window.DZPAID({free,mines,mystery,color,shapes}) or the unlock code opens them. Locked parts say "Coming soon", with no price, until
# payments/ shows that item's -buy part (removes its hidden attribute); then they turn into the offer by themselves.
import sys,os,glob,shutil
p=sys.argv[1];d=os.path.dirname(os.path.abspath(__file__));s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
if 'id="extras"' in s: sys.exit(print('already has it'))
NAME='Arcade';WILD='Wild Sums';PRICE='$1.99';MONTH='$2.99'   # WILD was called Mystery first, and its code name still is
MEMBERS=['climb','bomb','rokko']   # games that come with the subscription: card x-<name>, buttons go-<name> and un-<name>, address #<name>

s=s.replace('Freestyle','Freeplay')   # the word players see; code names are in small letters
SHAPES=[('heart','Heart','Dezoito on a heart-shaped board'),('fish','Fish','Swimming left, with a wide tail'),('cat','Cat','Pointed ears and a pink nose'),
 ('star','Star','Five points and plenty of 9s'),('butterfly','Butterfly','Two wings that meet in the middle'),('dog','Dog','Floppy ears and a long snout'),('duck','Duck','A duck afloat, tail up'),('rocket','Rocket','Tall and narrow, with fins'),
 ('turtle','Turtle','The smallest board, for a quick game'),('whale','Whale','Tail up, ready to dive'),('crown','Crown','Three points and plenty of 9s'),('mushroom','Mushroom','A wide cap on a sturdy stem'),('sailboat','Sailboat','A sail, a mast and a hull'),('rabbit','Rabbit','The biggest board, with long ears'),('apple','Apple','Round, with a leaf on top')]
KEY=s[s.index('<svg class="key"'):];KEY=KEY[:KEY.index('</svg>')+6]
ICON='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
# Freeplay's button keeps its id and its lock, but moves from the menu into the page.
i=s.index('<button id="b-free">');FREE=s[i:s.index('</button>',i)+9];assert FREE.endswith('Freeplay</button>')
SHUFFLE=FREE[len('<button id="b-free">'):FREE.index('</svg>')+6]
sub(FREE,f'<button id="b-extras">{ICON}<path d="M3.500 3.500h7v7h-7zM13.500 13.500h7v7h-7zM3.500 13.500h7v7h-7zM17 3v8M13 7h8"/></svg>{NAME}</button>')
LOCKED=lambda f:f'<span class="un"><span class="wait">Coming soon</span><span class="offer">{f}</span></span>'
unlock=lambda id,what,f='':f'<button id="{id}" class="un" data-name="{what}" aria-haspopup="dialog">{KEY}{LOCKED(f"Unlock {f}{PRICE}")}</button>'
img=lambda k:f'<img src="bonus-{k}.svg" alt="">'
# One row each. A locked row is one big button (un-<name>) that opens its unlock window, with Try free or See games on top of it.
row=lambda k,pic,name,text,acts,lock=True:f'<li id="x-{k}"{' class="locked"' if lock else ''}><div class="pic">{pic}</div><h4>{name}</h4><p>{text}</p><div class="acts">{acts}</div></li>'
free=lambda k,name,text:row(k,img(k),name,text,f'<a id="go-{k}" href="bonus-{k}.html">Play free</a>',False)
ask=lambda k,name:f'<button id="un-{k}" class="un" data-name="{name}" aria-haspopup="dialog"></button>'
once=lambda k,name,text:row(k,img(k),name,text,ask(k,name)+f'<a id="go-{k}" class="go" href="bonus-{k}.html"><span class="un">Try free</span><span class="pl">Play</span></a>')
# Zach's choice, 2026-12-30: sorted by what a player pays, so each price is said once, beside its heading. Subscription first (Zach, the same day).
group=lambda name,rows,price='':f'<div class="g"><h3>{name}</h3>'+(f'<small class="price"><span class="wait">Coming soon</span><span class="offer">{price}</span></small>' if price else '')+'</div><ul>'+''.join(rows)+'</ul>'
extras='<section id="extras"><div><h2>'+NAME+'</h2><div id="ex-list">'+group('Subscription',[
 row('free',SHUFFLE,'Freeplay','Endless new puzzles',f'<button id="b-free">{KEY}<span class="pl">Play</span></button>'),
 *[once(k,n,t) if k=='bomb' else row(k,img(k),n,t,ask(k,n)+KEY+f'<a id="go-{k}" class="go pl" href="bonus-{k}.html">Play</a>') for k,n,t in [('climb','Climb','Only three lives'),('bomb','Beat the Bomb','Race a burning fuse'),('rokko','Rokko','Hexagons, 1 to 6')]],
 once('mystery',WILD,'Every diamond differs'),
 once('mines','Minesweeper','Find mines by logic'),
 once('color','Color Dezoito','Colors, not numbers')],f'{MONTH} a month')+f'<button id="un-every" aria-haspopup="dialog">{KEY}Unlock every game</button>'+group('Free',[
 free('christmas','Christmas','12 pictures to light up'),
 free('swap','Swap','Fix a scrambled board'),
 free('boss','Boss Board','A giant weekly puzzle')])+group('Buy once',[
 row('shapes',img('heart'),'Shaped Play','15 other boards',ask('shapes','Shaped Play')+'<button id="go-shapes" class="go"><span class="un">See games</span><span class="pl">Play</span></button>')],PRICE)+'</div></div></section>'
games=''.join(f'<li><a href="bonus-{k}.html"><img src="bonus-{k}.svg" alt="" loading="lazy"><b>{n}</b><span>{t}</span>{KEY}</a></li>' for k,n,t in SHAPES)
shaped=f'<section id="shaped" class="locked"><div><div class="hd"><button id="sh-x" aria-label="Back to {NAME}">{ICON}<path d="M15 5l-7 7 7 7"/></svg></button><h2>Shaped Play</h2></div><p>15 picture-shaped boards. Every one can be solved without guessing.</p>{unlock("un-all","Shaped Play","for ")}<ul id="sh-list">{games}</ul></div></section>'
sub('<nav id="tabs"',extras+shaped+'<nav id="tabs"')
# One lock window each, built like the ones for Freeplay and Traditional. payments/ fills and shows the -buy part.
window=lambda k,name,text:f'''<dialog id="{k}" class="unl" aria-labelledby="{k}-t"><div class="top"><h2 id="{k}-t">{name}</h2><button id="{k}-x" class="x">Done</button></div>
<p>{text} Your games count in your stats, and in your account if you’re signed in.</p><div id="{k}-buy" hidden></div><p class="soon">Coming soon. It isn’t on sale yet.</p>
<form id="{k}-f"><label for="{k}-c">Redeem a code</label><div><input id="{k}-c" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>Redeem</button></div><p id="{k}-m" role="status"></p></form></dialog>
'''
sub('<dialog id="fair"',window('mines','Minesweeper','Junior and Classic boards and all four levels, with as many new puzzles as you like. Junior level 1 is always free.')
 +window('mystery',WILD,'Junior, Classic and XL boards and all four levels, with as many new puzzles as you like. Junior level 1 is always free.')
 +window('color','Color Dezoito','All four levels, with as many new puzzles as you like. Level 1 is always free.')
 +window('shapes','Shaped Play','Heart, Fish, Cat, Star, Butterfly, Dog, Duck, Rocket, Turtle, Whale, Crown, Mushroom, Sailboat, Rabbit and Apple, each with four levels and as many new puzzles as you like.')+'<dialog id="fair"')
i=s.index('</style></head>') if '</style></head>' in s else s.index('</style>');s=s[:i]+open(d+'/bonus.css').read()+s[i:]
sub("pals:'#friends'}","pals:'#friends',extras:'#extras',shaped:'#shaped-play'}")
sub("$('b-pals').onclick=()=>page('pals');","$('b-pals').onclick=()=>page('pals');$('b-extras').onclick=$('sh-x').onclick=()=>page('extras');$('go-shapes').onclick=()=>page('shaped');")
# What is open: noted for the game pages, which are pages of their own.
sub("let paid={free:false,trad:false};","""let paid={free:false,trad:false,mines:false,mystery:false,color:false,shapes:false};const MEMBERS=[],owns=k=>!!(O.pro||paid[k]),opens=k=>canFree()||k=='rokko'&&owns('shapes'),noted={};   // Rokko was part of Shaped Play until 2026-12-30, so who bought that keeps it
function showExtras(){$('b-extras').toggleAttribute('aria-current',view()=='extras'||view()=='shaped'||!view()&&menu()=='free');for(const k of ['free',...MEMBERS])$('x-'+k).classList.toggle('locked',!opens(k));
  for(const k of ['free','mines','mystery','color','shapes']){const on=owns(k);if(on===noted[k])continue;noted[k]=on;if(k!='free')$('x-'+k).classList.toggle('locked',!on);try{on?localStorage.setItem(`dezoito-${k}-open`,'1'):localStorage.removeItem(`dezoito-${k}-open`)}catch{}
    if(k=='shapes'){$('shaped').classList.toggle('locked',!on);for(const a of $('sh-list').querySelectorAll('a'))a.setAttribute('aria-label',a.querySelector('b').textContent+(on?'':', locked'))}}}
""")
sub("$('b-pals').toggleAttribute('aria-current',view()=='pals');","$('b-pals').toggleAttribute('aria-current',view()=='pals');showExtras();")
sub("for(const w of ['pro','trad'])$(w+'-f')","""// Christmas shows in the Arcade from December 1 to January 6, on the player's own calendar.
{const d=new Date(),m=d.getMonth();$('x-christmas').hidden=!(m==11||m==0&&d.getDate()<7)}
// A locked Freeplay opens its window right here; an open one goes home to its puzzle.
$('extras').addEventListener('click',e=>{if(e.target.closest('#b-free')&&!canFree()&&!begun()){e.stopPropagation();forGame=false;freestyle(lastLevel())}},true);
// The members' games come with the subscription too, so they share Freeplay's window.
let forGame=false;const proName=$('pro').querySelector('h2'),askMember=k=>{proName.textContent=$('un-'+k).dataset.name;lock();forGame=true};$('pro').addEventListener('close',()=>{proName.textContent='Freeplay'});for(const k of MEMBERS)$('un-'+k).onclick=()=>askMember(k);$('un-every').onclick=()=>{proName.textContent='Subscription';lock();forGame=true};
// On sale once payments/ shows an item's offer: Coming soon turns into the price.
for(const[k,b]of[['free','pro-buy'],...MEMBERS.map(k=>[k,'pro-buy']),['mines','mines-buy'],['mystery','mystery-buy'],['color','color-buy'],['shapes','shapes-buy']]){const e=$(b),f=()=>{const on=!e.hidden;for(const x of [$('x-'+k),k=='shapes'&&$('shaped')])if(x)x.classList.toggle('sale',on);
  for(const x of document.querySelectorAll(k=='shapes'?'#un-shapes,#un-all':'#un-'+k))x.setAttribute('aria-label',on?`Unlock ${x.dataset.name} for ${k=='shapes'?'PRICE':'MONTH a month'}`:x.dataset.name+', coming soon')};new MutationObserver(f).observe(e,{attributes:true});f()}
const lockExtra=k=>{$(k+'-m').textContent='';$(k).showModal()};$('un-mines').onclick=()=>lockExtra('mines');$('un-mystery').onclick=()=>lockExtra('mystery');$('un-color').onclick=()=>lockExtra('color');$('un-shapes').onclick=$('un-all').onclick=()=>lockExtra('shapes');
$('sh-list').onclick=e=>{if(e.target.closest('a')&&!owns('shapes')){e.preventDefault();lockExtra('shapes')}};
// The free levels send players here for the rest.
{const k={'#minesweeper':'mines','#mystery':'mystery','#color':'color'}[location.hash]||MEMBERS.find(k=>'#'+k==location.hash);if(k)setTimeout(()=>{history.replaceState(null,'','#extras');page('extras',true);if(MEMBERS.includes(k))opens(k)||askMember(k);else if(!owns(k))lockExtra(k)})}
for(const w of ['pro','trad','mines','mystery','color','shapes'])$(w+'-f')""")
sub("if(w=='trad')go(wanted);else if(menu()","if(['mines','mystery','color','shapes'].includes(w))return draw();if(w=='pro'&&view()=='extras'){if(forGame)return draw();page('')}if(w=='trad')go(wanted);else if(menu()")
sub("'PRICE':'MONTH a month'",f"'{PRICE}':'{MONTH} a month'")
sub('MEMBERS=[]','MEMBERS='+repr(MEMBERS))
# Boss Board's badges travel with the player's account: they sit in S.at as boss<week>, which every sync joins and keeps.
# Its page only knows this device's list, so the two are brought together here. Signing out clears the device.
sub("if(hot?.ready)hot.ready(start);else start(hot?.data);","""if(hot?.ready)hot.ready(start);else start(hot?.data);
if(window.DZ){const W='dezoito-boss-badges',join=()=>{try{const had=localStorage.getItem(W),w=JSON.parse(had)||{},at=S.at=S.at||{};let more=false;for(const k in w)if(!at['boss'+k]){at['boss'+k]=w[k];more=true}
  for(const k in at)if(k.startsWith('boss'))w[k.slice(4)]=at[k];const now=JSON.stringify(w);if(now!=(had||'{}'))localStorage.setItem(W,now);if(more)save()}catch{}},{put,clear}=window.DZ;
  window.DZ.put=(...a)=>{put(...a);join()};window.DZ.clear=()=>{window.ARC?.clear();clear()};addEventListener('pageshow',join);join()}""")
# The Arcade in Your stats. arcade.js, in the top folder, keeps the games' record; hook.py lets the game pages use it.
sub("""const games=()=>{const L=Object.values(S.log||{}).sort(""","""const arcRow=r=>r[0].includes('/'),games=()=>{const L=[...Object.values(S.log||{}),...Object.values(window.ARC?.log()||{})].sort(""")
sub("""['Longest streak',many(top,'day')]""","""['Arcade games won',won.filter(arcRow).length],['Longest streak',many(top,'day')]""")
sub("""const k=r[0],d=k[0]=='d',help=[[3,'hint'],[4,'check'],[5,'undo']]""","""const k=r[0],arc=arcRow(r),d=!arc&&k[0]=='d',mines=k.startsWith('mines/'),climb=k.startsWith('climb/'),help=(mines?[[6,'mine'],[3,'hint']]:k.startsWith('bomb/')?[[6,'explosion']]:climb?[[5,'undo']]:[[3,'hint'],[4,'check'],[5,'undo']])""")
sub("""const name=d?'Daily, '""","""const name=arc?arcName(k):d?'Daily, '""")
sub("""${r[8]?mmss(r[2]):'Not finished'}</b>""","""${r[8]?climb?'Cleared':mmss(r[2]):'Not finished'}</b>""")
sub(""":', won':`, ${mmss(r[2])} played`}""",""":', won':climb?'':`, ${mmss(r[2])} played`}""")
sub("""function more(L=games()){""","""// An Arcade game's row starts with its name and level, like 'heart/2' or 'mystery/c3' (arcade.js writes them).
const ARCADE={mines:'Minesweeper',mystery:'WILD',color:'Color Dezoito',swap:'Swap',boss:'Boss Board',climb:'Climb',bomb:'Beat the Bomb',christmas:'Christmas'};
function arcName(k){const[g,l]=k.split('/'),n=ARCADE[g]||g[0].toUpperCase()+g.slice(1);if(g=='climb')return`${n}, board ${l}`;if(g=='christmas')return`${n}, ${l.replace('-',' ')}`;if(g=='boss')return`${n}, week of ${day(l).toLocaleDateString('en-US',{month:'short',day:'numeric'})}`;
  const b={s:'Small',l:'Large',j:'Junior',c:'Classic',x:'XL'}[l[0]];return`${n}, ${b?b+' Level':'Level'} ${l.at(-1)}`}
function more(L=games()){""".replace('WILD',WILD))
i=s.index('<dialog id="shapes"');i=s.index('<script>',i);s=s[:i]+'<script src="arcade.js"></script>'+s[i:]
open(p,'w').write(s)
o=os.path.dirname(os.path.abspath(p))
for f in glob.glob(d+'/pages/*'):shutil.copy(f,o)
