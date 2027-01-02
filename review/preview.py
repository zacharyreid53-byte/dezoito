# Makes the page Zach can try: the game alone with the review in it, example games, and a switch between what a free player and a subscriber see.
# Usage: preview.py built-page.html example.json out.html
import sys,json
s=open(sys.argv[1]).read();ex=open(sys.argv[2]).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
import re
sub(re.search(r'<meta name="claude:search" content="[^"]*">',s)[0],'<meta name="claude:search" content="A preview of the game review in Dezoito, a number logic puzzle like sudoku. Solve a puzzle, or open an example, and see where the solving slowed down, which step was open, a tip and a practice puzzle. Frosted glass panels over blue and teal.">')
sub('<title>Dezoito</title>','<title>Dezoito game review preview</title>')
sub("KEY='dezoito-v1'","KEY='dezoito-review-preview'")
sub("'dezoito-settings'","'dezoito-review-preview-settings'") if s.count("'dezoito-settings'")==1 else None
s=s.replace("'dezoito-settings'","'dezoito-review-preview-settings'")
s=s.replace('</style>','''#try{margin-top:14px;padding:12px 14px;border-radius:16px;border:1px dashed #ffffff80;font-size:14px}#try p{margin:0 0 8px}#try div{display:grid;grid-template-columns:1fr 1fr;gap:6px}#try [aria-pressed=true]{background:var(--lemon);color:var(--ink)}#hello>button{width:100%;margin-top:10px;min-height:50px}#hello .rv-go{margin-top:16px}
</style>''',1)
sub('<div id="rv-in"></div></dialog>','''<div id="rv-in"></div><div id="try"><p><b>Preview only.</b> See it as:</p><div><button id="try-f">Free player</button><button id="try-p">Dezoito Plus</button></div></div></dialog>
<dialog id="hello" aria-labelledby="hello-t"><div class="top"><h2 id="hello-t">Try the game review</h2><button id="hello-x" class="x">Done</button></div><p>Solve any puzzle here, then press Game review. Or start with an example: 12 puzzles solved by a simulated player.</p><button id="hello-e" class="rv-go">See an example review</button><button id="hello-g">Play a puzzle</button><p>At the bottom of the review you can switch between what a free player and a Dezoito Plus subscriber see. Nothing here is on sale, and it doesn’t touch your real game.</p></dialog>''')
sub("document.documentElement.classList.add(fromHash()||'home');",'''const EXAMPLE='''+ex.replace('</','<\\/')+''';
paid={free:true,trad:true,review:true};
window.DZREVIEWBUY=e=>{e.innerHTML='<button>Start my free trial</button><p>Free for 7 days, then $4.99 a month until you cancel. Includes everything in the regular subscription. Traditional puzzles 3 to 50 stay a separate one-time purchase.</p>';e.firstChild.onclick=()=>as(true)};
function as(plus){paid.review=plus;$('try-f').setAttribute('aria-pressed',!plus);$('try-p').setAttribute('aria-pressed',plus);if($('rv').open){RV.show();$('rv').scrollTop=0}}
$('try-f').onclick=()=>as(false);$('try-p').onclick=()=>as(true);as(true);
$('hello-g').onclick=()=>$('hello').close();$('hello-e').onclick=()=>{$('hello').close();RV.open(Object.keys(EXAMPLE.rv).sort((a,b)=>EXAMPLE.rv[b].at-EXAMPLE.rv[a].at)[EX])};
document.documentElement.classList.add(fromHash()||'home');''')
sub("if(hot?.ready)hot.ready(start);else start(hot?.data);","const first=d=>{start(d);if(!S.rv){S.rv=EXAMPLE.rv;S.log={...EXAMPLE.log,...S.log};S.solved={...EXAMPLE.solved,...S.solved};go('2#13');$('hello').showModal()}};if(hot?.ready)hot.ready(first);else first(hot?.data);")
R=sorted(json.loads(ex)['rv'].items(),key=lambda r:-r[1]['at']);best=max(range(len(R)),key=lambda i:(len(R[i][1]['z']),len({z[4] for z in R[i][1]['z']}),-i));s=s.replace('[EX])','[%d])'%best)
open(sys.argv[3],'w').write(s)
