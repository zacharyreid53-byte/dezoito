// Sales made in the Android app through Stripe are reported to Google Play, as its US alternative billing program asks: each within
// 24 hours, with the token that the app got from Google (android/.../BuyActivity.java). A sale's number at Google is kept in Stripe's
// metadata as `play`; renewals add the invoice to it. If Google can't be reached this throws, Stripe's message counts as undelivered,
// and Stripe sends it again. Repeats are harmless: Google refuses a number it already has, which counts as done here.
const {createHash,randomBytes}=require('crypto');
const APP='app.web.dezoito',API=`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${APP}/externalTransactions`;
const short=s=>createHash('sha256').update(s).digest('hex').slice(0,24),price=(cents,currency)=>({priceMicros:String(cents*10000),currency:currency.toUpperCase()}),when=s=>new Date(s*1000).toISOString();
// The server's own Google account signs in. It needs "Manage orders and subscriptions" for the app in Play Console.
async function login(){const r=await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token?scopes=https://www.googleapis.com/auth/androidpublisher',{headers:{'Metadata-Flavor':'Google'}});if(!r.ok)throw Error('google login '+r.status);return(await r.json()).access_token}
module.exports=({db,stripe,call})=>{
  const send=call||(async(url,body)=>{const r=await fetch(url,{method:'POST',headers:{authorization:'Bearer '+await login(),'content-type':'application/json'},body:JSON.stringify(body)});return{status:r.status,text:await r.text()}});
  const post=async(url,body)=>{const r=await send(url,body);if(r.status<300||r.status==409)return;throw Error(`Google Play ${r.status}: ${r.text.slice(0,300)}`)};
  const create=(id,body)=>post(`${API}?externalTransactionId=${id}`,body),doc=id=>db.doc('playsales/'+id);
  const meta=i=>i?.parent?.subscription_details?.metadata?.play||i?.subscription_details?.metadata?.play;
  const renewal=(id,invoice)=>id+'-'+short(invoice);
  return{
    // Before Stripe's page opens. Returns the number that goes into Stripe's metadata.
    async begin(token){const id=randomBytes(12).toString('hex');await doc(id).set({token,at:Date.now()});return id},
    // The page was paid, or a free month was started.
    async sold(s,at){const id=s.metadata?.play;if(!id)return;const token=(await doc(id).get()).data()?.token;if(!token)throw Error('no token for '+id);
      const tax=s.total_details?.amount_tax||0,cur=s.currency||'usd';
      await create(id,{originalPreTaxAmount:price((s.amount_total||0)-tax,cur),originalTaxAmount:price(tax,cur),transactionTime:when(at),
        ...(s.mode=='subscription'?{recurringTransaction:{externalTransactionToken:token,externalSubscription:{subscriptionType:'RECURRING'}}}:{oneTimeTransaction:{externalTransactionToken:token}}),
        userTaxAddress:{regionCode:s.customer_details?.address?.country||'US'}})},
    // A month was paid. The first one is part of the sale itself.
    async renewed(i,at){const id=meta(i);if(!id||i.billing_reason=='subscription_create'||!i.amount_paid)return;
      const tax=(i.total_taxes||[]).reduce((n,t)=>n+t.amount,0);
      await create(renewal(id,i.id),{originalPreTaxAmount:price(i.amount_paid-tax,i.currency),originalTaxAmount:price(tax,i.currency),transactionTime:when(at),
        recurringTransaction:{initialExternalTransactionId:id,externalSubscription:{subscriptionType:'RECURRING'}},userTaxAddress:{regionCode:i.customer_address?.country||'US'}})},
    // Money given back, for a single purchase or for one month.
    async refunded(c,at){let id=c.metadata?.play;
      if(!id&&c.metadata?.item)return; // bought on the website
      if(!id&&c.payment_intent){let p;try{p=(await stripe().invoicePayments.list({payment:{type:'payment_intent',payment_intent:c.payment_intent},limit:1})).data[0]}
        catch(e){if(e.statusCode!=403&&e.statusCode!=401)throw e;return console.error('Refund not checked for Google Play: the Stripe key may not read invoice payments',c.id)}
        if(!p)return;
        const i=await stripe().invoices.retrieve(typeof p.invoice=='string'?p.invoice:p.invoice.id),n=meta(i);if(!n)return;id=i.billing_reason=='subscription_create'?n:renewal(n,i.id)}
      if(!id)return;const url=`${API}/${id}:refund`,done=(await doc(id).get()).data()?.refunds||[];
      if(c.refunded&&!done.includes('full')){await post(url,{refundTime:when(at),fullRefund:{}});return void await doc(id).set({refunds:[...done,'full']},{merge:true})}
      if(!c.refunded)for(const x of(await stripe().refunds.list({charge:c.id,limit:100})).data)if(x.status!='failed'&&!done.includes(x.id)){
        await post(url,{refundTime:when(x.created),partialRefund:{refundId:x.id,refundPreTaxAmount:price(x.amount,x.currency)}});done.push(x.id);await doc(id).set({refunds:done},{merge:true})}}}};
