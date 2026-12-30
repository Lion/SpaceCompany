"""Ool-Kanar's shops and public places. A shop is open, and shows you what it's got: hanging in its arms, on its tongue, or both."""
from oolkanar_grown import *
from oolkanar_grown import limb, body, way, look, stalk, spots, foot, plume, bump, shut, spout, home, PG, ROSE

def orbs(*q):
    def f(c):
        for x, y, R, r in q: c.ball(x, y, r, r, R); c.glow(oval(x, y - 1, r * .5, r * .5), AQ)
    return f
def jelly(name, R, L, hang, inside, I=GOLD, rx=43, ry=48, B=-50, eyes=GOLD, extra=None, P=PINK):
    @home(name)
    def f(c):
        """A jelly, hovering, with the way in hanging down the middle and one of everything held out to show you."""
        for s in (-1, 1):
            limb(c, [(s * 28, B), (s * 32, -22), (s * 36, 14), (s * 52, 8), (s * 49, -8)], 4.2, 2, L, AQUA); limb(c, [(s * 18, B), (s * 20, -26), (s * 24, 12), (s * 36, 10), (s * 34, -1)], 4.2, 2, P, GOLD)
        for x, y, g in hang: c.r(x, B, 2, y - B, L[4]); g(c, x + 1, y)
        body(c, 0, [(B, 7), (-40, 5), (-31, 8), (-18, 15), (-2, 17), (9, 14)], P, 5); way(c, 0, 8, 10, I, BONE)
        for i in range(9): u = i / 4 - 1; limb(c, [(u * (rx - 4), B - 2), (u * (rx - 1), B + 6), (u * (rx - 3) + (3 if i % 2 else -3), B + (13 if i % 2 else 9))], 5.4, 2.4, P if i % 2 else R)
        c.dome(0, B + 3, rx, ry, R); c.fill(oval(0, B + 3, rx, ry) & (YY >= B) & (YY < B + 3), R[4])
        for q in (-.64, -.23, .23, .64):
            for y in range(round(B - ry + 6), B): w = math.sqrt(max(0, 1 - ((y - B - 3) / (ry - 2)) ** 2)); X = round(q * rx * w); c.on(X, y) and c.p(X, y, R[2])
        c.el(0, B - ry * .42, 18, 12, R[1]); c.el(0, B - ry * .42 - .6, 17, 11, INDIGO[2]); c.glow(oval(0, B - ry * .42, 17, 11), ROSE); inside(c, 0, round(B - ry * .42))
        for s in (-1, 1): limb(c, [(s * rx * .64, B - ry * .7), (s * rx * .78, B - ry * .94), (s * rx * .98, B - ry * .98)], 3.4, 2.4, R); look(c, s * rx * .98, B - ry, 5, eyes, R, -1)
        if extra: extra(c)
def ball(R, r=6): return lambda c, x, y: c.ball(x, y, r, r, R) or c.glow(oval(x, y - 1, 3, 3), AQ)
def three(A, B_, D): return lambda c, x, y: [c.ball(x + a, y + b, 4.8, 4.8, R) for a, b, R in ((-7, -2, A), (7, -3, B_), (0, 4, D))]

jelly('o_emporium', MAG, LILAC, [(-41, -24, ball(GOLD)), (-24, -28, ball(TEAL)), (24, -30, ball(CORAL)), (41, -22, ball(AQUA))], three(GOLD, AQUA, CORAL))
def hammock(R):
    def f(c, x, y): c.el(x, y, 9, 5, R[1]); c.el(x, y - 1, 8.4, 4, R[4]); c.ball(x - 2, y - 4, 3.6, 3.2, AQUA, False); c.r(x - 4, y - 4, 3, 1, INK)
    return f
def zed(c, x, y): [c.m(x + a, y + b, ['zzzz', '  z ', ' z  ', 'zzzz'], {'z': GOLD[5]}) for a, b in ((-9, 1), (-2, -3), (5, -7))]
jelly('o_inn', INDIGO, TEAL, [(-41, -20, hammock(CORAL)), (41, -22, hammock(GOLD))], zed, AQUA, 43, 40, -52, AQUA, None, LILAC)
def cup(R):
    def f(c, x, y): c.r(x - 5, y - 3, 11, 5, R[3]); c.r(x - 4, y + 2, 9, 2, R[2]); c.r(x - 5, y - 4, 11, 2, GOLD[4]); c.r(x - 5, y - 4, 11, 1, GOLD[5]); c.glowr(x - 5, y - 4, 11, 2, AQ)
    return f
def brew(c, x, y): c.fill(oval(x, y, 17, 11) & (YY > y - 3), GOLD[3]); c.fill(oval(x, y, 17, 11) & (YY > y - 3) & (YY < y - 1), GOLD[5]); [c.ball(x + a, y + b, 2, 2, GOLD, False) for a, b in ((-6, 3), (2, 6), (7, 1))]
def steam(c): [c.curve([(x, -104), (x + 4, -110), (x, -117)], WHITE[4], 2) for x in (-9, 0, 9)]
jelly('o_tea', TEAL, GOLD, [(-40, -23, cup(MAG)), (-24, -29, cup(LILAC)), (24, -27, cup(CORAL)), (40, -24, cup(PINK))], brew, MAG, 40, 50, -50, MAG, steam, CORAL)
def brows(R):
    def f(c, x, y): c.curve([(x - 7, y + 1), (x, y - 6), (x + 7, y + 1)], R[1], 4); c.curve([(x - 7, y), (x, y - 7), (x + 7, y)], R[3], 2)
    return f
def surprised(c):
    for s in (-1, 1): c.el(s * 17, -72, 12, 13, WHITE[2]); c.el(s * 17 - .5, -72.6, 11, 12, WHITE[4]); c.el(s * 17, -70, 6, 7, AQUA[3]); c.el(s * 17, -70, 2, 5, INK); c.r(s * 17 - 4, -75, 2, 3, WHITE[5]); c.curve([(s * 5, -88 - (s > 0) * 5), (s * 17, -97 - (s > 0) * 7), (s * 30, -88 - (s > 0) * 5)], PURPLE[1], 7); c.curve([(s * 5, -89 - (s > 0) * 5), (s * 17, -98 - (s > 0) * 7), (s * 30, -89 - (s > 0) * 5)], PURPLE[3], 4)
jelly('o_brows', CORAL, PURPLE, [(-41, -24, brows(PURPLE)), (-24, -29, brows(ORANGE)), (24, -30, brows(TEAL)), (41, -23, brows(GOLD))], lambda c, x, y: None, AQUA, 42, 46, -50, AQUA, surprised, GOLD)

def scallop(name, R, F, wares, I=AQUA, eyes=GOLD, rib=6.4):
    @home(name)
    def f(c):
        """A shell stood on its hinge and thrown open. What it sells is along its lip."""
        for i in range(9): a = (i - 4) * .33; c.ball(math.sin(a) * 41, -28 - math.cos(a) * 52, 8.6, 8.6, R, False)
        m = (oval(0, -28, 42, 54) & (YY < -14)) | polygon([(-42, -30), (42, -30), (22, 4), (-22, 4)]); g = np.arctan2(XX + .5, -(YY - 10)) * rib; k = np.floor(g + .5); u = g + .5 - k
        c.fill(m, R[3]); c.fill(m & (u < .42), R[4]); c.fill(m & (u > .84), R[1]); c.fill(m & (k > 2), R[2]); c.fill(m & (k > 2) & (u < .3), R[3]); c.fill(m & (np.hypot(XX / 42, (YY + 28) / 54) > .84) & (np.hypot(XX / 42, (YY + 28) / 54) < .9) & (YY < -28), R[2])
        wares(c)
        for s in (-1, 1): limb(c, [(s * 14, -8), (s * 34, -22), (s * 44, -8), (s * 40, 5)], 7, 5, F); stalk(c, s * 38, -20, s * 48, -42, F, eyes, 5, 2.6, -s, s * 5)
        body(c, 0, [(-26, 12), (-16, 20), (2, 38), (9, 36)], F, 7); foot(c, 0, 37, F)
        for i in range(8): x = -35 + i * 10; abs(x) > 12 and (c.el(x, 3, 2.4, 2.4, INDIGO[1]) or c.el(x, 3, 1.6, 1.6, AQUA[4]) or c.p(x, 3, INK))
        way(c, 0, 8, 10, I, R)
def loaf(c, x, y, R=MOSS): c.ball(x, y, 8, 5.6, R); [c.line(x + a, y - 4, x + a + 2, y + 1, R[1]) for a in (-4, 0, 4)]
def shelf(c, y, w, R): c.el(0, y + 3, w, 4, R[1]); c.el(0, y + 2, w, 3.6, R[4]); c.el(-2, y + 1.4, w - 5, 2.2, R[5])
def bread(c): shelf(c, -52, 32, PINK); [loaf(c, x, -57 + abs(x) * .06) for x in (-20, 0, 20)]; shelf(c, -32, 34, PINK); [loaf(c, x, -37, R) for x, R in ((-24, STRAW), (24, MOSS))]; [c.curve([(x, -66), (x + 3, -71), (x, -76)], WHITE[5], 2) for x in (-20, 0, 20)]
scallop('o_bakery', GOLD, CORAL, bread, TEAL, AQUA)
def founts(c):
    shelf(c, -36, 34, AQUA)
    for x, y in ((-24, -40), (0, -62), (24, -40)): c.r(x - 6, y, 13, 3, BONE[4]); c.r(x - 1, y - 7, 3, 7, BONE[3]); c.curve([(x, y - 7), (x - 5, y - 12), (x - 6, y - 1)], AQUA[5]); c.curve([(x, y - 7), (x + 5, y - 12), (x + 6, y - 1)], AQUA[4]); c.ball(x + .5, y - 9, 2.6, 2.6, CORAL, False)
    shelf(c, -58, 14, AQUA)
scallop('o_gifts', LILAC, PINK, founts, GOLD, AQUA)
def rolls(c):
    shelf(c, -34, 34, CORAL)
    for x, h, R in ((-24, 24, MOSS), (-9, 34, AQUA), (8, 30, GREEN), (24, 22, MOSS)): c.tube(x - 6, -34 - h, 13, h, R); c.el(x + .5, -34 - h, 6.6, 3.4, R[5]); c.el(x + .5, -34 - h, 3, 1.4, R[1]); [c.m(x - 4 + (j % 2) * 4, -34 - h + 7 + j * 6, ['ab', 'b '], {'a': R[5], 'b': R[4]}) for j in range((h - 8) // 6)]
scallop('o_moss', BONE, TEAL, rolls, MAG, CORAL)
def pages(c):
    """The bookbinder's: a lettuce coral, all leaves, in volumes."""
    for j, (y, w, R) in enumerate(((-88, 18, LILAC), (-76, 27, PINK), (-63, 34, GOLD), (-50, 38, CORAL), (-37, 41, LILAC), (-25, 38, PINK))):
        o = (j % 2) * 4 - 2
        for x in range(-w, w): k = round(math.sin((x + j * 5) * .42) * 2.4); c.r(x + o, y + k, 1, 9, R[3 if x < w * .4 else 2]); c.r(x + o, y + k, 1, 3, R[5 if x < w * .2 else 4]); c.r(x + o, y + k + 9, 1, 2, R[0])
    body(c, 0, [(-16, 24), (-6, 29), (3, 33), (9, 31)], LILAC, 7); foot(c, 0, 32, LILAC); stalk(c, -18, -86, -30, -108, PINK, AQUA, 5.4, 2.8, 1, -5); stalk(c, 12, -90, 18, -112, PINK, AQUA, 5.4, 2.8, -1, 6); way(c, 0, 8, 10, GOLD, TEAL)
    c.r(14, -72, 17, 5, SAND[4]); c.r(20, -76, 5, 13, SAND[4]); c.r(14, -72, 17, 1, SAND[5]); c.p(17, -70, SAND[2]); c.p(27, -70, SAND[2])      # volume six, with a bandage on
home('o_books')(pages)
@home('o_loaf')
def puffer(c):
    """The Loose Loaf: a puffer fish that has been told to stay down, and can't."""
    for x, e in ((-24, -42), (-12, -20), (12, 20), (24, 42)): c.curve([(x, -44), (x * 1.3, -18), (e, 8)], STRAW[2], 2); c.el(e, 8, 4, 2.6, CORAL[2]); c.el(e, 7, 3.6, 2, CORAL[4])
    body(c, 0, [(-42, 9), (-28, 9), (-14, 15), (2, 19), (9, 16)], CORAL, 5); way(c, 0, 8, 10, AQUA, BONE)
    for i in range(15): a = i / 15 * 6.28; limb(c, [(math.sin(a) * 34, -66 - math.cos(a) * 25), (math.sin(a) * 47, -66 - math.cos(a) * 36)], 4, 1, ORANGE)
    for s in (-1, 1): limb(c, [(s * 34, -62), (s * 48, -56), (s * 56, -66)], 6, 3, GOLD)
    c.ball(0, -66, 40, 30, STRAW); c.fill(oval(0, -66, 40, 30) & (YY > -53), BONE[4]); c.fill(oval(0, -66, 40, 30) & (YY > -53) & (XX > 12), BONE[3]); c.fill(oval(0, -66, 40, 30) & (YY > -42), BONE[2])
    for x, y in ((-10, -88), (6, -90), (20, -84), (-24, -80), (28, -72), (-32, -66)): c.ball(x, y, 2.6, 2.2, ORANGE, False)
    for s in (-1, 1): look(c, s * 17, -70, 8, AQUA, GOLD, -s * 2, .1)
    c.el(0, -57, 4.6, 5, MAG[1]); c.el(0, -57.6, 3, 3.4, MAG[0])
    for x, y in ((-34, -26), (34, -24), (-17, -20)): c.r(x, y - 16, 1, 12, STRAW[1]); loaf(c, x, y - 3, STRAW)
def hat(c, x, y, k):
    if k == 0: c.el(x, y, 9, 3, IRON[1]); c.r(x - 5, y - 11, 11, 11, IRON[2]); c.r(x - 5, y - 11, 3, 11, IRON[4]); c.r(x - 5, y - 3, 11, 2, CORAL[3])
    if k == 1: c.poly([(x - 8, y), (x + 8, y), (x + 1, y - 16)], GOLD[3]); c.poly([(x - 8, y), (x - 2, y), (x + 1, y - 16)], GOLD[5]); c.ball(x + 1, y - 16, 2.6, 2.6, MAG, False)
    if k == 2: c.dome(x, y, 7, 8, TEAL); c.el(x, y, 11, 2.8, TEAL[2]); c.el(x - 1, y - .6, 10, 2, TEAL[4]); c.ball(x + 4, y - 3, 2.4, 2.4, PINK, False)
    if k == 3: c.r(x - 7, y - 6, 15, 6, GOLD[3]); [c.poly([(x + a - 3, y - 5), (x + a + 3, y - 5), (x + a, y - 12)], GOLD[4]) for a in (-5, 0, 5)]; c.r(x - 7, y - 1, 15, 1, GOLD[1])
    if k == 4: c.ball(x, y - 4, 8, 6, CORAL); c.r(x - 9, y - 1, 18, 3, CORAL[4]); c.ball(x, y - 11, 3, 3, WHITE, False)
@home('o_hats')
def octopus(c):
    """The hat shop: somebody with a great many arms, and a hat for each."""
    A = ((-54, -30, 0), (-46, -66, 1), (46, -68, 2), (55, -32, 3))
    for x, y, k in A: s = 1 if x > 0 else -1; limb(c, [(s * 14, -30), (s * 36, -14), (s * 62, y + 22), (x, y)], 6.4, 2.8, PURPLE); hat(c, x, y - 1, k)
    for s in (-1, 1):
        limb(c, [(s * 14, -12), (s * 30, 6), (s * 44, 12), (s * 52, 0)], 7, 2.6, PURPLE); limb(c, [(s * 12, -8), (s * 22, 10), (s * 34, 9)], 7, 4, PURPLE)
        for i in range(4): c.el(s * (24 + i * 7), 5 + (i % 2), 2, 1.5, PINK[4])
    c.ball(0, -58, 30, 29, PURPLE); body(c, 0, [(-46, 24), (-34, 20), (-18, 20), (0, 25), (9, 23)], PURPLE); spots(c, [(-15, -74, 4), (6, -80, 3), (19, -66, 3)], LILAC)
    for s in (-1, 1): look(c, s * 11, -48, 7, GOLD, PURPLE, 0)
    hat(c, 0, -85, 4); way(c, 0, 8, 10, GOLD, PINK)
@home('o_sticks')
def upsidedown(c):
    """The Surprised Stick: a jelly that lies on its back. It's the only creature in the city that looks like an umbrella, and it's the wrong way up."""
    for i in range(9): u = i / 4 - 1; limb(c, [(u * 26, -58), (u * 40, -78), (u * 46, -92 + abs(u) * 16), (u * 38, -98 + abs(u) * 18)], 5, 2, (AQUA, PINK)[i % 2], (GOLD, CORAL)[i % 2])
    m = oval(0, -62, 46, 30) & (YY > -62); c.ball(0, -62, 46, 30, TEAL); c.fill(oval(0, -62, 47, 31) & (YY < -61), TEAL[1]); c.a[(YY < -70) & (np.abs(XX) < 47) & (c.a[..., :3] == TEAL[1]).all(-1)] = 0
    for i in range(9): u = i / 4 - 1; limb(c, [(u * 26, -60), (u * 38, -76), (u * 45, -88 + abs(u) * 16), (u * 38, -95 + abs(u) * 18)], 5, 2, (AQUA, PINK)[i % 2], (GOLD, CORAL)[i % 2])
    c.el(0, -61, 47, 7, TEAL[1]); c.el(-.5, -62, 46, 6, TEAL[5]); c.el(0, -61.4, 40, 4, MAG[1])
    for i in range(5): u = i / 2 - 1; limb(c, [(u * 30, -61), (u * 36, -72), (u * 44, -78)], 4.4, 2, (PINK, AQUA)[i % 2], CORAL)
    body(c, 0, [(-34, 13), (-24, 12), (-12, 20), (2, 27), (9, 25)], TEAL, 6); foot(c, 0, 26, TEAL)
    for s, R in ((-1, MAG), (1, GOLD)): c.r(s * 36, -30, 2, 37, WOOD[4]); c.poly([(s * 36 - 8, 0), (s * 36 + 9, 0), (s * 36 + 1, -30)], R[3]); c.poly([(s * 36 - 8, 0), (s * 36 - 1, 0), (s * 36 + 1, -30)], R[5]); c.curve([(s * 36, 6), (s * 36 + 4, 11), (s * 36 + 8, 6)], WOOD[3], 2)
    look(c, -20, -44, 5.4, GOLD, TEAL, 1); look(c, 20, -44, 5.4, GOLD, TEAL, -1); way(c, 0, 8, 10, CORAL, AQUA)
def horn(c, pts, w0, w1, R):
    P = limb(c, pts, w0, w1, R); x, y, w = P[-1]; q = P[-6]; f = 1 if x > q[0] else -1; c.el(x, y, w + 4, w + 5, R[1]); c.el(x - .5, y - .6, w + 3.4, w + 4.4, R[5]); c.el(x + f, y, w + .6, w + 1.4, MAG[1]); c.el(x + f * 2, y + 1, w - 2, w - 1, MAG[0])
@home('o_winds')
def horns(c):
    """Second Winds: every instrument in the shop is still growing out of it."""
    horn(c, [(0, -10), (-34, -20), (-14, -64), (-44, -74)], 4, 10, BONE); horn(c, [(4, -10), (34, -14), (10, -66), (40, -60)], 4, 9, GOLD); horn(c, [(0, -20), (-10, -60), (14, -70), (2, -98)], 5, 11, CORAL)
    body(c, 0, [(-34, 12), (-26, 17), (-12, 26), (2, 33), (9, 31)], AQUA, 8); foot(c, 0, 32, AQUA); [c.el(x, y, 2.4, 2, AQUA[0]) for x, y in ((-20, -10), (-15, -17), (16, -17), (21, -10))]
    stalk(c, -22, -6, -42, -30, AQUA, MAG, 5.2, 2.8, 1, -8); stalk(c, 22, -6, 44, -30, AQUA, MAG, 5.2, 2.8, -1, 8); way(c, 0, 8, 10, GOLD, CORAL)

# ---------------------------------------------------------------- everything else with a name
@home('o_gate', 12)
def hut(c):
    """Pom's hut: it puts its hands up, to show you how."""
    for s in (-1, 1): limb(c, [(s * 14, -20), (s * 34, -18), (s * 30, -48)], 5.4, 3.4, CORAL); X = s * 30; [limb(c, [(X, -50), (X + a, -56), (X + a * 1.4, -62)], 3, 1.8, CORAL) for a in (-6, 0, 6)]; c.ball(X, -51, 6.4, 6, CORAL)
    body(c, 0, [(-64, 9), (-58, 16), (-44, 19), (-20, 20), (0, 25), (9, 23)], CORAL)
    for y in range(-60, 8, 14): q = rect(-40, y, 80, 6) & (c.a[..., 3] > 0) & (np.abs(XX) < 24); c.fill(q & (XX < 8), BONE[4]); c.fill(q & (XX >= 8), BONE[2]); c.fill(q & (XX < -4), BONE[5])
    look(c, 0, -46, 10, AQUA, CORAL, 0); foot(c, 0, 24, CORAL); way(c, 0, 8, 9, GOLD, TEAL)
@home('o_embassy')
def embassy(c):
    """It's holding somebody else's world, very carefully."""
    for s in (-1, 1): limb(c, [(s * 18, -14), (s * 46, -26), (s * 38, -62), (s * 24, -70)], 7, 3.4, INDIGO, GOLD)
    body(c, 0, [(-46, 16), (-38, 15), (-22, 24), (-4, 31), (4, 33), (9, 31)], INDIGO, 8); foot(c, 0, 32, INDIGO); c.ball(0, -72, 27, 27, BLUE); m = oval(0, -72, 26.4, 26.4)
    for x, y, a, b in ((-13, -82, 10, 7), (-7, -68, 6, 9), (13, -74, 8, 10), (7, -54, 8, 4)): c.fill(m & oval(x, y, a, b), GREEN[2]); c.fill(m & oval(x - 1, y - 1.4, a - 1.6, b - 1.6), GREEN[4])
    c.fill(m & (YY < -93), WHITE[5]); c.fill(m & (YY > -50), WHITE[4])
    for s in (-1, 1): limb(c, [(s * 12, -36), (s * 30, -36), (s * 26, -56)], 5, 3, INDIGO, AQUA); look(c, s * 21, -10, 5, GOLD, LILAC, -s)
    way(c, 0, 8, 10, AQUA, GOLD)
cups('o_waiting', (PINK, AQUA, LILAC), GOLD, 1, 4); squirt('o_second', INDIGO, CORAL, 1, GOLD, twin=True)
@home('o_minutes')
def minutes(c):
    """Every meeting there has ever been, and it shows."""
    for x, y, r, R in ((-22, -52, 15, LILAC), (20, -58, 14, LILAC), (0, -72, 17, LILAC), (-31, -26, 17, PURPLE), (31, -28, 17, PURPLE), (0, -42, 24, PURPLE), (-17, -14, 20, LILAC), (18, -14, 20, PURPLE)): c.ball(x, y, r, r, R)
    for x, y in ((-24, -64), (-6, -88), (12, -84), (28, -68), (-40, -34), (40, -36), (-10, -58), (12, -50)): c.r(x - 4, y - 5, 9, 11, WHITE[4]); c.r(x - 4, y - 5, 9, 1, WHITE[5]); [c.r(x - 2, y - 2 + i * 3, 5, 1, LILAC[2]) for i in range(3)]
    body(c, 0, [(-10, 26), (3, 34), (9, 32)], PURPLE, 7); foot(c, 0, 33, PURPLE); look(c, -14, -34, 5, GOLD, PURPLE, 1); look(c, 15, -34, 5, GOLD, PURPLE, -1); way(c, 0, 8, 10, AQUA, PINK)
@home('o_startower', 12)
def longsight(c):
    """The Star Tower: one very long eye."""
    limb(c, [(0, -30), (-22, -74), (22, -92), (4, -136), (36, -150)], 13, 9, TEAL, None, True)
    x, y = 36, -150; c.el(x, y, 17, 17, TEAL[1]); c.el(x - .5, y - .5, 16.2, 16.2, TEAL[4]); c.el(x + 2, y - 2, 13, 13, WHITE[4]); c.el(x + 5, y - 5, 8.6, 8.6, GOLD[3]); c.el(x + 4.6, y - 5.6, 7, 7, GOLD[4]); c.el(x + 6, y - 6, 3, 5, INK); c.r(x - 1, y - 11, 3, 4, WHITE[5])
    body(c, 0, [(-46, 14), (-34, 16), (-14, 24), (2, 32), (9, 30)], TEAL, 8); foot(c, 0, 31, TEAL)
    for s in (-1, 1): limb(c, [(s * 20, -4), (s * 38, -18), (s * 36, -40), (s * 24, -50)], 5, 2.4, CORAL, GOLD)
    way(c, 0, 8, 9, GOLD, CORAL)
@home('o_forty', 16)
def forty(c):
    """Home to forty children: a spout each, nearly, and somebody at every one."""
    q = [(-38, -30, -46, -52, TEAL), (38, -30, 47, -54, AQUA), (-28, -50, -34, -82, GOLD), (27, -52, 34, -84, LILAC), (-10, -62, -14, -104, MAG), (11, -60, 15, -98, ORANGE)]
    for x, y, X, Y, R in q: limb(c, [(x * .5, -12), (x, y), (X, Y)], 11, 8, R); c.el(X, Y, 11, 4.6, R[5]); c.el(X, Y, 7.6, 2.8, R[0])
    body(c, 0, [(-62, 10), (-52, 24), (-34, 36), (-14, 41), (2, 44), (9, 42)], CORAL, 11); foot(c, 0, 43, CORAL)
    for (x, y, X, Y, R), I in zip(q, (GOLD, MAG, AQUA, CORAL, AQUA, TEAL)): limb(c, [(X, Y + 1), (X + (3 if X < 0 else -3), Y - 9)], 2.6, 2, R); look(c, X + (3 if X < 0 else -3), Y - 11, 5, I, R, 1 if X < 0 else -1); c.fill(oval(X, Y, 11, 4.6) & (YY > Y + 1.8) & ~oval(X, Y, 7.6, 2.8), R[4])
    for i, (x, y) in enumerate(((-28, -26), (-14, -40), (4, -44), (20, -36), (31, -20), (-33, -8), (33, -4))): look(c, x, y, 4.2, (AQUA, GOLD, MAG)[i % 3], BONE, (-1, 0, 1)[i % 3])
    way(c, 0, 8, 10, AQUA, GOLD); way(c, -23, 8, 5, MAG, BONE); way(c, 22, 8, 5, GOLD, BONE)
@home('o_walker', 12)
def walker(c):
    """Oolma's house. It has feet."""
    for s, k in ((-1, 0), (1, 3)): limb(c, [(s * 14, -26), (s * 24, -14 - k), (s * 15, 3 - k)], 7, 5.4, CORAL, None, True); c.ball(s * 17, 6 - k, 11, 4.6, CORAL); [c.ball(s * 17 - 8 + i * 6, 8 - k, 3.2, 2.8, CORAL, False) for i in range(4)]
    for i in range(5): u = i / 2 - 1; limb(c, [(u * 15, -70), (u * 28, -92), (u * 34, -110 + abs(u) * 14)], 5, 2.2, GOLD, (AQUA, CORAL)[i % 2])
    c.el(0, -70, 23, 7, LILAC[5]); c.el(0, -69, 19, 4.6, MAG[0]); body(c, 0, [(-68, 22), (-60, 19), (-44, 27), (-28, 30), (-20, 24), (-16, 12)], LILAC, 8); stalk(c, -22, -44, -38, -62, LILAC, AQUA, 5.4, 3, 1, -8); way(c, 0, -20, 9, AQUA, GOLD, False); c.line(-5, -18, -7, 8, WOOD[4]); c.line(4, -18, 6, 8, WOOD[4]); [c.r(-6, y, 12, 1, WOOD[5]) for y in range(-14, 8, 5)]
    limb(c, [(38, 8), (40, -6), (38, -16)], 2.4, 2, BONE); c.el(38, -22, 14, 8, BONE[2]); c.el(37.5, -22.6, 13, 7, BONE[5]); [c.r(x, y, w, 2, MAG[2]) for x, y, w in ((30, -27, 6), (38, -27, 8), (29, -23, 9), (40, -23, 7), (32, -19, 10))]
@home('o_tall', 12)
def tall(c):
    """As much house as they could get away with, and then a hat."""
    P = [(0, 20), (6, 17), (-5, 15), (5, 13), (-2, 11)]; Rs = (TEAL, CORAL, GOLD, MAG, AQUA); y = 9; F = []
    for i, (x, w) in enumerate(P): h = 44 - i * 5; F.append((x, w, y, h)); y -= h - 5
    y += 5
    for i, (x, w, q, h) in reversed(list(enumerate(F))):
        s = 1 if i % 2 else -1; i and stalk(c, x + (w - 2) * s, q - h * .4, x + (w + 13) * s, q - h * .8, Rs[i], (AQUA, GOLD)[i % 2], 4.4, 2.2, s)
        c.el(x, q - h, w + 5, 5, Rs[i][5]); c.el(x, q - h, w + 1, 3, Rs[i][0]); body(c, x, [(q - h + 2, w + 4), (q - h + 6, w - 2), (q - h * .5, w - 1), (q - 4, w + (6 if not i else 1)), (q, w + (5 if not i else 0))], Rs[i], 6)
    c.el(-2, y + 1, 17, 4, IRON[1]); c.r(-11, y - 20, 19, 21, IRON[2]); c.r(-11, y - 20, 5, 21, IRON[4]); c.r(-11, y - 4, 19, 4, CORAL[3]); c.r(-11, y - 20, 19, 1, IRON[5]); foot(c, 0, 26, TEAL); way(c, 0, 8, 9, GOLD, LILAC)
@home('o_bells')
def bellhouse(c):
    """Two ways in, two bells, one argument."""
    spout(c, -16, 21, -64, -9, 4, GOLD, AQUA, 1, 0, False, CORAL, False); spout(c, 17, 21, -50, 9, -4, CORAL, GOLD, -1, 0, False, AQUA, False)
    for s, y, R in ((-1, -46, AQUA), (1, -36, MAG)): limb(c, [(s * 26, y + 14), (s * 44, y), (s * 42, y - 12), (s * 47, y - 8)], 3.4, 2, R); X = s * 47; c.dome(X, y + 11, 8, 17, R); c.el(X, y + 11, 9.6, 3, R[2]); c.el(X - .5, y + 10.4, 9, 2.2, R[5]); c.ball(X, y + 14, 2.6, 2.6, GOLD, False)
    way(c, -16, 8, 8, AQUA, BONE); way(c, 17, 8, 8, MAG, BONE)
squirt('o_clinic', PINK, TEAL, 1, WHITE, True)
@home('o_quiet', 12)
def quiet(c):
    """Gruu's: an anemone that has gone in, and has its eyes shut."""
    for i in range(7): u = i / 3 - 1; limb(c, [(u * 24, -40), (u * 30, -62 + abs(u) * 10), (u * 4, -66), (u * 5, -48)], 6, 3, LILAC)
    body(c, 0, [(-44, 14), (-36, 25), (-20, 31), (-2, 32), (9, 30)], INDIGO, 9); foot(c, 0, 31, INDIGO)
    for s in (-1, 1): stalk(c, s * 22, -18, s * 36, -30, INDIGO, AQUA, 5.4, 2.8, 0, s * 8); shut(c, s * 36, -30, 5.6, INDIGO)
    shut(c, 0, -28, 7, LILAC); way(c, 0, 8, 9, LILAC, INDIGO)
@home('o_baths', 18)
def baths(c):
    """The Slow Baths: a great shell, open like a smile, with a frill, and steam coming out."""
    for i in range(11): a = (i - 5) * .29; c.ball(math.sin(a) * 58, -6 - math.cos(a) * 46, 8, 7, AQUA, False)
    m = oval(0, -4, 59, 48) & (YY < 8); c.fill(m, AQUA[3]); g = np.arctan2(XX + .5, -(YY - 26)) * 7.6; k = np.floor(g + .5); u = g + .5 - k
    c.fill(m & (u < .42), AQUA[4]); c.fill(m & (k > 2), AQUA[2]); c.fill(m & (k > 2) & (u < .4), AQUA[3]); c.fill(m & (u > .86), AQUA[1])
    e = oval(0, 4, 40, 28) & (YY < 8)
    for i in range(13): a = (i - 6) * .27; c.ball(math.sin(a) * 42, 4 - math.cos(a) * 29, 6, 5, PINK, False)
    c.fill(oval(0, 4, 42, 30) & (YY < 8), PINK[2]); c.fill(e, INDIGO[1]); w = oval(0, 6, 38, 11) & (YY < 8); c.fill(w, AQUA[2]); c.fill(w & (YY < -2), AQUA[4]); [c.r(x, y, 5, 1, AQUA[5]) for x, y in ((-28, 2), (-18, -1), (18, 0), (26, 3))]; c.glow(w, AQ)
    for x, R in ((-26, GOLD), (25, CORAL)): c.ball(x, -1, 5, 5, R); c.r(x - 2, -2, 4, 1, INK)
    for s in (-1, 1): stalk(c, s * 40, -34, s * 58, -56, AQUA, GOLD, 6, 3.4, -s, s * 4); limb(c, [(s * 50, 8), (s * 62, 4), (s * 60, -10)], 5, 2.6, PINK, GOLD)
    body(c, 0, [(-24, 9), (-14, 16), (2, 20), (9, 18)], PINK, 5); way(c, 0, 8, 10, GOLD, BONE); [c.smoke(x, -54) for x in (-14, 8)]
@home('o_hangar', 20)
def hangar(c):
    """The shell of something that was not small at all, with a ship's worth of bits in it, and its sister keeping an eye on them."""
    d = np.hypot((XX + .5) / 50, (YY - 8) / 62); m = (d <= 1) & (YY < 9); b = np.floor(d * 11); c.fill(m, LILAC[3]); c.fill(m & (b % 2 == 0), LILAC[4]); c.fill(m & (d * 11 - b < .22), LILAC[1]); c.fill(m & (d * 11 - b > .8) & (XX < 8), LILAC[5]); c.fill(m & (XX > 26 - YY * .1) & (b % 2 == 0), LILAC[2]); c.fill(m & (XX > 26 - YY * .1) & (b % 2 == 1), LILAC[1])
    for i in range(9): a = (i - 4) * .36; bump(c, math.sin(a) * 50, 7 - math.cos(a) * 62, 5, LILAC)
    c.fill(oval(0, 9, 34, 38) & (YY < 9), BONE[2]); c.fill(oval(-1, 8, 33, 37) & (YY < 9), BONE[5]); c.fill(oval(0, 9, 30, 34) & (YY < 9), INDIGO[0]); [c.r(x, -18, 1, 10, LILAC[2]) for x in (-14, 0, 13)]
    c.ball(-17, 0, 8, 8, GOLD); c.el(-17, 0, 3, 3, GOLD[1]); c.ball(15, 2, 7, 6, CORAL); c.curve([(-6, -10), (4, -2), (14, -10)], TEAL[4], 3); c.r(-3, 0, 8, 8, TEAL[3]); c.r(-3, 0, 8, 1, TEAL[5]); [c.glowr(x, -9, 3, 3, AQ) or c.r(x, -9, 3, 3, AQUA[4]) for x in (-15, -1, 12)]
    for s in (-1, 1): stalk(c, s * 34, -22, s * 50, -44, LILAC, GOLD, 5.6, 3, -s, s * 5)
@home('o_customs')
def customs(c):
    """The customs: one very long arm, for stamping your hand."""
    limb(c, [(20, -28), (52, -50), (64, -14), (50, -8)], 6, 3.4, GOLD); c.ball(50, -6, 7, 5, MAG); look(c, 50, -6, 3.6, AQUA, MAG, 0); limb(c, [(-20, -28), (-44, -34), (-44, -60)], 6, 3, GOLD, AQUA)
    for i in range(5): u = i / 2 - 1; limb(c, [(u * 14, -56), (u * 24, -74), (u * 26, -88 + abs(u) * 10)], 4.6, 2, GOLD, (AQUA, CORAL)[i % 2])
    body(c, 0, [(-58, 20), (-52, 18), (-34, 26), (-10, 30), (2, 33), (9, 31)], TEAL, 8); c.el(0, -58, 21, 6, TEAL[5]); c.el(0, -57.4, 17, 4, TEAL[0]); foot(c, 0, 32, TEAL); look(c, -11, -36, 5.4, CORAL, TEAL, 1); look(c, 11, -36, 5.4, CORAL, TEAL, 1); way(c, 0, 8, 9, CORAL, GOLD)
