/* Fresh Out - the owner's test shop: everything unlocked and $1,000,000.
   Opens only with ?max on a test copy of the site (see MAX in game.js), never on glowmitegames.com. ?max=new starts it over.
   It has its own save, so it never touches a normal shop, and cloud.js does not upload it. */
'use strict';
function maxShop(){
  const s=newGame(), was=S; Object.assign(s,{name:'Max Shop',day:40,lv:15,cash:1e8,rating:5,tut:9,goal:GOALS.length,late:[],boxes:[],glow:1,pip:1,bk:1});
  UPS.forEach(u=>s.up[u.id]=1); LU.forEach(u=>s.lu[u.id]=u.max); for(const k in DEALS)s.deal[k]=1; for(const k in STY)s.own[k]=STY[k].map((_,i)=>i).filter(i=>!STY[k][i].sup);
  s.fx={}; for(const k in FX)s.fx[k]=SPOTS[k].length;
  FOLK.forEach(r=>s.reg[r.id]=6); s.gm=MITES.map((_,i)=>i); for(const k in SEA){s.book[k]=1;s.sea['max-'+k]={b:SGOAL,done:1};}
  AW.forEach(([k,,,t])=>{s.aw[k]=3;s.tr[k]=t[2];}); Object.assign(s.st,{sold:6000,served:2500,change:400,best4:1,bestDay:250000,kinds:PID.length,most:80}); s.tr.earnc=6000000; s.tr.s_cake=20;s.tr.s_flowers=30;
  Object.assign(s.style,{door:6,sign:6});
  S=s; openRival(); s.rv.share=60;
  /* a full stock on every shelf, each product at least once where it fits */
  const use={}; for(const f of fxList())f.F.s.forEach((_,j)=>{const p=PID.filter(q=>PR[q].k===f.k).sort((a,b)=>(use[a]||0)-(use[b]||0))[0];if(!p)return;use[p]=(use[p]||0)+1;s.sl[slotKey(f,j)]={p,e:Array(cap(f,j,p)).fill(s.day+PR[p].life)};});
  S=was; return s;
}
