// The card's picture: steps going up with a flag on top. node thumb.js out.svg
const st=[[20,400],[132,300],[244,200],[356,100]].map(([x,y],i)=>`<path fill="${['#ffffff','#d6e8fb','#aeeccb','#ffd83d'][i]}" d="M${x} ${y+60}h112V560H${x}z"/>`).join('');
require('fs').writeFileSync(process.argv[2],`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 580"><g stroke="#13213f" stroke-width="12" stroke-linejoin="round">${st}<path d="M412 160V20" stroke-linecap="round"/><path d="M412 22l-96 36l96 36z" fill="#ff7a59"/></g></svg>\n`)
