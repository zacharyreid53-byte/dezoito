// bash tools/collect.sh && node app/test/offline.test.js
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process'),{chromium}=require('playwright');
const root=path.join(__dirname,'../..'),D=fs.mkdtempSync(os.tmpdir()+'/dz-'),T={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
fs.cpSync(root+'/dist',D,{recursive:true});let slow=0,bad=0,api=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
const mk=()=>http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;if(u.startsWith('/api/')){api++;r.writeHead(401);return r.end('{}')}const f=D+(u=='/'?'/index.html':u);
  setTimeout(()=>{if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'});r.end(fs.readFileSync(f))},u=='/'?slow:0)});
const sleep=ms=>new Promise(f=>setTimeout(f,ms));
// A new version goes out: the same files, with a mark in the page
const publish=v=>{execSync('bash tools/collect.sh',{cwd:root});for(const f of['index.html','sw.js'])fs.writeFileSync(D+'/'+f,fs.readFileSync(root+'/dist/'+f,'utf8').replace(/VERSION='\w+'/,`VERSION='${v}'`).replace('<body','<body data-v="'+v+'"'))};
(async()=>{let s=mk().listen(8141);const up=()=>new Promise(f=>{s=mk().listen(8141,f)}),down=()=>new Promise(f=>{s.close(f);s.closeAllConnections()});
const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844}}),err=[],p=await c.newPage();p.on('pageerror',e=>err.push(e.message));const U='http://127.0.0.1:8141/';
const v=()=>p.evaluate(()=>document.body.dataset.v||''),ready=()=>p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}),keys=()=>p.evaluate(()=>caches.keys());
await p.goto(U);await ready();ok('offline copy made',(await keys()).length==1,await keys());
const m=await p.evaluate(async()=>{const m=await(await fetch('/manifest.webmanifest')).json();return Promise.all(m.icons.map(async i=>{const b=await createImageBitmap(await(await fetch('/'+i.src)).blob());return b.width+'x'+b.height==i.sizes}))});ok('icons have their sizes',m.length==3&&m.every(Boolean),m);
await down();
await p.goto(U);ok('opens without internet',await p.isVisible('#tabs'));await p.goto(U+'?app=android');ok('with an address ending too',await p.isVisible('#tabs'));
ok('login code loads',await p.evaluate(()=>import('/account.js').then(m=>!!m.onUser)));
await p.goto(U+'index.html');ok('index.html too',await p.isVisible('#tabs'));
for(const g of fs.readdirSync(D).filter(f=>/^bonus-.*html$/.test(f))){await p.goto(U+g);const n=await p.evaluate(()=>document.querySelectorAll('svg path,svg polygon').length);if(!(n>5))ok(g+' without internet',false,n)}ok('Arcade games tried without internet',true);
await p.goto(U);await p.click('#b-d');await p.click('#start');await p.waitForTimeout(500);ok('the daily starts without internet',await p.evaluate(()=>document.documentElement.classList.contains('play')&&document.querySelectorAll('.cell').length==80||document.querySelectorAll('.cell').length>50));
await p.screenshot({path:'/tmp/daily-off.png'});
await up();publish('two');await p.goto(U);ok('a new version shows at once',await v()=='two',await v());for(let n=0;n<50&&(await keys()).join()!='dezoito-two';n++)await sleep(200);ok('old copy thrown away',(await keys()).join()=='dezoito-two',await keys());
await down();await p.goto(U);ok('the copy is the new version',await v()=='two',await v());await up();
const back=()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
await p.goto(U);await ready();publish('three');await back();await p.waitForFunction(()=>document.body.dataset.v=='three',null,{timeout:15000}).catch(()=>{});ok('left open: updates on coming back',await v()=='three',await v());
await p.click('#b-trad');await p.waitForTimeout(200);await p.evaluate(()=>document.getElementById('start').click());await p.waitForTimeout(300);publish('four');await back();await sleep(4000);ok('never during a game',await v()=='three'&&await p.evaluate(()=>document.documentElement.classList.contains('play')),await v());
await p.goto(U);await ready();slow=20000;const t=Date.now();await p.goto(U);ok('stuck connection: the copy after 6 seconds',Date.now()-t<9000&&await p.isVisible('#tabs'),Date.now()-t);slow=0;
ok('payments are never kept',await p.evaluate(async()=>{for(const k of await caches.keys())for(const r of await(await caches.open(k)).keys())if(/\/api\/|mp3|\/__\//.test(r.url))return false;return true})&&await p.evaluate(()=>fetch('/api/me',{method:'POST'}).then(r=>r.status))==401);
ok('no page errors',!err.length,err.join('; '));console.log(bad?bad+' PROBLEMS':'all ok');await b.close();s.closeAllConnections();s.close();process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
