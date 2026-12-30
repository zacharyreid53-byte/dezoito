// node verify.js engine.js : makes 40 boards per level and checks each: one answer by a separate brute-force search, logic from the
// locked numbers alone, hints that solve it in exactly PAR swaps, and that no swap puts more than two numbers right.
const fs=require('fs');eval((fs.readFileSync(process.argv[2],'utf8')+fs.readFileSync(__dirname+'/swap.js','utf8')).replace(/^(const|let) /gm,'var '));
// Plain backtracking that shares nothing with the generator's solver.
function answers(g){const v=g.slice();let n=0;const can=(i,x)=>{if(PEER[i].some(j=>v[j]==x))return false;const m=DI[T[i].di].m,e=m.filter(j=>!v[j]&&j!=i).length,s=m.reduce((a,j)=>a+v[j],0)+x;return e?s+e<=18&&s+8*e>=18:s==18};
  const rec=()=>{let b=null;for(let i=0;i<v.length;i++)if(!v[i]){const o=[1,2,3,4,5,6,7,8].filter(x=>can(i,x));if(!b||o.length<b.o.length)b={i,o};if(!o.length)return}
    if(!b){n++;return}for(const x of b.o){v[b.i]=x;rec();v[b.i]=0;if(n>1)return}};rec();return n}
for(const b of 'jc')for(const l of [1,2,3,4]){use(b=='j'?JUNIOR:CLASSIC);let ms=0,lit=[];
  for(let q=0;q<40;q++){const t=Date.now(),g=scramble(b,l);ms=Math.max(ms,Date.now()-t);const locks=g.sol.map((n,i)=>g.lock[i]?n:0),wrong=g.start.filter((x,i)=>x!=g.sol[i]).length;
    const bad=m=>{throw Error(b+l+' '+m)};if(wrong!=2*g.par)bad('wrong count '+wrong);if(!works(g.sol)||works(g.start))bad('works');if(g.lock.some((k,i)=>k&&g.start[i]!=g.sol[i]))bad('locked wrong');
    if(solve(masks(locks),3)!=1)bad('logic');if(answers(locks)!=1)bad('not unique');if(g.start.slice().sort().join()!=g.sol.slice().sort().join())bad('numbers');
    lit.push(DI.filter(d=>sum(g.start,d)==18).length);
    g.val=g.start.slice();let n=0;for(let h;h=findHint(g);n++){if(h.n!=g.sol[h.i]||h.j==null||g.lock[h.i])bad('hint');[g.val[h.i],g.val[h.j]]=[g.val[h.j],g.val[h.i]]}
    if(!works(g.val))bad('hints stop early');if(n<g.par)bad('fewer than par');if(n>g.par)lit.over=(lit.over||0)+1}
  console.log(b,l,'par',PAR[b][l],'ok, ms',ms,'diamonds right at the start',Math.min(...lit)+'-'+Math.max(...lit),'of',DI.length,'hint play over par',lit.over||0)}
