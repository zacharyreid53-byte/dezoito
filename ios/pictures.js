// Puts the pictures in ios/store on the App Store page of the version that is being prepared, and the picture that Apple's review wants
// on each thing for sale. It replaces the pictures that are there. For testflight.yml, step "pictures". Needs the same key as apple.js.
//   store-1-home.png, store-2-….png: the App Store page, in this order. sale-monthly.png, sale-trad.png, sale-shapes.png: the things for sale.
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{api,ID}=require('./apple.js');
const DIR=path.join(__dirname,'store'),files=fs.readdirSync(DIR).filter(f=>f.endsWith('.png')).sort(),to=(type,id)=>({data:{type,id}});
// Reserves a place at Apple, sends the file in the parts that Apple asks for, and waits until Apple has accepted it.
const send=async(type,relationships,file)=>{const b=fs.readFileSync(path.join(DIR,file)),x=await api(type,{data:{type,attributes:{fileName:file,fileSize:b.length},relationships}});
  for(const o of x.attributes.uploadOperations){const r=await fetch(o.url,{method:o.method,headers:Object.fromEntries(o.requestHeaders.map(h=>[h.name,h.value])),body:b.subarray(o.offset,o.offset+o.length)});if(!r.ok)throw Error(`${file}: the upload answered ${r.status}`)}
  await api(type+'/'+x.id,{data:{type,id:x.id,attributes:{uploaded:true,sourceFileChecksum:createHash('md5').update(b).digest('hex')}}},'PATCH');
  for(let i=0;i<40;i++){const s=(await api(type+'/'+x.id)).attributes.assetDeliveryState;if(s?.state=='COMPLETE')return console.log('ok   '+file);if(s?.state=='FAILED')throw Error(`${file}: ${s.errors?.map(e=>e.description||e.code).join(' ')}`);await new Promise(r=>setTimeout(r,3000))}
  throw Error(file+': Apple is still working on it')};
const main=async()=>{const app=(await api('apps?filter[bundleId]='+ID)).find(a=>a.attributes.bundleId==ID);
  const version=(await api(`apps/${app.id}/appStoreVersions?filter[platform]=IOS`)).find(v=>['PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED'].includes(v.attributes.appStoreState));
  if(!version)throw Error('No version is being prepared');
  const texts=(await api(`appStoreVersions/${version.id}/appStoreVersionLocalizations`)).find(l=>l.attributes.locale=='en-US');
  // The largest iPhone. Apple shrinks these for the smaller ones.
  const TYPE='APP_IPHONE_67',set=(await api(`appStoreVersionLocalizations/${texts.id}/appScreenshotSets`)).find(s=>s.attributes.screenshotDisplayType==TYPE)
    ||await api('appScreenshotSets',{data:{type:'appScreenshotSets',attributes:{screenshotDisplayType:TYPE},relationships:{appStoreVersionLocalization:to('appStoreVersionLocalizations',texts.id)}}});
  for(const x of await api(`appScreenshotSets/${set.id}/appScreenshots`))await api('appScreenshots/'+x.id,null,'DELETE');
  for(const f of files.filter(f=>f.startsWith('store-')))await send('appScreenshots',{appScreenshotSet:to('appScreenshotSets',set.id)},f); // one by one: this is the order on the page
  const sale=async(things,kind,look,type,name)=>{for(const x of things){const f=`sale-${x.attributes.productId.split('.').pop()}.png`;if(!files.includes(f))continue;
    const old=await api(`${look}/${x.id}/appStoreReviewScreenshot`).catch(e=>{if(/^Apple 404/.test(e.message))return null;throw e});if(old)await api(type+'/'+old.id,null,'DELETE');await send(type,{[name]:to(kind,x.id)},f)}};
  await sale(await api(`apps/${app.id}/inAppPurchasesV2`),'inAppPurchases','v2/inAppPurchases','inAppPurchaseAppStoreReviewScreenshots','inAppPurchaseV2');
  for(const g of await api(`apps/${app.id}/subscriptionGroups`))await sale(await api(`subscriptionGroups/${g.id}/subscriptions`),'subscriptions','subscriptions','subscriptionAppStoreReviewScreenshots','subscription')};
main().catch(e=>{console.error('::error::'+e.message);process.exit(1)});
