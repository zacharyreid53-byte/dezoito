// node verify.js engine.js [games]: plays whole games on every board and level and checks every bomb: it lands on an empty cell, one step from
// the numbers on the board gives its number, that number is right, and a separate check of the step's reason agrees.
const fs=require('fs');eval((fs.readFileSync(process.argv[2],'utf8')+fs.readFileSync(__dirname+'/bomb.js','utf8')).replace(/^(const|let) /gm,'var '));
// Shares nothing with ready(): tries all eight numbers against the rules, within the shown square or diamond only.
const fits=(v,i,n)=>!SQ.some(s=>s.m.includes(i)&&s.m.some(j=>v[j]==n));
function sure(v,i,x){const s=x.in[0].m;if(x.k==1)return s.filter(j=>!v[j]).join()==i&&s.reduce((a,j)=>a+v[j],0)+x.n==18;
  if(x.k==2)return[1,2,3,4,5,6,7,8].filter(n=>fits(v,i,n)).join()==x.n;return s.filter(j=>!v[j]&&fits(v,j,x.n)).join()==i&&!s.some(j=>v[j]==x.n)}
for(const b of 'jc')for(const l of [1,2,3,4]){use(b=='j'?JUNIOR:CLASSIC);const kind=[0,0,0,0],fs=[],gs=[];let ms=0,bombs=0;
  for(let q=0;q<(+process.argv[3]||60);q++){const t=Date.now(),p=bombPuzzle(b,l),v=p.given.slice(),all=v.filter(n=>!n).length;ms=Math.max(ms,Date.now()-t);gs.push(v.length-all);
    if(!SQ.every(s=>new Set(s.m.map(i=>p.sol[i])).size==8)||!DI.every(d=>sum(p.sol,d)==18))throw Error('solution');
    while(v.includes(0)){const a=aim(v,l);if(!a||v[a.i]||a.n!=p.sol[a.i]||!sure(v,a.i,a)||l==1&&a.k>2)throw Error(b+l+' bad bomb '+JSON.stringify(a));bombs++;kind[a.k]++;fs.push(fuse(l,a.k,1-v.filter(n=>!n).length/all));v[a.i]=a.n}}
  console.log(b,l,'ok, bombs',bombs,'given',Math.min(...gs)+'-'+Math.max(...gs),'last of a diamond',kind[1],'only number left',kind[2],'only place',kind[3],'fuse',Math.min(...fs)+'-'+Math.max(...fs)+'s, slowest puzzle',ms,'ms')}
