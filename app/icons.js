// Draws every icon from the site's own mark. node app/icons.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
// k: how much of the tile the 48-wide diamond fills; r: corner radius out of 64; bg: false leaves the tile see-through
const svg=(n,k,r,bg=true)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64">${bg?`<rect width="64" height="64" rx="${r}" fill="#0d4f9e"/>`:''}<g transform="translate(32 32) scale(${k}) translate(-32 -32)"><path d="M32 8L56 32L32 56L8 32Z" fill="#fff"/><path d="M32 8L56 32H32Z" fill="#ffd83d"/><path d="M32 8V56M8 32H56" stroke="#13213f" stroke-width="3"/></g></svg>`;
const A=path.join(__dirname,'icons'),R=path.join(__dirname,'../android/app/src/main/res'),I=path.join(__dirname,'../ios/Dezoito/Assets.xcassets'),D={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
const jobs=[[A,'icon-192.png',192,1,15],[A,'icon-512.png',512,1,15],[A,'icon-maskable-512.png',512,.8,0],[A,'apple-touch-icon.png',180,.95,0],[A,'play-store-512.png',512,.95,0]];
for(const[d,x]of Object.entries(D))jobs.push([`${R}/mipmap-${d}`,'ic_launcher.png',48*x,1,15],[`${R}/drawable-${d}`,'ic_foreground.png',108*x,.62,0,false],[`${R}/drawable-${d}`,'splash.png',160*x,1.2,0,false]);
jobs.push([I+'/AppIcon.appiconset','icon-1024.png',1024,.95,0],...[2,3].map(x=>[I+'/Mark.imageset',`mark@${x}x.png`,120*x,1.2,0,false]));
(async()=>{const b=await chromium.launch(),p=await b.newPage();for(const[dir,name,n,k,r,bg]of jobs){fs.mkdirSync(dir,{recursive:true});await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block}</style>${svg(n,k,r,bg)}`);await p.screenshot({path:`${dir}/${name}`,omitBackground:true})}await b.close()})();
