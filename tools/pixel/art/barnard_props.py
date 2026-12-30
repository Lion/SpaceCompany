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
@prop('bucket', depth=3)
@prop('organ', depth=12)
@prop('floe', depth=6)
@prop('stones', depth=3)
@prop('goat', depth=4)
@prop('spring', depth=6)
@prop('green', depth=3)
@prop('orrery', depth=6)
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
def lodes(R, done, tall):
    def f(c):
        P = ((-14, 12, -5), (13, 14, 5), (-6, 22, -3), (7, 20, 3), (0, 30 if tall else 24, 0)) if not done else ((-13, 5, -2), (12, 6, 2), (0, 7, 0))
        c.el(0, 7, 21, 6, STONEB[2]); c.el(0, 5, 20, 5.4, STONEB[3])
        for x, h, l in P: tip = (x + l, 7 - h); w = 9 if not done else 6; c.poly([(x - w / 2, 8), (x - w / 2 + l * .6, 8 - h * .68), tip, (x + l * .3, 8)], R[4]); c.poly([(x, 8), tip, (x + w / 2 + l * .6, 8 - h * .72), (x + w / 2, 8)], R[2]); c.line(x, 7, x + l * .8, 8 - h * .8, R[5])
        if not done: c.glow((c.a[..., 1] > 200) & (YY < 4), tuple(R[4]))
        drift(c, -13, 10, 8, 4); drift(c, 11, 10, 9, 4)
    return f
for n, R in (('exotic', TEAL), ('ice', ICE)): prop(n, depth=6)(lodes(R, False, n == 'exotic')); prop(n + 'Done', depth=3)(lodes(R, True, False))

