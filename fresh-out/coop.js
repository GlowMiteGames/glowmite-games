/* Fresh Out - playing with friends.
   Everyone keeps their own shop and their own save. A player opens their shop to friends, and up to three friends join with the five-letter code to help live.
   The owner's device (the host) runs the shop: customers, crew, the truck, the vans and the money. Friends get it about 10 times a second and send back where
   they stand and what they press. The host does what they press with its own copy of the shop (asMate), so nothing can get out of step.
   /api/room/CODE?g=fo only introduces the players. After that they connect straight to each other (WebRTC), or through the server when a network blocks that.
   While a friend helps, their own save is never written (save() does nothing). What they earn goes into it when they go back to their own shop.
   The room code is the only way in, so strangers never meet. Public servers could use the same messages later, with a list of open rooms instead of a code. */
'use strict';
(()=>{ /* everything here is private, so no name can clash with the rest of the game */
const COOP=/(^|\.)glowmitegames\.com$|\.workers\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&'WebSocket'in window;
const CO_MAX=4, CO_V=2; /* players in one shop (the server's FO_MATES is CO_MAX-1). CO_V: both sides need the same version of the messages */
/* friends are shown by a name from this list, never typed text. Sent as a number: only add at the end */
const FCOL=['#39e6c8','#ffa53a','#c58aff','#ffe14a'], FLOOK=[
  {s:0xe6b48f,h:0x3a2418,t:0x2fbfa5,l:0x2b3a55,st:'short',k:1,top:'hoodie',sho:0xf2ece0},{s:0x8a5636,h:0x1a1a1e,t:0xf08a2c,l:0x33363d,st:'pony',wo:1,k:.96,top:'tee',sho:0x2a2420},
  {s:0xf3cfb3,h:0xc9772a,t:0x9a6ad8,l:0x2b3a55,st:'bun',wo:1,k:.94,top:'hoodie',sho:0xf2ece0},{s:0xc98f66,h:0x2e1e16,t:0xf2c62c,l:0x3a3f46,st:'fade',k:1.02,top:'tee',sho:0x8a5a34}];
/* what a friend may do in the host's shop. Everything that spends the owner's money or changes the shop stays with the owner */
const CO_OK=new Set(['box','slot','spill','fix','thief','bin','gift','rack']), CO_HERE=new Set(['lift']);
/* what a friend earns for their own shop, in cents: a share of each item they stock, and a little for the odd jobs */
const CO_PAY={clean:500,fix:1000,thief:1500}, CO_SHARE=.06, coCap=s=>(10000+2500*(s?s.lv:1));
const RC='23456789ABCDEFGHJKMNPQRSTUVWXYZ', rnd1=()=>Math.random();

/* the owner's shop name is typed text. Friends only see it if it passes this check (the same list as Bug Basher FPS), or "Fresh Out" */
const r13=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ');
const BAD1=r13('cuhpx cuhx shpx spx fuvg phag avtt snttbg ovgpu juber fyhg cravf intvan chffl nffubyr onfgneq jnaxre ergneq cbea uvgyre qvyqb wvmm obbo oybjwbo unaqwbo phzfubg genaal jrgonpx crqbcuvy cnrqbcuvy zbyrfg fhvpvq xvyylbhefrys uragnv vaprfg encvfg obyybpx zbgures chgnva raphyr fnybcr pbaaneq craqrwb pnoeba zvreqn puvatn znevpba pnenyub fpurvf sbgmr nefpuybpu xhejn cvmqn oylng qvpxurnq pbpxfhpx wvunq ubybpnhfg nydnrqn pbpnva frkl'),BAD2=new Set(r13('shx shxre qvpx qvpxf pbpx pbpxf encr encre anmv anmvf urvy xxx xvxr fcvp puvax tbbx cnxv pbba qlxr snt sntf xlf frk nany nahf phz gvg gvgf gvggl nff nefr gjng jnax arteb avtn avtnf avt fynir crqb cnrqb zreqr chgn chgr iretn pbab phyb uher fhxn vfvf zrgu urebva cbeen ubr gubg zvys cvff penc cevpx pyvg frzra betl oqfz nqzva nqzvavfgengbe zbqrengbe zbq zbqf tybjzvgr tybjzvgrtnzrf bssvpvny fgnss flfgrz ubfg lbh'));
function rudeNm(s){s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');const leet=(x,one)=>x.toLowerCase().replace(/1/g,one).replace(/[0345789]/g,c=>({0:'o',3:'e',4:'a',5:'s',7:'t',8:'b',9:'g'})[c]).replace(/[^a-z]/g,''),W0=s.split(/[ _-]+/).filter(Boolean),W1=W0.slice();
 for(const w of W0)W1.push(...w.replace(/([a-z])([A-Z])/g,'$1 $2').split(/[ \d]+/).filter(Boolean),w.replace(/\d+/g,''));const all=W0.join('');if(W0.length>1&&all.length/W0.length<=2.5)W1.push(all);if(/1488/.test(all))return true;
 for(const w of W1)for(const one of['i','l']){const x=leet(w,one);for(const y of[x,x.replace(/(.)\1{2,}/g,'$1$1'),x.replace(/(.)\1{2,}/g,'$1'),x.replace(/(.)\1+/g,'$1')]){if(BAD2.has(y)&&(y==x||y.length>2))return true;for(const b of BAD1)if(y.includes(b))return true}}
 return BAD2.has(leet(all,'i'))}
const safeNm=s=>{s=String(s||'').slice(0,16);return !s||rudeNm(s)?'Fresh Out':s;};

const NET={on:0,host:1,guest:0,code:'',uid:'',id:0,links:[],mates:[],ws:null,tries:0,q:0,lastQ:0,msg:'',earn:0,hnk:0,dir:[0,0,-1],parts:{}};
const coGuest=()=>(NET.on&&NET.guest)||!!NET.vis, coHost=()=>NET.on&&!NET.guest, coIn=()=>NET.on;
const nmOk=v=>stClean(v)[0]||'Friend', myName=()=>{const w=HOME||S;return stClean(w.frnm)[0]||stClean(w.name)[0]||'Fresh Out';}, nkOf=q=>q&&typeof q.nk==='string'?q.nk:'Friend', mate=id=>NET.mates.find(q=>q.id==id);
const rid=()=>{let s='';for(let i=0;i<12;i++)s+='abcdefghjkmnpqrstuvwxyz23456789'[rnd1()*31|0];return s;}, newCode=()=>{let s='';for(let i=0;i<5;i++)s+=RC[rnd1()*RC.length|0];return s;};
const now2=()=>performance.now()/1000;

/* ---------- connection (the same way as Bug Basher FPS) ---------- */
const PEER={iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]};
function wsOpen(){ const n=NET,w=n.ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+n.code+'?g=fo');
  w.onopen=()=>{if(n.ws===w)w.send(JSON.stringify({t:'hi',role:n.host?'host':'mate',id:n.uid,s:n.id}));};
  w.onmessage=e=>{if(n.ws!==w||e.data==='q')return;let m;try{m=JSON.parse(e.data);}catch(_){return;}wsMsg(m);};
  w.onclose=()=>{if(n.ws!==w||!n.on)return;n.ws=null;n.tries=(n.tries||0)+1;const up=n.links.some(l=>l.up);if(n.tries>(up?40:6))return up?0:coLost('Lost the connection.');clearTimeout(n.rt);n.rt=setTimeout(()=>{if(n.on&&!n.ws)wsOpen();},Math.min(8000,700*n.tries));}; }
setInterval(()=>{if(NET.on&&NET.ws&&NET.ws.readyState===1)NET.ws.send('p');},25000);
function wsMsg(m){ const n=NET;
  if(m.t==='hi'){n.tries=0;n.id=m.s;n.ok=1;if(!n.host&&!n.links.length)addLink(0,'host');if(!n.host)toHost({k:'nm',nk:myName(),v:CO_V});coPanelUp();return;}
  if(m.t==='taken'){n.code=newCode();n.ws=null;return wsOpen();}
  if(m.t==='nohost')return n.links.some(l=>l.up)?0:n.links.length?(n.ws=null,n.tries++<12?(n.rt=setTimeout(()=>{if(n.on&&!n.ws)wsOpen();},1500)):coGone()):coLost('No shop with that code. Check it with your friend.');
  if(m.t==='full')return coLost('That shop already has 4 players.');
  if(m.t==='kick')return coLost('Your friend closed your spot.');
  if(m.t==='busy')return n.links.some(l=>l.up)?0:coLost('Playing with friends is very busy today. Please try again later.');
  if(m.t==='join'&&n.host){let l=n.links.find(q=>q.s===m.s);if(l&&l.id!==m.id){if(l.up)return wsSend({t:'kick',s:m.s,why:'full'});dropLink(m.s);}l=n.links.find(q=>q.s===m.s);if(l){l.gone=0;if(!l.up)offer(l);return;}l=addLink(m.s,m.id);offer(l);return;}
  if(m.t==='left'&&n.host){const l=n.links.find(q=>q.s===m.s);if(l){l.gone=1;if(!l.up)l.dropT=8;}return;}
  if(m.t==='gone'&&!n.host){const l=n.links[0];if(l&&!l.up)l.dropT=12;return;}
  if(m.t==='m'){const l=n.links.find(q=>q.s===(n.host?m.s:0));if(l&&m.d)m.d.k==='sig'?onSig(l,m.d.d):onPart(l,m.d);} }
const wsSend=o=>{if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(o));};
function addLink(s,id){ const l={s,id,up:0,pc:null,r:null,f:null,seen:now2()};NET.links.push(l);if(NET.host)addMate(s);return l; }
function mkPc(l){ if(l.pc)try{l.pc.close();}catch(e){} l.up=0;if(!window.RTCPeerConnection)return null;let pc;try{pc=new RTCPeerConnection(PEER);}catch(e){return null;} l.pc=pc;l.ice=[];
  pc.onicecandidate=e=>{if(e.candidate&&l.pc===pc)sig(l,{c:e.candidate.toJSON()});};
  pc.onconnectionstatechange=()=>{if(l.pc!==pc)return;const st=pc.connectionState;if(st==='failed'||st==='closed'){l.up=0;if(!NET.ws)l.dropT=8;else if(NET.host&&NET.on&&!l.gone&&(l.re=(l.re||0)+1)<4)setTimeout(()=>{if(l.pc===pc&&NET.on)offer(l);},1500);else if(l.gone)l.dropT=6;}}; return pc; }
function wire(l,c){ l[c.label]=c;c.onopen=()=>{if(l.r&&l.f&&l.r.readyState==='open'&&l.f.readyState==='open'){l.up=1;l.dropT=0;}};c.onclose=()=>{if(l[c.label]===c){l.up=0;if(l.gone)l.dropT=4;}};c.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}onPart(l,m);}; }
const sig=(l,d)=>wsSend(NET.host?{t:'m',s:l.s,d:{k:'sig',d}}:{t:'m',d:{k:'sig',d}});
async function offer(l){ const pc=mkPc(l);if(!pc)return;wire(l,pc.createDataChannel('r'));wire(l,pc.createDataChannel('f',{ordered:false,maxRetransmits:0}));try{await pc.setLocalDescription(await pc.createOffer());sig(l,{o:pc.localDescription.sdp});}catch(e){} }
async function onSig(l,d){ try{ if(d.o&&!NET.host){const pc=mkPc(l);if(!pc)return;pc.ondatachannel=e=>wire(l,e.channel);await pc.setRemoteDescription({type:'offer',sdp:d.o});const q=l.ice;l.ice=null;await pc.setLocalDescription(await pc.createAnswer());sig(l,{a:pc.localDescription.sdp});for(const c of q)pc.addIceCandidate(c).catch(()=>{});}
  else if(d.a&&NET.host&&l.pc){const pc=l.pc;await pc.setRemoteDescription({type:'answer',sdp:d.a});const q=l.ice;l.ice=null;for(const c of q||[])pc.addIceCandidate(c).catch(()=>{});}
  else if(d.c&&l.pc){if(l.ice)l.ice.push(d.c);else l.pc.addIceCandidate(d.c).catch(()=>{});} }catch(e){} }
/* big messages (the whole shop) go in parts: the server takes at most 24,000 characters, and some browsers less over WebRTC */
const PART=15000;
function send(l,o,fast){ let s=JSON.stringify(o); if(s.length>PART){ if(fast)return; const id=++NET.q,n=Math.ceil(s.length/PART); for(let j=0;j<n;j++)sendRaw(l,JSON.stringify({k:'pc',i:id,n,j,s:s.slice(j*PART,(j+1)*PART)}),0); return; } sendRaw(l,s,fast); }
function sendRaw(l,s,fast){ const c=fast?l.f:l.r; if(l.up&&c&&c.readyState==='open'){if(fast&&c.bufferedAmount>60000)return;try{c.send(s);return;}catch(e){}} if(l.up&&fast)return; if(NET.ws&&NET.ws.readyState===1)NET.ws.send('{"t":"m",'+(NET.host?'"s":'+l.s+',':'')+'"d":'+s+'}'); }
const toAll=(o,fast)=>{for(const l of NET.links)send(l,o,fast);}, toHost=(o,fast)=>{if(NET.links[0])send(NET.links[0],o,fast);};
function onPart(l,m){ if(!m||typeof m!=='object')return; if(m.k!=='pc')return onNet(l,m); const P2=NET.parts; if(!(m.n>0&&m.n<200&&m.j>=0&&m.j<m.n&&typeof m.s==='string'))return; const q=P2[l.s+':'+m.i]||(P2[l.s+':'+m.i]={n:m.n,got:0,a:[],t:now2()}); if(q.a[m.j]==null){q.a[m.j]=m.s;q.got++;}
  for(const k in P2)if(now2()-P2[k].t>20)delete P2[k]; if(q.got<q.n)return; delete P2[l.s+':'+m.i]; let o;try{o=JSON.parse(q.a.join(''));}catch(e){return;} onNet(l,o); }

/* ---------- starting and ending ---------- */
function coReset(){ Object.assign(NET,{on:0,host:1,guest:0,id:0,links:[],mates:[],ws:null,tries:0,q:0,lastQ:0,parts:{},full:0,snapT:0}); }
function coStart(host,code){ coEnd(true); if(host)setTimeout(()=>{frRoom(NET.code);},500); Object.assign(NET,{on:1,host,guest:0,code:code||newCode(),uid:rid(),id:host?0:9,ok:0,mates:[],links:[],ws:null,tries:0,q:0,lastQ:0,parts:{},full:0,earn:0,msg:''}); wsOpen(); coPanel(); }
function coEnd(quiet){ const n=NET;if(!n.on)return; if(n.host){frRoom(null);toAll({k:'bye'});for(const q of n.mates.slice())mateGone(q);}else toHost({k:'bye'}); n.on=0;clearTimeout(n.rt);const w=n.ws,L=n.links;n.ws=null;
  setTimeout(()=>{try{if(w)w.close();}catch(e){}for(const l of L)try{if(l.pc)l.pc.close();}catch(e){}},150);
  const was=n.guest; n.links=[];n.mates=[];n.host=1;n.guest=0;n.id=0; coTagsClear(); coHud(); if(was)guestHome(quiet); }
function coLost(msg){ const g=NET.guest; NET.msg=msg; coEnd(); if(!g&&playing)UI.toast(msg,'warn'); if(g)setTimeout(()=>UI.toast(msg,'warn'),400); if(ovKind==='friends')coPanel(); }
function coGone(){ coLost('Your friend closed their shop.'); }
function dropLink(s){ const n=NET,i=n.links.findIndex(l=>l.s===s);if(i<0)return;const l=n.links[i];n.links.splice(i,1);try{if(l.pc)l.pc.close();}catch(e){} const q=mate(s);if(q){mateGone(q);n.mates.splice(n.mates.indexOf(q),1);if(playing)coNote(nkOf(q)+' went back to their shop',FCOL[q.id%4]);} roster();coPanelUp(); }
function coKick(s){ if(!NET.host)return; const l=NET.links.find(q=>q.s===s);if(l)send(l,{k:'bye',why:'kick'});wsSend({t:'kick',s});dropLink(s); }

/* ---------- the host: friends in your shop ---------- */
function addMate(s){ let q=mate(s);if(q)return q; q={id:s,nk:0,in:{d:0,tk:0,f:0,tf:0,dr:0,dir:[0,0,-1]},p:{x:-3.3,z:6.2,yaw:PI,pitch:0,hold:null,reg:false,place:0,vx:0,vz:0,bob:0,gy:0,till:0},g:{actT:0,prog:0,streak:0,mopS:null,mopT:-9},
    x:-3.3,z:6.2,yaw:PI,ph:0,sp:0,seen:now2(),fx:[],earn:0,v:0}; NET.mates.push(q); return q; }
/* a friend who leaves puts down what they carry, so no box is lost */
function mateGone(q){ const h=q.p.hold; if(h&&playing&&!coGuest()){const o={...h,x:q.p.x,y:0,z:q.p.z,r:0};collide(o,.26);S.boxes.push(o);dirty=true;} q.p.hold=null; }
function roster(){ if(NET.host)toAll({k:'ro',pl:[[0,myName()],...NET.mates.filter(q=>q.v).map(q=>[q.id,q.nk])]}); }
/* do something as a friend: the player object and the press state are theirs for a moment, and the sounds and messages go to them */
const MK=['x','z','yaw','pitch','hold','reg','place','vx','vz','bob','gy','till'];
function asMate(q,f){ const keep={},g={actT,prog,streak,mopS,mopT}; for(const k of MK){keep[k]=P[k];P[k]=q.p[k];} ({actT,prog,streak,mopS,mopT}=q.g); NET.quiet=q;
  try{f();}catch(e){console.error(e);} finally{NET.quiet=null;for(const k of MK){q.p[k]=P[k];P[k]=keep[k];}q.g={actT,prog,streak,mopS,mopT};({actT,prog,streak,mopS,mopT}=g);} }
function mateStep(q,dt){ const I=q.in; q.p.x=q.x;q.p.z=q.z;q.p.yaw=q.yaw;q.p.pitch=q.pitch||0;
  asMate(q,()=>{ if(I.dr){I.dr=0;if(P.hold)drop();} const want=I.d||I.f||I.tk||I.tf,t=want?look([P.x,1.62,P.z],I.dir):null,ok=t&&CO_OK.has(t.k)&&!(t.k==='slot'&&phPack(t));
    if(I.d||I.f){ if(ok){const h=P.hold&&{p:P.hold.p,n:P.hold.n};primary(t,!!I.f,dt);if(h&&t.k==='slot'){const n=h.n-(P.hold?P.hold.n:0);if(n>0)mateEarn(q,Math.round((S.price[h.p]||PR[h.p].mkt)*CO_SHARE*n));}}else prog=0; I.f=0; }
    else { prog=0; if((I.tk||I.tf)&&ok)takeStep(t,!!I.tf,dt); I.tf=0; } }); }
function mateEarn(q,c){ if(c>0)q.earn+=c; }
const coHolds=()=>coHost()?NET.mates.filter(q=>q.p.hold).map(q=>({...q.p.hold,x:q.p.x,y:0,z:q.p.z,r:0})):[];

/* ---------- what the host sends ---------- */
const PH=['prep','open','closing','night'];
let pid=0; const pidOf=c=>c._n||(c._n=++pid);
/* how each customer looks goes once to each friend, over the channel that never drops a message */
function newLooks(l){ const L={}; let n=0; l.sent=l.sent||new Set(); for(const c of people){ if(c.dead)continue; const id=pidOf(c); if(l.sent.has(id))continue; l.sent.add(id); L[id]=[c.look,c.reg&&c.reg.id||'']; n++; } if(l.sent.size>400)l.sent=new Set(people.map(pidOf)); return n?L:null; }
const r2=(v,k)=>Math.round(v*k);
function coSnap(){ const pe=[]; for(const c of people){ if(c.dead)continue; const id=pidOf(c);
    pe.push(id,r2(c.x,50),r2(c.z,50),r2(c.yaw||0,100),r2((c.ph||0)%62.8,10),r2(c.sp||0,100),(c.basket&&c.cart.length&&!c.thief?1:0)|(c.thief?2:0)|(c.bag?8:0)|(c.st==='out'?16:0)|(c.st==='pick'?32:0)|(c.wv>clock?64:0)|(c.st==='run'?128:0)|((c.reach||0)>.3?256:0)|(c.st==='queue'?512:0)); }
  const sf={}; for(const k in staff){const c=staff[k];sf[k]=[r2(c.x,50),r2(c.z,50),r2(c.yaw||0,100),r2((c.ph||0)%62.8,10),r2(c.sp||0,100),(c.br?1:0)|(c.mop?2:0)|((c.reach||0)>.3?4:0)|(c.wv>clock?8:0),c.hold?c.hold.p:'',c.hold?holds(c).length:0,c.tl||0,r2(c.rs||0,10),r2(c.sk||0,10)];}
  const dv={}; for(const k in dvV){const c=dvV[k];dv[k]=[r2(c.x,50),r2(c.z,50),c.st,r2(c.ph||0,10),r2(c.yaw||0,100),r2(c.v||0,10),c.wv>clock?1:0];}
  const m=[[0,myName(),r2(P.x,50),r2(P.z,50),r2(P.yaw,100),r2(P.bob%62.8,10),r2(Math.min(1,Math.hypot(P.vx,P.vz)/3),100),P.hold?P.hold.p:'',P.reg?1:0],...NET.mates.filter(q=>q.v).map(q=>[q.id,q.nk,r2(q.x,50),r2(q.z,50),r2(q.yaw,100),r2(q.ph%62.8,10),r2(q.sp,100),q.p.hold?q.p.hold.p:'',0])];
  return{k:'s',q:++NET.q,t:Math.round(S.t*10)/10,ph:PH.indexOf(S.phase),c:S.cash,r:Math.round(S.rating*100)/100,lv:S.lv,xp:S.xp,dy:S.day,hp:S.hp||0,pe,sf,dv,
    tk:truck?[r2(truck.x,50),r2(truck.z,50),truck.st,r2(truck.op||0,100),truck.cl?1:0]:0,or:orders.length,m,pa:!!paused}; }
/* the slow part: shelves, boxes, spills and the rest of the shop, when something changed */
const coWorld=()=>({k:'w',sl:S.sl,b:S.boxes,sp:S.spills,br:S.broken,bk:S.bk,st:S.store,dv:S.dv,d:S.d,tr:S.tr,dy:S.dy,wk:S.wk,ph:S.ph,sea:S.sea});
function coFull(){ const o={...S}; delete o.pend; return{k:'full',S:o,nm:S.name}; }
let ntA=0,ntW=0,ntF=0;
function hostTick(dt){ const n=NET,t=now2();
  for(const q of n.mates){ const aw=t-q.seen>4; if(aw&&!q.away){q.away=1;} else if(!aw)q.away=0; }
  ntA-=dt; if(ntA>0)return; ntA=1/10; if(!n.mates.some(q=>q.v))return;
  const base=coSnap(); n.tk=(n.tk||0)+1; ntW-=.1; ntF-=.1;
  const full=ntF<=0?(ntF=6,JSON.stringify(coFull())):null, fs=full&&full!==n.lastFull; if(fs)n.lastFull=full;
  const w=(n.wd||ntW<=0)?(ntW=1,n.wd=0,coWorld()):null;
  for(const l of n.links){ const q=mate(l.s); if(!q||!q.v)continue;
    if(!q.got){q.got=1;l.sent=new Set();send(l,coFull());send(l,coWorld());}
    else{ if(fs)send(l,JSON.parse(full)); if(w)send(l,w); }
    { const L=newLooks(l); if(L)send(l,{k:'lk',L}); }
    send(l,{...base,y:{h:q.p.hold,pr:Math.round((q.g.prog||0)*100)/100,e:q.earn,pl:q.p.place>0?1:0}},1);
    if(q.fx.length){send(l,{k:'fx',a:q.fx.splice(0,20)});} } }

/* ---------- the friend: someone else's shop on your screen ---------- */
let HOME=null;
function guestJoin(code){ if(!COOP)return; if(playing){save();HOME=loadSave()||S;}else HOME=loadSave(); if(!HOME){UI.toast('Open your own shop first, then you can help friends','warn');return;} coStart(false,code); NET.guest=1; NET.earn=0; NET.full=0; NET.jT=now2(); }
/* the first copy of the friend's shop arrived: walk in through their door */
function guestIn(o){ const first=!NET.full; S=o.S; S.name=safeNm(o.nm); NET.full=1;
  if(first){ zoneReset();MV.on=false;MV.f=null;refreshSeason();applyStyle();$('title').hidden=true;UI.close();ovKind=null;queue=[];cart={};signOp=null;signT=0;
    people=[];clearTills();truck=null;orders=[];staff={};pid=0;buildColliders();dvReset();dvCols();resetTown();
    P.x=-3.3;P.z=6.6;P.yaw=PI;P.pitch=-.05;P.vx=P.vz=0;P.hold=null;P.reg=false;playing=true;paused=false;$('hud').classList.add('on');$('dot').hidden=false;UI.mode();UI.reg();dirty=townDirty=true;
    UI.banner(safeNm(o.nm),'You are helping in a friend\'s shop'); Ctl.lock(); }
  else { const lay=JSON.stringify([S.fx,S.pos,S.up,S.style,S.paint,S.own]); if(lay!==NET.lay){buildColliders();applyStyle();dvCols();townDirty=true;} }
  NET.lay=JSON.stringify([S.fx,S.pos,S.up,S.style,S.paint,S.own]); dirty=true; coHud(); }
function guestWorld(w){ if(!NET.full)return; for(const [a,b]of[['sl','sl'],['b','boxes'],['sp','spills'],['br','broken'],['bk','bk'],['st','store'],['dv','dv'],['d','d'],['tr','tr'],['dy','dy'],['wk','wk'],['ph','ph'],['sea','sea']])if(a in w)S[b]=w[a]; if(!Array.isArray(S.boxes))S.boxes=[]; if(!Array.isArray(S.spills))S.spills=[]; if(!Array.isArray(S.store))S.store=[]; dirty=true; }
const okLook=k=>{const o={};if(!k||typeof k!=='object')return randLook();for(const a in k){const v=k[a];if(typeof v==='number'&&isFinite(v))o[a]=v;else if(typeof v==='boolean')o[a]=v;else if(typeof v==='string'&&/^[a-z]{1,10}$/.test(v))o[a]=v;}return o;};
function guestSnap(m){ const n=NET; if(!n.full||m.q<=n.lastQ)return; n.lastQ=m.q; n.snapT=now2();
  S.t=+m.t||S.t;S.phase=PH[m.ph]||S.phase;S.cash=m.c;S.rating=m.r;S.lv=m.lv;S.xp=m.xp;S.day=m.dy;S.hp=m.hp; n.hpaused=!!m.pa;
  /* customers */ const seen=new Set(),A=m.pe||[],byId=n.pb||(n.pb=new Map());
  for(let i=0;i+6<A.length;i+=7){ const id=A[i],f=A[i+6]; seen.add(id); let c=byId.get(id); const lk=(n.looks||{})[id];
    if(c&&c.nolk&&lk){c.look=lk[0];c.nolk=0;}
    if(!c){c={_n:id,nolk:!lk,x:A[i+1]/50,z:A[i+2]/50,yaw:A[i+3]/100,ph:A[i+4]/10,sp:0,v:1.4,cart:[],st:'in',look:lk?lk[0]:randLook(),basket:true};const rg=lk&&lk[1]&&FOLK.find(q=>q.id===lk[1]);if(rg)c.reg={id:rg.id,n:rg.n,job:rg.job};byId.set(id,c);}
    c.tx=A[i+1]/50;c.tz=A[i+2]/50;c.tyaw=A[i+3]/100;c.tph=A[i+4]/10;c.sp=A[i+5]/100; c.cart.length=f&1?1:0;c.basket=!!(f&1)||!(f&2);c.thief=!!(f&2);c.bag=!!(f&8);c.st=f&128?'run':f&16?'out':f&32?'pick':f&512?'queue':'in';if(f&64)c.wv=clock+.5;c.reach=f&256?.8:0; }
  for(const [id]of byId)if(!seen.has(id))byId.delete(id); people=[...byId.values()];
  /* crew */ for(const k in staff)if(!(k in(m.sf||{})))delete staff[k];
  for(const k in m.sf||{}){ if(!CLOOK[k]&&k!=='temp')continue; const a=m.sf[k]; let c=staff[k]; if(!c){c=staff[k]=mkStaff(k);c.x=a[0]/50;c.z=a[1]/50;}
    c.tx=a[0]/50;c.tz=a[1]/50;c.tyaw=a[2]/100;c.sp=a[4]/100;c.br=!!(a[5]&1);c.mop=!!(a[5]&2);c.reach=a[5]&4?.8:0;if(a[5]&8)c.wv=clock+.5; c.hold=a[6]&&PR[a[6]]?{p:a[6],n:PR[a[6]].box}:null;c.more=c.hold?[...Array(Math.max(0,Math.min(5,(a[7]|0)-1)))].map(()=>({p:a[6],n:1})):[];c.tl=a[8]|0;c.rs=a[9]/10;c.sk=a[10]/10; }
  /* the truck and the vans */ if(m.tk){if(!truck)truck={x:m.tk[0]/50,z:m.tk[1]/50,v:0};truck.tx=m.tk[0]/50;truck.z=m.tk[1]/50;truck.st=m.tk[2];truck.op=m.tk[3]/100;truck.cl=m.tk[4];}else truck=null;
  orders.length=Math.min(60,m.or|0); for(let i=0;i<orders.length;i++)if(!orders[i])orders[i]={p:'apple',n:1,t:3};
  if(dvAny()){if(!dvV.bike)dvReset();for(const k in m.dv||{}){const c=dvV[k],a=m.dv[k];if(!c)continue;c.tx=a[0]/50;c.z=a[1]/50;c.st=a[2];c.ph=a[3]/10;c.yaw=a[4]/100;c.v=a[5]/10;if(a[6])c.wv=clock+.5;if(Math.abs(c.x-c.tx)>6)c.x=c.tx;}dvCols();}
  /* everyone else in the shop */ const ids=new Set(); n.others=n.others||{};
  for(const a of m.m||[]){ if(a[0]===n.id)continue; ids.add(a[0]); const q=n.others[a[0]]||(n.others[a[0]]={x:a[2]/50,z:a[3]/50,yaw:a[4]/100,ph:0}); q.id=a[0];q.nk=nmOk(a[1]);q.tx=a[2]/50;q.tz=a[3]/50;q.tyaw=a[4]/100;q.sp=a[6]/100;q.hold=a[7]&&PR[a[7]]?a[7]:'';q.reg=a[8]; }
  for(const id in n.others)if(!ids.has(+id))delete n.others[id];
  /* you */ const y=m.y||{}; const had=!!P.hold; P.hold=y.h&&PR[y.h.p]?y.h:null; prog=+y.pr||0; if(y.pl)P.place=1; if(had!==!!P.hold)UI.mode(); if(y.e>n.earn){UI.pop('+'+$m(y.e-n.earn));n.earn=y.e;} if(y.e!=null)n.earn=y.e; coHud(); }
/* between messages things glide to where the host last saw them */
function guestStep(dt){ clock+=dt; stepTown(dt); nyStep(dt); const k=1-Math.exp(-dt*10),ang=(a,b)=>{let d=b-a;while(d>PI)d-=PI*2;while(d<-PI)d+=PI*2;return a+d*k;};
  for(const c of [...people,...Object.values(staff)]){ if(c.tx==null)continue; if(Math.hypot(c.tx-c.x,c.tz-c.z)>3){c.x=c.tx;c.z=c.tz;} c.x=lerp(c.x,c.tx,k);c.z=lerp(c.z,c.tz,k);c.yaw=ang(c.yaw||0,c.tyaw||0);c.ph=(c.ph||0)+dt*1.4*5.2*(c.sp||0); if(c.say&&(c.sayT-=dt)<=0)c.say=null; }
  if(truck&&truck.tx!=null)truck.x=lerp(truck.x,truck.tx,k); for(const v of Object.values(dvV))if(v.tx!=null)v.x=lerp(v.x,v.tx,k);
  for(const q of Object.values(NET.others||{})){ if(Math.hypot(q.tx-q.x,q.tz-q.z)>4){q.x=q.tx;q.z=q.tz;} q.x=lerp(q.x,q.tx,k);q.z=lerp(q.z,q.tz,k);q.yaw=ang(q.yaw,q.tyaw);q.ph+=dt*8*q.sp; } }
/* what the friend sends: where they are, where they look and what they hold down */
function guestDir(){ let d=R.ray(.5,.5),t=look(eye(),d); if(!t&&body.classList.contains('touch'))for(const [x,y]of[[.5,.6],[.44,.5],[.56,.5],[.5,.4],[.5,.7]]){const q=R.ray(x,y);t=look(eye(),q);if(t){d=q;break;}} return d; }
function guestTick(dt){ const n=NET; if(!n.full){ if(now2()-(n.jT||0)>25&&!n.full)coLost('Could not reach your friend\'s shop.'); return; }
  ntA-=dt; if(ntA>0)return; ntA=1/15; const d=guestDir(),K=playing&&!paused&&!P.reg;
  toHost({k:'u',a:[r2(P.x,50),r2(P.z,50),r2(P.yaw,200),r2(P.pitch,200),r2(d[0],1000),r2(d[1],1000),r2(d[2],1000),(K&&Ctl.down?1:0)|(K&&Ctl.take?2:0),r2(Math.min(1,Math.hypot(P.vx,P.vz)/3),100)]},1);
  if(now2()-(n.snapT||now2())>8&&n.links[0]&&!n.links[0].up&&!n.ws)coGone(); }
const coAct=e=>{ if(NET.full)toHost({k:'a',e,a:guestDir().map(v=>r2(v,1000)),x:r2(P.x,50),z:r2(P.z,50)}); };
/* back to your own shop, with what you earned */
function guestHome(quiet){ const e=Math.max(0,Math.min(NET.earn|0,1e7)); NET.full=0; NET.others={}; NET.pb=null; NET.looks=null; if(!HOME){toTitle();return;} S=HOME;HOME=null;
  const d=dkey(); if(!S.help||S.help.d!==d)S.help={d,n:0}; const got=Math.max(0,Math.min(e,coCap(S)-S.help.n)); S.help.n+=got; S.cash+=got; if(S.d)S.d.other=(S.d.other||0)+got; S.tr.helped=(S.tr.helped||0)+(e>0?1:0);
  MV.on=false;MV.f=null;zoneReset();refreshSeason();applyStyle();P.hold=null;P.reg=false;resetWorld();P.x=-1.2;P.z=7.5;P.yaw=PI;P.pitch=-.12;P.vx=P.vz=0;playing=true;paused=false;$('hud').classList.add('on');UI.mode();UI.reg();dirty=townDirty=true;save();
  if(!quiet||got)UI.banner('Back in your shop',got?'You earned '+$m(got)+' helping your friend'+(got<e?' (that is today\'s most)':''):'Your shop waited for you'); }

/* ---------- messages ---------- */
function onNet(l,m){ const n=NET; l.seen=now2(); l.dropT=0;
  if(n.host){ const q=mate(l.s); if(!q)return; q.seen=now2();
    if(m.k==='nm'){ if(m.v!==CO_V){send(l,{k:'bye',why:'old'});return;} q.nk=nmOk(m.nk); if(!q.v){q.v=1;if(playing){Snd.ding();coNote(nkOf(q)+' joined your shop',FCOL[q.id%4]);}} roster(); coPanelUp(); }
    else if(m.k==='u'&&Array.isArray(m.a)&&q.v){ const a=m.a.map(Number); if(a.some(v=>!isFinite(v)))return; q.x=a[0]/50;q.z=a[1]/50;q.yaw=a[2]/200;q.pitch=clamp(a[3]/200,-1.4,1.3);q.in.dir=norm3([a[4],a[5],a[6]]);q.in.d=a[7]&1;q.in.tk=a[7]&2?1:0;q.sp=clamp(a[8]/100,0,1);q.ph+=q.sp*.5; const o={x:q.x,z:q.z};collide(o);q.x=o.x;q.z=o.z; }
    else if(m.k==='a'&&q.v){ if(Array.isArray(m.a))q.in.dir=norm3(m.a.map(Number)); if(isFinite(m.x)){q.x=m.x/50;q.z=m.z/50;} if(m.e==='f')q.in.f=1;else if(m.e==='tf')q.in.tf=1;else if(m.e==='dr')q.in.dr=1; }
    else if((m.k==='ch'||m.k==='qc')&&q.v){ if(!chatRate(q))return; const o=chatIn(q.id,m); if(o)for(const k of NET.links)if(k.s!==l.s)send(k,o); }
    else if(m.k==='bye'){ l.up=0; dropLink(l.s); }
    return; }
  if(m.k==='lk'&&m.L&&typeof m.L==='object'){ n.looks=n.looks||{}; for(const id in m.L){const v=m.L[id];if(!Array.isArray(v))continue;n.looks[id]=[okLook(v[0]),typeof v[1]==='string'?v[1]:''];} return; }
  if(m.k==='full')guestIn(m); else if(m.k==='w')guestWorld(m); else if(m.k==='s')guestSnap(m);
  else if(m.k==='fx'&&Array.isArray(m.a))for(const f of m.a){ if(f[0]==='s'&&typeof Snd[f[1]]==='function'&&!/^(init|load|music|p)$/.test(f[1]))Snd[f[1]](...(Array.isArray(f[2])?f[2].filter(v=>typeof v==='number'):[])); else if(f[0]==='t'&&typeof f[1]==='string'&&!rudeNm(f[1]))UI.toast(f[1].slice(0,90),f[2]==='good'||f[2]==='warn'?f[2]:''); }
  else if((m.k==='ch'||m.k==='qc')&&Number.isInteger(m.id)&&m.id!==n.id)chatIn(m.id,m);
  else if(m.k==='ro'&&Array.isArray(m.pl)){ const was=new Set((n.ro||[]).map(q=>q.id)),had=!!n.ro; n.ro=m.pl.filter(a=>Array.isArray(a)).map(([id,nk])=>({id:id|0,nk:nmOk(nk)})); if(had)for(const q of n.ro)if(!was.has(q.id)&&q.id!==n.id)coNote(nkOf(q)+' joined the shop',FCOL[q.id%4]); coPanelUp(); }
  else if(m.k==='bye'){ if(m.why==='kick')coLost('Your friend closed your spot.');else if(m.why==='old')coLost('Your friend has a newer version of Fresh Out. Reload the page and try again.');else coGone(); } }
const norm3=d=>{const l=Math.hypot(...d)||1;return d.map(v=>v/l);};

/* every frame while friends are connected */
function coTick(dt){ const n=NET; if(!n.on)return; const t=now2();
  for(const l of n.links.slice())if(l.dropT>0&&(l.dropT-=dt)<=0){ if(n.host)dropLink(l.s); else return coGone(); }
  /* the shop doesn't stop for one player's menu or tablet while friends are in it */
  if(paused&&playing){ if(n.guest){if(n.full)guestStep(dt);} else if(n.mates.some(q=>q.v))step(dt); }
  if(n.host)hostTick(dt); else guestTick(dt); coTags(); }


/* ---------- chat: typed lines with bad words starred out, and one-tap lines for phones ----------
   Each line is cleaned when it is typed, again by the host before it goes to everyone, and again when it arrives. Players can mute each other */
const QUICK=['Hi!','Thanks!','Need help at the till!','I will stock the fridges','I will stock the shelves','The truck is here','There is a spill!','Thief! Stop them!','On my way','Good job!','Be right back','Bye!']; /* sent as a number: only add at the end */
const CH_MAX=80, URLISH=/https?:\/\/\S*|www\.\S*|\b\S+\.(com|net|org|io|gg|ly|me|xyz|app|co|ca|uk|tv|link|site)\b\S*/gi;
function chatClean(t){ t=String(t==null?'':t).normalize('NFC').replace(/[^\p{L}\p{N}\p{P}\p{Zs}$+=<>^~]/gu,'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim(); t=[...t].slice(0,CH_MAX).join('');
  t=t.replace(URLISH,m=>'*'.repeat(Math.min(8,m.length))).replace(/\d[\d\s-]{4,}\d/g,m=>'*'.repeat(Math.min(8,m.length)));
  t=t.split(' ').map(w=>{const b=w.replace(/^[\p{P}]+|[\p{P}]+$/gu,'');return b&&rudeNm(b)?w.replace(b,'*'.repeat(Math.min(8,[...b].length))):w;}).join(' ');
  if(rudeNm(t))t=t.replace(/[^\s*]/g,'*'); return /[\p{L}\p{N}]/u.test(t)?t:''; }
NET.mute=new Set(); NET.log=[]; NET.says={};
function chatShow(id,t){ if(!t||NET.mute.has(id))return; const nm=id===NET.id?myName():nkOf(NET.host?mate(id):(NET.others||{})[id]||(NET.ro||[]).find(q=>q.id===id)); NET.log.push({id,nm,t,at:now2()}); NET.log=NET.log.slice(-6); NET.says[id]={t,at:now2()}; if(id!==NET.id)Snd.p&&Snd.tick(); chatLog(); }
function chatLog(){ const e=$('coc'); if(!e)return; const n=now2(),L=NET.on?NET.log.filter(m=>n-m.at<12||$('cop')&&!$('cop').hidden):[]; e.hidden=!L.length; const h=L.map(m=>`<p><b style="color:${FCOL[m.id%4]}">${m.nm}</b> ${m.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p>`).join(''); if(e.innerHTML!==h)e.innerHTML=h; }
setInterval(chatLog,1000);
/* from this player: the host shares it with everyone, a friend sends it to the host */
function chatSay(t,qi){ if(!NET.on)return; if(qi!=null){ if(!(qi>=0&&qi<QUICK.length))return; t=QUICK[qi]; } else t=chatClean(t); if(!t)return;
  if(NET.host){ chatShow(0,t); toAll(qi!=null?{k:'qc',id:0,i:qi}:{k:'ch',id:0,t}); } else { chatShow(NET.id,t); toHost(qi!=null?{k:'qc',i:qi}:{k:'ch',t}); } }
function chatIn(id,m){ if(m.k==='qc'){ const i=m.i|0; if(!(i>=0&&i<QUICK.length))return null; chatShow(id,QUICK[i]); return {k:'qc',id,i}; } const t=chatClean(m.t); if(!t)return null; chatShow(id,t); return {k:'ch',id,t}; }
const chatRate=q=>{const t=now2();q.cr=(q.cr||[]).filter(x=>t-x<8);if(q.cr.length>=5)return false;q.cr.push(t);return true;};
function chatOpen(){ if(!NET.on)return; let e=$('cop'); if(!e){ e=document.createElement('div');e.id='cop';e.hidden=true;document.body.append(e);
    e.addEventListener('click',v=>{ const b=v.target.closest('button');if(!b)return; const D=b.dataset; if('q' in D){chatSay('',+D.q);chatClose();} else if('send' in D){chatSend();} else if('mute' in D){const id=+D.mute;NET.mute.has(id)?NET.mute.delete(id):NET.mute.add(id);chatOpen();} else if('shut' in D)chatClose(); });
    e.addEventListener('keydown',v=>{ v.stopPropagation(); if(v.key==='Enter'){v.preventDefault();chatSend();} else if(v.key==='Escape')chatClose(); }); e.addEventListener('keyup',v=>v.stopPropagation()); }
  const who=(NET.host?NET.mates.filter(q=>q.v).map(q=>({id:q.id,nk:q.nk})):(NET.ro||[]).filter(q=>q.id!==NET.id));
  e.innerHTML=`<header><b>Chat</b><button class="ib" data-shut aria-label="Close chat">\u2715</button></header><div class="cq">${QUICK.map((t,i)=>`<button data-q="${i}">${t}</button>`).join('')}</div><div class="ct"><input id="cot" maxlength="${CH_MAX}" autocomplete="off" placeholder="Type a message" aria-label="Message"><button class="btn g" data-send>Send</button></div>${who.length?`<div class="cm">${who.map(q=>`<button data-mute="${q.id}" class="${NET.mute.has(q.id)?'on':''}">${NET.mute.has(q.id)?'Unmute':'Mute'} ${nkOf(q)}</button>`).join('')}</div>`:''}`;
  const was=e.hidden; e.hidden=false; Ctl.release(); chatLog(); if(was&&!body.classList.contains('touch'))setTimeout(()=>{const i=$('cot');if(i)i.focus();},30); }
function chatSend(){ const i=$('cot'); if(!i)return; const t=chatClean(i.value); if(i.value.trim()&&!t){UI.toast('That message can\'t be sent','warn');return;} if(t)chatSay(t); chatClose(); }
function chatClose(){ const e=$('cop'); if(e&&!e.hidden){const f=document.activeElement;if(f&&e.contains(f))f.blur();e.hidden=true;if(playing&&!paused&&!ovKind)Ctl.lock();} chatLog(); }
addEventListener('keydown',e=>{ if(!NET.on||!playing||paused||ovKind||P.reg)return; const c=$('cop'); if(c&&!c.hidden)return; if(e.key==='Enter'||(e.key==='/'&&!e.repeat)){e.preventDefault();chatOpen();} },true);

/* ---------- friends' stores down the street ----------
   A player can put their store on the street with a name picked from two lists (no typed text). Friends add its store code, the same friend code
   as Mochi's café, and the store shows up on one of the shop fronts east and west of yours. Walk in: if its owner has it open to friends you
   join them live, and otherwise you look around a copy of it (shelves, style and layout only, never money or the save code) */
const SN1=['Sunny','Corner','Maple','Happy','Lucky','Cozy','Golden','Little','Fresh','Green','Berry','Harbour','Rocket','Cloud','Pine','Star'], SN2=['Market','Grocer','Pantry','Basket','Corner Shop','Mart','Food Hall','Trading Co.','General Store','Greens','Groceries','Shop','Larder','Emporium','Deli','Stop']; /* positions are saved: only add at the end */
/* a store's name on the street: the owner types it, starting from their shop's own name (the owner's choice). It is checked when typed, by the server and again when shown */
const stClean=v=>{v=String(v||'').normalize('NFC').replace(/\s+/g,' ').trim();if([...v].length<2||[...v].length>16)return['','Use 2 to 16 characters.'];if(!/^[\p{L}\p{N} '&.!-]+$/u.test(v))return['','Use letters, numbers, spaces and \' & . ! - only.'];if((v.match(/\d/g)||[]).length>4)return['','Use 4 numbers or fewer.'];if(rudeNm(v))return['',"That name can't be used. Please try another one."];return[v,''];};
const stName=n=>typeof n==='string'&&stClean(n)[0]?n:Array.isArray(n)&&SN1[n[0]]&&SN2[n[1]]?SN1[n[0]]+' '+SN2[n[1]]:'A friend\'s store', FRX=[31.5,42,-26.5,-37], FR_MAX=FRX.length, FCODE=/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/, SCODE=/^[2-9A-HJKMNP-Z]{5}$/, stCode=()=>FR.me&&FR.me.open&&(FR.me.short||FR.me.friend)||'', mine=c=>!!FR.me&&(c===FR.me.short||c===FR.me.friend);
const myCode=()=>{try{return window.GlowCloud&&GlowCloud.code&&GlowCloud.code()||'';}catch(e){return '';}};
const api=async(path,o={})=>{ const h={}; const c=myCode(); if(o.me){if(!c)throw new Error('nocode');h['x-save-code']=c;} if(o.body)h['content-type']='application/json'; const r=await fetch(path,{method:o.method||'GET',headers:h,body:o.body&&JSON.stringify(o.body)}); let j={};try{j=await r.json();}catch(e){} if(!r.ok){const e=new Error(j.error||'http');e.status=r.status;throw e;} return j; };
const FR={list:{},me:null,t:0,busy:0};
const frs=()=>(HOME||S).frs||[];
async function frPoll(force){ if(!COOP||NET.vis||coGuest()||!playing)return; const l=frs(); if(!l.length&&!force)return; if(FR.busy)return; FR.busy=1;
  try{ const j=await api('/api/fo/stores?c='+l.join(',')); FR.list=j.stores||{}; FR.t=now2(); frPaint(); }catch(e){} FR.busy=0; }
setInterval(()=>{ if(playing&&!paused&&now2()-FR.t>60)frPoll(); },5000);
async function frMe(){ try{ FR.me=await api('/api/fo/store',{me:1}); }catch(e){ FR.me={err:e.message==='nocode'?'nocode':'net'}; } coPanelUp(); }
function frPaint(){ if(!Atlas.px||!Atlas.px.frs0)return; const l=frs(); for(let k=0;k<FR_MAX;k++){ const c=l[k],x=c&&FR.list[c]; Atlas.redraw('frs'+k,(g,w,h)=>{ g.fillStyle=x&&x.live?'#1f6b45':'#3a2f2a';g.fillRect(0,0,w,h); txt(g,x?stName(x.name):c?'Opening soon':'',w/2,h*.56,40,'#fff6e3',0,w*.9); }); } Atlas.upload(); townDirty=true; }
const frAt=k=>{const c=frs()[k];return c&&FR.list[c]?{c,...FR.list[c]}:null;};
async function frGo(k){ const f=frAt(k); if(!f){UI.toast('This store isn\'t open right now','warn');return;} if(f.live&&COOP){ if(NET.on){UI.toast('Close your own shop to friends first','warn');return;} UI.toast('Walking into '+stName(f.name)+'…'); guestJoin(f.live); return; }
  let j; try{ j=await api('/api/fo/store/'+f.c); }catch(e){ UI.toast('Could not reach that store. Try again in a moment','warn'); return; } if(!j.store){UI.toast('That store isn\'t on the street any more','warn');return;} visitIn(j.store); }
async function frCode(c){ let j; try{ j=await api('/api/fo/store/'+c); }catch(e){ UI.toast('Could not reach that shop. Try again in a moment','warn'); coPanel(); return; }
  if(!j.store){ if(SCODE.test(c)){UI.close();guestJoin(c);return;} UI.toast('No shop with that code. Check it with your friend','warn'); coPanel(); return; }
  const w=HOME||S; if(!(w.frs||[]).includes(c)&&(w.frs||[]).length<FR_MAX){w.frs=[...(w.frs||[]),c];save();} FR.list[c]={name:j.store.name,lv:j.store.lv,day:j.store.day,live:j.store.live}; frPaint();
  UI.close(); if(j.store.live)guestJoin(j.store.live); else visitIn(j.store); }
/* a look around a friend's store while they're away: nothing runs and nothing can change */
function visitIn(o){ save(); HOME=loadSave()||S; const n=newGame(); for(const k of['lv','day','rating','paint','bk','fx','style','up','pos','deal'])if(o[k]!=null)n[k]=o[k]; n.sl={}; for(const k in o.sl||{}){const v=o.sl[k];if(v&&(v.p==null||PR[v.p]))n.sl[k]={p:v.p,e:(v.e||[]).filter(Number.isFinite)};} n.boxes=[];n.name=stName(o.name);n.phase='open';n.t=720;n.cash=0; n.own=Object.fromEntries(Object.keys(n.style).map(k=>[k,[0,n.style[k]|0]]));
  S=n; NET.vis=1; NET.vnm=n.name; zoneReset();MV.on=false;MV.f=null;refreshSeason();UI.close();ovKind=null;people=[];clearTills();truck=null;orders=[];staff={};buildColliders();dvReset();dvCols();resetTown();try{applyStyle();}catch(e){}
  P.x=-3.3;P.z=6.6;P.yaw=PI;P.pitch=-.05;P.vx=P.vz=0;P.hold=null;P.reg=false;playing=true;paused=false;$('hud').classList.add('on');UI.mode();UI.reg();dirty=townDirty=true;coHud();UI.banner(n.name,'Your friend is away. Have a look around!');Ctl.lock(); }
function visitHome(){ if(!NET.vis)return; NET.vis=0; S=HOME;HOME=null; MV.on=false;MV.f=null;zoneReset();refreshSeason();applyStyle();P.hold=null;P.reg=false;resetWorld();P.x=-1.2;P.z=7.5;P.yaw=PI;P.pitch=-.12;playing=true;paused=false;$('hud').classList.add('on');UI.mode();UI.reg();dirty=townDirty=true;coHud();save();UI.banner('Back in your shop','Your shop waited for you'); frPoll(1); }
/* the host tells the street which room to join while friends can come in */
async function frRoom(room){ if(!COOP||!FR.me||!FR.me.open)return; try{ await api('/api/fo/room',{me:1,method:'POST',body:{room}}); }catch(e){} }
setInterval(()=>{ if(NET.on&&NET.host)frRoom(NET.code); },60000);
/* ---------- drawing the other players ---------- */
function coDraw(){ if(!NET.on||!playing)return; const b=R.b.dyn,cu=isUp(R.cam.x); const list=NET.host?NET.mates.filter(q=>q.v&&!q.away).map(q=>({id:q.id,x:q.x,z:q.z,yaw:q.yaw,ph:q.ph,sp:q.sp,hold:q.p.hold&&q.p.hold.p})):Object.values(NET.others||{});
  for(const q of list){ if(isUp(q.x)!==cu||q.reg||zoneOfX(q.x))continue; T.at(q.x,0,q.z,q.yaw); drawPerson(b,FLOOK[q.id%4],{ph:q.ph,sp:q.sp,t:clock,carry:!!q.hold,far:Math.hypot(q.x-R.cam.x,q.z-R.cam.z)>13}); if(q.hold){T.at(q.x,.92,q.z,q.yaw).tr(0,0,.38);drawBox(b,q.hold);} } T.at(0,0,0,0); }
/* their names over their heads */
const tags=[]; function coTagsClear(){ for(const e of tags)e.hidden=true; }
function coTags(){ let i=0; if(playing&&!paused){ const list=NET.host?NET.mates.filter(q=>q.v&&!q.away).map(q=>({id:q.id,nk:q.nk,x:q.x,z:q.z})):Object.values(NET.others||{}); for(const q of list){ if(isUp(q.x)!==isUp(R.cam.x))continue; const p=R.project(q.x,2.06,q.z); if(!p||p[2]>18)continue; let e=tags[i]; if(!e){e=document.createElement('div');e.className='bb nm cot';$('pops').append(e);tags.push(e);} const w=NET.says[q.id],sy=w&&now2()-w.at<5&&!NET.mute.has(q.id),s=sy?w.t:(q.id===0&&!NET.host?'\u2605 ':'')+nkOf(q); if(e.textContent!==s)e.textContent=s; e.className='bb cot'+(sy?'':' nm'); e.style.borderColor=FCOL[q.id%4]; e.hidden=false; e.style.transform=`translate(${clamp(p[0]*VW,40,VW-40)}px,${clamp(p[1]*VH,(VW<VH?150:92)*U,VH)}px) translate(-50%,-100%)`; i++; } } for(;i<tags.length;i++)tags[i].hidden=true; }

/* ---------- the small bar and the Friends card ---------- */
function coHud(){ const e=$('cob'),c=$('bChat'),n=NET; if(e)e.hidden=true; if(c)c.hidden=!(n.on&&playing&&(n.host?n.mates.some(q=>q.v):n.full)); if(!n.on||!playing)chatClose(); }
/* a small card that slides in on the right, under the tablet, when someone comes or goes (the owner's choice: nothing stays in the middle) */
let noteT=0; function coNote(t,col){ const e=$('con'); if(!e||!playing)return; e.innerHTML=`<i style="background:${col||FCOL[0]}"></i><span></span>`; e.lastChild.textContent=t; e.hidden=false; void e.offsetWidth; e.classList.add('in'); clearTimeout(noteT); noteT=setTimeout(()=>{e.classList.remove('in');noteT=setTimeout(()=>{e.hidden=true;},400);},3600); }
let coPT=0; const coPanelUp=()=>{ if(ovKind==='friends'){clearTimeout(coPT);coPT=setTimeout(()=>{if(ovKind==='friends')coPanel();},60);} coHud(); };

function frMine(){ const m=FR.me;
  if(!m)return '<p class="cosm">Getting your code…</p>'; if(m.err==='nocode')return '<p class="cosm">Play for a minute on glowmitegames.com so your shop saves online, then open this again.</p>'; if(m.err)return '<p class="cosm">Could not reach the street. Try again in a moment.</p>';
  return m.open?`<div class="cobig">${stCode().split('').map(c=>c==='-'?'<em>-</em>':`<span>${c}</span>`).join('')}</div><p class="cosm">Friends type this in Help a friend</p>${shareBtn(stCode())}`:''; }
/* a link that opens Fresh Out and walks straight in, like Bug Basher FPS's */
const shareBtn=c=>`<button class="btn w coshr" data-coshare="${c}">${navigator.share?'Share link':'Copy link'}</button>`;
function coShare(c,b){ const u=location.origin+location.pathname+'?join='+c,ok=()=>{if(b){b.textContent='Link copied';setTimeout(()=>{if(b.isConnected)b.textContent=navigator.share?'Share link':'Copy link';},2200);}};
  if(navigator.share)navigator.share({title:'Fresh Out',text:'Come help in my Fresh Out shop! Code: '+c,url:u}).catch(()=>{}); else if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,()=>UI.toast('Your code is '+c,'good')); else UI.toast('Your code is '+c,'good'); }
let JOIN=(COOP&&(/[?&]join=([2-9A-HJKMNP-Z]{4}-?[2-9A-HJKMNP-Z]{4}|[2-9A-HJKMNP-Z]{5})\b/i.exec(location.search)||[])[1]||'').toUpperCase().replace(/^(\w{4})(\w{4})$/,'$1-$2'); if(JOIN)try{history.replaceState(null,'',location.pathname);}catch(e){}
function frList(){ const l=frs(); if(!l.length)return ''; return `<section class="cosec"><h3>On your street</h3>`+l.map((c,i)=>{const x=FR.list[c];return `<div class="ur"><div><b>${x?stName(x.name):c}</b><small>${x?(x.live?'<i class="coon"></i>Playing now':'Away, you can look around'):'Not on the street right now'}</small></div><button class="btn w" data-frdel="${i}" aria-label="Remove">\u2715</button></div>`;}).join('')+'</section>'; }
/* opening your shop also puts it on the street, so friends only ever need the one code */
function nameBox(){ const e=$('frnm'); if(!e)return true; const t=e.value.trim(); let v=''; if(t){ const c=stClean(t); if(!c[0]){Snd.err();UI.toast(c[1],'warn');return false;} v=c[0]; }
  const w=HOME||S; if((w.frnm||'')!==v){ w.frnm=v; if(!NET.on||NET.host)save(); if(NET.on){if(NET.host)roster();else toHost({k:'nm',nk:myName(),v:CO_V});} if(FR.me&&FR.me.open&&!NET.vis)frUp(myName()).catch(()=>{}); } return true; }
async function frUp(v){ const j=await api('/api/fo/store',{me:1,method:'PUT',body:{name:v}}); FR.me={friend:j.friend,short:j.short,open:1,name:j.name}; return j; }
function coPanel(){ if(!COOP){UI.open('friends','<div class="card"><h2>Play with friends</h2><p>Playing with friends works on glowmitegames.com.</p><button class="btn g" data-x>OK</button></div>');return;} const n=NET,esc=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),me=n.vis?'':`<label class="colab" for="frnm">Your name</label><div class="cocode cost"><input id="frnm" maxlength="16" autocomplete="off" spellcheck="false" value="${esc((HOME||S).frnm||'')}" placeholder="${esc(stClean((HOME||S).name)[0]||'Fresh Out')}" aria-label="Your name"></div><p class="cosm">Empty uses your shop's name</p>`;
  let h; if(n.vis){ h=`<h2>Visiting ${n.vnm}</h2><p>Your friend is away, so you can look around. Nothing here changes their store.</p><button class="btn g" data-x>Keep looking</button><button class="btn w" data-coleave>Go back to my shop</button>`; }
  else if(!n.on){ const m=FR.me; h=`<h2>Friends</h2><p class="cosm">Play together in one shop. You each keep your own shop and save.</p>${n.msg?`<p class="bad">${n.msg}</p>`:''}
      <section class="cosec">${me}${frMine()}<button class="btn g" data-cohost ${playing&&!(m&&m.err==='net')?'':'disabled'}>Open my shop to friends</button></section>
      <section class="cosec"><h3>Help a friend</h3><div class="cocode"><input id="coin" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" aria-label="Friend's code"><button class="btn g" data-cojoin>Go</button></div><p class="cosm">Help live if they're playing, or look around if they're away. You earn a share for your shop.</p></section>${frList()}<button class="btn w" data-x>Close</button>`; }
  else if(n.host){ const L=n.mates.filter(q=>q.v); const sc=stCode()||n.code; h=`<h2>Your shop is open</h2><section class="cosec"><div class="cobig">${sc.split('').map(c=>c==='-'?'<em>-</em>':`<span>${c}</span>`).join('')}</div><p class="cosm">Friends type this in Help a friend</p>${shareBtn(sc)}</section><section class="cosec"><h3>In your shop (${L.length+1} of ${CO_MAX})</h3>
      <div class="ur"><div><b style="color:${FCOL[0]}">${myName()}</b><small>You, the owner</small></div></div>${L.map(q=>`<div class="ur"><div><b style="color:${FCOL[q.id%4]}">${nkOf(q)}</b><small>${q.away?'Not answering':'Helping'} · earned ${$m(q.earn)}</small></div><button class="btn w" data-cokick="${q.id}">Send home</button></div>`).join('')}${L.length?'':'<p class="cosm">Nobody yet. Send your friends the code.</p>'}</section><section class="cosec">${me}</section>
      <p class="cosm">While friends are in, your shop keeps going when you pause.</p><button class="btn g" data-x>Back to work</button><button class="btn w" data-coend>Close to friends</button>`; }
  else { h=`<h2>${n.full?'Helping in '+safeNm(S.name):'Joining…'}</h2><p class="cosm">${n.full?'Stock, mop, fix and catch thieves to earn a share. It goes into your shop when you leave.':'Walking over…'}</p>${n.full?`<section class="cosec"><div class="ur"><div><b>You earned ${$m(n.earn)}</b><small>Up to ${$m(coCap(HOME))} a day</small></div></div></section>`:''}<section class="cosec">${me}</section>
      <button class="btn g" data-x>Back to work</button><button class="btn w" data-coend>Go back to my shop</button>`; }
  UI.open('friends',`<div class="card co">${h}</div>`); if(!n.vis&&!FR.me&&!FR.ask){FR.ask=1;frMe().then(()=>{FR.ask=0;});} const fn=$('frnm'); if(fn){fn.onchange=()=>nameBox();fn.onkeydown=v=>{v.stopPropagation();if(v.key==='Enter'){v.preventDefault();fn.blur();}};fn.onkeyup=v=>v.stopPropagation();} const fi=$('frin'); if(fi)fi.oninput=()=>{let v=fi.value.toUpperCase().replace(/[^2-9A-HJKMNP-Z]/g,'').slice(0,8);if(v.length>4)v=v.slice(0,4)+'-'+v.slice(4);fi.value=v;}; const i=$('coin'); if(i){i.oninput=()=>{i.value=i.value.toUpperCase().replace(/[^2-9A-HJKMNP-Z]/g,'').slice(0,5);};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('ov').querySelector('[data-cojoin]').click();}};} }
$('ov').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled)return; const D=b.dataset;
  if('coshare' in D){ e.stopImmediatePropagation(); coShare(D.coshare,b); return; }
  if('cohost' in D){ e.stopImmediatePropagation(); if(!nameBox())return; const m=FR.me; if(m&&!m.err){ b.disabled=true; frUp(myName()).then(()=>coStart(true)).catch(()=>coStart(true)); } else coStart(true); }
  else if('cojoin' in D){ e.stopImmediatePropagation(); const v=($('coin').value||'').toUpperCase(); NET.msg='';
    if(!SCODE.test(v)&&!FCODE.test(v)){Snd.err();UI.toast('A code has 5 letters and numbers','warn');return;} if(mine(v)){UI.toast('That is your own code','warn');return;}
    b.disabled=true; frCode(v); }
  else if('coend' in D){ e.stopImmediatePropagation(); coEnd(); UI.close(); }
  else if('cokick' in D){ e.stopImmediatePropagation(); coKick(+D.cokick); coPanel(); }
  else if('friends' in D){ e.stopImmediatePropagation(); coPanel(); }
  else if('frclose' in D){ e.stopImmediatePropagation(); api('/api/fo/store',{me:1,method:'DELETE'}).then(j=>{FR.me={friend:j.friend,open:0};coPanel();}).catch(()=>UI.toast('Could not reach the street. Try again in a moment','warn')); }
  else if('fradd' in D){ e.stopImmediatePropagation(); const v=($('frin').value||'').toUpperCase(),w=HOME||S; if(!FCODE.test(v)){Snd.err();UI.toast('A store code looks like ABCD-EFGH','warn');return;} if(FR.me&&FR.me.friend===v){UI.toast('That is your own store','warn');return;} w.frs=[...new Set([...(w.frs||[]),v])].slice(0,FR_MAX); save(); frPoll(1).then(()=>{coPanel();const x=FR.list[v];UI.toast(x?stName(x.name)+' is now down your street':'Added. It shows up once your friend puts their store on the street',x?'good':'');}); coPanel(); }
  else if('frdel' in D){ e.stopImmediatePropagation(); const w=HOME||S; w.frs=(w.frs||[]).filter((_,i)=>i!==+D.frdel); save(); frPaint(); coPanel(); }
  else if('coleave' in D){ e.stopImmediatePropagation(); if(NET.vis)visitHome(); else coEnd(); UI.close(); } },true);

/* ---------- hooks into the rest of the game ---------- */
{ /* sounds and messages made while acting for a friend go to that friend */
  for(const k of Object.keys(Snd)){ const f=Snd[k]; if(typeof f!=='function'||/^(init|load|music|p|tick)$/.test(k))continue; Snd[k]=function(...a){ if(NET.quiet){NET.quiet.fx.push(['s',k,a.filter(v=>typeof v==='number')]);return;} return f.apply(this,a); }; }
  const t0=UI.toast.bind(UI),p0=UI.pop.bind(UI),b0=UI.banner.bind(UI); UI.toast=(t,k)=>{ if(NET.quiet){NET.quiet.fx.push(['t',String(t),k||'']);return;} t0(t,k); }; UI.pop=t=>{ if(NET.quiet)return; p0(t); }; UI.banner=(...a)=>{ if(NET.quiet)return; b0(...a); };
  /* a friend's jobs earn them a little */
  const tr0=track; track=function(k,n){ if(NET.quiet&&CO_PAY[k])mateEarn(NET.quiet,CO_PAY[k]*n); return tr0(k,n); };
  /* the friend: never saves the host's shop, and runs nothing of it */
  const sv0=save; save=function(){ if(coGuest())return; const h=coHolds(); if(!h.length)return sv0(); S.boxes.push(...h); try{sv0();}finally{S.boxes.splice(S.boxes.length-h.length,h.length);} };
  const st0=step; step=function(dt){ if(coGuest()){guestStep(dt);return;} st0(dt); if(coHost())for(const q of NET.mates)if(q.v&&!q.away&&playing)mateStep(q,dt); };
  const pr0=primary; primary=function(t,first,dt){ if(!coGuest())return pr0(t,first,dt); if(t&&CO_HERE.has(t.k)){if(first)pr0(t,first,dt);return;} if(first)coAct('f'); };
  const tk0=takeStep; takeStep=function(t,first,dt){ if(!coGuest())return tk0(t,first,dt); if(first)coAct('tf'); };
  const dr0=drop; drop=function(){ if(!coGuest())return dr0(); if(P.hold)coAct('dr'); };
  const ds0=describe; describe=function(t){ if(coGuest()&&t&&!CO_OK.has(t.k)&&!CO_HERE.has(t.k))return null; return ds0(t); };
  const tb0=UI.tablet.bind(UI); UI.tablet=function(...a){ if(coGuest()){UI.toast(NET.vis?'You are visiting. Pause to go back to your shop':'The tablet belongs to your friend. Help them stock up!');return;} return tb0(...a); };
  for(const f of['moveStart','quickMove','openShop','enterReg']){ const o=window[f]; if(typeof o!=='function')continue; window[f]=function(...a){ if(coGuest())return; return o.apply(this,a); }; }
  const bs0=buildStatic; buildStatic=function(){ bs0(); NET.wd=1; };
  const dd0=drawDyn; drawDyn=function(dt){ dd0(dt); coDraw(); };
  const tc0=tick; tick=function(now){ const a=last; tc0(now); coTick(Math.min(.25,(now-a)/1000||.016)); };
  const tt0=toTitle; toTitle=function(){ if(NET.on)coEnd(true); return tt0(); };
  const bg0=begin; begin=function(...a){ if(NET.on&&NET.guest)coEnd(true); return bg0(...a); };
}
/* the street: name boards over four shop fronts, and their doors */
{ const a0=dvAtlas; dvAtlas=function(){ a0(); for(let k=0;k<FR_MAX;k++)Atlas.add('frs'+k,500,74,()=>{}); };
  const bt0=buildTown; buildTown=function(){ bt0(); if(!COOP)return; const b=R.b.town,A=Atlas.r; for(let k=0;k<FR_MAX;k++){ const f=frAt(k); if(!f||!A['frs'+k])continue; const x=FRX[k]; T.at(x,0,5.1,0); b.add('box',0,3.0,.2,3.4,.56,.06,f.live?0x1f6b45:0x3a2f2a,{b:.015}); b.add('box',0,3.0,.235,3.2,.48,.006,0xffffff,{t:A['frs'+k],f:2,b:0,e:.35}); if(f.live){b.add('box',0,2.6,.22,.9,.2,.04,0x4ad06a,{e:1.2,b:.01});} } T.at(0,0,0,0); };
  const tt0=townTargets; townTargets=function(t){ tt0(t); if(!COOP||coGuest())return; for(let k=0;k<FR_MAX;k++)if(frAt(k)){const x=FRX[k];t([x-.7,0,5.0,x+.7,2.6,5.45],3.4,{k:'frs',i:k});} };
  const td0=townDescribe; townDescribe=function(t){ if(t&&t.k==='frs'){const f=frAt(t.i);return f?[stName(f.name),f.live?'Open now. Go in to help your friend':'Your friend is away. Go in and look around','Go in']:null;} return td0(t); };
  const tu0=townUse; townUse=function(t){ if(t&&t.k==='frs'){frGo(t.i);return;} return tu0(t); };
  const dsc=describe; describe=function(t){ if(NET.vis&&t&&t.k!=='lift')return null; return dsc(t); };
  const bg1=begin; begin=function(...a){ if(NET.vis){NET.vis=0;HOME=null;} const r=bg1(...a); setTimeout(()=>frPoll(),1500); if(JOIN){const c=JOIN;JOIN='';setTimeout(()=>{ if(!playing)return; if(!mine(c))frCode(c); },900);} return r; };
}
/* the Friends button in the pause menu, and "Save and exit" takes a friend home first */
{ const m0=UI.menu.bind(UI); UI.menu=function(){ m0(); const c=$('ov').querySelector('.pzt'); if(!c||!COOP)return; const b=document.createElement('button');b.className='pt';b.dataset.friends='';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.400 3-5 6-5s5.400 1.600 6 5"/><circle cx="17" cy="9" r="2.500"/><path d="M15.500 14.300c2.700-.3 4.800 1.100 5.500 4.200"/></svg><b>Friends</b>'+(NET.on?'<i class="cod"></i>':'');c.prepend(b);
    if(coGuest()){ const h=$('ov').querySelector('.pz header p');if(h)h.textContent='Helping in a friend\'s shop'; const q=$('ov').querySelector('[data-quit]');if(q){q.removeAttribute('data-quit');q.dataset.coleave='';q.textContent='Go back to my shop';} const e=$('ov').querySelector('[data-early]');if(e)e.remove(); const p=$('ov').querySelector('[data-photo]');if(p)p.remove(); } }; }

{ const c=$('bChat'); if(c)c.onclick=()=>{Snd.init();const e=$('cop');e&&!e.hidden?chatClose():chatOpen();}; }
if(window.__test)window.__co={frCode,frUp,nameBox,myName,stClean,frRoom,api,FR,frPoll,frGo,visitIn,visitHome,frPaint,NET,coStart,guestJoin,coEnd,chatSay,chatClean,mate,coPanel,coKick};
})();
