# Lets the Arcade games count in the stats and follow the player's account: puts arcade.js in each game page and has its save() tell it.
# tools/collect.sh runs this on dist/, so the pages in the repo stay without it. Usage: hook.py folder
import sys,os,re,glob
d=sys.argv[1];names=set(re.findall(r"\['(\w+)',\['dezoito-",open(d+'/arcade.js').read()))|set(re.findall(r'(\w+):\d+',re.search(r'Object\.entries\(\{(.*?)\}\)',open(d+'/arcade.js').read())[1]))
# Every game page, and the lesson, slides in from the right when it opens, like the screens in ui.js.
# Its windows open behind a round mask that widens from the button that was pressed, like the ones in ui.js.
REVEAL='''<script>{let hit;addEventListener('click',e=>{hit=e.target.closest?.('button,a')},true);
new MutationObserver(l=>{for(const e of new Set(l.map(m=>m.target))){if(e.localName!='dialog'||!e.open||!e.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)continue;
const q=e.getBoundingClientRect(),p=hit?.isConnected&&hit.offsetWidth&&hit.getBoundingClientRect(),x=p?p.left+p.width/2-q.left:q.width/2,y=p?p.top+p.height/2-q.top:q.height/2,
near=Math.hypot(x-Math.min(Math.max(x,0),q.width),y-Math.min(Math.max(y,0),q.height)),far=Math.hypot(Math.max(x,q.width-x),Math.max(y,q.height-y))+60;
e.animate([{clipPath:`circle(${near}px at ${x}px ${y}px)`},{clipPath:`circle(${far}px at ${x}px ${y}px)`}],{duration:480,easing:'cubic-bezier(.4,0,.2,1)'})}}).observe(document,{subtree:true,attributeFilter:['open']})}</script>'''
# Safari paints only the page's color behind the clock and its own bar, so the background fades into that color, like #sky::after in head.html.
def edges(s):
    c=re.search(r'\nbody\{[^}]*background:(#[0-9a-f]{6}|var\(--\w+\))[;}]',s)
    if not c or 'body::before{content:"";position:fixed' not in s or 'body::after' in s:return ''   # it has its own way
    c=c[1]
    return '<style>body::before{height:auto!important}body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(%s,#0000 56px),linear-gradient(#0000 calc(100%% - 72px),%s)}</style>'%(c,c)
SLIDE='<style>html{overflow-x:clip}@media(prefers-reduced-motion:no-preference){@keyframes dz-in{from{transform:translateX(min(100vw,600px))}}main{animation:dz-in .38s cubic-bezier(.16,.9,.3,1)}}</style>'+REVEAL
for f in glob.glob(d+'/bonus-*.html')+glob.glob(d+'/lesson.html'):
    s=open(f).read()
    if 'dz-in' not in s:assert s.count('</head>')==1,f;open(f,'w').write(s.replace('</head>',SLIDE+edges(s)+'</head>'))
A="localStorage.setItem(KEY,JSON.stringify(S))}catch{}}";B="write(KEY,g);"
for f in sorted(glob.glob(d+'/bonus-*.html')):
    n=os.path.basename(f)[6:-5];s=open(f).read()
    if 'arcade.js' in s:continue
    if n not in names:print('hook.py: arcade.js does not know',n+', so it saves only on the device');continue
    i=s.rindex('<script>\n') if '<script>\n' in s else s.rindex('<script>')
    a,b=(A,"localStorage.setItem(KEY,JSON.stringify(S))}catch{}window.ARC?.saved(S)}") if n!='boss' else ('save=()=>'+B,'save=()=>{'+B+'window.ARC?.saved(g)};')
    assert s.count(a)==1,(n,s.count(a))
    s=s[:i]+f'<script src="arcade.js" data-game="{n}"></script>'+s[i:];open(f,'w').write(s.replace(a,b))
