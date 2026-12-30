// Writes many weeks' boards for verify.py. Usage: node dump.js engine.js [weeks]
const fs=require('fs');let e=fs.readFileSync(process.argv[2],'utf8');e=e.slice(0,e.indexOf('// Puzzle of the day'));const n=+process.argv[3]||156;
new Function('n','out',e+fs.readFileSync(__dirname+'/boss.js','utf8')+`;const a=[];let ms=0;for(let i=0;i<n;i++){const w=ymd(monday(new Date(2026,11,30),i)),t=Date.now(),p=board(w);ms=Math.max(ms,Date.now()-t);if(number(w)!=i+1)throw Error('number '+w);
 if(JSON.stringify(board(w))!=JSON.stringify(p))throw Error('not the same twice');a.push({w,given:p.given,sol:p.sol,logic:solve(masks(p.given),3),open:openings(p.given)})}
 out(JSON.stringify({cells:T.map(t=>[t.x,t.y,t.dx,t.dy]),a}),ms)`)(n,(s,ms)=>{fs.writeFileSync('/tmp/boss.json',s);console.log('slowest board',ms,'ms')});
