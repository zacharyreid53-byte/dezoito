// The week and its board. A week starts on Monday, on the player's own clock. The board comes from that Monday's date alone,
// so everyone gets the same one. Changing engine.js, FIELD or the seed below changes every week's board.
const FIELD=geometry(6,1,[,,,[62,70,2]]);   // 188 triangles, 36 squares; as few numbers as a Classic level 4, for its size
const pad2=n=>String(n).padStart(2,'0'),ymd=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const monday=(d,n=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7+7*n);
const FIRST=Date.UTC(2026,11,28),number=week=>{const[y,m,d]=week.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-FIRST)/6048e5)+1};
function board(week){use(FIELD);rnd=seeded('dezoito boss '+week);try{return generate(3)}finally{rnd=Math.random}}
// The bosses take turns. Each has a color, a body, horns, eyes and a mouth.
const BOSSES=[['Grumblock','#ff7a59',0,1,2,0],['Lady Vex','#b46bff',1,2,3,1],['Snorgle','#4fc46a',2,0,1,2],['Baron Blot','#4a86ee',0,2,1,3],['Mopey Magnus','#35c4c6',1,0,2,1],['The Rumbler','#e8557a',2,1,2,0],
 ['Old Thistle','#9bbf3b',0,3,2,2],['Captain Crumb','#f0a030',1,1,1,3],['Zizzle','#ff8fd0',2,2,3,2],['Count Crooked','#8b93ff',0,0,3,0],['Mudge','#c08a5a',1,3,2,3],['Queen Quake','#e0524c',2,3,2,1],['Frostbite Fred','#7cc8f5',0,2,2,3]];
const boss=week=>BOSSES[((number(week)-1)%BOSSES.length+BOSSES.length)%BOSSES.length];
// mood 0: standing. 1: beaten, with crossed eyes. ring: the badge around it.
function face(week,mood){const[,c,b,h,e,m]=boss(week),K='stroke="#13213f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const horns=['',`<path d="M28 34L18 8 44 24M72 34L82 8 56 24" fill="#fff" ${K}/>`,`<path d="M30 30L30 6 44 22M50 20V3M70 30L70 6 56 22" fill="${c}" ${K}/>`,`<path d="M24 38Q4 30 12 12Q20 26 38 26M76 38Q96 30 88 12Q80 26 62 26" fill="#ffe9b0" ${K}/>`][h];
  const body=['M50 14L92 54 50 94 8 54Z','M30 18H70L92 40V70L70 92H30L8 70V40Z','M50 16L88 32 94 66 72 92H28L6 66 12 32Z'][b];
  const at=[[50],[34,66],[26,50,74]][e-1],r=e==1?15:e==2?11:9;
  const eyes=at.map(x=>mood?`<path d="M${x-7} 43l14 14m0-14l-14 14" fill="none" ${K}/>`:`<circle cx="${x}" cy="50" r="${r}" fill="#fff" ${K}/><circle cx="${x}" cy="52" r="${r*.42}" fill="#13213f"/>`).join('')+(mood||e==1?'':`<path d="M${at[0]-10} 35l14 6M${at.at(-1)+10} 35l-14 6" fill="none" ${K}/>`);
  const mouth=mood?`<path d="M36 78q7-9 14 0t14 0" fill="none" ${K}/>`:[`<path d="M34 70H66L60 82H40Z" fill="#13213f" ${K}/><path d="M39 71l5 6 5-6zM51 71l5 6 5-6z" fill="#fff"/>`,`<path d="M36 78Q50 66 64 78" fill="none" ${K}/>`,`<path d="M36 72Q50 84 64 72Z" fill="#13213f" ${K}/><path d="M46 73h7v6h-7z" fill="#fff"/>`,`<path d="M36 75l7-5 7 6 7-6 7 5" fill="none" ${K}/>`][m];
  return horns+`<path d="${body}" fill="${mood?'#b9c4d8':c}" ${K}/>`+eyes+mouth}
