# Joins page.html, the site's engine.js, boss.js (the week, the board, the bosses), Swap's confetti.js and ui.js. Usage: mk.py engine.js out.html
import sys,os
d=os.path.dirname(os.path.abspath(__file__))+'/';r=lambda f:open(f).read()
e=r(sys.argv[1]);e=e[:e.index('// Puzzle of the day')]
open(sys.argv[2],'w').write(r(d+'page.html').replace('/*ENGINE*/',e).replace('/*GAME*/',r(d+'boss.js')+r(d+'../swap/confetti.js')+r(d+'ui.js')))
