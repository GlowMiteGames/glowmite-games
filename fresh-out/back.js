/* Fresh Out - the stock room: dry racks, a veg corner, a walk-in cooler, a freezer room, and the stocker's rounds */
'use strict';
/* the room sits behind the back wall. BK: x from, x to, back z. BD: doorway. PART: cooler wall x, opening z from, z to */
let CZ=-8.95; const BK=[-1.2,5,-12.4], BD=[1.7,3.1], PART=[1.15,-7.75,-6.35], FRZ=[1.15,-10.95,-9.55], hasBack=()=>!!S.up.back, backLv=()=>!S.up.back?0:!S.up.back2?1:S.up.back3?3:2, backZ=()=>hasBack()?BK[2]:Z0;
/* four areas: dry food, vegetables, the cooler and the freezer */
const ZN={dry:{n:'Dry food rack',w:'This rack is for dry food and gifts',c:0x3f5f86,s:0xc9a878,e:0xe07b2a},veg:{n:'Veg corner',w:'This corner is for fruit and veg',c:0x4d7a45,s:0xc9a878,e:0x3f9a4c},cold:{n:'Walk-in cooler',w:'The cooler is for fridge food',c:0x7f959e,s:0xd6e0e3,e:0x2f86b5},frz:{n:'Freezer room',w:'This room is for frozen food',c:0x6f86a0,s:0xe4eef5,e:0x1b4f7a},gift:{n:'Storage rack',w:'These racks are for gifts and dry food',c:0x7a5a68,s:0xe3c9a4,e:0xd97b8a}}, zoneOf=p=>({shelf:'dry',gift:hasUp()?'gift':'dry',produce:'veg',fridge:'cold',freezer:'frz'})[PR[p].k], ZGO={dry:'Dry food goes on the racks by the right wall',veg:'Fruit and veg go in the veg corner at the back',cold:'Fridge food goes in the walk-in cooler',frz:'Frozen food goes in the freezer room',gift:'Gifts go in the storage room upstairs, or on the dry food racks'};
const RACKS=[{x:4.68,z:-6.65,r:-PI/2,t:'dry'},{x:4.68,z:-8.4,r:-PI/2,t:'dry'},{x:4.68,z:-10.15,r:-PI/2,t:'dry'},{x:-.05,z:-8.6,r:0,t:'cold',cold:1},{x:-.91,z:-6.55,r:PI/2,t:'cold',cold:1},{x:-.05,z:-12.1,r:0,t:'frz',cold:1},{x:-.91,z:-10.05,r:PI/2,t:'frz',cold:1},{x:2.15,z:-12.1,r:0,t:'veg'},{x:3.87,z:-12.1,r:0,t:'veg'},
  /* the storage room upstairs. New racks only ever go at the end: saves remember racks by number */
  {x:109.68,z:-6.25,r:-PI/2,t:'gift'},{x:109.68,z:-7.95,r:-PI/2,t:'gift'},{x:108.8,z:-9.3,r:0,t:'gift'},{x:107.1,z:-9.3,r:0,t:'gift'},{x:106.5,z:-7.6,r:PI/2,t:'gift'},
  /* level 2 of the stock room: six more. lv: the room level a rack comes with */
  {x:4.68,z:-11.9,r:-PI/2,t:'dry',lv:2},{x:4.68,z:-13.65,r:-PI/2,t:'dry',lv:2},{x:1.47,z:-9.62,r:PI/2,t:'dry',lv:2},{x:1.47,z:-14,r:PI/2,t:'veg',lv:2},{x:-.91,z:-8.3,r:PI/2,t:'cold',cold:1,lv:2},{x:-.91,z:-13.45,r:PI/2,t:'frz',cold:1,lv:2},
  /* level 3: six more again */
  {x:4.68,z:-15.4,r:-PI/2,t:'dry',lv:3},{x:4.68,z:-17.15,r:-PI/2,t:'dry',lv:3},{x:1.47,z:-11.55,r:PI/2,t:'dry',lv:3},{x:1.47,z:-17.85,r:PI/2,t:'veg',lv:3},{x:-.91,z:-10.05,r:PI/2,t:'cold',cold:1,lv:3},{x:-.91,z:-17,r:PI/2,t:'frz',cold:1,lv:3},
  /* the storage room upstairs, levels 2 and 3 */
  {x:109.68,z:-9.65,r:-PI/2,t:'gift',lv:2},{x:109.68,z:-11.35,r:-PI/2,t:'gift',lv:2},{x:106.5,z:-9.3,r:PI/2,t:'gift',lv:2},{x:106.5,z:-11,r:PI/2,t:'gift',lv:2},
  {x:109.68,z:-13.05,r:-PI/2,t:'gift',lv:3},{x:109.68,z:-14.75,r:-PI/2,t:'gift',lv:3},{x:106.5,z:-12.7,r:PI/2,t:'gift',lv:3},{x:106.5,z:-14.4,r:PI/2,t:'gift',lv:3}], RW=1.62, RD=.5, RL=[.16,.76,1.36], RN=9;
/* which racks are there yet, and what each takes. Gifts and dry food can share */
/* levels 2 and 3 are deeper rooms: the back wall, the wall between the cooler and the freezer and the racks that stand against them move back. [level 1, level 2, level 3] */
const DEEP={3:[-8.6,-10.35,-12.1],5:[-12.1,-16.3,-20.5],6:[-10.05,-11.7,-13.5],7:[-12.1,-16.3,-20.5],8:[-12.1,-16.3,-20.5],17:[-14,-14,-15.9],19:[-13.45,-13.45,-15.25]};
function setBack(){ const n=Math.max(0,backLv()-1); BK[2]=[-12.4,-16.6,-20.8][n];CZ=[-8.95,-10.7,-12.45][n];FRZ[1]=[-10.95,-12.95,-14.7][n];FRZ[2]=[-9.55,-11.55,-13.3][n]; for(const k in DEEP)RACKS[k].z=DEEP[k][n]; const u=Math.max(0,upLv()-1);SB[0]=[-9.6,-13.1,-16.6][u];RACKS[11].z=RACKS[12].z=SB[0]+.3; }
/* the day it is built: loose boxes and people that would stand in a wall or a rack are moved */
function growBack(up){ setBack(); const w=RACKS.filter(r=>rackOn(r)&&(r.t==='gift')===!!up).map(r=>{const s=Math.abs(Math.sin(r.r))>.5,a=(s?RD:RW)/2,d=(s?RW:RD)/2;return[r.x-a,r.x+a,r.z-d,r.z+d];}).concat(up?[]:[[BK[0],PART[0],CZ-.1,CZ+.1]]), hx=up?UX+SR[2]:2.4;
  S.boxes=S.boxes.filter(b=>{if(isUp(b.x)!==!!up||b.z>Z0||!w.some(r=>over(r,[b.x-.24,b.x+.24,b.z-.2,b.z+.2])))return true;const f=freeRack(b.p);if(f){putAway(b,f[0],f[1]);return false;}b.x=hx+rnd(-.3,.3);b.z=-7.4;b.y=0;return true;});
  buildColliders(); for(const k of Object.values(staff))if(isUp(k.x)===!!up&&k.z<Z0&&!(k.sk>0)&&(!up||k.x>UX+SR[0])){k.x=hx;k.z=-5.9;k.path=null;if(k.hold)clerkRest(k);else k.job=null;} if(isUp(P.x)===!!up&&P.z<Z0&&(!up||P.x>UX+SR[0])){P.x=hx;P.z=-6.4;} }
const roomTip=()=>{const up=isUp(P.x),n=(up?upLv():backLv())+1,u=n<4&&UPS.find(q=>q.id===(up?'ustore':'back')+n),w=up?'storage':'stock room';return !u?'Stock some shelves first':S.lv>=u.lv?'Get the level '+n+' '+w+' in Upgrades':'A bigger '+w+' opens at level '+u.lv;};
const rackOn=r=>(r.t==='gift'?upLv():backLv())>=(r.lv||1), takes=(r,p)=>{const z=zoneOf(p);return z===r.t||(z==='gift'&&r.t==='dry')||(z==='dry'&&r.t==='gift');}, downRacks=RACKS.filter(r=>r.t!=='gift');
const isCold=p=>PR[p].k==='fridge'||PR[p].k==='freezer';
const rackSlot=(k,i)=>{const [x,z]=loc(RACKS[k],(i%3-1)*.525,0);return [x,RL[i/3|0],z];}, rackFront=k=>loc(RACKS[k],0,.72);
const storeAt=(k,i)=>S.store.find(b=>b.k===k&&b.i===i), inStore=p=>S.store.reduce((a,b)=>a+(b.p===p?b.n:0),0);
const rackRoom=t=>RACKS.reduce((a,r)=>a+(r.t===t&&rackOn(r)?RN:0),0), rackUsed=t=>S.store.filter(b=>RACKS[b.k].t===t).length;
/* boxes stored before the room had four areas move to the right one */
function sortStore(){ const w=S.store.filter(b=>!RACKS[b.k]||!rackOn(RACKS[b.k])||!takes(RACKS[b.k],b.p));if(!w.length)return;S.store=S.store.filter(b=>!w.includes(b));w.forEach((b,i)=>{const f=freeRack(b.p),q={p:b.p,n:b.n,exp:b.exp,warm:b.warm||0,rt:b.rt||0};if(f)S.store.push({...q,k:f[0],i:f[1]});else S.boxes.push({...q,x:2+(i%4)*.55,y:0,z:-7.4-(i>>2)*.45,r:0});}); }
const inCooler=b=>hasBack()&&b.x<PART[0]&&b.x>BK[0]&&b.z<Z0-.05;
/* a free place for this food. Same food is kept together when it can be */
function freeRack(p,want){ const c=zoneOf(p),o=[]; RACKS.forEach((r,k)=>{if(!rackOn(r)||!takes(r,p)||(want!==undefined&&want!==k))return;const mates=S.store.some(b=>b.k===k&&b.p===p);for(let i=0;i<RN;i++)if(!storeAt(k,i))o.push([k,i,(mates?0:1)+(r.t===c?0:2)]);}); return o.sort((a,b)=>a[2]-b[2])[0]||null; }
function putAway(b,k,i){ S.store.push({p:b.p,n:b.n,exp:b.exp,warm:b.warm||0,rt:b.rt||0,k,i}); if(RACKS[k].t==='gift')track('upstore',1); dirty=true; }
/* the clipboard: every box on this floor's racks, side by side with its own kind, oldest first */
function tidyStore(up){ const rs=RACKS.map((r,k)=>[r,k]).filter(([r])=>(r.t==='gift')===up&&rackOn(r)),n=S.store.filter(b=>rs.some(q=>q[1]===b.k)).length; for(const t of new Set(rs.map(q=>q[0].t))){const ks=rs.filter(q=>q[0].t===t).map(q=>q[1]);const l=S.store.filter(b=>ks.includes(b.k)).sort((a,b)=>PID.indexOf(a.p)-PID.indexOf(b.p)||a.exp-b.exp),by={};l.forEach(b=>(by[b.p]=by[b.p]||[]).push(b));
    /* a rack for each kind if there are enough, or else a shelf for each kind, or else just close together */
    const fits=u=>Object.values(by).reduce((a,q)=>a+Math.ceil(q.length/u),0)*u<=ks.length*RN,u=fits(RN)?RN:fits(3)?3:1;let at=0;for(const q of Object.values(by)){q.forEach((b,i)=>{const n=at+i;b.k=ks[n/RN|0];b.i=n%RN;});at+=Math.ceil(q.length/u)*u;}} dirty=true;return n; }
function takeOut(q){ S.store.splice(S.store.indexOf(q),1); dirty=true; return {p:q.p,n:q.n,exp:q.exp,warm:q.warm||0,rt:q.rt||0}; }
/* a shelf or fridge someone moved earlier may stand where the door goes */
const DZONE=[BD[0]-.25,BD[1]+.25,Z0,Z0+1.05], doorBlocked=()=>fxList().some(f=>over(fxRect(f),DZONE));

function backCols(){ const x1=roomX1(); const L=liftCols(); if(!hasBack())return L?[[-60,LD[0],-24,Z0],...L]:[[-60,60,-24,Z0]];
  return [[-60,BK[0],-24,hasWC()?-5.2:Z0],[BK[0]-.3,BK[0],-24,Z0],...(L?[[BK[1],LD[0],-24,Z0-.02],...L.slice(1)]:[[BK[1],60,-24,Z0-.02]]),[BK[0],BK[1],-24,BK[2]],[BK[0],PART[0],CZ-.05,CZ+.05],...(hasWC()?[[X0-.1,BK[0],-5.3,Z0]]:[]),[BK[0],BD[0],Z0-.12,Z0],[BD[1],BK[1]+.2,Z0-.12,Z0],[PART[0]-.05,PART[0]+.05,FRZ[2],PART[1]],[PART[0]-.05,PART[0]+.05,BK[2],FRZ[1]],[PART[0]-.05,PART[0]+.05,PART[2],Z0],
    ...downRacks.filter(rackOn).map(r=>{const s=Math.abs(Math.sin(r.r))>.5,w=(s?RD:RW)/2,d=(s?RW:RD)/2;return [r.x-w,r.x+w,r.z-d,r.z+d];})]; }
function drawRack(st,r){ T.at(r.x,0,r.z,r.r);const z=ZN[r.t],c=z.c;for(const s of[-1,1])for(const q of[-1,1])st.add('box',s*(RW/2-.02),.92,q*(RD/2-.025),.045,1.84,.045,c,{g:.5,b:.006});for(const y of RL){st.add('box',0,y-.025,0,RW-.06,.03,RD-.03,z.s,{g:r.cold?.7:.1,b:.004,mode:r.cold?0:2});for(const q of[-1,1])st.add('box',0,y-.035,q*(RD/2-.02),RW-.04,.06,.03,z.e,{g:.5,b:.004});}T.at(0,0,0,0); }
const drawStored=(st,b)=>{const r=RACKS[b.k],[x,y,z]=rackSlot(b.k,b.i);T.at(x,y,z,r.r);drawBox(st,b.p);};
function drawBack(rm,st,gb,wallC){ const A=Atlas.r,[x0,x1,z0]=BK,cx=(x0+x1)/2,dc=(BD[0]+BD[1])/2,fr=0x6f7a7c;
  // doorway frame and sign, seen from the shop
  for(const x of BD)rm.add('box',x,1.12,Z0-.05,.09,2.24,.2,fr,{g:.5,b:.01});rm.add('box',dc,2.26,Z0-.05,1.49,.1,.2,fr,{g:.5,b:.01});rm.add('box',dc,2.52,Z0+.03,1.2,.26,.03,0xffffff,{t:A.stock,f:2,b:.008,g:.3});
  if(!hasBack()){rm.add('box',dc,1.1,Z0+.02,1.32,2.2,.05,0x8d989a,{g:.5});rm.add('box',dc,1.1,Z0+.048,.02,2.2,.01,0x4b5557);for(const s of[-1,1]){rm.add('box',dc+s*.33,1.55,Z0+.05,.3,.36,.01,0x2a3336,{g:1});rm.add('box',dc+s*.33,.24,Z0+.05,.62,.42,.01,0xb8c0c2,{g:.9});}rm.add('box',dc,1.02,Z0+.06,.34,.05,.03,0xf0b51e);return;}
  // the room
  rm.add('box',cx,-.05,(z0+Z0)/2,x1-x0,.1,Z0-z0,0xb4b1a8,{mode:5,b:0,g:.2});rm.add('box',(x0+PART[0])/2,.004,(CZ+Z0)/2,PART[0]-x0,.008,Z0-CZ,0x8fa9b5,{mode:6,b:0,g:.5});rm.add('box',(x0+PART[0])/2,.004,(z0+CZ)/2,PART[0]-x0,.008,CZ-z0,0xdbe9f2,{mode:6,b:0,g:.7});rm.add('box',3.05,.004,z0+.95,3.7,.008,1.8,0x8fb07a,{mode:5,b:0,g:.2});
  const br=0xe6e1d5;rm.add('box',(PART[0]+x1)/2,1.6,z0-.05,x1-PART[0],3.2,.1,br,{mode:4,b:0});rm.add('box',x1+.05,1.6,(z0+Z0)/2,.1,3.2,Z0-z0,br,{mode:4,b:0});rm.add('box',cx,3.16,(z0+Z0)/2,x1-x0,.08,Z0-z0,0xe9e6dd,{b:0});
  rm.add('box',(PART[0]+x1)/2,.45,z0+.012,x1-PART[0],.12,.02,0xf0b51e,{b:0});rm.add('box',x1-.012,.45,(z0+Z0)/2,.02,.12,Z0-z0,0xf0b51e,{b:0});
  for(const z of[[-6.5,-8.9,-11.1],[-6.5,-8.9,-11.4,-14.3],[-6.5,-9.2,-12,-14.9,-18]][backLv()-1])for(const x of[2.1,4.0])rm.add('box',x,3.09,z,.3,.05,1.4,0xfffaf0,{e:1.1,b:.01});
  const zs=(t,x,y,z,r,w)=>{T.at(x,y,z,r);rm.add('box',0,0,0,w,w*.209,.03,0xffffff,{t:A[t],f:2,b:.008,g:.3});T.at(0,0,0,0);};zs('zdry',x1-.03,2.35,-8.4,-PI/2,1.7);if(backLv()>1)zs('zdry',x1-.03,2.35,-12.8,-PI/2,1.7);if(backLv()>2)zs('zdry',x1-.03,2.35,-16.3,-PI/2,1.7);zs('zveg',3.0,2.35,z0+.03,0,1.7);
  // cooler: steel panels, cold light, a fan unit and a strip curtain
  const pn=0xb4cfdc,px=PART[0],pz=[[z0,FRZ[1]],[FRZ[2],PART[1]],[PART[2],Z0-.1]];rm.add('box',(x0+px)/2,1.6,CZ,px-x0,3.2,.1,pn,{b:0,g:.6});rm.add('box',(x0+px)/2,1.6,z0-.05,px-x0,3.2,.1,pn,{b:0,g:.6});rm.add('box',x0-.05,1.6,(z0+Z0)/2,.1,3.2,Z0-z0,pn,{b:0,g:.6});rm.add('box',(x0+px)/2,1.6,Z0-.11,px-x0,3.2,.02,pn,{b:0,g:.6});
  for(const [a,b] of pz)rm.add('box',px,1.6,(a+b)/2,.1,3.2,b-a,pn,{b:0,g:.6});for(const D of[PART,FRZ])rm.add('box',px,2.7,(D[1]+D[2])/2,.1,1,D[2]-D[1],pn,{b:0,g:.6});
  for(let x=x0+.58;x<px;x+=.58)for(const q of[CZ+.054,z0+.004])rm.add('box',x,1.6,q,.012,3.2,.01,0x86a3b0,{b:0});for(let z=z0+.6;z<Z0;z+=.6)rm.add('box',x0+.004,1.6,z,.01,3.2,.012,0x86a3b0,{b:0});
  for(const z of[PART[1],PART[2],FRZ[1],FRZ[2]])rm.add('box',px,1.1,z,.16,2.24,.07,0x8fa0a6,{g:.8});for(const D of[PART,FRZ])rm.add('box',px,2.24,(D[1]+D[2])/2,.16,.08,1.47,0x8fa0a6,{g:.8});
  for(const [zb,zc]of[[CZ+.05,-6.9],[z0,(CZ+z0)/2]]){rm.add('box',-.05,3.07,zc,.24,.05,1.4,0xe4f4ff,{e:1.2,b:.01});rm.add('box',.3,2.72,zb+.28,1.15,.42,.46,0xf2f6f7,{g:.5,b:.03});for(const s of[-1,1]){T.push().tr(.3+s*.28,2.72,zb+.52).rx(PI/2);rm.add('cyl',0,0,0,.34,.03,.34,0x2c3639,{g:.4});rm.add('cyl',0,.02,0,.1,.03,.1,0xb9c3c6);T.pop();}}
  for(let i=0;i<8;i++){const h=.1+(i*3%4)*.04;T.at(-.2+i*.14,2.52-h/2,z0+.5,0).rx(PI);rm.add('neck',0,0,0,.045,h,.045,0xeaf6fc,{g:.9});}T.at(0,0,0,0);
  zs('zfrz',px+.07,2.52,(FRZ[1]+FRZ[2])/2,PI/2,1.3);T.at(px+.07,2.52,(PART[1]+PART[2])/2,PI/2);rm.add('box',0,0,0,1.35,.27,.03,0xffffff,{t:A.cooler,f:2,b:.008,g:.3});T.at(0,0,0,0);
  for(const D of[PART,FRZ])for(let i=0;i<9;i++)gb.add('box',px+(i%2?.012:-.012),1.12,D[1]+.09+i*.152,.008,2.16,.16,0xdff2fa,{g:1,b:0});
  // racks, with a label showing what each one is for
  downRacks.filter(rackOn).forEach(r=>drawRack(st,r)); S.store.forEach(b=>{if(RACKS[b.k].t!=='gift')drawStored(st,b);});T.at(0,0,0,0);
  // a few lived-in things: hand truck, clipboard, mop bucket
  T.at(3.42,0,-5.42,PI);st.add('box',0,.05,.12,.44,.02,.26,0xc93a2c,{g:.5});for(const s of[-1,1]){st.add('cyl',s*.17,.66,0,.035,1.25,.035,0xc93a2c,{g:.5});T.push().tr(s*.23,.11,-.04).rz(PI/2);st.add('cyl',0,0,0,.22,.06,.22,0x202426);T.pop();}for(const y of[.4,.8,1.27])st.add('box',0,y,0,.36,.03,.03,0xc93a2c,{g:.5});T.at(0,0,0,0);
  rm.add('box',x1-.02,1.6,-5.45,.02,.44,.32,0xa87444);rm.add('box',x1-.035,1.58,-5.45,.01,.36,.26,0xfffdf4,{b:0});st.add('tub',1.42,.17,-5.42,.32,.34,.32,0xf0b51e,{g:.4});st.add('cyl',1.46,.8,-5.46,.03,1.3,.03,0xb98a55);
}
/* swinging doors open for whoever is near */
let backK=0;
function drawBackDoor(b,dt){ if(!hasBack())return; const dc=(BD[0]+BD[1])/2,near=[P,...Object.values(staff)].some(c=>Math.abs(c.x-dc)<1&&Math.abs(c.z-Z0)<1.35);backK=lerp(backK,near?1:0,Math.min(1,dt*7));
  for(const s of[-1,1]){T.at(s<0?BD[0]+.05:BD[1]-.05,0,Z0-.05,0).ry(s<0?backK*1.5:-backK*1.5);const x=-s*.32;b.add('box',x,1.1,0,.63,2.16,.045,0x8d989a,{g:.5,b:.008});for(const q of[-1,1]){b.add('box',x,1.55,q*.025,.28,.36,.006,0x2a3336,{g:1,b:0});b.add('box',x,.24,q*.026,.6,.42,.006,0xb8c0c2,{g:.9,b:0});}}T.at(0,0,0,0); }

/* ---------- looking and using ---------- */
function backTargets(t){ if(isUp(P.x)){if(P.z<Z0-.02&&P.x>UX+SR[0])RACKS.forEach((r,k)=>{if(r.t==='gift'&&rackOn(r))rackBoxes(t,r,k);});return;} if(!hasBack()){if(P.z<-1.5)t([BD[0],0,Z0-.1,BD[1],2.3,Z0+.08],2.6,{k:'bdoor'});return;} if(P.z>-4.7)return; const L=P.x<PART[0],opn=D=>P.z>D[1]&&P.z<D[2];
  RACKS.forEach((r,k)=>{if(r.t==='gift'||!rackOn(r))return;const D=r.t==='frz'?FRZ:PART; if(r.cold?(L?(P.z<CZ)!==(r.t==='frz'):!opn(D)):L&&!opn(P.z<CZ?FRZ:PART))return;rackBoxes(t,r,k);}); if(!L&&P.z<Z0)t([BK[1]-.12,1.36,-5.65,BK[1],1.84,-5.25],2.8,{k:'tidy'}); }
function rackBoxes(t,r,k){ for(let i=0;i<RN;i++){const [x,y,z]=rackSlot(k,i),s=Math.abs(Math.sin(r.r))>.5,w=s?.24:.26,d=s?.26:.24;t([x-w,y-.05,z-d,x+w,y+.5,z+d],3.2,{k:'rack',r:k,i});} }
function backDescribe(t){ if(t.k==='bdoor'){const u=UPS.find(q=>q.id==='back');return['Back room',S.lv<u.lv?'Opens up at level '+u.lv:'Keep extra stock here for '+$m(u.c),S.lv<u.lv?'':'See it'];}
  if(t.k!=='rack')return null; const H=P.hold,z=RACKS[t.r].t,q=storeAt(t.r,t.i); if(H){if(H.bad)return['That food is spoiled','Take it to a bin',''];if(!takes(RACKS[t.r],H.p))return[ZN[z].w,ZGO[zoneOf(H.p)],''];return freeRack(H.p,t.r)?['Put the box away',rackUsed(z)+' of '+rackRoom(z)+' spaces used','Put away']:freeRack(H.p)?['This rack is full','Try another one','']:['No space left for this',roomTip(),''];}
  return q?[q.n+' × '+PR[q.p].n,lasts(q.p)?'Never spoils':'Keeps '+Math.max(0,q.exp-S.day)+' more day'+(q.exp-S.day===1?'':'s'),'Pick up']:[ZN[z].n,rackUsed(z)+' of '+rackRoom(z)+' spaces used','']; }
function backUse(t){ if(t.k==='bdoor'){if(S.lv>=UPS.find(q=>q.id==='back').lv){UI.anim=false;UI.tablet('shop');}return;} const H=P.hold,q=storeAt(t.r,t.i);
  if(H){if(H.bad||!takes(RACKS[t.r],H.p)){Snd.err();UI.toast(H.bad?'That food is spoiled':ZGO[zoneOf(H.p)],'warn');return;}const f=q?freeRack(H.p,t.r):[t.r,t.i];if(!f){Snd.err();UI.toast('This rack is full','warn');return;}putAway(H,f[0],f[1]);P.hold=null;Snd.thud();track('stored',1);}
  else if(q){P.hold=takeOut(q);Snd.lift();} }

/* ---------- the stocker: empty shelves first, then deliveries, then topping up ---------- */
function shelfFor(p,min,frac){ let best=null;if(p==='refill'){const f=vends().filter(q=>vendN(q.k)<=(frac?VMAX*.6:VLOW)&&!stockers().some(k=>k.job&&k.job.f&&k.job.f.k===q.k)).sort((a,b)=>vendN(a.k)-vendN(b.k))[0];return f?{f,j:0,n:vendN(f.k)}:null;} const all=fxList().filter(f=>f.k===PR[p].k); for(const f of all)for(let j=0;j<f.F.s.length;j++){const s=S.sl[slotKey(f,j)];if(s&&s.p===p){const c=cap(f,j,p);if(c-s.e.length>=min&&s.e.length<=c*frac&&(!best||s.e.length<best.n))best={f,j,n:s.e.length};}}
  if(!best&&!slotsOf(p).length)for(const f of all)for(let j=0;j<f.F.s.length;j++){const s=S.sl[slotKey(f,j)];if(!best&&(!s||!s.p))best={f,j,n:0};} return best; }
const topBox=b=>b.y===Math.max(...S.boxes.filter(o=>Math.abs(o.x-b.x)<.4&&Math.abs(o.z-b.z)<.3).map(o=>o.y));
/* hold is the box in use, more is the rest of the load. The first stocker carries two boxes from level TWOLV, the second one wheels four on a hand truck, the extra one carries two */
const TWOLV=8, stockers=()=>[staff.clerk,staff.clerk2,staff.temp].filter(Boolean), FAST=1.7, FAST1=1.14, FAST2=1.5, holds=k=>k.hold?[k.hold,...(k.more||[])]:[], loadOf=k=>k===staff.clerk2?4:k===staff.temp||S.lv>=TWOLV?2:1;
function grabMore(k){ k.more=[]; while(holds(k).length<loadOf(k)){ const q=clerkJob(k);if(!q||q.st&&holds(k).some(h=>h.p===q.b.p))return; const[x,z]=q.st?rackFront(q.b.k):[q.b.x,q.b.z];if(Math.hypot(x-k.x,z-k.z)>2.6)return; if(q.st)k.more.push(takeOut(q.b));else{S.boxes.splice(S.boxes.indexOf(q.b),1);k.more.push(q.b);q.b.warm=0;dirty=true;} } }
/* one box is done: on to the next one of the load, if there is one */
function boxDone(k){ k.hold=null;k.job=null;if(!k.more||!k.more.length)return; const b=k.hold=k.more.shift(); const s=shelfFor(b.p,Math.min(4,b.n),1);if(s){k.job={b,...s};k.s=1;goSlot(k,s.f,s.j);}else clerkRest(k); }
/* the second stocker's hand truck: in front while walking, beside them at a shelf */
function drawTruck(b,k){ const still=!(k.path&&k.path.length);k.dl=clamp((k.dl||0)+(still?.08:-.08),0,1);const e=k.dl*k.dl*(3-2*k.dl); T.at(k.x,0,k.z,k.yaw).tr(-.56*e,0,.52*(1-e)); const c=0x2f6fb5,h=holds(k),x=h.length;
  for(const s of[-1,1]){b.add('box',s*.17,.66,-.24,.035,1.16,.035,c,{g:.6});T.push().tr(s*.21,.1,-.25).rz(PI/2);b.add('cyl',0,0,0,.2,.05,.2,0x20262b);b.add('cyl',0,0,0,.08,.06,.08,0xb9bfc0);T.pop();} for(const y of[.4,.8,1.22])b.add('box',0,y,-.24,.34,.035,.035,c);b.add('box',0,.05,0,.42,.025,.4,0x8d979c,{g:.7});
  for(let i=0;i<x;i++){T.push().tr(0,.065+i*.345,0);drawBox(b,h[x-1-i].p);T.pop();} }
function clerkJob(me){ const tk=stockers().filter(q=>q!==me&&q.job).map(q=>q.job.b), old=S.store.filter(b=>!tk.includes(b)).sort((a,b)=>a.exp-b.exp);
  for(const b of old){const s=shelfFor(b.p,1,0);if(s&&slotsOf(b.p).every(q=>!q.sl.e.length))return{b,st:1,...s};}
  const urge=b=>S.boxes.some(o=>!o.bad&&isCold(o.p)&&!inCooler(o)&&Math.abs(o.x-b.x)<.4&&Math.abs(o.z-b.z)<.3)?isCold(b.p)?2:1:0, fl=S.boxes.filter(b=>!b.bad&&!tk.includes(b)&&topBox(b)).map(b=>[urge(b),b]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]); /* cold food first, and whatever is on top of it */
   for(const b of fl){const s=shelfFor(b.p,Math.min(4,b.n),1);if(s)return{b,...s};if(!inCooler(b)){const r=freeRack(b.p);if(r)return{b,away:r};}}
  for(const b of old){const s=shelfFor(b.p,Math.min(4,b.n),.5);if(s)return{b,st:1,...s};} return null; }
const goSlot=(k,f,j)=>{const w=f.F.s[j]||[0],[x,z]=loc(f,w[0],f.F.d/2+.46);go(k,x,z);}, goRack=(k,r)=>{const [x,z]=rackFront(r[0]);go(k,x,z);};
function clerkRest(k){ // leftovers: another shelf, then the back room, then the floor
  const h=k.hold,n=slotsOf(h.p).find(q=>q.sl.e.length<cap(q.f,q.j,h.p)); if(n){k.job={b:h,f:n.f,j:n.j};k.s=1;goSlot(k,n.f,n.j);return;} const r=freeRack(h.p); if(r){k.job={b:h,away:r};k.s=1;goRack(k,r);return;}
  S.boxes.push({...h,x:hasBack()?2.4+rnd(-.4,.4):3.2+rnd(-.5,.5),y:0,z:hasBack()?-7.2+rnd(-.3,.3):-4.5+rnd(0,.4),r:0});dirty=true;k.t=.4;boxDone(k); }
function upClerk(k,dt){ const tp=k===staff.temp,two=k===staff.clerk2,who=two?'clerk2':'clerk',sp=(tp?FAST:two?FAST2:FAST1)*crewFast(); k.v=(1.75+lu('train')*.22)*sp;k.reach=Math.max(0,(k.reach||0)-dt*3); const hx=tp?3.3:two?1.5:2.4,hz=hasBack()?-6.6:-3.4;
  if(k.bye&&!k.hold){ /* the extra stocker is done: out of the door and up the street */ if(k.bye<2){k.bye=2;k.job=null;go(k,-3.3,5.9);} if(walk(k,dt)){if(k.bye<3){k.bye=3;go(k,-15.6,5.8);}else delete staff.temp;} return; }
  if(!k.job){k.t-=dt*sp;walk(k,dt);if(k.t<0){k.t=1.2;const j=clerkJob(k);if(j){k.job=j;k.s=0;if(j.st)goRack(k,[j.b.k]);else go(k,j.b.x,j.b.z+(j.b.z>5?.55:.5));}else if(Math.hypot(k.x-hx,k.z-hz)>.6&&!k.path?.length)go(k,hx,hz);}return;}
  const j=k.job; if(k.s===0){ if(!(j.st?S.store:S.boxes).includes(j.b)){k.job=null;return;} if(walk(k,dt)){ if(j.st){k.yaw=RACKS[j.b.k].r+PI;k.hold=takeOut(j.b);}else{S.boxes.splice(S.boxes.indexOf(j.b),1);k.hold=j.b;j.b.warm=0;dirty=true;} k.s=1; grabMore(k); if(j.away)goRack(k,j.away);else goSlot(k,j.f,j.j); } return; }
  if(!walk(k,dt))return; k.t-=dt*sp;
  if(j.away){k.yaw=angTo(k.yaw,RACKS[j.away[0]].r+PI,dt*8);if(k.t<0){k.t=.5;k.reach=1;const r=storeAt(...j.away)?freeRack(k.hold.p):j.away;if(!r){clerkRest(k);return;}putAway(k.hold,r[0],r[1]);boxDone(k);if(!tp)crewDid(who);}return;}
  k.yaw=angTo(k.yaw,j.f.r+PI,dt*8); if(k.t<0){k.t=.3;k.reach=1;const r=addTo(j.f,j.j,k.hold);if(k.hold.n<=0){k.t=.4;boxDone(k);if(!tp)crewDid(who);}else if(r!=='ok')clerkRest(k);} }
