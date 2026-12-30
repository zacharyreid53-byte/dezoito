// What players buy in the iPhone app (ios/). Apple takes the payment and signs a proof; this checks the proof and writes down what it
// opens, in a field of its own, subs/{uid}.apple, which nothing from Stripe ever touches:
//   {items:{mines:{id,at,off,test}}, sub:{id,tx,until,at,ends,endsAt,test}, trial:true}
// The proof arrives twice: from the app right after paying (applebuy), and from Apple itself (/api/apple), which also reports renewals,
// cancellations and refunds. Either may come first, late, or more than once.
// appleids/{number} says which player a number signed into a purchase stands for. applebuys/{purchase} ties a purchase to one player,
// {uid,off:{payment:date}}, and remembers what Apple paid back, also after the player is gone: a proof from before a refund never opens anything again.
const{X509Certificate,createHash,verify}=require('crypto');
const APP='app.web.dezoito',MONTHLY='monthly',GRACE=3*864e5;
// Apple Root CA - G3, https://www.apple.com/certificateauthority/ (SHA-256 of the certificate). .github/workflows/ios.yml compares it with Apple's file.
const ROOT='63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';
// Marks that Apple puts in the certificates it signs App Store data with: 1.2.840.113635.100.6.11.1 and 1.2.840.113635.100.6.2.1
const LEAF=Buffer.from('060a2a864886f76364060b01','hex'),MIDDLE=Buffer.from('060a2a864886f76364060201','hex');
class Bad extends Error{}
const json=s=>JSON.parse(Buffer.from(s,'base64url').toString('utf8'));
// Opens something Apple signed, or throws Bad. root: tests only.
function open(jws,root=ROOT){try{
  const p=typeof jws=='string'&&jws.length<60000?jws.split('.'):[];if(p.length!=3)throw 0;
  const h=json(p[0]),body=json(p[1]);if(h.alg!='ES256'||!Array.isArray(h.x5c)||h.x5c.length!=3)throw 0;
  const[leaf,mid,top]=h.x5c.map(c=>new X509Certificate(Buffer.from(c,'base64')));
  if(createHash('sha256').update(top.raw).digest('hex')!=root)throw 0;
  if(!mid.ca||!mid.checkIssued(top)||!mid.verify(top.publicKey)||!leaf.checkIssued(mid)||!leaf.verify(mid.publicKey))throw 0;
  if(!leaf.raw.includes(LEAF)||!mid.raw.includes(MIDDLE))throw 0;
  const when=+body.signedDate;if(!(when>0)||when>Date.now()+3e5)throw 0;
  for(const c of[leaf,mid,top])if(when<Date.parse(c.validFrom)-6e4||when>Date.parse(c.validTo)+6e4)throw 0;
  if(!verify('sha256',Buffer.from(p[0]+'.'+p[1]),{key:leaf.publicKey,dsaEncoding:'ieee-p1363'},Buffer.from(p[2],'base64url')))throw 0;
  return body}catch{throw new Bad('proof')}}

const owns=(d,k)=>!!d?.apple?.items?.[k]&&!d.apple.items[k].off;
// A few days' grace while Apple retries a card, but none once the player has cancelled.
const active=(d,now)=>{const s=d?.apple?.sub;return!!s&&s.until>now-(s.ends?0:GRACE)};
const view=(d,now)=>active(d,now)?{until:d.apple.sub.until,ends:!!d.apple.sub.ends}:null;
// The number signed into this player's purchases. Always the same for the same player, and it doesn't give away who it is.
const number=uid=>{const h=createHash('sha256').update('dezoito apple '+uid).digest('hex');return`${h.slice(0,8)}-${h.slice(8,12)}-5${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`};

// What one signed purchase, and what Apple says about its renewal, change in `had`, the player's apple field.
function next(had,item,t,renewal,ended){const a={...had},test=t.environment!='Production',id=String(t.originalTransactionId),at=+t.signedDate;
  if(item!=MONTHLY){const old=a.items?.[item],off=!!t.revocationDate;
    // A refund of an old purchase doesn't close one bought again since.
    if(!old||(old.id==id?at>=old.at:!off))a.items={...a.items,[item]:{id,at,off,test}};return a}
  // What was known about renewing holds for a newer payment only if Apple said it after that payment.
  const old=a.sub,paid=Math.min(+t.purchaseDate||0,at),until=t.revocationDate?0:+t.expiresDate||0,tx=String(t.transactionId);let s=old;
  if(!old||(old.tx==tx?at>=old.at:until>old.until)){const keep=!!old&&(old.tx==tx||old.id==id&&old.endsAt>=paid);s={id,tx,until,at,test,ends:keep&&!!old.ends,endsAt:keep?old.endsAt||0:paid}}
  if(s.id==id&&renewal&&+renewal.signedDate>=s.endsAt)s={...s,ends:renewal.autoRenewStatus===0,endsAt:+renewal.signedDate};
  if(s.id==id&&s.tx==tx&&ended)s={...s,ends:true,until:Math.min(s.until,at)};
  return{...a,sub:s,trial:true}}

module.exports=({db,items,Oops,root})=>{
  const subs=uid=>db.doc('subs/'+uid),ids=n=>db.doc('appleids/'+n),buys=id=>db.doc('applebuys/'+id);
  const see=jws=>{try{return open(jws,root)}catch(e){if(e instanceof Bad)throw new Oops('proof');throw e}};
  const sale=jws=>{const t=see(jws),item=String(t.productId).startsWith(APP+'.')?t.productId.slice(APP.length+1):'';
    if(t.bundleId!=APP||!['Production','Sandbox'].includes(t.environment)||!/^\d{1,30}$/.test(t.originalTransactionId)||item!=MONTHLY&&!items.includes(item))throw new Oops('proof');return{t,item}};
  // Writes a purchase down for the player it belongs to. uid: who sent it, or null for a message from Apple.
  const put=(uid,{t,item},renewal,ended)=>db.runTransaction(async x=>{const id=t.originalTransactionId,bind=buys(id),n=String(t.appAccountToken||'').toLowerCase();
    const[b,o]=await Promise.all([x.get(bind),n?x.get(ids(n)):null]),was=b.data()||{},signed=o?.data()?.uid;let who=was.uid||signed||uid;
    // Apple keeps one number for a subscription, also when another player here pays for it again with the same Apple account after it ran out.
    if(item==MONTHLY&&was.uid&&signed&&signed!=was.uid){const s=(await x.get(subs(was.uid))).data()?.apple?.sub;if(!(s?.id==id&&s.until>(+t.purchaseDate||0)))who=signed}
    if(uid&&who!=uid)throw new Oops('otherlogin',409);
    const pay=item==MONTHLY?String(t.transactionId):id,at=+t.signedDate,off={...was.off};
    if(t.revocationDate)off[pay]=Math.max(off[pay]||0,at);else if(off[pay]>at)t={...t,revocationDate:off[pay],signedDate:off[pay]};else delete off[pay];
    const had=who?(await x.get(subs(who))).data()?.apple:null;
    if(who||b.exists||Object.keys(off).length)x.set(bind,{...who?{uid:who}:{},off});
    if(who)x.set(subs(who),{apple:next(had,item,t,renewal,ended)},{merge:true})});
  return{
    // Before paying. taken: the player already has it.
    async start(uid,taken){if(taken)throw new Oops('owned',409);const owner=number(uid);await ids(owner).set({uid});return{owner}},
    async buy(uid,{jws}){const p=sale(jws);await put(uid,p);return{item:p.item}},
    // A message from Apple. For a player who is gone, only a refund is remembered.
    async notice({signedPayload}){const m=see(signedPayload),d=m.data;if(!d?.signedTransactionInfo||d.bundleId!=APP)return;
      let p;try{p=sale(d.signedTransactionInfo)}catch(e){if(e instanceof Oops)return console.warn('Apple message without a known purchase',m.notificationType);throw e}
      await put(null,p,d.signedRenewalInfo?see(d.signedRenewalInfo):null,m.notificationType=='EXPIRED')},
    // The account is deleted. Its purchases can be restored in another one; a subscription can only be cancelled by the player, at Apple.
    async forget(uid){const all=(await db.collection('applebuys').where('uid','==',uid).get()).docs;for(const d of all){const off=d.data().off||{};if(Object.keys(off).length)await d.ref.set({off});else await d.ref.delete()}await ids(number(uid)).delete()}}};
Object.assign(module.exports,{open,next,owns,active,view,number});
