/* Fresh Out - the neighbourhood: shops next door, the road, the park, traffic, people out walking, and things to find */
'use strict';
const ROAD=[8.3,19.3], LANES=[[12.1,-1],[15.5,1]], CROSS=[-8.5,8.5], TB=[-29,31,41]; // lanes: [z, direction]. TB: how far the player can walk
const FOUNT=[0,32], STALL=[7.2,27.4], BOARD=[21,20.9], CAFE=[-9.6,5.55], BUSX=17;
const LAMPS=[[-25,8],[-15,8],[9.8,8],[20,8],[29,8],[-14.6,19.8],[-5,19.8],[5,19.8],[17,19.8],[28,19.8],[-5.5,28],[5.500,36.5],[-5.5,36.5],[5.500,28]];
const NOTICE=[[-12.2,7.5],[13.4,7.5],[-6.6,21.2],[6.6,38.5],[25,7.5]]; // flyer boards
const MITES=[[-19.6,.5,5.5],[15.2,2.62,7.5],[-9.2,1.05,38.7],[0,2.3,32],[11.9,.35,39.6],[-26.3,.4,20.7],[26.2,.4,6],[-12.8,.5,24],[7.200,2.75,27.4],[-3.2,.35,20.5]]; // glowmites: x,y,z
/* parking spaces, BAY long: the middle of each one on the shop side and on the park side. Every parked car, and both vans (home in van.js), stand in the middle of one */
const BAY=6.2, BAYS=[[-25.8,-19.6,-13.4,12.7,24.2,30.4],[-25.8,-19.6,-13.4,-3.1,3.1,13.4,19.6,25.8]];
const PARKED=[[-25.8,9.45,-1,0,1],[-19.6,9.45,-1,2,4],[-13.4,9.45,-1,1,7],[24.2,9.45,-1,3,0],[30.4,9.45,-1,0,0],[-25.8,18.1,1,1,0],[-13.4,18.1,1,0,3],[-3.1,18.1,1,2,6],[3.1,18.1,1,1,1],[13.4,18.1,1,4,4],[19.6,18.1,1,2,7],[25.8,18.1,1,0,2]]; // x, z, direction, type, colour
const CARC=[0xb3262a,0x2c4f7c,0xe6e3da,0x3a3f44,0x4f7f6a,0xd9a23a,0x8f98a0,0x6d2f4a], PDOOR=[-9.6,-15.6,13.6,21.6]; // doors shoppers come out of
const TREES=[[-27.5,7.85],[-21.4,7.85],[27.6,7.85],[-11.3,20.3],[11.5,20.3],[29.6,20.9],[-12.4,26],[-10.6,30.6],[-6.8,24.6],[-12.6,34.2],[-3.6,40.5],[3.400,41],[9.8,40.6],[12.6,36],[11.2,31.6],[12.9,27.500],[2.6,24.6],[-7.600,41.400]];
const BENCH=[[0,26.7,PI*0],[-4.9,32,PI/2],[4.9,32,-PI/2],[0,37.2,PI],[-13,7.75,PI],[-9.5,34.2,.5]];
const FBED=[[-3.4,27.6],[3.4,27.6],[-3.4,36.4],[3.4,36.4],[9.4,34.6]], RIDER=[-6.95,38.3], PICNIC=[9.3,37.5];
let peds=[],cars=[],birds=[],busT=14,ambT=2,townDirty=true;
const rect=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2];

function townCols(){ const o=[...(hasWC()?[]:[[-60,X0-.1,Z0-2,5.3]]),[10.15,60,Z0-2,5.3]];
  if(!S.up.expand)o.push([5.2,10.2,Z0-1,5.15]);
  TREES.forEach((t,i)=>{const w=t[1]>22&&i%3===1?1.3:.34;o.push(rect(t[0],t[1],w,w));});LAMPS.forEach(t=>o.push(rect(t[0],t[1],.2,.2)));PARKED.forEach(c=>{if(!(c[0]===-13.4&&c[1]<12&&S.up.van2))o.push(rect(c[0],c[1],CARS[c[3]].L-.1,1.8));});o.push(...dvColl());NOTICE.forEach(n=>o.push(rect(n[0],n[1],1.16,.2)));
  BENCH.forEach(b=>{const s=Math.abs(Math.sin(b[2]))>.7;o.push(rect(b[0],b[1],s?.6:1.7,s?1.7:.6));});
  o.push(rect(0,20.45,1.5,1.1),...[[2.7,5.55],[4.3,5.55]].filter(q=>!frontTaken(...q)).map(q=>rect(...q,.5,.4)),...outList().map(f=>fxRect(f)),rect(FOUNT[0],FOUNT[1],4.2,4.200),rect(STALL[0],STALL[1],2.7,1.3),rect(BOARD[0],BOARD[1],.5,.5),rect(BOARD[0]+4,BOARD[1],.5,.5),rect(BUSX,7.72,3.2,.2),rect(BUSX+1.68,7.3,.2,1.1),rect(BUSX-2.1,7.98,.15,.15),rect(-5.35,5.6,1,.4),rect(10.5,5.6,1,.4),rect(-9.2,38.7,1,3.4),rect(-12,38.8,.8,3),rect(RIDER[0],RIDER[1]+.1,.4,.7),rect(PICNIC[0],PICNIC[1],1.7,1.5));
  for(const [a,b] of [[-14.2,-10.1],[-6.9,6.9],[10.1,14.2]])o.push([a,b,22.1,22.7]); o.push([-14.8,-14.2,22,44],[14.2,14.8,22,44],[-60,-14.8,22.2,44],[14.8,60,22.2,44],[-14,14,41.6,45]); return o; }

function lamp(b,x,z,on){const I=0x24302c;b.add('twig',x,1.9,z,.13,3.2,.13,I,{g:.4});b.add('tub',x,.17,z,.3,-.34,.3,I);b.add('cyl',x,.03,z,.38,.06,.38,I);for(const [y,q]of[[.36,.19],[.42,.15],[1.15,.13],[3.0,.12]])b.add('cyl',x,y,z,q,.045,q,I,{g:.4});if(z>22){b.add('box',x,3.08,z,.5,.03,.03,I);for(const s of[-1,1])b.add('lsp',x+s*.25,3.08,z,.055,.055,.055,I);}b.add('tub',x,3.5,z,.32,.09,.32,I);for(let i=0;i<4;i++)b.add('box',x+Math.cos(i*PI/2)*.185,3.72,z+Math.sin(i*PI/2)*.185,.018,.4,.018,I,{b:0});b.add('cone',x,3.99,z,.36,.14,.36,I);b.add('lsp',x,4.08,z,.06,.08,.06,I);b.add('lsp',x,3.72,z,.36,.4,.36,0xffe2a6,{e:.2,mode:11});b.add('cyl',x,3.93,z,.26,.05,.26,0x24302c);}
function bench(b,x,z,r){const W=[0x9c6638,0xa87142,0x935f34],I=0x24302c;T.at(x,0,z,r);
  for(let i=0;i<5;i++)b.add('box',0,.455-(i===0?.012:0),-.19+i*.098,1.62,.032,.082,W[i%3],{b:.01,mode:5});for(let i=0;i<4;i++){T.push().tr(0,.58+i*.105,-.255-i*.016).rx(-.15);b.add('box',0,0,0,1.62,.082,.028,W[(i+1)%3],{b:.01,mode:5});T.pop();}
  for(const s of[-1,1]){const q=s*.7;for(const [a,c]of[[[q,0,.24],[q,.43,.17]],[[q,0,-.3],[q,.45,-.22]],[[q,.42,-.22],[q,.97,-.32]],[[q,.425,.2],[q,.425,-.24]],[[q,.43,.19],[q,.66,.2]],[[q,.66,.23],[q,.68,-.27]]])twig(b,a,c,.026,I,{g:.4});b.add('lsp',q,.665,.22,.07,.06,.09,I,{g:.4});for(const v of[.25,-.3])b.add('box',q,.012,v,.1,.024,.1,I);}twig(b,[-.7,.2,-.03],[.7,.2,-.03],.014,I,{g:.4});
  if(snowy()){b.add('box',0,.97,-.31,1.6,.05,.09,SNOW,{b:.02,g:0,mode:22});}T.at(0,0,0,0);}

/* everything that grows or stands along the edges of the park: tufts of grass, bushes, rocks and the iron fence at the back */
const pathNear=(x,z)=>{if(Math.hypot(x-FOUNT[0],z-FOUNT[1])<5.75)return true;for(const [a,c,r,l,w]of[[-6.3,26.300,.45,10,1.7],[6.3,26.3,-.45,10,1.7],[0,38.6,0,5,1.7],[-7.4,34.6,1.15,8,1.500],[7.2,30.4,-1.2,6,1.6]]){const dx=x-a,dz=z-c,s=Math.sin(r),q=Math.cos(r);if(Math.abs(dx*q-dz*-s)<w/2+.12&&Math.abs(dx*-s+dz*q)<l/2+.12)return true;}return x<-5.7&&x>-12.8&&z>35.9&&z<41.3||FBED.some(f=>Math.abs(x-f[0])<1.1&&Math.abs(z-f[1])<.8);};
function parkPlants(b,sn){ const h=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v);},au=SE().tc===AUT,G=[0x7ea84c,0x8cb558,0x709a44],n=sn?0:R.q>1?430:R.q?230:90;
  for(let i=0;i<n;i++){const x=-14+h(i+1)*28,z=22.9+h(i+500)*18.9;if(pathNear(x,z))continue;const q=.75+h(i+90)*.6;T.push().tr(x,0,z).ry(i*1.7);if(i%9===4&&!au)b.add('flor',0,0,0,.3,.2*q,.3,[0xfffaf0,0xffe27a,0xfffaf0,0xe9b7e6][(i/9|0)%4],{g:0,mode:21,e:.002});else b.add('gras',0,0,0,.34*q,(.12+h(i+7)*.12)*q,.34*q,G[i%3],{g:0,mode:21});T.pop();}
  /* long grass in the corners the mower can't reach: tree trunks, benches, lamps, the pool path */
  if(!sn&&R.q)for(const [x,z,r]of[...TREES.filter(t=>t[1]>22).map(t=>[...t,.92]),...LAMPS.filter(t=>t[1]>22).map(t=>[...t,.26])])for(let i=0;i<5;i++){const a=i*1.26+x;const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(r<.5&&Math.hypot(X,Z-32)<5.6)continue;T.push().tr(X,0,Z).ry(a);b.add('gras',0,0,0,.4,.26,.4,G[i%3],{g:0,mode:21});T.pop();}
  const C=[0x54803f,0x6a9549,0x47743c],bush=(x,z,d,i)=>{if(!sn||i%2)shrub(b,x,z,d,sn?0x4c7440:au&&i%3===0?0xb5522a:C[i%3],sn);else{for(let k=0;k<7;k++)twig(b,[x,0,z],[x+Math.cos(k*.9+i)*.4*d,d*(.7+h(i+k)*.35),z+Math.sin(k*.9+i)*.34*d],.022,k%2?0x8a4a3c:0x6b4a3a,{mode:23,g:0});b.add('lsp',x,0,z,d*1.2,.24,d,SNOW,{g:0,mode:22});}};
  for(let i=0;i<9;i++)for(const s of[-1,1])bush(s*(14.62+h(i+s)*.1),23.6+i*2.15,.95+h(i*3+s)*.4,i+(s>0?1:0));for(let i=0;i<15;i++)bush(-14.2+i*2.03,43.35+h(i)*.4,1.15+h(i+40)*.5,i);for(let i=0;i<9;i++)b.add('puff',-26+i*6.5,1.7,47+(i%2),4.6,3.2,3.6,sn?0x5b6b5a:dim(C[i%3],.82),{g:0,mode:21});
  /* rocks */
  for(const [x,z,q]of[[-13.4,30.2,1],[-12.9,30.7,.55],[13.5,33.2,.9],[13.1,33.8,.5],[6.2,41.3,.8],[5.600,41.500,.45]]){T.push().tr(x,.1*q,z).ry(x*2).rz(.15);b.add('lsp',0,0,0,1.0*q,.72*q,.78*q,0x8f9290,{mode:5,g:0});T.pop();if(sn)b.add('lsp',x,.36*q,z,.8*q,.22*q,.6*q,SNOW,{g:0,mode:22});}
  /* iron fence */
  const F=0x24302c;for(const y of[.18,.98])b.add('box',0,y,42.35,29.4,.045,.045,F,{b:0,g:.3});for(let i=0;i<=(R.q>1?98:49);i++){const x=-14.7+i*29.4/(R.q>1?98:49);b.add('box',x,.6,42.35,.026,1.12,.026,F,{b:0});if(R.q>1)b.add('cone',x,1.21,42.35,.06,.12,.06,F,{g:.3});}for(let i=0;i<=8;i++){const x=-14.7+i*3.675;b.add('box',x,.66,42.35,.12,1.32,.12,F,{b:.01});b.add('lsp',x,1.38,42.35,.14,.14,.14,F,{g:.4});}
  T.at(0,0,0,0); }
function buildTown(){ const b=R.b.town.clear(),gb=R.b.tglass.clear(),A=Atlas.r,sn=snowy(); townDirty=false; T.at(0,0,0,0);
  const white=0xeef3f6,walk=sn?0xe6ecef:0xc9c3b8,g=(x,y,z,w,h,d,c,m)=>b.add('box',x,y,z,w,h,d,c,{mode:m,b:0,g:.08});
  /* ground */
  g(0,-.05,6.7,150,.1,3.2,walk,6);g(0,-.17,13.8,150,.1,11.4,sn?0x8b9298:0x47494d,5);g(0,-.05,20.8,150,.1,3,walk,6);for(const z of ROAD)b.add('box',0,-.055,z,150,.13,.16,0xb0aaa0,{b:.01});
  g(0,-.05,33.2,29,.1,22,sn?white:0x7ea652,sn?22:26);g(0,-.055,53,150,.1,18,sn?white:0x7ea652,sn?22:26);g(-46,-.06,33,62,.1,22,walk,6);g(46,-.06,33,62,.1,22,walk,6);
  for(let x=-60;x<60;x+=3)if(CROSS.every(c=>Math.abs(x-c)>2.4))g(x,-.118,13.8,1.5,.006,.13,0xf1cf56);
  for(const c of CROSS)for(let z=8.9;z<19;z+=.95)g(c,-.117,z,2.8,.006,.5,0xf4f1e6);
  BAYS.forEach((l,k)=>{const z=k?18.05:9.55,o=k?16.98:10.62;for(const x of l){g(x,-.118,o,BAY,.006,.09,0xe9e6dc);for(const q of[-1,1])if(q<0||!l.includes(+(x+BAY).toFixed(1)))g(x+q*BAY/2,-.1178,z,.09,.006,2.2,0xe9e6dc);}});
  g(0,-.117,10.5,11,.006,.1,0xf1cf56);for(let x=-5;x<6;x+=2)g(x,-.117,9.5,.1,.006,1.9,0xf1cf56);b.add('box',0,-.115,9.5,3.6,.006,1,0x47494d,{t:A.loading,f:3,b:0});
  for(const [x,z]of[[-11,12.2],[4,15.6],[22,12]])b.add('cyl',x,-.118,z,.7,.01,.7,0x35373a,{g:.4}); for(const x of[-28,-12,4,15,27])b.add('box',x,-.11,8.5,.7,.02,.28,0x222426);
  if(sn)for(const z of[8.75,18.9])for(let x=-34;x<36;x+=2.3)if(!(S.up.bike&&z<9&&Math.abs(x+Math.sin(x)*.4-6.35)<2))drift(b,x+Math.sin(x)*.4,z);
  /* neighbours on our side */
  shopFront(b,gb,-12.4,-5.12,4.6,0xc98d74,0x6d3a52,'cafe',-6.4,(q,z)=>fitCafe(b,gb,q,z),0xff8fab);
  shopFront(b,gb,-21.2,-12.6,5.6,0x8a9aa3,0x2b5a78,'laundry',-15.6,(q,z)=>fitLaundry(b,q,z));
  shopFront(b,gb,10.2,17.4,4.9,0x7d8d86,0x244d3c,'books',13.6,(q,z)=>fitBooks(b,q,z),0x3c7a57);
  shopFront(b,gb,17.6,26.4,6.2,0x3b3150,0x241c38,'arcade',21.6,(q,z)=>fitArcade(b,q,z),0,1);
  /* rows further down the road, all one box each */
  const rows=[[-26.5,10,7.4,0xa65f45],[-37,10.6,9.8,0xcdb28a],[-48,11,7.8,0x6f8290],[-60,12,11,0xb7674c],[31.5,9.8,8.4,0xc2a27a],[42,11,10.6,0x8d5d4c],[53,10.6,7.6,0x7a8a92],[64,11,10,0xb39b7a]];rows.forEach(([x,w,h,c],i)=>block(b,gb,x,w,h,11,5.1,1,c,i+(i>3?3:0),i%4<2));
  const far=[[-20.5,11.2,10,0x9a5b47],[-31.6,11,8,0xc9b48f],[-43,11.6,12.6,0x6b7d89],[-55,12,9,0xa8705a],[20.8,11.6,9.2,0x7c8f86],[32,10.8,12,0xb9654a],[43,11,8.4,0xcbb792],[54.500,12,11,0x71828d]];far.forEach(([x,w,h,c],i)=>block(b,gb,x,w,h,12.6,22.3,-1,c,i+2,i%4<2,!i&&S.lv>=4));
  [[-27,16,0x8798a4],[-17,24,0x9aa7ae],[-8,17,0xa38f82],[1,28,0x8393a0],[10,19,0xaeb3b0],[19,25,0x8b8f9c],[29,17,0x9d8a7d]].forEach(([x,h,c],i)=>{b.add('box',x,h/2,54+(i%2)*6,8.6,h,8,c,{mode:10,b:0,t:[4,(h-4.3)/Math.round((h-4.3)/2.5),0,0]});b.add('box',x,h+.1,54+(i%2)*6,8.9,.3,8.3,0xd2c8b6,{b:.03});b.add('box',x+(i%3-1)*1.6,h+1,54+(i%2)*6,2.6,1.6,3,dim(c,.8),{mode:5,b:.02});if(i%2)twig(b,[x-2,h,54+(i%2)*6],[x-2,h+4,54+(i%2)*6],.06,0x4a5054,{g:0});});
  /* billboards */
  const bill=(...a)=>billboard(b,...a);
  for(const x of[-10.6,-7]){b.add('box',x,5.2,3.6,.12,1.3,.12,0x2a3134);}bill(-8.8,7.0,3.8,6,3,0,'glowbb',0xc6ff3d);
  for(const x of[20,24.2])b.add('box',x,7,2.8,.12,1.6,.12,0x2a3134);bill(22,8.9,3,5.6,2.8,0,'bugbb',0xff9a2e);
  for(const x of[11.6,15.8])b.add('box',x,6.6,2.8,.12,1.6,.12,0x2a3134);bill(13.7,8.4,3,5.2,2.6,0,'bbWord',0x9ad86a);
  bill(17.6,4.9,22.1,4.2,2.1,PI,'bbMochi');
  for(const x of[0,4])b.add('cyl',BOARD[0]+x,1.6,BOARD[1],.18,3.2,.18,0x2a3134);bill(BOARD[0]+2,4.5,BOARD[1],5.4,2.7,PI,S.ad>=S.day?'bbFresh':'bbFree');b.add('box',BOARD[0],1.25,BOARD[1]-.14,.5,.62,.05,0xfff6e3,{b:.01});b.add('box',BOARD[0],1.3,BOARD[1]-.17,.36,.14,.01,0xd6382c);
  /* street furniture */
  LAMPS.forEach(l=>lamp(b,l[0],l[1]));TREES.forEach((t,i)=>{if(t[1]>22&&i%3===1)fir(b,t[0],t[1],.95+(i%4)*.1,sn);else tree(b,t[0],t[1],t[1]>22?1.02+(i%3)*.1:.78,sn);});BENCH.forEach(q=>bench(b,...q));
  PARKED.forEach(([x,z,d,ty,cl])=>{if(x===-13.4&&z<12&&S.up.van2)return;T.at(x,-.12,z,d>0?0:PI);drawCar(b,CARC[cl],ty,0,false,Math.abs(x)<(R.q>0?31:21),gb,false);if(sn){const C=CARS[ty];b.add('box',(C.gl[1]+C.gl[2])/2,C.r+.06,0,C.gl[2]-C.gl[1],.09,1.2,white,{b:.04});}});T.at(0,0,0,0);
  for(const x of[-22.6,12.3,28])hydrant(b,x,7.9);
  for(const [x,z]of[[-11.4,7.9],[10.8,7.9],[-1.8,20.2]])mailbox(b,x,z,z>15?0:PI);
  for(const [x,z]of[[-16.6,7.8],[19,7.9],[-7,23.500],[6.6,31.200],[-5.4,20.3]])streetBin(b,x,z);
  for(const [x,z]of[[-24.8,5.6],[-5.35,5.7],[10.500,5.700],[17.500,5.7]]){b.add('box',x,.24,z,1,.48,.42,0x8a5f36,{mode:2});if(sn)b.add('lsp',x,.5,z,.98,.24,.4,SNOW,{g:0,mode:22});else{b.add('box',x,.485,z,.92,.02,.34,0x4b3527,{mode:13,b:0,g:0});for(let i=0;i<6;i++){T.push().tr(x-.38+i*.152,.47,z+(i%2?.05:-.05)).ry(i*1.7+x);b.add('flor',0,0,0,.34,.32+(i%3)*.04,.34,[0xe5566f,0xffcf4a,0xfff3e0,0xb86bd0][(i+Math.round(x))&3],{g:0,mode:i%2?21:25,e:.002});T.pop();}}}
  // bus stop
  busStop(b,gb);
  // flyer boards
  NOTICE.forEach(([x,z],i)=>noticeBoard(b,x,z,i,S.fly&&S.fly.d===S.day&&S.fly.l.includes(i)));
  /* the park */
  const pth=sn?0xd9dfe2:0xcdbb98;b.add('cyl',FOUNT[0],-.02,FOUNT[1],11,.06,11,sn?0xd2d8dc:0xc4b8a6,{mode:28,g:0});b.add('rim',FOUNT[0],-.01,FOUNT[1],11.2,.09,11.2,0x9f988c,{mode:5,g:0});for(const [x,z,r,l,w]of[[-6.3,26.300,.45,10,1.7],[6.3,26.3,-.45,10,1.7],[0,38.6,0,5,1.7],[-7.4,34.6,1.15,8,1.500],[7.2,30.4,-1.2,6,1.6]]){T.at(x,-.004,z,-r);b.add('box',0,0,0,w,.02,l,pth,{mode:27,b:0,g:0});}T.at(0,0,0,0);
  parkPlants(b,sn);
  for(const [x0,x1]of[[-14.2,-10.1],[-6.9,6.9],[10.1,14.2]])hedge(b,x0,x1,22.4,sn);
  for(const c of CROSS)for(const s of[-1,1]){b.add('box',c+s*1.75,.75,22.4,.5,1.5,.5,0xa3553c,{mode:3,b:0});b.add('box',c+s*1.75,1.54,22.4,.62,.1,.62,0xe4dccd);b.add('lsp',c+s*1.75,1.74,22.4,.32,.32,.32,0xe4dccd);}
  for(const c of CROSS){for(const s of[-1,1])b.add('box',c+s*1.75,2.4,22.4,.07,1.4,.07,0x24302c);b.add('box',c,3.2,22.4,3.7,.52,.08,0x1f4a34,{t:A.park,f:1,b:.02});}
  for(const c of CROSS)for(const s of[-1,1]){b.add('cyl',c+s*1.75,1.63,22.4,.2,.1,.2,0xe4dccd);b.add('box',c+s*1.75,.12,22.4,.6,.24,.6,0xcfc6b6,{mode:5,b:.02});b.add('cone',c+s*1.75,3.2,22.4,.12,.22,.12,0x24302c);twig(b,[c+s*1.72,2.55,22.4],[c+s*1.25,2.92,22.4],.022,0x24302c,{g:.4});}
  { /* the fountain: a moulded pool wall, a turned post and a wide bowl that spills over */
   const [x,z]=FOUNT,st=0xd3ccbf,o={mode:5,g:.15};b.add('cyl',x,.03,z,4.55,.08,4.55,0xb7afa1,o);b.add('basin',x,.27,z,4.2,.48,4.2,st,o);b.add('cyl',x,.33,z,3.62,.04,3.62,0x3f8ea8,{g:.95,mode:29});b.add('post',x,.8,z,1.0,1.1,1.0,st,o);b.add('bowl',x,1.36,z,1.95,.4,1.95,st,o);b.add('cyl',x,1.48,z,1.7,.03,1.7,0x4f9fb8,{g:.95,mode:29});b.add('post',x,1.68,z,.36,.46,.36,st,o);b.add('lsp',x,1.94,z,.2,.16,.2,st,o);
   if(!sn)for(let i=0;i<9;i++)b.add('cyl',x+Math.cos(i*2.4)*(1.05+(i%3)*.22),.352,z+Math.sin(i*2.4)*(1.05+(i%3)*.22),.05,.004,.05,[0xd9a23a,0xc9ced2][i%2],{g:.9});else {b.add('tyre',x,.51,z,4.14,.13,4.14,SNOW,{g:0,mode:22});b.add('tyre',x,1.55,z,1.97,.07,1.97,SNOW,{g:0,mode:22});}}
  // flower beds: a stone edge, dark soil, tall flowers in the middle and short ones round the side
  FBED.forEach(([x,z],k)=>{b.add('cyl',x,.03,z,1.95,.13,1.36,0x4b3527,{mode:13,g:0});for(let i=0;i<18;i++){const a=i*PI/9;T.push().tr(x+Math.cos(a)*.99,.045,z+Math.sin(a)*.69).ry(-a*1.02+i*.3);b.add('box',0,0,0,.24+(i%3)*.04,.17+(i%2)*.03,.2,[0xb3aa9b,0xa39a8c,0xc0b7a7][i%3],{b:.05,mode:5});T.pop();}
    if(sn){for(let i=0;i<5;i++)b.add('lsp',x+Math.cos(i*2.4)*.42,.07,z+Math.sin(i*2.4)*.26,.95,.22+(i%2)*.07,.7,SNOW,{g:0,mode:22});for(let i=0;i<4;i++)twig(b,[x+Math.cos(i*2)*.3,.1,z+Math.sin(i*2)*.2],[x+Math.cos(i*2)*.42,.5+(i%2)*.12,z+Math.sin(i*2)*.3],.012,0x7a4a38,{mode:23,g:0});return;}
    const au=SE().tc===AUT,P=au?[0xd9762b,0xe8b02e,0xa8324a]:[[0xe5566f,0xffcf4a,0xfff3e0],[0xb86bd0,0xf58aa8,0xfff3e0],[0xffb43a,0xd6382c,0xffe48a]][k%3],n=R.q>1?17:R.q?12:8;for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.4)/n),h=lerp(.62,.36,q)*(.92+(i%3)*.08);T.push().tr(x+Math.cos(a)*q*.8,.08,z+Math.sin(a)*q*.52).ry(a);b.add('flor',0,0,0,.52,h,.52,P[q<.5?0:1+i%2],{g:0,mode:(q<.5)===(k%2===0)?25:21,e:.002});T.pop();}});
  // playground: soft bark in a timber frame, a slide tower with a ladder, swings and a spring horse
  {const x=-9.2,z=38.7,Rd=0xd6382c,Bl=0x2b6fb5,Ye=0xf0b51e,St={g:.6};b.add('box',x,.0,z-.1,6.6,.06,5,sn?0xe6ebee:0xb98a5c,{b:0,mode:sn?22:13,g:0});for(const [a,c,w,d]of[[0,2.45,6.8,.16],[0,-2.65,6.8,.16],[3.36,-.1,.16,5.1],[-3.36,-.1,.16,5.1]])b.add('box',x+a,.07,z+c,w,.18,d,0x8a6238,{b:.03,mode:5});
   b.add('box',x,1.5,z-1.2,.95,.07,.95,0xa87142,{mode:5});for(const s of[-1,1])for(const q of[-1,1])b.add('cyl',x+s*.44,1.25,z-1.2+q*.44,.08,2.5,.08,Rd,St);for(const s of[-1,1]){b.add('box',x+s*.44,1.86,z-1.2,.04,.56,.8,s>0?Ye:Bl,{b:.015,g:.4});b.add('cyl',x+s*.462,1.9,z-1.2,.01,.01,.01,Bl);}T.push().tr(x,2.02,z-1.66).rz(PI/2);b.add('cyl',0,0,0,.05,.86,.05,Ye,St);T.pop();
   b.add('pri',x,2.78,z-1.2,1.35,.62,1.35,Ye,{g:.3});b.add('box',x,2.47,z-1.2,1.36,.05,1.36,0xd98a1e);for(const s of[-1,1])twig(b,[x+s*.24,.04,z-2.1],[x+s*.24,1.98,z-1.66],.028,Bl,St);for(let i=0;i<6;i++)b.add('box',x,.26+i*.24,z-2.05+i*.054,.46,.035,.045,Bl,St);
   T.at(x,.8,z+.35,0).rx(.72);b.add('box',0,0,0,.6,.04,2.5,0xd8dde0,{g:.95});for(const s of[-1,1]){b.add('box',s*.31,.09,0,.05,.22,2.5,Ye,{g:.5,b:.02});}T.at(0,0,0,0);b.add('box',x,.13,z+1.42,.6,.04,.5,0xd8dde0,{g:.95});for(const s of[-1,1])b.add('box',x+s*.31,.2,z+1.42,.05,.16,.5,Ye,{g:.5,b:.02});
   const w=-12;for(const s of[-1,1]){for(const q of[-1,1])twig(b,[w+q*.52,.02,z+s*1.4],[w,2.24,z+s*1.4],.042,Bl,St);b.add('lsp',w,2.24,z+s*1.4,.13,.13,.13,Ye,St);T.push().tr(w,1.0,z+s*1.4).rz(PI/2);b.add('cyl',0,0,0,.045,.6,.045,Bl,St);T.pop();}T.push().tr(w,2.24,z).rx(PI/2);b.add('cyl',0,0,0,.09,2.8,.09,Bl,St);T.pop();
   for(const s of[-.6,.6]){b.add('box',w,.5,z+s,.22,.045,.5,s>0?Rd:0x24282a,{b:.02,g:.3});for(const q of[-.22,.22]){for(let i=0;i<(R.q>1?14:7);i++){const st=R.q>1?14:7;b.add('box',w,.55+(i+.5)*1.66/st,z+s+q,i%2?.03:.012,1.7/st,i%2?.012:.03,0xaab2b5,{b:0,g:.8});}b.add('cyl',w,2.2,z+s+q,.05,.06,.05,0x8a9296,{g:.7});}if(!sn)b.add('cyl',w,.035,z+s,.62,.01,.8,0x94683f,{mode:13,g:0});}
   {const hx=RIDER[0],hz=RIDER[1];b.add('cyl',hx,.05,hz,.4,.05,.4,0x3a3f42,{g:.4});for(let i=0;i<5;i++)b.add('rim',hx,.1+i*.06,hz,.2,.03,.2,0x3a3f42,{g:.6});b.add('cap',hx,.52,hz,.2,.26,.62,Bl,{g:.5});b.add('box',hx,.65,hz-.05,.24,.06,.24,0x24282a,{b:.025});T.push().tr(hx,.74,hz+.3).rx(-.45);b.add('cap',0,0,0,.16,.42,.2,Bl,{g:.5});T.pop();b.add('cap',hx,.93,hz+.44,.15,.16,.32,Bl,{g:.5});b.add('box',hx,.8,hz+.2,.5,.045,.045,Rd,{b:.02,g:.5});for(const s of[-1,1]){b.add('lsp',hx+s*.075,.97,hz+.44,.035,.05,.05,0xffffff,{g:.8});b.add('box',hx+s*.05,1.05,hz+.33,.035,.1,.04,Bl);b.add('box',hx+s*.17,.38,hz+.05,.13,.03,.09,Rd,{b:.01});}b.add('box',hx,.98,hz+.27,.04,.24,.12,Ye,{b:.02});} }
  { /* picnic table */
   const [x,z]=PICNIC,W=[0xa87142,0x9c6638,0xb07a4a];for(let i=0;i<6;i++)b.add('box',x,.74,z-.35+i*.14,1.8,.045,.125,W[i%3],{b:.01,mode:5});for(const s of[-1,1]){for(let i=0;i<2;i++)b.add('box',x,.44,z+s*(.68+i*.14),1.8,.04,.125,W[(i+1)%3],{b:.01,mode:5});b.add('box',x+s*.6,.4,z,.07,.08,1.66,0x8a5f36,{mode:5});for(const q of[-1,1])twig(b,[x+s*.6,0,z+q*.7],[x+s*.6,.73,z+q*.22],.055,0x8a5f36,{g:0});b.add('box',x+s*.6,.7,z,.07,.06,.8,0x8a5f36,{mode:5});}
   if(sn){b.add('box',x,.8,z,1.76,.09,.78,SNOW,{b:.04,g:0,mode:22});for(const s of[-1,1])b.add('box',x,.49,z+s*.75,1.76,.07,.24,SNOW,{b:.03,g:0,mode:22});}else{b.add('tub',x-.45,.83,z,.34,.16,.26,0xc79a62,{mode:5});for(let i=0;i<4;i++)b.add('lsp',x-.55+i*.065,.92,z+(i%2)*.08-.04,.09,.09,.09,[0xc8202a,0xe8892b,0x7fae42,0xc8202a][i],{g:.6});b.add('cyl',x+.35,.83,z+.1,.08,.13,.08,0xf6efe2,{g:.5});b.add('cyl',x+.52,.83,z-.12,.08,.13,.08,0x9ccbd6,{g:.5});} }
  {const [x,z]=STALL;T.at(x,0,z,PI);for(const s of[-1,1])for(const q of[-1,1])b.add('box',s*1.25,1.15,q*.55,.07,2.3,.07,0x8a5f36);for(const s of[-1,1]){T.push().tr(0,2.42,s*.36).rx(s*.5);b.add('box',0,0,0,2.9,.04,.86,0x3c9a63,{mode:7,b:0});T.pop();}b.add('box',0,.45,.2,2.500,.9,.7,0xa87444,{mode:2});b.add('box',0,1.95,.62,2.300,.4,.04,0xfff6e3,{t:A.farm,f:2,b:.01});
   for(let c=0;c<2;c++){const cx=c?1.02:-1.02;for(let i=0;i<3;i++)b.add('box',cx,.09+i*.13,.86,.5,.09,.4,0xc79a62,{b:.01,mode:5});for(let i=0;i<9;i++)b.add('lsp',cx-.16+(i%3)*.16,.46+(i>5?.05:0),.74+((i/3)|0)*.12,.15,.15,.15,c?0x7fae42:0xe07a22,{g:.4});}b.add('box',0,.42,.575,.7,.5,.03,0x2b3431,{b:.01});b.add('box',0,.42,.565,.78,.58,.03,0x8a5f36,{b:.01});for(let i=0;i<3;i++)b.add('box',-.04,.54-i*.12,.594,[.44,.34,.4][i],.03,.004,0xf4efe2,{b:0});for(let c=0;c<3;c++){b.add('box',-.8+c*.8,.95,.22,.72,.12,.6,0xc79a62,{b:.02});for(let i=0;i<12;i++)b.add('lsp',-1.04+c*.8+(i%4)*.16,1.06+(i>7?.09:0),.06+(i%3)*.16,.15,.14,.15,[0xc8202a,0xe8892b,0x5c9446][c],{g:.6});}T.at(0,0,0,0);T.at(x,0,z+.42,PI);drawPerson(b,{s:0xc98f66,h:0x4b2e1c,t:0xb8433a,l:0x2b3a55,st:'cap',hat:0xd9b36a,apron:0x3c7a57,k:1.02},{});T.at(0,0,0,0);}
  // people on benches
  [[0,26.7,0,0],[4.9,32.4,-PI/2,1],[-13.3,7.75,PI,2]].forEach(([x,z,r,i])=>{T.at(x,0,z,r);drawPerson(b,[{s:0xe6b48f,h:0x9b9b9b,t:0x4d8f93,l:0x33363d,st:'short',k:.98,g:true},{s:0x7a4a2e,h:0x1a1a1e,t:0xe0a63a,l:0x2b3a55,st:'curly',k:1},{s:0xf3cfb3,h:0x8a3a1e,t:0x6b4b86,l:0x55606b,st:'bob',k:.96}][i],{sit:1});});T.at(0,0,0,0);
  seasonTown(b); moeTown(b,gb); T.at(0,0,0,0);
  b.upload();gb.upload(); }

/* ---------- moving things ---------- */
const ROUTES=[()=>[[-44,7.1],[46,7.1]],()=>[[46,6.5],[-44,6.5]],()=>[[-44,20.9],[46,20.9]],()=>[[46,21.4],[-44,21.4]],
  ()=>{const c=pickR(CROSS);return[[-40,7],[c,7],[c,21],[c*.6,25.500],[c<0?-3.6:3.6,29.400],[c<0?-4:4,34.6],[0,36.4],[c<0?4:-4,34.6],[c<0?3.6:-3.6,29.4],[-c*.6,25.5],[-c,21],[-c,7],[40,7]];},
  ()=>{const a=rnd(0,6),o=[];for(let i=0;i<30;i++){const q=a+i*.45;o.push([FOUNT[0]+Math.cos(q)*3.5,FOUNT[1]+Math.sin(q)*3.5]);}return o;}];
function newPed(any){ const mo=playing&&rival()&&Math.random()<(100-rival().share)/170,i=mo?2:Math.random()<.25?5:rint(0,4),pts=mo?[[Math.random()<.5?-44:12,20.9],[MOE[0]+rnd(-.4,.4),20.9],[MOE[0],21.95]]:ROUTES[i](),c={look:randLook(),v:rnd(1.1,1.55),pts,i:1,x:pts[0][0],z:pts[0][1],yaw:0,ph:rnd(0,6),sp:1,dog:Math.random()<.22?pickR([0xc98a45,0xf3efe6,0x3a2c22]):0};if(snowy()){c.look.tuque=pickR(TOPS);c.look.coat=true;}if(SE().hat&&Math.random()<.4){c.look.sh=SE().hat;c.look.tuque=0;c.look.st=c.look.st==='cap'?'short':c.look.st;}if(any&&i<4){c.x=rnd(-34,36);}return c; }
function newCar(lane,x,bus){const ty=bus?9:pickR([0,0,1,2,2,3,4]);return {lane,x:x===undefined?-LANES[lane][1]*62:x,v:7,top:bus?6.5:rnd(6.5,9),ty,c:pickR(CARC),ph:0,len:bus?9.4:CARS[ty].L,bus,stop:bus?3.500:0};}
function resetTown(){peds=[];cars=[];const n=playing?[4,7,9][R.q]:3;for(let i=0;i<n;i++)peds.push(newPed(true));if(playing)for(const l of[0,1])for(let i=0;i<3;i++)cars.push(newCar(l,-36+i*26+rnd(0,8)));birds=[...Array(11)].map(()=>({x:FOUNT[0]+rnd(-3.4,3.4),z:26.4+rnd(-1,2.6),y:0,yaw:rnd(0,6),t:rnd(0,3),f:0}));townDirty=true;}
function stepTown(dt){
  for(const c of peds){ const [tx,tz]=c.pts[c.i],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),pd=Math.hypot(c.x-P.x,c.z-P.z); let go=1; if(c.say){c.sayT-=dt;if(c.sayT<=0)c.say=null;}
    if(pd<1.6&&!P.reg&&playing&&(P.x-c.x)*dx+(P.z-c.z)*dz>0){go=pd<.8?0:.4;if(!c.hi){c.hi=1;say(c,pickR(['Hi there!','Oh, you run the shop!','Lovely day.','Excuse me!','Your apples are the best.','Hey, neighbour!']),2.4);}c.wt=(c.wt||0)+dt;if(c.wt>1.5)go=1;}else c.wt=0;
    if(Math.abs(tz-c.z)>4&&c.z<10.6&&c.z>6&&cars.some(k=>Math.abs(k.x-c.x)<9&&k.v>2))go=0; // look before crossing
    if(d<.12+c.v*dt){if(++c.i>=c.pts.length){Object.assign(c,newPed(false));continue;}} else {const k=c.v*dt*go;c.x+=dx/d*k;c.z+=dz/d*k;c.yaw=angTo(c.yaw,Math.atan2(dx,dz),dt*5);} c.sp=lerp(c.sp,go,Math.min(1,dt*8));c.ph+=dt*c.v*5.2*go; }
  if(!playing)return; moeStep(dt);
  busT-=dt;if(busT<0){busT=rnd(45,70);if(!cars.some(c=>c.lane===0&&c.x>46)&&!dvRoad().some(v=>v.x>46))cars.push(newCar(0,62,true));}
  for(const c of cars){ const [z,dir]=LANES[c.lane]; let gap=99; const f=q=>{const g=(q-c.x)*dir;if(g>0)gap=Math.min(gap,g);};
    for(const o of cars)if(o!==c&&o.lane===c.lane){const g=(o.x-c.x)*dir;if(g>0)gap=Math.min(gap,g-(o.len+c.len)/2+.7);}
    if(Math.abs(P.z-z)<1.9&&(P.x-c.x)*dir>-c.len/2){f(P.x-dir*(c.len/2));if(Math.abs(P.x-c.x)<c.len/2+1.4)gap=0;if(gap<4&&c.v<1){c.hk=(c.hk||0)+dt;if(c.hk>2.5){c.hk=-5;Snd.honk();}}}
    for(const p of peds)if(p.z>10&&p.z<17.6&&Math.abs(p.z-z)<2.4)f(p.x-dir*(c.len/2+.5)); if(truck&&c.lane===0&&truck.z>10.7)f(truck.x-dir*4.5); if(c.lane===0)for(const v of dvRoad())if(v.k!=='bike'&&v.z>10.2)f(v.x-dir*4.6);
    if(c.bus)c.op=clamp((c.op||0)+(c.stop>.75&&c.stop<3.3?1:-1)*dt*1.7,0,1);
    if(c.bus&&c.stop>0){const g=(BUSX+1-c.x)*dir;if(g>-1){gap=Math.min(gap,Math.max(0,g)+2);if(g<.5&&c.v<.6){c.stop-=dt;if(!c.off&&c.stop<2.4){c.off=1;busRiders();}}}}
    const want=Math.min(c.top,Math.max(0,(gap-2)*1.5));c.v+=clamp(want-c.v,-14*dt,3.500*dt);if(c.v<0)c.v=0;const m=c.v*dt*dir;c.x+=m;c.ph+=c.v*dt/.31;
    if(!c.wh&&Math.abs(c.x-P.x)<5&&c.v>4){c.wh=1;Snd.whoosh(Math.hypot(c.x-P.x,z-P.z));} if(Math.abs(c.x)>66){if(c.bus){c.dead=1;continue;}const o=newCar(c.lane);if(cars.some(k=>k!==c&&k.lane===c.lane&&Math.abs(k.x-o.x)<9)||(c.lane===0&&dvRoad().some(v=>v.k!=='bike'&&v.x>52)))c.x=o.x-dir*0+(-dir)*rnd(8,16),c.v=5;else Object.assign(c,o,{wh:0});} }
  cars=cars.filter(c=>!c.dead);
  for(const b of birds){b.t-=dt;const d=Math.hypot(b.x-P.x,b.z-P.z);if(!b.f&&d<2.3){b.f=1;b.yaw=Math.atan2(b.x-P.x,b.z-P.z)+rnd(-.6,.6);if(Math.random()<.4)Snd.flap();}if(b.f){b.f+=dt;b.x+=Math.sin(b.yaw)*4*dt;b.z+=Math.cos(b.yaw)*4*dt;b.y+=2.6*dt;if(b.f>7)Object.assign(b,{x:FOUNT[0]+rnd(-3.4,3.4),z:26.4+rnd(-1,2.6),y:0,f:0});}else if(b.t<0){b.t=rnd(.5,3);b.yaw+=rnd(-1,1);b.hop=.25;}if(b.hop>0){b.hop-=dt;b.x+=Math.sin(b.yaw)*.5*dt;b.z+=Math.cos(b.yaw)*.5*dt;}}
  busSoon();
  ambT-=dt;if(ambT<0){ambT=rnd(2.500,6);if(P.z>5.3&&S.t<1140&&S.ev!=='snow')Snd.bird(P.z>20?1:.4);}
  // glowmites: walk up to one to catch it
  const L=S.gm||(S.gm=[]);if(!P.reg)MITES.forEach((m,i)=>{if(!L.includes(i)&&Math.hypot(m[0]-P.x,m[2]-P.z)<(i===3?2.700:1.7)){L.push(i);S.cash+=500;S.d.other+=500;Snd.goal();UI.pop('Glowmite '+L.length+' of '+MITES.length);if(L.length===MITES.length){S.cash+=15000;S.d.other+=15000;S.glow=1;UI.banner('All the glowmites!','$150 and the Glowmite wall colour are yours');}else UI.toast('You found a glowmite. $5 bonus','good');save();}});
}
function drawTown(b){ R.b.vglass.clear(); const nt=R.env.night>.35,cx=R.cam.x,cz=R.cam.z,L=S.gm||[],inside=playing&&cz<4.9;
  for(const c of peds){const d=Math.hypot(c.x-cx,c.z-cz);if(d>38||d<.42||(inside&&d>22))continue;T.at(c.x,c.z>8.4&&c.z<19.200?-.12:0,c.z,c.yaw);drawPerson(b,c.look,{ph:c.ph,sp:c.sp,t:clock,wave:c.wv>clock,far:d>11});
    if(c.dog&&d<26){T.tr(.55,0,.5);const w=Math.sin(c.ph*1.6)*.45*c.sp,D=c.dog;b.add('cap',0,.34,0,.17,.2,.46,D);b.add('sph',0,.47,.27,.17,.16,.2,D);b.add('box',0,.44,.38,.08,.07,.12,D,{b:.02});b.add('sph',0,.46,.44,.035,.03,.03,0x17181a);for(const s of[-1,1]){b.add('box',s*.07,.55,.24,.045,.1,.05,D);for(const q of[-1,1]){T.push().tr(s*.055,.26,q*.15).rx(w*s*q);b.add('cap',0,-.12,0,.05,.26,.05,D);T.pop();}}T.push().tr(0,.44,-.22).rx(-.8+Math.sin(clock*9)*.12);b.add('cap',0,.09,0,.035,.2,.035,D);T.pop();}}
  for(const c of cars){if(inside&&Math.abs(c.x-cx)>26)continue;const [z,dir]=LANES[c.lane];T.at(c.x,-.12,z,dir>0?0:PI);const nr=vNear(c.x,z,inside?16:34);c.bus?drawBus(b,c.ph,nt,vNear(c.x,z,inside?11:21),sm(c.op||0)):drawCar(b,c.c,c.ty,c.ph,nt,nr);}
  dvDraw(b,inside); if(!inside)moeDraw(b);
  if(!inside){ for(const q of birds){const fl=q.f?Math.sin(q.f*26)*.9:0;T.at(q.x,q.y+(q.hop>0?.03:0),q.z,q.yaw);b.add('sph',0,.11,0,.1,.1,.2,0x8d97a3);b.add('sph',0,.19,.09,.07,.08,.075,0x59667a);b.add('box',0,.18,.14,.02,.018,.04,0xe0a63a);if(q.f)for(const s of[-1,1]){T.push().tr(s*.04,.14,0).rz(s*fl);b.add('box',s*.12,0,0,.22,.012,.12,0x9aa5b0);T.pop();}}
    if(cz>18){const n=R.q>1?18:R.q?12:7,W=(x,y,z,vx,vy,vz,w,l)=>{const v=Math.hypot(vx,vy,vz)||1;T.at(x,y,z,Math.atan2(vx,vz)).rx(Math.acos(clamp(vy/v,-1,1)));b.add('lsp',0,0,0,w,l,w,0xe4f5fb,{e:.12,g:1});};
      /* water arcs out of the top, and spills from the bowl into the pool in thin strings */
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){const k=(clock*1.5+j/4+i*.03)%1,a=i*PI/4+.2,r=.05+k*.55,y=1.98+k*1.35-k*k*1.85;if(y>1.46)W(FOUNT[0]+Math.cos(a)*r,y,FOUNT[1]+Math.sin(a)*r,Math.cos(a)*.55,1.35-3.7*k,Math.sin(a)*.55,.028,.17);}
      for(let i=0;i<n;i++)for(let j=0;j<3;j++){const k=(clock*1.25+j/3+i*.37)%1,a=i*2*PI/n,r=.965+k*.17,y=1.5-k*k*1.15;W(FOUNT[0]+Math.cos(a)*r,y,FOUNT[1]+Math.sin(a)*r,Math.cos(a)*.17,-2.3*k-.05,Math.sin(a)*.17,.017,.14+k*.26);if(j===0){T.at(0,0,0,0);b.add('lsp',FOUNT[0]+Math.cos(a)*1.13,.36,FOUNT[1]+Math.sin(a)*1.13,.07+.09*k,.04*(1-k)+.008,.07+.09*k,0xf2fbff,{e:.1,g:.6});}}}
    MITES.forEach((m,i)=>{if(L.includes(i)||Math.hypot(m[0]-cx,m[2]-cz)>30)return;const y=m[1]+Math.sin(clock*2+i)*.07,k=.13+Math.sin(clock*4+i)*.012;T.at(m[0],y,m[2],clock);b.add('sph',0,0,0,k,k,k,0xc6ff3d,{e:1.6});for(let j=0;j<5;j++){const a=clock*1.6+j*1.26;b.add('lsp',Math.cos(a)*.17,Math.sin(a*1.7)*.09,Math.sin(a)*.17,.025,.025,.025,0xe6ffae,{e:1.6});}}); }
  T.at(0,0,0,0); }

/* ---------- errands around town ---------- */
/* your ad on the route 29 bus: a few more shoppers, and someone steps off at the stop each time it comes by */
function busRiders(){ if(S.busAd>=S.day&&S.phase==='open'&&S.t<1180&&people.filter(c=>c.st!=='out').length<9+S.lv){const c=spawn();c.x=BUSX+(Math.random()<.5?2.5:-3);c.z=6.7;go(c,-3.3,5.6);if(Math.random()<.5)say(c,pickR(['Saw you on the bus!','So this is the place.','That ad made me hungry.']),3);} }
const BUSCOST=6000;
const flyers=()=>S.fly&&S.fly.d===S.day?S.fly.l.length:0;
const buzz=()=>(S.d.boost?1.25:1)*(1+.04*flyers())*(S.ad>=S.day?1.2:1)*(S.busAd>=S.day?1.05:1)*(1+charm()*.01)*(1+lu('club')*.04)*shareMul()*(rival()&&S.rv.tac==='stamps'?1.1:1)*(peak()?1.12:1)*dealMul()*pipMul()*evMul();
function marketDeal(){ if(!S.mk||S.mk.d!==S.day){const o=unlocked().filter(p=>S.fx[PR[p].k]&&PR[p].k!=='freezer');S.mk={d:S.day,p:pickR(o),left:2};} return S.mk; }
const dealCost=p=>Math.round(PR[p].cost*PR[p].box*.62/25)*25;
/* the café and word search billboards: painted with the games' own art. Look up at the café one to read more */
function bbLoad(){ for(const [k,f] of [['bbMochi','bbmochi'],['bbWord','bbword']]){const i=new Image();i.onload=()=>{Atlas.redraw(k,(g,w,h)=>{g.imageSmoothingQuality='high';g.drawImage(i,0,0,w,h);});Atlas.upload();};i.src='studio/'+f+'.jpg';} }
function townTargets(t){ t([15.6,3.9,21.9,19.6,5.9,22.2],7.5,{k:'mboard'}); dvTargets(t); if(rival())t([MOE[0]-1.4,.3,21.6,MOE[0]+1.4,2.4,22.3],3.300,{k:'moe'}); NOTICE.forEach((n,i)=>t([n[0]-.6,.5,n[1]-.2,n[0]+.6,1.9,n[1]+.2],3.2,{k:'flyer',i}));t([BUSX-2.3,.3,7.1,BUSX+1.8,2.9,8.1],3.2,{k:'bus'});t([STALL[0]-1.4,0,STALL[1]-.9,STALL[0]+1.4,2,STALL[1]+.7],3.3,{k:'stall'});t([BOARD[0]-.5,.4,BOARD[1]-.3,BOARD[0]+.5,2,BOARD[1]+.3],3.3,{k:'ad'});t([CAFE[0]-1.500,.5,4.6,CAFE[0]+1.5,2.2,5.15],3.3,{k:'cafe'}); }
function townDescribe(t){ const cd=crewDescribe(t);if(cd)return cd; switch(t.k){
  case 'dveh':return dvDescribe(t);
  case 'mboard':return["Mochi's Cozy Café",'Another cozy game from GlowMite','Look'];
  case 'moe':return S.rv.spy?['Mega Moe\'s','Tomorrow\'s deal: '+short(S.rv.next),'']:['Mega Moe\'s','Peek at tomorrow\'s deal','Spy'];
  case 'flyer':return S.fly&&S.fly.d===S.day&&S.fly.l.includes(t.i)?['Your flyer is up','4% more customers today','']:['Notice board','Pin up a flyer for the shop','Pin flyer'];
  case 'stall':{const m=marketDeal();return P.hold?['Farm stand','Put your box down first','']:m.left?['Farm stand: '+PR[m.p].box+' × '+short(m.p),'Buy a box for '+$m(dealCost(m.p))+' (usually '+$m(PR[m.p].cost*PR[m.p].box)+')','Buy']:['Farm stand','Sold out. Back tomorrow!',''];}
  case 'ad':return S.ad>=S.day?['Your billboard is up','20% more customers through day '+S.ad,'']:['Billboard for rent','$45 for 3 days, 20% more customers','Rent it'];
  case 'bus':return S.busAd>=S.day?['Your ad is on the 29 bus','Riders hop off here through day '+S.busAd,'']:['Advertise on the bus',$m(BUSCOST)+' for 3 days: 5% more customers, plus a rider from every bus','Rent it'];
  case 'cafe':return S.coffee===S.day?['Mochi\'s Cozy Café',nyDay()?'Mochi wishes you a happy New Year':'You\'ve had your coffee today','']:['Mochi\'s Cozy Café','Coffee for $3: walk faster all day','Coffee']; } return null; }
function townUse(t){ const pay=c=>{if(S.cash<c){Snd.err();UI.toast('Not enough money','warn');return false;}S.cash-=c;S.d.other-=c;return true;};
  if(t.k==='dveh'){dvOpen();return;} if(t.k==='mboard'){cabCard('mochi',1);return;} if(crewUse(t))return;
  if(t.k==='moe'){if(S.rv.spy)return;S.rv.spy=1;addXP(4);Snd.goal();UI.toast('Spotted: Moe is cutting '+short(S.rv.next)+' tomorrow','good');}
  else if(t.k==='flyer'){if(!S.fly||S.fly.d!==S.day)S.fly={d:S.day,l:[]};if(S.fly.l.includes(t.i))return;S.fly.l.push(t.i);track('fly',1);S.st.fly=Math.max(S.st.fly||0,S.fly.l.length);Snd.place(4+S.fly.l.length*2);UI.toast('Flyer '+S.fly.l.length+' of '+NOTICE.length+' up. More people will drop by','good');addXP(2);townDirty=true;}
  else if(t.k==='stall'){const m=marketDeal();if(P.hold||!m.left)return;const c=dealCost(m.p);if(S.cash<c){Snd.err();UI.toast('Not enough money','warn');return;}S.cash-=c;S.d.orders+=c;m.left--;track('farm',1);P.hold={p:m.p,n:PR[m.p].box,exp:S.day+PR[m.p].life,warm:0};Snd.cash();UI.toast('Fresh from the farm. Carry it back to the shop','good');}
  else if(t.k==='ad'){if(S.ad>=S.day||!pay(4500))return;S.ad=S.day+2;Snd.goal();UI.banner('You\'re on a billboard!','20% more customers for 3 days');townDirty=true;}
  else if(t.k==='bus'){if(S.busAd>=S.day||!pay(BUSCOST))return;S.busAd=S.day+2;townDirty=true;busT=Math.min(busT,4);Snd.goal();UI.banner('You\'re on the bus!','Watch for the 29. Riders will hop off to visit you');}
  else if(t.k==='cafe'){if(S.coffee===S.day||!pay(300))return;S.coffee=S.day;Snd.goal();if(nyDay())nyMochi();else UI.toast('Mochi hands you a coffee. You feel quick on your feet','good');}
  save(); }
function townMap(){ const X=x=>(x+30)*5.6,Z=z=>(z+7)*5.6,r=(x0,z0,x1,z1,c,rx)=>`<rect x="${X(x0)}" y="${Z(z0)}" width="${(x1-x0)*5.6}" height="${(z1-z0)*5.6}" fill="${c}" rx="${rx||0}"/>`,tx=(s,x,z,c,q)=>`<text x="${X(x)}" y="${Z(z)}" fill="${c||'#fff6e3'}" font-size="${q||11}" font-weight="700" text-anchor="middle">${s}</text>`,dot=(x,z,c,l)=>`<circle cx="${X(x)}" cy="${Z(z)}" r="8" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${X(x)}" y="${Z(z)+4}" fill="#fff" font-size="11" font-weight="800" text-anchor="middle">${l}</text>`;
  const f=S.fly&&S.fly.d===S.day?S.fly.l:[]; return `<svg viewBox="0 0 342 276" style="width:100%;border-radius:14px;display:block;margin-bottom:12px" role="img" aria-label="Map of the neighbourhood">${r(-30,-7,32,43,'#d8d0bd')}${r(-30,8.3,32,19.3,'#54575b')}${CROSS.map(c=>r(c-1.4,8.6,c+1.4,19,'#e8e4d6')).join('')}${r(-14.2,22.3,14.2,42.500,'#7fa95c',8)}<circle cx="${X(0)}" cy="${Z(32)}" r="24" fill="#dccba4"/><circle cx="${X(0)}" cy="${Z(32)}" r="11" fill="#5aa5c4"/>${r(-21.2,-5,-12.6,5,'#2b5a78',3)}${r(-12.4,-5,-5.2,5,'#a04e6d',3)}${r(-5,-5,S.up.expand?10:5,5,'#1f6b45',3)}${S.up.expand?'':r(5.2,-5,10,5,'#8c7f72',3)}${r(10.2,-5,17.4,5,'#3c7a57',3)}${r(17.6,-5,26.4,5,'#4b3f68',3)}${tx('Laundry',-16.9,.5)}${tx('Mochi\'s',-8.8,.5)}${tx('Fresh Out',0,.5,'#ffcf4a',12)}${tx('Books',13.8,.5)}${tx('Arcade',22,.5)}${tx('Maple Lane Park',-4.500,40.800,'#24401c')}${NOTICE.map((n,i)=>dot(n[0],n[1],f.includes(i)?'#1f6b45':'#d6382c','F')).join('')}${dot(STALL[0],STALL[1],'#e08a1e','M')}${dot(BOARD[0]+1,BOARD[1]+1,'#2b6fb5','B')}${dot(-9.6,6,'#a04e6d','C')}${dot(BUSX,8,'#54575b','A')}${nyMap(X,Z)}<g transform="translate(${X(clamp(isUp(P.x)?P.x-UX:P.x,-29,31))} ${Z(clamp(P.z,-5,42))}) rotate(${180-P.yaw*180/PI})"><path d="M0-11L7 7L0 3L-7 7Z" fill="#ffcf4a" stroke="#20281f" stroke-width="2"/></g></svg>`; }
function townTab(){ const m=marketDeal(),L=(S.gm||[]).length,li=(l,c,n,d,ok)=>`<div class="ur"><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${c};color:#fff;display:grid;place-items:center;font-weight:800">${l}</span><div><b>${n}</b><small>${d}</small></div>${ok?'<b style="color:var(--green)">Done</b>':''}</div>`;
  return rivalCard()+townMap()+'<p>The clock is stopped before you open, so mornings are a good time to walk around.</p>'+dvRow()+'<h3>Partner shops</h3>'+dealRows()+'<h3>Around town</h3>'+li('F','#d6382c','Flyers: '+flyers()+' of '+NOTICE.length+' up','Each one brings 4% more customers today.',flyers()===NOTICE.length)+li('M','#e08a1e','Farm stand in the park',m.left?PR[m.p].n+' at '+$m(dealCost(m.p))+' a box, '+m.left+' left today.':'Sold out for today.',!m.left)+li('B','#2b6fb5','Billboard','$45 puts your shop up there for 3 days. 20% more customers.',S.ad>=S.day)+li('A','#54575b','Bus ad',$m(BUSCOST)+' at the bus stop puts your sign on the 29 for 3 days. 5% more customers, and a rider hops off every time it stops.',S.busAd>=S.day)+li('C','#a04e6d','Mochi\'s Cozy Café','A $3 coffee makes you walk faster all day.',S.coffee===S.day)+li('G','#6d9a12','Glowmites: '+L+' of '+MITES.length,'Little green lights are hiding around the block. Find them all for $150 and a secret wall colour.',L===MITES.length); }
