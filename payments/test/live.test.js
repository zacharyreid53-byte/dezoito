// With a live key, what was bought in test mode must not count. Run with STRIPE_KEY=sk_live_… in functions/.secret.local
const API='http://127.0.0.1:5001/demo-dz/us-central1/api/',date=new Date().toISOString().slice(0,10);let n=0;const ok=(t,c,x='')=>{if(!c)n++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
(async()=>{const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'l'+Date.now()+'@example.com',password:'secret1',returnSecureToken:true})}).then(r=>r.json());
const f=(w,b={})=>fetch(API+w,{method:'POST',headers:{authorization:'Bearer '+r.idToken,'content-type':'application/json',origin:'http://127.0.0.1:8123'},body:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json()}));
const fields={live:{booleanValue:false},customer:{stringValue:'cus_test'},status:{stringValue:'active'},until:{doubleValue:Date.now()+9e9},name:{stringValue:'Zed'},trialUsed:{booleanValue:true}};for(const k of['trad','mines','shapes','mystery'])fields[k]={booleanValue:true};
await fetch(`http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/subs/${r.localId}`,{method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},body:JSON.stringify({fields})});
let m=await f('me',{date});ok('pretend purchases closed',!m.active&&!m.trad&&!m.mines&&!m.shapes&&!m.mystery&&m.trial,m);
ok('no leaderboard, no new name',(await f('board',{date})).s==402&&(await f('name',{name:'Bob'})).s==402);
const S=await f('subscribe');ok('subscribing starts a new customer with a free month',/trial=1/.test(S.url)&&!/cus_test/.test(S.url),S);
const B=await f('buy',{item:'trad'});ok('can buy for real',!!B.url&&!/cus_test/.test(B.url),B);m=await f('me',{date});ok('still closed until paid',!m.trad&&!m.mines&&!m.active,m);console.log(n?n+' PROBLEMS':'all ok')})()
