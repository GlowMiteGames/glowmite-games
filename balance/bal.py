"""bal.py HTML MODE RUNS SEED [tweak js]  MODE solo|duo|sep. Bots play like people; prints JSON per run"""
import sys,json
from playwright.sync_api import sync_playwright
html,mode,runs,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);skill=float(sys.argv[5]) if len(sys.argv)>5 else 1;maxw=int(sys.argv[6]) if len(sys.argv)>6 else 30;tweak=sys.argv[7] if len(sys.argv)>7 else ''
import os,mimetypes
root='/home/claude/glowmite-games';H=open(html).read();i=H.rindex('})();')
BOT=r'''
window.__bot={load:0,mh:1,sk:1,t:0,tgt:null,ex:0,ey:0,et:0,rt:0,sd:1,st:0,taken:0,log:[],w0:0,dns:0,hz:0};
{const h0=hurtP;hurtP=function(n,x,z){const a=P.hp;h0(n,x,z);const d=a-P.hp;if(d>0)__bot.taken+=d/hpMax()}}
window.__stock=function(){const f=__bot.load;if(!f)return;for(const k in PK)RP[k]=f>=1?PK[k][3]:Math.max(1,Math.round(PK[k][3]*f));P.wnd=P.wnd||0;S.syr=3;S.shd=1;S.drn=1;S.best=Math.max(S.best,30);P.hp=hpMax();for(const k of GO)P.am[k]=magOf(W[k])};
window.__botStep=function(dt){const B=__bot;B.mh=Math.min(B.mh,P.hp/hpMax());if(bossB&&!bossB.dead)B.bt=(B.bt||0)+dt;if(state!='play'||P.dn){firing=false;K.w=K.a=K.s=K.d=K.sh=0;return}
 let md=null;if(NET.on)for(const q of NET.mates)if(q.in&&q.dn&&!q.away)md=q;
 B.rt-=dt;if(B.rt<=0||!B.tgt||B.tgt.dead){B.rt=.45/B.sk;let b=null,d=1e9;for(const q of bugs){if(q.dead)continue;let h=hyp(q.x-P.x,q.z-P.z);if(q.t.boss)h+=6;if(q==B.tgt)h-=1.5;if(h<d){d=h;b=q}}B.tgt=b}
 B.et-=dt;if(B.et<=0){B.et=.22;const g=()=>(rnd()+rnd()+rnd()-1.5)*.9;B.ex=g()*.075/B.sk;B.ey=g()*.05/B.sk}
 let b=B.tgt,near_=0,cx=0,cz=0,nd=1e9;for(const q of bugs){if(q.dead)continue;const h=hyp(q.x-P.x,q.z-P.z);if(h<nd)nd=h;if(h<9){const w=1/(h*h+1);cx+=(q.x-P.x)*w;cz+=(q.z-P.z)*w;near_++}}
 firing=false;if(b){const dx=b.x-P.x,dz=b.z-P.z,d=hyp(dx,dz),ty=Math.atan2(-dx,-dz)+B.ex,tp=Math.atan2(b.hy-EYE,d)+B.ey;let e=ty-P.yaw;while(e>PI)e-=PI*2;while(e<-PI)e+=PI*2;const m=5.5*B.sk*dt;P.yaw+=clamp(e,-m,m);P.pitch+=clamp(tp-P.pitch,-m,m);firing=Math.abs(e)<.14&&d<34}
 if(B.load){const f=P.hp/hpMax();if(!D.on&&S.drn>0&&(bossB||near_>=5))useDrone();if(f<.5&&!(P.shield>0)&&S.shd>0)useShd();if(f<.45&&S.syr>0&&!(P.inj>0)&&(nd>3.5||f<.3))useSyr()}
 if(P.rl<=0&&P.am[P.cur]<magOf(W[P.cur])*.35&&nd>9)startReload();
 /* where to go */let gx=0,gz=0;B.st-=dt;if(B.st<=0){B.st=1.2+rnd()*1.6;B.sd=rnd()<.5?-1:1}
 const L=hyp(cx,cz);if(L>1e-4&&nd<7){gx=-cx/L+cz/L*.8*B.sd;gz=-cz/L-cx/L*.8*B.sd}else{gx=-sin(now*.25+B.ph)*.3*B.sd;gz=cos(now*.25+B.ph)*.3*B.sd}
 const r=hyp(P.x,P.z);if(r>ARENA*.68){const k=(r-ARENA*.68)/3;gx-=P.x/r*k*1.6;gz-=P.z/r*k*1.6}
 if(P.hp<hpMax()*.65)for(const p of picks){const d=hyp(p.x-P.x,p.z-P.z);if(d<16){gx=(p.x-P.x)/d;gz=(p.z-P.z)/d;break}}
 /* step out of warning circles after a human delay */let hit=0;for(const h of hz)if(h.r&&h.k=='mark'&&hyp(P.x-h.x,P.z-h.z)<h.r+.4){hit=h}if(hit){B.hz+=dt;if(B.hz>.3/B.sk){const d=hyp(P.x-hit.x,P.z-hit.z)||1;gx=(P.x-hit.x)/d;gz=(P.z-hit.z)/d;if(d<.3){gx=1;gz=0}}}else B.hz=0;
 if(md){const d=hyp(md.x-P.x,md.z-P.z);if(d>1.6){gx=(md.x-P.x)/d;gz=(md.z-P.z)/d}else{gx=gz=0}}
 else if(NET.on)for(const q of NET.mates)if(q.in&&!q.away){const d=hyp(q.x-P.x,q.z-P.z);if(d>13){gx+=(q.x-P.x)/d*.5;gz+=(q.z-P.z)/d*.5}}
 const l=hyp(gx,gz);if(l>1){gx/=l;gz/=l}/* sticks, as on a phone */const s=sin(P.yaw),c=cos(P.yaw);mv.x=gx*c-gz*s;mv.y=-gx*s-gz*c};
pauseGame=function(){};
window.__perk=function(){const L=PKC.filter(k=>k!='coin');if(L.length)RP[L[rnd()*L.length|0]]++;if(L.length&&0);P.hp=Math.min(hpMax(),P.hp)};
'''
H=H[:i]+BOT+'window.__e=x=>eval(x);'+tweak+H[i:]
PRE=r'''(()=>{let vt=0,q=[],id=1e6;performance.now=()=>vt*1000;const st=window.setTimeout.bind(window);window.__real=st;
 window.setTimeout=(f,ms,...a)=>{if(!window.__virt)return st(f,ms,...a);q.push([vt+(ms||0)/1000,f,a,++id]);return id};const ct=window.clearTimeout.bind(window);window.clearTimeout=i=>{if(i>1e6)q=q.filter(z=>z[3]!=i);else ct(i)};window.setInterval=()=>0;
 window.__tick=dt=>{vt+=dt;if(q.length){const r=q.filter(z=>z[0]<=vt);if(r.length){q=q.filter(z=>z[0]>vt);for(const z of r)try{z[1](...z[2])}catch(e){}}}};
 let s=%d+(window.name=='g'?7919:0);Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 window.requestAnimationFrame=f=>0;window.WebSocket=class{constructor(){this.readyState=1}send(){}close(){}};window.__seed=n=>{s=n}})();'''%seed
RUN=r'''async([mode,seed,sk,maxw])=>{const fr=[...document.querySelectorAll('iframe')].map(f=>f.contentWindow),A=fr[0],B=fr[1],E=(w,s)=>w.__e(s),duo=mode!='solo',PG=duo?[A,B]:[A];
 A.__seed(seed);if(B)B.__seed(seed+555);for(const w of PG){w.__virt=1;E(w,"S.tip=1;S.own=Object.keys(W);S.cur='%s';S.mel='bat';S.set.sfx=0;S.set.mus=0;S.set.hq=0;S.set.fx=0;S.syr=0;S.shd=0;S.drn=0;touch=false;rotOK=1;Object.assign(__bot,{load:"+(w==A?%L:%M)+",mh:1,bt:0,sk:"+(w==A?sk:%K)+",taken:0,log:[],dns:0,ph:"+(w==A?0:3)+",tgt:null});1")}
 const lat=.05,Q=[];let T=0;
 if(duo){E(A,"coStart(1,'AAAAA')");E(B,"coStart(0,'AAAAA')");E(A,"NET.ok=1;NET.id=0;addLink(1,'x');1");E(B,"NET.ok=1;NET.id=1;addLink(0,'host');1");
  const mk=(to)=>({readyState:'open',bufferedAmount:0,send(s){Q.push([T+lat,to,s])}});for(const[w,o]of[[A,B],[B,A]]){w.__l=mk(o);E(w,"{const l=NET.links[0];l.r=window.__l;l.f=window.__l;l.up=1}")}
  E(B,"toHost({k:'nm',l:myLook()})");const pump=()=>{while(Q.length&&Q[0][0]<=T){const m=Q.shift();m[1].__m=m[2];E(m[1],"onNet(NET.links[0],JSON.parse(window.__m))")}};
  for(let i=0;i<10;i++){T+=1/30;for(const w of PG){w.__tick(1/30);E(w,"netTick(1/30)")}pump()}E(A,"coGo()");A.__p=pump}
 else E(A,"startRun()");
 const F=PG.map(w=>E(w,"(dt)=>{window.__tick(dt);if(state=='play')__botStep(dt);update(dt);if(NET.on)netTick(dt)}")),st=w=>E(w,"state"),out=[];let w0=0,cur=0,t0=0,bt=0,done=0,steps=0;const dt=1/30;
 const snapW=()=>PG.map(w=>E(w,"[+__bot.taken.toFixed(2),kills,runCoins,runXp,NET.on?NET.dt|0:0,NET.as|0,NET.rs|0]"));const xt=()=>PG.map(w=>{const r=E(w,'[+(__bot.bt||0).toFixed(1),+__bot.mh.toFixed(2),3-S.syr,1-S.shd,P.wnd|0]');E(w,'__bot.bt=0;__bot.mh=1;1');return r});for(const w of PG)E(w,'window.__stock();1');let prev=snapW();
 if(mode=='leave'){const lg=[],V="JSON.stringify({w:wave,n:NET.n,quota,spawned,hk:NET.hk,boss:bossB?[Math.round(bossB.hp),Math.round(bossB.mx)]:0,q:coopQ(),st:state})";const step=n=>{for(let i=0;i<n;i++){T+=dt;for(const f of F)f(dt);A.__p()}};
  for(const w of PG)E(w,"P.inv=1e9;hurtP=()=>{};tryFire=()=>{};for(const k in PK)RP[k]=PK[k][3];1");E(A,"wave=4;clearField();spawned=quota=0;spT=0;1");E(A,"startWave()");step(200);lg.push('boss before '+E(A,V));lg.push('guest hk '+E(B,"[NET.hk,wave,state]"));E(A,"drop(1)");lg.push('boss after  '+E(A,V));E(A,"for(const b of bugs.slice())b.t.boss||0;hitBug(bossB,1e9,0,1,0);1");
  lg.push('solo same wave boss would be '+E(A,"Math.round(bossHp(BT[bossFor(wave)]))"));
  E(A,"spT=0;1");let g=0;while(E(A,"state")=='play'&&g++<4000){E(A,"P.inv=1e9;for(const b of bugs.slice())if(!b.dead)hitBug(b,1e6,b.x,1,b.z);1");T+=dt;F[0](dt);}lg.push('wave ended after '+(g/30).toFixed(0)+'s '+E(A,V));E(A,"NET.rdy={0:1};coNext()");lg.push('next wave '+E(A,V)+' solo quota '+E(A,"Math.round(quotaOf(wave))"));return JSON.stringify([{w:0,lg}])}
 const real=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});
 while(!done&&steps++<30*60*45){T+=dt;for(const f of F)f(dt);if(duo)A.__p();const s=st(A);
  if(s=='between'){let ok=!duo||st(B)=='between'||st(B)=='over';if(ok){const c=snapW(),wv=E(A,"wave");out.push({w:wv,t:+(T-t0).toFixed(1),d:c.map((x,i)=>x.map((v,j)=>+(v-prev[i][j]).toFixed(2))),x:xt()});prev=c;if(wv>=maxw){done=1;break}for(const w of PG)E(w,"window.__perk();window.__stock();1");if(duo)E(A,"coNext()");else E(A,"state='play';ui('');startWave()");t0=T}}
  else if(s=='over'){const c=snapW();out.push({w:E(A,"wave"),t:+(T-t0).toFixed(1),dead:1,d:c.map((x,i)=>x.map((v,j)=>+(v-prev[i][j]).toFixed(2))),x:xt()});done=1}
  if(T-t0>300){out.push({stuck:E(A,"wave+' '+bugs.length+' '+spawned+'/'+quota+' '+state")});done=1}
  if(steps%600==0)await real()}
 for(const w of PG){E(w,"NET.on?coEnd():0;state='menu';clearField();1")}
 return JSON.stringify(out)}'''
gun=os.environ.get('GUN','smg');RUN=RUN.replace("%s",gun).replace("%L",os.environ.get("LOAD","0")).replace("%M",os.environ.get("LOAD2",os.environ.get("LOAD","0"))).replace("%K",os.environ.get("SK2","sk"))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for r in range(runs):
        g=b.new_page(viewport={'width':700,'height':300});errs=[];g.on('pageerror',lambda e:errs.append(str(e)[:200]))
        def srv(q):
            u=q.request.url.split('?')[0].replace('http://127.0.0.1:8999','')
            if u=='/x':return q.fulfill(body='<iframe name=h src="/bug-basher-fps/" width=320 height=200></iframe>'+('' if mode=='solo' else '<iframe name=g src="/bug-basher-fps/" width=320 height=200></iframe>'),content_type='text/html')
            if u=='/bug-basher-fps/':return q.fulfill(body=H,content_type='text/html')
            if u.endswith(('/ads.js','/cloud.js')) or u.startswith('/api'):return q.fulfill(body='',content_type='text/javascript')
            f=root+u
            return q.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream') if os.path.isfile(f) else q.fulfill(status=404,body='')
        g.route('**/*',srv);g.add_init_script(PRE);g.goto('http://127.0.0.1:8999/x');g.wait_for_timeout(2500)
        o=json.loads(g.evaluate(RUN,[mode,seed+r*101,skill,maxw]));print(json.dumps({'mode':mode,'run':r,'o':o,'err':errs[:3]}),flush=True);g.close()
