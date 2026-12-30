# Checks dump.js's boards without the game's own code: squares and diamonds are rebuilt from where the triangles are,
# and a separate solver (ortools) confirms that each board has one answer, the stored one. Usage: python3 -I verify.py
import json
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from ortools.sat.python import cp_model
d=json.load(open('/tmp/boss.json'));C=d['cells'];N=12
squares=defaultdict(list);diamonds=defaultdict(list)
for i,(x,y,dx,dy) in enumerate(C):
    diamonds[(x%N if x in(0,N) else x, y%N if y in(0,N) else y)].append(i)   # a half on one edge pairs with the one opposite
    # a square, two units wide, holds every triangle inside it: its middle is one leg away from the right angle
    for a,b in((x+dx,y),(x,y+dy)):squares[(a,b)].append(i)
squares=[m for m in squares.values() if len(m)==8];diamonds=list(diamonds.values())
assert len(C)==188 and len(squares)==36 and all(len(m)==4 for m in diamonds),(len(squares),[len(m) for m in diamonds])
def model(g):
    m=cp_model.CpModel();v=[m.NewIntVar(k or 1,k or 8,'') for k in g]
    for s in squares:m.AddAllDifferent([v[i] for i in s])
    for q in diamonds:m.Add(sum(v[i] for i in q)==18)
    return m,v
def check(p):
    s=p['sol'];ok=p['logic']==1 and p['open']>=2 and all(not g or g==x for g,x in zip(p['given'],s))
    ok=ok and all(sorted(s[i] for i in q)==list(range(1,9)) for q in squares) and all(sum(s[i] for i in q)==18 for q in diamonds)
    m,v=model(p['given']);free=[i for i,g in enumerate(p['given']) if not g];B=[]
    for i in free:b=m.NewBoolVar('');m.Add(v[i]!=s[i]).OnlyEnforceIf(b);B.append(b)
    m.AddBoolOr(B);c=cp_model.CpSolver();c.parameters.num_workers=1;c.parameters.max_time_in_seconds=20
    return ok and c.Solve(m)==cp_model.INFEASIBLE
with ThreadPoolExecutor(4) as e:r=list(e.map(check,d['a']))
print(sum(r),'of',len(r),'boards have exactly one answer and need no guessing');print('failed:',[p['w'] for p,k in zip(d['a'],r) if not k])
print('numbers given:',min(sum(map(bool,p['given'])) for p in d['a']),'to',max(sum(map(bool,p['given'])) for p in d['a']))
