// Achievements on a phone: past games count, a win earns one, they stay earned, and they follow S.at.
// node achievements/achievements.test.js http://127.0.0.1:8123/ [folder for pictures]   (serve dist/)
const {chromium,devices}=require('playwright'),U=process.argv[2],out=process.argv[3];let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x)??'')};
(async()=>{const b=await chromium.launch(),err=[];
const phone=async(seed,o={})=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',...o}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>/^achievements/.test(m.text())&&err.push(m.text()));
  await p.goto(U+'privacy.html');await p.evaluate(seed||(()=>{}));await p.goto(U);return p};
const at=p=>p.evaluate(()=>Object.keys(DZ.get().S.at||{}).filter(k=>k.startsWith('won-')).map(k=>k.slice(4)).sort()),snap=(p,n)=>out&&p.screenshot({path:`${out}/${n}.png`});
const solve=p=>p.evaluate(async()=>{const $=i=>document.getElementById(i);$('start').click();await new Promise(r=>setTimeout(r,50));document.body.click();const g=DZ.get().S.slots[DZ.get().S.cur];for(let i=0;i<g.sol.length;i++)if(!g.given[i]){document.querySelector(`.cell[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector(`#pad [data-n="${g.sol[i]}"]`).click()}});
let p=await phone();await p.waitForTimeout(1300);ok('new player: nothing earned, no note',!(await at(p)).length&&!await p.isVisible('#ach-new'),await at(p));
await p.click('#b-stats');ok('button in Your stats',(await p.innerText('#b-ach')).includes('0 of 24'),await p.innerText('#b-ach'));await snap(p,'stats-new');await p.click('#st-x');
await solve(p);await p.waitForSelector('#ach-new:not([hidden])');await p.waitForTimeout(700);ok('first win noted',(await p.innerText('#ach-new')).includes('First win'),await p.innerText('#ach-new'));await snap(p,'note');
ok('kept',(await at(p)).join()=='wins1',await at(p));await p.click('#ach-in');ok('the note opens the window',await p.isVisible('#ach')&&(await p.innerText('#ach-n'))=='1 of 24 earned');
await p.click('#ach-x');await p.reload();await p.waitForTimeout(1300);ok('not noted twice',!await p.isVisible('#ach-new'));
// A player from before: 120 wins, a past streak of 8, level 4 without help, two bosses
const old=()=>{const L={},solved={},daily={};for(let i=0;i<120;i++)L['g'+i]=[i<8?'d2026-12-'+String(10+i):i==9?'j4#1':i==10?'x1#1':'2#'+(i%50+1),1.7e12+i*1e6,700+i,i==9?0:1,0,1,0,1,1];
  for(let i=1;i<=49;i++)solved['2#'+i]=700;solved['j4#1']=500;solved['x1#1']=500;for(let i=10;i<18;i++)daily['2026-12-'+i]=i==12?400:900;
  const g={level:1};localStorage.setItem('dezoito-boss-badges','{"2026-12-28":"900:1"}');window.seed={L,solved,daily};
  return fetch('./').then(r=>r.text()).then(t=>{const k=t.match(/localStorage\.setItem\(KEY/)&&t.match(/KEY='([^']+)'/)[1];localStorage.setItem('seed',JSON.stringify({k,L,solved,daily}))})};
p=await phone(old);await p.evaluate(()=>{const{L,solved,daily}=JSON.parse(localStorage.seed),{S,pro}=DZ.get();DZ.put({...S,log:L,solved,daily,comp:{},last:S.last||{},at:{...S.at}},pro)});await p.waitForSelector('#ach-new:not([hidden])');await p.waitForTimeout(700);await snap(p,'note-many');
const want='alone,boss1,daily1,fast10,first25,four,sizes,star,streak3,streak7,wins1,wins10,wins100,wins50';ok('past games count',(await at(p)).join()==want,await at(p));
await p.click('#b-stats');await p.waitForTimeout(600);await snap(p,'stats-old');await p.click('#b-ach');await p.waitForTimeout(600);await snap(p,'window');for(const[i,y]of[[2,620],[3,1240],[4,1900]]){await p.evaluate(y=>document.getElementById('ach').scrollTop=y,y);await snap(p,'window'+i)}
ok('progress shown',/49 of 50/.test(await p.innerText('#ach-l'))&&/120 of 250/.test(await p.innerText('#ach-l')));ok('no sideways scrolling',await p.evaluate(()=>{const d=document.getElementById('ach');return d.scrollWidth<=d.clientWidth}));
// Taken away from the record, still earned
await p.evaluate(()=>{const{S,pro}=DZ.get();DZ.put({...S,log:{},daily:{},solved:{}},pro)});await p.waitForTimeout(1200);ok('earned stays earned',(await at(p)).join()==want);
// Coming from the account: no second note
p=await phone();await p.waitForTimeout(1200);await p.evaluate(()=>{const{S,pro}=DZ.get();DZ.put({...S,log:{a:['1#1',1.7e12,300,1,0,1,0,2,1]},solved:{'1#1':300},daily:{},comp:{},at:{'won-wins1':1.7e12}},pro)});await p.waitForTimeout(1500);ok('earned on another device: quiet',!await p.isVisible('#ach-new')&&(await at(p)).join()=='wins1',await at(p));
// Not in the middle of a game
await p.evaluate(()=>document.getElementById('start').click());await p.waitForTimeout(200);await p.evaluate(()=>{document.body.click();const{S,pro}=DZ.get();S.at['boss2026-12-28']='900:0';dispatchEvent(new Event('pageshow'))});await p.waitForTimeout(1500);ok('quiet while playing',!await p.isVisible('#ach-new'));
for(const[w,h]of[[320,568],[844,390],[1280,800]]){p=await phone(null,{viewport:{width:w,height:h},isMobile:w<900});await solve(p);await p.waitForSelector('#ach-new:not([hidden])');await p.waitForTimeout(700);const q=await p.locator('#ach-in').boundingBox();ok(`note fits ${w}x${h}`,q.x>=0&&q.x+q.width<=w,q);await snap(p,'note-'+w);await p.click('#ach-in');await p.waitForTimeout(600);await snap(p,'window-'+w)}
ok('no errors',!err.length,err);console.log(bad?bad+' failed':'all passed');await b.close();process.exit(bad?1:0)})();
