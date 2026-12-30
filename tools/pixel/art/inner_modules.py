"""
Homes and workplaces on the inner worlds, built out of what comes down on a lander: pods, tanks, domes, drums and
cargo containers. No pitched roofs, no chimneys, no cottage windows: these are places that have to hold their breath.
"""
from px import *
from inner_people import FOG, MINT, PLUM, LEMON, GREY, COPPER, ASH, MOSS
from inner_moon import hatch, porthole
from inner_mars import drift, RUST
from inner_venus import LAVA
from nature import stone, foliage
B = 10

def pod(c, x, y, w, h, R, r=None):
    """An upright capsule: a drum with a rounded top. x, y: its top left."""
    r = r or w * .42; m = (rect(x, y + r, w, h - r) | oval(x + w / 2, y + r, w / 2, r)) & (YY < y + h)
    for i in range(int(w)): t = (i + .5) / w; c.fill(m & (XX == int(x) + i), R[2 if t < .08 else 4 if t < .34 else 3 if t < .66 else 2 if t < .88 else 1])
    c.fill(m & ~np.roll(np.roll(m, 1, 0), 1, 1) & (XX < x + w * .7) & (YY < y + r), R[5]); return m
def band(c, m, y, h, R): c.fill(m & (YY >= y) & (YY < y + h), R[3]); c.fill(m & (YY == y), R[5]); c.fill(m & (YY == y + h - 1), R[1])
def legs(c, xs, h=6, R=IRON): [(c.r(x - 1, B - h, 3, h + 1, R[2]), c.r(x - 1, B - h, 1, h + 1, R[4]), c.r(x - 3, B, 7, 2, R[3])) for x in xs]
def mast(c, x, y, h, R=RED): c.r(x, y - h, 1, h, IRON[3]); c.ball(x + .5, y - h - 1, 1.8, 1.8, R, False); c.glowr(x - 1, y - h - 3, 4, 4, R[4])

# ---------------------------------------------------------------- the Moon
@art('m_cupboard', 'moon', depth=6)                         # Dot's: a locker off the side of a lander
def cupboard(c):
    legs(c, (-8, 9)); m = pod(c, -13, -29, 27, 36, MINT); band(c, m, -14, 3, ORANGE); c.r(-7, -10, 14, 16, MINT[1]); c.r(-6, -9, 12, 15, MINT[3]); c.r(-6, -9, 2, 15, MINT[4]); c.r(3, -3, 2, 3, GOLD[4]); c.el(.5, -20, 4, 4, INDIGO[0]); c.el(.5, -20, 2.2, 2.2, PINK[4]); c.p(-1, -21, WHITE[5]); c.glow(oval(.5, -20, 2.2, 2.2), PINK[4])
    c.line(16, -22, 16, 4, WOOD[4], 2); c.r(12, -14, 5, 2, METAL[3]); c.poly([(13, 3), (20, 3), (22, 10), (12, 10)], STRAW[3]); c.r(13, 2, 7, 2, RED[3]); c.light(0, 14, 1.2)

# ---------------------------------------------------------------- Venus
@art('v_laundry', 'venus', depth=14)                        # Mungo's: a drum with a door in it, and the boiler that feeds it
def laundry(c):
    legs(c, (-26, 6)); m = pod(c, -32, -34, 44, 40, WHITE, 13); band(c, m, -24, 3, TEAL); band(c, m, 1, 4, TEAL)
    c.el(-19, -8, 11.4, 11.4, METAL[2]); c.el(-19.6, -8.6, 10.4, 10.4, METAL[4]); c.el(-19, -8, 8, 8, BLUE[1]); w = oval(-19, -8, 8, 8); c.fill(w & (YY > -9), BLUE[3]); [c.el(x, y, r, r, WHITE[5]) for x, y, r in ((-22, -8, 2.4), (-17, -9, 1.8), (-14, -7, 1.6))]; c.r(-22, -4, 5, 3, RED[3]); c.r(-16, -3, 3, 3, GOLD[4]); c.glow(w); c.r(-9, -9, 3, 3, METAL[5])
    hatch(c, 3, TEAL, 11, 18); c.tube(17, -30, 17, 38, COPPER, 5); [c.r(17, y, 17, 2, COPPER[1]) for y in (-20, -2)]; c.r(21, -13, 9, 6, INK); c.r(22, -12, 7, 4, ORANGE[4]); c.glowr(22, -12, 7, 4, GLOW['fire']); c.r(11, -18, 7, 4, METAL[3]); c.r(11, -18, 7, 1, METAL[5]); c.r(23, -39, 5, 8, METAL[2]); c.r(21, -40, 9, 3, METAL[4]); c.smoke(25, -43, 1)
    c.r(-11, -42, 2, 9, METAL[2]); c.box(-28, -52, 38, 11, WHITE, 0, 4); [(c.r(x, -50, 9, 3, R[3]), c.r(x + 2, -50, 5, 7, R[3]), c.r(x + 4, -50, 1, 1, WHITE[5]), c.r(x + 6, -47, 1, 4, R[2])) for x, R in ((-26, BLUE), (-14, PINK), (-2, GOLD))]; c.light(3, 14, 1.6)
@art('v_glasshouse', 'venus', depth=14)                     # Sunniva's: a dome of glass triangles, and a kiln on legs
def glasshouse(c):
    X, W_, H_ = -8, 27, 43; m = oval(X, 5, W_, H_) & (YY < 5); c.fill(m, BLUE[3]); c.fill(m & (XX > X + 6), BLUE[2]); c.fill(m & ((XX - YY) % 23 < 4), BLUE[4])
    for x, h, R in ((-28, 8, PINK), (-21, 13, GOLD), (4, 12, PURPLE), (11, 8, RED)): c.r(x, 5 - h, 1, h, TEAL[2]); c.ball(x + .5, 4 - h, 3, 3, R, False)
    rows = [(5, 6), (-9, 5), (-23, 4), (-34, 2), (-38, 0)]; P = [[(X + W_ * math.sqrt(max(0, 1 - ((y - 5) / H_) ** 2)) * (2 * i / n - 1 if n else 0), y) for i in range(n + 1)] for y, n in rows]
    for a, b in zip(P, P[1:]):
        for i, q in enumerate(b):
            for j in (i, i + 1):
                if j < len(a): c.line(*a[j], *q, WHITE[5 if q[0] < X else 3])
    for a in P[1:]: c.line(*a[0], *a[-1], WHITE[4])
    e = m & ~(oval(X, 6, W_ - 1.4, H_ - 1.4)); c.fill(e, WHITE[4]); c.glow(m, (255, 214, 140)); c.r(X - W_ - 1, 4, 2 * W_ + 2, 6, ORANGE[3]); c.r(X - W_ - 1, 4, 2 * W_ + 2, 1, ORANGE[5]); c.r(X - W_ - 1, 9, 2 * W_ + 2, 1, ORANGE[1]); hatch(c, X, ORANGE, 12, 20)
    legs(c, (22, 33), 8); c.ball(27.5, -7, 11, 12, COPPER); c.el(27, -5, 6, 6, IRON[2]); c.el(27, -5, 4.8, 4.8, LAVA[2]); c.el(27, -4, 3.2, 3.2, LAVA[4]); c.glow(oval(27, -5, 5, 5), GLOW['fire']); c.r(25, -27, 5, 9, METAL[3]); c.r(25, -27, 2, 9, METAL[5]); c.r(23, -29, 9, 3, METAL[2]); c.smoke(27, -32, 1); c.light(27, 6, 2.4, 'fire'); c.light(X, 14, 1.8)

# ---------------------------------------------------------------- Mars
@art('a_shed', 'mars', depth=8)                             # the potting shed: a seed pod with a bed in it
def shed(c):
    legs(c, (-13, 13)); m = pod(c, -19, -35, 39, 42, WHITE, 17); band(c, m, -1, 4, GREEN); g = oval(8, -14, 9.6, 9.6); c.fill(g, METAL[3]); g = oval(8, -14, 8, 8); c.fill(g, TEAL[1]); t = C(); foliage(t, [(4, -9, 6, 5), (12, -9, 6, 5), (8, -13, 5, 4)], LEAF, 5); t.a[~g] = 0; c.put(t); c.m(5, -13, [' a ', 'aba', ' a '], dict(a=PINK[5], b=GOLD[4])); c.glow(g, (190, 240, 140)); c.curve([(3, -18), (5, -21), (9, -21)], WHITE[5])
    hatch(c, -9, GREEN, 11, 19); c.r(0, -40, 1, 6, LEAF[2]); c.m(-4, -44, ['aa...bb', 'aaa.bbb', '.aa.bb.', '...b...'], dict(a=LEAF[4], b=LEAF[3])); [c.poly([(x, 5), (x + 6, 5), (x + 5, 11), (x + 1, 11)], ORANGE[3]) or c.r(x + 2, 2, 2, 3, LEAF[3]) for x in (4, 13)]; c.light(-9, 14, 1.6)
@art('a_radio', 'mars', depth=14)                           # Rufus's: a dome with a very tall idea
def radio(c):
    c.dome(-11, 5, 24, 31, FOG, True); m = oval(-11, 5, 24, 31) & (YY < 5); [c.fill(m & oval(-11, 5, w, 31) & ~oval(-11, 5, w - 1.1, 31), FOG[2]) for w in (9, 18)]; c.r(-36, 4, 50, 6, PLUM[3]); c.r(-36, 4, 50, 1, PLUM[5]); c.r(-36, 9, 50, 1, PLUM[1]); hatch(c, -20, GOLD, 12, 20); porthole(c, 1, -7, 6); c.r(-2, -5, 5, 4, IRON[2]); c.p(-1, -4, RED[4]); c.p(1, -4, GOLD[4]); c.el(-22, -20, 5, 4, WHITE[2]); c.el(-22.5, -20.6, 4.2, 3.4, WHITE[5]); c.line(-22, -20, -26, -25, IRON[2])
    [c.line(24 + s * 11, B, 24, -72, METAL[2 if s > 0 else 3], 2) for s in (-1, 1)]
    for y in range(-58, 8, 11): t = (y + 72) / 82 * 11; c.line(24 - t, y, 24 + t, y, METAL[3]); c.line(24 - t, y, 24 + t * 1.15, y + 10, METAL[2])
    c.ball(24, -74, 3, 3, RED, False); c.glowr(21, -77, 6, 6, RED[4]); c.line(-2, -24, 21, -44, IRON[2])
    for r_, k in ((8, 4), (13, 3)):
        for s in (-1, 1): c.fill(oval(24, -74, r_, r_) & ~oval(24, -74, r_ - 1.6, r_ - 1.6) & ((XX - 24) * s > r_ * .72), GOLD[k])
    c.light(-20, 14, 1.8)
@art('a_pump', 'mars', depth=12)                            # Wilf's: the well, the wheel, and a pod to sleep in beside it
def pump(c):
    c.tube(-33, -30, 24, 38, BLUE, 5); [c.r(-33, y, 24, 2, BLUE[1]) for y in (-20, -2)]; c.r(-23, -14, 5, 8, WHITE[4]); c.r(-23, -10, 5, 4, BLUE[3]); [c.r(x, 7, 3, 4, IRON[2]) for x in (-31, -14)]
    legs(c, (0, 28)); m = pod(c, -4, -27, 37, 33, WHITE, 13); band(c, m, -13, 3, BLUE); band(c, m, 1, 4, LEMON); hatch(c, 8, BLUE, 12, 20); porthole(c, 24, -5, 4.4); c.r(-10, -22, 9, 4, METAL[3]); c.r(-10, -22, 9, 1, METAL[5]); c.r(12, -32, 5, 6, METAL[2]); c.r(10, -34, 9, 3, METAL[4])
    m = oval(-21, -40, 8, 8) & ~oval(-21, -40, 5.6, 5.6); c.fill(m, RED[3]); c.line(-28, -40, -14, -40, RED[3], 2); c.line(-21, -47, -21, -33, RED[3], 2); c.r(-22, -41, 3, 3, GOLD[4]); c.r(-22, -34, 3, 3, IRON[2]); c.p(-9, 4, BLUE[5]); c.r(-10, 8, 5, 2, BLUE[4]); c.light(8, 14, 1.8)
@art('a_garage', 'mars', depth=16)                          # Hettie's: a hangar, half a drum on its side
def garage(c):
    m = oval(-4, B, 41, 47) & (YY < B); c.fill(m, WHITE[3]); c.fill(m & (XX < -14), WHITE[4]); c.fill(m & (XX > 18), WHITE[2]); [c.fill(m & oval(-4, B, w, 47 * w / 41) & ~oval(-4, B, w - 1.2, 47 * w / 41 - 1.2), WHITE[1]) for w in (34,)]; e = m & ~oval(-4, B, 38, 44); c.fill(e, RED[3]); c.fill(e & (XX < -14), RED[4]); c.fill(e & (XX > 18), RED[2])
    q = oval(-4, B, 27, 30) & (YY < B); c.fill(q, INK); c.fill(oval(-4, B, 28.4, 31.6) & (YY < B) & ~q, METAL[2]); c.fill(q & (YY < -10), METAL[1]); [c.fill(q & (YY == y), METAL[2]) for y in (-17, -14, -11)]; c.glow(q & (YY >= -10))
    c.r(-26, -3, 15, 2, WOOD[4]); [c.r(x, -6, 2, 3, R[3]) or c.p(x, -6, R[5]) for x, R in ((-24, RED), (-20, BLUE), (-16, GOLD))]; c.r(-24, 4, 15, 2, METAL[4]); c.r(-22, 6, 2, 4, METAL[2]); c.r(-12, 6, 2, 4, METAL[2]); c.line(1, -9, 1, -2, METAL[4]); c.r(-1, -2, 5, 2, GOLD[3]); c.r(-5, 3, 14, 7, METAL[2]); c.r(-5, 3, 14, 1, METAL[4]); c.r(-2, 0, 8, 3, METAL[3]); [c.r(x, 9, 6, 2, GOLD[3 if (x + 31) // 6 % 2 else 1]) for x in range(-31, 22, 6)]
    [c.r(-16 + i * 4, -31 + j * 4, 4, 4, (WHITE[5], INK)[(i + j) % 2]) for i in range(6) for j in range(2)]; [(c.el(40, y, 6, 3, IRON[1]), c.el(40, y - 1, 6, 2.6, IRON[3]), c.el(40, y - 1, 2.4, 1, INK)) for y in (8, 4, 0)]; mast(c, -4, -37, 8); c.light(-4, 12, 2.6)

# ---------------------------------------------------------------- the Belt
@art('b_registry', 'belt', depth=14)                        # an official module, under an official rubber stamp
def registry(c):
    legs(c, (-24, 24), 7); m = pod(c, -32, -22, 64, 27, WHITE, 9); band(c, m, -11, 4, PURPLE); c.r(-34, 2, 68, 3, METAL[3]); c.r(-34, 2, 68, 1, METAL[5]); hatch(c, 0, PURPLE, 13, 22); [porthole(c, x, -2, 4.4) for x in (-21, 21)]
    c.box(-15, -31, 30, 9, PURPLE, 4); c.r(-15, -23, 30, 1, RED[2]); c.poly([(-7, -34), (7, -34), (4, -42), (-4, -42)], WOOD[3]); c.poly([(-7, -34), (-3, -34), (-2, -42), (-4, -42)], WOOD[5]); c.ball(0, -47, 7, 6.4, WOOD); c.m(-4, -30, ['.ggggg.', 'gGGGGGg', 'gGsssGg', 'gssssGg', '.ggggg.'], dict(g=GOLD[2], G=GOLD[4], s=GOLD[1])); mast(c, 27, -19, 11, PURPLE); c.light(0, 14, 2)
@art('b_coop', 'belt', depth=14)                            # the hen house: a round fuel tank on legs, with nest pods and a ramp
def coop(c):
    legs(c, (-13, 15), 9); [(c.ball(s * 27, -15, 8, 7.4, CREAM), c.el(s * 27, -14, 3.6, 3.6, INK), c.el(s * 27, -12, 3.4, 1.8, STRAW[4]), c.glow(oval(s * 27, -14, 3.6, 3.6))) for s in (-1, 1)]
    c.ball(0, -18, 25, 23, RED, False); m = oval(0, -18, 25, 23); c.fill(m & (np.abs(YY + 22) < 2.4), CREAM[4]); c.fill(m & (np.abs(YY + 22) < 2.4) & (XX > 10), CREAM[2]); c.curve([(-17, -26), (-13, -35), (-4, -38)], WHITE[5], 2)
    c.el(-12, -10, 7, 7, CREAM[4]); c.el(-12, -10, 5.6, 5.6, INK); c.glow(oval(-12, -10, 5.6, 5.6)); c.poly([(-17, -4), (-8, -4), (-13, 11), (-25, 11)], WOOD[4]); [c.line(-18 - i * 2, -2 + i * 4, -9 - i, -2 + i * 4, WOOD[2]) for i in range(4)]; c.ball(-12, -8, 3.6, 3.4, WHITE, False); c.r(-13, -14, 3, 3, WHITE[4]); c.r(-13, -15, 3, 1, RED[3]); c.p(-14, -13, GOLD[3]); c.p(-13, -13, INK)
    hatch(c, 9, WHITE, 12, 20, 6); c.r(3, 8, 12, 3, METAL[3]); c.r(-1, -48, 2, 8, IRON[2]); c.m(-6, -54, ['....rr.....', 'g..kkk.kk..', '.kkkkkkkk..', '..kkkkkk...', '...kkk.....'], dict(k=IRON[2], r=RED[3], g=GOLD[4])); c.light(9, 14, 1.8)
@art('b_yard', 'belt', depth=14)                            # Tansy's: a cargo container with a crane on it
def yard(c):
    c.box(-33, -20, 66, 29, TEAL, 5); [c.r(x, -19, 1, 27, TEAL[2]) or c.r(x + 1, -19, 1, 27, TEAL[4]) for x in range(-29, 6, 4)]; [c.r(x, y, 4, 4, METAL[4]) or c.p(x + 1, y + 1, METAL[1]) for x in (-33, 29) for y in (-25, 6)]
    c.r(7, -17, 23, 26, INK); c.glowr(7, -17, 23, 14); [(c.r(8, y, 21, 3, WOOD[4 - (y % 2)]), c.r(8, y, 21, 1, WOOD[5]), c.el(28, y + 1, 1.6, 1.4, WOOD[2])) for y in (6, 3, 0, -3)]; c.r(9, -14, 13, 1, METAL[4]); [c.p(x, -13, METAL[4]) for x in range(9, 22, 2)]; c.r(24, -15, 3, 4, RED[3]); hatch(c, -20, ORANGE, 12, 20); porthole(c, -5, -8, 4.6)
    c.r(-14, -41, 5, 16, GOLD[3]); c.r(-14, -41, 1, 16, GOLD[5]); c.poly([(-22, -44), (30, -47), (30, -44), (-22, -40)], GOLD[3]); c.line(-22, -44, 30, -47, GOLD[5]); [c.line(x, -42, x + 5, -45, GOLD[1]) for x in range(-18, 28, 7)]; c.r(-25, -45, 7, 8, IRON[2]); c.line(24, -44, 24, -34, IRON[3]); c.m(22, -34, ['.mm', '..m', 'm.m', 'mmm'], dict(m=METAL[4])); c.light(-20, 14, 1.8)
@art('b_shack', 'belt', depth=8)                            # Sol's old place: a capsule that came down here, and stayed
def shack(c):
    p = [(-23, 8), (-20, -2), (-9, -29), (7, -31), (20, -6), (22, 6)]; c.poly(p, METAL[3]); c.poly([(-23, 8), (-20, -2), (-9, -29), (-4, -30), (-9, 8)], METAL[4]); c.poly([(7, -31), (20, -6), (22, 6), (12, 7), (4, -30)], METAL[1]); c.line(-9, -29, 7, -31, METAL[5]); c.poly([(-24, 5), (23, 3), (22, 9), (-22, 10)], COPPER[2]); c.line(-24, 5, 23, 3, COPPER[4]); [c.r(x, 6, 3, 2, INK) for x in range(-18, 20, 7)]
    porthole(c, 3, -16, 4.6, COPPER); hatch(c, -8, RED, 12, 19, 8); c.r(8, -7, 8, 6, ORANGE[3]); [c.p(x, y, IRON[1]) for x in (8, 15) for y in (-7, -2)]; c.line(-16, -14, -27, 9, IRON[2], 2); c.line(17, -12, 27, 8, IRON[2], 2); [c.r(x, 8, 5, 3, IRON[3]) for x in (-29, 25)]; mast(c, -2, -30, 7); c.light(-8, 14, 1.5)
