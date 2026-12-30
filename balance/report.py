import sys,json,statistics as S
def load(f):return [json.loads(l) for l in open(f) if l.startswith('{')]
for f in sys.argv[1:]:
    R=load(f);nw=[x['o'][-1].get('w',0) for x in R];st=[x['o'][-1]['stuck'] for x in R if 'stuck' in x['o'][-1]];er=[x['err'] for x in R if x['err']]
    print(f,'runs',len(R),'end wave median',S.median(nw),sorted(nw),'stuck',st[:3],'err',er[:2])
    by={}
    for x in R:
        for w in x['o']:
            if 'd' in w:by.setdefault(w['w'],[]).append(w)
    for lo,hi in((1,4),(5,5),(6,9),(10,10),(11,14),(15,15),(16,19),(20,20),(21,24),(25,25),(26,30)):
        L=[w for k in by for w in by[k] if lo<=k<=hi]
        if not L:continue
        n=len(L[0]['d']);m=lambda j:S.mean(sum(d[j] for d in w['d'])/n for w in L)
        print(f'  w{lo}-{hi} n={len(L)} time {S.mean(w["t"] for w in L):.0f}s dmgTaken/player {m(0):.2f} kills/p {m(1):.0f} downs/p {m(4):.2f} wipe {sum(1 for w in L if w.get("dead"))/len(L):.2f}'+(f' | BOSS {S.mean(w["x"][0][0] for w in L):.0f}s' if lo==hi else '')+f' lowestHP {S.mean(min(q[1] for q in w["x"]) for w in L):.2f} heals/p {S.mean(sum(q[2] for q in w["x"])/n for w in L):.1f}')
