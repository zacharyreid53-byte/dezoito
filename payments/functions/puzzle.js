// The same generator as the game (engine.js is copied here by build.sh), so the server knows each day's answer.
const src=require('fs').readFileSync(__dirname+'/engine.js','utf8'),make=new Function(src+';return daily')(),got=new Map();
exports.daily=date=>{if(!got.has(date)){if(got.size>9)got.clear();got.set(date,make(date))}return got.get(date)};
exports.cells=z=>z.given.filter(x=>!x).length;
