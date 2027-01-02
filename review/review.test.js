// Plays puzzles in a browser with a clock that runs fast, stops where we say, and checks what the review says about it.
// Usage: node review.test.js page.html [folder for screenshots]
const{chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright'),fs=require('fs'),http=require('http');
const page=process.argv[2],shots=process.argv[3];let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
const html=fs.readFileSync(page,'utf8').replace('return{move,ev','window.DZREVIEWBUY=e=>{e.textContent="offer"};window.RVT={go,easy,hard,state:()=>({S,g:G()}),put:(i,n)=>{S.sel=i;put(n,true)},memo:(i,n)=>{S.sel=i;S.notes=true;put(n);S.notes=false},pay:v=>{paid.review=paid.free=v}};return{move,ev');
const srv=http.createServer((q,r)=>{if(!/^\/(\?.*)?$/.test(q.url)){r.statusCode=404;return r.end()}r.setHeader('content-type','text/html');r.end(html)}).listen(0,'127.0.0.1',async()=>{
const b=await chromium.launch(),url='http://127.0.0.1:'+srv.address().port+'/';
await Promise.all([[390,664],[360,560],[844,390],[1280,800]].map(async([w,h])=>{
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2}),p=await c.newPage(),errs=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{Element.prototype.requestFullscreen=undefined});await p.clock.install({time:new Date(2027,0,4,10)});await p.goto(url);const E=(f,a)=>p.evaluate(f,a),run=s=>p.clock.runFor(s*1000);
  const rv=()=>E(()=>{const{S}=RVT.state();return Object.values(S.rv||{}).sort((a,b)=>b.at-a.at)}),begin=async()=>{await p.click('#start');await run(4)};
  // One easy step at a time, the given number of seconds each. at: extra things to do before step n.
  const play=async(sec,at={})=>{for(let n=0;;n++){if(at[n])await at[n]();const more=await E(()=>{const{g}=RVT.state();return!g.done&&g.val.includes(0)});if(!more)break;await run(sec);
    await E(()=>{const{g}=RVT.state(),v=g.val.map((x,i)=>x==g.sol[i]?x:0),s=RVT.easy(v,g.val)[0]||RVT.hard(v,g.val);RVT.put(s.i,g.sol[s.i])})}};
  await begin();let slip;
  await play(4,{5:async()=>{await run(90)},                                      // a long stop
    9:async()=>{for(let k=1;k<4;k++){await run(8);await E(k=>{const{g}=RVT.state();RVT.memo(g.val.lastIndexOf(0),k)},k)}}, // notes are not a stop
    12:async()=>{await run(5);slip=await E(()=>{const{g}=RVT.state(),i=g.val.lastIndexOf(0),n=g.sol[i]%8+1;RVT.put(i,n);return[i,n]});await run(10);await E(([i,n])=>RVT.put(i,RVT.state().g.sol[i]),slip)}, // a wrong number, fixed later
    15:async()=>{await E(()=>{const{g}=RVT.state(),i=g.val.lastIndexOf(0),r=g.sol[i];RVT.put(i,r%8+1);RVT.put(i,r)})},  // a slip of the finger
    18:async()=>{await p.click('#full');await run(300);await p.click('#start');await run(1)}});                          // a pause doesn't count
  let[o]=await rv();if(w==390)console.log(JSON.stringify({...o,z:o.z.map(z=>z.slice(0,9))}));
  ok(`${w}: solved puzzle has a review`,!!o&&o.p=='1#1');ok('long stop found: '+o.z[0][0],o.z[0][0]>=92&&o.z[0][0]<=97);ok('notes and pause are no stop',o.z.length==1);ok('one wrong number, the slip left out',Object.values(o.e).reduce((a,b)=>a+b,0)==1);
  ok('pause left out of the time: '+o.s,o.s<500);ok('every number counted '+o.b,o.b==o.w.length&&o.b==await E(()=>RVT.state().g.given.filter(x=>!x).length));
  ok('stuck step was really open',await E(z=>{const v=[...z[9]].map(Number),s=RVT.state().g.sol;return v[z[5]]==0&&s[z[5]]==z[6]&&RVT.easy(v,v).some(x=>x.i==z[5]&&x.k==z[4])},o.z[0]));
  await run(1);if(shots)await p.screenshot({path:`${shots}/won${w}.png`});ok('button after solving',await p.isVisible('#rv-open'));
  await p.click('#rv-open');await run(1);ok('free: tip and lock',await p.isVisible('.rv-tip')&&await p.isVisible('.rv-lock')&&!await p.isVisible('.rv-spot'));if(shots)await p.screenshot({path:`${shots}/free${w}.png`});
  await p.click('#rv-all');ok('free: habits locked',await p.isVisible('.rv-lock')&&!await p.isVisible('.rv-bars'));
  await E(()=>{window.DZREVIEWBUY=null});await p.click('#rv-x');await p.click('#rv-open');ok('not on sale: only the tip',await p.isVisible('.rv-tip')&&!await p.isVisible('.rv-lock')&&!await p.isVisible('#rv-tabs'));
  await E(()=>RVT.pay(true));await p.click('#rv-x');await p.click('#rv-open');await p.click('#rv-one');ok('full review',await p.isVisible('.rv-spot')&&await p.isVisible('#rv-pace'));
  await p.hover('#rv-pace');ok('chart reads out: '+await p.textContent('#rv-n1'),/^\d+ numbers? after/.test(await p.textContent('#rv-n1')));
  ok('nothing too wide',await E(()=>{const d=document.getElementById('rv');return d.scrollWidth<=d.clientWidth+1}));
  if(shots&&w!=844){await E(()=>{const d=document.getElementById('rv');d.style.maxHeight='none';d.style.height='auto'});await p.setViewportSize({width:w,height:2100});await p.screenshot({path:`${shots}/full${w}.png`});await p.setViewportSize({width:w,height:h})}
  await p.click('.rv-go');await run(1);const nm=await p.textContent('#name');ok('practice opens '+nm+' | '+await p.textContent('#msg'),!nm.includes('Puzzle 1 ')&&(await p.textContent('#msg')).includes('Practice')&&await p.isVisible('#start'));
  // Undo after a win, and Restart
  await begin();await play(3);await E(()=>document.getElementById('undo').click());await play(3);ok('solving again after undo keeps one review',(await rv()).length==2);
  await E(()=>document.getElementById('restart').click());await play(5);const R=await rv();ok('restart is a new review',R.length==3&&R[0].b==R[1].b&&R[0].s>R[1].s);
  // Restart by mistake: undo brings the record back
  if(await p.isVisible('#msg button'))await p.click('#msg button');await begin();await play(3,{6:async()=>{await E(()=>{document.getElementById('restart').click();document.getElementById('undo').click()})}});
  let q=(await rv())[0];ok('undone restart keeps the record '+q.b,q.b==q.w.length&&q.b==await E(()=>RVT.state().g.given.filter(x=>!x).length)&&!Object.keys(q.e).length);
  // Stuck behind a wrong number: it stays until nothing easy is left, then a long stop
  await p.click('#full').catch(()=>{});await E(()=>RVT.go('4#1'));await begin();
  await E(()=>{const{g}=RVT.state(),i=g.val.lastIndexOf(0);RVT.bad=i;RVT.put(i,g.sol[i]%8+1)});
  for(let n=0;n<90;n++){await run(4);if(!await E(()=>{const{g}=RVT.state(),v=g.val.map((x,i)=>x==g.sol[i]?x:0),s=RVT.easy(v,g.val)[0];if(s)RVT.put(s.i,g.sol[s.i]);return!!s}))break}
  await run(120);await E(()=>RVT.put(RVT.bad,RVT.state().g.sol[RVT.bad]));await play(4);let j=(await rv())[0];ok('wrong number in the way '+JSON.stringify(j.m),j.m.w>=120&&j.z[0][4]=='w');
  // A past daily
  await p.click('#full').catch(()=>{});await E(()=>RVT.go('p2026-12-05'));await begin();await play(4);ok('past daily',(await rv())[0].p=='p2026-12-05');
  // The daily
  await p.click('#full').catch(()=>{});await p.click('#b-d');await begin();await play(6);q=(await rv())[0];ok('daily '+q.p+' level '+q.l,q.p=='d2027-01-04'&&await p.isVisible('#rv-open'));await run(1);if(shots)await p.screenshot({path:`${shots}/daily${w}.png`});
  await p.click('#full');await run(1);if(shots)await p.screenshot({path:`${shots}/home${w}.png`});ok('home does not scroll',await E(()=>document.documentElement.scrollHeight<=innerHeight+1));
  await p.click('#b-stats');await p.click('#st-rv');await run(1);ok('habits from stats',await p.isVisible('.rv-list'));ok('daily is in the list',(await p.textContent('.rv-list')).includes('Daily, Jan 4')&&(await p.textContent('.rv-list')).includes('Past daily, Dec 5'));
  await p.reload();await p.click('#b-stats');await p.click('#st-rv');ok('kept after reload',await E(()=>RVT.state().S.rv&&Object.keys(RVT.state().S.rv).length>4));
  ok('no errors '+errs,!errs.length);await c.close()}));
await b.close();srv.close();console.log(bad?bad+' FAILED':'all good');process.exit(bad?1:0)});
