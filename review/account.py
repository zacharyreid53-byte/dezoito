# Lets accounts carry the reviews. Run once on a copy of login/merge.js, before friends/build.sh makes account.js. Usage: account.py merge.js
import sys
p=sys.argv[1];s=open(p).read()
if 'reviews(' in s:sys.exit(print('already has it'))
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
sub("export function merge(","""// Game reviews by game id. A finished review never changes, so either copy will do, but only the newest 30 keep pictures (z) and pace (w).
const RVALL=500,RVFULL=30;
function reviews(a={},b={}){const o={};for(const i of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[i],y=b[i];o[i]=x&&y?x.z?x:y:x||y}
  return Object.fromEntries(Object.entries(o).sort(([i,x],[j,y])=>y.at-x.at||(i<j?-1:1)).slice(0,RVALL).map(([i,r],n)=>{if(n<RVFULL||!r.z&&!r.w)return[i,r];const{z,w,...q}=r;return[i,q]}))}
export function merge(""")
sub("log:games(a.log,b.log),","log:games(a.log,b.log),rv:reviews(a.rv,b.rv),")
sub("({log:S.log||{},","({log:S.log||{},rv:S.rv||{},")
open(p,'w').write(s)
