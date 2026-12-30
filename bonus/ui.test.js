// Extras on a phone: three separate locks, the Minesweeper trial, all seven games. node ui.test.js http://127.0.0.1:8123/ [folder for pictures] [device]
// It calls DZPAID itself, so it doesn't test a purchase.
const {chromium,devices}=require('playwright'),U=process.argv[2]||'http://127.0.0.1:8123/',out=process.argv[3];
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[4]||'iPhone 13']}),p=await c.newPage();p.setDefaultTimeout(5000);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
p.on('pageerror',e=>{bad++;console.log('ERR',p.url(),e.message)});const asked=[];p.on('request',r=>{if(!r.url().startsWith(U)&&!r.url().startsWith('data:'))asked.push(r.url())});
const shot=n=>out&&p.screenshot({path:`${out}/${n}.png`}),see=q=>p.isVisible(q),pay=o=>p.evaluate(o=>DZPAID({free:false,mines:false,shapes:false,...o}),o),cur=()=>p.evaluate(()=>[...document.querySelectorAll('#tabs [aria-current]')].map(e=>e.id).join()),hash=()=>new URL(p.url()).hash,wide=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
await p.goto(U);await p.waitForTimeout(400);await shot('home');ok('four menu buttons',await p.locator('#tabs button').count()==4);ok('no "Freestyle" left',!(await p.content()).includes('Freestyle<'));
await p.tap('#b-extras');await p.waitForTimeout(200);ok('Extras opens',hash()=='#extras'&&await see('#ex-list')&&!(await see('#start')));ok('three options',await p.locator('#ex-list>li').count()==3);ok('no sideways scroll',!(await wide()));ok('button words fit',await p.evaluate(()=>[...document.querySelectorAll('.acts>*')].every(e=>e.scrollWidth<=e.clientWidth)));ok('menu marks Extras only',await cur()=='b-extras');await shot('locked');
// Not on sale: no prices anywhere. On sale: each item's own buttons change.
const offers=()=>p.evaluate(()=>['x-free','x-mines','x-shapes'].map(i=>+document.getElementById(i).innerText.includes('$')).join(''));
const sale=on=>p.evaluate(on=>{for(const k of ['pro','mines','shapes'])document.getElementById(k+'-buy').hidden=!on},on);
if(!U.includes('8124')){ok('no price while not on sale',await offers()=='000'&&(await p.innerText('#extras')).match(/Coming soon/g).length==3)}
await sale(false);await p.waitForTimeout(50);ok('coming soon',await offers()=='000');await p.evaluate(()=>{document.getElementById('mines-buy').hidden=false});await p.waitForTimeout(50);ok('one on sale changes only itself',await offers()=='010');await sale(true);await p.waitForTimeout(50);ok('all on sale',await offers()=='111');ok('offer words fit',await p.evaluate(()=>[...document.querySelectorAll('.acts>*')].every(e=>e.scrollWidth<=e.clientWidth)));await shot('selling');await sale(false);
// Three windows, three locks
await p.tap('#b-free');ok('Freeplay window',await see('#pro')&&await see('#extras'));await p.tap('#pro .x');
for(const [k,btn] of [['mines','#un-mines'],['shapes','#un-shapes']]){await p.tap(btn);ok(k+' window',await see('#'+k));if(k=='mines')await shot('window');
 await p.fill(`#${k}-c`,'wrong');await p.tap(`#${k}-f button`);await p.waitForTimeout(150);ok(k+' wrong code refused',(await p.innerText(`#${k}-m`)).includes('match'));
 await p.evaluate(k=>{const b=document.getElementById(k+'-buy');b.was=b.hidden;b.hidden=false},k);ok(k+' not-on-sale line goes once buying shows',!(await see(`#${k} .soon`)));await p.evaluate(k=>{const b=document.getElementById(k+'-buy');b.hidden=b.was},k);await p.tap(`#${k}-x`);ok(k+' closes',!(await see('#'+k)))}
const state=async()=>[await see('#x-free .un'),await see('#un-mines'),await see('#un-shapes')].map(Number).join('');
ok('all locked',await state()=='111');await pay({free:true});ok('the subscription opens only Freeplay',await state()=='011');await pay({mines:true});ok('Minesweeper opens only itself',await state()=='101');await pay({shapes:true});ok('Shaped Play opens only itself',await state()=='110');await pay({free:true,mines:true,shapes:true});ok('all open',await state()=='000');await shot('open');
// Minesweeper, tried for free
await pay({});await p.tap('#go-mines');await p.waitForURL('**/bonus-mines.html');await p.tap('#how-x');await p.waitForTimeout(100);const on=()=>p.evaluate(()=>['b-j','b-c','l1','l2','l3','l4'].filter(i=>document.getElementById(i).getAttribute('aria-pressed')=='true').join());
ok('title clear of the ? button',await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('h1'));return r.getBoundingClientRect().right<=document.getElementById('b-how').getBoundingClientRect().left}));ok('trial starts on Junior level 1',await on()=='b-j,l1');await shot('trial');for(const q of ['#b-c','#l2','#l4']){await p.tap(q);ok('trial locks '+q,await see('#trial')&&await on()=='b-j,l1');await p.tap('#trial-x')}
await p.tap('#new');await p.waitForTimeout(100);ok('trial deals new boards',!(await see('#trial'))&&await p.locator('.cell').count()==56);
await p.tap('#l3');await shot('trial-window');await p.tap('#trial-go');await p.waitForURL('**/#extras');ok('trial leads to its unlock',await see('#mines')&&await see('#extras'));await p.tap('#mines-x');
await pay({mines:true});await p.tap('#go-mines');await p.waitForURL('**/bonus-mines.html');await p.tap('#b-c');await p.tap('#l3');ok('unlocked: Classic level 3',await on()=='b-c,l3'&&!(await see('#trial')));await shot('mines');await p.tap('.back');await p.waitForURL('**/#extras');
await pay({});await p.goto(U+'bonus-mines.html');ok('refunded: back to the trial',await on()=='b-j,l1');await p.tap('.back');await p.waitForURL('**/#extras');
// Shaped Play
await p.tap('#go-shapes');await p.waitForTimeout(100);ok('Shaped Play page',hash()=='#shaped-play'&&await see('#sh-list')&&!(await see('#ex-list'))&&await cur()=='b-extras'&&!(await wide()));await shot('shaped');
await p.tap('#sh-list li:nth-child(1) a');ok('locked game opens its window',await see('#shapes'));await p.tap('#shapes-x');await p.tap('#un-all');ok('button opens it too',await see('#shapes'));await p.tap('#shapes-x');
await p.goto(U+'bonus-heart.html');await p.waitForURL('**/#shaped-play');ok('locked page sends you back',await see('#sh-list'));
for(const k of ['rokko','octagon','heart','fish','cat','mystery']){await pay({shapes:true});await p.tap(`#sh-list a[href="bonus-${k}.html"]`);await p.waitForURL(`**/bonus-${k}.html`);await p.waitForTimeout(400);
 ok(k+' plays',await p.locator('.cell').count()>40&&!(await wide())&&await p.evaluate(()=>document.fonts.check('700 20px Mali')));await shot(k);await p.tap('.back');await p.waitForURL('**/#shaped-play');ok(k+' goes back',await see('#sh-list'))}
await pay({shapes:true});await shot('shaped-open');ok('no locks left there',!(await see('#sh-list .key'))&&!(await see('#un-all')));await p.tap('#sh-x');ok('back to Extras',hash()=='#extras'&&await see('#ex-list'));
await p.goBack();await p.waitForTimeout(150);ok('browser back',await see('#sh-list'));
// payments/ comes back from checkout by setting the address
for(const [h,q] of [['#extras','#ex-list'],['#shaped-play','#sh-list']]){await p.tap('#b-trad');await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(200);ok('setting '+h+' opens it',await see(q)&&!(await see('#start'))&&await cur()=='b-extras')}
await p.tap('#b-extras');await pay({free:true});await p.tap('#b-free');ok('Freeplay opens a random puzzle',await see('#start')&&!(await see('#extras'))&&!(await see('#pro'))&&await cur()=='b-extras');await shot('freeplay');
await p.tap('#b-extras');await p.tap('#b-pals');ok('Friends from Extras',await see('#pals')&&!(await see('#extras')));await p.tap('#b-extras');await p.tap('#b-trad');ok('Traditional from Extras',await see('#start')&&!(await see('#extras'))&&await cur()=='b-trad');
ok('nothing fetched from other sites '+asked.slice(0,2),!asked.length);console.log(bad?bad+' problems':'all ok');await b.close()})().catch(e=>{console.log('FAIL stopped:',e.message.split('\n')[0],e.stack.match(/ui\.test\.js:\d+/)?.[0]);process.exit(1)})
