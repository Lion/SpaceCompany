"""The Silent City's street things, made the way its homes are: grown, poured, or lit. What they stand for is in barnard_grown.py."""
from px import *
from barnard_grown import RIB, FROST, LILAC, MINT, BLUSH, SKY, GOLDL, COOL, ROSEL, SNOWY, limb, slit, bead, drop, root
from barnard_city import DUSK, JADE, WISP, SLATEP, PLUMP, TIDE, INNER, pod, thins, bell, sprig, pearl

def prop(n, **k): k.setdefault('depth', 5); return art('bp_' + n, 'barnard', **k)
def bowl(c, x, y, w, h, R, I=None, rim=None):
    """A shallow bowl, its rim at y. I: what's in it."""
    m = oval(x, y, w, h) & (YY >= y - 1); t = oval(x, y, w, w * .27); c.fill(t, rim or R[5]); c.fill(oval(x, y + .6, w - 3, w * .27 - 1.6), I[1] if I else R[1]); c.fill(oval(x - 1, y + 1.2, w * .6, w * .14), I[3] if I else R[2]); m &= ~t; c.fill(m, R[3]); c.fill(m & (XX < x - w * .35), R[4]); c.fill(m & (XX > x + w * .4), R[2])
    if I: c.glow(oval(x, y + .6, w - 3, w * .27 - 1.6), I[4])

# ---------------------------------------------------------------- light, rest, and being told things
@prop('lamp', depth=4)
def lamp(c): limb(c, [(5, 8), (8, -16), (2, -40), (-8, -41), (-9, -33)], 2.8, 1.1, snow=False); limb(c, [(7, -14), (13, -22), (12, -30)], 1.8, .8, snow=False); drop(c, -9, -23, 4.6, 11, GOLDL); bead(c, 12, -32, 1.6, ROSEL); root(c, 5, 8, 6); c.light(-9, -22, 2, 'win')
@prop('bench', depth=4)
def seat(c): bowl(c, 0, -4, 20, 13, FROST, None); c.fill(oval(-1, -2.6, 13, 3), LILAC[2]); limb(c, [(17, -4), (23, -14), (18, -21), (13, -17)], 2.6, 1, snow=False); bead(c, 13, -14, 1.8, COOL)
@prop('sign', depth=3)
def leaves_(c):
    """It points with whichever leaf knows the way."""
    limb(c, [(0, 9), (-3, -14), (3, -34), (9, -30)], 2.8, 1, snow=False)
    for y, s, R in ((-24, 1, JADE), (-13, -1, MINT)): m = polygon([(0, y - 2), (s * 8, y - 6), (s * 20, y), (s * 8, y + 5), (0, y + 2)]); c.fill(m, R[4]); c.fill(m & (YY > y), R[3]); c.line(s * 2, y, s * 16, y, R[1]); c.r(s * 7 - 1, y - 3, 3, 1, R[1]); c.r(s * 8 - 1, y + 2, 4, 1, R[1])
    drop(c, 9, -24, 2.4, 6, GOLDL); root(c, 0, 9, 7)
@prop('notice', depth=3)
def notice(c):
    """Whatever anybody wants known, hung out to be read."""
    limb(c, [(-18, 9), (-20, -18), (-8, -32), (10, -30), (20, -16), (18, 9)], 2.8, 2.6)
    for x, h, R in ((-12, 20, WISP), (-3, 26, BLUSH), (6, 18, MINT), (14, 22, WISP)): c.r(x - 3, -28 + abs(x) // 4, 7, h, R[4]); c.r(x - 3, -28 + abs(x) // 4, 1, h, R[5]); c.r(x + 3, -28 + abs(x) // 4, 1, h, R[2]); [c.r(x - 1, -24 + abs(x) // 4 + k * 4, 4 - k % 2, 1, RIB[2]) for k in range(h // 5)]; c.p(x + 1, -28 + abs(x) // 4 + h, R[4])
    root(c, -18, 9, 6); root(c, 18, 9, 6)
@prop('stop', depth=3)
def stop(c): limb(c, [(0, 9), (4, -18), (-2, -40)], 2.8, 1.8); c.ball(-2, -46, 9, 9, TIDE, False); c.el(-2, -46, 6.6, 6.6, WISP[5]); c.m(-5, -49, ['.aaa.', 'a...a', '.aaaa', '....a', '.aaa.'], dict(a=RIB[0])); c.glow(oval(-2, -46, 6.6, 6.6), GOLDL[4]); m = oval(7, -14, 7, 5); c.fill(m, JADE[4]); c.fill(m & (YY > -14), JADE[3]); [c.r(4, y, 7, 1, JADE[1]) for y in (-15, -12)]; root(c, 0, 9, 6)
@prop('post', depth=3)
def post(c): limb(c, [(8, 9), (12, -14), (4, -30), (-2, -26)], 2.6, 1.2); pod(c, -2, -26, 6, 20, ROSEL_ := pearl('d86a8c'), ROSEL, 4, 'bulb', None, None); c.fill(oval(-2, -8, 7, 2), RIB[0]); c.r(-1, -11, 6, 4, WISP[5]); c.r(-1, -11, 6, 1, WISP[3]); root(c, 8, 9, 6)
# ---------------------------------------------------------------- the square
@prop('fountain', depth=10)
def fountain(c):
    """Five to four. A crown of water, stopped, and the bowl it was thrown from."""
    c.fill(oval(0, 1, 47, 16), RIB[1]); bowl(c, 0, -6, 47, 17, TIDE, COOL, SNOWY[5])
    for i, (x, h, l) in enumerate(((-34, 34, -9), (-22, 52, -8), (-10, 66, -4), (3, 74, 1), (16, 62, 6), (27, 46, 9), (37, 28, 9))):
        y = -5 + 8 * math.sqrt(max(0, 1 - (x / 42) ** 2)) * (.2 if i % 2 else -.5); R = (COOL, SKY)[i % 2]; m = (np.abs(XX + .5 - x - l * np.clip((y - YY) / h, 0, 1) ** 1.6) <= 6.4 * (1 - np.clip((y - YY) / h, 0, 1)) ** .8 + 1.1) & (YY <= y) & (YY > y - h); c.fill(m, R[3]); c.fill(m & ~np.roll(m, 2, 1), R[5]); c.fill(m & ~np.roll(m, -2, 1), R[2]); drop(c, x + l, y - h - 1, 3 + i % 2, 6, COOL); c.glow(m & (XX % 3 == 0), COOL[4])
    [c.el(x, y, 1.6, 1.6, COOL[5]) for x, y in ((-46, -46), (-28, -72), (12, -92), (32, -76), (50, -48))]; [c.r(x, round(2 + 9 * math.sqrt(max(0, 1 - (x / 46) ** 2))), 3, 1, TIDE[1]) for x in range(-40, 40, 7)]
@prop('statue', depth=6)
def statue(c):
    """The Founder. One long finger, pointing out to sea."""
    bowl(c, 0, 0, 16, 10, DUSK, None); m = polygon([(-8, 0), (-10, -20), (-7, -36), (-1, -48), (4, -52), (3, -42), (8, -30), (9, -12), (7, 0)]); c.fill(m, SLATEP[3]); c.fill(m & (XX < -4), SLATEP[5]); c.fill(m & (XX > 4), SLATEP[2]); c.el(1, -30, 5.4, 6, RIB[1]); [c.r(x, -32, 2, 3, COOL[4]) for x in (-2, 3)]; c.glowr(-2, -32, 7, 3, COOL[4]); limb(c, [(5, -18), (16, -24), (26, -27)], 3, 1.4, SLATEP); c.fill(m & ~np.roll(m, 2, 0), SNOWY[4])
@prop('piano', depth=6)
def humshells(c):
    """You stroke them, and they hum. Eight, in order."""
    limb(c, [(-24, 9), (-26, -14), (0, -22), (24, -30), (24, 9)], 2.8, 2.8)
    for i in range(8): x = -19 + i * 5.5; h = 25 - i * 2.1; pod(c, x, -17 - i * 1.4, -17 - i * 1.4 + h, 6.4, (LILAC, MINT, BLUSH, SKY)[i % 4], (GOLDL, COOL, ROSEL)[i % 3], i, 'bell', None, None, hem=False, cap=.2)
    root(c, -24, 9, 6); root(c, 24, 9, 6)
@prop('coats', depth=3)
def coats(c):
    limb(c, [(0, 9), (3, -20), (-3, -44), (4, -46)], 2.6, 1)
    for s, x, y, R in ((-1, -9, -34, pearl('b04a78')), (1, 10, -32, TIDE), (1, 1, -36, pearl('e6c070'))): limb(c, [(0, y + 2), (x * .6, y - 5), (x, y - 1)], 1.6, .8, snow=False); m = polygon([(x - 2, y), (x + 2, y), (x + 6, y + 26), (x - 6, y + 26)]); c.fill(m, R[3]); c.fill(m & (XX < x - 1), R[4]); c.fill(m & (XX > x + 2), R[2])
    root(c, 0, 9, 6)
@prop('camera', depth=4)
def camera(c): [limb(c, [(0, -14), (x, -4), (x * 1.6, 9)], 1.4, .8, snow=False) for x in (-6, 0, 6)]; c.ball(0, -22, 12, 11, SLATEP, False); c.el(4, -22, 7.6, 8, WISP[5]); c.el(4, -22, 6.4, 6.8, COOL[2]); c.el(4, -22, 3, 3.4, RIB[0]); c.r(0, -26, 2, 2, COOL[5]); c.glow(oval(4, -22, 6.4, 6.8), COOL[3]); limb(c, [(-8, -28), (-14, -38), (-6, -40)], 1.8, .8, snow=False); bead(c, -5, -39, 1.8, ROSEL)
@prop('parcel', depth=4)
def parcels(c): c.ball(-6, 1, 10, 9, LILAC, False); c.line(-6, -8, -6, 9, GOLDL[3]); c.curve([(-15, 0), (-6, 4), (3, 0)], GOLDL[3]); c.ball(10, 4, 7, 6, JADE, False); c.curve([(4, 3), (10, 6), (16, 3)], ROSEL[3]); c.el(-6, -8, 2.4, 2, GOLDL[4])
@prop('barrels', depth=4)
def bulbs(c): [(c.ball(x, 0, 8, 9, R, False), c.fill(oval(x, -8, 4, 2), SNOWY[4]), thins(c, oval(x, 0, 8, 9), [(x - 1, 0, 2.4, 3)], GOLDL, R)) for x, R in ((-15, PLUMP), (1, DUSK), (16, PLUMP))]
@prop('scones', depth=4)
def scones(c): limb(c, [(0, 9), (0, -2)], 5, 3, WISP, False); bowl(c, 0, -5, 17, 9, WISP, None); c.fill(oval(0, -5, 14, 3), DUSK[4]); [c.ball(x, y, 3.2, 2.4, GOLDL, False) for x, y in ((-7, -7), (-1, -6), (-5, -10))]; drop(c, 8, -9, 3.4, 8, ROSEL); [bowl(c, x, 3, 6, 6, FROST, None) for x in (-22, 22)]
STALLS = (('within', PLUMP), ('icicles', TIDE), ('coins', JADE), ('lanterns', pearl('dc8a78')))
def stall(R, wares, big):
    def f(c):
        limb(c, [(-3, 8), (-1, 2), (0, -4)], 7, 5); m = oval(0, -20, 36, 27) & (YY < 2 - np.abs(XX) * .10); u = np.arctan2(XX + .5, -(YY - 4)); m &= oval(0, -20, 35, 26) | (np.cos(u * big) > 0); c.fill(m, R[3]); c.fill(m & (np.sin(u * big * 1.5) > .1), R[4]); c.fill(m & (np.sin(u * big * 1.5) < -.75), R[2]); c.fill(m & (XX > 20), R[2]); c.fill(m & ~np.roll(m, 3, 0) & (np.sin(XX * .4) > -.3), SNOWY[4]); c.fill(m & ~np.roll(m, 1, 0), SNOWY[5]); c.fill(oval(0, -13, 26, 13) & (YY < -2), RIB[1]); c.fill(oval(0, -11, 23, 10) & (YY < -3), INNER[1]); wares(c); q = oval(0, -2, 31, 6) & (YY >= -3); c.fill(q, R[4]); c.fill(q & (YY > 1), R[2]); c.fill(q & (YY < -1), SNOWY[4]); root(c, -2, 9, 9)
    return f
def g_within(c): m = polygon([(-16, -18), (14, -19), (17, -6), (-14, -5)]); c.fill(m, WISP[4]); [c.r(-11, y, w, 1, RIB[2]) for y, w in ((-16, 20), (-13, 23), (-10, 14))]; bead(c, 19, -9, 2.4, GOLDL)
def g_icicles(c): [(c.poly([(x - 1.6, -21 + abs(x) * .2), (x + 1.6, -21 + abs(x) * .2), (x, -18 + abs(x) * .2 + 1.6 * i)], COOL[4]), c.p(x, -20 + abs(x) * .2, WISP[5])) for i, x in enumerate(range(-20, 21, 5))]
def g_coins(c): [(c.el(x, y, 3.4, 2.6, GOLDL[3]), c.el(x, y - 1, 2.4, 1.4, GOLDL[5])) for x, y in ((-17, -7), (-11, -9), (-14, -12), (13, -7), (18, -9))]; c.poly([(-4, -19), (5, -20), (6, -6), (-3, -5)], WISP[5]); [c.r(-2, y, 6, 1, RIB[2]) for y in (-16, -13, -10)]
def g_lanterns(c): [drop(c, x, y, 3.6, 8, L) for x, y, L in ((-17, -9, GOLDL), (-8, -11, ROSEL), (1, -9, GOLDL), (10, -11, COOL), (18, -9, GOLDL))]
for (n, R), g, b in zip(STALLS, (g_within, g_icicles, g_coins, g_lanterns), (9, 11, 7, 9)): prop('stall_' + n, depth=8)(stall(R, g, b))
# ---------------------------------------------------------------- between the homes
@prop('wash', depth=4)
def washing(c):
    limb(c, [(-34, 9), (-36, -20), (-30, -34)], 2.6, 1.2); limb(c, [(34, 9), (36, -20), (30, -34)], 2.6, 1.2); c.curve([(-30, -34), (0, -24), (30, -34)], RIB[4])
    for x, h, R in ((-22, 18, WISP), (-10, 14, BLUSH), (1, 20, MINT), (12, 12, DUSK), (22, 16, WISP)): y = round(-29 + 2.6 * (1 - (x / 30) ** 2)); m = polygon([(x - 2, y), (x + 2, y), (x + 5, y + h), (x - 5, y + h)]); c.fill(m, R[4]); c.fill(m & (XX > x + 1), R[3]); [c.p(x + k, y + h, R[4]) for k in (-3, 0, 3)]
@prop('sledge', depth=4)
def sledge(c): limb(c, [(-20, 6), (6, 8), (22, 4), (24, -8), (17, -10)], 2.2, 1.2, snow=False); bowl(c, -2, -3, 17, 9, BLUSH, None); c.ball(-6, -6, 6, 5, JADE, False); c.ball(5, -5, 4.6, 4, GOLDL, False)
def rail(n):
    """A tendril fence: no gaps, and a curl on top of each post."""
    def f(c):
        o = C()
        if n & 1: o.r(-2, -14, 4, 12, RIB[2]); o.r(-2, -14, 1, 12, RIB[4]); [o.r(-3, y, 6, 2, RIB[3]) for y in (-12, -6)]
        if n & 4: o.r(-2, -4, 4, 20, RIB[2]); o.r(-2, -4, 1, 20, RIB[4]); [o.r(-3, y, 6, 2, RIB[3]) for y in (0, 6)]
        for s, k in ((1, 2), (-1, 8)):
            if n & k:
                for q in range(0, 13): x = q if s > 0 else -q - 1; y = round(1.6 * math.sin(q * math.pi / 6)); o.r(x, -7 + y, 1, 3, RIB[3]); o.p(x, -7 + y, RIB[5]); o.r(x, 2 - y, 1, 3, RIB[2]); o.p(x, 2 - y, RIB[4])
                [o.r(x, -5, 2, 8, RIB[2]) for x in ((4, 9) if s > 0 else (-6, -11))]
        o.el(0, -1, 3, 8, RIB[2]); o.r(-2, -8, 1, 13, RIB[4]); o.el(0, -10, 3, 3, LILAC[3]); o.el(-.6, -10.6, 1.6, 1.6, GOLDL[4]); o.glowr(-2, -12, 4, 4, GOLDL[4]); o.a[YY > 11] = 0; o.a[(XX < -12) | (XX > 11)] = 0; c.put(o)
    return f
for n in range(16): art('bp_rail%d' % n, 'barnard', depth=2)(rail(n))
def slab(s):
    def f(c):
        for x, y, w, h in s: c.el(x, y + 1, w, h, FROST[1]); c.el(x, y, w, h, FROST[3]); c.el(x - 1, y - 1, w - 1.6, h - 1.4, FROST[4]); c.fill(oval(x, y, w * .55, h * .55) & ~oval(x, y, w * .38, h * .36), FROST[3])
    return f
for n, s in (('A', [(-1, -5, 8.6, 5), (2, 6, 7, 4)]), ('B', [(2, -6, 7, 4), (-2, 5, 9, 5)]), ('H', [(-6, 0, 6, 4.6), (6, 1, 5.6, 5)])): art('bp_slab' + n, 'barnard', shadow=None, outline=False)(slab(s))
@prop('hopscotch', shadow=None, outline=False)
def rings(c): [(c.fill(oval(x, y, 7, 5) & ~oval(x, y, 5.4, 3.6), L[4]), c.el(x, y, 1.4, 1, L[5])) for x, y, L in ((0, 8, GOLDL), (0, -4, ROSEL), (-7, -15, COOL), (7, -15, COOL), (0, -26, GOLDL), (-7, -37, ROSEL), (7, -37, ROSEL))]
@prop('den', depth=8)
def den(c):
    """The best hiding place in the city."""
    c.dome(0, 9, 22, 22, SNOWY); [c.curve([(-21 + k * 2, 8 - k * 7), (0, 11 - k * 9), (21 - k * 2, 8 - k * 7)], SNOWY[2]) for k in (1, 2)]; c.fill(oval(0, 9, 8, 13) & (YY < 9), SNOWY[2]); c.fill(oval(0, 9, 6.4, 11) & (YY < 9), RIB[0]); c.r(-3, 2, 2, 2, GOLDL[4]); c.r(2, 2, 2, 2, GOLDL[4]); c.glowr(-3, 2, 7, 2, GOLDL[4]); limb(c, [(10, -12), (13, -24), (19, -28)], 1.6, .8, snow=False); drop(c, 20, -22, 2.4, 6, ROSEL)
# ---------------------------------------------------------------- the edge of the city
@prop('gate', depth=10)
def gate(c):
    """Two ribs that meet: walk right under."""
    for s in (-1, 1): limb(c, [(s * 52, 9), (s * 62, -30), (s * 46, -72), (s * 10, -92), (-s * 6, -84)], 8.5, 1.8); limb(c, [(s * 58, -40), (s * 70, -54), (s * 66, -68)], 3, 1); bead(c, s * 66, -71, 2.4, COOL); root(c, s * 52, 9, 13)
    for x, y, L in ((-26, -70, GOLDL), (-13, -66, ROSEL), (0, -62, GOLDL), (13, -66, COOL), (26, -70, GOLDL)): c.line(x, y - 16, x, y - 6, RIB[4]); drop(c, x, y, 3.4, 8, L)
def ribs(H_):
    def f(c):
        for i, h in enumerate(H_):
            x = -20 + i * 13; q = 1 if i % 2 else -1
            limb(c, [(x, 9), (x - q * 3, -h * .5), (x + q * 4, -h)], 4.2, 1.4); root(c, x, 9, 6)
        c.curve([(-21, 0), (0, 4), (20, 0)], RIB[3], 2)
    return f
prop('wall', depth=6)(ribs((24, 30, 22, 28))); prop('wallend', depth=6)(ribs((22, 14, 8, 4)))
@prop('column', depth=4)
def lonerib(c): limb(c, [(0, 9), (5, -18), (-3, -40), (6, -48)], 5, 1.4); bead(c, 7, -50, 2, COOL); root(c, 0, 9, 9)
@prop('blocks', depth=5)
def offcuts(c): limb(c, [(-22, 6), (-8, 0), (8, 4), (22, -2)], 4, 2.4); limb(c, [(-16, -2), (0, -8), (14, -4)], 3.4, 2); c.ball(14, 4, 7, 6, FROST, False); c.ball(-2, 5, 5, 4.4, MINT, False)
@prop('buoy', depth=3)
def buoy(c): drop(c, 0, -2, 7, 18, ROSEL); limb(c, [(0, -18), (3, -26), (-3, -28)], 1.6, .8, snow=False); m = oval(0, 5, 13, 4) & (YY > 3); c.fill(m, SNOWY[5]); c.fill(m & (YY > 6), COOL[3])
@prop('boat', depth=3)
def boat(c): m = polygon([(-25, -9), (-18, -4), (17, -4), (26, -14), (20, 4), (12, 8), (-13, 8), (-20, 2)]); c.fill(m, BLUSH[3]); c.fill(m & (YY > 3), BLUSH[2]); c.fill(m & (np.abs((XX + YY * .4) % 9) < 1), BLUSH[1]); c.fill(oval(0, -4, 16, 2.6), RIB[1]); c.fill(m & ~np.roll(m, 1, 0), WISP[5]); limb(c, [(-2, -4), (12, -14), (24, -20)], 1.2, 2.2, snow=False); q = oval(0, 8, 23, 3); c.fill(q & (YY > 7), SNOWY[5])
@prop('ship', depth=10)
def ship(c):
    """The Persevere: a hull like half a seed, and sails like held breath."""
    m = polygon([(-72, -24), (-58, -16), (48, -16), (74, -38), (66, -8), (48, 8), (-46, 8), (-62, -4)]); c.fill(m, PLUMP[3]); c.fill(m & (YY > -4), PLUMP[2]); c.fill(m & (np.abs((XX + YY * .5) % 14) < 1.2), PLUMP[1]); c.fill(m & ~np.roll(m, 2, 0), WISP[5]); thins(c, m, [(x, -7, 3, 3.4) for x in range(-44, 45, 22)], GOLDL, PLUMP)
    for x, h, R in ((-26, 86, FROST), (22, 74, MINT)):
        limb(c, [(x + 4, -14), (x + 10, -14 - h * .5), (x - 4, -14 - h)], 3.4, 1.4)
        for y, w, k in ((-24, 24, .30), (-24 - h * .42, 19, .30)): q = oval(x + 2, y - h * .17, w, h * k * .62); c.fill(q, R[4]); c.fill(q & (XX > x + 8), R[3]); c.fill(q & (np.abs((XX - x) % 9) < 1), R[2]); c.fill(q & ~np.roll(q, 2, 0), SNOWY[5]); c.fill(q & (XX > x + w * .7), R[2])
        bead(c, x - 4, -17 - h, 2.6, COOL)
    pod(c, -54, -48, -18, 24, LILAC, GOLDL, 5, 'bulb', 'one', None, hem=False); limb(c, [(70, -34), (80, -46), (74, -56)], 2.4, 1); drop(c, 73, -46, 3.4, 8, GOLDL); q = polygon([(-74, 6), (-58, 2), (-40, 7), (-20, 3), (4, 8), (24, 3), (42, 7), (60, 1), (74, 7), (62, 13), (-60, 13)]); c.fill(q, SNOWY[5]); c.fill(q & (YY > 8), COOL[4]); c.fill(q & (YY > 11), COOL[2])
@prop('hole', shadow=None)
def icehole(c): c.el(-2, 4, 15, 7, SNOWY[5]); c.el(-2, 4, 13, 5.6, TIDE[1]); c.fill(oval(-2, 6, 12, 4), TIDE[2]); limb(c, [(16, 9), (18, -10), (6, -20), (-2, -14)], 2, .8, snow=False); c.line(-2, -13, -3, 4, WISP[4]); bead(c, -3, 4, 1.6, GOLDL)
# ---------------------------------------------------------------- things people are in the middle of
def snowdrop(kind):
    """One a year: snow, in the shape of whoever they were at the time."""
    def f(c):
        def one(x, s, R, lean=0, dots=GOLDL):
            m = oval(x, 2, 9 * s, 8 * s) | oval(x + lean * .5, -9 * s, 7.4 * s, 8 * s) | polygon([(x + lean * .5 - 5 * s, -14 * s), (x + lean + 1, -26 * s), (x + lean + 4 * s, -27 * s), (x + lean * .5 + 6 * s, -13 * s)]); c.fill(m, SNOWY[4]); c.fill(m & (XX > x + 4 * s + lean * .4), SNOWY[3]); c.fill(m & (YY > 5), SNOWY[3]); X_ = round(x + lean * .5); y = round(-9 * s); c.el(X_, y, 4.6 * s, 3.8 * s, SNOWY[2]); [c.r(X_ + q, y - 1, 2 if s > .8 else 1, 2, RIB[0]) for q in (-3, 1)]; c.fill((np.abs(YY - round(-2 * s)) < 1.6) & (np.abs(XX - X_) < 6 * s), R[3]); c.r(X_ + 1, round(-2 * s), 3, 5, R[2])
        if kind == 'pair': one(-8, .72, BLUSH); one(8, .72, TIDE)
        else: one(0, {'tall': 1.1, 'small': .74, 'lean': 1, 'hat': 1}[kind], {'tall': PLUMP, 'small': GOLDL, 'lean': JADE, 'hat': TIDE}[kind], 7 if kind == 'lean' else 0)
        if kind == 'hat': bowl(c, 0, -24, 9, 7, DUSK, None)
    return f
for k in ('tall', 'small', 'lean', 'hat', 'pair'): prop('snowman_' + k)(snowdrop(k))
@prop('feast', depth=6)
def feast(c):
    """The top table: one long shell, laid for everybody."""
    m = oval(0, -4, 48, 16) & (YY >= -6); c.fill(oval(0, -6, 48, 5.6), WISP[5]); c.fill(oval(0, -5.6, 44, 4), DUSK[4]); m &= ~oval(0, -6, 48, 5.6); c.fill(m, BLUSH[3]); c.fill(m & (XX < -16), BLUSH[4]); c.fill(m & (XX > 20), BLUSH[2]); [c.curve([(x, 0), (x + 8, 5), (x + 16, 0)], WISP[5], 1) for x in range(-32, 24, 16)]
    for i, x in enumerate((-34, -20, 20, 34)): bowl(c, x, -9, 6, 4, (MINT, SKY, JADE, LILAC)[i], (GOLDL, COOL, ROSEL, GOLDL)[i])
    drop(c, -7, -12, 3, 9, GOLDL); drop(c, 7, -12, 3, 9, GOLDL); c.ball(0, -9, 4, 3, ROSEL, False)
@prop('cake', depth=4)
def cake(c):
    for y, w, R in ((4, 15, BLUSH), (-8, 11, WISP), (-19, 7, BLUSH)): c.ball(0, y, w, 7.4, R, False); c.fill(oval(0, y, w, 7.4) & (YY < y - 3 + np.sin(XX * 1.1)), SNOWY[5]); [c.el(x, y + 1, 1.2, 1.2, ROSEL[4]) for x in range(-round(w) + 4, round(w) - 2, 5)]
    drop(c, -3, -29, 2.4, 6, GOLDL); drop(c, 3, -29, 2.4, 6, ROSEL)
@prop('arch', depth=5)
def warch(c):
    for s in (-1, 1): limb(c, [(s * 18, 9), (s * 22, -20), (s * 6, -42), (-s * 7, -34)], 3, 1); root(c, s * 18, 9, 7)
    for i in range(13): a = math.pi * i / 12; x, y = -19 * math.cos(a), -14 - 26 * math.sin(a); c.el(x, y, 2.8, 2.8, (ROSEL, WISP, LILAC)[i % 3][3]); c.el(x - .6, y - .6, 1.4, 1.4, (ROSEL, WISP, LILAC)[i % 3][5])
def husk(h):
    def f(c): m = (oval(0, 8 - h * .5, 8, h * .55)) & (YY < 9); c.fill(m, SLATEP[3]); c.fill(m & (XX > 3), SLATEP[2]); c.fill(m & (XX < -4), SLATEP[4]); [c.fill(m & (np.abs(YY - y - XX * XX * .04) < .7), SLATEP[1]) for y in range(8 - round(h * .5), 7, 5)]; [c.r(x, round(8 - h * .75), 2, 1, COOL[3]) for x in (-3, 2)]; c.fill(m & ~np.roll(m, 2, 0), SNOWY[5])
    return f
prop('grave_tall', depth=3)(husk(26)); prop('grave_low', depth=3)(husk(17))
@prop('gauge', depth=3)
def gauge(c): limb(c, [(7, 9), (10, -12), (2, -26)], 2, 1, snow=False); m = polygon([(-10, -22), (8, -22), (2, 8), (-4, 8)]); c.fill(m, WISP[4]); c.fill(m & (XX > 1), WISP[3]); [c.r(-6 + k, -17 + k * 4, 8 - k * 2, 1, RIB[3]) for k in range(4)]; c.fill(oval(-1, -22, 9, 2.6), COOL[2])
@prop('telescope', depth=5)
def lookinghorn(c): limb(c, [(-2, 9), (-5, -6), (2, -14)], 2.6, 1.6, snow=False); [c.el(-12 + i, 0 - i * .95, 3 + i * .2, 3 + i * .2, (PLUMP if i % 5 else RIB)[3]) for i in range(30)]; c.el(18, -28, 9.6, 9.6, WISP[5]); c.el(18, -28, 7.6, 7.6, COOL[2]); c.el(16, -30, 3, 3, COOL[5]); c.glow(oval(18, -28, 7.6, 7.6), COOL[3]); root(c, -2, 9, 7)
@prop('well', depth=6)
def well(c):
    """A hole with a lip, and a warm draught."""
    c.el(0, 4, 22, 10, RIB[1]); c.el(0, 1, 22, 10, FROST[3]); c.fill(oval(0, 1, 22, 10) & (XX < -8), FROST[4]); c.el(0, -1, 18, 7.4, SNOWY[5]); c.el(0, -1, 14, 5.4, RIB[0]); c.fill(oval(0, 1.4, 10, 2.6), GOLDL[2]); c.fill(oval(0, 1.8, 6, 1.4), GOLDL[4]); c.glow(oval(0, 1.4, 10, 2.6), GOLDL[4]); limb(c, [(18, 6), (28, -18), (16, -40), (0, -38)], 3.6, 1.4); c.line(0, -36, 0, -12, WISP[4]); bowl(c, 0, -12, 6, 6, JADE, None); [bead(c, x, y, 1.2, GOLDL) for x, y in ((-7, -14), (6, -20), (-5, -26))]
@prop('steps', depth=4)
def upagain(c): c.ball(0, 4, 23, 24, FROST, False); c.a[YY > 10] = 0; m = oval(0, 8, 13, 18) & (YY < 10); c.fill(m, RIB[1]); [(c.el(0, 7 - k * 6, 10 - 2 * k, 2.6, WISP[5 - k]), c.el(0, 8 - k * 6, 10 - 2 * k, 1.6, FROST[3])) for k in range(3)]; drop(c, 0, -8, 2.4, 6, GOLDL); c.fill(oval(0, -17, 12, 4), SNOWY[4])
# ---------------------------------------------------------------- inside the Assembly Rooms
@prop('ballwindow', shadow=None)
def thin(c): m = oval(0, -12, 15, 21); c.fill(oval(0, -12, 18, 24), LILAC[3]); c.fill(oval(0, -12, 16.4, 22.4), LILAC[5]); c.fill(m, RIB[2]); c.fill(m & (YY > -6), RIB[3]); c.fill(m & (YY > 2), SNOWY[3]); [c.p(x, y, SNOWY[5]) for x, y in ((-6, -24), (4, -27), (8, -17), (-9, -14), (0, -19))]; c.el(5, -15, 2.4, 2.4, ROSEL[3])
@prop('music', depth=4)
def horn(c):
    """A shell that remembers a tune. Most of it."""
    limb(c, [(-2, 9), (-6, -4), (2, -10)], 3.4, 2); [c.el(4 + i * .5, -10 - i, 2.4 + i * .42, 2 + i * .34, (BLUSH if i % 4 else PLUMP)[3]) for i in range(22)]; c.el(14, -32, 14, 10, BLUSH[5]); c.el(14, -32, 11.6, 7.8, INNER[1]); c.el(14, -31, 7, 4.6, ROSEL[2]); c.el(14, -30, 3.4, 2.2, ROSEL[4]); c.glow(oval(14, -31, 7, 4.6), ROSEL[3]); root(c, -2, 9, 8)
@prop('candles', depth=3)
def fronds(c): [(limb(c, [(0, 8), (s * 4, -12), (s * 12, -24)], 2.2, .9, snow=False), drop(c, s * 12, -28, 3, 8, L)) for s, L in ((-1, GOLDL), (1, ROSEL))]; limb(c, [(0, 8), (1, -16), (0, -32)], 2.4, .9, snow=False); drop(c, 0, -36, 3.6, 9, GOLDL); root(c, 0, 8, 7); c.light(0, -26, 3, 'win')
@prop('chairs', depth=3)
def threebowls(c): [bowl(c, x, 0, 8, 9, R, None) for x, R in ((-16, LILAC), (0, MINT), (16, LILAC))]
@prop('dancefloor', shadow=None, outline=False)
def dancefloor(c):
    c.el(0, -48, 118, 58, PLUMP[1]); 
    for i, (w, L) in enumerate(((114, DUSK[2]), (100, PLUMP[2]), (84, DUSK[2]), (66, PLUMP[2]), (46, DUSK[3]), (26, ROSEL[1]), (12, GOLDL[3]))): c.el(0, -48, w, w * .49, L); c.fill(oval(0, -48, w, w * .49) & ~oval(0, -47, w - 1, w * .49 - .6) & (YY < -48), LILAC[3])
@prop('mouth', shadow=None)
def wayout(c): slit(c, 0, 9, 9, 26, GOLDL, LILAC)
