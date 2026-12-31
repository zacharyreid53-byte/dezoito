import shutil,os
V={'A':'','B':'#sky{top:-150px;height:calc(100lvh + 300px)}','C':'body{position:relative;min-height:100lvh}#sky{position:absolute;inset:0;height:auto}','E':'html{background:linear-gradient(155deg,#0d4f9e,#07305f 55%,#052043) fixed}#sky{top:-150px;height:calc(100lvh + 300px)}','D':''}
os.makedirs('v')
for k,c in V.items():
    shutil.copytree('dist','v/'+k);p=f'v/{k}/index.html';s=open(p).read()
    i=s.index('</head>');s=s[:i]+f'<style>{c}</style>'+s[i:]
    if k=='D':s=s.replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"')
    open(p,'w').write(s)
open('v/list.txt','w').write('\n'.join(V))
