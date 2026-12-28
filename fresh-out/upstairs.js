/* Fresh Out - upstairs: the elevator, the home and gifts floor (level 15), with a register the player can work, then the staff room, the office and the helper's checkout (level 20).
   The floor is built as its own room, UX metres to the side of the shop, so everything on it works like the shop does.
   go() and walk() in game.js send people through the elevator on their own when they need the other floor. */
'use strict';
const UX=100, isUp=x=>x>60, hasUp=()=>!!S.up.loft, hasSuite=()=>!!S.up.suite;
/* the elevator car stands behind the back wall, next door. LD: doorway. LX, LZ: where people stand to ride */
const LD=[5.14,6.06], LX=5.6, LZ=-5.62, LB=-6.45, LZONE=[LD[0]-.02,LD[1],Z0,Z0+1.05], liftBlocked=()=>[...fxList(),...decoList().filter(f=>f.k!=='pic')].some(f=>over(fxRect(f),LZONE,.01));
/* the rooms behind the back wall upstairs. d: middle of the doorway */
const UR=[{id:'office',x0:-5,x1:-.05,d:-2.4,t:'uoff'},{id:'staff',x0:.05,x1:4.95,d:2.4,t:'ustf'}], UD=.5, UB=-9.6;
/* the storage room, on the other side of the elevator. SR: x from, x to, middle of the doorway */
const SR=[6.2,10,8.1];
/* its level, and how far back it goes: SB */
const SB=[-9.6], upLv=()=>!S.up.loft?0:!S.up.ustore2?1:S.up.ustore3?3:2;
const DESK=[-3.4,-8.55], BREW=[4.2,-9.25];
/* the open gaps in a back wall, left to right */
const gapsDown=()=>[...(hasBack()?[BD]:[]),...(hasUp()?[LD]:[])], gapsUp=()=>[...(hasSuite()?UR.map(r=>[r.d-UD,r.d+UD]):[]),LD,[SR[2]-UD,SR[2]+UD]];

const NavU=Object.assign({},Nav,{x0:UX-6,z0:-17.2,w:85,h:113,g:null}), navOf=x=>isUp(x)?NavU:Nav;
function upCols(){ if(!hasUp())return[]; const o=[],a=(x0,x1,z0,z1)=>o.push([UX+x0,UX+x1,z0,z1]);
  a(-6,-5,-18,6);a(10,11.5,-18,6);a(-6,11,4.95,6); let x=-5;for(const [g,h]of gapsUp()){a(x,g,-5.12,-5);x=h;}a(x,10,-5.12,-5);
  a(LD[1],SR[0],-18,-5);a(SR[0],SR[1],-18,SB[0]);RACKS.forEach(r=>{if(r.t!=='gift'||!rackOn(r))return;const s=Math.abs(Math.sin(r.r))>.5,w=(s?RD:RW)/2,d=(s?RW:RD)/2;o.push([r.x-w,r.x+w,r.z-d,r.z+d]);});a(LD[0]-.2,LD[1]+.2,-18,LB); if(hasSuite()){a(-.05,.05,-18,-5);a(4.95,LD[0],-18,-5);a(-5,5,-18,UB);a(-4.3,-2.5,-8.95,-8.15);a(-4.95,-4.4,-7.4,-5.9);officeCols(a);a(.4,2.3,-9.6,-8.8);a(3.5,4.95,-9.6,-8.95);a(4.45,4.95,-8.2,-5.9);a(1.05,1.75,-7.7,-7.0);}else a(-5,LD[0],-18,-5);
  a(-4.95,-4.35,4.25,4.95);a(9.35,9.95,4.25,4.95); a(5.74,6.66,1.1,3.7);if(S.up.helper)a(2.24,3.16,1.1,3.7); return o; }
/* the shaft behind the shop downstairs */
const liftCols=()=>hasUp()?[[5.1,LD[0],-24,Z0],[LD[1],60,-24,Z0-.02],[LD[0]-.3,LD[1]+.3,-24,LB]]:null;

/* ---------- where things may stand ---------- */
function upOK(k,i,x,z,r){ const f={k,i,x,z,r,F:FX[k]},c=fxRect(f),q=[c[0]-UX,c[1]-UX,c[2],c[3]]; if(!isUp(x))return 'This one goes upstairs'; if(q[0]<-4.99||q[1]>9.99||q[2]<-4.99||q[3]>4.75)return 'Too close to the wall';
  if(over(q,LZONE))return 'Leave the elevator clear'; if([UR[0].d,UR[1].d,SR[2]].some(d=>over(q,[d-UD-.15,d+UD+.15,-5,-4])))return 'Leave the doors clear'; if([2,3].some(n=>tillZones(tillF(n)).some(w=>over(c,w,.02))))return 'Leave room for the checkout';
  if(over(q,[-4.95,-4.35,4.25,4.95])||over(q,[9.35,9.95,4.25,4.95]))return 'A plant is in the way'; if(fxList().some(o=>!(o.k===k&&o.i===i)&&over(c,fxRect(o),.015)))return 'Another display is there'; if(S.boxes.some(b=>over(c,[b.x-.24,b.x+.24,b.z-.2,b.z+.2])))return 'A box is in the way';
  const key=k+'_'+i,old=S.pos[key],was=S.fx[k];S.pos[key]=[x,z,r];if(i>=(was||0))S.fx[k]=i+1;buildColliders();const bad=!upReach();S.fx[k]=was;if(old)S.pos[key]=old;else delete S.pos[key];buildColliders();return bad&&upReach()?'Shoppers could not reach every display':''; }
function upReach(){ const g=NavU.g,W=NavU.w,s=new Uint8Array(g.length),q=[NavU.cell(UX+LX,-4.4)];s[q[0]]=1;while(q.length){const c=q.pop(),i=c%W;for(const n of[i?c-1:-1,i<W-1?c+1:-1,c-W,c+W])if(n>=0&&n<g.length&&!g[n]&&!s[n]){s[n]=1;q.push(n);}}
  const ok=(a,b)=>{const j=NavU.cellRaw(a,b);return !g[j]&&s[j];}; return fxList().filter(f=>UPK(f.k)).every(f=>ok(...loc(f,0,f.F.d/2+.46)))&&ok(UX+SR[2],-6.6)&&[2,3].every(n=>ok(...tw(tillF(n),1.95,2.6))&&ok(...tw(tillF(n),4.15,2.4))); }

/* ---------- riding ---------- */
let veilT=0,floorWas='';
/* could the player get to the elevator if it opened now? */
function liftReach(){ const was=S.up.loft;S.up.loft=1;buildColliders();const s=flood(-3.3,4.2),j=Nav.cellRaw(LX,-4.4),ok=!Nav.g[j]&&s[j];if(!was)delete S.up.loft;buildColliders();return !!ok; }
const inCar=()=>P.x-(isUp(P.x)?UX:0)>LD[0]-.05&&P.x-(isUp(P.x)?UX:0)<LD[1]+.05&&P.z<Z0+.1&&P.z>-7;
function rideLift(){ if(veilT)return; const v=$('veil');veilT=1;Snd.ding();v.classList.add('on');setTimeout(()=>{ if(!playing){v.classList.remove('on');veilT=0;return;} const u=isUp(P.x);P.x=(u?0:UX)+LX;P.z=-5.55;P.yaw=0;P.pitch=-.04;P.vx=P.vz=0;dirty=true;if(!u){boardPaint();crewPaint();screenPaint();}Snd.door();if(!u){if(!S.tr.lift)UI.banner('Home and gifts','The first floor above the shop');track('lift',1);}setTimeout(()=>{v.classList.remove('on');veilT=0;},130);},300); }
/* the box of space that is lit as indoors, for the floor the camera is on */
const roomBox=()=>isUp(R.cam.x)?[UX+X0,UX+10,Math.min(UB,SB[0]),Z1]:[hasWC()&&R.cam.z<4.8?WX:X0,roomX1(),Math.min(backZ(),hasUp()?LB:0),Z1];
function floorStep(){ const z=zoneOfX(R.cam.x),u=z||(isUp(R.cam.x)?'up':'');R.win=null;R.env.lit=1;if(z)zoneEnv(R.env,z);if(u!==floorWas){floorWas=u;dirty=true;} }

/* ---------- the shop's back wall downstairs, with gaps for the stock room and the elevator ---------- */
function backWall(rm,wall,pc,x0,x1,gaps,ox){ let x=x0;for(const [g,h]of gaps){if(g-x>.02)wall(ox+(x+g)/2,Z0-.05,g-x,.1);rm.add('box',ox+(g+h)/2,2.68,Z0-.05,h-g,.96,.1,pc,{b:0,mode:9});x=h;}if(x1-x>.02)wall(ox+(x+x1)/2,Z0-.05,x1-x,.1); }
function drawShaft(rm,ox,open){ const A=Atlas.r,c=ox+(LD[0]+LD[1])/2,w=LD[1]-LD[0],fr=0xb9a26a; for(const x of LD)rm.add('box',ox+x,1.12,Z0-.03,.08,2.24,.2,fr,{g:.8,b:.01});rm.add('box',c,2.27,Z0-.03,w+.16,.1,.2,fr,{g:.8,b:.01});
  rm.add('box',c,2.56,Z0+.03,1.02,.3,.03,0xffffff,{t:ox?A.liftd:A.liftu,f:2,b:.008,g:.3}); rm.add('box',ox+LD[1]+.17,1.18,Z0+.02,.12,.24,.03,0xd9cfae,{g:.8,b:.01});rm.add('cyl',ox+LD[1]+.17,1.18,Z0+.04,.05,.01,.05,0xffcf4a,{e:.8});
  if(!open){for(const s of[-1,1])rm.add('box',c+s*w/4,1.1,Z0-.0,w/2-.01,2.2,.05,0xa9b3b6,{g:.8,b:.006});return;}
  const m=0xcfd6d8;rm.add('box',c,1.2,LB,w,2.4,.06,m,{g:.7,b:0});for(const s of[-1,1])rm.add('box',c+s*(w/2+.02),1.2,(LB+Z0)/2,.05,2.4,Z0-LB,m,{g:.7,b:0});rm.add('box',c,-.02,(LB+Z0)/2,w,.06,Z0-LB+.1,0x5a4636,{b:0,g:.3});rm.add('box',c,2.4,(LB+Z0)/2,w,.05,Z0-LB,0xf2efe6,{b:0});rm.add('box',c,2.36,(LB+Z0)/2,.5,.03,.8,0xfffaf0,{e:1.1});rm.add('box',c,.98,LB+.07,w-.12,.05,.05,0xb9a26a,{g:.9});
  rm.add('box',c,1.62,LB+.04,.62,.62,.012,0xffffff,{t:A.pip,f:2,b:0,mode:20,g:0}); }
let liftK=[0,0];
/* sliding doors open for whoever is near, on each floor */
function drawLiftDoors(b,dt){ if(!hasUp())return; [0,UX].forEach((ox,n)=>{ const c=ox+(LD[0]+LD[1])/2,w=LD[1]-LD[0],near=(n===1)===isUp(P.x)&&Math.abs(P.x-c)<1.5&&P.z<-3.2||[...people,...Object.values(staff)].some(q=>Math.abs(q.x-c)<1&&q.z<-3.9&&q.z>-6.6);liftK[n]=lerp(liftK[n],near?1:0,Math.min(1,dt*6));if((n===1)!==isUp(R.cam.x))return;
  for(const s of[-1,1])b.add('box',c+s*(w/4+liftK[n]*w*.235),1.1,Z0-.05,(w/2-.01)*(1-liftK[n]*.9),2.2,.035,0xa9b3b6,{g:.8,b:.006}); }); }

/* ---------- the floor itself ---------- */
const UWALL=0xe9b7a2, UTRIM=0x7a3b52;
function drawUp(rm,st,fl,gb){ const A=Atlas.r,at=(x,y,z,r)=>T.at(UX+x,y||0,z,r||0),B=(...q)=>rm.add('box',UX+q[0],...q.slice(1)),O=(...q)=>st.add('box',UX+q[0],...q.slice(1)); T.at(0,0,0,0);
  fl.add('box',UX+2.5,-.05,0,15,.1,10,0xc99a66,{mode:14,g:.6,b:0});
  const wall=(x,z,w,d)=>{const W=w>d;rm.add('box',x,2.15,z,w,2,d,UWALL,{b:0,mode:9});rm.add('box',x,.575,z,w+(W?0:.012),1.15,d+(W?.012:0),0xf6efe2,{b:0,mode:2,g:.4});rm.add('box',x,1.17,z,w+(W?0:.03),.06,d+(W?.03:0),UTRIM,{b:.01});};
  backWall(rm,wall,UWALL,-5.1,10.1,gapsUp(),UX);wall(UX-5.05,0,.1,10);wall(UX+10.05,0,.1,10);B(2.5,3.16,0,15,.08,10,0xf6f1e8,{b:0});for(const z of[-4.96,4.96])B(2.5,3.05,z,15,.14,.06,UTRIM,{b:.01});
  drawShaft(rm,UX,true);
  // hanging lamps in place of strip lights
  for(const x of[-3,.4,3.8,7.6])for(const z of[-2.6,1.9]){rm.add('cyl',UX+x,2.95,z,.015,.4,.015,0x3a2a2e);rm.add('sph',UX+x,2.66,z,.42,.34,.42,0xfff1d2,{e:.95});rm.add('cyl',UX+x,2.84,z,.16,.05,.16,UTRIM,{g:.5});}
  // the front: tall windows over the street, seats under them
  let x=-5;for(const [a,c]of[[-4.1,-1.3],[-.4,2.4],[3.3,6.1],[7,9.3]]){B((x+a)/2,1.6,5.02,a-x,3.2,.14,UWALL,{b:0,mode:9});B((a+c)/2,.36,5.02,c-a,.72,.14,0xf6efe2,{b:0,mode:2});B((a+c)/2,2.98,5.02,c-a,.36,.14,UWALL,{b:0,mode:9});B((a+c)/2,.74,4.93,c-a+.1,.06,.3,UTRIM,{b:.012});gb.add('box',UX+(a+c)/2,1.77,5.03,c-a,2.06,.02,0xdff0ff,{g:1,b:0});for(let i=0;i<=3;i++)B(a+(c-a)*i/3,1.77,5.0,.05,2.06,.09,0xfff6e3);B((a+c)/2,2.1,5.0,c-a,.04,.08,0xfff6e3);for(const s of[-1,1])for(let j=0;j<4;j++)rm.add('cyl',UX+(s<0?a+.04+j*.09:c-.04-j*.09),1.86,4.88,.12,2.15,.09,j%2?0xd97b8a:0xe48f9c,{g:0});B((a+c)/2,2.95,4.87,c-a+.3,.05,.05,0xb9a26a,{g:.8});x=c;}B((x+10)/2,1.6,5.02,10-x,3.2,.14,UWALL,{b:0,mode:9});
  drawView(rm);
  // rugs, plants and the wall sign
  st.add('cyl',UX+.6,.006,-2.5,3.6,.012,2.2,0xd97b8a,{g:0});st.add('cyl',UX+.6,.010,-2.5,3.1,.012,1.8,0xf6e6cf,{g:0});st.add('cyl',UX+.6,.014,-2.5,2.5,.012,1.35,UTRIM,{g:0});
  for(const px of[-4.65,9.65]){at(px,0,4.6);st.add('tub',0,.22,0,.5,.44,.5,0xf6efe2,{g:.4});for(let i=0;i<12;i++){T.push().tr(0,.42,0).ry(i*2.4).rx(.22+.06*(i%6));st.add('sph',0,.5,0,.16,.95,.03,i%2?0x3f8a4c:0x57a35c,{g:.4});T.pop();}}
  at(-4.985,2.28,0,PI/2);rm.add('box',0,0,0,2.6,.62,.03,0xffffff,{t:A.uhome,f:2,b:.012,g:.2});at(9.985,2.2,-2.7,-PI/2);rm.add('box',0,0,0,.82,1.12,.04,0xffcf4a,{g:.5});rm.add('box',0,0,.024,.72,1.0,.01,0xffffff,{t:A.post2,f:2,b:0,g:0});T.at(0,0,0,0);
  UR.forEach(r=>{const dc=UX+r.d,fr=UTRIM;for(const s of[-1,1])rm.add('box',dc+s*UD,1.12,Z0-.03,.09,2.24,.2,fr,{g:.4,b:.01});rm.add('box',dc,2.27,Z0-.03,2*UD+.18,.1,.2,fr,{g:.4,b:.01});rm.add('box',dc,2.54,Z0+.03,1.24,.27,.03,0xffffff,{t:A[r.t],f:2,b:.008,g:.3});if(!hasSuite()){rm.add('box',dc,1.1,Z0-.01,2*UD-.06,2.2,.05,0xf6efe2,{mode:2,g:.3});rm.add('sph',dc+.36,1.05,Z0+.04,.07,.07,.07,0xb9a26a,{g:.9});rm.add('box',dc,1.5,Z0+.02,.5,.26,.01,0xffffff,{t:A.ulv,f:2,b:0});}});
  drawStore(rm,st); if(hasSuite())drawSuite(rm,st,gb);
  if(S.up.helper){const[sx,sz]=tw(tillF(2),4.6,2.4);T.at(sx,0,sz,0);st.add('cyl',0,.44,0,.36,.07,.36,0x7a3b52,{g:.2});st.add('cyl',0,.22,0,.05,.42,.05,0xb9a26a,{g:.8});st.add('cyl',0,.015,0,.34,.03,.34,0x33393b,{g:.6});T.at(0,0,0,0);}
  for(const n of S.up.helper?[2,3]:[3]){const f=tillF(n);drawTill(st,f);T.at(f.x,2.52,2.4,0);rm.add('box',0,0,0,.95,.27,.03,0xffffff,{t:A.sg4,f:1,b:.008,g:.3});for(const s of[-1,1])rm.add('box',s*.38,.32,0,.01,.4,.01,0x888888);T.at(0,0,0,0);}
  fxList().filter(f=>UPK(f.k)&&!(MV.f&&MV.f.k===f.k&&MV.f.i===f.i)).forEach(f=>{drawFixture(st,gb,f);f.F.s.forEach((_,j)=>drawSlot(st,f,j));});
  S.boxes.filter(o=>isUp(o.x)).forEach(o=>{T.at(o.x,o.y,o.z,o.r);drawBox(st,o.p);});T.at(0,0,0,0); }
/* what you see out of the windows: the park across the road and the city behind it, one floor down */
function drawView(b){ const g=snowy()?0xe9eff2:0x6fa457; b.add('box',UX+2.5,-4.2,34,90,.2,30,g,{b:0});b.add('box',UX+2.5,-4.1,13.8,90,.2,11,0x5a5d63,{b:0});for(let i=-9;i<10;i++)b.add('box',UX+2.5+i*4.4,-3.98,13.8,2,.02,.14,0xf6d15a,{b:0});b.add('box',UX+2.5,-3.4,22.4,60,1,.5,0x3f7d45,{b:.1});
  for(let i=0;i<15;i++){const x=UX-24+i*3.7+Math.sin(i*5)*1.1,z=26+(i*7%5)*2.6,s=2.6+(i*3%4)*.45;b.add('cyl',x,-3,z,.35,2.6,.35,0x7a5234);b.add('sph',x,-.6+s*.2,z,s,s*1.1,s,snowy()?0xdfe9ee:i%3?0x4f9a4f:0x67b05a,{g:0});}
  for(let i=0;i<19;i++){const w=5+(i*7%4)*1.6,h=9+(i*11%7)*3.1;b.add('box',UX-46+i*5.4,h/2-4.2,52+(i%3)*5,w,h,5,[0x9fb0c4,0xc9b7a2,0x8d9bb5,0xb8a6b4][i%4],{mode:8,b:0});} }
function drawSuite(rm,st,gb){
  drawOffice(rm,st,gb); drawCrewRoom(rm,st,gb); }
function drawStore(rm,st){ const A=Atlas.r,cx=UX+(SR[0]+SR[1])/2,cz=(SB[0]+Z0)/2,w=SR[1]-SR[0],l=Z0-SB[0],dc=UX+SR[2],wc=0xdccfb8,W=(x,z,a,d)=>{rm.add('box',x,1.6,z,a,3.2,d,wc,{b:0,mode:4});};
  for(const s of[-1,1])rm.add('box',dc+s*UD,1.12,Z0-.03,.09,2.24,.2,UTRIM,{g:.4,b:.01});rm.add('box',dc,2.27,Z0-.03,2*UD+.18,.1,.2,UTRIM,{g:.4,b:.01});rm.add('box',dc,2.54,Z0+.03,1.24,.27,.03,0xffffff,{t:A.ustr,f:2,b:.008,g:.3});
  rm.add('box',cx,-.05,cz,w,.1,l,0xb9b2a6,{mode:5,b:0,g:.2});W(cx,SB[0]-.05,w,.1);W(UX+SR[0]-.05,cz,.1,l);W(UX+SR[1]+.05,cz,.1,l);rm.add('box',cx,3.16,cz,w,.08,l,0xeee9df,{b:0});for(const z of[[-6.3,-8.2],[-6.3,-8.7,-11.2],[-6.3,-8.9,-11.7,-14.6]][upLv()-1])rm.add('box',cx,3.09,z,1.3,.05,.28,0xfffaf0,{e:1.1,b:.01});
  for(const [x,z,a,d]of[[cx,SB[0]+.012,w,.02],[UX+SR[1]-.012,cz,.02,l]])rm.add('box',x,2.12,z,a,.1,d,0xd97b8a,{b:0}); RACKS.forEach(r=>{if(r.t==='gift'&&rackOn(r))drawRack(st,r);}); S.store.forEach(b=>{if(RACKS[b.k].t==='gift')drawStored(st,b);});T.at(0,0,0,0);
  rm.add('box',UX+SR[0]+.02,1.6,-5.95,.02,.44,.32,0xa87444);rm.add('box',UX+SR[0]+.035,1.58,-5.95,.01,.36,.26,0xfffdf4,{b:0});for(let i=0;i<4;i++)rm.add('box',UX+SR[0]+.042,1.68-i*.07,-5.95,.004,.02,.19,i%2?0xd97b8a:0x6f7a7c,{b:0});rm.add('box',UX+SR[0]+.045,1.81,-5.95,.02,.05,.12,0xb9a26a,{g:.8}); }
/* the new floor from the street */
function drawFacade(rm,gb){ if(!hasUp())return; const x1=roomX1(),cx=(X0+x1)/2,w=x1-X0,n=5;rm.add('box',cx,5.75,Z1-1.4,w,3.1,3,0xb8644a,{mode:3,b:0});rm.add('box',cx,7.38,Z1-1.35,w+.35,.2,3.3,0xf2e8d0,{b:.03});if(snowy())rm.add('box',cx,7.52,Z1-1.35,w+.3,.12,3.25,0xf5f9fb,{b:.04});
  for(let i=0;i<n;i++){const x=X0+w*(i+.5)/n;rm.add('box',x,5.75,Z1+.12,1.9,1.9,.08,0xfff6e3,{b:.01});rm.add('box',x,5.75,Z1+.165,1.7,1.7,.02,0xf2c987,{e:.28,b:0,g:.6});for(const s of[-1,1])rm.add('box',x+s*.68,5.75,Z1+.18,.3,1.68,.02,0xd97b8a,{b:0});rm.add('box',x,5.75,Z1+.2,.06,1.7,.03,0xfff6e3);rm.add('box',x,5.95,Z1+.2,1.7,.06,.03,0xfff6e3);rm.add('box',x,4.74,Z1+.28,2,.1,.34,0x7a3b52);for(let j=0;j<7;j++)rm.add('sph',x-.75+j*.25,4.9,Z1+.3,.24,.2,.22,[0xe5436b,0x4f9a4f,0xffcf4a][j%3],{g:0});}
  rm.add('box',cx,6.98,Z1+.16,4.2,.42,.05,0xffffff,{t:Atlas.r.uhome,f:2,b:.01,e:.12}); }

/* ---------- looking and using ---------- */
const PLANS={fly:{n:'Flyer push',d:'10% more shoppers walk in today'},bulk:{n:'Bulk deal',d:'Orders cost 8% less today'},show:{n:'Window display',d:'Home and gift items are twice as popular today'}}, planIs=k=>S.d.plan===k&&hasSuite(), crewFast=()=>S.d.brew?1.15:1;
const upsOf=id=>UPS.find(u=>u.id===id);
function upTargets(t){ const u=isUp(P.x),ox=u?UX:0; if(S.up.expand&&P.z<-1.5)t([ox+LD[0],0,LB,ox+LD[1],2.3,Z0+.06],inCar()?9:2.7,{k:'lift'}); if(!S.up.expand&&P.z>5.2)t([5.6,.5,4.9,9.4,2.4,5.3],3.6,{k:'lease'}); if(!u)return; if(P.z<Z0&&P.x>UX+SR[0])t([UX+SR[0],1.36,-6.15,UX+SR[0]+.12,1.84,-5.75],2.8,{k:'tidy'}); {const r=tr4(tillF(3),COUNTER);t([r[0],0,r[2],r[1],1.35,r[3]],3,{k:'reg',i:3});}
  if(!hasSuite()){UR.forEach(r=>t([UX+r.d-UD,0,Z0-.1,UX+r.d+UD,2.2,Z0+.05],2.6,{k:'udoor',r}));return;} if(P.z<Z0-.05){t([UX-4.3,.4,-9,UX-2.5,1.3,-8.1],2.6,{k:'desk'});t([UX-4.35,1.48,UB,UX-2.45,2.48,UB+.08],3.3,{k:'board'});for(const n in CPIC){const v=CPIC[n],s=v.yaw===PI;t([UX+v.x-(s?v.hw:.08),v.y-v.hh,v.z-(s?.08:v.hw),UX+v.x+(s?v.hw:.05),v.y+v.hh,v.z+(s?.03:v.hw)],3.6,{k:'cpic',n});}t([UX+3.5,0,-9.6,UX+4.95,1.45,-8.9],2.6,{k:'brew'});} }
function upDescribe(t){ const u=id=>upsOf(id); switch(t.k){
  case 'lift':return hasUp()?isUp(P.x)?['Elevator','Back down to the shop','Go down']:['Elevator','Up to home and gifts','Go up']:nearRow('Elevator','loft');
  case 'lease':return nearRow('Space next door','expand'); case 'udoor':return nearRow(t.r.id==='office'?'Office':'Staff room','suite');
  case 'tidy':return['Clipboard','Sort the boxes on these racks by kind','Tidy up'];
  case 'cpic':return[t.n==='loc'?'You and '+favLocal().n:CPIC[t.n].n,t.n==='star'?starWhy():CPIC[t.n].of?'Look closer, or decorate the office':'Look closer, or decorate the crew room','Look'];
  case 'board':return['Your board','Read your notes, or decorate the office','Look'];
  case 'desk':return['Your desk',S.d.plan?'Today: '+PLANS[S.d.plan].n:'Use your computer: sales and a plan for today','Sit down']; case 'brew':return['Coffee bar',S.d.brew?'Your crew has had theirs today':'Make a pot. Your crew works 15% faster today',S.d.brew?'':'Make coffee']; } return null; }
function upUse(t){ switch(t.k){ case 'lift':if(hasUp())rideLift();else nearBuy('loft');break; case 'lease':nearBuy('expand');break; case 'udoor':nearBuy('suite');break; case 'desk':deskOpen();break; case 'board':boardOpen();break; case 'cpic':picOpen(t.n);break; case 'tidy':{const n=tidyStore(isUp(P.x));if(n){Snd.goal();UI.toast('All sorted. '+n+(n===1?' box':' boxes')+' on the racks','good');save();}else UI.toast('Nothing on the racks yet','warn');break;}
  case 'brew':if(S.d.brew)break;if(!crewN(S)){UI.toast('Hire some help first','warn');break;}S.d.brew=1;track('brew',1);Snd.goal();UI.toast('Fresh coffee! Your crew works 15% faster today','good');save();break; } }
/* big rooms can be bought in the tablet, or on the spot: walk up, look, and say yes on a card */
const priceOf=u=>$m(u.c).replace('.00',''), nearRow=(n,id)=>{const u=upsOf(id);return S.lv<u.lv?[n,'Unlock at level '+u.lv,'']:[n,priceOf(u),'Buy'];};
function nearBuy(id){ const u=upsOf(id),no=S.cash<u.c; if(S.lv<u.lv||S.up[id])return; UI.open('near',`<div class="card"><h2>${u.n}</h2><p>${u.d}</p><p><b>${priceOf(u)}</b>${no?'<br>You need '+$m(u.c-S.cash)+' more.':''}</p><button class="btn" data-up="${id}" data-near ${no?'disabled':''}>Buy it</button> <button class="btn w" data-x>Not now</button></div>`); }
function planPick(k){ if(S.d.plan||!PLANS[k])return;S.d.plan=k;track('plan',1);screenPaint();Snd.goal();UI.close();UI.banner(PLANS[k].n,PLANS[k].d);save(); }

/* ---------- home and gift things to sell ---------- */
const HOME={candle:1,mug:1,plush:1,pillow:1,frame:1,lamp:1,clock:1,teapot:1,lsoap:1,lsoft:1,lbask:1};
function drawHome(b,id){ const V=(...c)=>c[bqN%c.length]; switch(id){
  case 'candle':{const c=V(0xf6c9d2,0xcfe3c4,0xf7e2a8);b.add('cyl',0,.055,0,.095,.11,.095,c,{g:.5});b.add('cyl',0,.055,0,.097,.05,.097,0xfff6e3,{g:0});b.add('cyl',0,.118,0,.1,.018,.1,0xb9a26a,{g:.8});break;}
  case 'mug':{const c=V(0xd92f25,0x2f7d45,0xffcf4a,0x3f7d8c);b.add('cyl',0,.055,0,.09,.11,.09,c,{g:.7});b.add('cyl',0,.108,0,.076,.006,.076,0x3a2418);for(const y of[.035,.075])b.add('box',.06,y,0,.04,.014,.016,c,{b:.005,g:.6});b.add('box',.078,.055,0,.014,.05,.016,c,{b:.005,g:.6});b.add('box',0,.055,.045,.06,.06,.004,0xffffff,{t:Atlas.r.pip,f:2,b:0,mode:20});break;}
  case 'plush':{b.add('sph',0,.12,0,.2,.19,.18,0xe0362b,{g:0});for(const s of[-1,1]){b.add('sph',s*.1,.11,.02,.06,.06,.06,0xfff6e3,{g:0});b.add('sph',s*.045,.025,.045,.065,.05,.09,0xf0b51e,{g:0});b.add('sph',s*.035,.135,.085,.018,.03,.012,0x1a1216,{g:.8});}b.add('sph',0,.075,.075,.13,.07,.05,0xfff6e3,{g:0});b.add('sph',0,.215,0,.12,.03,.12,0x3f8a4c,{g:0});b.add('cyl',0,.235,0,.016,.04,.016,0x3f8a4c);break;}
  case 'pillow':{const c=V(0xd97b8a,0x4f93a3,0xf0b51e);T.push().rx(-.12);b.add('pil',0,.17,0,.34,.33,.13,c,{g:0});b.add('pil',0,.17,.028,.17,.17,.09,mixc(c,0xffffff,.6),{g:0});T.pop();break;}
  case 'frame':{T.push().rx(-.14);b.add('box',0,.13,0,.21,.26,.022,V(0xb9a26a,0x5a3a28,0xfff6e3),{g:.5,b:.005});b.add('box',0,.13,.012,.16,.21,.004,0xffffff,{t:V(Atlas.r.post1,Atlas.r.post2),f:2,b:0});T.pop();break;}
  case 'lamp':{b.add('cyl',0,.015,0,.13,.03,.13,0x5a4636,{g:.5});b.add('sph',0,.09,0,.12,.13,.12,V(0x4f93a3,0xd97b8a,0x7a3b52),{g:.8});b.add('cyl',0,.18,0,.02,.09,.02,0xb9a26a,{g:.8});b.add('tub',0,.285,0,.24,.16,.24,0xfff1d2,{e:.45});break;}
  case 'clock':{T.push().tr(0,.13,0).rx(PI/2-.12);b.add('cyl',0,0,0,.25,.045,.25,V(0xd92f25,0x2f7d45,0x3f7d8c),{g:.5});b.add('cyl',0,.02,0,.2,.012,.2,0xfff9ee);b.add('box',0,.03,-.032,.012,.004,.07,0x1a1216,{b:0});b.add('box',.026,.03,0,.056,.004,.012,0x1a1216,{b:0});T.pop();break;}
  case 'lsoap':{const c=0x2f7fb8;b.add('box',0,.095,0,.165,.19,.095,c,{b:.02,g:.6});b.add('box',-.02,.198,0,.11,.03,.075,c,{b:.012,g:.6});T.push().tr(.055,.205,0).rz(-.5);b.add('box',0,0,0,.075,.022,.03,c,{b:.01,g:.6});T.pop();b.add('cyl',-.035,.235,0,.058,.045,.058,0xffcf4a,{g:.5});b.add('box',0,.09,.049,.13,.12,.004,0xffffff,{t:Atlas.r.lblS,f:2,b:0});b.add('box',0,.09,-.049,.13,.12,.004,0xffffff,{t:Atlas.r.lblS,f:1,b:0});break;}
  case 'lsoft':{const c=0xb48ae0;b.add('cap',0,.1,0,.125,.2,.095,c,{g:.6});b.add('box',0,.05,0,.12,.1,.09,c,{b:.02,g:.6});b.add('cyl',0,.215,0,.062,.05,.062,0xfff6e3,{g:.5});b.add('box',0,.095,.047,.095,.095,.004,0xffffff,{t:Atlas.r.lblC,f:2,b:0});b.add('box',0,.095,-.047,.095,.095,.004,0xffffff,{t:Atlas.r.lblC,f:1,b:0});break;}
  case 'lbask':{const c=V(0xfff6e3,0x8fd0f0,0xf6c9d2),i=0x2b5a78;T.push().sc(.79);b.add('box',0,.012,0,.29,.024,.2,c,{b:.006});for(const y of[.05,.1,.15])for(const s of[-1,1]){b.add('box',0,y,s*(.098+y*.12),.3+y*.24,.026,.012,c,{b:.004,g:.4});b.add('box',s*(.145+y*.12),y,0,.012,.026,.2+y*.24,c,{b:.004,g:.4});}for(const s of[-1,1])for(const q of[-1,1])b.add('box',s*.155,.09,q*.108,.02,.17,.02,c,{b:.006});b.add('box',0,.09,0,.27,.15,.18,i,{b:0});for(const s of[-1,1]){b.add('box',0,.18,s*.124,.36,.022,.02,c,{b:.008,g:.4});b.add('box',s*.172,.18,0,.02,.022,.26,c,{b:.008,g:.4});}b.add('box',-.06,.195,0,.14,.05,.17,0xe48f9c,{b:.02,g:0});b.add('box',.075,.2,.01,.12,.06,.16,0xfff6e3,{b:.022,g:0});b.add('box',.0,.235,-.02,.15,.035,.13,0x7fb8c2,{b:.015,g:0});T.pop();break;}
  case 'teapot':{const c=V(0xf6efe2,0xf6c9d2,0xbfe0e6);b.add('sph',0,.085,0,.17,.15,.17,c,{g:.8});b.add('sph',0,.16,0,.09,.03,.09,c,{g:.8});b.add('sph',0,.18,0,.025,.025,.025,0xd92f25);T.push().tr(.1,.095,0).rz(-.8);b.add('cyl',0,.02,0,.028,.1,.028,c,{g:.8});T.pop();b.add('box',-.105,.09,0,.018,.09,.018,c,{b:.007});for(const y of[.05,.13])b.add('box',-.088,y,0,.04,.016,.018,c,{b:.006});for(let i=0;i<5;i++){const a=i*.62-1.24;b.add('sph',Math.sin(a)*.082,.085,Math.cos(a)*.082,.022,.022,.012,0xe5436b);}break;}
 } }

/* ---------- breaks: when the shop is quiet the crew take turns on the staff room sofa. A rush, a job or a thief gets them straight back up.
   k.br: st 0 walking up, 1 sitting, 2 standing up; sk runs 0 to 1 as they sit down ---------- */
const SOFA=[.97,1.73], BRKFOR=26, BRKWHO=['clerk','clerk2','cleaner','guard'], brkN=()=>BRKWHO.filter(k=>staff[k]&&staff[k].br).length;
let brkT=8,brkChk=0;
const quiet=()=>S.phase==='prep'||(S.phase==='open'&&S.t<1140&&!isRush()&&!(S.hp>0)&&TL.every(t=>t.q.length<3)&&!people.some(c=>c.st==='run'||c.st==='grab'||c.st==='casing'));
const brkBusy=(n,k)=>n.startsWith('clerk')?!!clerkJob(k):n==='cleaner'?S.spills.length>0:!!(thiefAt&&S.phase==='open'&&S.t>thiefAt-50);
const brkFree=(n,k)=>!k.hold&&!k.job&&!k.br&&!k.esc&&!k.run&&!(S.phase==='open'&&S.d.brk&&S.d.brk[n])&&!brkBusy(n,k);
function brkStep(dt){ const h=staff.helper; if(h&&!(h.path&&h.path.length)){const w=TL[2].q.length||TL[2].co||S.phase==='closing';h.idle=w?0:(h.idle||0)+dt;h.sk=clamp((h.sk||0)+(h.idle>4?dt*2.2:-dt*5),0,1);const f=tillF(2),[a,c]=tw(f,4.15,2.4),[x,z]=tw(f,4.6,2.4);h.x=lerp(a,x,h.sk);h.z=lerp(c,z,h.sk);h.sp=0;}
  if(!hasSuite())return; brkChk-=dt; const chk=brkChk<0;if(chk)brkChk=1.5; brkT-=dt;
  if(brkT<0){brkT=5;if(brkN()<2&&quiet()){const l=BRKWHO.filter(n=>staff[n]&&brkFree(n,staff[n]));if(l.length){const n=pickR(l),k=staff[n],i=BRKWHO.some(q=>staff[q]&&staff[q].br&&staff[q].br.i===0)?1:0;k.br={i,st:0,t:BRKFOR,w:0,p:S.phase};k.mop=0;k.v=1.7;k.go=0;go(k,UX+SOFA[i],-8.42);brkT=S.phase==='prep'?6:20;}}}
  for(const n of BRKWHO){const k=staff[n],r=k&&k.br;if(!r)continue; k.reach=0;const back=chk&&r.st<2&&(S.phase==='closing'||r.p!==S.phase||!quiet()||brkBusy(n,k));
    if(back)r.st=r.st===1?2:3; if(r.st===3){k.br=null;k.path=null;k.t=0;k.sk=0;k.beat=null;k.go=0;continue;}
    if(r.st===0){r.w+=dt;if(r.w>75){r.st=3;continue;}if(walk(k,dt)){r.st=1;Snd.p&&isUp(P.x)&&Snd.p('thud',.25,1.3);}}
    else if(r.st===1){k.sk=Math.min(1,(k.sk||0)+dt*1.8);if(k.sk===1){r.t-=dt;if(S.phase==='open'&&r.p==='open'&&!r.c&&r.t<BRKFOR-8){r.c=1;S.d.brk={...S.d.brk,[n]:1};track('brk',1);}if(!r.s&&isUp(P.x)&&Math.hypot(P.x-k.x,P.z-k.z)<3.4){r.s=1;say(k,pickR(['Five minutes, boss!','This sofa is the best.','Ahh. My feet needed this.','Quiet day so far, huh?','Back down in a minute!']),3);}if(r.t<0&&S.phase==='open')r.st=2;}}
    else{k.sk=Math.max(0,(k.sk||0)-dt*2.4);if(!k.sk)r.st=3;}
    if(r.st===1||r.st===2){k.sk=k.sk||0;const e=k.sk*k.sk*(3-2*k.sk);k.x=UX+SOFA[r.i];k.z=lerp(-8.42,-9.0,e);k.yaw=angTo(k.yaw,0,dt*9);k.sp=0;} } }
