// node ui.test.js [folder for pictures] [names, to run in parts]: plays all 12 by touch on a phone screen, checks the rules around mistakes, saving and screen fit.
const {chromium,devices}=require('playwright'),fs=require('fs'),assert=require('assert'),out=process.argv[2],PUZ=JSON.parse(fs.readFileSync(__dirname+'/puzzles.json'));
const url='file://'+require('path').resolve(__dirname,'draft.html');
(async()=>{const b=await chromium.launch(),errs=[];
 const x=await b.newContext({...devices['iPhone 13']}),p=await x.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);assert.equal(await p.locator('#doors a').count(),12);if(out)await p.screenshot({path:out+'/home.png'});
 const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(await wide()<=0,'home too wide');
 const part=(process.argv[3]||'').split(',').filter(Boolean),keys=part.length?part:Object.keys(PUZ);
 for(const k of keys){const[g,s]=PUZ[k];await p.goto(url+'#'+k);await p.waitForSelector('#play:not([hidden])');assert(await wide()<=0);
  const fit=await p.evaluate(()=>[document.querySelector('#tools').getBoundingClientRect().bottom,innerHeight,document.querySelector('#plate').getBoundingClientRect().width|0]);console.log(k,'tools end',fit[0]|0,'of',fit[1],'board',fit[2]);assert(fit[0]<=fit[1],k+' keys off screen');
  const empty=[...g].map((c,i)=>c=='0'?i:-1).filter(i=>i>=0),tap=async(i,n)=>{const[x,y]=await p.evaluate(i=>{const t=document.querySelector(`.cell[data-i="${i}"] path`),m=t.getScreenCTM(),d=t.getAttribute('d').match(/-?[\d.]+/g).map(Number),q=new DOMPoint((d[0]*2+d[2]+d[4])/4,(d[1]*2+d[3]+d[5])/4).matrixTransform(m);return[q.x,q.y]},i);await p.touchscreen.tap(x,y);await p.tap('#d'+n)};
  if(k=='tree'){ // a mistake stays hidden until the board is full
   const i=empty[0],w=+s[i]%8+1;await tap(i,w);assert.equal(await p.locator('.bad').count(),0);
   for(const j of empty.slice(1))await tap(j,s[j]);assert.equal(await p.locator('.bad').count(),1);assert.equal(await p.locator('#board.won').count(),0);
   await p.reload();assert.equal(await p.locator(`.cell[data-i="${i}"] text`).textContent(),''+w,'saved');await tap(i,s[i])}
  else{const h=empty.length>>1;let n=0;for(const j of empty){if(n++==h&&out)await p.screenshot({path:`${out}/${k}-mid.png`});await tap(j,s[j])}}
  assert.equal(await p.locator('#board.won').count(),1,k+' solved');if(out){await p.waitForTimeout(k=='tree'?1500:6200);await p.screenshot({path:`${out}/${k}-won.png`})}}
 await p.goto(url+'#puzzles');await p.waitForTimeout(200);assert.equal(await p.locator('#doors .done').count(),keys.length);assert.match(await p.textContent('#count'),keys.length==12?/All 12/:/ of 12 solved/);if(out)await p.screenshot({path:out+'/home-done.png',fullPage:true});
 // hints alone finish a puzzle
 const y=await b.newContext({viewport:{width:1280,height:800}}),q=await y.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(url+'#gift');let n=0;if(out)await q.screenshot({path:out+'/desk.png'});
 while(!await q.locator('#board.won').count()&&n++<150){await q.click('#hint');assert(!/^This cell is/.test(await q.textContent('#msg span')),'blind hint');await q.click('#msg button')}
 console.log('gift by hints',n);assert(n<150);await q.goto(url+'#puzzles');if(out){await q.waitForTimeout(300);await q.screenshot({path:out+'/desk-home.png'})}
 const z=await b.newContext({viewport:{width:375,height:553}}),r=await z.newPage();await r.goto(url+'#gift');console.log('small phone tools end',await r.evaluate(()=>document.querySelector('#tools').getBoundingClientRect().bottom|0),'of 553');if(out)await r.screenshot({path:out+'/small.png'});
 assert.deepEqual(errs,[]);console.log('all good');await b.close()})().catch(e=>{console.error(e);process.exit(1)})
