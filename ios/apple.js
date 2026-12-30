// Registers the app's identifier with Apple if it isn't there yet, and prints the team it belongs to. For testflight.yml.
// Needs KEY_ID, ISSUER and KEY_FILE: an App Store Connect key.
const{createPrivateKey,sign}=require('crypto'),fs=require('fs'),{KEY_ID,ISSUER,KEY_FILE}=process.env,ID='app.web.dezoito';
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),now=Date.now()/1000|0,t=b({alg:'ES256',kid:KEY_ID,typ:'JWT'})+'.'+b({iss:ISSUER,iat:now,exp:now+600,aud:'appstoreconnect-v1'});
const token=t+'.'+sign('sha256',Buffer.from(t),{key:createPrivateKey(fs.readFileSync(KEY_FILE)),dsaEncoding:'ieee-p1363'}).toString('base64url');
const api=async(path,body)=>{const r=await fetch('https://api.appstoreconnect.apple.com/v1/'+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:body&&JSON.stringify(body)}),j=await r.json();if(!r.ok)throw Error(`Apple ${r.status}: ${j.errors?.map(e=>e.detail).join(' ')}`);return j.data};
(async()=>{const find=async()=>(await api('bundleIds?filter[identifier]='+ID)).find(x=>x.attributes.identifier==ID);
  const x=await find()||await api('bundleIds',{data:{type:'bundleIds',attributes:{identifier:ID,name:'Dezoito',platform:'IOS'}}});
  const app=(await api('apps?filter[bundleId]='+ID)).find(a=>a.attributes.bundleId==ID);
  if(process.argv[2]=='upload'&&!app)throw Error('The app isn’t in App Store Connect yet. Create it there first, with the bundle ID '+ID);
  console.log(x.attributes.seedId)})().catch(e=>{console.error('::error::'+e.message);process.exit(1)});
