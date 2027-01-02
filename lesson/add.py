# Adds the ways into the one-minute lesson to a built page, and puts lesson.html and its fonts next to it.
# Usage: add.py index.html engine.js   (run it after bonus/add.py, before payments/page/add.py)
# - Home: a button under Start, only for someone who has solved nothing and not finished the lesson. - How to play: a button at the top.
# - The lesson's last button comes back to #first-puzzle, which opens the next unsolved Junior level 1 puzzle.
import sys,os,subprocess
p,engine=sys.argv[1:3];d=os.path.dirname(os.path.abspath(__file__));s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
if 'id="learn"' in s: sys.exit(print('already has it'))
sub('<button id="again" hidden>Start over</button>','<button id="again" hidden>Start over</button><a id="learn" href="lesson.html" hidden>New? 1-minute lesson</a>')
sub('<button id="how-x" class="x">Done</button></div>','<button id="how-x" class="x">Done</button></div><a id="how-learn" href="lesson.html">Learn by playing: a 1-minute lesson</a>')
i=s.index('</style></head>') if '</style></head>' in s else s.index('</style>')
s=s[:i]+'''/* The one-minute lesson: under Start for new players, and at the top of How to play */
:is(#learn,#how-learn){display:grid;place-items:center;min-height:44px;padding:8px 12px;border-radius:14px;font:700 16px/1.2 "Nunito Sans",system-ui,sans-serif;text-align:center;text-decoration:none;touch-action:manipulation}
#learn{margin-top:10px;color:#fff;background:#0b1c3ae0;box-shadow:inset 0 0 0 1px #ffffff59}#how-learn{margin-top:16px;max-width:420px;min-height:52px;background:var(--lemon);color:var(--ink)}
@media(max-height:500px) and (max-width:539px){#learn{margin-top:6px;min-height:40px;padding:4px 8px;font-size:15px}}
'''+s[i:]
sub("$('again').hidden=","$('learn').hidden=!shut||held||isDaily()||isRace(S.cur)||!newcomer();$('again').hidden=")
sub("const VIEWS={","""const newcomer=()=>{try{if(localStorage.getItem('dezoito-lesson'))return false}catch{}return !Object.keys(S.solved||{}).length&&!Object.keys(S.daily||{}).length&&!Object.values(S.log||{}).some(r=>r[8])};
addEventListener('pageshow',e=>{if(e.persisted)draw()});
if(location.hash=='#first-puzzle')setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);go(resume('j1'))});
const VIEWS={""")
open(p,'w').write(s)
o=os.path.dirname(os.path.abspath(p));subprocess.run([sys.executable,d+'/mk.py',engine,o+'/lesson.html'],check=True)
