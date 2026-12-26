/* Fresh Out - phone orders: a neighbour calls, you pack the bag from your own shelves, they come and collect it */
'use strict';
/* the phone and the pick-up spot share the window end of the checkout counter */
const PH0=[3.33,.94,3.52], BG0=[2.71,.94,3.5], phAt=()=>{const [x,z]=tw(tillF(0),PH0[0],PH0[2]);return[x,PH0[1],z];}, bagAt=()=>{const [x,z]=tw(tillF(0),BG0[0],BG0[2]);return[x,BG0[1],z];}, RINGT=26, PWAIT=22;
const phCur=()=>S.ph&&S.ph.cur, phBag=c=>c.bag.length, phNeed=c=>c.l.reduce((a,i)=>a+i.q,0), phGot=(c,p)=>c.bag.filter(i=>i.p===p).length;
const phLeft=(c,p)=>{const i=c.l.find(q=>q.p===p);return i?i.q-phGot(c,p):0;}, phWho=c=>REG.find(r=>r.id===c.who), hhmm=t=>{const h=t/60|0,m=t%60|0;return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm');};
const PASK=['Could you pack me a few things? I am stuck at home.','I am running late. Could you have a bag ready for me?','My hands are full today. Can you put this aside for me?','Company is coming and my cupboard is bare. Help!','I will swing by soon. Could you save me these?'];
const PTHX=['You are a lifesaver!','All packed already? Wonderful.','That saved me an hour. Thank you!','Best shop on the street.'];
let ringT=0;

/* one or two calls most days, three on slow ones, none on the first day */
function phPlan(){ const slow=['calm','rain','snow','heat','breakdown'].includes(S.ev),n=S.day<2||S.lv<2?0:S.ev==='rush'?1:slow?rint(2,3):rint(1,2),w=510/Math.max(1,n),at=[];for(let i=0;i<n;i++)at.push(Math.round(545+w*i+rnd(10,w*.7)));S.ph={day:S.day,at:at.filter(t=>t>S.t-5),cur:null}; }
function phList(){ const o=unlocked().filter(p=>onShelf(p)>=3).sort(()=>Math.random()-.5),k=Math.min(o.length,S.lv<4?2:S.lv<7?rint(2,3):rint(3,4)); return k<2?null:o.slice(0,k).map(p=>({p,q:PR[p].k==='produce'?rint(2,3):rint(1,2)})); }
/* they pay the shelf price, though never far above the usual one, and tip for a full bag */
const phPrice=p=>Math.min(S.price[p],Math.round(PR[p].mkt*1.3)), phTip=v=>Math.max(300,Math.round(v*.25/25)*25);
function phRing(){ const l=phList();if(!l)return false;const busy=S.regs.map(r=>r.id),who=pickR(REG.filter(r=>!busy.includes(r.id)));S.ph.cur={who:who.id,l,bag:[],st:'ring',t:RINGT,say:pickR(PASK)};ringT=0;UI.toast('The phone is ringing by the till');return true; }
function phAccept(){ const c=phCur();if(!c||c.st!=='ring')return;c.st='pack';c.at='hand';c.from=S.t;c.due=Math.min(1185,Math.ceil((S.t+120+phNeed(c)*8)/5)*5);Snd.ding();track('calls',1);save(); }
function phDecline(){ if(phCur())S.ph.cur=null;save(); }
function phBack(c){ for(const i of c.bag){const q=slotsOf(i.p).find(q=>q.sl.e.length<cap(q.f,q.j,i.p));if(q)q.sl.e.push(i.e);else{S.d.waste+=PR[i.p].cost;S.d.wasteN++;}}c.bag=[];dirty=true; }
function phStep(dt){ if(S.phase!=='open'&&S.phase!=='closing')return; if(!S.ph||S.ph.day!==S.day)phPlan(); const c=phCur();
  if(!c){ if(S.phase==='open'&&S.ph.at.length&&S.t>=S.ph.at[0]&&S.tut>=5){ if(S.t>1070){S.ph.at=[];return;} if(P.reg||MV.on||TL.some(t=>t.q.length>6)||S.broken||people.some(q=>q.st==='run'))return; S.ph.at.shift();phRing(); } return; }
  if(c.st==='ring'){ c.t-=dt;ringT-=dt;if(ringT<=0){ringT=2.6;{const h=phAt();Snd.ring(Math.hypot(P.x-h[0],P.z-h[2]));}} if(c.t<=0||S.phase!=='open'){S.ph.cur=null;UI.toast('Missed the call. They will try another day');} return; }
  /* they set off a little early so they are at the counter on time */
  if(!people.some(q=>q.pick)&&(S.t>=c.due-22||S.phase==='closing')){ const r=phWho(c);c.wait=PWAIT;mkPerson({pick:1,basket:false,v:1.5,look:{...r.look}}); } }
function upPickup(q,dt){ const c=phCur(); if(!c){leave(q);return;} if(!walk(q,dt))return; q.yaw=angTo(q.yaw,PI/2+tA(tillF(0)),dt*7); if(!q.hi){q.hi=1;if(c.at==='counter'&&phBag(c)===phNeed(c))say(q,pickR(PTHX),2.6);else{say(q,'Hello! Is my order ready?',4);Snd.bell();}}
  if(c.at==='counter'&&phBag(c)===phNeed(c)){q.reach=1;c.g=(c.g||0)+dt;if(c.g>1)phPay(q,c);return;} c.wait-=dt;if(c.wait<7&&!q.hur){q.hur=1;say(q,'I have to go soon...',3,true);} if(c.wait<=0)phPay(q,c); }
function phPay(q,c){ const n=c.at==='counter'?phBag(c):0,all=n===phNeed(c); if(!n){phBack(c);S.ph.cur=null;q.stars=2;finish(q);say(q,'Never mind, I will go without.',3,true);Snd.bad();UI.toast('The phone order was not ready in time','warn');leave(q);save();return;}
  const v=c.bag.reduce((a,i)=>a+phPrice(i.p),0),tip=all?phTip(v):0; q.stars=all?5:3.2;finish(q); S.cash+=v+tip;S.d.rev+=v;S.d.tips+=tip;S.d.served++;S.st.served++;S.d.sold+=n;S.st.sold+=n;S.tr.earnc=(S.tr.earnc||0)+v;track('sold',n);track('served',1);track('earn',Math.round(v/100));
  if(all){track('phone',1);track('five',1);addXP(n+4);}else{addXP(n);say(q,'Something is missing, but thank you.',3);} Snd.cash();UI.pop('+'+$m(v)+(tip?'  tip '+$m(tip):'')); q.look.bagged=true;q.bag=true;S.ph.cur=null;leave(q);save(); }

/* ---------- looking and using ---------- */
function phTargets(t){ const r=tr4(tillF(0),[COUNTER[0],COUNTER[1],3.28,COUNTER[3]+.04]);t([r[0],.6,r[2],r[1],1.5,r[3]],3.2,{k:'phone'}); }
const phPack=t=>{const c=phCur();if(!c||c.st!=='pack'||c.at!=='hand'||P.hold||t.k!=='slot')return null;const s=S.sl[slotKey(t.f,t.j)];return s&&s.p&&s.e.length&&phLeft(c,s.p)>0?s:null;};
function phDescribe(t){ const c=phCur(),s=phPack(t); if(s)return[PR[s.p].n,'Pack '+phLeft(c,s.p)+' for '+phWho(c).n,'Pack']; if(t.k!=='phone')return null;
  if(!c)return['Phone orders',S.lv<2?'Calls start at level 2':'No one is calling right now','']; if(c.st==='ring')return['The phone is ringing','Pick it up','Answer'];
  const g=phBag(c)+' of '+phNeed(c)+' packed'; return c.at==='hand'?phBag(c)?['Pick-up spot',g,'Put bag down']:['Pick-up spot','Fill the bag from your shelves first','']:[phWho(c).n+'\'s bag',g,phBag(c)<phNeed(c)?'Take bag':'']; }
function phUse(t,first,dt){ const c=phCur(),s=phPack(t); if(s){ actT-=dt;if(first)actT=0;if(actT>0)return true;actT=.24;c.bag.push({p:s.p,e:s.e.shift()});dirty=true;P.bagK=1;Snd.place(phBag(c));if(phBag(c)===phNeed(c)){Snd.ding();UI.toast('All packed! Leave the bag on the counter','good');} else if(!s.e.length)UI.toast('Fresh out of '+PR[s.p].n,'warn');return true; }
  if(t.k!=='phone')return false; if(!first||!c)return true; if(c.st==='ring'){phCard();return true;} if(c.at==='hand'){if(!phBag(c))return true;c.at='counter';Snd.thud();}else if(phBag(c)<phNeed(c)){c.at='hand';Snd.lift();} save(); return true; }

/* ---------- drawing ---------- */
function bagShape(b){ b.add('box',0,.17,0,.24,.34,.17,0xcfa670,{b:.006,t:Atlas.r.bag,f:0});b.add('box',0,.365,0,.235,.055,.05,0xc0955e,{b:.004});b.add('box',0,.37,.027,.07,.045,.004,0x2f8f58,{b:0}); }
function drawPhone(b){ const c=phCur(),ring=c&&c.st==='ring'&&ringT>1.3,j=ring?Math.sin(clock*48)*.035:0; const r=0xb83227,k=0x7f1f18; /* a red desk phone */
  const PHX=phAt(),BAGX=bagAt(),ta=tA(tillF(0));T.at(PHX[0],PHX[1],PHX[2],-PI/2-.3+ta);b.add('box',0,.035,0,.19,.07,.2,r,{b:.022,g:.75});T.push().tr(0,.078,.02).rx(.42);b.add('box',0,0,0,.13,.02,.11,0xf3ead6,{b:.006,g:.4});for(let i=0;i<9;i++)b.add('box',(i%3-1)*.034,.012,(i/3|0)*.03-.03,.022,.008,.018,0x3a332b,{b:.003});T.pop();
  T.push().tr(0,.115+(ring?.012:0),-.06).rz(j);b.add('cap',0,0,0,.045,.045,.045,r);b.add('box',0,.008,0,.2,.03,.04,r,{b:.014,g:.75});for(const s of[-1,1])b.add('sph',s*.1,-.008,0,.062,.05,.062,k,{g:.7});T.pop();
  T.at(BAGX[0],BAGX[1]-.0,BAGX[2],ta);b.add('box',0,.003,0,.27,.008,.32,0x2f8f58,{b:.002,g:.2});b.add('box',0,.008,0,.23,.004,.28,0xf3ead6,{b:0});
  if(c&&c.st==='pack'&&c.at==='counter'){T.at(BAGX[0],BAGX[1]+.01,BAGX[2],PI/2+ta);bagShape(b);}
  const need=c&&playing&&(c.st==='ring'||(c.at==='hand'&&phBag(c)===phNeed(c))); if(need){const q=c.st==='ring'?PHX:BAGX;T.at(q[0],1.62+Math.sin(clock*4)*.04,q[2],clock*2).rx(PI);b.add('neck',0,0,0,.13,.17,.13,0xffb81f,{e:.3});}
  T.at(0,0,0,0); }
/* the bag hangs at your left side while you shop for them */
function drawBagHeld(h,dt){ const q=phCur();P.bagK=Math.max(0,(P.bagK||0)-dt*5); if(!q||q.st!=='pack'||q.at!=='hand'||P.reg||P.hold)return; const c=R.cam,po=1-clamp((VW/VH-.6)/.7,0,1); T.at(c.x,c.y,c.z,c.yaw).rx(-c.pitch).tr(lerp(.5,.27,po),lerp(-.62,-.72,po)+Math.sin(P.bob*2)*.008+P.bagK*.03,lerp(1.02,1.12,po)).ry(PI+.35);bagShape(h);T.at(0,0,0,0); }

/* ---------- the card and the list on screen ---------- */
function phCard(){ const c=phCur();if(!c)return;const r=phWho(c),v=c.l.reduce((a,i)=>a+i.q*phPrice(i.p),0),due=Math.ceil((S.t+120+phNeed(c)*8)/5)*5;
  UI.open('call',`<div class="card"><img class="lgi" src="${TH[r.id]}" alt=""><h2>${r.n} on the phone</h2><p class="quo" style="color:var(--ink)">“${c.say}”</p><div class="th phl">${c.l.map(i=>`<span><img src="${TH[i.p]}" alt=""><b>${i.q} ×</b> ${short(i.p)}</span>`).join('')}</div><div class="kv"><span>Picking up at</span><b>${hhmm(Math.min(1185,due))}</b></div><div class="kv"><span>Pays</span><b>${$m(v)}</b></div><div class="kv"><span>Tip for a full bag</span><b>${$m(phTip(v))}</b></div><button class="btn g" data-ok data-pyes>I'll pack it</button><button class="btn w" data-pno>Not today</button></div>`); }
function phHud(){ const c=phCur(),e=$('plist'),on=c&&!P.reg&&!MV.on&&S.phase!=='night'&&S.phase!=='prep'; body.classList.toggle('calls',!!on); if(!on){if(!e.hidden){e.hidden=true;e.k='';}return;}
  const here=people.some(q=>q.pick&&q.hi),k=c.st==='ring'?'r':c.l.map(i=>phGot(c,i.p)).join()+c.at+here; if(k!==e.k){e.k=k;e.hidden=false;e.className=c.st==='ring'||here?'hot':'';
    e.innerHTML=c.st==='ring'?'<b>Phone ringing</b><small>Answer it at the end of the till counter</small>':`<b>${phWho(c).n}</b><small>${here?'Waiting at the counter':phBag(c)===phNeed(c)?c.at==='counter'?'Ready for '+hhmm(c.due):'Leave the bag on the counter':'Pick-up at '+hhmm(c.due)}</small><div>${c.l.map(i=>{const g=phGot(c,i.p);return `<span class="${g>=i.q?'ok':''}"><img src="${TH[i.p]}" alt="${short(i.p)}">${g>=i.q?'✓':g+'/'+i.q}</span>`;}).join('')}</div><i><u></u></i>`; }
  const o=$('obj'),top=(o.hidden?0:o.offsetTop+o.offsetHeight)||$('top').offsetTop+$('top').offsetHeight+4*U;if(e.y!==top){e.y=top;e.style.top=top+8*U+'px';}
  const u=e.querySelector('u');if(u)u.style.width=clamp(here?c.wait/PWAIT*100:(c.due-S.t)/(c.due-c.from)*100,0,100).toFixed(0)+'%'; }
