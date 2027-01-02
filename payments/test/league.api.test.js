// Weekly leagues on the server: node league.api.test.js, inside the emulators, with fake-stripe.js running. Clears the database first.
const a=require('assert'),L=require('../functions/league.js'),{daily}=require('../functions/puzzle.js'),API='http://127.0.0.1:5001/demo-dz/us-central1/api/',DB='http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/',X=Date.now().toString(36);
const user=async n=>{const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:n+X+'@example.com',password:'secret1',returnSecureToken:true})}).then(r=>r.json());
 const f=(w,b={})=>fetch(API+w,{method:'POST',headers:{authorization:'Bearer '+r.idToken,'content-type':'application/json',origin:'http://127.0.0.1:8123'},body:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json()}));f.uid=r.localId;f.idToken=r.idToken;return f};
const enc=v=>v===null?{nullValue:null}:typeof v=='string'?{stringValue:v}:typeof v=='boolean'?{booleanValue:v}:typeof v=='number'?{integerValue:String(v)}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}};
const put=(p,o)=>fetch(DB+p,{method:'PATCH',headers:{authorization:'Bearer owner'},body:JSON.stringify({fields:enc(o).mapValue.fields})}).then(r=>a.equal(r.status,200)),get=p=>fetch(DB+p,{headers:{authorization:'Bearer owner'}}).then(r=>r.json());
let n=0;const ok=(t,c,x='')=>{if(!c)n++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
(async()=>{await fetch('http://127.0.0.1:8085/emulator/v1/projects/demo-dz/databases/(default)/documents',{method:'DELETE'});
 const now=Date.now(),week=L.weekOf(now),D=L.days(week),today=new Date(now-12*36e5).toISOString().slice(0,10),prev=L.weekOf(Date.parse(week+'T00:00:00Z')-864e5),P=L.days(prev);
 const res=(u,date,sec,more={})=>put(`plays/${date}_${u.uid}`,{uid:u.uid,date,done:true,sec,...sec==null?{}:{score:sec},...more});
 let r=await fetch(API+'league',{method:'POST'});ok('signed out: 401, so the page knows leagues exist',r.status==401);
 const[A,B,C,E]=await Promise.all(['a','b','c','e'].map(user));
 r=await A('league');ok('not in yet',r.in===false&&r.tier==0&&!r.rows.length&&!r.locked,r);r=await A('leaguejoin');ok('needs a name first',r.error=='name',r);
 r=await A('name',{name:'Ann '+X.slice(-4)});ok('a player without a subscription can pick a name',r.name,r);ok('the daily leaderboard stays closed to them',(await A('board',{date:today})).s==402);
 await res(A,D[0],100);r=await A('leaguejoin');ok('joining counts this week’s results so far',r.in&&r.rows.length==1&&r.rows[0].points==20&&r.rows[0].me&&r.up==0,r);
 for(const[u,nm]of[[B,'Bob '],[C,'Cat ']]){await u('name',{name:nm+X.slice(-4)});await u('leaguejoin')}
 r=await B('league');ok('no group before the first result',r.in&&!r.rows.length,r);
 // A real finish, through the same door as the game
 await B('event',{what:'start',date:today,sec:0});const cur=await get(`plays/${today}_${B.uid}`);await fetch(DB+`plays/${today}_${B.uid}?updateMask.fieldPaths=since`,{method:'PATCH',headers:{authorization:'Bearer owner'},body:JSON.stringify({fields:{since:{integerValue:String(Date.now()-300e3)}}})});
 r=await B('event',{what:'done',date:today,sec:300,val:daily(today).sol});ok('finishing puts B in the group',r.ranked,r);r=await A('league');ok('A sees both',r.rows.length==2,r.rows);
 await B('event',{what:'done',date:today,sec:300,val:daily(today).sol});ok('sent twice counts once',(await B('league')).rows.find(x=>x.me).points==(await A('league')).rows.find(x=>!x.me).points);
 await res(C,D[0],null,{why:'casual',sec:50});r=await C('league');ok('a daily that isn’t competitive earns nothing',!r.rows.length,r);
 await res(C,D[1],90);r=await C('league');ok('3 players: one moves up',r.rows.length==3&&r.up==1&&r.rows[0].move==1,r);
 const J=JSON.stringify(r);ok('no account numbers and no times are sent',![A,B,C].some(u=>J.includes(u.uid))&&!/"(sum|sec|d|uid)"/.test(J),J);
 await A('name',{name:'Anna '+X.slice(-4)});ok('a new name shows at once',(await B('league')).rows.some(x=>x.name=='Anna '+X.slice(-4)));
 r=await C('leagueleave');ok('leaving',r.in===false&&(await A('league')).rows.length==2);ok('and back',(await C('leaguejoin')).rows.length==3);
 // The week before: a full group of 12 closes, the 1st moves up, the last moves down
 const m={};for(let i=0;i<12;i++)m['bot'+i]={name:'Bot '+i,tier:1,d:{[P[0]]:100+i}};m[E.uid]={name:'Eve',tier:1,d:{[P[0]]:50}};m.last={name:'Z',tier:1,d:{[P[0]]:999}};
 await put('leaguegroups/old',{week:prev,split:true,uids:[E.uid],m});await put('league/'+E.uid,{in:true,tier:1,week:prev,group:'old',last:null});await put('subs/'+E.uid,{name:'Eve'});await put('leagueweeks/'+week,{split:true,n:30,open:{t2:1}});
 r=await E('league');ok('moved up, with last week’s result',r.tier==2&&r.last.rank==1&&r.last.of==14&&r.last.to==2&&!r.rows.length,r);r=await E('league');ok('only once',r.tier==2&&r.last.to==2,r);
 await res(E,D[0],70);r=await E('league');ok('a week with many players: groups by league',!r.mixed&&r.rows.length==1&&r.rows[0].tier==2,r);
 // 15 at most in a group, also when everyone arrives together
 const many=await Promise.all(Array.from({length:17},(_,i)=>user('m'+i)));await put('leagueweeks/'+week,{split:false,n:0,open:{all:5}});
 await Promise.all(many.map(async(u,i)=>{await put('subs/'+u.uid,{name:'Many '+i});await res(u,D[0],200+i);await u('leaguejoin')}));const all=await Promise.all(many.map(u=>u('league')));const sizes=all.map(x=>x.rows.length).sort((a,b)=>a-b);
 ok('17 at once: groups of 15 and 2',sizes[0]==2&&sizes[2]==15&&sizes[16]==15,[sizes,all.find(x=>x.s!=200)]);
 const st=[];for(const d of['league/'+A.uid,'leagueweeks/'+week,`leaguegroups/${week}_all_1`])st.push(await fetch(DB+d,{headers:{authorization:'Bearer '+A.idToken}}).then(r=>r.status));ok('the browser can’t read any of it directly',st.every(s=>s==403),st);
 r=await A('forget');ok('deleting the account',r.ok,r);const g=JSON.stringify(await get(`leaguegroups/${week}_all_1`));ok('takes the player out of the group',!g.includes(A.uid)&&!g.includes('Anna')&&g.includes(B.uid),g);
 console.log(n?n+' PROBLEMS':'all ok');process.exit(n?1:0)})().catch(e=>{console.log(e);process.exit(1)});
