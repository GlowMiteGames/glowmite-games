#!/usr/bin/env python3
"""cos.py OUT_PREFIX MODE [skins] [weapons]   MODE: pic | charm | fp | fpc"""
import sys,base64,io,mimetypes,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
html='/home/claude/wt-cos/bug-basher-fps/index.html'
out,mode=sys.argv[1:3]
SK=(sys.argv[3] if len(sys.argv)>3 else 'carbon,camo,arctic,glow,brass,route,price,slime').split(',')
WP=(sys.argv[4] if len(sys.argv)>4 else 'pistol,smg,shotgun,ar,rifle,knife,bat,axe,katana').split(',')
root='/home/claude/wt-cos'
H=open(html).read();i=H.rindex('})();');H=H[:i]+'window.__e=x=>eval(x);'+H[i:]
def srv(r):
    u=r.request.url.split('?')[0].replace('http://t.test','')
    if u.endswith('/bug-basher-fps/'):return r.fulfill(body=H,content_type='text/html')
    if u.endswith(('/ads.js','/cloud.js')):return r.fulfill(body='',content_type='text/javascript')
    f=root+u
    if os.path.isfile(f):return r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    r.fulfill(status=404,body='')
def sheet(ims,n,name):
    w,h=ims[0][1].size;W=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)),(16,24,26));d=ImageDraw.Draw(W)
    for i,(t,a) in enumerate(ims):
        p=(i%n*w,i//n*h);W.paste(a,p,a if a.mode=='RGBA' else None);d.text((p[0]+6,p[1]+4),t,fill=(255,255,255))
    if W.width>1900:W=W.resize((1900,W.height*1900//W.width),Image.LANCZOS)
    W.save(name,quality=92);print(name,W.size)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':900,'height':500})
    g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.on('console',lambda m:m.type in('error','warning') and ('shader' in m.text.lower() or 'THREE' in m.text) and print('con',m.text[:900]))
    g.add_init_script("localStorage.setItem('bbfps1',JSON.stringify({tip:1,coins:3000,own:['pistol','knife','ar','bat'],cur:'ar',cos:{carbon:1,camo:1,arctic:1,glow:1,brass:1,route:1,price:1,slime:1,mite:1,tags:1,bus:1,tomato:1,vial:1,crown:1},set:{fx:0,hq:0,dr:0}}))")
    g.route('http://t.test/**',srv);g.goto('http://t.test/bug-basher-fps/');g.wait_for_timeout(2500)
    g.mouse.click(300,200);g.wait_for_timeout(7000);g.mouse.click(300,200)
    E=lambda s:g.evaluate('s=>window.__e(s)',s)
    def pic(k,s=''):
        u=E("wPic('%s','%s')"%(k,s))
        if not u:print('EMPTY',k,s);return Image.new('RGBA',(360,180))
        return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
    CH=['mite','tags','bus','tomato','vial','crown']
    if mode=='pic':
        for s in SK:pass
        ims=[(w+' '+s,pic(w,'' if s=='none' else s)) for w in WP for s in SK];sheet(ims,len(SK) if len(WP)>1 else 4,out)
    if mode=='charm':sheet([(c,pic('~'+c)) for c in CH],3,out)
    if mode in('fp','fpc'):
        ims=[]
        E("startRun()")
        for s in SK:
            E("startRun()");E("P.hp=P.max=1e6")
            for w in WP:
                if mode=='fp':E("S.ws='%s';S.wc='mite';setWeapon('%s')"%('' if s=='none' else s,w))
                else:E("S.ws='';S.wc='%s';setWeapon('%s')"%(s,w))
                g.wait_for_timeout(1400);ims.append((w+' '+s,Image.open(io.BytesIO(g.screenshot())).convert('RGB').crop((330,150,900,500) if mode=='fp' else (440,250,680,430))))
        sheet(ims,3,out)
