// Apple's purchases on the real server code: node apple.api.test.js, inside the emulators, with fake-stripe.js running.
// The server must run with APPLE_TEST_ROOT and this test with APPLE_SIGNER, both from make-signer.js.
const S=require('./make-signer.js').load(process.env.APPLE_SIGNER),API='http://127.0.0.1:5001/demo-dz/us-central1/api/',X=Date.now().toString(36),D=864e5,date=new Date().toISOString().slice(0,10);
const user=async n=>{const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:n+X+'@example.com',password:'secret1',returnSecureToken:true})}).then(r=>r.json());
 const f=(w,b={})=>fetch(API+w,{method:'POST',headers:{authorization:'Bearer '+r.idToken,'content-type':'application/json',origin:'http://127.0.0.1:8123'},body:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json()}));f.uid=r.localId;return f};
const T=p=>fetch('http://127.0.0.1:8130/test/'+p).then(r=>r.json());let bad=0,n=Date.now();const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x))};
const tx=(k,owner,o={})=>{const id=String(++n);return{bundleId:'app.web.dezoito',productId:'app.web.dezoito.'+k,transactionId:id,originalTransactionId:id,appAccountToken:owner,environment:'Sandbox',signedDate:Date.now(),purchaseDate:Date.now(),...k=='monthly'?{expiresDate:Date.now()+30*D}:{},...o}};
const tell=(type,t,renewal)=>fetch(API+'apple',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({signedPayload:S.sign({notificationType:type,signedDate:Date.now(),data:{bundleId:'app.web.dezoito',environment:t.environment,signedTransactionInfo:S.sign(t),...renewal?{signedRenewalInfo:S.sign({signedDate:Date.now(),...renewal})}:{}}})})}).then(r=>r.status);
(async()=>{const[A,B,C,E]=await Promise.all(['pa','pb','pc','pe'].map(user)),me=u=>u('me',{date});let r;
 const a=(await A('applestart',{item:'mines'})).owner;ok('a number for the player',/^[0-9a-f-]{36}$/.test(a),a);
 const t=tx('mines',a);r=await A('applebuy',{jws:S.sign(t)});ok('the proof is taken',r.item=='mines',r);r=await me(A);ok('only Minesweeper opens',r.mines&&!r.trad&&!r.active,r);
 ok('sending it twice is fine',(await A('applebuy',{jws:S.sign(t)})).item=='mines');ok('it can’t be bought twice, at Apple or Stripe',(await A('applestart',{item:'mines'})).error=='owned'&&(await A('buy',{item:'mines'})).error=='owned');
 r=await B('applebuy',{jws:S.sign(t)});ok('someone else can’t use it',r.s==409&&r.error=='otherlogin'&&!(await me(B)).mines,r);
 r=await B('applebuy',{jws:S.sign(tx('trad',a))});ok('nor one that carries another player’s number',r.error=='otherlogin'&&!(await me(B)).trad,r);
 ok('made-up proofs are refused',(await B('applebuy',{jws:'a.b.c'})).error=='proof'&&(await B('applebuy',{})).error=='proof'&&(await B('applebuy',{jws:S.sign(tx('gold'))})).error=='proof'&&(await B('applebuy',{jws:S.sign(tx('trad',undefined,{bundleId:'other.app'}))})).error=='proof'&&(await B('applebuy',{jws:S.sign(tx('trad',undefined,{environment:'Xcode'}))})).error=='proof');
 ok('unknown items are refused',(await B('applestart',{item:'constructor'})).error=='notforsale');
 // Then something through Stripe: neither may wipe the other
 r=await A('buy',{item:'color'});const q=new URL(r.url).searchParams,p=await T(`buy?item=color&uid=${q.get('uid')}&c=${q.get('c')}`);r=await me(A);ok('Apple’s and Stripe’s purchases side by side',r.mines&&r.color,r);await T('refund?id='+p.id);r=await me(A);ok('a Stripe refund leaves Apple’s alone',r.mines&&!r.color,r);
 ok('Apple reports a refund',await tell('REFUND',{...t,signedDate:Date.now(),revocationDate:Date.now()})==200&&!(await me(A)).mines);
 // The subscription. Apple's message comes before the app's
 const b=(await B('applestart')).owner,m=tx('monthly',b);ok('Apple’s own message is enough',await tell('SUBSCRIBED',m)==200&&(await me(B)).active);await B('applebuy',{jws:S.sign(m)});
 r=await me(B);ok('active through Apple, not through Stripe',r.active&&!r.paid&&r.apple?.until==m.expiresDate&&r.until==m.expiresDate&&!r.trial,r);ok('the leaderboard opens',(await B('board',{date})).s==200);
 r=await B('subscribe');ok('no second subscription at Stripe',r.error=='apple',r);ok('nor at Apple',(await B('applestart')).error=='owned');
 await tell('DID_CHANGE_RENEWAL_STATUS',m,{autoRenewStatus:0});r=await me(B);ok('cancelled: says when it ends',r.active&&r.apple.ends,r);
 const m2={...m,transactionId:String(++n),expiresDate:m.expiresDate+30*D,signedDate:Date.now()};await tell('DID_RENEW',m2,{autoRenewStatus:1});r=await me(B);ok('renewed: a month longer',r.apple?.until==m2.expiresDate&&!r.apple.ends,r);
 await tell('EXPIRED',{...m2,expiresDate:Date.now()-1,signedDate:Date.now()},{autoRenewStatus:0});r=await me(B);ok('expired: closed',!r.active&&(await B('board',{date})).s==402,r);
 await B('subscribe');ok('Stripe gives no second free trial',!(await T('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2]['subscription_data[trial_period_days]']);
 // A Stripe subscriber is not sold another one by Apple
 r=await C('subscribe');{const q=new URL(r.url).searchParams;await T(`pay?c=${q.get('c')}&trial=1`)}ok('subscribed at Stripe: none from Apple',(await C('applestart')).error=='owned');
 // Forged and foreign messages
 r=await fetch(API+'apple',{method:'POST',headers:{'content-type':'application/json'},body:'{"signedPayload":"a.b.c"}'});ok('a forged message is refused',r.status==400);ok('a purchase nobody here made is ignored',await tell('REFUND',tx('trad'))==200);
 // Deleting the account, then restoring in a new one
 const e=(await E('applestart',{item:'trad'})).owner,te=tx('trad',e);await E('applebuy',{jws:S.sign(te)});ok('forget works',(await E('forget')).ok&&!(await me(E)).trad);const F=await user('pf');r=await F('applebuy',{jws:S.sign(te)});ok('a new account can restore it',r.item=='trad'&&(await me(F)).trad,r);
 // A proof from before a refund opens nothing in another account, whether the refund came before or after the account was deleted
 for(const late of[false,true]){const G=await user('pg'+late),H=await user('ph'+late),g=(await G('applestart',{item:'trad'})).owner,tg=tx('trad',g),sg=tx('monthly',g),back=o=>tell('REFUND',{...o,signedDate:Date.now()+1000,revocationDate:Date.now()});await G('applebuy',{jws:S.sign(tg)});await G('applebuy',{jws:S.sign(sg)});
  r=await me(G);ok('bought both',r.trad&&r.active,r);if(late)await G('forget');await back(tg);await back(sg);if(!late)await G('forget');
  await H('applebuy',{jws:S.sign(tg)});await H('applebuy',{jws:S.sign(sg)});r=await me(H);ok('an old proof opens nothing after a refund'+(late?' that came after deleting':''),!r.trad&&!r.active,r);
  await H('applebuy',{jws:S.sign({...tg,signedDate:Date.now()+2000})});ok('a refund that Apple took back opens it again',(await me(H)).trad)}
 // One Apple account, two players: the second subscribes after the first one's ran out. Apple keeps the subscription's number
 for(const first of['app','message']){const I=await user('pi'+first),J=await user('pj'+first),i=(await I('applestart')).owner,j=(await J('applestart')).owner,ti=tx('monthly',i,{purchaseDate:Date.now()-40*D,expiresDate:Date.now()-10*D});await I('applebuy',{jws:S.sign(ti)});
  const tj=tx('monthly',j,{originalTransactionId:ti.originalTransactionId});if(first=='app'){r=await J('applebuy',{jws:S.sign(tj)});ok('the second player’s payment is taken',r.item=='monthly',r)}else await tell('SUBSCRIBED',tj,{autoRenewStatus:1});
  ok('and opens the second player’s account, not the first’s',(await me(J)).active&&!(await me(I)).active);r=await I('applebuy',{jws:S.sign(ti)});ok('the first one’s old proof doesn’t take it back',r.error=='otherlogin'&&(await me(J)).active,r);
  const more=tx('monthly',i,{originalTransactionId:ti.originalTransactionId});r=await I('applebuy',{jws:S.sign(more)});ok('it doesn’t move while it runs',r.error=='otherlogin'&&(await me(J)).active,r)}
 for(const d of['subs/'+A.uid,'appleids/'+a,'applebuys/'+t.originalTransactionId]){const s=await fetch('http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/'+d).then(r=>r.status);if(s!=403)ok('browsers can’t read '+d,false,s)}
 console.log(bad?bad+' PROBLEMS':'all ok');process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
