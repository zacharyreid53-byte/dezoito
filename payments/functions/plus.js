// The two tiers of the subscription. The first is sold with a price written into each checkout (index.js). Plus, the tier above it, needs
// prices that Stripe keeps, because a player who moves between the tiers does so on Stripe's own page: it shows what is due today, asks for
// a yes, and handles a refused card. Moving up is at once, for the difference; moving down waits for the renewal; a free trial goes on.
// A price in Stripe says which tier it is for (metadata.tier), so a later change of amount doesn't change what older players have.
const TIERS={base:{name:'Dezoito subscription',description:'Daily leaderboards, past daily puzzles, Freeplay, Climb, Beat the Bomb, Rokko, Minesweeper, Wild Sums, Shaped Play and Color Dezoito'},
  plus:{name:'Dezoito Plus',description:'Everything in the Dezoito subscription, and a review of the games you play'}};
module.exports=({stripe,conf,Oops,base,cents})=>{
  const onSale=()=>cents()>=50,dollars=c=>'$'+(c/100).toFixed(2);
  const isPlus=s=>s?.items.data[0]?.price?.metadata?.tier=='plus';
  // Made once, the first time someone asks for them, and again if an amount changes.
  async function plans(){if(!onSale())throw new Oops('notforsale');const S=stripe(),key=base+','+cents(),had=(await conf().get()).data()?.plans;if(had?.key==key)return had;
    const p={key};for(const[tier,amount]of[['base',base],['plus',cents()]]){const id=`dezoito-${tier}-${amount}`,old=(await S.prices.list({lookup_keys:[id],active:true,limit:1})).data[0],
      x=old||await S.prices.create({currency:'usd',unit_amount:amount,recurring:{interval:'month'},lookup_key:id,metadata:{tier},product:(await S.products.create({...TIERS[tier],metadata:{tier}},{idempotencyKey:'product-'+id})).id},{idempotencyKey:'price-'+id});
      p[tier]=x.id;p[tier+'Product']=typeof x.product=='string'?x.product:x.product.id}
    p.portal=(await S.billingPortal.configurations.create({metadata:{use:'plans'},business_profile:{headline:'Your Dezoito subscription'},features:{subscription_cancel:{enabled:true,mode:'at_period_end'},payment_method_update:{enabled:true},invoice_history:{enabled:true},
      subscription_update:{enabled:true,default_allowed_updates:['price'],products:['base','plus'].map(t=>({product:p[t+'Product'],prices:[p[t]]})),proration_behavior:'always_invoice',trial_update_behavior:'continue_trial',schedule_at_period_end:{conditions:[{type:'decreasing_item_amount'}]}}}},{idempotencyKey:'portal-'+key})).id;
    await conf().set({plans:p},{merge:true});return p}
  return{TIERS,onSale,isPlus,dollars,plans,
    amount:tier=>tier=='plus'?cents():base,
    // The portal's ordinary page. While Plus isn't on sale it must not offer a change of tier.
    async portal(){if(onSale())return(await plans()).portal;const S=stripe(),had=(await S.billingPortal.configurations.list({active:true,limit:100})).data.find(c=>c.metadata?.use!='plans');
      return(had||await S.billingPortal.configurations.create({business_profile:{headline:'Your Dezoito subscription'},features:{subscription_cancel:{enabled:true,mode:'at_period_end'},payment_method_update:{enabled:true},invoice_history:{enabled:true}}})).id},
    // Stripe's page where a subscriber confirms the other tier. Stripe can't change a subscription that is unpaid, ending or already set to change.
    async move(customer,tier,home){const p=await plans(),S=stripe(),s=(await S.subscriptions.list({customer,status:'all',limit:20})).data.find(x=>['trialing','active','past_due'].includes(x.status));if(!s)throw new Oops('none',404);
      if(isPlus(s)==(tier=='plus'))throw new Oops('owned',409);if(s.status=='past_due')throw new Oops('pastdue',409);if(s.schedule)throw new Oops('changing',409);if(s.cancel_at_period_end||s.cancel_at)throw new Oops('ending',409);
      return{url:(await S.billingPortal.sessions.create({customer,configuration:p.portal,return_url:home+'/?subscribed=0',flow_data:{type:'subscription_update_confirm',after_completion:{type:'redirect',redirect:{return_url:home+(tier=='plus'?'/?subscribed=1':'/')}},
        subscription_update_confirm:{subscription:s.id,items:[{id:s.items.data[0].id,price:p[tier],quantity:1}]}}})).url}}}};
