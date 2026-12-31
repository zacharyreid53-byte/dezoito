// node verify.js engine.js [games]: plays whole games on every board and level, some with wrong numbers filled in, and checks every bomb:
// it lands on an empty triangle, logic from the right numbers alone gives its number, and that number is right.
const fs=require('fs');eval((fs.readFileSync(process.argv[2],'utf8')+fs.readFileSync(__dirname+'/bomb.js','utf8')).replace(/^(const|let) /gm,'var '));
for(const b of 'jc')for(const l of [1,2,3,4]){use(b=='j'?JUNIOR:CLASSIC);const far={},fs=[];let bombs=0,none=0;
  for(let q=0;q<(+process.argv[3]||40);q++){const p=generate(l),g={val:p.given.slice(),sol:p.sol},all=p.given.filter(n=>!n).length;
    for(;;){if(!g.val.includes(0)){const w=g.val.map((n,i)=>i).filter(i=>g.val[i]!=g.sol[i]);if(!w.length)break;for(const i of w)g.val[i]=0}
      const a=aim(g,l);if(!a||g.val[a.i]||a.n!=g.sol[a.i])throw Error(b+l+' bad bomb '+JSON.stringify(a));
      const k=ready(g.val.map((n,i)=>n==g.sol[i]?n:0));for(const[i,x]of k)if(x.n!=g.sol[i])throw Error('wrong reason');if(a.d==1&&!k.has(a.i))throw Error('not one step');
      if(a.d>REACH[l])none++;bombs++;far[a.d]=(far[a.d]||0)+1;fs.push(fuse(l,a.d,1-g.val.filter(n=>!n).length/all));g.val[a.i]=g.sol[a.i];
      if(q%2&&Math.random()<.4){const e=g.val.map((n,i)=>i).filter(i=>!g.val[i]);if(e.length){const i=e[Math.random()*e.length|0];g.val[i]=Math.random()<.5?g.sol[i]:1+Math.random()*8|0}}}}
  console.log(b,l,'ok, bombs',bombs,'steps away',JSON.stringify(far),'past reach',none,'fuse',Math.min(...fs)+'-'+Math.max(...fs)+'s')}
