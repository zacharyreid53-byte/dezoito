// Makes the 12 fixed puzzles: node gen.js [name] [out] writes [out].json (given + sol as digit strings) and [out]-check.json for verify.py.
// Generating the biggest boards is slow, so run one process per shape and copy the best into puzzles.json.
// Don't rerun once the game is live: players' progress depends on these puzzles.
const fs=require('fs'),{prep,human}=require('./human.js'),d=__dirname+'/',eng=fs.readFileSync(d+'engine.js','utf8');
const SHAPES=new Function(fs.readFileSync(d+'shapes.js','utf8')+';return SHAPES')();
const RATIO=[0,.42,.33,.28,.24],out={},check=[],[,,only,to='puzzles']=process.argv;
for(const s of SHAPES){if(only&&s.k!=only)continue;const E=n=>new Function('SHAPE',eng+';return{T,SQ,DI,generate,openings}')({map:s.map,floor:n});
 const N=E([]).T.length,F=RATIO.map(r=>Math.round(r*N));F[5]=0;const{T,SQ,DI,generate,openings}=E(F);
 const g=prep({n:8,cells:N,H:SQ.map(q=>q.m),K:DI.map(q=>({c:q.m,t:q.total}))});let best=null,tried=0,ok=0;const end=Date.now()+45000;
 while(tried<60&&Date.now()<end){tried++;const p=generate(s.level),r=human(g,p.given);if(!r.ok||r.v.some((x,i)=>x!=p.sol[i]))continue;ok++;
  const n=p.given.filter(x=>x).length,o=openings(p.given),need=[0,3,6,7,9][s.level];if(r.hard>need)continue;const score=s.level<3?o:-n+(r.hard>=5?2:0);
  if(!best||score>best.score)best={score,p,n,o,hard:r.hard}}
 console.log(best.score,s.k.padEnd(12),'level',s.level,'cells',N,'clues',best.n,'openings',best.o,'hardest',best.hard,'| solved by logic',ok+'/'+tried);
 out[s.k]=[best.p.given.join(''),best.p.sol.join('')];check.push({l:s.k,given:best.p.given,sol:best.p.sol,rows:s.map,tri:T.map(t=>[[t.x,t.y],[t.x+t.dx,t.y],[t.x,t.y+t.dy]])})}
fs.writeFileSync(d+to+'.json',JSON.stringify(out,null,1));fs.writeFileSync(d+to+'-check.json',JSON.stringify(check));
