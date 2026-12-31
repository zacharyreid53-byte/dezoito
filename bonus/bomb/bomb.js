// Beat the Bomb: a normal Dezoito puzzle where one random empty cell at a time holds a bomb.
// REACH is how many steps of logic away a bomb may land. FUSE is [seconds for one step, extra for each further step].
const REACH=[,1,2,3,4],FUSE=[,[40,20],[40,20],[35,20],[30,15]],CUT=10,LIVES=3;
const sum=(v,d)=>d.m.reduce((a,i)=>a+v[i],0);
// Every number that follows in one step from the known ones (0 is unknown): Map of cell -> {n,why}.
function ready(v){const o=new Map(),C=v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,255)),add=(i,n,why)=>{if(!o.has(i))o.set(i,{n,why})};
  for(const d of DI){const e=d.m.filter(i=>!v[i]);if(e.length==1){const s=sum(v,d);add(e[0],18-s,`The rest of its diamond adds up to ${s}, and ${18-s} more makes 18.`)}}
  for(const s of SQ)for(let n=1;n<9;n++){if(s.m.some(i=>v[i]==n))continue;const w=s.m.filter(i=>!v[i]&&C[i]>>n-1&1);if(w.length==1)add(w[0],n,`It was the only place left for a ${n} in one of its squares.`)}
  C.forEach((m,i)=>{if(!v[i]&&bits(m)==1)add(i,low(m),'Its squares already had every other number.')});
  return o}
// How many steps of logic each empty cell is from the known numbers, and the number logic gives there.
// When nothing follows in one step, the diamond totals, pairs and triples come in, and that counts as two.
function steps(known,tier){const v=known.slice(),out=new Map();
  for(let d=1;v.includes(0);d++){let r=ready(v);
    if(!r.size){d++;const C=masks(v);r=new Map();
      for(let t=0;t<200&&!r.size;t++){let k=singles(C);if(!k)k=sums(C);if(!k&&tier>2)k=subsets(C);C.forEach((m,i)=>{if(!v[i]&&bits(m)==1)r.set(i,{n:low(m)})});if(k<=0)break}
      if(!r.size)return out}
    r.forEach((s,i)=>{v[i]=s.n;out.set(i,{n:s.n,d})})}
  return out}
// A random empty cell within the level's reach, or the nearest one if none is. Only right numbers count as known.
function aim(g,level){const s=steps(g.val.map((n,i)=>n==g.sol[i]?n:0),TIER[level]),e=[...s].filter(([i])=>!g.val[i]);if(!e.length)return null;
  const m=Math.max(REACH[level],Math.min(...e.map(([,x])=>x.d))),c=e.filter(([,x])=>x.d<=m),[i,x]=c[rnd()*c.length|0];return{i,d:x.d,n:x.n}}
// Fuses get shorter as the board fills, down to 65% for the last bomb.
const fuse=(level,d,part)=>Math.round((FUSE[level][0]+FUSE[level][1]*(d-1))*(1-.35*part));
