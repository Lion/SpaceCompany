"""
Portraits: head and shoulders, up to 56 by 56, for the talking boxes. They use the looks in people.py.
The chin is at about y = -18 and the picture is cut off flat at y = -6.
"""
from px import *
from people import LOOKS, page, over, tint

def sh(m, dx, dy): return np.roll(np.roll(m, dy, 0), dx, 1)
def mass(c, m, R, lo=3, hi=1, base=3):
    """A solid lump of colour: lit on its top left edge, in shade on its lower right."""
    c.fill(m, R[base]); c.fill(m & ~sh(m, -lo, -lo // 2), R[base - 1]); c.fill(m & ~sh(m, -1, -1), R[max(0, base - 2)]); c.fill(m & ~sh(m, hi, hi), R[min(5, base + 1)])
def lump(c, m, R, **k): o = C(); mass(o, m, R, **k); over(c, o)

# ---- faces
EYE = [".kkkk.", "kkddkk", "kWWddk", "kWWdik", "wkdijw", "wkijjw", ".wkkw."]
SOFT = ["......", ".kkkk.", "kWWddk", "kWWdik", ".kdik.", "..kk..", "......"]
def eyes(c, y, S, I, xs=(-11, 5), rows=EYE, white=None):
    for x in xs: c.m(x, y, rows, dict(k=INK, d=I[1], i=I[3], j=I[4], W=(255, 255, 255), w=white or WHITE[4]))
def brows(c, y, col, how='calm', xs=(-11, 6)):
    a, b = dict(calm=([(0, 1), (1, 0), (2, 0), (3, 0), (4, 0)],) * 2, up=([(0, 1), (1, 0), (2, -1), (3, -1), (4, -1)],) * 2, stern=([(0, -1), (1, 0), (2, 0), (3, 1), (4, 1)],) * 2, kind=([(0, 1), (1, 1), (2, 0), (3, 0), (4, -1)],) * 2)[how]
    for u, v in a: c.p(xs[0] + u, y + v, col); c.p(xs[0] + u, y + v + 1, col) if 0 < u < 4 else None; c.p(xs[1] + 4 - u, y + v, col); c.p(xs[1] + 4 - u, y + v + 1, col) if 0 < u < 4 else None
def mouth(c, y, S, how='smile'):
    k = dict(m=S[1], r=RED[2], t=PINK[4], w=WHITE[5], l=S[3])
    c.m(-4, y, dict(smile=["m......m", ".mm..mm.", "...mm..."], grin=["mmmmmmmm", "mwwwwwwm", ".mrttrm.", "..mmmm.."], open=[".mmmmmm.", ".rrrrrr.", "..rttr..", "...mm..."], small=["........", "..m..m..", "...mm..."], firm=["........", ".mmmmmm.", "...ll..."], smirk=["......m.", ".mmmmm..", "........"])[how], k)
def face(c, S, w=15):
    for s in (-1, 1): c.el(s * (w + .5), -28, 2.6, 3.6, S[3 if s < 0 else 2]); c.el(s * (w + .5), -28, 1.2, 2, S[2 if s < 0 else 1])
    m = oval(0, -34, w, 14) | polygon([(-w, -34), (w, -34), (w - .5, -26), (w - 4, -20), (4, -17), (-4, -17), (-w + 4, -20), (-w + .5, -26)])
    c.fill(m, S[4]); c.fill(m & ~sh(m, -3, -1), S[3]); c.fill(m & ~sh(m, 0, -2), S[3]); c.fill(m & ~sh(m, -1, -1), S[2])
    return m
def blush(c, S, y=-24): 
    q = (246, 150, 132) if S is SKIN[0] else tuple((np.array(S[3], int) * 6 + np.array((232, 88, 84)) * 4) // 10)
    for x in (-14, 9): c.r(x, y, 4, 2, q); c.p(x + 3, y, S[4]) if x > 0 else c.p(x, y + 1, S[4])

# ---- hair: a cap of it with a gap for the face; the points of the gap are the tips of the locks
LINES = dict(
  short=[(-14, -16), (-14, -31), (-12, -37), (-9, -36), (-5, -40), (0, -38), (4, -41), (8, -37), (11, -38), (14, -32), (14, -16)],
  messy=[(-14, -16), (-14, -29), (-11, -35), (-9, -33), (-6, -38), (-3, -33), (0, -38), (4, -34), (6, -39), (10, -33), (12, -36), (14, -29), (14, -16)],
  bob=[(-13, -16), (-13, -30), (-9, -35), (-1, -38), (4, -42), (7, -37), (11, -34), (13, -29), (13, -16)],
  sweep=[(-14, -16), (-14, -32), (-11, -37), (-4, -41), (4, -42), (9, -39), (12, -36), (14, -31), (14, -16)],
  long=[(-13, -16), (-13, -31), (-9, -37), (-2, -42), (0, -42), (6, -38), (11, -34), (13, -30), (13, -16)])
EXTRA = dict(bob=[[(-19, -36), (-13, -34), (-13, -23), (-15, -16), (-19, -16), (-22, -24)], [(19, -36), (13, -34), (13, -23), (15, -16), (19, -16), (22, -24)]], long=[[(-19, -36), (-13, -34), (-13, -20), (-12, -9), (-18, -7), (-21, -16)], [(19, -36), (13, -34), (13, -20), (12, -9), (18, -7), (21, -16)]],
  messy=[[(-13, -48), (-22, -44), (-15, -36)], [(-12, -46), (-12, -55), (-2, -50)], [(-3, -49), (5, -57), (8, -48)], [(9, -49), (20, -49), (16, -38)], [(-16, -40), (-22, -33), (-15, -29)], [(16, -40), (22, -32), (15, -29)]])
def hair(c, st, H, low=-24, w=18):
    win = polygon(LINES[st]); m = (oval(0, -36, w, 16.5) | (rect(-w, -36, 2 * w + 1, 36 + low) & (YY < low))) & ~win
    for e in EXTRA.get(st, ()): m |= polygon(e)
    m &= ~win if st == 'messy' else True; o = C(); mass(o, m, H, lo=4)
    pts = LINES[st][2:-2]
    for i, (x, y) in enumerate(pts):
        if i % 2 == 1 or st in ('bob', 'long', 'sweep'): o.fill(np.zeros_like(m), H[2]); L_ = C(); L_.curve([(x, y - 1), (x * .9, y - 5), (x * .45, -49)], H[2]); k = (L_.a[..., 3] > 0) & m; o.fill(k, H[2])
    # the shine: a broken band, following the round of the head
    for i, x in enumerate(range(-13, 9)):
        y = round(-45 + (x / 13) ** 2 * 5); h = (3, 4, 3, 2, 0, 3, 4, 2, 3, 0, 2)[i % 11]; o.fill(rect(x, y - h // 2, 1, h) & m, H[4]) if h else None; o.fill(rect(x, y - h // 2, 1, 1) & m, H[5]) if h > 3 else None
    over(c, o); return m
def locks(c, H, L_):
    """Loose pieces of hair, each a little polygon."""
    for pts in L_: lump(c, polygon(pts), H, lo=2)
def ball(c, x, y, r, H): o = C(); o.ball(x, y, r, r, H); o.line(x - r * .6, y + r * .2, x + r * .1, y + r * .7, H[2]); over(c, o)
def curls(c, H, P, r=5):
    for x, y in P: o = C(); m = oval(x, y, r, r - .3); mass(o, m, H, lo=2); o.r(round(x) - 2, round(y) - 3, 3, 1, H[5]); o.curve([(x - 1, y + 1), (x + 2, y + 1), (x + 1, y - 1)], H[2]); over(c, o, .6)
def beard(c, B, long, S):
    hi, md, lo, dk = (B[5], B[4], B[3], B[2]) if B is WHITE or B is CREAM else (B[4], B[3], B[2], B[1])
    m = polygon([(-16, -31), (-13, -27), (-9, -22), (-5, -23), (0, -22), (5, -23), (9, -22), (13, -27), (16, -31), (16, -21), (11, -14), (6, -11), (0, -10 if not long else -6), (-6, -11), (-11, -14), (-16, -21)])
    if long: m |= polygon([(-14, -20), (14, -20), (10, -11), (4, -6), (-3, -6), (-10, -11)])
    o = C(); o.fill(m, md); o.fill(m & ~sh(m, -4, -2), lo); o.fill(m & ~sh(m, -1, -1), dk); o.fill(m & ~sh(m, 1, 0), hi)
    for x in (-9, -4, 2, 7): o.curve([(x, -17), (x * .9 + 1, -13), (x * .5, -9)], lo if x < 5 else dk)
    for x in (-11, -6, 0): o.curve([(x, -19), (x + 1, -15), (x * .6 + 1, -11)], hi)
    over(c, o); t = C(); t.poly([(-9, -20), (-6, -24), (0, -23), (6, -24), (9, -20), (4, -19), (0, -21), (-4, -19)], hi if B is WHITE or B is CREAM else md); t.poly([(0, -23), (6, -24), (9, -20), (4, -19), (1, -20)], md if B is WHITE or B is CREAM else lo); over(c, t, .7); c.r(-2, -18, 5, 1, S[1]); c.r(-1, -17, 3, 1, RED[2])

def tash(c, B):
    pale = B is WHITE; t = C(); t.poly([(-12, -21), (-8, -25), (0, -24), (8, -25), (12, -21), (6, -20), (0, -22), (-6, -20)], B[4 if pale else 3]); t.poly([(0, -24), (8, -25), (12, -21), (6, -20), (0, -22)], B[3 if pale else 2]); t.curve([(-10, -22), (-7, -24), (-2, -24)], B[5 if pale else 4]); over(c, t, .7)

# ---- things worn on the head
def hat(c, n, Y, B):
    o = C()
    if n == 'hardhat':
        m = oval(0, -40, 18, 15.5) & (YY < -38); mass(o, m, Y, lo=4); r = oval(0, -42, 4, 14) & (YY < -38); mass(o, r, Y, lo=1, base=4); o.curve([(-13, -43), (-11, -49), (-6, -52)], Y[5], 2)
        b = oval(0, -37.5, 21, 3.4); mass(o, b, Y, lo=1); o.r(-17, -39, 24, 1, Y[5]); o.r(-5, -47, 10, 7, WHITE[4]); o.r(-5, -47, 10, 1, WHITE[5]); o.r(-5, -41, 10, 1, WHITE[2]); o.m(-3, -46, ["..oo..", ".oOOo.", "oOyyOo", ".oOOo.", "..oo.."], dict(o=TEAL[2], O=TEAL[3], y=GOLD[4]))
    if n in ('brim', 'bowler'):
        w, bw = (14, 23) if n == 'brim' else (17, 21); m = oval(0, -42, w, 13.5) & (YY < -40); mass(o, m, Y, lo=4); o.curve([(-9, -47), (-7, -52), (-2, -54)], Y[5], 2)
        if n == 'brim': o.curve([(-3, -54), (0, -52), (4, -54)], Y[2])
        o.r(-w, -44, 2 * w + 1, 4, B[3]); o.r(-w, -44, 9, 4, B[4]); o.r(w - 6, -44, 7, 4, B[2]); o.r(-w, -41, 2 * w + 1, 1, B[1])
        b = oval(0, -39, bw, 3.6 if n == 'brim' else 2.8); mass(o, b, Y, lo=1); o.r(-15, -41, 20, 1, Y[4])
        if Y is STRAW: [o.p(x, y, Y[2]) or o.p(x + 1, y, Y[2]) for x, y in ((-8, -50), (-3, -48), (3, -51), (7, -47), (-10, -46), (1, -46))]
    if n == 'flat':
        m = polygon([(-19, -40), (-18, -47), (-9, -53), (6, -53), (17, -48), (20, -40), (12, -38), (-12, -38)]); mass(o, m, Y, lo=4); o.curve([(-14, -44), (-10, -49), (-2, -51)], Y[5], 2); o.line(0, -53, -5, -42, Y[2]); o.line(1, -53, 9, -42, Y[2]); o.r(-1, -54, 3, 2, Y[4]); b = polygon([(-15, -40), (15, -40), (13, -36), (-13, -36)]); mass(o, b, Y, lo=1, base=2)
    if n == 'beanie':
        o.ball(0, -56, 4.6, 4.2, B); m = oval(0, -40, 18.5, 14.5) & (YY < -40); mass(o, m, Y, lo=4); [o.curve([(x, -41), (x * .9, -48), (x * .4, -53)], Y[2]) for x in (-9, 0, 9)]; o.curve([(-14, -44), (-11, -50), (-5, -53)], Y[5], 2)
        b = polygon([(-19, -44), (19, -44), (20, -37), (-20, -37)]); mass(o, b, B, lo=2); [o.r(x, -43, 1, 6, B[2]) for x in range(-17, 19, 4)]
    if n == 'cap':
        m = polygon([(-22, -47), (-15, -54), (0, -56), (15, -54), (22, -47), (17, -43), (-17, -43)]); mass(o, m, Y, lo=4); o.curve([(-17, -48), (-11, -52), (-3, -53)], Y[5], 2); o.r(-17, -44, 35, 4, B[3]); o.r(-17, -44, 14, 4, B[4]); o.r(-17, -41, 35, 1, B[1])
        o.el(0, -48, 3.4, 3.4, B[2]); o.el(-.4, -48.4, 2.6, 2.6, B[4]); o.fill(oval(0, -40, 17, 4.6) & (YY > -41), Y[1]); o.r(-10, -39, 14, 1, Y[4])
    if n == 'kerchief':
        m = (oval(0, -36, 19.5, 19) & (YY < -40)) | polygon([(-19, -42), (-13, -42), (-16, -30), (-20, -30)]) | polygon([(19, -42), (13, -42), (16, -30), (20, -30)]); mass(o, m, Y, lo=4); o.curve([(-14, -43), (-10, -50), (-3, -53)], Y[5], 2); o.curve([(-14, -41), (0, -43), (14, -41)], Y[2])
        [o.r(x, y, 2, 2, B[4]) for x, y in ((-10, -47), (-3, -50), (4, -46), (10, -49), (-4, -45), (14, -44), (-16, -39))]
    over(c, o)
def goggles(c, y):
    o = C(); o.r(-17, y + 2, 35, 3, IRON[2]); o.r(-17, y + 2, 35, 1, IRON[3])
    for x in (-7, 7): o.el(x, y + 3, 6, 4.6, GOLD[2]); o.el(x - .5, y + 2.6, 5.4, 4, GOLD[4]); o.el(x, y + 3, 4.2, 3.2, BLUE[2]); o.el(x - .4, y + 2.6, 3.6, 2.6, BLUE[4]); o.line(x - 3, y + 4, x, y + 1, BLUE[5], 2)
    o.r(-1, y + 2, 3, 2, GOLD[3]); over(c, o)
def specs(c, G):
    hi = METAL[4] if G is IRON[2] else GOLD[5]
    for x in (-13, 3):
        for a, b, w, h in ((x + 1, -34, 8, 1), (x + 1, -24, 8, 1), (x, -33, 1, 9), (x + 9, -33, 1, 9)): c.r(a, b, w, h, G)
        c.r(x + 1, -34, 3, 1, hi)
    c.r(-3, -30, 6, 1, G); c.r(-15, -30, 2, 1, G); c.r(13, -30, 3, 1, G)

# ---- shoulders
def bust(c, L):
    T = L['top']; X = L.get('extras', {}); w = 19 + (2 if L.get('wide') else 0) - (3 if L.get('child') else 0)
    if X.get('cape'): K = X['cape']; mass(c, polygon([(-10, -20), (10, -20), (w + 3, -11), (w + 4, -5), (-w - 4, -5), (-w - 3, -11)]), K, base=2)
    m = polygon([(-6, -18), (6, -18), (w - 5, -14), (w, -10), (w + 1, -5), (-w - 1, -5), (-w, -10), (-w + 5, -14)]); mass(c, m, T, lo=4)
    for s in (-1, 1): c.curve([(s * (w - 6), -5), (s * (w - 6), -8), (s * (w - 5), -10)], T[1 if s > 0 else 2])
    if X.get('lace'): K = X['lace']; c.fill(m & ((XX + YY * 2) % 5 == 0) & (YY % 2 == 0), K[4]); c.fill(m & ((XX - YY) % 7 == 0) & (YY % 3 == 0), K[5])
    if X.get('stripes'): c.fill(m & (YY % 4 < 2) & (XX < w - 6), X['stripes'][3]); c.fill(m & (YY % 4 < 2) & (XX >= w - 6), X['stripes'][2])
    if X.get('bib'): K = X['bib']; [c.line(s * 7, -16, s * 7, -9, K[2 if s > 0 else 3], 3) for s in (-1, 1)]; mass(c, polygon([(-9, -10), (10, -10), (11, -5), (-10, -5)]), K, lo=1); [c.r(s, -10, 2, 2, GOLD[4]) for s in (-8, 7)]
    if X.get('coat'):
        for s in (-1, 1): mass(c, polygon([(s * 5, -18), (s * (w - 5), -14), (s * w, -10), (s * (w + 1), -5), (s * 5, -5), (s * 3, -11)]), X['coat'], lo=3 if s > 0 else 1, base=4); mass(c, polygon([(s * 4, -18), (s * 10, -15), (s * 8, -10), (s * 4, -7), (s * 3, -11)]), X['coat'], lo=1, base=4); c.line(s * 10, -15, s * 5, -7, X['coat'][2])
    if X.get('apron'): K = X['apron']; k = 3 if K is WOOD else 4; mass(c, polygon([(-8, -10), (9, -10), (10, -5), (-9, -5)]), K, lo=1, base=k); [c.line(s * 8, -10, s * 6, -16, K[k], 2) for s in (-1, 1)]; [c.p(s, -9, GOLD[4]) for s in (-7, 7)]
    if X.get('pack'): [(c.line(s * 11, -14, s * 12, -5, X['pack'][3], 3), c.line(s * 11 - 1, -14, s * 12 - 1, -5, X['pack'][4])) for s in (-1, 1)]
    if X.get('strap'): c.line(-12, -15, 8, -5, X['strap'][1], 4); c.line(-12, -16, 8, -6, X['strap'][3], 2); c.line(-12, -16, 6, -7, X['strap'][4])
def neck(c, L):
    """Neck and whatever is round it: over the top of the shoulders, under the head."""
    S = L['skin']; X = L.get('extras', {}); T = L['top']
    if L.get('kind', 'human') in ('human', 'flame'): c.r(-4, -19, 9, 5, S[2]); c.r(-4, -19, 9, 2, S[1]); c.poly([(-6, -17), (-3, -13), (0, -12), (4, -13), (7, -17), (4, -15), (-3, -15)], T[4]); c.line(1, -12, 6, -16, T[2])
    if X.get('tie'):
        K = X['tie']; [mass(c, polygon([(s, -14), (s * 7, -18), (s * 8, -13), (s * 4, -11)]), WHITE, lo=1, base=4) for s in (-1, 1)]; mass(c, polygon([(-2, -14), (3, -14), (2, -11), (-1, -11)]), K, lo=1); mass(c, polygon([(-1, -11), (2, -11), (4, -5), (-3, -5)]), K, lo=1)
    if X.get('collar'): K = X['collar']; m = oval(0, -15, 11, 3.6); mass(c, m, K, lo=2); c.r(-7, -18, 8, 1, K[5])
    if X.get('panel') : K = X['panel']; c.r(-7, -11, 15, 6, K[1]); c.r(-7, -11, 15, 1, K[3]); c.r(-5, -9, 5, 3, BLUE[3]); c.r(-5, -9, 5, 1, BLUE[4]); c.r(2, -9, 2, 2, GOLD[4]); c.r(5, -9, 2, 2, RED[4]); c.r(2, -6, 5, 1, K[4])
    if X.get('buttons'): [(c.r(0, y, 2, 2, X['buttons'][4]), c.p(0, y, X['buttons'][5])) for y in (-10, -7)]
    if X.get('scarf'):
        K = X['scarf']; o = C(); mass(o, polygon([(3, -14), (9, -14), (11, -5), (4, -5)]), K, lo=1); o.line(6, -12, 7, -6, K[2]); over(c, o); o = C(); mass(o, polygon([(-11, -18), (11, -18), (12, -14), (6, -11), (-6, -11), (-12, -14)]), K, lo=2); o.curve([(-9, -15), (-2, -12), (5, -13)], K[2]); o.curve([(-9, -17), (-4, -15), (2, -15)], K[4]); over(c, o)
    if X.get('medal'): K = X['medal']; o = C(); o.el(0, -9, 3.4, 3.4, K[2]); o.el(-.4, -9.4, 2.8, 2.8, K[4]); o.r(-2, -11, 2, 2, K[5]); over(c, o)
    if X.get('pads'):
        w = 17 + (2 if L.get('wide') else 0)
        for s in (-1, 1): o = C(); o.ball(s * (w - 1), -11, 6.5, 4.4, X['pads'], s < 0); [o.line(s * (w - 1) + d, -7, s * (w - 1) + d, -5, X['pads'][2 if d % 2 else 4]) for d in range(-5, 6)]; over(c, o)

# ---------------------------------------------------------------- people
MOOD = dict(playerEarth=('up', 'smile'), fiddler=('up', 'grin'), fisher1=('kind', None), fisher2=('stern', None), fisher3=('up', 'grin'), landlady=('up', 'grin'), foreman=('up', 'grin'), irisOffice=('kind', 'smile'), playerCasual=('up', 'smile'), busker=('calm', 'smirk'), villager1=('kind', None), villager2=('stern', None), villager3=('up', 'open'), villager4=('calm', 'smile'), villager5=('up', 'open'), villager6=('kind', 'smile'), elder=('kind', None), child=('up', 'grin'), scientist=('up', 'grin'), commander=('stern', 'firm'), prospector=('kind', None), diver=('up', 'grin'), professor=('kind', 'small'), keeper=('kind', None))
IRIS = dict(playerEarth=TEAL, fiddler=GREEN, fisher1=BLUE, fisher2=WOOD, fisher3=GREEN, landlady=WOOD, foreman=ORANGE, irisOffice=ORANGE, playerCasual=TEAL, busker=PURPLE, villager1=BLUE, villager2=WOOD, villager3=GREEN, villager4=WOOD, villager5=GREEN, villager6=BLUE, elder=SLATE, child=WOOD, scientist=TEAL, commander=WOOD, prospector=BLUE, diver=BLUE, professor=PURPLE, keeper=ORANGE)
def human(c, n):
    L = LOOKS[n]; S = L['skin']; H = L.get('hair', WOOD); st = L.get('style', 'short'); b, mo = L.get('mood') or MOOD[n]; big = L.get('hat')
    # behind the head
    if L.get('parasol'): K = L['parasol']; m = oval(9, -38, 25, 19); mass(c, m, K, lo=2, base=4); [c.line(9, -38, 9 + np.cos(a) * 24, -38 + np.sin(a) * 18, K[2]) for a in np.arange(14) * np.pi / 7]; c.line(19, -22, 15, -5, WOOD[3], 2)
    if st == 'pony': locks(c, H, [[(12, -42), (20, -44), (25, -36), (25, -26), (21, -17), (19, -24), (16, -28)], [(17, -40), (22, -38), (22, -28), (20, -22), (18, -30)]]); o = C(); o.r(13, -42, 4, 6, L['tie'][3]); o.r(13, -42, 4, 2, L['tie'][4]); over(c, o)
    if st == 'long': mass(c, polygon([(-18, -38), (18, -38), (21, -22), (19, -9), (10, -8), (-10, -8), (-19, -9), (-21, -22)]), H, base=2)
    if st == 'bob': mass(c, polygon([(-18, -38), (18, -38), (21, -26), (19, -17), (12, -14), (-12, -14), (-19, -17), (-21, -26)]), H, base=2)
    if st == 'bun': ball(c, 0, -53.5, 6, H)
    if st == 'buns': [ball(c, x, -47, 7, H) for x in (-14, 14)]
    if st == 'curly': curls(c, H, [(-18, -24), (18, -24), (-20, -31), (20, -31), (-19, -38), (19, -38)], 5.4)
    bust(c, L); neck(c, L); f = face(c, S)
    if st != 'bald': c.fill(f & (YY < -30) & (sh(~polygon(LINES.get(st, LINES['sweep'])), 0, 2)), S[3])
    if big: c.fill(f & (YY < -34), S[3])
    c.r(0, -25, 2, 1, S[2]); c.p(1, -26, S[3]); blush(c, S)
    ey = -33; eyes(c, ey, S, L.get('eyes') or IRIS[n]); 
    if L.get('lashes') or n in ('fisher3', 'landlady', 'villager4', 'villager5', 'villager6', 'foreman', 'irisOffice', 'busker', 'diver'): [c.p(x, ey + 1, INK) or c.p(x + (-1 if x < 0 else 1), ey, INK) for x in (-12, 11)]
    brows(c, -37, tuple(H[1]) if H[3][0] < 235 else H[1], b)
    if mo: mouth(c, -23 if mo in ('grin', 'open') else -22, S, mo)
    if st == 'bald':
        c.curve([(-9, -43), (-6, -46), (-1, -46)], S[5], 2)
        if not big: [locks(c, H if n != 'keeper' else CREAM, [[(s * 14, -36), (s * 18, -35), (s * 19, -28), (s * 16, -24), (s * 14, -29)]]) for s in (-1, 1)]
        else: [locks(c, H, [[(s * 13, -38), (s * 18, -38), (s * 19, -28), (s * 16, -25), (s * 14, -31)]]) for s in (-1, 1)]
    if L.get('beard') and L['beard'][0] == 'tash': tash(c, L['beard'][1])
    elif L.get('beard'): beard(c, L['beard'][1], L['beard'][0] == 'long', S)
    if st == 'curly':
        P = [(-14, -41), (14, -41), (-9, -46), (9, -46), (-3, -49), (4, -49), (0, -45), (-6, -42), (6, -42)] if not big else [(-15, -37), (15, -37), (-9, -39.5), (9, -39.5), (0, -40)]; curls(c, H, P, 5.2 if not big else 4)
    elif st != 'bald':
        hair(c, {'pony': 'sweep', 'bun': 'sweep', 'buns': 'sweep'}.get(st, st), H, -26 if st not in ('bob', 'long') else -24)
        if st == 'short': locks(c, H, [[(-3, -52), (2, -55), (6, -51)]]) if not big else None
    if L.get('glasses'): specs(c, L['glasses'])
    if L.get('goggles') and not big: goggles(c, -46)
    if big:
        hat(c, *big)
        if L.get('goggles'): goggles(c, -49)
    if L.get('crown'):
        for i, x in enumerate(range(-16, 17, 6)):
            y = round(-46 + (x / 16) ** 2 * 7); q = (WHITE, GOLD, PINK)[i % 3]; o = C(); o.r(x + 2, y - 1, 4, 3, LEAF[3]); o.r(x + 2, y + 1, 4, 1, LEAF[1]); o.el(x, y, 3.2, 3.2, q[3 if q is not WHITE else 4]); o.r(x - 2, y - 2, 2, 2, q[5]); o.r(x + 1, y + 1, 2, 1, q[2]); o.r(x - 1, y - 1, 2, 2, GOLD[4] if q is not GOLD else ORANGE[3]); over(c, o)
def astronaut(c, n):
    L = LOOKS['player']; W = WHITE; S = SKIN[0]; bust(c, L); neck(c, dict(L, extras=dict(panel=TEAL, collar=TEAL)))
    o = C(); o.line(17, -46, 20, -54, IRON[2], 2); o.ball(20, -54, 2.4, 2.4, RED); c.put(o); c.glowr(18, -57, 5, 5, RED[4])
    for s in (-1, 1): o = C(); o.ball(s * 20, -32, 4, 7, TEAL, s < 0); over(c, o)
    o = C(); m = oval(0, -34, 20.5, 18.5); mass(o, m, W, lo=5, base=4); o.fill(m & ~sh(m, -3, -2), W[2]); r = rect(-3, -54, 7, 14) & m; mass(o, r, ORANGE, lo=2); o.curve([(-15, -38), (-13, -46), (-7, -49)], W[5], 3); over(c, o)
    o = C(); o.el(0, -31, 16.6, 13.6, TEAL[1]); o.el(-.4, -31.4, 16, 13, TEAL[3]); o.curve([(-15, -34), (-12, -42), (-4, -44)], TEAL[5]); over(c, o); v = oval(0, -31, 14, 11.4); c.fill(v, S[4]); c.fill(v & ~sh(v, -2, -1), S[3]); c.fill(v & ~sh(v, 0, -1), S[2])
    H = C(); mass(H, v & ~polygon([(-13, -18), (-13, -31), (-10, -36), (-7, -34), (-3, -38), (1, -35), (5, -38), (9, -34), (12, -35), (13, -30), (13, -18)]), WOOD, lo=2, base=2); H.curve([(-9, -37), (-5, -40), (1, -40)], WOOD[4]); c.fill(sh(H.a[..., 3] > 0, 0, 1) & v, S[3]); c.put(H)
    eyes(c, -33, S, TEAL); blush(c, S); c.r(0, -25, 2, 1, S[2]); mouth(c, -23, S, 'smile')

# ---------------------------------------------------------------- everyone else
def ooli(c, n):
    L = LOOKS[n]; S, F, I = L['skin'], L['feel'], L['iris']; bust(c, L); 
    if not L.get('extras', {}).get('scarf'): mass(c, oval(0, -15, 9, 3), L['trim'], lo=1)
    neck(c, L)
    for s in (-1, 1): o = C(); o.curve([(s * 5, -42), (s * 7, -50), (s * 14, -50)], S[3 if s < 0 else 2], 3); over(c, o); o = C(); o.ball(s * 15, -51, 4.2, 4.2, F); over(c, o)
    o = C(); o.ball(0, -31, 17.5, 14.6, S); over(c, o)
    for x, y, r in ((-13, -24, 1.6), (-10, -21, 1), (13, -36, 1.8), (11, -40, 1)): c.el(x, y, r, r, S[4] if x < 0 else S[3])
    o = C(); o.el(0, -31, 10, 10, S[1]); o.el(0, -31, 9.2, 9.2, WHITE[5]); o.fill(oval(0, -31, 9.2, 9.2) & ~oval(0, -29.4, 9.2, 9.2), WHITE[2]); o.fill(oval(0, -31, 9.2, 9.2) & ~oval(-1, -32, 9.4, 9.4), WHITE[3])
    o.el(0, -30.5, 6, 6.4, I[1]); o.el(0, -30, 5.2, 5.6, I[3]); o.fill(oval(0, -30, 5.2, 5.6) & (YY > -29), I[4]); o.el(0, -30.5, 3, 3.6, INK); o.r(-4, -35, 3, 3, (255, 255, 255)); o.r(2, -28, 2, 2, I[5]); c.put(o)
    k = int(n[-1]) if n[-1].isdigit() else 6
    if k in (0, 3, 6): c.curve([(-9, -40), (0, -43), (9, -40)], S[1])
    c.m(-4, -21, [["m......m", ".mm..mm.", "...mm..."], [".mmmmmm.", "..rttr..", "...mm..."], ["........", ".m....m.", "..mmmm.."]][k % 3], dict(m=S[0], r=RED[2], t=PINK[4]))
def ghost(c, n):
    L = LOOKS[n]; H, E = L['skin'], L['eye']; bust(c, L); neck(c, dict(L, kind='ghost'))
    m = oval(0, -32, 19, 16.5) | polygon([(-8, -46), (-2, -53), (6, -56), (4, -51), (10, -45)]); lump(c, m, H, lo=5); c.curve([(-14, -36), (-11, -44), (-4, -47)], H[5], 2); c.curve([(1, -53), (6, -48), (5, -45)], H[2]); c.curve([(14, -40), (17, -32), (14, -23)], H[1])
    o = C(); o.el(0, -29, 13.4, 11.8, H[1]); o.fill(oval(0, -29, 13.4, 11.8) & ~oval(.8, -28, 13.4, 11.8), H[5]); o.el(0, -28.6, 12, 10.6, INDIGO[0]); o.fill(oval(0, -28.6, 12, 10.6) & (YY > -24), INDIGO[1]); c.put(o)
    k = int(n[-1]) if n[-1].isdigit() else 6; h = [7, 6, 7, 5, 7, 4, 6][k]
    for x in (-8, 4): m = oval(x + 2, -29, 2.6, h / 2 + .4); c.fill(m, E[4]); c.fill(m & ~sh(m, 0, 2), E[5]); c.fill(m & ~sh(m, 0, -1), E[3]); c.p(x + 1, -30, WHITE[5]); c.p(x + 1, -31, WHITE[5]); c.glow(m, E[4])
    if k in (0, 2, 4): c.r(-2, -23, 1, 1, E[3]); c.r(-1, -22, 3, 1, E[3]); c.r(2, -23, 1, 1, E[3])
    if L.get('icy'):
        for x, h in ((-16, 6), (-10.5, 9), (-4.5, 9), (4.5, 9), (10.5, 9), (16, 6)): y = -43 + abs(x) * .25; o = C(); m = polygon([(x - 2.6, y + 1), (x - 2, y - h + 3), (x, y - h), (x + 2.6, y - h + 4), (x + 2.6, y + 1)]); mass(o, m, BLUE, lo=1, base=4); o.line(x - 1, y - h + 3, x - 1, y + 1, WHITE[5]); over(c, o); c.glow(m, BLUE[4])
        o = C(); mass(o, polygon([(-19, -38), (-10, -42), (0, -43), (10, -42), (19, -38), (18, -35), (10, -39), (0, -40), (-10, -39), (-18, -35)]), BLUE, lo=1); over(c, o)
def flame(c, n):
    L = LOOKS[n]; S, A, B = L['skin'], L['f1'], L['f2']; k = int(n[-1]) if n[-1].isdigit() else 6; bust(c, L); neck(c, L)
    o = C(); m = polygon([(-17, -30), (-19, -38), (-15, -48), (-13, -42), (-8, -51), (-5, -46), (-1, -57), (4, -49), (7, -46), (11, -53), (13, -45), (17, -47), (19, -37), (17, -29)]); mass(o, m, A, lo=4); i = polygon([(-13, -34), (-12, -41), (-8, -46), (-5, -41), (-1, -51), (4, -43), (8, -41), (11, -46), (13, -35)]); mass(o, i, B if B is not A else [A[1], A[2], A[3], A[4], A[4], A[5]], lo=2, base=4 if B is not A else 3); o.poly([(-6, -36), (-4, -41), (-1, -46), (3, -39), (5, -36)], B[5]); over(c, o); c.glow(m, A[4])
    f = face(c, S); q = f & ~polygon([(-14, -16), (-14, -31), (-10, -37), (-7, -34), (-3, -40), (1, -35), (5, -40), (9, -35), (12, -36), (14, -30), (14, -16)]) & (YY < -29); o = C(); mass(o, q, A, lo=2); o.fill(q & polygon([(-11, -43), (-7, -39), (-4, -42), (0, -38), (3, -42), (7, -39), (11, -44), (11, -50), (-11, -50)]), B[4]); c.fill(sh(q, 0, 1) & f, S[3]); c.put(o)
    eyes(c, -33, S, A if A is not B else [A[0], A[1], A[2], A[3], A[4], A[5]]); c.r(-13, -24, 4, 2, A[4]); c.r(9, -24, 4, 2, A[4]); c.r(0, -25, 2, 1, S[2]); mouth(c, -23, S, ['smile', 'grin', 'small', 'open', 'smile', 'grin', 'smile'][k])
def cat(c, n):
    L = LOOKS[n]; S = L['skin']; bust(c, L); neck(c, L)
    for s in (-1, 1): o = C(); mass(o, polygon([(s * 5, -42), (s * 16, -56), (s * 18, -34)]), S, lo=3 if s > 0 else 1); o.poly([(s * 9, -42), (s * 15, -52), (s * 16, -38)], PINK[2]); o.poly([(s * 10, -41), (s * 14, -48), (s * 15, -38)], PINK[3]); over(c, o)
    m = oval(0, -31, 18, 13.8) | polygon([(-17, -28), (-21, -23), (-14, -21)]) | polygon([(17, -28), (21, -23), (14, -21)]); lump(c, m, S, lo=4); c.curve([(-12, -37), (-8, -42), (-2, -42)], S[5], 2); [c.poly(p, GOLD[3]) for p in ([(0, -43), (2, -39), (0, -35), (-2, -39)],)]; c.p(-1, -39, GOLD[5]); [c.line(x, -43, x * .8, -40, S[1]) for x in (-6, 6)]
    for x in (-8, 8): e = oval(x, -29.5, 5, 4.6); c.fill(oval(x, -29.5, 5.8, 5.4), INK); c.fill(e, GOLD[3]); c.fill(e & (YY > -29), GOLD[4]); c.r(x - 1, -33, 2, 8, INK); c.r(x - 3, -32, 2, 2, WHITE[5]); c.glow(e, GOLD[4])
    [c.line(s * 3, -36, s * 12, -37, S[0]) for s in (-1, 1)]; c.el(0, -21, 6, 3.4, S[4]); c.m(-1, -24, ["ppp", ".p."], dict(p=PINK[4])); c.m(-4, -22, ["....m....", "m..mmm..m", ".mm...mm."], dict(m=S[0]))
    [c.line(s * 11, y, s * 19, y + d, S[5]) for s in (-1, 1) for y, d in ((-24, -1), (-22, 1))]
def horned(c, n):
    L = LOOKS[n]; S = L['skin']; Hn = L.get('horn', CREAM); E = L['eye']; red = n == 'carnelian'; bust(c, L); neck(c, L)
    for s in (-1, 1):
        o = C(); pts = [(s * 9, -41), (s * 21, -41), (s * 18, -53)] if red else [(s * 9, -41), (s * 23, -44), (s * 14, -54)]
        for i in range(26): t = i / 25; q = 1 - t; x = q * q * pts[0][0] + 2 * q * t * pts[1][0] + t * t * pts[2][0]; y = q * q * pts[0][1] + 2 * q * t * pts[1][1] + t * t * pts[2][1]; o.el(x, y, 3.8 - 2.8 * t, 3.8 - 2.8 * t, Hn[3 if s < 0 else 2]); o.el(x - .8, y - .8, 2.6 - 2.2 * t, 2.6 - 2.2 * t, Hn[4 if s < 0 else 3])
        [o.line(s * a - 2, b, s * a + 2, b + 1, Hn[1]) for a, b in ((14, -43), (17, -46))]; over(c, o)
    for s in (-1, 1): lump(c, polygon([(s * 14, -34), (s * 23, -35), (s * 16, -25)]), S, lo=2)
    m = oval(0, -32, 17, 13.4) | polygon([(-16, -30), (16, -30), (12, -20), (5, -16), (-5, -16), (-12, -20)]); lump(c, m, S, lo=4); c.curve([(-12, -37), (-8, -42), (-2, -43)], S[5], 2); [c.el(x, y, 1.5, 1.2, S[2]) for x, y in ((4, -42), (8, -40), (1, -39))]
    for s in (-1, 1): x = s * 8; e = polygon([(x - 5, -31), (x + 5, -31), (x + 4, -26), (x - 4, -26)]); c.fill(sh(e, 0, -1) | sh(e, 0, 1) | sh(e, 1, 0) | sh(e, -1, 0), INK); c.fill(e, E[4]); c.fill(e & (YY > -29), E[3]); c.r(x - 1, -31, 3, 6, INK); c.r(x - 1, -31, 1, 2, WHITE[5]); c.glow(e, E[4]); lump(c, polygon([(s * 2, -32), (s * 3, -35), (s * 14, -38), (s * 15, -35), (s * 6, -31)]), S if red else Hn, base=2 if red else 3, lo=1)
    c.r(-1, -24, 1, 1, S[1]); c.r(2, -24, 1, 1, S[1]); c.r(-6, -21, 13, 1, S[0]); c.p(-7, -22, S[0]); c.p(7, -22, S[0]); [c.m(x, -23, ["w", "W"] , dict(w=WHITE[5], W=WHITE[4])) for x in (-5, 5)]; c.r(-3, -19, 6, 1, S[2])
    if not red: lump(c, polygon([(-3, -18), (4, -18), (0, -11)]), Hn, lo=1)
def gem(c, n):
    L = LOOKS[n]; S = L['skin']; bust(c, L); neck(c, L)
    def shard(pts, x, y0, y1): o = C(); mass(o, polygon(pts), S, lo=2); o.line(x - 1, y0, x - 1, y1, S[5]); o.line(x, y0, x, y1, S[4]); over(c, o); c.glow(polygon(pts), S[3])
    for x, h, w in ((-17, 10, 3), (17, 10, 3), (-10, 14, 3.6), (10, 14, 3.6), (0, 17, 4.4)): y = -40 + abs(x) * .3; shard([(x - w, y + 3), (x - w * .8, y - h + 4), (x, y - h - 1), (x + w, y - h + 5), (x + w, y + 3)], round(x), round(y - h + 2), round(y + 2))
    m = polygon([(-17, -30), (-14, -40), (-6, -45), (7, -45), (15, -39), (17, -29), (12, -20), (5, -16), (-5, -16), (-12, -20)]); lump(c, m, S, lo=1); 
    for p, k in (([(-14, -40), (-6, -45), (7, -45), (0, -38), (-9, -36)], 4), ([(-17, -30), (-14, -40), (-9, -36), (-14, -26)], 4), ([(7, -45), (15, -39), (10, -36), (0, -38)], 3), ([(15, -39), (17, -29), (12, -20), (14, -30), (10, -36)], 2), ([(12, -20), (5, -16), (-5, -16), (-12, -20), (0, -19)], 2)): c.fill(polygon(p) & m, S[k])
    c.line(-14, -40, -9, -36, S[5]); c.line(-9, -36, 0, -38, S[5]); c.line(0, -38, 7, -45, S[5]); c.r(-9, -42, 5, 1, S[5]); c.glow(m, S[3]); eyes(c, -34, S, BLUE); mouth(c, -22, S, 'small'); [c.line(s * 11, -36, s * 6, -37, S[0]) for s in (-1, 1)]
def fish(c, n):
    L = LOOKS[n]; S = L['skin']; bust(c, L); neck(c, L); y = -35 if n == 'kitrinos' else -34
    for s in (-1, 1): o = C(); o.ball(s * 19, y - 2, 8, 9, S, False); o.el(s * 19 + (s < 0) * .6, y - 1.4, 5.4, 6.6, PINK[2]); o.el(s * 19 + .8, y - .6, 4.6, 5.6, PINK[4]); over(c, o)
    o = C(); o.ball(0, -30, 16.5, 13.8, S); over(c, o)
    eyes(c, -34, S, TEAL if n == 'kitrinos' else PURPLE); [c.r(x, -25, 4, 2, ORANGE[3] if n == 'kitrinos' else PINK[3]) for x in (-14, 11)]; brows(c, -37, S[1], 'up' if n == 'kitrinos' else 'kind'); c.r(-1, -25, 1, 1, S[1]); c.r(2, -25, 1, 1, S[1]); mouth(c, -23, S, 'grin' if n == 'kitrinos' else 'smile')
    if n == 'kitrinos': [locks(c, S, [p]) for p in ([(-3, -43), (-2, -49), (1, -44)], [(1, -43), (4, -48), (4, -42)])]
    else: [c.el(x, yy, 1.6, 1.2, S[2]) for x, yy in ((5, -41), (9, -38), (1, -40))]
def robot(c, n):
    L = LOOKS[n]; W = WHITE; bust(c, dict(L, extras={})); c.r(-5, -18, 11, 5, METAL[1]); [c.r(-5, y, 11, 1, METAL[3]) for y in (-17, -15)]; mass(c, rect(-8, -11, 17, 6), IRON, lo=1); c.r(-6, -9, 6, 3, BLUE[3]); c.r(-6, -9, 6, 1, BLUE[5]); c.r(2, -9, 2, 2, GOLD[4]); c.r(5, -9, 2, 2, RED[4])
    o = C(); o.r(-1, -51, 3, 7, IRON[3]); o.r(-1, -51, 1, 7, IRON[4]); o.ball(.5, -52, 3.4, 3.4, RED); over(c, o); c.glowr(-3, -55, 7, 7, RED[4])
    for s in (-1, 1): o = C(); mass(o, rect(18 if s > 0 else -22, -36, 5, 12), ORANGE, lo=2); over(c, o)
    m = rect(-18, -45, 37, 27) & ~rect(-18, -45, 2, 1) & ~rect(-18, -44, 1, 1) & ~rect(17, -45, 2, 1) & ~rect(18, -44, 1, 1) & ~rect(-18, -19, 2, 1) & ~rect(17, -19, 2, 1); lump(c, m, W, lo=4, base=4); c.r(-15, -43, 15, 2, W[5]); [c.r(x, y, 2, 2, W[2]) for x in (-16, 15) for y in (-43, -21)]
    o = C(); s = rect(-13, -39, 27, 17) & ~rect(-13, -39, 1, 1) & ~rect(13, -39, 1, 1) & ~rect(-13, -23, 1, 1) & ~rect(13, -23, 1, 1); o.fill(s, INDIGO[0]); o.fill(s & (YY > -28), IRON[1]); o.fill(s & (YY < -38), INDIGO[1]); over(c, o)
    for x in (-9, 5): c.r(x, -36, 5, 7, BLUE[4]); c.r(x + 1, -36, 3, 7, BLUE[4]); c.r(x, -36, 2, 3, WHITE[5]); c.r(x, -30, 5, 1, BLUE[3]); c.glowr(x, -36, 5, 7, BLUE[4])
    c.m(-4, -28, ["b.......b", ".b.....b.", "..bbbbb.."], dict(b=BLUE[4])); c.glowr(-4, -28, 9, 3, BLUE[4]); [c.r(x, -28, 3, 1, PINK[3]) for x in (-11, 9)]
def overlord(c, n):
    P = PURPLE; K = PINK; G = GOLD; mass(c, polygon([(-10, -20), (10, -20), (24, -12), (26, -5), (-26, -5), (-24, -12)]), K, base=2); mass(c, polygon([(-9, -18), (9, -18), (14, -5), (-14, -5)]), P, base=2); c.r(-1, -14, 3, 9, G[3]); c.r(-1, -14, 1, 9, G[4])
    for s in (-1, 1): o = C(); o.ball(s * 18, -11, 7.4, 5, G, s < 0); o.poly([(s * 17, -14), (s * 25, -19), (s * 22, -11)], G[3]); o.r(-26, -6, 52, 1, G[1]) if False else None; over(c, o)
    o = C(); m = polygon([(-19, -18), (-21, -30), (-17, -41), (0, -46), (17, -41), (21, -30), (19, -18), (9, -14), (-9, -14)]); mass(o, m, P, lo=5); o.curve([(-17, -27), (-16, -36), (-10, -41)], P[4], 2); over(c, o)
    o = C(); f = oval(0, -28, 14, 12); o.fill(f, K[1]); o.fill(f & ~oval(.8, -27, 14, 12), K[3]); o.el(0, -27.6, 12.6, 10.8, IRON[0]); o.fill(oval(0, -27.6, 12.6, 10.8) & (YY > -23), P[0]); c.put(o)
    for s in (-1, 1): e = polygon([(s * 2, -26), (s * 11, -32), (s * 11, -27), (s * 6, -25)]); c.fill(e, K[3]); c.fill(e & (YY < -28), K[4]); c.r(s * 6 - 1, -28, 2, 2, WHITE[5]); c.glow(e, (255, 107, 214))
    c.m(-4, -21, ["m.......m", ".mmmmmmm."], dict(m=K[2]))
    for x, h in ((-17, 7), (-9, 9), (0, 12), (9, 9), (17, 7)): o = C(); y = -41; m = polygon([(x - 4, y + 2), (x, y - h), (x + 4, y + 2)]); mass(o, m, G, lo=2); o.ball(x + .3, y - h, 2, 2, K if x == 0 else P[1:] + P[-1:], True); over(c, o)
    o = C(); b = polygon([(-21, -42), (21, -42), (20, -36), (-20, -36)]); mass(o, b, G, lo=2); o.r(-20, -42, 24, 1, G[5]); o.r(-20, -37, 41, 1, G[1]); [(o.r(x - 1, -40, 3, 2, q[3]), o.p(x - 1, -40, q[5])) for x, q in ((-14, TEAL), (-7, P), (7, P), (14, TEAL))]; o.poly([(0, -43), (3, -39), (0, -35), (-3, -39)], K[3]); o.r(-1, -41, 2, 2, K[5]); over(c, o); o = C(); o.ball(0, -11, 3, 3, K); over(c, o); c.glowr(-3, -14, 6, 6, (255, 107, 214))

KIND = dict(human=human, helmet=astronaut, ooli=ooli, ghost=ghost, flame=flame, cat=cat, horned=horned, gem=gem, fish=fish, robot=robot, overlord=overlord)
def _reg(n, f):
    @art('p_' + n, page(n), shadow=None)
    def fn(c):
        o = C(); f(o, n); o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)
for n, L in LOOKS.items(): _reg(n, KIND[L.get('kind', 'human')])
