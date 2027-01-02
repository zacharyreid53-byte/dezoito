// Weekly leagues. Players who join are put in a group of up to 15 with the first ranked daily they finish in a week, earn points
// for each ranked daily, and the top few move up a league at the end of the week. Everything is worked out from the daily results in
// plays, so a result that arrives late or twice changes nothing. Times never leave the server: the page only gets points.
const{FieldValue}=require('firebase-admin/firestore');
const SIZE=15,TIERS=5,DAY=864e5; // the leagues' names are in page/league.js
const SPLIT=30; // While fewer players than this took part last week, all leagues play together, so that groups aren't nearly empty
// A week runs from Monday's daily to Sunday's. It closes on Monday at noon UTC, when Sunday is over everywhere on Earth.
const CLOSE=12*36e5,iso=t=>new Date(t).toISOString().slice(0,10),at=d=>Date.parse(d+'T00:00:00Z');
const weekOf=now=>{const t=now-CLOSE,d=new Date(t).getUTCDay();return iso(t-(d+6)%7*DAY)};
const days=week=>Array.from({length:7},(_,i)=>iso(at(week)+i*DAY)),before=week=>iso(at(week)-7*DAY),closes=week=>at(week)+7*DAY+CLOSE;
// How many move up, and down, in a group of n
const movers=n=>({up:n>=10?3:n>=6?2:n>=3?1:0,down:n>=10?3:n>=6?2:0});
// 10 points for each ranked daily, and up to 10 more for speed within the group: 10 for the fastest, 9 for the second and so on.
// Equal points: whoever was faster on average is ahead. m: {uid:{name,tier,d:{date:seconds}}}
function table(m){const all=Object.entries(m).map(([uid,p])=>({uid,name:p.name||null,tier:p.tier||0,points:0,days:Object.keys(p.d||{}).length,sum:Object.values(p.d||{}).reduce((a,b)=>a+b,0)})),by=Object.fromEntries(all.map(p=>[p.uid,p]));
  for(const date of new Set(Object.values(m).flatMap(p=>Object.keys(p.d||{})))){const t=Object.entries(m).filter(([,p])=>p.d?.[date]!=null).map(([uid,p])=>[uid,p.d[date]]);
    for(const[uid,s]of t)by[uid].points+=10+Math.max(0,10-t.filter(x=>x[1]<s).length)}
  const avg=p=>p.days?p.sum/p.days:1e9;
  all.sort((a,b)=>b.points-a.points||avg(a)-avg(b)||(a.uid<b.uid?-1:1));const{up,down}=movers(all.length);
  return all.map((p,i)=>({uid:p.uid,name:p.name,tier:p.tier,points:p.points,days:p.days,rank:i+1,move:i<up?(p.tier<TIERS-1?1:0):i>=all.length-down?(p.tier>0?-1:0):0}))}

const make=({db,Oops})=>{
  const mine=uid=>db.doc('league/'+uid),group=id=>db.doc('leaguegroups/'+id),weeks=w=>db.doc('leagueweeks/'+w),play=(d,uid)=>db.doc(`plays/${d}_${uid}`);
  // Brings a player's league up to date: closes the week they last played in, and takes over this week's results from plays.
  async function sync(uid,name,now=Date.now()){const week=weekOf(now);return db.runTransaction(async t=>{
    const ref=mine(uid),l=(await t.get(ref)).data();if(!l?.in)return l||null;
    let{tier=0,last=null}=l,cur=l.week==week?l.group:null,g=null;
    if(l.group&&l.week<week){const old=(await t.get(group(l.group))).data(),r=old&&table(old.m).find(p=>p.uid==uid);
      if(r){last={week:l.week,rank:r.rank,of:Object.keys(old.m).length,points:r.points,from:tier,to:tier+r.move,group:l.group};tier=last.to}}
    if(cur){g=(await t.get(group(cur))).data();if(!g?.m?.[uid])g=cur=null}
    const d={};for(const p of await t.getAll(...days(week).map(x=>play(x,uid)))){const v=p.data();if(v?.score!=null)d[v.date]=v.score}
    const out={in:true,tier,last,week,group:cur};
    if(!cur&&Object.keys(d).length){const w=(await t.get(weeks(week))).data(),had=w?null:(await t.get(weeks(before(week)))).data(),
        split=w?w.split:(had?.n||0)>=SPLIT,kind=split?'t'+tier:'all',no=w?.open?.[kind]||1;
      let id=`${week}_${kind}_${no}`,o=(await t.get(group(id))).data(),n=no;
      if(o&&Object.keys(o.m).length>=SIZE){n++;id=`${week}_${kind}_${n}`;o=null} // full: start the next one
      out.group=id;t.set(weeks(week),{split,n:FieldValue.increment(1),open:{[kind]:n}},{merge:true});
      t.set(group(id),{week,split,uids:FieldValue.arrayUnion(uid),m:{[uid]:{name,tier,d}}},{merge:true})}
    else if(cur&&(JSON.stringify(Object.entries(g.m[uid].d).sort())!=JSON.stringify(Object.entries(d).sort())||g.m[uid].name!=name))t.set(group(cur),{m:{[uid]:{name,d}}},{merge:true});
    t.set(ref,out,{merge:true});return{...l,...out}})}
  async function view(uid,name){const now=Date.now(),week=weekOf(now),l=await sync(uid,name,now),base={week,closes:closes(week),size:SIZE,name:name||null,in:!!l?.in,tier:l?.tier||0,last:null,rows:[],up:0,down:0,mixed:true};if(!l?.in)return base;
    if(l.last?.week==before(week)){const{group:_,...x}=l.last;base.last=x}
    const g=l.group&&(await group(l.group).get()).data();if(!g)return base;
    const rows=table(g.m),{up,down}=movers(rows.length);
    return{...base,up,down,mixed:!g.split,rows:rows.map(({uid:u,...r})=>({...r,me:u==uid}))}}
  async function join(uid,name){if(!name)throw new Oops('name');await mine(uid).set({in:true},{merge:true});return view(uid,name)}
  // Takes the player out of every group they were ever in
  async function out(uid){const all=(await db.collection('leaguegroups').where('uids','array-contains',uid).get()).docs;
    for(const x of all)await x.ref.update({['m.'+uid]:FieldValue.delete(),uids:FieldValue.arrayRemove(uid)})}
  async function leave(uid){const l=(await mine(uid).get()).data();if(l)await mine(uid).set({in:false,group:null,week:null},{merge:true});
    if(l?.group&&l.week==weekOf(Date.now()))await group(l.group).update({['m.'+uid]:FieldValue.delete(),uids:FieldValue.arrayRemove(uid)}).catch(e=>{if(e.code!=5)throw e});return{in:false}}
  async function forget(uid){await mine(uid).delete();await out(uid)}
  // A new name also shows on the results of earlier weeks that others can still see
  async function renamed(uid,name){const l=(await mine(uid).get()).data();if(l?.in)await sync(uid,name)}
  return{sync,view,join,leave,forget,renamed}};
module.exports=Object.assign(make,{table,weekOf,days,closes,movers,SIZE,SPLIT});
