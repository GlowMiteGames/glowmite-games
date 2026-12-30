/* Fresh Out - everything on wheels: the cars and taxis, the 29 bus, the supply truck and your own vans.
   All face +x with their wheels on y 0. near: close enough to see the small parts */
'use strict';
const VDK=0x1c1f22, VCH=0xc3ccd0, vNear=(x,z,d=26)=>Math.hypot(x-R.cam.x,z-R.cam.z)<(R.q?d:d*.5);
/* a turned wheel. al: five-spoke alloy, otherwise a steel wheel with holes and nuts. The y axis points out of the side it is on */
function vWheel(b,x,y,s,z,D,W,ph,al,near){ T.push().tr(x,y,s*z).rx(PI/2);b.add('cyl',0,0,0,D,W,D,0x17181a,{g:.2});const o=s*W/2,q=(k,h,w,d,c,g)=>b.add('cyl',0,o+s*h,0,w,k,d||w,c,{g:g===undefined?.8:g});
  if(!near){q(.02,0,D*.6,0,VCH);T.ry(-(ph||0));b.add('box',0,o+s*.012,0,D*.5,.004,D*.08,0x555b5e);b.add('box',0,o+s*.012,0,D*.08,.004,D*.5,0x555b5e);T.pop();return;}
  b.add('rim',0,o,0,D*.9,.016,D*.9,0x2b2d30,{g:.1});b.add('rim',0,o+s*.004,0,D*.7,.03,D*.7,VCH,{g:.95}); T.ry(-(ph||0));
  if(al){q(.012,0,D*.64,0,0x24282b,.3);for(let i=0;i<5;i++){T.push().ry(i*PI*.4);b.add('box',D*.17,o+s*.008,0,D*.3,.022,D*.085,VCH,{b:.006,g:.95});T.pop();}q(.03,.01,D*.15,0,VCH);q(.034,.011,D*.07,0,0x3a4044);}
  else{q(.016,0,D*.64,0,0xaab3b7);for(let i=0;i<6;i++){const a=i*PI/3;b.add('cyl',Math.cos(a)*D*.23,o+s*.006,Math.sin(a)*D*.23,D*.085,.012,D*.085,0x26292c);b.add('cyl',Math.cos(a+.5)*D*.105,o+s*.02,Math.sin(a+.5)*D*.105,D*.03,.025,D*.03,0x6b7378);}q(.05,.01,D*.13,0,0x8d989a);} T.pop(); }
/* the dark gap over a wheel, with a lip in the body colour */
function vArch(b,x,y,s,z,D,c){ T.push().tr(x,y,s*z).rx(PI/2);b.add('hdisc',0,0,0,D*1.17,.014,D*1.17,0x0e1012,{g:0});b.add('arch',0,s*.012,0,D*1.32,.03,D*1.32,c,{g:.6});T.pop(); }
const vLine=(b,x,y,s,z,w,h,c)=>b.add('box',x,y,s*z,w,h,.008,c,{b:0,g:.2});
function vMirror(b,x,y,s,z,c,k=1){ b.add('box',x,y-.03*k,s*(z-.05*k),.05*k,.035*k,.14*k,VDK,{b:.01});b.add('box',x,y+.02*k,s*(z+.05*k),.12*k,.13*k,.2*k,c,{b:.035*k,g:.8});b.add('box',x-.062*k,y+.02*k,s*(z+.05*k),.006,.095*k,.155*k,0xa9c2cc,{b:.002,g:1}); }
/* a lamp: chrome housing, round lens and an amber turn light beside it */
function vLamp(b,x,y,s,z,h,w,on){ b.add('box',x,y,s*z,.12,h,w,0xb9c4c9,{b:.035,g:1});for(const q of[-1,1])b.add('sph',x+.045,y,s*z+q*w*.24,.05,h*.72,w*.38,0xfff6d8,{e:on?1.1:.14,g:1}); }

function drawCar(b,col,ty,ph,on,near=true){ // ty: 0 sedan 1 suv 2 hatch 3 taxi 4 van
  const L=[4.4,4.5,3.8,4.4,4.7][ty],h=[.5,.62,.52,.5,.72][ty],c=ty===3?0xf0b51e:col,cb=[[-.3,2.75,.56],[-.45,3.35,.66],[-.45,2.6,.6],[-.3,2.75,.56],[-.55,3.6,.86]][ty],G={g:.9,b:.13},y0=.27,cy=y0+h+.1,cl=dim(c,.42),tall=ty===1||ty===4,F=L/2,B=-L/2,[cx,cw,ch]=cb;
  b.add('box',0,y0+h/2,0,L,h,1.76,c,G);b.add('box',-.02,y0+h+.02,0,L-.28,.2,1.62,c,{g:.95,b:.09});b.add('box',0,y0+.05,0,L-.5,.16,1.6,VDK);
  b.add('trap',cx,cy+ch/2,0,cw,ch,1.54,0x1c262c,{g:1});b.add('box',cx,cy+ch+.01,0,cw*.69,.055,1.3,c,{g:.9,b:.025});
  for(const x of tall?[-.2,.13]:[-.02])b.add('trap',cx+x*cw,cy+ch/2,0,.12,ch+.01,1.565,c,{g:.8});
  for(const s of[-1,1]){b.add('box',s*(L/2-.02),y0+.1,0,.17,.2,1.64,tall?VDK:dim(c,.93),{b:.05,g:.5});
    for(const q of[-1,1]){if(near)vArch(b,q*L*.31,.31,s,.878,.62,c);vWheel(b,q*L*.31,.31,s,.785,.62,.24,ph,ty!==4,near);}
    if(!near){b.add('box',cx+cw*.36,cy+.1,s*.9,.12,.1,.16,c,{b:.03,g:.8});b.add('box',F-.05,y0+h*.62,s*.62,.12,.15,.36,0xfff6d8,{e:on?1:.12,b:.04,g:1});}
    b.add('box',B+.05,y0+h*.65,s*.64,.12,.14,.32,0xc81e1e,{e:on?.7:.08,b:.04,g:1}); }
  b.add('box',F+.068,y0+.1,0,.02,.11,.4,0xf3f3ea,{b:.004});b.add('box',B-.012,y0+.33,0,.03,.12,.42,0xf3f3ea,{b:.004});
  if(ty===3)b.add('box',cx,cy+ch+.1,0,.24,.14,.62,0xfff6d8,{t:Atlas.r.taxi,f:1,e:on?.7:.1,b:.02});
  if(!near)return;
  const xf=cx+cw*.34,xm=cx-cw*.02,xr=Math.max(cx-cw*.35,B+L*.19+.4),wy=y0+h*.62;
  for(const s of[-1,1]){ /* doors, handles, trim, mirrors and lamps */
    for(const x of[xf,xm,xr])vLine(b,x,y0+h*.5+.02,s,.879,.012,h*.72,cl);vLine(b,(xf+xr)/2,y0+h*.13,s,.875,xf-xr,.012,cl);vLine(b,-.02,y0+h*.6,s,.88,L*.88,.008,dim(c,.72));
    for(const x of[xm+.16,xr+.16])b.add('box',x,y0+h*.8,s*.878,.17,.032,.035,ty===3?VDK:VCH,{b:.012,g:.9});
    b.add('box',cx,cy+.012,s*.775,cw*.96,.022,.02,VCH,{b:.004,g:1});b.add('box',0,y0+.075,s*.862,L*.36,.06,.04,VDK,{b:.012});
    vMirror(b,cx+cw*.37,cy+.09,s,.86,c);vLamp(b,F-.045,wy,s,.62,.15,.36,on);b.add('box',F-.13,wy-.01,s*.852,.13,.07,.05,0xf28a1c,{b:.015,g:.9,e:on?.35:.05});
    b.add('box',F+.055,y0+.1,s*.6,.03,.08,.16,0x15181a,{b:.01});b.add('sph',F+.068,y0+.1,s*.6,.03,.06,.09,0xf4f1e2,{g:1});
    b.add('box',B-.008,y0+h*.65,s*.52,.02,.07,.07,0xf4f4ee,{b:.006,g:1});b.add('box',B-.062,y0+.1,s*.66,.015,.035,.18,0xb01818,{b:.004,g:.8});
    b.add('box',cx+cw*.487,cy+.045,s*.3+.08,.022,.018,.52,0x101214,{b:.004});b.add('box',(cx+cw/2+F)/2+.02,y0+h+.122,s*.62,F-cx-cw/2-.16,.006,.01,cl,{b:0}); }
  /* grille, badges, exhaust, fuel cap, boot and roof */
  b.add('box',F-.005,wy,0,.05,.15,.8,0x14181a,{b:.02,g:.6});for(const q of[-.04,0,.04])b.add('box',F+.02,wy+q,0,.014,.014,.74,VCH,{b:.004,g:1});b.add('sph',F+.032,wy,0,.02,.09,.12,VCH,{g:1});
  b.add('box',cx+cw/2+.06,y0+h+.123,0,.1,.008,1.24,VDK,{b:0});b.add('box',B-.004,y0+h*.93,0,.012,.012,1.3,cl,{b:0});b.add('box',B-.016,y0+.42,0,.025,.03,.3,VCH,{b:.008,g:1});b.add('sph',B-.006,y0+h*.84,0,.02,.06,.09,VCH,{g:1});
  T.push().tr(B-.05,y0-.03,.5).rz(PI/2);b.add('cyl',0,0,0,.075,.16,.075,0x9aa4a8,{g:.9});b.add('cyl',0,.004,0,.052,.162,.052,0x0c0d0e);T.pop();vLine(b,-L*.31+.02,y0+h*.86,1,.872,.15,.008,cl);b.add('box',-L*.31+.42,y0+h*.8,.88,.13,.12,.006,dim(c,.88),{b:.003});
  b.add('box',cx-cw*.28,cy+ch+.065,0,.17,.055,.035,c,{b:.012,g:.8});b.add('box',cx-cw*.36,cy+ch-.03,0,.03,.025,.3,0xc81e1e,{b:.008,e:on?.6:.05});
  if(tall)for(const s of[-1,1]){b.add('box',cx,cy+ch+.095,s*.56,cw*.62,.03,.035,VCH,{b:.01,g:.9});for(const q of[-1,1])b.add('box',cx+q*cw*.28,cy+ch+.055,s*.56,.07,.06,.035,VDK,{b:.01});}
  if(ty===1)for(const q of[-.16,.16])b.add('box',cx+q*cw,cy+ch+.11,0,.05,.025,1.16,VDK,{b:.008});
  if(ty===3)for(const s of[-1,1])for(let i=0;i<12;i++)b.add('box',xr+.06+i*(xf-xr-.12)/11.5,y0+h*(i%2?.38:.24),s*.881,(xf-xr)/12,h*.14,.006,VDK,{b:0}); }

/* the lights on the front say where it goes. On New Year's Day they say something nicer, every year, then it is the 29 again */
const BUSTO='Harbourfront', busSign=()=>{const t=today();return t.getMonth()===0&&t.getDate()===1;};
/* the Crunchwave ad: a bag bursting open and chips riding the wave. Squeezed flat on the sheet, stretched back on the bus */
function chipAd(g,w,h){ const chip=(x,y,r,a,k=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(1,k*.78);const p=()=>{g.beginPath();for(let i=0;i<=40;i++){const t=i*Math.PI/20,q=r*(1+Math.sin(t*3+a*2)*.05);g.lineTo(Math.cos(t)*q,Math.sin(t)*q);}g.closePath();};
    g.save();g.translate(3,5);p();g.fillStyle='#5a1f0a55';g.fill();g.restore();p();const l=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.1);l.addColorStop(0,'#fff0a6');l.addColorStop(.55,'#ffcb45');l.addColorStop(1,'#e8932a');g.fillStyle=l;g.fill();g.save();p();g.clip();g.lineWidth=r*.09;for(let i=-3;i<4;i++){g.strokeStyle=i%2?'#d9862688':'#fff3b8aa';g.beginPath();g.moveTo(-r*1.1,i*r*.29);g.quadraticCurveTo(0,i*r*.29+r*.17,r*1.1,i*r*.29);g.stroke();}g.restore();p();g.lineWidth=2.4;g.strokeStyle='#7a3410';g.stroke();g.fillStyle='#b5581c';for(let i=0;i<4;i++){g.beginPath();g.arc(Math.cos(i*1.9+a)*r*.5,Math.sin(i*2.3)*r*.5,r*.045,0,7);g.fill();}g.restore();};
  const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#1a5fb4');l.addColorStop(.55,'#1f8fe0');l.addColorStop(1,'#ffb52a');g.fillStyle=l;g.fillRect(0,0,w,h);
  /* sunburst behind the bag, then the wave */
  g.save();g.translate(w*.81,h*.55);for(let i=0;i<18;i++){g.fillStyle=i%2?'#ffd04a':'#ffa21f';g.beginPath();g.moveTo(0,0);g.arc(0,0,h*1.25,i*Math.PI/9,(i+1)*Math.PI/9);g.fill();}g.restore();
  for(const [y,c]of[[0,'#0f3f86'],[.07,'#1a6fd0'],[.15,'#eaf7ff']]){g.fillStyle=c;g.beginPath();g.moveTo(w*(.72-y*.4),0);g.bezierCurveTo(w*(.60-y*.3),h*.28,w*(.80-y*.3),h*.52,w*(.66-y*.25),h);g.lineTo(0,h);g.lineTo(0,0);if(c==='#eaf7ff'){g.lineWidth=6;g.strokeStyle=c;g.beginPath();g.moveTo(w*.655,0);g.bezierCurveTo(w*.55,h*.28,w*.75,h*.52,w*.615,h);g.stroke();}else g.fill();}
  /* the real bag from the shelf */
  const q=Atlas.px.chips,bh=h*1.02,bw=bh*q[2]/q[3];g.save();g.translate(w*.83,h*.56);g.rotate(.16);g.fillStyle='#5a1f0a66';g.fillRect(-bw/2+6,-bh/2+7,bw,bh);g.drawImage(Atlas.g.canvas,q[0],q[1],q[2],q[3],-bw/2,-bh/2,bw,bh);g.lineWidth=3;g.strokeStyle='#2b1720';g.strokeRect(-bw/2,-bh/2,bw,bh);g.fillStyle='#ffffff40';g.beginPath();g.moveTo(-bw*.42,-bh/2);g.lineTo(-bw*.25,-bh/2);g.lineTo(-bw*.33,bh/2);g.lineTo(-bw*.46,bh/2);g.fill();g.restore();
  chip(w*.695,h*.25,h*.17,-.5);chip(w*.70,h*.78,h*.2,.35);chip(w*.945,h*.2,h*.15,.8,.8);chip(w*.965,h*.74,h*.18,-.3);chip(w*.625,h*.52,h*.105,1.1,.7);g.fillStyle='#ffcb45';for(let i=0;i<14;i++){g.beginPath();g.arc(w*(.63+((i*23)%36)/100),h*((i*53%90)/100+.05),2+i%3,0,7);g.fill();}
  /* the words */
  g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';const put=(t,x,y,z,W,c,o,f)=>{g.font=z+'px '+f;const m=g.measureText(t).width;if(m>W){z*=W/m;g.font=z+'px '+f;}g.lineWidth=z*.2;g.strokeStyle=o;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);};g.save();g.translate(w*.03,h*.42);g.rotate(-.025);put('Crunchwave',4,5,h*.56,w*.55,'#0a2a5c','#0a2a5c',SFONT.lil);put('Crunchwave',0,0,h*.56,w*.55,'#ffd23a','#0a2a5c',SFONT.lil);g.restore();put('Hear the crunch!',w*.035,h*.82,h*.22,w*.36,'#ffffff','#0a2a5c',SFONT.lil);
  g.fillStyle='#d6382c';g.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,z=h*(i%2?.15:.2);g.lineTo(w*.525+Math.cos(a)*z*1.25,h*.8+Math.sin(a)*z);}g.fill();g.textAlign='center';g.font=h*.14+'px '+SFONT.lil;g.fillStyle='#fff6e3';g.fillText('NEW!',w*.525,h*.81);g.textAlign='left'; }
function busAtlas(){ Atlas.add('chipad',660,96,(g,w,h)=>{g.scale(1,h/143);chipAd(g,w,143);}); const led=(n,f)=>Atlas.add(n,400,58,(g,w,h)=>{f(g,w,h);g.globalCompositeOperation='destination-out';g.fillStyle='#0006';for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h);for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);g.globalCompositeOperation='source-over';});
  led('bus29',(g,w,h)=>{txt(g,'29',w*.1,h*.54,54,'#ffd23a',0,w*.18);txt(g,BUSTO,w*.6,h*.54,46,'#ffb52a',0,w*.74);});
  led('busny',(g,w,h)=>{txt(g,'Happy New Year!',w/2,h*.54,48,'#ffd23a',0,w*.84);for(const x of[.035,.965]){g.fillStyle='#ff7a3a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5:12;g.lineTo(w*x+Math.cos(a)*r,h*.5+Math.sin(a)*r);}g.fill();}}); }
/* the 29: folding doors on the curb side, a bike rack in front, and lights on inside after dark */
/* the bus up close is hollow: panels, glass, two doors that open, and everything you would find inside.
   DR: where the doors are on the curb side. PAX: who is on board, picked once */
const BDR=[4.02,-1.52], BSEAT=[[-1,2.35],[-1,1.5],[-1,.65],[-1,-.2],[-1,-1.05],[-1,-2.6],[-1,-3.42],[-1,-4.22],[1,2.35],[1,1.5],[1,.65],[1,-2.75],[1,-3.5],[1,-4.22]]; const BUSCO={s:0xe6b48f,h:0x5a3020,t:0x32506b,l:0x1f2430,st:'pony',wo:1,k:1}; let busPax=null;
function busBody(b,on,op,c,cr){ const g=R.b.vglass,E=on?.45:.06,I=0xe7e6dd,Y=0xf2c43a,G={g:.7,b:.02},GL=0xbfe0ea; if(!busPax)busPax=[2,4,6,9,11,13].map(i=>({i,l:Object.assign(randLook(),snowy()?{tuque:pickR(TOPS),coat:true}:{})}));
  const vc=Math.hypot(T.m[9]-R.cam.x,T.m[11]-R.cam.z)<8.5,seg=(s,f)=>(s<0?[[-4.7,4.7]]:[[-4.7,-2.08],[-.96,3.46],[4.58,4.7]]).forEach(([p,q])=>f((p+q)/2,q-p,p,q));
  /* outside */
  b.add('box',0,2.77,0,9.4,.34,2.4,c,{g:.7,b:.1});for(const s of[-1,1]){seg(s,(x,w)=>{b.add('box',x,.95,s*1.17,w,1.24,.06,c,G);b.add('box',x,.95,s*1.204,w,.14,.02,cr,{b:.004});b.add('box',x,1.0,s*1.135,w,1.1,.012,I,{b:0,e:E});});for(const x of[-4.62,4.62])b.add('box',x,1.62,s*1.1,.17,2.5,.2,c,{g:.7,b:.075});
    for(const x of s<0?[-3.1,-1.55,0,1.55,3.1]:[-3.35,-2.12,-.92,.55,2,3.42])b.add('box',x,2.05,s*1.17,.08,1.0,.07,c,{b:.008});seg(s,(x,w,p,q)=>{if(w>.3){g.add('box',x,2.07,s*1.19,w,.98,.01,GL,{g:1,b:0});b.add('box',x,1.565,s*1.19,w,.03,.03,VDK,{b:0});b.add('box',x,2.565,s*1.19,w,.03,.03,VDK,{b:0});}}); }
  b.add('box',4.66,.8,0,.09,.94,2.2,c,G);b.add('box',4.66,1.235,0,.1,.05,2.2,c,G);b.add('box',4.6,2.6,0,.2,.2,2.2,c,{b:.03});g.add('box',4.68,1.9,0,.01,1.32,2.1,GL,{g:1,b:0});b.add('box',-4.66,1.04,0,.09,1.42,2.2,c,G);b.add('box',-4.6,2.6,0,.2,.2,2.2,c,{b:.03});g.add('box',-4.68,2.12,0,.01,.76,2.1,GL,{g:1,b:0});for(const s of[-1,1])b.add('box',-4.66,2.12,s*.97,.07,.8,.26,c,{b:.01});
  /* floor, ceiling, lights, small ads and the route map */
  b.add('box',0,.59,0,9.2,.08,2.26,0x4a5560,{b:0,e:E*.5});b.add('box',-3.45,.72,0,2.3,.2,2.24,0x4a5560,{b:0,e:E*.5});b.add('box',-2.28,.83,0,.04,.03,2.2,Y,{b:0,e:.1});for(const x of BDR)b.add('box',x,.632,1.06,1.06,.012,.1,Y,{b:0,e:.15});
  b.add('box',0,2.585,0,9.1,.03,2.24,0xf3f2ea,{b:0,e:E});for(const s of[-1,1]){b.add('box',-.4,2.56,s*.5,7.6,.03,.16,0xfffbe8,{b:.008,e:.9});for(let i=0;i<7;i++)b.add('box',-3.9+i*1.15,2.5,s*1.1,.95,.17,.02,[0x2f8f58,0xf0b429,0x2a6aa8,0xd6382c][(i+(s>0?2:0))%4],{b:.004,e:.12});}
  /* seats in pairs, with a grab rail on each back */
  BSEAT.forEach(([s,x])=>{const y=x<-2.3?.82:.63;b.add('box',x,y+.2,s*.72,.3,.4,.6,0x3a4148,{b:.01});b.add('box',x,y+.4,s*.72,.44,.09,.82,0xb52a2a,{b:.03,e:E*.4});for(const q of[-.205,.205]){b.add('box',x-.23,y+.72,s*.72+q,.08,.62,.39,0xb52a2a,{b:.035,e:E*.4});b.add('box',x-.182,y+.74,s*.72+q,.012,.46,.28,0x2a3f6b,{b:.004,e:E*.4});}b.add('box',x-.24,y+1.06,s*.72,.035,.035,.8,Y,{b:.012,g:.6,e:E*.4});});
  /* yellow poles, rails and hanging straps */
  const pole=(x,z,y0=.63)=>b.add('cyl',x,(y0+2.57)/2,z,.038,2.57-y0,.038,Y,{g:.7,e:E*.5});for(const [x,z]of[[-.92,.42],[-2.12,.42],[3.4,.42],[2.0,-.36],[.2,-.36],[-1.5,-.36]])pole(x,z);pole(-3.1,.36,.82);for(const s of[-1,1]){T.push().tr(.1,2.36,s*.36).rz(PI/2);b.add('cyl',0,0,0,.034,6.6,.034,Y,{g:.7,e:E*.5});T.pop();for(let i=0;i<7;i++){const x=-2.7+i*.85;b.add('box',x,2.27,s*.36,.02,.16,.012,0x24282c,{b:0});T.push().tr(x,2.15,s*.36).rz(PI/2);b.add('tyre',0,0,0,.12,.02,.12,0x24282c);T.pop();}}
  for(const x of[-.98,-2.06])b.add('box',x,1.05,.82,.03,.8,.56,0xcfd6d8,{b:.01,e:E*.5});b.add('box',-.92,1.5,.42,.06,.11,.06,0xd6382c,{b:.015,e:.3});
  /* the driver behind the wheel: Marcel, if he isn't shopping at yours */
  b.add('box',3.22,1.35,-.68,.04,1.44,.9,0x5a646b,{b:.01});b.add('box',3.62,1.0,-.62,.42,.1,.5,0x2b2f34,{b:.03});b.add('box',3.41,1.36,-.62,.1,.72,.5,0x2b2f34,{b:.04});b.add('box',4.42,1.1,0,.36,.3,2.1,0x2b2f34,{b:.05});b.add('box',4.25,1.3,-.62,.03,.12,.4,0x5fb4c9,{b:.01,e:.3});T.push().tr(4.12,1.32,-.62).rz(.5);b.add('tyre',0,0,0,.5,.04,.5,0x121416,{g:.4});b.add('box',0,0,0,.46,.018,.045,0x2f3236);T.pop();
  {const m=FOLK.find(f=>f.id==='marcel');if(m&&m.look){const off=people.some(p=>p.reg===m);T.push().tr(3.66,.64,-.62).ry(PI/2);drawPerson(b,off?BUSCO:m.look,{sit:1,carry:true,t:clock,far:!vc});T.pop();}} b.add('box',3.78,1.0,.02,.22,.74,.2,0x8d989a,{b:.02,g:.6});b.add('box',3.7,1.42,.02,.05,.14,.17,0x5fd08a,{b:.01,e:.5});
  busPax.forEach((q,n)=>{const [s,x]=BSEAT[q.i],y=x<-2.3?.82:.63;T.push().tr(x+.02,y+.03,s*(.72+(n%2?-.2:.2))).ry(PI/2);drawPerson(b,q.l,{sit:1,t:clock+n,far:!vc});T.pop();});
  /* one door next to the driver and one in the middle, just ahead of the back wheels. Glass leaves that swing out at the stop */
  for(const x of BDR){ for(const q of[-1,1])b.add('box',x+q*.54,1.5,1.175,.05,2.1,.09,VDK,{b:.008});b.add('box',x,2.55,1.175,1.12,.07,.09,VDK,{b:.008});b.add('box',x,.44,1.175,1.12,.26,.08,VDK,{b:.008});b.add('box',x,.585,1.205,1.04,.04,.05,Y,{b:.008});b.add('box',x,2.68,1.206,.16,.05,.03,op>.03?0x7fe07a:0x3a4a3c,{b:.01,e:op>.03?.9:0});
    for(const q of[-1,1]){T.push().tr(x+q*.515,1.56,1.215).ry(q*op*1.35);for(const u of[.03,.475])b.add('box',-q*u,0,0,.05,1.92,.035,VDK,{b:.008});for(const v of[-.94,-.3,.94])b.add('box',-q*.252,v,0,.42,.05,.035,VDK,{b:.008});g.add('box',-q*.252,0,0,.4,1.86,.008,GL,{g:1,b:0});b.add('box',-q*.42,.0,.03,.026,.66,.026,Y,{b:.008});b.add('box',-q*.42,0,-.03,.026,.66,.026,Y,{b:.008});T.pop();} } }
function drawBus(b,ph,on,near=true,op=0){ const c=0xc8322b,A=Atlas.r,cr=0xfff6e3,gl=on?0xe9cf95:0x1c262c,ge=on?{g:.6,b:.05,e:.55}:{g:1,b:.05},cl=dim(c,.5),ad=S.busAd>=S.day;
  if(near)busBody(b,on,op,c,cr);else{b.add('box',0,1.62,0,9.4,2.6,2.4,c,{g:.7,b:.14});b.add('box',0,2.02,0,8.9,.95,2.43,gl,ge);b.add('box',4.62,1.9,0,.2,1.4,2.1,0x1c262c,{g:1,b:.06});b.add('box',0,.95,0,9.42,.14,2.44,cr,{b:.01});}b.add('box',4.71,2.7,0,.07,.34,2.1,0x0c0d0e,{b:.02,g:.6});b.add('box',4.752,2.7,0,.01,.29,2.0,0x0c0d0e,{t:busSign()?A.busny:A.bus29,f:1,e:.75,b:0});b.add('box',-4.735,2.66,0,.01,.26,.5,0x0c0d0e,{t:A.route,f:1,e:.6,b:0});for(const s of[-1,1])b.add('box',2.9,2.36,s*1.232,1.36,.2,.012,0x0c0d0e,{t:A.bus29,f:1,e:.7,b:0});b.add('box',0,.36,0,9.1,.16,2.3,VDK);
  for(const s of[-1,1]){if(!near)for(let i=0;i<6;i++)if(s<0||i!==2)b.add('box',-4.05+i*1.5,2.02,s*1.222,.08,.97,.01,c);
    /* the curb side has a door in the middle, so its ad is smaller */ const ax=s>0?.52:0,k=s>0?.6:1;const ay=s>0?1.27:1.5;b.add('box',ax,ay,s*1.226,4.74*k,1.12*k,.02,0x20242a,{b:.01});b.add('box',ax,ay,s*1.24,4.6*k,k,.012,0xffffff,{t:ad?A.busme:A.chipad,f:1,b:0,mode:11,e:.05});
    for(const q of[-2.75,2.6]){if(near)vArch(b,q,.46,s,1.205,.92,c);vWheel(b,q,.46,s,1.06,.92,.3,ph,false,near);}
    if(near)vLamp(b,4.69,.86,s,.84,.2,.46,on);else b.add('box',4.72,.8,s*.8,.06,.2,.4,0xfff6d8,{e:on?1:.15,b:.02});b.add('box',-4.72,1.05,s*.98,.05,.42,.2,0xc81e1e,{e:on?.7:.1,b:.02,g:1}); }
  if(!near)return;
  for(const s of[-1,1]){ for(const x of s>0?[-.7,.6,1.75]:[-1.7,.2,1.6])vLine(b,x,.68,s,1.204,.012,.38,cl);b.add('box',4.86,2.55,s*1.2,.34,.045,.045,VDK,{b:.012});b.add('box',5.02,2.2,s*1.24,.09,.5,.2,VDK,{b:.03});b.add('box',4.972,2.2,s*1.24,.008,.42,.15,0xa9c2cc,{b:0,g:1});
    b.add('box',4.735,1.27,s*.42+.1,.02,.02,.72,0x101214,{b:.004});b.add('box',4.67,.86,s*1.13,.12,.14,.08,0xf28a1c,{b:.02,e:on?.4:.06});for(const x of[-3.7,0,3.35])b.add('box',x,.56,s*1.206,.1,.05,.012,0xf28a1c,{b:.004,e:on?.5:.05});
    b.add('box',4.66,2.88,s*.95,.06,.05,.14,0xf2a02c,{b:.012,e:.4});b.add('box',-4.69,2.86,s*.95,.05,.05,.14,0xc81e1e,{b:.012,e:.35}); }
  b.add('box',4.7,.45,0,.16,.26,2.3,VDK,{b:.05});b.add('box',4.79,.45,0,.02,.12,.42,0xf3f3ea,{b:.004});b.add('box',4.715,1.02,0,.03,.12,.9,VDK,{b:.01});b.add('box',4.7,1.9,0,.03,1.3,.05,VDK,{b:0});
  /* bike rack, folded up */
  for(const s of[-1,1])b.add('box',4.9,.68,s*.5,.22,.035,.035,VCH,{b:.01});for(const y of[.72,.98])b.add('box',5.0,y,0,.03,.03,1.5,VCH,{b:.01,g:.9});for(const z of[-.7,-.25,.25,.7])b.add('box',5.0,.85,z,.025,.27,.025,VCH,{b:.008});
  /* roof: air conditioning, hatches. back: window, engine grille, plate */
  b.add('box',-2.4,3.02,0,2,.24,1.6,cr,{b:.08});for(const q of[-.5,.5]){b.add('cyl',-2.4+q,3.145,0,.62,.02,.62,0x5a6266);b.add('cyl',-2.4+q,3.16,0,.14,.02,.14,VCH);}b.add('box',1.4,2.96,0,.8,.08,.8,cr,{b:.03});b.add('box',3.4,2.98,.5,.03,.14,.03,VDK);
  b.add('box',-4.715,.98,0,.02,.62,1.4,VDK,{b:.01});for(let i=0;i<5;i++)b.add('box',-4.728,.78+i*.1,0,.012,.03,1.3,0x5a6266,{b:0});b.add('box',-4.73,.52,.0,.02,.12,.42,0xf3f3ea,{b:.004});b.add('box',-4.72,.36,0,.1,.18,2.2,VDK,{b:.04}); }

/* the truck with your stock. op: how far the back doors are open */
function drawSupply(b,ph,on,op,left=0){ const w=0xfaf6ea,g=0x2f8f58,gd=dim(g,.55),A=Atlas.r; if(op>.02){ /* open: a hollow box with a wooden floor, a light and the crates that are still to come out */
    for(const s of[-1,1]){b.add('box',-.6,1.8,s*1.02,4.6,2.36,.06,w,{b:.01,g:.4});for(let i=0;i<5;i++)b.add('box',-2.6+i*.9,1.8,s*.98,.06,2.2,.03,0xcfd4d2,{b:.006});}b.add('box',-.6,2.94,0,4.6,.08,2.1,w,{b:.01});b.add('box',-.6,.78,0,4.6,.28,2,0xa9743f,{b:0});for(let i=1;i<9;i++)b.add('box',-.62,.922,-1+i*.222,4.55,.004,.012,0x6b4526,{b:0});b.add('box',1.66,1.8,0,.08,2.36,2,0xdfe3e0,{b:0});b.add('box',-1.6,2.88,0,1.2,.04,.2,0xfff6d8,{e:.9,b:.01});
    const C=[0xc9965c,0xb98448,0xd4a56e],crate=(x,y,z,i)=>{const q=.5+(i%3)*.03;b.add('box',x,y+q/2,z,q,q,q,C[i%3],{b:.012});b.add('box',x,y+q/2,z,q+.006,q+.006,.07,0xe6cf9f,{b:.01});};
    for(let i=0;i<9;i++)crate(-.1+(i%3===1?.06:0),.92+(i/3|0)*.56,(i%3-1)*.62,i);for(let i=0;i<Math.min(12,left);i++){const r=i/6|0,k=i%6;crate(-1.05-r*.68,.92+(k/3|0)*.56,(k%3-1)*.62+(k>2?.05:0),i+1);} }
  else b.add('box',-.6,1.8,0,4.6,2.36,2.1,w,{b:.03,g:.4});b.add('box',-.6,2.97,0,4.64,.06,2.14,VCH,{b:.015});b.add('box',-.6,.66,0,4.64,.1,2.14,VCH,{b:.015});for(const s of[-1,1]){b.add('box',-.6,.85,s*1.055,4.6,.26,.02,g);b.add('box',-.6,1.95,s*1.06,3.4,1.2,.012,w,{t:A.truck,f:1,b:0});for(const x of[-2.86,1.66])b.add('box',x,1.8,s*1.05,.06,2.3,.03,VCH,{b:.01});}
  /* cab */
  b.add('box',2.55,1.1,0,1.6,1.42,2,g,{b:.12,g:.7});b.add('box',2.42,1.98,0,1.3,.62,1.94,0x1c262c,{b:.07,g:1});b.add('box',2.36,2.31,0,1.36,.12,1.96,g,{b:.05,g:.7});for(const s of[-1,1]){b.add('box',1.86,1.98,s*.95,.16,.62,.09,g,{b:.01});T.push().tr(3.05,1.98,s*.95).rz(.12);b.add('box',0,0,0,.09,.66,.08,g,{b:.02});T.pop();
    vLine(b,1.86,1.15,s,1.002,.012,1.1,gd);vLine(b,2.86,1.32,s,1.002,.012,.76,gd);vLine(b,2.36,.66,s,1.002,1,.012,gd);b.add('box',2.05,1.42,s*1.01,.2,.04,.04,VDK,{b:.012});b.add('box',2.36,.42,s*.94,.62,.05,.24,VCH,{b:.01});b.add('box',2.36,.6,s*.98,.5,.04,.12,VDK,{b:.01});
    b.add('box',3.05,2.1,s*1.14,.03,.03,.3,VDK,{b:.008});b.add('box',3.06,1.86,s*1.26,.09,.46,.2,VDK,{b:.03});b.add('box',3.01,1.86,s*1.26,.008,.38,.15,0xa9c2cc,{b:0,g:1});
    vLamp(b,3.3,.86,s,.72,.2,.34,on);b.add('box',3.27,.86,s*.955,.12,.14,.07,0xf28a1c,{b:.02,e:on?.4:.06});b.add('box',3.09,1.68,s*.4,.02,.02,.66,0x101214,{b:.004});b.add('box',2.9,2.4,s*.8,.08,.05,.12,0xf2a02c,{b:.012,e:.5});
    vArch(b,2.5,.43,s,1.0,.8,g);vWheel(b,2.5,.43,s,.9,.86,.24,ph,false,true);for(const q of[.76,1.0])vWheel(b,-1.9,.43,s,q-.02,.86,.22,ph,false,q>.9);b.add('box',-2.42,.42,s*.88,.02,.5,.34,0x1a1c1e,{b:.004});
    b.add('box',.2,.5,s*.94,2.3,.05,.03,VCH,{b:.008});b.add('box',.2,.36,s*.94,2.3,.05,.03,VCH,{b:.008});for(const x of[-2.7,-.6,1.5])b.add('box',x,.72,s*1.07,.1,.05,.02,x<-2?0xc81e1e:0xf28a1c,{b:.004,e:on?.6:.1});b.add('box',-2.93,.5,s*.8,.06,.14,.3,0xc81e1e,{b:.02,e:on?.8:.15,g:1}); }
  b.add('box',.3,.52,0,6.1,.2,.9,VDK);T.push().tr(.5,.45,.62).rz(PI/2);b.add('cyl',0,0,0,.42,1,.42,VCH,{g:.9});T.pop();
  b.add('box',3.36,.98,0,.05,.34,.96,0x14181a,{b:.02});for(let i=0;i<4;i++)b.add('box',3.39,.86+i*.08,0,.02,.025,.92,VCH,{b:.006,g:1});b.add('box',3.355,1.36,0,.02,.14,.5,w,{b:.01});b.add('sph',3.37,1.36,0,.02,.1,.12,g);b.add('box',3.38,.46,0,.18,.26,2.02,VCH,{b:.06,g:.8});b.add('box',3.48,.46,0,.02,.12,.42,0xf3f3ea,{b:.004});
  /* cooling unit over the cab */
  b.add('box',1.86,2.62,0,.36,.6,1.4,0xe9ecec,{b:.06});T.push().tr(2.05,2.62,-.32).rz(PI/2);b.add('cyl',0,0,0,.44,.02,.44,0x3a4146);b.add('rim',0,-.012,0,.48,.03,.48,VCH,{g:.9});b.add('box',0,-.016,0,.4,.01,.05,VCH,{b:0});b.add('box',0,-.016,0,.05,.01,.4,VCH,{b:0});T.pop();for(let i=0;i<4;i++)b.add('box',2.045,2.48+i*.09,.34,.01,.03,.5,0x5a6266,{b:0});
  /* back doors: they swing open while your boxes come out */
    for(const s of[-1,1]){T.push().tr(-2.93,1.8,s*1.02).ry(s*op*1.95);b.add('box',0,0,-s*.505,.045,2.2,1,w,{b:.01,g:.4});b.add('box',-.03,0,-s*.86,.025,2.1,.03,VCH,{b:.008,g:.9});b.add('box',-.05,-.25,-s*.74,.03,.035,.28,VDK,{b:.008});for(const y of[-.8,0,.8])b.add('box',-.026,y,-s*.12,.012,.05,.24,VCH,{b:.003});T.pop();}
  b.add('box',-2.98,.42,0,.12,.14,2,VDK,{b:.03});b.add('box',-3.05,.42,0,.02,.12,.42,0xf3f3ea,{b:.004}); }

/* your van. who: the driver's look while driving. The windows are real glass, so you can see them at the wheel */
function drawVan(b,ph,on,near=true,who=null){ const A=Atlas.r,c=VCOL[vSty()[0]].w,cl=dim(c,.5),gb=R.b.vglass;
  b.add('box',-.72,1.4,0,3.46,1.86,1.92,c,{g:.7,b:.07});b.add('box',1.6,.86,0,1.9,.78,1.84,c,{g:.8,b:.12});b.add('box',0,.42,0,4.9,.2,1.72,VDK);
  for(const s of[-1,1]){b.add('box',-.72,1.42,s*.966,3.3,1.7,.012,c,{t:A.vside,f:1,b:0,g:.5});b.add('box',s*2.5,.5,0,.18,.26,1.84,VDK,{b:.06,g:.4});b.add('box',-2.46,.86,s*.82,.05,.42,.13,0xc81e1e,{e:on?.7:.08,b:.02,g:1});
    for(const q of[-1.52,1.62]){if(near)vArch(b,q,.37,s,q>0?.918:.974,.74,c);vWheel(b,q,.37,s,.84,.74,.24,ph,false,near);}}
  b.add('box',2.6,.56,0,.02,.12,.42,0xf3f3ea,{b:.004});
  if(!near){b.add('trap',1.5,1.62,0,1.34,.76,1.74,0x1c262c,{g:1});b.add('box',1.2,2.03,0,.92,.1,1.62,c,{g:.8,b:.03});for(const s of[-1,1]){b.add('box',2.54,.86,s*.66,.06,.18,.34,0xfff6d8,{e:on?1:.12,b:.03,g:1});b.add('box',1.95,1.33,s*1.02,.12,.24,.16,VDK,{b:.03});}return;}
  /* the cab: pillars and roof around an open space with seats, a dashboard and a wheel */
  b.add('box',1.38,2.07,0,.88,.1,1.7,c,{g:.8,b:.04});b.add('box',1.03,1.62,0,.06,.86,1.74,0x2b2d31,{b:0});b.add('box',1.6,1.255,0,1.2,.03,1.66,0x26282b,{b:0});b.add('box',2.1,1.3,0,.26,.14,1.62,0x2f3236,{b:.04});b.add('box',1.985,1.36,-.42,.03,.09,.26,0x0f1214,{b:.01,e:0});b.add('box',1.97,1.35,.05,.02,.1,.2,0x5fb4c9,{b:.008,e:.25});
  for(const s of[-1,1]){const h=Math.hypot(.42,.8);T.push().tr(2.01,1.65,s*.835).rz(Math.atan2(.8,-.42));b.add('box',0,0,0,h,.07,.075,c,{b:.02,g:.8});T.pop();b.add('box',1.06,1.63,s*.86,.11,.84,.08,c,{b:.01,g:.8});b.add('box',1.43,2.03,s*.845,.8,.06,.06,c,{b:.015});
    b.add('box',1.24,1.42,s*.42,.14,.56,.46,0x3a3d44,{b:.05});b.add('box',1.24,1.76,s*.42,.1,.16,.26,0x3a3d44,{b:.04});gb.add('box',1.5,1.65,s*.85,.86,.74,.012,0xbfe0ea,{g:1,b:0}); }
  T.push().tr(2.02,1.66,0).rz(Math.atan2(.8,-.42));gb.add('box',0,0,0,.88,.012,1.62,0xbfe0ea,{g:1,b:0});T.pop();
  T.push().tr(1.9,1.4,-.42).rz(.9);b.add('tyre',0,0,0,.36,.034,.36,0x121416,{g:.4});b.add('box',0,0,0,.33,.016,.04,0x2f3236);b.add('cyl',0,0,0,.09,.03,.09,0x2f3236);T.pop();
  if(who){T.push().tr(1.42,.6,-.42).ry(PI/2);drawPerson(b,who,{sit:1,carry:true,t:clock});T.pop();}
  /* small parts on both sides */
  for(const s of[-1,1]){ vLine(b,1.07,.92,s,.922,.012,.62,cl);vLine(b,1.98,1.08,s,.922,.012,.3,cl);b.add('box',1.24,1.13,s*.93,.2,.04,.035,VDK,{b:.012});b.add('box',.05,.56,s*.955,2.3,.09,.035,VDK,{b:.015});
    vMirror(b,2.02,1.42,s,.98,VDK,1.35);vLamp(b,2.5,.9,s,.68,.2,.34,on);b.add('box',2.44,.9,s*.9,.13,.14,.06,0xf28a1c,{b:.02,g:.9,e:on?.4:.06});b.add('box',2.585,.5,s*.62,.03,.09,.17,0x101214,{b:.01});b.add('sph',2.6,.5,s*.62,.03,.065,.09,0xf4f1e2,{g:1});b.add('box',2.21,1.29,s*.36,.02,.02,.6,0x101214,{b:.004});
    b.add('box',-2,.36,s*.82,.02,.34,.26,0x1a1c1e,{b:.004});for(const x of[-2.2,.7])b.add('box',x,.66,s*.972,.1,.045,.012,x<0?0xc81e1e:0xf28a1c,{b:.004,e:on?.5:.06}); 
    /* back doors: a window, hinges and a handle each */
    b.add('box',-2.458,1.86,s*.43,.012,.5,.62,0x1c262c,{b:.004,g:1});for(const y of[.8,1.3,2.05])b.add('box',-2.465,y,s*.9,.03,.09,.05,VDK,{b:.008});b.add('box',-2.47,.72,s*.66,.02,.1,.1,0xf4f4ee,{b:.01,g:1});
    /* roof rack */
    b.add('box',-.75,2.45,s*.72,2.7,.035,.035,VDK,{b:.01});for(const x of[-1.95,-.75,.45])b.add('box',x,2.39,s*.72,.05,.12,.04,VDK,{b:.008}); }
  for(const x of[-1.95,-1.15,-.35,.45])b.add('box',x,2.46,0,.045,.025,1.44,VDK,{b:.008});
  b.add('box',-2.458,1.4,0,.012,1.62,.018,VDK,{b:0});b.add('box',-2.475,1.38,.1,.03,.2,.045,VDK,{b:.008});b.add('box',-2.47,1.02,-.45,.02,.12,.4,0xf3f3ea,{b:.004});b.add('box',-2.465,2.24,0,.02,.04,.34,0xc81e1e,{b:.006,e:on?.6:.08});
  /* nose: grille, badge, bonnet line, step and exhaust. curb side: the sliding door's rail and handle */
  b.add('box',2.535,.92,0,.04,.24,.86,0x14181a,{b:.02,g:.6});for(const q of[-.07,0,.07])b.add('box',2.56,.92+q,0,.014,.018,.8,VCH,{b:.004,g:1});b.add('sph',2.572,.92,0,.02,.11,.13,0xd6382c,{g:.8});b.add('box',2.545,1.1,0,.01,.01,1.5,cl,{b:0});b.add('box',2.56,.66,0,.02,.08,1,0x14181a,{b:.008});
  b.add('box',-.75,.545,.975,2.2,.03,.02,VCH,{b:.006,g:.9});b.add('box',.72,.98,.975,.045,.22,.03,VDK,{b:.012});b.add('box',-2.52,.3,0,.14,.05,.9,VDK,{b:.012});T.push().tr(-2.5,.3,-.6).rz(PI/2);b.add('cyl',0,0,0,.08,.2,.08,0x9aa4a8,{g:.9});T.pop();b.add('box',-1.86,.98,-.968,.15,.14,.012,dim(c,.88),{b:.004}); }
