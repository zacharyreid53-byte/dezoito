// The daily puzzle reminder in Settings. The iPhone app keeps the reminders (ios/Dezoito/Reminder.swift). An app or browser without
// window.DZAPP.remind shows nothing of it.
if(window.DZAPP?.remind){const $=id=>document.getElementById(id),K='dezoito-remind',app=m=>webkit.messageHandlers.dezoito.postMessage(m);
  const C={on:false,at:'09:00'};try{const o=JSON.parse(localStorage.getItem(K));if(o?.on===true)C.on=true;if(/^([01]\d|2[0-3]):[0-5]\d$/.test(o?.at))C.at=o.at}catch{}
  // The day whose puzzle is solved, so that the phone doesn't remind of it
  const solved=()=>{const t=new Date(),d=[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-');try{return JSON.parse(localStorage.getItem('dezoito-v1'))?.daily?.[d]!=null?d:null}catch{return null}};
  const show=denied=>{$('set-remind').checked=C.on&&!denied;$('set-remind-at').value=C.at;$('set-remind-at').parentNode.hidden=!C.on||denied;$('remind-off').hidden=!C.on||!denied};
  let n=0;const tell=async ask=>{const mine=++n,[hour,minute]=C.at.split(':').map(Number);
    try{const r=await app({what:'remind',on:C.on,hour,minute,solved:solved(),ask:!!ask});if(mine==n)show(r=='denied')}catch(e){console.warn('reminder',e.message)}};
  const keep=ask=>{try{localStorage.setItem(K,JSON.stringify(C))}catch{}tell(ask)};
  $('set-remind').parentNode.hidden=false;show(false);
  $('set-remind').onchange=e=>{C.on=e.target.checked;show(false);keep(true);if(C.on)$('set-remind-at').parentNode.scrollIntoView({block:'nearest'})};
  $('set-remind-at').onchange=e=>{if(!e.target.value)return show(false);C.at=e.target.value.slice(0,5);keep()};
  $('remind-go').onclick=()=>app({what:'notices'}).catch(()=>{});
  // On opening and on coming back: the next days are planned again, and a change in the iPhone's Settings shows. Solving the daily takes today's away.
  if(C.on)tell();document.addEventListener('visibilitychange',()=>{if(C.on&&document.visibilityState=='visible')tell()});
  let was=solved();addEventListener('dezoito-daily',()=>setTimeout(()=>{const s=solved();if(C.on&&s!=was)tell();was=s},50))}
