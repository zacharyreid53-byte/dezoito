// A stand-in for Stripe, for tests only: just the calls the server makes, with real webhook signatures.
const http=require('http'),qs=require('querystring'),Stripe=require('../functions/node_modules/stripe'),sg=new Stripe('sk_test_x');
const prices={},cus={},subs={},pis={},conf=[],seen=[];let n=0;const HOOK='http://127.0.0.1:5001/demo-dz/us-central1/api/stripe';
const tell=(type,object)=>{const b=JSON.stringify({id:'evt_'+ ++n,object:'event',created:Date.now()/1000|0,type,data:{object}});return fetch(HOOK,{method:'POST',headers:{'content-type':'application/json','stripe-signature':sg.webhooks.generateTestHeaderString({payload:b,secret:'whsec_fake'})},body:b}).then(r=>r.status)};
const list=a=>({object:'list',data:a,has_more:false});
http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c).on('end',async()=>{const u=new URL(q.url,'http://x'),p=u.pathname,o=qs.parse(b),J=(x,s=200)=>{r.writeHead(s,{'content-type':'application/json','access-control-allow-origin':'*'});r.end(JSON.stringify(x))};let m;seen.push([q.method,p,o]);
 if(p=='/test/seen')return J(seen);
 if(p=='/test/pay'){const c=u.searchParams.get('c'),trial=u.searchParams.get('trial')=='1',now=Date.now()/1000|0,id='sub_'+ ++n;subs[id]={id,object:'subscription',customer:c,status:trial?'trialing':'active',created:now+n,cancel_at_period_end:false,schedule:null,items:{data:[{id:'si_'+id,current_period_end:now+30*86400,price:prices[u.searchParams.get('price')]||{id:'price_inline',unit_amount:+(u.searchParams.get('cents')||299),metadata:{}}}]}};return J({id,hook:await tell('customer.subscription.created',subs[id])})}
 if(p=='/test/set'){const s=subs[u.searchParams.get('id')];Object.assign(s,JSON.parse(u.searchParams.get('v')));if(u.searchParams.get('end'))s.items.data[0].current_period_end=+u.searchParams.get('end');return J({hook:await tell('customer.subscription.updated',s)})}
 // The player says yes on the page where a subscription changes tier. Up is at once, down waits for the renewal
 if(p=='/test/confirm'){const s=subs[u.searchParams.get('sub')],to=prices[u.searchParams.get('price')];if(to.unit_amount<s.items.data[0].price.unit_amount){s.schedule='sub_sched_1';return J({hook:await tell('subscription_schedule.created',{object:'subscription_schedule',customer:s.customer,subscription:s.id})})}s.items.data[0].price=to;return J({hook:await tell('customer.subscription.updated',s)})}
 if(p=='/test/renew'){const s=subs[u.searchParams.get('sub')];s.schedule=null;s.items.data[0].price=prices[u.searchParams.get('price')];return J({hook:await tell('customer.subscription.updated',s)})}
 if(p=='/v1/products')return J({id:'prod_'+ ++n,object:'product',name:o.name});
 if(p=='/v1/prices'&&q.method=='GET')return J(list(Object.values(prices).filter(x=>x.lookup_key==u.searchParams.get('lookup_keys[0]'))));
 if(p=='/v1/prices'){const id='price_'+ ++n;return J(prices[id]={id,object:'price',unit_amount:+o.unit_amount,lookup_key:o.lookup_key,product:o.product,metadata:{tier:o['metadata[tier]']}})}
 if(p=='/test/buy'){const id='pi_'+ ++n;pis[id]={id,object:'payment_intent',status:'succeeded',metadata:{uid:u.searchParams.get('uid'),item:u.searchParams.get('item')||'trad'},latest_charge:{refunded:false}};return J({id,hook:await tell('checkout.session.completed',{object:'checkout.session',mode:'payment',customer:u.searchParams.get('c'),payment_intent:id,currency:'usd',amount_total:199,metadata:u.searchParams.get('play')?{play:u.searchParams.get('play')}:{}})})}
 if(p=='/test/refund'){const id=u.searchParams.get('id');pis[id].latest_charge.refunded=true;return J({hook:await tell('charge.refunded',{object:'charge',payment_intent:id,metadata:pis[id].metadata,refunded:true})})}
 if(m=/^\/v1\/payment_intents\/(\w+)$/.exec(p))return J(pis[m[1]]||{},pis[m[1]]?200:404);
 if(p=='/test/subs')return J(subs);
 if(p=='/v1/webhook_endpoints/we_1')return J({id:'we_1',object:'webhook_endpoint'});
 if(p=='/v1/webhook_endpoints'){return J({id:'we_1',object:'webhook_endpoint',secret:'whsec_fake',url:o.url})}
 if(p=='/v1/customers'&&q.method=='POST'){const id='cus_'+ ++n;cus[id]={id,object:'customer',email:o.email,metadata:{uid:o['metadata[uid]']}};return J(cus[id])}
 if(m=/^\/v1\/customers\/(\w+)$/.exec(p)){const c=cus[m[1]];if(!c)return J({error:{code:'resource_missing',type:'invalid_request_error',message:'no'}},404);if(q.method=='DELETE'){for(const s of Object.values(subs))if(s.customer==c.id)s.status='canceled';delete cus[c.id];return J({id:c.id,deleted:true})}return J(c)}
 if(p=='/v1/subscriptions')return J(list(Object.values(subs).filter(s=>s.customer==u.searchParams.get('customer'))));
 if((m=/^\/v1\/subscriptions\/(\w+)$/.exec(p))&&q.method=='DELETE'){subs[m[1]].status='canceled';return J(subs[m[1]])}
 if(p=='/v1/checkout/sessions'&&Object.keys(o).some(k=>k.startsWith('payment_method_types')))return J({error:{type:'invalid_request_error',message:'payment_method_types is no longer supported'}},400); // as the real one does
 if(p=='/v1/checkout/sessions')return J({id:'cs_'+ ++n,object:'checkout.session',url:'http://127.0.0.1:8130/'+(o.mode=='payment'?'buy?uid='+o['metadata[uid]']+'&':'pay?')+'c='+o.customer+'&trial='+(o['subscription_data[trial_period_days]']?1:0)+(o['line_items[0][price]']?'&price='+o['line_items[0][price]']:'')});
 if(p=='/v1/billing_portal/configurations'){if(q.method=='GET')return J(list(conf));conf.push({id:'bpc_'+ ++n,object:'billing_portal.configuration',metadata:{use:o['metadata[use]']}});return J(conf.at(-1))}
 if(p=='/v1/billing_portal/sessions')return J({id:'bps_1',url:'http://127.0.0.1:8130/portal?c='+o.customer+'&conf='+o.configuration+(o['flow_data[type]']?'&sub='+o['flow_data[subscription_update_confirm][subscription]']+'&price='+o['flow_data[subscription_update_confirm][items][0][price]']:'')});
 if(p=='/pay'||p=='/buy'||p=='/portal'){r.writeHead(200,{'content-type':'text/html'});return r.end('<h1>'+p)}
 J({error:{message:'fake: '+p}},404)})}).listen(8130);
