# Accessibility on every page with a board: Larger numbers and High contrast (two switches in Settings) and what screen readers say.
# Run by tools/collect.sh after numbers/ and corners/, before app/add.py. Usage: add.py dist
import sys,glob,os,re
here=os.path.dirname(os.path.abspath(__file__))
read=lambda n:open(f'{here}/{n}',encoding='utf-8').read()
css=lambda n:re.sub(r'/\*.*?\*/\s*','',read(n),flags=re.S)
SKIP=('privacy.html','support.html','terms.html')           # no boards
OWN=('bonus-color.html','bonus-octagon.html','bonus-rokko.html','bonus-mines.html')   # notes of another kind, or none
HALF="${t.dy>0?'upper':'lower'} ${t.dx>0?'left':'right'}"
def sub(s,a,b,name,n=1):
    assert s.count(a)==n,f'{name}: expected {n} of {a[:60]!r}, found {s.count(a)}'
    return s.replace(a,b)
SWITCHES='''<h3>Accessibility</h3>
<label for="set-big"><span>Larger numbers</span><input id="set-big" type="checkbox" role="switch"></label>
<label for="set-contrast"><span>High contrast<small class="set-note">A black background, darker numbers and thicker lines</small></span><input id="set-contrast" type="checkbox" role="switch"></label>
'''
for p in sorted(glob.glob(sys.argv[1]+'/*.html')):
    name=os.path.basename(p)
    if name in SKIP:continue
    s=open(p,encoding='utf-8').read()
    assert 'id="access"' not in s,name+': already done'
    own=name.replace('bonus-','').replace('.html','.css');extra=css(own) if os.path.exists(f'{here}/{own}') else ''   # a page's own rules
    if 'function mark(t,mask){' in s and name not in OWN:
        s=sub(s,'function mark(t,mask){','function mark(t,mask){const big=window.DZACCESS?.notes(t,mask);if(big)return big;',name)
    # Two cells share each row and column, so every label says which half it is.
    if name in('bonus-climb.html','bonus-bomb.html','bonus-swap.html'):s=sub(s,'row ${t.r+1}, column ${t.c+1}`','row ${t.r+1}, column ${t.c+1}, '+HALF+'`',name)
    if name=='lesson.html':s=sub(s,'`Row ${t.r+1}, column ${t.c+1}: ','`Row ${t.r+1}, column ${t.c+1}, '+HALF+': ',name)
    if name=='bonus-mines.html':s=sub(s,'`Cell ${i+1}: `','(t=>`Row ${t.r+1}, column ${t.c+1}, '+HALF+': `)(T[i])',name)
    if name=='bonus-color.html':s=sub(s,"(giv?', clue':''):'empty'}`","(giv?', clue':''):g.notes[i]?'notes '+[1,2,3,4,5,6,7,8].filter(n=>g.notes[i]>>n-1&1).map(cn).join(', '):'empty'}`",name)
    if name=='index.html':
        a=re.search(r'<label for="set-hints">.*?</label>\n',s);assert a,name+': the last switch in Settings was not found'
        s=s.replace(a[0],a[0]+SWITCHES,1)
    assert s.count('</head>')==1,name
    s=s.replace('</head>','<style id="access">\n'+css('access.css')+extra+'</style><script>'+read('head.js')+'</script></head>')
    i=s.rindex('</body>');s=s[:i]+'<script>'+read('access.js')+'</script>'+s[i:]
    open(p,'w',encoding='utf-8').write(s)
