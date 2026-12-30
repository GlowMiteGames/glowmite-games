/* Fresh Out - people: how every shopper, neighbour and crew member is built. Bodies, faces, hair and hats */
'use strict';
const pickR=a=>a[Math.random()*a.length|0], mixc=(a,b,k)=>{const f=n=>Math.round((a>>n&255)*(1-k)+(b>>n&255)*k)<<n;return f(16)|f(8)|f(0);};
const SKIN=[0xf3cfb3,0xeabf9c,0xd9a27a,0xc98f66,0xa46b45,0x8a5636,0x6b4028,0x4f2f20];
/* natural hair colours, from black to white. Darker ones come up more often */
const HAIR=[0x1d1714,0x1d1714,0x2e1e16,0x2e1e16,0x4a2f1f,0x6a4227,0x8a5c38,0xb48a55,0xd6b476,0x7a3520,0x9b9793,0xd9d5cc],
 TOPS=[0xb8433a,0x2f5f8a,0x3c7a57,0xe0a63a,0x6b4b86,0xd9d4c8,0x3a424b,0xc9738a,0x4d8f93,0x8a5a3a],LEGS=[0x2b3a55,0x33363d,0x6b5b48,0x1f2430,0x55606b,0x4a5f80];
const HSTW=['long','long','bob','bun','pony','pony','curly','afro','braids','buns','wavy','wavy'],HSTM=['short','short','side','side','fade','fade','curly','afro','cap','cap','bald','long'];
function randLook(){ const wo=Math.random()<.5?1:0,old=Math.random()<.16,s=pickR(SKIN);let h=old?pickR([0x9b9793,0xd9d5cc,0x77736f]):pickR(HAIR.slice(0,10));if(s===0x4f2f20||s===0x6b4028||s===0x8a5636)h=old?0x9b9793:pickR([0x1d1714,0x1d1714,0x2e1e16,0x4a2f1f]);
  return{s,h,wo,t:pickR(TOPS),l:pickR(LEGS),st:pickR(wo?HSTW:HSTM),hat:pickR(TOPS),k:(wo?.88:.93)+Math.random()*.14,coat:Math.random()<.26,top:pickR(['tee','tee','polo','shirt','hoodie']),g:Math.random()<.22,bw:pickR([.9,.95,1,1,1.12,1.28,1.4]),pat:Math.random()<.25,mo:!wo&&Math.random()<.2,be:!wo&&Math.random()<.24,nw:.04+Math.random()*.026,nh:.044+Math.random()*.03,sho:pickR([0x2a2420,0xf2ece0,0x8a5a34,0x2f5f8a,0xc93a2c])}; }

/* ---------- shapes for people, made once when the game starts ---------- */
const FCS=.018, HW=.180,HH=.250,HD=.200, JP=2.9, JT=.42, JH=.93, D2R=Math.PI/180;
const spow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
/* a point on the head: a goes round from the nose, b goes down from the top. The jaw narrows to a chin */
function headP(a,b){ const c=Math.cos(b),t=Math.max(0,-c),p=c<0?JP:2.05,r=Math.pow(Math.max(0,1-Math.pow(Math.abs(c),p)),1/p),ca=Math.cos(a);
  return[.5*HW*r*Math.sin(a)*(1-JT*Math.pow(t,1.9)),.5*HH*c*(c<0?JH:1),.5*HD*r*ca*(ca>0?1-.05*t:1-.34*t)]; }
/* how far forward the face is at x, y */
function HF(x,y){ const c=clamp(2*y/HH/(y<0?JH:1),-.99,.99),t=Math.max(0,-c),p=c<0?JP:2.05,r=Math.pow(1-Math.pow(Math.abs(c),p),1/p),X=.5*HW*r*(1-JT*Math.pow(t,1.9));return .5*HD*r*Math.sqrt(Math.max(.02,1-(x/X)**2))*(1-.05*t); }
/* bodies: height, half width, half depth. A normal one, a rounder one and a coat */
const BODY={tor:[[.82,.160,.106],[.90,.163,.110],[1.0,.159,.106],[1.1,.163,.108],[1.22,.168,.114],[1.31,.172,.112],[1.365,.162,.098],[1.405,.126,.082],[1.436,.078,.068],[1.462,.054,.056]],
  big:[[.82,.160,.122],[.90,.176,.150],[1.0,.184,.170],[1.1,.183,.165],[1.22,.174,.142],[1.31,.172,.122],[1.365,.162,.102],[1.405,.128,.084],[1.436,.08,.07],[1.462,.056,.058]],
  fem:[[.82,.172,.114],[.90,.168,.112],[1.0,.146,.098],[1.1,.142,.098],[1.22,.152,.118],[1.31,.154,.108],[1.365,.144,.092],[1.405,.112,.078],[1.436,.070,.064],[1.462,.050,.052]],
  coa:[[.62,.205,.150],[.74,.196,.144],[.90,.188,.140],[1.02,.180,.136],[1.22,.184,.136],[1.31,.186,.128],[1.368,.174,.112],[1.41,.136,.095],[1.445,.090,.080],[1.475,.066,.068]]};
function bodyAt(P,y){ if(y<=P[0][0])return[P[0][1],P[0][2]+(P[0][0]-y)*.08];for(let i=1;i<P.length;i++)if(y<=P[i][0]){let k=(y-P[i-1][0])/(P[i][0]-P[i-1][0]);const a=P[Math.max(0,i-2)],b=P[i-1],c=P[i],d=P[Math.min(P.length-1,i+1)];const h=j=>{const m0=(c[j]-a[j])/2,m1=(d[j]-b[j])/2,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*b[j]+(k3-2*k2+k)*m0+(-2*k3+3*k2)*c[j]+(k3-k2)*m1;};return[h(1),h(2)];}const l=P[P.length-1];return[l[1],l[2]]; }
const SQ=2/2.5; let SANTIP=[0,0,0];
const bodyP=(P,a,y,q)=>{const[w,d]=bodyAt(P,y);return[w*spow(Math.sin(a),SQ)*(q||1),y,d*spow(Math.cos(a),SQ)*(q||1)];};
function makePeople(){
  /* a surface from a grid of points, with its normals worked out from its neighbours */
  const grid=(name,S,R,f,mid)=>{const v=[],idx=[],e=1e-3;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const u=i/S,w=j/R,p=f(u,w),A=f(Math.min(1,u+e),w),B=f(Math.max(0,u-e),w),C=f(u,Math.min(1,w+e)),D=f(u,Math.max(0,w-e)),a=[0,1,2].map(q=>A[q]-B[q]),c=[0,1,2].map(q=>C[q]-D[q]);let n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],l=Math.hypot(...n);const m=mid?mid(u,w):[0,0,0],o=[p[0]-m[0],p[1]-m[1],p[2]-m[2]];if(l<1e-9){n=o;l=Math.hypot(...n)||1;}if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0)l=-l;v.push(...p,n[0]/l,n[1]/l,n[2]/l,u,w);}
    for(let j=0;j<R;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;idx.push(a,b,a+1,a+1,b,b+1);}orient(v,idx,(n)=>[v[n*8],v[n*8+1],v[n*8+2]]);prim(name,0,v,idx);};
  const TAU=Math.PI*2, ring=u=>u*TAU-Math.PI;
  carPrims(grid);
  /* a banana: curved, thick in the middle, five soft edges. The stem and the dark tip are pieces of the same curve */
  {const RB=.112,seg=(n,S,R,t0,t1,r)=>grid(n,S,R,(u,w)=>{const t=t0+(t1-t0)*w,a=u*2*Math.PI,q=r(w)*(1+.055*Math.cos(5*a)),k=RB+q*Math.cos(a);return[Math.sin(t)*k,RB-Math.cos(t)*k,q*Math.sin(a)*.94];},(u,w)=>{const t=t0+(t1-t0)*w;return[Math.sin(t)*RB,RB-Math.cos(t)*RB,0];});
    seg('ban',20,14,-.98,1.0,w=>.0205*Math.pow(Math.sin(Math.PI*(.13+.79*w)),.62));seg('banst',10,4,-1.42,-.95,w=>.0066+.0056*w*w);seg('bantp',10,3,.985,1.075,w=>w>=1?0:.0098*(1-.45*w));}
  grid('hed',26,18,(u,w)=>headP(ring(u),w*Math.PI));
  /* hair that follows the head: K is the hairline, degrees round from the nose to degrees down from the top */
  const line=(K,a)=>{a=Math.abs(a)/D2R;for(let i=1;i<K.length;i++)if(a<=K[i][0]){let k=(a-K[i-1][0])/(K[i][0]-K[i-1][0]);k=k*k*(3-2*k);return lerp(K[i-1][1],K[i][1],k)*D2R;}return K[K.length-1][1]*D2R;};
  const shell=(name,K,top,rim,lift,S,R)=>grid(name,S||36,R||20,(u,w)=>{const a=ring(u),B=line(K,a),q=Math.min(1,w/.9),p=headP(a,q*B),o=w<.9?1+lerp(top,rim,Math.pow(q,1.6)):lerp(1+rim,.9,(w-.9)/.1);return[p[0]*o,p[1]*o+lift*(1-q),p[2]*o];});
  shell('hsh',[[0,50],[30,53],[54,62],[72,98],[82,102],[92,82],[108,88],[140,124],[180,130]],.15,.075,.006);
  shell('hth',[[0,51],[30,53],[54,60],[70,96],[80,98],[92,80],[108,84],[140,118],[180,124]],.045,.03,0);
  shell('hlo',[[0,43],[12,50],[30,65],[48,82],[66,112],[92,126],[130,138],[180,142]],.16,.11,.006);
  shell('hbg',[[0,66],[34,67],[50,74],[64,112],[92,128],[130,138],[180,142]],.16,.12,.006);
  shell('hod',[[0,40],[14,42],[28,49],[40,66],[50,86],[57,108],[66,132],[92,152],[180,158]],.26,.20,.016);
  /* a short beard along the jaw */
  grid('brd',22,8,(u,w)=>{const a=(u*2-1)*104*D2R,q=Math.abs(u*2-1),y0=lerp(-.083,.004,Math.pow(q,1.8)),b0=Math.acos(clamp(2*y0/HH/(y0<0?JH:1),-1,1)),B=lerp(b0,Math.PI*.985,w),p=headP(a,B),o=1.055-.075*Math.pow(q,8)-.05*Math.pow(1-w,10);return[p[0]*o,p[1]*o,p[2]*o];});
  /* the nose in one piece: a slim bridge, a rounded tip and soft sides. The mouth: one smooth line that curves up.
     Both are drawn at a small scale (FCS) so they get no ink line round them */
  grid('nos',18,20,(u,w)=>{const a=(u*2-1)*PI/2,q=w<.80?w/.80:1,e=w<.80?1:Math.sqrt(Math.max(0,1-Math.pow((w-.80)/.20,2))),wd=lerp(.30,1,Math.pow(q,2.2))*(w<.80?1:.55+.45*e),pr=lerp(.10,1,Math.pow(q,1.55))*e,wing=.16*Math.exp(-Math.pow((w-.80)/.10,2)),x=Math.sin(a);return[.5*wd*x*(1+wing),.5-w,(pr*Math.pow(Math.max(0,Math.cos(a)),.8)+wing*.9*x*x*Math.max(0,Math.cos(a)))*.86-.10];},(u,w)=>[0,.5-w,-.5]);
  const tube=(name,cx,y0,hw,yf,rf,dz,min)=>{const cy=x=>y0+yf(x);grid(name,22,8,(u,w)=>{const x=(u*2-1),t=Math.pow(Math.max(0,1-Math.pow(Math.abs(x),2.6)),.6),a=ring(w),X=cx+x*hw,yc=cy(x),y=yc+Math.sin(a)*rf(x)*(min+(1-min)*t),z=HF(X,yc)-.0012+Math.max(-.2,Math.cos(a))*dz*(.25+.75*t);return[X/FCS,y/FCS,z/FCS];},(u)=>{const x=(u*2-1);return[(cx+x*hw)/FCS,cy(x)/FCS,(HF(cx+x*hw,cy(x))-.004)/FCS];});};
  const curve=x=>.0098*x*x-.002, MY=-.0665;
  tube('mth',0,MY,.0310,x=>.0135*x*x-.0045,()=>.0023,.0030,.30);tube('mts',0,MY,.022,x=>-curve(x),()=>.0016,.0036,.12);
  /* almond eyes with an arched lid and a fold above, and eyebrows that thin out to the side */
  for(const [n,q]of[['L',-1],['R',1]]){ const cx=q*.0385,o=x=>x*q,up=x=>.0128*Math.pow(Math.max(0,1-Math.pow(Math.abs(x),2.4)),.62)+.0016*o(x);
    tube('eye'+n,cx,.003,.0215,x=>.0014*o(x),()=>.0128,.0052,.02);
    tube('lid'+n,cx,.003,.0225,x=>up(x)+.0004,x=>.0019+.0004*o(x),.0068,.35);
    tube('las'+n,cx+q*.0012,.003,.0245,x=>up(x*.98)+.0006+.0042*Math.pow(Math.max(0,o(x)),5),x=>.0023+.0007*o(x),.0070,.25);
    tube('fol'+n,cx,.003,.0205,x=>up(x)*.72+.0100,()=>.0007,.0022,.2);
    tube('brw'+n,cx+q*.002,.0335,.0255,x=>.0062-.0046*Math.pow(o(x)-.10,2),x=>.0041-.0019*o(x)-.0006*o(x)*o(x),.0034,.45); }
  /* one lock of hair: hangs down from 0 to -1, thins to a tip and curls forward */
  grid('lok',12,12,(u,w)=>{const a=ring(u),r=.5*(w<.14?Math.sqrt(w/.14):Math.pow(Math.max(0,1-Math.pow((w-.14)/.86,2.1)),.75)),z=.9*w*w;return[Math.sin(a)*r,.5-w,Math.cos(a)*r+z-.35];},(u,w)=>[0,.5-w,.9*w*w-.35]);
  /* a cap: the dome with a flat bottom, and a curved peak at the front */
  grid('cpd',24,10,(u,w)=>{const a=ring(u),q=Math.min(1,w/.9),b=q*Math.PI/2,r=.5*Math.pow(Math.sin(b),.86);if(w>.9){const k=(w-.9)/.1;return[Math.sin(a)*.5*(1-.2*k),-.0,Math.cos(a)*.5*(1-.2*k)];}return[Math.sin(a)*r,Math.pow(Math.cos(b),.8),Math.cos(a)*r];},()=>[0,.3,0]);
  grid('brm',18,12,(u,w)=>{const a=(u*2-1)*68*D2R,k=w<.5?w*2:2-w*2,x=Math.sin(a),L=.5+k*.05+k*.55*Math.pow(Math.max(0,Math.cos(a*90/68)),.55),y=-.30*x*x*(.3+k*.7)-.22*k+(w<.5?.10:-.10)*(1-Math.pow(k,8))*(1-Math.pow(Math.abs(u*2-1),8));return[x*.5*(1+k*.10),y,Math.cos(a)*.5+(L-.5)*1.0-.03];},(u,w)=>{const a=(u*2-1)*68*D2R,x=Math.sin(a);return[x*.5,-.34*x*x*.65-.05,Math.cos(a)*.5+.12];});
  /* a Santa hat in one piece: it fits the head, then folds over in a smooth curve and hangs down */
  { const N=60,L=.40,sp=[[0,0]];let th=[0];for(let i=1;i<=N;i++){const v=i/N,q=clamp((v-.16)/.62,0,1),a=q*q*(3-2*q)*2.75;th.push(a);const p=sp[i-1];sp.push([p[0]+Math.sin(a)*L/N,p[1]+Math.cos(a)*L/N]);}
    const at=v=>{const x=clamp(v,0,1)*N,i=Math.min(N-1,Math.floor(x)),k=x-i;return[lerp(sp[i][0],sp[i+1][0],k),lerp(sp[i][1],sp[i+1][1],k),lerp(th[i],th[i+1],k)];};
    grid('san',22,30,(u,w)=>{const a=ring(u),[x,y,t]=at(w),R=Math.pow(1-w*.93,.95),c=Math.cos(a)*.114*R,q=Math.sin(a)*.105*R;return[x+q*Math.cos(t),y-q*Math.sin(t),c-.10*w*w];},(u,w)=>{const[x,y]=at(w);return[x,y,-.10*w*w];}); SANTIP=[sp[N][0],sp[N][1],-.10]; }
  /* a party hat: a straight paper cone with a flat bottom, and the ribbon that winds round it */
  grid('pcn',28,8,(u,w)=>{const a=ring(u),r=w>.88?.5*(1-(w-.88)/.12):lerp(.03,.5,w/.88),y=w>.88?0:1-w/.88;return[Math.sin(a)*r,y,Math.cos(a)*r];},(u,w)=>[0,.3-w*.1,0]);
  grid('prb',72,4,(u,w)=>{const a=u*TAU*2.6,y=clamp(u*.90+(w-.5)*.115*(1-u*.45),.0,.97),r=lerp(.5,.03,y)+.009+.007*Math.sin(w*PI);return[Math.sin(a)*r,y,Math.cos(a)*r];},(u,w)=>[0,u*.90-.2,0]);
  grid('ptr',30,8,(u,w)=>{const a=ring(u),c=ring(w),r=.5+Math.cos(c)*.045;return[Math.sin(a)*r,Math.sin(c)*.075,Math.cos(a)*r];},(u)=>{const a=ring(u);return[Math.sin(a)*.5,0,Math.cos(a)*.5];});
  /* a hat brim: a thin ring that dips a little at the edge */
  grid('hbr',34,12,(u,w)=>{const a=ring(u),k=w<.5?w*2:2-w*2,R=lerp(.42,1,k),y=-.5*k*k+.9*Math.pow(k,3)*Math.pow(Math.cos(a),2)*.35+(w<.5?.26:-.26)*Math.sqrt(Math.max(0,1-Math.pow(k,6)));return[Math.sin(a)*R*.5,y,Math.cos(a)*R*.5];},(u,w)=>{const a=ring(u),k=w<.5?w*2:2-w*2,R=lerp(.42,1,Math.min(k,.9));return[Math.sin(a)*R*.5,-.5*k*k,Math.cos(a)*R*.5];});
  /* a hood: the soft edge round the face, and the part that drapes on the shoulders */
  { const path=[[0,40],[14,42],[28,49],[40,66],[50,86],[57,106],[58,126],[50,146],[34,160]], pt=v=>{const x=Math.abs(v)*(path.length-1),i=Math.min(path.length-2,Math.floor(x)),k=x-i,A=path[Math.max(0,i-1)],B=path[i],C=path[i+1],E=path[Math.min(path.length-1,i+2)],f=j=>{const m0=(C[j]-A[j])/2,m1=(E[j]-B[j])/2,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*B[j]+(k3-2*k2+k)*m0+(-2*k3+3*k2)*C[j]+(k3-k2)*m1;},p=headP(f(0)*Math.sign(v||1)*D2R,f(1)*D2R);return[p[0]*1.20,p[1]*1.20+.004,p[2]*1.14+.006];};
    grid('hrm',44,8,(u,w)=>{const v=u*2-1,p=pt(v),a=ring(w),n=[p[0],p[1],p[2]*.4],l=Math.hypot(...n)||1;return[p[0]+n[0]/l*Math.cos(a)*.013,p[1]+n[1]/l*Math.cos(a)*.013,p[2]+Math.sin(a)*.013+n[2]/l*Math.cos(a)*.006];},(u)=>pt(u*2-1)); }
  grid('hdn',30,12,(u,w)=>{const a=ring(u),f=(1+Math.cos(a))/2,k=w<.62?w/.62:1,top=lerp(1.545,1.462,Math.pow(f,1.5)),y=w<.62?lerp(1.392,top,k):lerp(top,top-.05,(w-.62)/.38),rx=w<.62?lerp(.150,.098,Math.pow(k,.8))+.018*Math.sin(k*PI):lerp(.098,.074,(w-.62)/.38),rz=w<.62?lerp(.118,.100,k)+.022*Math.sin(k*PI):lerp(.100,.074,(w-.62)/.38);const tk=w<.62?.74+.26*Math.sqrt(Math.min(1,k*3.2)):1;return[Math.sin(a)*rx*tk,y-1.46,Math.cos(a)*rz*tk-.012-.02*(1-f)];},(u,w)=>[0,-.05+w*.05,-.02]);
  /* with the hood up there is no fold at the neck: the cloth runs in one piece from the shoulders into the hood */
  grid('hnk',30,14,(u,w)=>{const a=ring(u),f=(1+Math.cos(a))/2,y=lerp(1.372,lerp(1.60,1.470,Math.pow(f,1.2)),w),q=clamp((y-1.372)/.228,0,1),c=q*q*(3-2*q),dip=Math.sin(Math.min(1,q*1.25)*PI),rx=lerp(.140,.102,c)-.010*dip,rz=lerp(.093,.106,c)-.004*dip;return[Math.sin(a)*rx,y-1.48,Math.cos(a)*rz-.002-.006*(1-f)*c];},(u,w)=>[0,-.10+w*.16,-.012]);
  /* bodies, and aprons cut to fit them */
  for(const k in BODY){const P=BODY[k],y0=P[0][0],y1=P[P.length-1][0],m=(y0+y1)/2; P.m=m;
    grid(k,26,18,(u,w)=>{const a=ring(u);if(w<.0555){const q=w*18,p=bodyP(P,a,y0);return[p[0]*q,y0-m,p[2]*q];}const p=bodyP(P,a,lerp(y0,y1,(w-1/18)/(17/18)));return[p[0],p[1]-m,p[2]];},(u,w)=>[0,w<.06?.2:lerp(y0,y1,w)-m,0]);
    if(k==='coa')continue;
    for(const [n,ya,yb]of[['a',1.345,.70],['b',1.345,.93]])grid(n+k,20,22,(u,w)=>{const q=w<.5?w*2:2-w*2,y=lerp(ya,yb,q),A=(y>1.0?lerp(74,31,Math.pow(clamp((y-1)/.31,0,1),.8)):74)*D2R,s=u*2-1,p=bodyP(P,s*A,y),e=Math.pow(1-Math.pow(Math.abs(s),10),.5)*Math.pow(1-Math.pow(Math.abs(q*2-1),16),.5),o=w<.5?1.0+.02+.075*e:1.0;return[p[0]*lerp(1,o,.55),y-m,p[2]*o+(y<.82?(.82-y)*.05:0)];},(u,w)=>{const y=lerp(ya,yb,w<.5?w*2:2-w*2);return[0,y-m,0];}); }
  /* a sleeve that widens to its cuff, and a trouser leg */
  grid('slv',16,10,(u,w)=>{const a=ring(u),r=w<.22?.42*Math.sqrt(w/.22):w>.9?.5*(1-(w-.9)/.1*.3):lerp(.42,.5,(w-.22)/.68),y=w>.9?-.5:.5-w/.9;return[Math.sin(a)*r,y,Math.cos(a)*r];},(u,w)=>[0,.2-w*.5,0]);
  grid('leg',16,10,(u,w)=>{const a=ring(u),r=w<.12?.5*Math.sqrt(w/.12):w>.94?.36*(1-(w-.94)/.06*.5):lerp(.5,.36,Math.pow((w-.12)/.82,.8)),y=w>.94?-.5:.5-w/.94;return[Math.sin(a)*r,y,Math.cos(a)*r];},(u,w)=>[0,.2-w*.5,0]);
}

/* ---------- parts ---------- */
/* a hand hanging from the wrist: s is the side the thumb goes */
function drawHand(b,s,c){ const G={g:.1};b.add('box',0,-.032,0,.036,.070,.062,c,{b:.016,g:.1});T.push().tr(0,-.066,.004).rz(s*-.12).rx(-.1);b.add('box',0,-.026,0,.031,.066,.056,c,{b:.014,g:.1});T.pop();T.push().tr(-s*.004,-.03,.032).rx(-.45);b.add('cap',0,-.018,0,.023,.056,.024,c,G);T.pop(); }
/* a lock of hair at x, y, z: w wide, l long, d deep, turned by a (sideways), t (forward) and r (round) */
const lok=(b,H,x,y,z,w,l,d,a,t,r)=>{T.push().tr(x,y,z).ry(r||0).rz(a||0).rx(t||0);b.add('lok',0,-l/2,0,w,l,d,H,{g:.25,mode:18});T.pop();};
function drawHair(b,k){ const H=k.h,G={g:.25,mode:18},under=(k.sh&&k.sh!=='party')||k.tuque||k.hood||k.st==='cap',st=k.st==='cap'?(k.wo?'pony':'short'):k.st, sh=n=>b.add(n,0,0,0,1,1,1,H,G);
  if(st==='bald')return;
  const back=(w,l,z,y)=>{b.add('cap',0,(y||.02)-l/2,z,w,l,.085,H,G);for(const s of[-1,0,1])lok(b,H,s*w*.32,(y||.02)-l*.45,z+.004,w*.46,l*.72,.07,s*.05,.02);};
  const tail=(y,z)=>{b.add('sph',0,y,z,.062,.06,.056,H,G);b.add('cyl',0,y-.004,z-.026,.046,.022,.046,k.band||0xd8402c);T.push().tr(0,y-.004,z-.03).rx(.42);b.add('lok',0,-.105,0,.085,.23,.066,H,G);T.pop();lok(b,H,.018,y-.02,z-.042,.05,.2,.045,-.1,.36);lok(b,H,-.018,y-.02,z-.042,.05,.18,.045,.1,.36);};
  if(under){ sh(st==='long'||st==='bob'||st==='wavy'?'hlo':'hth'); if(!k.hood){if(st==='long'||st==='wavy')back(.17,.26,-.07,-.02);else if(st==='pony'||st==='braids')tail(-.01,-.095);else if(st==='afro'||st==='curly')for(let i=0;i<9;i++){const a=(80+i*25)*D2R;b.add('sph',Math.sin(a)*.1,-.004-(i%2)*.022,Math.cos(a)*.1,.06,.06,.06,H,G);}} return; }
  if(st==='afro'){ sh('hth');for(let r=0;r<4;r++){const n=[1,7,11,12][r],e=[0,34,62,92][r];for(let i=0;i<n;i++){let a=(i+.5*(r%2))/n*360;if(r===3&&(a<72||a>288))continue;if(r===2&&(a<34||a>326))a=a<180?36:324;const B=e*D2R;b.add('sph',Math.sin(a*D2R)*Math.sin(B)*.118,.035+Math.cos(B)*.112,Math.cos(a*D2R)*Math.sin(B)*.112-.012,.098,.092,.098,H,G);}} return; }
  if(st==='curly'){ sh('hsh');for(let r=0;r<4;r++){const n=[1,6,10,9][r],e=[0,32,58,90][r];for(let i=0;i<n;i++){const a=(i+.5*(r%2))/n*360;if(r===3&&(a<76||a>284))continue;const p=headP(a*D2R,e*D2R),o=1.14;b.add('sph',p[0]*o,p[1]*o+.004,p[2]*o,.066,.058,.066,H,G);}} for(const [x,y]of[[-.045,.078],[-.012,.086],[.024,.082],[.052,.072]])b.add('sph',x,y,HF(x,.07)+.006,.044,.04,.036,H,G); return; }
  if(st==='fade'){ sh('hth');b.add('sph',0,.098,-.004,.156,.082,.17,H,G);for(let i=0;i<4;i++)lok(b,H,-.045+i*.03,.118,.035,.045,.075,.03,.5-i*.08,-1.05);return; }
  if(st==='short'){ sh('hsh');for(let i=0;i<5;i++)lok(b,H,-.056+i*.027,.112-Math.abs(i-2)*.004,.046,.050,.080,.028,.40-i*.12,-.42+Math.abs(i-2)*.05);return; }
  if(st==='side'){ sh('hsh');lok(b,H,.050,.124,.030,.080,.115,.040,-1.12,-.22);lok(b,H,.046,.112,.046,.072,.108,.034,-.98,-.20);lok(b,H,.056,.110,.040,.046,.07,.030,.35,-.55);return; }
  if(st==='pony'){ sh('hsh');tail(.052,-.108); /* a loose fringe to each side */ lok(b,H,.014,.114,.056,.046,.108,.024,.70,-.10,0);lok(b,H,.004,.114,.056,.046,.094,.024,-.70,-.10,0);for(const s of[-1,1])lok(b,H,s*.076,.066,.046,.017,.115,.018,s*.10,-.02,0);return; }
  if(st==='bun'||st==='buns'){ sh('hsh');if(st==='bun'){b.add('cyl',0,.098,-.082,.07,.02,.07,k.band||0x3a2a2e);b.add('sph',0,.13,-.092,.105,.09,.1,H,G);T.push().tr(0,.13,-.092).rz(.5);b.add('sph',0,0,0,.112,.036,.106,H,G);T.pop();}else for(const s of[-1,1]){b.add('sph',s*.078,.118,-.03,.09,.086,.09,H,G);b.add('cyl',s*.062,.094,-.026,.05,.016,.05,k.band||0xf0b51e);} lok(b,H,.006,.112,.058,.05,.098,.026,.85,-.10);lok(b,H,0,.112,.058,.05,.098,.026,-.85,-.10);return; }
  /* longer styles: the hair covers the ears and falls from a parting */
  if(st==='bob'){ sh('hbg');b.add('sph',0,-.028,-.040,.226,.205,.150,H,G);for(const s of[-1,1]){b.add('sph',s*.078,-.034,-.002,.062,.205,.130,H,G);b.add('sph',s*.076,-.092,.018,.056,.075,.085,H,G);} return; }
  sh('hlo');
  if(st==='braids'){for(const s of[-1,1]){for(let i=0;i<6;i++)b.add('sph',s*(.098+i*.002),-.045-i*.033,.012+i*.005,.046-i*.002,.042,.044-i*.002,H,G);b.add('cyl',s*.11,-.238,.042,.03,.018,.03,k.band||0xf0b51e);lok(b,H,s*.11,-.24,.042,.034,.045,.03);}return;}
  if(st==='wavy'){back(.2,.3,-.066,0);for(const s of[-1,1])for(let i=0;i<4;i++)b.add('sph',s*(.1+(i%2)*.012),.0-i*.052,.012-i*.004,.058,.066,.07,H,G);return;}
  back(.18,.32,-.066,0);for(const s of[-1,1]){b.add('cap',s*.087,-.075,.006,.046,.27,.085,H,G);b.add('cap',s*.080,-.10,.030,.032,.22,.040,H,G);} }
function drawCap(b,c,k){ T.push().tr(0,.046,-.004).rx(-.05);b.add('cpd',0,0,0,.212,.104,.232,c,{g:.1});b.add('brm',0,.006,0,.206,.05,.226,k.peak||dim(c,.86),{g:.1});b.add('sph',0,.105,0,.02,.012,.02,dim(c,.8));
  if(k.uni){b.add('cyl',0,.014,0,.216,.02,.236,0xffcf4a,{g:.5});b.add('sph',0,.052,.106,.044,.046,.02,0xffcf4a,{g:.9});b.add('sph',0,.052,.115,.02,.022,.012,0xc93a2c);}else{T.push().tr(0,.045,.105).rx(-.28);b.add('sph',0,0,0,.046,.036,.012,0xfff6e3,{g:0});T.pop();} T.pop(); }

/* ---------- a whole person. k: how they look. o: the pose. o.wave: one arm up, waving ---------- */
function drawPerson(b,k,o){
  if(o.far){ const a=Math.sin(o.ph||0)*.5*(o.sp||0); T.push().sc(k.k||1); for(const s of[-1,1]){T.push().tr(s*.085,.87,0).rx(-a*s);b.add('lsp',0,-.4,0,.16,.98,.18,k.l);T.pop();T.push().tr(s*.19,1.36,0).rz(s*.08).rx(a*s);b.add('lsp',0,-.27,0,.11,.64,.12,k.ls||k.t);T.pop();} b.add('lsp',0,k.coat?1.06:1.13,0,k.coat?.44:.40,k.coat?.94:.80,.28,k.t); if(k.apron)b.add('lsp',0,1.03,.05,.3,.62,.24,k.apron); b.add('lsp',0,1.655,.01,.235,.31,.25,k.s); if(k.st!=='bald')b.add('lsp',0,1.72,-.028,k.st==='afro'?.36:.275,k.st==='afro'?.33:.26,k.st==='afro'?.34:.28,k.tuque||(k.st==='cap'?k.hat||0x2f5f8a:k.h)); if(['long','wavy','braids'].includes(k.st))b.add('lsp',0,1.52,-.07,.24,.40,.13,k.h); if(k.st==='pony')b.add('lsp',0,1.6,-.17,.09,.28,.09,k.h); T.pop(); return; }
  const w=o.sp||0,ph=o.ph||0,a=Math.sin(ph)*.52*w,bob=Math.abs(Math.cos(ph))*.022*w,br=Math.sin((o.t||0)*1.6)*.0035,ink=0x2b1720;
  const bw=k.bw||1,B=k.coat?'coa':bw>1.1?'big':k.wo?'fem':'tor',P=BODY[B],wx=1+(bw-1)*(bw>1.1?.42:.7),wz=bw>1.1?1+(bw-1)*.5:1+(bw-1)*.5, TZ=(x,y)=>{const[u,d]=bodyAt(P,y);return d*wz*Math.pow(Math.max(.02,1-Math.pow(Math.min(1,Math.abs(x)/(u*wx)),2.5)),.4);};
  const strip=(x,y0,y1,w,d,c)=>{const n=Math.ceil(Math.abs(y1-y0)/.07);for(let i=0;i<n;i++){const a=lerp(y0,y1,i/n),e=lerp(y0,y1,(i+1)/n),za=TZ(x,a),ze=TZ(x,e);T.push().tr(x,(a+e)/2,(za+ze)/2+.002).ry(Math.atan2(TZ(x-.01,a)-TZ(x+.01,a),.02)).rx(Math.atan2(ze-za,e-a));b.add('box',0,0,0,w,Math.hypot(e-a,ze-za)+.006,d,c,{b:.003});T.pop();}},on=(x,y,w,h,d,c,q)=>{T.push().tr(x,y,TZ(x,y)+.002).ry(Math.atan2(TZ(x-.01,y)-TZ(x+.01,y),.02)).rx(Math.atan2(TZ(x,y+.01)-TZ(x,y-.01),.02));b.add(q&&q.p||'box',0,0,0,w,h,d,c,q||{b:.004});T.pop();};
  T.push().sc(k.k||1); T.tr(0,bob-(o.sit?.4:0),0);
  // legs and shoes
  const sho=k.sho||0x2a2420,sole=sho===0xf2ece0?0xc9b9a0:0xf2ece0,lw=1+(bw-1)*.35;
  for(const s of [-1,1]){const f=a*s,kn=Math.max(0,Math.sin(ph*1+(s>0?0:PI)-.9))*.8*w; T.push().tr(s*.082*lw,.875,0).rx(o.sit?-1.5:-f);b.add('cap',0,-.2,0,.152*lw,.5,.166*lw,k.l,{g:0});T.tr(0,-.41,0).rx(o.sit?1.45:kn);b.add('leg',0,-.18,0,.149,.47,.158,k.l,{g:0});b.add('cyl',0,-.395,0,.118,.03,.124,dim(k.l,.82));
    b.add('box',0,-.436,.042,.104,.03,.262,sole,{b:.014,g:0});b.add('box',0,-.405,.0,.094,.072,.15,sho,{b:.03,g:.15});b.add('sph',0,-.412,.095,.098,.068,.15,sho,{g:.15});b.add('box',0,-.378,.062,.044,.012,.07,sole,{b:.005,g:0});T.pop();}
  b.add('cap',0,.895,0,.318*wx,.2,.215*Math.min(wz,1.25),k.l,{g:0});
  // the top: a shirt, or a coat over it
  T.push().tr(0,P.m,0).tr(0,br,0);b.add(B,0,0,0,wx,1,wz,k.t,{g:0,mode:k.pat&&!k.coat&&!k.apron&&!k.uni?19:0});T.pop();
  const lt=mixc(k.t,0xffffff,.22),dk=dim(k.t,.78),hd=!k.coat&&!k.uni&&(k.hood||k.top==='hoodie'),top=k.coat?'coat':k.uni?'uni':hd?'hoodie':k.top||(k.apron?'polo':'tee');
  if(top==='polo'||top==='shirt'||k.uni){ b.add('cyl',0,1.452,-.006,.118,.036,.118,lt);for(const s of[-1,1]){T.push().tr(s*.036,1.428,.070*Math.max(1,wz*.96)).ry(s*.42).rx(-.62).rz(s*.42);b.add('box',0,0,0,.070,.050,.014,lt,{b:.006});T.pop();} }
  if(top==='polo'){strip(0,1.40,1.27,.032,.010,lt);for(const y of[1.375,1.335,1.295])on(0,y,.011,.011,.018,0xfff6e3,{p:'sph',g:.4});}
  else if(top==='shirt'){strip(0,1.40,.84,.030,.010,lt);for(let i=0;i<5;i++)on(0,1.365-i*.115,.013,.013,.018,dk,{p:'sph',g:.3});on(.088,1.27,.07,.074,.01,lt);}
  else if(top==='tee')b.add('cyl',0,1.450,0,.120,.018,.118,dk);
  else if(top==='hoodie'){ /* a hood, a front pocket, cords and ribbed edges */
    if(k.hood)b.add('hnk',0,1.48,0,wx,1,Math.max(1,wz*.94),k.t,{g:0});else b.add('hdn',0,1.46,0,wx,1,Math.max(1,wz*.94),k.t,{g:0});if(!k.hood){b.add('sph',0,1.405,-.098*wz,.25,.19,.13,k.t,{g:0});b.add('sph',0,1.478,-.092*wz,.15,.07,.075,dk,{g:0});b.add('sph',0,1.335,-.112*wz,.13,.10,.07,k.t,{g:0});}
    const wr=bodyAt(P,.86);b.add('cyl',0,.842,0,wr[0]*2*wx*.985,.056,wr[1]*2*wz*1.0,dk,{g:0});for(let i=-7;i<=7;i++)on(i*.019*wx,.842,.004,.048,.010,dim(k.t,.62),{b:0});
    {const pc=mixc(k.t,0xffffff,.05);strip(0,1.06,.90,.15,.016,pc);for(const s of[-1,1]){strip(s*.090,.985,.90,.036,.016,pc);T.push().tr(s*.092,1.022,TZ(.092,1.022)+.008).ry(s*.42).rz(s*.50);b.add('box',0,0,0,.014,.105,.018,dk,{b:.004});T.pop();}on(0,1.062,.15,.007,.020,dk,{b:.002});}
    for(const s of[-1,1]){strip(s*.030,1.415,1.27-(s>0?.02:0),.010,.020,0xfff6e3);on(s*.030,1.262-(s>0?.02:0),.013,.024,.022,0xc9b48a,{b:.004,g:.5});on(s*.032,1.425,.018,.018,.024,0xc9d2d6,{p:'sph',g:.8});} }
  else if(top==='coat'){strip(0,1.41,.66,.014,.010,dk);for(let i=0;i<4;i++)on(.03,1.26-i*.13,.022,.022,.016,dim(k.t,.55),{p:'sph',g:.5});for(const s of[-1,1]){on(s*.046,1.36,.052,.11,.012,lt,{b:.01});on(s*.105,.93,.085,.02,.014,dk,{b:.006});}b.add('cyl',0,1.455,-.004,.150,.05,.144,k.scarf||lt,{g:0});}
  if(top!=='coat'&&!k.apron&&!k.uni)b.add('cyl',0,.835,0,.318*wx,.02,(B==='big'?.246:.222)*wz,dk);
  if(k.tag){on(-.088,1.285,.082,.044,.012,0xf0b51e,{b:.006,g:.3});on(-.088,1.285,.066,.012,.016,0xfff6e3,{b:.002});}
  if(k.apron){const ad=mixc(k.apron,ink,.24);T.push().tr(0,P.m+br,0);b.add((o.sit?'b':'a')+(B==='coa'?'tor':B),0,0,0,wx,1,wz,k.apron,{g:0});T.pop();
    for(const s of[-1,1]){T.push().tr(s*.074,1.40,TZ(.074,1.40)-.006).rx(-.62).rz(s*.12);b.add('box',0,0,0,.02,.125,.012,ad,{b:.004});T.pop();} b.add('cyl',0,1.0,-.004,bodyAt(P,1)[0]*2*wx*1.03,.022,bodyAt(P,1)[1]*2*wz*1.03,ad);
    if(o.sit)b.add('box',0,.965,.21*wz,.32*wx,.03,.26,k.apron,{b:.014});else{T.push().tr(0,.86,TZ(0,.86)+.018);b.add('box',0,0,0,.17,.1,.01,ad,{b:.012});b.add('box',0,-.004,.004,.158,.092,.01,mixc(k.apron,0xffffff,.1),{b:.01});b.add('box',0,0,.007,.006,.09,.008,ad,{b:0});T.pop();}
    b.add('sph',.07,1.27,TZ(.07,1.27)+.012,.034,.034,.012,0xd92f25);b.add('sph',.072,1.287,TZ(.07,1.287)+.012,.02,.01,.012,0x3f8a4c); }
  if(k.uni){ /* the guard's uniform follows the body in every pose */ const go=0xffcf4a,sh=mixc(k.t,0xffffff,.16);
    for(const s of[-1,1]){T.push().tr(s*.145*wx,1.41,0).rz(-s*.5);b.add('box',0,0,0,.1,.018,.09,0x18202b,{b:.005});b.add('box',s*.03,.012,0,.012,.008,.07,go,{b:.002,g:.7});T.pop();on(s*.1,1.215,.085,.022,.014,sh);on(s*.1,1.203,.014,.014,.022,go,{b:.004,g:.7});}
    for(const [y,l,w]of[[1.35,.10,.040],[1.26,.1,.046],[1.17,.09,.056]])on(0,y,w,l,.016,0x0d1116,{b:.004,g:.3});{T.push().tr(0,1.418,.088*Math.max(1,wz*.92)).rx(-.35);b.add('box',0,0,0,.046,.046,.026,0x0d1116,{b:.009,g:.3});T.pop();}on(0,1.29,.062,.012,.024,go,{b:.003,g:.8});
    T.push().tr(.1,1.3,TZ(.1,1.3)+.004).ry(.28);b.add('sph',0,0,0,.062,.068,.018,go,{g:.9});for(let i=0;i<5;i++){const q=i*1.2566+PI/2;b.add('sph',Math.cos(q)*.031,Math.sin(q)*.033,0,.022,.022,.016,go,{g:.9});}b.add('sph',0,0,.006,.03,.033,.014,0xc9d2d6,{g:.9});T.pop();
    T.push().tr(-.1,1.275,TZ(-.1,1.275)+.006).ry(-.28);b.add('box',0,0,0,.115,.042,.01,go,{b:.004,g:.7});b.add('box',0,0,.0055,.108,.036,.002,0xffffff,{t:Atlas.r.ugus,f:2,b:0});T.pop();
    T.push().tr(-.14,1.385,.1).rz(.12);b.add('box',0,0,0,.05,.075,.035,0x14181c,{b:.006,g:.4});b.add('cyl',-.015,.06,0,.01,.07,.01,0x14181c);b.add('sph',.012,.025,.018,.01,.01,.006,0xff4a3a,{e:.8});T.pop();
    const[bx,bz]=bodyAt(P,.86);b.add('cyl',0,.852,0,bx*2*wx*1.02,.04,bz*2*wz*1.0,0x3a2418,{g:.5});b.add('box',0,.852,bz*wz*1.0,.054,.046,.014,go,{b:.004,g:.9});b.add('box',0,.852,bz*wz+.006,.03,.024,.006,0x3a2418,{b:.002}); }
  // arms: the sleeve, the forearm and a proper hand
  const ax=(bodyAt(P,1.36)[0]-.018)*wx,fore=k.coat||hd?k.t:k.ls||k.s;
  for(const s of [-1,1]){const re=(o.reach&&s>0)?o.reach:0,car=o.carry?1:0; const wv=o.wave&&s>0; T.push().tr(s*(ax-.006),1.362,0).rz(wv?2.35+Math.sin((o.t||0)*11)*.16:s*.10).rx(wv?0:car?-.75:re?-1.45*re:a*s*.95);
    if(k.coat||hd)b.add('cap',0,-.135,0,.104,.35,.114,k.t,{g:0});else{const sm=k.pat&&!k.apron&&!k.uni?{g:0,mode:19}:{g:0};b.add('cap',0,-.15,0,.082,.32,.09,fore,{g:.1});b.add('slv',0,-.075,0,.112,.235,.126,k.t,sm);b.add('cyl',0,-.186,0,.115,.012,.129,k.top==='polo'?lt:dk);}
    if(k.uni){b.add('sph',s*.058,-.09,0,.014,.08,.07,0xffcf4a,{g:.4});b.add('sph',s*.062,-.09,0,.014,.056,.048,0xc93a2c,{g:.2});}
    T.tr(0,-.275,0).rz(wv?.35+Math.sin((o.t||0)*11)*.4:-s*.06).rx(wv?0:car?-.8:re?-.25:-.22-.25*w);b.add('leg',0,-.112,0,k.coat||hd?.104:.086,.275,k.coat||hd?.112:.094,fore,{g:.1});if(k.ls||k.coat||hd)b.add('cyl',0,-.232,0,hd?.082:.074,hd?.048:.03,hd?.088:.08,dim(fore,hd?.78:.88));T.push().tr(0,-.238,0);drawHand(b,s,k.s);T.pop();
    if(o.basket&&s<0){T.rx(.3);b.add('box',0,-.40,0,.22,.15,.32,0xc93a2a,{b:.02,g:.4});b.add('box',0,-.31,0,.015,.05,.26,ink);}T.pop();}
  // neck and head
  b.add('cap',0,1.482,-.006,k.wo?.086:.096,.19,k.wo?.090:.100,dim(k.s,.93),{g:0});
  T.push().tr(0,1.650,.008).rx(o.nod||0).ry(o.turn||0).sc(1.3);
  const S2=mixc(k.s,0x9a3420,.20),fat=bw>1.2?1.07:1; b.add('hed',0,0,0,fat,1,1,k.s,{g:.08});
  const E=(x,y,w,h,d,c,q)=>{T.push().tr(x*fat,y,HF(x,y)+(q&&q.z||0)).ry(Math.atan2(HF(x-.01,y)-HF(x+.01,y),.02)*.9);b.add('sph',0,0,0,w,h,d,c,q||{g:0});T.pop();};
  for(const s of [-1,1]){ b.add('sph',s*.0885*fat,-.010,-.006,.022,.050,.036,k.s,{g:0});b.add('sph',s*.0955*fat,-.010,-.002,.010,.028,.018,S2,{g:0});
    const n=s<0?'L':'R',F=(m,c,q)=>b.add(m,0,0,0,FCS*fat,FCS,FCS,c,q||{g:0});F('eye'+n,0xfffaf2);
    E(s*.0378,.0035,.0205,.0250,.007,k.e||(k.h===0xd6b476||k.h===0xb48a55?0x3f6f8a:0x4a2a18),{g:0,z:.0022});E(s*.0378,.0035,.0112,.0142,.006,0x120a0c,{g:0,z:.0042});E(s*.0378+.0038,.0088,.0058,.0066,.004,0xffffff,{g:0,e:.3,z:.0066});
    F((k.wo?'las':'lid')+n,ink);F('fol'+n,S2);
    {const x=s*.040*fat,y=.036;T.push().tr(x,y,0).rz(o.sad?s*-.30:0).sc(1).tr(-x,-y,0);b.add('brw'+n,0,k.wo?.0012:0,0,FCS*fat,FCS*(k.wo?1:1.0),FCS,dim(k.h===0xd9d5cc||k.h===0x9b9793?0x8a8682:k.h,.8),{g:0});T.pop();}
    if(k.g)b.add('box',s*.090*fat,.017,.050,.005,.006,.11,ink,{b:.002,g:0}); }
  // nose: a soft bridge, a small tip and the shade under it
  const nw=.031+((k.nw||.05)-.04)*.35,nh=.050+((k.nh||.052)-.044)*.25;b.add('nos',0,-.0165,HF(0,-.021)-.0005,nw,nh,.0262,mixc(k.s,0xc9603f,.07),{g:.05});for(const s of[-1,1])b.add('sph',s*nw*.21,-.0165-nh*.485,HF(0,-.039)+.0085,.0062,.0034,.0062,mixc(k.s,0x5a1c14,.55),{g:0});
  if(k.g)b.add('box',0,.006,.1165,.186,.080,.002,0xffffff,{t:Atlas.r.specs,f:2,b:0,mode:20,g:0});
  // mouth
  {const f=(n,c)=>b.add(n,0,0,0,FCS,FCS,FCS,c,{g:0}),ln=mixc(k.s,k.wo?0x9c2436:0x5a1a1a,.80);f(o.sad?'mts':'mth',ln);}
  if(k.be)b.add('brd',0,0,0,fat,1,1,dim(k.h,.92),{g:0,mode:18});
  if(k.mo||k.be)for(const s of[-1,1]){T.push().tr(s*.0155,-.0535,HF(.0155,-.0535)+.002).ry(s*.25).rz(s*1.22);b.add('cap',0,0,0,k.mo?.017:.011,.038,.014,dim(k.h,.9),{g:0});T.pop();}
  drawHair(b,k);
  if(k.st==='cap'&&!k.sh&&!k.tuque&&!k.hood)drawCap(b,k.hat||0x2f5f8a,k);
  if(k.sh){T.push().tr(0,.012,0);hat(b,k.sh,k);T.pop();}
  if(k.hood){b.add('hod',0,0,0,fat,1,1,k.t,{g:0});b.add('hrm',0,0,0,fat,1,1,mixc(k.t,0xffffff,.10),{g:0});}
  if(k.tuque){T.push().tr(0,.05,-.004).rx(-.10);b.add('cpd',0,0,0,.222,.122,.242,k.tuque,{g:0});b.add('cyl',0,.016,0,.232,.046,.252,mixc(k.tuque,0xfff6e3,.55),{g:0});b.add('sph',0,.14,0,.068,.068,.068,0xfff6e3,{g:0});T.pop();}
  T.pop(); T.pop();
}
