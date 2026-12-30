// The site as the Android app shows it: nothing for sale. bash tools/collect.sh && node app/test/android.test.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),D=path.join(__dirname,'../../dist');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
const T={html:'text/html',js:'text/javascript',svg:'image/svg+xml'};let me=null;
const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=D+(u=='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8143);
(async()=>{const b=await chromium.launch(),U='http://127.0.0.1:8143/',err=[];for(const app of[true,false]){const c=await b.newContext({viewport:{width:412,height:839}}),p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(6000);
await p.goto(U+(app?'?app=android':''));const N=app?'app: ':'website: ',priced=()=>p.evaluate(()=>/\$\d/.test(document.body.innerText)),labels=()=>p.evaluate(()=>[...document.querySelectorAll('[aria-label*="$"]')].length),shut=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
if(app)ok(N+'address tidied',!(await p.evaluate(()=>location.search)));let seen=[];
await p.click('#b-extras');await p.waitForTimeout(200);if(await priced())seen.push('arcade');if(await labels())seen.push('labels');if(app)await p.screenshot({path:'/tmp/app-arcade.png',fullPage:true});
for(const d of['pro','trad','mines','mystery','color','shapes','lb']){await p.evaluate(d=>d=='lb'?window.DZBOARD():document.getElementById(d).showModal(),d);if(await priced())seen.push(d);if(app){ok(N+d+' says where it stands',await p.locator('#'+d).getByText('This isn’t sold in the app').count()==1);if(d=='trad'||d=='lb')await p.screenshot({path:`/tmp/app-${d}.png`})}await shut()}
if(app){ok(N+'no price anywhere',!seen.length,seen);await p.goto(U+'bonus-mines.html');await p.goto(U+'#minesweeper');await p.waitForTimeout(500);ok(N+'still the app after a game page',!(await priced())&&await p.evaluate(()=>sessionStorage['dezoito-app'])=='android');
 await p.click('#mines-buy .lb-go');ok(N+'sign-in opens',await p.isVisible('#me-d'))}
else ok(N+'offers as before',seen.length==9&&seen.includes('labels'),seen);await c.close()}
ok('no page errors',!err.length,err.join('; '));console.log(bad?bad+' PROBLEMS':'all ok');await b.close();s.closeAllConnections();s.close();process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
