// node verify.js engine.js ui.js : the practice board follows the rules, has one answer, and every guided step can be worked out from its lit part.
const f=require('fs'),e=f.readFileSync(process.argv[2],'utf8'),u=f.readFileSync(process.argv[3],'utf8'),A=require('assert');
eval(e.slice(0,e.indexOf('// Puzzle of the day'))+u.slice(u.indexOf('use(geometry(2'),u.indexOf('let val,'))+`
for(const s of SQ)A.equal(new Set(s.m.map(i=>SOL[i])).size,8);for(const d of DI)A.equal(d.m.reduce((a,i)=>a+SOL[i],0),18);
const g=SOL.map((n,i)=>BLANK.includes(i)?0:n);A.equal(count(masks(g)),1);
for(const s of STEPS){const can=[1,2,3,4,5,6,7,8].filter(n=>s.sq?s.sq.every(k=>!SQ[k].m.some(i=>g[i]==n)):DI[s.di].m.reduce((a,i)=>a+g[i],n)==18);A.deepEqual(can,[SOL[s.i]]);
  if(s.di!=null)A.equal(DI[s.di].m.filter(i=>!g[i]).length,1);g[s.i]=SOL[s.i]}
A.equal(solve(masks(g),1),1);console.log('ok')`);
