"""
The Core. The Overlord has never built anything. He tells space to fold, and it does: black glass that hangs in the air, light bent round
the edge of it, and all of it leaning, very slightly, towards the hole. The way in to anything is a flat black disc you can't see into.
The four islands belonged to other people, and each of them left the thing they came in by.
"""
from px import *
from outer_people import SKY, AMBER
from outer_grand import MAG
from alien_hub import NEB, CYQ
from alien_hub2 import SEA, GRAPE, SANDQ, shell
from seafront import word
G_ = 'core'; GLASSB = ramp('06040e', '120a22', '20143a', '34225a', '5a3e8c', 'a888d8'); LIT = (255, 120, 214); HOT = (255, 208, 232); BRASSQ = ramp('3a2018', '6c4020', 'a86c28', 'e0a83c', 'fcdc78', 'fffbd0')
def slab(c, x, y, w, h, lean=0, k=0):
    """A piece of folded dark: x, y is the middle of its foot. Lit from underneath, and along one edge."""
    P = [(x - w, y - 2), (x + w, y), (x + w * .9 + lean, y - h), (x - w * .84 + lean, y - h + 3)]; c.poly(P, GLASSB[2]); c.poly([P[0], (x - w * .3, y - 1), (x - w * .3 + lean, y - h + 2), P[3]], GLASSB[3]); c.poly([(x + w * .45, y - 1), P[1], P[2], (x + w * .45 + lean, y - h + 1)], GLASSB[1]); c.line(*P[3], *P[2], GLASSB[5]); c.line(*P[0], *P[3], GLASSB[4]); c.line(P[0][0] + 1, P[0][1], P[1][0] - 1, P[1][1], MAG[4]); c.line(P[0][0] + 2, P[0][1] - 1, P[1][0] - 2, P[1][1] - 1, MAG[2]); c.glow(rect(x - w, y - 2, 2 * w, 3), LIT)
def ring(c, x, y, rx, ry, R=MAG, w=1.6, half=0):
    """Light, bent into a hoop. half: 1 just the back of it, 2 just the front."""
    m = oval(x, y, rx + w, ry + w * .7) & ~oval(x, y, rx, ry); m &= (YY < y) if half == 1 else (YY >= y) if half == 2 else m; c.fill(m, R[4]); c.fill(m & (XX < x - rx * .3), R[5]); c.fill(m & (XX > x + rx * .5), R[3]); c.glow(m, R[4])
def horizon(c, x, base, r):
    """The way in."""
    y = base - r; c.el(x, y, r + 4, r + 4, MAG[2]); c.el(x, y, r + 3, r + 3, MAG[4]); c.el(x, y, r + 1.6, r + 1.6, MAG[5]); c.glow(oval(x, y, r + 4, r + 4), LIT); c.el(x, y, r, r, GLASSB[0]); c.r(round(x - r * .5), round(y - r * .5), 2, 1, GLASSB[4]); c.r(round(x - r), base + 1, 2 * r, 2, MAG[3])
@art('co_tower', G_, depth=26)
def tower(c):
    """The Tower: nothing's holding it up. Nobody's liked to mention it."""
    c.el(0, 7, 58, 8, GLASSB[1]); c.el(0, 5, 58, 8, GLASSB[3]); c.el(0, 4, 54, 6.6, GLASSB[1]); ring(c, 0, 4, 48, 5)
    Y = [(0, 2, 44, 40), (3, -44, 36, 30), (-2, -80, 28, 26), (3, -112, 20, 20), (-1, -137, 12, 16)]
    for i, (x, y, w, h) in enumerate(Y):
        if i: ring(c, x, y + 4, w * 1.34, 5.4, w=1.8, half=1)
        slab(c, x, y, w, h, (-1) ** i * 3, i)
        if i: ring(c, x, y + 4, w * 1.34, 5.4, w=1.8, half=2)
    for s in (-1, 1): slab(c, s * 56, -8, 7, 34, -s * 4); slab(c, s * 50, -58, 5, 24, -s * 4); slab(c, s * 38, -98, 4, 18, -s * 3)
    m = oval(0, -61, 17, 8); c.fill(oval(0, -61, 19, 9.6), GLASSB[0]); c.fill(m, MAG[4]); c.fill(oval(0, -61, 14, 6), HOT); c.r(-1, -68, 3, 14, GLASSB[0]); c.glow(m, LIT); c.poly([(-3, -156), (0, -176), (4, -156)], MAG[4]); c.poly([(-3, -156), (0, -176), (0, -156)], MAG[5]); c.glow(rect(-4, -177, 9, 22), LIT)
    [c.r(x, y, 2, 5, MAG[4]) or c.glowr(x, y, 2, 5, LIT) for x, y in ((-30, -26), (-24, -30), (27, -28), (32, -22), (-16, -92), (13, -94), (3, -121))]; horizon(c, 0, 5, 13); c.light(0, 8, 5, '#ff78d6'); c.light(0, -61, 6, '#ff78d6'); c.light(0, -160, 4, '#ff78d6')
def pillar_(n):
    def f(c):
        h = 58 - n * 12; c.el(0, 7, 10, 4, GLASSB[1]); c.el(0, 5, 10, 4, GLASSB[3]); ring(c, 0, 5, 7, 2.4, w=1.2); P = [(0, -2), (7, -14), (6, -h + 8), (-1, -h - 6), (-7, -h + 4), (-7, -12)]; c.poly(P, GLASSB[2]); c.poly([(0, -2), (-7, -12), (-7, -h + 4), (-1, -h - 6), (-2, -h + 8)], GLASSB[4]); c.line(0, -2, -1, -h - 5, GLASSB[5]); c.line(7, -14, 6, -h + 8, GLASSB[1]); y = -h * .55; ring(c, 0, y, 12, 3.6, w=1.4, half=2); [c.r(x, y2, 2, 2, MAG[5]) or c.glowr(x, y2, 2, 2, LIT) for x, y2 in ((-10, -h - 2), (9, -h - 9), (3, -h - 14))]; c.light(0, y, 3, '#ff78d6')
    return f
for n in range(3): art('co_pillar%d' % n, G_, depth=5, shadow=('oval', 2, 8, 11, 4))(pillar_(n))
@art('co_brazier', G_, 4, depth=5)
def brazier(c, f):
    """A very small star, on a very short lead."""
    c.poly([(-8, 9), (8, 9), (3, 0), (-3, 0)], GLASSB[3]); c.poly([(-8, 9), (-1, 9), (-1, 0), (-3, 0)], GLASSB[4]); [c.curve([(s * 3, 0), (s * 17, -10), (s * 9, -27)], GLASSB[2 if s > 0 else 4], 3) for s in (-1, 1)]; r = [8, 8.6, 9, 8.4][f]; y = -17 + [0, -1, -1, 0][f]
    for i in range(8): a = i * math.pi / 4 + f * .2; k = r + [5, 3][i % 2] + (i + f) % 2; c.poly([(math.cos(a - .3) * r * .8, y + math.sin(a - .3) * r * .8), (math.cos(a) * k, y + math.sin(a) * k), (math.cos(a + .3) * r * .8, y + math.sin(a + .3) * r * .8)], MAG[4])
    c.el(0, y, r, r, MAG[4]); c.el(-.4, y - .4, r - 2, r - 2, MAG[5]); c.el(-1, y - 1, r - 4.6, r - 4.6, WHITE[5]); c.glow(oval(0, y, r + 6, r + 6), LIT); c.light(0, -14, 5, '#ff78d6')
@art('co_cloak', G_, depth=16)
def cloak(c):
    """The Cloakroom: nine hundred coats, hanging from nothing, in order of how frightening their owners were."""
    slab(c, 0, 5, 38, 46, 3); c.r(-31, -31, 46, 30, GLASSB[0]); c.glowr(-31, -31, 46, 30, (150, 90, 170)); c.r(-31, -30, 46, 1, MAG[4])
    for i, R in enumerate((RED, TEAL, GOLD, PURPLE, LEAF, ORANGE)): x = -28 + i * 7; w = 2 + i % 2; c.poly([(x, -26), (x + 5, -26), (x + 6 + w * .4, -8 - (i * 5) % 7), (x - 1, -8 - (i * 5) % 7)], R[3]); c.r(x, -26, 2, 16 - (i * 5) % 7, R[4]); c.r(x + 1, -28, 3, 2, R[5]); c.p(x + 2, -29, MAG[5])
    c.poly([(-36, -1), (18, -1), (22, 4), (-39, 4)], GLASSB[4]); c.line(-36, -1, 18, -1, GLASSB[5]); c.line(-39, 4, 22, 4, MAG[4]); c.r(-14, -5, 6, 4, CREAM[5]); c.r(-13, -4, 4, 1, RED[3]); horizon(c, 28, 7, 10); slab(c, -20, -52, 9, 10, 3); slab(c, 10, -56, 12, 12, 3); ring(c, 1, -46, 34, 4, w=1.4); c.light(-6, 0, 3, '#ff78d6')
@art('co_biscuits', G_, depth=4)
def biscuits(c):
    """A plate of biscuits, on a piece of nothing, at a polite height."""
    c.el(0, 8, 14, 3, GLASSB[1]); c.el(0, 3, 21, 5, GLASSB[2]); c.el(0, 1, 21, 5, GLASSB[4]); c.el(0, 0, 19, 4, GLASSB[3]); ring(c, 0, 3, 20, 4.4, w=1.2, half=2); c.el(-7, -2, 10, 3, METAL[5]); c.el(-7, -2, 8, 2, METAL[3]); [c.el(x, y, 3.4, 2, ORANGE[3]) or c.el(x - .4, y - .5, 2.6, 1.3, ORANGE[4]) for x, y in ((-11, -3), (-4, -3), (-7, -5))]; c.ball(9, -5, 5, 4.4, MAG); c.line(13, -5, 17, -8, MAG[3], 2); c.r(7, -11, 4, 2, MAG[4]); c.r(1, -4, 4, 4, WHITE[5]); c.r(1, -4, 4, 1, MAG[3]); c.smoke(9, -13)

# ================================================================ what the four of them left
@art('co_archClock', G_, depth=8, shadow=('oval', 5, 9, 40, 4))
def archclock(c):
    """The Clockmakers came in by a dial. It stopped when they did."""
    a = oval(0, -38, 42, 46) & ~oval(0, -38, 32, 36) & ((YY < 2) | ((np.abs(XX) > 18) & (YY < 9))); c.fill(a, SEA[2]); c.fill(a & oval(-1, -39, 41.4, 45.4), SEA[3]); c.fill(a & ~oval(1.4, -36.6, 41.6, 45.6), SEA[5]); c.fill(a & oval(0, -38, 33.6, 37.6), SEA[1]); t = np.degrees(np.arctan2(YY + 38, XX + .5)); c.fill(a & (np.abs(np.mod(t, 24) - 12) < 1.6) & ~oval(0, -38, 34, 38), BRASSQ[4])
    for x, y, r in ((-37, -66, 9), (38, -52, 7), (0, -84, 11)): c.el(x, y, r + 1, r + 1, BRASSQ[1]); c.el(x, y, r, r, BRASSQ[3]); c.el(x - .5, y - .5, r - 2, r - 2, BRASSQ[5]); [c.p(round(x + math.cos(q) * (r - 3)), round(y + math.sin(q) * (r - 3)), INK) for q in np.arange(7) * math.pi * 2 / 7]; c.line(x, y, x + r * .5, y - r * .4, RED[3])
@art('co_clock', G_, depth=5)
def clock(c):
    """A clock for a people with three sorts of time. The third's the one that's stopped."""
    c.el(0, 8, 9, 3, BRASSQ[1]); c.el(0, 6, 9, 3, BRASSQ[3]); c.curve([(0, 6), (5, -2), (0, -8)], BRASSQ[2], 3); c.el(0, -22, 15, 15, BRASSQ[1]); c.el(-.4, -22.4, 14.2, 14.2, BRASSQ[4]); c.el(0, -22, 11.6, 11.6, SEA[1]); c.el(0, -22, 10.4, 10.4, SEA[2]); [c.p(round(math.cos(a) * 9), round(-22 + math.sin(a) * 9), SEA[5]) for a in np.arange(9) * math.pi * 2 / 9]; c.el(-3, -25, 4.6, 4.6, BRASSQ[4]); c.el(-3, -25, 3.4, 3.4, CREAM[5]); c.line(-3, -25, -3, -27, INK); c.el(5, -18, 3.6, 3.6, BRASSQ[4]); c.el(5, -18, 2.4, 2.4, CREAM[5]); c.p(6, -18, RED[3]); c.line(0, -22, 8, -28, BRASSQ[5]); c.ball(0, -39, 3, 3, BRASSQ); c.glow(oval(0, -22, 10.4, 10.4), (120, 220, 210))
@art('co_archChair', G_, depth=8, shadow=('oval', 5, 9, 40, 4))
def archchair(c):
    """The Chairmakers came in under a chair. It's the biggest they ever made. You're meant to look up at it and feel looked after."""
    R = CORALQ; [c.curve([(s * 26, -34), (s * 38, -14), (s * 34, 9)], R[1 if s > 0 else 2], 9) for s in (-1, 1)]; [c.curve([(s * 26 - 1, -34), (s * 38 - 1, -14), (s * 34 - 1, 9)], R[3 if s > 0 else 4], 4) for s in (-1, 1)]; [c.ball(s * 34, 6, 8, 5, R) for s in (-1, 1)]
    c.ball(0, -72, 36, 30, R); c.ball(0, -70, 26, 22, ramp('6c2c50', '983c68', 'c85c84', 'f08ca4', 'fcbcc4', 'fff0ec')); c.ball(0, -44, 42, 13, R); c.el(0, -48, 36, 8, R[4]); c.el(-6, -50, 22, 4, R[5]); [c.ball(s * 38, -58, 8, 15, R) for s in (-1, 1)]; [c.ball(x, y, 2, 2, GOLD, False) for x, y in ((-12, -76), (0, -80), (12, -76), (-6, -66), (6, -66))]
CORALQ = ramp('4c1c34', '84304c', 'b84c58', 'e47c68', 'f8b08c', 'ffe4c8')
@art('co_chair', G_, depth=5)
def chair(c):
    """A chair for anybody at all. It gives in all the right places."""
    c.ball(0, 6, 9, 3.6, CORALQ, False); c.curve([(0, 5), (-3, 0), (0, -3)], CORALQ[2], 5); c.ball(0, -15, 14, 12, CORALQ); c.ball(1, -14, 9, 8, ramp('6c2c50', '983c68', 'c85c84', 'f08ca4', 'fcbcc4', 'fff0ec'), False); c.ball(0, -4, 15, 5.4, CORALQ); c.el(-1, -6, 12, 3, CORALQ[4]); [c.ball(s * 13, -9, 3.6, 5.6, CORALQ, False) for s in (-1, 1)]
@art('co_archGoose', G_, depth=8, shadow=('oval', 5, 9, 40, 4))
def archgoose(c):
    """The Geese came in under two geese. They'd thought about it for some time, and there wasn't anything better."""
    for s in (-1, 1):
        R = WHITE; c.ball(s * 32, -2, 15, 11, R); c.poly([(s * 40, -6), (s * 52, -13), (s * 45, 2)], R[3 if s < 0 else 2]); P = [(s * 24, -4), (s * 40, -44), (s * 12, -64)]
        c.curve(P, R[2], 10); c.curve([(a - 1, b - 1) for a, b in P], R[4], 6); c.ball(s * 11, -66, 8, 7, R); c.poly([(s * 5, -68), (s * -2, -63), (s * 5, -61)], ORANGE[3]); c.line(s * 5, -65, s * -1, -63, ORANGE[1]); c.r(s * 10 - 1, -69, 2, 2, INK); [c.r(s * 32 + q, 8, 5, 2, ORANGE[3]) for q in (-8, 3)]; c.curve([(s * 26, -4), (s * 34, 0), (s * 44, -5)], R[2], 1)
    c.ball(0, -76, 5, 6, GOLD); c.ball(0, -84, 2.4, 2.4, GOLD, False)
@art('co_goosehouse', G_, depth=10)
def nest(c):
    """The seat of government: straw, and down, and one small flag."""
    r = random.Random(2); c.ball(0, -4, 34, 19, SAND, False); c.a[YY >= 10] = 0
    for i in range(80): a = r.random() * math.pi * 2; k = .55 + r.random() * .45; x, y = math.cos(a) * 32 * k, -4 + math.sin(a) * 17 * k; d = r.randint(6, 12); q = r.choice([1, 2, 4, 4, 5]); (c.line(x - d / 2, y - r.randint(-2, 2), x + d / 2, y + r.randint(-2, 2), SAND[q]) if y < 7 else None)
    c.el(0, -15, 24, 7, WOOD[0]); c.el(0, -14, 22, 5.4, WHITE[3]); c.el(-3, -15, 16, 3.6, WHITE[5]); d = oval(0, 1, 9, 10) & (YY < 10); c.fill(oval(0, 1, 11, 12) & (YY < 10), SAND[5]); c.fill(d, WOOD[0]); c.fill(oval(0, 7, 7, 5) & (YY < 10), WHITE[4]); c.r(20, -44, 2, 30, WOOD[4]); c.poly([(22, -44), (37, -40), (22, -34)], ORANGE[4]); c.p(27, -40, WHITE[5]); [c.curve([(x, y), (x + 3, y - 3), (x + 7, y - 2)], WHITE[5], 2) for x, y in ((-30, 7), (26, 8), (-22, -19))]
@art('co_archNew', G_, depth=8)
def archnew(c):
    """Yours. He's doing it himself. He's never done one before, and it's a bit wonky."""
    for s, y1 in ((-1, -48), (1, -34)): c.curve([(s * 30, 9), (s * 40, -20), (s * 22, y1)], GLASSB[1], 9); c.curve([(s * 30 - 1, 9), (s * 40 - 1, -20), (s * 22 - 1, y1)], GLASSB[4], 4); c.el(s * 30, 7, 9, 4, GLASSB[3])
    ring(c, 0, -30, 40, 9, w=1.4, half=1); slab(c, -6, -54, 8, 9, 2); slab(c, 10, -50, 6, 7, -2); slab(c, 18, -61, 4, 6, 1); ring(c, 0, -30, 40, 9, w=1.4, half=2); c.r(-15, -29, 31, 11, CREAM[5]); c.r(-15, -29, 31, 1, WHITE[5]); word(c, 0, -26, 'SPAEC', RED[3]); c.line(-13, -29, -16, -40, MAG[4]); c.line(14, -29, 17, -37, MAG[4]); c.ball(-14, 6, 4, 3.4, ORANGE, False); c.r(6, 3, 6, 6, MAG[4]); c.r(6, 3, 6, 1, WHITE[5]); c.line(16, 9, 23, 5, METAL[4], 2); c.light(0, -30, 4, '#ff78d6')
@art('co_basin', G_, depth=4)
def basin(c):
    """Somebody's best water, kept for them."""
    c.el(0, 8, 9, 3, NEB[2]); c.curve([(0, 7), (-4, 0), (0, -6)], NEB[3], 4); c.ball(0, -9, 13, 7, NEB, False); c.a[(YY < -10) & oval(0, -9, 13, 7)] = 0; c.el(0, -10, 13, 3.6, NEB[5]); c.el(0, -10, 11, 2.6, CYQ[2]); c.el(-3, -10.6, 5, 1.2, CYQ[4])
@art('co_plaque', G_, depth=3)
def plaque(c):
    """Words, hanging in the air, where it says who was here."""
    c.el(0, 8, 9, 3, GLASSB[3]); ring(c, 0, 7, 7, 2, w=1.2); c.poly([(-14, -20), (13, -22), (14, -5), (-13, -3)], GLASSB[2]); c.line(-14, -20, 13, -22, GLASSB[5]); c.line(-13, -3, 14, -5, MAG[4]); [c.r(-10, y, w, 1, MAG[5]) for y, w in ((-17, 20), (-14, 15), (-11, 18), (-8, 11))]; c.glow(rect(-10, -17, 21, 10), LIT)

# ================================================================ and a few more things for the Hub: stalls that aren't all the same stall, and somewhere to land
def stall_(name, R, I, wares):
    @art(name, 'hubgrown', depth=12)
    def f(c): shell(c, 42, 34, -13, R, I); wares(c); c.light(0, -10, 3.4, '#ffd69a')
def hats(c): [c.ball(x, y + 3, 7, 2.4, H, False) or c.dome(x, y + 3, 4.6, k, H, False) or c.r(x - 4, y + 1, 9, 1, B[4]) for x, y, k, H, B in ((-27, -13, 6, RED, GOLD), (-13, -10, 9, INDIGO, RED), (2, -11, 5, LEAF, WHITE), (16, -10, 10, PURPLE, GOLD), (29, -13, 6, ORANGE, TEAL), (-7, -28, 8, TEAL, WHITE), (9, -28, 5, GOLD, RED))]
def jars(c): [c.r(x - 4, y - 8, 9, 11, CYQ[4]) or c.r(x - 3, y - 4, 7, 6, L[4]) or c.r(x - 3, y - 7, 2, 3, WHITE[5]) or c.r(x - 3, y - 10, 7, 2, WOOD[3]) or c.glowr(x - 3, y - 4, 7, 6, L[4]) for x, y, L in ((-28, -8, PURPLE), (-16, -6, GOLD), (-4, -5, SKY), (9, -5, LEAF), (21, -6, ORANGE), (31, -9, SKY), (-11, -21, RED), (1, -22, GOLD), (13, -21, PURPLE))]
def orbs(c): [c.ball(x, y, r, r, Q) for x, y, r, Q in ((-26, -10, 5, METAL), (-14, -9, 6, GOLD), (0, -9, 7, SKY), (15, -9, 6, RED), (27, -10, 5, LEAF), (-8, -26, 4, ORANGE), (8, -27, 5, PURPLE))]; c.fill(oval(0, -9, 11, 2.4) & ~oval(0, -10, 9, 1.6), CREAM[4])
stall_('ah_stall1', SANDQ, SEA, hats); stall_('ah_stall2', GRAPE, SANDQ, jars); stall_('ah_stall3', SEA, GRAPE, orbs)
@art('ah_pad', 'hubgrown', outline=False, shadow=None)
def pad(c):
    """Where you land: an eye, shut, so that it doesn't get anything in it."""
    for k, col in ((0, NEB[1]), (3, NEB[4]), (6, NEB[2]), (12, SEA[1])): c.el(0, 0, 80 - k, 52 - k * .7, col)
    a = np.arctan2(YY * 1.54, XX + .5); m = oval(0, 0, 66, 42); c.fill(m, SEA[2]); d = np.hypot(XX / 66, YY / 42); q = np.mod(a / (2 * np.pi) * 12 + d * 1.6, 1); c.fill(m & (q < .5), SEA[1]); c.fill(m & (q < .06), SEA[3]); c.el(0, 0, 20, 13, NEB[1]); c.el(0, 0, 18, 11.6, NEB[4]); c.el(0, 0, 14, 9, NEB[3])
    for i in range(12): t = i * math.pi / 6; x, y = math.cos(t) * 73, math.sin(t) * 47; c.el(x, y, 3.4, 2.6, CYQ[4]); c.el(x - .5, y - .6, 1.6, 1.2, WHITE[5]); c.glow(oval(x, y, 3.4, 2.6), (125, 244, 255))
@art('ah_ship0', 'hubgrown', depth=12, shadow=('oval', 6, 10, 44, 7))
def ship0(c):
    """A visitor's: a shell with a sail. It says "BACK SOON" and has a parking ticket."""
    c.poly([(-6, -30), (4, -76), (30, -58), (22, -28)], SANDQ[5]); c.poly([(4, -76), (30, -58), (22, -28), (10, -30)], SANDQ[4]); [c.line(4 + i * 5, -30, 6 + i * 6, -72 + i * 4, SANDQ[3]) for i in range(1, 4)]; [c.curve([(x, 0), (x * 1.2, 6), (x * 1.1, 9)], SEA[2], 3) for x in (-24, 0, 24)]; c.poly([(-46, -14), (-30, -30), (20, -32), (44, -18), (34, 0), (-28, 4)], SEA[3]); c.poly([(-46, -14), (-30, -30), (20, -32), (6, -24), (-26, -20), (-38, -8)], SEA[5]); c.poly([(-40, -8), (44, -18), (34, 0), (-28, 4)], SEA[2]); [c.line(x, -28, x + 5, 1, SEA[1]) for x in (-20, -6, 8, 22)]; c.dome(-30, -16, 9, 9, CYQ); c.glow(oval(-30, -20, 9, 9), (125, 244, 255)); c.r(10, -14, 8, 6, CREAM[5]); c.r(11, -12, 6, 1, RED[3])
@art('ah_ship1', 'hubgrown', depth=12, shadow=('oval', 6, 10, 34, 7))
def ship1(c):
    """A visitor's: a seed, with its feet out. There's a hat on the seat."""
    [c.line(s * 14, -4, s * 26, 8, LEAF[1], 3) or c.r(s * 26 - 4, 8, 9, 2, LEAF[2]) for s in (-1, 1)]; [c.poly([(s * 16, -20), (s * 44, -44), (s * 40, -22), (s * 20, -8)], LEAF[4 if s < 0 else 2]) or c.line(s * 18, -16, s * 42, -40, LEAF[5 if s < 0 else 3]) for s in (-1, 1)]; c.ball(0, -24, 22, 29, AMBER); m = oval(0, -24, 22, 29); [c.fill(m & oval(0, -24, w, 29) & ~oval(0, -24, w - 1.2, 29), AMBER[1]) for w in (8, 17)]; c.el(0, -34, 12, 9, AMBER[1]); c.el(0, -34, 10.6, 7.6, CYQ[3]); c.el(-3, -37, 4, 2.4, CYQ[5]); c.dome(3, -31, 4, 4, RED, False); c.glow(oval(0, -34, 10.6, 7.6), (125, 244, 255)); c.curve([(0, -52), (-2, -62), (7, -66)], LEAF[3], 2); c.poly([(6, -66), (18, -72), (20, -63), (10, -61)], LEAF[4])
