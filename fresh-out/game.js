/* Fresh Out - the simulation: time, customers, checkout, deliveries, staff, days */
'use strict';
const SAVE='freshout_save_v1', HOUR=24; // real seconds per game hour
const $m=c=>(c<0?'-':'')+'$'+(Math.abs(c)/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const rnd=(a,b)=>a+Math.random()*(b-a), rint=(a,b)=>Math.floor(rnd(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,k)=>a+(b-a)*k;
const angTo=(a,b,k)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*Math.min(1,k);};
const P={x:-1.2,z:7.3,yaw:PI,pitch:.03,hold:null,reg:false,bob:0,vx:0,vz:0,place:0};
let people=[],truck=null,orders=[],staff={},clock=0,playing=false,paused=true,spawnAcc=0,thiefAt=0,thiefN=0,breakAt=0,inspAt=0,lastGoalOk=false;

function newDayStats(){return {rev:0,orders:0,waste:0,wasteN:0,tips:0,served:0,lost:0,sold:0,other:0,miss:{},dear:{},stars:[]};}
function newGame(){
  const s={v:1,day:1,cash:25000,lv:1,xp:0,rating:3.6,phase:'prep',t:480,fx:{shelf:2,fridge:1,produce:1,freezer:0,till:1},sl:{},boxes:[],price:{},cm:{},up:{},paint:0,reg:{},name:'Fresh Out',style:{vcol:0,vdes:0,vlet:0,door:0,sign:0,floor:0,trim:0,ad:0,slog:0},own:{vcol:[0],vdes:[0],vlet:[0],door:[0],sign:[0],floor:[0],wall:[0],trim:[0],ad:[0]},pos:{},bk:0,sea:{},book:{},tr:{},aw:{},lu:{},card:{n:0,d:''},dy:null,wk:null,rv:null,goal:0,gv:GV,bf:0,deal:{},pip:0,late:[],dz:{},store:[],dv:null,ph:null,sp:null,fd:0,spills:[],broken:null,
    st:{sold:0,served:0,change:0,best4:0,bestDay:0,kinds:0},ev:'calm',evp:null,next:'payday',nextp:null,regs:[{id:'rosa',at:570}],d:newDayStats(),tut:0};
  for(const p of PID){s.price[p]=PR[p].mkt;s.cm[p]=1;}
  ['bread','cereal','milk','apple','soup'].forEach((p,i)=>s.boxes.push({p,n:PR[p].box,exp:1+PR[p].life,x:-1.7+(i%3)*.62,y:i>2?.345:0,z:6.05,r:rnd(-.08,.08),warm:0}));
  return s;
}
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
function save(){ if(!playing) return; const o={...S,boxes:S.boxes.slice()}; if(P.hold)o.boxes.push({...P.hold,x:P.x,y:0,z:P.z,r:0}); for(const k of stockers())holds(k).forEach((h,i)=>o.boxes.push({...h,x:k.x,y:i*.345,z:k.z,r:0}));
  // food customers were carrying and orders on the road are kept
  o.pend=orders.map(q=>({p:q.p,n:q.n})); store.set(SAVE,o); }
function loadSave(){ const s=store.get(SAVE); if(!s||s.v!==1) return null; const n=newGame();
  if(!s.own){n.own.wall=[...new Set([0,s.paint||0])];n.tr={sold:s.st.sold,served:s.st.served,change:s.st.change,days:s.day-1,five:0,earnc:s.st.sold*350};} /* shops from before this update */ for(const k in n) {if(k==='gv')continue;if(s[k]===undefined)s[k]=n[k];} if(!s.gv){s.gv=2;if(s.goal>=5)s.goal+=2;} if(s.gv<3){s.gv=3;const q=s.goal;s.goal+=(q>=10?1:0)+(q>=11?1:0)+(q>=12?1:0);} goalUp(s); for(const k of['door','vcol','vdes','vlet']){if(!s.own[k])s.own[k]=[0];if(s.style[k]===undefined)s.style[k]=0;}  if(!s.fx.till)s.fx.till=1; for(const p of PID){if(!s.price[p])s.price[p]=PR[p].mkt;if(!s.cm[p])s.cm[p]=1;} return s; }
function resetWorld(){ sortStore(); people=[];clearTills();truck=null;orders=[];staff={};spawnAcc=.6;P.hold=null;P.reg=false;if(S.pend){S.pend.forEach(q=>orders.push({...q,t:5}));delete S.pend;}dvReset();buildColliders();dvCols();for(const k of CREW)if(S.up[k])staff[k]=mkStaff(k);if(S.hp>0)staff.temp=mkStaff('temp');dirty=true;resetTown();planDay(); }

/* ---------- the tills ----------
   Every spot around a till is written as if it stood in its first place, at 3, 2.4. tw() turns that into where the till really is. */
const TL=[{q:[],co:null},{q:[],co:null},{q:[],co:null},{q:[],co:null}]; /* 0 and 1 are in the shop. Upstairs, 3 is the player's own and comes with the floor, 2 is the helper's. TNUM is the number on the sign */
const TNUM=[1,2,4,3]; let WT=-1; // WT: the till being worked on right now, or -1 for the one the player uses
Object.defineProperty(globalThis,'Q',{get(){return TL[WT<0?P.till||0:WT].q;},set(v){TL[WT<0?P.till||0:WT].q=v;}});
Object.defineProperty(globalThis,'CO',{get(){return TL[WT<0?P.till||0:WT].co;},set(v){TL[WT<0?P.till||0:WT].co=v;}});
const atTill=(i,f)=>{const w=WT;WT=i;try{f();}finally{WT=w;}}, clearTills=()=>{for(const t of TL){t.q=[];t.co=null;}}, atReg=()=>P.reg&&(WT<0||WT===(P.till||0));
const tillN=()=>S.fx.till||1, tillF=i=>{if(i>1)return{k:'till',i,x:UX+(i===2?2.7:6.2),z:2.4,r:-PI/2};if(MV.f&&MV.f.k==='till'&&MV.f.i===i)return{x:MV.x,z:MV.z,r:MV.r};const p=(S.pos&&S.pos['till_'+i])||SPOTS.till[i];return{x:p[0],z:p[1],r:p[2]};}, tills=()=>Array.from({length:tillN()},(_,i)=>tillF(i)), tA=f=>f.r+PI/2;
const tw=(f,x,z)=>{const a=f.r+PI/2,c=Math.cos(a),s=Math.sin(a),u=x-3,v=z-2.4;return[f.x+u*c+v*s,f.z-u*s+v*c];};
const tr4=(f,r)=>{const a=tw(f,r[0],r[2]),b=tw(f,r[1],r[3]);return[Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])];};
/* the space each till needs: the counter with room to stand behind it, and the start of the line */
const TWORK=[2.45,4.62,1.05,3.75], TLINE=[1.55,2.5,-.3,3.1], tillZones=f=>[tr4(f,TWORK),tr4(f,TLINE)];
const tillIds=()=>[...Array(tillN()).keys(),...(staff.helper?[2]:[]),...(hasUp()?[3]:[])], cashAt=i=>{const k=i===3?null:i===2?staff.helper:staff.cashier;return !!k&&k.tl===i&&!(k.path&&k.path.length);}, tillOpen=i=>cashAt(i)||(P.reg&&(P.till||0)===i);
const upOpen=()=>[2,3].filter(i=>tillOpen(i)||(i===2&&staff.helper));
function downTill(){ const o=[0,1].filter(i=>i<tillN()&&tillOpen(i)),l=o.length?o:[staff.cashier?staff.cashier.tl:P.till<tillN()?P.till||0:0];return l.sort((a,b)=>TL[a].q.length-TL[b].q.length)[0]; }
/* where each person in a line stands: straight back from the till, then bending around the shop wherever there is open floor.
   Every spot can be walked to from the one before it. Worked out again whenever something on the floor moves */
const LINES=[]; function lineSpot(t,i){ const f=tillF(t),N=navOf(f.x),q=LINES[t]; if(q&&q.g===N.g&&q.x===f.x&&q.z===f.z&&q.r===f.r)return q.l[Math.min(i,q.l.length-1)];
  const up=isUp(f.x),ox=up?UX:0,x1=up?UX+9.6:roomX1()-.3,D=.74,b=tw(f,...QUEUE),n=tw(f,QUEUE[0],QUEUE[1]-1),v=[n[0]-b[0],n[1]-b[1]],doors=up?[[UX+LX,-4.3]]:[[-3.3,3.9],...(hasBack()?[[(BD[0]+BD[1])/2,-4.4]]:[]),...(hasUp()?[[LX,-4.4]]:[])],zones=TL.map((_,k)=>k).filter(k=>k!==t&&(k<2?k<tillN():hasUp())).flatMap(k=>tillZones(tillF(k)));
  const ok=(p,l)=>{const a=l[l.length-1];return p[0]>ox-4.7&&p[0]<x1&&p[1]>-4.7&&p[1]<4.4&&!N.g[N.cellRaw(p[0],p[1])]&&N.clear(a[0],a[1],p[0],p[1])&&l.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>.68)&&doors.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>.8)&&!zones.some(z=>p[0]>z[0]&&p[0]<z[1]&&p[1]>z[2]&&p[1]<z[3]);};
  let best=[b],left=900; const grow=(l,d)=>{ if(l.length>best.length)best=l; if(l.length>=16||left--<0)return true; const a=l[l.length-1]; for(const k of[0,PI/4,-PI/4,PI/2,-PI/2]){const c=Math.cos(k),s=Math.sin(k),e=[d[0]*c-d[1]*s,d[0]*s+d[1]*c],p=[a[0]+e[0]*D,a[1]+e[1]*D];if(ok(p,l)&&grow([...l,p],e))return true;} return false; };
  grow([b],v);LINES[t]={g:N.g,x:f.x,z:f.z,r:f.r,l:best};return best[Math.min(i,best.length-1)]; }
function joinTill(c){ const u=isUp(c.x)?upOpen():[]; c.tl=u.length?u.sort((a,b)=>TL[a].q.length-TL[b].q.length)[0]:downTill();c.st='toq';c.path=null;c.qi=-1;TL[c.tl].q.push(c); }
function swapTill(c,to){ const t=TL[c.tl||0],i=t.q.indexOf(c);if(i>=0)t.q.splice(i,1);if(t.co&&t.co.c===c){t.co=null;c.basket=true;}c.tl=to;c.qi=-1;c.st='toq';TL[to].q.push(c); }
/* the player opens a till: half of a long line comes over, and the cashier moves to the other one if it was hers */
function tillShare(i){ if(i===3){const q=TL[2].q;if(q.length>1)q.slice(Math.ceil(q.length/2)).forEach(c=>swapTill(c,3));return;} if(tillN()<2)return; const k=staff.cashier,o=1-i; if(k&&k.tl===i){k.tl=o;go(k,...tw(tillF(o),4.15,2.4));} const q=TL[o].q; if(q.length>1&&TL[i].q.length<q.length-1)q.slice(Math.ceil(q.length/2)).forEach(c=>swapTill(c,i)); }
let tillT=0;
function tillStep(dt){ const k=staff.cashier; if(k){/* she takes a seat on her stool while the shop is closed */ k.rs=clamp((k.rs||0)+((S.phase==='prep'||S.phase==='night')&&!P.reg&&!(k.path&&k.path.length)?1:-1)*dt*2.2,0,1);const f=tillF(k.tl),[x,z]=tw(f,4.15,2.4);if(k.path&&k.path.length)walk(k,dt);else{k.sp=0;if(Math.hypot(k.x-x,k.z-z)>.35)go(k,x,z);else k.yaw=angTo(k.yaw,-PI/2+tA(f),dt*8);}}
  /* nobody at your upstairs register for a few seconds: its line goes to the helper, or down to the shop */
  if(TL[3].q.length&&!tillOpen(3)){TL[3].w=(TL[3].w||0)+dt;if(TL[3].w>7)TL[3].q.slice().forEach(c=>swapTill(c,staff.helper?2:downTill()));}else TL[3].w=0;
  tillT-=dt;if(tillT>0||tillN()<2)return;tillT=.6; for(const i of[0,1])if(TL[i].q.length&&!tillOpen(i)&&tillOpen(1-i))TL[i].q.slice().forEach(c=>swapTill(c,1-i)); }

/* ---------- stock helpers ---------- */
const unlocked=()=>PID.filter(p=>PR[p].lv<=S.lv&&(!DEALK[p]||dealOn(DEALK[p])));
function slotsOf(p){const o=[];fxList().forEach(f=>f.F.s.forEach((s,j)=>{const sl=S.sl[slotKey(f,j)];if(sl&&sl.p===p)o.push({f,j,sl});}));return o;}
const onShelf=p=>slotsOf(p).reduce((a,q)=>a+q.sl.e.length,0);
const inBoxes=p=>S.boxes.concat(P.hold||[],stockers().flatMap(holds)).filter(b=>b.p===p).reduce((a,b)=>a+b.n,0);
const onWay=p=>orders.filter(o=>o.p===p).reduce((a,o)=>a+o.n*PR[p].box,0)+Object.values(S.dv?S.dv.t:{}).reduce((a,j)=>a+(j.run||[]).reduce((q,r)=>q+(r.p===p?r.n*PR[p].box:0),0),0);
const cap=(f,j,p)=>cells(f.k,j,p).length;
function costOf(p){return Math.round(PR[p].cost*(S.cm[p]||1)*(S.ev==='sale'?EVENTS.sale.cost:1)*(planIs('bulk')?.92:1)/5)*5;}
function addTo(f,j,box){if(VK(f.k))return vendFill(f,box);const k=slotKey(f,j);let sl=S.sl[k];if(!sl)sl=S.sl[k]={p:null,e:[]};if(sl.p!==box.p){if(sl.e.length)return 'mix';sl.p=box.p;}if(sl.e.length>=cap(f,j,box.p))return 'full';
  sl.e.push(box.exp);if(sl.e.length>1&&sl.e[sl.e.length-2]>box.exp)sl.e.sort((a,b)=>a-b);box.n--;dirty=true;const kinds=new Set(Object.values(S.sl).filter(s=>s.e.length).map(s=>s.p)).size;S.st.kinds=Math.max(S.st.kinds,kinds);return 'ok';}
function addSpill(x,z){if(S.spills.length<4){S.spills.push({x,z,r:rnd(0,6),c:pickR([0xe7c9a0,0xc98a55,0xd97a6a,0xf3f3ee])});dirty=true;}}

/* ---------- days ---------- */
function planDay(){ if(S.phase==='prep'){thiefN=0;thiefAt=S.lv>=3&&S.day>2&&Math.random()<(S.up.guard?.9:.45)?rnd(S.up.guard?540:600,S.up.guard?760:1080):0;breakAt=S.ev==='breakdown'?rnd(640,860):0;inspAt=S.ev==='inspect'?rnd(700,900):0;} }
function rollEvent(day){ if(day<2)return['calm',null];const wx=()=>SE().cold?'snow':SE().warm?'heat':'rain'; const seq={2:'payday',3:wx(),4:'rush',5:'inspect',6:'viral',7:'breakdown'}; let e=seq[day]; if(!e){const r=Math.random();e=r<.22?'calm':pickR([wx(),'payday','sale','inspect','viral','breakdown']);if(day%4===0)e='rush';else if(day%7===0)e='payday';} const u=unlocked();return [e,e==='viral'?pickR(u):null]; }
/* bills grow with the shop: rent by level, power by what is plugged in */
const rentToday=()=>1200+Math.min(S.lv,14)*500+(S.up.expand?3500:0)+(S.up.back?500:0)+(S.up.back2?500:0)+(S.up.back3?500:0)+(S.up.ustore2?500:0)+(S.up.ustore3?500:0)+(S.up.loft?4000:0)+(S.up.suite?1500:0), powerToday=()=>Math.round((300+(S.up.back?300:0)+(S.up.back2?200:0)+(S.up.back3?200:0)+(S.up.ustore2?200:0)+(S.up.ustore3?200:0)+(S.up.wc?200:0)+S.fx.fridge*180+S.fx.freezer*240+(S.up.neon?150:0)+(S.up.expand?300:0)+(S.up.loft?400:0)+((S.fx.snack||0)+(S.fx.snackup||0))*200)*(S.up.led?.5:1)/5)*5, wagesToday=()=>UPS.reduce((a,u)=>a+(u.wage&&S.up[u.id]?u.wage:0),0);
let signOp=null,signT=0;const FLIP=.7;
function openShop(){ if(S.phase!=='prep')return; S.phase='open';S.t=480;dirty=true;Snd.bell();UI.banner('Open for business','Day '+S.day+' · '+EVENTS[S.ev].n);if(S.tut===2)S.tut=3;save(); }
function closeEarly(){ if(S.phase==='open'){S.phase='closing';dirty=true;UI.toast('Closed. Serve whoever is still inside.');} }
function endDay(){
  dvNight();
  const d=S.d; // food past its date is thrown out
  d.spoil={}; d.sv=[]; /* d.sv: what went past its date tonight, so one ad can keep it a day longer */ const lose=(p,n)=>{d.waste+=n*PR[p].cost;d.wasteN+=n;d.spoil[p]=(d.spoil[p]||0)+n;};
  for(const k in S.sl){const s=S.sl[k];const keep=s.e.filter(e=>e>S.day);if(keep.length<s.e.length){lose(s.p,s.e.length-keep.length);const n=s.e.filter(e=>e<=S.day&&e%1===0).length;if(n)d.sv.push({k,p:s.p,n});}s.e=keep;}
  if(P.hold){S.boxes.push({...P.hold,x:P.x,y:0,z:Math.min(P.z,6.5),r:0});P.hold=null;} for(const k of stockers())if(k.hold){holds(k).forEach((h,i)=>S.boxes.push({...h,x:k.x,y:i*.345,z:k.z,r:0}));k.hold=null;k.more=[];k.job=null;}
  S.boxes=S.boxes.filter(b=>{const cold=PR[b.p].k==='fridge'||PR[b.p].k==='freezer';if(b.exp<=S.day||(cold&&!inCooler(b))){lose(b.p,b.n);if(!b.bad&&b.exp%1===0&&(!cold||inCooler(b)))d.sv.push({p:b.p,n:b.n,b:{...b}});return false;}return true;}); S.store=S.store.filter(b=>{if(b.exp<=S.day){lose(b.p,b.n);if(b.exp%1===0)d.sv.push({p:b.p,n:b.n,s:{...b}});return false;}return true;});
  S.boxes.sort((a,b)=>a.y-b.y).forEach(b=>{if(b.y>0&&!S.boxes.some(o=>o!==b&&Math.abs(o.x-b.x)<.4&&Math.abs(o.z-b.z)<.3&&Math.abs(o.y-(b.y-.345))<.05))b.y=0;});
  d.rent=rentToday();d.power=powerToday();d.wages=wagesToday();
  d.bills=d.rent+d.power+d.wages; S.cash-=d.bills; d.net=d.rev+d.tips+d.other+(d.vend||0)+(d.dv||0)-d.orders-d.bills; d.avg=d.stars.length?d.stars.reduce((a,b)=>a+b,0)/d.stars.length:0;
  if(d.avg>=4&&d.served>=5)S.st.best4=1; const best=S.st.bestDay; S.st.bestDay=Math.max(best,d.rev); d.record=d.rev>best&&S.day>1; S.st.most=Math.max(S.st.most||0,d.served);
  d.loan=0; if(S.cash<0){d.loan=12000-S.cash;S.cash+=d.loan;S.rating=Math.max(1.5,S.rating-.2);} // a neighbour helps out rather than game over
  S.tr.days=(S.tr.days||0)+1;if(d.served>=8&&!Object.keys(d.miss).length)track('nomiss',1); d.rival=rivalNight(d);
  S.phase='night'; S.ph=null; S.spills=[]; S.broken=null; dirty=true; people=[]; leaveReg(); clearTills(); save(); UI.summary();
}
function nextDay(){ pickStar(); S.hist=[...(S.hist||[]),S.d.rev].slice(-7); S.day++; S.phase='prep'; S.t=480; townDirty=true; refreshSeason(); if(!S.rv&&S.lv>=5){openRival();setTimeout(()=>UI.moeOpens(),50);} [S.ev,S.evp]=[S.next,S.nextp]; [S.next,S.nextp]=rollEvent(S.day+1); S.d=newDayStats(); for(const p of PID)S.cm[p]=clamp(lerp(S.cm[p],1,.4)+rnd(-.14,.14),.78,1.28);
  const ids=FOLK.map(r=>r.id).filter(i=>(S.reg[i]||0)<6||Math.random()<.4),n=Math.min(ids.length,S.day<3?2:3);S.regs=[];while(S.regs.length<n&&ids.length){const i=ids.splice(Math.random()*ids.length|0,1)[0],r=FOLK.find(q=>q.id===i);S.regs.push({id:i,at:clamp(r.at+rnd(-60,60),495,1140)});}
  P.x=-1.2;P.z=7.0;P.yaw=PI;P.pitch=0;planDay();setTimeout(()=>{if(playing&&S.phase==='prep'){evCheck();spAsk();}},80);dirty=true;save(); }

/* ---------- levels, goals ---------- */
const xpNeed=l=>Math.round(45+36*Math.pow(l,1.55));
function addXP(n){S.xp+=n;while(S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;S.cash+=2000+S.lv*1000;const nw=PID.filter(p=>PR[p].lv===S.lv&&!DEALK[p]),up=UPS.concat(Object.values(DEALS).map(d=>({n:'Team up with '+d.n+' (Town tab)',lv:d.lv})),[{n:'Snack machine',lv:FX.snack.lv}]).filter(u=>u.lv===S.lv);UI.levelUp(S.lv,2000+S.lv*1000,nw,up);}}
/* Every update adds goals. Give new ones v: the next number and raise GV by one. Players who are already past them get them at the end. */
const GV=13;
function goalUp(s){ const at=v=>GOALS.filter(g=>(g.v||3)<=v); while(s.gv<GV){const v=s.gv+1,A=at(v-1),N=at(v),w=s.goal;s.goal=w<A.length?N.indexOf(A[w]):N.length;s.late=(s.late||[]).map(i=>N.indexOf(A[i])).filter(i=>i>=0).concat(N.map((g,i)=>i).filter(i=>N[i].v===v&&i<s.goal));s.gv=v;} }
function goalNow(){return GOALS[S.goal]||GOALS[(S.late||[])[0]]||null;}
function claimGoal(){const g=goalNow();if(!g||g.f(S)<g.n)return;S.cash+=g.r;if(S.goal<GOALS.length)S.goal++;else S.late.shift();Snd.goal();UI.toast('Goal done: '+$m(g.r),'good');save();}

/* ---------- customers ---------- */
function mkPerson(o){const D=pickR(PDOOR.filter(x=>Math.abs(x)<18)),c=Object.assign({x:D,z:5.8,yaw:0,ph:rnd(0,6),sp:0,v:rnd(1.25,1.6),st:'in',path:null,cart:[],list:[],stars:5,wait:0,t:0,basket:true,look:randLook()},o);if(SE().hat&&!c.reg&&!c.thief&&!c.insp&&Math.random()<.3){c.look.sh=SE().hat;if(c.look.st==='cap')c.look.st='short';}else if(snowy()&&!c.reg&&!c.thief&&Math.random()<.6){c.look.tuque=pickR(TOPS);c.look.coat=true;}go(c,-3.3,5.6);people.push(c);return c;}
/* a path to somewhere on the other floor ends in the elevator, with the rest of the trip kept in .to */
function go(c,x,z){ c.lw=0; if(!hasUp()||isUp(c.x)===isUp(x)){c.path=navOf(c.x).path(c.x,c.z,x,z);return;} const lx=(isUp(c.x)?UX:0)+LX,p=navOf(c.x).path(c.x,c.z,lx,LZ),e=[lx,LZ];e.to=[x,z];p[p.length-1]=e;c.path=p; }
function walk(c,dt){ if(!c.path||!c.path.length){c.sp=lerp(c.sp,0,Math.min(1,dt*10));return true;} const [tx,tz]=c.path[0],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),st=c.v*dt; if(c.path[0].to&&d<=st+.05){c.sp=lerp(c.sp,0,Math.min(1,dt*10));c.yaw=angTo(c.yaw,0,dt*6);c.lw=(c.lw||0)+dt;if(c.lw>1.5){const [x,z]=c.path[0].to;c.x+=isUp(c.x)?-UX:UX;c.z=LZ;go(c,x,z);}return false;} if(d<=st+.01){c.x=tx;c.z=tz;c.path.shift();return !c.path.length;}
  c.x+=dx/d*st;c.z+=dz/d*st;c.yaw=angTo(c.yaw,Math.atan2(dx,dz),dt*9);c.sp=lerp(c.sp,1,Math.min(1,dt*8));c.ph+=dt*c.v*5.2;return false; }
const say=(c,t,s,bad)=>{c.say=t;c.sayT=s||2.6;c.bad=bad;};
function makeList(c){ const E=EVENTS[S.ev],u=unlocked().filter(p=>S.fx[PR[p].k]>0),pool=u.map(p=>[p,PR[p].w*(E.hot&&E.hot.includes(p)?3.2:1)*(S.ev==='viral'&&S.evp===p?6:1)*(slotsOf(p).length?1:S.lv>8?.12:.22)*(spIs(p)?2.5:1)*(PR[p].k==='gift'&&planIs('show')?2:1)]);
  const n=Math.min(pool.length,1+rint(0,2)+(Math.random()<.35?1:0)+(S.lv>4&&Math.random()<.5?1:0)); for(let i=0;i<n&&pool.length;i++){const tot=pool.reduce((a,b)=>a+b[1],0);let r=Math.random()*tot,k=0;while(k<pool.length-1&&(r-=pool[k][1])>0)k++;const p=pool.splice(k,1)[0][0];c.list.push({p,q:PR[p].k==='produce'&&p!=='banana'?rint(2,4):Math.random()<.28?2:1});}
  if(c.reg&&!c.list.some(l=>l.p===c.reg.fav))c.list.unshift({p:c.reg.fav,q:1}); c.list.sort((a,b)=>(PR[a.p].k==='gift')-(PR[b.p].k==='gift')); c.tol=1.1+Math.random()*.36+(E.tol||0)+(S.rating-3.5)*.04; }
function spawn(reg){ const c=mkPerson(reg?{reg,look:{...reg.look},v:1.45}:{}); makeList(c); return c; }
function nextErrand(c){ if(wcTry(c))return;
  if((!c.list.length||c.cart.length>=9)&&vendTry(c))return;
  if((!c.list.length||c.cart.length>=9)&&!c.bkt){c.bkt=1;if(S.bk>0&&c.cart.length<10&&Math.random()<(S.ev==='rush'?.42:.27)){c.st='bask';go(c,...loc(tableF(),rnd(-.5,.5),-.72));return;}}
  if(!c.list.length||c.cart.length>=9){ if(c.cart.length){joinTill(c);} else leave(c); return; }
  c.cur=c.list.shift(); const s=slotsOf(c.cur.p),full=s.filter(q=>q.sl.e.length),q=pickR(full.length?full:s); let f,lx;
  if(q){f=q.f;const w=f.F.s[q.j];lx=w[0]+rnd(-.32,.32)*w[3];c.slot=q;} else {const o=fxList().filter(f=>f.k===PR[c.cur.p].k);f=pickR(o);if(!f)return nextErrand(c);lx=rnd(-.6,.6);c.slot=null;}
  const [x,z]=loc(f,lx,f.F.d/2+.44);c.face=f.r+PI;go(c,x,z);c.st='shop';
}
function leave(c){c.st='out';for(const t of TL){const i=t.q.indexOf(c);if(i>=0)t.q.splice(i,1);}go(c,-3.3,5.7);}
function finish(c,tipOk){ // score the visit
  if(c.wait>28)c.stars-=(c.wait-28)/(S.up.plants?46:34); if(S.spills.length)c.stars-=.35*S.spills.length; c.stars=clamp(c.stars,1,5); S.d.stars.push(c.stars);
  S.rating=clamp(lerp(S.rating,c.stars,.055),1,5); return c.stars; }
function tryPick(c){ const it=c.cur,s=c.slot,p=it.p; let q=s&&S.sl[slotKey(s.f,s.j)]; if(!q||q.p!==p||!q.e.length){const o=slotsOf(p).filter(q=>q.sl.e.length)[0];if(o){c.slot=o;const w=o.f.F.s[o.j];const [x,z]=loc(o.f,w[0],o.f.F.d/2+.44);c.face=o.f.r+PI;go(c,x,z);c.st='shop';return;}
    c.stars-=s?1.1:.45;if(c.reg&&p===c.reg.fav){c.stars-=.8;c.noFav=true;}S.d.miss[p]=(S.d.miss[p]||0)+1;say(c,(c.reg&&p===c.reg.fav?'Oh no, fresh out of ':'Fresh out of ')+short(p)+'?',3,true);return nextErrand(c);}
  const r=S.price[p]/PR[p].mkt*(rival()&&S.rv.deal===p?1.1:1); if(r>c.tol+(spIs(p)&&S.sp.k==='big'?.2:0)){c.stars-=.7;S.d.dear[p]=(S.d.dear[p]||0)+1;say(c,$m(S.price[p])+' for '+short(p)+'?!',3,true);return nextErrand(c);}
  let n=it.q+(r<.88&&Math.random()<.6?1:0); while(n-->0&&q.e.length&&c.cart.length<10){q.e.shift();c.cart.push({p,c:S.price[p]});} if(r<.9){c.stars+=.4;if(Math.random()<.3)say(c,'What a deal!',2);} dirty=true; Snd.take(c); if(Math.random()<(S.ev==='snow'?.04:S.lv>3?.02:.014))addSpill(c.x+rnd(-.2,.2),c.z+rnd(-.1,.2)); if(!q.e.length)UI.toast('Fresh out of '+PR[p].n,'warn'); nextErrand(c); }
const short=p=>({bread:'bread',cereal:'cereal',soup:'soup',chips:'chips',milk:'milk',apple:'apples',soda:'cola',banana:'bananas',eggs:'eggs',pasta:'pasta',icecream:'ice cream',coffee:'coffee',cheese:'cheese',tomato:'tomatoes',pizza:'pizza',cookies:'cookies',juice:'juice',tp:'toilet paper',yogurt:'yogurt',soap:'dish soap',orange:'oranges',lettuce:'lettuce',fries:'fries',butter:'butter',petfood:'pet food',grapes:'grapes',carrot:'carrots',lime:'lemon-lime',candle:'candles',mug:'mugs',plush:'plushies',pillow:'pillows',frame:'frames',lamp:'lamps',clock:'clocks',teapot:'teapots',icepop:'ice pops',nuggets:'dino nuggets',refill:'snack refill',lsoap:'laundry soap',lsoft:'softener',lbask:'laundry baskets',cake:'cake',flowers:'flowers',mag:'magazines',pad:'controllers'})[p];

function upPerson(c,dt){
  if(c.say){c.sayT-=dt;if(c.sayT<=0)c.say=null;} c.t-=dt; c.reach=Math.max(0,(c.reach||0)-dt*2);
  switch(c.st){
    case 'in': if(walk(c,dt)){ if(!c.inside){c.inside=true;go(c,-3.3,4.0);Snd.door();guardHi(c);} else if(c.thief){c.st='casing';c.n=3;thiefGo(c);} else if(c.insp){c.st='insp';c.n=0;} else if(c.pick){c.st='pkup';go(c,...tw(tillF(0),2.12,3.5));} else {c.st='think';c.t=rnd(.2,.8);} } break;
    case 'bask': if(walk(c,dt)){c.yaw=angTo(c.yaw,tableF().r,dt*8);c.reach=Math.min(1,(c.reach||0)+dt*4);c.bt=(c.bt||0)+dt;if(c.bt>.9){if(S.bk>0){S.bk--;const fl=(S.bf||0)>S.bk;if(fl)S.bf--;c.cart.push({p:'basket',c:basketPrice()+(fl?bouquet():0)});c.stars+=.3;dirty=true;say(c,pickR(['Perfect gift!','Oh, that\'s lovely.','My sister will love this.']),2);}nextErrand(c);}} break;
    case 'pkup': upPickup(c,dt);break;
    case 'wc': upWC(c,dt);break; case 'vend': vendStep(c,dt);break;
    case 'think': walk(c,dt);if(c.t<0)nextErrand(c);break;
    case 'shop': if(walk(c,dt)){c.st='pick';c.t=rnd(.7,1.4);} break;
    case 'pick': walk(c,0);c.sp=lerp(c.sp,0,.2);c.yaw=angTo(c.yaw,c.face,dt*8);c.reach=Math.min(1,c.reach+dt*4.5);if(c.t<0)tryPick(c);break;
    case 'toq': case 'queue': { const tl=TL[c.tl||0],f=tillF(c.tl||0),i=tl.q.indexOf(c),[tx,tz]=lineSpot(c.tl||0,i); if(c.qi!==i||c.qt!==c.tl){c.qi=i;c.qt=c.tl;go(c,tx,tz);} if(walk(c,dt)){c.st='queue';c.yaw=angTo(c.yaw,(i===0?PI/2:0)+tA(f),dt*7);if(i===0&&!tl.co)atTill(c.tl||0,()=>startCO(c));} if(c.st==='queue'){c.wait+=dt;if(c.wait>50&&!c.huff){c.huff=1;say(c,'Is anyone serving?',3,true);}if(c.wait>(S.up.plants?120:85)&&!(tl.co&&tl.co.c===c&&tl.co.items.some(i=>i.s))){c.stars=1;S.d.lost++;finish(c);if(tl.co&&tl.co.c===c)tl.co=null,UI.reg();c.cart.forEach(i=>{const o=slotsOf(i.p)[0];if(o)o.sl.e.push(S.day+1);});dirty=true;say(c,'Forget it, I\'m leaving!',3,true);Snd.bad();leave(c);}} break; }
    case 'out': if(walk(c,dt)){ if(!c.gone){c.gone=true;go(c,pickR(PDOOR.filter(x=>Math.abs(x)<18)),5.75);} else c.dead=true; } break;
    case 'casing': if(walk(c,dt)){c.st='grab';c.t=1.1;} break;
    case 'grab': c.yaw=angTo(c.yaw,c.face,dt*8);c.reach=Math.min(1,c.reach+dt*4);if(c.t<0){const q=c.slot&&c.slot.sl;if(q&&q.e.length){for(let i=0;i<2&&q.e.length;i++){q.e.shift();c.cart.push({p:q.p,c:S.price[q.p]});}dirty=true;} if(--c.n>0)thiefGo(c);else{c.st='run';c.v=2.15;go(c,-3.3,5.7);Snd.alarm();UI.banner('Shoplifter!',staff.guard?'Your guard has the door. Catch them first for a reward':'Get close and tap them before they reach the street','bad');}} break;
    case 'run': if(guardAt(c)){guardStop(c);break;} if(walk(c,dt)){ if(!c.gone){c.gone=true;go(c,-15.6,5.8);}else{c.dead=true;const v=c.cart.reduce((a,i)=>a+i.c,0);guardNext();if(v)UI.toast('They got away with '+$m(v)+' of food','warn');} } break;
    case 'insp': if(walk(c,dt)){c.t-=dt;if(c.n===0||c.t<0){c.n++;if(c.n>4){inspect(c);leave(c);}else{const f=pickR(fxList()),[x,z]=loc(f,0,f.F.d/2+.55);go(c,x,z);c.t=2.4;}}} break;
  } }
function thiefGo(c){const o=[];fxList().filter(f=>f.k!=='gift').forEach(f=>f.F.s.forEach((s,j)=>{const sl=S.sl[slotKey(f,j)];if(sl&&sl.e.length)o.push({f,j,sl});}));const q=pickR(o);if(!q){leave(c);return;}c.slot=q;const w=q.f.F.s[q.j],[x,z]=loc(q.f,w[0],q.f.F.d/2+.44);c.face=q.f.r+PI;go(c,x,z);c.st='casing';}
function catchThief(c){const v=c.cart.reduce((a,i)=>a+i.c,0);S.cash+=v+1500;S.d.other+=v+1500;c.cart=[];c.st='out';c.v=1.5;c.gone=false;c.caught=true;go(c,-3.3,5.7);say(c,'Okay, okay! Sorry!',3);Snd.goal();addXP(6);track('thief',1);guardNext();UI.toast('Caught! '+$m(v)+' of food back, plus a $15 reward','good');}
function inspect(c){const dirt=S.spills.length,bad=S.boxes.filter(b=>b.bad).length;if(!dirt&&!bad&&!S.broken){S.cash+=8000;S.d.other+=8000;S.rating=Math.min(5,S.rating+.2);say(c,'Spotless. Well done!',4);UI.banner('Inspection passed','$80 clean-shop grant and better reviews');Snd.goal();}else{S.cash-=7000;S.d.other-=7000;S.rating=Math.max(1,S.rating-.25);say(c,'This won\'t do.',4,true);UI.banner('Inspection failed','$70 fine: '+(dirt?'spills on the floor':bad?'spoiled food in a box':'a broken fridge'),'bad');Snd.bad();}}

/* ---------- checkout ---------- */
function startCO(c){ CO={c,ph:'scan',items:c.cart.map((i,n)=>({...i,s:false,a:0,in:-n*.09,x:2.8+(n/5|0)*.27,z:2.36-(n%5)*.25})),tot:c.cart.reduce((a,i)=>a+i.c,0),t:0,combo:0}; c.basket=false; 
  if(c.reg){const h=S.reg[c.reg.id]||0;CO.reg=c.reg;} CO.cash=Math.random()<.45; UI.reg(); }
function scan(it){ if(!CO||CO.ph!=='scan')return; const todo=CO.items.filter(i=>!i.s&&i.in>=0); if(!todo.length)return; if(!it||it.s)it=todo[0]; const doIt=i=>{i.s=true;CO.combo++;}; doIt(it); if(S.up.scanner&&atReg()){const o=todo.find(i=>!i.s);if(o)doIt(o);} Snd.beep(CO.combo); if(CO.items.every(i=>i.s)){CO.ph='pay';CO.pt=.45; if(CO.cash){const T=CO.tot,o=[500,1000,2000,5000,10000].map(d=>Math.ceil(T/d)*d).filter((v,i,a)=>a.indexOf(v)===i&&v<=T+4000);CO.paid=pickR(o.slice(0,3));CO.given=0;CO.due=CO.paid-T;if(CO.due===0)CO.cash=false;}} UI.reg(); }
function giveChange(v){if(!CO||!CO.cash)return;CO.given=Math.max(0,CO.given+v);Snd.coin(Math.abs(v));UI.reg();}
function completeSale(){ if(!CO||CO.ph!=='pay')return; const c=CO.c; let rev=CO.tot;
  if(CO.cash&&atReg()){ if(CO.given<CO.due){Snd.err();UI.toast('They are owed '+$m(CO.due)+' in change','warn');return;} const over=CO.given-CO.due; if(over){rev-=over;UI.toast('Oops, '+$m(over)+' too much change','warn');}else{S.st.change++;track('change',1);c.stars+=.15;} }
  const st=finish(c); let tip=0; if(st>=4.4&&c.wait<30&&atReg()&&Math.random()<.5){tip=pickR([50,100,100,200]);}
  if(happy()){const hb=Math.round(rev*.4/5)*5;S.cash+=hb;S.d.other+=hb;S.d.hb=(S.d.hb||0)+hb;setTimeout(()=>UI.pop('Happy hour +'+$m(hb)),350);}
  S.cash+=rev+tip;S.d.rev+=rev;S.d.tips+=tip;S.d.served++;S.st.served++;const n=CO.items.length;S.d.sold+=n;S.st.sold+=n;spSold(CO.items);dealSold(CO.items);for(const i of CO.items)if(i.p==='flowers'||i.p==='cake')S.tr['s_'+i.p]=(S.tr['s_'+i.p]||0)+1;{const k=CO.items.filter(i=>PR[i.p]&&PR[i.p].k==='gift').length;if(k)track('gifts',k);}track('sold',n);track('served',1);if((WT<0?P.till:WT)===3)track('upserve',1);track('earn',Math.round(rev/100));S.tr.earnc=(S.tr.earnc||0)+rev;if(st>=4.6)track('five',1);{const k=CO.items.filter(i=>i.p==='basket').length;if(k){track('bsold',k);const q=seaProg();q.b+=k;if(q.b-k<SGOAL&&q.b>=SGOAL)UI.toast(SE().n+' complete! Collect it on your tablet','good');}const h=CO.items.filter(i=>SE().hot.includes(i.p)).length;if(h)track('sweet',h);}
  Snd.cash();UI.pop('+'+$m(rev)+(tip?'  tip '+$m(tip):''));
  if(CO.reg)track('reg',1); if(CO.reg&&!c.noFav){const id=CO.reg.id,h=S.reg[id]=Math.min(6,(S.reg[id]||0)+1),i=NEED.indexOf(h);if(i>=0){UI.story(CO.reg,i);if(i===3){S.cash+=5000;S.d.other+=5000;}}else say(c,'See you soon!',2.5);} else say(c,st>4.3?pickR(['Thanks so much!','Love this place.','Have a good one!']):st>3?'Thanks.':'Hmm. Okay, bye.',2.2);
  addXP(n+(st>4.3?2:0)); c.look.bagged=true;c.bag=true;CO=null;leave(c);UI.reg(); if(S.tut===3){S.tut=4;} }
function enterReg(i){if(P.hold){UI.toast('Put the box down first','warn');return;}P.till=i||0;P.reg=true;const f=tillF(P.till);P.yaw=-PI/2+tA(f);P.pitch=-.5;tillShare(P.till);Ctl.release();/* the till has buttons to click, so it lets go of the mouse */UI.reg();UI.mode();}
function leaveReg(){if(!P.reg)return;P.reg=false;const f=tillF(P.till||0),me=staff.cashier&&staff.cashier.tl===P.till;[P.x,P.z]=me?tw(f,4.55,1.35):tw(f,4.2,2.4);P.pitch=-.1;if(CO&&CO.ph==='pay')CO.given=0;UI.reg();UI.mode();if(playing&&!paused)Ctl.lock();}
function upCO(dt){ tillStep(dt); for(const i of tillIds())if(TL[i].co)atTill(i,()=>upOne(dt,i)); }
function upOne(dt,n){ for(const i of CO.items){i.in=Math.min(1,i.in+dt*3);if(i.s&&i.a<1)i.a=Math.min(1,i.a+dt*2.6);} if(CO.pt>0)CO.pt-=dt;
  if(cashAt(n)&&!atReg()){CO.t+=dt*(happy()?1.7:1)*crewFast();if(CO.ph==='scan'&&CO.t>.75-lu('train')*.09){CO.t=0;scan();(n===2?staff.helper:staff.cashier).reach=1;}else if(CO.ph==='pay'&&CO.t>1.3){CO.cash=false;completeSale();crewDid(n===2?'helper':'cashier');}} }

/* ---------- deliveries ---------- */
const shipFee=()=>S.fd?0:500;
function placeOrder(cart){ let c=shipFee(),n=0; for(const p in cart){if(cart[p]>0){c+=cart[p]*costOf(p)*PR[p].box;n+=cart[p];}} if(!n||c>S.cash)return false; S.fd=0; S.cash-=c;S.d.orders+=c; const w=7*(EVENTS[S.ev].ship||1); for(const p in cart)for(let i=0;i<cart[p];i++)orders.push({p,n:1,t:w}); Snd.order(); UI.toast('Order in. The truck is on its way','good'); if(S.tut===4)S.tut=5; save(); return true; }
function dropSpot(){ for(let l=0;l<4;l++)for(let r=0;r<2;r++)for(let i=0;i<5;i++){const x=-1.75+i*.62,z=6.05+r*.6,y=l*.345;if(outList().some(f=>over(fxRect(f),[x-.26,x+.26,z-.22,z+.22])))continue;if(!S.boxes.some(b=>Math.abs(b.x-x)<.42&&Math.abs(b.z-z)<.32&&Math.abs(b.y-y)<.2))return[x,y,z];} return [rnd(0,3),0,rnd(6,7.2)]; }
function upTruck(dt){ if(!truck){ if(orders.length){orders.forEach(o=>o.t-=dt);if(orders.some(o=>o.t<=0))truck={x:40,z:12.1,st:0,t:0};} return; }
  if(truck.st===0){const d=truck.x-.2;truck.x-=Math.min(11,1+d*1.3)*dt;truck.z=lerp(9.55,12.1,clamp((d-2)/9,0,1));if(d<.15){truck.st=1;truck.t=1;Snd.brake();}} else if(truck.st===1){truck.t-=dt;if(truck.t<0){const o=orders.shift();if(o){const [x,y,z]=dropSpot();S.boxes.push({p:o.p,n:PR[o.p].box,exp:S.day+PR[o.p].life,x,y,z,r:rnd(-.06,.06),warm:0});Snd.thud();dirty=true;truck.t=.22;truck.cl=0;}else if(!truck.cl){/* all out: shut the doors, then drive off */truck.cl=1;truck.t=1;UI.toast('Delivery is outside your door','good');save();}else{truck.st=2;truck.v=0;}}} else {truck.v=Math.min(10,truck.v+dt*5);truck.x-=truck.v*dt;truck.z=lerp(9.55,12.1,clamp((-truck.x-1)/7,0,1));if(truck.x<-60)truck=null;} }

/* ---------- helpers on staff ---------- */
/* the stocker lives in back.js */

/* ---------- main step ---------- */
const TRAF=h=>h<9?.65:h<11?.85:h<14?1.3:h<16?.85:h<19?1.45:.9;
function step(dt){ {const z=inZone();if(z){zoneStep(z,dt);return;}} clock+=dt; upTruck(dt); dvStep(dt); stepTown(dt);
  if(S.phase==='open'){ S.t+=dt*60/HOUR; const E=EVENTS[S.ev],h=S.t/60,story=Object.values(S.reg).reduce((a,b)=>a+(b>=6?1:0),0); const rate=(2.0+S.lv*.42)*(.45+S.rating/5*.75)*TRAF(h)*(E.mul||1)*(S.up.neon?1.15:1)*buzz()*spMul()*(happy()?1.9:1)*(planIs('fly')?1.1:1)*(1+story*.04)*(S.day===1?.8:1); const max=6+S.lv+(S.up.expand?4:0)+(S.up.loft?3:0)+(happy()?4:0); if(S.t<1185)spawnAcc+=rate*dt/HOUR*rnd(.7,1.3); if(spawnAcc>=1&&people.filter(c=>c.st!=='out').length<max){spawnAcc-=1;spawn();} spawnAcc=Math.min(spawnAcc,1.5);
    S.regs.forEach(r=>{if(!r.done&&S.t>=r.at){r.done=true;spawn(FOLK.find(q=>q.id===r.id));}});
    if(thiefAt&&S.t>thiefAt){thiefAt=0;thiefN++;mkPerson({thief:true,basket:false,v:1.4,look:{s:pickR(SKIN),h:0x1a1a1e,t:0x32383f,l:0x1f2430,st:'short',hood:true,k:1}});}
    if(inspAt&&S.t>inspAt){inspAt=0;mkPerson({insp:true,basket:false,v:1.3,look:{s:pickR(SKIN),h:0x4b2e1c,t:0xf5f5f0,l:0x2b3a55,st:'short',g:true,k:1.02}});UI.toast('The health inspector just walked in');}
    if(breakAt&&S.t>breakAt){breakAt=0;const o=fxList().filter(f=>f.k==='fridge'||f.k==='freezer'),f=pickR(o);S.broken={k:f.k,i:f.i,t:0};dirty=true;Snd.alarm();UI.banner('A '+(f.k==='fridge'?'fridge':'freezer')+' just quit!','Hold on it to fix it before the food spoils','bad');}
    if(S.t>=1200){S.phase='closing';dirty=true;UI.toast('8 pm. Doors closed, last customers inside');Snd.bell();} }
  phStep(dt);
  if(S.phase==='closing'&&!phCur()&&!people.some(c=>c.st!=='out'&&c.st!=='run')&&!truck){endDay();return;}
  if(S.phase==='open'||S.phase==='closing'){ for(const b of S.boxes){const k=PR[b.p].k;if((k==='fridge'||k==='freezer')&&!b.bad&&!inCooler(b)){b.warm+=dt;if(b.warm>110){b.bad=true;UI.toast('A box of '+short(b.p)+' got warm and spoiled','warn');Snd.bad();}}}
    if(S.broken){S.broken.t+=dt;if(S.broken.t>55){const f=S.broken;let n=0;FX[f.k].s.forEach((_,j)=>{const s=S.sl[f.k+'_'+f.i+'_'+j];if(s){n+=s.e.length;S.d.waste+=s.e.length*(s.p?PR[s.p].cost:0);S.d.wasteN+=s.e.length;s.e=[];}});S.broken.t=-1e9;if(n)UI.toast(n+' items spoiled in the broken unit','warn');dirty=true;}} }
  for(const c of people)upPerson(c,dt); if(people.some(c=>c.dead))people=people.filter(c=>!c.dead);
  brkStep(dt); for(const k of stockers())if(!k.br)upClerk(k,dt); if(staff.cleaner&&!staff.cleaner.br)upCleaner(staff.cleaner,dt); if(staff.guard&&!staff.guard.br)upGuard(staff.guard,dt); for(const k in staff){const c=staff[k];if(c.say&&(c.sayT-=dt)<=0)c.say=null;} palStep(dt); pipCheck(); if(staff.helper)staff.helper.reach=Math.max(0,(staff.helper.reach||0)-dt*2.4); if(staff.cashier){staff.cashier.reach=Math.max(0,(staff.cashier.reach||0)-dt*2.4);}
  makeRoom(dt); upCO(dt); matoStep(dt); happyStep(dt); helpStep(dt); nyStep(dt); if(S.tut<2)tutCheck();
  const g=goalNow(),ok=g&&g.f(S)>=g.n;if(ok!==lastGoalOk){lastGoalOk=ok;if(ok)Snd.ding();} }
function tutCheck(){ if(S.tut===0&&(P.hold||staff.clerk))S.tut=1; if(S.tut===1&&Object.values(S.sl).filter(s=>s.e.length).length>=3)S.tut=2; }

/* ---------- drawing what moves ---------- */
let doorK=0; const SNW=26, SNH=9, SND=20, snow=[...Array(620)].map(()=>[rnd(0,SNW),rnd(0,SNH),rnd(0,SND),rnd(.55,1)]);
/* it snows all through December and stops on January 1 to 4, so the New Year sky is clear. After that light snow while the ground is white,
   and full snow again for the Winter Carnival, the last of it. A snowstorm day brings more, whatever the date.
   The flakes fill a box around the camera and wrap at its edges, and none fall inside the shop */
const snowing=()=>{if(S.ev==='snow')return 620;if(today().getMonth()===11||curSea.id==='carnival')return 420;return SE().snow&&curSea.id!=='newyear'?170:0;};
function drawSnow(b,dt){ const n=snowing();if(!n)return; const cx=R.cam.x,cz=Math.max(R.cam.z,5.4+SND*.36),wr=(v,c,w)=>c+(((v-c)%w+w)%w)-w/2; T.at(0,0,0,0);
  for(let i=0;i<n;i++){const f=snow[i];f[1]-=dt*f[3]*1.25;f[0]+=dt*.4;if(f[1]<0)f[1]+=SNH; const x=wr(f[0],cx,SNW)+Math.sin(clock*.9+i)*.22,z=wr(f[2],cz,SND);if(z<5.45)continue;const r=(.034+.0052*Math.hypot(x-cx,z-R.cam.z))*f[3];b.add('lsp',x,f[1],z,r,r,r,0xffffff,{e:.75,b:0});} }
/* shoppers step around the player instead of through them; if the player really blocks the way they squeeze past */
function makeRoom(dt){ if(P.reg||!playing)return; for(const c of [...people,...Object.values(staff)]){if(c.sk>0)continue;const dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz);if(d>=.62){c.blk=Math.max(0,(c.blk||0)-dt);continue;}c.blk=(c.blk||0)+dt;if(c.blk>2||c.st==='queue'||c.st==='pick')continue;const k=d||1,q={x:P.x+(d?dx:1)/k*.62-dz/k*dt*.9,z:P.z+dz/k*.62+dx/k*dt*.9};collide(q,.16);c.x=q.x;c.z=q.z;} }
function drawDyn(dt){ const b=R.b.dyn.clear(),A=Atlas.r; T.at(0,0,0,0); {const z=zoneOfX(R.cam.x);if(z){R.b.held.clear();drawZoneDyn(z,b,dt);return;}}
  const near=[P,...people,...Object.values(staff)].some(c=>Math.abs(c.x+3.3)<1.3&&Math.abs(c.z-5)<1.5); doorK=lerp(doorK,near?1:0,Math.min(1,dt*7));
  for(const s of[-1,1]){const x=-3.3+s*(.42+doorK*.62);b.add('box',x,2.42,5.03,.8,.07,.05,signF(),{g:.4});b.add('box',x,.06,5.03,.8,.12,.05,signF(),{g:.4});for(const q of[-1,1])b.add('box',x+q*.38,1.24,5.03,.05,2.4,.05,signF(),{g:.4});b.add('cap',x-s*.3,1.1,5.08,.025,.4,.025,0xd7dcdc,{g:.95});}
  drawBackDoor(b,dt); drawLiftDoors(b,dt); drawWCDoors(b,dt); drawPhone(b); palDraw(b); pipDraw(b);
  if(signOp===null)signOp=S.phase==='open';else if(signOp!==(S.phase==='open')&&signT<=0){signOp=!signOp;signT=FLIP;Snd.crumple();} if(signT>0)signT-=dt;
  /* turning over: the old side to edge on, then the new side round to the front */
  const q=clamp(1-signT/FLIP,0,1),e=q*q*(3-2*q),op=signT>0&&e<.5?!signOp:signOp;T.at(SIGN[0],SIGN[1],SIGN[2],PI+(signT>0?(e<.5?e:e-1)*PI:0)).rz(Math.sin(clock*1.5)*(signT>0?.06:.02));b.add('box',0,0,0,.62,.31,.02,0xffffff,{t:op?A.open:A.closed,f:1,b:.004,e:op?DR().e||.12:.12});b.add('box',0,.24,0,.006,.18,.006,0x666666);
  const cu=isUp(R.cam.x); for(const c of people){ if(isUp(c.x)!==cu||(playing&&Math.hypot(c.x-R.cam.x,c.z-R.cam.z)<.42))continue; T.at(c.x,0,c.z,c.yaw); drawPerson(b,c.look,{ph:c.ph,sp:c.sp,t:clock+c.v*9,wave:c.wv>clock,reach:c.reach,basket:c.basket&&c.cart.length>0&&!c.thief,sad:c.bad&&c.say,nod:c.st==='pick'?.12:0,far:Math.hypot(c.x-R.cam.x,c.z-R.cam.z)>13});
    if(c.bag){T.at(c.x,0,c.z,c.yaw);b.add('box',-.27,.62+Math.abs(Math.cos(c.ph))*.02,.04,.2,.3,.16,0xcfa670,{t:A.bag,f:0,b:.006});}
    if(c.reg&&c.st!=='out'){T.at(c.x,1.98+Math.sin(clock*3)*.025,c.z,clock*1.5);b.add('sph',-.022,.02,0,.055,.055,.035,0xe5402f,{e:.35});b.add('sph',.022,.02,0,.055,.055,.035,0xe5402f,{e:.35});T.rz(PI/4);b.add('box',-.002,-.002,0,.05,.05,.034,0xe5402f,{e:.35,b:.01});} }
  if(staff.cashier&&!cu)for(let i=0;i<tillN();i++){if(MV.f&&MV.f.k==='till'&&MV.f.i===i)continue;const f=tillF(i),[x,z]=tw(f,4.51,2.4);T.at(x,0,z,tA(f));drawStool(b);}
  for(const k in staff){const c=staff[k];if(isUp(c.x)!==cu)continue;if(k==='cashier'&&P.reg&&P.till===c.tl)continue;T.at(c.x,0,c.z,c.yaw);const rs=k==='cashier'&&!c.br?c.rs||0:0;if(rs)T.tr(0,rs>.5?.21:0,-.36*sm(rs));drawPerson(b,c.look,{ph:c.ph,sp:c.sp,t:clock,reach:c.reach,wave:c.wv>clock,carry:!!c.hold,sit:c.sk>.45||rs>.5,...(c.mop?{reach:.62}:{})});if(CREW.indexOf(k)>1&&!(c.br&&k==='cleaner'&&c.sk>.1)){T.at(c.x,0,c.z,c.yaw);crewExtras(b,c);}if(c.hold){if(k==='clerk2')drawTruck(b,c);else holds(c).forEach((h,i)=>{T.at(c.x,.92+i*.345,c.z,c.yaw).tr(0,0,.38);drawBox(b,h.p);});}}
  for(const n of tillIds())if(TL[n].co&&(n>1)===cu)for(const i of TL[n].co.items){ if(i.in<0||i.a>=1)continue; const tf=tillF(n); const e=1-Math.pow(1-i.in,3),k=i.a*i.a*(3-2*i.a),x=lerp(lerp(2.2,i.x,e),3,k),z=lerp(i.z,3.45,k),y=.96+Math.sin(e*PI)*.12+Math.sin(k*PI)*.28+k*.1; {const [wx,wz]=tw(tf,x,z);T.at(wx,y,wz,PI/2+tA(tf));}if(k>.8)T.sc(1-(k-.8)*3);drawProduct(b,i.p); }
  if(truck){ T.at(truck.x,-.12,truck.z,PI);truck.op=clamp((truck.op||0)+(truck.st===1&&!truck.cl?dt*1.5:-dt*1.5),0,1);drawSupply(b,-truck.x/.43,R.env.night>.35,sm(truck.op),orders.length); }
  T.at(0,0,0,0); drawRain(b,dt); skyShow(b,dt); nyDraw(b); drawOut(b); if(MV.on&&MV.f){const f={...MV.f,x:MV.x,z:MV.z,r:MV.r,F:FX[MV.f.k]||decF(MV.f.k,MV.f.i)};T.at(f.x,.01,f.z,f.r);b.add('box',0,0,0,f.F.w+.1,.02,f.F.d+.1,MV.ok?0x4ad06a:0xe23b3b,{e:.6,b:0});T.at(f.x,0,f.z+0,f.r);b.add('trap',0,.014,f.F.d/2+.3,.4,.02,.3,MV.ok?0x4ad06a:0xe23b3b,{e:.6});drawFixture(b,b,f,false);f.F.s.forEach((_,j)=>drawSlot(b,f,j));T.at(0,0,0,0);}
  drawSnow(b,dt);
  myMop(b,dt); fiveDraw(b,dt); const h=R.b.held.clear(); drawBagHeld(h,dt); if(P.hold&&!P.reg){ const c=R.cam,f=R.fwd(c.yaw,c.pitch); const po=1-clamp((VW/VH-.6)/.7,0,1),dst=lerp(.8,1.12,po); T.at(c.x,c.y,c.z,c.yaw).rx(-c.pitch).tr(0,lerp(-.5,-.74,po),dst).rx(.12); T.tr(0,Math.sin(P.bob*2)*.008-(P.place||0)*.03,(P.place||0)*.05); T.push().ry(PI);drawBox(h,P.hold.p);T.pop(); const n=Math.min(6,P.hold.n);T.push();const w=PR[P.hold.p].d;for(let i=0;i<Math.min(3,n);i++){T.push().tr((i-1)*Math.min(.16,w[0]*1.1),.345-w[1]*.45,0).ry(PI);drawProduct(h,P.hold.p);T.pop();}T.pop(); }
}
