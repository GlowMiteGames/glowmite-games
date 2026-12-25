/* Fresh Out - the back room: box racks for dry food, a walk-in cooler for cold food, and the stocker's rounds */
'use strict';
/* the room sits behind the back wall. BK: x from, x to, back z. BD: doorway. PART: cooler wall x, opening z from, z to */
const BK=[-1.2,5,-8.9], BD=[1.7,3.1], PART=[1.15,-7.75,-6.35], hasBack=()=>!!S.up.back, backZ=()=>hasBack()?BK[2]:Z0;
const RACKS=[{x:2.35,z:-8.6,r:0},{x:4.07,z:-8.6,r:0},{x:4.68,z:-6.65,r:-PI/2},{x:-.05,z:-8.6,r:0,cold:1},{x:-.91,z:-6.55,r:PI/2,cold:1}], RW=1.62, RD=.5, RL=[.16,.76,1.36], RN=9;
const isCold=p=>PR[p].k==='fridge'||PR[p].k==='freezer';
const rackSlot=(k,i)=>{const [x,z]=loc(RACKS[k],(i%3-1)*.525,0);return [x,RL[i/3|0],z];}, rackFront=k=>loc(RACKS[k],0,.72);
const storeAt=(k,i)=>S.store.find(b=>b.k===k&&b.i===i), inStore=p=>S.store.reduce((a,b)=>a+(b.p===p?b.n:0),0);
const rackRoom=cold=>RACKS.reduce((a,r)=>a+(!!r.cold===!!cold?RN:0),0), rackUsed=cold=>S.store.filter(b=>!!RACKS[b.k].cold===!!cold).length;
const inCooler=b=>hasBack()&&b.x<PART[0]&&b.z<Z0-.05;
/* a free place for this food. Same food is kept together when it can be */
function freeRack(p,want){ const c=isCold(p),o=[]; RACKS.forEach((r,k)=>{if(!!r.cold!==c||(want!==undefined&&want!==k))return;const mates=S.store.some(b=>b.k===k&&b.p===p);for(let i=0;i<RN;i++)if(!storeAt(k,i))o.push([k,i,mates?0:1]);}); return o.sort((a,b)=>a[2]-b[2])[0]||null; }
function putAway(b,k,i){ S.store.push({p:b.p,n:b.n,exp:b.exp,warm:b.warm||0,rt:b.rt||0,k,i}); dirty=true; }
function takeOut(q){ S.store.splice(S.store.indexOf(q),1); dirty=true; return {p:q.p,n:q.n,exp:q.exp,warm:q.warm||0,rt:q.rt||0}; }
/* a shelf or fridge someone moved earlier may stand where the door goes */
const DZONE=[BD[0]-.25,BD[1]+.25,Z0,Z0+1.05], doorBlocked=()=>fxList().some(f=>over(fxRect(f),DZONE));

function backCols(){ const x1=roomX1(); if(!hasBack())return [[-60,60,-12,Z0]];
  return [[-60,BK[0],-12,Z0],[BK[1],60,-12,Z0-.02],[BK[0],BK[1],-12,BK[2]],[BK[0],BD[0],Z0-.12,Z0],[BD[1],BK[1]+.2,Z0-.12,Z0],[PART[0]-.05,PART[0]+.05,BK[2],PART[1]],[PART[0]-.05,PART[0]+.05,PART[2],Z0],
    ...RACKS.map(r=>{const s=Math.abs(Math.sin(r.r))>.5,w=(s?RD:RW)/2,d=(s?RW:RD)/2;return [r.x-w,r.x+w,r.z-d,r.z+d];})]; }
function drawBack(rm,st,gb,wallC){ const A=Atlas.r,[x0,x1,z0]=BK,cx=(x0+x1)/2,dc=(BD[0]+BD[1])/2,fr=0x6f7a7c;
  // doorway frame and sign, seen from the shop
  for(const x of BD)rm.add('box',x,1.12,Z0-.05,.09,2.24,.2,fr,{g:.5,b:.01});rm.add('box',dc,2.26,Z0-.05,1.49,.1,.2,fr,{g:.5,b:.01});rm.add('box',dc,2.52,Z0+.03,1.2,.26,.03,0xffffff,{t:A.stock,f:2,b:.008,g:.3});
  if(!hasBack()){rm.add('box',dc,1.1,Z0+.02,1.32,2.2,.05,0x8d989a,{g:.5});rm.add('box',dc,1.1,Z0+.048,.02,2.2,.01,0x4b5557);for(const s of[-1,1]){rm.add('box',dc+s*.33,1.55,Z0+.05,.3,.36,.01,0x2a3336,{g:1});rm.add('box',dc+s*.33,.24,Z0+.05,.62,.42,.01,0xb8c0c2,{g:.9});}rm.add('box',dc,1.02,Z0+.06,.34,.05,.03,0xf0b51e);return;}
  // the room
  rm.add('box',cx,-.05,(z0+Z0)/2,x1-x0,.1,Z0-z0,0xb4b1a8,{mode:5,b:0,g:.2});rm.add('box',(x0+PART[0])/2,.004,(z0+Z0)/2,PART[0]-x0,.008,Z0-z0,0x8fa9b5,{mode:6,b:0,g:.5});
  const br=0xe6e1d5;rm.add('box',(PART[0]+x1)/2,1.6,z0-.05,x1-PART[0],3.2,.1,br,{mode:4,b:0});rm.add('box',x1+.05,1.6,(z0+Z0)/2,.1,3.2,Z0-z0,br,{mode:4,b:0});rm.add('box',cx,3.16,(z0+Z0)/2,x1-x0,.08,Z0-z0,0xe9e6dd,{b:0});
  rm.add('box',(PART[0]+x1)/2,.45,z0+.012,x1-PART[0],.12,.02,0xf0b51e,{b:0});rm.add('box',x1-.012,.45,(z0+Z0)/2,.02,.12,Z0-z0,0xf0b51e,{b:0});
  for(const x of[2.35,4.05])rm.add('box',x,3.09,-6.7,.3,.05,1.5,0xfffaf0,{e:1.1,b:.01});
  // cooler: steel panels, cold light, a fan unit and a strip curtain
  const pn=0xb4cfdc,px=PART[0],pz=[[z0,PART[1]],[PART[2],Z0-.1]];rm.add('box',(x0+px)/2,1.6,z0-.05,px-x0,3.2,.1,pn,{b:0,g:.6});rm.add('box',x0-.05,1.6,(z0+Z0)/2,.1,3.2,Z0-z0,pn,{b:0,g:.6});rm.add('box',(x0+px)/2,1.6,Z0-.11,px-x0,3.2,.02,pn,{b:0,g:.6});
  for(const [a,b] of pz)rm.add('box',px,1.6,(a+b)/2,.1,3.2,b-a,pn,{b:0,g:.6});rm.add('box',px,2.7,(PART[1]+PART[2])/2,.1,1,PART[2]-PART[1],pn,{b:0,g:.6});
  for(let x=x0+.58;x<px;x+=.58)rm.add('box',x,1.6,z0+.004,.012,3.2,.01,0x86a3b0,{b:0});for(let z=z0+.6;z<Z0;z+=.6)rm.add('box',x0+.004,1.6,z,.01,3.2,.012,0x86a3b0,{b:0});
  for(const z of[PART[1],PART[2]])rm.add('box',px,1.1,z,.16,2.24,.07,0x8fa0a6,{g:.8});rm.add('box',px,2.24,(PART[1]+PART[2])/2,.16,.08,1.47,0x8fa0a6,{g:.8});
  rm.add('box',-.05,3.07,-6.9,.24,.05,1.4,0xe4f4ff,{e:1.2,b:.01});rm.add('box',.3,2.72,z0+.28,1.15,.42,.46,0xf2f6f7,{g:.5,b:.03});for(const s of[-1,1]){T.push().tr(.3+s*.28,2.72,z0+.52).rx(PI/2);rm.add('cyl',0,0,0,.34,.03,.34,0x2c3639,{g:.4});rm.add('cyl',0,.02,0,.1,.03,.1,0xb9c3c6);T.pop();}
  T.at(px+.07,2.52,(PART[1]+PART[2])/2,PI/2);rm.add('box',0,0,0,1.35,.27,.03,0xffffff,{t:A.cooler,f:2,b:.008,g:.3});T.at(0,0,0,0);
  for(let i=0;i<9;i++)gb.add('box',px+(i%2?.012:-.012),1.12,PART[1]+.09+i*.152,.008,2.16,.16,0xdff2fa,{g:1,b:0});
  // racks, with a label showing what each one is for
  RACKS.forEach(r=>{T.at(r.x,0,r.z,r.r);const c=r.cold?0x7f959e:0x3f5f86;for(const s of[-1,1])for(const q of[-1,1])st.add('box',s*(RW/2-.02),.92,q*(RD/2-.025),.045,1.84,.045,c,{g:.5,b:.006});for(const y of RL){st.add('box',0,y-.025,0,RW-.06,.03,RD-.03,r.cold?0xd6e0e3:0xc9a878,{g:r.cold?.7:.1,b:.004,mode:r.cold?0:2});for(const q of[-1,1])st.add('box',0,y-.035,q*(RD/2-.02),RW-.04,.06,.03,r.cold?0x2f86b5:0xe07b2a,{g:.5,b:.004});}T.at(0,0,0,0);});
  S.store.forEach(b=>{const r=RACKS[b.k],[x,y,z]=rackSlot(b.k,b.i);T.at(x,y,z,r.r);drawBox(st,b.p);});T.at(0,0,0,0);
  // a few lived-in things: hand truck, clipboard, mop bucket
  T.at(3.42,0,-5.42,PI);st.add('box',0,.05,.12,.44,.02,.26,0xc93a2c,{g:.5});for(const s of[-1,1]){st.add('cyl',s*.17,.66,0,.035,1.25,.035,0xc93a2c,{g:.5});T.push().tr(s*.23,.11,-.04).rz(PI/2);st.add('cyl',0,0,0,.22,.06,.22,0x202426);T.pop();}for(const y of[.4,.8,1.27])st.add('box',0,y,0,.36,.03,.03,0xc93a2c,{g:.5});T.at(0,0,0,0);
  rm.add('box',x1-.02,1.6,-5.45,.02,.44,.32,0xa87444);rm.add('box',x1-.035,1.58,-5.45,.01,.36,.26,0xfffdf4,{b:0});st.add('tub',1.42,.17,-5.42,.32,.34,.32,0xf0b51e,{g:.4});st.add('cyl',1.46,.8,-5.46,.03,1.3,.03,0xb98a55);
}
/* swinging doors open for whoever is near */
let backK=0;
function drawBackDoor(b,dt){ if(!hasBack())return; const dc=(BD[0]+BD[1])/2,near=[P,...Object.values(staff)].some(c=>Math.abs(c.x-dc)<1&&Math.abs(c.z-Z0)<1.35);backK=lerp(backK,near?1:0,Math.min(1,dt*7));
  for(const s of[-1,1]){T.at(s<0?BD[0]+.05:BD[1]-.05,0,Z0-.05,0).ry(s<0?backK*1.5:-backK*1.5);const x=-s*.32;b.add('box',x,1.1,0,.63,2.16,.045,0x8d989a,{g:.5,b:.008});for(const q of[-1,1]){b.add('box',x,1.55,q*.025,.28,.36,.006,0x2a3336,{g:1,b:0});b.add('box',x,.24,q*.026,.6,.42,.006,0xb8c0c2,{g:.9,b:0});}}T.at(0,0,0,0); }

/* ---------- looking and using ---------- */
function backTargets(t){ if(!hasBack()){if(P.z<-1.5)t([BD[0],0,Z0-.1,BD[1],2.3,Z0+.08],2.6,{k:'bdoor'});return;} if(P.z>-4.7)return; const opn=P.z>PART[1]&&P.z<PART[2];
  RACKS.forEach((r,k)=>{if(!opn&&(r.cold?P.x>PART[0]:P.x<PART[0]))return;for(let i=0;i<RN;i++){const [x,y,z]=rackSlot(k,i),s=Math.abs(Math.sin(r.r))>.5,w=s?.24:.26,d=s?.26:.24;t([x-w,y-.05,z-d,x+w,y+.5,z+d],3.2,{k:'rack',r:k,i});}}); }
function backDescribe(t){ if(t.k==='bdoor'){const u=UPS.find(q=>q.id==='back');return['Back room',S.lv<u.lv?'Opens up at level '+u.lv:'Keep extra stock here for '+$m(u.c),S.lv<u.lv?'':'See it'];}
  if(t.k!=='rack')return null; const H=P.hold,cold=!!RACKS[t.r].cold,q=storeAt(t.r,t.i); if(H){if(H.bad)return['That food is spoiled','Take it to the blue bin',''];if(isCold(H.p)!==cold)return[cold?'This is the cooler':'This rack is for dry food',isCold(H.p)?'Cold food goes in the walk-in cooler':'Dry food goes on the box racks',''];return freeRack(H.p,t.r)?['Put the box away',rackUsed(cold)+' of '+rackRoom(cold)+' spaces used','Put away']:['This rack is full','Try another one',''];}
  return q?[q.n+' × '+PR[q.p].n,lasts(q.p)?'Never spoils':'Keeps '+Math.max(0,q.exp-S.day)+' more day'+(q.exp-S.day===1?'':'s'),'Pick up']:[cold?'Walk-in cooler':'Box rack',rackUsed(cold)+' of '+rackRoom(cold)+' spaces used','']; }
function backUse(t){ if(t.k==='bdoor'){if(S.lv>=UPS.find(q=>q.id==='back').lv){UI.anim=false;UI.tablet('shop');}return;} const H=P.hold,q=storeAt(t.r,t.i);
  if(H){if(H.bad||isCold(H.p)!==!!RACKS[t.r].cold){Snd.err();UI.toast(H.bad?'That food is spoiled':isCold(H.p)?'Cold food goes in the cooler':'Dry food goes on the box racks','warn');return;}const f=q?freeRack(H.p,t.r):[t.r,t.i];if(!f){Snd.err();UI.toast('This rack is full','warn');return;}putAway(H,f[0],f[1]);P.hold=null;Snd.thud();track('stored',1);}
  else if(q){P.hold=takeOut(q);Snd.lift();} }

/* ---------- the stocker: empty shelves first, then deliveries, then topping up ---------- */
function shelfFor(p,min,frac){ let best=null;const all=fxList().filter(f=>f.k===PR[p].k); for(const f of all)for(let j=0;j<f.F.s.length;j++){const s=S.sl[slotKey(f,j)];if(s&&s.p===p){const c=cap(f,j,p);if(c-s.e.length>=min&&s.e.length<=c*frac&&(!best||s.e.length<best.n))best={f,j,n:s.e.length};}}
  if(!best&&!slotsOf(p).length)for(const f of all)for(let j=0;j<f.F.s.length;j++){const s=S.sl[slotKey(f,j)];if(!best&&(!s||!s.p))best={f,j,n:0};} return best; }
const topBox=b=>b.y===Math.max(...S.boxes.filter(o=>Math.abs(o.x-b.x)<.4&&Math.abs(o.z-b.z)<.3).map(o=>o.y));
function clerkJob(){ const old=S.store.slice().sort((a,b)=>a.exp-b.exp);
  if(hasBack())for(const b of old){const s=shelfFor(b.p,1,0);if(s&&slotsOf(b.p).every(q=>!q.sl.e.length))return{b,st:1,...s};}
  const urge=b=>S.boxes.some(o=>!o.bad&&isCold(o.p)&&!inCooler(o)&&Math.abs(o.x-b.x)<.4&&Math.abs(o.z-b.z)<.3)?isCold(b.p)?2:1:0, fl=S.boxes.filter(b=>!b.bad&&topBox(b)).map(b=>[urge(b),b]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]); /* cold food first, and whatever is on top of it */
   for(const b of fl){const s=shelfFor(b.p,Math.min(4,b.n),1);if(s)return{b,...s};if(hasBack()&&!inCooler(b)){const r=freeRack(b.p);if(r)return{b,away:r};}}
  if(hasBack())for(const b of old){const s=shelfFor(b.p,Math.min(4,b.n),.5);if(s)return{b,st:1,...s};} return null; }
const goSlot=(k,f,j)=>{const w=f.F.s[j],[x,z]=loc(f,w[0],f.F.d/2+.46);go(k,x,z);}, goRack=(k,r)=>{const [x,z]=rackFront(r[0]);go(k,x,z);};
function clerkRest(k){ // leftovers: another shelf, then the back room, then the floor
  const h=k.hold,n=slotsOf(h.p).find(q=>q.sl.e.length<cap(q.f,q.j,h.p)); if(n){k.job={b:h,f:n.f,j:n.j};k.s=1;goSlot(k,n.f,n.j);return;} const r=hasBack()&&freeRack(h.p); if(r){k.job={b:h,away:r};k.s=1;goRack(k,r);return;}
  S.boxes.push({...h,x:hasBack()?2.4+rnd(-.4,.4):3.2+rnd(-.5,.5),y:0,z:hasBack()?-7.2+rnd(-.3,.3):-4.5+rnd(0,.4),r:0});dirty=true;k.hold=null;k.job=null;k.t=.4; }
function upClerk(k,dt){ k.v=1.75+lu('train')*.22;k.reach=Math.max(0,(k.reach||0)-dt*3); const hx=2.4,hz=hasBack()?-6.6:-3.4;
  if(!k.job){k.t-=dt;walk(k,dt);if(k.t<0){k.t=1.2;const j=clerkJob();if(j){k.job=j;k.s=0;if(j.st)goRack(k,[j.b.k]);else go(k,j.b.x,j.b.z+(j.b.z>5?.55:.5));}else if(Math.hypot(k.x-hx,k.z-hz)>.6&&!k.path?.length)go(k,hx,hz);}return;}
  const j=k.job; if(k.s===0){ if(!(j.st?S.store:S.boxes).includes(j.b)){k.job=null;return;} if(walk(k,dt)){ if(j.st){k.yaw=RACKS[j.b.k].r+PI;k.hold=takeOut(j.b);}else{S.boxes.splice(S.boxes.indexOf(j.b),1);k.hold=j.b;j.b.warm=0;dirty=true;} k.s=1; if(j.away)goRack(k,j.away);else goSlot(k,j.f,j.j); } return; }
  if(!walk(k,dt))return; k.t-=dt;
  if(j.away){k.yaw=angTo(k.yaw,RACKS[j.away[0]].r+PI,dt*8);if(k.t<0){k.t=.5;k.reach=1;const r=storeAt(...j.away)?freeRack(k.hold.p):j.away;if(!r){clerkRest(k);return;}putAway(k.hold,r[0],r[1]);k.hold=null;k.job=null;}return;}
  k.yaw=angTo(k.yaw,j.f.r+PI,dt*8); if(k.t<0){k.t=.3;k.reach=1;const r=addTo(j.f,j.j,k.hold);if(k.hold.n<=0){k.hold=null;k.job=null;k.t=.4;}else if(r!=='ok')clerkRest(k);} }
