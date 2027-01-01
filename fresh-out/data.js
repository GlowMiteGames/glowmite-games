/* Fresh Out - products, people, regulars, goals. Money is always in cents. */
'use strict';
const MASCOT='Mato'; // the shop mascot's name, used everywhere
/* kind: which fixture it needs. d: [width,height,depth] in metres. life: days it keeps. box: units per delivery box.
   cost: usual supplier price per unit. mkt: the price shoppers think is normal. */
const PR = {
  bread:   {n:'Hearth Loaf',      k:'shelf',  lv:1,d:[.24,.15,.13],life:3, box:10,cost:190,mkt:325,w:1.3},
  cereal:  {n:'Sunny Loops',      k:'shelf',  lv:1,d:[.20,.30,.07],life:30,box:10,cost:310,mkt:525,w:1},
  soup:    {n:'Nonna Tomato Soup',k:'shelf',  lv:1,d:[.085,.12,.085],life:60,box:16,cost:95,mkt:175,w:1,st:3},
  chips:   {n:'Crunchwave Chips', k:'shelf',  lv:1,d:[.20,.28,.10],life:20,box:12,cost:180,mkt:325,w:1.15},
  milk:    {n:'Maple Hill Milk',  k:'fridge', lv:1,d:[.10,.27,.10],life:4, box:12,cost:235,mkt:395,w:1.4},
  apple:   {n:'Red Apples',       k:'produce',lv:1,d:[.10,.09,.10],life:4, box:20,cost:45,mkt:95,w:1.2},
  soda:    {n:'Fizz Pop Cola',    k:'shelf',  lv:2,d:[.09,.30,.09],life:60,box:12,cost:140,mkt:265,w:1.2},
  banana:  {n:'Banana Bunch',     k:'produce',lv:2,d:[.22,.12,.16],life:3, box:10,cost:110,mkt:225,w:1.1},
  eggs:    {n:'Sunrise Eggs',     k:'fridge', lv:3,d:[.29,.09,.12],life:6, box:10,cost:290,mkt:475,w:1.1,st:3},
  pasta:   {n:'Bella Penne',      k:'shelf',  lv:3,d:[.13,.23,.06],life:60,box:12,cost:130,mkt:245,w:.9},
  icecream:{n:'Polar Swirl',      k:'freezer',lv:4,d:[.15,.13,.15],life:30,box:12,cost:370,mkt:650,w:1},
  coffee:  {n:'Night Owl Coffee', k:'shelf',  lv:4,d:[.14,.24,.08],life:40,box:10,cost:620,mkt:1050,w:.9},
  cheese:  {n:'Old Barn Cheddar', k:'fridge', lv:5,d:[.17,.07,.10],life:8, box:12,cost:410,mkt:695,w:.9,st:4},
  tomato:  {n:'Vine Tomatoes',    k:'produce',lv:5,d:[.10,.08,.10],life:3, box:20,cost:55,mkt:115,w:1},
  pizza:   {n:'Slice Night Pizza',k:'freezer',lv:6,d:[.30,.045,.30],life:30,box:12,cost:430,mkt:795,w:1,st:6},
  cookies: {n:'Chip Chip Cookies',k:'shelf',  lv:7,d:[.24,.09,.13],life:25,box:12,cost:230,mkt:435,w:1.1,st:3},
  juice:   {n:'Grove Orange Juice',k:'fridge',lv:8,d:[.10,.26,.10],life:7, box:12,cost:260,mkt:475,w:1},
  tp:      {n:'Cloud Nine Tissue',k:'shelf',  lv:5,d:[.26,.21,.195],life:9999,box:8, cost:520,mkt:895,w:.8,st:1},
  yogurt:  {n:'Dollop Yogurt',    k:'fridge', lv:6,d:[.10,.11,.10],life:9, box:16,cost:120,mkt:215,w:1,st:3},
  soap:    {n:'Bubbly Dish Soap', k:'shelf',  lv:7,d:[.10,.24,.07],life:9999,box:12,cost:170,mkt:325,w:.65},
  orange:  {n:'Sunny Oranges',    k:'produce',lv:8,d:[.10,.10,.10],life:6, box:20,cost:60, mkt:125,w:1},
  lettuce: {n:'Garden Lettuce',   k:'produce',lv:9,d:[.18,.14,.18],life:3, box:12,cost:110,mkt:225,w:.9},
  fries:   {n:'Golden Fries',     k:'freezer',lv:9,d:[.22,.06,.29],life:40,box:12,cost:240,mkt:445,w:.95,st:5},
  butter:  {n:'Old Barn Butter',  k:'fridge', lv:10,d:[.14,.07,.08],life:14,box:12,cost:330,mkt:565,w:.85,st:4},
  petfood: {n:'Happy Paws Kibble',k:'shelf',  lv:10,d:[.29,.40,.14],life:9999,box:6,cost:980,mkt:1695,w:.6},
  grapes:  {n:'Purple Grapes',    k:'produce',lv:11,d:[.19,.12,.16],life:3, box:10,cost:240,mkt:445,w:.95},
  carrot:  {n:'Farm Carrots',     k:'produce',lv:12,d:[.14,.07,.26],life:7, box:14,cost:95, mkt:195,w:.85},
  lime:    {n:'Fizz Pop Lime',k:'shelf',lv:4,d:[.09,.30,.09],life:60,box:12,cost:140,mkt:265,w:1},
  icepop:  {n:'Rainbow Ice Pops', k:'freezer',lv:8,d:[.26,.07,.20],life:40,box:12,cost:310,mkt:575,w:1,st:5},
  nuggets: {n:'Dino Nuggets',     k:'freezer',lv:10,d:[.24,.07,.28],life:40,box:10,cost:480,mkt:895,w:.95,st:5},
  cake:    {n:'Strawberry Cake',  k:'fridge', lv:7,d:[.25,.19,.25],life:4, box:6, cost:890,mkt:1595,w:.65},
  flowers: {n:'Fresh Bouquet',    k:'produce',lv:6,d:[.22,.31,.22],life:4, box:8, cost:420,mkt:795,w:.7},
  mag:     {n:'Wordwillow Magazine',k:'shelf',  lv:5,d:[.19,.25,.03],life:9999,box:10,cost:340,mkt:595,w:.75},
  pad:     {n:'GlowMite Controller',k:'shelf',lv:7,d:[.27,.20,.11],life:9999,box:4, cost:2350,mkt:3695,w:.22},
  candle:  {n:'Maple Candle',     k:'gift',lv:15,d:[.11,.13,.11],life:9999,box:12,cost:640, mkt:1195,w:.5},
  mug:     {n:'Mato Mug',         k:'gift',lv:15,d:[.13,.12,.10],life:9999,box:12,cost:560, mkt:1095,w:.5},
  plush:   {n:'Mato Plush',       k:'gift',lv:15,d:[.24,.26,.20],life:9999,box:6, cost:1250,mkt:2295,w:.45},
  pillow:  {n:'Cosy Pillow',      k:'gift',lv:16,d:[.35,.33,.15],life:9999,box:6, cost:1380,mkt:2495,w:.4},
  frame:   {n:'Picture Frame',    k:'gift',lv:17,d:[.22,.27,.12],life:9999,box:8, cost:890, mkt:1695,w:.4},
  lamp:    {n:'Bedside Lamp',     k:'gift',lv:18,d:[.25,.37,.25],life:9999,box:4, cost:2450,mkt:4295,w:.3},
  clock:   {n:'Kitchen Clock',    k:'gift',lv:19,d:[.26,.27,.10],life:9999,box:6, cost:1720,mkt:3095,w:.32},
  teapot:  {n:'Rose Teapot',      k:'gift',lv:21,d:[.24,.20,.18],life:9999,box:6, cost:1980,mkt:3495,w:.32},
  lsoap:   {n:'Corner Laundry Soap',k:'gift',lv:17,d:[.17,.26,.10],life:9999,box:10,cost:780, mkt:1395,w:.5},
  lsoft:   {n:'Cloudy Softener',  k:'gift',lv:17,d:[.13,.26,.10],life:9999,box:10,cost:620, mkt:1150,w:.45},
  lbask:   {n:'Laundry Basket',   k:'gift',lv:17,d:[.30,.23,.21],life:9999,box:4, cost:1480,mkt:2595,w:.35},
  refill:  {n:'Snack Refill',     k:'snack',lv:12,d:[.48,.34,.36],life:9999,box:1, cost:6000,mkt:6000,w:0}
};
const lasts=p=>PR[p].life>999, keeps=p=>lasts(p)?'Never spoils':'Keeps '+PR[p].life+' days';
/* the snack machine refill is ordered like food but never sold on a shelf, so it stays off this list */
const PID = Object.keys(PR).filter(p=>p!=='refill');
const FX = { // fixtures: size, and where each shelf slot sits. s: [x,y,z,w,h,d]
  shelf:  {w:1.8,d:.5, h:1.72,s:[[0,.16,.0,1.66,.44,.42],[0,.68,.0,1.66,.44,.42],[0,1.2,.0,1.66,.44,.42]],cost:18000},
  fridge: {w:1.8,d:.75,h:2.2, s:[[0,.3,.08,1.62,.46,.46],[0,.88,.08,1.62,.46,.46],[0,1.46,.08,1.62,.46,.46]],cost:42000},
  produce:{w:1.8,d:.95,h:1.0, s:[[-.44,.72,0,.8,.45,.78],[.44,.72,0,.8,.45,.78]],cost:22000},
  freezer:{w:1.8,d:.85,h:.92, s:[[-.42,.5,0,.76,.38,.66],[.42,.5,0,.76,.38,.66]],cost:46000},
  gift:   {w:1.7,d:.52,h:1.66,s:[[0,.14,0,1.56,.42,.44],[0,.64,0,1.56,.42,.44],[0,1.14,0,1.56,.42,.44]],cost:32000},
  till:   {w:2.6,d:.9,h:1.0,s:[],cost:45000,lv:5},
  snack:  {w:.98,d:.72,h:1.88,s:[],cost:180000,lv:12},
  snackup:{w:.98,d:.72,h:1.88,s:[],cost:240000,lv:15}
};
const FXN = {shelf:'Shelf unit',fridge:'Glass-door fridge',produce:'Produce stand',freezer:'Freezer chest',gift:'Gift shelf',till:'Cash register',snack:'Snack machine',snackup:'Upstairs snack machine'};
const PI=Math.PI;
const SPOTS = { // where the next fixture of each type goes: x, z, facing. e: needs the expansion
  shelf:[[-2.2,.9,0],[-.35,.9,0],[-2.2,.38,PI],[-.35,.38,PI],[-2.2,-1.62,0],[-.35,-1.62,0],[-2.2,-2.14,PI],[-.35,-2.14,PI],[7,.9,0,1],[8.9,.9,0,1],[7,.38,PI,1],[8.9,.38,PI,1]],
  fridge:[[-3.7,-4.6,0],[-1.85,-4.6,0],[0,-4.6,0],[7,-4.6,0,1],[8.85,-4.6,0,1]],
  produce:[[-1.7,2.95,0],[-4.5,-1.2,PI/2],[7.6,3,0,1],[9.4,-1.6,-PI/2,1],[5.7,2.9,0,1]],
  freezer:[[4.55,-1.5,-PI/2],[4.55,-3.45,-PI/2],[7.9,-1.9,0,1]],
  gift:[[96.9,1.2,0],[98.7,1.2,0],[96.9,.62,PI],[98.7,.62,PI],[100,-4.6,0],[104,-4.6,0],[109.6,-3.25,-PI/2],[109.6,-1.4,-PI/2],[95.4,-1.9,PI/2],[109.6,.6,-PI/2]], // upstairs, see upstairs.js
  till:[[3,2.4,-PI/2],[6.7,2.4,-PI/2]],
  snack:[[-4.62,1.4,PI/2]], snackup:[[95.38,2.6,PI/2]] // see vendSpot in vend.js
};

/* ---------- label artwork, all drawn in code ---------- */
const FD='"Lilita One","Baloo 2",Impact,"Arial Black",sans-serif', FB='Figtree,"Poppins",system-ui,sans-serif';
function txt(g,s,x,y,size,col,font,maxw,al){g.font=size+'px '+(font||FD);g.fillStyle=col;g.textAlign=al||'center';g.textBaseline='middle';if(maxw){let z=size;while(z>6&&g.measureText(s).width>maxw){z-=1;g.font=z+'px '+(font||FD);}}g.fillText(s,x,y);}
function disc(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
const ART={
  mag(g,w,h){g.fillStyle='#2f7d45';g.fillRect(0,0,w,h);g.fillStyle='#f0b51e';g.fillRect(0,h*.27,w,h*.5);g.fillStyle='#fff6e3';disc(g,w*.5,h*.53,w*.3,'#fff6e3');g.fillStyle='#5aa336';g.strokeStyle=INK;g.lineWidth=w*.03;g.beginPath();g.moveTo(w*.3,h*.65);g.quadraticCurveTo(w*.28,h*.4,w*.68,h*.38);g.quadraticCurveTo(w*.7,h*.64,w*.3,h*.65);g.fill();g.stroke();g.beginPath();g.moveTo(w*.3,h*.65);g.lineTo(w*.56,h*.47);g.stroke();txt(g,'Wordwillow',w/2,h*.14,h*.15,'#fff6e3',0,w*.92);txt(g,'50 puzzles inside',w/2,h*.85,h*.075,'#fff6e3',FB,w*.88);txt(g,'Winter issue',w/2,h*.94,h*.06,'#ffe08a',FB,w*.8);},
  pad(g,w,h){g.fillStyle='#17241c';g.fillRect(0,0,w,h);burst(g,w*.5,h*.55,h*.42,13,'#2b3f31',0);g.strokeStyle=INK;g.lineWidth=w*.02;g.lineJoin='round';g.fillStyle='#fff6e3';g.beginPath();g.moveTo(w*.3,h*.38);g.lineTo(w*.7,h*.38);g.quadraticCurveTo(w*.84,h*.4,w*.86,h*.74);g.quadraticCurveTo(w*.8,h*.86,w*.7,h*.68);g.lineTo(w*.3,h*.68);g.quadraticCurveTo(w*.2,h*.86,w*.14,h*.74);g.quadraticCurveTo(w*.16,h*.4,w*.3,h*.38);g.fill();g.stroke();g.fillStyle='#2b3f31';g.fillRect(w*.25,h*.5,w*.13,h*.06);g.fillRect(w*.285,h*.44,w*.06,h*.18);[['#d6382c',.66,.47],['#f0b51e',.72,.54],['#2b6fb5',.6,.54],['#3c9a63',.66,.61]].forEach(([c,x,y])=>disc(g,w*x,h*y,w*.027,c));disc(g,w*.5,h*.53,w*.06,'#c6ff3d');txt(g,'GlowMite',w/2,h*.19,h*.2,'#c6ff3d',0,w*.86);txt(g,'wireless controller',w/2,h*.92,h*.09,'#fff6e3',FB,w*.8);},
  bread(g,w,h){g.fillStyle='#c98a45';g.fillRect(0,0,w,h);for(let i=0;i<60;i++)disc(g,Math.random()*w,Math.random()*h,1+Math.random()*2,'#a96d30');g.fillStyle='#fff3dc';g.fillRect(w*.18,0,w*.64,h);g.fillStyle='#b8322a';g.fillRect(w*.18,h*.1,w*.64,h*.12);g.fillRect(w*.18,h*.78,w*.64,h*.12);txt(g,'HEARTH',w/2,h*.44,h*.3,'#6b2f14',0,w*.58);txt(g,'whole wheat',w/2,h*.66,h*.13,'#8a5a30',FB,w*.5);},
  cereal(g,w,h){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ff9a1f');q.addColorStop(1,'#ffd23e');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.ellipse(w/2,h*.83,w*.42,h*.13,0,0,7);g.fill();g.fillStyle='#2b6fd0';g.beginPath();g.arc(w/2,h*.83,w*.42,0,PI);g.fill();const c=['#e8433f','#ff9a1f','#58b947','#2b6fd0'];for(let i=0;i<34;i++){g.strokeStyle=c[i%4];g.lineWidth=w*.035;g.beginPath();g.arc(w*(.14+Math.random()*.72),h*(.5+Math.random()*.33),w*.04,0,7);g.stroke();}txt(g,'SUNNY',w/2,h*.16,h*.17,'#fff',0,w*.9);txt(g,'LOOPS',w/2,h*.32,h*.19,'#d6312b',0,w*.9);},
  soup(g,w,h){for(let k=0;k<2;k++){g.save();g.translate(k*w/2,0);g.fillStyle='#c6261f';g.fillRect(0,0,w/2,h);g.fillStyle='#fff6e3';g.fillRect(0,h*.52,w/2,h*.4);txt(g,"Nonna's",w/4,h*.26,h*.25,'#fff6e3',0,w*.4);disc(g,w*.11,h*.72,h*.13,'#e23b2c');disc(g,w*.11,h*.6,h*.035,'#3b8b3a');txt(g,'TOMATO',w*.31,h*.68,h*.14,'#8d1812',0,w*.26);txt(g,'soup',w*.31,h*.82,h*.12,'#8d1812',0,w*.2);g.restore();}},
  chips(g,w,h){g.fillStyle='#1f7ad1';g.fillRect(0,0,w,h);g.fillStyle='#ffd23e';g.beginPath();g.moveTo(0,h*.55);g.bezierCurveTo(w*.3,h*.35,w*.6,h*.75,w,h*.5);g.lineTo(w,h);g.lineTo(0,h);g.fill();for(let i=0;i<9;i++){g.save();g.translate(w*(.18+Math.random()*.64),h*(.68+Math.random()*.2));g.rotate(Math.random()*3);g.fillStyle=i%2?'#f2a93b':'#f7bf55';g.beginPath();g.ellipse(0,0,w*.13,w*.09,0,0,7);g.fill();g.restore();}txt(g,'CRUNCH',w/2,h*.2,h*.15,'#fff',0,w*.84);txt(g,'WAVE',w/2,h*.36,h*.16,'#ffd23e',0,w*.8);g.fillStyle='#d9e3ec';g.fillRect(0,0,w,h*.035);g.fillRect(0,h*.965,w,h*.035);},
  milk(g,w,h){g.fillStyle='#fdfdfb';g.fillRect(0,0,w,h);g.fillStyle='#2f8f58';g.beginPath();g.moveTo(0,h*.72);g.quadraticCurveTo(w*.3,h*.56,w*.6,h*.7);g.quadraticCurveTo(w*.8,h*.78,w,h*.66);g.lineTo(w,h);g.lineTo(0,h);g.fill();txt(g,'Maple Hill',w/2,h*.17,h*.12,'#1d5c39',0,w*.86);txt(g,'MILK',w/2,h*.38,h*.24,'#1c4f9c',0,w*.86);txt(g,'2% · 1 L',w/2,h*.56,h*.075,'#1c4f9c',FB,w*.7);},
  lime(g,w,h){for(let k=0;k<2;k++){g.save();g.translate(k*w/2,0);g.fillStyle='#1f9a4c';g.fillRect(0,0,w/2,h);g.fillStyle='#ffe14a';g.beginPath();g.moveTo(0,h*.82);g.lineTo(w/2,h*.66);g.lineTo(w/2,h);g.lineTo(0,h);g.fill();txt(g,'Fizz Pop',w*.27,h*.36,h*.4,'#fff',0,w*.36);disc(g,w*.05,h*.4,h*.2,'#ffe14a');disc(g,w*.05,h*.4,h*.14,'#fff9c9');txt(g,'lime',w*.3,h*.84,h*.17,'#14622f',FB,w*.3);g.restore();}},
  icepop(g,w,h){g.fillStyle='#2aa7c9';g.fillRect(0,0,w,h);burst(g,w*.5,h*.64,h*.36,14,'#8fe0ee',0);[['#e5436b','#ff9ab0'],['#f08a1c','#ffc98a'],['#6b3a9c','#b48ae0']].forEach(([c,c2],i)=>{g.save();g.translate(w*(.29+i*.21),h*.62);g.rotate((i-1)*.2);g.strokeStyle=INK;g.lineWidth=w*.014;g.fillStyle='#e8c48a';g.fillRect(-w*.018,h*.12,w*.036,h*.2);g.fillStyle=c;g.beginPath();g.roundRect(-w*.07,-h*.24,w*.14,h*.42,w*.07);g.fill();g.stroke();g.fillStyle=c2;g.fillRect(-w*.036,-h*.15,w*.022,h*.22);g.restore();});txt(g,'RAINBOW',w/2,h*.13,h*.17,'#fff6e3',0,w*.86);txt(g,'ice pops',w/2,h*.29,h*.12,'#ffe14a',0,w*.6);},
  nuggets(g,w,h){g.fillStyle='#f0b51e';g.fillRect(0,0,w,h);g.fillStyle='#2f7d45';g.beginPath();g.ellipse(w/2,h*.95,w*.7,h*.24,0,0,7);g.fill();const D=(x,y,k)=>{g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#c9772a';g.strokeStyle=INK;g.lineWidth=4;g.lineJoin='round';g.beginPath();g.moveTo(-46,14);g.quadraticCurveTo(-24,-16,6,-12);g.quadraticCurveTo(18,-14,20,-40);g.quadraticCurveTo(30,-56,48,-42);g.quadraticCurveTo(48,-32,34,-30);g.quadraticCurveTo(36,0,24,12);g.lineTo(24,30);g.lineTo(12,30);g.lineTo(10,16);g.lineTo(-10,16);g.lineTo(-12,30);g.lineTo(-24,30);g.quadraticCurveTo(-22,10,-46,14);g.fill();g.stroke();disc(g,35,-41,3,INK);for(const [a,b]of[[-12,0],[4,2],[14,-8]])disc(g,a,b,3,'#e8a552');g.restore();};D(w*.36,h*.56,w/190);D(w*.68,h*.76,w/250);txt(g,'DINO',w/2,h*.13,h*.17,'#d6382c',0,w*.8);txt(g,'NUGGETS',w/2,h*.28,h*.13,'#2b1720',0,w*.84);txt(g,'frozen',w/2,h*.94,h*.07,'#fff6e3',FB,w*.5);},
  soda(g,w,h){for(let k=0;k<2;k++){g.save();g.translate(k*w/2,0);g.fillStyle='#d3202f';g.fillRect(0,0,w/2,h);g.fillStyle='#fff';g.beginPath();g.moveTo(0,h*.8);g.bezierCurveTo(w*.15,h*.5,w*.35,h,w/2,h*.72);g.lineTo(w/2,h*.86);g.bezierCurveTo(w*.35,h*1.1,w*.15,h*.66,0,h*.94);g.fill();txt(g,'Fizz Pop',w/4,h*.38,h*.42,'#fff',0,w*.42);g.restore();}},
  eggs(g,w,h){g.fillStyle='#8fb7c9';g.fillRect(0,0,w,h);g.fillStyle='#fff7df';g.fillRect(w*.12,h*.12,w*.76,h*.76);disc(g,w*.25,h*.5,h*.22,'#ffc23d');txt(g,'SUNRISE EGGS',w*.58,h*.42,h*.28,'#27566b',0,w*.5);txt(g,'12 large',w*.58,h*.68,h*.17,'#27566b',FB,w*.4);},
  pasta(g,w,h){g.fillStyle='#17457e';g.fillRect(0,0,w,h);g.fillStyle='#f6d78a';g.beginPath();g.ellipse(w/2,h*.7,w*.36,h*.2,0,0,7);g.fill();g.strokeStyle='#c99a3e';g.lineWidth=w*.03;for(let i=0;i<14;i++){const x=w*(.25+Math.random()*.5),y=h*(.56+Math.random()*.27);g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.12,y+h*.03);g.stroke();}txt(g,'Bella',w/2,h*.18,h*.19,'#fff',0,w*.8);txt(g,'PENNE',w/2,h*.36,h*.12,'#f6d78a',0,w*.7);},
  icecream(g,w,h){for(let k=0;k<2;k++){g.save();g.translate(k*w/2,0);g.fillStyle='#f7b6cc';g.fillRect(0,0,w/2,h);g.fillStyle='#fff';for(let i=0;i<7;i++)disc(g,i*w/12,0,h*.17,'#fff');txt(g,'POLAR',w/4,h*.4,h*.27,'#a02a5b',0,w*.4);txt(g,'SWIRL',w/4,h*.68,h*.27,'#fff',0,w*.4);g.restore();}},
  coffee(g,w,h){g.fillStyle='#2b1c17';g.fillRect(0,0,w,h);disc(g,w/2,h*.42,w*.3,'#e8a33d');disc(g,w*.4,h*.38,w*.09,'#fff');disc(g,w*.6,h*.38,w*.09,'#fff');disc(g,w*.4,h*.38,w*.045,'#2b1c17');disc(g,w*.6,h*.38,w*.045,'#2b1c17');g.fillStyle='#c4452c';g.beginPath();g.moveTo(w*.46,h*.44);g.lineTo(w*.54,h*.44);g.lineTo(w*.5,h*.5);g.fill();txt(g,'NIGHT OWL',w/2,h*.74,h*.12,'#fff3dc',0,w*.84);txt(g,'dark roast',w/2,h*.86,h*.07,'#e8a33d',FB,w*.7);},
  cheese(g,w,h){g.fillStyle='#f4a62a';g.fillRect(0,0,w,h);g.fillStyle='#7a1f1f';g.fillRect(w*.1,h*.16,w*.8,h*.68);txt(g,'OLD BARN',w/2,h*.4,h*.34,'#ffe6a8',0,w*.7);txt(g,'cheddar',w/2,h*.68,h*.22,'#fff',FB,w*.5);},
  pizza(g,w,h){g.fillStyle='#1f2a44';g.fillRect(0,0,w,h);disc(g,w/2,h*.6,w*.35,'#c98a45');disc(g,w/2,h*.6,w*.31,'#ffcf5a');for(let i=0;i<9;i++){const a=i*2.4,r=w*.07*Math.sqrt(i);disc(g,w/2+Math.cos(a)*r*1.2,h*.6+Math.sin(a)*r*1.2,w*.045,'#c93a2a');}txt(g,'SLICE NIGHT',w/2,h*.13,h*.14,'#ffcf5a',0,w*.88);},
  cookies(g,w,h){g.fillStyle='#6a3fa0';g.fillRect(0,0,w,h);[[.82,.45],[.7,.72],[.92,.74]].forEach(([x,y])=>{disc(g,w*x,h*y,h*.24,'#d79a52');for(let i=0;i<5;i++)disc(g,w*x+Math.cos(i*1.3)*h*.12,h*y+Math.sin(i*1.3)*h*.12,h*.035,'#4a2817');});txt(g,'CHIP CHIP',w*.36,h*.42,h*.34,'#fff',0,w*.6);txt(g,'cookies',w*.36,h*.7,h*.22,'#ffd9a0',FB,w*.5);},
  juice(g,w,h){g.fillStyle='#ff9a1f';g.fillRect(0,0,w,h);g.fillStyle='#fff8e8';g.fillRect(0,h*.1,w,h*.36);txt(g,'GROVE',w/2,h*.22,h*.15,'#2f7d3a',0,w*.8);txt(g,'orange juice',w/2,h*.37,h*.08,'#e0710c',FB,w*.8);disc(g,w/2,h*.72,w*.32,'#ffc04a');disc(g,w/2,h*.72,w*.27,'#ff8a10');g.strokeStyle='#ffd58a';g.lineWidth=w*.02;for(let i=0;i<8;i++){g.beginPath();g.moveTo(w/2,h*.72);g.lineTo(w/2+Math.cos(i*PI/4)*w*.27,h*.72+Math.sin(i*PI/4)*w*.27);g.stroke();}},
  yogurt(g,w,h){for(let k=0;k<2;k++){g.save();g.translate(k*w/2,0);g.fillStyle='#fdfdfb';g.fillRect(0,0,w/2,h);g.fillStyle='#5b8fd6';g.fillRect(0,h*.74,w/2,h*.26);txt(g,'Dollop',w/4,h*.36,h*.4,'#3a62b0',0,w*.42);for(const [x,c]of[[.17,'#d6334a'],[.25,'#4a5bc4'],[.33,'#d6334a']])disc(g,w*x,h*.72,h*.12,c);g.restore();}},
  butter(g,w,h){g.fillStyle='#ffe28a';g.fillRect(0,0,w,h);g.fillStyle='#7a1f1f';g.fillRect(0,h*.12,w,h*.1);g.fillRect(0,h*.78,w,h*.1);txt(g,'BUTTER',w/2,h*.46,h*.36,'#7a1f1f',0,w*.84);txt(g,'Old Barn',w/2,h*.68,h*.15,'#a8641f',FB,w*.6);},
  tp(g,w,h){g.fillStyle='#e8f4fb';g.fillRect(0,0,w,h);for(let i=0;i<3;i++){disc(g,w*(.2+i*.3),h*.27,h*.17,'#ffffff');disc(g,w*(.2+i*.3),h*.27,h*.06,'#bcd3df');}g.fillStyle='#2f7fb8';g.fillRect(0,h*.48,w,h*.4);txt(g,'CLOUD NINE',w/2,h*.62,h*.19,'#fff',0,w*.88);txt(g,'soft tissue · 6 rolls',w/2,h*.79,h*.1,'#d8ecf8',FB,w*.8);},
  soap(g,w,h){g.fillStyle='#35b38a';g.fillRect(0,0,w,h);disc(g,w*.5,h*.47,w*.42,'#f4fff9');txt(g,'Bubbly',w/2,h*.45,w*.27,'#168060',0,w*.7);txt(g,'dish soap',w/2,h*.56,w*.13,'#168060',FB,w*.6);for(const [x,y,r]of[[.24,.75,.1],[.6,.8,.14],[.8,.7,.07],[.4,.9,.08],[.3,.16,.07],[.7,.12,.1]]){disc(g,w*x,h*y,w*r,'rgba(255,255,255,.55)');}},
  petfood(g,w,h){g.fillStyle='#e2622a';g.fillRect(0,0,w,h);g.fillStyle='#fff3dc';g.beginPath();g.ellipse(w/2,h*.62,w*.38,h*.24,0,0,7);g.fill();disc(g,w/2,h*.67,w*.13,'#6b3a1c');for(const [x,y]of[[.33,.57],[.43,.51],[.57,.51],[.67,.57]])disc(g,w*x,h*y,w*.058,'#6b3a1c');txt(g,'HAPPY',w/2,h*.13,h*.13,'#fff3dc',0,w*.84);txt(g,'PAWS',w/2,h*.27,h*.15,'#ffd23e',0,w*.8);txt(g,'dog kibble',w/2,h*.92,h*.06,'#fff3dc',FB,w*.7);},
  fries(g,w,h){g.fillStyle='#c8242c';g.fillRect(0,0,w,h);for(let i=0;i<13;i++){g.save();g.translate(w*(.16+i*.057),h*(.62+(i*7%5)*.03));g.rotate((i-6)*.06);g.fillStyle=i%2?'#ffd04a':'#f2b62c';g.fillRect(-w*.028,-h*.17,w*.056,h*.42);g.restore();}g.fillStyle='#fff6e3';g.fillRect(0,h*.86,w,h*.14);txt(g,'GOLDEN',w/2,h*.13,h*.14,'#fff6e3',0,w*.86);txt(g,'FRIES',w/2,h*.29,h*.16,'#ffd04a',0,w*.8);txt(g,'frozen',w/2,h*.93,h*.07,'#c8242c',FB,w*.6);}
};
/* Pip, the shop's apple: drawn by hand in curves, with an ink line. r: half his height. pose: 'wave' or 'point' */
const INK='#2b1720';
function pip(g,x,y,r,pose){ g.save();g.translate(x,y);g.scale(r/100,r/100);g.lineJoin=g.lineCap='round';g.strokeStyle=INK;const f=(c,w)=>{if(c){g.fillStyle=c;g.fill();}if(w!==0){g.lineWidth=w||8;g.stroke();}},P=d=>new Path2D(d),D=(d,c,w)=>{const p=P(d);if(c){g.fillStyle=c;g.fill(p);}if(w!==0){g.lineWidth=w||8;g.stroke(p);}};
  D('M-22 58 Q-26 78 -24 88 M20 58 Q24 76 22 88',0,11);D('M-24 84 Q-50 82 -46 95 L-16 95 Q-14 86 -24 84Z','#f6b52c',6);D('M22 84 Q48 82 44 95 L14 95 Q12 86 22 84Z','#f6b52c',6);
  if(pose==='point'){D('M58 8 Q82 14 92 34',0,11);D('M-58 12 Q-80 22 -62 40',0,11);}else{D('M58 4 Q84 -8 84 -38',0,11);D('M84 -38 m-11 0 a11 12 0 1 0 22 0 a11 12 0 1 0 -22 0','#fff6e3',6);D('M-58 12 Q-80 22 -62 40',0,11);}
  D('M0 -46 C-18 -62 -66 -56 -68 -6 C-70 44 -34 70 -14 66 Q0 60 12 66 C36 70 72 42 68 -8 C64 -56 20 -62 0 -46Z','#d92f25',8);D('M-54 -22 Q-50 -40 -36 -44',0,0);g.strokeStyle='#ff9c86';g.lineWidth=9;g.stroke(P('M-53 -14 Q-51 -30 -40 -38'));g.strokeStyle=INK;
  D('M-44 22 Q0 34 45 20 L48 34 Q34 64 12 63 Q0 58 -14 63 Q-34 62 -47 36Z','#fff6e3',6);D('M-14 40 h26 v12 q-13 6 -26 0Z','#fff6e3',5);
  D('M0 -60 Q0 -78 10 -90',0,15);D('M0 -60 Q0 -78 10 -90',0,0);g.strokeStyle='#5f7d36';g.lineWidth=7;g.stroke(P('M0 -60 Q0 -78 10 -89'));g.strokeStyle=INK;D('M0 -66 Q-34 -80 -58 -46 Q-38 -52 -27 -30 Q-14 -50 0 -32 Q14 -50 27 -30 Q38 -52 58 -46 Q34 -80 0 -66Z','#3f9a45',7);
  g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.ellipse(s*20-2,-16,7,11,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s*20-4,-20,2.800,0,7);g.fill();g.fillStyle=INK;}
  g.fillStyle='#ff8a74';for(const s of[-1,1]){g.beginPath();g.ellipse(s*40-2,-1,9,6,0,0,7);g.fill();} D('M-16 0 Q-1 18 15 0 Q-1 5 -16 0Z','#7a1520',5); g.restore(); }
/* a jagged price burst, a little uneven so it looks cut by hand */
function burst(g,x,y,r,n,c,w){g.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n,k=(i%2?.78:1)*(1+.05*Math.sin(i*7.3));g.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k);}g.closePath();g.fillStyle=c;g.fill();if(w!==0){g.strokeStyle=INK;g.lineWidth=w||6;g.lineJoin='round';g.stroke();}}
/* brush lettering with an ink edge */
function brush(g,s,x,y,size,col,rot,font,maxw){g.save();g.translate(x,y);g.rotate(rot||0);let z=size;g.textAlign='center';g.textBaseline='middle';const F=font||'Pacifico,"Lilita One",cursive';g.font=z+'px '+F;while(maxw&&z>8&&g.measureText(s).width>maxw){z-=1;g.font=z+'px '+F;}g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=z*.17;g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore();}
function buildAtlas(){
  const S={bread:[256,160],cereal:[220,320],soup:[384,176],chips:[230,320],milk:[150,300],soda:[340,110],eggs:[300,100],pasta:[180,310],icecream:[360,140],coffee:[190,320],cheese:[230,110],pizza:[256,256],cookies:[320,120],juice:[150,300],yogurt:[320,112],butter:[230,130],tp:[280,226],soap:[124,300],petfood:[236,320],fries:[230,300],lime:[340,110],icepop:[240,190],nuggets:[210,245],mag:[190,250],pad:[270,200]};
  for(const k in S) Atlas.add(k,S[k][0],S[k][1],ART[k]);
  Atlas.add('logo',1000,220,(g,w,h)=>{txt(g,'FRESH OUT',w/2,h*.55,190,'#fff6e3',0,w*.96);});
  Atlas.add('grocery',760,90,(g,w,h)=>txt(g,'FRUIT  ·  MILK  ·  BREAD  ·  OPEN LATE',w/2,h/2,58,'#fff6e3',0,w*.96));
  Atlas.add('lease',460,240,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);g.fillStyle='#d6382c';g.fillRect(0,0,w,h*.5);txt(g,'FOR LEASE',w/2,h*.27,84,'#fff6e3',0,w*.9);txt(g,'Space next door',w/2,h*.75,44,'#2a332a',FB,w*.86);});
  Atlas.add('open',300,150,(g,w,h)=>{g.fillStyle='#1f6b45';g.fillRect(0,0,w,h);txt(g,'OPEN',w/2,h*.54,110,'#fff6e3',0,w*.86);});
  Atlas.add('closed',300,150,(g,w,h)=>{g.fillStyle='#d6382c';g.fillRect(0,0,w,h);txt(g,'CLOSED',w/2,h*.54,100,'#fff6e3',0,w*.86);});
  Atlas.add('bag',160,200,(g,w,h)=>{txt(g,'FRESH',w/2,h*.42,48,'#1f6b45',0,w*.8);txt(g,'OUT',w/2,h*.64,48,'#d6382c',0,w*.8);});
  [['Pantry','#d6382c'],['Dairy','#2b6fb5'],['Fruit & veg','#2f8f58'],['Frozen','#3a9fc4'],['Checkout','#1f6b45'],['Snacks','#e08a1e']].forEach(([s,c],i)=>Atlas.add('sg'+i,360,100,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);txt(g,s,w/2,h*.54,66,'#fff6e3',0,w*.86);}));
  Atlas.add('truck',420,150,(g,w,h)=>{txt(g,'FRESH FLEET',w/2,h*.42,78,'#1f6b45',0,w*.92);txt(g,'same-day grocery supply',w/2,h*.78,32,'#1f6b45',FB,w*.8);});
  const bb=(n,f)=>Atlas.add(n,448,224,g=>{g.scale(.875,.875);f(g,512,256);}), mite=(g,x,y,r)=>{const q=g.createRadialGradient(x,y,0,x,y,r*3);q.addColorStop(0,'rgba(198,255,61,.75)');q.addColorStop(1,'rgba(198,255,61,0)');g.fillStyle=q;g.fillRect(x-r*3,y-r*3,r*6,r*6);disc(g,x,y,r,'#c6ff3d');};
  /* the real picture (studio/bbmochi.jpg) goes over this as soon as it has loaded */
  bb('bbMochi',(g,w,h)=>{g.fillStyle='#ffc9d6';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle=i%2?'#fff8f1':'#f27d97';g.beginPath();g.rect(i*32,0,32,20);g.arc(i*32+16,20,16,0,PI);g.fill();}txt(g,"Mochi's",w/2,110,92,'#ee5f84',0,w*.8);txt(g,'Cozy Café',w/2,186,62,'#3f9487',0,w*.8);});
  /* same for the word search (studio/bbword.jpg) */
  bb('bbWord',(g,w,h)=>{g.fillStyle='#2a2352';g.fillRect(0,0,w,h);txt(g,'WORDWILLOW',w/2,104,78,'#fff6e3',0,w*.86);txt(g,'A cozy word search',w/2,170,34,'#c9f0a8',FB,w*.7);});
  bb('bbFree',(g,w,h)=>{g.fillStyle='#f4efe2';g.fillRect(0,0,w,h);g.strokeStyle='#b7ad96';g.lineWidth=8;g.setLineDash([22,14]);g.strokeRect(22,22,w-44,h-44);txt(g,'YOUR AD HERE',w/2,108,76,'#3a4239',0,w*.8);txt(g,'Three days for $45',w/2,176,36,'#7a7463',FB,w*.7);});
  bb('bbFresh',(g,w,h)=>{g.fillStyle='#1f6b45';g.fillRect(0,0,w,h);g.fillStyle='#d6382c';g.fillRect(0,h-50,w,50);txt(g,'FRESH OUT',w/2,84,104,'#fff6e3',0,w*.86);txt(g,'So good it sells out',w/2,160,38,'#ffcf4a',FB,w*.8);txt(g,'Right across the street',w/2,h-24,29,'#fff6e3',FB,w*.8);});
  [['cafe',"Mochi's Cozy Café",'#fff8f1'],['laundry','Corner Laundry','#fff6e3'],['books','Wordwillow Books','#fff6e3'],['arcade','Bug Basher Arcade','#c6ff3d']].forEach(([n,s,c])=>Atlas.add(n,500,74,(g,w,h)=>txt(g,s,w/2,h*.54,60,c,0,w*.94)));
  Atlas.add('park',420,60,(g,w,h)=>txt(g,'Maple Lane Park',w/2,h*.54,46,'#fff6e3',0,w*.9));Atlas.add('farm',400,72,(g,w,h)=>txt(g,'FARM STAND',w/2,h*.54,58,'#2f8f58',0,w*.9));
  Atlas.add('loading',300,86,(g,w,h)=>txt(g,'LOADING',w/2,h*.54,70,'#f1cf56',0,w*.94));Atlas.add('taxi',90,40,(g,w,h)=>txt(g,'TAXI',w/2,h*.55,34,'#20281f',0,w*.9));Atlas.add('route',110,60,(g,w,h)=>txt(g,'29',w/2,h*.55,56,'#ffcf4a',0,w*.9));
  Atlas.add('busad',420,64,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);txt(g,'Crunchwave: hear the crunch',w/2,h*.54,34,'#1f7ad1',0,w*.94);});
  Atlas.add('poster',124,216,(g,w,h)=>{g.fillStyle='#d3202f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h*.62,w,h*.2);txt(g,'Fizz',w/2,h*.2,54,'#fff',0,w*.86);txt(g,'Pop',w/2,h*.42,54,'#fff',0,w*.86);txt(g,'Ice cold',w/2,h*.72,25,'#d3202f',FB,w*.8);});
  Atlas.add('flyer',150,200,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);g.fillStyle='#1f6b45';g.fillRect(0,0,w,h*.5);txt(g,'FRESH',w/2,h*.17,46,'#fff6e3',0,w*.86);txt(g,'OUT',w/2,h*.37,46,'#ffcf4a',0,w*.86);txt(g,'Open till 8',w/2,h*.65,24,'#20281f',FB,w*.86);txt(g,'Come on in!',w/2,h*.82,24,'#d6382c',FB,w*.86);});
  Atlas.add('menu',150,116,(g,w,h)=>{txt(g,'Coffee  $3',w/2,28,24,'#fff8f1',FB,w*.9);txt(g,'Matcha  $4',w/2,58,24,'#fff8f1',FB,w*.9);txt(g,'Cake  $5',w/2,88,24,'#ffc24a',FB,w*.9);});
  Atlas.add('wicker',320,72,(g,w,h)=>{g.fillStyle='#8a5a2d';g.fillRect(0,0,w,h);const n=32,m=7,cw=w/n,ch=h/m;for(let y=0;y<m;y++)for(let x=0;x<n;x++){const o=(x+y)%2,l=g.createLinearGradient(0,y*ch,0,(y+1)*ch),k=((x*37+y*61)%7)/7;const a=['#e0b070','#d3a060','#dba867'][(x+y*2)%3];l.addColorStop(0,'#8a5a2d');l.addColorStop(.35,a);l.addColorStop(.65,a);l.addColorStop(1,'#7a4c22');g.globalAlpha=o?1:.62+k*.12;g.fillStyle=l;g.beginPath();g.ellipse((x+.5)*cw,(y+.5)*ch,cw*(o?.72:.42),ch*.47,0,0,7);g.fill();}g.globalAlpha=1;g.fillStyle='#5a371899';for(let x=0;x<n;x++)g.fillRect(x*cw-.5,0,1.2,h);});
  Atlas.add('busme',400,92,()=>{});
  { const lb=(k,bg,t,f)=>Atlas.add('bx'+k,100,100,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);f(g);g.fillStyle='rgba(255,255,255,.92)';g.fillRect(0,76,w,24);txt(g,t,w/2,89,17,'#2a2a24',0,w*.9);}), ball=(g,x,y,r,c,c2)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=c2;g.beginPath();g.arc(x-r*.35,y-r*.35,r*.28,0,7);g.fill();};
    lb('apple','#dcebc4','APPLES',g=>{for(const [x,y]of[[30,46],[70,46],[50,36]]){ball(g,x,y,20,'#c8202a','#f08a80');g.fillStyle='#5a3a1c';g.fillRect(x-1.5,y-25,3,8);}});
    lb('banana','#cfe3f0','BANANAS',g=>{g.lineJoin='round';for(const [r,c]of[[.42,'#e3b01c'],[.16,'#f0c022'],[-.1,'#fbd23a']]){g.save();g.translate(22,17);g.rotate(r-.1);g.fillStyle=c;g.strokeStyle='#5a3a1c';g.lineWidth=2;g.beginPath();g.moveTo(-3,0);g.bezierCurveTo(-2,44,30,62,62,40);g.lineTo(59,34);g.bezierCurveTo(36,42,14,30,4,-1);g.closePath();g.fill();g.stroke();g.fillStyle='#4a3018';g.beginPath();g.arc(61,37,3.6,0,7);g.fill();g.restore();}g.fillStyle='#7d7a2c';g.fillRect(16,10,13,9);});
    lb('tomato','#f6e6c0','TOMATOES',g=>{for(const [x,y]of[[30,46],[70,46],[50,36]]){ball(g,x,y,20,'#e2432c','#ffa48e');g.fillStyle='#3f8a3c';for(let i=0;i<5;i++){g.save();g.translate(x,y-15);g.rotate(i*1.26);g.fillRect(-2,0,4,9);g.restore();}}});
    lb('orange','#d9ecf3','ORANGES',g=>{for(const [x,y]of[[30,48],[70,48],[50,34]]){ball(g,x,y,20,'#f08a1c','#ffc98a');disc(g,x+2,y-15,3,'#3f8a3c');}});
    lb('lettuce','#f3ead2','LETTUCE',g=>{for(let i=0;i<9;i++){g.save();g.translate(50,42);g.rotate(i*.7);g.fillStyle=i%2?'#7cc04a':'#5aa336';g.beginPath();g.ellipse(0,-17,15,17,0,0,7);g.fill();g.restore();}disc(g,50,42,13,'#b5dc7c');});
    lb('grapes','#e6efd6','GRAPES',g=>{g.fillStyle='#5a3a1c';g.fillRect(48,4,4,12);for(let r=0;r<4;r++)for(let i=0;i<4-r;i++)ball(g,50+(i-(3-r)/2)*17,22+r*14,9.5,'#6b3a9c','#b48ae0');});
    lb('cake','#ffe3ea','CAKES',g=>{g.fillStyle='#f0cf94';g.fillRect(18,34,64,36);g.fillStyle='#e5436b';g.fillRect(18,49,64,6);g.fillStyle='#ffffff';g.fillRect(15,26,70,12);for(let i=0;i<5;i++)disc(g,22+i*14,38,7,'#ffffff');for(const x of[28,50,72]){ball(g,x,18,8.5,'#e0202c','#ff9a90');g.fillStyle='#4a9a3a';g.fillRect(x-5,8,10,3.5);}});
    lb('flowers','#f7dfe6','FLOWERS',g=>{for(const [x,y,c]of[[30,30,'#e5436b'],[50,20,'#f0b51e'],[70,30,'#b06fd0']]){g.strokeStyle='#4a9a3a';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(50,70);g.stroke();for(let i=0;i<6;i++)disc(g,x+Math.cos(i*1.05)*9,y+Math.sin(i*1.05)*9,6.5,c);disc(g,x,y,5.5,'#fff6e3');}});
    lb('carrot','#dfeadf','CARROTS',g=>{for(const [x,a]of[[34,-.25],[50,0],[66,.25]]){g.save();g.translate(x,24);g.rotate(-a);g.fillStyle='#4a9a3a';for(const q of[-.4,0,.4]){g.save();g.rotate(q);g.fillRect(-2,-20,4,20);g.restore();}g.fillStyle='#f0801e';g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.lineTo(0,48);g.fill();g.restore();}}); }
  { const lb=(k,bg,t,f)=>Atlas.add('bx'+k,100,100,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=INK;g.lineWidth=3;g.lineJoin='round';f(g,(c,...q)=>{g.fillStyle=c;g.beginPath();g.roundRect(...q);g.fill();g.stroke();});g.fillStyle='rgba(255,255,255,.92)';g.fillRect(0,76,w,24);txt(g,t,w/2,89,17,'#2a2a24',0,w*.9);}), ring=(g,x,y,r,c)=>{disc(g,x,y,r,c);g.beginPath();g.arc(x,y,r,0,7);g.stroke();};
    lb('candle','#fbe6ea','CANDLES',(g,r)=>{g.fillStyle='#f0a01e';g.beginPath();g.ellipse(50,14,5,9,0,0,7);g.fill();r('#f6c9d2',32,26,36,44,5);r('#fff6e3',32,40,36,15,1);});
    lb('mug','#e6efe2','MUGS',(g,r)=>{g.lineWidth=8;g.strokeStyle='#a81f17';g.beginPath();g.arc(66,42,12,0,7);g.stroke();g.lineWidth=3;g.strokeStyle=INK;r('#d92f25',26,18,40,50,6);pip(g,46,44,17,'wave');});
    lb('plush','#fdeecb','PLUSHIES',(g)=>pip(g,49,40,34,'wave'));
    lb('pillow','#dfeff2','PILLOWS',(g,r)=>{r('#d97b8a',18,16,64,52,16);r('#f7d3da',36,30,28,24,8);});
    lb('frame','#efe6d6','FRAMES',(g,r)=>{r('#b9a26a',26,8,48,62,3);r('#fff6e3',33,15,34,48,1);pip(g,49,41,15,'wave');});
    lb('lamp','#e4e0ef','LAMPS',(g,r)=>{r('#b9a26a',46,34,8,24,1);r('#7a3b52',32,58,36,11,5);g.fillStyle='#ffe08a';g.beginPath();g.moveTo(36,8);g.lineTo(64,8);g.lineTo(76,38);g.lineTo(24,38);g.closePath();g.fill();g.stroke();});
    lb('clock','#e2efe6','CLOCKS',(g)=>{ring(g,50,38,30,'#2f7d45');ring(g,50,38,22,'#fff9ee');g.lineWidth=4;g.beginPath();g.moveTo(50,24);g.lineTo(50,38);g.lineTo(61,43);g.stroke();});
    /* drawn last, so they use up gaps on the sheet */ Atlas.late=()=>{
    lb('lsoap','#dff0fa','SOAP',(g,r)=>{r('#2f7fb8',28,18,44,54,8);r('#ffcf4a',34,6,18,14,3);r('#fff6e3',34,34,32,26,4);disc(g,44,46,6,'#8fd0f0');disc(g,56,50,4,'#8fd0f0');});
    lb('lsoft','#f3e6fb','SOFTENER',(g,r)=>{r('#b48ae0',34,20,32,52,9);r('#fff6e3',40,6,20,15,4);r('#fff6e3',38,38,24,20,5);});
    lb('lbask','#e6f4ee','BASKETS',(g,r)=>{r('#e48f9c',26,18,24,20,5);r('#8fd0f0',48,14,24,24,5);r('#fff6e3',14,32,72,40,7);g.fillStyle='#2b5a78';for(let y=0;y<2;y++)for(let x=0;x<5;x++)g.fillRect(22+x*12,40+y*14,6,9);});
    };
    lb('teapot','#fbe6ea','TEAPOTS',(g,r)=>{g.lineWidth=7;g.strokeStyle='#7fb8c2';g.beginPath();g.arc(24,42,12,0,7);g.stroke();g.beginPath();g.moveTo(70,48);g.lineTo(88,28);g.stroke();g.lineWidth=3;g.strokeStyle=INK;g.fillStyle='#bfe0e6';g.beginPath();g.ellipse(48,46,27,22,0,0,7);g.fill();g.stroke();ring(g,48,21,5,'#d92f25');for(const x of[36,48,60])disc(g,x,47,5,'#e5436b');}); }
  const usg=(k,w0,h0,bg,l)=>Atlas.add(k,w0,h0,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);l.forEach(([t,y,s,c,f])=>txt(g,t,w/2,h*y,s,c||'#fff6e3',f||0,w*.9));});
  usg('uhome',520,124,'#7a3b52',[['Home & Gifts',.55,82]]);usg('uoff',220,48,'#7a3b52',[['OFFICE',.54,34]]);usg('ustf',220,48,'#7a3b52',[['STAFF ROOM',.54,34]]);usg('ustr',220,48,'#7a3b52',[['STORAGE',.54,34]]);usg('ulv',100,52,'#ffcf4a',[['Level 20',.54,26,'#2b1720']]);Atlas.add('ugus',150,52,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);g.strokeStyle='#b98a2a';g.lineWidth=7;g.strokeRect(3,3,w-6,h-6);txt(g,'GUS',w/2,h*.54,36,'#1b222c',0,w*.8);});Atlas.add('usec',170,46,(g,w,h)=>{g.fillStyle='#18202b';g.fillRect(0,0,w,h);txt(g,'SECURITY',w/2,h*.54,30,'#ffcf4a',0,w*.92);});for(const [n,w,h]of[['phcrew',520,300],['phmato',400,420],['ushift',560,420]])Atlas.add(n,w,h,(g,w,h)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,w,h);});Atlas.add('uscr',440,264,(g,w,h)=>{g.fillStyle='#12241c';g.fillRect(0,0,w,h);});Atlas.add('uboard',1000,482,(g,w,h)=>{g.fillStyle='#cf9f68';g.fillRect(0,0,w,h);});for(const n of['phloc','phstar'])Atlas.add(n,384,403,(g,w,h)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,w,h);});Atlas.add('ucity',250,161,(g,w,h)=>{g.scale(w/280,h/180);w=280;h=180;g.fillStyle='#f6c98a';g.fillRect(0,0,w,h);g.fillStyle='#f0986a';g.fillRect(0,h*.45,w,h*.55);disc(g,w*.72,h*.42,26,'#fff1c4');for(let l=0;l<3;l++){g.fillStyle=['#b06a78','#7a4a6a','#43304f'][l];for(let i=0;i<14;i++){const q=30+((i*37+l*53)%60)-l*12;g.fillRect(i*22-l*6,h-24-q-(2-l)*18,18,q+80);}}g.fillStyle='#ffd88a';for(let i=0;i<46;i++)g.fillRect((i*47)%w,h-16-(i*29)%62,3,4);});usg('ucrew',300,100,'#fff6e3',[['Best crew in town',.36,34,'#7a3b52'],['Wash your own mug, please',.74,19,'#2b1720',FB]]);usg('liftu',204,60,'#2b1720',[['Home & gifts, up',.54,30,'#ffcf4a']]);usg('liftd',204,60,'#2b1720',[['Shop, down',.54,32,'#ffcf4a']]);
  Atlas.add('special',220,300,()=>{});
  Atlas.add('stock',240,52,(g,w,h)=>{g.fillStyle='#3a4648';g.fillRect(0,0,w,h);txt(g,'STOCK ROOM',w/2,h*.54,38,'#fff6e3',0,w*.9);});for(const [k,s,c]of[['wcm','Men','#2f6fb5'],['wcw','Women','#c9546a']])Atlas.add(k,200,75,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fff6e3';disc(g,34,17,9,'#fff6e3');g.beginPath();if(k==='wcw'){g.moveTo(34,24);g.lineTo(54,55);g.lineTo(14,55);}else{g.moveTo(20,27);g.lineTo(48,27);g.lineTo(43,55);g.lineTo(25,55);}g.fill();g.fillRect(26,54,6,15);g.fillRect(36,54,6,15);txt(g,s,125,h*.54,40,'#fff6e3',0,130);});
  for(const [k,s,c]of[['zdry','DRY FOOD','#9a5a1e'],['zveg','VEG CORNER','#2f7d45'],['zfrz','FREEZER','#1b4f7a']])Atlas.add(k,220,46,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);txt(g,s,w/2,h*.54,32,'#fff6e3',0,w*.9);});
  Atlas.add('cooler',260,52,(g,w,h)=>{g.fillStyle='#1c6f9c';g.fillRect(0,0,w,h);txt(g,'WALK-IN COOLER',w/2,h*.54,36,'#ffffff',0,w*.92);});
  Atlas.add('seasign',420,100,()=>{});
  Atlas.add('moe',500,92,(g,w,h)=>txt(g,"MEGA MOE'S",w/2,h*.54,84,'#6a2fa0',0,w*.94)); Atlas.add('moeSoon',420,92,(g,w,h)=>txt(g,'OPENING SOON',w/2,h*.54,70,'#6a2fa0',0,w*.92)); Atlas.add('moeDeal',150,180,(g,w,h)=>{txt(g,'MOE',w/2,44,54,'#6a2fa0',0,w*.9);txt(g,'HAS A',w/2,90,34,'#d6382c',0,w*.9);txt(g,'DEAL',w/2,134,54,'#6a2fa0',0,w*.9);});
  Atlas.add('screen',256,170,(g,w,h)=>{g.fillStyle='#12241c';g.fillRect(0,0,w,h);g.fillStyle='#8df0b0';for(let i=0;i<5;i++)g.fillRect(18,22+i*24,90+((i*47)%80),9);g.fillStyle='#ffcf4a';g.fillRect(150,120,88,30);});
  Atlas.add('specs',140,60,(g,w,h)=>{g.strokeStyle=INK;g.lineWidth=8;g.lineCap='round';for(const x of[36,104]){g.beginPath();g.ellipse(x,31,28,24,0,0,7);g.stroke();}g.beginPath();g.moveTo(64,28);g.quadraticCurveTo(70,22,76,28);g.stroke();});
  Atlas.add('pip',250,250,(g,w,h)=>pip(g,w*.47,h*.52,w*.47,'wave'));
  Atlas.add('win1',330,230,(g,w,h)=>{burst(g,w*.5,h*.52,w*.47,15,'#ffd23a',7);brush(g,'Ripe',w*.5,h*.34,74,'#d92f25',-.06);brush(g,'& ready!',w*.51,h*.66,56,'#d92f25',-.06);});
  Atlas.add('win2',330,230,(g,w,h)=>{g.fillStyle='#2b6fb5';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.ellipse(w/2,h/2,w*.46,h*.42,-.05,0,7);g.fill();g.stroke();g.strokeStyle='#fff6e3';g.lineWidth=4;g.beginPath();g.ellipse(w/2,h/2,w*.42,h*.365,-.05,0,7);g.stroke();brush(g,'Ice cold',w*.5,h*.35,58,'#fff6e3',-.05);brush(g,'MILK',w*.5,h*.65,78,'#ffd23a',-.05,FD);});
  Atlas.add('post1',150,205,(g,w,h)=>{g.fillStyle='#f4a62a';g.fillRect(0,0,w,h);g.fillStyle='#f7bf55';for(let i=0;i<12;i++){g.save();g.translate(w/2,h*.58);g.rotate(i*PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(-14,-190);g.lineTo(14,-190);g.fill();g.restore();}g.fillStyle='#fff6e3';g.fillRect(0,0,w,46);txt(g,'EAT YOUR',w/2,16,21,'#d92f25',0,w*.9);txt(g,'GREENS',w/2,35,21,'#1f6b45',0,w*.9);pip(g,w*.47,h*.62,62,'wave');});
  Atlas.add('post2',150,205,(g,w,h)=>{g.fillStyle='#1f6b45';g.fillRect(0,0,w,h);g.fillStyle='#2f8f58';for(let y=0;y<h;y+=17)for(let x=(y/17%2)*8;x<w;x+=17)disc(g,x,y,3.500,'#2f8f58');burst(g,w/2,h*.4,60,13,'#fff6e3',6);txt(g,'YOUR',w/2,h*.33,24,'#d92f25',0,70);txt(g,'CORNER',w/2,h*.45,26,'#d92f25',0,84);brush(g,'since today',w/2,h*.8,27,'#ffd23a',-.08,0,w*.86);});
  for(const c of '0123456789.$') Atlas.add('c'+c,34,52,(g,w,h)=>txt(g,c,w/2,h*.55,50,'#20281f',0,w));
  vendArt(); Atlas.add('face',8,8,(g)=>{g.clearRect(0,0,8,8);});
  if(Atlas.y+Atlas.h>Atlas.tall)console.warn('atlas full',Atlas.y+Atlas.h); Atlas.upload();
}
/* draw one product at the current position, standing on its base */
/* a wrapped bouquet: folded paper, a ribbon, roses, daisies and tulips. bqN picks one of three colour mixes */
let bqN=0; const BQ=[[0xe0324f,0xffffff,0xf7a1b8,0xf9c9d6,0xc9252b],[0xf08a4b,0xfff3c4,0xf5c022,0xf6e3b4,0x3f8f5a],[0x9a5cc4,0xffffff,0xe86aa6,0xdcd0f0,0x6b3a9c]];
function bouquetDraw(b){ const [ro,da,tu,pa,ri]=BQ[bqN%3],G={g:.05},lf=[0x3f8a45,0x5aa84e];
  T.push().tr(0,.09,0).rx(PI);b.add('neck',0,0,0,.155,.18,.155,mixc(pa,0xd9b98a,.25),G);T.pop();b.add('cyl',0,.012,0,.07,.024,.07,mixc(pa,0xd9b98a,.45),G);
  for(let i=0;i<9;i++){const a=i*PI*2/9;T.push().tr(0,.135,0).ry(a).tr(0,0,.056).rx(.5);b.add('box',0,.028,0,.066,.105,.004,i%2?pa:mixc(pa,0xffffff,.5),{b:.002,g:.05});T.pop();}
  for(let i=0;i<9;i++){const a=i*2.4+.4;T.push().tr(0,.17,0).ry(a).rx(.75+(i%2)*.18);b.add('lsp',0,.078,0,.04,.095,.012,lf[i%2],{g:.15});T.pop();}
  b.add('cyl',0,.088,0,.106,.02,.106,ri,{g:.6}); for(const s of[-1,1]){T.push().tr(s*.022,.092,.058).rz(s*.4);b.add('sph',0,0,0,.044,.03,.016,ri,{g:.5});b.add('sph',0,0,.006,.022,.013,.01,dim(ri,.6),{g:0});T.pop();T.push().tr(s*.012,.062,.056).rz(s*.28).rx(-.12);b.add('box',0,0,0,.014,.05,.003,ri,{b:.001,g:.4});T.pop();}b.add('sph',0,.091,.064,.018,.018,.014,ri,{g:.5});
  const rose=(c)=>{b.add('sph',0,.012,0,.074,.056,.074,dim(c,.82),G);for(let i=0;i<5;i++){const a=i*PI*.4;b.add('sph',Math.cos(a)*.021,.02,Math.sin(a)*.021,.043,.046,.043,c,G);}b.add('sph',0,.034,0,.04,.034,.04,mixc(c,0xffffff,.22),G);b.add('sph',.003,.047,.002,.02,.016,.02,dim(c,.7),G);},
    daisy=(c)=>{for(let i=0;i<8;i++){T.push().ry(i*PI/4).rx(.22);b.add('lsp',0,.014,.027,.021,.01,.042,c,G);T.pop();}b.add('sph',0,.022,0,.028,.02,.028,0xf5b51e,G);},
    tulip=(c)=>{b.add('sph',0,.02,0,.046,.064,.046,dim(c,.88),G);for(let i=0;i<3;i++){const a=i*PI*2/3;T.push().ry(a).tr(0,.028,.012).rx(-.12);b.add('lsp',0,0,0,.038,.068,.022,c,G);T.pop();}};
  const at=(a,t,h,f,c)=>{T.push().tr(0,.15,0).ry(a).rx(t).tr(0,h,0);f(c);T.pop();};
  at(0,0,.1,rose,ro); for(let i=0;i<6;i++)at(i*PI/3+.3,.72,.1,[rose,daisy,tulip][i%3],[ro,da,tu][i%3]); for(let i=0;i<3;i++)at(i*PI*2/3+.85,.36,.112,daisy,da);
  for(let i=0;i<8;i++){const a=i*2.4;T.push().tr(0,.15,0).ry(a).rx(.3+(i%3)*.3).tr(0,.128,0);b.add('lsp',0,0,0,.013,.013,.013,0xffffff,{g:0,e:.1});T.pop();} }
function drawProduct(b,id){
  if(HOME[id])return drawHome(b,id);
  if(id==='basket')return drawBasket(b);
  const p=PR[id],[w,h,d]=p.d,t=Atlas.r[id];
  switch(id){
    case 'bread': T.push().tr(0,h*.47,0).rz(PI/2);b.add('cap',0,0,0,h*.94,w*.98,d*.98,0xd08c45,{g:.1});T.pop();for(const s of[-1,1]){T.push().tr(s*w*.36,h*.80,0).rz(-s*.55).rx(PI/2);b.add('cap',0,0,0,.018,d*.55,.012,0xf6d49a,{g:0});T.pop();}b.add('box',0,h*.475,0,w*.56,h*1.0,d*1.06,0xfff3dc,{t,b:.028,g:.1,f:1});break;
    case 'soup': b.add('cyl',0,h*.5,0,w,h*.9,d,0xffffff,{t,g:.4});b.add('cyl',0,h*.03,0,w*1.02,h*.06,d*1.02,0xc3c7c9,{g:.9});b.add('cyl',0,h*.965,0,w*1.02,h*.06,d*1.02,0xd2d6d8,{g:.95});break;
    case 'chips': case 'coffee': b.add('pil',0,h*.5,0,w,h,d,0xffffff,{t,g:.75});break;
    case 'milk': case 'juice': b.add('box',0,h*.4,0,w,h*.8,d,0xffffff,{t,g:.45,b:.004});b.add('pri',0,h*.875,0,w,h*.15,d,id==='milk'?0xf4f6f2:0xffa93a,{g:.4});b.add('box',0,h*.965,0,w,h*.07,.008,id==='milk'?0x2f8f58:0x2f7d3a,{g:.4,b:.002});break;
    case 'lime': b.add('cyl',0,h*.34,0,w,h*.66,d,0x3fbf6a,{g:.95});b.add('cyl',0,h*.38,0,w*1.02,h*.3,d*1.02,0x1f9a4c,{t,g:.6});b.add('neck',0,h*.78,0,w*.96,h*.24,d*.96,0x3fbf6a,{g:.95});b.add('cyl',0,h*.94,0,w*.42,h*.1,d*.42,0xffe14a,{g:.5});break;
    case 'icepop': b.add('box',0,h*.5,0,w,h,d,0x2aa7c9,{t,f:3,b:.004,g:.4});break;
    case 'nuggets': b.add('box',0,h*.5,0,w,h,d,0xf0b51e,{t,f:3,b:.02,g:.4});break;
    case 'soda': b.add('cyl',0,h*.34,0,w,h*.66,d,0x3a120c,{g:.95});b.add('cyl',0,h*.38,0,w*1.02,h*.3,d*1.02,0xd3202f,{t,g:.6});b.add('neck',0,h*.78,0,w*.96,h*.24,d*.96,0x3a120c,{g:.95});b.add('cyl',0,h*.94,0,w*.42,h*.1,d*.42,0xd3202f,{g:.5});break;
    case 'eggs': b.add('box',0,h*.47,0,w,h*.94,d,0x8fb7c9,{t,f:1,b:.012,g:.15});b.add('box',0,h*.5,0,w*1.01,h*.05,d*1.02,0x6f9bb0,{b:.003});break;
    case 'icecream': b.add('tub',0,h*.45,0,w,h*.86,d,0xffffff,{t,g:.45});b.add('cyl',0,h*.92,0,w*1.03,h*.14,d*1.03,0xa02a5b,{g:.5});break;
    case 'fries': b.add('box',0,h*.5,0,w,h,d,0xc8242c,{t,f:3,b:.02,g:.5});break;
    case 'pizza': b.add('box',0,h*.5,0,w,h,d,0x1f2a44,{t,f:3,b:.003,g:.4});break;
    case 'yogurt': b.add('tub',0,h*.45,0,w,h*.88,d,0xffffff,{t,g:.45});b.add('cyl',0,h*.94,0,w*1.03,h*.07,d*1.03,0xdfe7ee,{g:.7});break;
    case 'tp': b.add('box',0,h*.5,0,w,h,d,0xe8f4fb,{t,b:.035,g:.5,f:1});break;
    case 'soap': b.add('box',0,h*.4,0,w,h*.8,d,0x35b38a,{t,f:1,b:.02,g:.7});b.add('cyl',0,h*.84,0,w*.34,h*.1,w*.34,0xf4f6f4,{g:.5});b.add('neck',0,h*.94,0,w*.3,h*.12,w*.3,0xf0b51e,{g:.5});break;
    case 'petfood': b.add('pil',0,h*.5,0,w,h,d,0xffffff,{t,g:.4});break;
    case 'orange': b.add('sph',0,h*.5,0,w,h,d,0xf08a1c,{g:.45});b.add('lsp',0,h*.97,0,.018,.008,.018,0x3f8a3c);break;
    case 'lettuce': b.add('sph',0,h*.48,0,w*.72,h*.9,d*.72,0xa9d66e,{g:.2});for(let i=0;i<7;i++){T.push().ry(i*.9).tr(0,h*.45,d*.33).rx(-.35);b.add('lsp',0,0,0,w*.6,h*.95,.035,i%2?0x74b844:0x5aa336,{g:.25});T.pop();}break;
    case 'grapes': for(let i=0;i<17;i++){const r=Math.sqrt(i/17),a=i*2.4;b.add('lsp',Math.cos(a)*r*w*.36,.022+(1-r)*h*.62,Math.sin(a)*r*d*.36,.044,.044,.044,i%3?0x6b3a9c:0x7d49b0,{g:.8});}b.add('cap',0,h*.92,0,.01,.05,.01,0x6b4a2a);break;
    case 'carrot': for(let i=0;i<3;i++){T.push().tr((i-1)*.043,h*.42,.02).ry((i-1)*-.12).rx(PI/2);b.add('neck',0,.02,0,.044,.17,.044,0xf0801e,{g:.3});b.add('lsp',0,-.066,0,.044,.03,.044,0xe67414);T.pop();}for(let i=0;i<5;i++){T.push().tr((i-2)*.018,h*.45,-.09).rx(-PI/2+.15).rz((i-2)*.22);b.add('lsp',0,.02,0,.02,.1,.012,i%2?0x4a9a3a:0x64b04c);T.pop();}break;
    case 'cake': b.add('cyl',0,.006,0,.25,.012,.25,0xf0b51e,{g:.7});b.add('cyl',0,.043,0,.205,.062,.205,0xf0cf94,{g:.1});b.add('cyl',0,.077,0,.209,.014,.209,0xe5436b,{g:.4});b.add('cyl',0,.108,0,.205,.05,.205,0xf0cf94,{g:.1});b.add('cyl',0,.139,0,.216,.02,.216,0xfff6ee,{g:.2});
      for(let i=0;i<10;i++){const a=i*PI/5,x=Math.cos(a)*.1,z=Math.sin(a)*.1;b.add('lsp',x,.126-(i%3)*.008,z,.04,.04+(i%3)*.014,.03,0xfff6ee,{g:.2});}
      for(let i=0;i<7;i++){const a=i*PI/3,r=i<6?.071:0,x=Math.cos(a)*r,z=Math.sin(a)*r;b.add('lsp',x,.152,z,.052,.022,.052,0xffffff,{g:.2});b.add('sph',x,.172,z,.038,.046,.038,0xe0202c,{g:.6});b.add('lsp',x,.193,z,.03,.009,.03,0x4a9a3a,{g:0});}break;
    case 'flowers': bouquetDraw(b);break;
    case 'apple': b.add('sph',0,h*.5,0,w,h,d,0xc8202a,{g:.8});b.add('cap',.004,h*.98,0,.007,.03,.007,0x5a3a1c);break;
    case 'tomato': b.add('sph',0,h*.46,0,w,h*.92,d,0xe03a22,{g:.9});b.add('sph',0,h*.88,0,w*.5,.012,d*.5,0x3b8b3a);break;
    case 'banana': /* five on one crown, fanned out, resting on their backs */ T.push().tr(.004,.021,0);for(let i=0;i<5;i++){const q=i-2;T.push().tr(-.098,.06,q*.0095).ry(-q*.2).rz(-.1+Math.abs(q)*.05).tr(.098,-.06+Math.abs(q)*.002,0).rx(q*-.1);b.add('ban',0,0,0,1,1,1,[0xf7c920,0xffd22e,0xffd637,0xffd02a,0xf5c51c][i],{g:.25});b.add('banst',0,0,0,1,1,1,0xa9b83a,{g:.15});b.add('bantp',0,0,0,1,1,1,0x4a3018,{g:0});T.pop();}T.push().tr(-.1045,.1035,0).rz(.12);b.add('box',0,0,0,.021,.018,.047,0x8c8a34,{b:.007,g:0});b.add('box',0,.0095,0,.015,.004,.038,0x4a3a1c,{b:.0018,g:0});T.pop();T.pop();break;
    default: b.add('box',0,h*.5,0,w,h,d,0xffffff,{t,g:.35,b:.004});
  }
}
/* how many units fit in a slot, and where each one sits */
function slotCells(kind,s,id){
  const p=PR[id],[w,h,d]=p.d,o=[];
  if(kind==='produce'){const nx=Math.max(1,Math.floor(.74/(w*1.04))),nz=Math.max(1,Math.floor(.74/(d*1.1)));for(let l=0;l<(id==='flowers'?1:2);l++)for(let j=0;j<nz-l;j++)for(let i=0;i<nx-l;i++){const z=.33-(j+l*.5)*d*1.08-d*.2;o.push([s[0]+(i-(nx-1-l)/2)*w*1.04,s[1]+.0+(.33-z)*.32+l*h*.78,z,id==='carrot'?((i*7+j*13)%5-2)*.05:((i*7+j*13)%10)*.5]);}return o.slice(0,40);}
  if(kind==='freezer'){const nx=Math.floor(s[3]/(w*1.05)),nz=Math.floor(s[5]/(d*1.05)),ny=p.st||2;for(let l=0;l<ny;l++)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)o.push([s[0]+(i-(nx-1)/2)*w*1.05,s[1]+l*h*1.02,(j-(nz-1)/2)*d*1.05,0]);return o.slice(0,40);}
  const nx=Math.min(12,Math.floor(s[3]/(w*1.09))),nz=Math.min(3,Math.floor(s[5]/(d*1.05))),ny=Math.min(p.st||1,Math.floor(s[4]/h)),gx=Math.min(s[3]/nx,w*1.25);
  for(let j=0;j<nz;j++)for(let l=0;l<ny;l++)for(let i=0;i<nx;i++)o.push([s[0]+(i-(nx-1)/2)*gx,s[1]+l*h,s[2]+s[5]/2-d*.52-j*d*1.05,0]);
  return o.slice(0,40);
}
const CELLS={}; function cells(kind,j,id){const k=kind+j+id;return CELLS[k]||(CELLS[k]=slotCells(kind,FX[kind].s[j],id));}

/* ---------- people ---------- */
/* o: {ph:walk phase, sp:walk speed 0-1, reach:0-1, basket, look}. Feet at the current position, facing +z */

/* ---------- regulars: each has a favourite and a story told a bit at a time ---------- */
const REG=[
 {id:'rosa',n:'Rosa',job:'retired baker',fav:'bread',look:{s:0xe6b48f,h:0xb9b9b9,t:0x9a3b52,l:0x55606b,st:'bun',wo:1,k:.88,coat:true,g:true,bw:1.3,nw:.058},at:560,
  s:["I ran the bakery on this corner for thirty-one years. Your shelf smells almost right.","My son says sell the old oven. I say an oven has a memory.","I baked last night. First time since I closed up. Burnt it. It was wonderful.","I'm teaching a class on Sundays now. Six students! They all shop here. I made sure of it."]},
 {id:'dev',n:'Dev',job:'night-class student',fav:'chips',look:{s:0xa46b45,h:0x1a1a1e,t:0x2f5f8a,l:0x2b3a55,st:'curly',top:'hoodie',k:1.04,bw:.95,nh:.066},at:1010,
  s:["Exam tomorrow. These chips are technically study supplies.","I failed it. By two marks. Don't tell my sister.","Retake is Friday. I've stopped eating chips at 2 a.m. Now it's midnight.","I PASSED. Eighty-one! I came straight here. You're the first person I told."]},
 {id:'marcel',n:'Marcel',job:'retired bus driver, route 29',fav:'soup',look:{s:0xa0704c,h:0x9b9793,t:0xc8322b,l:0x3a3f48,st:'short',top:'polo',be:true,g:1,k:.98,nw:.05},at:750,
  s:["Thirty years on the 29, and I still check my watch when it goes by. Soup, please.","A little girl waves at the 29 every morning. Maya honks twice for her, like I did. It's our whole thing.","She wasn't at the stop this week. Maya keeps honking anyway.","She's back! Broken arm, bright green cast. She let me sign it. Soup's on me today."]},
 {id:'june',n:'June',job:'nurse',fav:'milk',look:{s:0xf3cfb3,h:0x8a3a1e,t:0x4d8f93,l:0x4d8f93,st:'bob',wo:1,k:.97,nw:.042},at:620,
  s:["Fourteen-hour shift. If I fall asleep in the dairy aisle, just roll me out.","You remembered how I like my change. Nobody remembers things like that.","I got offered a day job. Regular hours. I don't know who I'd be with regular hours.","I took it. I've seen the sunset four days in a row. Did you know it does that daily?"]},
 {id:'okafor',n:'Mrs. Okafor',job:'grade 3 teacher',fav:'apple',look:{s:0x5a3522,h:0x1a1a1e,t:0xe0a63a,l:0x3a2a40,st:'braids',wo:1,k:.98,coat:true,bw:1.12,g:true},at:960,
  s:["Twenty-six children, one apple each. The mathematics is simple. The children are not.","We planted your apple seeds in paper cups. I haven't told them it takes eight years.","One sprouted. One! They named it Kevin.","Kevin's in the school garden now. The class wants you at the ribbon cutting. Wear something nice."]},
 {id:'theo',n:'Theo',job:'painter',fav:'cereal',look:{s:0xe6b48f,h:0x7a4a24,t:0xd9d4c8,l:0x6b5b48,st:'long',top:'shirt',k:1.06,bw:.95,be:true,nh:.07},at:860,
  s:["I'm between paintings. Which is a job, if you say it confidently.","I sketched your window last night. The light in it, I mean. Don't get a big head.","A gallery wants three pieces. I only have one good one. It's your window.","It sold! The window sold! Somebody has your shop hanging over their sofa."]}
];
const NEED=[1,2,4,6]; // hearts needed for each part of a story

const EVENTS={
  calm:{n:'A normal day',d:'Steady foot traffic.'},
  snow:{n:'Snowstorm',d:'Everyone wants bread, milk and soup. Trucks are slow.',hot:['bread','milk','soup'],mul:1.15,ship:2.2},
  payday:{n:'Payday Friday',d:'A big crowd with full wallets.',mul:1.55,tol:.12},
  inspect:{n:'Health inspector',d:'Keep the floor clean and leave no spoiled food out.'},
  breakdown:{n:'Old wiring',d:'A fridge may quit. Fix it fast or the food spoils.'},
  viral:{n:'Going viral',d:'One product is suddenly all over everyone\'s phone.',mul:1.2},
  sale:{n:'Supplier sale',d:'Order prices are down 25% today.',cost:.75}
};
const GOALS=[
  {t:'Sell 25 items',f:s=>s.st.sold,n:25,r:4000},{t:'Serve 20 customers',f:s=>s.st.served,n:20,r:3000},{t:'Unlock a local\'s first story',f:s=>Object.values(s.reg).filter(v=>v>=1).length,n:1,r:4000},
  {t:'Finish a day with 4 stars',f:s=>s.st.best4,n:1,r:6000},{t:'Buy a new shelf, fridge or stand',f:s=>Object.keys(s.fx).reduce((a,k)=>a+(k==='till'?0:s.fx[k]),0)-4,n:1,r:5000},{t:'Find 3 glowmites around town',f:s=>(s.gm||[]).length,n:3,r:5000},{t:'Say hi to Nadia and Eli in the park',v:5,f:s=>(s.reg.nadia?1:0)+(s.reg.eli?1:0),n:2,r:5000},{t:'Pin up all 5 flyers in one day',f:s=>s.st.fly||0,n:5,r:5000},{t:'Mop up 3 spills',v:4,f:s=>s.tr.clean||0,n:3,r:5000},{t:'Give perfect change 10 times',f:s=>s.st.change,n:10,r:5000},
  {t:'Reach store level 3',f:s=>s.lv,n:3,r:8000},{t:'Earn $500 in one day',f:s=>s.st.bestDay/100|0,n:500,r:10000},{t:'Pack 3 full phone orders',f:s=>s.tr.phone||0,n:3,r:8000},{t:'Move something in your shop',v:5,f:s=>s.tr.moved||0,n:1,r:5000},{t:'Keep your shop going to day 7',v:8,f:s=>s.day,n:7,r:6000},{t:'Get a new design for your open sign',v:11,f:s=>s.own.door.length>1?1:0,n:1,r:7500},{t:'Hire your first helper',f:s=>crewN(s),n:1,r:8000},{t:'Sell 20 weekly specials',f:s=>s.tr.spec||0,n:20,r:10000},{t:'Team up with Wordwillow Books',v:4,f:s=>s.deal.mag||0,n:1,r:10000},{t:'Open a second checkout',v:4,f:s=>s.fx.till,n:2,r:15000},
  {t:'Sell 300 items',f:s=>s.st.sold,n:300,r:12000},{t:'Open the back room',f:s=>s.up.back?1:0,n:1,r:12000},{t:'Open the washrooms',v:4,f:s=>s.up.wc?1:0,n:1,r:15000},{t:'Hear a local\'s whole story',f:s=>Object.values(s.reg).filter(v=>v>=6).length,n:1,r:15000},{t:'Make 12 gift baskets',v:6,f:s=>s.tr.made||0,n:12,r:15000},{t:'Put up an event decoration',v:7,f:s=>Object.values(s.dz).filter(q=>q.own.length).length?1:0,n:1,r:6000},{t:'Put something outside your shop',v:7,f:s=>Object.entries(s.pos).some(([k,p])=>/^(dec|plant)/.test(k)&&p[1]>5)?1:0,n:1,r:6000},{t:'Complete an event',v:7,f:s=>Object.values(s.sea).filter(q=>q.done).length,n:1,r:15000},{t:'Serve 60 customers in one day',v:6,f:s=>s.st.most||0,n:60,r:20000},{t:'Earn $1,000 in one day',f:s=>s.st.bestDay/100|0,n:1000,r:20000},{t:'Meet '+MASCOT+', your mascot, at level 8',v:4,f:s=>s.pip?1:0,n:1,r:15000},{t:'High-five '+MASCOT+' on 3 days',v:5,f:s=>s.tr.pip||0,n:3,r:12000},{t:'Sell 15 bouquets',v:5,f:s=>s.tr.s_flowers||0,n:15,r:15000},{t:'Stop 3 shoplifters',v:4,f:s=>(s.tr.thief||0)+(s.tr.guard||0),n:3,r:15000},{t:'Team up with the arcade',v:4,f:s=>s.deal.pad||0,n:1,r:20000},
  {t:'Knock through to the shop next door',f:s=>s.up.expand?1:0,n:1,r:30000},{t:'Stock 14 different products',f:s=>s.st.kinds,n:14,r:25000},{t:'Sell 12 strawberry cakes',v:5,f:s=>s.tr.s_cake||0,n:12,r:20000},{t:'Hire the whole crew of 4',v:4,f:s=>crewN(s),n:4,r:40000},{t:'Collect 3 event stamps',v:7,f:s=>Object.keys(s.book).length,n:3,r:40000},{t:'Sell 1,500 items',f:s=>s.st.sold,n:1500,r:50000},{t:'Reach store level 7',v:10,f:s=>s.lv,n:7,r:20000},{t:'Sell 800 items',v:10,f:s=>s.st.sold,n:800,r:25000},{t:'Give perfect change 50 times',v:9,f:s=>s.st.change,n:50,r:20000},{t:'Serve 500 customers',v:9,f:s=>s.st.served,n:500,r:30000},{t:'Keep your shop going to day 30',v:8,f:s=>s.day,n:30,r:40000},{t:'Finish all eight locals\' stories',f:s=>Object.values(s.reg).filter(v=>v>=6).length,n:8,r:100000},
  {t:'Reach store level 12',f:s=>s.lv,n:12,r:60000},{t:'Stock 20 different products',f:s=>s.st.kinds,n:20,r:60000},{t:'Sell 60 magazines and controllers',v:4,f:s=>s.tr.dls||0,n:60,r:60000},{t:'Pack 25 full phone orders',f:s=>s.tr.phone||0,n:25,r:60000},{t:'Buy the delivery bike',v:13,f:s=>s.up.bike||s.up.van?1:0,n:1,r:50000},{t:'Make 5 city deliveries',v:13,f:s=>s.tr.dlv||0,n:5,r:40000},{t:'Reach store level 15',v:12,f:s=>s.lv,n:15,r:80000},{t:'Open the home and gifts floor',v:12,f:s=>s.up.loft?1:0,n:1,r:100000},{t:'Serve 5 customers at your upstairs register',v:12,f:s=>s.tr.upserve||0,n:5,r:50000},{t:'Sell 25 home and gift items',v:12,f:s=>s.tr.gifts||0,n:25,r:60000},{t:'Store 10 boxes in the upstairs storage room',v:12,f:s=>s.tr.upstore||0,n:10,r:60000},{t:'Reach store level 20',v:12,f:s=>s.lv,n:20,r:120000},{t:'Open the staff room and office',v:12,f:s=>s.up.suite?1:0,n:1,r:120000},{t:'Try 3 decorations in your office',v:12,f:s=>s.tr.office||0,n:3,r:50000},{t:'Build the level 2 stock room',v:12,f:s=>s.up.back2?1:0,n:1,r:50000},{t:'Read The Story of GlowMite Games',v:12,f:s=>s.tr.story||0,n:1,r:30000},{t:'Squash 10 bugs in the arcade demo',v:12,f:s=>s.arc||0,n:10,r:30000},{t:'Team up with Corner Laundry',v:12,f:s=>s.deal&&s.deal.lsoap?1:0,n:1,r:80000},{t:'Sell 30 laundry things',v:12,f:s=>s.tr.ldy||0,n:30,r:80000},{t:'Make the upstairs storage bigger',v:12,f:s=>s.up.ustore2?1:0,n:1,r:80000},{t:'Build the level 3 stock room',v:12,f:s=>s.up.back3?1:0,n:1,r:90000},{t:'Buy a snack machine',v:12,f:s=>s.fx.snack||s.fx.snackup?1:0,n:1,r:50000},{t:'Sell 100 snacks from your machines',v:12,f:s=>s.tr.vend||0,n:100,r:60000},{t:'Hire a second stocker',v:12,f:s=>s.up.clerk2?1:0,n:1,r:60000},{t:'Hire your upstairs helper',v:12,f:s=>s.up.helper?1:0,n:1,r:80000},{t:'Try 3 decorations in the crew room',v:12,f:s=>s.tr.croom||0,n:3,r:50000},{t:'Let your crew take 4 breaks in the staff room',v:12,f:s=>s.tr.brk||0,n:4,r:60000},{t:'Make 25 city deliveries',v:13,f:s=>s.tr.dlv||0,n:25,r:80000},{t:'Reach store level 25',v:13,f:s=>s.lv,n:25,r:150000},{t:'Get your own van',v:13,f:s=>s.up.van?1:0,n:1,r:120000},{t:'Give your van a new look',v:13,f:s=>s.tr.vsty||0,n:1,r:40000},{t:'Send your van on 3 market runs',v:13,f:s=>s.tr.vrun||0,n:3,r:60000},{t:'Deliver 10 big orders',v:13,f:s=>s.tr.dlvb||0,n:10,r:100000},{t:'Have two drivers out at the same time',v:13,f:s=>s.tr.v2out||0,n:1,r:60000},{t:'Get the second van',v:13,f:s=>s.up.van2?1:0,n:1,r:120000},{t:'Make 100 city deliveries',v:13,f:s=>s.tr.dlv||0,n:100,r:200000},{t:'Sell 200 home and gift items',v:12,f:s=>s.tr.gifts||0,n:200,r:150000},{t:'Stock all 34 products at once',f:s=>s.st.kinds,n:34,r:120000},{t:'Sell 5,000 items',f:s=>s.st.sold,n:5000,r:150000}
];
const UPS=[
  {id:'scanner',n:'Turbo scanner',d:'Each scan grabs two items at once.',c:30000,lv:2},
  {id:'neon',n:'Neon sign',d:'Glows after dark and brings in 15% more people.',c:35000,lv:2},
  {id:'cashier',n:'Hire a cashier',d:'Runs a checkout for you, wherever you move it. $38 a day.',c:45000,lv:3,wage:3800},
  {id:'led',n:'Energy-saver kit',d:'LED lights and better fridge seals. Cuts the power bill in half.',c:16000,lv:2},
  {id:'boots',n:'Good sneakers',d:'You walk 25% faster.',c:20000,lv:3},
  {id:'clerk',n:'Hire a stock clerk',d:'Puts deliveries away and keeps shelves full. Carries two boxes at a time from level 8. $42 a day.',c:60000,lv:4,wage:4200},
  {id:'back',n:'Back room',d:'Dry racks, a veg corner, a walk-in cooler and a freezer room behind the shop. Cold food keeps until its date. Adds a little to rent and power.',c:70000,lv:4},
  {id:'clerk2',n:'Hire a second stocker',d:'Faster than your first one, and wheels four boxes at a time. $60 a day.',c:150000,lv:10,wage:6000,need:'clerk'},
  {id:'cleaner',n:'Hire a cleaner',d:'Mops up spills you do not get to and keeps the floors shining. $22 a day.',c:38000,lv:4,wage:2200},
  {id:'guard',n:'Hire a security guard',d:'Walks the shop, watches for shoplifters and chases them down. $15 a day.',c:42000,lv:5,wage:1500},
  {id:'wc',n:'Washrooms',d:'A men\'s and a women\'s washroom. Shoppers who stop by wait longer and leave happier. Adds a little to power.',c:55000,lv:5},
  {id:'plants',n:'Plants and pictures',d:'A cosier shop. Customers wait longer.',c:28000,lv:4},
  {id:'expand',n:'Knock through next door',d:'Doubles the shop with room for more shelves.',c:180000,lv:6},
  {id:'back2',n:'Level 2 stock room',d:'A deeper room with more racks for dry food, veg, fridge and freezer. Holds 135 boxes, up from 81. Adds a little to rent and power.',c:180000,lv:9,need:'back'},
  {id:'back3',n:'Level 3 stock room',d:'The biggest one, with even more racks in every area. Holds 189 boxes. Adds a little to rent and power.',c:400000,lv:16,need:'back2'},
  {id:'loft',n:'Elevator, home and gifts floor',d:'A new floor above the shop with mugs, plushies, lamps and more. Comes with a storage room, two gift shelves and a register you can work yourself. Adds to rent and power.',c:450000,lv:15,need:'expand'},
  {id:'ustore2',n:'Level 2 upstairs storage',d:'A deeper storage room on the home and gifts floor. Holds 81 boxes, up from 45. Adds a little to rent and power.',c:250000,lv:17,need:'loft'},
  {id:'ustore3',n:'Level 3 upstairs storage',d:'The biggest one. Holds 117 boxes of gifts and dry food. Adds a little to rent and power.',c:500000,lv:19,need:'ustore2'},
  {id:'suite',n:'Staff room and office',d:'Make coffee for a faster crew, pick a plan for the day at your desk, and decorate your office and the crew room. When it is quiet, your crew take breaks on the sofa.',c:600000,lv:20,need:'loft'},
  {id:'helper',n:'Hire an upstairs helper',d:'Runs a second checkout on the home and gifts floor. $45 a day.',c:180000,lv:20,wage:4500,need:'suite'},
  {id:'bike',n:'Delivery bike',d:'Basil, a student with a part-time job, rides small orders to homes nearby. The goods come from your stock and he brings back the money. $15 a day.',c:100000,lv:13,wage:1500},
  {id:'dbag',n:'Insulated delivery bags',d:'Food arrives cold or hot, just as it should. Delivery fees go up by a quarter.',c:60000,lv:14,need:'bike'},
  {id:'dmap',n:'City route map',d:'No more wrong turns. Every delivery and market run is 20% faster.',c:250000,lv:23},
  {id:'van',n:'Your own van',d:'Dash takes big orders across the city and can fetch your stock for 15% less. Pick the colour, design and lettering. $55 a day.',c:600000,lv:25,wage:5500},
  {id:'vrack',n:'Shelves for the van',d:'A van fits 12 boxes from the market, up from 8.',c:200000,lv:26,need:'van'},
  {id:'van2',n:'Second van',d:'Miles joins with his own van, and two more big orders come in every day. Worth it if you can keep up with the stock. $75 a day.',c:650000,lv:27,wage:7500,need:'van'}
];
const PAINT=[{n:'Fresh green',w:0x9cc5a5,t:0xf4efe2},{n:'Butter',w:0xf0d48a,t:0xf8f3e6},{n:'Blueberry',w:0x7d9cc4,t:0xf1f3f3},{n:'Tomato',w:0xd98472,t:0xf8efe4},{n:'Glowmite',w:0xa9d64a,t:0xf3f5ea,secret:1}];
