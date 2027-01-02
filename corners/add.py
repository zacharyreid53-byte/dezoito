# Concentric corners on every page: a rounded box around another has the inner corner plus the gap between them,
# so both curves share one center. A plain button's corner (--r) is the start of every sum.
# Run by tools/collect.sh before app/add.py. Usage: add.py dist
import sys,glob,os,re
here=os.path.dirname(os.path.abspath(__file__))
css=lambda n:open(f'{here}/{n}.css',encoding='utf-8').read()
SKIP=('privacy.html','support.html','terms.html')   # no rounded boxes inside each other
MSG=('bonus-swap.html','bonus-mines.html','bonus-climb.html')
for p in sorted(glob.glob(sys.argv[1]+'/*.html')):
    name=os.path.basename(p)
    if name in SKIP:continue
    s=open(p,encoding='utf-8').read()
    assert 'id="corners"' not in s,name+': already done'
    if name=='index.html':
        c=css('main')
        # The account button grows into its window in script, so the corner it grows to is there.
        a="transform:'none',borderRadius:'24px'}";assert s.count(a)==1,name+': the account window\'s corner was not found'
        s=s.replace(a,"transform:'none',borderRadius:'35px'}")
    elif 'header,#plate,#side,#how>div{' in s:c=css('glass')   # the games with a glass panel around their keys
    else:c=css('flat')+(css('message') if name in MSG else '')   # the others
    assert s.count('</head>')==1,name
    open(p,'w',encoding='utf-8').write(s.replace('</head>','<style id="corners">\n'+re.sub(r'/\*.*?\*/\s*','',c,flags=re.S)+'</style></head>'))
