// Plays Beat the Bomb on a phone. node ui.test.js address-of-the-site [folder for pictures] [device]
const {chromium,devices}=require('playwright'),U=process.argv[2],out=process.argv[3];
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[4]||'iPhone 13'],hasTouch:true}),p=await c.newPage();p.setDefaultTimeout(5000);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});const shot=n=>out&&p.screenshot({path:`${out}/${n}.png`});
await p.clock.install();
const run=async ms=>{for(;ms>0;ms-=500)await p.clock.runFor(500)};
const game=()=>p.evaluate(()=>{const s=JSON.parse(localStorage['dezoito-bomb-v1']);return s.games[s.cur]}),msg=()=>p.innerText('#msg');
const at=i=>p.evaluate(i=>{const r=document.querySelector(`.cell[data-i="${i}"] text`),t=r.parentNode.firstChild,b=t.getBBox(),m=t.getScreenCTM(),d=t.getAttribute('d').match(/-?\d+/g).map(Number),x=(d[0]*1+d[2]*1+d[4]*1)/3,y=(d[1]+d[3]+d[5])/3;return[m.a*x+m.e,m.d*y+m.f]},i);
const tap=async i=>p.touchscreen.tap(...await at(i)),num=n=>p.tap(`#nums [data-n="${n}"]`);
const fits=()=>p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth);
await p.addInitScript(()=>localStorage.setItem('dezoito-free-open','1'));await p.goto(U+'bonus-bomb.html');await run(500);ok('rules open the first time',await p.isVisible('#how'));await shot('how');await p.tap('#how-x');await shot('start');ok('start fits',await fits());
ok('board hidden before Start',await p.evaluate(()=>[...document.querySelectorAll('.cell text')].every(t=>!t.textContent)));
await p.tap('#c-go');await run(500);let g=await game();ok('bomb lands on an empty cell',g.bomb>=0&&!g.val[g.bomb]&&await p.isVisible('#bomb'));await shot('play');ok('play fits',await fits());
const first=g.bomb;await num(g.sol[g.bomb]%8+1);g=await game();ok('wrong number burns the fuse, bomb stays',g.bomb==first&&g.lives==3&&g.left<g.max-9900&&(await msg()).startsWith('Not'));await shot('wrong');
await num(g.sol[g.bomb]);g=await game();ok('right number defuses',g.at[first]==2&&g.hits==1&&g.bomb==-1);await shot('defused');await run(1000);g=await game();ok('next bomb lands elsewhere',g.bomb>=0&&g.bomb!=first);
await tap(g.val.findIndex((n,i)=>!n&&i!=g.bomb));await num(g.sol[g.bomb]%8+1);ok('only the bomb takes a number',(await game()).val.filter(n=>n).length==g.val.filter(n=>n).length);
ok('an outline shows where to look',!!await p.getAttribute('#ring','d'));
await p.tap('#pause');g=await game();await run(5000);ok('pause stops the fuse and hides numbers',(await game()).left==g.left&&await p.evaluate(()=>[...document.querySelectorAll('.cell text')].every(t=>!t.textContent)));await shot('pause');ok('pause fits',await fits());
await p.reload();await run(300);ok('saved and paused after a reload',(await game()).stage=='pause'&&(await game()).bomb==g.bomb);await p.tap('#c-go');
const bomb=g.bomb;await run(g.left-6000);await shot('panic');await run(6600);g=await game();ok('the fuse runs out: a life goes, the number shows',g.lives==2&&g.at[bomb]==3&&g.val[bomb]==g.sol[bomb]);console.log('    ',await msg());await shot('boom');await run(3600);
for(let k=0;k<90;k++){g=await game();if(g.stage!='play')break;if(g.bomb<0){await run(500);continue}await num(g.sol[g.bomb])}
ok('win',g.stage=='won'&&g.done&&g.sec>30&&await p.evaluate(()=>JSON.parse(localStorage['dezoito-bomb-best']).best.j1.lives==2)&&g.val.join()==g.sol.join());await run(900);await shot('won');ok('win fits',await fits());
for(const k of ['c4','j3','c1']){await p.tap('#b-'+k[0]);await p.tap('#l'+k[1]);await run(200);await p.tap('#c-go');await run(500);await shot(k);ok(k+' fits',await fits())
 ;if(k!='c1')await p.tap('#pause')}
for(let k=0;k<3;k++){g=await game();await run(g.left+700);if(k<2)await run(3600)}g=await game();ok('three booms end the game',g.stage=='over'&&!g.lives);await shot('lost');
ok('title clear of the buttons',await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('h1'));return r.getBoundingClientRect().right<=document.getElementById('sound').getBoundingClientRect().left}));
await p.tap('#c-go');await run(300);const h=await game();ok('try again: same board',h.stage=='play'&&h.lives==3&&h.sol.join()==g.sol.join()&&!h.hits);
// A game from the first version, where other cells could be filled and this bomb needed them
await p.evaluate(()=>{const k='dezoito-bomb-v1',s=JSON.parse(localStorage[k]),g=s.games[s.cur],e=g.val.map((n,i)=>i).filter(i=>!g.val[i]&&i!=g.bomb);delete g.v;g.stage='pause';g.hits=3;for(const i of e.slice(0,4))g.val[i]=g.sol[i]%8+1;window.DZOLD=JSON.stringify(s);localStorage.setItem('x-old',DZOLD)});
await p.goto(U+'privacy.html');await p.evaluate(()=>{localStorage.setItem('dezoito-bomb-v1',localStorage['x-old']);localStorage.removeItem('dezoito-arcade')});await p.goto(U+'bonus-bomb.html');await run(300);await p.tap('#c-go');await run(500);g=await game();ok('an old game goes on, its unsure numbers off',g.stage=='play'&&g.hits==3&&g.bomb>=0&&g.val.every((n,i)=>!n||n==g.sol[i]));
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});ok('leaving the page pauses',(await game()).stage=='pause');
console.log(bad?bad+' problems':'all ok');await b.close()})().catch(e=>{console.log('FAIL stopped:',e.message.split('\n')[0],e.stack.match(/ui\.test\.js:\d+/)?.[0]);process.exit(1)})
