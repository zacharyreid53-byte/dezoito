# Independent check: finds squares and diamonds from the map and the drawn triangles alone, then asks CP-SAT for every answer.
import json,sys,collections
from ortools.sat.python import cp_model
n=collections.Counter()
for p in json.load(open(sys.argv[1])):
    m=cp_model.CpModel(); v=[m.NewIntVar(1,8,'') for _ in p['given']]; q=[0,0,0]
    mid=[(sum(a[0] for a in t)/3,sum(a[1] for a in t)/3) for t in p['tri']]
    for j,row in enumerate(p['rows']):
        for i,ch in enumerate(row):
            if ch=='o':
                c=[z for z,(x,y) in enumerate(mid) if abs(x-i-1)<1 and abs(y-j-1)<1]; assert len(c)==8; m.AddAllDifferent([v[z] for z in c]); q[0]+=1
    by=collections.defaultdict(list)
    for i,t in enumerate(p['tri']): by[tuple(t[0])].append(i)
    for (x,y),c in by.items():
        assert len(c) in(2,4); q[1 if len(c)==4 else 2]+=1
        m.Add(sum(v[i] for i in c)==(p['tot'][f'{x},{y}'] if p.get('tot') else len(c)*9//2))
    for x,g in zip(v,p['given']):
        if g: m.Add(x==g)
    s=cp_model.CpSolver(); s.parameters.num_workers=2
    assert s.Solve(m) in (2,4); assert [s.Value(x) for x in v]==p['sol']
    bs=[]
    for x,w in zip(v,p['sol']):
        b=m.NewBoolVar(''); m.Add(x!=w).OnlyEnforceIf(b); bs.append(b)
    m.AddBoolOr(bs); r=s.Solve(m); assert r==cp_model.INFEASIBLE,(p['l'],r)
    n[(p['l'],*q)]+=1
print('unique:',dict(n))
