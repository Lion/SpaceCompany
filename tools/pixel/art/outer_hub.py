"""The Galactic Hub: a round concourse with shops round it, a garden below, and a quarter for each of the five powers."""
from px import *
from hub import FAC, VIOL, CYAN, PLUM, CORL, BONEH, DUSK
from planets import ICE
from nature import stone, foliage
from seafront import word, FONT
from outer_camps import door, port
from outer_people import AMBER, PEARL, ROSEQ, SKY, RUST, NIGHT, CLAY
GLASS = ramp('1c2458', '2c4488', '4474b8', '74a8dc', 'b0dcf4', 'f0ffff'); LIMEQ = (190, 255, 130); CY = (125, 244, 255); WARM = (255, 200, 110)

NEON = ramp('0c3a5a', '12688a', '1fa6c0', '4fdcee', 'a4f6ff', 'f0ffff'); PANEL = ramp('241c50', '382e74', '54489c', '7468b8', '9c90dc', 'd4ccf8'); SCRAP = ramp('341c30', '5c3038', '8c4c40', 'b06c50', 'd49870', 'f4c8a0'); JADE = ramp('123a40', '1c5a50', '2c8460', '54b078', '90d898', 'd8f8c8'); MARB = ramp('5a5470', '8c849c', 'bcb4c0', 'e4dcdc', 'f8f4ec', 'ffffff')
FONT.setdefault('Q', '.a.a.aa.aaa..aa')
def box_(c, w, h, R, base=10, top=4): c.box(-w, base - h, 2 * w, h, R, top)
def neon(c, x, y, text, R=NEON, w=None, back=IRON):
    """A lit sign. It glows after hours."""
    n = w or len(text) * 4 + 7; c.r(x - n // 2, y - 2, n, 9, back[0]); c.r(x - n // 2, y - 2, n, 1, back[3]); c.r(x - n // 2, y + 6, n, 1, back[2]); word(c, x, y, text, R[4]); q = rect(x - n // 2, y, n, 5) & (c.a[..., 0] == R[4][0]) & (c.a[..., 1] == R[4][1]); c.glow(q, R[4])
def awning(c, x, y, w, A, B, h=8, s=6):
    for i in range(w): k = i // s; R = B if k % 2 else A; j = h + (2 if i % s in (2, 3) else 1 if i % s in (1, 4) else 0); c.r(x + i, y, 1, j, R[3]); c.r(x + i, y, 1, 2, R[4]); c.p(x + i, y + j - 1, R[2])
    c.r(x, y, w, 1, A[5])
def emblem(c, n, x, y, k=1): A, B, lit, pic = FAC[n]; [c.r(x + i * k, y + j * k, k, k, B[3 if ch == 'a' else 4]) for j, row in enumerate(pic) for i, ch in enumerate(row) if ch in 'ab']

# ================================================================ the concourse
def shop(name, wall, roof, sign, sR, dR, front, A=None, B=CREAM, h=36, extra=None):
    """A shop unit: a lit sign, an awning, a wide window with something in it, and a door."""
    @art(name, 'hubtown', depth=16)
    def f(c):
        box_(c, 33, h, wall, 10, 5); c.r(-33, 6, 66, 4, wall[1]); c.r(-33, 6, 66, 1, wall[4]); [c.r(x, 10 - h, 2, h - 4, wall[4 if x < 0 else 2]) for x in (-33, 31)]
        c.r(-36, 4 - h, 72, 5, roof[3]); c.r(-36, 4 - h, 72, 1, roof[5]); c.r(-36, 8 - h, 72, 1, roof[1]); neon(c, 0, 13 - h, sign, sR); c.r(-29, -9, 38, 15, INDIGO[0]); c.r(-30, -10, 40, 1, wall[5]); c.r(-30, 5, 40, 2, wall[5]); c.glowr(-29, -9, 38, 15, WARM); front(c)
        if A: awning(c, -32, -14, 44, A, B)
        door(c, 21, 10, 13, 21, dR); extra(c, 4 - h) if extra else None; c.light(-10, 12, 2.4); c.light(0, 14 - h, 2, '#%02x%02x%02x' % sR[4])
    return f
@art('hb_stargate', 'hubtown', 6, depth=14)
def gate(c, f):
    """Arrivals. Every Stargate in the galaxy comes out here."""
    o = lambda r: oval(0, -44, r, r); c.fill(o(47), PANEL[1]); c.fill(o(46), PANEL[4]); c.fill(o(46) & (XX + YY > -40), PANEL[2]); c.fill(o(39), PANEL[1]); d = np.hypot(XX + .5, YY + 44.5); th = np.arctan2(YY + 44.5, XX + .5); s = np.sin(th * 3 + d * .24 - f * math.pi / 3)
    c.fill(o(37), VIOL[1]); c.fill(o(37) & (s > -.2), VIOL[2]); c.fill(o(37) & (s > .45), NEON[2]); c.fill(o(37) & (s > .82), NEON[4]); c.fill(o(12), NEON[3]); c.fill(o(7), NEON[5]); c.glow(o(37), (150, 160, 255))
    for i in range(8): a = i * math.pi / 4 + .39; x, y = math.cos(a) * 42.5, -44 + math.sin(a) * 42.5; c.ball(x, y, 4, 4, GOLD); c.el(x, y, 2, 2, NEON[4 if (i + f) % 3 else 5]); c.glow(oval(x, y, 2, 2), CY)
    for j in range(3): c.r(-34 - j * 5, -4 + j * 5, 68 + j * 10, 5, PANEL[4]); c.r(-34 - j * 5, -4 + j * 5, 68 + j * 10, 1, PANEL[5]); c.r(-34 - j * 5, j * 5, 68 + j * 10, 1, PANEL[1])
    c.light(0, -30, 7, '#8f9cff')
@art('hb_starmap', 'hubtown', 4, depth=6)
def starmap(c, f):
    """The galaxy, on a table. You're the small dot near the edge."""
    c.box(-22, 0, 45, 10, PANEL, 4); c.poly([(-22, -4), (23, -4), (36, -34), (-35, -34)], VIOL[1]); c.poly([(-22, -4), (23, -4), (35, -32), (-34, -32)], VIOL[0]); r = random.Random(8)
    for i in range(110): t = r.random(); a = t * 6 + (i % 2) * math.pi + r.gauss(0, .2); x, y = math.cos(a) * 26 * t, -19 + math.sin(a) * 11 * t; c.p(round(x), round(y), (ROSEQ if t < .3 else NEON if i % 3 else AMBER)[4])
    c.el(0, -19, 4, 2.4, AMBER[5]); c.r(19, -12, 2, 2, RED[4] if f % 4 < 2 else WHITE[5]); c.glow(polygon([(-22, -4), (23, -4), (35, -32), (-34, -32)]) & (c.a[..., 1] > 140), CY); c.light(0, -14, 3, '#a4f6ff')
@art('hb_umbrella', 'hubtown', depth=3)
def umb(c): c.box(-6, 0, 13, 9, METAL, 3); c.line(0, -1, 4, -22, WOOD[3], 2); c.poly([(1, -2), (-2, -17), (4, -21), (7, -16), (4, -2)], ORANGE[3]); c.line(1, -4, 2, -18, ORANGE[5]); c.line(4, -4, 5, -17, ORANGE[1]); c.curve([(4, -22), (5, -28), (10, -25)], WOOD[4], 2)
def crate(R, n): 
    def f(c): c.box(-11, -7, 23, 16, R, 6); c.r(-11, 0, 23, 2, R[1]); c.r(-6, -7, 2, 16, R[4]); c.r(5, -7, 2, 16, R[4])
    return f



# ---- the Slow Garden
def gtree(R, T, seed):
    def f(c): c.curve([(0, 9), (-4, -6), (2, -20)], T[2], 5); c.curve([(-1, 9), (-5, -6), (1, -20)], T[4], 2); c.curve([(0, -10), (9, -16), (13, -24)], T[2], 3); foliage(c, [(-10, -28, 11, 9), (12, -30, 11, 9), (0, -38, 15, 12), (2, -24, 12, 7)], R, seed); r = random.Random(seed); [(c.r(x, y, 2, 2, AMBER[5]), c.glowr(x, y, 2, 2, AMBER[4])) for x, y in [(r.randint(-15, 15), r.randint(-44, -22)) for _ in range(7)]]
    return f
art('hb_tree0', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(TEAL, WOOD, 3)); art('hb_tree1', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(PURPLE[:1] + ROSEQ[1:], DARKWOOD, 5)); art('hb_tree2', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(LEAF, WOOD, 8))
def bed(A, B, s):
    def f(c): r = random.Random(s); c.el(0, 4, 17, 7, LEAF[1]); [c.m(x, y, ['ab', 'b.'], dict(a=LEAF[4], b=LEAF[2])) for x, y in [(r.randint(-15, 12), r.randint(-1, 8)) for _ in range(22)]]; [(c.r(x, y + 3, 1, 3, LEAF[2]), c.m(x - 1, y, ['.a.', 'aba', '.a.'], dict(a=R[4], b=GOLD[4]))) for x, y, R in [(r.randint(-14, 13), r.randint(-6, 5), A if r.random() < .5 else B) for _ in range(12)]]
    return f
art('hb_bedA', 'hubtown', outline=False, shadow=None)(bed(ROSEQ, WHITE, 1)); art('hb_bedB', 'hubtown', outline=False, shadow=None)(bed(SKY, PURPLE, 2)); art('hb_bedC', 'hubtown', outline=False, shadow=None)(bed(AMBER, RED, 3))

# ================================================================ the Carnelian Resistance: scrap, bunting and folding chairs
def patch(c, x, y, w, h, seed):
    """A wall made of what there was."""
    r = random.Random(seed); Q = (SCRAP, RUST, METAL, RED, CLAY); i = 0
    while i < w:
        n = min(r.randint(9, 15), w - i); j = 0
        while j < h: k = min(r.randint(8, 14), h - j); R = Q[r.choice([0, 0, 1, 1, 2, 3, 4])]; c.r(x + i, y + j, n, k, R[3]); c.r(x + i, y + j, n, 1, R[4]); c.r(x + i, y + j + k - 1, n, 1, R[1]); c.r(x + i + n - 1, y + j, 1, k, R[2]); c.p(x + i + 1, y + j + 2, R[5]); c.p(x + i + n - 3, y + j + 2, R[1]); j += k
        i += n
def bunting(c, x0, y0, x1, y1, sag=6):
    c.curve([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2), (x1, y1)], CREAM[4]); n = max(3, int((x1 - x0) // 9))
    for i in range(n): t = (i + .5) / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + 4 * sag * t * (1 - t); c.poly([(x - 3, y), (x + 3, y), (x, y + 6)], (RED, GOLD, CREAM)[i % 3][3 if i % 3 < 2 else 4])
@art('hb_catapult', 'hubtown', depth=10)
def cat_(c):
    """A siege engine in slippers, loaded with a cushion."""
    c.r(-32, -4, 64, 6, WOOD[3]); c.r(-32, -4, 64, 1, WOOD[5]); [(c.el(x, 3, 8, 7, WOOD[1]), c.el(x, 3, 6, 5.2, WOOD[3]), c.el(x, 3, 2, 2, IRON[2]), c.el(x, 8.6, 8, 3, ROSEQ[3]), c.el(x - 3, 7.6, 3, 1.4, ROSEQ[5])) for x in (-22, 21)]; c.line(-2, -2, 5, -30, WOOD[2], 4); c.line(14, -2, 5, -30, WOOD[2], 3); c.line(24, -7, -24, -31, WOOD[3], 4); c.line(24, -9, -24, -33, WOOD[5]); c.el(-26, -33, 8, 3, WOOD[1]); c.ball(-26, -38, 9, 5.4, PURPLE); [c.ball(x, -36, 1.8, 1.8, GOLD, False) for x in (-34, -18)]; c.r(20, -9, 9, 10, IRON[3]); c.r(20, -9, 9, 1, IRON[5]); c.el(5, -30, 3, 3, IRON[4])
@art('hb_brazier', 'hubtown', 4, depth=6)
def hbr(c, f): w = [0, 1, 0, -1][f]; c.poly([(-10, 9), (-11, -4), (12, -4), (11, 9)], RUST[2]); c.r(-12, -5, 25, 3, RUST[4]); [c.r(x, 0, 3, 5, AMBER[4]) for x in (-7, -1, 5)]; c.poly([(-9, -5), (-8, -14), (-3 + w, -10), (w, -23), (4, -11), (8 + w, -17), (10, -5)], ORANGE[3]); c.poly([(-5, -5), (-3, -11), (w, -16), (4, -10), (6, -5)], GOLD[5]); c.glow(rect(-12, -24, 25, 19) | rect(-8, 0, 17, 5), GLOW['fire']); c.light(0, 0, 4, 'fire')

# ================================================================ the Prasnian Empire: marble, jade and a very straight line
def pillar(c, x, y, h, w=6, R=MARB): c.tube(x, y - h, w, h, R); c.r(x - 1, y - h - 3, w + 2, 3, GOLD[3]); c.r(x - 1, y - h - 3, w + 2, 1, GOLD[5]); c.r(x - 1, y - 2, w + 2, 3, GOLD[3]); c.r(x - 1, y - 2, w + 2, 1, GOLD[5])
@art('hb_emperor', 'hubtown', depth=12)
def emp(c):
    """His Majesty, twelve feet tall in gold, looking a little as if he'd rather sit down."""
    G = GOLD; c.box(-22, -2, 44, 12, MARB, 5); c.r(-13, 2, 26, 5, G[3]); word(c, 0, 2, 'KNEEL', G[0]); c.poly([(-14, -6), (-11, -40), (11, -40), (15, -6)], G[3]); c.poly([(-14, -6), (-11, -40), (-5, -40), (-7, -6)], G[4]); c.poly([(8, -40), (11, -40), (15, -6), (9, -6)], G[1]); [c.line(x, -36, x * 1.3, -8, G[2]) for x in (-3, 3)]; c.ball(-13, -36, 6, 5, G); c.ball(13, -36, 6, 5, G); c.line(16, -34, 20, -6, G[2], 3); c.ball(20, -52, 4, 4, JADE); c.line(20, -48, 20, -4, G[4], 2); c.ball(0, -49, 10, 9.4, G); [c.curve([(s * 8, -53), (s * 16, -55), (s * 14, -65)], G[4 if s < 0 else 2], 3) for s in (-1, 1)]; c.r(-6, -51, 4, 2, G[0]); c.r(3, -51, 4, 2, G[0]); c.r(-3, -44, 7, 1, G[0]); [c.poly([(x - 3, -56), (x, -64), (x + 3, -56)], G[5]) for x in (-5, 0, 5)]
@art('hb_net', 'hubtown', depth=4)
def net(c): c.box(-34, -3, 68, 9, JADE, 9); c.r(-34, -12, 68, 1, WHITE[5]); c.r(-34, -4, 68, 1, WHITE[5]); c.r(-1, -14, 2, 12, METAL[4]); [c.r(0, y, 1, 1, WHITE[3]) for y in range(-13, -3, 2)]; [c.r(x, 6, 4, 4, JADE[1]) for x in (-30, 26)]; c.el(-22, -8, 4, 3, RED[3]); c.r(-18, -8, 5, 1, WOOD[4]); c.el(18, -9, 1.6, 1.6, WHITE[5])

# ================================================================ the Hyacinite Congregation: white walls, crystal, and no answers
def crys(c, x, y, h, w, R, lit=None):
    c.poly([(x - w, y), (x - w, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)], R[3]); c.poly([(x - w, y), (x - w, y - h * .7), (x, y - h), (x - w * .2, y - h * .66), (x - w * .2, y)], R[4]); c.poly([(x + w * .5, y), (x + w * .5, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)], R[2]); c.line(x - w + 1, y - h * .68, x - 1, y - h + 1, R[5]); c.glow(polygon([(x - w, y), (x - w, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)]), lit or R[3])
def hy(name, w, h, more, crest):
    @art(name, 'hubtown', depth=18)
    def f(c):
        crest(c, h); c.r(-w, 10 - h, 2 * w, h, BONEH[4]); c.r(-w, 10 - h, 3, h, BONEH[5]); c.r(w - 5, 10 - h, 5, h, BONEH[2]); [c.r(-w, y, 2 * w, 1, BONEH[3]) for y in range(16 - h, 6, 8)]; c.r(-w - 3, 8 - h, 2 * w + 6, 5, INDIGO[3]); c.r(-w - 3, 8 - h, 2 * w + 6, 1, INDIGO[5]); c.r(-w - 3, 12 - h, 2 * w + 6, 1, INDIGO[1]); c.r(-w - 2, 6, 2 * w + 4, 4, INDIGO[3]); c.r(-w - 2, 6, 2 * w + 4, 1, INDIGO[5]); more(c); c.light(0, 14, 2.4, '#b4c4ff')
    return f
Q_ = ['.bbbb.', 'bb..bb', 'bb..bb', '...bb.', '..bb..', '..bb..', '......', '..bb..', '..bb..']
def qmark(c, x, y, R, k=1, lit=None): [c.r(x + i * k, y + j * k, k, k, R[5] if i < 2 and j < 3 else R[4]) for j, r in enumerate(Q_) for i, ch in enumerate(r) if ch == 'b']; c.glow(rect(x, y, 6 * k, 9 * k) & (c.a[..., 3] > 0), lit) if lit else None
@art('hb_question', 'hubtown', depth=8)
def quest(c): c.box(-15, 2, 30, 8, BONEH, 4); qmark(c, -12, -38, SKY, 4, (180, 220, 255)); o = c.a[..., 3] > 0; e = o & ~np.roll(o, -1, 1) & (YY < -1); c.fill(e, SKY[2]); c.light(0, -10, 3, '#b4dcff')
def hc(i):
    def f(c): R = (INDIGO, PURPLE, TEAL)[i]; crys(c, -5, 8, 24 + i * 4, 5, R); crys(c, 5, 9, 34 - i * 5, 5, R); crys(c, 0, 10, 16, 5, R); c.light(0, -6, 3, '#%02x%02x%02x' % R[4])
    return f
for i in range(3): art(f'hb_crystal{i}', 'hubtown', depth=5)(hc(i))

# ================================================================ the Kitrinos Corporation: glass, gilt and nobody quite sure
@art('hb_moon', 'hubtown', depth=8)
def moonm(c):
    """One moon, compact, with water features."""
    c.box(-13, 3, 27, 7, GOLD, 3); c.r(-2, -4, 5, 8, METAL[3]); c.ball(0, -20, 17, 17, SLATE); [c.el(x, y, r, r * .8, SLATE[2]) or c.el(x + .6, y + .8, r * .7, r * .5, SLATE[1]) for x, y, r in ((-6, -26, 5), (7, -18, 4), (-5, -11, 3.4))]; [c.r(x, y, 2, 3, BLUE[4]) for x, y in ((-3, -1), (4, 0), (9, -5))]; c.box(9, 0, 11, 9, BLUE, 3); c.r(10, -2, 9, 2, BLUE[5]); c.r(-22, -5, 13, 9, WHITE[5]); c.r(-16, 4, 2, 6, WOOD[3]); [c.r(-20, y, 9, 1, RED[3]) for y in (-3, 0)]
@art('hb_coin', 'hubtown', depth=8)
def coin(c): c.box(-19, 1, 38, 9, DUSK, 5); word(c, 0, 3, 'PROFIT', GOLD[4]); c.el(1, -25, 22, 23, GOLD[1]); c.el(-1, -25, 22, 23, GOLD[3]); c.el(-1, -25, 19, 20, GOLD[4]); c.el(-1, -25, 17, 18, GOLD[3]); c.fill(oval(-1, -25, 10, 11) & ~oval(-1, -25, 6, 7) & ~rect(3, -29, 12, 9), GOLD[5]); c.curve([(-18, -32), (-15, -42), (-5, -46)], GOLD[5], 2)

# ================================================================ the Moviton Syndicate: crates, nets, one lamp in three
@art('hb_ordinary', 'hubtown', depth=8)
def ordin(c):
    """A Perfectly Ordinary Door. There's nothing behind it. You can walk round and look."""
    c.r(-11, -30, 23, 40, STONE[4]); c.r(-11, -30, 23, 1, STONE[5]); c.r(8, -29, 4, 39, STONE[2]); door(c, 0, 10, 15, 32, STONE, False); [c.r(x, y, 5, 10, STONE[2]) or c.r(x, y, 5, 1, STONE[1]) for x in (-6, 1) for y in (-17, -4)]; c.r(-4, -21, 7, 3, METAL[4]); c.box(-19, 4, 6, 6, STONE, 2); c.ball(-16, 0, 3.4, 3.4, GREEN, False)
@art('hb_skiff', 'hubtown', depth=10, shadow=('oval', 4, 9, 40, 6))
def skiff(c):
    """The fastest ship in the galaxy, pointing the wrong way."""
    [c.r(x, 0, 3, 9, METAL[2]) for x in (-16, 14)]; c.poly([(-46, -6), (-14, -20), (20, -19), (40, -10), (34, 0), (-20, 3)], PLUM[3]); c.poly([(-46, -6), (-14, -20), (20, -19), (24, -14), (-12, -13)], PLUM[4]); c.poly([(-46, -6), (-20, 3), (34, 0), (37, -5), (-16, -3)], PLUM[1]); c.ball(-8, -19, 13, 9, NEON); c.fill(oval(-8, -19, 13, 9) & (YY > -16), PLUM[4]); c.poly([(12, -18), (32, -37), (38, -36), (28, -14)], CORL[3]); c.poly([(12, -18), (32, -37), (30, -30), (18, -17)], CORL[5]); [(c.tube(34, y, 9, 7, IRON), c.r(43, y + 1, 2, 5, NEON[4]), c.glowr(43, y + 1, 2, 5, CY)) for y in (-14, -5)]; c.line(-40, -5, 26, -6, CORL[4]); word(c, 6, -11, 'LEFT', CORL[5]); c.light(44, -8, 3, '#4fdcee')
@art('hb_turnips', 'hubtown', depth=5)
def turnips(c): c.box(-14, -2, 28, 12, CLAY, 4); [(c.ball(x, y, 4.4, 4, PEARL), c.r(round(x) - 3, y - 3, 7, 2, PURPLE[3]), c.m(round(x) - 2, y - 8, ['a.a', 'bab', '.b.'], dict(a=LEAF[4], b=LEAF[2]))) for x, y in ((-8, -7), (1, -9), (9, -7), (-3, -5), (5, -5))]; c.r(-13, -2, 26, 1, CLAY[5]); c.r(-9, 2, 18, 6, CLAY[4]); c.m(-3, 3, ['aa.a', 'a..a', 'aa.a'], dict(a=CLAY[1]))

@art('hb_line', 'hubtown', outline=False, shadow=None)
def yline(c): c.r(-36, 1, 72, 4, GOLD[4]); c.r(-36, 1, 72, 1, GOLD[5]); c.r(-36, 4, 72, 1, GOLD[2]); [c.r(x, 1, w, 1, MARB[4]) for x, w in ((-20, 3), (7, 2), (24, 4))]
