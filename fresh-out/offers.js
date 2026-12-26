/* Fresh Out - optional video ads. Does nothing unless the page it runs on provides window.GlowAds */
'use strict';
const adMute=on=>{try{if(Snd.ac)on?Snd.ac.suspend():Snd.ac.resume();}catch(e){}};
/* tablet offers: each once a shop day, and never more than three ads a day counting the receipt */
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
const adBtn=(k,t,i)=>{const b=document.createElement('button');b.className='btn y';b.dataset.adg=k;b.textContent=t;b.onclick=e=>{e.stopPropagation();if(!adCan(k)||!AD[k].ok()||!adGo[k])return;adPick=i||0;adGo[k]();};return b;};
/* the page tells us when an ad can be offered; until then no button is shown */
function adAsk(k){ if(adGo[k]||AD[k].asked)return; AD[k].asked=1; window.GlowAds.reward(AD[k].name,{mute:adMute,offer(go){adGo[k]=go;if(playing&&ovKind==='tab')UI.tablet();},done(){if(!playing||!adCan(k))return;if(AD[k].done()===false)return;S.d.adk={...S.d.adk,[k]:1};if(ovKind==='tab')UI.tablet();save();}}); }
function adTab(){ if(!window.GlowAds||ovKind!=='tab')return; const pan=$('ov').querySelector('.pan'),bd=pan&&pan.querySelector('.bd');if(!bd)return; for(const k in AD)if(adCan(k)&&AD[k].ok())adAsk(k);
  const on=k=>adGo[k]&&adCan(k)&&AD[k].ok(), row=(b,t,x)=>{const r=document.createElement('div');r.className='ur adx';r.innerHTML=`<div><b>${t}</b><small>${x}</small></div>`;r.append(b);return r;};
  if(tab==='order'&&on('rush')&&innerHeight<480&&innerWidth>innerHeight){const b=adBtn('rush','Rush it: watch an ad');b.title='Carried inside right now, with no delivery fee';b.classList.add('adx');pan.querySelector('footer').insertBefore(b,pan.querySelector('[data-buy]'));}
  else if(tab==='order'&&on('rush')){const r=document.createElement('div');r.className='adb adx';r.innerHTML='<div><b>Rush delivery</b>Carried inside right now, with no delivery fee</div>';r.append(adBtn('rush','Watch an ad'));pan.append(r);}
  if((tab==='order'||tab==='town')&&on('boost'))bd.prepend(row(adBtn('boost','Watch an ad'),'Local ad','25% more shoppers today. Only before you open.'));
  else if(tab==='town'&&S.d.boost)bd.prepend(row('','Local ad is running','25% more shoppers today.'));
  if(tab==='goals'&&on('dbl'))S.dy.l.forEach((c,i)=>{if(c.n<c.g||c.c)return;const b=bd.querySelector(`[data-claim="d:${i}"]`);if(!b)return;const r=row(adBtn('dbl','Watch an ad',i),'Double this prize',`Get ${$m(dayPay()*2)} instead of ${$m(dayPay())}`);r.classList.add('adx');b.closest('.ur').after(r);}); }
/* one offer on the receipt: double the tips, or a free delivery when there were hardly any */
function adOffer(){ const A=window.GlowAds,d=S.d,day=S.day;if(!A||d.ad||S.day<2||adCount()>=3)return; const tips=d.tips>=300,live=()=>ovKind==='sum'&&S.day===day&&!S.d.ad;
  A.reward(tips?'double-tips':'free-delivery',{ mute:adMute,
    offer(show){const e=$('adr');if(!e||!live())return;e.innerHTML=`<button class="btn g" data-ad>${tips?'Watch an ad to double your tips: +'+$m(d.tips):'Watch an ad for free delivery on your next order'}</button>`;e.firstChild.onclick=ev=>{ev.stopPropagation();e.innerHTML='';show();};},
    done(){if(!live())return;d.ad=1;d.adk={...d.adk,receipt:1};if(tips){const t=d.tips;S.cash+=t;d.tips+=t;d.net+=t;}else S.fd=1;Snd.cash();save();UI.summary();UI.toast(tips?'Tips doubled!':'Your next delivery is free','good');} }); }
/* the pause menu: a little cash every four minutes, and one happy hour and one extra stocker a shop day. Both are the player's choice */
let adLast=0; const PGAP=240000, HHT=90, pauseCash=()=>1000+Math.min(S.lv,20)*500, happy=()=>S.d.hh>0, m$=v=>$m(v).replace('.00','');
const HELP=180, mmss=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0');};
const isRush=()=>S.phase==='open'&&((S.t>=660&&S.t<840)||(S.t>=960&&S.t<1140)||happy()), helpWork=()=>S.boxes.some(b=>!b.bad)||S.store.length>0||orders.length>0||!!truck;
const PX={
  help:{name:'extra-stocker',show:()=>S.phase==='open'&&S.day>=2,ok:()=>S.d.hw===undefined&&!(S.hp>0)&&!staff.temp&&helpWork(),t:()=>'Extra stocker',d:()=>'Watch an ad: fast help for 3 minutes',off:()=>S.hp>0?'Working: '+mmss(S.hp)+' left':S.d.hw!==undefined?'Back tomorrow':staff.temp?'Heading home':'Order some stock first',done(){S.d.hw=1;S.hp=HELP;const k=staff.temp=mkStaff('temp');k.x=-3.3;k.z=5.7;go(k,3.3,-3.4);say(k,'Hi! I can start right now',4);UI.close();Snd.bell();UI.banner('Extra stocker!','Very fast help on your shelves for 3 minutes');}},
  cash:{name:'pause-cash',ok:()=>Date.now()-(S.adAt||0)>=PGAP||S.adAt>Date.now(),t:()=>'+'+m$(pauseCash()),d:()=>'Watch a short ad',off:()=>'Next one in '+Math.max(1,Math.ceil((PGAP-(Date.now()-S.adAt))/60000))+' min',done(){const v=pauseCash();S.adAt=Date.now();S.cash+=v;S.d.other+=v;Snd.cash();UI.toast(m$(v)+' added to your till','good');}},
  happy:{name:'happy-hour',show:()=>S.phase==='open'&&S.day>=2,ok:()=>S.d.hh===undefined&&S.t<1080,t:()=>'Happy hour',d:()=>'Watch an ad: shoppers spend 40% more',off:()=>happy()?'On right now':S.d.hh!==undefined?'Back tomorrow':'Too late today',done(){S.d.hh=HHT;UI.close();Snd.bell();UI.banner('Happy hour!','A busy crowd that spends 40% more, and a faster cashier');}} };
function pxAsk(){ if(!window.GlowAds||!playing)return; for(const k in PX){const q=PX[k];if(!q.asked){q.asked=1;window.GlowAds.reward(q.name,{mute:adMute,offer(go){q.go=go;if(ovKind==='menu')adPause();},done(){if(!playing||!q.ok())return;adLast=Date.now();q.done();save();if(ovKind==='menu')UI.menu();}});}} }
function adPause(){ const e=$('adp');if(!e||!window.GlowAds||!playing)return; pxAsk();
  e.replaceChildren(...Object.values(PX).filter(q=>q.go&&(!q.show||q.show())).map(q=>{const b=document.createElement('button'),on=q.ok();b.className='mi adi';b.disabled=!on;b.innerHTML=`<b>${q.t()}</b><small>${on?q.d():q.off()}</small>`;b.onclick=ev=>{ev.stopPropagation();if(q.ok())q.go();};return b;})); }
function happyStep(dt){ if(!(S.d.hh>0))return; S.d.hh-=dt; if(S.d.hh<=0){S.d.hh=0;UI.toast('Happy hour is over. It brought in '+m$(S.d.hb||0)+' extra','good');} }
/* the extra stocker: his time only runs while the shop is moving, and any left over is kept for the next day.
   In a rush a button offers him for 45 seconds; it opens the pause menu, so the shop waits while the ad plays */
let hlT=0,hlR=false,hlS='';
function helpStep(dt){ if(S.hp>0){S.hp-=dt;if(S.hp<=0){S.hp=0;if(staff.temp){staff.temp.bye=1;say(staff.temp,'That was fun! See you tomorrow',3.5);}UI.toast('Your extra stocker is heading home','good');}}
  const r=isRush();if(r&&!hlR){hlT=45;pxAsk();}hlR=r;if(hlT>0)hlT-=dt; const q=PX.help,on=S.hp>0,of=!on&&r&&hlT>0&&!!window.GlowAds&&!!q.go&&q.show()&&q.ok(),e=$('hlp'),t=P.reg||MV.on||!(on||of)?'':on?'Stocker '+mmss(S.hp):'ask'; if(t===hlS)return; hlS=t;e.hidden=!t;e.disabled=on;e.className=on?'on':'';if(t)e.innerHTML=on?`<b>${t}</b>`:`<b>Extra stocker</b><small>${body.classList.contains('touch')?'':'Press H: '}Watch an ad</small>`; }
function helpAsk(){ const q=PX.help;if(!playing||ovKind||!q.go||!q.show()||!q.ok())return; UI.menu(); q.go(); }
$('hlp').addEventListener('click',e=>{e.stopPropagation();helpAsk();});
/* a level up: double the bonus once */
function adLevel(l,r){ const e=$('adl');if(!e||!window.GlowAds||l<3)return; let got=0; const live=()=>ovKind==='lvl'&&$('adl')===e&&!got;
  window.GlowAds.reward('double-level',{mute:adMute,offer(go){if(!live())return;e.innerHTML=`<button class="btn y">Watch an ad to double it: +${m$(r)}</button>`;e.firstChild.onclick=ev=>{ev.stopPropagation();go();};},done(){if(!live())return;got=1;adLast=Date.now();S.cash+=r;S.d.other+=r;Snd.cash();save();e.innerHTML=`<p><b>Doubled! ${m$(r)} more in your till.</b></p>`;}}); }
/* at most one short ad between days: never in the first two days, every other day, and not after a reward ad */
function adNext(go){ const A=window.GlowAds;if(!A||S.day<3||S.day%2===0||S.d.ad||Date.now()-adLast<150000)return false; A.pause('next-day',{mute:adMute,done:go});return true; }
{ const sum=UI.summary;UI.summary=function(){sum.call(this);adOffer();}; }
/* offers can appear above the list. The list stays where the player left it */
{ const tb=UI.tablet;let deep=0;const mark=()=>{const bd=ovKind==='tab'&&$('ov').querySelector('.bd'),e=bd&&[...bd.children].find(c=>!c.classList.contains('adx'));return e?[tab+UI.cat,e.offsetTop,bd]:null;};
  UI.tablet=function(t){const a=mark(),y=a&&a[2].scrollTop;deep++;try{tb.call(this,t);if(deep>1)return;$('ov').querySelectorAll('.adx').forEach(e=>e.remove());adTab();$('ov').querySelectorAll('.adx').forEach((e,i,l)=>{if([...l].slice(0,i).some(q=>q.textContent===e.textContent))e.remove();});}finally{deep--;} const b=mark();if(a&&b&&a[0]===b[0]&&y>0)b[2].scrollTop=y+b[1]-a[1];}; }
