// Plays with the two switches and reads what a screen reader would. node access/access.test.js http://127.0.0.1:8123/  (serves dist/)
const {chromium}=require('/opt/node-tools/node_modules/playwright');const U=process.argv[2]||'http://127.0.0.1:8123/';let bad=0;
const ok=(t,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',t,c?'':x)};
(async()=>{const b=await chromium.launch();
const open=async(o={})=>{const c=await b.newContext({viewport:{width:393,height:659},hasTouch:true,...o}),p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>ok('no error',false,e.message));return p};
const size=(p,s)=>p.evaluate(s=>parseFloat(getComputedStyle(document.querySelector(s)).fontSize),s),said=async p=>{await p.waitForTimeout(250);return p.textContent('#aloud')};
const empties=p=>p.evaluate(()=>[...document.querySelectorAll('.cell')].map((c,i)=>!c.matches('.given,.lock')&&!c.textContent.trim()?i:-1).filter(i=>i>=0));
// The middle of a cell's box lies on its long side, so tap nearer the right angle.
const cell=async(p,i)=>{const q=await p.evaluate(i=>{const e=document.querySelector(`.cell[data-i="${i}"] path`),[x,y,a,,,b]=e.getAttribute('d').match(/-?\d+/g).map(Number),m=e.getScreenCTM(),q=new DOMPoint(x+(a-x)*.3,y+(b-y)*.3).matrixTransform(m);return[q.x,q.y]},i);await p.touchscreen.tap(...q)};
const label=(p,i)=>p.getAttribute(`.cell[data-i="${i}"]`,'aria-label');
{const p=await open();await p.goto(U);await p.waitForTimeout(300);
 ok('hidden board is left out',await p.getAttribute('#board','aria-hidden')=='true'&&await p.locator('.cell[tabindex="0"]').count()==0);
 await p.tap('#gear');ok('both off at first',!(await p.isChecked('#set-big'))&&!(await p.isChecked('#set-contrast')));
 await p.waitForTimeout(500);await p.tap('label[for=set-big]');await p.tap('label[for=set-contrast]');ok('classes',await p.evaluate(()=>document.documentElement.matches('.big.contrast')));
 await p.tap('#set-x');await p.reload();await p.waitForTimeout(300);ok('kept after a reload',await p.evaluate(()=>document.documentElement.matches('.big.contrast')));
 await p.tap('#start');ok('countdown is said',/Starting in 3/.test(await said(p)));ok('still hidden while counting',await p.getAttribute('#board','aria-hidden')=='true');
 await p.waitForTimeout(3000);ok('board shows',await p.getAttribute('#board','aria-hidden')==null);ok('focus is on a cell, without a mark',await p.evaluate(()=>!!document.activeElement.closest('.cell')&&!document.activeElement.matches(':focus-visible')));
 const e=await empties(p);await cell(p,e[0]);let t=await said(p);ok('the diamond is said',/blank/.test(t)&&/still need|in no square/.test(t)&&!/[?+]/.test(t),t);ok('selected',/: empty, selected$/.test(await label(p,e[0])),await label(p,e[0]));
 await p.tap('#notes');await p.tap('#d2');await p.tap('#d5');t=await said(p);ok('notes are said',t=='Notes 2, 5',t);ok('notes in the label',/: notes 2, 5, selected$/.test(await label(p,e[0])),await label(p,e[0]));
 await p.tap('#notes');await p.tap('#d4');t=await said(p);ok('entry is said',/^4 entered\. /.test(t),t);await p.tap('#erase');t=await said(p);ok('erase is said',/^Erased/.test(t),t);
 ok('number size',await size(p,'.cell text:not(.n)')==56);ok('time in words',/^Time: \d+ seconds?$/.test(await p.getAttribute('#time','aria-label')),await p.getAttribute('#time','aria-label'));
 const sol=await p.evaluate(()=>{const S=JSON.parse(localStorage['dezoito-v1']);return S.slots[S.cur].sol});
 await cell(p,e[1]);await p.tap('#d'+(sol[e[1]]%8+1));await p.tap('#check');await p.waitForTimeout(100);ok('wrong is in the label',/, wrong, selected$/.test(await label(p,e[1])),await label(p,e[1]));ok('wrong is underlined',await p.locator('.cell.bad .under').count()==1);
 await p.tap('#pause');await p.waitForTimeout(100);ok('paused board is left out',await p.getAttribute('#board','aria-hidden')=='true');await p.tap('#start');await p.waitForTimeout(150);ok('and back',await p.getAttribute('#board','aria-hidden')==null);
 // The Arcade follows the same switches.
 for(const n of 'heart swap bomb mines climb boss mystery color christmas'.split(' ')){await p.evaluate(()=>{for(const k of['free','mines','mystery','color','shapes'])localStorage.setItem('dezoito-'+k+'-open','1')});await p.goto(U+`bonus-${n}.html`);await p.waitForTimeout(700);
  ok(n+' follows',await p.evaluate(()=>document.documentElement.matches('.big.contrast')));
  await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});for(const s of['#c-go','button:has-text("Start climbing")','text=Candle'])if(await p.locator(s).first().isVisible().catch(()=>0))await p.locator(s).first().tap();await p.waitForTimeout(400);
  const L=await p.evaluate(()=>[...document.querySelectorAll('.cell')].map(c=>c.getAttribute('aria-label')));
  ok(n+' has '+L.length+' clear labels',L.length>40&&L.every(x=>/row \d+, column \d+, (upper|lower) (left|right)/i.test(x))&&new Set(L.map(x=>x.match(/row \d+, column \d+, \w+ \w+/i)[0])).size==L.length,L.slice(0,3))}
 await p.context().close()}
{const p=await open({contrast:'more'});await p.goto(U);ok('follows the phone’s own contrast setting',await p.evaluate(()=>document.documentElement.matches('.contrast:not(.big)')));
 await p.tap('#gear');await p.waitForTimeout(500);ok('and the switch shows it',await p.isChecked('#set-contrast'));await p.tap('label[for=set-contrast]');await p.reload();ok('until it is turned off here',await p.evaluate(()=>!document.documentElement.matches('.contrast')))}
{const p=await open();await p.goto(U);ok('nothing changes when both are off',await p.evaluate(()=>!document.documentElement.matches('.contrast,.big')))}
console.log(bad?bad+' problems':'all ok');await b.close();process.exit(bad?1:0)})()
