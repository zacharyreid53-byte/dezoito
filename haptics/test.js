// What the phone is asked to play, in every game. bash tools/collect.sh && node haptics/test.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright'),D=path.join(__dirname,'../dist');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
const T={html:'text/html',js:'text/javascript',svg:'image/svg+xml'};
const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=D+(u=='/'?'/index.html':u);if(u=='/sw.js'||u.startsWith('/api/')||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8163);
// How each kind of phone answers; FELT lists what it played
const phone=kind=>{window.FELT=[];const buzz=x=>{FELT.push(JSON.stringify(x));return true};
  if(kind=='android')navigator.vibrate=buzz;else Object.defineProperty(Navigator.prototype,'vibrate',{value:undefined});
  if(kind=='app'||kind=='old'){window.DZAPP={app:'ios',google:false,...kind=='app'&&{haptics:true}};window.webkit={messageHandlers:{dezoito:{postMessage:async m=>{if(m.what=='haptic')buzz(m.kind);return[]}}}}}
  for(const k of['shapes','mines','mystery','color','free','bomb','climb'])localStorage.setItem(`dezoito-${k}-open`,'1');localStorage.setItem('dezoito-lesson','1')};
(async()=>{const b=await chromium.launch(),U='http://127.0.0.1:8163/',err=[];
const go=async(kind,page='',o=devices['iPhone 13'])=>{const c=await b.newContext({...o,defaultBrowserType:undefined}),p=await c.newPage();p.on('pageerror',e=>err.push(page+': '+e.message));p.setDefaultTimeout(6000);await p.addInitScript(phone,kind);await p.goto(U+page);await p.waitForTimeout(400);return p};
const felt=async p=>{await p.waitForTimeout(60);return p.evaluate(()=>FELT.splice(0).join())};
const js=(p,f,...a)=>p.evaluate(f,...a);
// The main game, by real taps. Puzzle 1 of the first level, with its answers worked out by the game itself.
const start=async p=>{await p.tap('#start');await p.waitForTimeout(200);await js(p,()=>document.body.click());await p.waitForTimeout(200)};
const empty=p=>p.$$eval('#board .cell',a=>a.filter(e=>/empty/i.test(e.getAttribute('aria-label'))).map(e=>+e.dataset.i));
const at=(p,i)=>js(p,i=>document.querySelector(`#board .cell[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),i),key=(p,n)=>js(p,n=>document.querySelectorAll('#pad button')[n-1].click(),n);
const save=p=>js(p,()=>{const S=JSON.parse(localStorage.getItem('dezoito-v1'));return S.slots[S.cur]});
for(const[kind,tap,win]of[['app','"tap"','"win"'],['android','15','[30,70,30,70,90]']]){const p=await go(kind);await start(p);await felt(p);
  await key(p,3);ok(kind+': a number with no cell picked is silent',await felt(p)=='');
  const E=await empty(p),{sol}=await save(p),i=E[0],right=sol[i],wrong=right%8+1;
  await at(p,i);ok(kind+': picking a cell is silent',await felt(p)=='');
  await key(p,right);const a=await felt(p);await p.tap('#erase');await felt(p);await key(p,wrong);const c=await felt(p);ok(kind+': right and wrong numbers feel the same',a==tap&&c==tap,[a,c]);
  const given=await p.$eval('#board .cell.given',e=>+e.dataset.i);await at(p,given);await key(p,1);ok(kind+': a clue that stays is silent',await felt(p)=='');
  for(const j of E.slice(1)){await at(p,j);await key(p,sol[j])}const last=await felt(p);ok(kind+': a full board with a mistake ends with the light tap',last==Array(E.length-1).fill(tap).join(),last);
  await at(p,i);await key(p,right);const w=await felt(p);ok(kind+': solving gives only the stronger one',w==win&&(await save(p)).done,w)}
{const p=await go('app');await js(p,()=>document.getElementById('settings').showModal());ok('switch shows, and is on',await p.isVisible('label[for=set-vibration]')&&await p.isChecked('#set-vibration'));await p.screenshot({path:'/tmp/haptics-settings.png'});
  await p.tap('label[for=set-vibration]');ok('turning it off is silent',await felt(p)=='');await p.reload();await p.waitForTimeout(300);ok('it stays off',!(await p.isChecked('#set-vibration')));await start(p);await at(p,(await empty(p))[0]);await key(p,2);ok('and then entries are silent',await felt(p)=='');
  await p.goto(U+'bonus-heart.html');await p.waitForTimeout(300);const i=(await empty(p))[0];await at(p,i);await key(p,2);ok('in the Arcade too',await felt(p)=='');
  await p.goto(U);await js(p,()=>document.getElementById('settings').showModal());await p.tap('label[for=set-vibration]');ok('turning it on gives a tap',await felt(p)=='"tap"')}
for(const[n,k,o]of[['iPhone Safari','none'],['the app before this build','old'],['a computer','android',{viewport:{width:1200,height:800}}]]){const p=await go(k,'',o);await js(p,()=>document.getElementById('settings').showModal());ok(n+': no switch',!(await p.isVisible('label[for=set-vibration]')));await js(p,()=>document.getElementById('settings').close());await js(p,()=>dzHaptic('win'));ok(n+': nothing played',await felt(p)=='')}
// Every Arcade game with keys: an entry gives a tap. Every page: a win gives the stronger one.
const one=async f=>{const p=await go('app',f),g=f.replace(/bonus-|\.html/g,'');
  if(g=='christmas'){await js(p,()=>document.querySelector('#doors a').click());await p.waitForTimeout(400)}
  await js(p,()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));if(g=='bomb'){await js(p,()=>document.getElementById('c-go').click());await p.waitForTimeout(1500)}
  if(g=='climb'){await js(p,()=>document.querySelector('#msg button').click());await p.waitForTimeout(200)}
  if(g=='lesson'){ok(g+': page loads',true);await js(p,()=>dzHaptic('win'));ok(g+' plays',await felt(p)=='"win"');return p.context().close()}
  await felt(p);let got='';
  if(g=='swap'||g=='mines'){const n=await js(p,()=>document.querySelectorAll('#board .cell').length);
    for(let i=0;i<n&&!got;i++){await p.locator('#board .cell').nth(i).tap({force:true}).catch(()=>{});got=await felt(p)}}
  else if(g=='bomb'){await js(p,()=>{for(let n=1;n<9&&!FELT.length;n++)document.querySelector(`#nums [data-n="${n}"]`).click()});got=(await felt(p)).split(',')[0]}
  else{for(const i of(await empty(p)).slice(0,1)){await at(p,i);await key(p,2);got=await felt(p)}}
  ok(g+': an entry gives a tap',got=='"tap"',got);
  const src=fs.readFileSync(D+'/'+f,'utf8');ok(g+': its win is wired to the stronger one',src.includes("window.dzHaptic?.('win')"));await p.context().close()};
{const L=fs.readdirSync(D).filter(f=>/^bonus-.*html$/.test(f)||f=='lesson.html');await Promise.all([0,1,2,3].map(async()=>{while(L.length)await one(L.shift())}))}
ok('no errors',!err.length,err.slice(0,5));await b.close();s.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)})();
