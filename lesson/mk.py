# Joins page.html, the site's engine.js (board shapes and rules), confetti.js and ui.js. Usage: mk.py engine.js out.html
import sys,os
d=os.path.dirname(os.path.abspath(__file__))+'/';r=lambda f:open(f).read()
e=r(sys.argv[1]);e=e[:e.index('const bits=')]   # only the geometry
open(sys.argv[2],'w').write(r(d+'page.html').replace('/*ENGINE*/',e).replace('/*GAME*/',r(d+'confetti.js')+r(d+'ui.js')))
