// Winning confetti: triangles, diamonds and strips in the game's colours, fired from both sides, then gone.
let party=0;
function confetti(){cancelAnimationFrame(party);const c=$('confetti'),x=c.getContext('2d'),W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  c.width=W*q;c.height=H*q;c.hidden=false;x.scale(q,q);
  const col=['#ffd83d','#ff7a59','#4fe0df','#5b9bff','#ffffff','#e0245e'],R=(a,b)=>a+Math.random()*(b-a),v=Math.sqrt(H)*31;
  const bits=Array.from({length:W<600?130:220},(_,i)=>{const left=i%2,a=R(.7,1.4);return{x:left?-10:W+10,y:H*R(.6,.85),vx:Math.cos(a)*v*R(.5,1.5)*(left?1:-1)*Math.max(1,W/900),vy:-Math.sin(a)*v*R(.8,1.5),s:R(6,12),r:R(0,6),vr:R(-7,7),f:R(0,6),w:R(4,9),k:Math.random()*3|0,c:col[Math.random()*6|0],t:-R(0,.5)}});
  let last=performance.now();const t0=last;
  const frame=now=>{const d=Math.min(.04,(now-last)/1000);last=now;x.clearRect(0,0,W,H);let live=0;const age=(now-t0)/1000;
    for(const p of bits){p.t+=d;if(p.t<0){live++;continue}p.vx*=1-1.1*d;p.vy=Math.min(p.vy+v*1.15*d,v*.3);p.x+=(p.vx+Math.sin(p.t*3+p.f)*30)*d;p.y+=p.vy*d;p.r+=p.vr*d;if(p.y>H+20)continue;live++;
      x.save();x.globalAlpha=Math.max(0,Math.min(1,(6-age)/1.2));x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t*p.w+p.f));x.fillStyle=p.c;x.beginPath();const s=p.s;
      if(p.k==0){x.moveTo(-s,s*.8);x.lineTo(s,s*.8);x.lineTo(0,-s*.8)}else if(p.k==1){x.moveTo(0,-s);x.lineTo(s*.8,0);x.lineTo(0,s);x.lineTo(-s*.8,0)}else x.rect(-s*.9,-s*.35,s*1.8,s*.7);
      x.fill();x.restore()}
    if(live&&age<6)party=requestAnimationFrame(frame);else c.hidden=true};
  party=requestAnimationFrame(frame)}
function calm(){cancelAnimationFrame(party);$('confetti').hidden=true}
