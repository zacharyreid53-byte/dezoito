// Usage: node account.test.mjs patched-merge.mjs
const{merge,pack,text}=await import(process.argv[2]);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
const mk=(n,o=0)=>Object.fromEntries([...Array(n)].map((_,i)=>['g'+(i+o),{p:'1#1',l:'1',at:1e12+i+o,s:9,b:40,w:Array(60).fill(500),k:{d:[9,99]},m:{d:60},e:{},h:0,z:[1,2,3].map(()=>[90,10,5,1,'d',5,7,3,0,'1'.repeat(112)])}]));
const a={slots:{},rv:mk(400)},b={slots:{},rv:mk(400,300)},x=merge(a,b),y=merge(b,a);
ok('both devices settle on the same',text(x.rv)==text(y.rv));ok('newest 500',Object.keys(x.rv).length==500&&x.rv.g699&&!x.rv.g100);ok('30 with pictures',Object.values(x.rv).filter(r=>r.z).length==30);
ok('stable',text(merge(x,y).rv)==text(x.rv));ok('older saves without reviews',text(merge({slots:{}},{slots:{}}).rv)=='{}'&&!!merge(a,{slots:{}}).rv.g399);
const log=Object.fromEntries([...Array(2000)].map((_,i)=>['m1abcdefgh'+i,['d2026-12-29',1767000000000,3600,10,10,10,1,1,1]])),n=JSON.stringify(pack({...x,log,slots:{}})).length;ok('fits an account with a full history: '+n,n<450000);
const s={rv:x.rv,slots:{a:{started:true}}};ok('sent with the account',!!pack(s).rv.g699);process.exit(bad?1:0);
