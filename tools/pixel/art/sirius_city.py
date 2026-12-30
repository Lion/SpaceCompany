"""
Everything you can walk into in Brightspire, blown in glass (sirius_glass.py). From the top of the river to
the bottom: the Kilns are hot (amber and coral), the High Street is every colour at once, the Hearth is
grand, Dazzle Row is tall and pale, and the Dimmings are violet, aqua and shade.
"""
from sirius_glass import *
from seafront import word
from nature import stone

ROSE = ramp('5a1450', '96307c', 'd050a0', 'f47cc0', 'ffb0dc', 'ffe4f2'); SKY = ramp('1c2f78', '2f5cb4', '4a90e4', '7cbcfa', 'b4e0ff', 'f2fbff'); PEARLY = ramp('5c5a92', '8a8cc4', 'b4bce6', 'd6e0f8', 'eef4ff', 'ffffff'); SMOKE = ramp('2c2848', '4c4870', '74709a', '9c9abe', 'c4c4dc', 'eeeef8'); INKY = ramp('0e0828', '1a1044', '2e1f66', '463290', '6a54bc', 'a894ec')
def b_(name, w, *cols, throw=None, **k):
    """w: how many tiles wide. cols: what it throws on the ground, left to right"""
    n = len(cols); return piece(name, [(-w * 12 + (i + .5) * w * 24 / n + 7, 11 + i % 2, w * 24 / n * .8, 5, R) for i, R in enumerate(cols)], **k)
def sparks(c, *P): [bead(c, x, y, r, HOT) for x, y, r in P]

# ---------------------------------------------------------------- the shapes a home can take. Each has somewhere to keep its shade
def curl(c, R, R2, k=1.05, s=1):
    P = [(-8, -4, 19), (-15, -22, 15.5), (-13, -42, 11.5), (1, -57, 8.6), (18, -55, 6.6), (25, -42, 5), (19, -32, 3.4), (12, -34, 1.8)]; lay(c, [(s * x * k, y * k, r * k) for x, y, r in P], R); lay(c, [(-2 * s, 4, 8), (14 * s, 3, 9), (27 * s, 6, 4)], R2, 3, .8); pearl(c, s * 7 * k, -40 * k, 6.4 * k); mouth(c, -9 * s, 7, 14, 24, AMBER, 2 * s)
def pod(c, R, R2, up=56, s=1): lay(c, [(-14 * s, 3, 8), (12 * s, 2, 10), (24 * s, 6, 4)], R2, 3, .8); lay(c, [(0, 0, 18), (0, -14, 19), (2 * s, -34, 9), (3 * s, -46, 12), (3 * s, -up, 13), (7 * s, -up - 16, 3), (14 * s, -up - 20, 1.8)], R); [pearl(c, *q) for q in ((2 * s, -up + 11, 5), (6 * s, -up + 1, 3.6), (4 * s, -up - 7, 2.4))]; mouth(c, 0, 7, 14, 23, AMBER, 2 * s); sparks(c, (15 * s, -up - 21, 1.8))
def loop(c, R, R2, k=1.): lay(c, [(-14 * k, 2, 12), (-18 * k, -18, 10), (-14 * k, -40, 7.6), (0, -51 * k, 6.6), (14 * k, -40, 7.6), (18 * k, -18, 10), (14 * k, 2, 12)], R, 3); c.line(0, -44, 0, -36, HOT[4]); pearl(c, 0, -29, 7); lay(c, [(-14, 1, 9), (0, -3, 12), (14, 1, 9)], R2, 3); mouth(c, 0, 7, 14, 19, HOT, -2)
def bubbles(c, R, R2, s=1): lay(c, [(15 * s, -4, 13), (16 * s, -8, 12.5)], R2); lay(c, [(4 * s, -44, 11), (5 * s, -46, 10.5)], R2, 3); lay(c, [(-5 * s, -8, 20), (-5 * s, -14, 19)], R, 5); pearl(c, 5 * s, -45, 5.4); lay(c, [(20 * s, -26, 5), (20 * s, -27, 4.6)], R, 2); mouth(c, -7 * s, 7, 15, 24, AMBER, 2 * s); sparks(c, (22 * s, -40, 1.8), (-12 * s, -40, 1.4))
def twist(c, R, R2, s=1): lay(c, [(-16 * s, 4, 7), (2 * s, 2, 10), (20 * s, 5, 6)], R2, 3, .8); lay(c, [(3 * s, 0, 18), (-7 * s, -17, 14), (8 * s, -33, 11), (-6 * s, -49, 8.4), (6 * s, -63, 5), (0, -76, 1.6)], R); [pearl(c, x * s, y, r) for x, y, r in ((8, -33, 4.6), (-5, -48, 3.4))]; mouth(c, 3 * s, 7, 14, 21, AMBER, -2 * s); sparks(c, (0, -78, 2))
def fan(c, R, R2): [lay(c, p, q, 3) for p, q in (([(-6, 2, 8), (-16, -18, 9), (-26, -40, 5), (-31, -52, 1.6)], R2), ([(6, 2, 8), (16, -18, 9), (26, -40, 5), (31, -52, 1.6)], R2), ([(-3, 0, 12), (-8, -26, 9), (-11, -52, 5), (-12, -66, 1.6)], R), ([(3, 0, 12), (8, -26, 9), (11, -52, 5), (12, -66, 1.6)], R))]; pearl(c, 0, -46, 5.6); lay(c, [(-13, 2, 9), (0, -4, 13), (13, 2, 9)], R, 4); mouth(c, 0, 7, 14, 20, AMBER)
def drip(c, R, R2): lay(c, [(0, 0, 15), (0, -16, 12), (0, -32, 11)], R2); [lay(c, [(x, -34, 5), (x + 1, -34 + h, 3.4), (x + 1, -30 + h, 4)], R, 2) for x, h in ((-22, 14), (-13, 7), (15, 9), (23, 18))]; lay(c, [(-22, -36, 7), (-8, -42, 11), (8, -43, 11), (22, -36, 7)], R, 4); pearl(c, 1, -57, 6); mouth(c, 0, 7, 14, 23, AMBER)
def nest(c, R, R2): lay(c, [(-15, 3, 12), (-23, -16, 9), (-19, -38, 6), (-6, -53, 3.6), (6, -57, 1.6)], R); lay(c, [(15, 3, 12), (24, -14, 9), (22, -32, 6), (12, -44, 3.6), (2, -44, 1.6)], R2); pearl(c, 1, -30, 8); lay(c, [(-12, 2, 9), (0, -3, 13), (12, 2, 9)], R, 4); mouth(c, 0, 7, 14, 18, AMBER, 2)
def shell(c, R, R2, s=1): lay(c, [(-4 * s, -6, 21), (-6 * s, -20, 21)], R, 5); lay(c, [(20 * s, 2, 8), (15 * s, -24, 9), (2 * s, -40, 8), (-10 * s, -34, 6), (-12 * s, -24, 4.4), (-5 * s, -20, 2.4)], R2, 3); pearl(c, 1 * s, -26, 5.4); mouth(c, -5 * s, 7, 14, 17, AMBER, 2 * s)
KINDS = dict(curl=curl, pod=pod, loop=loop, bubbles=bubbles, twist=twist, fan=fan, drip=drip, nest=nest, shell=shell)
for i, (k, R, R2, a) in enumerate([
    ('curl', AMBER, CORAL, {}), ('bubbles', CORAL, AMBER, {}), ('twist', ROSE, AMBER, {}), ('nest', AMBER, ROSE, {}),            # hot, for up by the Kilns
    ('shell', LIME, AMBER, {}), ('drip', CORAL, LIME, {}), ('fan', LIME, ROSE, {}), ('pod', ROSE, LIME, dict(up=52)), ('loop', LIME, SKY, {}),       # in the middle
    ('fan', SKY, AQUA, {}), ('twist', AQUA, LIME, dict(s=-1)), ('nest', SKY, PEARLY, {}), ('bubbles', PEARLY, SKY, dict(s=-1)),
    ('drip', DUSK, AQUA, {}), ('curl', DUSK, SKY, dict(s=-1, k=.98)), ('shell', AQUA, DUSK, dict(s=-1)), ('pod', AQUA, INKY, dict(up=60, s=-1)), ('loop', INKY, DUSK, {}), ('fan', INKY, AQUA, {}), ('nest', DUSK, INKY, {})]):       # and cool, down by the Dimmings
    b_(f'v{i}', 3, R, R2)(lambda c, k=k, R=R, R2=R2, a=a: KINDS[k](c, R, R2, **a))

# ...and across the river, where everybody has gone their own way about it
for i, (k, R, R2, a) in enumerate([
    ('pod', CORAL, HOT, dict(up=58)), ('shell', ROSE, CORAL, {}), ('drip', AMBER, ROSE, {}), ('bubbles', LIME, ROSE, {}), ('curl', LIME, SKY, dict(k=1.)), ('nest', ROSE, LIME, {}), ('loop', CORAL, SKY, {}), ('twist', SKY, ROSE, {}),
    ('shell', PEARLY, ROSE, {}), ('fan', DUSK, ROSE, {}), ('pod', SKY, LIME, dict(up=48)), ('drip', PEARLY, SKY, {}), ('curl', AQUA, PEARLY, dict(s=-1)), ('bubbles', DUSK, AQUA, {}), ('twist', PEARLY, DUSK, {}), ('nest', AQUA, SKY, {}),
    ('loop', AQUA, LIME, {}), ('curl', ROSE, DUSK, dict(k=.96)), ('fan', CORAL, AMBER, {}), ('bubbles', AQUA, SKY, {}), ('shell', DUSK, SKY, {})]):
    b_(f'v{20 + i}', 3, R, R2)(lambda c, k=k, R=R, R2=R2, a=a: KINDS[k](c, R, R2, **a))

# ---------------------------------------------------------------- terraces: one pour, eight tiles long, and each family has blown its own part of it
def terrace(name, base, units, strings=()):
    @b_(name, 8, *[u[2] for u in units])
    def f(c):
        glass(c, pull([(-97, 4, 5), (-60, -1, 11), (0, 0, 12), (60, -1, 11), (97, 4, 5)]) & (YY < 9), base, 3); lay_ = []
        for x, k, R, h in sorted(units, key=lambda u: -u[3]):
            T = lambda P: [(x + a, y * h, r) for a, y, r in P]; d = []
            if k == 'pod': lay(c, T([(0, 0, 16), (0, -14, 17), (2, -32, 8), (3, -44, 11), (3, -56, 12), (6, -71, 3), (12, -75, 1.8)]), R); d = [(2, -45, 4.6), (5, -55, 3.4), (4, -63, 2.4)]
            if k in 'cC': s = 1 if k == 'c' else -1; lay(c, T([(-7 * s, -4, 16), (-12 * s, -22, 13), (-10 * s, -40, 9.6), (2 * s, -53, 7), (15 * s, -50, 5.4), (20 * s, -39, 4), (14 * s, -31, 2.4)]), R); d = [(6 * s, -37, 5.6)]
            if k == 'loop': lay(c, T([(-12, 2, 11), (-15, -18, 9), (-11, -37, 7), (0, -46, 6), (11, -37, 7), (15, -18, 9), (12, 2, 11)]), R, 3); lay(c, T([(-10, 1, 8), (0, -2, 10), (10, 1, 8)]), R, 3); d = [(0, -27, 5.8)]
            if k == 'bub': lay(c, T([(1, 0, 17), (0, -12, 18)]), R, 5); lay(c, T([(-6, -38, 10), (-6, -40, 9)]), R, 3); lay(c, T([(9, -35, 6), (9, -36, 5.6)]), R, 2); d = [(-6, -39, 4.6)]
            if k == 'twist': lay(c, T([(2, 0, 16), (-5, -16, 13), (6, -31, 9.6), (-5, -46, 7), (4, -58, 4), (0, -69, 1.5)]), R); d = [(6, -30, 4)]
            if k == 'drip': lay(c, T([(0, 0, 15), (0, -16, 12), (0, -30, 10)]), R); [lay(c, T([(a, -33, 4.4), (a, -22 + abs(a) * -.2, 3)]), R, 2) for a in (-17, 17)]; lay(c, T([(-16, -35, 6), (0, -41, 10), (16, -35, 6)]), R); d = [(0, -54, 4.8)]
            if k == 'horn': lay(c, T([(-8, 0, 15), (-13, -22, 10), (-9, -44, 6), (2, -60, 2)]), R); lay(c, T([(9, 0, 13), (14, -18, 9), (11, -36, 5), (3, -46, 1.8)]), R); d = [(1, -28, 5.4)]
            [pearl(c, x + a, y * h, r) for a, y, r in d]
        for a, b, y in strings: c.curve([(a, y), ((a + b) / 2, y + 18), (b, y - 6)], base[4]); [bead(c, round(a + (b - a) * t), round((1 - t) ** 2 * y + 2 * t * (1 - t) * (y + 18) + t * t * (y - 6)) + 3, 2.2, SHADE) for t in (.3, .5, .7)]
        for x, k, R, h in units: mouth(c, x + {'c': -7, 'C': 7, 'twist': 2}.get(k, 0), 7, 13, 20, HOT if R in (AMBER, CORAL) else AMBER, -2 if k == 'C' else 2)
    return f
terrace('t0', INKY, [(-76, 'c', DUSK, .95), (-38, 'drip', INKY, 1.05), (0, 'pod', AQUA, .95), (38, 'loop', DUSK, 1.05), (76, 'C', INKY, 1.)], [(-34, 4, -54)])
terrace('t1', AQUA, [(-76, 'horn', INKY, 1.), (-38, 'bub', AQUA, 1.1), (0, 'c', DUSK, 1.15), (38, 'twist', SKY, 1.), (76, 'bub', DUSK, .95)])
terrace('t2', SKY, [(-76, 'twist', PEARLY, 1.15), (-38, 'pod', SKY, 1.1), (0, 'loop', AQUA, 1.1), (38, 'pod', PEARLY, 1.25), (76, 'horn', SKY, 1.1)], [(-36, 38, -72)])
terrace('t3', LIME, [(-76, 'bub', LIME, 1.05), (-38, 'horn', ROSE, 1.05), (0, 'drip', SKY, 1.1), (38, 'C', LIME, 1.1), (76, 'pod', CORAL, .95)])
terrace('t4', ROSE, [(-76, 'pod', AMBER, 1.), (-38, 'C', LIME, 1.05), (0, 'twist', ROSE, 1.1), (38, 'bub', CORAL, 1.15), (76, 'loop', AMBER, .95)], [(-72, -6, -66)])
terrace('t5', CORAL, [(-76, 'drip', AMBER, 1.), (-38, 'twist', CORAL, 1.05), (0, 'horn', AMBER, 1.15), (38, 'c', ROSE, 1.05), (76, 'bub', AMBER, 1.)])
terrace('t6', AMBER, [(-76, 'c', CORAL, 1.05), (-38, 'bub', AMBER, 1.), (0, 'C', ROSE, 1.), (38, 'drip', CORAL, 1.15), (76, 'twist', AMBER, 1.)], [(0, 40, -50)])

# ---------------------------------------------------------------- shops: what they sell goes round over the top, and the lip turns down into a counter
W5 = [WHITE[2]] * 2 + [WHITE[3], WHITE[4], WHITE[5], WHITE[5]]
WARE = dict(
  bucket=lambda c, x, y: (c.poly([(x - 5, y - 4), (x + 5, y - 4), (x + 3, y + 5), (x - 3, y + 5)], CORAL[2]), c.poly([(x - 5, y - 4), (x, y - 4), (x, y + 5), (x - 3, y + 5)], CORAL[3]), c.r(x - 5, y - 5, 10, 2, HOT[4])),
  steak=lambda c, x, y: (c.el(x, y, 7, 4.4, CORAL[1]), c.el(x, y - 1, 6, 3.4, CORAL[2]), c.el(x - 2, y - 2, 2, 1.2, CREAM[5])),
  candle=lambda c, x, y: (c.r(x - 2, y - 3, 5, 9, CREAM[4]), c.r(x - 2, y - 3, 2, 9, WHITE[5]), c.r(x, y - 6, 1, 3, HOT[2]), c.r(x - 1, y - 8, 3, 3, HOT[4])),
  specs=lambda c, x, y: (c.el(x - 4, y, 4, 3.4, INKY[0]), c.el(x + 5, y, 4, 3.4, INKY[0]), c.r(x - 7, y - 3, 15, 1, HOT[4]), c.r(x - 6, y - 1, 2, 1, INKY[5]), c.r(x + 3, y - 1, 2, 1, INKY[5])),
  suit=lambda c, x, y: (c.poly([(x - 6, y - 5), (x + 6, y - 5), (x + 4, y + 6), (x - 4, y + 6)], SKY[2]), c.poly([(x - 2, y - 5), (x + 2, y - 5), (x, y + 1)], WHITE[5]), c.r(x - 6, y - 5, 3, 3, SKY[4]), c.r(x + 3, y - 5, 3, 3, SKY[1])),
  flame=lambda c, x, y: (c.poly([(x - 4, y + 4), (x - 3, y - 2), (x + 1, y - 8), (x + 4, y), (x + 3, y + 5)], LIME[3]), c.poly([(x - 2, y + 4), (x, y - 3), (x + 2, y + 4)], LIME[5])),
  loaf=lambda c, x, y: (c.el(x, y, 7, 5, AMBER[1]), c.el(x, y - 1, 6.4, 4.2, AMBER[2]), c.el(x - 1, y - 2, 4, 2, AMBER[4]), c.line(x - 2, y - 3, x, y + 1, AMBER[1])),
  tea=lambda c, x, y: (c.el(x, y + 1, 6, 4.6, WHITE[4]), c.r(x - 6, y - 3, 12, 3, WHITE[5]), c.el(x, y - 3, 5, 1.6, AMBER[2]), c.r(x - 1, y - 8, 1, 3, WHITE[4]), c.r(x + 1, y - 10, 1, 3, WHITE[4])),
  mirror=lambda c, x, y: (c.el(x, y, 5, 7, HOT[3]), c.el(x, y, 3.8, 5.8, SKY[4]), c.line(x - 2, y + 2, x + 2, y - 3, WHITE[5], 2)),
  snip=lambda c, x, y: (c.line(x - 4, y - 6, x + 3, y + 3, WHITE[5], 2), c.line(x + 4, y - 6, x - 3, y + 3, WHITE[3], 2), c.el(x - 4, y + 5, 2.6, 2.6, ROSE[2]), c.el(x + 4, y + 5, 2.6, 2.6, ROSE[2])),
  gold=lambda c, x, y: (c.poly([(x - 7, y + 4), (x - 5, y - 3), (x, y - 6), (x + 5, y - 2), (x + 7, y + 4)], AMBER[3]), c.poly([(x - 7, y + 4), (x - 5, y - 3), (x, y - 6), (x - 1, y + 4)], HOT[4])))
def shop(name, form, R, R2, lip, ware, w=3):
    @b_(name, w, R, lip, R2)
    def f(c):
        top = dict(bloom=-64, shell=-66, goblet=-72, horn=-68, clam=-58)[form]; ring(c, 0, top, 32, 9, HOT, 3, True, False); spots = [(-27, 2), (-15, -7), (0, -9), (15, -7), (27, 2)]
        for x, y in spots: o = C(); WARE[ware](o, x, top + y - 4); c.put(edged(c, o, INKY)); c.glow(oval(x, top + y - 4, 7, 7), HOT[4])
        if form == 'bloom': [lay(c, [(x * .55, 2, 11), (x * .8, -16, 12), (x + l * .2, -32, 9), (x + l, -44, 5), (x + l * 1.5, -40, 2.6)], q) for x, q, l in ((-26, R, -8), (26, R, 8), (-13, R2, -5), (14, R2, 6))]; lay(c, [(0, 2, 17), (0, -16, 18), (0, -32, 13), (0, -45, 5), (1, -52, 2)], R)
        if form == 'shell': [lay(c, [(x * .4, 4, 10), (x * .9, -20, 9), (x, -38 + abs(x) * .4, 7), (x * 1.02, -46 + abs(x) * .5, 5)], q, 3) for x, q in ((-29, R), (29, R), (-20, R2), (20, R2), (-10, R), (10, R))]; lay(c, [(0, 2, 14), (0, -20, 13), (0, -42, 9), (0, -50, 6)], R2)
        if form == 'goblet': lay(c, [(0, 0, 18), (0, -14, 17), (0, -28, 8), (0, -36, 6)], R); lay(c, [(-28, -56, 3), (-20, -44, 8), (0, -38, 9), (20, -44, 8), (28, -56, 3)], R2, 3); lay(c, [(-14, 0, 9), (-24, -12, 6), (-28, -24, 3), (-24, -30, 1.6)], R2, 3); lay(c, [(14, 0, 9), (24, -12, 6), (28, -24, 3), (24, -30, 1.6)], R2, 3); lay(c, [(0, 2, 16), (0, -12, 15), (0, -24, 8)], R)
        if form == 'horn': lay(c, [(4, 0, 20), (-10, -18, 17), (-16, -36, 11), (-6, -52, 6), (8, -54, 3)], R); lay(c, [(18, 2, 12), (25, -14, 9), (23, -32, 6), (12, -42, 2)], R2, 3); lay(c, [(-24, 3, 7), (-31, -12, 5), (-32, -28, 2)], R2, 2); lay(c, [(0, 2, 15), (0, -12, 15)], R)
        if form == 'clam': lay(c, [(-28, -30, 5), (-18, -40, 9), (0, -46, 11), (18, -40, 9), (28, -30, 5)], R, 4); c.fill(pull([(-24, -26, 5), (0, -30, 9), (24, -26, 5)], .8), SHADE[1]); [pearl(c, x, -28, 3) for x in (-16, 16)]; lay(c, [(-26, -4, 8), (-14, -8, 13), (0, -10, 16), (14, -8, 13), (26, -4, 8)], R2, 4)
        mouth(c, 0, 2, 15, 26, HOT if R not in (AMBER,) else LIME, 2); m = pull([(-37, -3, 3), (-24, 3, 5), (0, 6, 5.6), (24, 3, 5), (37, -3, 3)]) & (YY < 10); o = C(); glass(o, m & ~rect(-8, -20, 16, 40), lip, 2); c.put(edged(c, o, lip))
        for i, (x, y) in enumerate(((-31, -7), (-22, -4), (-14, -2), (15, -2), (23, -4), (32, -7))): bead(c, x, y - 2, 2.8, (CORAL, SKY, AMBER, LIME, ROSE, AQUA)[(i + len(name)) % 6])
    return f
shop('wick', 'bloom', LIME, AMBER, ROSE, 'flame'); shop('rare', 'clam', CORAL, AMBER, LIME, 'steak'); shop('candles', 'goblet', DUSK, ROSE, AMBER, 'candle'); shop('buckets', 'horn', AMBER, CORAL, AQUA, 'bucket'); shop('bank', 'goblet', AMBER, LIME, CORAL, 'gold')
shop('shades', 'shell', SKY, PEARLY, AMBER, 'specs'); shop('mirrors', 'clam', PEARLY, SKY, ROSE, 'mirror'); shop('tailor', 'horn', AQUA, SKY, CORAL, 'suit'); shop('trims', 'bloom', ROSE, PEARLY, SKY, 'snip'); shop('tea', 'goblet', CORAL, ROSE, SKY, 'tea')
@b_('bakery', 4, DUSK, AMBER, DUSK)
def bakery(c):                                     # half a spaceship, and the city has grown over the join
    ring(c, 0, -64, 34, 9, HOT, 3, True, False); [WARE['loaf'](c, x, -66 + y) for x, y in ((-28, 1), (-14, -7), (2, -9), (17, -6), (30, 2))]
    m = polygon([(-42, 8), (-46, -12), (-38, -30), (-16, -40), (16, -40), (36, -32), (46, -20), (43, 8)]); c.fill(m, PURPLE[3]); c.fill(m & (YY < -24 + XX * .12) & (XX < 26), PURPLE[4]); c.fill(m & (YY > -8), PURPLE[2]); c.fill(m & (XX > 32), PURPLE[2]); c.rivets(-38, -21, 76, 12, PURPLE); [c.fill(m & (np.abs(XX - x) < .6), PURPLE[1]) for x in (-28, 28)]
    lay(c, [(-44, 4, 8), (-34, -14, 7), (-38, -34, 4), (-30, -48, 1.8)], AMBER, 3); lay(c, [(44, 4, 8), (36, -18, 7), (40, -38, 4), (30, -52, 1.8)], CORAL, 3); lay(c, [(0, 2, 17), (0, -16, 16), (0, -34, 10), (2, -48, 3)], AMBER, 4); [c.el(x, -26, 4, 4, HOT[3]) or c.el(x, -26, 3, 3, TEAL[2]) or c.r(x - 2, -28, 2, 1, TEAL[5]) for x in (-24, 24)]
    mouth(c, 0, 2, 16, 27, LIME); m = pull([(-46, -3, 3), (-28, 3, 5), (0, 6, 5.6), (28, 3, 5), (46, -3, 3)]) & (YY < 10) & ~rect(-8, -20, 16, 40); o = C(); glass(o, m, LIME, 2); c.put(edged(c, o, LIME)); [WARE['loaf'](c, x, y) for x, y in ((-34, -5), (-20, -3), (20, -3), (34, -5))]; c.smoke(2, -52, 1)

# ---------------------------------------------------------------- round the Hearth
@b_('temple', 4, AMBER, CORAL, AMBER)
def temple(c):                                     # the Spire of Dawn: three strands wound round each other, and the first light of both mornings on the tip
    for s, R in ((0, CORAL), (2.1, AMBER), (4.2, ROSE)): pts = [(math.sin(s + i * .62) * (24 - i * 1.7), 2 - i * 9.4, 11 - i * .72) for i in range(14)]; lay(c, pts, R, 3)
    lay(c, [(-34, 5, 6), (-16, 1, 11), (0, -2, 15), (16, 1, 11), (34, 5, 6)], AMBER, 4); mouth(c, 0, 7, 18, 27, HOT, 2); bead(c, 0, -132, 7, HOT); ring(c, 0, -132, 15, 5, AMBER, 2); sparks(c, (-14, -118, 2), (15, -110, 2), (-22, -92, 1.6), (22, -80, 1.6))
@b_('mayor', 6, CORAL, AMBER, LIME, AQUA, DUSK)
def assembly(c):                                   # three lenses, holding each other up by arguing, round a thread of light
    def lens(x, y, rx, ry, R, tilt):
        k = (YY + .5 - y - (XX - x) * tilt); m = ((XX + .5 - x) / rx) ** 2 + (k / ry) ** 2 <= 1; under = ((XX + .5 - x) / rx) ** 2 + ((k - ry * .5) / (ry * .9)) ** 2 <= 1; c.fill(under & ~m, R[1]); c.fill(under & ~m & roll(m, 0, 2), R[2]); c.fill(m, R[3]); c.fill(m & (((XX - x + 4) / (rx * .72)) ** 2 + ((k + 1) / (ry * .6)) ** 2 <= 1), R[4]); c.fill(m & (((XX - x + 6) / (rx * .4)) ** 2 + ((k + 1.6) / (ry * .3)) ** 2 <= 1), R[5]); c.fill(m & ~roll(m, 1, 1), R[5]); c.fill(m & ~roll(m, 0, -2) & (XX > x), R[2]); c.glow(m, R[4])
    [lay(c, [(x * 1.35, 4, 8), (x * 1.2, -8, 6), (x + l * .4, -20, 4), (x * .55, -30, 2.4)], DUSK, 3) for x, l in ((-40, 12), (40, -12))]; lay(c, [(0, 0, 21), (0, -14, 19), (0, -27, 12), (0, -36, 5)], DUSK); mouth(c, 0, 7, 17, 27, HOT)
    for y, h in ((-120, 88),): c.r(-1, y, 3, h, HOT[4]); c.r(0, y, 1, h, HOT[5])
    lens(1, -38, 66, 11, AQUA, .10); c.r(-1, -62, 3, 16, HOT[4]); c.r(0, -62, 1, 16, HOT[5]); lens(-4, -66, 50, 9, LIME, -.14); c.r(-1, -88, 3, 14, HOT[4]); c.r(0, -88, 1, 14, HOT[5]); lens(4, -92, 34, 7, CORAL, .16); c.r(-1, -118, 3, 20, HOT[4]); c.r(0, -118, 1, 20, HOT[5]); bead(c, 0, -121, 5, HOT); [bead(c, x, y, r, R) for x, y, r, R in ((-56, -58, 2.4, AQUA), (50, -76, 2.4, LIME), (-36, -84, 1.8, CORAL), (32, -110, 1.8, CORAL))]
    c.curve([(-58, -26), (0, -10), (58, -22)], CORAL[2], 3); c.curve([(-58, -27), (0, -11), (58, -23)], CORAL[4]); c.el(0, -16, 4, 3, CORAL[3]); lay(c, [(-3, -18, 3), (-12, -24, 4), (-15, -16, 2)], CORAL, 1); c.el(9, -21, 3, 2.4, INKY[1])       # (his ribbon, singed at one end)
@b_('hotel', 3, SKY, PEARLY, SKY)
def hotel(c):                                      # a stack of bubbles with a letter in each. One of them has gone pop
    lay(c, [(-26, 4, 8), (-29, -30, 5), (-26, -66, 3.4), (-18, -96, 1.8)], SKY, 3); lay(c, [(26, 4, 8), (29, -24, 5), (27, -56, 3.4), (20, -82, 1.8)], SKY, 3); lay(c, [(0, 0, 20), (0, -14, 19)], PEARLY, 5)
    for y, ch in ((-43, 'L'), (-62, 'E'), (-81, None), (-100, 'O'), (-119, 'H')):
        if ch: lay(c, [(0, y, 11.5), (0, y - 1, 11)], SKY if ch in 'LO' else PEARLY, 3); c.fill(oval(.5, y + .5, 7, 7), INKY[0]); w = C(); word(w, 0, y - 2, ch, ROSE[4]); c.put(w); c.glow(oval(0, y, 6, 6) & (c.a[..., 0] == ROSE[4][0]), ROSE[4])
        else: [c.line(math.cos(a) * 7, y + math.sin(a) * 7, math.cos(a) * 11, y + math.sin(a) * 11, PEARLY[3]) for a in np.arange(0, 6.2, .9)]; c.line(0, y - 9, 0, y + 9, HOT[3])
    mouth(c, 0, 7, 15, 23, AMBER)
@b_('library', 4, SMOKE, LIME, SMOKE)
def library(c):                                    # the one thing in town that isn't glass: slabs of rock, standing about like books somebody's halfway through
    for x, w, h, l, k in ((-34, 13, 50, -8, 3), (33, 13, 54, 9, 3), (-20, 14, 72, -5, 4), (20, 14, 66, 6, 4)):
        m = polygon([(x - w / 2, 8), (x - w / 2 + l, -h), (x + w / 2 + l, -h - 5), (x + w / 2, 8)]); c.fill(m, STONE[k - 1]); c.fill(m & ~roll(m, w // 2, 0), STONE[k]); c.fill(m & ~roll(m, 2, 1), STONE[5]); c.fill(m & ~roll(m, -2, 0), STONE[1]); [c.line(x - w / 2 + 3 + l * t, -h * t, x + w / 2 - 4 + l * t, -h * t - 1, STONE[1]) for t in np.arange(.25, .9, .11)]
    m = polygon([(-15, 8), (-17, -44), (0, -52), (17, -46), (15, 8)]); c.fill(m, STONE[3]); c.fill(m & (XX < -4), STONE[4]); c.fill(m & ~roll(m, 2, 1), STONE[5]); c.fill(m & ~roll(m, -3, 0), STONE[2]); [c.line(-10, y, 9, y - 1, STONE[1]) for y in (-40, -35)]; lay(c, [(-42, 5, 4), (-14, 4, 6), (14, 4, 6), (42, 5, 4)], LIME, 2, .8); mouth(c, 0, 7, 16, 28, LIME)
@b_('theatre', 5, CORAL, ROSE, AMBER, ROSE)
def theatre(c):                                    # the Grand Finale: it goes off, over and over, without moving
    for i, a in enumerate(np.linspace(.32, math.pi - .32, 9)): L = 92 - abs(i - 4) * 7; R = (CORAL, ROSE, AMBER)[i % 3]; x, y = math.cos(a), -math.sin(a); lay(c, [(x * 16, 2 + y * 6, 9), (x * L * .5, y * L * .5, 8), (x * L * .86, y * L * .9, 4), (x * L * .98, y * L + 6, 1.6)], R, 3); bead(c, round(x * L), round(y * L) + 4, 2.6, HOT)
    lay(c, [(-52, 5, 5), (-30, -1, 12), (0, -8, 22), (30, -1, 12), (52, 5, 5)], ROSE, 5); lay(c, [(-36, 3, 7), (-26, -18, 5), (-12, -32, 3)], AMBER, 2); lay(c, [(36, 3, 7), (26, -18, 5), (12, -32, 3)], AMBER, 2); mouth(c, 0, 7, 22, 34, HOT, 3)
@b_('constable', 3, SKY, SKY)
def constable(c):                                  # clear all the way through, so that he can keep an eye on everybody
    m = pull([(0, -8, 26), (0, -20, 26)]) & (YY < 9); c.fill(m, SKY[4]); c.fill(shrink(m, 4), SKY[5]); c.fill(m & ~shrink(m, 3) & (XX > 0), SKY[2]); c.fill(m & ~roll(m, 2, 2), WHITE[5]); [c.fill(oval(x, y, r, r), SKY[4]) for x, y, r in ((9, -30, 4), (14, -22, 2))]; pearl(c, -10, -30, 4); c.curve([(-14, -40), (-17, -30), (-15, -20)], WHITE[5], 3)
    lay(c, [(-24, 5, 5), (0, 2, 7), (24, 5, 5)], SKY, 2, .8); c.r(-1, -58, 3, 14, HOT[4]); bead(c, 0, -62, 6, SKY); ring(c, 0, -62, 12, 4, SKY, 2); mouth(c, 0, 7, 15, 23, HOT)

# ---------------------------------------------------------------- Dazzle Row
@b_('corona', 3, PEARLY, ROSE, DUSK)
def corona(c):                                     # as tall as it can be, with a crown on
    lay(c, [(-20, 5, 8), (0, 2, 13), (20, 5, 8)], ROSE, 3, .8); lay(c, [(0, 0, 18), (0, -26, 12), (0, -56, 9), (0, -80, 13)], DUSK, 4)
    for x, l, h, R in ((-12, -13, 28, ROSE), (12, 13, 28, ROSE), (-6, -6, 38, PEARLY), (6, 6, 38, PEARLY), (0, 0, 46, ROSE)): lay(c, [(x, -78, 6), (x + l * .7, -80 - h * .5, 4), (x + l, -80 - h, 1.4)], R, 2); bead(c, x + l, -82 - h, 2.4, HOT)
    ring(c, 0, -76, 22, 6, HOT, 3); [pearl(c, 0, y, r) for y, r in ((-62, 4), (-50, 3), (-40, 2.4))]; mouth(c, 0, 7, 15, 25, AMBER)
@b_('number3', 3, ROSE, CORAL)
def number3(c):                                    # two curls, nose to nose. One pearl, and an empty place for another
    for s, R in ((-1, ROSE), (1, CORAL)): lay(c, [(s * 14, 1, 13), (s * 23, -18, 9.6), (s * 24, -40, 7), (s * 14, -56, 5.4), (s * 4, -50, 4), (s * 5, -41, 2)], R, 3)
    pearl(c, -12, -36, 5.6); m = oval(12.5, -35.5, 5.6, 5.6); c.fill(m & ~oval(12.5, -35.5, 4.4, 4.4), CORAL[4]); lay(c, [(-14, 3, 8), (0, -2, 13), (14, 3, 8)], ROSE, 4); mouth(c, 0, 7, 14, 19, AMBER)
@b_('observatory', 4, SKY, DUSK, LIME)
def observatory(c):                                # a big soft eye, looking at a small yellow star
    lay(c, [(-34, 5, 7), (-10, 0, 14), (14, 0, 14), (34, 5, 7)], DUSK, 4); lay(c, [(-14, 0, 17), (-20, -26, 11), (-10, -48, 8), (6, -60, 7)], SKY, 4); lay(c, [(24, 3, 8), (32, -16, 4), (26, -32, 2)], LIME, 2)
    for k, (R, r) in enumerate(((DUSK, 24), (SKY, 19), (PEARLY, 14))): m = polygon([(14 + math.cos(a) * r * .62 - math.sin(a) * r * .5, -74 + math.sin(a) * r * .8 + math.cos(a) * r * .0) for a in np.arange(0, 6.28, .2)]); o = C(); glass(o, m, R, 3); c.put(edged(c, o, R))
    pearl(c, 16, -76, 7); c.line(24, -84, 40, -98, HOT[4]); bead(c, 42, -100, 3, HOT); mouth(c, -12, 7, 16, 25, AMBER)

# ---------------------------------------------------------------- the Dimmings
@b_('snuffers', 5, INKY, DUSK, INKY)
def snuffers(c):                                   # the pub: an enormous bell of shade, let down over the drinkers
    lay(c, [(-52, 5, 5), (-26, 1, 10), (0, 0, 12), (26, 1, 10), (52, 5, 5)], DUSK, 3); o = C(); m = pull([(0, -18, 40), (0, -26, 36), (0, -42, 22), (0, -56, 12), (0, -66, 7)]) & (YY < -4); glass(o, m, INKY, 5); c.put(edged(c, o, INKY)); ring(c, 0, -10, 47, 10, INKY, 5, False, True)
    for x in (-34, -20, 20, 34): c.fill(pull([(x, -5, 3), (x + 1, 2 + abs(x) % 5, 2.4)]), INKY[1])
    c.curve([(4, -68), (34, -92), (46, -58)], DUSK[1], 5); c.curve([(3, -69), (33, -93), (45, -60)], DUSK[4], 2); pearl(c, 46, -52, 7); [c.el(x, y, r, r, SHADE[5]) for x, y, r in ((-18, -36, 1.6), (12, -44, 1.4), (22, -26, 1.6), (-26, -24, 1.2))]; mouth(c, 0, 7, 18, 27, DUSK, 3)
@b_('blackout', 3, INKY, INKY)
def blackout(c):                                   # wrapped up tight, layer over layer, and it still leaks
    lay(c, [(0, -10, 24), (0, -22, 23), (4, -40, 10), (9, -54, 3), (16, -58, 1.6)], LIME, 3)
    for s, x, R in ((1, -15, INKY), (-1, 15, INKY), (1, -7, DUSK)): lay(c, [(x, 4, 13), (x - s * 7, -16, 11), (x + s * 1, -34, 9), (x + s * 12, -46, 3)], R, 3)
    [word(c, x, y, 'Z', DUSK[4]) for x, y in ((21, -56), (26, -63), (32, -72))]; c.line(5, -30, 9, -8, LIME[5]); c.line(-2, -42, 1, -34, LIME[5]); mouth(c, 3, 7, 12, 17, LIME)
@b_('lastember', 3, SMOKE, SKY)
def lastember(c):                                  # nine hundred years old. It has sagged, and cracked, and been mended, and there's still a light on
    lay(c, [(-26, 4, 7), (-8, -6, 17), (10, -5, 17), (27, 4, 7)], SMOKE, 4); lay(c, [(-10, -18, 12), (-4, -30, 9), (8, -36, 5), (15, -34, 2.6)], SMOKE, 3); [c.line(*q, HOT[3]) for q in ((-18, -14, -12, -8), (-12, -8, -14, -2), (14, -16, 10, -10), (10, -10, 14, -4))]; pearl(c, 14, -12, 4); c.poly([(12, -37), (14, -44), (17, -49), (20, -43), (19, -37)], SKY[3]); c.poly([(15, -37), (17, -44), (18, -37)], SKY[5]); c.glow(rect(11, -50, 10, 14), SKY[4]); mouth(c, -4, 7, 14, 21, SKY)
@b_('calm', 3, SMOKE)
def calm(c):                                       # one perfect ball, exactly in the middle. (There's a small scorch round the back)
    lay(c, [(0, 5, 26), (0, 6, 26)], SMOKE, 2, .2); lay(c, [(0, -19, 25), (0, -20, 25)], SMOKE, 5); ring(c, 0, -20, 33, 7, PEARLY, 2, False, True); pearl(c, 0, -34, 5); c.dim(oval(17, -30, 4, 3.4), .45); mouth(c, 0, 7, 14, 20, PEARLY, 0)
@b_('teatime', 3, CORAL, DUSK)
def teatime(c):                                    # it pours
    lay(c, [(20, -26, 4), (31, -20, 4), (30, -6, 4), (18, -2, 5)], DUSK, 2); lay(c, [(-14, -4, 7), (-26, -16, 5), (-32, -30, 3.4), (-37, -34, 1.8)], DUSK, 2); lay(c, [(0, -8, 22), (0, -20, 21), (0, -36, 9), (3, -46, 5), (2, -52, 6)], AMBER, 5); m = pull([(0, -8, 22), (0, -20, 21)]); c.fill(m & (np.abs(YY + 26 - 2 * np.sin(XX * .3)) < 2), DUSK[2]); pearl(c, 3, -52, 4); mouth(c, 0, 7, 14, 23, DUSK); c.smoke(-38, -38)

# ---------------------------------------------------------------- the homes of people you'll get to know
@b_('grate', 3, CORAL, AMBER)
def grate(c):
    bubbles(c, AMBER, CORAL); [c.dim(oval(x, y, rx, ry), .38, (30, 16, 34)) or c.dim(oval(x, y, rx * .5, ry * .5), .4, (16, 8, 24)) for x, y, rx, ry in ((-17, -22, 6, 5), (17, -9, 5, 6), (6, -52, 4, 3), (3, -14, 4, 4))]; c.a[oval(11, -24, 4, 4)] = 0; [bead(c, x, 6, 2.4, HOT) for x in (-28, 28)]; c.line(-20, -6, -24, 2, INKY[1])
@b_('chapter', 3, PEARLY, LIME)
def chapter(c):                                    # leaves of glass, fanned out, and one turned down to keep the place
    for i, a in enumerate(np.linspace(-1.2, 1.2, 9)): x, y = math.sin(a), -math.cos(a); L = 52 - abs(i - 4) * 1.5; m = polygon([(x * 6, -4 + y * 4), (x * L - y * -5, -6 + y * L + x * 5), (x * L + y * -5, -6 + y * L - x * 5)]); o = C(); glass(o, m, LIME if i % 4 == 2 else PEARLY, 2); c.put(edged(c, o, SMOKE)); [c.line(x * t - 1, -6 + y * t, x * t + 2, -6 + y * t, SMOKE[3]) for t in range(28, 46, 5)] if i % 2 == 0 else None
    lay(c, [(-22, 4, 7), (0, -4, 17), (22, 4, 7)], LIME, 4); lay(c, [(26, -40, 3), (32, -34, 3), (30, -26, 2)], CORAL, 1); pearl(c, 14, -3, 4); mouth(c, 0, 7, 14, 21, AMBER)
@b_('welllit', 3, HOT, AMBER, HOT)
def welllit(c):                                    # not a dark corner anywhere, except for the cupboard
    r = random.Random(4); lay(c, [(0, -4, 21), (0, -24, 17), (0, -42, 10)], AMBER, 4)
    for i in range(26): a = i * 2.4; y = -56 + i * 2.2; q = 9 + i * .75; bead(c, round(math.cos(a) * q), round(y), 3.6 + (i % 3), HOT if i % 3 else CREAM)
    c.r(16, -5, 10, 14, INKY[1]); c.r(16, -5, 10, 1, INKY[4]); c.r(21, 0, 1, 2, HOT[4]); mouth(c, -2, 7, 14, 22, HOT)
@b_('snowman', 3, PEARLY, AQUA)
def snowman(c):                                    # three cold bubbles and a shard for a nose. It's a portrait
    lay(c, [(0, -6, 23), (0, -9, 22)], PEARLY, 5); lay(c, [(0, -36, 16), (0, -38, 15)], PEARLY, 4); lay(c, [(-15, -25, 3), (0, -21, 4), (15, -25, 3)], AQUA, 1); lay(c, [(12, -22, 3), (15, -12, 3)], AQUA, 1); [pearl(c, x, -40, 2.4) for x in (-6, 6)]; c.poly([(0, -36), (17, -33), (0, -31)], AMBER[2]); c.line(1, -35, 14, -33, AMBER[4]); lay(c, [(-12, -52, 3), (0, -53, 4), (12, -52, 3)], INKY, 1); lay(c, [(0, -56, 7), (0, -64, 7)], INKY, 2); mouth(c, 0, 7, 14, 20, AQUA)
@b_('ycottage', 3, CORAL, DUSK)
def ycottage(c):                                   # one stem, two arms, and a heart held between them
    lay(c, [(-22, 4, 7), (0, 0, 14), (22, 4, 7)], DUSK, 3); lay(c, [(0, -2, 17), (0, -24, 11), (-12, -44, 8), (-20, -62, 5), (-20, -70, 3)], CORAL); lay(c, [(3, -24, 10), (13, -44, 8), (21, -60, 5), (21, -68, 3)], ROSE); c.fill(oval(-3.5, -57, 5, 5) | oval(5, -57, 5, 5) | polygon([(-8, -55), (9.5, -55), (.8, -44)]), ROSE[2]); c.fill(oval(-4, -58, 3.4, 3.4) | oval(4.6, -58, 3.4, 3.4), ROSE[4]); c.r(-6, -60, 2, 2, ROSE[5]); c.glow(rect(-9, -63, 20, 20) & (c.a[..., 0] == ROSE[4][0]), ROSE[4]); pearl(c, 0, -28, 4); mouth(c, 0, 7, 14, 22, AMBER)
@b_('halo', 3, PEARLY, HOT)
def halo(c): lay(c, [(-20, 4, 7), (20, 4, 7)], PEARLY, 2, .7); lay(c, [(0, -4, 22), (0, -18, 19), (0, -36, 9), (0, -44, 5)], PEARLY, 5); ring(c, 0, -58, 22, 7, HOT, 4); pearl(c, 0, -34, 4); mouth(c, 0, 7, 14, 23, HOT)
@b_('glow', 3, HOT, AMBER)
def glow(c):                                       # you could see it from the next town. He hides here
    for i in range(13): a = i * math.pi / 12; L = 40 if i % 2 else 50; lay(c, [(math.cos(a) * 14, -14 - math.sin(a) * 14, 7), (math.cos(a) * L * .8, -14 - math.sin(a) * L * .9, 3), (math.cos(a) * L * .84, -14 - math.sin(a) * L * 1.06, 1)], AMBER if i % 2 else HOT, 2)
    lay(c, [(0, -8, 22), (0, -16, 21)], HOT, 5); pearl(c, 11, -26, 3.4); mouth(c, -1, 7, 14, 22, CORAL)
@b_('allways', 3, AQUA, LIME, CORAL)
def allways(c):                                    # arms, pointing. All of them mean it
    lay(c, [(0, 0, 18), (0, -18, 13), (0, -40, 8), (0, -60, 5)], AQUA)
    for y, s, R, l in ((-30, 1, LIME, 26), (-40, -1, CORAL, 30), (-52, 1, AMBER, 30), (-62, -1, ROSE, 24), (-70, 1, SKY, 14)): lay(c, [(0, y, 5), (s * l * .6, y - 3, 4), (s * l, y - 8, 3)], R, 2); c.poly([(s * (l - 2), y - 14), (s * (l + 9), y - 10), (s * (l + 1), y - 2)], R[3]); c.line(s * (l - 1), y - 13, s * (l + 7), y - 10, R[5])
    bead(c, 0, -76, 3, HOT); mouth(c, 0, 7, 14, 22, AMBER)
@b_('small', 2, PEARLY)
def small(c): lay(c, [(-17, 6, 4), (17, 6, 4)], SKY, 1, .6); lay(c, [(0, -2, 15), (0, -6, 14)], PEARLY, 4); [c.poly([(math.cos(a) * 15 - 2, -8 + math.sin(a) * 13), (math.cos(a) * 24, -8 + math.sin(a) * 21), (math.cos(a) * 15 + 2, -8 + math.sin(a) * 13)], PEARLY[4]) for a in (-2.6, -2.1, -1.57, -1.04, -.5)]; [c.line(x, 9, x * 1.5, 11, SMOKE[1]) for x in (-12, 12)]; pearl(c, 6, -12, 2.4); mouth(c, 0, 7, 10, 14, SKY)
@b_('whizz', 3, ROSE, LIME, SKY)
def whizz(c):                                      # it goes up like a corkscrew, and off at the top
    lay(c, [(-20, 4, 8), (0, 0, 15), (20, 4, 8)], SKY, 4)
    for s, R in ((0, ROSE), (math.pi, LIME)): lay(c, [(math.sin(s + i * .8) * (17 - i * 1.1), -4 - i * 6.6, 7 - i * .4) for i in range(12)], R, 2)
    for i in range(9): a = i * .7; bead(c, round(math.cos(a) * 15), round(-88 + math.sin(a) * 13), 2, (HOT, ROSE, SKY)[i % 3])
    lay(c, [(0, -1, 14), (0, -8, 13)], SKY, 3); pearl(c, 14, -2, 3); mouth(c, 0, 7, 14, 20, AMBER); [bead(c, x, 6, 2.6, CREAM) for x in (-27, 27)]
@b_('storm', 3, DUSK, HOT, DUSK)
def storm(c):                                      # an open bowl, with the weather in
    lay(c, [(-26, -26, 4), (-22, -10, 9), (0, 0, 16), (22, -10, 9), (26, -26, 4)], DUSK, 4); c.fill(oval(.5, -26, 24, 6), SHADE[0])
    for x, y, rx, ry in ((-15, -52, 12, 9), (14, -53, 13, 9), (0, -60, 15, 11), (0, -50, 20, 7)): c.ball(x, y, rx, ry, SMOKE, False)
    [c.poly([(x, -46), (x + 6, -46), (x + 2, -37), (x + 7, -37), (x - 3, -20), (x - 1, -32), (x - 5, -32)], HOT[3]) or c.line(x + 2, -45, x - 1, -33, HOT[5]) for x in (-12, 9)]; c.glow((c.a[..., 0] == HOT[3][0]) & (YY < -18), HOT[4]); pearl(c, 0, -58, 4); mouth(c, 0, 7, 14, 18, HOT)

# ---------------------------------------------------------------- the Kilns
def half(name, R, R2, s):
    @b_(name, 2, R, R2)
    def f(c):                                      # the brothers: one bubble, sawn in half, and each half has gone its own way
        o = C(); m = pull([(-s * 22, -8, 30), (-s * 22, -24, 28)]) & (YY < 9) & (XX * s > -24); o.a[:] = 0; glass(o, m, R, 5); e = m & (XX * s < -19); o.fill(e, R[1]); [o.r(-s * 24 + (0 if s > 0 else -4) + (y // 5) % 2 * s, y, 4, 3, R[0]) for y in range(-50, 6, 6)]; c.put(o); lay(c, [(s * 2, -44, 6), (s * 8, -58, 4), (s * (4 if s > 0 else 14), -70, 1.8)], R2, 2); pearl(c, -s * 8, -36, 4.6); mouth(c, s * -2, 7, 14, 23, HOT if s < 0 else AQUA, 2 * s); sparks(c, (s * 16, -52, 1.8))
half('blaze', CORAL, AMBER, -1); half('brand', AQUA, SKY, 1)
@b_('matchbox', 4, CORAL, AMBER)
def matchbox(c):                                   # he sleeps in the drawer. The rough side has been turned to the wall
    lay(c, [(-30, -10, 17), (-10, -12, 18), (12, -12, 18), (26, -10, 17)], CORAL, 5); c.fill(oval(31, -10, 9, 15), SHADE[1]); lay(c, [(30, -6, 9), (43, -5, 9)], AMBER, 3); [c.line(34 + i * 4, -14, 36 + i * 4, -22, AMBER[4]) or bead(c, 36 + i * 4, -24, 2, CORAL) for i in range(3)]; [c.r(x, -16 + (x % 3), 2, 10, CORAL[1]) for x in range(-40, -22, 4)]; pearl(c, 6, -20, 4.4); lay(c, [(-34, 5, 5), (0, 3, 6), (34, 5, 5)], AMBER, 2, .7); mouth(c, -8, 7, 14, 21, HOT)
@b_('glassworks', 6, HOT, CORAL, AMBER, HOT)
def glassworks(c):                                 # where it all comes from: three gathers of hot sand, still soft, and somebody's breath in them
    for x, k, l in ((-50, 1., -8), (0, 1.3, 6), (48, .9, 9)):
        lay(c, [(x, 0, 20 * k), (x, -20 * k, 18 * k), (x + l * .4, -40 * k, 10 * k), (x + l, -56 * k, 5 * k)], AMBER, 4); o = C(); glass(o, pull([(x + l, -58 * k, 8 * k), (x + l * 1.3, -72 * k, 13 * k), (x + l * 1.4, -80 * k, 11 * k)]), HOT, 4); c.put(edged(c, o, CORAL)); c.glow(oval(x + l * 1.3, -74 * k, 14 * k, 16 * k), HOT[4]); c.curve([(x + l * 1.4, -88 * k), (x + l * 2, -98 * k), (x + l * 3.4, -102 * k)], HOT[2], 2); c.smoke(x + l, -90 * k)
    lay(c, [(-70, 5, 5), (-26, 2, 9), (26, 2, 9), (70, 5, 5)], CORAL, 3, .8); [mouth(c, x, 7, w, h, HOT) for x, w, h in ((-50, 15, 24), (0, 19, 30), (48, 14, 22))]; [bead(c, x, y, r, R) for x, y, r, R in ((-26, 0, 5, ROSE), (-20, 4, 4, SKY), (24, 1, 5, LIME), (30, 4, 4, AQUA), (70, 2, 4, ROSE))]
@b_('lamps', 3, AQUA, HOT, AQUA)
def lamps(c):                                      # the Lamp Depot, in bud
    lay(c, [(-26, 4, 8), (0, -4, 18), (26, 4, 8)], AQUA, 4)
    for x, h, l in ((-26, 40, -7), (-14, 62, -9), (-3, 52, 5), (10, 70, 9), (22, 48, 8)): lay(c, [(x, -4, 4), (x, -h * .6, 2), (x + l * .4, -h, 1.7), (x + l, -h + 1, 1.6), (x + l * 1.2, -h + 6, 1.3)], AQUA, 1); bead(c, round(x + l * 1.2), -h + 11, 4, HOT)
    pearl(c, 14, -6, 4); mouth(c, -3, 7, 15, 23, HOT)

# ---------------------------------------------------------------- out in the wild
@b_('ember', 3, CORAL, HOT)
def ember(c): curl(c, CORAL, AMBER, .9); lay(c, [(30, 2, 3), (30, -14, 1.6), (34, -20, 1.4)], AQUA, 1); bead(c, 35, -15, 3, HOT); sparks(c, (-26, -46, 2), (22, -58, 2))
@b_('logpile', 3, AMBER, CORAL)
def logpile(c):                                    # glass, pulled into logs. He's very fond of logs
    for row_, (n, y) in enumerate(((4, 2), (3, -13), (2, -28), (1, -42))):
        for i in range(n): x = (i - (n - 1) / 2) * 17; o = C(); m = oval(x, y, 9, 8); glass(o, m, AMBER if (i + row_) % 2 else CORAL, 3); [o.fill(oval(x, y, r, r) & ~oval(x, y, r - 1, r - 1), HOT[3]) for r in (6, 3.4)]; c.put(edged(c, o, CORAL))
    pearl(c, 8, -28, 4); mouth(c, 0, 7, 15, 24, HOT); sparks(c, (-14, -48, 2), (12, -54, 2))
@b_('finish', 3, SKY, PEARLY)
def finish(c):                                     # a stand with one seat, and nine thousand laps counted out in beads
    lay(c, [(-26, 4, 8), (0, -2, 15), (26, 4, 8)], SKY, 4); lay(c, [(-24, 0, 6), (-30, -26, 5), (-20, -48, 4), (0, -56, 4), (20, -48, 4), (30, -26, 5), (24, 0, 6)], PEARLY, 2)
    for i, a in enumerate(np.linspace(.35, math.pi - .35, 11)): c.el(math.cos(a) * 22, -16 - math.sin(a) * 28, 3, 3, INKY[1] if i % 2 else WHITE[5])
    pearl(c, 0, -26, 6); mouth(c, 0, 7, 14, 20, CORAL)
@b_('steamroom', 4, AQUA, SKY, AQUA)
def steamroom(c):                                  # the swimming club. It's all steam and no swim
    lay(c, [(-26, -6, 18), (-26, -12, 17)], AQUA, 4); lay(c, [(27, -4, 16), (27, -9, 15)], AQUA, 4); lay(c, [(0, -8, 23), (0, -22, 21), (0, -38, 12), (0, -48, 9)], SKY, 5); c.fill(oval(.5, -56, 9, 3), SHADE[1]); lay(c, [(-9, -55, 2), (0, -53, 2.4), (9, -55, 2)], SKY, 1); [c.fill(oval(x, y, r, r) & ~oval(x, y, r - 1.2, r - 1.2), SKY[5]) for x, y, r in ((-28, -14, 5), (-20, -6, 3), (30, -10, 4))]; pearl(c, 8, -34, 4); mouth(c, 0, 7, 15, 23, AQUA); c.smoke(0, -60, 1); c.smoke(-26, -30); c.smoke(27, -26); m = oval(-38, 3, 6, 6) & ~oval(-38, 3, 3, 3); c.fill(m, CORAL[3]); c.fill(m & (np.abs(XX + 38) < 2), WHITE[5])
