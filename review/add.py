# Adds the game review to a built page. Usage: add.py index.html   (tools/collect.sh runs it on dist/, before payments/page/add.py)
# It also works on the game alone (head.html + engine.js + puzzles.js + ui.js).
import sys,os
p=sys.argv[1];d=os.path.dirname(os.path.abspath(__file__));s=open(p).read()
if 'const RV=' in s:sys.exit(print('already has it'))
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
r=lambda n:open(d+'/'+n).read()
# Recording: every change, undo and redo, hints, and the seconds really played
sub('H().u.push(b);H().r=[];','H().u.push(b);H().r=[];RV.move(b);')
sub('[G().val,G().notes]=JSON.parse(h[a].pop());','[G().val,G().notes]=JSON.parse(h[a].pop());RV.move(h[b].at(-1));')
sub('tick();clock();if(isDaily()','tick();g.act=(g.act||0)+1;clock();if(isDaily()')
sub('g.hints++;draw();save();','g.hints++;RV.ev(h.i,10);draw();save();')
sub('g.done=true;S.sel=-1;','note();g.done=true;S.sel=-1;RV.done();')
# Restart begins a new record; undoing the restart brings the old one back
sub('tries:g.tries||0};if(!live)','tries:g.tries||0,mv:g.mv,act:g.act,last:g.last,rv:g.rv};if(!live)')
sub('g.sec=g.hints=g.checks=g.undos=g.miss=0;','g.sec=g.hints=g.checks=g.undos=g.miss=0;g.mv=[];g.act=g.last=0;delete g.rv;')
# Accounts carry the reviews along (merge.js joins them)
if 'S.log=n.log;' in s:sub('S.log=n.log;','S.log=n.log;S.rv=n.rv||S.rv;')
# The ways in: after a solved puzzle, and in the stats
sub('<button id="share" hidden>Share</button>','<button id="share" hidden>Share</button><button id="rv-open" hidden aria-label="Game review"><span>Game review</span><i>Review</i></button>')
sub("$('share').hidden=!over;","$('share').hidden=!over;$('rv-open').hidden=!(G().done&&S.rv?.[G().rv]);$('st-rv').hidden=!RV.ways();")
sub('<table id="st-all"></table>','<button id="st-rv">Game reviews</button><table id="st-all"></table>')
sub('<dialog id="settings"',r('review.html')+'<dialog id="settings"')
i=s.index('</style></head>') if '</style></head>' in s else s.index('</style>');s=s[:i]+r('review.css')+s[i:]
sub("document.documentElement.classList.add(fromHash()||'home');",r('review.js')+"document.documentElement.classList.add(fromHash()||'home');")
open(p,'w').write(s)
