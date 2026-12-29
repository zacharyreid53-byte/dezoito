const r=require('../functions/rules.js'),p=require('../functions/puzzle.js'),a=require('assert'),T=Date.parse('2026-12-29T18:00:00Z');
a.deepEqual(r.settle({server:103,claim:100,parts:1,blanks:40}),{sec:100,score:100});
a.equal(r.settle({server:300,claim:20,parts:1,blanks:40}).sec,300);
a.equal(r.settle({server:300,claim:310,parts:1,blanks:40}).sec,310);
a.equal(r.settle({server:10,claim:10,parts:1,blanks:40}).why,'toofast');
a.deepEqual(['2026-12-26','2026-12-28','2026-12-29','2026-12-30','2026-12-31','x'].map(d=>r.okDate(d,T)),[false,true,true,true,false,false]);
for(const n of['Zach R','José','Hancock','Grape Ape','Ana.'])a.equal(r.clean(n),n);
for(const n of['a','sh1t head','ad-min','<b>hey','x'.repeat(17),'dick',null])a.equal(r.clean(n),null);
a.ok(r.active({status:'trialing',until:T},T-1)&&!r.active({status:'canceled',until:T+9e9},T)&&!r.active({status:'active',until:T-4*864e5},T)&&!r.active(null,T));
a.deepEqual(r.settle({server:103,claim:100,parts:1,casual:true,blanks:40}),{sec:100,why:'casual'});
console.log('rules ok')
