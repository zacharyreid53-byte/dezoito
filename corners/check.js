// Usage: node check.js folder 393x659 [main or arcade] [folder for pictures]. It lists every rounded box whose corner isn't concentric with the rounded box around it
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const dir=process.argv[2],shots=process.argv[5];if(shots)fs.mkdirSync(shots,{recursive:true});
const srv=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const probe=()=>{const line=c=>c.backgroundImage=='none'&&/, 0\)$|transparent/.test(c.backgroundColor)&&c.boxShadow=='none'&&!(parseFloat(c.borderLeftWidth)>0);const px=(s,w)=>{const v=s.split(' ')[0];return v.endsWith('%')?parseFloat(v)/100*w:parseFloat(v)};const nm=e=>e.id?'#'+e.id:e.localName+(e.className&&typeof e.className=='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+(e.parentElement&&!e.parentElement.id?'':'<#'+(e.parentElement?.id||''));
 const painted=(e,c)=>c.backgroundImage!='none'||!/, 0\)$|transparent/.test(c.backgroundColor)||c.boxShadow!='none'||parseFloat(c.borderTopWidth)>0&&c.borderTopStyle!='none';
 const top=[...document.querySelectorAll('dialog[open]')].pop()||document.body,box=[];
 for(const e of [top,...top.querySelectorAll('*')]){if(e.closest('svg')&&e.localName!='svg')continue;const q=e.getBoundingClientRect(),c=getComputedStyle(e);if(q.width<3||q.height<3||c.visibility=='hidden'||e===document.body)continue;
  let a=c;for(const pe of ['::before']){const b=getComputedStyle(e,pe);if(b.content!='none'&&b.borderRadius!='0px')a={...{},paint:1}}
  const p=a.paint||painted(e,c);if(!p||!a.paint&&line(c))continue;const W=q.width,cap=Math.min(W,q.height)/2;const R=['TopLeft','TopRight','BottomLeft','BottomRight'].map(k=>Math.min(cap,px(c['border'+k+'Radius'],W)));box.push({e,q,R,c})}
 const out=[];for(const b of box){let o;for(let p=b.e.parentElement;p&&!o;p=p.parentElement){o=box.find(x=>x.e===p&&Math.max(...x.R)>0);if(p===top)break}if(!o)continue;const s=[];
  const g={l:b.q.left-o.q.left,r:o.q.right-b.q.right,t:b.q.top-o.q.top,b:o.q.bottom-b.q.bottom};if(o.e.scrollHeight>o.e.clientHeight+2&&o.e.localName!='button')g.b=o.q.top+o.e.clientTop*2+o.e.scrollHeight-o.e.scrollTop-b.q.bottom;
  ['tl','tr','bl','br'].forEach((k,i)=>{const dy=g[k[0]],dx=g[k[1]],Ro=o.R[i];if(dx<0||dy<0||dx>44||dy>44)return;const gap=Math.max(dx,dy),want=Ro-gap;
   if(Math.max(dx,dy)<Ro&&!(b.R[i]>=Math.min(b.q.width,b.q.height)/2-.5&&b.q.height<40)&&(Math.abs(dx-dy)>2||Math.abs(want-b.R[i])>1))s.push(`${k} gap ${dx.toFixed(1)}/${dy.toFixed(1)} outer ${Ro.toFixed(1)} inner ${b.R[i].toFixed(1)}`)});
  if(s.length)out.push(nm(b.e)+' in '+nm(o.e)+': '+s.join('; '))}return out};
(async()=>{const U=`http://127.0.0.1:${srv.address().port}/`,b=await chromium.launch(),all={};
for(const[w,h]of([process.argv[3].split('x').map(Number)])){const x=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:shots?2:1,hasTouch:w<1000,reducedMotion:'reduce',serviceWorkers:'block'});
 await x.addInitScript(()=>{for(const k of['free','mines','mystery','color','shapes'])localStorage.setItem('dezoito-'+k+'-open','1')});
 const p=await x.newPage();p.setDefaultTimeout(1500);p.on('pageerror',e=>/about:blank|localStorage/.test(p.url()+e.message)||console.log('ERR',p.url(),e.message));
 const see=async n=>{await p.waitForTimeout(150);for(const l of await p.evaluate(probe))(all[l]??=new Set).add(n+'@'+w);if(shots)await p.screenshot({timeout:9000,path:`${shots}/${w}_${n}.png`})};
 const step=async(n,f)=>{try{await f();await see(n)}catch(e){console.log('SKIP',w,n,e.message.split('\n')[0])}};
 const go=async h=>{await p.goto('about:blank');await p.goto(U+h);await p.waitForTimeout(350)};
 const part=process.argv[4];if(part!='arcade'){await go('');await see('home');
 await step('play',async()=>{await p.click('#start');await p.evaluate(()=>document.body.click());await p.waitForTimeout(3600)});
 await step('hint',()=>p.click('#hint'));await step('paused',()=>p.evaluate(()=>document.getElementById('pause').click()));await step('resume-home',()=>p.evaluate(()=>document.getElementById('full').click()));
 await step('solved',async()=>{await p.click('#start');await p.evaluate(()=>{document.body.click();const $=i=>document.getElementById(i);let n=0;while(!$('msg').textContent.includes('Solved')&&n++<99){$('hint').click();$('msg').querySelector('button')?.click()}});});
 await step('solved-home',()=>p.evaluate(()=>document.getElementById('full').click()));
 await step('daily',()=>p.click('#b-d'));
 for(const a of['how-to-play','hints-and-strategies','extras','shaped-play']){await go('#'+a);await see(a)}
 await go('');await step('pals',()=>p.click('#b-pals'));
 await p.evaluate(()=>{for(const e of document.querySelectorAll('#pals>div>*,#pals [hidden]'))e.hidden=false});await see('pals-all');
 await go('');for(const d of await p.evaluate(()=>[...document.querySelectorAll('dialog')].map(d=>d.id))){await step('dlg-'+d,()=>p.evaluate(d=>{const B={'me-d':'me',stats:'b-stats',settings:'b-set',pick:'choose'}[d];document.querySelectorAll('dialog[open]').forEach(e=>e.close());const b=document.getElementById(B);if(b&&b.offsetWidth)b.click();const e=document.getElementById(d);if(!e.open)e.showModal()},d));}
 }if(part!='main')for(const f of fs.readdirSync(dir).filter(f=>/^(bonus-.*|lesson|privacy|terms|support)\.html$/.test(f))){await go(f);const n=f.replace('.html','');await see(n);
  if(/lesson|privacy|terms|support/.test(n))continue;
  if(n=='bonus-christmas')await step(n+'-play',()=>p.click('#doors a'));
  const c=p.locator('.cell:not(.given):not(.lock)').first();await step(n+'-sel',()=>c.click({force:true}));if(await p.locator('#hint').isVisible())await step(n+'-hint',()=>p.click('#hint'));
  for(const d of await p.evaluate(()=>[...document.querySelectorAll('dialog')].map((d,i)=>i)))await step(n+'-dlg'+d,()=>p.evaluate(d=>{document.querySelectorAll('dialog[open]').forEach(e=>e.close());document.querySelectorAll('dialog')[d].showModal()},d))}
 await x.close()}
let n=0;for(const[k,v]of Object.entries(all)){n++;console.log(k,'  ['+[...v].slice(0,4).join(' ')+(v.size>4?' +'+(v.size-4):'')+']')}console.log(n,'not concentric');await b.close();srv.close()})()
