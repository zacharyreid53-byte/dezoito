// node ios/test/pictures.test.js : runs pictures.js and apple.js against a pretend Apple.
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
if(process.argv[2]!='run'){const d=fs.mkdtempSync(path.join(os.tmpdir(),'asc-')),KEY_FILE=path.join(d,'k.p8');
  fs.writeFileSync(KEY_FILE,crypto.generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey.export({type:'pkcs8',format:'pem'}));
  const env={...process.env,KEY_ID:'K',ISSUER:'I',KEY_FILE},r=spawnSync('node',[__filename,'run'],{env,encoding:'utf8'});process.stdout.write(r.stdout+r.stderr);fs.rmSync(d,{recursive:true});process.exit(r.status)}
const log=[],up={},files={'store-2-b.png':Buffer.from('second'),'store-1-a.png':Buffer.from('first'),'sale-trad.png':Buffer.from('trad!'),'sale-monthly.png':Buffer.from('month')};
const dir=path.join(__dirname,'..','store'),rd=fs.readdirSync,rf=fs.readFileSync;fs.readdirSync=(p,...a)=>p==dir?Object.keys(files):rd(p,...a);fs.readFileSync=(p,...a)=>path.dirname(String(p))==dir?files[path.basename(p)]:rf(p,...a);
let n=0;const made={};
global.fetch=async(url,o)=>{const p=url.replace('https://api.appstoreconnect.apple.com/',''),m=o.method,ok=(data,status=200)=>({ok:status<300,status,text:async()=>data===undefined?'':JSON.stringify(status<300?{data}:{errors:[{detail:'nope'}]})});
  if(url.startsWith('https://up/')){(up[url.slice(11)]??=[]).push(Buffer.from(o.body).toString());return ok()}
  if(m=='DELETE'){log.push('delete '+p);return ok()}
  if(m=='POST'){const b=JSON.parse(o.body).data,id='n'+ ++n,s=b.attributes.fileSize;made[id]=b;log.push(`post ${b.type} ${b.attributes.fileName||b.attributes.screenshotDisplayType} -> ${Object.entries(b.relationships).map(([k,v])=>k+':'+v.data.type+':'+v.data.id)}`);
    return ok({id,attributes:{uploadOperations:s&&[{method:'PUT',url:'https://up/'+b.attributes.fileName,offset:0,length:3,requestHeaders:[{name:'x',value:'1'}]},{method:'PUT',url:'https://up/'+b.attributes.fileName,offset:3,length:s-3,requestHeaders:[]}]}})}
  if(m=='PATCH'){const b=JSON.parse(o.body).data;made[b.id].sum=b.attributes.sourceFileChecksum;return ok({})}
  const x=(id,attributes)=>({id,attributes}),G={'v1/apps?filter[bundleId]=app.web.dezoito':[x('A',{bundleId:'app.web.dezoito'})],'v1/apps/A/appStoreVersions?filter[platform]=IOS':[x('V0',{appStoreState:'READY_FOR_SALE'}),x('V',{appStoreState:'PREPARE_FOR_SUBMISSION'})],
    'v1/appStoreVersions/V/appStoreVersionLocalizations':[x('L',{locale:'en-US'})],'v1/appStoreVersionLocalizations/L/appScreenshotSets':[],'v1/appScreenshotSets/n1/appScreenshots':[x('old',{})],
    'v1/apps/A/inAppPurchasesV2':[x('T',{productId:'app.web.dezoito.trad'}),x('S',{productId:'app.web.dezoito.shapes'})],'v1/apps/A/subscriptionGroups':[x('GR',{})],'v1/subscriptionGroups/GR/subscriptions':[x('M',{productId:'app.web.dezoito.monthly'})],
    'v2/inAppPurchases/T/appStoreReviewScreenshot':x('oldT',{})};
  if(p in G)return ok(G[p]);const id=p.split('/').pop();if(made[id])return ok(x(id,{assetDeliveryState:{state:'COMPLETE'}}));return ok(null,404)};
process.on('exit',c=>{const t=(name,ok)=>{console.log(ok?'ok  ':'BAD ',name);if(!ok)process.exitCode=1};
  t('no error',!c);
  t('pictures in order, in the set of the version being prepared',log.join('|').startsWith('post appScreenshotSets APP_IPHONE_67 -> appStoreVersionLocalization:appStoreVersionLocalizations:L|delete v1/appScreenshots/old|post appScreenshots store-1-a.png -> appScreenshotSet:appScreenshotSets:n1|post appScreenshots store-2-b.png'));
  t('one-time purchase: old picture replaced',log.join('|').includes('delete v1/inAppPurchaseAppStoreReviewScreenshots/oldT|post inAppPurchaseAppStoreReviewScreenshots sale-trad.png -> inAppPurchaseV2:inAppPurchases:T'));
  t('no picture, nothing changed',!log.join('|').includes(':S'));
  t('subscription without a picture gets one',log.at(-1)=='post subscriptionAppStoreReviewScreenshots sale-monthly.png -> subscription:subscriptions:M');
  t('files arrive whole',Object.entries(files).every(([f,b])=>up[f]?.join('')==b));
  t('checksums',Object.values(made).filter(b=>b.attributes.fileName).every(b=>b.sum==crypto.createHash('md5').update(files[b.attributes.fileName]).digest('hex')));if(process.exitCode)console.log(log.join('\n'))});
require('../pictures.js');
