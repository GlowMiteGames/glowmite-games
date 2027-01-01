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

/* car shapes. L length, h belt line, r roof line, w half width, and the outline from the side: [x, height of the body].
   gl: where the glass starts and ends, at the belt and at the roof [rear belt, rear roof, front roof, front belt] */
const CARS=[
  {L:4.5,h:.93,r:1.45,w:.89,p:[[-2.25,.70],[-2.18,.86],[-1.95,.915],[-1.45,.935],[-1.0,.94],[.4,.935],[.98,.915],[1.5,.86],[1.92,.78],[2.16,.68],[2.25,.55]],gl:[-1.5,-.86,.28,1.06]},
  {L:4.5,h:1.06,r:1.68,w:.92,p:[[-2.25,.92],[-2.2,1.03],[-2.05,1.06],[-1,1.06],[.5,1.06],[1.1,1.05],[1.65,1.0],[2.02,.93],[2.18,.82],[2.25,.66]],gl:[-2.12,-1.84,.44,1.14]},
  {L:3.9,h:.95,r:1.5,w:.87,p:[[-1.95,.84],[-1.91,.93],[-1.78,.95],[-1,.95],[.4,.945],[.92,.925],[1.38,.86],[1.7,.77],[1.88,.67],[1.95,.55]],gl:[-1.8,-1.42,.24,1.02]},null,
  {L:4.8,h:1.14,r:1.9,w:.93,p:[[-2.4,1.04],[-2.36,1.12],[-2.2,1.14],[-1,1.14],[.8,1.14],[1.45,1.11],[1.86,1.02],[2.18,.92],[2.34,.8],[2.4,.62]],gl:[-2.28,-2.14,.92,1.58]}];
CARS[3]=CARS[0];
const CB0=.24, carTop=(C,x)=>{const p=C.p;let i=1;while(i<p.length-1&&x>p[i][0])i++;const a=p[Math.max(0,i-2)],b=p[i-1],c=p[i],d=p[Math.min(p.length-1,i+1)],D=c[0]-b[0],k=clamp((x-b[0])/D,0,1),s=(q,r)=>(r[1]-q[1])/((r[0]-q[0])||1),m0=s(a,c)*D,m1=s(b,d)*D,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*b[1]+(k3-2*k2+k)*m0+(3*k2-2*k3)*c[1]+(k3-k2)*m1;};
/* half width at x and height y: the sides bulge a little and the corners are round */
const carW=(C,x)=>{const e=C.L/2-Math.abs(x),n=x>0?.62:.45;return C.w*(1-(x>0?.2:.13)*Math.pow(clamp(1-e/n,0,1),2.2));},
  carSide=(C,x,y)=>{const t=carTop(C,x),m=(t+CB0)/2,v=clamp(Math.abs(y-m)/((t-CB0)/2),0,1);return carW(C,x)*Math.pow(1-Math.pow(v,y>m?4.2:8),1/(y>m?4.2:8));};
function carPrims(grid){ const sp=(v,n)=>Math.sign(v)*Math.pow(Math.abs(v),2/n);
  CARS.forEach((C,i)=>{ if(i===3)return; const F=C.L/2,q0=.035,X=w=>w<q0?-F:w>1-q0?F:(()=>{const k=(w-q0)/(1-2*q0);return F*Math.sin((k-.5)*PI)*.35+F*(k*2-1)*.65;})();
    grid('car'+i,36,30,(u,w)=>{const x=X(w),e=w<q0?Math.pow(w/q0,.5):w>1-q0?Math.pow((1-w)/q0,.5):1,t=carTop(C,x),m=(t+CB0)/2,h=(t-CB0)/2,a=u*2*PI-PI/2,n=Math.sin(a)>0?4.2:8;return[x,m+h*e*sp(Math.sin(a),n),carW(C,x)*e*sp(Math.cos(a),n)];},(u,w)=>[X(w)*.8,(carTop(C,X(w))+CB0)/2,0]);
    /* the roof: a thin shell, round at the edges and slightly domed */
    const [r0,r1,r2,r3]=C.gl,mx=(r1+r2)/2,rl=(r2-r1)/2+.07,rw=C.w*.735+.03;
    grid('croof'+i,30,8,(u,w)=>{const a=u*2*PI,k=w<.72?w/.72:1,c=sp(Math.cos(a),9),s=sp(Math.sin(a),9);return[mx+rl*k*c,C.r+.035-.045*k*k*k-(w>.72?(w-.72)/.28*.05:0),rw*k*s];},()=>[mx,C.r-.6,0]);
    /* the glass: one tapered box without a bottom */
    const zb=C.w*.9,zt=C.w*.735,v=[],idx=[],q=(a,b,c,d,n)=>{const l=Math.hypot(...n),o=v.length/8;[a,b,c,d].forEach((p,j)=>v.push(...p,n[0]/l,n[1]/l,n[2]/l,j&1,j>>1));idx.push(o,o+1,o+2,o+1,o+3,o+2);},y0=C.h-.03,y1=C.r-.005,H=y1-y0;
    for(const s of[-1,1])q([r0,y0,s*zb],[r3,y0,s*zb],[r1,y1,s*zt],[r2,y1,s*zt],[0,zb-zt,s*H]);
    q([r3,y0,-zb],[r3,y0,zb],[r2,y1,-zt],[r2,y1,zt],[H,r3-r2,0]);q([r0,y0,-zb],[r0,y0,zb],[r1,y1,-zt],[r1,y1,zt],[-H,r1-r0,0]);orient(v,idx,n=>[v[n*8],v[n*8+1],v[n*8+2]]);prim('cglass'+i,0,v,idx); }); }
/* two sorts of people behind the wheel for every colour */
const CDRV=[0,1,2,3,4,5].map(i=>({s:[0xe6b48f,0x7a4a2e,0xf3cfb3,0xb87a50,0xc98f66,0x5c3826][i],h:[0x5a3020,0x1a1a1e,0x9b9b9b,0x1d1714,0x8a3a1e,0x1a1a1e][i],t:[0x3f6fb0,0xe0a63a,0x4d8f93,0xb8433a,0x6b4b86,0x7c8a3a][i],l:0x2b3a55,st:['pony','short','short','curly','bob','cap'][i],hat:0x2a6aa8,wo:i===0||i===4?1:0,k:.95}));
/* ty: 0 sedan 1 suv 2 hatch 3 taxi 4 van. near: every small part and see-through windows. g: where the glass goes. drv: somebody drives */
function drawCar(b,col,ty,ph,on,near=true,g=R.b.vglass,drv=true){
  const C=CARS[ty],i=ty===3?0:ty,L=C.L,F=L/2,B=-F,c=ty===3?0xf0b51e:col,cl=dim(c,.45),[r0,r1,r2,r3]=C.gl,zb=C.w*.9,zt=C.w*.735,wx=L*.315,WD=.66,h=C.h,H=C.r-h,at=(k,x0,x1)=>x0+(x1-x0)*k,top=x=>carTop(C,x),Z=(x,y)=>carSide(C,x,y);
  b.add('car'+i,0,0,0,1,1,1,c,{g:.95});b.add('croof'+i,0,0,0,1,1,1,c,{g:.95});b.add('box',0,.27,0,L-.7,.16,1.5,VDK);
  /* bumpers, arches and wheels */
  for(const s of[-1,1]){ b.add('box',s*(F-.03),.36,0,.14,.17,1.36,ty===1||ty===4?VDK:dim(c,.86),{b:.06,g:.5});
    for(const q of[-1,1]){T.push().tr(q*wx,.33,s*(C.w-.012)).rx(PI/2);b.add('hdisc',0,0,0,WD*1.2,.014,WD*1.2,0x0e1012,{g:0});b.add('arch',0,s*.014,0,WD*1.32,.04,WD*1.32,c,{g:.7});T.pop();vWheel(b,q*wx,.33,s,C.w-.1,WD,.24,ph,ty!==4,near);}
    /* lamps sit in the round corners */
    T.push().tr(F-.12,top(F-.12)-.125,s*(carW(C,F-.1)-.17)).ry(-s*.34);b.add('box',0,0,0,.16,.15,.36,0xb9c4c9,{b:.05,g:1});for(const q of near?[-1,1]:[0])b.add('sph',.06,0,q*.085,.07,.115,q?.15:.3,0xfff6d8,{e:on?1.1:.16,g:1});if(near)b.add('box',.0,0,s*.185,.1,.09,.03,0xf28a1c,{b:.012,g:.9,e:on?.35:.05});T.pop();
    T.push().tr(B+.07,top(B+.08)-.15,s*(carW(C,B+.1)-.17)).ry(s*.26);b.add('box',0,0,0,.13,.17,.32,0xc81e1e,{e:on?.7:.1,b:.045,g:1});if(near)b.add('box',-.062,-.03,-s*.08,.02,.06,.09,0xf4f4ee,{b:.008,g:1});T.pop();
    /* mirrors */
    const mx=r3-.2,my=h+.09,mz=zb+.02;b.add('box',mx,my-.03,s*mz,.06,.035,.13,VDK,{b:.012});b.add('box',mx-.01,my+.02,s*(mz+.11),.13,.13,.19,c,{b:.05,g:.9});b.add('box',mx-.078,my+.02,s*(mz+.11),.008,.09,.145,0xa9c2cc,{b:.002,g:1}); }
  b.add('box',F+.045,.38,0,.02,.11,.4,0xf3f3ea,{b:.004});b.add('box',B-.012,.62,0,.05,.12,.42,0xf3f3ea,{b:.004});
  /* grille with chrome bars, and the badge */
  {const y=top(F-.08)-.14;b.add('box',F-.035,y,0,.08,.14,.66,0x14181a,{b:.03,g:.6});for(const q of near?[-.036,0,.036]:[0])b.add('box',F+.004,y+q,0,.016,.014,.6,VCH,{b:.004,g:1});b.add('sph',F+.012,y,0,.025,.085,.11,VCH,{g:1});}
  /* pillars: painted, with the glass between them */
  const P=(x0,x1,w,q=c)=>{for(const s of[-1,1]){const d=(x1-x0)*.05;twig(b,[x0+d-(x0>0?.04:-.03),h+.004,s*(zb-.03)],[x1-(x1>(r1+r2)/2?.05:-.05),C.r-.035,s*(zt-.03)],w,q,{g:.7});}}, xm=at(.5,r0,r3)-(ty===4?-.35:.02), mid=(x,k)=>x+(((r1+r2)/2+(x-(r0+r3)/2)*(r2-r1)/(r3-r0))-x)*k;
  P(r3,r2,.042);P(r0,r1,.05);P(xm,mid(xm,1),.04,VDK);if(ty===1||ty===4)P(r0+.95,mid(r0+.95,1),.045);else if(ty!==2)P(r0+.42,mid(r0+.42,1)-.12,.05);
  /* side trim: door gaps follow the round sides */
  const xf=r3-.12,xr=Math.max(r0+.5,-wx+.38),y0=.42,ln=(x)=>{for(const s of[-1,1])for(let k=0;k<3;k++){const y=at((k+.5)/3,y0,h-.05);b.add('box',x,y,s*(Z(x,y)-.004),.012,(h-.05-y0)/3+.004,.02,cl,{b:0,g:.2});}};
  for(const x of[xf,xm,xr])ln(x);
  for(const s of[-1,1]){b.add('box',(xf+xr)/2,y0,s*(Z(0,y0)-.004),xf-xr,.012,.02,cl,{b:0});for(const x of[xm+.17,xr+.17])if(x<xf-.2)b.add('box',x,h-.16,s*(Z(x,h-.16)+.012),.18,.034,.035,ty===3?VDK:VCH,{b:.014,g:.9});
    b.add('box',(r0+r3)/2,h-.022,s*(zb+.004),r3-r0-.08,.022,.03,VCH,{b:.006,g:1});b.add('box',0,.36,s*(C.w-.02),wx*2-WD*1.35,.07,.06,VDK,{b:.02});}
  /* taxi: roof light and checks */
  if(ty===3){b.add('box',(r1+r2)/2,C.r+.13,0,.2,.16,.62,0xfff6d8,{e:on?.7:.12,b:.04});for(const s of[-1,1]){T.push().tr((r1+r2)/2+s*.102,C.r+.13,0).ry(s*PI/2);b.add('box',0,0,0,.52,.13,.008,0xfff6d8,{t:Atlas.r.taxi,f:1,e:on?.7:.12,b:0});T.pop();}b.add('box',(r1+r2)/2,C.r+.045,0,.2,.03,.5,VDK,{b:.01});
    const n=near?14:7;for(const s of[-1,1])for(let k=0;k<n;k++)for(const q of[0,1])if((k+q)%2){const x=at((k+.5)/n,xr+.02,xf-.02),y=.6+q*.07;b.add('box',x,y,s*(Z(x,y)-.004),(xf-xr-.04)/n,.07,.02,VDK,{b:0});}}
  if(ty===1||ty===4)for(const s of[-1,1]){b.add('box',(r1+r2)/2,C.r+.085,s*(zt-.09),(r2-r1)*.8,.03,.035,VCH,{b:.012,g:.9});for(const q of[-1,1])b.add('box',(r1+r2)/2+q*(r2-r1)*.36,C.r+.045,s*(zt-.09),.08,.07,.035,VDK,{b:.012});}
  if(!near){b.add('cglass'+i,0,0,0,1,1,1,0x32454f,{g:1});return;}
  /* inside: dark shelf, dashboard, steering wheel, seats and the driver, seen through real glass */
  g.add('cglass'+i,0,0,0,1,1,1,0xbfe0ea,{g:1});
  const IN=0x24292c,ST=ty===3?0x6b4a34:[0x4a4f55,0x5b4a3e,0x3d4650,0,0x4a4f55][i],sx=r2-.32,seat=(x,z,w)=>{b.add('box',x-.06,h+H*.18,z,.14,H*.6,w,ST,{b:.05,g:.1});for(const q of w>.6?[-.32,.32]:[0])b.add('box',x-.09,h+H*.64,z+q,.1,.13,.25,ST,{b:.04,g:.1});};
  b.add('box',(r0+r3)/2-.04,h+.004,0,r3-r0-.14,.02,zb*2-.1,IN,{b:.004,g:0});b.add('box',r3-.24,h+.03,0,.3,.09,zb*2-.18,IN,{b:.035,g:.1});for(const s of[-1,1])seat(sx-.12,s*.37,.46);if(ty!==4)seat(Math.max(r0+.55,sx-1.0),0,1.24);
  T.push().tr(r3-.4,h+.07,-.37).rz(1.05);b.add('tyre',0,0,0,.34,.032,.34,VDK,{g:.3});b.add('box',0,0,0,.05,.014,.3,VDK,{b:.004});T.pop();b.add('box',r2+.03,C.r-.1,0,.03,.055,.2,VDK,{b:.014});
  if(drv){const cl2=Math.hypot(T.m[9]-R.cam.x,T.m[11]-R.cam.z)<11,k=cl2?.84:.72;T.push().tr(sx+.02,C.r-.075-(cl2?1.41:1.85)*.95*k,-.37).ry(PI/2).sc(k);drawPerson(b,CDRV[(ty*2+(col>>9))%6],{sit:1,carry:true,t:clock,far:!cl2});T.pop();}
  /* small parts: wipers, bonnet and boot gaps, badge, exhaust, fuel cap, aerial, fog lights */
  for(const s of[-1,1]){T.push().tr(r3-.035,h+.02,s*.3+.08).rz(.75);b.add('box',0,0,0,.02,.02,.5,0x101214,{b:.004});T.pop(); b.add('sph',F+.045,.37,s*.52,.03,.065,.1,0xf4f1e2,{g:1});b.add('box',B-.095,.38,s*.52,.015,.04,.2,0xb01818,{b:.004,g:.8});
    for(let k=0;k<4;k++){const x0=at(k/4,r3+.06,F-.3),x1=at((k+1)/4,r3+.06,F-.3),d=x1-x0,e=top(x1)-top(x0);T.push().tr((x0+x1)/2,(top(x0)+top(x1))/2+.001,s*.52).rz(Math.atan2(e,d));b.add('box',0,0,0,Math.hypot(d,e)+.01,.008,.012,cl,{b:0});T.pop();}}
  b.add('box',r3+.07,top(r3+.07)+.002,0,.1,.012,1.16,VDK,{b:0});b.add('sph',B-.004,top(B+.1)-.1,0,.025,.07,.1,VCH,{g:1});T.push().tr(B-.05,.25,.45).rz(PI/2);b.add('cyl',0,0,0,.075,.16,.075,0x9aa4a8,{g:.9});b.add('cyl',0,.004,0,.052,.162,.052,0x0c0d0e);T.pop();
  {const x=-wx-.02,y=h-.16;b.add('box',x,y,Z(x,y)-.002,.14,.13,.012,dim(c,.84),{b:.012});}twig(b,[r1+.1,C.r+.02,.3],[r1-.02,C.r+.24,.3],.008,VDK); }

/* the lights on the front say where it goes. On New Year's Day they say something nicer, every year, then it is the 29 again */
/* on New Year's Eve and New Year's Day the sign takes turns: Happy New Year for 4 seconds, then the route for 4 (the owner's choice) */
const BUSTO='Harbourfront', busSign=()=>{const t=today(),q=(t.getMonth()+1)*100+t.getDate();return (q===1231||q===101)&&Math.floor(clock/4)%2===0;};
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
