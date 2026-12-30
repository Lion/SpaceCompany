"""Mars Colony One: habitats, a square, a coffee hatch, and everything eleven people have needed in nine years."""
from px import *
from inner_people import FOG, MINT, PLUM, LEMON, GREY, COPPER, SILVER
from inner_moon import hatch, porthole
from nature import stone, foliage
B = 10; RUST = ramp('4a1c34', '7a3038', 'aa4c3c', 'd07048', 'eca068', 'ffd0a0')

def drift(c, x0, x1):                                       # red dust, blown up against the walls
    a, w = (x0 + x1) / 2, (x1 - x0) / 2; m = (oval(a, B + 1, w, 5) | oval(a - w * .3, B + 1, w * .45, 7)) & (YY < B + 1); c.fill(m, RUST[3]); c.fill(m & ~np.roll(m, 1, 0), RUST[4]); c.fill(m & (XX > a + w * .3) & (YY > B - 3), RUST[2])
def tank(c, w, R, y0=-26, x=0):
    """A habitat lying on its side: a long rounded hull with a band of the family's colour."""
    h = B - 3 - y0; m = (oval(x - w + 9, y0 + h / 2, 9, h / 2) | oval(x + w - 9, y0 + h / 2, 9, h / 2) | rect(x - w + 9, y0, 2 * w - 18, h)); W = WHITE
    for j in range(h):
        t = (j + .5) / h; k = 4 if t < .12 else 5 if t < .3 else 4 if t < .52 else 3 if t < .8 else 2; c.fill(m & (YY == y0 + j), W[k])
    c.fill(m & (YY > y0 + h * .56) & (YY < y0 + h * .74), R[3]); c.fill(m & (YY == y0 + int(h * .57)), R[4]); c.fill(m & (YY == y0 + int(h * .73)), R[1])
    for X in range(x - w + 14, x + w - 8, 17): c.fill(m & (XX == X), W[2]); c.fill(m & (XX == X + 1), W[5])
    c.fill(m & (XX > x + w - 6), W[2]); [(c.r(X, B - 5, 6, 6, IRON[2]), c.r(X, B - 5, 1, 6, IRON[4]), c.r(X - 2, B, 10, 2, IRON[3])) for X in (x - w + 9, x + w - 15)]
def hab(R, door, extra=None, w=44):
    def f(c):
        tank(c, w, R); c.dim(rect(-14, -20, 28, 26), .8); c.box(-12, -22, 24, 32, WHITE, 4); c.r(-12, -22, 24, 3, R[3]); c.r(-12, -22, 24, 1, R[5]); hatch(c, 0, door, 14, 23); [porthole(c, x, -13, 5) for x in (-29, 28)]; drift(c, -w + 2, -20); drift(c, 22, w - 4)
        if extra: extra(c)
        c.light(0, 14, 2)
    return f
def family(c):                                              # the Albrights': bunting, a scooter, and somebody's been painting
    [c.curve([(-40, -29), (-20, -21), (0, -27)], CREAM[5]), c.curve([(0, -27), (20, -21), (40, -29)], CREAM[5])]
    for i, x in enumerate(range(-36, 38, 7)): y = -27 + round(4 * abs(math.sin((x + 40) / 40 * math.pi))); R = (BLUE, CREAM, GOLD)[i % 3]; c.poly([(x, y), (x + 5, y), (x + 2.5, y + 6)], R[4]); c.p(x + 1, y + 1, R[5])
    c.ball(-22, 6, 4, 4, BLUE); c.r(22, -2, 2, 11, METAL[3]); c.r(19, -3, 8, 2, METAL[4]); c.r(22, 7, 14, 2, RED[3]); [c.el(x, 9, 2.4, 2.4, INK) for x in (23, 35)]
def bunks(c):                                               # the bunkhouse: a washing-up bowl, boots, a steering wheel on the wall
    for x, R in ((-34, WOOD), (-28, GREEN), (-22, WOOD)): c.r(x, 3, 3, 6, R[3]); c.r(x, 7, 5, 2, R[2])
    c.el(27, 0, 6, 6, INK); c.el(27, 0, 4, 4, WHITE[3]); c.r(21, -1, 12, 2, INK); c.r(26, 0, 2, 6, INK); c.el(27, 0, 1.6, 1.6, RED[3])
def bloomy(c): c.flowers(-37, -5, 15, 3, (PINK, GOLD, WHITE), WOOD); c.flowers(21, -5, 15, 6, (PINK, PURPLE, WHITE), WOOD); c.line(16, -26, 16, -34, IRON[3]); c.ball(16, -40, 5, 6, PINK); c.p(16, -34, PINK[2])
art('a_habA', 'mars', depth=16)(hab(TEAL, RED, bunks)); art('a_habB', 'mars', depth=16)(hab(BLUE, GOLD, family)); art('a_habC', 'mars', depth=16)(hab(PINK, PURPLE, bloomy))
@art('a_command', 'mars', depth=16)                         # the command post, with a clock you can see from anywhere
def command(c):
    c.box(-33, -20, 66, 30, WHITE, 5); c.r(-33, -7, 66, 5, RED[3]); c.r(-33, -7, 66, 1, RED[5]); c.r(-33, -3, 66, 1, RED[1]); [c.pane(x, -18, 13, 8, METAL, sill=False) for x in (-30, 17)]; hatch(c, 0, RED, 14, 22); [c.r(x, 0, 11, 7, WHITE[2]) or [c.r(x, y, 11, 1, WHITE[1]) for y in (2, 5)] for x in (-28, 18)]
    c.box(-11, -46, 22, 22, WHITE, 4); c.r(-13, -51, 26, 2, RED[3]); c.el(0, -35, 9, 9, IRON[2]); c.el(0, -35, 8, 8, CREAM[5]); [c.p(round(6.4 * math.cos(a) - .5), round(-35 + 6.4 * math.sin(a) - .5), INK) for a in np.arange(12) * math.pi / 6]; c.line(0, -35, 0, -41, INK); c.line(0, -35, 4, -33, INK); c.p(0, -35, RED[3]); c.glow(oval(0, -35, 8, 8), GLOW['lamp'])
    c.r(-1, -61, 2, 10, METAL[3]); c.poly([(1, -61), (13, -58), (1, -54)], RED[3]); c.line(1, -61, 12, -58, RED[5]); drift(c, -32, -12); c.light(0, 14, 2)
@art('a_mess', 'mars', depth=20)                            # the mess: where all eleven of them fit
def mess(c):
    c.dome(0, 6, 56, 52, WHITE, False); m = oval(0, 6, 56, 52) & (YY < 6)
    for w in (19, 38): c.fill(m & oval(0, 6, w, 52) & ~oval(0, 6, w - 1.2, 52), WHITE[2])
    g = oval(0, -2, 44, 34) & (YY < -8) & (YY > -36); c.fill(oval(0, -2, 46, 36) & (YY < -6) & (YY > -38), METAL[2]); c.fill(g, INDIGO[1]); c.fill(g & (YY > -20), PLUM[1]); c.fill(g & ((XX - YY) % 41 < 6), INDIGO[2])
    [c.r(x, -36, 2, 28, METAL[4]) for x in (-28, -10, 8, 26)]
    for x, R in ((-22, ORANGE), (-2, GOLD), (17, TEAL)): c.poly([(x - 4, -24), (x + 5, -24), (x + 2, -29), (x - 1, -29)], R[3]); c.r(x - 2, -24, 5, 2, GOLD[5]); c.r(x, -34, 1, 5, IRON[4])
    for x in (-20, 0, 19): c.r(x - 6, -15, 13, 2, WOOD[4]); c.r(x - 1, -13, 3, 5, WOOD[2]); c.r(x - 3, -18, 3, 3, WHITE[5]); c.r(x + 2, -17, 2, 2, (RED, TEAL, GOLD)[(x + 20) // 20 % 3][4])
    c.r(-36, -9, 72, 2, WOOD[4]); c.glow(g, (255, 206, 130)); c.r(-56, 3, 112, 7, ORANGE[3]); c.r(-56, 3, 112, 1, ORANGE[5]); c.r(-56, 8, 112, 2, ORANGE[1]); c.box(-13, -7, 26, 17, WHITE, 3); [hatch(c, x, TEAL, 10, 15) for x in (-6, 6)]
    c.r(-3, -56, 6, 10, METAL[2]); c.r(-3, -56, 2, 10, METAL[4]); c.r(-5, -58, 10, 3, METAL[3]); c.smoke(0, -60, 1); drift(c, -54, -18); drift(c, 20, 52); c.light(0, 14, 3); c.light(-24, -18, 2); c.light(24, -18, 2)
@art('a_surgery', 'mars', depth=14)
def surgery(c):
    c.box(-31, -22, 62, 32, MINT, 6); c.r(-31, -4, 62, 14, WHITE[4]); c.r(-31, -5, 62, 1, WHITE[5]); c.r(28, -4, 3, 14, WHITE[2]); [c.pane(x, -17, 11, 10) for x in (-25, 14)]; hatch(c, 0, WHITE, 14, 23); c.box(-9, -43, 18, 16, WHITE, 0, 4); c.r(-2, -41, 4, 12, RED[3]); c.r(-6, -37, 12, 4, RED[3]); c.r(-2, -41, 1, 12, RED[4]); c.r(-6, -37, 12, 1, RED[4]); c.glowr(-2, -41, 4, 12, RED[4]); c.glowr(-6, -37, 12, 4, RED[4])
    c.r(-29, 2, 18, 2, WOOD[4]); [c.r(x, 4, 2, 6, WOOD[2]) for x in (-28, -14)]; c.r(16, -2, 8, 9, CREAM[5]); [c.r(17, y, 6 - (y % 4), 1, INDIGO[2]) for y in (0, 2, 4)]; drift(c, 12, 30); c.light(0, 14, 2)
@art('a_radio', 'mars', depth=14)                           # Rufus's radio hut
def radio(c):
    c.box(-32, -16, 44, 26, PLUM, 0); c.poly([(-36, -15), (-30, -30), (9, -30), (15, -15)], FOG[3]); [c.line(x, -30, x * 1.14 + 1, -15, FOG[2]) for x in range(-26, 10, 6)]; c.line(-30, -30, 9, -30, FOG[5]); c.r(-36, -15, 51, 2, FOG[1]); hatch(c, -20, GOLD, 12, 20); c.pane(-6, -9, 13, 10); c.r(-3, -4, 6, 5, IRON[2]); c.p(-1, -3, RED[4]); c.p(1, -3, GOLD[4])
    [c.line(24 + s * 11, B, 24, -72, METAL[2 if s > 0 else 3], 2) for s in (-1, 1)]
    for y in range(-58, 8, 11): t = (y + 72) / 82 * 11; c.line(24 - t, y, 24 + t, y, METAL[3]); c.line(24 - t, y, 24 + t * 1.15, y + 10, METAL[2])
    c.ball(24, -74, 3, 3, RED, False); c.glowr(21, -77, 6, 6, RED[4])
    for r_, k in ((8, 4), (13, 3)):
        for s in (-1, 1): m = oval(24, -74, r_, r_) & ~oval(24, -74, r_ - 1.6, r_ - 1.6) & ((XX - 24) * s > r_ * .72); c.fill(m, GOLD[k])
    c.box(2, -42, 10, 10, METAL, 3); c.line(12, -36, 20, -40, IRON[2]); c.light(-20, 14, 1.8)
@art('a_pump', 'mars', depth=12)                            # Wilf's: the well, the wheel, and a tank with a dribble
def pump(c):
    c.tube(-32, -30, 24, 38, BLUE, 5); [c.r(-32, y, 24, 2, BLUE[1]) for y in (-20, -2)]; c.r(-22, -14, 5, 8, WHITE[4]); c.r(-22, -10, 5, 4, BLUE[3]); [c.r(x, 7, 3, 4, IRON[2]) for x in (-30, -13)]
    c.box(-4, -14, 36, 24, WOOD, 0); [c.r(x, -14, 1, 24, WOOD[2]) for x in range(0, 31, 5)]; c.poly([(-8, -13), (14, -29), (36, -13)], TEAL[3]); c.poly([(14, -29), (36, -13), (14, -13)], TEAL[2]); c.line(-8, -13, 14, -29, TEAL[5]); hatch(c, 8, BLUE, 12, 19); c.pane(19, -8, 8, 8)
    c.r(-9, -24, 8, 3, METAL[3]); c.r(-9, -24, 8, 1, METAL[5]); c.el(-20, -38, 8, 8, RED[2]); m = oval(-20, -39, 8, 8) & ~oval(-20, -39, 5.6, 5.6); t = C(); t.fill(m, RED[3]); t.line(-27, -39, -13, -39, RED[3], 2); t.line(-20, -46, -20, -32, RED[3], 2); t.r(-21, -40, 3, 3, GOLD[4]); c.a[oval(-20, -38, 8, 8) & (YY < -35)] = 0; c.put(t); c.r(-21, -34, 3, 3, IRON[2]); c.p(-9, 4, BLUE[5]); c.r(-10, 8, 5, 2, BLUE[4]); c.light(8, 14, 1.8)
@art('a_green', 'mars', depth=16)                           # the long greenhouse
def green(c):
    m = (oval(0, -4, 57, 30) & (YY < -4)) | rect(-57, -4, 114, 8); c.fill(m, TEAL[1])
    foliage(c, [(x, -4 - (i % 3) * 4, 11, 8) for i, x in enumerate(range(-44, 50, 11))], LEAF, 4); [c.m(x, y, [' a ', 'aba', ' a '], dict(a=(WHITE, PINK)[i % 2][5], b=GOLD[4])) for i, (x, y) in enumerate(((-40, -9), (-26, -14), (-13, -6), (18, -12), (31, -7), (42, -10)))]
    c.a[~m & (YY < 6)] = 0; q = m & ((XX - YY * 2) % 47 < 7); c.a[q, :3] = np.minimum(255, c.a[q, :3] * .55 + 110).astype(np.uint8)
    for x in range(-48, 57, 16): c.fill(m & (np.abs(XX - x) < 1), WHITE[4]); 
    c.fill(m & ~oval(0, -2, 56, 30) & (YY < -3), WHITE[5]); c.fill(m & (YY == -17), WHITE[3]); c.glow(m, (190, 240, 140)); c.r(-58, 3, 116, 7, CREAM[3]); c.r(-58, 3, 116, 1, CREAM[5]); c.r(-58, 8, 116, 2, CREAM[1]); c.box(-10, -17, 20, 27, CREAM, 3); hatch(c, 0, GREEN, 13, 21); drift(c, -56, -30); c.light(0, 14, 2)
@art('a_shed', 'mars', depth=10)                            # the potting shed, where Priya sleeps
def shed(c):
    c.box(-19, -16, 38, 26, GREEN, 0); [c.r(x, -16, 1, 26, GREEN[2]) for x in range(-14, 19, 5)]; c.poly([(-23, -15), (-16, -30), (16, -30), (23, -15)], RUST[3]); c.tiles(polygon([(-22, -16), (-16, -29), (16, -29), (22, -16)]), RUST, 6, 4); c.r(-23, -15, 46, 2, RUST[1]); hatch(c, -6, WOOD, 11, 19); c.pane(6, -9, 9, 8); c.flowers(4, 0, 13, 5, (WHITE, PINK, GOLD)); [c.poly([(x, 6), (x + 6, 6), (x + 5, 11), (x + 1, 11)], ORANGE[3]) or c.r(x + 2, 3, 2, 3, LEAF[3]) for x in (5, 13)]; c.r(-20, -4, 1, 13, WOOD[4]); c.light(-6, 14, 1.6)
@art('a_garage', 'mars', depth=16)                          # Hettie's
def garage(c):
    c.box(-42, -20, 84, 30, METAL, 0); m = polygon([(-45, -19), (-45, -25), (-34, -36), (34, -36), (45, -25), (45, -19)]); c.fill(m, RED[3]); [c.fill(m & (XX == x), RED[2]) for x in range(-44, 45, 5)]; c.line(-34, -36, 34, -36, RED[5]); c.r(-45, -19, 90, 2, RED[1]); c.r(-36, -14, 46, 24, INK); c.r(-36, -14, 46, 5, METAL[2]); [c.r(-36, y, 46, 1, METAL[1]) for y in (-12, -10)]; c.glowr(-36, -9, 46, 19)
    c.r(-33, -6, 20, 2, WOOD[4]); [c.r(x, -9, 2, 3, R[3]) or c.p(x, -9, R[5]) for x, R in ((-31, RED), (-27, BLUE), (-23, GOLD), (-18, GREEN))]; c.r(-33, 3, 16, 3, WOOD[3]); c.r(-33, 3, 16, 1, WOOD[5]); c.r(-31, 6, 2, 4, WOOD[2]); c.r(-21, 6, 2, 4, WOOD[2]); c.r(-29, 0, 5, 3, RED[3]); c.line(-3, -9, -3, -2, METAL[4]); c.r(-5, -2, 5, 2, GOLD[3]); c.r(-10, 3, 14, 7, METAL[2]); c.r(-10, 3, 14, 1, METAL[4]); c.r(-7, 0, 8, 3, METAL[3]); c.el(-3, 6, 2.4, 2.4, IRON[1]); [c.r(x, 9, 6, 2, GOLD[3 if x % 2 else 1]) for x in range(-36, 10, 6)]
    hatch(c, 26, RED, 12, 21); [c.r(-12 + i * 4, -31 + j * 4, 4, 4, (WHITE[5], INK)[(i + j) % 2]) for i in range(6) for j in range(2)]; [(c.el(39, y, 6, 3, IRON[1]), c.el(39, y - 1, 6, 2.6, IRON[3]), c.el(39, y - 1, 2.4, 1, INK)) for y in (8, 4, 0)]; c.light(-13, 12, 2.4); c.light(26, 14, 1.4)
@art('a_charge', 'mars', depth=10)                          # the Maintenance Bot's charging shed: spares outside, a desk within
def charge(c):
    c.box(-20, -18, 40, 28, COPPER, 0); c.r(-23, -22, 46, 5, PURPLE[3]); c.r(-23, -22, 46, 1, PURPLE[5]); c.r(-23, -18, 46, 1, PURPLE[1]); c.r(-15, -13, 17, 23, INDIGO[0]); c.r(-13, -3, 12, 2, WOOD[4]); c.r(-11, -6, 6, 3, WHITE[5]); c.line(-5, -6, -3, -11, WHITE[4]); c.r(-9, -1, 1, 8, WOOD[2]); c.r(-4, -1, 1, 8, WOOD[2]); c.glowr(-15, -13, 17, 23, (255, 214, 140)); c.r(5, -14, 12, 12, METAL[2]); [(c.el(x, y, 1.8, 1.8, METAL[4]), c.p(x, y, IRON[1])) for x, y in ((8, -11), (13, -11), (8, -6), (13, -6))]
    c.poly([(9, -33), (3, -26), (7, -26), (5, -20), (13, -28), (9, -28), (12, -33)], GOLD[4]); c.glow(rect(3, -33, 10, 11) & (c.a[..., 0] > 240), GOLD[4]); c.r(4, 1, 15, 9, WOOD[3]); c.r(4, 1, 15, 1, WOOD[5]); [c.el(x, 1, 2.2, 2.2, METAL[3]) for x in (8, 14)]; c.light(-6, 14, 1.5)
@art('a_coffee', 'mars', depth=8)                           # Theo's hatch: "The Airlock"
def coffee(c):
    c.box(-33, -14, 66, 24, DARKWOOD, 0); [c.r(x, -14, 1, 24, DARKWOOD[1]) for x in range(-28, 32, 6)]; c.r(-28, -20, 56, 18, INK); [c.r(x, -36, 3, 30, WOOD[3]) or c.r(x, -36, 1, 30, WOOD[5]) for x in (-32, 29)]; c.box(-10, -17, 15, 13, METAL, 3); c.r(-7, -12, 3, 4, IRON[1]); c.r(-1, -12, 3, 4, IRON[1]); c.p(-8, -15, RED[4]); c.r(-6, -8, 2, 3, WOOD[1]); c.glowr(-28, -20, 56, 18); c.smoke(-4, -18, -1)
    for i, x in enumerate((-25, -20, -15)): c.r(x, -8, 4, 4, WHITE[4 + i % 2]); c.p(x + 4, -7, WHITE[3])
    [c.r(x, -13, 4, 8, (GOLD, TEAL, PINK)[i][3]) or c.r(x, -13, 4, 1, WOOD[4]) for i, x in enumerate((9, 15, 21))]; c.r(-35, -4, 70, 3, WOOD[4]); c.r(-35, -4, 70, 1, WOOD[5]); c.r(-35, -2, 70, 1, WOOD[1])
    for i in range(12): x = -36 + i * 6; R = (TEAL, CREAM)[i % 2]; c.r(x, -38, 6, 10, R[4 if i % 2 else 3]); c.r(x + 1, -28, 4, 2, R[3 if i % 2 else 2]); c.r(x, -38, 6, 1, R[5])
    c.el(0, -44, 8, 7, WHITE[5]); c.el(0, -48, 6, 2, WOOD[2]); c.r(8, -47, 3, 5, WHITE[4]); c.r(-8, -46, 1, 5, WHITE[3]); c.r(-6, -38, 12, 1, WHITE[2]); c.light(0, 4, 2.4)
@art('a_rover', 'mars', depth=6)                            # Duchess
def rover(c):
    for x in (-24, 0, 21): c.el(x, 5, 6.4, 6.4, INK); c.el(x, 5, 4.6, 4.6, IRON[2]); c.el(x, 5, 2, 2, GOLD[4])
    c.poly([(-31, 1), (-29, -8), (-16, -10), (-10, -21), (8, -21), (15, -10), (29, -9), (31, 1)], RED[3]); c.poly([(-29, -8), (-16, -10), (15, -10), (29, -9), (30, -6), (-30, -6)], RED[4]); c.poly([(-13, -10), (-8, -19), (-2, -19), (-2, -10)], BLUE[4]); c.poly([(0, -10), (0, -19), (6, -19), (12, -10)], BLUE[3]); c.r(-31, 0, 62, 2, RED[1]); c.r(-2, -9, 4, 9, WHITE[5]); c.r(17, -9, 4, 9, WHITE[5]); c.r(-32, -5, 3, 3, GOLD[5]); c.glowr(-32, -5, 3, 3, GLOW['lamp']); c.el(9, -3, 4, 4, WHITE[5]); c.m(7, -5, ['a.a', 'aaa', '..a', '..a'], dict(a=INK)); c.r(26, -20, 1, 12, IRON[3]); c.poly([(27, -20), (33, -18), (27, -16)], GOLD[4])
@art('a_clock', 'mars', depth=5)                            # the clock in the square: a fountain would have been nicer
def clock(c):
    c.el(0, 7, 15, 6, STONE[2]); c.el(0, 5, 15, 6, STONE[4]); c.el(0, 4, 11, 4, RUST[3]); [c.r(x, 1, 2, 4, LEAF[3]) or c.ball(x + 1, -1, 2.4, 2.4, R, False) for x, R in ((-9, PINK), (-6, GOLD), (5, WHITE), (8, PINK))]; c.tube(-3, -36, 6, 40, IRON); c.ball(0, -44, 10, 10, IRON, False); c.el(0, -44, 8, 8, CREAM[5]); c.line(0, -44, 0, -50, INK, 2); c.line(0, -44, 4, -41, INK); [c.p(x, y, RED[3]) for x, y in ((0, -51), (6, -44), (-1, -38), (-7, -44))]; c.ball(0, -55, 2, 2, GOLD, False); c.glow(oval(0, -44, 8, 8), GLOW['lamp']); c.light(0, -30, 2.4, 'lamp')
@art('a_lamp', 'mars', depth=4)
def lamp(c): c.r(-1, -24, 3, 32, IRON[2]); c.r(-1, -24, 1, 32, IRON[4]); c.curve([(0, -24), (1, -31), (8, -30)], IRON[2], 2); c.poly([(4, -29), (13, -29), (11, -33), (6, -33)], ORANGE[3]); c.r(6, -28, 5, 3, GOLD[5]); c.glowr(6, -28, 5, 3, GLOW['lamp']); c.r(-4, 7, 9, 3, IRON[1]); c.r(-4, 7, 9, 1, IRON[3]); c.light(8, -18, 3, 'lamp')
@art('a_swing', 'mars', depth=5)
def swing(c):
    for s in (-1, 1): c.line(s * 17, -32, s * 23, 9, RED[3 if s < 0 else 2], 2); c.line(s * 17, -32, s * 12, 7, RED[2], 2)
    c.r(-19, -34, 38, 3, GOLD[3]); c.r(-19, -34, 38, 1, GOLD[5]); [c.r(x, -31, 1, 30, METAL[4]) for x in (-5, 5)]; c.r(-8, -2, 17, 3, WOOD[4]); c.r(-8, 0, 17, 1, WOOD[2]); c.el(0, 9, 9, 2.4, RUST[2])
@art('a_paint', 'mars', depth=4)
def paint(c):
    for x, y, R in ((-11, 0, RED), (0, 0, RED), (-5, -11, RUST), (10, 1, BLUE)): c.tube(x - 5, y - 3, 10, 11, METAL, 2); c.r(x - 5, y + 1, 10, 4, R[3]); c.el(x, y - 3, 4, 1.6, R[2]) if x != 10 else c.el(x, y - 3, 4, 1.6, IRON[1])
    c.r(-9, 1, 2, 7, RED[3]); c.line(-3, -15, 4, -22, WOOD[4], 2); c.r(3, -26, 5, 5, RED[2]); c.el(14, 9, 5, 2, RED[3])
@art('a_speed', 'mars', depth=3)
def speed(c): c.r(-1, -14, 2, 23, METAL[3]); c.el(0, -20, 9, 9, RED[3]); c.el(0, -20, 6.6, 6.6, WHITE[5]); c.m(-2, -23, ['a..a', 'a..a', 'aaaa', '...a', '...a'], dict(a=INK)); c.ball(0, 9, 5, 2.4, RUST, False)
@art('a_gatepost', 'mars', depth=5)
def gatepost(c): c.tube(-5, -26, 10, 35, WHITE, 2); [c.r(-5, y, 10, 5, RED[3]) or c.r(-5, y, 4, 5, RED[4]) for y in (-20, -8)]; c.ball(0, -30, 4, 4, ORANGE); c.glow(oval(0, -30, 3, 3), GLOW['lamp']); c.r(-7, 7, 14, 3, IRON[2]); c.light(0, -20, 2, 'lamp')
@art('a_arch', 'mars', depth=6)                             # over the colony road; you walk under it
def arch(c):
    for s in (-1, 1): c.tube(s * 42 - 4, -40, 8, 50, WHITE, 0); [c.r(s * 42 - 4, y, 8, 5, RED[3]) for y in (-30, -14, 2)]
    c.r(-48, -52, 96, 14, RED[3]); c.r(-48, -52, 96, 2, RED[5]); c.r(-48, -40, 96, 2, RED[1]); W = dict(w=CREAM[5]); x = -44
    F = dict(C=['www', 'w..', 'w..', 'w..', 'www'], O=['www', 'w.w', 'w.w', 'w.w', 'www'], L=['w..', 'w..', 'w..', 'w..', 'www'], N=['w..w', 'ww.w', 'w.ww', 'w..w', 'w..w'], Y=['w.w', 'w.w', 'www', '.w.', '.w.'], E=['www', 'w..', 'ww.', 'w..', 'www'])
    for ch in 'COLONY ONE':
        if ch == ' ': x += 6; continue
        g = [r for r in F[ch]]; [[c.r(x + i * 2, -50 + j * 2, 2, 2, CREAM[5]) for i, q in enumerate(r) if q == 'w'] for j, r in enumerate(g)]; x += len(g[0]) * 2 + 2
@art('a_digtent', 'mars', depth=14)
def digtent(c):
    L, R, top, ev = -33, 33, -38, -14; l = polygon([(L, B), (L + 6, ev), (-14, top), (14, top), (R - 6, ev), (R, B)]); c.fill(l, SAND[4]); c.fill(l & (XX > 12), SAND[2]); c.fill(l & (YY < ev), SAND[3]); c.fill(l & (YY < ev) & (XX < 0), SAND[5]); c.line(-14, top, 14, top, WHITE[5]); c.r(L + 6, ev, 54, 1, SAND[1]); [c.poly([(x, ev + 1), (x + 5, ev + 1), (x + 2.5, ev + 5)], PURPLE[3]) for x in range(-27, 24, 6)]
    c.poly([(-12, B), (-9, -10), (9, -10), (12, B)], DARKWOOD[0]); c.poly([(-12, B), (-9, -10), (-4, -10), (-8, B)], SAND[5]); c.r(-3, 0, 14, 2, WOOD[4]); c.r(0, -4, 5, 4, CREAM[4]); c.r(6, -7, 3, 7, GOLD[4]); c.glow(polygon([(-12, B), (-9, -10), (9, -10), (12, B)]), (255, 200, 110)); [c.line(s * 28, -10, s * 36, B, CREAM[5]) for s in (-1, 1)]; c.box(-31, 2, 10, 8, WOOD, 2); c.light(0, 14, 2, 'lamp')
@art('a_trench', 'mars', depth=0, shadow=None)              # Edda's trench: squared off, strung and labelled
def trench(c):
    c.r(-34, -16, 68, 26, RUST[4]); c.r(-32, -14, 64, 22, RUST[0]); c.r(-32, -14, 64, 5, RUST[2]); c.r(-32, -9, 64, 4, RUST[1]); c.r(-32, -5, 26, 13, RUST[1]); c.r(-32, -5, 26, 1, RUST[2]); c.r(-6, 1, 38, 7, ramp('3a1a2b')[0]); [c.line(x, -14, x, 7, CREAM[5]) for x in (-11, 11)]; c.line(-32, -3, 31, -3, CREAM[5])
    for x, y in ((-24, -1), (2, 4), (20, -7), (-17, 4)): c.r(x, y, 5, 3, WHITE[5]); c.p(x + 1, y + 1, INK); c.p(x + 3, y + 1, INK)
    c.el(16, 4, 2, 1.6, GOLD[4]); c.el(-2, -7, 3, 1.6, CREAM[4]); [c.r(x, y - 5, 2, 6, WOOD[4]) for x in (-34, 32) for y in (-14, 9)]; c.line(24, 6, 31, -8, WOOD[4], 2); c.r(22, 4, 4, 5, METAL[4])
@art('a_cup', 'mars', depth=2)
def cup(c): c.ball(0, 7, 8, 3, STONE, False); c.poly([(-5, -4), (5, -4), (3, 5), (-3, 5)], TEAL[2]); c.r(-5, -4, 3, 6, TEAL[4]); c.el(0, -4, 5, 2, TEAL[5]); c.el(0, -3.6, 3.6, 1.2, IRON[1]); c.r(-4, -1, 8, 1, GOLD[4]); c.r(-2, 5, 4, 2, TEAL[1]); c.glow(rect(-4, -1, 8, 1), GOLD[4])
@art('a_face', 'mars', depth=26)                            # the hill that looks like Mr. Pemberton in Planning
def facehill(c):
    R = RUST; m = polygon([(-56, B), (-50, -14), (-41, -38), (-26, -56), (-4, -62), (20, -59), (38, -44), (49, -18), (56, B)]); c.fill(m, R[3]); c.fill(m & (XX > 16 + (YY + 20) * .2), R[2]); c.fill(m & (XX > 38 + (YY + 20) * .3), R[1]); c.poly([(-41, -38), (-26, -56), (-4, -62), (20, -59), (10, -52), (-10, -50), (-28, -42), (-36, -30)], R[4]); c.line(-26, -56, -4, -62, R[5], 2); c.line(-4, -62, 18, -59, R[5], 2)
    [c.poly(p, R[1]) for p in ([(-28, -35), (-10, -37), (-9, -33), (-27, -30)], [(6, -37), (25, -34), (24, -29), (6, -33)])]; [c.poly(p, R[0]) for p in ([(-24, -29), (-12, -31), (-12, -26), (-22, -25)], [(8, -30), (20, -28), (18, -24), (8, -26)])]; [c.r(x, y, 4, 2, R[4]) for x, y in ((-19, -28), (11, -28))]
    c.poly([(-4, -33), (2, -33), (8, -12), (-1, -9), (-9, -12)], R[4]); c.poly([(2, -33), (8, -12), (-1, -9), (0, -20)], R[2]); c.poly([(-9, -11), (8, -11), (6, -9), (-7, -9)], R[1]); c.poly([(-19, -7), (-10, -10), (0, -7), (10, -10), (20, -6), (10, -3), (0, -4), (-11, -3)], R[1]); c.line(-16, -7, -9, -9, R[2]); c.line(-12, 1, 13, 1, R[1], 2); c.line(-14, 0, -16, 4, R[1]); c.line(14, 0, 17, 4, R[1])
    for x, w, h in ((-52, 9, 8), (-38, 6, 5), (30, 7, 6), (50, 9, 9)): stone(c, R, x, B, w, h)
@art('a_puddle', 'mars', depth=2)
def puddle(c): c.box(-9, -1, 18, 8, WOOD, 6); c.r(-7, -5, 14, 5, RUST[1]); c.r(-7, -5, 14, 1, RUST[0]); c.el(-1, -3, 3, 1.6, RUST[0]); c.el(3, -3, 1.4, 1.2, RUST[0]); c.p(-5, -2, BLUE[4]); c.r(-5, 2, 10, 4, CREAM[5]); c.r(-3, 3, 6, 1, INK)
@art('a_crack', 'mars', depth=8)
def crack(c): stone(c, RUST, -14, 9, 11, 34); stone(c, RUST, 14, 9, 11, 30); m = polygon([(-7, 9), (-4, -8), (-6, -18), (0, -30), (3, -16), (1, -6), (7, 9)]); c.fill(m, INK); c.fill(m & (YY > 2), INDIGO[0]); c.line(-1, -10, 1, 4, BLUE[3]); c.p(0, -2, BLUE[5]); c.glow(rect(-1, -10, 3, 15) & (c.a[..., 2] > 150), BLUE[4])
@art('a_ice', 'mars', depth=6)
def ice(c):
    I = ramp('2c3a74', '4a6aa8', '7aa8d4', 'aed6ea', 'dcf4f6', 'ffffff')
    for x, h, w in ((-9, 24, 5), (8, 19, 5), (0, 32, 6), (-15, 11, 4), (14, 9, 4)): c.poly([(x - w, 9), (x - w + 1, 9 - h * .7), (x, 9 - h), (x + w - 1, 9 - h * .6), (x + w, 9)], I[3]); c.poly([(x - w, 9), (x - w + 1, 9 - h * .7), (x, 9 - h), (x - 1, 9)], I[4]); c.poly([(x + 2, 9), (x + 1, 9 - h * .5), (x + w - 1, 9 - h * .6), (x + w, 9)], I[2]); c.line(x - w + 1, 9 - h * .65, x - 1, 10 - h, I[5])
    c.glow(rect(-20, -26, 40, 36), I[3])
@art('a_dune', 'mars', depth=0, shadow=None, outline=False)
def dune(c):
    for k, (y, w) in enumerate(((-6, 20), (0, 26), (6, 21))):
        for x in range(-w, w): q = y + round(2 * math.sin(x * .12 + k)); t = abs(x) / w; c.p(x, q, (240, 171, 120)) if t < .92 else None; c.p(x, q + 1, (176, 80, 60)) if t < .8 else None; c.p(x, q + 2, (194, 95, 66)) if t < .6 else None
from nature import outcrop, dugout, geode
art('tioreBig', 'mars')(outcrop(RUST, PURPLE)); art('tioreBigDone', 'mars')(dugout(RUST, PURPLE)); art('silicaBig', 'mars')(geode(RED, SAND)); art('silicaBigDone', 'mars')(dugout(SAND, RED))
@art('a_archA', 'mars', depth=3)                            # the two feet of the arch, either side of the road; the sign hangs from the far one
def archa(c):
    c.tube(-4, -44, 8, 53, WHITE, 0); [c.r(-4, y, 8, 5, RED[3]) or c.r(-4, y, 3, 5, RED[4]) for y in (-22, -6)]; c.r(-7, 7, 14, 3, IRON[2]); c.r(-38, -58, 76, 25, RED[3]); c.r(-38, -58, 76, 2, RED[5]); c.r(-38, -35, 76, 2, RED[1]); c.r(-40, -60, 80, 3, IRON[3])
    F = dict(C=['www', 'w..', 'w..', 'w..', 'www'], O=['www', 'w.w', 'w.w', 'w.w', 'www'], L=['w..', 'w..', 'w..', 'w..', 'www'], N=['w..w', 'ww.w', 'w.ww', 'w..w', 'w..w'], Y=['w.w', 'w.w', 'www', '.w.', '.w.'], E=['www', 'w..', 'ww.', 'w..', 'www'])
    for word, y in (('COLONY', -55), ('ONE', -44)):
        x = -sum(len(F[ch][0]) * 2 + 2 for ch in word) // 2 + 1
        for ch in word: [[c.r(x + i * 2, y + j * 2, 2, 2, CREAM[5]) for i, q in enumerate(r) if q == 'w'] for j, r in enumerate(F[ch])]; x += len(F[ch][0]) * 2 + 2
@art('a_archB', 'mars', depth=3)
def archb(c): c.tube(-4, -30, 8, 39, WHITE, 0); [c.r(-4, y, 8, 5, RED[3]) or c.r(-4, y, 3, 5, RED[4]) for y in (-22, -6)]; c.r(-7, 7, 14, 3, IRON[2]); c.ball(0, -33, 4, 4, ORANGE); c.glow(oval(0, -33, 3, 3), GLOW['lamp']); c.light(0, -24, 2, 'lamp')
@art('a_planter', 'mars', depth=3)
def planter(c): c.box(-10, 0, 20, 8, WHITE, 2); foliage(c, [(-5, -4, 6, 5), (4, -5, 6, 6), (0, -2, 8, 4)], LEAF, 3); [c.m(x, y, [' a ', 'aba', ' a '], dict(a=PINK[4], b=GOLD[4])) for x, y in ((-6, -7), (2, -9), (5, -3))]
@art('a_tube', 'mars', depth=6)                             # a tunnel from one airlock to the next, for when it's dusty out
def tube(c):
    for j in range(17): t = j / 16; c.r(-16, -9 + j, 32, 1, WHITE[4 if t < .12 else 5 if t < .3 else 4 if t < .5 else 3 if t < .78 else 2])
    [c.r(x, -10, 3, 19, ORANGE[3]) or c.r(x, -10, 1, 19, ORANGE[5]) or c.r(x, 7, 3, 2, ORANGE[1]) for x in (-15, -1, 12)]; [(c.el(x, -2, 3, 3, METAL[2]), c.el(x, -2, 2.2, 2.2, BLUE[3]), c.p(x - 1, -3, BLUE[5]), c.glow(oval(x, -2, 2.2, 2.2))) for x in (-7, 7)]; c.r(-10, 8, 4, 2, IRON[2]); c.r(6, 8, 4, 2, IRON[2])
@art('a_tank', 'mars', depth=6)
def tankw(c): c.tube(-9, -20, 18, 27, BLUE, 4); [c.r(-9, y, 18, 2, BLUE[1]) for y in (-12, 1)]; c.r(-3, -9, 6, 7, WHITE[5]); c.r(-1, -8, 2, 5, BLUE[3]); [c.r(x, 7, 3, 3, IRON[2]) for x in (-8, 5)]; c.line(9, 2, 14, 2, METAL[3], 2); c.line(14, 2, 14, 9, METAL[2], 2)
@art('a_washing', 'mars', depth=3)
def washing(c):
    for x in (-21, 19): c.r(x, -22, 2, 31, METAL[3]); c.r(x, -22, 1, 31, METAL[5])
    c.curve([(-20, -21), (0, -16), (20, -21)], WHITE[5]); [c.r(x, -18, w, h, R[3]) or c.r(x, -18, w, 1, R[5]) or c.r(x + w - 2, -17, 2, h - 1, R[2]) for x, w, h, R in ((-16, 9, 12, ORANGE), (-3, 6, 9, WHITE), (7, 9, 14, RED))]
@art('a_beds', 'mars', depth=3)                             # a raised bed of potatoes, with name labels
def beds(c): c.box(-21, 0, 42, 8, WOOD, 6); c.r(-19, -5, 38, 5, DARKWOOD[1]); foliage(c, [(x, -7, 5, 4) for x in (-15, -5, 5, 15)], LEAF, 8); [c.r(x, -5, 4, 3, WHITE[5]) or c.r(x + 1, -2, 1, 3, WOOD[4]) for x in (-11, -1, 9)]
