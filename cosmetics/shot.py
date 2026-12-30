#!/usr/bin/env python3
"""shot.py HTML OUT.jpg VIEW key[,key...]   VIEW: front|back|side|face|faceside, or several joined with +
keys: sarge0..2 maya0..2 gus0..2 ivy0..2. No server needed. Prints triangle counts and page errors."""
import sys,base64,io,mimetypes,os
from playwright.sync_api import sync_playwright
from PIL import Image
html,out,views,keys=sys.argv[1:5];keys=keys.split(',');views=views.split('+')
root=os.path.dirname(os.path.dirname(os.path.abspath(html)))
H=open(html).read();i=H.rindex('})();');H=H[:i]+'window.__e=x=>eval(x);'+H[i:]
def srv(r):
    u=r.request.url.split('?')[0].replace('http://t.test','')
    if u.endswith('/bug-basher-fps/'):return r.fulfill(body=H,content_type='text/html')
    if u.endswith(('/ads.js','/cloud.js')):return r.fulfill(body='',content_type='text/javascript')
    f=root+u
    if os.path.isfile(f):return r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    r.fulfill(status=404,body='')
V={'front':(1,-.28),'back':(1,3.14-.3),'side':(1,1.35),'face':(0,-.3),'faceside':(0,1.3),'hands':(2,-.28),'handsb':(2,2.84)}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':900,'height':560})
    g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.on('console',lambda m:m.type in('error','warning') and ('shader' in m.text.lower() or 'THREE' in m.text) and print('con',m.text[:900]))
    g.add_init_script("localStorage.setItem('bbfps1',JSON.stringify({tip:1,coins:3000,own:['pistol','knife','ar','bat'],cur:'ar',set:{fx:0,hq:0,dr:0}}))")
    g.route('http://t.test/**',srv);g.goto('http://t.test/bug-basher-fps/');g.wait_for_timeout(2500)
    E=lambda s:g.evaluate('s=>window.__e(s)',s);ims=[]
    for v in views:
        for k in keys:
            c,s=k[:-1],int(k[-1]);full,t=V[v]
            u=E("(()=>{const C=charModel('%s',%d);let n=0;for(const k of ['pel','tor','head','dt','dh'])if(C.g[k])n+=C.g[k].index.count/3;for(const q of[...C.g.th,...C.g.sn])n+=q.index.count/3;const r=(()=>{const F=%d,q=T.PerspectiveCamera.prototype.updateProjectionMatrix;if(F==2){T.PerspectiveCamera.prototype.updateProjectionMatrix=function(){q.call(this)};}const c=charShot('%s',%d,F?1:0,F==2?1500:F?460:460,F==2?2400:F?760:460,%f);if(F!=2||!c)return c;const o=document.createElement('canvas');o.width=460;o.height=300;o.getContext('2d').drawImage(c,250,700,1000,652,0,0,460,300);return o})();return[r?r.toDataURL():'',n]})()"%(c,s,full,c,s,t))
            if v==views[0]:print(k,'triangles',int(u[1]))
            if not u[0]:print('EMPTY',k,v);continue
            a=Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGBA');ims.append(a)
if ims:
    n=len(keys) if len(views)>1 else min(4,len(ims));w,h=ims[0].size;rows=[ims[q:q+n] for q in range(0,len(ims),n)]
    W=Image.new('RGB',(w*n,sum(max(a.height for a in r) for r in rows)),(20,58,54));y=0
    for r in rows:
        for j,a in enumerate(r):W.paste(a,(j*w,y),a)
        y+=max(a.height for a in r)
    if W.width>1840:W=W.resize((1840,W.height*1840//W.width),Image.LANCZOS)
    W.save(out,quality=92);print(out,W.size)
