/* Fresh Out - the neighbourhood: shops next door, the road, the park, traffic, people out walking, and things to find */
'use strict';
const ROAD=[8.3,19.3], LANES=[[12.1,-1],[15.5,1]], CROSS=[-8.5,8.5], TB=[-29,31,41]; // lanes: [z, direction]. TB: how far the player can walk
const FOUNT=[0,32], STALL=[7.2,27.4], BOARD=[21,20.9], CAFE=[-9.6,5.55], BUSX=17;
const LAMPS=[[-25,8],[-15,8],[9.8,8],[20,8],[29,8],[-14.6,19.8],[-5,19.8],[5,19.8],[17,19.8],[28,19.8],[-5.5,28],[5.500,36.5],[-5.5,36.5],[5.500,28]];
const NOTICE=[[-12.2,7.5],[13.4,7.5],[-6.6,21.2],[6.6,38.5],[25,7.5]]; // flyer boards
const MITES=[[-19.6,.5,5.5],[15.2,2.62,7.5],[-9.2,1.05,38.7],[0,1.75,32],[11.9,.35,39.6],[-26.3,.4,20.7],[26.2,.4,6],[-12.8,.5,24],[7.200,2.75,27.4],[-3.2,.35,20.5]]; // glowmites: x,y,z
const PARKED=[[-24.5,9.45,-1,0],[-19.5,9.45,-1,2],[-13.4,9.45,-1,1],[24.2,9.45,-1,3],[29,9.45,-1,0],[-26,18.1,1,1],[-14,18.1,1,0],[-3,18.1,1,2],[2.6,18.1,1,1],[14,18.1,1,4],[19.4,18.1,1,2],[26,18.1,1,0]];
const CARC=[0xb3262a,0x2c4f7c,0xe6e3da,0x3a3f44,0x4f7f6a,0xd9a23a,0x8f98a0,0x6d2f4a], PDOOR=[-9.6,-15.6,13.6,21.6]; // doors shoppers come out of
const TREES=[[-27.5,7.85],[-21.4,7.85],[27.6,7.85],[-11.3,20.3],[11.5,20.3],[29.6,20.9],[-12.4,26],[-10.6,30.6],[-6.8,24.6],[-12.6,34.2],[-3.6,40.5],[3.400,41],[9.8,40.6],[12.6,36],[11.2,31.6],[12.9,27.500],[2.6,24.6],[-7.600,41.400]];
const BENCH=[[0,26.7,PI*0],[-4.9,32,PI/2],[4.9,32,-PI/2],[0,37.2,PI],[-13,7.75,PI],[-9.5,34.2,.5]];
let peds=[],cars=[],birds=[],busT=14,ambT=2,townDirty=true;
const rect=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2];

function townCols(){ const o=[...(hasWC()?[]:[[-60,X0-.1,Z0-2,5.3]]),[10.15,60,Z0-2,5.3]];
  if(!S.up.expand)o.push([5.2,10.2,Z0-1,5.15]);
  TREES.forEach(t=>o.push(rect(t[0],t[1],.34,.34)));LAMPS.forEach(t=>o.push(rect(t[0],t[1],.2,.2)));PARKED.forEach(c=>o.push(rect(c[0],c[1],4.3,1.8)));NOTICE.forEach(n=>o.push(rect(n[0],n[1],1,.16)));
  BENCH.forEach(b=>{const s=Math.abs(Math.sin(b[2]))>.7;o.push(rect(b[0],b[1],s?.6:1.7,s?1.7:.6));});
  o.push(rect(0,20.45,1.5,1.1),...[[2.7,5.55],[4.3,5.55]].filter(q=>!frontTaken(...q)).map(q=>rect(...q,.5,.4)),...outList().map(f=>fxRect(f)),rect(FOUNT[0],FOUNT[1],4.2,4.200),rect(STALL[0],STALL[1],2.7,1.3),rect(BOARD[0],BOARD[1],.5,.5),rect(BOARD[0]+4,BOARD[1],.5,.5),rect(BUSX,7.72,3.2,.2),rect(-5.35,5.6,1,.4),rect(10.5,5.6,1,.4),rect(-9.2,38.7,1,3.4),rect(-12,38.8,.8,3));
  for(const [a,b] of [[-14.2,-10.1],[-6.9,6.9],[10.1,14.2]])o.push([a,b,22.1,22.7]); o.push([-14.8,-14.2,22,44],[14.2,14.8,22,44],[-60,-14.8,22.2,44],[14.8,60,22.2,44],[-14,14,41.6,45]); return o; }

function drawCar(b,col,ty,ph,on){ // facing +x, wheels on y 0. ty: 0 sedan 1 suv 2 hatch 3 taxi 4 van
  const L=[4.4,4.5,3.8,4.4,4.7][ty],h=[.5,.62,.52,.5,.72][ty],c=ty===3?0xf0b51e:col,cb=[[-.3,2.75,.56],[-.45,3.35,.66],[-.45,2.6,.6],[-.3,2.75,.56],[-.55,3.6,.86]][ty],G={g:.9,b:.13},y0=.27,cy=y0+h+.1;
  b.add('box',0,y0+h/2,0,L,h,1.76,c,G);b.add('box',-.02,y0+h+.02,0,L-.28,.2,1.62,c,{g:.95,b:.09});b.add('box',0,y0+.05,0,L-.5,.16,1.6,0x24282a);
  b.add('trap',cb[0],cy+cb[2]/2,0,cb[1],cb[2],1.54,0x1c262c,{g:1});b.add('box',cb[0],cy+cb[2]+.01,0,cb[1]*.69,.055,1.3,c,{g:.9,b:.025});
  for(const x of ty===1||ty===4?[-.2,.13]:[-.02])b.add('trap',cb[0]+x*cb[1],cy+cb[2]/2,0,.12,cb[2]+.01,1.565,c,{g:.8});
  for(const s of[-1,1]){b.add('box',s*(L/2-.02),y0+.1,0,.17,.2,1.64,0x24282a,{b:.05,g:.4});b.add('box',cb[0]+cb[1]*.36,cy+.1,s*.9,.12,.1,.16,c,{b:.03,g:.8});b.add('box',cb[0]+.1,y0+h*.82,s*.885,.16,.03,.02,0x2a2f31,{b:.004});}
  for(const s of[-1,1]){b.add('box',L/2-.05,y0+h*.62,s*.62,.12,.15,.36,0xfff6d8,{e:on?1:.12,b:.04,g:1});b.add('box',-L/2+.05,y0+h*.65,s*.64,.12,.14,.32,0xc81e1e,{e:on?.7:.08,b:.04,g:1});
    for(const q of[-1,1]){T.push().tr(q*L*.31,.31,s*.785).rx(PI/2);b.add('cyl',0,0,0,.62,.24,.62,0x17181a,{g:.25});b.add('cyl',0,s*.02,0,.36,.24,.36,0xb4bbbe,{g:.95});T.ry(-(ph||0));b.add('box',0,s*.142,0,.3,.004,.05,0x555b5e);b.add('box',0,s*.142,0,.05,.004,.3,0x555b5e);T.pop();}}
  b.add('box',L/2+.01,y0+.3,0,.03,.12,.42,0xf3f3ea,{b:.004});b.add('box',-L/2-.01,y0+.32,0,.03,.12,.42,0xf3f3ea,{b:.004});
  if(ty===3)b.add('box',cb[0],cy+cb[2]+.1,0,.24,.14,.62,0xfff6d8,{t:Atlas.r.taxi,f:1,e:on?.7:.1,b:.02});
}
function drawBus(b,ph,on){const c=0xc8322b,A=Atlas.r;b.add('box',0,1.62,0,9.4,2.6,2.4,c,{g:.7,b:.14});b.add('box',0,2.02,0,8.9,.95,2.43,0x1c262c,{g:1,b:.05});b.add('box',4.62,1.9,0,.2,1.4,2.1,0x1c262c,{g:1,b:.06});b.add('box',0,.95,0,9.42,.14,2.44,0xfff6e3,{b:.01});
  b.add('box',4.72,2.72,0,.05,.26,1.5,0x111,{t:A.route,f:1,e:.5,b:0});for(const s of[-1,1]){for(let i=0;i<5;i++)b.add('box',-3.6+i*1.8,2.02,s*1.222,.07,.97,.01,c);if(S.busAd>=S.day){b.add('box',0,1.5,s*1.226,4.74,1.12,.02,0x20242a,{b:.01});b.add('box',0,1.5,s*1.24,4.6,1.0,.012,0xffffff,{t:A.busme,f:1,b:0,mode:11,e:.05});}else b.add('box',.6,1.25,s*1.215,3.6,.5,.02,0xffffff,{t:A.busad,f:1,b:0});b.add('box',4.72,.8,s*.8,.06,.2,.4,0xfff6d8,{e:on?1:.15,b:.02});
    for(const q of[-2.9,2.9]){T.push().tr(q,.46,s*1.085).rx(PI/2);b.add('cyl',0,0,0,.92,.3,.92,0x17181a);b.add('cyl',0,s*.02,0,.5,.3,.5,0xb4bbbe,{g:.9});T.pop();}}}

/* a shop on our side of the road, with a real window display. fit: draws what is inside */
function shopFront(b,gb,x0,x1,H,wall,trim,sign,door,fit,aw,dk){ const w=x1-x0,c=(x0+x1)/2,z=5.12,A=Atlas.r; const back=3.4;
  const cut=sign==='cafe'&&hasWC();if(cut){b.add('box',(x0-8.1)/2,H/2,back-4,-8.1-x0,H,8,wall,{mode:3,b:0});b.add('box',(x1-8.1)/2,H/2,back-.06,x1+8.1,H,.12,wall,{mode:3,b:0});}else b.add('box',c,H/2,back-4,w,H,8,wall,{mode:3,b:0});b.add('box',c,(H+2.95)/2,(back+z)/2,w,H-2.95,z-back,wall,{mode:3,b:0});b.add('box',c,H+.06,z-.6,w+.14,.16,1.5,0xe4dccd,{b:.02});
  b.add('box',c,1.45,back+.02,w-.3,2.9,.04,dk?0x3a2c66:0xf0dcb4,{e:dk?.1:.12,b:0});b.add('box',c,.02,(back+z)/2,w,.04,z-back,dk?0x2d2350:0x9a7450,{mode:dk?5:2,b:0});b.add('box',c,2.9,(back+z)/2,w-.3,.06,z-back,dk?0x2a2145:0xfff2d8,{e:dk?.1:.4,b:0});
  for(const x of[x0+.18,x1-.18])b.add('box',x,1.5,(back+z)/2,.36,3,z-back+.02,trim,{g:.3,b:.01});
  const seg=(a,q)=>{if(q-a<.2)return;const m=(a+q)/2;b.add('box',m,.27,z-.06,q-a,.54,.14,trim,{g:.35,b:.01});gb.add('box',m,1.7,z-.05,q-a,2.3,.02,0xdff0ff,{g:1,b:0});const n=Math.max(1,Math.round((q-a)/2));for(let i=0;i<=n;i++)b.add('box',a+(q-a)*i/n,1.7,z-.05,.06,2.35,.09,trim,{g:.4});};
  seg(x0+.36,door-.5);seg(door+.5,x1-.36);b.add('box',door,1.2,z-.1,.96,2.4,.06,trim,{g:.5});b.add('box',door,1.42,z-.065,.68,1.6,.01,0x9fc0cc,{mode:8,g:1});b.add('cap',door+.36,1.1,z-.03,.025,.3,.025,0xd7dcdc,{g:.95});b.add('box',door,2.62,z-.09,.98,.42,.06,trim);b.add('box',door,.01,z+.45,1.1,.02,.7,0x4a4640);
  b.add('box',c,3.4,z+.03,w-.2,.86,.1,trim,{g:.35,b:.02});b.add('box',c,3.4,z+.09,Math.min(w-.6,5),.72,.012,trim,{t:A[sign],f:2,b:0,e:.2});
  if(aw){T.at(c,2.72,z+.6,0).rx(.42);b.add('box',0,0,0,w-.3,.03,1.1,aw,{mode:7,b:0});T.at(c,2.42,z+1.1,0);b.add('box',0,0,0,w-.3,.18,.02,aw,{mode:7,b:0});T.at(0,0,0,0);}
  fit(back,z);T.at(0,0,0,0); }
function tree(b,x,z,s,sn){const n=x*7.3+z*3.1,r=i=>{const v=Math.sin(n+i*12.9898)*43758.5453;return v-Math.floor(v);},k=s||1;b.add('cyl',x,1.1*k,z,.17*k,2.2*k,.17*k,0x5e4630);
  const C=sn?BARE:SE().tc?SE().tc:[[0x4b7f3c,0x5c9446,0x3f7036,0x6aa04d],[0x55853a,0x6f9a44,0x47732f,0x82ab52],[0x3d7343,0x4c8850,0x356439,0x5b965c]][Math.floor(r(99)*3)];
  for(let i=0;i<15;i++){const a=i*2.4+r(i),q=i/15,e=Math.sin(PI*(.1+q*.88))*.86*k,d=(.8+.35*r(i+40))*k;b.add('lsp',x+Math.cos(a)*e,(2.1+q*1.9)*k,z+Math.sin(a)*e,d,d*.8,d,C[i%C.length],{g:0});} }
function lamp(b,x,z,on){b.add('cyl',x,1.75,z,.09,3.5,.09,0x24302c,{g:.4});b.add('cyl',x,.12,z,.24,.24,.24,0x24302c);b.add('cyl',x,3.52,z,.3,.05,.3,0x24302c);b.add('lsp',x,3.72,z,.36,.4,.36,0xffe2a6,{e:.2,mode:11});b.add('cyl',x,3.93,z,.26,.05,.26,0x24302c);}
function bench(b,x,z,r){T.at(x,0,z,r);for(let i=0;i<3;i++)b.add('box',0,.45,-.14+i*.15,1.6,.04,.12,0xa06a3c,{b:.01});for(let i=0;i<2;i++)b.add('box',0,.68+i*.17,-.27,1.6,.12,.035,0xa06a3c,{b:.01});for(const s of[-1,1]){b.add('box',s*.68,.22,0,.06,.44,.46,0x24302c);b.add('box',s*.68,.65,-.29,.05,.46,.04,0x24302c);}T.at(0,0,0,0);}

function buildTown(){ const b=R.b.town.clear(),gb=R.b.tglass.clear(),A=Atlas.r,sn=snowy(); townDirty=false; T.at(0,0,0,0);
  const white=0xeef3f6,walk=sn?0xe6ecef:0xc9c3b8,g=(x,y,z,w,h,d,c,m)=>b.add('box',x,y,z,w,h,d,c,{mode:m,b:0,g:.08});
  /* ground */
  g(0,-.05,6.7,150,.1,3.2,walk,6);g(0,-.17,13.8,150,.1,11.4,sn?0x8b9298:0x47494d,5);g(0,-.05,20.8,150,.1,3,walk,6);for(const z of ROAD)b.add('box',0,-.055,z,150,.13,.16,0xb0aaa0,{b:.01});
  g(0,-.05,33.2,29,.1,22,sn?white:0x6f9a4c,5);g(-46,-.06,33,62,.1,22,walk,6);g(46,-.06,33,62,.1,22,walk,6);
  for(let x=-60;x<60;x+=3)if(CROSS.every(c=>Math.abs(x-c)>2.4))g(x,-.118,13.8,1.5,.006,.13,0xf1cf56);
  for(const c of CROSS)for(let z=8.9;z<19;z+=.95)g(c,-.117,z,2.8,.006,.5,0xf4f1e6);
  for(const z of[10.55,17.05])for(let x=-58;x<60;x+=5.4)if(CROSS.every(c=>Math.abs(x-c)>2.2)&&!(z<11&&x>-7&&x<7))g(x,-.118,z+(z<12?-1:1),.09,.006,2,0xe9e6dc);
  g(0,-.117,10.5,11,.006,.1,0xf1cf56);for(let x=-5;x<6;x+=2)g(x,-.117,9.5,.1,.006,1.9,0xf1cf56);b.add('box',0,-.115,9.5,3.6,.006,1,0x47494d,{t:A.loading,f:3,b:0});
  for(const [x,z]of[[-11,12.2],[4,15.6],[22,12]])b.add('cyl',x,-.118,z,.7,.01,.7,0x35373a,{g:.4}); for(const x of[-28,-12,4,15,27])b.add('box',x,-.11,8.5,.7,.02,.28,0x222426);
  if(sn)for(const z of[8.75,18.9])for(let x=-34;x<36;x+=2.3)b.add('lsp',x+Math.sin(x)*.4,-.1,z,1.9,.55,.8,white);
  /* neighbours on our side */
  shopFront(b,gb,-12.4,-5.12,4.6,0xc98d74,0x6d3a52,'cafe',-6.4,(q,z)=>{ b.add('box',-10,.55,4.2,3.2,1.1,.5,0xf2d9c0,{b:.03});b.add('box',-10,1.12,4.2,3.4,.06,.62,0x9b6b3d,{mode:2});for(let i=0;i<4;i++){b.add('tub',-11.2+i*.42,1.2,4.35,.12,.12,.12,[0xff8fab,0xfff8f1,0x5db7a8,0xffc24a][i]);b.add('cyl',-8.9+(i%2)*.24,1.2+(i>>1)*.11,4.3,.2,.09,.2,[0xffb7c9,0xf6e2c0,0xc98a45,0xffd9a0][i]);}
    b.add('box',-9.6,2.05,q+.06,3.4,.05,.2,0x9b6b3d);for(let i=0;i<8;i++)b.add('tub',-11+i*.4,2.15,q+.1,.14,.14,.14,[0xff8fab,0x5db7a8,0xffc24a,0xf4efe2][i%4]);b.add('box',-7.6,1.7,q+.06,.9,.7,.03,0x33413a,{t:A.menu,f:2});
    T.at(-9.6,0,3.78,0);drawPerson(b,{s:0xf3cfb3,h:0x4b2e1c,t:0xff8fab,l:0x6b5b48,st:'buns',apron:0xfff8f1,k:.95},{});},0xff8fab);
  shopFront(b,gb,-21.2,-12.6,5.6,0x8a9aa3,0x2b5a78,'laundry',-15.6,(q,z)=>{for(let i=0;i<5;i++){const x=-20.3+i*.85;b.add('box',x,.5,q+.4,.78,1,.7,0xf5f7f6,{b:.03,g:.5});T.push().tr(x,.52,q+.76).rx(PI/2);b.add('cyl',0,0,0,.5,.04,.5,0xc7ced0,{g:.9});b.add('cyl',0,.02,0,.38,.04,.38,0x3b6f8f,{g:1});T.pop();b.add('box',x,.93,q+.76,.6,.07,.01,0x2b5a78);}b.add('box',-18.6,1.9,q+.06,4,.05,.3,0x9b6b3d);for(let i=0;i<7;i++)b.add('box',-20.2+i*.55,2.02,q+.15,.4,.18,.26,TOPS[i],{b:.05});});
  shopFront(b,gb,10.2,17.4,4.9,0x7d8d86,0x244d3c,'books',13.6,(q,z)=>{for(const x of[11.7,15.8])for(let r=0;r<5;r++){b.add('box',x,.3+r*.48,q+.2,2.1,.04,.32,0x8a5f36);for(let i=0;i<15;i++){const h=.26+((i*7+r*3)%5)*.028;b.add('box',x-.95+i*.135,.32+r*.48+h/2,q+.22,.1,h,.22,[0xb8433a,0x2f5f8a,0x3c7a57,0xe0a63a,0x6b4b86,0xd9d4c8][(i*5+r)%6],{b:.006});}}
    b.add('box',15.8,.5,4.5,1.5,.06,.5,0x8a5f36);for(let i=0;i<4;i++)b.add('box',15.2+i*.4,.66,4.5,.26,.28,.05,[0x3c7a57,0xe0a63a,0xb8433a,0x2f5f8a][i]);},0x3c7a57);
  shopFront(b,gb,17.6,26.4,6.2,0x3b3150,0x241c38,'arcade',21.6,(q,z)=>{for(let i=0;i<6;i++){const x=i<3?18.7+i*.95:23+i*.95-2.5;if(x>25.8)continue;const c=[0xd6382c,0x2b6fb5,0x7fc93a,0xf0b51e,0xc9428f,0x3ab8b0][i];b.add('box',x,.9,q+.5,.7,1.8,.7,c,{b:.04,g:.6});b.add('box',x,1.2,q+.86,.54,.42,.02,[0x9ff57a,0x7ad3ff,0xffe27a][i%3],{e:.9});b.add('box',x,.85,q+.95,.6,.06,.24,0x17181a);b.add('box',x,1.66,q+.86,.6,.2,.02,0xfff6d8,{e:.6});}b.add('box',22,2.6,q+.08,6,.05,.05,0xc6ff3d,{e:1.3});b.add('box',22,2.42,q+.08,6,.03,.05,0xff5ea8,{e:1.3});},0,1);
  /* rows further down the road, all one box each */
  const rows=[[-26.5,10,7.4,0xa65f45],[-37,10.6,9.8,0xcdb28a],[-48,11,7.8,0x6f8290],[-60,12,11,0xb7674c],[31.5,9.8,8.4,0xc2a27a],[42,11,10.6,0x8d5d4c],[53,10.6,7.6,0x7a8a92],[64,11,10,0xb39b7a]];rows.forEach(([x,w,h,c])=>{b.add('box',x,h/2,-.4,w,h,11,c,{mode:10,b:0});b.add('box',x,h+.1,-.4,w+.2,.25,11.4,0xe4dccd);});
  const far=[[-20.5,11.2,10,0x9a5b47],[-31.6,11,8,0xc9b48f],[-43,11.6,12.6,0x6b7d89],[-55,12,9,0xa8705a],[20.8,11.6,9.2,0x7c8f86],[32,10.8,12,0xb9654a],[43,11,8.4,0xcbb792],[54.500,12,11,0x71828d]];far.forEach(([x,w,h,c])=>{b.add('box',x,h/2,28.6,w,h,12.6,c,{mode:10,b:0});b.add('box',x,h+.1,28.6,w+.2,.25,13,0xe4dccd);b.add('box',x,3.05,22.2,w-.2,.12,.5,0xe4dccd);b.add('box',x,2.6,22.35,w*.6,.5,.12,0x33413a);});
  [[-27,16,0x8798a4],[-17,24,0x9aa7ae],[-8,17,0xa38f82],[1,28,0x8393a0],[10,19,0xaeb3b0],[19,25,0x8b8f9c],[29,17,0x9d8a7d]].forEach(([x,h,c],i)=>b.add('box',x,h/2,54+(i%2)*6,8.6,h,8,c,{mode:10,b:0}));
  /* billboards */
  const bill=(x,y,z,w,h,r,pic)=>{T.at(x,y,z,r);b.add('box',0,0,0,w+.24,h+.24,.18,0x2a3134,{b:.02});b.add('box',0,0,.1,w,h,.02,0xffffff,{t:A[pic],f:2,b:0,mode:11,e:.06});for(let i=-1;i<=1;i++){b.add('box',i*w*.32,-h/2-.28,.42,.05,.05,.7,0x2a3134);b.add('box',i*w*.32,-h/2-.24,.78,.3,.1,.16,0xfff2c8,{e:.3,mode:11});}T.at(0,0,0,0);};
  for(const x of[-10.6,-7]){b.add('box',x,5.2,3.6,.12,1.3,.12,0x2a3134);}bill(-8.8,7.0,3.8,6,3,0,'bbGlow');
  for(const x of[20,24.2])b.add('box',x,7,2.8,.12,1.6,.12,0x2a3134);bill(22,8.9,3,5.6,2.8,0,'bbBug');
  bill(17.6,4.9,22.1,4.2,2.1,PI,'bbWord');
  for(const x of[0,4])b.add('cyl',BOARD[0]+x,1.6,BOARD[1],.18,3.2,.18,0x2a3134);bill(BOARD[0]+2,4.5,BOARD[1],5.4,2.7,PI,S.ad>=S.day?'bbFresh':'bbFree');b.add('box',BOARD[0],1.25,BOARD[1]-.14,.5,.62,.05,0xfff6e3,{b:.01});b.add('box',BOARD[0],1.3,BOARD[1]-.17,.36,.14,.01,0xd6382c);
  /* street furniture */
  LAMPS.forEach(l=>lamp(b,l[0],l[1]));TREES.forEach((t,i)=>{tree(b,t[0],t[1],t[1]>22?1.12+(i%3)*.12:.72,sn);if(t[1]<21.500)b.add('box',t[0],.02,t[1],.8,.05,.6,0x4a3a2a);});BENCH.forEach(q=>bench(b,...q));
  PARKED.forEach(([x,z,d,ty],i)=>{T.at(x,-.12,z,d>0?0:PI);drawCar(b,CARC[(i*3+1)%8],ty,0,false);if(sn)b.add('box',-.4,1.49,0,1.7,.1,1.25,white,{b:.04});});T.at(0,0,0,0);
  for(const x of[-22.6,14.9,28]){b.add('cyl',x,.35,7.9,.24,.7,.24,0xd6382c,{g:.5});b.add('lsp',x,.72,7.9,.26,.22,.26,0xd6382c,{g:.5});T.push().tr(x,.45,7.9).rx(PI/2);b.add('cyl',0,0,0,.12,.4,.12,0xd6382c);T.pop();}
  for(const [x,z]of[[-11.4,7.9],[10.8,7.9],[-1.8,20.2]]){b.add('box',x,.62,z,.5,.95,.46,0x24578f,{b:.06,g:.5});b.add('cap',x,1.1,z,.5,.5,.46,0x24578f,{g:.5});b.add('box',x,.95,z+(z>15?-.235:.235),.34,.05,.01,0x101820);}
  for(const [x,z]of[[-16.6,7.8],[19,7.9],[-7,23.500],[6.6,31.200],[-5.4,20.3]]){b.add('tub',x,.42,z,.46,.84,.46,0x33413a,{g:.4});b.add('cyl',x,.87,z,.5,.06,.5,0x20292a);}
  for(const [x,z]of[[-24.8,5.6],[-5.35,5.7],[10.500,5.700],[17.500,5.7]]){b.add('box',x,.24,z,1,.48,.42,0x8a5f36,{mode:2});for(let i=0;i<9;i++)b.add('lsp',x-.4+i*.1,.56+(i%3)*.05,z+((i*7)%3-1)*.1,.19,.19,.19,sn?white:[0xe5566f,0xffcf4a,0xfff6e3,0x5c9446,0xc96fd0][i%5]);}
  // bus stop
  {const x=BUSX;b.add('box',x,2.45,7.4,3.4,.08,1.1,0x2a3134,{b:.02});for(const s of[-1,1])b.add('box',x+s*1.6,1.2,7.75,.07,2.45,.07,0x2a3134);gb.add('box',x,1.3,7.78,3.1,2,.03,0xdff0ff,{g:1,b:0});b.add('box',x-.3,.46,7.500,1.9,.05,.32,0xa06a3c);b.add('box',x+1.62,1.35,7.35,.06,1.8,1,0x2a3134);b.add('box',x+1.58,1.35,7.35,.02,1.6,.86,0xffffff,{t:A.poster,f:1,e:.1,mode:11,b:0});b.add('cyl',x-2.1,1.4,8,.06,2.8,.06,0x9aa2a4);b.add('box',x-2.1,2.55,8,.5,.5,.04,0xc8322b,{t:A.route,f:1,b:.01});}
  // flyer boards
  NOTICE.forEach(([x,z],i)=>{const up=S.fly&&S.fly.d===S.day&&S.fly.l.includes(i),r=z>15&&z<30?0:PI;T.at(x,0,z,r);for(const s of[-1,1])b.add('box',s*.46,.85,0,.07,1.7,.07,0x6b4a2c);b.add('box',0,1.25,0,.92,.86,.05,0xc79a62);b.add('box',0,1.74,0,1.12,.06,.22,0x6b4a2c);for(const f of[-1,1])for(const [a,c,q]of[[-.3,1.45,0xf4e2a0],[.31,1.02,0xbfe0ea],[.3,1.44,0xf3c1cc]])b.add('box',a,c,f*.03,.2,.26,.01,q,{b:0});if(up)for(const f of[-1,1])b.add('box',-.06,1.24,f*.037,.42,.56,.008,0xffffff,{t:A.flyer,f:1,b:0});T.at(0,0,0,0);});
  /* the park */
  const pth=sn?0xdfe5e8:0xd9c7a0;b.add('cyl',FOUNT[0],-.02,FOUNT[1],11,.06,11,pth,{mode:5,g:0});for(const [x,z,r,l,w]of[[-6.3,26.300,.45,10,1.7],[6.3,26.3,-.45,10,1.7],[0,38.6,0,5,1.7],[-7.4,34.6,1.15,8,1.500],[7.2,30.4,-1.2,6,1.6]]){T.at(x,-.004,z,-r);b.add('box',0,0,0,w,.02,l,pth,{mode:5,b:0,g:0});}T.at(0,0,0,0);
  for(const [x0,x1]of[[-14.2,-10.1],[-6.9,6.9],[10.1,14.2]]){const n=Math.round((x1-x0)/.62);for(let i=0;i<n;i++)b.add('lsp',x0+.31+i*(x1-x0)/n,.42,22.4,.86,.95,.72,sn?white:[0x47733a,0x527f40,0x3e6833][i%3],{g:0});}
  for(const c of CROSS)for(const s of[-1,1]){b.add('box',c+s*1.75,.75,22.4,.5,1.5,.5,0xa3553c,{mode:3,b:0});b.add('box',c+s*1.75,1.54,22.4,.62,.1,.62,0xe4dccd);b.add('lsp',c+s*1.75,1.74,22.4,.32,.32,.32,0xe4dccd);}
  for(const c of CROSS){for(const s of[-1,1])b.add('box',c+s*1.75,2.4,22.4,.07,1.4,.07,0x24302c);b.add('box',c,3.2,22.4,3.7,.52,.08,0x1f4a34,{t:A.park,f:1,b:.02});}
  {const [x,z]=FOUNT,st=0xcfc8ba;for(const [r,y,h]of[[4.2,.2,.42]])b.add('cyl',x,y,z,r,h,r,st,{mode:5,g:.2});b.add('cyl',x,.4,z,3.7,.06,3.7,sn?0xdfeef4:0x4f9fc0,{g:1});b.add('cyl',x,.8,z,.5,1,.5,st);b.add('tub',x,1.3,z,1.7,.24,1.7,st);b.add('cyl',x,1.41,z,1.4,.03,1.4,0x6fb6d2,{g:1});b.add('cyl',x,1.6,z,.22,.5,.22,st);}
  // flower beds, playground, farm stand
  for(const [x,z]of[[-3.4,27.6],[3.4,27.6],[-3.4,36.4],[3.4,36.4],[9.4,34.6]]){b.add('cyl',x,.03,z,1.9,.1,1.300,0x5a4030);for(let i=0;i<16;i++){const a=i*2.4,r=.2+i*.045;b.add('lsp',x+Math.cos(a)*r,.18+(i%3)*.04,z+Math.sin(a)*r*.65,.2,.2,.2,sn?white:[0xe5566f,0xffcf4a,0xfff6e3,0xc96fd0,0x5c9446][i%5]);}}
  {const x=-9.2,z=38.7;b.add('box',x,.02,z-.1,6.6,.05,5,0xc9a878,{b:.02});b.add('box',x,1.5,z-1.2,.9,.06,.9,0x2b6fb5);for(const s of[-1,1])for(const q of[-1,1])b.add('cyl',x+s*.42,1.2,z-1.2+q*.42,.07,2.4,.07,0xd6382c);b.add('pri',x,2.65,z-1.2,1.2,.6,1.2,0xf0b51e);T.at(x,.8,z+.35,0).rx(.72);b.add('box',0,0,0,.62,.05,2.500,0xf0b51e,{g:.7});for(const s of[-1,1])b.add('box',s*.31,.08,0,.05,.18,2.5,0xd98a1e);T.at(0,0,0,0);
   const w=-12;for(const s of[-1,1])for(const q of[-1,1]){T.at(w,1.1,z+s*1.4,0).rz(q*.25);b.add('cyl',q*.05,0,0,.07,2.3,.07,0x2b6fb5);}T.at(0,0,0,0);b.add('box',w,2.2,z,.08,.08,3,0x2b6fb5);for(const s of[-.6,.6]){b.add('box',w,.5,z+s,.24,.05,.5,0x24282a);for(const q of[-.22,.22])b.add('box',w,1.35,z+s+q,.012,1.7,.012,0x9aa2a4);}}
  {const [x,z]=STALL;T.at(x,0,z,PI);for(const s of[-1,1])for(const q of[-1,1])b.add('box',s*1.25,1.15,q*.55,.07,2.3,.07,0x8a5f36);for(const s of[-1,1]){T.push().tr(0,2.42,s*.36).rx(s*.5);b.add('box',0,0,0,2.9,.04,.86,0x3c9a63,{mode:7,b:0});T.pop();}b.add('box',0,.45,.2,2.500,.9,.7,0xa87444,{mode:2});b.add('box',0,1.95,.62,2.300,.4,.04,0xfff6e3,{t:A.farm,f:2,b:.01});
   for(let c=0;c<3;c++){b.add('box',-.8+c*.8,.95,.22,.72,.12,.6,0xc79a62,{b:.02});for(let i=0;i<12;i++)b.add('lsp',-1.04+c*.8+(i%4)*.16,1.06+(i>7?.09:0),.06+(i%3)*.16,.15,.14,.15,[0xc8202a,0xe8892b,0x5c9446][c],{g:.6});}T.at(0,0,0,0);T.at(x,0,z+.42,PI);drawPerson(b,{s:0xc98f66,h:0x4b2e1c,t:0xb8433a,l:0x2b3a55,st:'cap',hat:0xd9b36a,apron:0x3c7a57,k:1.02},{});T.at(0,0,0,0);}
  // people on benches
  [[0,26.7,0,0],[4.9,32.4,-PI/2,1],[-13.3,7.75,PI,2]].forEach(([x,z,r,i])=>{T.at(x,0,z,r);drawPerson(b,[{s:0xe6b48f,h:0x9b9b9b,t:0x4d8f93,l:0x33363d,st:'short',k:.98,g:true},{s:0x7a4a2e,h:0x1a1a1e,t:0xe0a63a,l:0x2b3a55,st:'curly',k:1},{s:0xf3cfb3,h:0x8a3a1e,t:0x6b4b86,l:0x55606b,st:'bob',k:.96}][i],{sit:1});});T.at(0,0,0,0);
  seasonTown(b); moeTown(b,gb); T.at(0,0,0,0);
  b.upload();gb.upload(); }

/* ---------- moving things ---------- */
const ROUTES=[()=>[[-44,7.1],[46,7.1]],()=>[[46,6.5],[-44,6.5]],()=>[[-44,20.9],[46,20.9]],()=>[[46,21.4],[-44,21.4]],
  ()=>{const c=pickR(CROSS);return[[-40,7],[c,7],[c,21],[c*.6,25.500],[c<0?-3.6:3.6,29.400],[c<0?-4:4,34.6],[0,36.4],[c<0?4:-4,34.6],[c<0?3.6:-3.6,29.4],[-c*.6,25.5],[-c,21],[-c,7],[40,7]];},
  ()=>{const a=rnd(0,6),o=[];for(let i=0;i<30;i++){const q=a+i*.45;o.push([FOUNT[0]+Math.cos(q)*3.5,FOUNT[1]+Math.sin(q)*3.5]);}return o;}];
function newPed(any){ const mo=playing&&rival()&&Math.random()<(100-rival().share)/170,i=mo?2:Math.random()<.25?5:rint(0,4),pts=mo?[[Math.random()<.5?-44:12,20.9],[MOE[0]+rnd(-.4,.4),20.9],[MOE[0],21.95]]:ROUTES[i](),c={look:randLook(),v:rnd(1.1,1.55),pts,i:1,x:pts[0][0],z:pts[0][1],yaw:0,ph:rnd(0,6),sp:1,dog:Math.random()<.22?pickR([0xc98a45,0xf3efe6,0x3a2c22]):0};if(snowy()){c.look.tuque=pickR(TOPS);c.look.coat=true;}if(SE().hat&&Math.random()<.4){c.look.sh=SE().hat;c.look.tuque=0;c.look.st=c.look.st==='cap'?'short':c.look.st;}if(any&&i<4){c.x=rnd(-34,36);}return c; }
function newCar(lane,x,bus){return {lane,x:x===undefined?-LANES[lane][1]*62:x,v:7,top:bus?6.5:rnd(6.5,9),ty:bus?9:pickR([0,0,1,2,2,3,4]),c:pickR(CARC),ph:0,len:bus?9.4:4.4,bus,stop:bus?3.500:0};}
function resetTown(){peds=[];cars=[];const n=playing?[4,7,9][R.q]:3;for(let i=0;i<n;i++)peds.push(newPed(true));if(playing)for(const l of[0,1])for(let i=0;i<3;i++)cars.push(newCar(l,-36+i*26+rnd(0,8)));birds=[...Array(11)].map(()=>({x:FOUNT[0]+rnd(-3.4,3.4),z:26.4+rnd(-1,2.6),y:0,yaw:rnd(0,6),t:rnd(0,3),f:0}));townDirty=true;}
function stepTown(dt){
  for(const c of peds){ const [tx,tz]=c.pts[c.i],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),pd=Math.hypot(c.x-P.x,c.z-P.z); let go=1; if(c.say){c.sayT-=dt;if(c.sayT<=0)c.say=null;}
    if(pd<1.6&&!P.reg&&playing&&(P.x-c.x)*dx+(P.z-c.z)*dz>0){go=pd<.8?0:.4;if(!c.hi){c.hi=1;say(c,pickR(['Hi there!','Oh, you run the shop!','Lovely day.','Excuse me!','Your apples are the best.','Hey, neighbour!']),2.4);}c.wt=(c.wt||0)+dt;if(c.wt>1.5)go=1;}else c.wt=0;
    if(Math.abs(tz-c.z)>4&&c.z<10.6&&c.z>6&&cars.some(k=>Math.abs(k.x-c.x)<9&&k.v>2))go=0; // look before crossing
    if(d<.12+c.v*dt){if(++c.i>=c.pts.length){Object.assign(c,newPed(false));continue;}} else {const k=c.v*dt*go;c.x+=dx/d*k;c.z+=dz/d*k;c.yaw=angTo(c.yaw,Math.atan2(dx,dz),dt*5);} c.sp=lerp(c.sp,go,Math.min(1,dt*8));c.ph+=dt*c.v*5.2*go; }
  if(!playing)return; moeStep(dt);
  busT-=dt;if(busT<0){busT=rnd(45,70);if(!cars.some(c=>c.lane===0&&c.x>46))cars.push(newCar(0,62,true));}
  for(const c of cars){ const [z,dir]=LANES[c.lane]; let gap=99; const f=q=>{const g=(q-c.x)*dir;if(g>0)gap=Math.min(gap,g);};
    for(const o of cars)if(o!==c&&o.lane===c.lane){const g=(o.x-c.x)*dir;if(g>0)gap=Math.min(gap,g-(o.len+c.len)/2+2.2);}
    if(Math.abs(P.z-z)<1.9&&(P.x-c.x)*dir>-c.len/2){f(P.x-dir*(c.len/2));if(Math.abs(P.x-c.x)<c.len/2+1.4)gap=0;if(gap<4&&c.v<1){c.hk=(c.hk||0)+dt;if(c.hk>2.5){c.hk=-5;Snd.honk();}}}
    for(const p of peds)if(p.z>10&&p.z<17.6&&Math.abs(p.z-z)<2.4)f(p.x-dir*(c.len/2+.5)); if(truck&&c.lane===0&&truck.z>10.7)f(truck.x-dir*4.5);
    if(c.bus&&c.stop>0){const g=(BUSX+1-c.x)*dir;if(g>-1){gap=Math.min(gap,Math.max(0,g)+2);if(g<.5&&c.v<.6){c.stop-=dt;if(!c.off&&c.stop<2.4){c.off=1;busRiders();}}}}
    const want=Math.min(c.top,Math.max(0,(gap-2)*1.5));c.v+=clamp(want-c.v,-14*dt,3.500*dt);if(c.v<0)c.v=0;const m=c.v*dt*dir;c.x+=m;c.ph+=c.v*dt/.31;
    if(!c.wh&&Math.abs(c.x-P.x)<5&&c.v>4){c.wh=1;Snd.whoosh(Math.hypot(c.x-P.x,z-P.z));} if(Math.abs(c.x)>66){if(c.bus){c.dead=1;continue;}const o=newCar(c.lane);if(cars.some(k=>k!==c&&k.lane===c.lane&&Math.abs(k.x-o.x)<9))c.x=o.x-dir*0+(-dir)*rnd(8,16),c.v=5;else Object.assign(c,o,{wh:0});} }
  cars=cars.filter(c=>!c.dead);
  for(const b of birds){b.t-=dt;const d=Math.hypot(b.x-P.x,b.z-P.z);if(!b.f&&d<2.3){b.f=1;b.yaw=Math.atan2(b.x-P.x,b.z-P.z)+rnd(-.6,.6);if(Math.random()<.4)Snd.flap();}if(b.f){b.f+=dt;b.x+=Math.sin(b.yaw)*4*dt;b.z+=Math.cos(b.yaw)*4*dt;b.y+=2.6*dt;if(b.f>7)Object.assign(b,{x:FOUNT[0]+rnd(-3.4,3.4),z:26.4+rnd(-1,2.6),y:0,f:0});}else if(b.t<0){b.t=rnd(.5,3);b.yaw+=rnd(-1,1);b.hop=.25;}if(b.hop>0){b.hop-=dt;b.x+=Math.sin(b.yaw)*.5*dt;b.z+=Math.cos(b.yaw)*.5*dt;}}
  ambT-=dt;if(ambT<0){ambT=rnd(2.500,6);if(P.z>5.3&&S.t<1140&&S.ev!=='snow')Snd.bird(P.z>20?1:.4);}
  // glowmites: walk up to one to catch it
  const L=S.gm||(S.gm=[]);if(!P.reg)MITES.forEach((m,i)=>{if(!L.includes(i)&&Math.hypot(m[0]-P.x,m[2]-P.z)<(i===3?2.700:1.7)){L.push(i);S.cash+=500;S.d.other+=500;Snd.goal();UI.pop('Glowmite '+L.length+' of '+MITES.length);if(L.length===MITES.length){S.cash+=15000;S.d.other+=15000;S.glow=1;UI.banner('All the glowmites!','$150 and the Glowmite wall colour are yours');}else UI.toast('You found a glowmite. $5 bonus','good');save();}});
}
function drawTown(b){ const nt=R.env.night>.35,cx=R.cam.x,cz=R.cam.z,L=S.gm||[],inside=playing&&cz<4.9;
  for(const c of peds){const d=Math.hypot(c.x-cx,c.z-cz);if(d>38||d<.42||(inside&&d>22))continue;T.at(c.x,c.z>8.4&&c.z<19.200?-.12:0,c.z,c.yaw);drawPerson(b,c.look,{ph:c.ph,sp:c.sp,t:clock,wave:c.wv>clock,far:d>11});
    if(c.dog&&d<26){T.tr(.55,0,.5);const w=Math.sin(c.ph*1.6)*.45*c.sp,D=c.dog;b.add('cap',0,.34,0,.17,.2,.46,D);b.add('sph',0,.47,.27,.17,.16,.2,D);b.add('box',0,.44,.38,.08,.07,.12,D,{b:.02});b.add('sph',0,.46,.44,.035,.03,.03,0x17181a);for(const s of[-1,1]){b.add('box',s*.07,.55,.24,.045,.1,.05,D);for(const q of[-1,1]){T.push().tr(s*.055,.26,q*.15).rx(w*s*q);b.add('cap',0,-.12,0,.05,.26,.05,D);T.pop();}}T.push().tr(0,.44,-.22).rx(-.8+Math.sin(clock*9)*.12);b.add('cap',0,.09,0,.035,.2,.035,D);T.pop();}}
  for(const c of cars){if(inside&&Math.abs(c.x-cx)>26)continue;const [z,dir]=LANES[c.lane];T.at(c.x,-.12,z,dir>0?0:PI);c.bus?drawBus(b,c.ph,nt):drawCar(b,c.c,c.ty,c.ph,nt);}
  if(!inside)moeDraw(b);
  if(!inside){ for(const q of birds){const fl=q.f?Math.sin(q.f*26)*.9:0;T.at(q.x,q.y+(q.hop>0?.03:0),q.z,q.yaw);b.add('sph',0,.11,0,.1,.1,.2,0x8d97a3);b.add('sph',0,.19,.09,.07,.08,.075,0x59667a);b.add('box',0,.18,.14,.02,.018,.04,0xe0a63a);if(q.f)for(const s of[-1,1]){T.push().tr(s*.04,.14,0).rz(s*fl);b.add('box',s*.12,0,0,.22,.012,.12,0x9aa5b0);T.pop();}}
    if(cz>18){T.at(0,0,0,0);for(let i=0;i<42;i++){const k=(clock*.8+i*.137)%1,a=i*2.4,up=i%3===0,r=up?.1+k*.55:.8+k*.45,y=up?1.85+k*1.5-k*k*2:1.4-k*k*.95;b.add('lsp',FOUNT[0]+Math.cos(a)*r,y,FOUNT[1]+Math.sin(a)*r,.05,.09,.05,0xd8f2fb,{e:.25,g:1});}}
    MITES.forEach((m,i)=>{if(L.includes(i)||Math.hypot(m[0]-cx,m[2]-cz)>30)return;const y=m[1]+Math.sin(clock*2+i)*.07,k=.13+Math.sin(clock*4+i)*.012;T.at(m[0],y,m[2],clock);b.add('sph',0,0,0,k,k,k,0xc6ff3d,{e:1.6});for(let j=0;j<5;j++){const a=clock*1.6+j*1.26;b.add('lsp',Math.cos(a)*.17,Math.sin(a*1.7)*.09,Math.sin(a)*.17,.025,.025,.025,0xe6ffae,{e:1.6});}}); }
  T.at(0,0,0,0); }

/* ---------- errands around town ---------- */
/* your ad on the route 29 bus: a few more shoppers, and someone steps off at the stop each time it comes by */
function busRiders(){ if(S.busAd>=S.day&&S.phase==='open'&&S.t<1180&&people.filter(c=>c.st!=='out').length<9+S.lv){const c=spawn();c.x=BUSX+rnd(-1,1);c.z=6.7;go(c,-3.3,5.6);if(Math.random()<.5)say(c,pickR(['Saw you on the bus!','So this is the place.','That ad made me hungry.']),3);} }
const BUSCOST=6000;
const flyers=()=>S.fly&&S.fly.d===S.day?S.fly.l.length:0;
const buzz=()=>(S.d.boost?1.25:1)*(1+.04*flyers())*(S.ad>=S.day?1.2:1)*(S.busAd>=S.day?1.05:1)*(1+charm()*.01)*(1+lu('club')*.04)*shareMul()*(rival()&&S.rv.tac==='stamps'?1.1:1)*(peak()?1.12:1)*dealMul()*pipMul()*evMul();
function marketDeal(){ if(!S.mk||S.mk.d!==S.day){const o=unlocked().filter(p=>S.fx[PR[p].k]&&PR[p].k!=='freezer');S.mk={d:S.day,p:pickR(o),left:2};} return S.mk; }
const dealCost=p=>Math.round(PR[p].cost*PR[p].box*.62/25)*25;
function townTargets(t){ if(rival())t([MOE[0]-1.4,.3,21.6,MOE[0]+1.4,2.4,22.3],3.300,{k:'moe'}); NOTICE.forEach((n,i)=>t([n[0]-.6,.5,n[1]-.2,n[0]+.6,1.9,n[1]+.2],3.2,{k:'flyer',i}));t([BUSX-2.3,.3,7.1,BUSX+1.8,2.9,8.1],3.2,{k:'bus'});t([STALL[0]-1.4,0,STALL[1]-.9,STALL[0]+1.4,2,STALL[1]+.7],3.3,{k:'stall'});t([BOARD[0]-.5,.4,BOARD[1]-.3,BOARD[0]+.5,2,BOARD[1]+.3],3.3,{k:'ad'});t([CAFE[0]-1.500,.5,4.6,CAFE[0]+1.5,2.2,5.15],3.3,{k:'cafe'}); }
function townDescribe(t){ const cd=crewDescribe(t);if(cd)return cd; switch(t.k){
  case 'moe':return S.rv.spy?['Mega Moe\'s','Tomorrow\'s deal: '+short(S.rv.next),'']:['Mega Moe\'s','Peek at tomorrow\'s deal','Spy'];
  case 'flyer':return S.fly&&S.fly.d===S.day&&S.fly.l.includes(t.i)?['Your flyer is up','4% more customers today','']:['Notice board','Pin up a flyer for the shop','Pin flyer'];
  case 'stall':{const m=marketDeal();return P.hold?['Farm stand','Put your box down first','']:m.left?['Farm stand: '+PR[m.p].box+' × '+short(m.p),'Buy a box for '+$m(dealCost(m.p))+' (usually '+$m(PR[m.p].cost*PR[m.p].box)+')','Buy']:['Farm stand','Sold out. Back tomorrow!',''];}
  case 'ad':return S.ad>=S.day?['Your billboard is up','20% more customers through day '+S.ad,'']:['Billboard for rent','$45 for 3 days, 20% more customers','Rent it'];
  case 'bus':return S.busAd>=S.day?['Your ad is on the 29 bus','Riders hop off here through day '+S.busAd,'']:['Advertise on the bus',$m(BUSCOST)+' for 3 days: 5% more customers, plus a rider from every bus','Rent it'];
  case 'cafe':return S.coffee===S.day?['Mochi\'s Cozy Café',nyDay()?'Mochi wishes you a happy New Year':'You\'ve had your coffee today','']:['Mochi\'s Cozy Café','Coffee for $3: walk faster all day','Coffee']; } return null; }
function townUse(t){ const pay=c=>{if(S.cash<c){Snd.err();UI.toast('Not enough money','warn');return false;}S.cash-=c;S.d.other-=c;return true;};
  if(crewUse(t))return;
  if(t.k==='moe'){if(S.rv.spy)return;S.rv.spy=1;addXP(4);Snd.goal();UI.toast('Spotted: Moe is cutting '+short(S.rv.next)+' tomorrow','good');}
  else if(t.k==='flyer'){if(!S.fly||S.fly.d!==S.day)S.fly={d:S.day,l:[]};if(S.fly.l.includes(t.i))return;S.fly.l.push(t.i);track('fly',1);S.st.fly=Math.max(S.st.fly||0,S.fly.l.length);Snd.place(4+S.fly.l.length*2);UI.toast('Flyer '+S.fly.l.length+' of '+NOTICE.length+' up. More people will drop by','good');addXP(2);townDirty=true;}
  else if(t.k==='stall'){const m=marketDeal();if(P.hold||!m.left)return;const c=dealCost(m.p);if(S.cash<c){Snd.err();UI.toast('Not enough money','warn');return;}S.cash-=c;S.d.orders+=c;m.left--;track('farm',1);P.hold={p:m.p,n:PR[m.p].box,exp:S.day+PR[m.p].life,warm:0};Snd.cash();UI.toast('Fresh from the farm. Carry it back to the shop','good');}
  else if(t.k==='ad'){if(S.ad>=S.day||!pay(4500))return;S.ad=S.day+2;Snd.goal();UI.banner('You\'re on a billboard!','20% more customers for 3 days');townDirty=true;}
  else if(t.k==='bus'){if(S.busAd>=S.day||!pay(BUSCOST))return;S.busAd=S.day+2;busT=Math.min(busT,4);Snd.goal();UI.banner('You\'re on the bus!','Watch for the 29. Riders will hop off to visit you');}
  else if(t.k==='cafe'){if(S.coffee===S.day||!pay(300))return;S.coffee=S.day;Snd.goal();if(nyDay())nyMochi();else UI.toast('Mochi hands you a coffee. You feel quick on your feet','good');}
  save(); }
function townMap(){ const X=x=>(x+30)*5.6,Z=z=>(z+7)*5.6,r=(x0,z0,x1,z1,c,rx)=>`<rect x="${X(x0)}" y="${Z(z0)}" width="${(x1-x0)*5.6}" height="${(z1-z0)*5.6}" fill="${c}" rx="${rx||0}"/>`,tx=(s,x,z,c,q)=>`<text x="${X(x)}" y="${Z(z)}" fill="${c||'#fff6e3'}" font-size="${q||11}" font-weight="700" text-anchor="middle">${s}</text>`,dot=(x,z,c,l)=>`<circle cx="${X(x)}" cy="${Z(z)}" r="8" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${X(x)}" y="${Z(z)+4}" fill="#fff" font-size="11" font-weight="800" text-anchor="middle">${l}</text>`;
  const f=S.fly&&S.fly.d===S.day?S.fly.l:[]; return `<svg viewBox="0 0 342 276" style="width:100%;border-radius:14px;display:block;margin-bottom:12px" role="img" aria-label="Map of the neighbourhood">${r(-30,-7,32,43,'#d8d0bd')}${r(-30,8.3,32,19.3,'#54575b')}${CROSS.map(c=>r(c-1.4,8.6,c+1.4,19,'#e8e4d6')).join('')}${r(-14.2,22.3,14.2,42.500,'#7fa95c',8)}<circle cx="${X(0)}" cy="${Z(32)}" r="24" fill="#dccba4"/><circle cx="${X(0)}" cy="${Z(32)}" r="11" fill="#5aa5c4"/>${r(-21.2,-5,-12.6,5,'#2b5a78',3)}${r(-12.4,-5,-5.2,5,'#a04e6d',3)}${r(-5,-5,S.up.expand?10:5,5,'#1f6b45',3)}${S.up.expand?'':r(5.2,-5,10,5,'#8c7f72',3)}${r(10.2,-5,17.4,5,'#3c7a57',3)}${r(17.6,-5,26.4,5,'#4b3f68',3)}${tx('Laundry',-16.9,.5)}${tx('Mochi\'s',-8.8,.5)}${tx('Fresh Out',0,.5,'#ffcf4a',12)}${tx('Books',13.8,.5)}${tx('Arcade',22,.5)}${tx('Maple Lane Park',-4.500,40.800,'#24401c')}${NOTICE.map((n,i)=>dot(n[0],n[1],f.includes(i)?'#1f6b45':'#d6382c','F')).join('')}${dot(STALL[0],STALL[1],'#e08a1e','M')}${dot(BOARD[0]+1,BOARD[1]+1,'#2b6fb5','B')}${dot(-9.6,6,'#a04e6d','C')}${dot(BUSX,8,'#54575b','A')}${nyMap(X,Z)}<g transform="translate(${X(clamp(isUp(P.x)?P.x-UX:P.x,-29,31))} ${Z(clamp(P.z,-5,42))}) rotate(${180-P.yaw*180/PI})"><path d="M0-11L7 7L0 3L-7 7Z" fill="#ffcf4a" stroke="#20281f" stroke-width="2"/></g></svg>`; }
function townTab(){ const m=marketDeal(),L=(S.gm||[]).length,li=(l,c,n,d,ok)=>`<div class="ur"><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${c};color:#fff;display:grid;place-items:center;font-weight:800">${l}</span><div><b>${n}</b><small>${d}</small></div>${ok?'<b style="color:var(--green)">Done</b>':''}</div>`;
  return rivalCard()+townMap()+'<p>The clock is stopped before you open, so mornings are a good time to walk around.</p><h3>Partner shops</h3>'+dealRows()+'<h3>Around town</h3>'+li('F','#d6382c','Flyers: '+flyers()+' of '+NOTICE.length+' up','Each one brings 4% more customers today.',flyers()===NOTICE.length)+li('M','#e08a1e','Farm stand in the park',m.left?PR[m.p].n+' at '+$m(dealCost(m.p))+' a box, '+m.left+' left today.':'Sold out for today.',!m.left)+li('B','#2b6fb5','Billboard','$45 puts your shop up there for 3 days. 20% more customers.',S.ad>=S.day)+li('A','#54575b','Bus ad',$m(BUSCOST)+' at the bus stop puts your sign on the 29 for 3 days. 5% more customers, and a rider hops off every time it stops.',S.busAd>=S.day)+li('C','#a04e6d','Mochi\'s Cozy Café','A $3 coffee makes you walk faster all day.',S.coffee===S.day)+li('G','#6d9a12','Glowmites: '+L+' of '+MITES.length,'Little green lights are hiding around the block. Find them all for $150 and a secret wall colour.',L===MITES.length); }
