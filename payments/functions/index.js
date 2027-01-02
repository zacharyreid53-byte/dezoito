// Dezoito's server: checks daily times, keeps the leaderboard, and handles the subscription through Stripe.
// Every ranking and every subscription status is written here. The browser can only ask.
const{onRequest}=require('firebase-functions/v2/https'),{defineSecret,defineString,defineInt}=require('firebase-functions/params');
const{initializeApp}=require('firebase-admin/app'),{getAuth}=require('firebase-admin/auth'),{getFirestore,FieldValue}=require('firebase-admin/firestore');
const{createHash,randomInt}=require('crypto'),Stripe=require('stripe'),{daily,cells}=require('./puzzle.js'),{active,clean,okDate,settle}=require('./rules.js');
initializeApp();const db=getFirestore(),KEY=defineSecret('STRIPE_KEY');
const SITES=defineString('SITES'); // where the game runs, comma-separated. Private test addresses (Firebase preview channels) are let in as well.
const PRICE=299,WAS=199,TRIAL=7; // The subscription, a month, in cents. Must match MONTH in leaderboard.js. WAS: before December 31, 2026; those subscribers keep it
const TRAD=defineInt('TRAD_PRICE',{default:499}); // Traditional 3 to 50, bought once, in cents. Must match TRAD in leaderboard.js
const EXTRA=defineInt('EXTRA_PRICE',{default:199}); // Shaped Play, bought once, in cents. Must match EXTRA in leaderboard.js
const GONE={value:()=>0}; // Not sold one by one since December 30, 2026, only with the subscription. Who bought one keeps it
// What can be bought once and kept. Each has its own yes or no on the player's record, under the same name.
const ITEMS={trad:{price:TRAD,name:'Dezoito Traditional puzzles 3 to 50',description:'Every board and level: 576 more puzzles',keep:'The puzzles stay'},
  mines:{price:GONE,name:'Dezoito Minesweeper',description:'Every board and level of Minesweeper',keep:'The game stays'},
  shapes:{price:EXTRA,name:'Dezoito Shaped Play',description:'15 games on boards of other shapes',keep:'The games stay'},
  mystery:{price:GONE,name:'Dezoito Wild Sums',description:'Every board and level of Wild Sums',keep:'The game stays'},
  color:{price:GONE,name:'Color Dezoito',description:'Every level of Color Dezoito',keep:'The game stays'}};
const apple=require('./apple.js');
const owned=d=>Object.fromEntries(Object.keys(ITEMS).map(k=>[k,!!(d[k]||d.gift||apple.owns(d,k))])),none=Object.fromEntries(Object.keys(ITEMS).flatMap(k=>[[k,false],[k+'Pay',null]]));
const fake=process.env.FUNCTIONS_EMULATOR&&process.env.STRIPE_FAKE_PORT; // tests only: a stand-in for Stripe on this machine
let st;const stripe=()=>st=st||new Stripe(KEY.value().trim(),fake?{host:'127.0.0.1',port:+fake,protocol:'http'}:{});
const gplay=require('./play.js')({db,stripe,...(fake?{call:async(url,body)=>{await db.collection('googlecalls').add({url,body});return{status:200,text:''}}}:{})});
// The Android app sends the token that Google asks for with each sale made there
const inApp=async b=>b.play==null?{}:typeof b.play=='string'&&b.play.length>10&&b.play.length<8000?{play:await gplay.begin(b.play)}:(()=>{throw new Oops('play')})();
const sites=()=>SITES.value().split(',').map(s=>s.trim().replace(/\/$/,'')),PROJECT=process.env.GCLOUD_PROJECT;
// The address the player is on, if it is one of ours: Stripe sends them back there.
const site=o=>o&&(sites().find(s=>new URL(s).origin==o)||(new RegExp(`^https://${PROJECT}--[\\w-]+\\.web\\.app$`).test(o)?o:null));
// Stripe has a test side and a live side, and nothing carries over between them. What was bought in a test never counts live.
// Username logins have a made-up address (logins.js), and Stripe must not get one. Stripe's page then asks for an address itself.
const LIVE=()=>/^(sk|rk)_live_/.test(KEY.value().trim());
async function sub(uid){const d=(await subs(uid).get()).data();return d&&!!d.live!=LIVE()?{name:d.name,gift:d.gift,maker:d.maker,apple:d.apple}:d}
// A redeem code opens everything for good, the subscription's part too. member: may use what the subscription opens.
const member=d=>!!d?.gift||active(d,Date.now())||apple.active(d,Date.now());
class Oops extends Error{constructor(code,status=400){super(code);this.status=status}}
// Purchases made in the iPhone app
const ios=apple({db,Oops,items:Object.keys(ITEMS),...(fake?{root:process.env.APPLE_TEST_ROOT}:{})});
const logins=require('./logins.js')({db,getAuth,Oops}),realEmail=logins.realEmail;
// Weekly leagues. LEAGUES_FREE: whether everyone who is signed in can join, or only subscribers.
const LEAGUES_FREE=true,leagues=require('./league.js')({db,Oops}),canLeague=d=>LEAGUES_FREE||member(d);
const subs=uid=>db.doc('subs/'+uid),play=(date,uid)=>db.doc(`plays/${date}_${uid}`);
const key=n=>n.toLowerCase().replace(/[\s_.-]/g,'');

// The result is already saved when the league hears of it, and the league reads it again at the next visit. So a failure there is only noted.
async function event(uid,b){const r=await record(uid,b);if(b.what=='done'&&r.ranked)try{const d=await sub(uid);if(canLeague(d))await leagues.sync(uid,d?.name||null)}catch(e){console.error('league',e)}return r}
async function record(uid,{what,date,sec,casual,val,wait}){
  if(!okDate(date,Date.now()))throw new Oops('date');sec=Math.max(0,Math.min(86400,+sec||0));
  const name=what=='done'?(await sub(uid))?.name||null:null,ref=play(date,uid);
  return db.runTransaction(async t=>{const now=Date.now(),p=(await t.get(ref)).data();
    if(what=='start'&&!p){t.set(ref,{uid,date,acc:0,since:now,parts:1,at:FieldValue.serverTimestamp()});return{ok:true}}
    if(!p)return{ranked:false,why:'nostart'};
    if(p.done)return{ranked:p.score!=null,why:p.why||null};
    // wait: how long ago the player finished, when the result couldn't be sent at once.
    casual=casual===true||!!p.casual; // once set it stays, even if the browser is cleared and the puzzle started over
    const run=p.since?Math.max(0,(now-p.since)/1000-(what=='done'?Math.max(0,+wait||0):0)):0;
    // Zach's rule: the daily has no Pause, so the clock runs from Start to the last number, whatever the browser says in between.
    if(what=='start')t.update(ref,{acc:p.acc+run,since:now,parts:p.parts+1,casual});
    else if(what=='resume'||what=='pause'){if(casual)t.update(ref,{casual})}
    else if(what=='help')t.update(ref,{casual:true});
    else if(what=='done'){const z=daily(date);
      if(!Array.isArray(val)||val.length!=z.sol.length||val.some((v,i)=>v!==z.sol[i]))throw new Oops('unsolved');
      const r=settle({server:p.acc+run,claim:sec,parts:p.parts,casual,blanks:cells(z)});
      t.update(ref,{done:true,since:null,casual,sec:r.sec,name,...(r.why?{why:r.why}:{score:r.score})});return{ranked:!r.why,why:r.why||null}}
    else throw new Oops('what');
    return{ok:true}})}

const count=async q=>(await q.count().get()).data().count;
const field=date=>db.collection('plays').where('date','==',date);
// How a ranked time compares with the day's other ranked times: the share of them that it beats, in percent. Equal times aren't beaten.
const beats=async(date,score,total)=>total>1?Math.floor(await count(field(date).where('score','>',score))/(total-1)*100):null;
const ENOUGH=5; // With fewer ranked times in a day, a percentage says little and would nearly give the others away
// For everyone with an account: only the percentage. The rank, the names and the times belong to the subscription (board).
async function compare(date,p,total){return p?.score==null?null:{pct:total<ENOUGH?null:await beats(date,p.score,total)}}
async function me(uid,{date}){if(!okDate(date,Date.now()))throw new Oops('date');
  const[s,n,p]=await Promise.all([sub(uid),count(field(date).where('score','>=',0)),play(date,uid).get()]),d=s||{},compared=await compare(date,p.data(),n);
  // paid: there is a real subscription, also for someone who has a code. A code's until only covers visits without a connection.
  // apple: the same for a subscription through Apple, which only Apple can change.
  const now=Date.now(),paid=active(d,now),viaApple=apple.view(d,now);
  // cents: what this player's own subscription costs a month
  return{active:member(d),paid,cents:paid?d.cents||WAS:null,apple:viaApple,gift:!!d.gift,maker:!!d.maker,name:d.name||null,status:d.status||null,until:d.gift?Math.max(d.until||0,now+30*864e5):viaApple?Math.max(viaApple.until,paid?d.until:0):d.until||null,ends:!!d.ends,trial:!d.trialUsed&&!d.apple?.trial,...owned(d),finished:n,compare:compared}}

async function board(uid,{date}){if(!/^\d{4}-\d\d-\d\d$/.test(date||''))throw new Oops('date');
  const s=(await sub(uid));if(!member(s))throw new Oops('subscribe',402);
  const q=field(date),[top,mine,total]=await Promise.all([q.orderBy('score').limit(50).get(),play(date,uid).get(),count(q.where('score','>=',0))]);
  const row=p=>({name:p.name||null,sec:p.sec,score:p.score,me:p.uid==uid}),rows=top.docs.map(d=>row(d.data()));
  rows.forEach((r,i)=>r.rank=i&&rows[i-1].score==r.score?rows[i-1].rank:i+1);
  const m=mine.data();let you=null;if(m?.score!=null){const[ahead,pct]=await Promise.all([count(q.where('score','<',m.score)),beats(date,m.score,total)]);you={...row(m),rank:1+ahead,pct}}
  return{date,total,rows,you,why:m?.why||null,mine:m?.done?m.sec:null,open:!!m&&!m.done}}

async function rename(uid,{name}){const n=clean(name);if(!n)throw new Oops('name');const s=subs(uid),want=db.doc('names/'+key(n));
  if(!canLeague(await sub(uid)))throw new Oops('subscribe',402);
  await db.runTransaction(async t=>{const[w,d]=await Promise.all([t.get(want),t.get(s)]);if(w.exists&&w.data().uid!=uid)throw new Oops('taken',409);
    const old=d.data()?.name;if(old&&key(old)!=key(n))t.delete(db.doc('names/'+key(old)));t.set(want,{uid});t.set(s,{name:n},{merge:true})});
  await eachPlay(uid,(b,r)=>b.update(r,{name:n}));await leagues.renamed(uid,n);return{name:n}}
async function eachPlay(uid,f){const all=(await db.collection('plays').where('uid','==',uid).get()).docs;
  for(let i=0;i<all.length;i+=400){const b=db.batch();all.slice(i,i+400).forEach(d=>f(b,d.ref));await b.commit()}}

// Stripe is the only source for who is subscribed. Its messages can come late or twice, so each one just triggers a fresh look.
async function refresh(uid,customer){const list=(await stripe().subscriptions.list({customer,status:'all',limit:20})).data;
  const live=list.filter(x=>['trialing','active','past_due'].includes(x.status)).sort((a,b)=>a.created-b.created);
  for(const x of live.slice(1))await stripe().subscriptions.cancel(x.id); // two checkouts finished at once: keep the first
  const x=live[0]||list.sort((a,b)=>b.created-a.created)[0];if(!x)return;
  await subs(uid).set({customer,status:x.status,until:(x.items.data[0]?.current_period_end||x.trial_end||0)*1000,ends:!!(x.cancel_at_period_end||x.cancel_at),cents:x.items.data[0]?.price?.unit_amount??WAS,trialUsed:true},{merge:true})}
// Registers this server with Stripe the first time someone goes to pay, so nobody has to do it by hand.
const EVENTS=['checkout.session.completed','charge.refunded','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid'];
const conf=()=>db.doc('config/stripe-'+(LIVE()?'live':'test'));
async function listen(){const old=(await conf().get()).data();if(old?.secret){if(old.events!=EVENTS.join()){await stripe().webhookEndpoints.update(old.id,{enabled_events:EVENTS});await conf().set({events:EVENTS.join()},{merge:true})}return}const url=`https://us-central1-${PROJECT}.cloudfunctions.net/api/stripe`;
  const w=await stripe().webhookEndpoints.create({url,enabled_events:EVENTS,description:'Dezoito'},{idempotencyKey:'hook-'+url});await conf().set({secret:w.secret,id:w.id,events:EVENTS.join()})}
async function customer(uid,email){await listen();const d=(await sub(uid));if(d?.customer)return d.customer;
  const c=await stripe().customers.create({...email?{email}:{},metadata:{uid}},{idempotencyKey:'customer-'+uid});await subs(uid).set({customer:c.id,live:LIVE(),status:null,until:null,ends:false,trialUsed:false,...none},{merge:true});return c.id}
async function subscribe(uid,b,u,home){if(apple.active(await sub(uid),Date.now()))throw new Oops('apple',409);const c=await customer(uid,realEmail(u));await refresh(uid,c);const d=(await sub(uid));
  if(active(d,Date.now()))return manage(uid,b,u,home);
  if(d.gift)throw new Oops('owned',409);
  const free=!d.trialUsed&&!d.apple?.trial,app=await inApp(b);
  const s=await stripe().checkout.sessions.create({mode:'subscription',customer:c,allowed_payment_method_types:['card'],
    line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:PRICE,recurring:{interval:'month'},product_data:{name:'Dezoito subscription',description:'Daily leaderboards, past daily puzzles, Freeplay, Climb, Beat the Bomb, Minesweeper, Wild Sums, Shaped Play and Color Dezoito'}}}],
    metadata:app,subscription_data:{metadata:{uid,...app},...(free?{trial_period_days:TRIAL}:{})},payment_method_collection:'always',
    custom_text:{submit:{message:(free?`Free for ${TRIAL} days, then $${PRICE/100} a month`:`$${PRICE/100} a month`)+' until you cancel. Cancel any time in Dezoito, under your profile icon, Manage subscription.'}},
    success_url:home+'/?subscribed=1',cancel_url:home+'/?subscribed=0'});return{url:s.url}}
async function manage(uid,b,u,home){const c=(await sub(uid))?.customer;if(!c)throw new Oops('none',404);
  const S=stripe(),had=(await S.billingPortal.configurations.list({active:true,limit:1})).data[0];
  const cf=had||await S.billingPortal.configurations.create({business_profile:{headline:'Your Dezoito subscription'},features:{subscription_cancel:{enabled:true,mode:'at_period_end'},payment_method_update:{enabled:true},invoice_history:{enabled:true}}});
  return{url:(await S.billingPortal.sessions.create({customer:c,configuration:cf.id,return_url:home+'/'})).url}}
// One payment opens an item for good. A full refund closes it again.
async function buy(uid,b,u,home){const item=b.item||'trad',it=Object.hasOwn(ITEMS,item)&&ITEMS[item];if(!it||!(it.price.value()>=50))throw new Oops('notforsale');const have=await sub(uid);if(have?.[item]||have?.gift||apple.owns(have,item))throw new Oops('owned',409);
  const c=await customer(uid,realEmail(u)),meta={uid,item,...await inApp(b)};
  const s=await stripe().checkout.sessions.create({mode:'payment',customer:c,allowed_payment_method_types:['card'],
    line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:it.price.value(),product_data:{name:it.name,description:it.description}}}],
    metadata:meta,payment_intent_data:{metadata:meta},custom_text:{submit:{message:`One-time purchase, not a subscription. ${it.keep} unlocked in your Dezoito account.`}},
    success_url:home+'/?bought='+(item=='trad'?1:item),cancel_url:home+'/?bought=0'});return{url:s.url}}
async function paid(id){const p=await stripe().paymentIntents.retrieve(id,{expand:['latest_charge']}),{uid,item}=p.metadata||{};if(!uid||!Object.hasOwn(ITEMS,item||''))return;
  const mine=(await sub(uid));if(!mine)return; // the account is gone
  if(p.status=='succeeded'&&!p.latest_charge?.refunded)await subs(uid).set({[item]:true,[item+'Pay']:id},{merge:true});
  else if(mine[item+'Pay']==id)await subs(uid).set({[item]:false},{merge:true})}
// Redeem codes. Each works once and opens everything in the account that uses it. Only a scrambled form is stored, so a code can't be read back.
// An owner's code (made with codes.sh) also lets that account make codes for others.
const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ',plain=c=>String(c??'').toUpperCase().replace(/[^A-Z0-9]/g,''),codeDoc=c=>db.doc('codes/'+createHash('sha256').update(plain(c)).digest('hex'));
async function redeem(uid,{code}){if(!/^DZ[A-Z0-9]{12}$/.test(plain(code)))throw new Oops('badcode');const ref=codeDoc(code);
  return db.runTransaction(async t=>{const c=(await t.get(ref)).data();if(!c)throw new Oops('badcode');if(c.uid&&c.uid!=uid)throw new Oops('usedcode',409);
    if(!c.uid)t.update(ref,{uid,used:FieldValue.serverTimestamp()});t.set(subs(uid),{gift:true,...(c.owner?{maker:true}:{})},{merge:true});return{ok:true}})}
async function makecode(uid){if(!(await sub(uid))?.maker)throw new Oops('notowner',403);
  const c='DZ-'+[0,1,2].map(()=>Array.from({length:4},()=>ABC[randomInt(ABC.length)]).join('')).join('-');await codeDoc(c).create({by:uid,at:FieldValue.serverTimestamp()});return{code:c}}
async function forget(uid){const d=(await sub(uid));await logins.forget(uid);await ios.forget(uid);await leagues.forget(uid);
  if(d?.customer)await stripe().customers.del(d.customer).catch(e=>{if(e.code!='resource_missing')throw e}); // also ends the subscription at once
  if(d?.name)await db.doc('names/'+key(d.name)).delete();await eachPlay(uid,(b,r)=>b.delete(r));await subs(uid).delete();return{ok:true}}

async function hook(q,r){let e;try{e=stripe().webhooks.constructEvent(q.rawBody,q.get('stripe-signature'),(await conf().get()).data().secret)}catch{return r.status(400).send('signature')}
  const o=e.data.object;if(e.type=='charge.refunded'||e.type=='checkout.session.completed'&&o.mode=='payment'){if(o.payment_intent)await paid(o.payment_intent)}
  else if(/^customer\.subscription\./.test(e.type)||e.type=='checkout.session.completed'){
    const c=await stripe().customers.retrieve(o.customer);if(!c.deleted&&c.metadata.uid)await refresh(c.metadata.uid,c.id)}
  // Last, so that what a player bought never waits for Google
  if(LIVE()||fake){if(e.type=='checkout.session.completed')await gplay.sold(o,e.created);else if(e.type=='invoice.paid')await gplay.renewed(o,e.created);else if(e.type=='charge.refunded')await gplay.refunded(o,e.created)}
  r.send('ok')}

// Before the iPhone app asks Apple for a payment: item, or nothing for the subscription.
async function applestart(uid,{item}){const d=(await sub(uid))||{};if(item!=null&&!Object.hasOwn(ITEMS,item))throw new Oops('notforsale');return ios.start(uid,item==null?member(d):owned(d)[item])}
async function league(uid){const d=await sub(uid);return canLeague(d)?leagues.view(uid,d?.name||null):{locked:true}}
async function leaguejoin(uid){const d=await sub(uid);if(!canLeague(d))throw new Oops('subscribe',402);return leagues.join(uid,d?.name)}
const DO={league,leaguejoin,leagueleave:leagues.leave,recovery:logins.recovery,applestart,applebuy:ios.buy,event,me,board,name:rename,subscribe,buy,manage,forget,redeem,makecode};
// A login can also be deleted outside the game, in Firebase itself.
exports.gone=require('firebase-functions/v1').runWith({secrets:[KEY],maxInstances:2}).auth.user().onDelete(u=>forget(u.uid));
exports.api=onRequest({secrets:[KEY],maxInstances:5,region:'us-central1'},async(q,r)=>{try{
  const what=q.path.replace(/^\/(api\/)?/,'');if(what=='stripe'&&q.method=='POST')return await hook(q,r);if(what=='apple'&&q.method=='POST'){await ios.notice(q.body||{});return r.send('ok')}
  const o=q.get('origin'),home=site(o);if(home)r.set({'Access-Control-Allow-Origin':o,Vary:'Origin','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'3600'});
  if(q.method=='OPTIONS')return r.status(204).end();if(q.method!='POST'||what!='recover'&&!Object.hasOwn(DO,what))return r.status(404).json({error:'path'});
  if(what=='recover'){let b=q.body;return r.json(await logins.recover(b&&typeof b=='object'?b:{}))} // the player has no login yet
  const m=/^Bearer (.+)$/.exec(q.get('authorization')||'');let u;try{u=await getAuth().verifyIdToken(m[1])}catch{throw new Oops('login',401)}
  // Sent while the page closes, the body arrives as plain text.
  let b=q.body;if(typeof b=='string')try{b=JSON.parse(b)}catch{throw new Oops('body')}
  r.json(await DO[what](u.uid,b||{},u,home||sites()[0]))
}catch(e){if(!(e instanceof Oops))console.error(e);r.status(e.status&&e instanceof Oops?e.status:500).json({error:e instanceof Oops?e.message:'server'})}});
