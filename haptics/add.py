# Haptics in every game: puts haptics.js in each page with a board, calls it where a puzzle is solved, and adds the switch to Settings.
# Run by tools/collect.sh before app/add.py. Usage: add.py dist
import sys,glob,os
here=os.path.dirname(os.path.abspath(__file__));JS=open(here+'/haptics.js',encoding='utf-8').read()
SKIP=('privacy.html','support.html','terms.html')   # no boards
WIN=('function confetti(){',"function confetti(){window.dzHaptic?.('win');")   # every game but Minesweeper celebrates with confetti
# Games without number keys: where a move is made.
MORE={'bonus-swap.html':[('g.log.push([a,b]);',"g.log.push([a,b]);window.dzHaptic?.('tap');")],
  'bonus-mines.html':[('g.done=true;draw();won()',"g.done=true;draw();window.dzHaptic?.('win');won()"),
  ('if(flag){g.K[i]=',"if(flag){window.dzHaptic?.('tap');g.K[i]="),('\n  g.moved=true;\n',"\n  g.moved=true;window.dzHaptic?.('tap');\n")]}
LABEL='<label for="set-hints">'
SWITCH='<label for="set-vibration" hidden><span>Vibration</span><input id="set-vibration" type="checkbox" role="switch"></label>\n'
for p in sorted(glob.glob(sys.argv[1]+'/*.html')):
    name=os.path.basename(p)
    if name in SKIP:continue
    s=open(p,encoding='utf-8').read();assert 'dzHaptic' not in s,name+': already done'
    swaps=([] if name=='bonus-mines.html' else [WIN])+MORE.get(name,[])+([(LABEL,SWITCH+LABEL)] if name=='index.html' else [])
    for a,b in swaps:assert s.count(a)==1,f'{name}: {a!r} is there {s.count(a)} times';s=s.replace(a,b)
    i=s.rindex('</body>');open(p,'w',encoding='utf-8').write(s[:i]+'<script>\n'+JS+'</script>'+s[i:])
