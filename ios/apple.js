// Registers the app's identifier with Apple if it isn't there yet, and prints the team it belongs to. For testflight.yml.
// Needs KEY_ID, ISSUER and KEY_FILE: an App Store Connect key. pictures.js uses its connection to Apple.
const{createPrivateKey,sign}=require('crypto'),fs=require('fs'),{KEY_ID,ISSUER,KEY_FILE}=process.env,ID='app.web.dezoito';
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),now=Date.now()/1000|0,t=b({alg:'ES256',kid:KEY_ID,typ:'JWT'})+'.'+b({iss:ISSUER,iat:now,exp:now+600,aud:'appstoreconnect-v1'});
// A key that was pasted without its first and last line, on one line, or in base64 is put right, also in the file, which xcodebuild reads later.
const key=(()=>{let k=fs.readFileSync(KEY_FILE,'utf8').trim();if(!k.includes('BEGIN')&&Buffer.from(k,'base64').toString().includes('BEGIN'))k=Buffer.from(k,'base64').toString();
  k=k.replace(/-----[^-]+-----/g,'').replace(/\\n|\s/g,'');const pem=`-----BEGIN PRIVATE KEY-----\n${k.match(/.{1,64}/g)?.join('\n')}\n-----END PRIVATE KEY-----\n`;
  try{const x=createPrivateKey(pem);if(x.asymmetricKeyType!='ec')throw 0;fs.writeFileSync(KEY_FILE,pem);return x}catch{console.error('::error::The secret ASC_KEY isn’t a key from App Store Connect. Copy the whole .p8 file into it.');process.exit(1)}})();
const token=t+'.'+sign('sha256',Buffer.from(t),{key,dsaEncoding:'ieee-p1363'}).toString('base64url');
const api=async(path,body,method=body?'POST':'GET')=>{const r=await fetch('https://api.appstoreconnect.apple.com/'+(/^v\d\//.test(path)?'':'v1/')+path,{method,headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:body&&JSON.stringify(body)}),x=await r.text(),j=x?JSON.parse(x):{};if(!r.ok)throw Error(`Apple ${r.status} for ${method} ${path}: ${j.errors?.map(e=>e.detail).join(' ')}`);return j.data};
module.exports={api,ID};
if(require.main===module)(async()=>{const find=async()=>(await api('bundleIds?filter[identifier]='+ID)).find(x=>x.attributes.identifier==ID);
  const x=await find()||await api('bundleIds',{data:{type:'bundleIds',attributes:{identifier:ID,name:'Dezoito',platform:'IOS'}}});
  const app=(await api('apps?filter[bundleId]='+ID)).find(a=>a.attributes.bundleId==ID);
  if(process.argv[2]=='upload'&&!app)throw Error('The app isn’t in App Store Connect yet. Create it there first, with the bundle ID '+ID);
  console.log(x.attributes.seedId)})().catch(e=>{console.error('::error::'+e.message);process.exit(1)});
