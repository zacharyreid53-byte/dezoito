// node make-signer.js file: keeps a test signer in a file and prints its root, for the server's APPLE_TEST_ROOT
const fs=require('fs'),{createPrivateKey,sign}=require('crypto');
if(require.main==module){const s=require('./apple-signer.js')();fs.writeFileSync(process.argv[2],JSON.stringify(s));console.log(s.root)}
exports.load=f=>{const{x5c,pem}=JSON.parse(fs.readFileSync(f)),key=createPrivateKey(pem),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');return{sign:o=>{const t=b({alg:'ES256',x5c})+'.'+b(o);return t+'.'+sign('sha256',Buffer.from(t),{key,dsaEncoding:'ieee-p1363'}).toString('base64url')}}};
