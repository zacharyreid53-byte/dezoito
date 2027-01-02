// Weekly leagues, the second side of the leaderboard window. add.py puts this inside leaderboard.js, whose helpers it uses.
// Groups, points and who moves are decided by the server (functions/league.js). Until the server knows leagues, the switch stays hidden.
const LEAGUES=['Bronze','Silver','Gold','Platinum','Champion'],SIDE='dezoito-side';
let lg=null,lgOn=false,lgNote='',lgName=false,lgLeave=false,lgTurn=0,side=get(SIDE)=='league'?'league':'daily';
const leagueSide=()=>lgOn&&side=='league';
async function leagueLook(){const me=++lgTurn;if(!user&&signed())return; // the login is still loading, and look() comes back here
  try{if(!user){lg=null;const r=await fetch(API+'/league',{method:'POST'});if(me!=lgTurn)return;lgOn=r.status==401}
    else{const r=await api('league');if(me!=lgTurn)return;lg=r;lgOn=true}lgNote=''}
  catch(e){if(me!=lgTurn)return;console.warn('league',e.message);if(e.status==404)lgOn=false;else lgNote='The league couldn’t load. Check your connection.'}
  draw()}
function leagueSwitch(){const on=leagueSide();$('lb-side').hidden=!lgOn;$('lb-daily').setAttribute('aria-pressed',!on);$('lb-league').setAttribute('aria-pressed',on)}
for(const[i,s]of[['lb-daily','daily'],['lb-league','league']])$(i).onclick=()=>{side=s;put(SIDE,s);lgName=lgLeave=false;note='';draw();if(s=='league')leagueLook()};
const lgWhen=t=>new Date(t).toLocaleString('en-US',{weekday:'long',hour:'numeric',minute:'2-digit'});
const lgSave=(first)=>{const have=mine?.name||lg?.name;
  const go=n=>act(async()=>{if(n!=null){const r=await api('name',{name:n});if(mine)mine.name=r.name;data=null}if(first)await api('leaguejoin');lg=await api('league');lgName=false;if(n!=null&&mine?.active)mine.day=''},e=>({taken:'Someone already has that name. Try another.',name:'Use 3 to 16 letters or numbers, and keep it friendly.'})[e.message]||'That didn’t work. Please try again.')();
  if(first&&have)return[el('p',{textContent:`You’ll play as ${have}. The players in your group see that name.`}),btn('Join the league',()=>go(null),'lb-go')];
  const i=el('input',{id:'lg-name',maxLength:16,autocomplete:'off',spellcheck:false,value:have||''}),f=el('form',{},el('label',{htmlFor:'lg-name',textContent:'Pick your leaderboard name'}),el('div',{},i,btn(first?'Join':'Save',null)));
  f.onsubmit=e=>{e.preventDefault();go(i.value)};
  return[f,el('p',{className:'lb-fine',textContent:'The players in your group see this name, and so do subscribers on the daily leaderboard.'})]};
function league(){if(lgNote&&!lg)return[el('p',{textContent:lgNote}),btn('Try again',leagueLook)];
  if(user&&!lg||!user&&signed())return[el('p',{textContent:'Loading…'})];
  if(lg?.locked)return offer();
  const rules=el('p',{className:'lb-fine',textContent:'You get 10 points for each daily puzzle you finish with up to 3 undos, and up to 10 more for speed: 10 for the fastest in your group, 9 for the second, and so on. A week runs from Monday’s puzzle to Sunday’s.'});
  if(!lg?.in)return[el('h3',{textContent:'A new race every week'}),
    el('p',{textContent:'Play the daily puzzle and earn points against a group of up to 15 players. When the week ends, the top few move up a league.'}),
    el('p',{textContent:lg?.tier?`You’ll be back in the ${LEAGUES[lg.tier]} league.`:'Everyone starts in Bronze. Then come Silver, Gold, Platinum and Champion.'}),
    ...user?lgSave(true):[btn('Sign in to join',()=>$('me').click(),'lb-go')],rules];
  const{rows,up,down,last,mixed}=lg,n=rows.length,you=rows.find(r=>r.me),over=day&&Date.parse(day)>=Date.parse(lg.week)+7*864e5;
  const was=last&&`Last week you finished number ${last.rank} of ${last.of} and ${last.to>last.from?'moved up to':last.to<last.from?'moved down to':'stayed in'} ${LEAGUES[last.to]}.`;
  const lead=over?`This week’s results are final on ${lgWhen(lg.closes)}. Today’s puzzle already counts for the next week.`
    :!you?'Finish a daily puzzle this week to get your group.':n==1?'You’re the first in your group. More players join as they finish a daily puzzle.'
    :`You’re number ${you.rank} of ${n}.`+(n<3?' With 3 players in the group, the top one moves up.':'');
  const row=r=>el('tr',{className:r.me?'lb-me':''},el('td',{textContent:r.rank}),el('td',{},el('span',{textContent:r.name||'Unnamed player'}),r.me?el('small',{textContent:' You'}):null,mixed?el('small',{className:'lg-t',textContent:LEAGUES[r.tier]}):null),el('td',{textContent:r.points}));
  const line=t=>el('tr',{className:'lg-line'},el('td',{colSpan:3,textContent:t}));
  const many=(k,t)=>k==1?`The ${t=='up'?'top':'last'} player moves ${t}`:`The ${t=='up'?'top':'last'} ${k} move ${t}`;
  return[el('h3',{className:'lg-h',textContent:LEAGUES[lg.tier]+' league'}),was?el('p',{textContent:was}):null,el('p',{className:'lb-lead',textContent:lead}),
    n?el('table',{},el('thead',{},el('tr',{},el('th',{textContent:'Rank'}),el('th',{textContent:'Player'}),el('th',{textContent:'Points'}))),
      el('tbody',{},...rows.flatMap((r,i)=>[i==n-down&&down?line(many(down,'down')+(mixed||lg.tier==0?', but nobody drops below Bronze':'')):null,row(r),i==up-1?line(many(up,'up')):null]).filter(Boolean))):null,
    over?null:el('p',{className:'lb-fine',textContent:`The week closes on ${lgWhen(lg.closes)}.`}),rules,
    ...lgName?lgSave(false):[el('p',{className:'lb-who'},`You play as ${lg.name||'Unnamed player'}. `,btn('Change',()=>{lgName=true;draw();$('lg-name').focus()}))],
    ...lgLeave?[el('p',{textContent:'Leave the league? You lose this week’s points. You can join again any time.'}),el('div',{className:'lg-two'},btn('Leave',act(async()=>{await api('leagueleave');lg=await api('league');lgLeave=false})),btn('Stay',()=>{lgLeave=false;draw()}))]
      :[btn('Leave the league',()=>{lgLeave=true;draw()},'lb-again')]]}
