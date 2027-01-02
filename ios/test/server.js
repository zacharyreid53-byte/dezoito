// The finished website for the simulated iPhone: bash tools/collect.sh && node ios/test/server.js. Always signed in; payments are a stand-in.
// /test/off makes the site unreachable, as without internet, until /test/on. /test/proof shows what the last purchase proof says.
const http=require('http'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../dist'),T={html:'text/html',js:'text/javascript',svg:'image/svg+xml',css:'text/css',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/manifest+json'};
const ACC='try{localStorage.setItem("dezoito-account","1")}catch{}export const onUser=f=>setTimeout(()=>f({uid:"u",email:"player@example.com"}),50),token=async()=>"t",beforeDelete=[];';
let off=false,has={},proof='';
http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;let b='';q.on('data',c=>b+=c).on('end',()=>{const send=(t,x,c=200)=>{r.writeHead(c,{'content-type':t,'cache-control':'no-cache',connection:'close'});r.end(x)},J=x=>send('application/json',JSON.stringify(x));
  if(u=='/test/off'||u=='/test/on'){off=u=='/test/off';return J({off})}if(u=='/test/proof')return send('text/plain',proof);if(off)return q.socket.destroy();
  if(u=='/account.js')return send(T.js,ACC);
  if(u.startsWith('/api/')){const w=u.slice(5),o=JSON.parse(b||'{}');console.log(w);if(w=='applebuy'){proof=Buffer.from(o.jws.split('.')[1],'base64url').toString();const k=JSON.parse(proof).productId.split('.').pop();if(k=='monthly')has={...has,active:true,apple:{until:Date.now()+30*864e5}};else has[k]=true;return J({item:k})}
    return J(w=='me'?{active:false,paid:false,apple:null,trial:true,finished:0,...has}:w=='applestart'?{owner:'b35f5578-6f2f-5df5-87fb-49a597de4053'}:{ok:true})}
  const f=path.join(D,u=='/'?'index.html':path.normalize(u));if(!f.startsWith(D)||!fs.existsSync(f))return send('text/plain','',404);let x=fs.readFileSync(f);
  // The page counts as signed in from the first look
  if(u=='/')x=x.toString().replace('<meta charset="utf-8">','<meta charset="utf-8"><script>localStorage.setItem("dezoito-account","1")</script>');send(T[f.split('.').pop()]||'application/octet-stream',x)})}).listen(8150);
