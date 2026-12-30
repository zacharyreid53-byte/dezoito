// Boss Board's free card and its badges in the player's account. Serve the built folder, then: node site.test.js http://127.0.0.1:8123/ [folder for pictures]
const {chromium,devices}=require('playwright'),U=process.argv[2]||'http://127.0.0.1:8123/',out=process.argv[3];
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();p.setDefaultTimeout(5000);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
const see=q=>p.isVisible(q),pay=o=>p.evaluate(o=>DZPAID({free:false,trad:false,mines:false,mystery:false,color:false,shapes:false,...o}),o),wins=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dezoito-boss-badges')||'{}')),at=()=>p.evaluate(()=>DZ.get().S.at),shot=async(q,n)=>{if(out)await p.locator(q).screenshot({path:`${out}/${n}.png`})};
await p.goto(U+'#extras');await p.waitForTimeout(300);await pay({});ok('free: no lock, no price',(await p.innerText('#x-boss .acts')).trim()=='Play free'&&!await p.locator('#un-boss').count());await p.locator('#x-boss').scrollIntoViewIfNeeded();if(out)await p.screenshot({path:out+'/arcade.png'});
await p.tap('#x-climb button');ok('the offer doesn’t name it',await see('#pro')&&!(await p.innerText('#pro')).includes('Boss'));await p.tap('#pro .x');
await p.tap('#go-boss');await p.waitForURL('**/bonus-boss.html');ok('it opens',await see('#how'));await p.tap('#how-x');
// A badge won here goes to the account; one from another device comes back
await p.evaluate(()=>localStorage.setItem('dezoito-boss-badges','{"2026-12-28":"100:1"}'));await p.tap('.back');await p.waitForURL('**/#extras');await p.waitForTimeout(200);ok('won here: in the account’s part',(await at())['boss2026-12-28']=='100:1'&&await p.evaluate(()=>localStorage.getItem('dezoito-v1').includes('boss2026-12-28')));
await p.evaluate(()=>{const{S}=DZ.get();DZ.put({...S,at:{...S.at,'boss2027-01-04':'200:0'}},false)});ok('won elsewhere: on this device too',Object.keys(await wins()).length==2);ok('puzzles still play',await p.evaluate(()=>!!DZ.get().S.slots[DZ.get().S.cur]));
await p.reload();await p.waitForTimeout(200);ok('kept after a reload',Object.keys(await wins()).length==2&&(await at())['boss2027-01-04']=='200:0');
await p.evaluate(()=>DZ.clear());ok('signing out clears the device',!Object.keys(await wins()).length&&!(await at())?.['boss2026-12-28']);
console.log(bad?bad+' problems':'all ok');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL stopped:',e.message.split('\n')[0]);process.exit(1)})
