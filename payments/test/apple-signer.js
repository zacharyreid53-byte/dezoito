// A stand-in for Apple's signature, for tests only: its own root, middle and signing certificate, made anew each time.
const{execFileSync}=require('child_process'),{createHash,createPrivateKey,sign,X509Certificate}=require('crypto'),fs=require('fs'),os=require('os'),path=require('path');
module.exports=(marks=true)=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'apple-')),f=n=>path.join(d,n),ssl=(...a)=>execFileSync('openssl',a,{stdio:'pipe'});
  const make=(n,by,ext)=>{ssl('ecparam','-name','prime256v1','-genkey','-noout','-out',f(n+'.key'));fs.writeFileSync(f(n+'.ext'),ext);ssl('req','-new','-key',f(n+'.key'),'-subj','/CN=test '+n,'-out',f(n+'.csr'));
    ssl('x509','-req','-in',f(n+'.csr'),...by?['-CA',f(by+'.crt'),'-CAkey',f(by+'.key'),'-set_serial',String(Date.now())]:['-signkey',f(n+'.key')],'-days','30','-extfile',f(n+'.ext'),'-out',f(n+'.crt'))};
  make('root',null,'basicConstraints=critical,CA:TRUE');make('mid','root','basicConstraints=critical,CA:TRUE\n'+(marks?'1.2.840.113635.100.6.2.1=ASN1:NULL':''));make('leaf','mid','basicConstraints=CA:FALSE\n'+(marks?'1.2.840.113635.100.6.11.1=ASN1:NULL':''));
  const cert=n=>new X509Certificate(fs.readFileSync(f(n+'.crt'))),x5c=['leaf','mid','root'].map(n=>cert(n).raw.toString('base64')),key=createPrivateKey(fs.readFileSync(f('leaf.key'))),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  const pem=fs.readFileSync(f('leaf.key'),'utf8'),root=createHash('sha256').update(cert('root').raw).digest('hex');fs.rmSync(d,{recursive:true});
  return{root,x5c,pem,sign:(o,h={alg:'ES256',x5c})=>{const t=b(h)+'.'+b(o);return t+'.'+sign('sha256',Buffer.from(t),{key,dsaEncoding:'ieee-p1363'}).toString('base64url')}}};
