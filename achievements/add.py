# Adds the achievements to the finished page: a button in Your stats, a window with every badge, and a note when one is earned.
# Run by tools/collect.sh, so index.html in the repo stays without them. Usage: add.py index.html
import sys,os
p=sys.argv[1];d=os.path.dirname(os.path.abspath(__file__));s=open(p,encoding='utf-8').read();r=lambda n:open(f'{d}/achievements.{n}',encoding='utf-8').read()
def before(a,b):
    global s
    assert s.count(a)==1,('achievements: this text has to be in the page once',a,s.count(a));s=s.replace(a,b+a)
assert 'id="ach"' not in s,'achievements: already done'
before('<table id="st-all">','<button id="b-ach" aria-haspopup="dialog"></button>')
before('<dialog id="stats"',r('html'))
before('// A shared daily\'s link opens the daily.\n',r('js'))
before('</head>','<style>'+r('css')+'</style>')
open(p,'w',encoding='utf-8').write(s)
