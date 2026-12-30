# Lets the Arcade games count in the stats and follow the player's account: puts arcade.js in each game page and has its save() tell it.
# tools/collect.sh runs this on dist/, so the pages in the repo stay without it. Usage: hook.py folder
import sys,os,re,glob
d=sys.argv[1];names=set(re.findall(r"\['(\w+)',\['dezoito-",open(d+'/arcade.js').read()))|set(re.findall(r'(\w+):\d+',re.search(r'Object\.entries\(\{(.*?)\}\)',open(d+'/arcade.js').read())[1]))
A="localStorage.setItem(KEY,JSON.stringify(S))}catch{}}";B="write(KEY,g);"
for f in sorted(glob.glob(d+'/bonus-*.html')):
    n=os.path.basename(f)[6:-5];s=open(f).read()
    if 'arcade.js' in s:continue
    if n not in names:print('hook.py: arcade.js does not know',n+', so it saves only on the device');continue
    i=s.rindex('<script>\n') if '<script>\n' in s else s.rindex('<script>')
    a,b=(A,"localStorage.setItem(KEY,JSON.stringify(S))}catch{}window.ARC?.saved(S)}") if n!='boss' else ('save=()=>'+B,'save=()=>{'+B+'window.ARC?.saved(g)};')
    assert s.count(a)==1,(n,s.count(a))
    s=s[:i]+f'<script src="arcade.js" data-game="{n}"></script>'+s[i:];open(f,'w').write(s.replace(a,b))
