// Run by ../try-plus.sh. Makes a pretend subscriber in Stripe's test mode, subscribed as Checkout does it (a price of their own, not a kept one),
// and lets a person confirm the change up and down on Stripe's page. A test clock then jumps to the renewals.
const Stripe=require('../functions/node_modules/stripe'),K=process.env.STRIPE_TRY||'',port=process.env.STRIPE_TRY_PORT; // port: a stand-in, for testing this file
if(!/^[sr]k_test_/.test(K))throw Error('test keys only');
const S=new Stripe(K,port?{host:'127.0.0.1',port:+port,protocol:'http'}:{}),later=ms=>new Promise(f=>setTimeout(f,port?20:ms)),usd=c=>'$'+(c/100).toFixed(2);
class Oops extends Error{}let kept={};
const tiers=require('../functions/plus.js')({stripe:()=>S,conf:()=>({get:async()=>({data:()=>kept}),set:async v=>{Object.assign(kept,v)}}),Oops,base:299,cents:()=>499});
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x);return v};
const get=id=>S.subscriptions.retrieve(id),price=s=>s.items.data[0].price;
const until=async(id,f,min=10)=>{for(let n=0;n<min*20;n++){const s=await get(id);if(f(s))return s;await later(3000)}return null};
const jump=async(clock,to)=>{await S.testHelpers.testClocks.advance(clock,{frozen_time:to});for(let n=0;n<60;n++){await later(3000);const c=await S.testHelpers.testClocks.retrieve(clock);if(c.status=='ready')return;if(c.status!='advancing')throw Error('the test clock stopped: '+c.status)}throw Error('the test clock took too long')};
const ask=(n,t,url)=>console.log(`\n${n} of 2: ${t}\nOpen this link, press the button that confirms, then come back here. This window goes on by itself.\n\n${url}\n`);
(async()=>{let clock;try{
  clock=(await S.testHelpers.testClocks.create({frozen_time:Date.now()/1000|0,name:'Dezoito Plus'})).id;
  const c=await S.customers.create({test_clock:clock,payment_method:'pm_card_visa',invoice_settings:{default_payment_method:'pm_card_visa'}}),old=await S.products.create({name:'Dezoito subscription'});
  const sub=trial=>S.subscriptions.create({customer:c.id,items:[{price_data:{currency:'usd',unit_amount:199,recurring:{interval:'month'},product:old.id}}],...trial?{trial_period_days:7}:{}});
  // Someone in the free week: does Stripe open its page at all? Then that subscription ends.
  const t=await sub(true);ok('a free trial can be changed too',!!(await tiers.move(c.id,'plus','https://dezoito.web.app')).url);await S.subscriptions.cancel(t.id);
  let s=await sub(false);ok('subscribed at $1.99, as before',s.status=='active'&&price(s).unit_amount==199,s.status);
  ask(1,'moving up to Dezoito Plus',(await tiers.move(c.id,'plus','https://dezoito.web.app')).url);
  s=await until(s.id,x=>tiers.isPlus(x));if(!ok('moved up to $4.99',s&&price(s).unit_amount==499,'nothing was confirmed in 10 minutes'))return;
  const due=(await S.invoices.list({customer:c.id,limit:1})).data[0];ok(`charged the difference: ${usd(due.amount_paid)}`,due.status=='paid'&&Math.abs(due.amount_paid-300)<=5,due.status+' '+due.amount_due);
  ask(2,'moving back to the regular subscription',(await tiers.move(c.id,'base','https://dezoito.web.app')).url);
  s=await until(s.id,x=>x.schedule||!tiers.isPlus(x));if(!ok('moving back waits for the renewal',s&&s.schedule&&tiers.isPlus(s),s?'it changed at once':'nothing was confirmed in 10 minutes'))return;
  console.log('\nJumping to the renewal, which takes about a minute…');await jump(clock,s.items.data[0].current_period_end+7200);
  s=await get(s.id);ok('renewed as the regular subscription at $2.99',s.status=='active'&&!tiers.isPlus(s)&&price(s).unit_amount==299,s.status+' '+price(s).unit_amount);
}catch(e){bad++;console.log('FAIL Stripe said:',e.message)}
finally{if(clock)await S.testHelpers.testClocks.del(clock).catch(()=>{});console.log(bad?`\n${bad} didn’t work. Send Claude the lines above.`:'\nAll good. Tell Claude: the Plus test passed.');process.exitCode=bad?1:0}})();
