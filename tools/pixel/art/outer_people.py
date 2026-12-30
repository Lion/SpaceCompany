"""
The people of the outer places: Europa, Titan, the Sol Center, the Hub and the Core. (Who they are: js/data/worlds.)
Humans use the wardrobe in people.py. The Hub's other peoples each have a head here, small for walking and large for talking,
and a `topper`: whatever they wear on it, drawn once and used at both sizes.
"""
from px import *
import people as P
from people import LOOKS, HEADS, HAIRS, DENIM, NAVY, LILAC, over, tint, mirror, eye1, person, squash
import people_faces as F
from people_faces import KIND, mass, lump, bust, neck, eyes, brows, mouth, blush, sh, EYE, SOFT

PG = {}
def look(n, page, **k): LOOKS[n] = k; PG[n] = page
SKY = ramp('2a3a78', '4a68ac', '78a0d8', 'a8cdf0', 'd0e8fa', 'f4fcff'); RUST = ramp('3c1c34', '6a2c38', '9c4a3c', 'c87048', 'e8a068', 'fcd4a0'); OLIVE = ramp('263044', '3c4a48', '5a6c4c', '849458', 'b0bc74', 'dce4a8')
PEARL = ramp('4a3a6c', '7a6494', 'ae94bc', 'dcc4dc', 'f4e4f0', 'ffffff'); LIME = ramp('1c4650', '2c6c54', '4c9c54', '84cc5c', 'bcec7c', 'ecffbc'); ROSEQ = ramp('5a2450', '8c3c70', 'c06490', 'ec94b4', 'ffc4d4', 'fff0f4'); AMBER = ramp('5a2c34', '94502c', 'd08430', 'f8bc4c', 'ffe088', 'fffcd4')
MOSSY = ramp('163a50', '1f5f64', '2f927e', '56c09a', '98e4b4', 'dcfcd0'); NIGHT = ramp('0c0c24', '16183c', '242a5c', '3a4484', '6272b4', 'a4b4e4'); CLAY = ramp('4a2838', '74443c', 'a46c4c', 'cc9864', 'e8c088', 'fce8bc')

# ---------------------------------------------------------------- toppers. Sizes are for a head 8 across from its middle; k makes them bigger
def topper(c, L, d, k, cx, cy):
    """What they wear on their head."""
    if not L.get('topper') or (d == 'u' and L['topper'][0] in ('specs', 'monocle', 'goggle')): return
    n, A, B = (L['topper'] + (GOLD,))[:3]; o = C(); s = 3 if d == 'r' else 0; X = lambda v: round(cx + v * k); Y = lambda v: round(cy + v * k)
    R = lambda x, y, w, h, col: o.r(X(x), Y(y), max(1, round(w * k)), max(1, round(h * k)), col); pol = lambda pts, col: o.poly([(cx + a * k, cy + b * k) for a, b in pts], col); el = lambda x, y, a, b, col: o.el(cx + x * k, cy + y * k, a * k, b * k, col)
    if n == 'fez': pol([(-4, -6), (-3, -13), (3, -13), (4, -6)], A[3]); pol([(1, -6), (1, -13), (3, -13), (4, -6)], A[2]); el(0, -13, 3, 1, A[4]); el(0, -6, 4.2, 1.2, A[1]); o.line(X(0), Y(-13), X(5), Y(-12), B[3]); R(4.5, -12, 1, 4, B[4])
    if n == 'bow':
        q = -5 if d != 'u' else 5; pol([(q, -7), (q - 5, -11), (q - 4.6, -4)], A[3]); pol([(q, -7), (q + 5, -11), (q + 4.6, -4)], A[4]); R(q - 1, -8.4, 2, 3, A[2])
    if n in ('specs', 'goggle'):
        for x in ((-6, 1) if d == 'd' else (2,)):
            if n == 'specs': [R(x + a, b, w, h, A[3]) for a, b, w, h in ((0, -3, 5, .6), (0, 1, 5, .6), (0, -3, .6, 4.4), (4.4, -3, .6, 4.4))]
            else: el(x + 2.5, -5.6, 3, 2.6, A[2]); el(x + 2.5, -5.8, 2.2, 1.8, B[4]); R(x + 1.4, -6.8, 1.2, 1, B[5])
        R(-1 if d == 'd' else -4, -2 if n == 'specs' else -6, 2 if d == 'd' else 6, .7, A[3 if n == 'specs' else 1])
    if n == 'monocle': x = 3.5 if d == 'd' else 4.5; o.fill(oval(cx + x * k, cy - k, 3 * k, 3 * k) & ~oval(cx + x * k, cy - k, 2.2 * k, 2.2 * k), A[4]); o.line(X(x + 2), Y(1), X(x + 3), Y(7), A[3])
    if n == 'beret': pol([(-8, -5), (-9, -9), (-3, -12), (6, -11), (9, -7), (7, -5)], A[3]); pol([(1, -5), (6, -11), (9, -7), (7, -5)], A[2]); R(-5, -10.6, 5, 1, A[4]); R(-7, -5.6, 14, 1.4, A[1]); R(0, -13.4, 1.4, 2, A[2])
    if n == 'tophat': pol([(-5, -7), (-5.6, -17), (5.6, -17), (5, -7)], A[3]); pol([(2, -7), (2.4, -17), (5.6, -17), (5, -7)], A[2]); R(-5.2, -17, 9, 1, A[5]); R(-5, -10, 10, 2.4, B[3]); el(0, -7, 9, 1.8, A[2]); el(-1, -7.4, 7.6, 1.1, A[4])
    if n == 'cap': pol([(-8, -6), (-9, -10), (-3, -13), (4, -13), (9, -10), (8, -6)], A[3]); pol([(2, -6), (4, -13), (9, -10), (8, -6)], A[2]); R(-7.4, -7.4, 15, 1.8, B[3]); (el(s, -5.2, 7, 1.6, A[1]) if d != 'u' else None); R(-1 + s, -11.4, 2.4, 2.4, B[4]) if d != 'u' else None
    if n == 'phones': o.curve([(cx - 8.4 * k, cy - 1 * k), (cx, cy - 19 * k), (cx + 8.4 * k, cy - 1 * k)], A[2], max(2, int(2 * k))); [(el(x, 0, 2.6, 3.6, A[3]), el(x - .4, -.6, 1.4, 2.2, A[4])) for x in ((-8.4, 8.4) if d != 'r' else (0,))]
    if n == 'flower':
        q = -6 if d != 'u' else 6
        for a in range(6): el(q + 2.7 * math.cos(a * 1.047), -8 + 2.7 * math.sin(a * 1.047), 1.45, 1.45, A[4 if a > 2 else 3])
        el(q, -8, 1.5, 1.5, B[4])
    if n == 'scarfcap': pol([(-9, -1), (-8.6, -8), (-4, -11.6), (4, -11.6), (8.6, -8), (9, -1), (6.4, -4), (0, -6), (-6.4, -4)] if d != 'u' else [(-9, 3), (-8.6, -8), (-4, -11.6), (4, -11.6), (8.6, -8), (9, 3), (0, 7)], A[3]); [R(x, y, 1.6, 1.6, B[4]) for x, y in ((-6, -7), (-1, -9.6), (4, -8), (-3, -7), (7, -5))]; pol([(3, -6), (4, -11.6), (8.6, -8), (9, -1), (6.4, -4)], A[2])
    if n == 'crownlet': pol([(-6, -5), (-7, -11), (-3.4, -8), (0, -12.4), (3.4, -8), (7, -11), (6, -5)], A[3]); R(-6, -6.4, 12, 1.6, A[4]); [R(x, -6.4, 1.4, 1.4, B[3]) for x in (-4, -.6, 3)]
    if n == 'nightcap': pol([(-7, -5), (-4, -11), (4, -13), (12, -9), (13, -3), (10, -6), (7, -5)], A[3]); pol([(4, -13), (12, -9), (13, -3), (10, -6), (7, -5), (5, -8)], A[2]); R(-7.6, -6.4, 15, 2.4, B[4]); el(13, -2, 2, 2, B[5])
    if n == 'sash': R(-7.6, -6.4, 15.2, 2.2, A[3]); R(-7.6, -6.4, 6, .9, A[4]); (R(-1.5 + s, -7.4, 3, 4, B[4]) if d != 'u' else None)
    if n == 'colander': el(0, -4, 8.6, 8.4, A[2]); o.a[YY > cy - 3.6 * k] = 0; el(-2, -8, 3, 2.4, A[4]); [R(x, y, 1.6, 1.6, B[5]) for x, y in ((-6, -6), (-2.4, -6), (1.2, -6), (4.8, -6), (-4, -9.4), (3, -9.4))]
    over(c, o)
def wear(small, big):
    def a(c, d, blink, L, dy): small(c, d, blink, L, dy); topper(c, L, d, 1, 0, -19 + dy + L.get('up', 0))
    def b(c, n): big(c, n); topper(c, LOOKS[n], 'd', 2, 0, -31 + 2 * LOOKS[n].get('up', 0))
    return a, b

# ---------------------------------------------------------------- new heads: walking
def beads(c, xs, y, blink, S, col=INK, h=3):
    for x in xs: (c.r(x, y + 1, 2, 1, S[1]) if blink else (c.r(x, y, 2, h, col), c.p(x, y, WHITE[5])))
def bird_head(c, d, blink, L, dy):
    S, B, Q = L['skin'], L['beak'], L.get('crest', L['skin']); long_ = L.get('long')
    if not L.get('nocrest'):
        for i, (x, h) in enumerate(((-4, 5), (-1, 8), (2, 6))): x += -3 if d == 'r' else 0; c.poly([(x - 2, -24 + dy), (x - 2, -26 - h + dy), (x + 2, -24 + dy)], Q[3 + (i == 1)])
    c.ball(0, -19 + dy, 7.6, 7.4, S)
    if d == 'u': c.r(-3, -15 + dy, 6, 2, S[2]); return
    if d == 'd': [c.el(x, -19.5 + dy, 2.7, 2.7, WHITE[4]) for x in (-3.5, 4)]; beads(c, (-4, 3), -21 + dy, blink, S); c.poly([(-3, -17 + dy), (3.6, -17 + dy), (.6, (-8 if long_ else -11) + dy)], B[3]); c.poly([(.6, -17 + dy), (3.6, -17 + dy), (.6, (-8 if long_ else -11) + dy)], B[2]); c.r(-2, -17 + dy, 4, 1, B[4])
    else: c.el(3.5, -20 + dy, 2.7, 2.7, WHITE[4]); beads(c, (4,), -21 + dy, blink, S); c.poly([(5, -20 + dy), ((17 if long_ else 12), -16 + dy), (5, -14 + dy)], B[3]); c.poly([(5, -17 + dy), ((17 if long_ else 12), -16 + dy), (5, -14 + dy)], B[2]); c.r(5, -19 + dy, 4, 1, B[4])
def jelly_head(c, d, blink, L, dy):
    S = L['skin']; n = L.get('eyes', 3)
    c.el(0, -19 + dy, 9, 8.4, S[2]); c.fill(oval(0, -19 + dy, 9, 8.4) & (YY > -18 + dy) | rect(-9, -19 + dy, 18, 6) & oval(0, -15 + dy, 9.4, 6), S[2]); c.el(-.6, -20 + dy, 7.8, 7, S[3]); c.el(-3, -23 + dy, 3.4, 2.4, S[5]); c.r(2, -14 + dy, 4, 2, S[4]); [c.el(x, y + dy, 1.4, 1.4, S[4]) for x, y in ((5, -23), (-6, -15))]; [c.r(x, -12 + dy, 3, 2 + (x % 3 > 0), S[2]) for x in (-8, -3, 2, 6)]
    if d == 'u': return
    xs = {3: (-5, -1, 4), 6: (-7, -3, 1, 5), 2: (-4, 3)}[n] if d == 'd' else (2, 6)
    beads(c, xs, -19 + dy, blink, S)
    if n == 6: beads(c, (-3, 1) if d == 'd' else (4,), -23 + dy, blink, S, h=2)
    c.r(-2 if d == 'd' else 3, -14 + dy, 4, 1, S[0])
def plant_head(c, d, blink, L, dy):
    S, Q, M_ = L['skin'], L['petal'], L.get('mid', GOLD); n = 8
    for i in range(n): a = i * 2 * math.pi / n + .39; x, y = math.cos(a) * 7.4, -20 + dy + math.sin(a) * 6.8; c.ball(x, y, 4, 3.6, Q, False, 2)
    c.ball(0, -19.5 + dy, 6.4, 6, S if d != 'u' else Q, False)
    if d != 'u': beads(c, (-3, 2) if d == 'd' else (3,), -21 + dy, blink, S); c.r(-1 if d == 'd' else 3, -16 + dy, 3, 1, S[1])
    for s in (-1, 1): c.poly([(0, -12 + dy), (s * 7, -15 + dy), (s * 9, -11 + dy), (s * 3, -10 + dy)], LEAF[3 if s < 0 else 2])
def shell_head(c, d, blink, L, dy):
    S = L['skin']; c.ball(0, -17 + dy, 6.4, 6.4, S)
    if d == 'u': return
    beads(c, (-4, 2) if d == 'd' else (3,), -19 + dy, blink, S); c.r(-2 if d == 'd' else 2, -13 + dy, 4, 1, S[1]); [c.r(x, -21 + dy, 3, 1, S[1]) for x in ((-5, 2) if d == 'd' else (2,))]
def moth_head(c, d, blink, L, dy):
    S, Q, I = L['skin'], L['fur'], L['iris']
    for s in ((-1, 1) if d != 'r' else (1, .4)):
        c.curve([(s * 2, -25 + dy), (s * 4, -31 + dy), (s * 9, -32 + dy)], Q[2]); [c.line(s * a, b + dy, s * a + s * 1.5, b - 3 + dy, Q[4]) for a, b in ((3, -28), (5, -30), (7, -31), (9, -32))]
    c.ball(0, -19 + dy, 7.6, 7, S)
    if d != 'u':
        for x in ((-4, 4) if d == 'd' else (4,)):
            c.el(x, -20 + dy, 3.4, 3.6, I[1]); (c.el(x - .3, -20.4 + dy, 2.6, 2.8, I[3]), c.r(round(x) - 2, -22 + dy, 2, 1, I[5])) if not blink else c.r(round(x) - 3, -20 + dy, 6, 1, S[1])
        c.r(-1 if d == 'd' else 4, -15 + dy, 2, 1, S[1])
    [c.ball(x, -12.6 + dy, 3, 2.4, Q, False) for x in (-6, -2, 2, 6)]
def porter_head(c, d, blink, L, dy):                                      # a lantern with a face, never lit
    S = L['skin']; c.r(-5, -29 + dy, 10, 3, GOLD[2]); c.r(-5, -29 + dy, 10, 1, GOLD[4]); c.r(-1, -32 + dy, 3, 3, GOLD[3]); c.r(-7, -26 + dy, 14, 13, S[2]); c.r(-7, -26 + dy, 2, 13, S[4]); c.r(5, -26 + dy, 2, 13, S[1]); c.r(-7, -14 + dy, 14, 2, GOLD[2]); c.r(-7, -14 + dy, 14, 1, GOLD[4])
    if d == 'u': c.m(-2, -23 + dy, ['.aa', 'aa.', 'a..', 'aa.', '.aa'], dict(a=GOLD[4])); return
    x = -5 if d == 'd' else -1; w = 10 if d == 'd' else 7; c.r(x, -24 + dy, w, 9, NIGHT[0]); [(c.r(e, (-19 if blink else -21) + dy, 2, 1 if blink else 3, AMBER[4]), c.glowr(e, -21 + dy, 2, 3, AMBER[4])) for e in ((-3, 2) if d == 'd' else (3,))]; c.r(-1 if d == 'd' else 2, -17 + dy, 3, 1, AMBER[3])
def queue_head(c, d, blink, L, dy):                                       # a round sign on a pole: this way, please
    c.r(-1, -14 + dy, 3, 4, IRON[3]); c.el(.5, -21 + dy, 9, 8.6, RED[2]); c.el(0, -21.5 + dy, 8.2, 7.8, WHITE[4]); c.el(-1, -23 + dy, 5.6, 4.8, WHITE[5])
    if d == 'u': c.m(-4, -24 + dy, ['...a...', '..aaa..', '.aaaaa.', '...a...', '...a...'], dict(a=RED[3])); return
    s = 0 if d == 'd' else 3; beads(c, (-4 + s, 3 + s), -23 + dy, blink, WHITE); c.r(-3 + s, -18 + dy, 7, 1, RED[3]); c.r(-8, -29 + dy, 16, 2, GOLD[3]); c.r(-8, -29 + dy, 16, 1, GOLD[5]); c.r(-3, -32 + dy, 7, 3, GOLD[2]); c.r(-3, -32 + dy, 7, 1, GOLD[4])

# ---------------------------------------------------------------- and talking
def pbird(c, n):
    L = LOOKS[n]; S, B, Q = L['skin'], L['beak'], L.get('crest', L['skin']); bust(c, L); neck(c, L)
    if not L.get('nocrest'): [lump(c, polygon([(x - 4, -42), (x - 5, -46 - h), (x + 1, -45 - h + 3), (x + 5, -42)]), Q, lo=2) for x, h in ((-9, 6), (6, 7), (-2, 11))]
    o = C(); o.ball(0, -31, 16, 14.6, S); over(c, o); [c.curve([(x, -21), (x + 2, -19), (x + 4, -21)], S[2]) for x in (-12, -7, 6)]
    for x in (-8, 8): c.el(x, -32, 6.4, 6.4, S[1]); c.el(x, -32, 5.8, 5.8, WHITE[5]); c.el(x + .4, -31.6, 3.4, 3.8, INK); c.r(x - 2, -35, 2, 2, WHITE[5]); c.r(x - 6, -38, 12, 2, S[2])
    y = -10 if L.get('long') else -17; o = C(); mass(o, polygon([(-6, -28), (6, -28), (0, y)]), B, lo=2); o.line(-4, -25, 0, y + 2, B[4]); over(c, o); c.r(-2, -26, 1, 1, B[1]); c.r(2, -26, 1, 1, B[1])
def pjelly(c, n):
    L = LOOKS[n]; S = L['skin']; bust(c, L); neck(c, L); m = oval(0, -32, 18.5, 16.5) | (oval(0, -24, 19.5, 11) & (YY < -15)); lump(c, m, S, lo=5); c.el(-1, -33, 14, 12, S[3]); c.el(-7, -40, 6, 3.6, S[5]); c.el(9, -39, 2.4, 2.4, S[4]); c.el(-12, -26, 2, 2, S[4]); c.el(12, -28, 3, 2, S[4]); [c.el(x, -15, 3, 3 + (x % 3), S[2]) for x in (-15, -8, 0, 8, 15)]
    E = {3: ((-9, -31), (0, -33), (9, -31)), 6: ((-12, -29), (-4, -30), (4, -30), (12, -29), (-7, -38), (7, -38)), 2: ((-7, -31), (7, -31))}[L.get('eyes', 3)]
    for x, y in E: r = 3.9 if len(E) < 6 else 3; c.el(x, y, r + .8, r + .8, S[1]); c.el(x, y, r, r, WHITE[5]); c.el(x + .3, y + .5, r * .62, r * .7, INK); c.p(x - 1, y - 1, WHITE[5]); c.p(x - 2, y - 1, WHITE[5])
    c.m(-4, -22, ["m......m", ".mm..mm.", "...mm..."], dict(m=S[0]))
def pplant(c, n):
    L = LOOKS[n]; S, Q = L['skin'], L['petal']; bust(c, L); neck(c, L)
    for s in (-1, 1): lump(c, polygon([(0, -15), (s * 12, -21), (s * 21, -17), (s * 10, -11)]), LEAF, lo=2); c.line(s * 3, -15, s * 16, -17, LEAF[4])
    for i in range(16): a = (i * 5 % 16) * math.pi / 8; o = C(); r = 14.6 if i % 2 else 12.6; o.ball(math.cos(a) * r, -33 + math.sin(a) * (r - 1), 6, 5.6, Q, False, 2); over(c, o, .6)
    o = C(); o.ball(0, -32, 12, 11.4, S); over(c, o); eyes(c, -36, S, LEAF, (-9, 3)); [c.r(x, -28, 3, 2, Q[3]) for x in (-10, 8)]; c.m(-3, -26, ["m....m", ".mmmm."], dict(m=S[1]))
def pshell(c, n):
    L = LOOKS[n]; S, K = L['skin'], L['shell']; o = C(); o.ball(0, -20, 26, 19, K); over(c, o); [c.poly([(x - 5, -30 + y), (x, -34 + y), (x + 5, -30 + y), (x + 4, -24 + y), (x - 4, -24 + y)], K[4]) for x, y in ((-17, 4), (17, 4))]; bust(c, L); neck(c, L); c.r(-6, -20, 13, 6, S[2]); o = C(); o.ball(0, -31, 13.6, 13, S); over(c, o)
    eyes(c, -35, S, OLIVE, (-10, 4), SOFT); [c.line(s * 3, -38, s * 11, -37, S[1], 2) for s in (-1, 1)]; [c.curve([(s * 11, -27), (s * 9, -23), (s * 11, -20)], S[2]) for s in (-1, 1)]; c.r(-1, -27, 1, 1, S[1]); c.r(2, -27, 1, 1, S[1]); c.m(-5, -23, ["m........m", ".mmmmmmmm."], dict(m=S[1]))
def pmoth(c, n):
    L = LOOKS[n]; S, Q, I = L['skin'], L['fur'], L['iris']; bust(c, L); neck(c, L)
    for s in (-1, 1):
        o = C(); o.curve([(s * 5, -42), (s * 9, -54), (s * 22, -54)], Q[2], 2); [o.line(x, y, x + s * 3, y - 5, Q[4]) for x, y in ((s * 7, -47), (s * 10, -51), (s * 14, -53), (s * 18, -54), (s * 21, -54))]; [o.line(x, y, x + s * 1, y + 5, Q[3]) for x, y in ((s * 11, -51), (s * 15, -53), (s * 19, -53))]; over(c, o)
    o = C(); o.ball(0, -31, 15.4, 13.6, S); over(c, o)
    for x in (-8, 8): c.el(x, -32, 6.6, 7.2, I[0]); c.el(x, -32, 5.8, 6.4, I[2]); c.el(x, -30.6, 4.6, 4.4, I[3]); c.el(x - 1.6, -35, 2.4, 2, I[5]); c.el(x + 2, -29, 1.2, 1.2, I[5]); c.glow(oval(x, -32, 5.8, 6.4), I[4])
    c.m(-3, -23, ["m....m", ".mmmm."], dict(m=S[1])); [((lambda o: (o.ball(x, -16 + (abs(x) < 6), 5, 4.4, Q, False), over(c, o, .6)))(C())) for x in (-14, -7, 14, 7, 0)]
def pporter(c, n):
    L = LOOKS[n]; S = L['skin']; bust(c, L); neck(c, L); o = C(); mass(o, rect(-9, -54, 19, 7), GOLD, lo=2); mass(o, rect(-3, -59, 7, 6), GOLD, lo=1); mass(o, rect(-17, -47, 35, 28), S, lo=5); mass(o, rect(-17, -20, 35, 4), GOLD, lo=1); over(c, o); o = C(); o.r(-13, -43, 27, 20, NIGHT[0]); o.r(-13, -43, 27, 2, NIGHT[1]); over(c, o)
    for x in (-8, 4): c.r(x, -38, 5, 7, AMBER[4]); c.r(x, -38, 2, 3, AMBER[5]); c.r(x, -32, 5, 1, AMBER[2]); c.glowr(x, -38, 5, 7, AMBER[4])
    c.r(-4, -28, 9, 1, AMBER[3]); c.p(-5, -29, AMBER[3]); c.p(5, -29, AMBER[3]); c.m(-1, -53, ['.aa', 'aa.', 'a..', 'aa.', '.aa'], dict(a=NIGHT[1]))
def pqueue(c, n):
    L = LOOKS[n]; bust(c, L); neck(c, L); c.r(-3, -20, 7, 8, IRON[3]); c.r(-3, -20, 2, 8, IRON[4]); o = C(); o.ball(0, -34, 18.6, 17, RED); over(c, o); c.el(0, -34, 16, 14.4, WHITE[4]); c.el(-3, -38, 11, 8.6, WHITE[5]); eyes(c, -39, WHITE, RED, (-11, 5)); c.r(-7, -27, 15, 2, RED[3]); [c.r(x, -30, 4, 2, PINK[4]) for x in (-14, 11)]
    o = C(); mass(o, polygon([(-17, -46), (18, -46), (16, -51), (-15, -51)]), GOLD, lo=2); mass(o, rect(-8, -57, 17, 6), GOLD, lo=2); over(c, o)
NEW = dict(bird=(bird_head, pbird), jelly=(jelly_head, pjelly), plant=(plant_head, pplant), shell=(shell_head, pshell), moth=(moth_head, pmoth), porter=(porter_head, pporter), queue=(queue_head, pqueue))
for k, (a, b) in NEW.items(): HEADS[k], KIND[k] = wear(a, b)
for k in ('horned', 'gem', 'fish', 'cat', 'ghost', 'ooli'): HEADS[k + '+'], KIND[k + '+'] = wear(HEADS[k], KIND[k])

# ---------------------------------------------------------------- who's who
def human(n, page, skin, hair, style, top, legs, mood, iris, lashes=0, **k): look(n, page, skin=SKIN[skin], hair=hair, style=style, top=top, legs=legs, shoes=k.pop('shoes', DARKWOOD), mood=mood, eyes=iris, lashes=lashes, **k)
WH = HAIRS['white']; DK = HAIRS['dark']; BK = HAIRS['black']
human('eu_osric', 'europa', 0, WH, 'messy', SLATE, IRON, ('kind', 'small'), SLATE, glasses=IRON[2], extras=dict(coat=SKY, scarf=ORANGE))
human('eu_bettany', 'europa', 1, HAIRS['ginger'], 'bun', RED, DARKWOOD, ('up', 'grin'), GREEN, 1, wide=1, hat=('kerchief', CREAM, RED), extras=dict(apron=WHITE, scarf=TEAL))
human('eu_yusuf', 'europa', 2, BK, 'short', GOLD, DENIM, ('up', None), WOOD, wide=1, goggles=1, gy=-27, beard=('short', BK), hat=('beanie', ORANGE, GOLD), extras=dict(bib=DENIM, collar=CREAM))
human('eu_marit', 'europa', 0, WH, 'long', INDIGO, DARKWOOD, ('calm', 'smile'), BLUE, 1, skirt=INDIGO, hat=('beanie', WHITE, RED), extras=dict(cape=RED, belt=WOOD))
human('eu_tam', 'europa', 3, BK, 'curly', LIME, IRON, ('kind', 'open'), WOOD, shoes=ORANGE, extras=dict(coat=ORANGE, medal=METAL, scarf=LIME))
human('ti_fergus', 'titan', 0, HAIRS['auburn'], 'bald', NAVY, IRON, ('calm', None), BLUE, wide=1, beard=('long', HAIRS['auburn']), hat=('beanie', GOLD, GOLD), extras=dict(collar=CREAM, buttons=GOLD))
human('ti_dilys', 'titan', 1, WH, 'short', TEAL, NAVY, ('stern', 'smirk'), TEAL, 1, hat=('cap', WHITE, GOLD), extras=dict(coat=NAVY, medal=GOLD))
human('ti_wren', 'titan', 2, DK, 'buns', SKY, WOOD, ('kind', 'smile'), WOOD, 1, goggles=1, extras=dict(strap=RED, pack=WHITE, collar=RED))
human('ti_gil', 'titan', 0, STRAW, 'bob', AMBER, AMBER, ('up', 'smile'), GREEN, extras=dict(apron=CREAM, scarf=RUST))
human('ti_posy', 'titan', 3, HAIRS['auburn'], 'pony', PURPLE, DARKWOOD, ('up', 'grin'), PURPLE, 1, tie=GOLD, skirt=PURPLE, glasses=GOLD[3], hat=('hardhat', TEAL, TEAL), extras=dict(pack=GOLD, tie=GOLD))
look('so_porter', 'sol', kind='porter', skin=NIGHT, top=NIGHT, legs=IRON, shoes=IRON, gloves=WHITE, extras=dict(buttons=GOLD, belt=GOLD, pads=GOLD))
look('co_usher', 'core', kind='bird', skin=PEARL, beak=AMBER, long=1, crest=NIGHT, top=NIGHT, legs=NIGHT, shoes=GOLD, gloves=WHITE, topper=('monocle', GOLD), extras=dict(tie=WHITE, cape=RED))
H = 'hubfolk'
look('hb_rukka', H, kind='horned+', rebel=1, skin=ORANGE, horn=CREAM, eye=GOLD, top=RED, legs=DARKWOOD, shoes=IRON, topper=('beret', RED, GOLD), extras=dict(strap=GOLD, belt=GOLD, scarf=CREAM))
look('hb_dag', H, kind='horned+', rebel=1, skin=RUST, horn=IRON[:2] + STONE[2:], eye=LIME, top=CREAM, legs=IRON, shoes=IRON, gloves=WOOD, wide=1, topper=('goggle', METAL, BLUE), extras=dict(apron=WOOD))
look('hb_hessa', H, kind='horned+', rebel=1, skin=ROSEQ, horn=STONE, eye=GOLD, top=PURPLE, skirt=PURPLE, legs=DARKWOOD, shoes=WOOD, topper=('colander', TEAL, WHITE), extras=dict(scarf=GOLD))
look('hb_vexley', H, kind='horned+', rebel=1, skin=RED[:1] + RED[:5], horn=GOLD, eye=WHITE, top=WHITE, legs=IRON, shoes=DARKWOOD, gloves=INDIGO, topper=('sash', INDIGO, GOLD), extras=dict(apron=INDIGO))
look('hb_ikk', H, kind='horned+', rebel=1, skin=AMBER, horn=CREAM, eye=RED, top=RED, legs=WOOD, shoes=DARKWOOD, child=1, topper=('bow', GREEN), extras=dict(cape=CREAM))
look('hb_vass', H, kind='horned+', skin=TEAL, horn=GOLD, eye=GOLD, top=PURPLE, robe=1, trim=GOLD, shoes=GOLD, wide=1, topper=('monocle', GOLD), extras=dict(cape=CREAM, medal=GOLD, pads=GOLD))
look('hb_bolder', H, kind='horned+', skin=LIME, horn=METAL, eye=BLUE, top=METAL, legs=GREEN, shoes=IRON, gloves=GOLD, wide=1, topper=('sash', GOLD, RED), extras=dict(pads=GREEN, belt=GOLD, medal=RED))
look('hb_ysolde', H, kind='horned+', skin=OLIVE, horn=WHITE, eye=PURPLE, top=ROSEQ, robe=1, trim=WHITE, shoes=GOLD, topper=('flower', WHITE, GOLD), extras=dict(lace=WHITE, collar=WHITE))
look('hb_fenn', H, kind='horned+', skin=MOSSY, horn=AMBER, eye=ORANGE, top=GOLD, legs=WHITE, shoes=DARKWOOD, topper=('beret', GREEN, WHITE), extras=dict(strap=RED, buttons=RED, collar=WHITE))
look('hb_ione', H, kind='gem+', skin=PURPLE, top=INDIGO, robe=1, trim=WHITE, shoes=INDIGO, topper=('specs', GOLD), extras=dict(cape=WHITE))
look('hb_tessel', H, kind='gem+', skin=TEAL, top=CREAM, robe=1, trim=TEAL, shoes=TEAL, wide=1, extras=dict(medal=TEAL, collar=TEAL))
look('hb_wim', H, kind='gem+', skin=ROSEQ, top=WHITE, robe=1, trim=PINK, shoes=WOOD, small=1, topper=('sash', GOLD, WHITE), extras=dict(strap=PINK))
look('hb_corundra', H, kind='gem+', skin=SKY, top=SKY, robe='floor', trim=WHITE, topper=('crownlet', WHITE, BLUE), extras=dict(cape=INDIGO, medal=WHITE))
look('hb_goldfin', H, kind='fish+', rich=1, skin=AMBER, top=CREAM, legs=IRON, shoes=IRON, topper=('specs', IRON), extras=dict(tie=GREEN, belt=GOLD, coat=OLIVE))
look('hb_blim', H, kind='fish+', rich=1, skin=STRAW, top=WHITE, legs=SLATE, shoes=DARKWOOD, small=1, topper=('tophat', SLATE, GOLD), extras=dict(tie=RED, strap=WOOD))
look('hb_odalys', H, kind='fish+', rich=1, skin=CLAY, top=ROSEQ, skirt=ROSEQ, bare=1, shoes=GOLD, wide=1, topper=('flower', PINK, GOLD), extras=dict(scarf=GOLD, medal=WHITE))
look('hb_grosz', H, kind='fish+', rich=1, skin=ORANGE, top=NAVY, legs=NAVY, shoes=IRON, gloves=WHITE, wide=1, topper=('cap', NAVY, GOLD), extras=dict(belt=GOLD, medal=GOLD, buttons=GOLD))
look('hb_slip', H, kind='fish+', skin=TEAL, top=IRON, legs=IRON, shoes=DARKWOOD, topper=('scarfcap', RED, WHITE), extras=dict(stripes=SLATE, strap=GOLD))
look('hb_murk', H, kind='fish+', skin=PURPLE, top=DARKWOOD, skirt=RED, legs=IRON, shoes=GOLD, wide=1, topper=('tophat', PURPLE, GOLD), extras=dict(scarf=TEAL, medal=GOLD))
look('hb_nobody', H, kind='fish+', skin=METAL, top=STONE, legs=STONE, shoes=STONE, extras=dict(coat=STONE, scarf=STONE))
look('hb_rhoe', H, kind='fish+', skin=INDIGO, top=CREAM, legs=DARKWOOD, shoes=WOOD, topper=('goggle', GOLD, TEAL), extras=dict(coat=WOOD, scarf=WHITE))
look('hb_zsu', H, kind='jelly', skin=ROSEQ, eyes=3, top=RED, skirt=RED, legs=RED, shoes=DARKWOOD, wide=1, topper=('sash', WHITE, RED), extras=dict(apron=WHITE))
look('hb_trellis', H, kind='plant', skin=LIME, petal=PURPLE, top=LEAF, legs=WOOD, shoes=WOOD, extras=dict(bib=WOOD, scarf=CREAM))
look('hb_ferrous', H, kind='queue', skin=WHITE, top=RED, legs=IRON, shoes=IRON, gloves=WHITE, extras=dict(buttons=GOLD, belt=GOLD, collar=GOLD))
look('hb_snell', H, kind='shell', skin=LIME, shell=CLAY, top=WHITE, legs=OLIVE, shoes=OLIVE, topper=('sash', WHITE, TEAL), extras=dict(buttons=TEAL, collar=TEAL))
look('hb_lantern', H, kind='moth', skin=CREAM, fur=WOOD, iris=AMBER, top=CLAY, robe=1, trim=GOLD, shoes=WOOD, extras=dict(cape=WOOD, medal=AMBER))
human('hb_marjorie', H, 0, WH, 'curly', LILAC, DARKWOOD, ('up', 'grin'), BLUE, 1, wide=1, skirt=TEAL, glasses=PINK[3], shoes=CREAM, extras=dict(coat=LILAC, strap=RED, collar=WHITE))
look('hb_plume', H, kind='bird', skin=TEAL, beak=ORANGE, crest=RED, top=GOLD, legs=ORANGE, shoes=ORANGE, topper=('phones', IRON), extras=dict(collar=WHITE, scarf=PINK))
look('hb_hush', H, kind='ghost+', skin=LILAC, eye=GOLD, robe='floor', floaty=1, top=LILAC, trim=PINK, topper=('tophat', CREAM, RED), extras=dict(scarf=RED, medal=GOLD))
look('hb_flick', H, kind='flame', skin=P.flesh('ffc8a0'), f1=PINK, f2=GOLD, top=TEAL, legs=INDIGO, shoes=IRON, extras=dict(collar=GOLD, buttons=GOLD, strap=IRON))
look('hb_oolara', H, kind='ooli+', skin=BLUE, iris=PURPLE, feel=ROSEQ, trim=PINK, top=WHITE, skirt=PINK, legs=PINK, shoes=GOLD, extras=dict(apron=PINK, collar=PINK))
look('hb_ogg', H, kind='horned+', rebel=1, skin=INDIGO, horn=CREAM, eye=GOLD, top=GREEN, legs=GREEN, shoes=IRON, gloves=WHITE, wide=1, topper=('cap', GREEN, GOLD), extras=dict(buttons=GOLD, belt=WOOD))
look('hb_sallow', H, kind='jelly', skin=LIME, eyes=6, top=WHITE, robe=1, trim=TEAL, shoes=TEAL, topper=('phones', TEAL), extras=dict(coat=WHITE, medal=RED, scarf=TEAL))
look('hb_minnow', H, kind='cat+', skin=ORANGE, top=TEAL, legs=INDIGO, shoes=GOLD, child=1, topper=('bow', PINK), extras=dict(strap=GOLD, collar=GOLD))
look('hb_cadence', H, kind='moth', skin=LILAC, fur=WHITE, iris=TEAL, top=INDIGO, legs=PURPLE, shoes=DARKWOOD, topper=('sash', RED, GOLD), extras=dict(coat=PURPLE, scarf=GOLD))

def with_shell(fn, K):                                                    # the shell behind (or in front, from the back)
    def g(c, fr):
        d = 'durr'[fr // 12]; t = C(); fn(t, fr); s = C(); (s.ball(0, -11, 12, 9.6, K) if d == 'd' else s.ball(0, -7, 9.4, 7.6, K) if d == 'u' else s.ball(-7 if fr // 12 == 3 else 7, -8, 7.6, 7.6, K))
        for x, y in ((-4, -9), (3, -9), (0, -4)) if d == 'u' else (((-10, -11), (9, -11)) if d == 'd' else ()): s.el(x, y, 2.4, 2, K[4])
        if d != 'u': c.put(s); over(c, t)
        else: c.put(t); over(c, s)
    return g
for n, pg in PG.items():
    L = LOOKS[n]; fn = person(L); fn = squash(fn) if L.get('child') else with_shell(fn, L['shell']) if L.get('shell') else fn
    art('c_' + n, pg, frames=48, shadow=None)(fn)
def _portrait(n, pg):
    @art('p_' + n, pg, shadow=None)
    def fn(c): o = C(); KIND[LOOKS[n].get('kind', 'human')](o, n); o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)
for n, pg in PG.items(): _portrait(n, pg)

# ---------------------------------------------------------------- the goose
LOOKS['co_goose'] = dict(kind='goose', skin=WHITE, top=WHITE)
@art('c_co_goose', 'core', frames=48, shadow=None)
def goose(c, fr):
    row, i = divmod(fr, 12); d = 'durr'[row]; o = C(); W = WHITE; B = ORANGE; walk = i < 8; tilt = [0, 1, 1, 0, 0, -1, -1, 0][i] if walk else 0; b = 1 if i == 9 else 0; blink = i == 11; step = [0, 1, 2, 1, 0, -1, -2, -1][i] if walk else 0
    if d == 'r':
        [(o.line(x + s * step, -4, x + s * step, 0, B[2 if s < 0 else 3], 2), o.r(x - 1 + s * step, -1, 5, 2, B[2 if s < 0 else 3])) for x, s in ((-1, -1), (1, 1))]
        o.poly([(-8, -11 + b), (-15, -14 + b), (-9, -6)], W[3]); o.ball(-1, -8 + b, 10, 6, W); o.ball(-3, -8 + b, 6.4, 3.8, W, False); o.line(-7, -5 + b, 2, -5 + b, W[2]); o.line(6, -10 + b, 8, -21 + tilt, W[4], 4); o.line(8, -10 + b, 10, -20 + tilt, W[3]); o.ball(9.5, -23 + tilt, 4.4, 4, W); o.poly([(13, -25 + tilt), (19, -22 + tilt), (13, -20 + tilt)], B[3]); o.line(13, -21 + tilt, 18, -22 + tilt, B[2]); (o.r(10, -24 + tilt, 2, 1, W[1]) if blink else o.r(10, -25 + tilt, 2, 2, INK))
        o.r(6, -14 + b, 5, 2, NAVY[3])                                        # a small sash of office
    else:
        [(o.r(x + tilt, -3 - (1 if step * s > 0 else 0), 2, 3, B[3]), o.r(x - 1 + tilt, -1 - (1 if step * s > 0 else 0), 4, 2, B[2])) for x, s in ((-5, -1), (3, 1))]; o.ball(tilt, -9 + b, 9, 6.6, W); [o.ball(s * 7 + tilt, -9 + b, 3, 5, W, False) for s in (-1, 1)]
        if d == 'd': o.r(-2 + tilt, -21 + b, 4, 12, W[4]); o.r(1 + tilt, -21 + b, 1, 12, W[2]); o.r(-4 + tilt, -13 + b, 8, 2, NAVY[3]); o.r(-1 + tilt, -12 + b, 2, 3, GOLD[4]); o.ball(tilt, -23 + b, 4.6, 4.2, W); o.poly([(-3 + tilt, -22 + b), (3 + tilt, -22 + b), (tilt, -17 + b)], B[3]); [(o.r(x + tilt, -24 + b, 2, 1, W[1]) if blink else o.r(x + tilt, -25 + b, 2, 2, INK)) for x in (-4, 2)]
        else: o.r(-2 + tilt, -21 + b, 4, 11, W[4]); o.r(1 + tilt, -21 + b, 1, 11, W[2]); o.ball(tilt, -23 + b, 4.6, 4.2, W); o.r(-4 + tilt, -13 + b, 8, 2, NAVY[3]); o.poly([(-4 + tilt, -7 + b), (4 + tilt, -7 + b), (tilt, -3 + b)], W[3])
    c.put(mirror(o) if row == 2 else o)
@art('p_co_goose', 'core', shadow=None)
def pgoose(c):
    o = C(); W = WHITE; mass(o, polygon([(-20, -5), (-18, -12), (-7, -16), (8, -16), (19, -12), (21, -5)]), W, lo=4, base=4); o2 = C(); mass(o2, rect(-6, -34, 13, 24), W, lo=4, base=4); over(o, o2); o2 = C(); mass(o2, rect(-9, -16, 19, 5), NAVY, lo=1); o2.el(0, -11, 3, 3, GOLD[4]); o2.p(-1, -12, GOLD[5]); over(o, o2); o2 = C(); mass(o2, oval(0, -42, 13, 11.4), W, lo=4, base=4); over(o, o2)
    o2 = C(); mass(o2, polygon([(-8, -42), (9, -42), (6, -33), (0, -29), (-5, -33)]), ORANGE, lo=2); o2.curve([(-6, -35), (0, -33), (7, -35)], ORANGE[1]); over(o, o2); [(o.el(x, -45, 2.6, 3, INK), o.p(x - 1, -46, WHITE[5]), o.p(x - 1, -47, WHITE[5]), o.line(x - 3, -49, x + 3, -48 if x < 0 else -50, W[1])) for x in (-7, 8)]; o.a[OY - 5:] = 0; c.put(o)
