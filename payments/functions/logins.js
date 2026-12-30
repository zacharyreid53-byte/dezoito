// Username logins have no email address, so a recovery code stands in for the "forgot my password" email.
// Only a scrambled form of the code is stored, in recover/{uid}, which no browser can reach (firestore.rules closes it by default).
const{createHash,randomInt}=require('crypto'),{FieldValue}=require('firebase-admin/firestore');
const END='@players.dezoito.invalid'; // the same as in the website's account.js; never change it
const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ',plain=c=>String(c??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
module.exports=({db,getAuth,Oops})=>{
  const doc=uid=>db.doc('recover/'+uid),hash=(uid,c)=>createHash('sha256').update(uid+plain(c)).digest('hex');
  const fresh=()=>[0,1,2,3].map(()=>Array.from({length:4},()=>ABC[randomInt(ABC.length)]).join('')).join('-');
  // A new code replaces the old one, so the player must have typed their password in the last few minutes.
  async function recovery(uid,b,u){if(!u.email?.endsWith(END))throw new Oops('nologin');if(Date.now()/1e3-u.auth_time>600)throw new Oops('again',401);
    const code=fresh();await doc(uid).set({hash:hash(uid,code),at:FieldValue.serverTimestamp()});return{code}}
  // Sets a new password for whoever has the code. The code is then used up, and a new one takes its place.
  async function recover({name,code,password}){const n=String(name??'').trim().toLowerCase();
    if(typeof password!='string'||password.length<8||password.length>128)throw new Oops('short');
    if(!/^[a-z0-9_]{3,20}$/.test(n)||plain(code).length!=16)throw new Oops('badcode');
    let u;try{u=await getAuth().getUserByEmail(n+END)}catch(e){if(e.code=='auth/user-not-found')throw new Oops('badcode');throw e}
    const old=hash(u.uid,code),next=fresh();
    await db.runTransaction(async t=>{if((await t.get(doc(u.uid))).data()?.hash!=old)throw new Oops('badcode');t.set(doc(u.uid),{hash:hash(u.uid,next),at:FieldValue.serverTimestamp()})});
    try{await getAuth().updateUser(u.uid,{password})}catch(e){await doc(u.uid).set({hash:old,at:FieldValue.serverTimestamp()});throw e} // the old code keeps working
    return{code:next}}
  return{recovery,recover,forget:uid=>doc(uid).delete(),realEmail:u=>u.email_verified&&!u.email?.endsWith(END)?u.email:null}};
