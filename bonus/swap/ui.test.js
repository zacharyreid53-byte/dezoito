// Plays Swap on a phone. node ui.test.js file-or-address [folder for pictures] [device]
const {chromium,devices}=require('playwright'),U=process.argv[2],out=process.argv[3];
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[4]||'iPhone 13'],hasTouch:true}),p=await c.newPage();p.setDefaultTimeout(5000);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});const shot=n=>out&&p.screenshot({path:`${out}/${n}.png`});
const game=()=>p.evaluate(()=>{const s=JSON.parse(localStorage['dezoito-swap-v1']);return s.games[s.cur]}),msg=()=>p.innerText('#msg');
const at=i=>p.evaluate(i=>{const r=document.querySelector(`.cell[data-i="${i}"] text`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},i);
const tap=async i=>p.touchscreen.tap(...await at(i));const mate=g=>{const i=g.val.findIndex((x,i)=>x!=g.sol[i]);return[i,g.val.findIndex((x,j)=>x==g.sol[i]&&g.sol[j]==g.val[i]&&x!=g.sol[j])]};
await p.goto(U);await p.waitForTimeout(300);ok('rules open the first time',await p.isVisible('#how'));ok('rules start at the top',await p.evaluate(()=>!document.querySelector('#how').scrollTop));await shot('how');await p.tap('#how-x');await shot('start');
ok('no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('fits without scrolling',await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
let g=await game();const lock=g.lock.indexOf(1);await tap(lock);ok('locked number explains itself',(await msg()).startsWith('Locked.')&&!(await game()).used);
let [a,d]=mate(g);await tap(a);ok('tap shows the diamond total',/ = \d+/.test(await msg()));await shot('picked');await tap(lock);ok('locked stays',(await msg()).includes('stays'));await tap(d);g=await game();ok('two taps swap',g.used==1&&g.val[a]==g.sol[a]&&g.val[d]==g.sol[d]);
await p.tap('#undo');g=await game();ok('undo puts it back but counts',g.used==1&&g.val.join()==g.start.join());
// Drag with real touch events
const cdp=await c.newCDPSession(p),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type=='touchEnd'?[]:[{x,y}]});
const drag=async(a,d,mid)=>{const[x,y]=await at(a),[u,v]=await at(d);await touch('touchStart',x,y);for(let k=1;k<9;k++)await touch('touchMove',x+(u-x)*k/8,y+(v-y)*k/8);if(mid)await mid();await touch('touchEnd');await p.waitForTimeout(60)};
await drag(a,d,async()=>{ok('drag shows the number',await p.isVisible('#ghost'));await shot('drag')});g=await game();ok('drag swaps',g.used==2&&g.val[a]==g.sol[a]&&!(await p.isVisible('#ghost')));
await drag(lock,a);ok('locked does not drag',(await game()).used==2);await drag(a,lock);ok('nothing drops on locked',(await game()).used==2);
await p.locator('.box').first().tap();ok('box explains its square',(await msg()).startsWith('This square'));await shot('box');
await p.tap('#hint');await p.waitForTimeout(500);ok('hint',(await msg()).includes('yellow and orange'));await shot('hint');const fits=()=>p.evaluate(()=>document.querySelector('#msg').getBoundingClientRect().bottom<=innerHeight);ok('hint fits',await fits());await p.tap('#msg button');g=await game();ok('hint swap',g.used==3&&g.hints==1);
await p.reload();ok('saved',(await game()).used==3&&!(await p.isVisible('#how')));
await p.tap('#new');ok('asks before leaving a board',(await msg()).includes('Leave'));await p.tap('#msg button:nth-of-type(2)');g=await game();ok('start over',g.used==0&&g.val.join()==g.start.join());
for(const k of ['j1','j4','c1','c4']){await p.tap('#b-'+k[0]);await p.tap('#l'+k[1]);await p.waitForTimeout(80);await shot(k);if(k=='j4')continue;let n=0;for(g=await game();!g.done&&n<40;n++){[a,d]=mate(g);await tap(a);await tap(d);g=await game()}
 ok(k+' solved in the fewest swaps, 3 stars',g.done&&g.used==g.par&&(await msg()).includes('★★★'));ok(k+' all green',await p.evaluate(()=>[...document.querySelectorAll('.cell,.box')].every(e=>e.classList.contains('ok'))));await p.waitForTimeout(900);await shot(k+'-won');ok('win fits',await fits())}
await p.tap('#msg button');g=await game();ok('new board',!g.done&&!g.used);
console.log(bad?bad+' problems':'all ok');await b.close()})().catch(e=>{console.log('FAIL stopped:',e.message.split('\n')[0],e.stack.match(/ui\.test\.js:\d+/)?.[0]);process.exit(1)})
