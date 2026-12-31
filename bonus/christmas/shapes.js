// o = the middle of a square, on every other grid point. Squares stacked edge to edge (two rows apart) give a sharp corner;
// squares on a slant overlap, and the outline between them is filled in. pick(x,y) names the color at a cell's middle.
const f=Math.floor;
const SHAPES=[
{k:'tree',name:'Christmas tree',level:1,map:['....o....','...o.o...','..o.o.o..','.o.o.o.o.','o.o.o.o.o','','....o....'],pick:(x,y)=>y>6?'b':'g',star:[5,0]},
{k:'candle',name:'Candle',level:1,map:['..o..','','..o..','','..o..','','o.o.o','.o.o.'],pick:(x,y)=>y<2?'o':y<6?'r':'g'},
{k:'candy-cane',name:'Candy cane',level:1,map:['..o.o..','.o...o.','o.....o','','......o','','......o'],pick:(x,y)=>f((x+y)/2)%2?'w':'r'},
{k:'snowman',name:'Snowman',level:2,map:['...o...','..o.o..','...o...','','.o.o.o.','o.o.o.o','.o.o.o.'],pick:(x,y)=>y<1?'n':y>3&&y<5?'r':'w',eyes:[[3,2],[5,2]],nose:[4,3,'#ff9a3d']},
{k:'gingerbread',name:'Gingerbread man',level:2,map:['....o....','...o.o...','....o....','','o.o.o.o.o','...o.o...','..o...o..'],pick:(x,y)=>y>7||y>4&&y<6&&(x<1||x>9)?'w':'t',eyes:[[4,2],[6,2]]},
{k:'ornament',name:'Ornament',level:2,map:['...o...','','.o.o.o.','o.o.o.o','.o.o.o.','o.o.o.o','.o.o.o.'],pick:(x,y)=>y<2?'o':y>4&&y<6?'w':'r'},
{k:'stocking',name:'Stocking',level:3,map:['...o.o.o','....o.o.','...o.o.o','....o.o.','.o.o.o.o','o.o.o.o.','.o.o.o..'],pick:(x,y)=>y<2?'w':x<2||y>6&&x>6?'g':'r'},
{k:'bell',name:'Bell',level:3,map:['...o.o...','..o.o.o..','...o.o...','..o.o.o..','.o.o.o.o.','o.o.o.o.o','','....o....'],pick:(x,y)=>y>5&&y<6||y>7?'r':'o'},
{k:'wreath',name:'Wreath',level:3,map:['..o.o.o..','.o.....o.','o.......o','','o.......o','.o.o.o.o.','..o.o.o..'],pick:(x,y)=>y>5&&x>3&&x<7?'r':'g'},
{k:'reindeer',name:'Reindeer',level:4,map:['o.o...o.o','','..o...o..','.o.o.o.o.','..o.o.o..','...o.o...','....o....'],pick:(x,y)=>y<3?'b':'t',eyes:[[4,4],[6,4]],nose:[5,7,'#e5262b']},
{k:'snowflake',name:'Snowflake',level:4,map:['....o....','.o.....o.','..o.o.o..','...o.o...','o.o.o.o.o','...o.o...','..o.o.o..','.o.....o.','....o....'],pick:(x,y)=>'n'},
{k:'gift',name:'Gift',level:4,map:['..o...o..','...o.o...','o.o.o.o.o','.o.o.o.o.','o.o.o.o.o','','o.o.o.o.o'],pick:(x,y)=>y<2||x>4&&x<6?'r':'g'},
];
