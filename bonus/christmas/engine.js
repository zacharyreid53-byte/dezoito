// The board is drawn as a map: each o is the middle of a square, two units wide. Neighbours on a slant overlap by a quarter.
// Every square is cut into eight triangles. A triangle is named by its right-angle corner: 0 UL, 1 UR, 2 LL, 3 LR.
// Four triangles whose right angles meet form a diamond (total 18). On a flat outer edge only half a diamond fits (total 9).
const N=8,ALL=255;
const bits=m=>{let n=0;while(m){m&=m-1;n++}return n},low=m=>32-Math.clz32(m&-m);
function geometry(map){const T=[],at={},SQ=[],by={};
  const add=(x,y,dx,dy)=>{const k=[x,y,dx,dy].join();if(at[k]==null){at[k]=T.length;const d=x+','+y;(by[d]=by[d]||[]).push(T.length);
    T.push({x,y,dx,dy,c:dx<0?x-1:x,r:dy<0?y-1:y,k:(dx<0?1:0)+(dy<0?2:0),sq:[],di:0})}return at[k]};
  map.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!='o')return;const x=i+1,y=j+1,m=[];
    for(const a of [-1,1])for(const b of [-1,1])m.push(add(x+a,y,-a,b),add(x,y+b,a,-b));
    if((x+y)%2!=(map[0].indexOf('o')+1+1)%2)throw Error('square off the grid at '+x+','+y);m.forEach(q=>T[q].sq.push(SQ.length));SQ.push({x,y,m})}));
  // Where three triangles meet in an inner corner of the outline, a fourth completes the diamond. It is in no square.
  for(const k in by)if(by[k].length==3){const[x,y]=k.split(',').map(Number);for(const a of [-1,1])for(const b of [-1,1])add(x,y,a,b)}
  const PEER=T.map((t,i)=>[...new Set(t.sq.flatMap(s=>SQ[s].m))].filter(j=>j!=i));
  const DI=Object.entries(by).map(([k,m],q)=>{const[x,y]=k.split(',').map(Number);m.forEach(i=>T[i].di=q);
    const adj=m.map((i,p)=>m.map((j,q)=>q<p&&PEER[i].includes(j)?q:-1).filter(q=>q>=0));
    return{x,y,m,total:m.length*4.5,adj,kind:adj.map(a=>a.join('')).join('/')+':'}});
  return{T,SQ,DI,PEER,W:Math.max(...T.map(t=>Math.max(t.x,t.x+t.dx))),H:Math.max(...T.map(t=>Math.max(t.y,t.y+t.dy)))}}
const LEAN=.9;
const SUBS=[];for(let s=1;s<ALL;s++)if(bits(s)>1&&bits(s)<5)SUBS.push(s);
const {T,SQ,DI,PEER,W,H:HT}=geometry(SHAPE.map);
// One pass of a technique over candidate masks. Returns -1 contradiction, 0 nothing, 1 progress.
function singles(C){let ch=0;
  for(let i=0;i<C.length;i++){if(!C[i])return -1;if(!(C[i]&(C[i]-1)))for(const j of PEER[i])if(C[j]&C[i]){C[j]&=~C[i];ch=1;if(!C[j])return -1}}
  for(const d of SQ){let one=0,two=0;for(const i of d.m){two|=one&C[i];one|=C[i]}if(one!=ALL)return -1;
    const u=one&~two;if(u)for(const i of d.m){const x=C[i]&u;if(x&&C[i]!=x){if(x&(x-1))return -1;C[i]=x;ch=1}}}
  return ch}
// Keep only numbers that fit some way of reaching a diamond's total. Results are remembered, as the same case keeps coming up.
let memo=new Map();
function fits(d,c){const n=c.length,ok=c.map(()=>0),v=[];
  const rec=(p,s)=>{if(p==n){for(let q=0;q<n;q++)ok[q]|=1<<v[q]-1;return true}let any=false;
    for(let x=1;x<=N;x++)if(c[p]>>x-1&1){const r=d.total-s-x,k=n-1-p;if(r<k||r>k*N||d.adj[p].some(q=>v[q]==x))continue;v[p]=x;any=rec(p+1,s+x)||any}
    return any};
  return rec(0,0)?ok:null}
function total(C,d){const c=d.m.map(i=>C[i]),key=d.kind+d.total+':'+c.join();let ok=memo.get(key);
  if(ok===undefined){if(memo.size>150000)memo=new Map();memo.set(key,ok=fits(d,c))}
  if(!ok)return -1;let ch=0;for(let p=0;p<c.length;p++)if(ok[p]!=c[p]){C[d.m[p]]=ok[p];ch=1}return ch}
const open=(C,d)=>d.m.reduce((n,i)=>n+(C[i]&(C[i]-1)?1:0),0);
function sums(C,max){let ch=0;for(const d of DI){if(open(C,d)>max)continue;const r=total(C,d);if(r<0)return -1;ch|=r}return ch}
function subsets(C){let ch=0;
  for(const s of SQ)for(const u of SUBS){let un=0;const n=bits(u);for(let p=0;p<N;p++)if(u>>p&1)un|=C[s.m[p]];
    const k=bits(un);if(k<n)return -1;if(k==n)for(let p=0;p<N;p++)if(!(u>>p&1)&&C[s.m[p]]&un){C[s.m[p]]&=~un;ch=1}}
  return ch}
const full=C=>C.every(m=>m&&!(m&(m-1)));
// tier 1: singles and the last cell of a diamond. 2: + diamond totals. 3: + pairs, triples and fours in a square. Never trial and error.
function solve(C,tier){for(;;){
  let r=singles(C);if(r<0)return -1;if(r)continue;if(full(C))return sums(C,4)<0?-1:1;
  r=0;for(let k=1;k<=(tier>1?4:1)&&!r;k++)r=sums(C,k);if(r<0)return -1;if(r)continue;
  if(tier>2){r=subsets(C);if(r<0)return -1;if(r)continue}
  return 0}}
const masks=g=>g.map(v=>v?1<<v-1:ALL);
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// Mystery totals: each diamond's total is whatever the finished board gives, printed in its middle.
function setTotals(sol){if(SHAPE.mystery)for(const d of DI)d.total=d.m.reduce((a,i)=>a+sol[i],0)}
// Very low and very high totals say the most, so the finished board leans that way: most diamonds aim low or high.
function randomSolution(){for(;;){let left=250;const lean=DI.map(()=>Math.random()<LEAN?Math.random()<.5?-1:1:0);
  const go=C=>{if(!left--)return null;const r=SHAPE.mystery?squaresOnly(C):solve(C,2);if(r<0)return null;if(r)return C;let b=99,w=[];C.forEach((m,i)=>{const n=bits(m);if(n>1){if(n<b){b=n;w=[]}if(n==b)w.push(i)}});
    const i=w[Math.random()*w.length|0];const l=SHAPE.mystery?lean[T[i].di]:0;
    for(const v of l?[1,2,3,4,5,6,7,8].map(v=>[v*l+Math.random()*2,v]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]):shuffle([1,2,3,4,5,6,7,8]))if(C[i]>>v-1&1){const D=C.slice();D[i]=1<<v-1;const s=go(D);if(s||left<0)return s}return null};
  const s=go(Array(T.length).fill(ALL));if(s){const a=s.map(low);setTotals(a);return a}}}
function squaresOnly(C){let r;while((r=singles(C))>0);return r<0?-1:full(C)?1:0}
const basic=v=>v.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>v[j]?m&~(1<<v[j]-1):m,ALL));
// Cells whose number follows in one step from the clues.
function openings(g){const C=basic(g),o=new Set();
  g.forEach((x,i)=>{if(!x&&bits(C[i])==1)o.add(i)});
  for(const d of DI){const e=d.m.filter(i=>!g[i]);if(e.length==1)o.add(e[0]);
    if(SHAPE.mystery){const D=C.slice();if(total(D,d)>=0)for(const i of e)if(bits(D[i])==1)o.add(i)}}
  for(const s of SQ)for(let b=1;b<=ALL;b<<=1){const w=s.m.filter(i=>C[i]&b);if(w.length==1&&!g[w[0]])o.add(w[0])}
  return o.size}
// Level 4 uses the same reasoning as 3 with fewer clues, so no level ever needs a guess.
const TIER=[0,1,2,3,3],OPEN=[0,3,3,2,2],fair=(g,l)=>openings(g)>=Math.min(OPEN[l],g.filter(x=>!x).length)&&solve(masks(g),TIER[l])==1;
function generate(level){const F=SHAPE.floor;let best=null;for(let tries=0;tries<5;tries++){
  const sol=randomSolution(),g=sol.slice(),easy=()=>level>1&&solve(masks(g),TIER[level]-1)==1;let n=g.length;
  // Take numbers away down to the level's count, then further only while an easier level's logic still solves it.
  for(const i of shuffle(g.map((_,i)=>i))){if(n<=F[level]&&(n<=F[level+1]+2||!easy()))break;const v=g[i];g[i]=0;if(fair(g,level))n--;else g[i]=v}
  const ok=n<=F[level]+3&&!easy();if(!best||ok||n<best.n&&!ok)best={level,given:g,sol,n};if(ok)break}
  return best}
