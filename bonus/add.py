# Adds the Extras page (Freestyle and the bonus games, in place of the Freestyle button in the menu) to a built page that already has Friends, and puts the games next to it.
# Usage: add.py index.html   (run it before payments/page/add.py)
# The games are locked until window.DZPAID({bonus:true}) or the unlock code. Until buying works, keep this off the real site.
import sys,os,glob,shutil
p=sys.argv[1];d=os.path.dirname(os.path.abspath(__file__));s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
GAMES=[('rokko','Rokko','Hexagons, with 1 to 6 around every dot'),('octagon','Octagon','Totals of 18 and 9 between octagons'),
 ('heart','Heart','Dezoito on a heart-shaped board'),('fish','Fish','A small board for a quick game'),('cat','Cat','The biggest shape, with ears'),
 ('mystery','Mystery','Every diamond has its own total'),('mines','Mines','Find the mines by logic, never luck')]
KEY=s[s.index('<svg class="key"'):];KEY=KEY[:KEY.index('</svg>')+6]
cards=''.join(f'<li><a href="bonus-{k}.html"><img src="bonus-{k}.svg" alt="" loading="lazy"><b>{n}</b><span>{t}</span>{KEY}</a></li>' for k,n,t in GAMES)
# Freestyle's button keeps its id and its lock, but moves from the menu into the page.
i=s.index('<button id="b-free">');FREE=s[i:s.index('</button>',i)+9];sub(FREE,'<button id="b-extras"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 3.500h7v7h-7zM13.500 13.500h7v7h-7zM3.500 13.500h7v7h-7zM17 3v8M13 7h8"/></svg>Extras</button>')
assert FREE.endswith('Freestyle</button>');FREE=FREE[:-18]+'<span><b>Freestyle</b> Endless new puzzles on every board and level</span></button>'
section=f'''<section id="extras" class="locked"><div><h2>Extras</h2>{FREE}<p class="how-paid" id="free-paid">Comes with the monthly subscription.</p><h3>Bonus games</h3><p>Seven more puzzles from the Dezoito family. Every one can be solved without guessing.</p><p class="how-paid">One purchase opens all seven. It’s separate from the subscription.</p><button id="ex-buy" aria-haspopup="dialog">Unlock the bonus games</button><ul id="ex-list">{cards}</ul></div></section>'''
dialog='''<dialog id="bonus" aria-labelledby="bonus-t"><div class="top"><h2 id="bonus-t">Bonus games</h2><button id="bonus-x" class="x">Done</button></div>
<p>Rokko, Octagon, Heart, Fish, Cat, Mystery and Mines, each with four levels and unlimited new puzzles. These games are saved only on this device and don’t count in your stats.</p><div id="bonus-buy" hidden></div><p id="bonus-soon">One purchase will open all seven for good. They aren’t on sale yet.</p>
<form id="bonus-f"><label for="bonus-c">Unlock code</label><div><input id="bonus-c" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>Unlock</button></div><p id="bonus-m" role="status"></p></form></dialog>
'''
sub('<nav id="tabs"',section+'<nav id="tabs"')
sub('<dialog id="fair"',dialog+'<dialog id="fair"')
i=s.index('</style></head>') if '</style></head>' in s else s.index('</style>');s=s[:i]+open(d+'/bonus.css').read()+s[i:]
sub("pals:'#friends'}","pals:'#friends',extras:'#bonus'}")
sub("$('b-pals').onclick=()=>page('pals');","$('b-pals').onclick=()=>page('pals');$('b-extras').onclick=()=>page('extras');")
# What is open: noted for the game pages, which are pages of their own.
sub("let paid={free:false,trad:false};","let paid={free:false,trad:false,bonus:false};const canBonus=()=>!!(O.pro||paid.bonus);let noted;\nfunction showBonus(){const on=canBonus();$('b-extras').toggleAttribute('aria-current',view()=='extras'||!view()&&menu()=='free');$('free-paid').hidden=!!canFree();if(on===noted)return;noted=on;$('extras').classList.toggle('locked',!on);\n  for(const a of $('ex-list').querySelectorAll('a'))a.setAttribute('aria-label',a.querySelector('b').textContent+(on?'':', locked'));try{on?localStorage.setItem('dezoito-bonus','1'):localStorage.removeItem('dezoito-bonus')}catch{}}\n")
sub("$('b-pals').toggleAttribute('aria-current',view()=='pals');","$('b-pals').toggleAttribute('aria-current',view()=='pals');showBonus();")
sub("for(const w of ['pro','trad'])$(w+'-f')","// A locked Freestyle opens its window right here; an open one goes home to its puzzle.\n$('extras').addEventListener('click',e=>{if(e.target.closest('#b-free')&&!canFree()&&!begun()){e.stopPropagation();freestyle(lastLevel())}},true);\nconst lockBonus=()=>{$('bonus-m').textContent='';$('bonus').showModal()};$('ex-buy').onclick=lockBonus;$('ex-list').onclick=e=>{if(e.target.closest('a')&&!canBonus()){e.preventDefault();lockBonus()}};\nfor(const w of ['pro','trad','bonus'])$(w+'-f')")
sub("if(w=='trad')go(wanted);else if(menu()","if(w=='bonus')return draw();if(w=='pro'&&view()=='extras')page('');if(w=='trad')go(wanted);else if(menu()")
open(p,'w').write(s)
o=os.path.dirname(os.path.abspath(p))
for f in glob.glob(d+'/pages/*'):shutil.copy(f,o)
