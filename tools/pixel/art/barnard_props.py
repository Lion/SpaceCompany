"""Everything small in the Silent City, and everything odd in the ice round it."""
from px import *
from barnard import STONEB, SLATEB, SNOW, ICE, CY, snowline, icicle, drift, shard
from barnard_town import WINE, HONEY, MOSS, RUST, ROSE_, SEA, PLUM, LINEN, NIGHT, WARM, DK, pillar
from gardens import joined

def prop(n, **k): k.setdefault('depth', 5); return art('bp_' + n, 'barnard', **k)

# ---------------------------------------------------------------- a thousand years of snowmen
def snowman(kind):
    def f(c):
        q = {'tall': 1, 'small': 0, 'lean': 1, 'hat': 1, 'pair': 0}[kind]; dx = 3 if kind == 'lean' else 0
        def one(x, big, hat, scarf, dx=0):
            r = 8 if big else 5.6; c.ball(x, 5, r + 1.5, r, SNOW, False); c.ball(x + dx, 5 - r * 1.5, r, r * .86, SNOW, False); y = 5 - r * 2.7; c.ball(x + dx * 2, y, r * .74, r * .74, SNOW, False)
            e = round(x + dx * 2); y = round(y); [c.r(e + s, y - 2, 2 if big else 1, 2, DK) for s in ((-4, 1) if big else (-3, 1))]; c.poly([(e - 1, y), (e + 7, y + 1), (e - 1, y + 3)], RUST[3]); [c.p(e + s, y + 4 - (abs(s) > 1), DK) for s in (-2, -1, 0, 1)] if big else None
            if scarf: c.r(e - round(r * .7), y + round(r * .68), round(r * 1.4), 3, scarf[3]); c.r(e - round(r * .7), y + round(r * .68), 4, 1, scarf[4]); c.r(e + 2, y + round(r * .68) + 2, 3, 6, scarf[2])
            [c.r(round(x + dx), round(5 - r * 1.5) + k, 2, 2, DK) for k in (-1, 3)] if big else None
            if hat: c.r(e - 5, y - round(r * .74) - 6, 10, 8, hat[2]); c.r(e - 5, y - round(r * .74) - 6, 3, 8, hat[3]); c.r(e - 8, y - round(r * .74) + 1, 16, 2, hat[1]); snowline(c, e - 5, e + 5, y - round(r * .74) - 6, 3, 2, False)
            if big: c.line(x + dx - 7, 5 - r * 1.8, x + dx - 14, 5 - r * 2.4, WOOD[2], 2); c.line(x + dx + 7, 5 - r * 1.8, x + dx + 13, 5 - r * 2.7, WOOD[2], 2)
        if kind == 'pair': one(-7, 0, None, ROSE_); one(7, 0, None, SEA)
        else: one(0, q, SLATEB if kind == 'hat' else None, {'tall': WINE, 'small': HONEY, 'lean': MOSS, 'hat': PLUM}[kind], dx)
        drift(c, -9, 10, 5, 3); drift(c, 9, 10, 5, 3)
    return f
for k in ('tall', 'small', 'lean', 'hat', 'pair'): prop('snowman_' + k)(snowman(k))

# ---------------------------------------------------------------- the wedding
@prop('feast', depth=6)
def feast(c):
    """The top table. The soup has been out for some time."""
    c.r(-46, -9, 92, 8, LINEN[5]); c.r(-46, -9, 92, 1, WHITE[5]); c.r(-46, -1, 92, 10, LINEN[3]); [c.poly([(x, -1), (x + 5, -1), (x + 2, 8)], LINEN[2]) for x in range(-44, 44, 10)]; [c.curve([(x, 0), (x + 11, 6), (x + 22, 0)], ROSE_[3], 2) or c.el(x, 1, 2.4, 2.4, WINE[3]) for x in (-44, -22, 0, 22)]
    for i, x in enumerate((-38, -23, 16, 31)): c.el(x, -5, 5, 2.4, STONEB[4]); c.el(x, -5.6, 4, 1.7, (HONEY, SEA, RUST, MOSS)[i][4]); c.r(x + 8, -11, 3, 5, ICE[4]); c.r(x + 9, -6, 1, 2, ICE[5])
    for x in (-11, 10): c.r(x, -17, 2, 9, WHITE[4]); c.r(x, -21, 2, 4, HONEY[5]); c.glowr(x - 1, -21, 4, 4, WARM); c.r(x - 2, -9, 6, 2, HONEY[3])
    snowline(c, -47, -30, -9, 2, 2, False); snowline(c, 30, 47, -9, 5, 2, False)
@prop('cake', depth=4)
def cake(c):
    for w, y, h in ((13, 0, 9), (9, -9, 9), (6, -17, 8)): c.r(-w, y, 2 * w, h, LINEN[4]); c.r(-w, y, w // 2, h, WHITE[5]); c.r(w - w // 3, y, w // 3, h, LINEN[2]); c.r(-w, y, 2 * w, 2, SNOW[5]); [c.el(x, y + 3 + (x + w) // 4 % 2, 2, 2, ROSE_[4]) for x in range(-w + 2, w, 4)]
    c.r(-3, -24, 3, 7, SLATEB[2]); c.r(0, -23, 4, 6, WHITE[5]); c.r(-3, -26, 3, 2, HONEY[4]); c.r(1, -25, 3, 2, HONEY[4]); c.r(-15, 8, 30, 3, HONEY[3]); c.r(-15, 8, 30, 1, HONEY[5])
@prop('arch', depth=5)
def warch(c):
    for r, k in ((19, 2), (18, 3), (17, 4)): m = (oval(0, -18, r, 17 + (r - 17)) & ~oval(0, -18, r - 1.6, 15 + r - 17) & (YY < -17)); c.fill(m, MOSS[k])
    for s in (-1, 1): c.r(s * 18 - 1, -18, 3, 28, MOSS[3]); c.r(s * 18 - 1, -18, 1, 28, MOSS[4])
    for i in range(15):
        a = math.pi * i / 14; x, y = -18 * math.cos(a), -18 - 16 * math.sin(a); c.el(x, y, 3, 3, (ROSE_, LINEN, WINE)[i % 3][3]); c.el(x - .6, y - .6, 1.8, 1.8, (ROSE_, LINEN, WINE)[i % 3][5])
    [c.el(s * 18, y, 2.6, 2.6, (ROSE_, LINEN)[k % 2][4]) for s in (-1, 1) for k, y in enumerate((-10, -2, 6))]; c.m(-4, -44, ['.aa.aa.', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], dict(a=WINE[4])); drift(c, -18, 11, 6, 3); drift(c, 18, 11, 6, 3)
@prop('goat', depth=4)
def goat(c):
    """The goat from page six."""
    G = LINEN; [c.r(x, 2, 3, 8, G[2 if x in (-4, 7) else 3]) for x in (-8, -4, 4, 7)]; c.ball(0, -1, 11, 6.4, G, False); c.ball(11, -9, 5, 5, G, False); c.poly([(13, -9), (19, -6), (18, -3), (12, -5)], G[4]); c.r(15, -4, 2, 5, G[5]); c.curve([(9, -13), (6, -21), (0, -19)], HONEY[2], 3); c.curve([(9, -14), (6, -21), (1, -20)], HONEY[4]); c.poly([(7, -10), (2, -8), (7, -7)], G[2]); c.r(13, -10, 2, 2, HONEY[5]); c.p(14, -10, DK); c.poly([(-11, -4), (-15, -9), (-9, -6)], G[4]); c.r(7, -5, 3, 6, ROSE_[3]); c.r(5, 0, 5, 2, ROSE_[4]); c.a[OY + 8:, ::3] = 0

# ---------------------------------------------------------------- the frozen sea
@prop('ship', depth=10)
def ship(c):
    """The Persevere: due in on the evening tide."""
    H_ = RUST; c.poly([(-66, -18), (-54, -20), (50, -20), (70, -30), (60, -4), (46, 8), (-50, 8), (-62, -4)], H_[2]); c.poly([(-66, -18), (-54, -20), (50, -20), (70, -30), (66, -18), (-64, -10)], H_[3]); c.line(-65, -17, 50, -19, HONEY[4], 2); c.line(50, -19, 69, -29, HONEY[4], 2); [c.el(x, -10, 3, 3, DK) or c.el(x, -10, 2, 2, ICE[3]) for x in (-44, -26, -8, 10, 28)]
    c.box(-60, -34, 24, 15, SEA, 3); [c.r(x, -30, 6, 6, HONEY[5]) or c.glowr(x, -30, 6, 6, WARM) for x in (-55, -45)]; snowline(c, -62, -35, -34, 4, 4)
    for x, h in ((-18, 78), (26, 66)):
        c.r(x - 1, -20 - h, 4, h, WOOD[3]); c.r(x - 1, -20 - h, 1, h, WOOD[5])
        for y, w in ((-h + 2, 20), (-h + 32, 26)):
            m = polygon([(x - w, y), (x + w, y), (x + w + 3, y + 22), (x + 4, y + 18), (x - w - 3, y + 23)]); c.fill(m, LINEN[3]); c.fill(m & (XX < x - w * .3), LINEN[4]); c.fill(m & (XX > x + w * .5), LINEN[2]); c.r(x - w - 2, y - 2, 2 * w + 4, 3, WOOD[2]); snowline(c, x - w, x + w, y - 1, y + 90, 2, False); [icicle(c, q, y + 20, 5) for q in (x - w, x - w // 2, x + w // 2 + 2, x + w)]
    c.line(52, -20, 28, -84, SLATEB[2]); c.line(-58, -32, -18, -96, SLATEB[2]); m = polygon([(-70, 6), (-58, 2), (-40, 7), (-20, 3), (4, 8), (24, 3), (42, 7), (60, 1), (72, 7), (62, 13), (-60, 13)]); c.fill(m, ICE[5]); c.fill(m & (YY > 8), ICE[4]); c.fill(m & (YY > 11), ICE[2])
@prop('boat', depth=3)
def boat(c):
    c.poly([(-22, -3), (22, -5), (15, 6), (-15, 6)], WINE[3]); c.poly([(-22, -3), (22, -5), (21, -2), (-21, 0)], HONEY[4]); c.poly([(-18, -3), (18, -4), (14, -1), (-14, 0)], DK); c.r(-6, -4, 5, 4, WOOD[4]); c.r(8, -4, 4, 4, WOOD[4]); c.line(-2, -3, 18, -13, WOOD[4], 2); c.poly([(16, -12), (22, -17), (24, -14), (18, -10)], WOOD[4]); drift(c, -13, -1, 6, 3); m = oval(0, 7, 23, 3); c.fill(m, ICE[5]); c.fill(m & (YY > 8), ICE[3])
@prop('whale', shadow=None, outline=False)
def whale(c):
    """A long way down, and very large."""
    A, B, D = (92, 116, 196), (112, 138, 212), (76, 96, 176); m = oval(8, -14, 58, 21) | polygon([(-40, -18), (-72, -34), (-86, -48), (-70, -44), (-66, -56), (-54, -34), (-30, -24)]); c.fill(m, A); c.fill(m & ~oval(12, -10, 60, 21) & (XX > -44), B); c.fill(oval(18, -4, 40, 9) & m, B); [c.line(x, -7, x + 6, 3, A) for x in range(26, 56, 6)]; c.poly([(8, 0), (-8, 18), (24, 4)], D); c.el(48, -15, 2.4, 2.4, (222, 236, 255)); c.el(48, -15, 1.4, 1.4, DK); c.curve([(38, -6), (52, -4), (63, -14)], D)
    for a, b, d, e in ((-60, -8, -46, -4), (70, -30, 58, -22), (20, 16, 34, 20)): c.line(a, b, d, e, ICE[5])
@prop('hole', shadow=None)
def icehole(c): c.el(-2, 4, 15, 7, ICE[5]); c.el(-2, 4, 13, 5.6, SEA[1]); c.fill(oval(-2, 6, 12, 4), SEA[2]); c.line(-3, 5, 9, -16, WOOD[4], 2); c.line(9, -16, 17, 6, LINEN[3]) if False else c.line(9, -16, -4, 4, LINEN[4]); c.box(10, 2, 10, 7, WOOD, 3); c.r(9, 0, 12, 2, WOOD[5])
@prop('bucket', depth=3)
def bucket(c): c.curve([(-6, -5), (0, -14), (6, -5)], METAL[2]); c.poly([(-7, -5), (7, -5), (5, 6), (-5, 6)], METAL[3]); c.poly([(-7, -5), (-3, -5), (-2, 6), (-5, 6)], METAL[4]); c.poly([(4, -5), (7, -5), (5, 6), (3, 6)], METAL[2]); [shard(c, x, -4, 4, h) for x, h in ((-4, 5), (0, 8), (4, 5))]; c.r(-6, 0, 12, 1, METAL[1]); c.m(-12, 7, ['.aa....aa.', 'aaa...aaa.'], dict(a=SNOW[2]))

# ---------------------------------------------------------------- walls and ways in
@prop('gate', depth=10)
def gate(c):
    """The way into the city: walk right through."""
    for s in (-1, 1):
        x = -56 if s < 0 else 32; c.stones(x, -60, 24, 70, STONEB, 9, 5, 301 + s); c.dim(rect(x + 15, -60, 9, 70), .82, NIGHT); c.r(x - 2, -60, 28, 4, STONEB[5]); c.r(x - 2, -56, 28, 1, STONEB[1]); snowline(c, x - 3, x + 27, -60, 5 + s, 5); c.r(x + 9, -34, 6, 14, WINE[3]); c.r(x + 9, -34, 2, 14, WINE[4]); c.poly([(x + 9, -20), (x + 15, -20), (x + 12, -16)], WINE[3]); drift(c, x + 4, 11, 8, 5); drift(c, x + 20, 11, 7, 4)
    m = rect(-32, -60, 64, 26) & ~oval(0, -30, 30, 22); t = C(); t.stones(-32, -60, 64, 30, STONEB, 9, 5, 303); t.a[~m] = 0; c.put(t); r = oval(0, -30, 32, 24) & ~oval(0, -30, 30, 22) & (YY < -33); c.fill(r, STONEB[5]); snowline(c, -32, 32, -60, 9, 4, False); [icicle(c, x, y, n) for x, y, n in ((-20, -46, 5), (-7, -51, 7), (4, -52, 4), (15, -49, 8))]
@prop('wall', depth=6)
def wall(c): c.stones(-24, -16, 48, 25, STONEB, 9, 5, 311); c.r(-24, -18, 48, 3, STONEB[5]); c.r(-24, -15, 48, 1, STONEB[1]); snowline(c, -25, 25, -18, 3, 4, False); c.r(-24, 7, 48, 2, STONEB[1])
@prop('wallend', depth=6)
def wallend(c):
    m = polygon([(-24, 9), (-24, -13), (-12, -17), (-4, -10), (6, -8), (12, 0), (22, 3), (24, 9)]); t = C(); t.stones(-24, -18, 48, 27, STONEB, 9, 5, 313); t.a[~m] = 0; c.put(t); c.fill(m & ~np.roll(m, 3, 0), SNOW[4]); c.fill(m & ~np.roll(m, 1, 0), SNOW[5]); c.box(14, 4, 8, 6, STONEB, 4)
@prop('fallen', depth=5)
def column(c): c.pipe(-26, -5, 40, 13, STONEB); [c.r(x, -5, 1, 13, STONEB[1]) for x in (-14, -1)]; c.r(12, -8, 6, 18, STONEB[4]); c.r(12, -8, 1, 18, STONEB[5]); c.r(17, -8, 1, 18, STONEB[1]); c.el(-26, 1.5, 3, 6.5, STONEB[2]); snowline(c, -24, 12, -5, 6, 3, False)
@prop('column', depth=4)
def upright(c): pillar(c, -5, -34, 40, 10); c.r(-9, 6, 18, 4, STONEB[3]); c.r(-9, 6, 18, 1, STONEB[5]); m = polygon([(-7, -34), (-3, -40), (2, -36), (7, -39), (7, -33)]); c.fill(m, STONEB[3]); snowline(c, -7, 7, -36, 4, 3)

# ---------------------------------------------------------------- the ground's own things
@prop('organ', depth=12)
def organ(c):
    """A waterfall, stopped. The wind plays it."""
    P = (30, 46, 60, 70, 82, 96, 88, 74, 60, 68, 54, 40, 28); m = oval(0, 4, 60, 9); c.fill(m, SNOW[3]); c.fill(m & (YY < 3), SNOW[4])
    for i, h in enumerate(P):
        x = -52 + i * 8; c.tube(x, 4 - h, 8, h, ICE); c.poly([(x, 4 - h), (x + 4, -2 - h), (x + 8, 4 - h)], ICE[5]); c.r(x + 2, 4 - h + 6, 4, 5, SEA[1]); c.r(x + 2, 4 - h + 11, 4, 1, ICE[5]); drift(c, x + 4, 7 - i % 2 * 2, 6, 4)
    c.glow((c.a[..., 1] > 225) & (YY < -4), CY)
@prop('floe', depth=6)
def spikes(c): shard(c, -9, 8, 10, 22, -4); shard(c, 9, 8, 11, 26, 5); shard(c, 0, 9, 13, 38, 1); drift(c, -10, 10, 7, 4); drift(c, 9, 10, 7, 4)
@prop('stones', depth=3)
def rubble(c): c.ball(-6, 3, 7, 5, STONEB, False); c.ball(6, 5, 5, 4, STONEB, False); drift(c, -7, 0, 5, 2.4); drift(c, 6, 3, 4, 2)
def frond(seed, R):
    def f(c):
        for x, h, l in ((-5, 9, -5), (0, 13, 0), (5, 10, 5), (-2, 7, -3), (3, 7, 4)):
            c.line(x * .4, 7, x * .4 + l, 7 - h, R[3]); [c.p(round(x * .4 + l * k + s), round(7 - h * k), R[4]) for k in (.45, .7, .95) for s in (-1, 1)]; c.p(round(x * .4 + l), 6 - h, R[5])
    return f
for i, R in enumerate((ICE, SNOW, LINEN)): prop('frond%d' % i, depth=2)(frond(i, R))
def frostflower(R):
    def f(c):
        for x, y in ((-6, -4), (6, -5), (0, 0)): c.r(x, y, 1, 8, SEA[3]); c.m(x - 3, y - 4, ['  a a  ', ' abab  ', 'aabybaa', ' abyba ', 'aabbbaa', '  a a  '], {'a': R[5], 'b': R[4], 'y': HONEY[4]})
        c.m(-4, 6, ['ab.ab.ab', '.b..b..b'], {'a': SEA[4], 'b': SEA[3]})
    return f
for n, R in (('Rose', ROSE_), ('Blue', ICE), ('Lilac', PLUM)): art('fl_b' + n, 'barnard', depth=2)(frostflower(R))
@prop('bush', depth=5)
def bush(c): [shard(c, x, 8, 6, h, l) for x, h, l in ((-8, 11, -4), (8, 11, 4), (-4, 16, -3), (4, 15, 3), (0, 19, 0))]; drift(c, -5, 10, 6, 3); drift(c, 5, 10, 6, 3)

# Railings, in sixteen shapes, so that they join up (north 1, east 2, south 4, west 8)
def rail(n):
    def f(c):
        o = C()
        if n & 1: [o.r(-1, y, 2, 3, STONEB[2]) for y in range(-14, 0, 2)]; o.r(-1, -16, 2, 3, STONEB[5])
        if n & 4: o.r(-1, -6, 2, 24, STONEB[2]); o.r(-1, -6, 1, 24, STONEB[4]); o.r(-1, 5, 2, 2, STONEB[5])
        for s, k in ((1, 2), (-1, 8)):
            if n & k:
                x = 0 if s > 0 else -12; o.r(x, -7, 12, 2, STONEB[3]); o.r(x, -7, 12, 1, SNOW[4]); o.r(x, 4, 12, 1, STONEB[2]); [(o.r(q, -10, 1, 15, STONEB[2]), o.p(q, -11, STONEB[5])) for q in ((4, 8) if s > 0 else (-8, -4))]
        o.r(-2, -9, 4, 16, STONEB[3]); o.r(-2, -9, 1, 16, STONEB[5]); o.r(1, -9, 1, 16, STONEB[1]); o.r(-3, -11, 6, 2, SNOW[5]); o.a[YY > 11] = 0; o.a[(XX < -12) | (XX > 11)] = 0; c.put(o)
    return f
for n in range(16): art('bp_rail%d' % n, 'barnard', depth=2)(rail(n))
def slab(s):
    def f(c):
        for x, y, w, h in s: c.r(x, y, w, h, STONEB[4]); c.r(x, y, w, 1, STONEB[5]); c.r(x, y + h - 1, w, 1, STONEB[2]); c.r(x + w - 1, y, 1, h, STONEB[2]); c.r(x + 2, y + 1, 3, 1, SNOW[5])
    return f
for n, s in (('A', [(-8, -9, 15, 9), (-6, 2, 13, 8)]), ('B', [(-6, -10, 13, 8), (-9, 0, 16, 10)]), ('H', [(-11, -4, 10, 10), (1, -6, 10, 11)])): art('bp_slab' + n, 'barnard', shadow=None, outline=False)(slab(s))

# ---------------------------------------------------------------- street things
@prop('bench', depth=4)
def bench(c): c.r(-19, -9, 38, 4, STONEB[4]); c.r(-19, -9, 38, 1, SNOW[5]); c.r(-17, -5, 34, 3, STONEB[2]); c.r(-21, -1, 42, 5, STONEB[4]); c.r(-21, -1, 42, 1, STONEB[5]); c.r(-21, 3, 42, 1, STONEB[1]); [c.r(x, 4, 6, 6, STONEB[3]) for x in (-18, 12)]; drift(c, -13, 0, 6, 3)
@prop('sign', depth=3)
def fingerpost(c): c.r(-2, -28, 4, 38, STONEB[3]); c.r(-2, -28, 1, 38, STONEB[5]); c.poly([(-2, -25), (15, -25), (19, -21), (15, -17), (-2, -17)], HONEY[4]); c.r(1, -22, 11, 1, DK); c.r(1, -20, 8, 1, DK); c.poly([(2, -14), (-14, -14), (-18, -10), (-14, -7), (2, -7)], HONEY[3]); c.r(-12, -11, 11, 1, DK); snowline(c, -3, 16, -25, 2, 2, False); snowline(c, -14, 2, -14, 3, 2, False); drift(c, 1, 11, 6, 3)
@prop('notice', depth=3)
def notice(c): [c.r(x, -20, 3, 30, WOOD[2]) for x in (-15, 12)]; c.box(-17, -22, 34, 22, WOOD, 3); [(c.r(x, y, w, h, LINEN[5]), c.r(x + 1, y + 2, w - 3, 1, SLATEB[2]), c.r(x + 1, y + 4, w - 4, 1, SLATEB[2])) for x, y, w, h in ((-14, -19, 10, 8), (-2, -18, 8, 11), (8, -19, 7, 7), (-13, -9, 9, 6))]; c.p(-10, -19, WINE[3]); c.p(1, -18, WINE[3]); snowline(c, -18, 18, -22, 3, 4); drift(c, -13, 10, 5, 3)
@prop('coats', depth=3)
def coatstand(c): c.r(-1, -34, 3, 43, WOOD[3]); c.r(-1, -34, 1, 43, WOOD[5]); c.r(-8, 8, 17, 2, WOOD[2]); [c.line(0, -30, s * 9, -33, WOOD[4], 2) for s in (-1, 1)]; [c.poly([(x - 3, -28), (x + 3, -28), (x + 6, -4), (x - 6, -4)], R[3]) or c.poly([(x - 3, -28), (x - 1, -28), (x - 2, -4), (x - 6, -4)], R[4]) for x, R in ((-7, WINE), (8, SEA), (0, HONEY))]; c.r(-4, -39, 8, 5, SLATEB[2]); c.r(-7, -35, 14, 2, SLATEB[1])
@prop('piano', depth=6)
def piano(c): c.box(-20, -22, 40, 26, PLUM, 2, 4); c.r(-20, -5, 40, 5, PLUM[3]); c.r(-18, -8, 36, 4, WHITE[5]); [c.r(x, -8, 1, 3, DK) for x in range(-15, 18, 3)]; [c.r(x, 4, 4, 6, PLUM[1]) for x in (-19, 15)]; c.r(-7, -20, 14, 9, LINEN[5]); [c.r(-5, y, 10, 1, SLATEB[2]) for y in (-18, -15, -13)]; snowline(c, -21, 21, -26, 7, 4); [icicle(c, x, -4, 3) for x in (-14, -3, 9)]
@prop('scones', depth=4)
def scones(c): c.r(-1, -4, 3, 12, STONEB[2]); c.r(-6, 7, 13, 2, STONEB[3]); c.el(.5, -5, 17, 6, LINEN[2]); c.el(.5, -7, 17, 6, LINEN[5]); [(c.el(x, y, 3, 2, HONEY[3]), c.el(x, y - 1, 2, 1, HONEY[5])) for x, y in ((-8, -8), (-4, -10), (-3, -7))]; c.ball(7, -11, 4.6, 4, ROSE_); c.line(11, -11, 15, -14, ROSE_[3], 2); c.r(6, -16, 2, 2, ROSE_[4]); c.el(9, -5, 3, 1.4, ICE[4]); [c.box(x, 0, 8, 9, STONEB, 3) for x in (-23, 16)]
@prop('stop', depth=3)
def tramstop(c): c.r(-1, -34, 3, 44, SLATEB[2]); c.r(-1, -34, 1, 44, STONEB[5]); c.el(0, -34, 9, 9, WINE[3]); c.el(0, -34, 7, 7, LINEN[5]); c.m(-3, -38, ['.aaa.', 'a...a', '.aaaa', '....a', '.aaa.'], dict(a=DK)); c.box(-7, -20, 15, 11, SEA, 3); c.r(-5, -17, 11, 1, LINEN[5]); c.r(-5, -14, 7, 1, LINEN[5]); snowline(c, -6, 7, -42, 3, 3, False); drift(c, 1, 11, 7, 3)
@prop('post', depth=3)
def letterbox(c): c.tube(-7, -16, 14, 26, WINE); c.dome(0, -15, 8, 6, WINE, False); c.r(-5, -10, 10, 2, DK); c.r(-4, -6, 8, 5, LINEN[4]); c.r(2, -10, 7, 2, LINEN[5]); snowline(c, -7, 7, -19, 2, 3, False); drift(c, 0, 11, 9, 3)
@prop('statue', depth=6)
def statue(c):
    """The Founder. Pointing at the sea, or at somebody who owes her money."""
    c.box(-14, -4, 28, 14, STONEB, 3, 3); c.r(-9, 1, 18, 5, STONEB[1]); c.r(-7, 3, 13, 1, STONEB[4]); c.poly([(-8, -7), (8, -7), (6, -28), (-6, -28)], STONEB[3]); c.poly([(-8, -7), (-3, -7), (-2, -28), (-6, -28)], STONEB[5]); c.poly([(4, -7), (8, -7), (6, -28), (3, -28)], STONEB[1]); c.ball(0, -33, 6, 6, STONEB); c.poly([(-2, -38), (1, -45), (4, -37)], STONEB[4]); c.line(5, -25, 21, -31, STONEB[4], 4); c.line(5, -26, 21, -32, STONEB[5]); snowline(c, 8, 23, -33, 4, 2, False); snowline(c, -6, 6, -37, 5, 3, False); snowline(c, -15, 15, -7, 6, 2)
@prop('parcel', depth=4)
def crates(c): c.box(-14, -8, 16, 16, WOOD, 3, 3); c.line(-13, -7, 1, 7, WOOD[2]); c.box(3, -2, 11, 10, WINE, 3, 2); c.r(8, -4, 2, 12, HONEY[4]); snowline(c, -14, 2, -11, 2, 3, False); drift(c, 2, 10, 6, 2.4)
@prop('camera', depth=4)
def camera(c): [c.line(0, -8, x, 9, WOOD[3], 2) for x in (-10, 0, 10)]; c.box(-9, -23, 16, 15, WOOD, 3); c.r(7, -20, 4, 9, SLATEB[1]); c.el(11, -15.5, 3.4, 5, HONEY[3]); c.el(12, -15.5, 2, 3.6, ICE[4]); c.poly([(-9, -25), (4, -25), (-3, -10), (-15, -8)], PLUM[2]); c.poly([(-9, -25), (-4, -25), (-10, -9), (-15, -8)], PLUM[3])
@prop('pile', depth=5)
def pile(c): c.ball(0, 6, 17, 13, SNOW, False); c.a[YY > 10] = 0; c.ball(-3, -3, 8, 6, SNOW, False); c.r(3, -20, 1, 14, WOOD[3]); c.poly([(4, -20), (13, -17), (4, -13)], RUST[3]); drift(c, -13, 10, 6, 3); drift(c, 13, 10, 6, 3)
@prop('hopscotch', shadow=None, outline=False)
def hopscotch(c):
    for x, y in ((-6, 8), (-6, -4), (-12, -16), (0, -16), (-6, -28), (-12, -40), (0, -40)): c.r(x, y, 12, 1, LINEN[5]); c.r(x, y + 11, 12, 1, LINEN[5]); c.r(x, y, 1, 12, LINEN[5]); c.r(x + 11, y, 1, 12, LINEN[5]); c.r(x + 5, y + 4, 2, 4, LINEN[4])
@prop('den', depth=8)
def den(c):
    """The best hiding place in the city."""
    c.dome(0, 9, 22, 22, SNOW); [c.curve([(-21 + k * 2, 8 - k * 7), (0, 11 - k * 9), (21 - k * 2, 8 - k * 7)], SNOW[2]) for k in (1, 2)]; [c.line(x, y, x + 1, y + 5, SNOW[2]) for x, y in ((-12, -3), (11, -3), (-6, -11), (6, -11))]; c.fill(oval(0, 9, 8, 13) & (YY < 9), SNOW[2]); c.fill(oval(0, 9, 6.4, 11) & (YY < 9), DK); c.r(-3, 2, 2, 2, HONEY[4]); c.r(2, 2, 2, 2, HONEY[4]); c.glowr(-3, 2, 7, 2, HONEY[4]); c.r(12, -24, 1, 14, WOOD[3]); c.poly([(13, -24), (22, -21), (13, -17)], RED[3])

# ---------------------------------------------------------------- the Long Rest, and what the mason left
def grave(kind):
    def f(c):
        h = 20 if kind == 'tall' else 13; m = rect(-8, 9 - h + 6, 17, h - 6) | oval(.5, 9 - h + 7, 8.5, 8); c.fill(m, STONEB[3]); c.fill(m & (XX < -5), STONEB[5]); c.fill(m & (XX > 5), STONEB[1]); [c.r(-4, y, 9, 1, STONEB[1]) for y in range(9 - h + 7, 6, 4)]; c.fill(m & ~np.roll(m, 2, 0), SNOW[5])
        drift(c, -7, 10, 5, 3); drift(c, 8, 10, 4, 2)
    return f
for k in ('tall', 'low'): prop('grave_' + k, depth=3)(grave(k))
@prop('blocks', depth=5)
def blocks(c): c.box(-21, -2, 20, 11, STONEB, 4, 3); c.box(2, 0, 18, 9, STONEB, 3, 3); c.box(-11, -14, 18, 10, STONEB, 4, 3); c.line(10, -3, 15, -17, WOOD[4], 2); c.box(11, -21, 9, 5, IRON, 3); drift(c, -19, 10, 6, 3)

# ---------------------------------------------------------------- the ways down, and the one warm place
@prop('well', depth=6)
def well(c): c.el(0, 4, 17, 8, STONEB[1]); c.stones(-17, -4, 34, 9, STONEB, 7, 4, 401); c.el(0, -4, 17, 7, SNOW[4]); c.el(0, -4, 12, 4.6, DK); c.fill(oval(0, -2, 10, 3), SEA[1]); [c.r(x, -30, 3, 27, WOOD[3]) for x in (-15, 12)]; c.r(-15, -23, 30, 3, WOOD[4]); c.r(0, -20, 1, 14, LINEN[3]); c.poly([(-20, -29), (0, -40), (20, -29)], SLATEB[3]); c.line(-21, -29, 0, -41, SNOW[5], 3); c.line(0, -41, 21, -29, SNOW[4], 3); [c.p(x, y, HONEY[5]) for x, y in ((-3, -9), (4, -12), (-6, -14))]
@prop('steps', depth=4)
def stepsup(c): c.ball(0, 4, 23, 24, STONEB, False); c.a[YY > 10] = 0; m = oval(0, 8, 13, 18) & (YY < 10); c.fill(m, SLATEB[1]); [c.r(-10 + k, 7 - k * 5, 20 - 2 * k, 5, STONEB[4 - k]) or c.r(-10 + k, 7 - k * 5, 20 - 2 * k, 1, STONEB[5 - k]) for k in range(3)]; drift(c, -18, 10, 7, 6); drift(c, 18, 10, 7, 5); drift(c, 0, -17, 12, 4)
@prop('spring', depth=6)
def spring(c):
    """Still warm."""
    c.el(0, 5, 24, 10, STONEB[2]); [c.ball(24 * math.cos(a), 5 + 9 * math.sin(a), 5, 4, STONEB, False) for a in [k * .52 for k in range(12)]]; c.el(0, 4, 19, 7, SEA[2]); c.el(0, 5, 17, 5.6, SEA[3]); c.fill(oval(-4, 4, 9, 3), SEA[5]); c.glow(oval(0, 4, 19, 7), (150, 255, 220)); [c.ball(x, y, r, r * .8, LINEN, False) for x, y, r in ((-8, -10, 4), (3, -16, 5), (-2, -26, 6), (8, -34, 5))]; c.smoke(0, -20)
@prop('green', depth=3)
def green(c):
    """The only green thing for six light years."""
    c.poly([(-9, 1), (9, 1), (7, 10), (-7, 10)], RUST[3]); c.r(-10, -1, 20, 3, RUST[4]); c.r(-10, 1, 20, 1, RUST[2]); c.line(0, 0, 1, -13, LEAF[3], 2); c.poly([(0, -3), (-10, -10), (-3, -1)], LEAF[4]); c.poly([(1, -5), (11, -12), (4, -2)], LEAF[3]); [c.el(1 + 5 * math.cos(a), -17 + 5 * math.sin(a), 3, 3, GOLD[4]) for a in [k * 1.047 for k in range(6)]]; c.el(1, -17, 3.4, 3.4, ORANGE[2]); c.p(0, -18, ORANGE[4])
@prop('orrery', depth=6)
def orrery(c): c.r(-3, -8, 6, 16, HONEY[2]); c.r(-11, 7, 22, 3, STONEB[3]); c.r(-11, 7, 22, 1, SNOW[5]); [c.curve([(-r, -18), (0, -18 + r * .8), (r, -18)], HONEY[3]) or c.curve([(-r, -18), (0, -18 - r * .8), (r, -18)], HONEY[2]) for r in (12, 20)]; c.ball(0, -18, 6, 6, RUST); c.ball(-15, -13, 3.4, 3.4, SEA, False); c.ball(17, -22, 4, 4, PLUM, False); c.ball(9, -10, 2.4, 2.4, LINEN, False); c.glow(oval(0, -18, 6, 6), (255, 150, 110))
@prop('telescope', depth=5)
def scope(c): [c.line(0, -8, x, 9, STONEB[3], 2) for x in (-9, 0, 9)]; c.poly([(-15, -4), (-11, 0), (17, -24), (12, -30)], HONEY[3]); c.line(-13, -4, 12, -28, HONEY[5], 2); c.poly([(11, -31), (15, -34), (22, -26), (18, -23)], HONEY[4]); snowline(c, -6, 4, -14, 3, 2, False); drift(c, -9, 10, 5, 3)
@prop('gauge', depth=3)
def gauge(c): c.r(-8, -14, 17, 24, LINEN[4]); c.r(-8, -14, 3, 24, WHITE[5]); [c.r(-6, y, 13, 1, LINEN[1]) for y in range(-10, 7, 3)]; c.poly([(-11, -14), (0, -21), (12, -14)], WINE[3]); snowline(c, -10, 11, -17, 5, 3, False); [c.r(x, 8, 2, 4, WOOD[3]) for x in (-7, 6)]
@prop('buoy', depth=3)
def buoy(c): c.poly([(-8, 4), (8, 4), (4, -14), (-4, -14)], WINE[3]); c.poly([(-8, 4), (-3, 4), (-1, -14), (-4, -14)], WINE[4]); c.r(-6, -5, 12, 4, LINEN[5]); c.r(-1, -20, 2, 6, STONEB[2]); c.el(0, -21, 3, 3, HONEY[5]); c.glowr(-3, -24, 6, 6, WARM); m = oval(0, 5, 13, 4); c.fill(m & (YY > 3), ICE[5]); c.fill(m & (YY > 6), ICE[3])
@prop('lamp', depth=4)
def lamp(c):
    """An older sort than lamp_barnard: two arms, and something of a posture."""
    c.r(-1, -30, 3, 40, STONEB[2]); c.r(-1, -30, 1, 40, STONEB[5]); c.r(-5, 8, 11, 3, STONEB[3]); c.r(-5, 8, 11, 1, SNOW[5]); c.curve([(-9, -26), (0, -36), (10, -26)], STONEB[3], 2)
    for x in (-9, 10): c.r(x - 3, -26, 7, 9, HONEY[4]); c.r(x - 2, -25, 3, 7, HONEY[5]); c.glowr(x - 3, -26, 7, 9, WARM); c.r(x - 4, -28, 9, 2, SLATEB[2]); c.r(x - 4, -29, 9, 1, SNOW[5]); c.r(x - 2, -17, 5, 1, SLATEB[2])
    c.light(0, -22, 2, 'win')

# ---------------------------------------------------------------- what there is to dig
def lodes(R, done, tall):
    def f(c):
        P = ((-14, 12, -5), (13, 14, 5), (-6, 22, -3), (7, 20, 3), (0, 30 if tall else 24, 0)) if not done else ((-13, 5, -2), (12, 6, 2), (0, 7, 0))
        c.el(0, 7, 21, 6, STONEB[2]); c.el(0, 5, 20, 5.4, STONEB[3])
        for x, h, l in P: tip = (x + l, 7 - h); w = 9 if not done else 6; c.poly([(x - w / 2, 8), (x - w / 2 + l * .6, 8 - h * .68), tip, (x + l * .3, 8)], R[4]); c.poly([(x, 8), tip, (x + w / 2 + l * .6, 8 - h * .72), (x + w / 2, 8)], R[2]); c.line(x, 7, x + l * .8, 8 - h * .8, R[5])
        if not done: c.glow((c.a[..., 1] > 200) & (YY < 4), tuple(R[4]))
        drift(c, -13, 10, 8, 4); drift(c, 11, 10, 9, 4)
    return f
for n, R in (('exotic', TEAL), ('ice', ICE)): prop(n, depth=6)(lodes(R, False, n == 'exotic')); prop(n + 'Done', depth=3)(lodes(R, True, False))

# ---------------------------------------------------------------- inside the Assembly Rooms
@prop('ballwindow', shadow=None)
def ballwindow(c):
    m = rect(-14, -22, 28, 30) | oval(0, -22, 14, 13); o = rect(-17, -22, 34, 32) | oval(0, -22, 17, 16); c.fill(o & (YY < 10), HONEY[3]); c.fill(o & (XX < -14) & (YY < 10), HONEY[4]); c.fill(m, SLATEB[1]); c.fill(m & (YY > -8), SLATEB[2]); [c.p(x, y, WHITE[5]) for x, y in ((-8, -26), (5, -29), (9, -18), (-4, -16), (2, -22))]; c.r(-1, -34, 2, 42, HONEY[3]); c.r(-14, -14, 28, 2, HONEY[3])
    for s in (-1, 1): c.poly([(s * 17, -30), (s * 9, -30), (s * 11, -8), (s * 17, 9)], WINE[3 if s < 0 else 2]); c.line(s * 13, -28, s * 14, -4, WINE[1])
    c.glow(m, CY)
@prop('music', depth=4)
def gramophone(c): c.r(-1, 2, 3, 8, WOOD[2]); c.box(-10, -4, 20, 9, WOOD, 3, 3); c.el(0, -7, 8, 2.6, DK); c.line(4, -8, 9, -15, HONEY[3], 2); c.poly([(7, -14), (-9, -31), (13, -34), (17, -20), (10, -13)], HONEY[3]); c.el(3, -30, 12, 6, HONEY[4]); c.el(3, -30, 9, 4, HONEY[2]); c.r(-6, 0, 3, 3, HONEY[4])
@prop('candles', depth=3)
def candles(c): c.r(-1, -20, 3, 28, HONEY[3]); c.r(-1, -20, 1, 28, HONEY[5]); c.r(-6, 7, 13, 2, HONEY[2]); c.curve([(-9, -20), (0, -12), (10, -20)], HONEY[3], 2); [(c.r(x, y, 2, 6, WHITE[5]), c.r(x, y - 4, 2, 4, HONEY[5]), c.glowr(x - 1, y - 5, 4, 6, WARM)) for x, y in ((-10, -26), (0, -28), (9, -26))]; c.light(0, -26, 3, 'win')
@prop('dancefloor', shadow=None, outline=False)
def dancefloor(c):
    c.el(0, -48, 118, 58, PLUM[1]); c.el(0, -48, 114, 55, PLUM[2]); c.el(0, -48, 108, 51, HONEY[2]); c.el(0, -48, 106, 50, PLUM[1])
    for k in range(8): a = k * math.pi / 4; x, y = math.cos(a), math.sin(a); u, v = math.cos(a + .28), math.sin(a + .28); w, z = math.cos(a - .28), math.sin(a - .28); c.poly([(0, -48), (u * 42, -48 + v * 20), (x * 100, -48 + y * 47)], HONEY[2]); c.poly([(0, -48), (w * 42, -48 + z * 20), (x * 100, -48 + y * 47)], PLUM[3])
@prop('chairs', depth=3)
def goldchairs(c): [(c.r(x, -12, 12, 11, HONEY[2]), c.r(x + 2, -10, 8, 7, WINE[2]), c.r(x - 1, -2, 14, 5, WINE[3]), c.r(x - 1, -2, 14, 1, WINE[4]), c.r(x, 3, 2, 6, HONEY[3]), c.r(x + 10, 3, 2, 6, HONEY[2])) for x in (-19, -6, 7)]

@prop('fountain', depth=10)
def fountain(c):
    """Five to four, in ice. The middle of the whole city."""
    R = STONEB; c.el(0, 1, 47, 17, R[1]); c.el(0, -3, 47, 17, R[3]); c.fill(oval(0, -3, 47, 17) & (XX < -16), R[4]); c.el(0, -8, 47, 17, SNOW[4]); c.fill(oval(0, -8, 47, 17) & ~oval(0, -10, 47, 17), SNOW[2]); c.el(0, -8, 41, 13.6, ICE[1]); c.el(0, -6.6, 40, 12.4, ICE[3]); c.fill(oval(-12, -8, 20, 6), ICE[4])
    for k in range(11): x = -40 + k * 8; y = round(-3 + 17 * math.sqrt(max(0, 1 - (x / 47) ** 2))); c.r(x - 2, y - 1, 5, 1, R[1]); c.r(x - 1, y + 1, 3, 1, R[1])        # the names
    c.tube(-6, -34, 13, 28, R); c.el(.5, -34, 24, 8, R[2]); c.el(.5, -36, 24, 7.4, SNOW[4]); c.el(.5, -36, 19, 5, ICE[2]); c.el(.5, -35.4, 17, 4, ICE[3]); c.tube(-3, -52, 7, 17, R); c.el(.5, -52, 11, 4, R[2]); c.el(.5, -53, 11, 3.4, SNOW[4]); shard(c, 0, -52, 9, 24, 0)
    for s in (-1, 1):
        for a, h, w in ((14, -74, 4), (24, -66, 3)): c.curve([(s * 2, -58), (s * a, h), (s * (a + 5), -37 if a < 20 else -8)], ICE[3 if s < 0 else 2], w); c.curve([(s * 2, -59), (s * a, h - 1), (s * (a + 5), -38 if a < 20 else -10)], ICE[5], 1)
        c.curve([(s * 18, -36), (s * 32, -42), (s * 36, -7)], ICE[4 if s < 0 else 3], 3); [icicle(c, s * x - (s > 0), y, n) for x, y, n in ((21, -31, 9), (16, -29, 6), (10, -28, 11), (24, -44, 7), (32, -28, 9), (28, -36, 6), (6, -48, 5))]
        shard(c, s * 25, -4, 7, 14, s * 4); shard(c, s * 33, -6, 6, 9, s * 4)
    [c.m(x, y, [' a ', 'aba', ' a '], dict(a=ICE[4], b=ICE[5])) for x, y in ((-16, -78), (15, -80), (-34, -58), (33, -60), (-1, -82))]; c.glow((c.a[..., 1] > 215) & (YY < -8) & (np.abs(XX) < 38), CY); drift(c, -38, 6, 10, 5); drift(c, 36, 7, 12, 5)

# ---------------------------------------------------------------- the market: four stalls, four trades
def stall(R, goods):
    def f(c):
        for x in (-38, 34): c.tube(x, -28, 4, 37, WOOD)
        c.r(-34, -20, 68, 18, SLATEB[0]); c.dim(rect(-34, -20, 68, 6), .8); goods(c); c.planks(-37, 1, 74, 8, WOOD, 9, 4); c.r(-39, -2, 78, 3, WOOD[4]); c.r(-39, 1, 78, 1, WOOD[1]); snowline(c, -39, -20, -2, 4, 2, False); snowline(c, 22, 39, -2, 8, 2, False)
        for x in range(-41, 41):
            s, k = divmod(x + 41, 9); q = (R, LINEN)[s % 2]; hem = [1, 2, 3, 3, 3, 3, 2, 1, 0][k]; sag = round(abs(x) * .04)
            for y in range(-32 + sag, -21 + sag + hem): c.p(x, y, q[4 if y < -28 + sag else 3 if k < 7 else 2])
        snowline(c, -42, 42, -31, 12, 3, False); [icicle(c, x, -18, n) for x, n in ((-36, 4), (-4, 3), (33, 4))]
    return f
def lanterns(c): [(c.r(x, -17, 1, 4, LINEN[3]), c.r(x - 3, -13, 7, 9, HONEY[3 + i % 2]), c.r(x - 2, -12, 3, 6, HONEY[5]), c.glowr(x - 3, -13, 7, 9, WARM), c.r(x - 4, -14, 9, 1, STONEB[4])) for i, x in enumerate((-27, -14, -1, 12, 25))]
def lengths(c): [(icicle(c, x, -16, 2 + i), icicle(c, x + 1, -16, 2 + i), c.r(x - 1, -3, 4, 1, LINEN[5])) for i, x in enumerate(range(-30, 31, 6))]; c.r(-33, -17, 66, 1, WOOD[4])
def coins(c): [(c.r(x, -6, 14, 4, WINE[2]), [c.el(x + 3 + k * 4, -6 - k % 2 * 2, 2.4, 2, HONEY[4]) for k in range(3)]) for x in (-31, -14, 18)]; c.poly([(3, -14), (13, -15), (14, -4), (4, -3)], LINEN[5]); [c.r(5, y, 7, 1, DK) for y in (-12, -10, -7)]
def nothing(c): c.r(-22, -15, 44, 11, WOOD[3]); c.r(-22, -15, 44, 1, WOOD[5]); [c.r(x, y, w, 1, LINEN[5]) for x, y, w in ((-18, -12, 14), (-1, -12, 18), (-18, -9, 24), (-18, -6, 10))]; c.ball(28, -6, 3.6, 3.6, HONEY); c.r(27, -11, 2, 2, HONEY[5])
for n, R, g in (('within', PLUM, nothing), ('icicles', SEA, lengths), ('coins', MOSS, coins), ('lanterns', RUST, lanterns)): prop('stall_' + n, depth=12)(stall(R, g))
