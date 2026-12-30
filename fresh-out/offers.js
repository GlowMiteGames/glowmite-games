/* Fresh Out - optional video ads. Does nothing unless the page it runs on provides window.GlowAds */
'use strict';
const adMute=on=>{try{if(Snd.ac)on?Snd.ac.suspend():Snd.ac.resume();}catch(e){}};
/* tablet offers: each once a shop day, and never more than three ads a day counting the receipt */
/* the ad company can take a while to start. Until an offer comes back, ask again every few seconds */
const adRetry=q=>!q.go&&(!q.at||Date.now()-q.at>4000)&&!!(q.at=Date.now());
const adCount=()=>Object.keys(S.d.adk||{}).length, adCan=k=>!!window.GlowAds&&S.day>=2&&!(S.d.adk||{})[k]&&adCount()<3, adGo={};
const cartSum=()=>{let c=0,n=0;for(const p in cart)if(cart[p]>0){c+=cart[p]*costOf(p)*PR[p].box;n+=cart[p];}return{c,n};};
/* a clear spot inside the shop, close to the door, for boxes that are carried in */
function insideSpot(){ const x1=roomX1()-.6,c=[]; for(let x=X0+.6;x<=x1;x+=.62)for(let z=3.9;z>=-3.6;z-=.6){if(x<DOOR[1]+.4&&z>2.4)continue;if(tills().some(f=>tillZones(f).some(r=>over([x-.3,x+.3,z-.25,z+.25],r))))continue;const q={x,z};collide(q,.34);if(Math.hypot(q.x-x,q.z-z)>.01||Math.hypot(P.x-x,P.z-z)<.7)continue;c.push([Math.hypot(x+2.2,z-2.6),x,z]);}
  c.sort((a,b)=>a[0]-b[0]); for(const [,x,z] of c){const st=S.boxes.filter(b=>Math.abs(b.x-x)<.5&&Math.abs(b.z-z)<.42);if(!st.length)return[x,0,z];const t=Math.max(...st.map(b=>b.y));if(t<.6&&st.every(b=>Math.abs(b.x-x)<.02&&Math.abs(b.z-z)<.02))return[x,t+.345,z];} return dropSpot(); }
const AD={
  rush:{name:'rush-delivery',ok:()=>{const q=cartSum();return q.n>0&&q.c<=S.cash;},done(){ const {c,n}=cartSum(); if(!n||c>S.cash)return false; S.cash-=c;S.d.orders+=c; for(const p in cart)for(let i=0;i<cart[p];i++){const [x,y,z]=insideSpot();S.boxes.push({p,n:PR[p].box,exp:S.day+PR[p].life,x,y,z,r:rnd(-.06,.06),warm:0});} cart={};dirty=true;if(S.tut===4)S.tut=5;UI.anim=false;UI.close();Snd.thud();UI.toast('Rush delivery! Your boxes are inside the shop','good'); }},
  boost:{name:'local-ad',ok:()=>S.phase==='prep',done(){ if(S.phase!=='prep')return false; S.d.boost=1;Snd.goal();UI.toast('Your ad is running. 25% more shoppers today','good');if(ovKind==='tab')UI.tablet(); }},
  dbl:{name:'double-challenge',ok:()=>!!S.dy&&S.dy.l.some(c=>c.n>=c.g&&!c.c),done(){ const c=(S.dy.l[adPick]&&!S.dy.l[adPick].c&&S.dy.l[adPick].n>=S.dy.l[adPick].g)?S.dy.l[adPick]:S.dy.l.find(q=>q.n>=q.g&&!q.c); if(!c)return false; c.c=1;pay(dayPay()*2,'Daily challenge, doubled');if(ovKind==='tab')UI.tablet(); }} };
let adPick=0;
/* the page tells us when an ad can be offered; until then no button is shown */
function adAsk(k){ if(adGo[k]||!adRetry(AD[k]))return; window.GlowAds.reward(AD[k].name,{mute:adMute,offer(go){adGo[k]=go;if(playing&&ovKind==='tab')UI.tablet();},done(){if(!playing||!adCan(k))return;if(AD[k].done()===false)return;S.d.adk={...S.d.adk,[k]:1};if(ovKind==='tab')UI.tablet();save();}}); }
function adTab(){ if(!window.GlowAds||ovKind!=='tab')return; const pan=$('ov').querySelector('.pan'),bd=pan&&pan.querySelector('.bd');if(!bd)return; for(const k in AD)if(adCan(k)&&AD[k].ok())adAsk(k);
  if(tab==='town'&&S.d.boost){const r=document.createElement('div');r.className='ur adx';r.innerHTML='<div><b>Local ad is running</b><small>25% more shoppers today.</small></div>';bd.prepend(r);} txBar(pan); }
/* the receipt: food that goes off tonight can be kept one more day. It sits next to the tips offer */
const svN=()=>(S.d.sv||[]).reduce((a,q)=>a+q.n,0), svNames=()=>{const m={};for(const q of S.d.sv)m[q.p]=(m[q.p]||0)+q.n;const l=Object.entries(m).sort((a,b)=>b[1]-a[1]);return l.slice(0,3).map(([p,n])=>n+' '+short(p)).join(', ')+(l.length>3?' and more':'');};
function keepFood(){ const d=S.d,x=S.day+.5; /* half days mark food that was already saved once: it goes off the next night for good */ for(const q of d.sv){ if(q.k){const s=S.sl[q.k]||(S.sl[q.k]={p:q.p,e:[]});if(!s.p)s.p=q.p;for(let i=0;i<q.n;i++)s.e.unshift(x);s.e.sort((a,b)=>a-b);} else if(q.b){const u=S.boxes.filter(o=>Math.abs(o.x-q.b.x)<.4&&Math.abs(o.z-q.b.z)<.3);S.boxes.push({...q.b,exp:x,y:u.length?Math.max(...u.map(o=>o.y))+.345:0});}else if(q.s)S.store.push({...q.s,exp:x});
    const n=q.n;d.wasteN=Math.max(0,d.wasteN-n);d.waste=Math.max(0,d.waste-n*PR[q.p].cost);if((d.spoil[q.p]-=n)<=0)delete d.spoil[q.p]; } d.svd=svN();d.sv=[];dirty=true; }
function adSave(){ const e=$('ads'),d=S.d,day=S.day;if(!e)return; if(d.svd){e.innerHTML=`<div class="tip svt"><b>Saved! ${d.svd} items stay fresh one more day</b>Sell them tomorrow before they go off.</div>`;return;}
  const A=window.GlowAds,n=svN(); if(!A||S.day<2||n<3)return; const live=()=>ovKind==='sum'&&S.day===day&&!S.d.svd&&svN()>0;
  A.reward('save-food',{ mute:adMute,
    offer(show){const e=$('ads');if(!e||!live())return;e.innerHTML=`<div class="tip svt"><b>${n} items go off tonight</b>${svNames()}<br>Keep them fresh one more day?<button class="btn y">Watch ad: save my food</button></div>`;{const t=[...document.querySelectorAll('.rec .tip')].find(q=>q.dataset.off);if(t)t.remove();}e.querySelector('button').onclick=v=>{v.stopPropagation();show();};},
    done(){if(!live())return;keepFood();Snd.goal();save();UI.summary();} }); }
/* an empty snack machine: one free fill a day for each machine */
const VAD={go:null,k:''}, vadOn=k=>!!VAD.go&&S.day>=2&&vendN(k)===0&&!(S.d.vr||{})[k];
function vadAsk(){ if(!window.GlowAds||!playing||!adRetry(VAD))return; window.GlowAds.reward('snack-refill',{mute:adMute,offer(go){VAD.go=go;if(ovKind==='vend')vendCard(VAD.k);},done(){const k=VAD.k;if(!playing||!vadOn(k))return;S.d.vr={...S.d.vr,[k]:1};vendSet(k,VMAX);save();UI.close();Snd.bell();UI.toast('Snack machine is full again','good');}}); }
function vendCard(k){ VAD.k=k; vadAsk(); const ad=vadOn(k),way=onWay('refill')>0,c=costOf('refill')+shipFee();
  UI.open('vend',`<div class="card"><img src="${TH.refill}" alt="" style="width:calc(var(--u)*92);border-radius:calc(var(--u)*14)"><h2>Snack machine is empty</h2><p>${way?'A refill is already on the way.':'Shoppers cannot buy snacks until it is filled.'}</p>${ad?'<button class="btn y" data-vad>Watch ad: fill it now, free</button>':(S.d.vr||{})[k]?'<p><small>Your free fill for this machine is back tomorrow.</small></p>':''}<button class="btn g" data-vor>${way?'Open the tablet':'Order a refill'}</button><button class="btn w" data-x>Not now</button></div>`);
  const a=$('ov').querySelector('[data-vad]');if(a)a.onclick=v=>{v.stopPropagation();if(vadOn(k))VAD.go();}; $('ov').querySelector('[data-vor]').onclick=v=>{v.stopPropagation();if(!way&&!cart.refill)cart.refill=1;UI.cat='vend';UI.anim=false;UI.tablet('order');}; }
/* one offer on the receipt: double the tips, or a free delivery when there were hardly any */
function adOffer(){ const A=window.GlowAds,d=S.d,day=S.day;if(!A||d.ad||S.day<2||adCount()>=3)return; const tips=d.tips>=300,live=()=>ovKind==='sum'&&S.day===day&&!S.d.ad;
  A.reward(tips?'double-tips':'free-delivery',{ mute:adMute,
    offer(show){const e=$('adr');if(!e||!live())return;e.innerHTML=`<button class="btn g" data-ad>${tips?'Watch ad: double tips, +'+$m(d.tips):'Watch ad: next delivery free'}</button>`;e.firstChild.onclick=ev=>{ev.stopPropagation();e.innerHTML='';show();};},
    done(){if(!live())return;d.ad=1;d.adk={...d.adk,receipt:1};if(tips){const t=d.tips;S.cash+=t;d.tips+=t;d.net+=t;}else S.fd=1;Snd.cash();save();UI.summary();UI.toast(tips?'Tips doubled!':'Your next delivery is free','good');} }); }
/* in the tablet's red bar: a little cash every four minutes, and one happy hour and one extra stocker a shop day. Both are the player's choice */
let adLast=0; const PGAP=240000, HHT=90, pauseCash=()=>1000+Math.min(S.lv,20)*500, happy=()=>S.d.hh>0, m$=v=>$m(v).replace('.00','');
/* the extra stocker stays 3 minutes. One more ad keeps him 2 minutes longer and cuts his break from 4 minutes to 3. S.hx: stayed longer, S.hc: break left */
const HELP=180, HMORE=120, HREST=240, HREST2=180, mmss=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0');};
const isRush=()=>S.phase==='open'&&((S.t>=660&&S.t<840)||(S.t>=960&&S.t<1140)||happy()), helpWork=()=>S.boxes.some(b=>!b.bad)||S.store.length>0||orders.length>0||!!truck;
const PX={
  /* once a shop day: whoever has the longest way left comes straight home */
  van:{name:'van-back',show:()=>S.day>=2&&!S.d.va&&!!vanOut(),ok:()=>!S.d.va&&!!vanOut(),done(){const k=vanOut();S.d.va=1;dvS().t[k].left=0;const c=dvV[k];if(c.st==='away'||c.st==='out'){c.st='away';}UI.close();Snd.bell();UI.toast(DVK[k].who+' found a shortcut and is nearly back','good');}},
  help:{name:'extra-stocker',show:()=>S.phase==='open'&&S.day>=2&&!(S.hp>0&&!S.hx),ok:()=>!(S.hc>0)&&!(S.hp>0)&&!staff.temp&&helpWork(),t:()=>'Extra stocker',d:()=>'Watch an ad: fast help for 3 minutes',off:()=>S.hp>0?'Working: '+mmss(S.hp)+' left':S.hc>0?'On a break: '+mmss(S.hc):staff.temp?'Heading home':'Order some stock first',done(){S.hx=0;S.hp=HELP;const k=staff.temp=mkStaff('temp');k.x=-3.3;k.z=5.7;go(k,3.3,-3.4);say(k,'Hi! I can start right now',4);UI.close();Snd.bell();UI.banner('Extra stocker!','Very fast help on your shelves for 3 minutes');}},
  more:{name:'extra-stocker-more',show:()=>S.hp>0&&!S.hx,ok:()=>S.hp>0&&!S.hx&&!!staff.temp,t:()=>'Keep your stocker',d:()=>'Watch an ad: 2 more minutes, and a shorter break',off:()=>'',done(){S.hx=1;S.hp+=HMORE;say(staff.temp,'Sure, I can stay longer!',3.5);UI.close();Snd.bell();UI.toast('Your extra stocker stays 2 more minutes','good');}},
  cash:{name:'pause-cash',ok:()=>Date.now()-(S.adAt||0)>=PGAP||S.adAt>Date.now(),t:()=>'+'+m$(pauseCash()),d:()=>'Watch a short ad',off:()=>'Next one in '+Math.max(1,Math.ceil((PGAP-(Date.now()-S.adAt))/60000))+' min',done(){const v=pauseCash();S.adAt=Date.now();S.cash+=v;S.d.other+=v;Snd.cash();UI.toast(m$(v)+' added to your till','good');}},
  happy:{name:'happy-hour',show:()=>S.phase==='open'&&S.day>=2,ok:()=>S.d.hh===undefined&&S.t<1080,t:()=>'Happy hour',d:()=>'Watch an ad: shoppers spend 40% more',off:()=>happy()?'On right now':S.d.hh!==undefined?'Back tomorrow':'Too late today',done(){S.d.hh=HHT;UI.close();Snd.bell();UI.banner('Happy hour!','A busy crowd that spends 40% more, and a faster cashier');}} };
function pxAsk(){ if(!window.GlowAds||!playing)return; for(const k in PX){const q=PX[k];if(adRetry(q)){window.GlowAds.reward(q.name,{mute:adMute,offer(go){q.go=go;if(ovKind==='tab')UI.tablet();},done(){if(!playing||!q.ok())return;adLast=Date.now();q.done();save();if(ovKind==='tab')UI.tablet();}});}} }
/* every offer of the tablet sits in its red bar, one at a time, the most useful for this page first; the arrow shows the next one.
   A small AD notice on the Tablet button says when there is a new one; opening the tablet clears it */
const txSeen=new Set(), txNews=['more','help','happy']; let txMan=null,txOn=false;
const pxOn=k=>{const q=PX[k];return !!window.GlowAds&&!!q.go&&(!q.show||q.show())&&q.ok();}, agOn=k=>!!adGo[k]&&adCan(k)&&AD[k].ok();
const vanOut=()=>dvFleet().filter(k=>dvS().t[k]&&dvS().t[k].left>12&&dvV[k].st!=='back').sort((a,b)=>dvS().t[b].left-dvS().t[a].left)[0]||'', TXT={van:()=>[`Bring ${DVK[vanOut()].who} back now`,'Skip the drive, once a day'],more:()=>['Keep your stocker: '+mmss(S.hp)+' left','2 more minutes and a shorter break'],help:()=>['Extra stocker','Fast help for 3 minutes'],happy:()=>['Happy hour','Shoppers spend 40% more'],cash:()=>['+'+m$(pauseCash())+' for your till','One short ad'],
  rush:()=>['Rush delivery','Straight inside, no fee'],boost:()=>['Local ad','25% more shoppers today'],dbl:()=>['Double a daily prize',`Get ${m$(dayPay()*2)}, not ${m$(dayPay())}`]};
const txList=()=>[tab==='dlv'&&'van','more',tab==='order'&&'rush',tab==='goals'&&'dbl','help','happy',tab!=='dlv'&&'van','boost','cash'].filter(k=>k&&(PX[k]?pxOn(k):agOn(k)));
function txBar(pan){ if(!playing)return; pxAsk(); const l=txList(),h=pan.querySelector('header');txNews.forEach(k=>{if(l.includes(k))txSeen.add(k);});if(!l.length||!h)return;
  const k=txMan&&txMan.tab===tab&&l.includes(txMan.k)?txMan.k:l[0],[t,d]=TXT[k](),e=document.createElement('div'),b=document.createElement('button'); e.className='txa adx';e.dataset.k=k;b.type='button';b.className='txw';
  b.innerHTML=`<span><b>${t}</b><small>${d}</small></span><i>Watch ad</i>`;b.onclick=v=>{v.stopPropagation();if(PX[k]){if(pxOn(k))PX[k].go();}else if(agOn(k)){if(k==='dbl')adPick=S.dy.l.findIndex(c=>c.n>=c.g&&!c.c);adGo[k]();}};e.append(b);
  if(l.length>1){const n=document.createElement('button'),i=l.indexOf(k);n.type='button';n.className='txn';n.setAttribute('aria-label','Next offer');n.innerHTML='<svg viewBox="0 0 12 18"><path d="M3 2l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><small>'+(i+1)+'/'+l.length+'</small>';n.onclick=v=>{v.stopPropagation();Snd.tick();txMan={k:l[(i+1)%l.length],tab};UI.tablet();};e.append(n);}
  h.insertBefore(e,h.querySelector('.num')); }
function txNote(){ txMan=null; if(S.phase==='open'&&S.day>=2)pxAsk(); txNews.forEach(k=>{if(!pxOn(k))txSeen.delete(k);});const on=txNews.some(k=>pxOn(k)&&!txSeen.has(k));if(on!==txOn){txOn=on;$('bTab').classList.toggle('adn',on);} }
function happyStep(dt){ if(!(S.d.hh>0))return; S.d.hh-=dt; if(S.d.hh<=0){S.d.hh=0;UI.toast('Happy hour is over. It brought in '+m$(S.d.hb||0)+' extra','good');} }
/* the extra stocker: his time only runs while the shop is moving, and any left over is kept for the next day.
   In a rush a button offers him for 45 seconds; it opens the tablet, so the shop waits while the ad plays */
let txT=0,hlT=0,hlR=false,hlS='';
function helpStep(dt){ if(S.hp>0){S.hp-=dt;if(S.hp<=0){S.hp=0;S.hc=S.hx?HREST2:HREST;S.hx=0;if(staff.temp){staff.temp.bye=1;say(staff.temp,'Break time! See you soon',3.5);}UI.toast('Your extra stocker is taking a '+S.hc/60+' minute break','good');}}else if(S.hc>0)S.hc=Math.max(0,S.hc-dt); if((txT-=dt)<0){txT=.5;txNote();}
  const r=isRush();if(r&&!hlR){hlT=45;pxAsk();}hlR=r;if(hlT>0)hlT-=dt; const q=PX.help,on=S.hp>0,of=!on&&r&&hlT>0&&!!window.GlowAds&&!!q.go&&q.show()&&q.ok(),e=$('hlp'),mo=on&&S.hp<=60&&!!window.GlowAds&&!!PX.more.go&&PX.more.ok(),t=P.reg||MV.on||!(on||of)?'':on?'Stocker '+mmss(S.hp)+(mo?'+':''):'ask'; if(on&&S.hp<=62)pxAsk(); if(t===hlS)return; hlS=t;e.hidden=!t;e.disabled=on&&!mo;if(mo&&e.className!=='mo')Snd.ding();e.className=mo?'mo':on?'on':'';if(mo)e.style.setProperty('--w',clamp(S.hp/60,0,1)*100+'%');if(t)e.innerHTML=mo?`<b>Stocker: ${mmss(S.hp)} left</b><small>${body.classList.contains('touch')?'':'Press H: '}Watch an ad: he stays 2 more minutes</small><i></i>`:on?`<b>${t}</b>`:`<b>Extra stocker</b><small>${body.classList.contains('touch')?'':'Press H: '}Watch an ad</small>`; }
function helpAsk(){ const q=S.hp>0?PX.more:PX.help;if(!playing||ovKind||!q.go||!q.show()||!q.ok())return; UI.anim=false;UI.tablet('order'); q.go(); }
$('hlp').addEventListener('click',e=>{e.stopPropagation();helpAsk();});
/* a level up: double the bonus once */
function adLevel(l,r){ const e=$('adl');if(!e||!window.GlowAds||l<3)return; let got=0; const live=()=>ovKind==='lvl'&&$('adl')===e&&!got;
  window.GlowAds.reward('double-level',{mute:adMute,offer(go){if(!live())return;e.innerHTML=`<button class="btn y">Watch an ad to double it: +${m$(r)}</button>`;e.firstChild.onclick=ev=>{ev.stopPropagation();go();};},done(){if(!live())return;got=1;adLast=Date.now();S.cash+=r;S.d.other+=r;Snd.cash();save();e.innerHTML=`<p><b>Doubled! ${m$(r)} more in your till.</b></p>`;}}); }
/* at most one short ad between days: never in the first two days, every other day, and not after a reward ad */
function adNext(go){ const A=window.GlowAds;if(!A||S.day<3||S.day%2===0||S.d.ad||Date.now()-adLast<150000)return false; A.pause('next-day',{mute:adMute,done:go});return true; }
{ const sum=UI.summary;UI.summary=function(){sum.call(this);adSave();adOffer();}; }
/* offers can appear above the list. The list stays where the player left it */
{ const tb=UI.tablet;let deep=0;const mark=()=>{const bd=ovKind==='tab'&&$('ov').querySelector('.bd'),e=bd&&[...bd.children].find(c=>!c.classList.contains('adx'));return e?[tab+UI.cat,e.offsetTop,bd]:null;};
  UI.tablet=function(t){const a=mark(),y=a&&a[2].scrollTop;deep++;try{tb.call(this,t);if(deep>1)return;$('ov').querySelectorAll('.adx').forEach(e=>e.remove());adTab();$('ov').querySelectorAll('.adx').forEach((e,i,l)=>{if([...l].slice(0,i).some(q=>q.textContent===e.textContent))e.remove();});}finally{deep--;} const b=mark();if(a&&b&&a[0]===b[0]&&y>0)b[2].scrollTop=y+b[1]-a[1];}; }
