# The look of the numbers on every board, in one place: the player's own are bright blue, the starting ones black,
# and their font is digits.woff2 (font.py makes it), in which 3, 5 and 8 look different.
# Run by tools/collect.sh before app/add.py. Usage: add.py dist
import sys,glob,os,re,shutil
here=os.path.dirname(os.path.abspath(__file__));shutil.copy(here+'/digits.woff2',sys.argv[1])
MINE,GIVEN='#0b57e6','#0a0d14'
OLD=('#1747a0','#1a56c4')                         # the blues in the games' own files
CLUE=('.cell.given text{fill:','.cell.lock text{fill:')
SKIP=('privacy.html','support.html','terms.html') # no boards
PLAIN=('bonus-color.html','bonus-mines.html')     # no starting numbers in a color of their own
HEAD='<link rel="preload" href="digits.woff2" as="font" type="font/woff2" crossorigin><style>@font-face{font-family:Digits;src:url(digits.woff2) format("woff2");unicode-range:U+30-39,U+2B,U+3D}</style>'
# The rules that draw numbers of a puzzle: cells, keys, totals, examples and the sum below the board.
RULE=re.compile(r'(?:\.cell text|#pad button|#nums \[data-n\]|\.rule text|\.tip text|\.ex text|\.tot|\.sw|#ghost|#sum)\{[^{}]*\}|style="font:700 42px var\(--hand\)"')
font=lambda m:m[0].replace('var(--hand)','Digits,var(--hand)')
for p in sorted(glob.glob(sys.argv[1]+'/*.html')):
    name=os.path.basename(p)
    if name in SKIP:continue
    s=open(p,encoding='utf-8').read()
    assert any(o in s for o in OLD),name+': the color of the player\'s numbers was not found'
    for o in OLD:s=s.replace(o,MINE)
    if name not in PLAIN:
        assert sum(s.count(c+'var(--ink)}') for c in CLUE)==1,name+': the color of the starting numbers was not found'
        for c in CLUE:s=s.replace(c+'var(--ink)}',c+GIVEN+'}')
    s,n=RULE.subn(font,s);assert n>1 and s.count('.cell text{')>0,name+': the rules for the numbers were not found'
    s=s.replace('</head>',HEAD+'</head>',1)
    open(p,'w',encoding='utf-8').write(s)
