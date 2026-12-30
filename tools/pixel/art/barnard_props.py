"""What grows, and what turned up: everything in the ice round the Silent City that nobody there made."""
from px import *
from barnard import STONEB, SLATEB, SNOW, ICE, CY, snowline, icicle, drift, shard
from barnard_grown import RIB, LILAC
from people import tint

def dull(h): return tint(h, (225, 232, 255), (30, 24, 84))
WINE, MOSS, RUST, ROSE_, SEA, PLUM = (dull(h) for h in ('9a4668', '5f9c8a', 'c8704e', 'dc86a4', '4a9ab4', '7f55b0'))
HONEY = ramp('4a2c5a', '7f4c5c', 'b9804e', 'e6b458', 'fbd987', 'fff4c8')
LINEN = ramp('5a5c94', '8488bc', 'aab0da', 'd0d6f0', 'eaeefb', 'ffffff')
NIGHT = (20, 20, 70); WARM = (255, 226, 150); DK = SLATEB[0]

def prop(n, **k): k.setdefault('depth', 5); return art('bp_' + n, 'barnard', **k)

@prop('whale', shadow=None, outline=False)
def whale(c):
    """A long way down, and very large."""
    A, B, D = (92, 116, 196), (112, 138, 212), (76, 96, 176); m = oval(8, -14, 58, 21) | polygon([(-40, -18), (-72, -34), (-86, -48), (-70, -44), (-66, -56), (-54, -34), (-30, -24)]); c.fill(m, A); c.fill(m & ~oval(12, -10, 60, 21) & (XX > -44), B); c.fill(oval(18, -4, 40, 9) & m, B); [c.line(x, -7, x + 6, 3, A) for x in range(26, 56, 6)]; c.poly([(8, 0), (-8, 18), (24, 4)], D); c.el(48, -15, 2.4, 2.4, (222, 236, 255)); c.el(48, -15, 1.4, 1.4, DK); c.curve([(38, -6), (52, -4), (63, -14)], D)
    for a, b, d, e in ((-60, -8, -46, -4), (70, -30, 58, -22), (20, 16, 34, 20)): c.line(a, b, d, e, ICE[5])
@prop('bucket', depth=3)
def bucket(c): c.curve([(-6, -5), (0, -14), (6, -5)], METAL[2]); c.poly([(-7, -5), (7, -5), (5, 6), (-5, 6)], METAL[3]); c.poly([(-7, -5), (-3, -5), (-2, 6), (-5, 6)], METAL[4]); c.poly([(4, -5), (7, -5), (5, 6), (3, 6)], METAL[2]); [shard(c, x, -4, 4, h) for x, h in ((-4, 5), (0, 8), (4, 5))]; c.r(-6, 0, 12, 1, METAL[1]); c.m(-12, 7, ['.aa....aa.', 'aaa...aaa.'], dict(a=SNOW[2]))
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
@prop('goat', depth=4)
def goat(c):
    """The goat from page six."""
    G = LINEN; [c.r(x, 2, 3, 8, G[2 if x in (-4, 7) else 3]) for x in (-8, -4, 4, 7)]; c.ball(0, -1, 11, 6.4, G, False); c.ball(11, -9, 5, 5, G, False); c.poly([(13, -9), (19, -6), (18, -3), (12, -5)], G[4]); c.r(15, -4, 2, 5, G[5]); c.curve([(9, -13), (6, -21), (0, -19)], HONEY[2], 3); c.curve([(9, -14), (6, -21), (1, -20)], HONEY[4]); c.poly([(7, -10), (2, -8), (7, -7)], G[2]); c.r(13, -10, 2, 2, HONEY[5]); c.p(14, -10, DK); c.poly([(-11, -4), (-15, -9), (-9, -6)], G[4]); c.r(7, -5, 3, 6, ROSE_[3]); c.r(5, 0, 5, 2, ROSE_[4]); c.a[OY + 8:, ::3] = 0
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
def lodes(R, done, tall):
    def f(c):
        P = ((-14, 12, -5), (13, 14, 5), (-6, 22, -3), (7, 20, 3), (0, 30 if tall else 24, 0)) if not done else ((-13, 5, -2), (12, 6, 2), (0, 7, 0))
        c.el(0, 7, 21, 6, STONEB[2]); c.el(0, 5, 20, 5.4, STONEB[3])
        for x, h, l in P: tip = (x + l, 7 - h); w = 9 if not done else 6; c.poly([(x - w / 2, 8), (x - w / 2 + l * .6, 8 - h * .68), tip, (x + l * .3, 8)], R[4]); c.poly([(x, 8), tip, (x + w / 2 + l * .6, 8 - h * .72), (x + w / 2, 8)], R[2]); c.line(x, 7, x + l * .8, 8 - h * .8, R[5])
        if not done: c.glow((c.a[..., 1] > 200) & (YY < 4), tuple(R[4]))
        drift(c, -13, 10, 8, 4); drift(c, 11, 10, 9, 4)
    return f
for n, R in (('exotic', TEAL), ('ice', ICE)): prop(n, depth=6)(lodes(R, False, n == 'exotic')); prop(n + 'Done', depth=3)(lodes(R, True, False))

