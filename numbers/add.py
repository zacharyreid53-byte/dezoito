# The look of the numbers on every board, in one place: the player's own are bright blue, the starting ones black.
# Run by tools/collect.sh before app/add.py. Usage: add.py dist
import sys,glob,os
MINE,GIVEN='#0b57e6','#0a0d14'
OLD=('#1747a0','#1a56c4')                         # the blues in the games' own files
CLUE=('.cell.given text{fill:','.cell.lock text{fill:')
SKIP=('privacy.html','support.html','terms.html') # no boards
PLAIN=('bonus-color.html','bonus-mines.html')     # no starting numbers in a color of their own
for p in sorted(glob.glob(sys.argv[1]+'/*.html')):
    name=os.path.basename(p)
    if name in SKIP:continue
    s=open(p,encoding='utf-8').read()
    assert any(o in s for o in OLD),name+': the color of the player\'s numbers was not found'
    for o in OLD:s=s.replace(o,MINE)
    if name not in PLAIN:
        assert sum(s.count(c+'var(--ink)}') for c in CLUE)==1,name+': the color of the starting numbers was not found'
        for c in CLUE:s=s.replace(c+'var(--ink)}',c+GIVEN+'}')
    open(p,'w',encoding='utf-8').write(s)
