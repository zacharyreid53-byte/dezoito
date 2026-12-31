// Checking Apple's proofs, and what they open, without a database: node payments/test/apple.test.js
const A=require('../functions/apple.js'),{generateKeyPairSync,sign}=require('crypto'),S=require('./apple-signer.js')();let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x))};
const no=f=>{try{f();return false}catch(e){return e.message=='proof'}},now=Date.now(),D=864e5,t=(o={})=>({bundleId:'app.web.dezoito',productId:'app.web.dezoito.mines',transactionId:'1',originalTransactionId:'1',environment:'Production',signedDate:now,...o});
ok('a good proof opens',A.open(S.sign(t()),S.root).transactionId=='1');
ok('another root is refused',no(()=>A.open(S.sign(t()))));
{const p=S.sign(t()).split('.');p[1]=Buffer.from(JSON.stringify(t({productId:'app.web.dezoito.trad'}))).toString('base64url');ok('a changed proof is refused',no(()=>A.open(p.join('.'),S.root)))}
{const k=generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey,p=S.sign(t()).split('.').slice(0,2).join('.');ok('another key is refused',no(()=>A.open(p+'.'+sign('sha256',Buffer.from(p),{key:k,dsaEncoding:'ieee-p1363'}).toString('base64url'),S.root)))}
{const O=require('./apple-signer.js')();ok('certificates from another chain are refused',no(()=>A.open(O.sign(t(),{alg:'ES256',x5c:[O.x5c[0],O.x5c[1],S.x5c[2]]}),S.root)));const P=require('./apple-signer.js')(false);ok('a certificate without Apple’s marks is refused',no(()=>A.open(P.sign(t()),P.root)))}
ok('no signature, no chain, or nonsense is refused',['','a.b.c',null,{},S.sign(t(),{alg:'none',x5c:S.x5c}),S.sign(t(),{alg:'ES256',x5c:[]}),S.sign(t(),{alg:'ES256'})].every(x=>no(()=>A.open(x,S.root))));
ok('signed outside the certificate’s dates is refused',no(()=>A.open(S.sign(t({signedDate:now-400*D})),S.root))&&no(()=>A.open(S.sign(t({signedDate:now+D})),S.root)));
// One-time purchases
let a=A.next(undefined,'mines',t());ok('bought: open',A.owns({apple:a},'mines')&&!A.owns({apple:a},'trad'));
a=A.next(a,'mines',t({signedDate:now+5,revocationDate:now}));ok('refunded: closed',!A.owns({apple:a},'mines'));
ok('a late copy of the purchase doesn’t open it again',!A.owns({apple:A.next(a,'mines',t())},'mines'));
a=A.next(a,'mines',t({originalTransactionId:'9',signedDate:now+9}));ok('bought again: open',A.owns({apple:a},'mines'));ok('the old refund doesn’t close that',A.owns({apple:A.next(a,'mines',t({signedDate:now+99,revocationDate:now}))},'mines'));
// The subscription
const m=(n,until,o={})=>t({productId:'app.web.dezoito.monthly',transactionId:String(n),originalTransactionId:'7',expiresDate:until,...o}),on=(x,at=now)=>A.active({apple:x},at);
let s=A.next(a,'monthly',m(1,now+30*D));ok('subscribed: active, and the game stays',on(s)&&A.owns({apple:s},'mines')&&s.trial);ok('not after it ran out',!on(s,now+34*D)&&on(s,now+31*D));
s=A.next(s,'monthly',m(1,now+30*D),{autoRenewStatus:0,signedDate:now+2});ok('cancelled: still active, says it ends',on(s)&&A.view({apple:s},now).ends);ok('and closes on the day',!on(s,now+30*D+1));
ok('an older message doesn’t undo that',A.next(s,'monthly',m(1,now+30*D),{autoRenewStatus:1,signedDate:now+1}).sub.ends);
s=A.next(s,'monthly',m(2,now+60*D,{purchaseDate:now+5,signedDate:now+6}));ok('renewed: a month longer, no longer ending',on(s,now+50*D)&&!A.view({apple:s},now).ends);ok('last month’s proof changes nothing',A.next(s,'monthly',m(1,now+30*D,{signedDate:now+50})).sub.until==now+60*D);
ok('a cancellation from before the renewal, arriving late, doesn’t end it',!A.next(s,'monthly',m(1,now+30*D),{autoRenewStatus:0,signedDate:now+4}).sub.ends);ok('a later one does',A.next(s,'monthly',m(2,now+60*D,{purchaseDate:now+5,signedDate:now+8}),{autoRenewStatus:0,signedDate:now+8}).sub.ends);
{let e=A.next(undefined,'monthly',m(1,now+30*D));e=A.next(e,'monthly',m(1,now+30*D),{autoRenewStatus:0,signedDate:now+20});ok('cancelled just after a renewal that arrives later: still ends',A.next(e,'monthly',m(2,now+60*D,{purchaseDate:now+10,signedDate:now+30})).sub.ends)}
ok('expired: closed',!on(A.next(s,'monthly',m(2,now-1,{signedDate:now+60}),null,true)));ok('refunded: closed at once',!on(A.next(s,'monthly',m(2,now+60*D,{signedDate:now+60,revocationDate:now}))));
ok('a player’s number is a proper UUID, the same each time',/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/.test(A.number('u'))&&A.number('u')==A.number('u')&&A.number('u')!=A.number('v'));
console.log(bad?bad+' PROBLEMS':'all ok');process.exit(bad?1:0);
