// The leagues' sums on their own: node league.test.js
const L=require('../functions/league.js'),a=require('assert'),T=s=>Date.parse(s);
// A week changes on Monday at noon UTC
a.equal(L.weekOf(T('2027-01-04T11:59:59Z')),'2026-12-28');a.equal(L.weekOf(T('2027-01-04T12:00:00Z')),'2027-01-04');a.equal(L.weekOf(T('2027-01-10T23:00:00Z')),'2027-01-04');
a.deepEqual([L.days('2026-12-28')[0],L.days('2026-12-28')[6]],['2026-12-28','2027-01-03']);a.equal(L.closes('2026-12-28'),T('2027-01-04T12:00:00Z'));
const p=(tier,...s)=>({name:null,tier,d:Object.fromEntries(s.map((x,i)=>['d'+i,x]).filter(x=>x[1]))});
let t=L.table({a:p(0,100,200),b:p(0,50),c:p(0,100,300)});
a.deepEqual(t.map(r=>[r.uid,r.points,r.rank,r.move]),[['a',39,1,1],['c',38,2,0],['b',20,3,0]]); // a and c share second place on the first day
t=L.table({a:p(0,100,50),b:p(0,50,120)});a.deepEqual(t.map(r=>[r.uid,r.points,r.move]),[['a',39,0],['b',39,0]]); // equal points: the faster average leads; 2 players: nobody moves
const many=n=>Object.fromEntries(Array.from({length:n},(_,i)=>['u'+String(i).padStart(2,'0'),p(i%2?0:4,100+i)]));
t=L.table(many(15));a.deepEqual(t.map(r=>r.move),[0,1,0,0,0,0,0,0,0,0,0,0,-1,0,-1]); // the top league has nothing above it, the first nothing below
a.deepEqual(t.slice(9).map(r=>r.points),[11,10,10,10,10,10]);a.deepEqual(L.table({}),[]);
console.log('league ok');
