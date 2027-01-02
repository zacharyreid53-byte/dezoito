// The reminder's part of the page, with a stand-in for the iPhone app. bash tools/collect.sh && node remind/remind.test.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),D=path.join(__dirname,'../dist');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x))};
const T={html:'text/html',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=D+(u=='/'?'/index.html':u);if(['/account.js','/sw.js'].includes(u)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8149);
const app=({remind})=>{window.ASKED=[];window.ALLOW??=true;window.DZAPP={app:'ios',google:false,...remind?{remind:true}:{}};window.webkit={messageHandlers:{dezoito:{postMessage:async m=>{ASKED.push(m);if(m.what=='remind')return!m.on?'off':ALLOW?'on':'denied';return m.what=='unfinished'||m.what=='products'||m.what=='restore'?[]:true}}}}};
(async()=>{const b=await chromium.launch(),err=[];
const go=async(o,pre)=>{const c=await b.newContext({viewport:{width:393,height:759},deviceScaleFactor:2}),p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(6000);if(pre)await p.addInitScript(pre);if(o)await p.addInitScript(app,o);await p.goto('http://127.0.0.1:8149/');await p.waitForTimeout(400);return p};
const asked=p=>p.evaluate(()=>ASKED.filter(m=>m.what=='remind')),open=p=>p.evaluate(()=>document.getElementById('settings').showModal()),today=p=>p.evaluate(()=>{const t=new Date();return[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-')});
for(const[n,o]of[['website',null],['today’s iPhone app, build 5',{remind:false}]]){const p=await go(o);await open(p);ok(n+': nothing of it shows',!(await p.isVisible('#set-remind'))&&!(await p.isVisible('#set-remind-at'))&&!(await p.isVisible('#remind-off'))&&await p.isVisible('#set-hints'));if(o)ok('and the app isn’t asked',!(await asked(p)).length)}
let p=await go({remind:true});await open(p);ok('off at first, and Apple’s question doesn’t come by itself',!(await p.isChecked('#set-remind'))&&!(await asked(p)).length&&!(await p.isVisible('#set-remind-at')));
await p.click('#set-remind');await p.waitForTimeout(100);let a=await asked(p);ok('on: 9:00, and only now asks',a.length==1&&a[0].on&&a[0].ask&&a[0].hour==9&&a[0].minute==0&&a[0].solved===null,a);
await p.fill('#set-remind-at','19:30');await p.waitForTimeout(100);a=(await asked(p)).at(-1);ok('another time',a.hour==19&&a.minute==30&&!a.ask,a);await p.locator('#set-remind-at').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/remind-on.png'});
ok('the window doesn’t scroll sideways',await p.evaluate(()=>{const d=document.getElementById('settings');return d.scrollWidth<=d.clientWidth}));
await p.reload();await p.waitForTimeout(400);a=await asked(p);ok('remembered, and planned again on opening without a question',a.length==1&&a[0].hour==19&&!a[0].ask,a);
// What the game does when the daily is solved: it saves the day's time and sends this event
const day=await today(p);
const before=(await asked(p)).length;
await p.evaluate(d=>{const k='dezoito-v1',o=JSON.parse(localStorage.getItem(k))||{};o.daily={...o.daily,[d]:61};localStorage.setItem(k,JSON.stringify(o));dispatchEvent(new CustomEvent('dezoito-daily',{detail:{what:'done'}}))},day);await p.waitForTimeout(200);
a=await asked(p);ok('solved: today’s reminder is taken away, once',a.length==before+1&&a.at(-1).solved==day,a);
await open(p);await p.click('#set-remind');await p.waitForTimeout(100);ok('off again',(await asked(p)).at(-1).on===false&&!(await p.isVisible('#set-remind-at')));
p=await go({remind:true},()=>{window.ALLOW=false});await open(p);await p.click('#set-remind');await p.waitForTimeout(100);ok('refused: the switch goes back and says why',!(await p.isChecked('#set-remind'))&&await p.isVisible('#remind-off')&&!(await p.isVisible('#set-remind-at')));await p.locator('#remind-go').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/remind-off.png'});
await p.click('#remind-go');ok('the button opens the iPhone’s Settings',await p.evaluate(()=>ASKED.at(-1).what=='notices'));
await p.evaluate(()=>{ALLOW=true;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(100);ok('allowed there: it is on when they come back',await p.isChecked('#set-remind')&&!(await p.isVisible('#remind-off')));
p=await go({remind:true},()=>localStorage.setItem('dezoito-remind','{"on":true,"at":"99:99"}'));a=await asked(p);ok('a broken saved time falls back to 9:00',a[0].hour==9,a);
ok('no page errors',!err.length,err);console.log(bad?bad+' PROBLEMS':'all ok');await b.close();s.closeAllConnections();s.close();process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
