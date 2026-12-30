// Swap: a solved board with some numbers locked and the rest scrambled by separate swaps.
// The locked numbers are a normal Dezoito puzzle, so logic alone gives the one answer. PAR swaps scramble 2*PAR triangles,
// no triangle twice, and a swap can put at most two right, so PAR is the fewest that can solve it.
const PAR={j:[,5,7,9,12],c:[,8,12,16,20]};
function scramble(bd,level){for(;;){const p=generate(level),free=shuffle(p.sol.map((_,i)=>i).filter(i=>!p.given[i])),val=p.sol.slice(),n=PAR[bd][level];let k=0;
  while(free.length&&k<n){const a=free.pop(),q=free.findIndex(b=>val[b]!=val[a]);if(q<0)break;const b=free.splice(q,1)[0];[val[a],val[b]]=[val[b],val[a]];k++}
  if(k==n)return{lock:p.given.map(x=>x?1:0),sol:p.sol,start:val,par:n}}}
const goodSquare=(v,s)=>new Set(s.m.map(i=>v[i])).size==8,sum=(v,d)=>d.m.reduce((a,i)=>a+v[i],0);
const works=v=>SQ.every(s=>goodSquare(v,s))&&DI.every(d=>sum(v,d)==18);
// The next number that follows from the known ones (0 is unknown), easiest kind of reasoning first.
function nextStep(v){const C=v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,255));
  for(const d of DI){const e=d.m.filter(i=>!v[i]);if(e.length==1){const s=sum(v,d);return{i:e[0],n:18-s,di:d,why:`The rest of the outlined diamond is sure and adds up to ${s}, so this must be ${18-s}.`}}}
  for(const s of SQ)for(let n=1;n<9;n++){if(s.m.some(i=>v[i]==n))continue;const w=s.m.filter(i=>!v[i]&&C[i]>>n-1&1);if(w.length==1)return{i:w[0],n,sq:s,why:`In the outlined square, ${n} can only go here.`}}
  const one=()=>C.findIndex((m,i)=>!v[i]&&bits(m)==1);
  let i=one();if(i>=0)return{i,n:low(C[i]),why:`The sure numbers in its squares rule out everything except ${low(C[i])}.`};
  for(let t=0;t<200;t++){let r=sums(C),why='The diamond totals and the squares together leave only';if(!r){r=subsets(C);why='Pairs or triples in its squares, plus the diamond totals, leave only'}if(r<=0)break;
    i=one();if(i<0){singles(C);i=one()}if(i>=0)return{i,n:low(C[i]),why:`${why} ${low(C[i])} here.`}}
  return null}
// The first number on the board, in the order logic finds them, that is in the wrong place, and what to swap it with.
function findHint(g){const known=g.sol.map((n,i)=>g.lock[i]?n:0);for(;;){const h=nextStep(known);if(!h)return null;
  if(g.val[h.i]==h.n){known[h.i]=h.n;continue}
  const c=g.val.map((x,j)=>j).filter(j=>!g.lock[j]&&g.val[j]==h.n&&g.sol[j]!=h.n);h.j=c.find(j=>g.sol[j]==g.val[h.i])??c[0];return h}}
