/* Fresh Out - optional video ads. Does nothing unless the page it runs on provides window.GlowAds */
'use strict';
const adMute=on=>{try{if(Snd.ac)on?Snd.ac.suspend():Snd.ac.resume();}catch(e){}};
/* one offer on the receipt: double the tips, or a free delivery when there were hardly any */
function adOffer(){ const A=window.GlowAds,d=S.d,day=S.day;if(!A||d.ad||S.day<2)return; const tips=d.tips>=300,live=()=>ovKind==='sum'&&S.day===day&&!S.d.ad;
  A.reward(tips?'double-tips':'free-delivery',{ mute:adMute,
    offer(show){const e=$('adr');if(!e||!live())return;e.innerHTML=`<button class="btn g" data-ad>${tips?'Watch an ad to double your tips: +'+$m(d.tips):'Watch an ad for free delivery on your next order'}</button>`;e.firstChild.onclick=ev=>{ev.stopPropagation();e.innerHTML='';show();};},
    done(){if(!live())return;d.ad=1;if(tips){const t=d.tips;S.cash+=t;d.tips+=t;d.net+=t;}else S.fd=1;Snd.cash();save();UI.summary();UI.toast(tips?'Tips doubled!':'Your next delivery is free','good');} }); }
/* at most one short ad between days: never in the first two days, every other day, and not after a reward ad */
function adNext(go){ const A=window.GlowAds;if(!A||S.day<3||S.day%2===0||S.d.ad)return false; A.pause('next-day',{mute:adMute,done:go});return true; }
{ const sum=UI.summary;UI.summary=function(){sum.call(this);adOffer();}; }
