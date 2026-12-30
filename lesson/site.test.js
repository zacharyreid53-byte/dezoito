// node site.test.js <address of the built site>. The ways into the lesson and back.
const {chromium}=require('/opt/node-tools/node_modules/playwright');const U=process.argv[2],SHOT=process.argv[3];
(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
const p=await(await b.newContext({viewport:{width:393,height:659},hasTouch:true,deviceScaleFactor:2})).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.goto(U);await p.waitForTimeout(400);ok('new player sees it',await p.isVisible('#learn'));if(SHOT)await p.screenshot({path:SHOT+'/home.png'});
await p.click('#b-d');ok('not on the daily',!(await p.isVisible('#learn')));await p.click('#b-trad');
await p.click('#b-how');ok('in How to play',await p.isVisible('#how-learn'));if(SHOT)await p.screenshot({path:SHOT+'/how.png'});
await p.click('#how-learn');await p.waitForURL('**/lesson.html');await p.click('#skip');await p.waitForSelector('#learn');ok('Skip goes home, still offered',await p.isVisible('#learn'));
await p.click('#learn');await p.waitForURL('**/lesson.html');for(const n of[6,2,8,7]){await p.keyboard.press(''+n);await p.click('#go')}
for(const[i,n]of[[12,7],[15,1],[21,6],[23,6]]){await p.focus(`.cell[data-i="${i}"]`);await p.keyboard.press('Enter');await p.keyboard.press(''+n)}
await p.click('#end .go');await p.waitForSelector('#start');await p.waitForTimeout(300);const n=await p.evaluate(()=>[document.getElementById('name').textContent,location.hash,document.getElementById('learn').hidden]);ok('first puzzle '+n,n[0]=='Junior Level 1, Puzzle 1'&&n[1]==''&&n[2]);
await p.click('#start');await p.waitForTimeout(3200);ok('it starts',await p.isVisible('#pad'));
await p.goto(U+'lesson.html');await p.waitForTimeout(200);await p.goto(U+'#hints-and-strategies');await p.waitForTimeout(300);ok('hints link',await p.isVisible('#tips'));
const q=await(await b.newContext({viewport:{width:393,height:659}})).newPage();await q.addInitScript(()=>localStorage['dezoito-v1']??=JSON.stringify({cur:'1#2',slots:{},sel:-1,notes:false,solved:{'1#1':60}}));await q.goto(U);await q.waitForTimeout(300);ok('not for someone who has solved one',!(await q.isVisible('#learn'))&&await q.isVisible('#start'));
console.log(bad?bad+' problems':'all ok');await b.close()})()
