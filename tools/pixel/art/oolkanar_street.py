"""Ool-Kanar out of doors: lights, seats, stalls, signs, garden walls and coral trees. All of it's alive, and most of it is pleased to see you."""
from oolkanar_grown import *
from oolkanar_grown import limb, body, way, look, stalk, spots, foot, plume, bump, shut, PG, ROSE
from oolkanar_shops import loaf, shelf

@art('orb', PG, 4, depth=4, shadow=('oval', 1, 8, 7, 3))
def light(c, f):
    """A light: a small jelly on a string, bobbing."""
    y = (0, -1, -2, -1)[f]; c.curve([(0, 7), (-4 + f % 2, -6), (0, -14 + y)], LILAC[3], 2); c.ball(0, 8, 4, 2.6, CORAL, False)
    for x in (-5, -2, 2, 5): c.curve([(x, -21 + y), (x + (1 if f % 2 else -1), -16 + y), (x, -12 + y + abs(x) % 3)], AQUA[4])
    c.dome(0, -20 + y, 8.4, 11, AQUA); c.r(-8, -21 + y, 17, 2, AQUA[5]); c.el(0, -25 + y, 3, 3, GOLD[5])
    if f == 0: c.glow(oval(0, -20, 8.4, 11), AQ); c.light(0, -24, 3, 'lamp')
@art('seatO', PG, depth=5)
def seat(c):
    """Somewhere to sit: a cushion that gives you a cuddle."""
    for i in range(7): x = -21 + i * 7; limb(c, [(x * .86, 0), (x * 1.05, -10), (x * .96 + 2, -15 - (3 - abs(i - 3)) * .8)], 3.4, 2, MAG, GOLD if i % 2 else AQUA)
    c.ball(0, 3, 24, 7, MAG); c.el(0, -1, 21, 4.6, PINK[2]); c.el(-1, -1.6, 20, 4, PINK[4]); c.el(-3, -2.4, 13, 2, PINK[5])
    for x in (-22, 22): limb(c, [(x, 5), (x * 1.22, -1), (x * 1.02, -8)], 4, 2.6, MAG, AQUA)

# ---------------------------------------------------------------- the market
def stall(name, S, F, goods, eyes=GOLD):
    @art(name, PG, depth=10)
    def f(c):
        """A stall: a clam with its mouth open, its shopping on its tongue, and forty eyes on the customers."""
        for i in range(9): a = (i - 4) * .36; c.ball(math.sin(a) * 45, -13 - math.cos(a) * 33, 7, 6, S, False)
        m = oval(0, -13, 47, 34) & (YY < -10); g = np.arctan2(XX + .5, -(YY - 4)) * 6.4; k = np.floor(g + .5); u = g + .5 - k
        c.fill(m, S[3]); c.fill(m & (u < .4), S[4]); c.fill(m & (u > .82), S[1]); c.fill(m & (k > 3), S[2]); i = oval(0, -10, 39, 25) & (YY < -8); c.fill(i, F[1]); c.fill(i & oval(1.4, -7, 38, 25), PURPLE[1])
        c.el(0, -7, 42, 8, F[2]); c.el(0, -8, 41, 7.4, F[3]); c.el(-3, -9, 36, 5, F[4]); goods(c)
        m = oval(0, -6, 46, 17) & (YY > -5); c.fill(m, S[3]); g = np.arcsin(np.clip((XX + .5) / (46 * np.sqrt(np.clip(1 - ((YY + 6) / 17) ** 2, .02, 1))), -1, 1)) * 3.2; k = np.floor(g + .5); u = g + .5 - k; c.fill(m & (u < .36) & (k < 3), S[4]); c.fill(m & (k > 2), S[2]); c.fill(m & (u > .84), S[1])
        for i in range(11): x = -44 + i * 8.8; c.ball(x, -4 + (1 - (x / 46) ** 2) * 3, 5.4, 3.6, F, False)
        for i in range(10): x = -39.6 + i * 8.8; y = -3 + (1 - (x / 46) ** 2) * 3; c.el(x, y, 2.4, 2.4, INDIGO[1]); c.el(x, y, 1.6, 1.6, AQUA[4]); c.p(x, y, INK)
        for s in (-1, 1): stalk(c, s * 42, -8, s * 51, -30, F, eyes, 5, 2.6, -s, s * 8)
def g_moss(c):
    [loaf(c, x, -20) for x in (-12, 6, 23)]; [loaf(c, x, -14, R) for x, R in ((-25, STRAW), (-7, MOSS), (13, STRAW), (30, MOSS))]
def g_glow(c):
    for x, y, R in ((-28, -14, AQUA), (-15, -19, MOSS), (-3, -14, AQUA), (10, -20, GOLD), (22, -14, MOSS), (32, -12, AQUA)): c.ball(x, y, 6, 6, R); c.curve([(x, y - 5), (x + 2, y - 9), (x + 5, y - 9)], MOSS[3]); c.el(x - 1, y - 1, 2.6, 2.6, R[5]); c.glow(oval(x, y, 5, 5), AQ)
def g_coral(c):
    for X in (-23, 0, 23):
        for j, n in enumerate((3, 2, 1)):
            for i in range(n): x = X + (i - (n - 1) / 2) * 8; y = -12 - j * 6; c.ball(x, y, 4.4, 4.2, RED); c.p(x - 1, y - 4, MOSS[4])
    look(c, 23, -24, 4.4, GOLD, RED, -1)
def g_bells(c):
    """Doorbells: small creatures, in order of how loud."""
    for i, (x, R) in enumerate(((-29, GOLD), (-15, CORAL), (0, AQUA), (15, GOLD), (29, MAG))): r = 4 + i * .8; c.ball(x, -13 - i * .6, r + 1, r, R); c.el(x, -11 - i * .6, r * .55, r * .5, INK); c.el(x, -10 - i * .6, r * .3, r * .24, MAG[4]); [c.r(x + s * r * .45 - 1, -16 - i, 2, 2, WHITE[5]) or c.p(x + s * r * .45, -15 - i, INK) for s in (-1, 1)]
stall('stall_moss', TEAL, PINK, g_moss); stall('stall_glow', INDIGO, LILAC, g_glow, AQUA); stall('stall_coral', BONE, CORAL, g_coral); stall('stall_bells', GOLD, MAG, g_bells, AQUA)
@art('cartO', PG, depth=6)
def cart(c):
    """No wheels. A crab, with a basket, who has somewhere to be."""
    for s in (-1, 1):
        for i in range(3): limb(c, [(s * 10, 1), (s * (19 + i * 2), -4 + i * 2), (s * (22 - i * 4), 9)], 2.6, 1.4, CORAL)
        limb(c, [(s * 14, -1), (s * 25, -3), (s * 25, -12)], 3.4, 2.6, CORAL); c.ball(s * 25, -14, 4.4, 4, CORAL); c.p(s * 25, -17, INK)
    c.ball(0, 1, 17, 8, CORAL); c.r(-14, -10, 29, 8, SAND[3]); c.r(-14, -10, 29, 1, SAND[5]); [c.r(x, -9, 1, 7, SAND[2]) for x in range(-11, 15, 5)]
    for i, x in enumerate((-12, -4, 4)): R = (MOSS, GOLD, LILAC)[i]; c.curve([(x, -11), (x + 4, -17), (x + 8, -11)], R[2], 3); c.curve([(x, -12), (x + 4, -18), (x + 8, -12)], R[4], 1)
    for s in (-1, 1): look(c, s * 6, 1, 3, AQUA, CORAL, 0)
@art('crateO', PG, depth=6)
def crate(c):
    """A barnacle, for keeping things in."""
    body(c, 0, [(-9, 8), (-2, 10), (5, 12), (9, 11)], BONE, 7); c.el(0, -9, 10, 4, BONE[5]); c.el(0, -9, 8, 3, MAG[0]); [c.ball(x, y, 4, 4, R) for x, y, R in ((-4, -12, GOLD), (4, -12, CORAL), (0, -15, ORANGE))]
@art('teaTable', PG, depth=6)
def table(c):
    """A table with a jelly over it, in case of sun. There's always sun."""
    for s, R in ((-1, AQUA), (1, GOLD)): c.ball(s * 21, 4, 7, 5.4, R); c.el(s * 21, 0, 6, 2.4, R[5])
    limb(c, [(0, 8), (-3, -10), (0, -40)], 3.4, 2, LILAC); c.el(0, 3, 15, 5.4, CORAL[1]); c.el(0, 1.4, 15, 5, CORAL[3]); c.el(-1, .8, 13, 4, CORAL[4]); c.ball(-5, -1, 2.4, 2.4, TEAL); c.ball(5, 0, 2.4, 2.4, MAG)
    for i in range(7): u = i / 3 - 1; limb(c, [(u * 19, -38), (u * 21, -32), (u * 18 + (2 if i % 2 else -2), -28 + (i % 2) * 3)], 3, 1.4, (PINK, LILAC)[i % 2])
    c.dome(0, -37, 23, 19, PINK); [c.r(round(q * math.sqrt(max(0, 1 - ((y + 37) / 19) ** 2))), y, 1, 1, PINK[2]) for q in (-12, 0, 12) for y in range(-54, -38)]; c.r(-22, -39, 44, 2, PINK[5]); c.glow(oval(0, -38, 15, 12) & (YY < -40), ROSE)
@art('lanternsO', PG, outline=False, shadow=None)
def lanterns(c):
    """A family of tiny jellies, out for a float, holding hands."""
    for x in range(-60, 60): y = -12 + round((1 - (x / 60) ** 2) * 6); c.p(x, y, LILAC[1]); (x // 3) % 2 and c.p(x, y - 1, MOSS[3])
    for i, x in enumerate(range(-50, 51, 20)):
        y = -9 + round((1 - (x / 60) ** 2) * 6); R = (GOLD, CORAL, AQUA)[i % 3]; c.el(x, y + 4, 5, 5, INDIGO[0]); c.dome(x, y + 5, 4, 5, R); c.r(x - 4, y + 5, 8, 1, R[5]); [c.r(x + a, y + 6, 1, 3 + (a % 2), R[4]) for a in (-3, -1, 1, 3)]; c.glow(oval(x, y + 3, 4, 4) & (YY < y + 6), R[4])

# ---------------------------------------------------------------- pointing the way
@art('signO', PG, depth=4)
def signo(c):
    """Two hands and an eye. It knows where everything is."""
    limb(c, [(0, 8), (-3, -8), (0, -24)], 3.4, 2.2, BONE); c.ball(0, 7, 7, 3, MOSS, False)
    for s, y, R in ((1, -16, MAG), (-1, -7, TEAL)): c.poly([(-s * 9, y - 4), (s * 7, y - 5), (s * 16, y), (s * 7, y + 5), (-s * 9, y + 3), (-s * 5, y)], R[1]); c.poly([(-s * 8, y - 3), (s * 7, y - 4), (s * 15, y), (s * 7, y + 3), (-s * 8, y + 2), (-s * 4, y)], R[3]); c.line(-s * 6, y - 3, s * 6, y - 4, R[5]); [c.r(x, y - 1, 3, 2, BONE[5]) for x in (-5, 0, 5)]
    look(c, 0, -28, 5.4, GOLD, BONE, 1)
@art('gatePost', PG, depth=6)
def gatepost(c):
    """It looks like a post. It's a person of few words."""
    limb(c, [(0, 4), (5, -14), (-3, -36)], 7, 4.6, CORAL, None, True); body(c, 0, [(-2, 9), (4, 13), (9, 12)], CORAL, 5); foot(c, 0, 12, CORAL)
    for s in (-1, 1): limb(c, [(-3, -44), (s * 7 - 3, -56), (s * 12 - 3, -54)], 2.2, 1.4, LILAC, GOLD)
    look(c, -2, -42, 8.4, AQUA, CORAL, 1)
@art('welcomeO', PG, depth=6)
def welcome(c):
    for s in (-1, 1): limb(c, [(s * 34, 8), (s * 40, -14), (s * 33, -36)], 4, 2.6, LILAC, GOLD, True)
    for x in range(-31, 32): s = round((1 - (x / 32) ** 2) * 5); c.r(x, -33 + s, 1, 15, CORAL[4 if x < 10 else 3]); c.p(x, -33 + s, CORAL[5]); c.p(x, -19 + s, CORAL[1])
    x = -23
    for ch in 'WELCOME':
        g = dict(W=['a   a', 'a a a', 'a a a', ' a a '], E=['aaa', 'aa ', 'a  ', 'aaa'], L=['a  ', 'a  ', 'a  ', 'aaa'], C=['aaa', 'a  ', 'a  ', 'aaa'], O=['aaa', 'a a', 'a a', 'aaa'], M=['a   a', 'aa aa', 'a a a', 'a   a'])[ch]
        g = [r for r in g for _ in (0, 1)][:7]; s = round((1 - ((x + 2) / 32) ** 2) * 5); c.m(x, -30 + s, g, {'a': WHITE[5]}); x += len(g[0]) + 3
@art('notesO', PG, depth=4)
def notes(c):
    """The notice board: a flat fish, standing very still, with the notices tucked in."""
    limb(c, [(0, 8), (3, 0), (0, -8)], 4, 3, LILAC); c.ball(0, 7, 8, 3, LILAC, False); c.ball(0, -17, 18, 13, LILAC, False); c.poly([(15, -19), (24, -28), (23, -6), (15, -14)], LILAC[2])
    [c.r(x, y, w, h, R[5]) or c.r(x, y + h - 1, w, 1, R[2]) for x, y, w, h, R in ((-12, -21, 8, 10, WHITE), (-2, -26, 7, 7, GOLD), (6, -20, 7, 10, WHITE), (-3, -16, 8, 6, PINK))]; [c.r(x, y, 4, 1, LILAC[2]) for x, y in ((-10, -18), (-10, -15), (8, -17), (8, -14), (-1, -14))]; look(c, -12, -29, 4, AQUA, LILAC, 1)
@art('edgeSign', PG, depth=4)
def edgesign(c): limb(c, [(0, 8), (-2, 0), (0, -6)], 2.8, 2, LILAC); c.ball(0, -9, 12, 8, BONE, False); [c.r(x, y, w, 1, MAG[2]) for x, y, w in ((-7, -12, 5), (0, -12, 6), (-6, -9, 11), (-5, -6, 4), (1, -6, 5))]
@art('snailStop', PG, depth=4)
def snailstop(c):
    limb(c, [(0, 8), (4, -8), (0, -24)], 3.4, 2.4, LILAC, None, True); c.ball(0, 7, 7, 3, MOSS, False); c.ball(0, -31, 11, 11, CORAL); c.curve([(6, -29), (2, -21), (-6, -28)], CORAL[1], 2); c.curve([(-6, -30), (-3, -39), (4, -34)], CORAL[1], 2); c.curve([(4, -33), (3, -28), (-1, -31)], CORAL[1], 1)
    c.poly([(-13, -15), (13, -15), (16, -11), (13, -7), (-13, -7), (-16, -11)], GOLD[3]); c.r(-12, -15, 25, 1, GOLD[5]); [c.r(x, -12, 3, 2, INDIGO[1]) for x in (-10, -5, 0, 5, 10)]
@art('oBridgeRail', PG, shadow=None)
def rail(c): limb(c, [(0, 0), (2, -5), (0, -10)], 2.6, 1.8, CORAL); look(c, 0, -13, 3.4, AQUA, CORAL, 0)

# ---------------------------------------------------------------- what's worth stopping for
@art('fountain_ooli', PG, 6, depth=10)
def fountain(c, f):
    """The First Welcome: one eye, and arms as wide as they'll go."""
    c.el(0, 4, 26, 9, BONE[1]); c.el(0, 2, 26, 9, BONE[3]); c.el(-.5, 1.4, 25.4, 8.4, BONE[5]); c.el(0, 2, 22, 6.4, AQUA[2]); c.el(-2, 2, 18, 4.6, AQUA[3])
    for i in range(3): r = ((f + i * 2) % 6) / 6; c.fill(oval(0, 2, 6 + r * 15, 1.6 + r * 4.4) & ~oval(0, 2, 5 + r * 15, 1 + r * 4), AQUA[5])
    for s in (-1, 1):
        limb(c, [(s * 5, -14), (s * 17, -16), (s * 21, -32)], 3.4, 2.2, CORAL)
        for i in range(9): t = ((i + f / 6) / 9); x = s * (21 + t * 3 - t * t * 8); y = -34 - t * 12 + t * t * 46; c.r(round(x), round(y), 2, 2, AQUA[5 if i % 2 else 4])
    body(c, 0, [(-26, 7), (-18, 6), (-6, 8), (2, 11), (4, 10)], CORAL, 4); look(c, 0, -31, 9, AQUA, CORAL, 0, .1); c.ball(0, -43, 3, 3, GOLD, False)
@art('oBellFrame', PG, depth=8)
def bellframe(c):
    """The New Bell, and somebody to hold it."""
    limb(c, [(-16, 8), (-30, -30), (-10, -62), (4, -46)], 7, 3, CORAL, None, True); limb(c, [(17, 8), (28, -14), (15, -30)], 5, 2.6, CORAL, AQUA); c.ball(-16, 7, 12, 4, CORAL); c.ball(17, 7, 9, 3.6, CORAL)
    c.dome(3, -12, 11, 28, GOLD); c.el(3, -12, 14, 4, GOLD[2]); c.el(2.5, -12.8, 13, 3, GOLD[5]); c.el(3, -12, 10, 2, GOLD[1]); c.r(-6, -26, 18, 1, GOLD[2]); c.ball(3, -8, 3, 3, INDIGO); look(c, -16, -52, 4.6, AQUA, CORAL, 2)
@art('potO', PG, depth=4)
def pot(c):
    """It isn't a plant pot. It's a pot, that is also the plant."""
    for x, y, R in ((-8, -12, MAG), (8, -11, GOLD), (0, -17, AQUA)): limb(c, [(0, 0), (x * .5, y * .6), (x, y)], 2.4, 1.6, INDIGO, R)
    body(c, 0, [(-3, 7), (1, 6), (5, 9), (9, 8)], INDIGO, 5); c.el(0, -3, 8, 2.6, INDIGO[5]); c.el(0, -3, 6, 1.6, INDIGO[0]); [limb(c, [(x * .5, -3), (x, -6), (x * 1.6, -4)], 1.8, 1.2, INDIGO) for x in (-5, 5)]
@art('scareO', PG, depth=4)
def scare(c):
    limb(c, [(0, 9), (2, 0), (0, -14)], 3, 2.4, BONE)
    for s in (-1, 1): limb(c, [(s * 4, -8), (s * 12, -10), (s * 18, -3)], 3, 2, LILAC); [c.line(s * 18, -3, s * 18 + a, 2, BONE[4]) for a in (-2, 0, 2)]
    c.poly([(-8, -13), (8, -13), (11, 4), (5, 1), (0, 5), (-5, 1), (-11, 4)], LILAC[3]); c.poly([(-8, -13), (-3, -13), (-5, 1), (-11, 4)], LILAC[4]); look(c, 0, -19, 8, CORAL, GOLD, 0, 0); c.el(0, -27, 13, 3, WOOD[2]); c.dome(0, -27, 8, 8, WOOD); c.r(-7, -29, 15, 2, CORAL[3])

# ---------------------------------------------------------------- gardens
def joined(n, h, top, bot):
    m = rect(-h, top, 2 * h + 1, bot - top)
    if n & 1: m |= rect(-h, -30, 2 * h + 1, 30 + bot - 1)
    if n & 2: m |= rect(0, top, 30, bot - top)
    if n & 4: m |= rect(-h, top, 2 * h + 1, 40)
    if n & 8: m |= rect(-30, top, 31, bot - top)
    return m
def fence(n):
    """A garden wall: a reef, grown to knee height, with everybody in it looking out."""
    def f(c):
        m = joined(n, 4, -5, 3); front = np.zeros_like(m)
        for k in range(1, 8): front |= np.roll(m, k, 0)
        front &= ~m; u = XX % 6; c.fill(front, CORAL[2]); c.fill(front & (u < 2), CORAL[3]); c.fill(front & (u == 5), CORAL[1]); c.fill(m, CORAL[3])
        a, b = XX % 8, (YY + 4 * ((XX // 8) % 2)) % 8; d = np.hypot(a - 3.5, b - 3.5)                     # tubes, seen from above
        c.fill(m & (d < 3.9), CORAL[4]); c.fill(m & (d < 3.9) & (a + b < 5), CORAL[5]); c.fill(m & (d < 2.1), MAG[1]); a = m | front; out = np.zeros_like(a)
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(np.roll(a, d[0], 0), d[1], 1)
        c.fill(out & ~a, (74, 30, 66))
        if n in (5, 10): x, y = (4, -9) if n == 10 else (0, 0); limb(c, [(x, y + 5), (x + 1, y)], 2, 1.6, MAG) if n == 10 else None; c.ball(x, y - 1, 2.6, 2.6, AQUA, False) if n == 10 else None
        c.a[(XX < -12) | (XX > 11) | (YY < -14) | ((YY < -12) & (n & 1 > 0)) | ((YY > 11) if n & 4 else (YY > 14))] = 0
    return f
for n in range(16): art(f'oh{n}', PG, outline=False, depth=2)(fence(n))
@art('ohBall', PG, depth=4)
def ohball(c): [limb(c, [(math.sin(a) * 4, -2 - math.cos(a) * 4), (math.sin(a) * 11, -1 - math.cos(a) * 11)], 2, 1, LILAC) for a in [i * .7 - 2.1 for i in range(7)]]; c.ball(0, 1, 8, 8, CORAL); look(c, 0, 0, 4, AQUA, CORAL, 0)
@art('oGate', PG, depth=4)
def gate(c):
    """Two arms across the path. They lift for anybody."""
    for s in (-1, 1): limb(c, [(s * 11, 8), (s * 14, -14), (s * 9, -27), (0, -27)], 3.6, 2, LILAC); c.ball(s * 11, 8, 4.4, 3, LILAC, False); limb(c, [(s * 11, 1), (s * 6, 3), (s * 2, 0)], 2.2, 1.4, MAG); c.ball(s * 2.4, 0, 1.8, 1.8, GOLD, False)
    look(c, 0, -28, 4.6, AQUA, LILAC, 0)

# ---------------------------------------------------------------- what grows by itself, which is everything, but this is wild
def fan(R, S, tags=False):
    def f(c):
        """A sea fan."""
        for q in range(-5, 6): a = q * .25; limb(c, [(0, -6), (math.sin(a * .5) * 14, -20), (math.sin(a) * 23, -14 - math.cos(a) * 26)], 2.6, 1.1, R); c.p(round(math.sin(a) * 23) - 1, round(-15 - math.cos(a) * 26), R[5])
        for d in (13, 19, 25):
            for q in range(-11, 12): a = q * .115; q % 2 and c.r(round(math.sin(a) * d * .95), round(-14 - math.cos(a) * d), 2, 2, R[4 if q < 0 else 2])
        limb(c, [(0, 7), (-2, 0), (0, -14)], 4, 2.4, S); c.ball(0, 7, 6, 2.6, S, False)
        if tags:
            for x, y, Q in ((-19, -18, GOLD), (-11, -13, AQUA), (-2, -11, MAG), (9, -13, GOLD), (18, -19, CORAL)): c.r(x, y, 1, 5, BONE[4]); c.r(x - 2, y + 5, 5, 6, Q[4]); c.r(x - 2, y + 5, 5, 1, Q[5]); c.glowr(x - 2, y + 5, 5, 6, Q[4])
    return f
SH = ('oval', 6, 7, 13, 5)
art('tree_ooli', PG, shadow=SH)(fan(MAG, LILAC)); art('wishTree', PG, shadow=SH)(fan(LILAC, INDIGO, True))
@art('oTreeB', PG, shadow=SH)
def kelp(c):
    """Kelp, swaying to something."""
    for x, X, h, R in ((-4, -13, -33, TEAL), (5, 13, -30, TEAL), (0, 3, -43, MOSS)):
        P = limb(c, [(x, 7), (X * 1.5, h * .35), (-X * .4, h * .7), (X, h)], 2.6, 1.4, R)
        for i in range(8, 60, 9): u, v, w = P[i]; s = 1 if (i // 9) % 2 else -1; c.poly([(u, v + 2), (u + s * 5, v - 5), (u + s * 11, v - 4), (u + s * 6, v + 2)], R[3 if s < 0 else 2]); c.line(u + s, v, u + s * 9, v - 4, R[5 if s < 0 else 4]); c.ball(u, v, 2, 2, GOLD, False) if i % 2 else None
    c.ball(0, 7, 7, 3, TEAL, False)
@art('oTreeC', PG, shadow=SH)
def stag(c):
    """Staghorn, with something on the end of every horn."""
    for a, b, w in (((-3, 6), (-18, -24), 4), ((3, 6), (17, -22), 4), ((0, 6), (1, -36), 4.6)):
        m = ((a[0] + b[0]) * .5, (a[1] + b[1]) * .5); limb(c, [a, (b[0] * .9, m[1] + 4), b], w, 2, ORANGE)
        for s in (-1, 1): limb(c, [m, (m[0] + s * 6, m[1] - 4), (m[0] + s * 9, m[1] - 13)], 2.6, 1.4, ORANGE); c.ball(m[0] + s * 9, m[1] - 14, 2.2, 2.2, STRAW, False)
        c.ball(b[0], b[1] - 1, 2.8, 2.8, STRAW, False)
    c.ball(0, 7, 8, 3, ORANGE, False)
@art('oTreeD', PG, shadow=SH)
def dusktree(c):
    """Whip coral: out here they glow, for company."""
    for x, h, X in ((-5, -30, -15), (5, -34, 14), (0, -44, -3)): P = limb(c, [(x, 7), (x * 2.4, h * .5), (X * 1.3, h * .9), (X * .5, h)], 2.6, 1.6, INDIGO); [c.ball(P[i][0], P[i][1], 2.4, 2.4, AQUA, False) or c.glow(oval(P[i][0], P[i][1], 2, 2), AQ) for i in (22, 36, 48, 60)]
    c.ball(0, 7, 7, 3, INDIGO, False)
