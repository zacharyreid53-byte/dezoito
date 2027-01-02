// Beat the Bomb: a normal Dezoito puzzle where one random empty cell at a time holds a bomb. Only the bomb's cell can be filled,
// so every number on the board is right, and a bomb lands only where its number follows in one step from what is there to see.
// GIVEN: fewest and most numbers at the start, by board and level. TIME: seconds by the kind of step (see ready), the hardest
// longest. PACE: what is left of that on each level.
const GIVEN={j:[,[32,34],[29,31],[26,28],[23,25]],c:[,[43,46],[40,42],[37,39],[34,36]]},TIME=[,50,70,100],PACE=[,1,1,.9,.8],CUT=10,LIVES=3;
const sum=(v,d)=>d.m.reduce((a,i)=>a+v[i],0);
// Every number that follows in one step from the ones on the board (0 is empty): Map of cell -> {n,k,why,in}. in: the squares or the diamond that show it.
// k, the kind of step: 1 the last cell of a diamond, 2 every other number is in its squares already, 3 the only place for a number in a square.
function ready(v){const o=new Map(),C=v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,255)),add=(i,x)=>{if(!o.has(i))o.set(i,x)};
  for(const d of DI){const e=d.m.filter(i=>!v[i]);if(e.length==1){const s=sum(v,d);add(e[0],{n:18-s,k:1,in:[d],why:`The rest of its diamond adds up to ${s}, and ${18-s} more makes 18.`})}}
  C.forEach((m,i)=>{if(!v[i]&&bits(m)==1){const q=T[i].sq.map(s=>SQ[s]);add(i,{n:low(m),k:2,in:q,why:q.length>1?'Its squares already had every other number.':'Its square already had every other number.'})}});
  for(const s of SQ)for(let n=1;n<9;n++){if(s.m.some(i=>v[i]==n))continue;const w=s.m.filter(i=>!v[i]&&C[i]>>n-1&1);if(w.length==1)add(w[0],{n,k:3,in:[s],why:`In the outlined square, no other cell could be a ${n}.`})}
  return o}
// Where a bomb may land: anywhere a step works, and on level 1 only with the two easier kinds.
const spots=(v,level)=>[...ready(v)].filter(([,x])=>level>1||x.k<3);
// Whether the board can be filled to the end one such step at a time.
function open(v,level){v=v.slice();for(;;){const r=spots(v,level);if(!r.length)return!v.includes(0);for(const[i,x]of r)v[i]=x.n}}
function bombPuzzle(board,level){const[lo,hi]=GIVEN[board][level];for(;;){const sol=randomSolution(),g=sol.slice(),goal=lo+(rnd()*(hi-lo+1)|0);let n=g.length;
  for(const i of shuffle(sol.map((_,i)=>i))){if(n<=goal)break;g[i]=0;if(open(g,level))n--;else g[i]=sol[i]}
  if(n<=hi)return{given:g,sol}}}
// A random cell for the next bomb. Null only for a puzzle made before 2026-12-31, which could need more than one step.
function aim(v,level){let c=spots(v,level);if(!c.length)c=[...ready(v)];if(!c.length)return null;const[i,x]=c[rnd()*c.length|0];return{i,...x}}
// Fuses get shorter as the board fills, down to 80% for the last bomb.
const fuse=(level,k,part)=>Math.round(TIME[k]*PACE[level]*(1-.2*part));
