# Makes the itch.io zip of Mochi's Cozy Café from the live game: python3 itch/build.py OUT.zip
import os, sys, zipfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(root + '/mochis-cozy-cafe/index.html').read()
def swap(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
swap('<script src="../cloud.js" data-game="mochis-cozy-cafe"></script><script src="../ads.js"></script>', '<script>\n' + open(root + '/itch/friends.js').read() + '</script>')
swap('<link rel="manifest" href="manifest.webmanifest">\n', '')
swap('<link href="/fonts/games.css" rel="stylesheet">', '<link href="fonts/games.css" rel="stylesheet">')
g = root + '/mochis-cozy-cafe/'
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('index.html', s)
    for f in ('apple-touch-icon.png', 'favicon-32.png', 'icon-192.png'): z.write(g + f, f)
    z.writestr('fonts/games.css', "@font-face{font-family:Fredoka;src:url(fredoka.woff2) format('woff2');font-weight:300 700;font-display:swap}\n")
    for f in ('fredoka.woff2', 'OFL.txt'): z.write(root + '/fonts/' + f, 'fonts/' + f)
