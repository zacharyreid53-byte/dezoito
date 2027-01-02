// The server on its own: node api.test.js, inside the emulators, with fake-stripe.js running
const a=require('assert'),{daily}=require('../functions/puzzle.js'),API='http://127.0.0.1:5001/demo-dz/us-central1/api/',X=Date.now().toString(36);
const user=async n=>{const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:n+X+'@example.com',password:'secret1',returnSecureToken:true})}).then(r=>r.json());
 const f=(w,b={})=>fetch(API+w,{method:'POST',headers:{authorization:'Bearer '+r.idToken,'content-type':'application/json',origin:'http://127.0.0.1:8123'},body:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json()}));f.uid=r.localId;f.idToken=r.idToken;return f};
const S=(p)=>fetch('http://127.0.0.1:8130/test/'+p).then(r=>r.json()),date=new Date().toISOString().slice(0,10),val=daily(date).sol,wait=ms=>new Promise(f=>setTimeout(f,ms));
const set=async(uid,o)=>{const f=Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{doubleValue:v}]));const r=await fetch(`http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/plays/${date}_${uid}?${Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&')}`,{method:'PATCH',headers:{authorization:'Bearer owner'},body:JSON.stringify({fields:f})});a.equal(r.status,200)};
let n=0;const ok=(t,c,x='')=>{if(!c)n++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
(async()=>{const[A,B,C,D,E]=await Promise.all(['a','b','c','d','e'].map(user));let r;
 r=await fetch(API+'me',{method:'POST'});ok('no login refused',r.status==401);
 r=await A('board',{date});ok('board needs a subscription',r.s==402,r);r=await A('name',{name:'Ann '+X.slice(-4)});ok('a name doesn\'t, because of the free leagues',r.s==200,r);
 r=await A('event',{what:'done',date,sec:100,val});ok('done without start is unranked',r.why=='nostart',r);
 for(const u of[A,B,C,D,E])await u('event',{what:'start',date,sec:0});
 r=await A('event',{what:'done',date,sec:100,val:val.map(()=>1)});ok('wrong answer refused',r.error=='unsolved',r);
 r=await A('event',{what:'start',date:'2020-01-01'});ok('old date refused',r.error=='date',r);
 // Pretend they started a while ago
 await set(A.uid,{since:Date.now()-200e3});await set(B.uid,{since:Date.now()-300e3});await set(C.uid,{since:Date.now()-1e3});
 r=await C('event',{what:'done',date,sec:1,val});ok('impossible time unranked',r.why=='toofast',r);
 r=await A('event',{what:'done',date,sec:5,val});ok('A ranked',r.ranked,r);
 r=await A('event',{what:'done',date,sec:1,val});ok('second result ignored',r.ranked,r);
 await B('event',{what:'pause',date,sec:100});await wait(1500);await B('event',{what:'resume',date,sec:100});r=await B('event',{what:'done',date,sec:100,val});ok('B ranked',r.ranked,r);
 // Help used: the time is kept but never ranked, even after a fresh start that claims otherwise
 for(const u of[D,E])await set(u.uid,{since:Date.now()-100e3});
 r=await D('event',{what:'done',date,sec:100,casual:true,val});ok('helped solve unranked',!r.ranked&&r.why=='casual',r);
 await E('event',{what:'pause',date,sec:100,casual:true});await E('event',{what:'start',date,sec:0});r=await E('event',{what:'done',date,sec:100,casual:false,val});ok('and stays so after starting over',r.why=='casual',r);
 r=await A('me',{date});ok('counts finishers',r.finished==2&&!r.active&&r.trial,r);
 const pay=async u=>{const s=await u('subscribe');const q=new URL(s.url).searchParams;return S(`pay?c=${q.get('c')}&trial=${q.get('trial')}`)};
 const pa=await pay(A);ok('Stripe message accepted',pa.hook==200,pa);r=await A('me',{date});ok('A is on the free trial, at $2.99',r.active&&r.status=='trialing'&&!r.trial&&r.cents==299,r);{const v={items:{data:[{current_period_end:Date.now()/1000+20*86400|0,price:{unit_amount:199}}]}};await S(`set?id=${pa.id}&v=${encodeURIComponent(JSON.stringify(v))}`);r=await A('me',{date});ok('who subscribed at $1.99 keeps it',r.cents==199,r)}
 const we=(await S('seen')).filter(x=>x[1]=='/v1/webhook_endpoints');ok('server registers itself with Stripe, once',we.length==1&&we[0][2].url.endsWith('/api/stripe'),we);
 const co=(await S('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2];ok('checkout: $2.99 monthly, 7 days free',co['line_items[0][price_data][unit_amount]']=='299'&&co['custom_text[submit][message]'].includes('$2.99')&&co['line_items[0][price_data][recurring][interval]']=='month'&&co['subscription_data[trial_period_days]']=='7'&&co.success_url.startsWith('http://127.0.0.1:8123/s/'),co);
 r=await A('board',{date});ok('A sees 2 ranked, is 1st with the server\'s time',r.total==2&&r.you.rank==1&&r.you.sec>=200&&r.you.sec<205,r);ok('leaving doesn\'t stop the clock',r.rows[1].sec>=300&&r.rows[1].sec<306,r.rows);ok('nobody\'s id is sent',!JSON.stringify(r).includes(B.uid)&&!JSON.stringify(r).includes('@'));
 r=await A('name',{name:'Ann '+X.slice(-4)});ok('name saved',r.name,r);r=await A('board',{date});ok('name on the board',r.rows[0].name=='Ann '+X.slice(-4),r.rows);
 await pay(B);r=await B('name',{name:'ANN_'+X.slice(-4)});ok('look-alike name refused',r.error=='taken',r);
 r=await A('subscribe');ok('subscribed player goes to manage',r.url?.includes('portal'),r);
 await pay(D);r=await D('board',{date});ok('own unranked time shown, not in the list',r.mine==100&&r.why=='casual'&&!r.you&&r.total==2,r);
 const c=(await S('subs'))[pa.id].customer;const p2=await S(`pay?c=${c}&trial=0`);r=(await S('subs'))[p2.id];ok('second subscription cancelled',r.status=='canceled'&&(await A('me',{date})).active,r);
 await S(`set?id=${pa.id}&v=${encodeURIComponent('{"cancel_at_period_end":true}')}`);r=await A('me',{date});ok('cancelled but still open',r.active&&r.ends,r);
 await S(`set?id=${pa.id}&v=${encodeURIComponent('{"status":"canceled"}')}`);r=await A('me',{date});ok('ended: locked, no second free trial',!r.active&&!r.trial&&(await A('board',{date})).s==402,r);
 await A('subscribe');ok('second checkout has no trial',!(await S('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2]['subscription_data[trial_period_days]']);
 // One-time purchase
 r=await E('buy');ok('buy goes to checkout',r.url?.includes('/buy?'),r);const bo=(await S('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2];ok('one payment, no subscription',bo.mode=='payment'&&bo['line_items[0][price_data][unit_amount]']=='499'&&!bo['line_items[0][price_data][recurring][interval]'],bo);ok('nothing opens before paying',!(await E('me',{date})).trad);
 const q=new URL(r.url).searchParams,py=await S(`buy?uid=${q.get('uid')}&c=${q.get('c')}`);r=await E('me',{date});ok('paid: Traditional opens, subscription doesn\'t',r.trad&&!r.active,r);ok('can\'t pay twice',(await E('buy')).error=='owned');
 await S('refund?id='+py.id);r=await E('me',{date});ok('refunded: closed again',!r.trad,r);ok('a subscription doesn\'t open Traditional',!(await D('me',{date})).trad);
 // Of the Arcade games only Shaped Play is still sold. Who bought one keeps it, until a refund, and never gets another with it
 {r=await E('buy',{item:'shapes'});const e=(await S('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2];ok('Shaped Play: $1.99, its own item',r.url&&e['line_items[0][price_data][unit_amount]']=='199'&&e['metadata[item]']=='shapes'&&e.success_url.endsWith('bought=shapes'),e)}
 for(const it of ['color','mines','mystery'])ok(it+' is no longer sold',(await E('buy',{item:it})).error=='notforsale');
 const pb=await S(`buy?item=shapes&uid=${q.get('uid')}&c=${q.get('c')}`);r=await E('me',{date});ok('an earlier purchase stays: only Shaped Play',r.shapes&&!r.trad&&!r.mines&&!r.active,r);
 for(const it of ['mines','mystery','color']){const x=await S(`buy?item=${it}&uid=${q.get('uid')}&c=${q.get('c')}`);r=await E('me',{date});ok(it+' too',r[it]&&!r.trad&&!r.active,r);await S('refund?id='+x.id);r=await E('me',{date});ok(it+' closes after a refund',!r[it]&&r.shapes,r)}
 await S('refund?id='+pb.id);r=await E('me',{date});ok('Shaped Play refunded: closed again',!r.shapes,r);ok('unknown items refused',(await E('buy',{item:'constructor'})).error=='notforsale'&&(await E('buy',{item:'x'})).error=='notforsale');
 // Bought in the Android app: Google hears about it. Bought on the website: it doesn't.
 {const G=()=>fetch('http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/googlecalls',{headers:{authorization:'Bearer owner'}}).then(r=>r.json()).then(j=>(j.documents||[]).length),n0=await G();
  ok('a bad token is refused',(await E('buy',{play:'x'})).error=='play');r=await E('buy',{play:'google-token-1234'});const e=(await S('seen')).filter(x=>x[1]=='/v1/checkout/sessions').at(-1)[2],id=e['metadata[play]'];ok('app sale carries its number',/^[0-9a-f]{24}$/.test(id)&&e['payment_intent_data[metadata][play]']==id&&!JSON.stringify(e).includes('google-token'),e);
  const x=await S(`buy?uid=${q.get('uid')}&c=${q.get('c')}&play=${id}`);ok('reported to Google Play',x.hook==200&&(await G())==n0+1&&(await E('me',{date})).trad,x);await S(`buy?item=color&uid=${q.get('uid')}&c=${q.get('c')}`);ok('a website sale is not',(await G())==n0+1);}
 r=await fetch(API+'stripe',{method:'POST',headers:{'stripe-signature':'t=1,v1=bad'},body:'{}'});ok('forged Stripe message refused',r.status==400);
 const dox=['subs/'+A.uid,`plays/${date}_${A.uid}`,'names/ann'],st=[];for(const d of dox)st.push(await fetch('http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/'+d,{headers:{authorization:'Bearer '+A.idToken}}).then(r=>r.status));
 for(const m of['PATCH'])st.push(await fetch('http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/subs/'+A.uid,{method:m,headers:{authorization:'Bearer '+A.idToken},body:'{"fields":{"status":{"stringValue":"active"}}}'}).then(r=>r.status));
 ok('browser can\'t read or write any of it',st.every(s=>s==403),st);
 // Redeem codes: an owner's code, codes for others, one use each
 const hash=c=>require('crypto').createHash('sha256').update(c.replace(/-/g,'')).digest('hex'),[F,G,H]=await Promise.all(['f','g','h'].map(user)),own='DZ-OWNE-R234-5678';
 await fetch(`http://127.0.0.1:8085/v1/projects/demo-dz/databases/(default)/documents/codes/${hash(own)}`,{method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},body:JSON.stringify({fields:{owner:{booleanValue:true}}})});
 ok('wrong codes refused',(await F('redeem',{code:'DZ-AAAA-AAAA-AAAA'})).error=='badcode'&&(await F('redeem',{})).error=='badcode'&&(await F('redeem',{code:{a:1}})).error=='badcode');ok('only an owner makes codes',(await F('makecode')).error=='notowner');
 r=await F('redeem',{code:own.toLowerCase()});const fm=await F('me',{date});ok('the owner has everything',r.ok&&fm.active&&fm.gift&&fm.maker&&!fm.paid&&['trad','mines','shapes','mystery','color'].every(k=>fm[k])&&fm.until>Date.now(),fm);ok('and the leaderboard',(await F('board',{date})).s==200);
 ok('using it again is fine for the same player',(await F('redeem',{code:own})).ok);ok('but not for another',(await G('redeem',{code:own})).error=='usedcode');
 const c1=(await F('makecode')).code;ok('code looks right',/^DZ(-[2-9A-HJ-NP-Z]{4}){3}$/.test(c1),c1);const two=await Promise.all([G('redeem',{code:c1}),H('redeem',{code:c1})]);ok('two at once: one wins',two.filter(x=>x.ok).length==1&&two.filter(x=>x.error=='usedcode').length==1,two);
 const W=two[0].ok?G:H,L=two[0].ok?H:G;r=await W('me',{date});ok('a friend has everything but can\'t make codes',r.active&&r.trad&&r.color&&!r.maker&&(await W('makecode')).error=='notowner',r);r=await L('me',{date});ok('the other has nothing',!r.active&&!r.trad&&!r.gift,r);
 ok('nothing left to pay',(await W('buy')).error=='owned'&&(await W('subscribe')).error=='owned');
 r=await W('forget');r=await W('me',{date});ok('deleting the account ends it',!r.active&&!r.gift,r);
 r=await B('forget');ok('forget works',r.ok,r);r=await B('me',{date});ok('B is gone',r.finished==1&&!r.active&&Object.values(await S('subs')).filter(s=>s.status!='canceled').length==1,r);
 await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:delete?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken:A.idToken})});await wait(4000);r=await C('me',{date});ok('login deleted elsewhere clears scores',r.finished==0,r);
 console.log(n?n+' PROBLEMS':'all ok');process.exit(n?1:0)})().catch(e=>{console.log(e);process.exit(1)});
