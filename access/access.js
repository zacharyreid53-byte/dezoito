// For VoiceOver and other screen readers, the same on every board. It watches the board and adds what only shows as a color or a
// small number: selected, wrong, notes. It also says aloud what changes, and leaves a hidden board out.
(()=>{const $=id=>document.getElementById(id),board=$('board');if(!board)return;
const live=document.createElement('div');live.id='aloud';live.setAttribute('role','status');document.body.append(live);
let later=0;const aloud=t=>{clearTimeout(later);live.textContent='';if(t)later=setTimeout(()=>{live.textContent=t},120)};   // emptied first, so the same words are read again
const words=t=>t.replace(/\?/g,'blank').replace(/ \+ /g,' plus ').replace(/(\d) (?=\d)/g,'$1, ').replace(/\s+/g,' ').trim();
const shown=e=>!!e&&!e.closest('[hidden]')&&(e.getAttribute('aria-label')||e.textContent)||'';
const about=()=>[words(shown($('sum'))),words($('need')?.closest('[hidden]')?'':$('need')?.textContent||'')].filter(Boolean).join('. ').replace(/\.\./g,'.');
const plate=$('plate'),covered=()=>!!plate?.matches('.gated,.counting,.veiled')||document.body.classList.contains('veil');
const mine=new WeakMap();let was=null,hidden=null,first='';
function sync(){const off=covered(),cells=[...board.querySelectorAll('.cell')];let now=null;
  if(off!==hidden){off?board.setAttribute('aria-hidden','true'):board.removeAttribute('aria-hidden')}
  for(const e of cells){const c=e.classList;let l=e.getAttribute('aria-label')||'';const m=mine.get(e);if(m&&m.out==l)l=m.base;
    const notes=[...e.querySelectorAll('.n')].map(x=>x.textContent).join(', '),sel=c.contains('sel');
    let out=notes&&!off?l.replace(/empty/i,'notes '+notes):l;if(c.contains('bad')&&!/wrong/.test(out)&&!off)out+=', wrong';if(sel&&!off&&!/selected/.test(out))out+=', selected';
    if(out!=e.getAttribute('aria-label'))e.setAttribute('aria-label',out);mine.set(e,{base:l,out});
    // With High contrast a wrong number is underlined too, so that it isn't told by color alone.
    const num=e.querySelector('g text:not(.n,.cn)'),line=e.querySelector('.under'),want=c.contains('bad')&&!off&&!!num&&document.documentElement.classList.contains('contrast');
    if(!want)line?.remove();else if(!line){const[x,y,a,,,b]=(e.querySelector('path').getAttribute('d').match(/-?[\d.]+/g)||[]).map(Number),h=Math.sign(a-x),v=Math.sign(b-y);
      num.insertAdjacentHTML('afterend',`<path class="under" d="M${x+h*15} ${v>0?y+58:y-9}h${h*27}"/>`)}
    if(off&&e.tabIndex==0){e.tabIndex=-1;e.dataset.tab=''}else if(!off&&'tab'in e.dataset){if(!cells.some(x=>x.tabIndex==0))e.tabIndex=0;delete e.dataset.tab}
    if(sel&&!off){const v=e.querySelector('text:not(.n)')?.textContent||(e.querySelector('circle:not(.mk),path.x')||c.contains('on')?l.split(': ').pop():'');now={e,v,notes}}}
  // The boxes of Minesweeper are counts on the corners of cells.
  for(const b of board.querySelectorAll('.box[data-b]')){const n=b.querySelector('text')?.textContent,q=b.querySelector('circle');if(!n){b.setAttribute('aria-hidden','true');continue}
    const x=q.getAttribute('cx')/100,y=q.getAttribute('cy')/100,l=`Square at rows ${y} and ${y+1}, columns ${x} and ${x+1}: ${n} ${n==1?'mine':'mines'}`;b.removeAttribute('aria-hidden');if(b.getAttribute('aria-label')!=l){b.setAttribute('role','button');b.setAttribute('aria-label',l)}}
  // The board comes into view: go to it, because the button that was pressed is gone.
  if(hidden&&!off){const a=document.activeElement;if(!a||a==document.body||!a.offsetWidth&&!a.closest('#board'))(now?.e||cells.find(e=>e.tabIndex==0))?.focus({preventScroll:true})}
  if(now&&!off&&!hidden){const same=was?.e==now.e;
    if(!same)aloud(about());
    else if(was.v!=now.v)aloud([now.v?`${now.v} entered`:'Erased',about()].filter(Boolean).join('. '));
    else if(was.notes!=now.notes)aloud(now.notes?'Notes '+now.notes:'No notes')}
  was=now;hidden=off}
let due=0;const soon=()=>{if(!due){due=1;requestAnimationFrame(()=>{due=0;sync()})}};
new MutationObserver(soon).observe(board,{subtree:true,childList:true,attributeFilter:['class','aria-label']});
for(const e of [plate,document.body])if(e)new MutationObserver(soon).observe(e,{attributeFilter:['class']});
// The time is read as words, and only when the player goes to it.
const time=$('time');if(time){const say=()=>{const p=time.textContent.split(':').map(Number);if(p.some(isNaN))return;const s=p.pop(),m=p.pop()||0,h=p.pop()||0,w=(n,u)=>n?`${n} ${u}${n==1?'':'s'}`:'';
  time.setAttribute('role','timer');time.setAttribute('aria-label','Time: '+([w(h,'hour'),w(m,'minute'),w(s,'second')].filter(Boolean).join(' ')||'0 seconds'))};say();new MutationObserver(say).observe(time,{childList:true,characterData:true,subtree:true})}
const count=$('count');if(count?.getAttribute('role')=='timer')new MutationObserver(()=>{if(!count.hidden)aloud('Starting in 3 seconds.')}).observe(count,{attributeFilter:['hidden']});
// The switches in Settings.
for(const k of ['big','contrast']){const s=$('set-'+k);if(!s)continue;const show=()=>{s.checked=DZACCESS.get()[k]};show();$('gear')?.addEventListener('click',show);
  s.onchange=()=>{DZACCESS.set(k,s.checked);dispatchEvent(new Event('dezoito-access'))}}
sync()})();
