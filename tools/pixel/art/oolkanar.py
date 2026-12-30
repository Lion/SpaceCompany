"""Ool-Kanar: the spring and the falls, the snail, what grows wild, and odds and ends. (The buildings are in oolkanar_grown.py and oolkanar_shops.py, the street in oolkanar_street.py, the people in oolkanar_folk.py.)"""
from px import *
import px
from ooli import *
from ooli import cap, eye, moss, sprig, bud, BONE, CORAL, MAG, LILAC, MOSS, AQUA, AQ
PG = 'oolkanar'

# ---------------------------------------------------------------- homes and shops

# ---------------------------------------------------------------- stalls and street furniture
@art('oSpring', PG, 6, depth=8)
def spring(c, f):
    """Where the water comes up."""
    [c.ball(x, y, r, r * .8, BONE) for x, y, r in ((-15, 2, 8), (15, 3, 8), (-6, -5, 9), (7, -5, 9))]; c.el(0, 3, 13, 6, AQUA[1]); c.el(0, 4, 12, 5, AQUA[4]); h = (12, 14, 15, 14, 12, 11)[f]; c.poly([(-4, 4), (-2, 4 - h), (3, 4 - h), (5, 4)], AQUA[4]); c.r(-1, 5 - h, 2, h - 2, WHITE[5]); [c.ball(x, 3 - h + y, 2.6, 2.2, AQUA[1:] + [WHITE[5]], False) for x, y in ((-3, 1), (3, 0), (0, -2))]
    for i in range(3): q = ((f + i * 2) % 6) / 6; c.r(round(-11 + i * 9 + q * 3), round(-2 - q * 9), 2, 2, WHITE[5])
    c.glow(oval(0, 4, 12, 5), AQ); moss(c, -20, 7, 4); moss(c, 21, 8, 4, MAG); c.smoke(0, -14, -1)

# ---------------------------------------------------------------- water
def falls(c, f, w, top, h, soft=.5):
    """A sheet of water going over an edge: rows of light sliding down, foam at the lip."""
    x0 = -w // 2
    for i in range(w):
        r = random.Random(i // 3 * 7 + 1); o = r.randrange(24); L = h - round(r.random() ** 2 * h * soft) - i % 3
        for j in range(L):
            k = (j - f * 4 + o) % 24; t = j / h; col = AQUA[5] if k < 5 else AQUA[4] if k < 11 else AQUA[3]
            if j > L - 5: col = WHITE[5] if (j + f) % 3 == 0 else AQUA[4]
            c.p(x0 + i, top + j, WHITE[5] if j < 2 or (k < 1) else col)
    c.glow((c.a[..., 3] > 0) & (YY < top + h * .7), AQ)
@art('dropFall', PG, 6, outline=False, shadow=None)
def dropfall(c, f): falls(c, f, 142, -12, 96)
@art('streamFall', PG, 6, outline=False, shadow=None)
def streamfall(c, f): falls(c, f, 70, -26, 34, 0); [c.el(-30 + i * 12, 6 + (i + f) % 2, 7, 3, WHITE[5]) for i in range(6)]
@art('oBoat', PG, shadow=None)
def boat(c): c.poly([(-24, -2), (-14, 6), (12, 6), (25, -5), (14, -1), (-12, 0)], MOSS[2]); c.poly([(-24, -3), (-12, 1), (13, 1), (25, -6), (12, -5), (-10, -5)], MOSS[4]); c.line(-20, -2, 20, -3, MOSS[5]); c.box(-6, -7, 11, 5, CORAL, 2); c.r(-16, 7, 26, 1, AQUA[5])
@art('lilyLamp', PG, shadow=None)
def lily(c): c.el(0, 5, 9, 3.4, MOSS[2]); c.el(0, 4, 9, 3.2, MOSS[4]); [c.poly([(x, 4), (x * 1.7, -3), (x * .4, 1)], R[4]) for x, R in ((-5, MAG), (5, MAG), (-3, PINK), (3, PINK))]; c.ball(0, -1, 3.4, 3.8, GOLD); c.glow(oval(0, -1, 3.4, 3.8), GLOW['lamp']); c.light(0, -1, 1.6, 'lamp')
@art('reedO', PG, depth=3)
def reed(c): [c.curve([(x * .5, 7), (x * .7, -4), (x, y)], MOSS[k]) or c.r(x, y - 5, 2, 6, R[3]) or c.p(x, y - 5, R[5]) for x, y, k, R in ((-7, -7, 3, CORAL), (-3, -13, 4, GOLD), (2, -9, 3, CORAL), (6, -14, 4, MAG), (9, -5, 2, GOLD))]

# ---------------------------------------------------------------- the snail
@art('snailO', PG, 6, depth=12)
def snail(c, f):
    """The bus."""
    s = (0, 0, 1, 1, 1, 0)[f]; B = STRAW; c.poly([(-36, 8), (-30, 3), (18, 2), (28, -6), (34, -6), (36, 2), (33, 8)], B[3]); c.r(-34, 7, 68, 2, B[2]); c.ball(31, -6 - s, 6.4, 7, B); [c.line(x, -11 - s, x + a, -20 - s, B[2], 2) or c.ball(x + a, -21 - s, 2.6, 2.6, WHITE, False) or c.p(x + a, -21 - s, INK) for x, a in ((29, -2), (34, 3))]; c.r(33, -4 - s, 4, 1, B[1])
    t = C(); t.ball(-4, -13, 25, 22, CORAL); t.a[(YY > 3)] = 0; c.put(t); dx, dy = XX + 3.5, YY + 12; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); body_ = oval(-4, -13, 25, 22) & (YY <= 3); ph = np.mod(np.log(np.maximum(d, .5) / 2.4) / .3 - a, 2 * np.pi); c.fill(body_ & (ph < .6) & (d > 3), CORAL[1]); c.fill(body_ & (ph >= .6) & (ph < 1.2) & (d > 4), CORAL[5])
    c.box(-20, -41, 32, 7, WOOD, 3); [c.r(x, -47, 2, 7, WOOD[4]) for x in (-20, 10)]; c.r(-20, -48, 32, 2, WOOD[5]); c.box(-14, -43, 8, 3, MAG, 1); c.box(-3, -43, 8, 3, TEAL, 1)

# ---------------------------------------------------------------- green things, and what grows wild
def glowcap(big):
    def f(c):
        for x, y, h, r, R in ((-8, 6, 16, 6, AQUA), (7, 7, 22, 8, LILAC), (0, 8, 11, 5, MAG)) if big else ((-5, 6, 7, 4, AQUA), (4, 7, 10, 5, MAG)):
            c.tube(x - 1, y - h, 3, h, BONE); cap(c, x, y - h + 2, r, r * 1.1, R, x + 20, 3, gills=False); c.glow(oval(x, y - h - r * .3, r, r) & (YY < y - h + 2), R[4])
        if big: c.light(0, -10, 2.2, '150,220,240')
    return f
art('glowCap', PG, depth=5)(glowcap(1)); art('glowCapS', PG, depth=4)(glowcap(0))
@art('oBulb', PG, depth=4)
def bulb(c): c.ball(0, 0, 8.6, 8.4, TEAL, False); [c.curve([(x * .3, -8), (x, -1), (x * .4, 7)], TEAL[2]) for x in (-6, 0, 6)]; c.fill(oval(-3, -4, 2.8, 2.4), TEAL[4]); [c.curve([(0, -7), (x * .5, -11), (x, -12)], MOSS[4]) for x in (-4, 0, 4)]; bud(c, -5, -14, PINK, (255, 170, 200)); bud(c, 0, -14, GOLD); bud(c, 4, -14, PINK, (255, 170, 200))
@art('rocksO', PG, depth=4)
def rocks(c): R = ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'); c.ball(-4, 2, 8, 6.4, R); c.ball(6, 4, 6, 4.6, R); c.ball(0, -4, 5, 4.4, R); moss(c, -10, 7, 3)
@art('mossCrop', PG, depth=3)
def mosscrop(c): [moss(c, x, y, r, R) for x, y, r, R in ((-7, 1, 5, MOSS), (4, -1, 6, MOSS), (9, 4, 4, AQUA), (-2, 5, 4.4, MOSS))]
@art('digHole', PG, depth=4)
def dighole(c):
    R = ramp('4a2a3a', '7a4a4a', 'a87060', 'cf9a80', 'ecc4a4', 'fbe6cc'); c.el(0, 2, 22, 9, R[3]); c.el(-1, 1, 21, 8, R[4]); c.el(0, 2, 16, 5.6, INK); c.fill(oval(0, 2, 16, 5.6) & (YY > 4), R[0]); [c.r(x, -12, 2, 17, WOOD[4]) for x in (-6, 2)]; [c.r(-6, y, 10, 2, WOOD[5]) for y in (-9, -4, 1)]; c.ball(17, -3, 8, 6, R); c.line(12, -20, 15, -4, WOOD[4], 2); c.poly([(12, -6), (19, -7), (17, 1), (14, 1)], METAL[4])
@art('exoticRock', PG, depth=8)
def exrock(c):
    R = ramp('2a2450', '46386e', '6a5590', '9478b0', 'bea2cc', 'e6d0e4'); c.ball(-8, 3, 12, 8, R); c.ball(9, 4, 11, 7, R); G = ramp('16405a', '1f7a74', '2fc49a', '6ff7c0', 'b8ffe0', 'ffffff')
    for x, h, w, a in ((-12, 15, 4, -4), (12, 17, 4, 4), (-4, 25, 5, -2), (5, 21, 5, 2), (0, 13, 4, 0)): p = [(x - w, 4), (x - w + a, 4 - h * .7), (x + a, 4 - h), (x + w + a, 4 - h * .65), (x + w, 4)]; c.poly(p, G[3]); c.poly([(x + 1, 4), (x + a + 1, 4 - h), (x + w + a, 4 - h * .65), (x + w, 4)], G[2]); c.line(x - w + a + 1, 4 - h * .66, x - w + 1, 3, G[5]); c.glow(polygon(p), G[3])
    c.light(0, -8, 2, '95,240,200')
@art('exoticRockDone', PG, depth=5)
def exrockdone(c): R = ramp('2a2450', '46386e', '6a5590', '9478b0', 'bea2cc', 'e6d0e4'); c.ball(-8, 3, 12, 8, R); c.ball(9, 4, 11, 7, R); G = ramp('16405a', '1f7a74', '2fc49a', '6ff7c0', 'b8ffe0', 'ffffff'); [c.poly([(x - 3, 3), (x - 2, -2), (x + 1, -4), (x + 3, 3)], G[2]) or c.line(x - 2, -1, x - 2, 2, G[4]) for x in (-8, 0, 8)]

# ---------------------------------------------------------------- gardens
def slab(sp):
    def f(c): [c.fill(oval(x + .5, y + 1.5, w, h), BONE[1]) or c.fill(oval(x + .5, y + .5, w, h), BONE[3]) or c.fill(oval(x, y, w - 1, h - 1), BONE[4]) or c.r(x - w // 2, y - h + 1, w - 1, 1, BONE[5]) for x, y, w, h in sp]
    return f
art('oslabA', PG, outline=False, shadow=None)(slab([(-3, -6, 6, 4), (3, 5, 6, 4)])); art('oslabB', PG, outline=False, shadow=None)(slab([(4, -6, 6, 4), (-3, 5, 6, 4)])); art('oslabH', PG, outline=False, shadow=None)(slab([(-6, -1, 5, 4), (6, 2, 5, 4)]))
def bloom(head):
    def f(c):
        for x, y in ((-6, -4), (6, -5), (0, 1)): c.r(x, y, 1, 7, MOSS[1]); c.m(x - 4, y + 4, ['a     a', 'ab   ba', ' ab ba '], {'a': MOSS[5], 'b': MOSS[3]}); head(c, x, y)
    return f
art('fl_oBell', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 2, y - 6, [' ab  ', 'aabb ', 'aabbc', 'abbbc', 'y b y'], {'a': LILAC[5], 'b': LILAC[4], 'c': LILAC[2], 'y': GOLD[4]})))
art('fl_oStar', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 3, y - 6, ['   a   ', ' a a a ', '  ayb  ', 'aayyybb', '  byb  ', ' b b b '], {'a': PINK[5], 'b': PINK[4], 'y': GOLD[4]})))
art('fl_oPuff', PG, shadow=None)(bloom(lambda c, x, y: c.ball(x + .5, y - 4, 3.2, 3.2, GOLD, False) or c.p(x - 1, y - 6, GOLD[5])))
art('fl_oCup', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 3, y - 6, ['a  a  b', 'aa a bb', 'aabbbbc', ' abbbc ', '  bcc  '], {'a': CORAL[5], 'b': CORAL[4], 'c': CORAL[2]})))

# ---------------------------------------------------------------- the rest
@art('auntie', PG, 6, shadow=None)
def auntie(c, f):
    """Somebody's aunt, having a lie down."""
    s = (0, 0, 1, 1, 0, 0)[f]; c.el(0, 3, 22, 8, AQUA[1]); c.el(0, 2, 21, 7.4, AQUA[3]); c.fill(oval(0, 2, 21, 7.4) & ~oval(1, 3.4, 21, 7.4), AQUA[5]); c.el(1, 2, 15 + s, 4.6, AQUA[4]); c.curve([(-8, 1), (-5, 4), (-2, 1)], INK) if f in (4,) else (c.el(-5, 1, 4, 3, WHITE[5]), c.el(-5, 1.4, 2, 2, MAG[3]), c.p(-5, 1, INK)); c.curve([(3, 3), (6, 5), (9, 3)], AQUA[1])
    c.el(-5, -4, 13, 3.6, STRAW[2]); c.el(-5, -5, 13, 3.4, STRAW[4]); c.dome(-5, -5, 7, 7, STRAW); c.r(-12, -7, 14, 2, CORAL[3]); bud(c, 2, -8, MAG)
@art('washing', PG, depth=4)
def washing(c):
    [c.r(x, -26, 2, 34, WOOD[3]) or c.r(x, -26, 1, 34, WOOD[5]) for x in (-34, 32)]; c.curve([(-33, -25), (0, -18), (33, -25)], BONE[5])
    for x, w, h, R in ((-27, 10, 13, CORAL), (-13, 8, 10, GOLD), (-2, 12, 16, LILAC), (14, 7, 9, AQUA), (23, 7, 12, PINK)): y = -24 + round((1 - (x / 33) ** 2) * 3); c.r(x, y, w, h, R[3]); c.r(x, y, w, 1, R[5]); c.r(x, y, 2, h, R[4]); c.r(x + w - 1, y, 1, h, R[2]); c.r(x + w // 2, y + h - 4, 1, 4, R[1])
    [c.ball(x, y, r, r * .7, WHITE, False) for x, y, r in ((4, -40, 7), (12, -38, 6), (-4, -38, 5))]; [c.r(x, y, 1, 3, AQUA[4]) for x, y in ((-3, -32), (3, -30), (9, -32), (14, -30))]
@art('elbowO', PG, depth=4)
def elbow(c): c.box(-8, 1, 16, 7, BONE, 3); c.curve([(-5, -3), (6, -8), (-3, -20)], WHITE[2], 6); c.curve([(-6, -4), (4, -9), (-4, -20)], WHITE[4], 4); c.curve([(-7, -5), (2, -10), (-5, -20)], WHITE[5], 1)
@art('flyTable', PG, 6, depth=4)
def flytable(c, f):
    s = (0, -1, -2, -2, -1, 0)[f]; c.line(0, 6, -8, -14 + s, STRAW[4]); c.ball(2, 6, 6, 4.4, STONE); c.box(-21, -19 + s, 42, 4, WOOD, 4); [c.r(x, -15 + s, 3, 9, WOOD[3]) or c.r(x, -15 + s, 1, 9, WOOD[4]) for x in (-19, -8, 7, 16)]
    [c.ball(x, -26 + s - (i % 2) * 2, 5, 4, MOSS) for i, x in enumerate((-14, -5, 5, 14))]; c.line(-20, -23 + s, 20, -23 + s, STRAW[5]); c.ball(18, -25 + s, 3, 3, INDIGO, False)
@art('partsO', PG, depth=8)
def parts(c): c.ball(-12, 1, 9, 8, GOLD); c.el(-12, 1, 4, 3.6, GOLD[1]); c.box(-2, -7, 14, 14, TEAL, 4); c.pipe(4, -14, 18, 7, METAL); c.el(4, -10, 2, 3.4, IRON[1]); c.ball(17, 3, 6, 5, CORAL); c.poly([(-8, -6), (2, -18), (5, -16), (-3, -4)], METAL[3]); c.line(-7, -7, 2, -17, METAL[5])
@art('dusker', PG, depth=8)
def dusker(c): R = ramp('221d4c', '3a3470', '5a559a', '8480c0', 'b0b0e0', 'e4e4ff'); c.poly([(-10, 8), (-12, -14), (-4, -26), (6, -24), (11, -8), (12, 8)], R[3]); c.poly([(4, 8), (3, -24), (6, -24), (11, -8), (12, 8)], R[2]); c.line(-11, -13, -4, -25, R[5]); c.curve([(-12, -6), (-6, -2), (-11, 6)], R[1], 2); c.el(0, -10, 5, 5, CORAL[2]); c.r(-6, -10, 12, 6, R[3]); c.r(-6, -10, 12, 1, GOLD[4]); c.glow(oval(0, -10, 5, 5) & (YY < -9), (255, 150, 110)); moss(c, -10, 8, 4, LILAC)
@art('lunchO', PG, depth=3)
def lunch(c): c.box(-8, -3, 16, 9, PINK, 3); c.r(-1, -6, 3, 12, GOLD[4]); c.r(-8, 0, 16, 2, GOLD[4]); c.m(-3, -9, ['aa aa', 'a a a', ' aaa '], {'a': GOLD[5]})
@art('pillarO', PG, depth=6)
def pillar(c): R = ramp('4a2456', '74406f', 'a0688e', 'c890a4', 'e6b8b8', 'fae0d4'); c.tube(-5, -28, 11, 34, R); [c.r(-5, y, 11, 1, R[1]) for y in (-18, -7)]; [c.r(-5 + i, -30 - (i * 5 % 4), 1, 4, R[4 if i < 6 else 2]) for i in range(11)]; c.r(-7, 5, 15, 3, R[3]); c.r(-7, 5, 15, 1, R[5]); moss(c, -7, 7, 4); moss(c, 5, -29, 3, MAG)
@art('echoO', PG, depth=5)
def echo(c): c.r(-1, -10, 3, 18, WOOD[3]); c.poly([(-4, -12), (3, -16), (14, -25), (14, -4), (3, -9)], CORAL[3]); c.poly([(-4, -12), (3, -16), (14, -25), (14, -20), (3, -13)], CORAL[5]); c.el(14, -14.5, 3.6, 10.6, CORAL[1]); c.el(14.4, -14.5, 2.2, 8.4, INK); [c.curve([(20 + i * 4, -19 - i * 2), (22 + i * 4, -14), (20 + i * 4, -9 + i * 2)], BONE[5]) for i in range(2)]; moss(c, -3, 8, 3)
@art('bigShell', PG, depth=16)
def bigshell(c):
    t = C(); t.ball(0, -14, 40, 30, BONE); t.a[YY >= 9] = 0; c.put(t); cx, cy = 8, -14; dx, dy = XX + .5 - cx, (YY + .5 - cy) * 1.2; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); b = oval(0, -14, 40, 30) & (YY < 9); ph = np.mod(np.log(np.maximum(d, .5) / 3) / .3 - a, 2 * np.pi); c.fill(b & (ph < .5) & (d > 3), BONE[1]); c.fill(b & (ph >= .5) & (ph < 1.1) & (d > 4), BONE[5]); c.fill(b & (np.mod(a * 11 / np.pi, 1) < .14) & (ph > 1.5) & (ph < 5) & (d > 10), PINK[3])
    m = oval(-26, 3, 11, 14) & (YY < 9); c.fill(oval(-26, 3, 13, 16) & (YY < 9), BONE[5]); c.fill(m, INDIGO[0]); c.fill(m & (YY > 3), LILAC[0]); [moss(c, x, y, r, R) for x, y, r, R in ((-40, 8, 5, MOSS), (-10, 9, 5, MAG), (20, 9, 6, MOSS), (38, 8, 5, MOSS), (10, -42, 5, MOSS), (22, -36, 4, MAG))]
@art('archO', PG, depth=10)
def arch(c):
    R = ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'); o = oval(0, 8, 36, 44) & (YY < 9); i = oval(1, 9, 23, 31) & (YY < 9); m = o & ~i; c.fill(m, R[3]); c.fill(m & ~np.roll(np.roll(m, 3, 0), 3, 1), R[4]); c.fill(m & ~np.roll(np.roll(m, 1, 0), 1, 1), R[5]); c.fill(m & ~np.roll(np.roll(m, -3, 0), -3, 1), R[2]); [c.line(x, y, x + a, y + b, R[1]) for x, y, a, b in ((-30, -8, 6, 2), (-16, -30, 4, 5), (12, -32, -2, 6), (28, -12, -5, 1), (-29, 3, 5, 1))]; [moss(c, x, y, r, Q) for x, y, r, Q in ((-32, 8, 5, MOSS), (30, 8, 5, MAG), (-4, -36, 5, MOSS), (8, -36, 3, MAG))]; [c.curve([(x, -26), (x + 2, -20), (x, -15)], MOSS[4]) or bud(c, x, -14, PINK) for x in (-10, 0, 9)]
@art('campO', PG, depth=4)
def camp(c): c.poly([(-22, 8), (-16, -3), (20, -3), (22, 8)], CORAL[4]); [c.poly([(-22 + i * 10, 8), (-16 + i * 9, -3), (-12 + i * 9, -3), (-17 + i * 10, 8)], BONE[5]) for i in range(5)]; c.box(4, -5, 11, 7, WOOD, 3); c.ball(-8, 1, 5, 2.4, MAG, False); c.r(-11, -6, 7, 6, INDIGO[3]); c.r(-11, -6, 7, 1, INDIGO[5]); c.line(-8, -7, -8, -13, MOSS[3]); c.m(-12, -16, ['ab ba', ' aba ', '  a  '], {'a': MOSS[4], 'b': MOSS[5]})
@art('kiteO', PG, depth=3)
def kite(c): c.poly([(0, -22), (9, -12), (2, 4), (-8, -10)], GOLD[3]); c.poly([(0, -22), (2, 4), (-8, -10)], CORAL[3]); c.line(0, -22, 2, 4, WOOD[2]); c.line(-8, -10, 9, -12, WOOD[2]); eye(c, 0, -12, 2.6, AQUA); c.curve([(2, 4), (10, 4), (12, 9)], BONE[5]); [c.r(x, y, 3, 2, MAG[4]) for x, y in ((6, 4), (10, 7))]
@art('oFlit', PG, 8, shadow=None)
def flit(c, f):
    """What they have instead of birds: a small flying cushion."""
    u = (-5, -4, -1, 2, 4, 3, 0, -3)[f]; c.poly([(-2, -1), (-11, u), (-7, 2), (0, 2)], LILAC[4]); c.poly([(1, -1), (10, u), (7, 2), (0, 2)], LILAC[3]); c.ball(0, 0, 4.4, 3.4, MAG, False); c.el(3, -.6, 1.6, 1.6, WHITE[5]); c.p(3, -1, INK); c.curve([(-4, 1), (-8, 2), (-11, 5)], MAG[4])

# ---------------------------------------------------------------- inside the Slow Baths
def pool(w, h):
    def f(c, fr):
        c.fill(oval(0, 0, w + 5, h + 5), BONE[2]); c.fill(oval(0, -1, w + 5, h + 5), BONE[4]); c.fill(oval(0, -1, w + 5, h + 5) & ~oval(1, 1, w + 5, h + 5), BONE[5]); c.el(0, 0, w, h, AQUA[1]); c.el(0, 2, w - .5, h - 1, AQUA[3]); m = oval(0, 2, w - .5, h - 1)
        for i in range(4): r = ((i * 1.5 + fr) % 6 + 1) / 7; e = oval(0, 2, w * r, h * r) & ~oval(0, 2, w * r - 2, h * r - 1.2) & m; c.fill(e & ((XX + YY) % 9 > 2), AQUA[4 if i % 2 else 5])
        c.glow(m, AQ)
    return f
art('bathPool', PG, 6, outline=False, shadow=None)(pool(66, 26)); art('bathPoolS', PG, 6, outline=False, shadow=None)(pool(30, 15))
@art('towelsO', PG, depth=4)
def towels(c): c.box(-22, -24, 44, 32, LILAC, 3, 2); [c.r(-20, y, 40, 9, LILAC[0]) for y in (-21, -10)]; [c.r(x, y + 2 + k * 2, 10, 2, R[4 - k % 2]) for y in (-20, -9) for x, R in ((-19, CORAL), (-7, GOLD), (5, AQUA)) for k in range(3)]; c.ball(16, -14, 2.4, 2.4, PINK, False); c.ball(16, -3, 2.4, 2.4, MOSS, False)
@art('kettleO', PG, 6, depth=6)
def kettle(c, f): c.box(-9, 2, 19, 6, BONE, 2); c.ball(0, -7, 11, 10, CORAL); c.r(-3, -20, 7, 4, CORAL[4]); c.ball(.5, -21, 2.4, 2, GOLD, False); c.curve([(9, -6), (17, -8), (17, -15)], CORAL[2], 3); eye(c, -2, -7, 4, GOLD); c.r(16, -19 - f % 3, 2, 2, WHITE[5]); c.smoke(17, -18, -1)
@art('barO', PG, depth=6)
def bar(c): c.box(-34, -9, 68, 17, MAG, 5); [c.r(x, -6, 1, 13, MAG[1]) for x in range(-24, 34, 12)]; [c.ball(x, -15, 3, 4, R, False) or c.glow(oval(x, -15, 3, 4), R[4]) for x, R in ((-26, AQUA), (-18, GOLD), (-10, MOSS))]; c.box(12, -17, 14, 4, WOOD, 1); [c.ball(15 + i * 4, -19, 2, 2, PINK, False) for i in range(3)]
@art('rulesO', PG, shadow=None)
def rules(c): c.box(-11, -14, 22, 20, CREAM, 1); [c.r(-8, y, w, 1, INDIGO[2]) for y, w in ((-10, 15), (-7, 12), (-4, 14), (-1, 9), (2, 13))]; eye(c, 0, -17, 2.6, CORAL)

# ---------------------------------------------------------------- Sunside, and the listening post
@art('earO', PG, depth=16)
def ear(c):
    """A listening shell, as big as a house, pointed at the yellow star."""
    c.box(-24, -2, 48, 11, BONE, 4); [c.line(x, -2, x * .3, -26, LILAC[2 if x > 0 else 3], 3) for x in (-16, 16)]
    c.poly([(-26, -20), (-30, -28), (10, -70), (34, -46), (-8, -16)], CORAL[3]); c.poly([(-26, -20), (-30, -28), (10, -70), (18, -62), (-16, -20)], CORAL[4]); [c.curve([(-22 + i * 9, -34 - i * 8), (-12 + i * 9, -26 - i * 6), (-6 + i * 8, -20 - i * 5)], CORAL[2]) for i in range(4)]
    m = np.zeros_like(XX, bool); a = .78; u = (XX - 22) * math.cos(a) + (YY + 58) * math.sin(a); v = -(XX - 22) * math.sin(a) + (YY + 58) * math.cos(a); o = (u / 23) ** 2 + (v / 9) ** 2; c.fill(o <= 1, BONE[5]); c.fill(((u / 20) ** 2 + (v / 6.6) ** 2) <= 1, CORAL[1]); c.fill(((u / 15) ** 2 + ((v + 1) / 4) ** 2) <= 1, INK)
    c.ball(-28, -23, 5, 5, GOLD); c.curve([(-30, -20), (-36, -10), (-33, -1)], WOOD[2], 2); c.dome(-33, 4, 5, 5, IRON); moss(c, -24, 9, 4); moss(c, 24, 9, 5, MAG); c.ball(4, -22, 3, 3, GOLD, False)

