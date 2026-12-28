/* Fresh Out - the shop building, fixtures, street, and pathfinding */
'use strict';
let S;               // the saved game (see game.js)
let dirty=true;      // set when anything that stands still has changed
let COL=[];          // solid rectangles [x0,x1,z0,z1]
const X0=-5, Z0=-5, Z1=5, roomX1=()=>S.up.expand?10:5;
const fxList=()=>{const o=[];for(const k in FX)for(let i=0;i<(S.fx[k]||0);i++){const p=(S.pos&&S.pos[k+'_'+i])||SPOTS[k][i];if(p)o.push({k,i,x:p[0],z:p[1],r:p[2],F:FX[k]});}return o;};
const loc=(f,x,z)=>[f.x+x*Math.cos(f.r)+z*Math.sin(f.r), f.z-x*Math.sin(f.r)+z*Math.cos(f.r)];
const fxRect=f=>{const sw=Math.abs(Math.sin(f.r))>.5,w=(sw?f.F.d:f.F.w)/2,d=(sw?f.F.w:f.F.d)/2;return [f.x-w,f.x+w,f.z-d,f.z+d];};
const slotKey=(f,j)=>f.k+'_'+f.i+'_'+j;
const DOOR=[-4.15,-2.45], QUEUE=[1.95,2.65], COUNTER=[2.55,3.45,1.1,3.7], BIN=[-4.62,3.95], SIGN=[-1.72,1.62,4.86];

function buildColliders(){ setBack();
  const x1=roomX1(); setBins();COL=[...wcCols(),[x1,x1+.2,Z0,Z1],[X0-1,DOOR[0],Z1-.05,Z1+.1],[DOOR[1],10.2,Z1-.05,Z1+.1],...BINS.map(b=>[b[0]-.28,b[0]+.28,b[1]-.24,b[1]+.24])];
  COL.push(fxRect(tableF()));for(const i of[0,1,2])if(evOn(i)&&evBig('dec',i)&&decAt('dec',i).z<Z1)COL.push(fxRect(decAt('dec',i)));COL.push(...backCols(),...upCols());COL.push(...townCols()); fxList().forEach(f=>COL.push(fxRect(f))); Nav.build(); if(hasUp())NavU.build();
}
/* ---------- pathfinding on a grid ---------- */
const Nav={c:.2,x0:-22,z0:-21.2,w:250,h:148,g:null,
  build(){const g=this.g=new Uint8Array(this.w*this.h),r=.2;const lo=(v,o,n)=>Math.max(0,Math.min(n,Math.floor((v-o)/this.c-.5)+1)),hi=(v,o,n)=>Math.max(0,Math.min(n,Math.ceil((v-o)/this.c-.5)));for(const c of COL){const i0=lo(c[0]-r,this.x0,this.w),i1=hi(c[1]+r,this.x0,this.w),j1=hi(c[3]+r,this.z0,this.h);if(i1>i0)for(let j=lo(c[2]-r,this.z0,this.h);j<j1;j++)g.fill(1,j*this.w+i0,j*this.w+i1);}},
  cell(x,z){let i=Math.max(0,Math.min(this.w-1,(x-this.x0)/this.c|0)),j=Math.max(0,Math.min(this.h-1,(z-this.z0)/this.c|0));if(!this.g[j*this.w+i])return j*this.w+i;
    for(let r=1;r<8;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const p=i+a,q=j+b;if(p>=0&&q>=0&&p<this.w&&q<this.h&&!this.g[q*this.w+p])return q*this.w+p;}return j*this.w+i;},
  clear(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.09);for(let k=1;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,i=(x-this.x0)/this.c|0,j=(z-this.z0)/this.c|0;if(this.g[j*this.w+i])return false;}return true;},
  path(ax,az,bx,bz){const W=this.w,s=this.cell(ax,az),t=this.cell(bx,bz);if(s===t)return[[bx,bz]];const D=new Float64Array(W*this.h).fill(1e9),P=new Int32Array(W*this.h).fill(-1),tx=t%W,ty=t/W|0,H=c=>Math.hypot(c%W-tx,(c/W|0)-ty);
    const heap=[[H(s),s]];D[s]=0;const push=(f,c)=>{let i=heap.push([f,c])-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
    const pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c;}}return r;};
    while(heap.length){const [f,c]=pop();if(c===t)break;if(f>D[c]+H(c)+.01)continue;const x=c%W,y=c/W|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const p=x+a,q=y+b;if(p<0||q<0||p>=W||q>=this.h)continue;const n=q*W+p;if(this.g[n])continue;if(a&&b&&(this.g[y*W+p]||this.g[q*W+x]))continue;const d=D[c]+(a&&b?1.414:1);if(d<D[n]){D[n]=d;P[n]=c;push(d+H(n),n);}}}
    /* no way there: walk as near as there is, never through things. Only someone shut in a tiny gap may step straight out of it */
    let e=t;if(P[t]<0){let bh=1e9,n=0;for(let k=0;k<D.length;k++)if(D[k]<1e9){n++;const h=H(k);if(h<bh){bh=h;e=k;}}if(n<30)return[[bx,bz]];if(e===s)return[[ax,az]];}
    const pts=[];for(let c=e;c>=0;c=P[c])pts.push([this.x0+(c%W+.5)*this.c,this.z0+((c/W|0)+.5)*this.c]);pts.reverse();
    const o=[];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!this.clear(...pts[i],...pts[j]))j--;o.push(pts[j]);i=j;}if(e===t&&!this.g[this.cellRaw(bx,bz)])o[o.length-1]=[bx,bz];return o;},
  cellRaw(x,z){return Math.max(0,((z-this.z0)/this.c|0)*this.w+((x-this.x0)/this.c|0));}
};

/* ---------- things that stand still ---------- */
function priceTag(b,x,y,z,cents){const s='$'+(cents/100).toFixed(2),w=.034;b.add('box',x,y,z,s.length*w+.03,.062,.006,0xfffdf4,{b:.004,g:.4});[...s].forEach((c,i)=>b.add('box',x+(i-(s.length-1)/2)*w,y,z+.0036,w,.054,.001,0xfffdf4,{t:Atlas.r['c'+c],f:2,b:0,g:.4}));}
function drawFixture(b,gb,f,broken){
  const F=f.F,w=F.w,d=F.d,h=F.h; if(DEC[f.k])return drawDeco(b,f,b); if(f.k==='till')return drawTill(b,f); if(VK(f.k))return drawVend(b,gb===b?null:gb,f); T.at(f.x,0,f.z,f.r);
  if(f.k==='gift'){
    const c=0xfaf3e6,e=0xb9a26a;b.add('box',0,h/2,-d/2+.02,w,h,.03,0xf0c9b8,{b:.004});for(const s of[-1,1])b.add('box',s*(w/2-.02),h/2,0,.04,h,d,c,{b:.008,g:.4});b.add('box',0,.05,0,w-.06,.1,d-.04,0x7a3b52,{g:.3});
    F.s.forEach(s=>{b.add('box',0,s[1]-.018,.005,w-.06,.03,d-.02,c,{b:.004,g:.4});b.add('box',0,s[1]-.028,d/2+.002,w-.06,.06,.012,e,{b:.004,g:.7});b.add('box',0,s[1]+.4,-d/2+.05,w-.2,.02,.03,0xfff1d2,{e:.7});});
    b.add('box',0,h+.01,0,w+.04,.04,d+.03,0x7a3b52,{g:.4,b:.01});
  } else if(f.k==='shelf'){
    b.add('box',0,h/2,-d/2+.02,w,h,.03,0xe9e2d2,{b:.004});
    for(const s of[-1,1])b.add('box',s*(w/2-.015),h/2,0,.03,h,d,0xc79a66,{b:.006,g:.3});
    b.add('box',0,.05,.02,w-.04,.1,d-.06,0x3a332b,{g:.3});
    F.s.forEach(s=>{b.add('box',0,s[1]-.018,.005,w-.05,.03,d-.02,0xf1ebdd,{b:.004,g:.35});b.add('box',0,s[1]-.028,d/2+.002,w-.05,.07,.014,TR(),{b:.004,g:.5});});
    b.add('box',0,h+.01,0,w,.03,d+.02,0xc79a66,{g:.3});
  } else if(f.k==='fridge'){
    const c=0x2c3436; b.add('box',0,h/2,-d/2+.03,w,h,.06,c); for(const s of[-1,1])b.add('box',s*(w/2-.03),h/2,0,.06,h,d,c,{g:.5});
    b.add('box',0,.1,0,w,.2,d,c,{g:.5});b.add('box',0,h-.1,0,w,.2,d,c,{g:.5});b.add('box',0,h-.1,d/2+.004,w-.1,.13,.01,broken?0x992222:0xdff3ff,{e:broken?.5:.42,b:.004});
    b.add('box',0,1.1,-d/2+.066,w-.12,1.8,.01,0xf4fbff,{e:broken?0:.28});
    F.s.forEach(s=>{b.add('box',0,s[1]-.015,.02,w-.12,.018,d-.16,0xdfe9ec,{g:.7,b:.003});b.add('box',0,s[1]-.03,d/2-.055,w-.12,.06,.012,0xf6fafb,{g:.6,b:.003});});
    for(let i=0;i<4;i++)b.add('box',(i-1.5)*(w-.1)/3,1.1,d/2-.01,.028,1.8,.03,0x1d2324,{g:.7,b:.006});
    for(let i=0;i<3;i++){gb.add('box',(i-1)*(w-.1)/3,1.1,d/2-.008,(w-.1)/3-.03,1.78,.006,0xe8f6ff,{g:1,b:0});b.add('cap',(i-1)*(w-.1)/3+.22,1.1,d/2+.03,.018,.42,.018,0xc7ced0,{g:.95});}
  } else if(f.k==='produce'){
    for(const s of[-1,1])for(const q of[-1,1])b.add('box',s*(w/2-.05),.35,q*(d/2-.07),.07,.7,.07,0x8a5f36);
    b.add('box',0,.25,0,w-.06,.03,d-.1,0xa87444,{mode:2});
    T.push().tr(0,.80,0).rx(.31);b.add('box',0,-.02,0,w,.03,d,0xb98a55,{mode:2,g:.2});b.add('box',0,.05,d/2,w,.17,.03,0xa87444,{mode:2,g:.2});b.add('box',0,.05,-d/2,w,.17,.03,0xa87444,{mode:2,g:.2});for(const x of[-w/2+.015,0,w/2-.015])b.add('box',x,.05,0,.03,.17,d,0xa87444,{mode:2,g:.2});T.pop();
    b.add('box',0,.54,d/2-.03,w-.02,.22,.02,TR(),{b:.004,g:.3});
  } else {
    const c=0xf5f7f6;for(const s of[-1,1]){b.add('box',s*(w/2-.04),h/2,0,.08,h,d,c,{g:.6,b:.03});b.add('box',0,h/2,s*(d/2-.04),w,h,.08,c,{g:.6,b:.03});}
    b.add('box',0,.46,0,w-.1,.04,d-.1,0xe4f3fa,{e:.15});b.add('box',0,.7,0,.03,.36,d-.1,0xdfe9ec);b.add('box',0,.16,d/2+.003,w-.05,.2,.012,TR(),{b:.004,g:.5});b.add('box',0,.03,0,w-.1,.06,d-.08,0x2c3436);
    for(const s of[-1,1]){gb.add('box',s*.43,h-.01,0,.8,.008,d-.14,0xe8f6ff,{g:1,b:0});b.add('box',s*.43,h,d/2-.09,.8,.02,.02,0xc7ced0,{g:.9});}
  }
}
function drawSlot(b,f,j){const sl=S.sl[slotKey(f,j)];if(!sl||!sl.p)return;const cs=cells(f.k,j,sl.p),n=Math.min(sl.e.length,cs.length),s=f.F.s[j];
  for(let i=0;i<n;i++){const c=cs[i];bqN=i;T.at(f.x,0,f.z,f.r).tr(c[0],c[1],c[2]).ry(c[3]);if(f.k==='freezer'&&sl.p==='icecream')T.ry(0);drawProduct(b,sl.p);}bqN=0;
  T.at(f.x,0,f.z,f.r); const P=S.price[sl.p]||PR[sl.p].mkt;
  if(f.k==='shelf'||f.k==='gift')priceTag(b,0,s[1]-.028,f.F.d/2+.013,P);else if(f.k==='fridge')priceTag(b,0,s[1]-.03,f.F.d/2-.045,P);else if(f.k==='produce')priceTag(b,s[0],.54,f.F.d/2-.017,P);else priceTag(b,s[0],.8,f.F.d/2+.004,P);
}
function drawBox(b,p,open){const t=Atlas.r['bx'+p]||Atlas.r[p];b.add('box',0,.17,0,.48,.34,.36,0xc79a62,{b:.006,g:.12});b.add('box',0,.341,0,.485,.004,.07,0xdfc08e,{b:0,g:.4});b.add('box',0,.17,.181,.2,.2,.002,0xfffaf0,{t,f:2,b:0});b.add('box',0,.17,-.181,.2,.2,.002,0xfffaf0,{t,f:1,b:0});T.push().ry(PI/2);b.add('box',0,.17,.241,.16,.16,.002,0xfffaf0,{t,f:2,b:0});b.add('box',0,.17,-.241,.16,.16,.002,0xfffaf0,{t,f:1,b:0});T.pop();}

function buildStatic(){
  const rm=R.b.room.clear(),st=R.b.stat.clear(),fl=R.b.floor.clear(),gb=R.b.glass.clear(),x1=roomX1(),pt=PAINT[S.paint||0],A=Atlas.r; T.at(0,0,0,0);
  {const z=zoneOfX(R.cam.x);if(z){drawZone(z,rm,st,fl,gb);return;}} zoneSheet('');
  if(isUp(R.cam.x)&&hasUp()){drawUp(rm,st,fl,gb);return;}
  const cx=(X0+x1)/2,rw=x1-X0;
  {const F=FLOORS[S.style.floor];fl.add('box',cx,-.05,0,rw,.1,10,F.m===1?pt.t:F.w,{mode:F.m,g:F.m===18||F.m===14?.6:.88,b:0});}
  // walls: painted above, tiled below
  const wall=(x,z,w,d)=>{rm.add('box',x,2.15,z,w,2,d,pt.w,{b:0,mode:9});rm.add('box',x,.575,z,w+(w<d?.012:0),1.15,d+(d<w?.012:0),0xf5f1e6,{b:0,mode:4,g:.55});rm.add('box',x,1.17,z,w+(w<d?.03:0),.05,d+(d<w?.03:0),0xb98a55,{b:.01});};
  backWall(rm,wall,pt.w,X0-.1,x1+.1,gapsDown(),0); if(S.up.expand)drawShaft(rm,0,hasUp()); drawFacade(rm,gb);
  drawBack(rm,st,gb,pt.w);wcWall(wall);drawWC(rm,st,pt.w);wall(x1+.05,0,.1,10);
  rm.add('box',cx,3.16,0,rw,.08,10,0xf2efe6,{b:0});
  for(let x=X0+1.7;x<x1;x+=2.25)for(const z of[-3.4,-.6,2.2]){rm.add('box',x,3.11,z,1.25,.03,.34,0xfffaf0,{e:1.1,b:.01});}
  for(const z of[-4.2,1,4])rm.add('box',cx,3.0,z,rw,.09,.09,0xcfc9ba);
  // hanging aisle signs
  const sg=(i,x,z,r)=>{T.at(x,2.52,z,r||0);rm.add('box',0,0,0,.95,.27,.03,0xffffff,{t:A['sg'+i],f:1,b:.008,g:.3});for(const s of[-1,1])rm.add('box',s*.38,.32,0,.01,.4,.01,0x888888);T.at(0,0,0,0);};
  tills().forEach((f,i)=>{const [x,z]=tw(f,3,2.4);if(!(MV.f&&MV.f.k==='till'&&MV.f.i===i))sg(4,x,z,tA(f));});if(Object.keys(S.pos).length)['shelf','fridge','produce','freezer'].forEach((k,i)=>{const f=fxList().find(q=>q.k===k);if(f&&!(MV.f&&MV.f.k===k&&MV.f.i===f.i)){const [x,z]=loc(f,0,f.F.d/2+.25);sg(i,x,z,f.r);}});else{sg(0,-1.28,1.2);sg(5,-1.28,-1.3);sg(1,-2.8,-3.5);sg(2,-1.7,3.0);if(S.fx.freezer)sg(3,3.6,-2.4,-PI/2);}
  // bin, mat, door frame, front of the shop

  st.add('box',-3.3,.008,4.35,1.5,.016,.85,0x4a4640,{g:0});
  const br=0xa3553c,gr=signF(),sm=SG().m||0,aw=signA(),front=(a,b2)=>{const w=b2-a,c=(a+b2)/2;rm.add('box',c,.28,Z1+.03,w,.56,.16,br,{mode:3,b:0});rm.add('box',c,.58,Z1+.03,w,.05,.24,0xe9e2d2);gb.add('box',c,1.55,Z1+.03,w,1.9,.02,0xdff0ff,{g:1,b:0});const n=Math.max(1,Math.round(w/2.3));for(let i=0;i<=n;i++)rm.add('box',a+w*i/n,1.55,Z1+.03,.07,1.95,.1,gr,{g:.4});};
  front(DOOR[1]+.1,x1);rm.add('box',(X0+DOOR[0])/2,1.25,Z1+.03,DOOR[0]-X0,2.5,.16,br,{mode:3,b:0});for(const x of DOOR)rm.add('box',x,1.25,Z1+.03,.09,2.5,.18,gr,{g:.4});
  rm.add('box',cx,2.86,Z1+.0,rw,.74,.1,pt.w,{b:0});rm.add('box',cx,3.42,Z1+.12,rw+.1,1.42,.18,gr,{g:.35,b:.02,mode:sm});rm.add('box',cx,4.16,Z1+.14,rw+.3,.1,.32,0xf2e8d0,{b:.02});rm.add('box',cx,2.70,Z1+.17,rw+.1,.05,.14,0xffcf4a);
  rm.add('box',0,3.52,Z1+.22,4.2,.92,.012,dim(gr,S.up.neon||SG().k==='neon'?.62:.93),{t:A.logo,f:2,b:0,mode:sm,e:SG().k==='neon'?.9:S.up.neon?.38:.1});rm.add('box',0,2.95,Z1+.22,2.9,.32,.012,dim(gr,.93),{mode:sm,t:A.grocery,f:2,b:0,e:.1});
  if(S.up.neon)for(const y of[3.98,3.08])rm.add('box',0,y,Z1+.25,4.5,.035,.035,0xffb13a,{e:1.4});
  T.at(cx,2.52,Z1+.72,0).rx(.42);st.add('box',0,0,0,rw,.03,1.2,aw,{mode:7,b:0,g:.1});T.at(cx,2.2,Z1+1.27,0);rm.add('box',0,0,0,rw,.2,.02,aw,{mode:7,b:0});T.at(0,0,0,0);
  // scalloped edge, cut to match the stripes
  for(let x=Math.ceil((cx-rw/2)*4)/4;x<cx+rw/2-.01;x+=.25){T.at(x+.125,2.1,Z1+1.27,0).rx(PI/2);rm.add('cyl',0,0,0,.25,.02,.25,(Math.floor(x*4+1e-6)&1)?aw:0xfff5de,{g:0});}T.at(0,0,0,0);
  // painted window signs, and Pip up on the sign
  const cut=(n,x,y,z,w,h,r)=>{T.at(x,y,z,0).rz(r||0);rm.add('box',0,0,0,w,h,.004,0xffffff,{t:A[n],f:2,b:0,mode:20,g:0});T.at(0,0,0,0);};
  cut('pip',-3.05,3.5,Z1+.24,1.16,1.16,.04);cut('win1',4.05,1.92,Z1+.06,.98,.68,.05);cut('win2',.95,2.02,Z1+.06,.8,.56,-.04);
  if(!S.up.expand){rm.add('box',7.5,1.25,Z1+.03,5,2.5,.16,0x8c7f72,{mode:3,b:0});rm.add('box',7.5,1.45,Z1+.12,3.6,1.7,.04,0x4a5560,{g:.9});rm.add('box',7.5,1.5,Z1+.16,1.7,.88,.02,0xfff6e3,{t:A.lease,f:2,b:.006});rm.add('box',7.5,3.35,Z1+.12,5,1.7,.18,0x8c7f72,{mode:3,b:0});rm.add('box',7.5,4.2,Z1+.14,5.2,.1,.3,0xd8d0c4);}
  if(snowy())rm.add('box',cx,4.24,Z1+.14,rw+.3,.1,.34,0xf5f9fb,{b:.04});
  // fixtures and stock
  seasonShop(st,rm); T.at(0,0,0,0);
  fxList().forEach(f=>{if(UPK(f.k))return;if(MV.f&&MV.f.k===f.k&&MV.f.i===f.i)return;const bk=S.broken&&S.broken.k===f.k&&S.broken.i===f.i;drawFixture(st,gb,f,bk);f.F.s.forEach((_,j)=>drawSlot(st,f,j));});
  S.boxes.filter(o=>!isUp(o.x)).forEach(o=>{T.at(o.x,o.y,o.z,o.r);drawBox(st,o.p);});
  drawSpecial(st,rm);
  S.spills.forEach(o=>{T.at(o.x,.004,o.z,o.r||0);for(const [a,c,r]of[[0,0,.55],[.2,.12,.35],[-.22,.05,.3],[.05,-.2,.32]])st.add('cyl',a,0,c,r,.006,r*.8,o.c||0xe7c9a0,{g:1});});
  T.at(0,0,0,0);
}
/* sky and light through the day */
const SKY=[[420,[.80,.72,.74],[1.0,.70,.48],.25],[540,[.70,.80,.94],[1.05,.90,.70],0],[780,[.62,.80,1.0],[1.15,1.08,.95],0],[1020,[.86,.76,.74],[1.05,.78,.50],0],[1110,[.62,.38,.42],[.55,.30,.22],.55],[1190,[.075,.095,.19],[.06,.07,.12],1],[1500,[.05,.06,.14],[.04,.05,.09],1]];
function skyAt(t){let i=0;while(i<SKY.length-2&&t>SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],k=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),m=(p,q)=>p.map((v,n)=>v+(q[n]-v)*k);const o={sky:m(a[1],b[1]),sun:m(a[2],b[2]),night:a[3]+(b[3]-a[3])*k};if(S.ev==='snow'||S.ev==='rain'){const g=(o.sky[0]+o.sky[1]+o.sky[2])/3;o.sky=[g*.98,g*1.0,g*1.04];o.sun=o.sun.map(v=>v*.55);}else if(snowing()>=400){const g=(o.sky[0]+o.sky[1]+o.sky[2])/3;o.sky=o.sky.map((v,i)=>v*.5+g*[.45,.47,.5][i]);o.sun=o.sun.map(v=>v*.86);}return o;}
