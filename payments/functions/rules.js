// The leaderboard's rules, kept apart from the database so they can be tested on their own.
// Zach's rule: Hint, Check or more than 3 undos keeps the time but takes it out of the ranking. The game decides and sends casual.
// The player's own clock and the server's differ a little: the 3-2-1 countdown, the trip over the network, slow timers.
// Within that slack the time shown to the player counts. Beyond it the server's does.
function settle({server,claim,parts,casual,blanks}){const slack=6+(parts-1)*2+server*.02,sec=Math.round(claim>=server-slack?claim:server);
  return casual?{sec,why:'casual'}:sec<blanks*.5?{sec,why:'toofast'}:{sec,score:sec}}
const active=(d,now)=>!!d&&['trialing','active','past_due'].includes(d.status)&&d.until>now-3*864e5; // three days' grace if a renewal message is late
// A date counts while it is today somewhere on Earth, plus a day so that a game begun before midnight can be finished.
function okDate(s,now){if(!/^\d{4}-\d\d-\d\d$/.test(s||''))return false;const t=Date.parse(s+'T00:00:00Z'),H=36e5;return now>=t-14*H&&now<t+(24+12+24)*H}
const BAD=/fuck|shit|cunt|nigg|fag+ot|bitch|nazi|hitler|whore|slut|penis|vagin|porn|kike|retard|admin|moderator|dezoito/;
function clean(n){n=String(n??'').normalize('NFKC').trim().replace(/\s+/g,' ');if(!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,14}[\p{L}\p{N}.]$/u.test(n))return null;
  const f=n.toLowerCase().replace(/[013457]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t'})[c]).replace(/[^\p{L}]/gu,'');return BAD.test(f)||/^(dick|cock|rape)s?$/.test(f)?null:n}
module.exports={settle,active,okDate,clean};
