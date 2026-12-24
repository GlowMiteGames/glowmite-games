/* Fresh Out - seasons. The real calendar picks one automatically, so there is always something going on. */
'use strict';
/* n: name. c: three colours. big/small: decorations. hot: what shoppers want. bk: gift basket name. rush: busy-day name.
   snow: snow on the ground. cold: winter weather. tc: tree colours. hat: what some shoppers wear. fw: fireworks at night */
const AUT=[0xc96a24,0xe09a2e,0xa8431f,0xd9b23a], SPR=[0xf2b6c8,0xf7cdd8,0xe796b0,0x8fbf6a], BARE=[0xe8eef2,0xd5dfe6,0xf4f8fa];
const SEA={
 newyear:{n:'New Year',c:[0xffcf4a,0xffffff,0x3b5bd9],big:'balloons',small:'gift',hot:['soda','chips','cookies'],bk:'Party Basket',rush:'New Year\'s Eve rush',snow:1,cold:1,tc:BARE,hat:'party',fw:1},
 winter:{n:'Winter Warm-Up',c:[0x7fc4e8,0xffffff,0x3a6ea8],big:'snowman',small:'snowman',hot:['soup','coffee','milk'],bk:'Cosy Night Basket',rush:'Cold snap rush',snow:1,cold:1,tc:BARE},
 lunar:{n:'Lunar New Year',c:[0xd6261e,0xffcf4a,0xb3161a],big:'lanterns',small:'lantern',hot:['apple','cookies','juice'],bk:'Good Fortune Basket',rush:'Reunion dinner rush',cold:1,fw:1},
 love:{n:'Valentine\'s Day',c:[0xe5436b,0xffc7d6,0xffffff],big:'heart',small:'heart',hot:['cookies','icecream','apple'],bk:'Sweetheart Basket',rush:'Valentine\'s rush',snow:1,cold:1,tc:BARE},
 carnival:{n:'Winter Carnival',c:[0x3a8fd6,0xffffff,0xd6382c],big:'snowman',small:'snowman',hot:['coffee','soup','pizza'],bk:'Carnival Basket',rush:'Carnival crowd',snow:1,cold:1,tc:BARE},
 lucky:{n:'St. Patrick\'s Day',c:[0x2f9a4c,0xffcf4a,0xffffff],big:'gold',small:'gold',hot:['bread','cheese','soda'],bk:'Lucky Basket',rush:'Parade rush',hat:'green'},
 spring:{n:'Spring Fresh',c:[0xf2a0b8,0x9bd08a,0xffe48a],big:'flower',small:'flower',hot:['apple','juice','tomato'],bk:'Garden Basket',rush:'Spring cleaning rush',tc:SPR},
 easter:{n:'Easter',c:[0xf6b7d2,0xa9dcf0,0xfff0a0],big:'egg',small:'egg',hot:['eggs','cookies','bread'],bk:'Easter Basket',rush:'Easter weekend rush',tc:SPR,hat:'bunny'},
 blossom:{n:'Blossom Week',c:[0xe878a6,0xffffff,0x8fcf8a],big:'flower',small:'flower',hot:['juice','banana','cookies'],bk:'Mother\'s Day Basket',rush:'Mother\'s Day rush',tc:SPR},
 kickoff:{n:'Summer Kickoff',c:[0xffc531,0x35b6c9,0xff7a4a],big:'sun',small:'umbrella',hot:['icecream','soda','chips'],bk:'Picnic Basket',rush:'First hot weekend',hat:'straw',warm:1},
 fireworks:{n:'Fireworks Week',c:[0xe23b3b,0xffffff,0x3b6fd6],big:'rocket',small:'rocket',hot:['chips','soda','icecream'],bk:'Barbecue Basket',rush:'Fireworks night rush',hat:'straw',warm:1,fw:1},
 beach:{n:'Beach Days',c:[0x23b5d3,0xffe066,0xff8c61],big:'sun',small:'umbrella',hot:['icecream','juice','banana'],bk:'Beach Basket',rush:'Heat wave weekend',hat:'straw',warm:1},
 school:{n:'Back to School',c:[0xf0b51e,0xd6382c,0x2f6fb5],big:'pencil',small:'pencil',hot:['apple','cereal','bread'],bk:'Lunchbox Basket',rush:'School supply rush',warm:1},
 harvest:{n:'Harvest Time',c:[0xd9822b,0xf0c24a,0x8c4a24],big:'pumpkin',small:'hay',hot:['apple','bread','cheese'],bk:'Harvest Basket',rush:'Harvest market rush',tc:AUT},
 thanks:{n:'Thanksgiving',c:[0xc9622a,0xf0c24a,0x7a2f1c],big:'pumpkin',small:'hay',hot:['bread','apple','milk'],bk:'Thankful Basket',rush:'Turkey dinner rush',tc:AUT},
 spooky:{n:'Halloween',c:[0xf07a1a,0x2a1f3a,0x8a4fd0],big:'jack',small:'jack',hot:['cookies','chips','icecream'],bk:'Trick-or-Treat Basket',rush:'Halloween rush',tc:AUT,hat:'witch'},
 lights:{n:'Diwali',c:[0xffa51f,0xe0357a,0xffe27a],big:'lanterns',small:'lamp',hot:['milk','cookies','banana'],bk:'Festival Basket',rush:'Festival of Lights rush',tc:AUT,fw:1},
 cozy:{n:'Cosy November',c:[0xa8562a,0xf4e2c0,0x5a6b3a],big:'pumpkin',small:'hay',hot:['coffee','soup','cheese'],bk:'Fireside Basket',rush:'Rainy day rush',tc:AUT},
 deals:{n:'Big Deals Week',c:[0x20242a,0xffd21f,0xe23b3b],big:'gift',small:'gift',hot:['coffee','cereal','pizza'],bk:'Bargain Basket',rush:'Black Friday rush',tc:AUT,cold:1},
 holiday:{n:'Christmas',c:[0xc9252b,0x2f8a4a,0xffd76a],big:'xmas',small:'gift',hot:['cookies','eggs','milk'],bk:'Christmas Basket',rush:'Christmas rush',snow:1,cold:1,tc:BARE,hat:'santa'}
};
const LUNAR={2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,3],2031:[1,23],2032:[2,11],2033:[1,31],2034:[2,19],2035:[2,8]}, DIWALI={2027:[10,29],2028:[10,17],2029:[11,5],2030:[10,26],2031:[11,14],2032:[11,2]};
const day0=(y,m,d)=>new Date(y,m-1,d).getTime(), DAY=864e5;
function easter(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return day0(y,n/31|0,n%31+1);}
function nth(y,m,wd,n){const f=new Date(y,m-1,1).getDay();return day0(y,m,1+(wd-f+7)%7+(n-1)*7);}
const today=()=>window.__date?new Date(window.__date):new Date();
/* the list for one year: [id, first day, last day]. Holidays that move are laid over the fixed seasons */
function yearPlan(y){ const D=(m,d)=>day0(y,m,d),E=easter(y),o=[];
  const L=LUNAR[y],W=DIWALI[y]; if(L){const t=D(...L);o.push(['lunar',t-3*DAY,t+3*DAY]);} if(W){const t=D(...W);o.push(['lights',t-3*DAY,t+DAY]);}
  o.push(['newyear',D(1,1),D(1,4)],['newyear',D(12,27),D(12,31)],['love',D(2,1),D(2,14)],['easter',E-13*DAY,E+DAY],['lucky',D(3,8),D(3,17)],['blossom',nth(y,5,0,2)-7*DAY,nth(y,5,0,2)],['fireworks',D(6,28),D(7,6)],['thanks',nth(y,10,1,2)-8*DAY,nth(y,10,1,2)],['spooky',D(10,13),D(10,31)],['deals',nth(y,11,4,4)-4*DAY,nth(y,11,4,4)+4*DAY]);
  o.push(['winter',D(1,5),D(1,31)],['carnival',D(2,15),D(3,7)],['spring',D(3,18),D(5,31)],['kickoff',D(6,1),D(6,27)],['beach',D(7,7),D(8,19)],['school',D(8,20),D(9,10)],['harvest',D(9,11),D(10,12)],['cozy',D(11,1),D(11,30)],['holiday',D(12,1),D(12,26)]); return o; }
function seasonAt(dt){ const y=dt.getFullYear(),t=day0(y,dt.getMonth()+1,dt.getDate())+DAY/2,p=yearPlan(y),f=p.find(s=>t>=s[1]&&t<=s[2]+DAY)||p[p.length-1]; let e=t; const cur=f[0]; for(let i=1;i<80;i++){const q=new Date(t+i*DAY),pp=q.getFullYear()===y?p:yearPlan(q.getFullYear()),tt=t+i*DAY,g=pp.find(s=>tt>=s[1]&&tt<=s[2]+DAY);if(!g||g[0]!==cur)break;e=tt;} const nx=new Date(e+DAY),np=(nx.getFullYear()===y?p:yearPlan(nx.getFullYear())).find(s=>e+DAY>=s[1]&&e+DAY<=s[2]+DAY); return {id:cur,left:Math.round((e-t)/DAY),key:cur+'-'+(cur==='newyear'&&dt.getMonth()===11?y+1:y),next:np?np[0]:'winter'}; }
let curSea={id:'holiday',left:9,key:'holiday-2026',next:'newyear'};
const SE=()=>SEA[curSea.id], snowy=()=>S.ev==='snow'||!!SE().snow, hex=c=>'#'+c.toString(16).padStart(6,'0');
function refreshSeason(force){ const n=seasonAt(today()),ch=n.id!==curSea.id; curSea=n; const s=SE(); Object.assign(EVENTS.rush,{n:s.rush,d:'A huge '+s.n+' crowd. Stock '+s.hot.filter(p=>PR[p]).map(short).join(', ')+' and gift baskets.',hot:s.hot}); if(ch||force){dirty=townDirty=true;if(Atlas.px)applyStyle();} return ch; }
Object.assign(EVENTS,{
  rush:{n:'Rush',d:'',mul:1.5,tol:.08}, heat:{n:'Heat wave',d:'Everyone wants something cold. Watch the boxes, they warm up fast.',hot:['icecream','soda','juice'],mul:1.1}, rain:{n:'Rainy day',d:'Fewer walkers, bigger baskets, wet floors.',hot:['soup','coffee','bread'],mul:.95,ship:1.3} });
const peak=()=>curSea.left<=4&&curSea.id!=='winter'&&curSea.id!=='spring'&&curSea.id!=='cozy';

/* ---------- gift baskets ---------- */
PR.basket={n:'Gift Basket',k:'none',lv:999,d:[.3,.34,.24],life:99,box:1,cost:0,mkt:0,w:0};
const TABLE=[.62,4.12,1.6,.66], BKMAX=6, SGOAL=8;
function recipe(){ const all=unlocked(),st=all.filter(p=>slotsOf(p).length),u=st.length>=3?st:all,h=SE().hot.filter(p=>u.includes(p)),r=u.filter(p=>!h.includes(p)).sort((a,b)=>PR[a].mkt-PR[b].mkt); const o=[...h,...r.filter(p=>PR[p].k!=='freezer'),...r].slice(0,3); return o; }
const basketPrice=()=>Math.round((recipe().reduce((a,p)=>a+PR[p].mkt,0)*1.55+350)/25)*25;
const seaProg=()=>S.sea[curSea.key]||(S.sea[curSea.key]={b:0,done:0});
function makeBasket(){ const r=recipe(),miss=r.filter(p=>!onShelf(p)); if(S.bk>=BKMAX)return UI.toast('The table is full'),false; if(miss.length)return Snd.err(),UI.toast('Needs '+miss.map(short).join(' and ')+' on your shelves','warn'),false; if(S.cash<150)return false;
  r.forEach(p=>{const q=slotsOf(p).filter(s=>s.sl.e.length).sort((a,b)=>a.sl.e[0]-b.sl.e[0])[0];q.sl.e.shift();}); S.cash-=150;S.d.other-=150;S.bk++;dirty=true;Snd.ding();track('made',1);return true; }
/* a woven basket: hollow, with tissue paper, the biggest item standing at the back and two in front, all kept inside the rim */
function drawBasket(b){ const c=SE().c,A=Atlas.r,r=S&&S.lv?recipe():['apple','bread','soup'],rib=c[0]===0x20242a?c[1]:c[0],W=.37,D=.28,wk=0xffffff;
  const ring=(y,n,rx,rz,t,col,tw)=>{for(let i=0;i<n;i++){const a=i/n*PI*2,x=Math.sin(a)*rx,z=Math.cos(a)*rz,dx=Math.cos(a)*rx,dz=-Math.sin(a)*rz,l=Math.hypot(dx,dz)*PI*2/n;T.push().tr(x,y,z).ry(Math.atan2(dx,dz)).rx(PI/2+(tw?(i%2?.24:-.24):0));b.add('cap',0,0,0,t,l*1.45,t,col,{g:.2});T.pop();}};
  b.add('tub',0,.078,0,W,.15,D,wk,{t:A.wicker,g:.14}); b.add('cyl',0,.1535,0,W*.93,.004,D*.92,0x6b4524,{g:0}); ring(.155,22,W*.485,D*.485,.026,0xb27b43,1); ring(.012,18,W*.405,D*.405,.02,0x8f5f31,0);
  for(let i=0;i<16;i++){const a=i*2.4,q=.35+.6*((i*7%5)/5);T.push().tr(Math.cos(a)*W*.36*q,.158,Math.sin(a)*D*.36*q).ry(a).rz(.5+(i%3)*.35);b.add('trap',0,.012,0,.075,.05,.045,i%4===3?c[1]===0xffffff?0xf3ead6:c[1]:0xfbf6ea,{g:0});T.pop();}
  const o=r.slice().sort((p,q)=>PR[q].d[0]-PR[p].d[0]); o.forEach((p,i)=>{let d=PR[p].d; const flat=p==='pizza';if(flat)d=[d[0],d[2],d[1]]; const k=i?Math.min(.108/d[0],.175/d[1],.098/d[2],1.05):Math.min(.225/d[0],.215/d[1],.1/d[2],1.15),h=d[1]*k; T.push();if(i)T.tr(i===1?-.07:.07,h<.1?.165:.145,.036).ry(i===1?.12:-.14);else T.tr(0,h<.12?.215:.16,-.056).rx(-.08); T.sc(k);if(flat)T.tr(0,d[1]/2,-d[2]/2).rx(PI/2);
    drawProduct(b,p);if(PR[p].k==='produce'&&p!=='banana'){T.push().tr(i===1?.05:-.05,-.012,-.075);drawProduct(b,p);T.pop();T.push().tr(i===1?.02:-.02,.062,-.035);drawProduct(b,p);T.pop();}T.pop();});
  for(const s of[-1,1])for(let i=0;i<20;i++){const a=PI*(i+.5)/20,x=Math.cos(a)*W*.485,y=.155+Math.sin(a)*.265,t=Math.atan2(Math.cos(a)*.265,-Math.sin(a)*W*.485);T.push().tr(x,y,s*.007+Math.sin(i*1.3)*.002).rz(t-PI/2);const rb=i%5===2&&s>0;b.add('cap',0,0,0,.0135,.05,.0135,0xa87340,{g:.2});if(rb)b.add('cap',0,0,-.007,.024,.034,.034,rib,{g:.5});T.pop();}
  T.push().tr(0,.118,D*.5+.004).rx(.1).sc(1.3);for(const s of[-1,1]){T.push().tr(s*.036,.006,0).rz(s*.28);b.add('sph',0,0,0,.066,.044,.026,rib,{g:.55});b.add('sph',s*.004,0,.008,.036,.02,.018,dim(rib,.6),{g:.2});T.pop();T.push().tr(s*.019,-.042,-.002).rz(s*.3);b.add('box',0,0,0,.02,.07,.005,rib,{g:.5,b:.002});T.pop();}b.add('sph',0,.004,.008,.026,.028,.024,rib,{g:.6});T.pop(); }

/* ---------- decorations: each is drawn at x,z, s times its normal size ---------- */
const DP={
  xmas(b,c){b.add('cyl',0,.2,0,.16,.4,.16,0x5e4630);for(let i=0;i<5;i++){const r=1.5-i*.27;b.add('neck',0,.55+i*.38,0,r,.62,r,[0x2c6b3c,0x347a45][i%2],{g:0});}for(let i=0;i<34;i++){const a=i*2.4,q=i/34;b.add('lsp',Math.cos(a)*(.68-q*.56),.42+q*1.85,Math.sin(a)*(.68-q*.56),.085,.085,.085,[c[0],c[2],0x3b6fd6,0xffffff][i%4],{e:.35,mode:11,g:.8});}b.add('sph',0,2.55,0,.2,.2,.2,0xffd76a,{e:.8});for(let i=0;i<5;i++){T.push().tr(0,2.55,0).rz(i*1.257);b.add('trap',0,.13,0,.1,.18,.06,0xffd76a,{e:.8});T.pop();}for(let i=0;i<4;i++){T.push().tr(Math.cos(i*1.7)*.62,0,Math.sin(i*1.7)*.62).sc(.55);DP.gift(b,[c[i%2],c[2]]);T.pop();}},
  gift(b,c){b.add('box',0,.18,0,.4,.36,.4,c[0],{b:.015,g:.4});b.add('box',0,.37,0,.44,.07,.44,c[0],{b:.015,g:.4});b.add('box',0,.2,0,.07,.41,.45,c[1],{b:.004});b.add('box',0,.2,0,.45,.41,.07,c[1],{b:.004});for(const s of[-1,1])b.add('lsp',s*.08,.45,0,.15,.1,.07,c[1]);},
  snowman(b,c){for(const [y,r]of[[.3,.72],[.78,.54],[1.14,.38]])b.add('sph',0,y,0,r,r*.95,r,0xf6fafc,{g:0});b.add('cyl',0,.98,0,.34,.09,.34,c[0]);T.push().tr(0,1.13,.2).rx(PI/2);b.add('neck',0,.06,0,.07,.2,.07,0xf07a1a);T.pop();for(const s of[-1,1]){b.add('lsp',s*.07,1.2,.175,.04,.04,.03,0x1a1a1e);T.push().tr(s*.4,.86,0).rz(-s*1.1);b.add('cyl',0,0,0,.025,.46,.025,0x5e4630);T.pop();}for(const y of[.7,.84])b.add('lsp',0,y,.265,.045,.045,.03,0x1a1a1e);b.add('cyl',0,1.33,0,.42,.03,.42,0x20242a);b.add('cyl',0,1.45,0,.27,.24,.27,0x20242a);},
  heart(b,c){T.push().tr(0,.62,0);for(const s of[-1,1])b.add('sph',s*.155,.13,0,.4,.4,.24,c[0],{g:.7});T.push().rz(PI/4);b.add('box',0,-.0,0,.36,.36,.2,c[0],{b:.08,g:.7});T.pop();T.pop();b.add('cyl',0,.17,0,.03,.34,.03,0xffffff);b.add('cyl',0,.02,0,.32,.04,.32,c[1]);},
  lantern(b,c){b.add('cyl',0,.75,.0,.03,1.5,.03,0x5e4630);b.add('box',.14,1.48,0,.34,.03,.03,0x5e4630);b.add('lsp',.28,1.16,0,.36,.32,.36,c[0],{e:.35,mode:11});for(const y of[1.33,.99])b.add('cyl',.28,y,0,.17,.04,.17,c[1]);b.add('box',.28,.86,0,.03,.2,.03,c[1]);},
  lanterns(b,c){for(const s of[-1,1])b.add('cyl',s*1.0,1.3,0,.09,2.6,.09,0x8c2018);b.add('box',0,2.6,0,2.6,.1,.16,c[0]);b.add('pri',0,2.78,0,2.9,.28,.5,0x7a1a14);for(let i=0;i<3;i++){const x=(i-1)*.62,y=2.08-(i===1?.12:0);b.add('cyl',x,2.45,0,.012,.3,.012,0x20242a);b.add('sph',x,y,0,.5,.44,.5,c[0],{e:.4,mode:11});for(const q of[-1,1])b.add('cyl',x,y+q*.21,0,.24,.05,.24,c[1]);b.add('box',x,y-.36,0,.04,.24,.04,c[1]);}},
  lamp(b,c){for(let i=0;i<3;i++){const a=i*2.1,x=Math.cos(a)*.2,z=Math.sin(a)*.2;b.add('tub',x,.06,z,.2,.12,.2,[c[0],c[1],c[2]][i],{g:.4});b.add('lsp',x,.18,z,.05,.12,.05,0xffd24a,{e:1.3});}},
  gold(b,c){b.add('sph',0,.26,0,.62,.52,.62,0x23262a,{g:.6});b.add('cyl',0,.47,0,.54,.06,.54,0x2f3338,{g:.6});for(let i=0;i<14;i++)b.add('cyl',Math.cos(i*2.4)*.05*Math.sqrt(i),.5+(14-i)*.012,Math.sin(i*2.4)*.05*Math.sqrt(i),.12,.03,.12,0xffc72e,{g:.95});for(let i=0;i<3;i++)b.add('lsp',Math.cos(i*2.1)*.07,.86+Math.sin(i*2.1)*.07,.02,.13,.13,.04,c[0]);b.add('cyl',0,.7,0,.02,.26,.02,c[0]);},
  flower(b,c){b.add('tub',0,.18,0,.5,.36,.5,0xb8633c);for(let i=0;i<8;i++){const a=i*2.4,r=.045*i**.6*1.7,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.62+((i*7)%4)*.07;b.add('cyl',x,.5,z,.018,.4,.018,0x4c8850);for(let k=0;k<5;k++)b.add('lsp',x+Math.cos(k*1.257)*.085,y,z+Math.sin(k*1.257)*.085,.13,.07,.13,c[i%2],{g:0});b.add('lsp',x,y+.015,z,.09,.08,.09,0xffd23e);}},
  egg(b,c){b.add('sph',0,.45,0,.62,.88,.62,c[0],{g:.6});for(const [y,r,k]of[[.45,.635,1],[.62,.585,2],[.28,.585,2]])b.add('cyl',0,y,0,r,.07,r,c[k],{g:.6});for(let i=0;i<8;i++){const a=i*.785;b.add('lsp',Math.cos(a)*.3,.535,Math.sin(a)*.3,.07,.07,.07,0xffffff);}for(let i=0;i<16;i++)b.add('lsp',Math.cos(i*.4)*.34,.05,Math.sin(i*.4)*.34,.2,.13,.2,i%2?0x6aa04d:0x83b85e);},
  umbrella(b,c){b.add('cyl',0,.9,0,.045,1.8,.045,0xffffff);b.add('neck',0,1.78,0,1.7,.5,1.7,c[0]);b.add('neck',0,1.9,0,1.05,.42,1.05,c[1]);b.add('lsp',.42,.17,.3,.34,.34,.34,c[2],{g:.6});b.add('cyl',0,.03,0,.9,.06,.9,0xf0dca4);},
  sun(b,c){b.add('cyl',0,.8,0,.08,1.6,.08,0xffffff);b.add('sph',0,1.75,0,1,1,.3,0xffc531,{e:.25,g:.5});for(let i=0;i<10;i++){T.push().tr(0,1.75,0).rz(i*PI/5);b.add('trap',0,.68,0,.2,.26,.14,0xff9a2e,{e:.15});T.pop();}for(const s of[-1,1])b.add('lsp',s*.17,1.84,.15,.08,.12,.05,0x3a2a20);for(let i=-2;i<=2;i++)b.add('lsp',i*.062,1.585+Math.abs(i)*Math.abs(i)*.014,.155,.08,.05,.04,0x3a2a20);},
  rocket(b,c){b.add('cyl',.12,.55,0,.03,1.1,.03,0xb98a55);b.add('cyl',0,.9,0,.24,.7,.24,c[0],{g:.4});b.add('cyl',0,.9,0,.245,.12,.245,c[1]);b.add('neck',0,1.38,0,.26,.3,.26,c[2]);b.add('cyl',0,.03,0,.4,.06,.4,0x33413a);},
  pencil(b,c){T.push().rz(.08);b.add('cyl',0,.8,0,.24,1.3,.24,0xf0b51e,{g:.4});b.add('cyl',0,.12,0,.26,.1,.26,0xc7ced0,{g:.9});b.add('cyl',0,.04,0,.24,.1,.24,0xf09aa8);b.add('neck',0,1.6,0,.24,.34,.24,0xf0d2a4);b.add('lsp',0,1.78,0,.07,.12,.07,0x22262a);T.pop();for(let i=0;i<3;i++)b.add('box',.42,.06+i*.11,.1,.44,.1,.32,[c[1],c[2],0x3c9a63][i],{b:.01});},
  pumpkin(b,c){for(let i=0;i<8;i++){const a=i*.785;b.add('lsp',Math.cos(a)*.17,.29,Math.sin(a)*.17,.4,.56,.4,[0xe0771c,0xd66a14][i%2],{g:.3});}b.add('cyl',0,.62,0,.08,.18,.08,0x5d6b2c);b.add('lsp',.13,.58,.04,.26,.05,.18,0x5c8a3a);},
  jack(b,c){DP.pumpkin(b,c);for(const s of[-1,1]){T.push().tr(s*.12,.38,.345);b.add('pri',0,0,0,.12,.12,.06,0xffd23e,{e:.9});T.pop();}for(let i=-2;i<=2;i++)b.add('box',i*.065,.2+Math.abs(i)*.022,.35,.06,.075,.06,0xffd23e,{e:.9,b:.004});},
  hay(b,c){b.add('box',0,.22,0,.86,.44,.5,0xe0b84e,{b:.03,g:0,mode:5});for(const s of[-1,1])b.add('box',s*.24,.22,0,.03,.455,.515,0xa8562a);T.push().tr(.14,.44,0).sc(.55);DP.pumpkin(b,c);T.pop();for(let i=0;i<4;i++){T.push().tr(-.25+i*.04,.44,-.02).rz(.2-i*.12);b.add('cap',0,.2,0,.06,.42,.06,0xf0c24a);T.pop();}},
  balloons(b,c){b.add('box',0,.08,0,.3,.16,.3,c[2],{b:.02});for(let i=0;i<9;i++){const a=i*2.4,r=.09*Math.sqrt(i)*1.5,y=1.55+((i*5)%4)*.16;b.add('cyl',Math.cos(a)*r*.5,y*.5,Math.sin(a)*r*.5,.008,y,.008,0xdddddd);b.add('sph',Math.cos(a)*r,y,Math.sin(a)*r,.32,.4,.32,c[i%3],{g:.9});}}
};
const deco=(b,k,x,z,s,r)=>{T.at(x,0,z,r||0).sc(s||1);DP[k](b,SE().c);T.at(0,0,0,0);};
const DSPOT=[[2.7,5.55],[4.3,5.55],[-12.9,7.75],[-20,20.45],[10.4,23.4],[-6.2,24.2],[-3.9,28.6],[3.9,35.4],[-24.6,20.5],[14.2,7.7]];
function seasonTown(b){ const s=SE(),c=s.c,L=(x,y,z,i,k)=>b.add('lsp',x,y,z,k||.075,k||.075,k||.075,c[i%3]===0x20242a?0xffd21f:c[i%3],{e:.45,mode:11,g:.8});
  deco(b,s.big,0,20.45,2.0,PI);DSPOT.forEach(([x,z],i)=>deco(b,i%3===2&&s.big!=='xmas'&&s.big!=='lanterns'&&s.big!=='sun'?s.big:s.small,x,z,.95+(i%2)*.15,z<9?0:PI));
  const x1=roomX1();for(let x=X0+.15,i=0;x<x1;x+=.32,i++)L(x,2.06+Math.sin(i*1.05)*.03,6.33,i);
  const Q=[[-5.500,28],[5.5,28],[5.5,36.5],[-5.5,36.5]];for(let k=0;k<4;k++){const a=Q[k],q=Q[(k+1)%4];for(let i=1;i<20;i++){const t=i/20;L(a[0]+(q[0]-a[0])*t,3.4-Math.sin(t*PI)*.7,a[1]+(q[1]-a[1])*t,i,.1);}}
  for(const g of CROSS)for(let i=0;i<=10;i++)L(g-1.75+i*.35,3.55+Math.sin(i/10*PI)*.18,22.4,i,.1);
  LAMPS.forEach(([x,z],i)=>{b.add('box',x+.3,2.75,z,.44,.9,.02,c[i%2],{b:.004});b.add('box',x+.3,2.6,z,.3,.26,.03,c[2]);b.add('box',x+.28,3.22,z,.56,.03,.03,0x24302c);b.add('lsp',x,2.2,z,.24,.24,.24,c[(i+1)%2]);}); }
function seasonShop(st,rm){ const s=SE(),c=s.c,x1=roomX1(),A=Atlas.r,[tx,tz,tw,td]=TABLE;
  for(const z of[1,4])for(let x=X0+.2,i=0;x<x1;x+=.36,i++){const y=2.93-Math.abs(Math.sin((x+.4)*1.35))*.16;rm.add('lsp',x,y,z,.13,.13,.13,s.cold&&s.snow?0x2f7a45:c[1]);if(i%2)rm.add('lsp',x,y-.09,z+.03,.1,.1,.1,c[i%4===1?0:2],{e:.25,g:.8});}
  for(let i=0;i<9;i++)st.add('lsp',2.52,.8-Math.sin(i/8*PI)*.13,1.3+i*.28,.09,.09,.09,c[i%2],{g:.5});
  T.at(0,0,0,0);st.add('box',tx,.41,tz,tw-.06,.82,td-.06,c[0],{b:.02,g:.1});st.add('box',tx,.84,tz,tw,.05,td,0xf6efe0,{b:.012,g:.3});for(let i=0;i<8;i++)st.add('lsp',tx-tw/2+.1+i*.2,.77,tz-td/2,.2,.13,.05,c[1]);for(let i=0;i<8;i++)st.add('lsp',tx-tw/2+.1+i*.2,.77,tz+td/2,.2,.13,.05,c[1]);
  for(let i=0;i<S.bk;i++){T.at(tx-.57+(i%3)*.43,.865,tz+(i<3?.13:-.17),PI);drawBasket(st);}T.at(tx+.66,.865,tz,PI).sc(.42);DP[s.small](st,c);
  T.at(tx,1.98,tz,PI);rm.add('box',0,0,0,1.35,.36,.03,0xffffff,{t:A.seasign,f:1,b:.01,g:.3});for(const q of[-1,1])rm.add('box',q*.55,.57,0,.01,.8,.01,0x888888);T.at(0,0,0,0);
  deco(st,s.small,-4.55,2.9,.7,PI/2); }
function hat(b,h,k){ const c=SE().c; if(h==='santa'){b.add('cyl',0,.075,-.005,.235,.055,.25,0xf6f6f2);b.add('neck',0,.18,-.02,.2,.2,.21,0xc9252b);b.add('lsp',.07,.24,-.07,.07,.07,.07,0xf6f6f2);}
  else if(h==='party'){b.add('neck',0,.21,-.01,.15,.24,.15,c[2]);b.add('lsp',0,.33,-.01,.05,.05,.05,c[0]);} else if(h==='witch'){b.add('cyl',0,.1,-.01,.42,.015,.42,0x2a1f3a);b.add('neck',0,.24,-.02,.23,.3,.23,0x2a1f3a);b.add('cyl',0,.13,-.015,.235,.04,.235,0xf07a1a);}
  else if(h==='bunny'){for(const s of[-1,1]){T.push().tr(s*.05,.22,-.02).rz(-s*.15);b.add('cap',0,.04,0,.05,.24,.03,0xfaf6f4);b.add('cap',0,.04,.012,.025,.18,.02,0xf6b7d2);T.pop();}} else if(h==='straw'){b.add('cyl',0,.075,-.01,.4,.015,.4,0xe6c884);b.add('sph',0,.09,-.01,.23,.18,.24,0xe6c884);b.add('cyl',0,.09,-.01,.237,.03,.247,0xd6382c);}
  else if(h==='green'){b.add('cyl',0,.09,-.01,.32,.015,.32,0x2f7a3c);b.add('cyl',0,.17,-.01,.21,.16,.21,0x2f7a3c);b.add('cyl',0,.12,-.01,.215,.03,.215,0xffcf4a);} }
/* fireworks over the skyline, rain, light snow */
const bursts=[];
function skyShow(b,dt){ if(!SE().fw||R.env.night<.6||(playing&&R.cam.z<4.8))return; if(bursts.length<3&&Math.random()<dt*1.1){bursts.push({x:rnd(-24,24),y:rnd(19,28),z:46,t:-.9,c:pickR(SE().c.concat(0xffd76a)),r:rnd(4,6.5)});}
  for(const f of bursts){f.t+=dt;if(f.t<0){b.add('lsp',f.x,f.y+f.t*16,f.z,.16,.6,.16,0xffe9b8,{e:2});continue;}if(!f.p){f.p=1;Snd.boom&&Snd.boom();}const k=1-Math.pow(1-Math.min(1,f.t/1.1),3),z=Math.max(.02,1-f.t/2);for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,a=i*2.4,q=Math.sqrt(1-y*y);b.add('lsp',f.x+Math.cos(a)*q*f.r*k,f.y+y*f.r*k-f.t*f.t*.8,f.z+Math.sin(a)*q*f.r*k*.4,.46*z,.46*z,.46*z,i%6?f.c:0xfff2c8,{e:.62,g:0});}} for(let i=bursts.length-1;i>=0;i--)if(bursts[i].t>2)bursts.splice(i,1); }
const rainD=[...Array(150)].map(()=>[Math.random()*20-9,Math.random()*7,5.5+Math.random()*9]);
function drawRain(b,dt){ if(S.ev!=='rain'||!playing)return; const sx=P.z>9?P.x:0,sz=P.z>9?P.z-9:0;for(const f of rainD){f[1]-=dt*11;if(f[1]<0){f[1]=7;f[0]=Math.random()*20-9;}b.add('lsp',f[0]+sx,f[1],f[2]+sz,.012,.34,.012,0xcfe2ee,{e:.15});} }
