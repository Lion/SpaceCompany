"""
The people of Ool-Kanar. One eye each, and otherwise nobody's like anybody else: a shape of head, a way of wearing
their feelers, an eyelid or an eyebrow, a hat, and something to wear (js/data/worlds/proxima.js says who they are).
"""
from px import *
from people import LOOKS, HEADS, person, squash, over, tint, eye1
from people_faces import KIND, bust, neck, mass, lump
from ooli import BONE, CORAL, MAG, LILAC, MOSS, AQUA
PG = 'ooli'
SHAPE = dict(round=(8, 7.4, 0), tall=(6.8, 9.2, -1.6), wide=(10, 6.4, .6), small=(6.6, 6, 1), pear=(8.6, 7.4, 0), egg=(7.2, 8.4, -.8))

def topper(c, k, x, y, s, A, B, d):
    """A hat, sitting at (x, y), s times the size it is on the map."""
    q = s * 1.
    if k == 'cone': c.poly([(x - 5 * q, y), (x + 5 * q, y), (x + 1 * q, y - 11 * q)], A[3]); c.poly([(x - 5 * q, y), (x - 1.5 * q, y), (x + 1 * q, y - 11 * q)], A[4]); c.el(x, y, 6 * q, 1.6 * q, B[3]); c.ball(x + 1 * q, y - 11 * q, 2 * q, 2 * q, B, False)
    if k == 'bowler': c.dome(x, y, 6 * q, 6 * q, A); c.el(x, y, 8 * q, 1.8 * q, A[2]); c.el(x, y - .5 * q, 8 * q, 1.4 * q, A[4]); c.r(round(x - 5.6 * q), round(y - 2.4 * q), round(11 * q), max(1, round(q)), B[3])
    if k == 'brim': c.el(x, y + .6 * q, 11 * q, 2.8 * q, A[2]); c.el(x, y, 11 * q, 2.6 * q, A[4]); c.dome(x, y - .6 * q, 5.4 * q, 5 * q, A); c.r(round(x - 5 * q), round(y - 2.2 * q), round(10 * q), max(1, round(1.4 * q)), B[3])
    if k == 'tall': c.r(round(x - 4 * q), round(y - 10 * q), round(8 * q), round(10 * q), A[3]); c.r(round(x - 4 * q), round(y - 10 * q), round(2 * q), round(10 * q), A[4]); c.r(round(x + 2.6 * q), round(y - 10 * q), round(1.4 * q), round(10 * q), A[2]); c.r(round(x - 4 * q), round(y - 3 * q), round(8 * q), round(2 * q), B[3]); c.el(x, y, 7 * q, 1.6 * q, A[2]); c.el(x, y - .5 * q, 7 * q, 1.2 * q, A[4])
    if k == 'cap':
        c.dome(x, y + .6 * q, 7 * q, 5.4 * q, A); c.r(round(x - 7 * q), round(y - .6 * q), round(14 * q), round(1.6 * q), B[3])
        if d != 'u': c.el(x + (7 * q if d == 'r' else 0), y + 1.2 * q, 5 * q, 1.4 * q, B[2])
        c.ball(x, y - 4.6 * q, 1.2 * q, 1 * q, B, False)
    if k == 'turban': c.ball(x, y - 1.6 * q, 8 * q, 4 * q, A, False); c.ball(x - 1 * q, y - 4.6 * q, 5 * q, 3.4 * q, A, False); c.line(round(x - 6 * q), round(y), round(x + 4 * q), round(y - 4 * q), A[2]); (c.ball(x + (3 * q if d == 'r' else 0), y - 2.4 * q, 1.6 * q, 1.6 * q, B, False) if d != 'u' else 0)
    if k == 'pot': c.r(round(x - 6 * q), round(y - 5 * q), round(12 * q), round(6 * q), A[3]); c.r(round(x - 6 * q), round(y - 5 * q), round(3 * q), round(6 * q), A[4]); c.r(round(x - 7 * q), round(y - 5 * q), round(14 * q), max(1, round(q)), A[5]); c.r(round(x + 6 * q), round(y - 3.4 * q), round(5 * q), max(1, round(1.4 * q)), B[2])
    if k == 'night': c.poly([(x - 6.6 * q, y + .6 * q), (x + 6.6 * q, y + .6 * q), (x + 2 * q, y - 7 * q), (x - 11 * q, y - 2 * q), (x - 7 * q, y - 3 * q)], A[3]); c.poly([(x - 6.6 * q, y + .6 * q), (x, y + .6 * q), (x + 1 * q, y - 6.6 * q), (x - 7 * q, y - 3 * q)], A[4]); c.r(round(x - 7 * q), round(y - .6 * q), round(14 * q), round(1.8 * q), B[4]); c.ball(x - 11 * q, y - 1 * q, 1.9 * q, 1.9 * q, B, False)
    if k == 'crown': c.r(round(x - 6 * q), round(y - 2 * q), round(12 * q), round(2.6 * q), A[3]); c.r(round(x - 6 * q), round(y - 2 * q), round(12 * q), max(1, round(.8 * q)), A[5]); [c.poly([(x + (a - 1.8) * q, y - 1.8 * q), (x + a * q, y - 6 * q), (x + (a + 1.8) * q, y - 1.8 * q)], A[3 if a else 4]) or c.ball(x + a * q, y - 6 * q, 1 * q, 1 * q, B, False) for a in (-4, 0, 4)]
    if k == 'doctor': c.r(round(x - 7.4 * q), round(y + .4 * q), round(14.8 * q), round(1.8 * q), A[4]); (c.ball(x + (4 * q if d == 'r' else 0), y - .4 * q, 2.7 * q, 2.7 * q, METAL, False) if d != 'u' else 0)
    if k == 'loaf': c.ball(x, y - 2.4 * q, 6.6 * q, 3.8 * q, A, False); [c.line(round(x + a * q), round(y - 4.6 * q), round(x + (a + 1.4) * q), round(y - 2.4 * q), A[5]) for a in (-3, 0, 3)]
    if k == 'brolly': c.line(round(x), round(y), round(x), round(y - 12 * q), WOOD[3]); c.dome(x, y - 8 * q, 12 * q, 7 * q, A); [c.el(x + a * q, y - 8 * q, 3 * q, 1.4 * q, A[1]) for a in (-9, -3, 3, 9)]; c.ball(x, y - 15.4 * q, 1 * q, 1.4 * q, B, False)
    if k == 'bell': c.dome(x, y - .4 * q, 4.4 * q, 6.4 * q, A); c.r(round(x - 5.6 * q), round(y - 1.4 * q), round(11 * q), round(1.8 * q), A[2]); c.ball(x, y - 7 * q, 1.4 * q, 1.4 * q, A, False)
    if k == 'plant': c.r(round(x - 3.6 * q), round(y - 4 * q), round(7.2 * q), round(4.4 * q), B[3]); c.r(round(x - 4 * q), round(y - 4.6 * q), round(8 * q), max(1, round(1.2 * q)), B[4]); [c.poly([(x, y - 4 * q), (x + a * q, y - 8 * q), (x + a * 1.5 * q, y - 11 * q), (x + a * .4 * q, y - 8 * q)], A[3 if a > 0 else 4]) for a in (-3.4, 3.4)]; c.ball(x, y - 10 * q, 1.7 * q, 2 * q, PINK, False)
    if k == 'miner': c.dome(x, y + .8 * q, 7.4 * q, 6 * q, A); c.r(round(x - 8 * q), round(y - .2 * q), round(16 * q), round(1.4 * q), A[2]); (c.ball(x + (5 * q if d == 'r' else 0), y - 2.6 * q, 2 * q, 2 * q, B, False), c.glow(oval(x + (5 * q if d == 'r' else 0), y - 2.6 * q, 2 * q, 2 * q), GLOW['lamp'])) if d != 'u' else 0
    if k == 'scarf': c.dome(x, y + 2 * q, 8.4 * q, 6.4 * q, A); [c.r(round(x + a * q), round(y - b * q), max(1, round(q)), max(1, round(q)), B[5]) for a, b in ((-4, 1), (0, 3), (4, 1), (-1, -1))]
    if k == 'bow': [c.poly([(x, y - 1 * q), (x + a * 6 * q, y - 5 * q), (x + a * 6 * q, y + 2 * q)], A[3 if a > 0 else 4]) for a in (-1, 1)]; c.ball(x, y - 1.4 * q, 1.7 * q, 1.7 * q, B, False)
    if k == 'tuft': [c.poly([(x + (a - 1.4) * q, y + 1 * q), (x + (a * 1.7) * q, y - h * q), (x + (a + 1.4) * q, y + 1 * q)], A[4 if a < 0 else 3]) for a, h in ((-3, 4), (3, 4), (-1.4, 6), (1.4, 6), (0, 7))]

def feelers(c, L, S, F, dy, xs, y0, s, up, back):
    """The ways of wearing them: ball, curl, droop, leaf, one, tall, short, star, or none."""
    k = L.get('wear', 'ball'); w = max(1, round(1.6 * s) if s > 1 else 1)
    for i, x in enumerate(xs if k != 'one' else [sum(xs) / 2]):
        sg = -1 if i == 0 else 1; b = x / 2 if k != 'one' else x; h = dict(tall=9, short=3, droop=5, one=8).get(k, 6) * s; col = S[1 if back else 3 if sg < 0 else 2]
        if k == 'none': return
        tx, ty = x, y0 - h
        if k == 'droop': c.curve([(b, y0), (b, y0 - h), (x + sg * 3 * s, y0 - 1 * s)], col, w); tx, ty = x + sg * 3 * s, y0 + .5 * s
        elif k == 'curl': c.curve([(b, y0), (b, y0 - h * 1.2), (x + sg * 2 * s, y0 - h)], col, w); c.curve([(x + sg * 2 * s, y0 - h), (x + sg * 3.4 * s, y0 - h * .5), (x + sg * 1 * s, y0 - h * .5)], col, w); tx, ty = x + sg * 1 * s, y0 - h * .55
        else: c.curve([(b, y0), (b, y0 - h * .75), (x, y0 - h + s)], col, w)
        if k == 'leaf': c.poly([(tx - 1 * s, ty + 1 * s), (tx + sg * 5 * s, ty - 4 * s), (tx + sg * 4 * s, ty + 1.6 * s)], F[3]); c.poly([(tx - 1 * s, ty + 1 * s), (tx + sg * 5 * s, ty - 4 * s), (tx + sg * 2 * s, ty - .5 * s)], F[5])
        elif k == 'star': c.r(round(tx - 2.4 * s), round(ty - .5 * s), round(5 * s), max(1, round(s)), F[4]); c.r(round(tx - .5 * s), round(ty - 2.4 * s), max(1, round(s)), round(5 * s), F[4]); c.ball(tx, ty, 1.4 * s, 1.4 * s, F, False)
        else: c.ball(tx + .5, ty, (1.5 if k == 'curl' else 2) * s, (1.5 if k == 'curl' else 2) * s, F, False); c.p(tx - 1, ty - 1, F[5])
def marks(c, L, m, x, y, rx, ry, s):
    if L.get('spots'): R = L['spots']; [c.fill(m & oval(x + a * rx, y + b * ry, r * s, r * s * .9), R[4 if a < 0 else 3]) for a, b, r in ((-.72, -.35, 1.3), (.66, -.5, 1.6), (.78, .2, 1), (-.62, .5, 1), (-.2, -.86, 1.1), (.45, .72, .9))]
    if L.get('stripe'): R = L['stripe']; [c.fill(m & (np.abs(XX + .5 - x - a * rx) < .9 * s) & (YY < y - ry * .3), R[3]) for a in (-.6, 0, .6)]
    if L.get('cheeks'): R = L['cheeks']; [c.fill(m & oval(x + a * rx, y + ry * .45, 1.7 * s, 1.1 * s), R[3]) for a in (-.66, .66)]
def lids(c, L, x, y, r, S, s, blink=False):
    """What goes round the eye: a heavy lid, lashes, a monocle, spectacles, an eyebrow, a moustache."""
    if L.get('sleepy') and not blink: c.fill(oval(x, y, r, r) & (YY < y - r * .1), S[3]); c.fill(oval(x, y, r, r) & (YY >= y - r * .1) & (YY < y - r * .1 + max(1, s)), S[1])
    if L.get('lash') and not blink: [c.line(round(x + a * r * .8), round(y - r * .75), round(x + a * r * 1.25), round(y - r * 1.25), INK) for a in (-1, 0, 1)]
    if L.get('glass'): R = L['glass']; c.fill(oval(x, y, r + 1.3 * s, r + 1.3 * s) & ~oval(x, y, r + .3 * s, r + .3 * s), R[3]); c.fill(oval(x, y, r + 1.3 * s, r + 1.3 * s) & ~oval(x, y, r + .3 * s, r + .3 * s) & (YY < y - r * .4), R[5])
    if L.get('brow'): R = L['brow']; h = round(y - r - 1.6 * s); c.curve([(x - r * 1.1, h + 1.5 * s), (x, h - 1.4 * s), (x + r * 1.1, h + (1.5 if L.get('kindly', 1) else -1) * s)], R[2], max(1, round(1.8 * s))); c.curve([(x - r * 1.1, h + .8 * s), (x, h - 2 * s), (x + r * .6, h)], R[4], 1)
def under(c, L, x, y, s):
    if L.get('tash'): R = L['tash']; [c.poly([(x, y - 1 * s), (x + a * 4 * s, y - 1.4 * s), (x + a * 6.4 * s, y - 2.6 * s), (x + a * 4.6 * s, y + 1.2 * s), (x, y + 1 * s)], R[3 if a > 0 else 4]) for a in (-1, 1)]
    if L.get('beard'): R = L['beard']; c.poly([(x - 5 * s, y - 1.4 * s), (x + 5 * s, y - 1.4 * s), (x + 3.4 * s, y + 4 * s), (x, y + 7 * s), (x - 3.4 * s, y + 4 * s)], R[3]); c.poly([(x - 5 * s, y - 1.4 * s), (x - 1 * s, y - 1.4 * s), (x - 1 * s, y + 5 * s), (x - 3.4 * s, y + 4 * s)], R[4]); c.line(round(x + 1 * s), round(y), round(x + 1 * s), round(y + 4 * s), R[2])

def head(c, d, blink, L, dy):
    S, F, I = L['skin'], L['feel'], L['iris']; rx, ry, oy = SHAPE[L.get('shape', 'round')]; y = -19 + oy + dy; top = y - ry; xs = {'d': (-6, 6), 'u': (-6, 6), 'r': (-1, 5)}[d]
    feelers(c, L, S, F, dy, xs, top + 2, 1, True, d == 'u'); c.ball(0, y, rx, ry, S); m = oval(0, y, rx, ry)
    if L.get('shape') == 'pear': c.ball(0, y + 3, 9.4, 5, S, False); m |= oval(0, y + 3, 9.4, 5)
    marks(c, L, m, 0, y, rx, ry, 1); r = min(4.4, ry * .62)
    if d == 'd': eye1(c, 0, y, r, I, blink, S); lids(c, L, 0, y, r, S, 1, blink); (c.r(-1, y + ry - 1.4, 2, 1, S[1]) if not (L.get('tash') or L.get('beard')) else under(c, L, 0, y + ry - .6, .8))
    if d == 'r': t = C(); ex = rx - 2.6; eye1(t, ex, y, r - .4, I, blink, S); lids(t, L, ex, y, r - .4, S, 1, blink); t.a[:, OX + int(rx):] = 0; c.put(t); (c.r(4, y + ry - 1.4, 2, 1, S[1]) if not (L.get('tash') or L.get('beard')) else under(c, L, 3, y + ry - .6, .7))
    if d == 'u': c.r(-4, y + 2, 2, 1, S[4]); c.r(1, y - 1, 2, 1, S[4]); c.r(2, y + 3, 2, 1, S[2])
    if L.get('hat'): k, A, B = L['hat']; o = C(); topper(o, k, 0, round(top + (2.6 if k in ('scarf', 'cap', 'miner', 'night', 'turban', 'doctor') else 1.6)), .9, A, B, d); over(c, o)
HEADS['oolk'] = head

MOUTH = dict(smile=["m......m", ".mm..mm.", "...mm..."], open=[".mmmmmm.", "..rttr..", "...mm..."], small=["........", "..m..m..", "...mm..."], firm=["........", ".mmmmmm.", "........"], oh=["...mm...", "..mrrm..", "...mm..."], grin=["mmmmmmmm", "mwwwwwwm", ".mmmmmm."], wobble=["........", ".mm..mm.", "m..mm..m"], smirk=["......m.", ".mmmmm..", "........"])
def face(c, n):
    L = LOOKS[n]; S, F, I = L['skin'], L['feel'], L['iris']; bust(c, L)
    if not L.get('extras', {}).get('scarf'): mass(c, oval(0, -15, 9, 3), L['trim'], lo=1)
    neck(c, L); rx, ry, oy = SHAPE[L.get('shape', 'round')]; k = 2; rx, ry = rx * 2.18, ry * 1.97; y = -31 + oy * 1.2; o = C(); feelers(o, L, S, F, 0, (-14, 14), y - ry + 3, 1.9, True, False); over(c, o)
    o = C(); o.ball(0, y, rx, ry, S); m = oval(0, y, rx, ry)
    if L.get('shape') == 'pear': o.ball(0, y + 6, 20, 10, S, False); m |= oval(0, y + 6, 20, 10)
    marks(o, L, m, 0, y, rx, ry, 2); over(c, o); r = min(9.4, ry * .62); o = C(); o.el(0, y, r + .8, r + .8, S[1]); o.el(0, y, r, r, WHITE[5]); e = oval(0, y, r, r); o.fill(e & ~oval(0, y + 1.6, r, r), WHITE[2]); o.fill(e & ~oval(-1, y - 1, r + .2, r + .2), WHITE[3])
    o.el(0, y + .5, r * .66, r * .7, I[1]); o.el(0, y + 1, r * .57, r * .61, I[3]); o.fill(oval(0, y + 1, r * .57, r * .61) & (YY > y + 2), I[4]); o.el(0, y + .5, r * .33, r * .4, INK); o.r(-4, round(y - 4), 3, 3, (255, 255, 255)); o.r(2, round(y + 3), 2, 2, I[5]); c.put(o); lids(c, L, 0, y, r, S, 2)
    my = round(y + ry * .68)
    if L.get('tash') or L.get('beard'): o = C(); under(o, L, 0, my + 2, 1.8); over(c, o)
    if not L.get('beard'): c.m(-4, my + (3 if L.get('tash') else 0), MOUTH[L.get('mouth', 'smile')], dict(m=S[0], r=RED[2], t=PINK[4], w=WHITE[5]))
    if L.get('hat'): k, A, B = L['hat']; o = C(); topper(o, k, 0, round(y - ry + (5.5 if k in ('scarf', 'cap', 'miner', 'night', 'turban', 'doctor') else 3)), 1.75, A, B, 'd'); over(c, o)
KIND['oolk'] = face

ROSE = ramp('5a1f48', '8f3560', 'c0587c', 'e6869a', 'f8b4b4', 'ffe2d8'); SKY = ramp('1f2f6a', '2f5a96', '4a8cc0', '76b8dc', 'a8dcee', 'e4f8fa'); LIME = ramp('1f4a4a', '3a6e44', '6a9a42', '9cc452', 'cce47c', 'f2facc'); PLUM = ramp('2a1444', '4a2260', '6e3a80', '9456a0', 'bc82c0', 'e8c0e0'); PEACH = ramp('6a2f4a', 'a0525a', 'd0806a', 'f0ac84', 'ffd0a4', 'fff0d8'); MINT = ramp('1f4f5a', '2f7a78', '4fa894', '82d0ae', 'b4ecca', 'e8fce8'); ASH = ramp('34345a', '56587c', '7c809e', 'a4aac0', 'ccd2dc', 'f0f4f4')
def folk(n, skin, feel, iris, top, trim, robe=1, **k):
    legs = k.pop('legs', None); LOOKS['ok_' + n] = dict(kind='oolk', skin=skin, feel=feel, iris=iris, top=top, trim=trim, shoes=k.pop('shoes', trim), extras=k.pop('extras', {}), **({} if not robe else dict(robe=1)), **({} if robe else dict(legs=legs or [top[0]] + top[:5])), **k)
folk('kib', ROSE, TEAL, BLUE, TEAL, GOLD, 0, brow=WOOD, mouth='grin', shape='wide', extras=dict(apron=GOLD, pads=GOLD))
folk('teeb', TEAL, GOLD, PURPLE, PINK, CREAM, 0, hat=('cap', WHITE, PINK), mouth='open', shape='egg', extras=dict(apron=WHITE, scarf=CREAM))
folk('ossa', STRAW, RED, TEAL, PURPLE, GOLD, glass=GOLD, mouth='firm', wear='curl', shape='tall', extras=dict(strap=WOOD, collar=WHITE))
folk('zorl', PINK, TEAL, ORANGE, INDIGO, GOLD, 0, hat=('bowler', INDIGO, GOLD), tash=IRON, extras=dict(pads=GOLD, medal=GOLD, cape=RED))
folk('ilik', LIME, ORANGE, RED, CORAL, GOLD, 0, wear='tall', mouth='open', shape='small', extras=dict(stripes=CREAM))
folk('mora', PURPLE, GOLD, GREEN, GOLD, ORANGE, small=1, child=1, hat=('tall', IRON, CORAL), wear='none', mouth='grin')
folk('una', AQUA, PINK, INDIGO, SKY, WHITE, wear='droop', cheeks=PINK, mouth='small', extras=dict(cape=AQUA))
folk('pell', GOLD, RED, BLUE, RED, GOLD, 0, hat=('bell', GOLD, RED), mouth='oh', extras=dict(buttons=GOLD, collar=CREAM))
folk('yub', MINT, MAG, GOLD, INDIGO, CREAM, 0, brow=IRON, spots=TEAL, mouth='wobble', extras=dict(bib=WOOD))
folk('grenna', PEACH, MOSS, GREEN, MOSS, CREAM, hat=('loaf', MOSS, GOLD), wear='short', cheeks=RED, mouth='smile', wide=1, extras=dict(apron=WHITE))
folk('hurro', CORAL, STRAW, TEAL, ORANGE, GOLD, 0, hat=('brim', STRAW, TEAL), shape='wide', mouth='smile', extras=dict(stripes=GOLD, strap=WOOD))
folk('wimwim', LILAC, CORAL, ORANGE, TEAL, CORAL, shape='wide', wear='short', cheeks=PINK, mouth='wobble', spots=PLUM)
folk('bup', GREEN, GOLD, PURPLE, RED, GOLD, hat=('crown', GOLD, RED), brow=WHITE, wide=1, mouth='firm', extras=dict(medal=GOLD, cape=PURPLE, collar=WHITE))
folk('oolma', MAG, GOLD, AQUA, CREAM, MAG, hat=('scarf', TEAL, GOLD), wear='none', lash=1, mouth='smirk', extras=dict(coat=TEAL))
folk('tikto', SLATE, CREAM, RED, PLUM, SLATE, 0, sleepy=1, shape='tall', wear='droop', mouth='firm', extras=dict(scarf=RED))
folk('bessbo', ORANGE, TEAL, GREEN, BLUE, CREAM, 0, shape='pear', cheeks=RED, mouth='grin', wear='curl', extras=dict(bib=CREAM))
folk('neem', INDIGO, GOLD, GOLD, WOOD, GOLD, hat=('tall', WOOD, GOLD), glass=METAL, beard=WHITE, wear='none', extras=dict(tie=RED, coat=WOOD))
folk('lumla', PINK, CREAM, BLUE, LILAC, CREAM, sleepy=1, hat=('night', LILAC, CREAM), wear='none', mouth='wobble', extras=dict(apron=PINK))
folk('fos', ASH, GOLD, CORAL, WHITE, GOLD, shape='tall', beard=ASH, brow=ASH, wear='curl', extras=dict(cape=CREAM, medal=GOLD))
folk('quilla', RED, WHITE, GOLD, WHITE, RED, lash=1, wear='star', mouth='oh', extras=dict(scarf=PURPLE))
folk('obo', SKY, ORANGE, CORAL, STRAW, SKY, 0, shape='egg', wear='droop', mouth='small', extras=dict(pack=CORAL, belt=WOOD))
folk('zimma', MOSS, PINK, MAG, CORAL, MOSS, hat=('plant', MOSS, CORAL), wear='none', lash=1, mouth='smile', extras=dict(strap=WOOD))
folk('dok', CREAM, RED, TEAL, WHITE, TEAL, 0, hat=('doctor', TEAL, WHITE), mouth='grin', shape='egg', extras=dict(coat=WHITE, panel=TEAL))
folk('shonni', STRAW, PURPLE, RED, SKY, GOLD, 0, shape='small', wear='tall', mouth='oh', extras=dict(pack=GOLD, scarf=ORANGE))
folk('pom', PLUM, RED, GOLD, IRON, GOLD, 0, hat=('miner', GOLD, RED), wide=1, wear='none', cheeks=PINK, mouth='grin', extras=dict(pads=IRON, belt=GOLD))
folk('merritra', PEACH, PURPLE, INDIGO, PURPLE, GOLD, hat=('turban', INDIGO, CORAL), wear='none', lash=1, mouth='open', extras=dict(cape=INDIGO, collar=GOLD))
folk('taffool', WOOD, GOLD, GREEN, ORANGE, WOOD, 0, hat=('miner', CORAL, GOLD), wear='none', tash=WOOD, wide=1, extras=dict(bib=DARKWOOD))
folk('nibs', MINT, RED, BLUE, RED, WHITE, 0, child=1, shape='egg', wear='short', stripe=TEAL, mouth='grin', extras=dict(stripes=WHITE))
folk('lil', BLUE, WHITE, ORANGE, GREEN, WHITE, hat=('bowler', GREEN, WHITE), lash=1, wear='none', mouth='wobble', extras=dict(medal=GOLD, collar=WHITE, strap=WHITE))
folk('orrin', GREEN, INDIGO, CREAM, SLATE, INDIGO, 0, glass=RED, shape='small', wear='curl', mouth='wobble', extras=dict(coat=SLATE, scarf=INDIGO))
folk('gruu', INDIGO, LILAC, LILAC, ASH, INDIGO, sleepy=1, shape='wide', wear='droop', mouth='firm', hat=('cone', ASH, LILAC))
folk('ettiemo', GOLD, MAG, TEAL, MAG, TEAL, hat=('brolly', CORAL, GOLD), wear='none', mouth='grin', extras=dict(apron=TEAL))
folk('vonn', TEAL, WHITE, RED, IRON, WHITE, 0, hat=('bow', RED, GOLD), spots=MINT, wear='short', mouth='open', extras=dict(stripes=WHITE, belt=RED))
folk('ish', RED, GOLD, GREEN, WOOD, CREAM, hat=('pot', METAL, IRON), wide=1, shape='pear', wear='none', cheeks=ORANGE, mouth='smile', extras=dict(apron=CREAM))
folk('murl', SKY, AQUA, PURPLE, WHITE, AQUA, hat=('turban', WHITE, AQUA), sleepy=1, wear='none', mouth='smirk', shape='pear')
folk('hesh', PURPLE, CORAL, GOLD, CORAL, PURPLE, 0, sleepy=1, tash=GOLD, shape='wide', wear='curl', extras=dict(coat=AQUA))
folk('oolu', LILAC, GOLD, GREEN, CREAM, LILAC, beard=LILAC, brow=LILAC, wear='droop', shape='tall', extras=dict(coat=PINK))
for n in [k for k in LOOKS if k.startswith('ok_')]:
    L = LOOKS[n]; art('c_' + n, PG, frames=48, shadow=None)(squash(person(L)) if L.get('child') else person(L))
    def _p(n):
        def fn(c): o = C(); face(o, n); o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)
        art('p_' + n, PG, shadow=None)(fn)
    _p(n)
