// The card's picture: this game's first boss over its board. node thumb.js engine.js out.svg
const fs=require('fs');let e=fs.readFileSync(process.argv[2],'utf8');e=e.slice(0,e.indexOf('// Puzzle of the day'));
fs.writeFileSync(process.argv[3],new Function(e+fs.readFileSync(__dirname+'/boss.js','utf8')+`;use(FIELD);const p=(x,y)=>x*100+' '+y*100,by={};
T.forEach(t=>{const f=t.x%2?'#bcd6f5':'#ffffff';(by[f]=by[f]||[]).push('M'+p(t.x,t.y)+'L'+p(t.x+t.dx,t.y)+'L'+p(t.x,t.y+t.dy)+'Z')});
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 1224 1224">'+Object.entries(by).map(([f,d])=>'<path fill="'+f+'" stroke="#13213f" stroke-width="10" stroke-linejoin="round" d="'+d.join('')+'"/>').join('')+'<g transform="translate(200 190) scale(8)">'+face('2026-12-28',0)+'</g></svg>\\n'`)());
