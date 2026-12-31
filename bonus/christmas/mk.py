# Builds ../pages/bonus-christmas.html (and draft.html, the private copy) from head.html, shapes.js, puzzles.json, engine.js and ui.js. Run it in this folder.
import json,re
P=json.load(open('puzzles.json')); e=open('engine.js').read()
i=e.index('const LEAN='); j=e.index('const SUBS='); e=e[:i]+e[j:]
e=re.sub(r'const \{T,SQ,DI,PEER,W,H:HT\}=geometry\(SHAPE\.map\);','let T,SQ,DI,PEER,W,HT;const GEO={},use=s=>{({T,SQ,DI,PEER,W,H:HT}=GEO[s.k]=GEO[s.k]||geometry(s.map))};',e); assert 'const GEO' in e
a=e.index('// Mystery totals'); b=e.index('const basic='); c=e.index('// Cells whose number follows')
e=e[:a]+e[b:c]
a=e.index('// tier 1: singles'); b=e.index('const basic='); e=e[:a]+e[b:]     # the puzzles are fixed, so the page needs no generator
pz='// Each puzzle: its starting numbers (0 = empty), then its answer. Checked by verify.py: one answer each.\nconst PUZ='+json.dumps(P,indent=1)+';\n'
open('draft.html','w').write(open('head.html').read()+open('shapes.js').read()+pz+e+open('ui.js').read()+'}</script></body></html>\n')

# The website's copy: its own fonts, no Google Fonts, and a way back to the Arcade.
h=open('draft.html').read()
def rep(a,b):
    global h
    assert h.count(a)==1,a; h=h.replace(a,b)
i=h.index('<meta name="claude:search"'); h=h[:i]+"""<meta name="description" content="12 Dezoito puzzles in the shape of Christmas pictures.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0d4a45">
"""+h[h.index('<meta name="viewport"'):]
i=h.index('<link rel="stylesheet"'); h=h[:i]+"<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='15' fill='%230d4a45'/%3E%3Cpath d='M32 8L56 32L32 56L8 32Z' fill='%23fff'/%3E%3Cpath d='M32 8L56 32H32Z' fill='%23ffd83d'/%3E%3Cpath d='M32 8V56M8 32H56' stroke='%2313213f' stroke-width='3'/%3E%3C/svg%3E\">\n"+h[h.index('<style>'):]
rep('<style>\n','<style>\n@font-face{font-family:Mali;font-weight:500 700;font-display:swap;src:url(mali.woff2) format("woff2")}\n@font-face{font-family:"Nunito Sans";font-weight:400 700;font-display:swap;src:url(nunito.woff2) format("woff2")}\n.back{display:inline-grid;place-items:center;width:44px;height:44px;margin-bottom:12px;border-radius:14px;color:#fff;background:#ffffff24;box-shadow:inset 0 0 0 1px #ffffff47}\n')
rep('<header><div><h1>','<a class="back" href="./#extras" aria-label="Back to Arcade"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>\n<header><div><h1>')
rep('Each puzzle keeps your progress on this device.','Your games are saved, and they count in your stats.')
open('../pages/bonus-christmas.html','w').write(h)
