/* Fresh Out - snack machines: one downstairs and one upstairs, both from level 12. Shoppers buy from them by themselves.
   One refill box fills a machine for a whole day. S.vd: how many snacks each machine has left */
'use strict';
const VMAX=18, VLOW=6, UPK=k=>k==='gift'||k==='snackup', VK=k=>k==='snack'||k==='snackup';
const vends=()=>fxList().filter(f=>VK(f.k)), vendN=k=>(S.vd&&S.vd[k])||0, vendUse=()=>S.fx.snack>0||S.fx.snackup>0;
const vendSet=(k,n)=>{(S.vd=S.vd||{})[k]=clamp(n,0,VMAX);dirty=true;};
const vendLow=()=>vends().filter(f=>vendN(f.k)<=VLOW).length;
/* what one shopper spends: mostly $5 to $12, now and then snacks for a whole team */
function vendPay(){ const r=Math.random(); return 100*(r<.7?rint(5,12):r<.92?rint(13,25):rint(30,60)); }
/* a free place along a wall, best ones first */
function vendSpot(k){ const u=k==='snackup',ox=u?UX:0,x1=u?9.99:roomX1(),d=FX[k].d/2+.02,go2=[]; for(let z=-1;z<=3.6;z+=.3)go2.push([ox+X0+d,z,PI/2]); for(let z=3.4;z>-4.4;z-=.3)go2.push([ox+x1-d,z,-PI/2]); for(let z=-1.3;z>-4.4;z-=.3)go2.push([ox+X0+d,z,PI/2]); for(let x=X0+.6;x<x1-.6;x+=.3)go2.push([ox+x,Z0+d,0]);
  return go2.find(q=>!placeOK(k,0,q[0],q[1],q[2]))||null; }
function vendFill(f,b){ if(vendN(f.k)>=VMAX)return 'full'; vendSet(f.k,VMAX);b.n=0;track('vfill',1);return 'ok'; }
/* a shopper who is done with their list sometimes stops for a snack */
function vendTry(c){ if(c.vn||c.thief||c.insp||c.pick)return false; const u=isUp(c.x),m=vends().find(f=>UPK(f.k)===u);if(!m)return false; c.vn=1; if(Math.random()>(u?.36:.18))return false; const o=people.filter(q=>q!==c&&q.st==='vend');if(o.length>1)return false;
  c.vs=o.length?-o[0].vs:Math.random()<.5?1:-1;const [x,z]=loc(m,c.vs*.3,m.F.d/2+.5); c.vm=m;c.vt=0;c.st='vend';go(c,x,z);return true; }
function vendStep(c,dt){ if(!walk(c,dt))return; const m=c.vm;c.yaw=angTo(c.yaw,m.r+PI,dt*8);c.reach=Math.min(1,(c.reach||0)+dt*4);c.vt+=dt;if(c.vt<1.7)return;
  if(vendN(m.k)>0){ const a=vendPay(),near=playing&&isUp(P.x)===isUp(c.x)&&!P.reg; vendSet(m.k,vendN(m.k)-1);S.cash+=a;S.d.vend=(S.d.vend||0)+a;c.stars+=.1;track('vend',1); if(near){UI.pop('+'+$m(a).replace('.00',''));Snd.take(c);} say(c,a>=3000?'Snacks for the whole team!':pickR(['Snack time!','Ooh, chips!','I needed this.','Cold drink, yes!']),2.2);
    if(vendN(m.k)===0)UI.toast('Your '+FXN[m.k].toLowerCase()+' is empty. Order a refill','warn'); }
  else say(c,'Aw, it\'s empty.',2.4,true); nextErrand(c); }

/* ---------- how it looks ---------- */
function vendArt(){ const A=(n,w,h,f)=>Atlas.add(n,w,h,f), ln=(g,c,w)=>{g.strokeStyle=c;g.lineWidth=w;};
  A('vtop',300,58,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);txt(g,'SNACK STOP',w/2,h*.54,44,'#c2321f',0,w*.92);});
  A('vside',100,208,(g,w,h)=>{g.fillStyle='#c2321f';g.fillRect(0,0,w,h);g.fillStyle='#ffcf4a';g.beginPath();g.moveTo(0,h*.62);g.bezierCurveTo(w*.4,h*.5,w*.6,h*.74,w,h*.58);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.save();g.translate(w/2,h*.47);g.rotate(-.12);g.fillStyle='#dfe6ea';ln(g,INK,4);g.beginPath();g.roundRect(-27,-52,54,104,9);g.fill();g.stroke();g.fillStyle='#1f8a5b';g.fillRect(-25,-36,50,72);txt(g,'FIZZ',0,-8,22,'#fff',0,46);txt(g,'POP',0,16,22,'#ffe14a',0,46);g.restore();txt(g,'Ice cold',w/2,h*.13,27,'#fff6e3',0,w*.9);txt(g,'& crunchy',w/2,h*.86,24,'#7a1f14',0,w*.9);});
  A('vpad',60,150,(g,w,h)=>{g.fillStyle='#20262b';g.fillRect(0,0,w,h);g.fillStyle='#8df0b0';g.fillRect(6,7,w-12,24);txt(g,'READY',w/2,20,14,'#12241c',FB,w-16);for(let y=0;y<4;y++)for(let x=0;x<3;x++){g.fillStyle='#e9e2d2';g.beginPath();g.roundRect(7+x*16,40+y*15,13,11,2);g.fill();}g.fillStyle='#ffcf4a';g.beginPath();g.roundRect(8,106,w-16,15,3);g.fill();txt(g,'TAP',w/2,114,11,'#2b1720',FB,30);g.fillStyle='#0d1012';g.fillRect(w/2-3,128,6,15);});
  const lab=(n,bg,t,c,f)=>A(n,52,66,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);f&&f(g,w,h);txt(g,t,w/2,h*.34,20,c,0,w*.9);});
  lab('vch1','#f0a01e','Nacho','#7a1f14',(g,w,h)=>{for(const[x,y,r]of[[16,46,.3],[34,48,-.4],[26,54,.9]]){g.save();g.translate(x,y);g.rotate(r);g.fillStyle='#ffd76a';ln(g,'#b8641a',2);g.beginPath();g.moveTo(0,-10);g.lineTo(11,8);g.lineTo(-11,8);g.closePath();g.fill();g.stroke();g.restore();}});
  lab('vch2','#2f8f58','Salty','#fff6e3',(g,w,h)=>{for(const[x,y]of[[16,46],[34,45],[26,54]]){g.fillStyle='#ffe08a';ln(g,'#b98a2a',2);g.beginPath();g.ellipse(x,y,11,7,.3,0,7);g.fill();g.stroke();}});
  lab('vcan','#7a3b8f','Pebbles','#ffe14a',(g)=>{['#e23b3b','#4ad06a','#3b8ad9','#ffcf4a','#f08a1c','#e23b3b'].forEach((c,i)=>disc(g,11+(i%3)*15,43+(i/3|0)*13,6,c));});
  lab('vbar','#5a2f1a','Cocoa','#ffcf4a',(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,h*.58,w,h*.2);txt(g,'crisp',w/2,h*.69,13,'#5a2f1a',FB,w*.7);});
  A('vout',150,52,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);ln(g,'#c2321f',6);g.strokeRect(5,5,w-10,h-10);txt(g,'SOLD OUT',w/2,h*.54,27,'#c2321f',0,w*.8);});
  A('vwat',60,40,(g,w,h)=>{g.fillStyle='#2f86b5';g.fillRect(0,0,w,h);txt(g,'Maple',w/2,h*.36,16,'#fff',0,w*.8);txt(g,'spring',w/2,h*.72,13,'#d8f2ff',FB,w*.7);});
  /* labels for the Corner Laundry things */
  A('lblS',70,64,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);for(const[x,y,r]of[[12,12,7],[60,16,9],[52,52,8],[10,50,6]])disc(g,x,y,r,'#a9dcf5');txt(g,'Corner',w/2,h*.36,17,'#2b5a78',0,w*.86);txt(g,'SOAP',w/2,h*.66,20,'#d92f25',0,w*.8);});
  A('lblC',60,60,(g,w,h)=>{g.fillStyle='#fff6e3';g.fillRect(0,0,w,h);for(const[x,y,r]of[[20,24,10],[32,18,12],[43,25,9]])disc(g,x,y,r,'#c9d8f5');txt(g,'Cloudy',w/2,h*.76,17,'#6b3a9c',0,w*.86);});
  Atlas.late();
  A('bxrefill',100,100,(g,w,h)=>{g.fillStyle='#ffcf4a';g.fillRect(0,0,w,h);ln(g,INK,3);const r=(c,...q)=>{g.fillStyle=c;g.beginPath();g.roundRect(...q);g.fill();g.stroke();};r('#c2321f',12,18,20,46,5);r('#2f8f58',37,12,28,52,4);r('#5a2f1a',70,22,18,42,3);g.fillStyle='rgba(255,255,255,.92)';g.fillRect(0,76,w,24);txt(g,'snack refill',w/2,89,17,'#2a2a24',0,w*.9);}); }
/* rows from the top: chips, chips, chocolate and candy, cans, water. They empty from the bottom up */
function drawVend(b,gb,f){ const F=f.F,w=F.w,d=F.d,h=F.h,A=Atlas.r,body=0xc2321f,n=vendN(f.k),show=Math.ceil(n/VMAX*20),lw=w*.7,lx=-w/2+.05+lw/2; T.at(f.x,0,f.z,f.r);
  b.add('box',0,h/2,-d/2+.03,w,h,.06,body);for(const s of[-1,1])b.add('box',s*(w/2-.025),h/2,0,.05,h,d,body,{b:.012,g:.5});b.add('box',0,.05,0,w-.06,.1,d-.05,0x2b1720);b.add('box',0,h-.12,0,w,.24,d,body,{b:.02,g:.5});b.add('box',0,.31,0,w-.04,.42,d-.02,body,{b:.012,g:.5});
  b.add('box',0,h-.12,d/2+.006,w-.08,.17,.012,0xffffff,{t:A.vtop,f:2,e:.45,b:0});for(const s of[-1,1]){T.push().tr(s*(w/2+.003),h/2,0).ry(s*PI/2);b.add('box',0,0,0,d-.06,h-.2,.004,0xffffff,{t:A.vside,f:2,b:0});T.pop();}
  b.add('box',lx,1.07,-d/2+.07,lw,1.1,.01,0xfff4dc,{e:.35,b:0});b.add('box',lx,1.6,d/2-.1,lw-.04,.02,.05,0xfff1d2,{e:.8,b:0});
  /* the pick-up flap, and the panel with the screen, buttons, card reader and coin slot */
  b.add('box',lx,.33,d/2+.004,lw-.06,.2,.016,0x1b1f22,{b:.01});b.add('box',lx,.36,d/2+.016,lw-.12,.11,.012,0x59636a,{g:.8,b:.01});b.add('box',lx+lw/2+.02,1.07,.0,.03,1.12,d-.01,0x7a1f14,{b:.004});
  const px=w/2-.115;b.add('box',px,1.07,d/2-.03,.2,1.12,.05,0x8f2417,{b:.008});b.add('box',px,1.17,d/2+.004,.165,.43,.012,0xffffff,{t:A.vpad,f:2,e:.2,b:0});b.add('box',px,.72,d/2+.004,.1,.07,.02,0xb9bfc0,{g:.9,b:.008});
  const Z=d/2-.17,cw=lw/4;let i=0; for(let r=4;r>=0;r--){const y=1.42-r*.212;b.add('box',lx,y-.014,Z-.03,lw-.02,.018,.34,0xaeb6ba,{g:.7,b:0});b.add('box',lx,y-.02,d/2-.03,lw-.02,.036,.01,0xfffaf0,{b:0});
    for(let c=0;c<4;c++){const x=lx+(c-1.5)*cw;b.add('box',x,y-.02,d/2-.024,.05,.024,.004,r%2?0xffcf4a:0x4ad06a,{b:0});if(i++<20-show)continue;
      if(r<2)b.add('box',x,y+.077,Z,.115,.152,.05,0xffffff,{t:(c+r)%2?A.vch2:A.vch1,f:2,b:.015});
      else if(r===2)b.add('box',x,y+.066,Z,c<2?.07:.1,.13,.03,0xffffff,{t:c<2?A.vbar:A.vcan,f:2,b:.008});
      else if(r===3){b.add('cyl',x,y+.064,Z,.074,.128,.074,[0xd3202f,0x1f9a4c,0xd3202f,0xf08a1c][c],{g:.8});b.add('cyl',x,y+.13,Z,.066,.008,.066,0xdfe6ea,{g:.9});}
      else {b.add('cap',x,y+.068,Z,.07,.136,.07,0xa8dcf2,{g:.9});b.add('cyl',x,y+.066,Z,.073,.05,.073,0x2f86b5);b.add('cyl',x,y+.146,Z,.034,.022,.034,0xffffff);} } }
  if(!n){T.push().tr(lx,1.2,d/2+.004).rz(-.08);b.add('box',0,0,0,.42,.145,.006,0xffffff,{t:A.vout,f:2,b:0});T.pop();}
  if(gb)gb.add('box',lx,1.07,d/2-.004,lw,1.1,.006,0xe8f6ff,{g:1,b:0}); }
/* standing at the machine */
function vendDescribe(t){ if(!t||t.k!=='body'||!VK(t.f.k))return null; const n=vendN(t.f.k),H=P.hold,mv=!H&&moveOf(t); if(H&&H.p==='refill')return n>=VMAX?['Snack machine','It is already full','']:['Snack machine · '+n+' of '+VMAX+' left','One box fills it for the whole day','Refill'];
  if(H)return['Snack machine',short(H.p)[0].toUpperCase()+short(H.p).slice(1)+' can\'t go in here',''];
  if(!n&&!P.reg&&!inBoxes('refill')){vadAsk();return['Snack machine · empty',vadOn(t.f.k)?'Watch an ad: fill it now':'Order a refill','Fill it'];}
  return[n?'Snack machine · '+n+' of '+VMAX+' left':'Snack machine · empty',mv?'Tap Move to put it somewhere else':n>VLOW?'Shoppers use it by themselves':inBoxes('refill')+inStore('refill')?'Bring it your refill box':onWay('refill')?'A refill is on the way':'Order a snack refill on your tablet','']; }
function vendUseIt(t,first){ if(t&&t.k==='body'&&VK(t.f.k)&&!P.hold&&!vendN(t.f.k)&&!inBoxes('refill')){if(first)vendCard(t.f.k);return true;} if(!t||t.k!=='body'||!VK(t.f.k)||!P.hold||P.hold.p!=='refill')return false; if(first){if(vendFill(t.f,P.hold)==='ok'){P.hold=null;P.place=1;Snd.crumple();UI.toast('Snack machine is full for the day','good');addXP(3);}else Snd.err();} return true; }
