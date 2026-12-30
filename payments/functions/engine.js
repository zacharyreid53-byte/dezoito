// Board geometry. Unit cells (c,r) on a 2h x 2h grid with the corners cut off (h=3 junior, h=4 classic and XL).
// w is the width of the flat edges in squares: 1, or 2 on XL, whose corners are cut less. LV: see generate().
// Each cell is split by a diagonal. A triangle is named by its right-angle corner: 0 UL, 1 UR, 2 LL, 3 LR.
function geometry(h,w,LV){const T=[],at={},SQ=[],DI=[],by={},N=2*h;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const k of (c+r+h+w)%2?[0,3]:[1,2]){
    const x=c+(k&1),y=r+(k>>1),dx=k&1?-1:1,dy=k&2?-1:1;       // right angle at (x,y), legs go dx,dy
    if(Math.abs(c+.5+dx*-.17-h)+Math.abs(r+.5+dy*-.17-h)>h+w)continue; // outside the octagon
    at[[c,r,k]]=T.length;T.push({c,r,k,x,y,dx,dy,sq:[],di:0});
  }
  for(let y=1;y<N;y++)for(let x=1;x<N;x++)if((x+y+h+w)%2==0&&Math.abs(x-h)+Math.abs(y-h)<h+w-1){
    const m=[];T.forEach((t,i)=>{if((t.c==x||t.c==x-1)&&(t.r==y||t.r==y-1)){m.push(i);t.sq.push(SQ.length)}});SQ.push({x,y,m});
  }
  T.forEach((t,i)=>{let k=t.x+','+t.y;if(t.y==N)k=t.x+',0';if(t.x==N)k='0,'+t.y;(by[k]=by[k]||[]).push(i)});
  for(const k in by){by[k].forEach(i=>T[i].di=DI.length);const[x,y]=k.split(',').map(Number);DI.push({x,y,m:by[k],wrap:y==0?'v':x==0?'h':''})}
  const PEER=T.map((t,i)=>[...new Set(t.sq.flatMap(s=>SQ[s].m))].filter(j=>j!=i));
  return{h,w,LV,T,at,SQ,DI,PEER}}
// Zach's levels: fewest and most numbers given at the start, and the most given in any one diamond.
const JUNIOR=geometry(3,1,[,[36,39,4],[32,35,3],[28,31,2],[24,27,2]]);
const CLASSIC=geometry(4,1,[,[48,53,4],[43,47,3],[37,41,2],[30,35,2]]);
const XL=geometry(4,2,[,[68,72,3],[59,65,3],[50,56,2],[44,48,2]]);
let B,T,at,SQ,DI,PEER,HALF,LV;
function use(b){({h:HALF,T,at,SQ,DI,PEER,LV}=B=b)}   // everything below works on the board in use
use(CLASSIC);
const bits=m=>{let n=0;while(m){m&=m-1;n++}return n},low=m=>31-Math.clz32(m&-m)+1;
const SUBS=[];for(let s=1;s<255;s++)if(bits(s)>1&&bits(s)<5)SUBS.push(s);
// One pass of a technique over candidate masks. Returns -1 contradiction, 0 nothing, 1 progress.
function singles(C){let ch=0;
  for(let i=0;i<C.length;i++){if(!C[i])return -1;if(!(C[i]&(C[i]-1)))for(const j of PEER[i])if(C[j]&C[i]){C[j]&=~C[i];ch=1;if(!C[j])return -1}}
  for(const s of SQ)for(let b=1;b<256;b<<=1){let n=0,w;for(const i of s.m)if(C[i]&b){n++;w=i}if(!n)return -1;if(n==1&&C[w]!=b){C[w]=b;ch=1}}
  return ch}
function sums(C,lastOnly){let ch=0;
  for(const d of DI){const m=d.m;if(lastOnly&&m.filter(i=>bits(C[i])>1).length>1)continue;
    const ok=[0,0,0,0];
    for(let a=1;a<9;a++)if(C[m[0]]>>a-1&1)for(let b=1;b<9;b++)if(C[m[1]]>>b-1&1&&!(a==b&&PEER[m[0]].includes(m[1])))
      for(let c=1;c<9;c++)if(C[m[2]]>>c-1&1){const e=18-a-b-c;if(e<1||e>8||!(C[m[3]]>>e-1&1))continue;
        const v=[a,b,c,e];let bad=0;for(let p=0;p<4&&!bad;p++)for(let q=p+1;q<4;q++)if(v[p]==v[q]&&PEER[m[p]].includes(m[q])){bad=1;break}
        if(!bad)for(let p=0;p<4;p++)ok[p]|=1<<v[p]-1}
    for(let p=0;p<4;p++){if(!ok[p])return -1;if(C[m[p]]!=ok[p]){C[m[p]]=ok[p];ch=1}}}
  return ch}
function subsets(C){let ch=0;
  for(const s of SQ)for(const u of SUBS){let un=0,n=bits(u);for(let p=0;p<8;p++)if(u>>p&1)un|=C[s.m[p]];
    const k=bits(un);if(k<n)return -1;if(k==n)for(let p=0;p<8;p++)if(!(u>>p&1)&&C[s.m[p]]&un){C[s.m[p]]&=~un;ch=1}}
  return ch}
const full=C=>C.every(m=>m&&!(m&(m-1)));
// tier 1: singles and last diamond cell. 2: + diamond totals. 3: + pairs, triples. 4: + trying a value.
function solve(C,tier){for(;;){
  let r=singles(C);if(r<0)return -1;if(r)continue;
  r=sums(C,1);if(r<0)return -1;if(r)continue;if(full(C))return 1;
  if(tier>1){r=sums(C);if(r<0)return -1;if(r)continue}
  if(tier>2){r=subsets(C);if(r<0)return -1;if(r)continue}
  if(tier>3){let hit=0;for(let i=0;i<C.length&&!hit;i++)if(bits(C[i])==2)for(let b=1;b<256;b<<=1)if(C[i]&b){const D=C.slice();D[i]=b;if(solve(D,2)<0){C[i]&=~b;hit=1;break}}if(hit)continue}
  return 0}}
const masks=g=>g.map(v=>v?1<<v-1:255);
// All chance in the generator goes through rnd, so a fixed seed gives every device the same puzzle.
let rnd=Math.random;
function seeded(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=a=>{for(let i=a.length;i>1;){const j=rnd()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function count(C,max=2){const r=solve(C,2);if(r<0)return 0;if(r)return 1;let w=-1,b=9;C.forEach((m,i)=>{const n=bits(m);if(n>1&&n<b){b=n;w=i}});
  let t=0;for(let v=0;v<8&&t<max;v++)if(C[w]>>v&1){const D=C.slice();D[w]=1<<v;t+=count(D,max-t)}return t}
function randomSolution(){for(;;){let left=400;
  const go=C=>{if(!left--)return null;const r=solve(C,2);if(r<0)return null;if(r)return C;let b=9,w=[];C.forEach((m,i)=>{const n=bits(m);if(n>1){if(n<b){b=n;w=[]}if(n==b)w.push(i)}});
    const i=w[rnd()*w.length|0];for(const v of shuffle([1,2,3,4,5,6,7,8]))if(C[i]>>v-1&1){const D=C.slice();D[i]=1<<v-1;const s=go(D);if(s||left<0)return s}return null};
  const s=go(Array(T.length).fill(255));if(s)return s.map(low)}}
// Cells whose number follows in one step from the clues: last cell of a diamond, or the only
// place for a number in a square, or the only number left for a cell.
function openings(g){const C=g.map((x,i)=>x?1<<x-1:PEER[i].reduce((m,j)=>g[j]?m&~(1<<g[j]-1):m,255)),o=new Set();
  g.forEach((x,i)=>{if(!x&&bits(C[i])==1)o.add(i)});
  for(const d of DI){const e=d.m.filter(i=>!g[i]);if(e.length==1)o.add(e[0])}
  for(const s of SQ)for(let b=1;b<256;b<<=1){const w=s.m.filter(i=>C[i]&b);if(w.length==1&&!g[w[0]])o.add(w[0])}
  return o.size}
// Level 4 uses the same techniques as 3 with fewer clues, so no level ever needs a guess.
const TIER=[0,1,2,3,3],OPEN=[0,3,3,2,2];
const fair=(g,level)=>openings(g)>=Math.min(OPEN[level],g.filter(x=>!x).length)&&solve(masks(g),TIER[level])==1;
const given=g=>g.filter(x=>x).length,most=g=>Math.max(...DI.map(d=>d.m.filter(i=>g[i]).length));
const inLevel=(g,level)=>{const[lo,hi,cap]=LV[level],n=given(g);return n>=lo&&n<=hi&&most(g)<=cap&&fair(g,level)};
function generate(level){const[lo,hi,cap]=LV[level];for(let tries=0;;tries++){
  const sol=randomSolution(),g=sol.slice(),goal=lo+(rnd()*(hi-lo+1)|0),easy=()=>level==2&&solve(masks(g),1)==1;let n=g.length;
  const take=i=>{const v=g[i];if(!v)return;g[i]=0;if(fair(g,level))n--;else g[i]=v},cells=shuffle(g.map((_,i)=>i));
  // First thin out every diamond to the most it may show, then take numbers away down to the goal.
  // Level 2 goes on below it, never under its fewest, while level 1's logic would still solve it.
  for(const i of cells)if(DI[T[i].di].m.filter(j=>g[j]).length>cap)take(i);
  if(most(g)>cap)continue;
  for(const i of cells){if(n<=goal&&(n<=lo||!easy()))break;take(i)}
  if(n>=lo&&n<=hi&&(tries>3||!easy()))return{level,given:g,sol}}}
// Puzzle of the day: classic board, level 2 or 3, picked from the date alone (always 2 before 2026-12-31).
// Changing anything above changes the puzzle for a given date.
const dailyLevel=date=>date<'2026-12-31'||seeded('dezoito level '+date)()<.5?2:3;
function daily(date){const l=dailyLevel(date);use(CLASSIC);rnd=seeded('dezoito '+date);try{return generate(l)}finally{rnd=Math.random}}
