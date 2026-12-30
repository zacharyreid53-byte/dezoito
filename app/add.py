# Makes the site in dist/ installable and playable without internet. The last step of tools/collect.sh. Usage: add.py dist
import sys,os,json,glob,shutil,hashlib
dist=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));read=lambda f:open(f,encoding='utf-8').read()
for f in glob.glob(here+'/icons/*.png'):
    if 'play-store' not in f:shutil.copy(f,dist)
shutil.copy(here+'/manifest.webmanifest',dist)
HEAD='<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="Dezoito">'
JS=read(here+'/app.js')
for p in glob.glob(dist+'/*.html'):
    s=read(p);a='<meta charset="utf-8">';assert s.count(a)==1,p;assert 'rel="manifest"' not in s,p
    s=s.replace(a,a+HEAD);i=s.rindex('</body>');open(p,'w',encoding='utf-8').write(s[:i]+'<script>'+JS+'</script>'+s[i:])
files=sorted(os.path.basename(f) for x in('html','js','css','svg','woff2','png','webmanifest') for f in glob.glob(f'{dist}/*.{x}'))
files=[f for f in files if f not in('sw.js','share.png','icon-maskable-512.png')]
h=hashlib.sha256()
for f in files:h.update(f.encode()+open(dist+'/'+f,'rb').read())
urls=['/']+['/'+f for f in files]
open(dist+'/sw.js','w',encoding='utf-8').write(read(here+'/sw.js').replace('__VERSION__',h.hexdigest()[:12]).replace('__FILES__',json.dumps(urls)))
print('offline copy',h.hexdigest()[:12],len(urls),'files',sum(os.path.getsize(dist+'/'+f) for f in files)//1024,'KB')
