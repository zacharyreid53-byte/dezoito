// A light tap when an entry changes the board, and a stronger one when the puzzle is solved.
// The tap never depends on whether the number is right: it is sent before anything looks at that, and is always the same.
// The iPhone app plays it through the phone's own haptics (ios/Dezoito/Bridge.swift), Android through the browser's vibration.
// iPhone Safari lets a web page do neither, so there is nothing there, and no switch in Settings.
window.dzHaptic=(()=>{const KEY='dezoito-vibration',app=window.DZAPP?.haptics&&window.webkit?.messageHandlers?.dezoito,
  can=!!app||!window.DZAPP&&!!navigator.vibrate&&matchMedia('(pointer:coarse)').matches,
  on=()=>{try{return localStorage.getItem(KEY)!='off'}catch{return true}};let next=0,kind='';
  // The last entry is also the winning one, so the stronger one takes the light one's place.
  const play=()=>{next=0;const k=kind;kind='';try{app?app.postMessage({what:'haptic',kind:k}).catch(()=>{}):navigator.vibrate(k=='win'?[30,70,30,70,90]:15)}catch{}};
  const f=k=>{if(!can||!on())return;if(kind!='win')kind=k;next=next||setTimeout(play)};
  const look=e=>{const b=e.target.closest?.('#pad button,#nums [data-n]');return b&&document.getElementById('board')?.innerHTML};let was;
  addEventListener('click',e=>{was=can?look(e):null},true);
  addEventListener('click',e=>{if(was&&was!=document.getElementById('board').innerHTML)f('tap');was=null});
  const s=document.getElementById('set-vibration');if(s){s.closest('label').hidden=!can;s.checked=on();s.onchange=()=>{try{localStorage.setItem(KEY,s.checked?'on':'off')}catch{}f('tap')}}
  return f})();
