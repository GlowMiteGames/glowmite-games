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
/* at most one short ad between days: never in the first two days, every other day, and not after a reward ad */
function adNext(go){ const A=window.GlowAds;if(!A||S.day<3||S.day%2===0||S.d.ad)return false; A.pause('next-day',{mute:adMute,done:go});return true; }
{ const sum=UI.summary;UI.summary=function(){sum.call(this);adOffer();}; }
/* offers can appear above the list. The list stays where the player left it */
{ const tb=UI.tablet;let deep=0;const mark=()=>{const bd=ovKind==='tab'&&$('ov').querySelector('.bd'),e=bd&&[...bd.children].find(c=>!c.classList.contains('adx'));return e?[tab+UI.cat,e.offsetTop,bd]:null;};
  UI.tablet=function(t){const a=mark(),y=a&&a[2].scrollTop;deep++;try{tb.call(this,t);if(deep>1)return;$('ov').querySelectorAll('.adx').forEach(e=>e.remove());adTab();$('ov').querySelectorAll('.adx').forEach((e,i,l)=>{if([...l].slice(0,i).some(q=>q.textContent===e.textContent))e.remove();});}finally{deep--;} const b=mark();if(a&&b&&a[0]===b[0]&&y>0)b[2].scrollTop=y+b[1]-a[1];}; }
