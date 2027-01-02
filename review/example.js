// Makes the preview's example reviews: a simulated player solves real puzzles, pausing at chosen kinds of steps. Usage: node example.js page.html out.json
const{chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright'),fs=require('fs'),http=require('http');
const html=fs.readFileSync(process.argv[2],'utf8').replace('return{move,ev','window.RVT={easy,hard,go,state:()=>({S,g:G()}),put:(i,n)=>{S.sel=i;put(n,true)},pay:()=>{paid.review=paid.free=paid.trad=true}};return{move,ev');
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(html)}).listen(0,'127.0.0.1',async()=>{const b=await chromium.launch();
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const one=async n=>{const r0=[...Array(400)].map(rnd),c=await b.newContext(),p=await c.newPage();await p.addInitScript(()=>{Element.prototype.requestFullscreen=undefined});
  await p.clock.install({time:new Date(2026,11,8+n*2,19,n*3)});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.evaluate(k=>{RVT.pay();RVT.go(k)},'2#'+(n+1));await p.click('#start');await p.clock.runFor(4000);
  const slow=1.5-n*.07;let stops=0,last=0;for(let m=0;m<130;m++){const s=await p.evaluate(()=>{const{g}=RVT.state();if(g.done)return null;const v=g.val.map((x,i)=>x==g.sol[i]?x:0),A=RVT.easy(v,g.val);return{A,i:(A.find(o=>o.k!='d')||A[0]||(w=>w>=0?{i:w}:RVT.hard(v,g.val))(g.val.findIndex((x,j)=>x&&x!=g.sol[j]))).i,kinds:A.map(o=>o.k).join('')}});if(!s)break;
    let sec=(5+r0[m]*9)*slow;if(m-last>5&&stops<4&&(s.kinds[0]=='p'||s.kinds[0]=='c'||!s.kinds||s.kinds[0]=='d'&&stops<1)){sec=(45+r0[m+150]*70)*slow;stops++;last=m}
    await p.clock.runFor(Math.round(sec)*1000);if(n%3==1&&m==20)await p.evaluate(()=>{const{g}=RVT.state(),i=g.val.lastIndexOf(0);RVT.put(i,g.sol[i]%8+1)});
    await p.evaluate(i=>{const{g}=RVT.state();if(g.val[i]==g.sol[i])i=g.val.findIndex((x,j)=>x!=g.sol[j]);RVT.put(i,g.sol[i])},s.i)}
  for(let k=0;k<9&&await p.evaluate(()=>!RVT.state().g.done);k++)await p.evaluate(()=>{const{g}=RVT.state(),i=g.val.findIndex((x,j)=>x!=g.sol[j]);RVT.put(i,g.sol[i])});
  await p.clock.runFor(1000);const o=await p.evaluate(()=>{const{S}=RVT.state();return{rv:S.rv,log:S.log,solved:S.solved}});await c.close();return o};
const all=await Promise.all([...Array(12)].map((_,n)=>one(n)));const o={rv:{},log:{},solved:{}};for(const a of all)for(const k in o)Object.assign(o[k],a[k]);
fs.writeFileSync(process.argv[3],JSON.stringify(o));console.log(Object.values(o.rv).map(r=>[r.p,r.s,JSON.stringify(r.m)].join(' ')).join('\n'));await b.close();process.exit()});
