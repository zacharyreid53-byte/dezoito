// Runs before the page draws: turns on Larger numbers and High contrast (kept on this device, apart from the other settings).
// High contrast follows the phone's own "Increase Contrast" until the player picks it here.
(()=>{const KEY='dezoito-access',r=document.documentElement,sys=matchMedia('(prefers-contrast:more)');
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const A=window.DZACCESS={get:()=>{const o=read();return{big:!!o.big,contrast:o.contrast??sys.matches}},
  set(k,v){try{localStorage.setItem(KEY,JSON.stringify({...read(),[k]:v}))}catch{}A.apply(k,v)},
  apply(k,v){const o=A.get();if(k)o[k]=v;r.classList.toggle('big',o.big);r.classList.toggle('contrast',o.contrast)}};
A.apply();sys.addEventListener?.('change',()=>A.apply());addEventListener('pageshow',e=>{if(e.persisted)A.apply()});addEventListener('storage',e=>{if(e.key==KEY)A.apply()});
// Notes with Larger numbers: the same triangle, filled with rows that get shorter toward its point. Each game's mark() asks here first.
// Returns nothing when the setting is off, and for the 7 or 8 notes that only old saved games can have.
A.notes=(t,mask)=>{if(!r.classList.contains('big'))return;const L=[];for(let n=1;n<9;n++)if(mask>>n-1&1)L.push(n);const k=L.length;if(!k||k>6)return;
  const tag=!!document.getElementById('totals'),[f,x0,y0]=k==1?[40,13,32]:k==2?[32,tag?12:9,30]:k==3?[30,tag?15:9,tag?27:24]:tag?[24,19,18]:[27,9,18];
  const rows=k<3?[k]:k==3?[2,1]:k==4?[3,1]:k==5?[3,2]:[3,2,1],w=f*.68;if(t.dy<0)rows.reverse();let o='',p=0;
  rows.forEach((c,i)=>{const d=t.dy<0?rows.length-1-i:i,a=(d?8:x0)+w/2;for(let q=0;q<c;q++){const x=t.dx>0?a+q*w:-a-(c-1-q)*w,y=(y0+d*f*.88)*t.dy;
    o+=`<text class="n" style="font-size:${f}px" x="${(t.x*100+x).toFixed(1)}" y="${(t.y*100+y).toFixed(1)}">${L[p++]}</text>`}});return o}})();
