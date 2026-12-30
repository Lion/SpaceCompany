"""
The Silent City's buildings: each one somebody's. All cut from the same blue stone as barnard.py, with one
faded colour apiece from before the cold (a door, an awning, a sign), so you can tell whose it is from the end of the street.
"""
from px import *
from barnard import STONEB, SLATEB, SNOW, ICE, CY, snowline, icicle, lancet, bdoor, bwall, broof, bspire, drift, shard
from people import tint

def dull(h): return tint(h, (225, 232, 255), (30, 24, 84))
WINE, HONEY, MOSS, RUST, ROSE_, SEA, PLUM = (dull(h) for h in ('9a4668', 'e0b45c', '5f9c8a', 'c8704e', 'dc86a4', '4a9ab4', '7f55b0'))
HONEY = ramp('4a2c5a', '7f4c5c', 'b9804e', 'e6b458', 'fbd987', 'fff4c8')     # gold, for lit windows as well
LINEN = ramp('5a5c94', '8488bc', 'aab0da', 'd0d6f0', 'eaeefb', 'ffffff')
NIGHT = (20, 20, 70); WARM = (255, 226, 150); DK = SLATEB[0]
SHOPS = dict(depth=20)

def door(c, x, R, base=9, w=10, h=17, round_=True):
    """A painted front door, a step, and a light over it."""
    m = rect(x - w // 2, base - h, w, h); m = m & ~(np.abs(XX - x + .5) > w / 2 - 3 + (YY - base + h) * 1.1) if round_ else m; o = m.copy()
    for a, b in ((-1, 1), (1, 1), (0, 1), (-1, 0), (1, 0), (-2, 0), (2, 0)): o |= np.roll(np.roll(m, -b, 0), a, 1)
    o &= YY < base; c.fill(o, STONEB[5]); c.fill(o & (XX > x + w // 2 - 1), STONEB[2]); c.fill(m, R[3]); c.fill(m & (XX < x - w // 2 + 2), R[4]); c.fill(m & (XX >= x + w // 2 - 2), R[2])
    c.r(x - w // 2 + 2, base - h + 4, w - 4, 4, R[2]); c.r(x - w // 2 + 2, base - 6, w - 4, 4, R[2]); c.r(x + w // 2 - 4, base - 9, 2, 2, HONEY[5]); c.r(x - w // 2 - 3, base, w + 6, 2, STONEB[4]); c.r(x - w // 2 - 3, base, w + 6, 1, SNOW[5]); c.r(x - w // 2 - 3, base + 2, w + 6, 1, STONEB[1])
def win(c, x, y, w=9, h=9, col=CY, bars=True):
    """A square window with a snowy sill."""
    c.r(x - 1, y - 1, w + 2, h + 2, STONEB[5]); c.r(x, y, w, h, ICE[3]); c.r(x, y + h // 2, w, h - h // 2, ICE[4]); c.r(x, y, w, 1, ICE[1]); c.glowr(x, y, w, h, col)
    if bars: c.r(x + w // 2, y, 1, h, STONEB[1]); c.r(x, y + h // 2, w, 1, STONEB[1])
    c.r(x - 2, y + h + 1, w + 4, 2, SNOW[4]); c.r(x - 2, y + h + 3, w + 4, 1, STONEB[1])
def shopfront(c, x, y, w, h, R):
    """A wide shop window in a painted frame."""
    c.r(x - 2, y - 2, w + 4, h + 5, R[2]); c.r(x - 2, y - 2, w + 4, 1, R[4]); c.r(x - 2, y - 2, 1, h + 5, R[4]); c.r(x, y, w, h, ICE[2]); c.r(x, y + h // 2, w, h - h // 2, ICE[3]); c.glowr(x, y, w, h, CY); [c.r(q, y, 1, h, R[3]) for q in range(x + 7, x + w - 3, 8)]
def awning(c, x, y, w, R, h=8):
    for i in range(w):
        s = i // 6 % 2; q = [2, 3, 3, 3, 2, 0][i % 6]
        for j in range(h + q): c.p(x + i, y + j, (R if s else LINEN)[4 if j < 2 else 3 if j < h - 1 else 2])
    snowline(c, x - 1, x + w + 1, y, x + 60, 3, False); c.dim(rect(x, y + h + 3, w, 3), .75, NIGHT)
def sign(c, x, y, R, draw, side=1):
    """A hanging sign with a picture on it."""
    c.r(x - 7 * (side > 0), y - 3, 14 if side > 0 else 14, 1, DK); c.r(x - 6, y - 2, 1, 2, DK); c.r(x + 5, y - 2, 1, 2, DK); c.r(x - 7, y, 14, 12, R[2]); c.r(x - 7, y, 14, 1, R[5]); c.r(x - 7, y, 1, 12, R[4]); c.r(x - 5, y + 2, 10, 8, LINEN[5]); draw(c, x - 5, y + 2); c.r(x - 7, y - 1, 14, 1, SNOW[5])
def chimney(c, x, y, h=12, smoke=False): c.stones(x, y, 9, h, STONEB, 5, 4, x + 60); snowline(c, x - 1, x + 10, y, 3, 3, False)
def gable(c, x, y, w, h, seed=1, snow=4):
    """A pointed front: x is the middle, y the tip."""
    g = polygon([(x, y), (x + w / 2, y + h), (x - w / 2, y + h)]); t = C(); t.stones(int(x - w / 2) - 1, y, w + 3, h, STONEB, 9, 5, seed); t.a[~g] = 0; c.put(t); c.dim(g & (XX > x + w * .2), .85, NIGHT)
    for s in (-1, 1): c.line(x, y - 1, x + s * w / 2 + s * 2, y + h, SNOW[2], snow); c.line(x, y - 2, x + s * w / 2 + s * 2, y + h - 1, SNOW[4 if s > 0 else 5], snow - 1)
def pillar(c, x, y, h, w=6): c.tube(x, y, w, h, STONEB); c.r(x - 1, y, w + 2, 2, STONEB[5]); c.r(x - 1, y + h - 2, w + 2, 2, STONEB[4]); c.r(x - 1, y + h, w + 2, 1, STONEB[1])
def cap_dome(c, x, y, rx, ry, R=SLATEB):
    """A dome with most of its snow on."""
    c.dome(x, y, rx, ry, R, False); m = (oval(x, y, rx, ry) & (YY < y - ry * .42 + np.sin(XX * .5) * 1.6)); c.fill(m, SNOW[4]); c.fill(m & (XX > x + rx * .35), SNOW[3]); c.fill(m & ~np.roll(m, 1, 0), SNOW[5]); c.fill(np.roll(m, 1, 0) & ~m & oval(x, y, rx, ry), SNOW[2])
def ends(c, a, b, seed=1): drift(c, a, 9, 8, 4); drift(c, b, 9, 7, 4)

# ---------------------------------------------------------------- round the Empty Square
@art('bn_townhall', 'barnard', depth=26)
def townhall(c):
    """Where the last meeting is still open."""
    bwall(c, -56, -22, 112, 31, 51); [win(c, x, -14, 8, 14) for x in (-49, -35, 28, 42)]; broof(c, -62, -46, 124, 24, 52, 9)
    c.stones(-22, -30, 44, 39, STONEB, 9, 5, 53); gable(c, 0, -56, 54, 26, 54); c.el(0, -39, 6, 6, HONEY[3]); c.el(-.4, -39.4, 4.6, 4.6, HONEY[4]); c.el(0, -39, 2.4, 2.4, HONEY[2])
    c.r(-22, -30, 44, 3, STONEB[5]); c.r(-22, -27, 44, 1, STONEB[1]); [pillar(c, x, -26, 33) for x in (-22, -12, 7, 17)]; door(c, 0, WINE, 6, 12, 24); [c.r(-26 - j * 3, 6 + j * 2, 52 + j * 6, 3, STONEB[4 - j]) or c.r(-26 - j * 3, 6 + j * 2, 52 + j * 6, 1, SNOW[5]) for j in range(3)]
    c.r(-1, -78, 2, 22, STONEB[4]); c.poly([(1, -78), (17, -75), (14, -71), (17, -67), (1, -68)], WINE[3]); c.poly([(1, -78), (17, -75), (15, -73), (1, -74)], WINE[4]); [icicle(c, x, -67, 3) for x in (4, 9, 13)]; ends(c, -58, 58)
@art('bn_clock', 'barnard', depth=18)
def clock(c):
    """It says five to four. It has done for some time."""
    c.stones(-19, -76, 38, 85, STONEB, 9, 5, 61); c.dim(rect(9, -76, 10, 85), .8, NIGHT)
    for y in (-76, -40, -16): c.r(-22, y, 44, 3, STONEB[5]); c.r(-22, y + 3, 44, 1, STONEB[1]); [icicle(c, x, y + 3, 2 + x % 3) for x in range(-19, 20, 7)]
    c.el(0, -58, 15, 15, STONEB[1]); c.el(0, -58, 14, 14, HONEY[3]); f = oval(0, -58, 12, 12); c.fill(f, LINEN[5]); c.fill(f & (XX > 5), LINEN[4]); c.glow(f, WARM)
    for k in range(12): a = k * math.pi / 6; c.r(round(10 * math.sin(a)) - 1, round(-58 - 10 * math.cos(a)) - 1, 2, 2, STONEB[1 if k % 3 == 0 else 3])
    c.line(0, -58, round(8 * math.sin(math.radians(330))), round(-58 - 8 * math.cos(math.radians(330))), DK, 2); c.line(0, -58, 5, -57, DK, 2); c.r(-1, -59, 3, 3, WINE[3])
    bspire(c, 0, -76, 46, 34, 62); [lancet(c, x, -33, 5, 13) for x in (-10, 5)]; door(c, 0, HONEY); ends(c, -20, 20)
@art('bn_assembly', 'barnard', depth=26)
def assembly(c):
    """The Assembly Rooms: the dance goes on behind the curtains."""
    bwall(c, -58, -28, 116, 37, 71); broof(c, -63, -46, 126, 18, 72, 9); cap_dome(c, 0, -44, 26, 24); c.r(-1, -76, 3, 9, HONEY[3]); c.el(.5, -77, 3, 3, HONEY[4])
    for i, x in enumerate((-51, -35, 25, 41)):
        m = (rect(x, -18, 11, 21) | oval(x + 5.5, -18, 5.5, 6)); c.fill(np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1), STONEB[5]); c.fill(m, HONEY[4]); c.fill(m & (YY > -8), HONEY[5]); c.glow(m, WARM); a = x + 5
        A, B = (PLUM[1], PLUM[2]) if i % 2 else (PLUM[2], PLUM[1]); u, v = (a - 3, a + 2) if i % 2 else (a + 2, a - 3)      # a couple, turning
        c.el(u + .5, -11, 1.8, 1.8, A); c.poly([(u, -9), (u + 1, -9), (u + 4, 3), (u - 3, 3)], A); c.r(u, -9, 2, 5, A); c.el(v + .5, -13, 1.8, 1.8, B); c.r(v - 1, -11, 3, 8, B); c.r(v - 1, -3, 1, 6, B); c.r(v + 1, -3, 1, 6, B); c.r(min(u, v), -8, abs(u - v), 1, B); c.r(x - 1, 3, 13, 2, SNOW[4])
    c.stones(-16, -32, 32, 41, STONEB, 9, 5, 73); c.r(-18, -33, 36, 3, STONEB[5]); snowline(c, -19, 19, -33, 4, 3); door(c, 0, ROSE_, 9, 16, 26); c.poly([(-13, -21), (0, -27), (13, -21), (13, -18), (-13, -18)], ROSE_[3]); c.r(-13, -19, 26, 1, ROSE_[1]); ends(c, -60, 60)
@art('bn_opera', 'barnard', depth=26)
def opera(c):
    """The Opera House. Somebody inside has not finished."""
    bwall(c, -54, -30, 108, 39, 81); [(lancet(c, x, -23, 6, 13), win(c, x - 1, -1, 7, 6, bars=False)) for x in (-49, 43)]
    for x, w in ((-37, 14), (24, 14)): c.r(x, -31, w, 34, WINE[3]); c.r(x, -31, 3, 34, WINE[4]); c.r(x + w - 3, -31, 3, 34, WINE[2]); c.r(x, 1, w, 2, HONEY[3]); c.m(x + 3, -20, ['.a..a.', 'aa..aa', '......', 'a....a', '.aaaa.'] if x < 0 else ['.a..a.', 'aa..aa', '......', '.aaaa.', 'a....a'], dict(a=HONEY[5]))
    c.r(-57, -34, 114, 4, STONEB[5]); c.r(-57, -30, 114, 1, STONEB[1]); snowline(c, -57, 57, -34, 6, 3); cap_dome(c, 0, -36, 42, 30, PLUM); c.r(-42, -38, 84, 3, HONEY[3]); c.r(-42, -38, 84, 1, HONEY[5]); snowline(c, -58, -42, -36, 2, 3, False); snowline(c, 42, 58, -36, 3, 3, False)
    c.stones(-20, -30, 40, 39, STONEB, 9, 5, 83); c.dim(rect(-20, -30, 40, 5), .7, NIGHT); [pillar(c, x, -27, 36, 5) for x in (-20, 15)]; door(c, 0, WINE, 9, 18, 24); c.r(-2, -78, 4, 12, HONEY[3]); c.el(-1.5, -67, 3, 2.4, HONEY[4]); c.poly([(2, -78), (8, -75), (8, -71), (2, -74)], HONEY[4]); ends(c, -56, 56)
@art('bn_bakery', 'barnard', **SHOPS)
def bakery(c):
    """Even the smoke froze."""
    bwall(c, -31, -14, 62, 23, 91); broof(c, -36, -38, 72, 24, 92, 9); chimney(c, 13, -52, 18)
    for x, y, r in ((18, -57, 4), (21, -63, 5), (17, -70, 6), (23, -78, 7)): c.ball(x, y, r, r - .6, SNOW, r > 4)
    shopfront(c, -26, -6, 25, 11, RUST); [(c.el(x, 2.6, 4, 2.6, HONEY[3]), c.el(x - .6, 2, 2.8, 1.4, HONEY[4])) for x in (-21, -13, -5)]; awning(c, -30, -15, 32, RUST); door(c, 14, RUST); sign(c, 27, -21, RUST, lambda c, x, y: (c.el(x + 5, y + 4, 4.4, 2.8, HONEY[3]), c.line(x + 3, y + 3, x + 4, y + 5, HONEY[5]), c.line(x + 6, y + 3, x + 7, y + 5, HONEY[5]))); ends(c, -33, 33)
@art('bn_tea', 'barnard', **SHOPS)
def tea(c):
    """The tea room. There were scones out."""
    bwall(c, -31, -14, 62, 23, 95); broof(c, -36, -38, 72, 24, 96, 9); chimney(c, -26, -50, 16); gable(c, 11, -42, 36, 24, 97, 3); win(c, 7, -29, 8, 8); m = polygon([(-2, -10), (24, -10), (27, -6), (27, 6), (-5, 6), (-5, -6)]); c.fill(m, SEA[3]); c.fill(m & (XX > 19), SEA[2]); c.fill(m & (XX < 0), SEA[4])
    [(c.r(x, -7, w, 11, HONEY[4]), c.r(x, -1, w, 5, HONEY[5]), c.glowr(x, -7, w, 11, WARM)) for x, w in ((-3, 5), (4, 6), (12, 6), (20, 5))]; c.m(4, -2, ['..a..', '.aaab', 'baaa.', '.aaa.'], dict(a=WINE[3], b=WINE[2])); c.m(13, 0, ['.aa.', 'abba'], dict(a=RUST[3], b=RUST[4])); c.r(-6, 6, 34, 3, STONEB[4]); snowline(c, -6, 28, -10, 9, 2, False)
    door(c, -18, SEA); sign(c, -33, -19, SEA, lambda c, x, y: c.m(x + 1, y + 1, ['...a....', '..aaa...', '.aaaaab.', 'aaaaa.a.', '.aaaab..', '..aaa...'], dict(a=WINE[3], b=WINE[2]))); ends(c, -30, 33)
@art('bn_counting', 'barnard', depth=22)
def counting(c):
    """The Counting House: no windows you could climb out of."""
    c.stones(-34, -34, 68, 43, STONEB, 11, 7, 101); c.dim(rect(20, -34, 14, 43), .82, NIGHT); c.r(-38, -38, 76, 5, STONEB[4]); c.r(-38, -33, 76, 1, STONEB[1]); snowline(c, -38, 38, -38, 11, 4)
    for x in (-28, 18): win(c, x, -22, 10, 12, bars=False); [c.r(q, -23, 1, 14, DK) for q in (x + 2, x + 5, x + 8)]
    [pillar(c, x, -28, 37) for x in (-15, 9)]; c.poly([(-19, -28), (0, -38), (19, -28)], STONEB[4]); c.line(-19, -28, 0, -38, SNOW[5], 2); c.line(0, -38, 19, -28, SNOW[4], 2); c.el(0, -31, 2.6, 2.6, HONEY[4]); door(c, 0, MOSS, 9, 12, 21, False); [c.r(x, y, 1, 1, HONEY[5]) for x in (-4, 3) for y in (-10, -2)]; [(c.box(x, 2, 10, 7, SLATEB, 3), c.r(x + 4, 4, 2, 2, HONEY[4])) for x in (-30, 21)]; ends(c, -37, 38)
@art('bn_studio', 'barnard', **SHOPS)
def studio(c):
    """All north light. Nobody is to move."""
    bwall(c, -31, -14, 62, 23, 105); m = polygon([(-27, -44), (27, -44), (35, -14), (-35, -14)]); c.fill(m, ICE[2]); c.fill(m & ((XX + YY) % 22 < 7), ICE[3]); c.fill(m & ((XX + YY) % 22 < 2), ICE[5]); c.glow(m, CY)
    for i in range(-3, 4): c.line(i * 9, -44, i * 11.6, -14, STONEB[1], 2); c.line(i * 9 - 1, -44, i * 11.6 - 1, -14, STONEB[5])
    c.r(-31, -30, 62, 2, STONEB[4]); snowline(c, -28, 28, -44, 13, 4, False); snowline(c, -36, 36, -14, 14, 3); door(c, -16, PLUM); win(c, 1, -6, 22, 9, bars=False)
    for i, x in enumerate((2, 9, 16)): c.r(x, -5, 6, 7, HONEY[2]); c.r(x + 1, -4, 4, 5, LINEN[4]); c.r(x + 2, -3, 2, 3, PLUM[2])
    sign(c, 30, -13, PLUM, lambda c, x, y: (c.r(x + 1, y + 2, 8, 5, WOOD[3]), c.el(x + 5, y + 4.4, 2, 2, DK), c.p(x + 4, y + 3, ICE[4]))); ends(c, -33, 31)
@art('bn_critic', 'barnard', depth=18)
def critic(c):
    """The Critic's Rooms: one box, a perfect view of the Opera House, and thick curtains."""
    bwall(c, -23, -44, 46, 53, 111); broof(c, -28, -64, 56, 20, 112, 8); chimney(c, 10, -74, 14); [(c.r(x, -40, 14, 15, PLUM[2]), c.r(x + 4, -39, 6, 13, HONEY[4]), c.r(x + 4, -39, 6, 5, HONEY[3]), c.glowr(x + 4, -39, 6, 13, WARM), c.r(x, -40, 3, 15, PLUM[3]), c.r(x - 1, -41, 16, 1, STONEB[5])) for x in (-17, 3)]
    c.box(-21, -22, 42, 7, PLUM, 3); [c.r(x, -20, 2, 4, HONEY[3]) for x in range(-18, 19, 6)]; snowline(c, -22, 22, -23, 15, 2); win(c, 5, -8, 10, 9); door(c, -9, PLUM); ends(c, -24, 24)
# ---------------------------------------------------------------- further out
@art('bn_school', 'barnard', depth=24)
def school(c):
    """One pupil absent."""
    bwall(c, -44, -16, 88, 25, 121); broof(c, -50, -40, 100, 24, 122, 9); [win(c, x, -10, 11, 11) for x in (-38, -22, 13, 29)]; c.stones(-13, -30, 26, 39, STONEB, 9, 5, 123); gable(c, 0, -46, 34, 18, 124, 3); door(c, 0, HONEY, 9, 12, 19); c.r(-10, -26, 20, 7, MOSS[1]); c.r(-10, -26, 20, 1, HONEY[3]); [c.r(x, -23, 3, 1, LINEN[5]) for x in (-7, -2, 3)]
    c.r(-6, -62, 2, 15, STONEB[4]); c.r(5, -62, 2, 15, STONEB[2]); c.poly([(-10, -61), (0, -71), (11, -61)], SLATEB[3]); snowline(c, -7, 8, -65, 2, 4, False); c.poly([(-2, -59), (3, -59), (5, -51), (-4, -51)], HONEY[3]); c.r(-2, -59, 2, 7, HONEY[5]); c.r(0, -51, 2, 2, HONEY[2])
    for x, h in ((-32, 4), (-16, 6), (18, 5), (33, 3)): c.r(x, -h + 1, 2, h - 1, ROSE_[3]); c.el(x + 1, -h, 2, 2, HONEY[4])
    ends(c, -47, 47)
@art('bn_mother', 'barnard', depth=22)
def mothers(c):
    """Two of everything, and one of her."""
    for x, s in ((-17, 131), (17, 131)): bwall(c, x - 16, -20, 32, 29, s); gable(c, x, -52, 40, 32, s + 1); win(c, x - 4, -37, 8, 9); win(c, x - 14, -10, 8, 10); door(c, x + 6, ROSE_ if x < 0 else SEA)
    chimney(c, -4, -56, 15); c.r(-34, -21, 68, 2, STONEB[5]); snowline(c, -36, 36, -21, 5, 2)
    ends(c, -34, 35)
@art('bn_aldous', 'barnard', depth=18)
def aldouss(c):
    """It leans to the left, and then slightly to the other left."""
    t = C(); bwall(t, -20, -26, 40, 35, 141, False); win(t, 4, -20, 9, 10); win(t, -13, -20, 9, 10); door(t, -7, SEA); win(t, 6, -3, 7, 7); broof(t, -26, -50, 52, 24, 142, 9); chimney(t, 8, -61, 14)
    for y in range(-75, 14): k = round((9 - y) * .16 + 2.4 * math.sin((9 - y) * .09)); c.a[y + OY] = np.roll(t.a[y + OY], -k, 0); c.g[y + OY] = np.roll(t.g[y + OY], -k, 0)
    c.line(-33, 9, -27, -14, WOOD[3], 3); c.line(-34, 9, -28, -14, WOOD[4]); ends(c, -22, 21)
@art('bn_guest', 'barnard', depth=24)
def guest(c):
    """The Guest House, sign of the goat. Checkout is at ten."""
    bwall(c, -43, -34, 86, 43, 151); broof(c, -49, -56, 98, 22, 152, 9); chimney(c, -36, -67, 14); chimney(c, 26, -67, 14); [win(c, x, -29, 9, 9, WARM) for x in (-37, -21, 12, 28)]; c.box(-43, -14, 86, 3, WOOD, 3); [c.r(x, -19, 2, 6, WOOD[4]) for x in range(-42, 43, 6)]; c.r(-43, -20, 86, 1, WOOD[4]); snowline(c, -43, 43, -21, 8, 2, False)
    [win(c, x, -7, 12, 9) for x in (-37, 23)]; door(c, 0, MOSS, 9, 14, 18); sign(c, -17, -9, MOSS, lambda c, x, y: c.m(x + 1, y + 1, ['a.....a.', '.a...a..', '.abbba..', '..bkbk..', '..bbbb..', '...cc...'], dict(a=HONEY[2], b=LINEN[3], k=DK, c=LINEN[1]))); ends(c, -46, 46)
@art('bn_honey', 'barnard', **SHOPS)
def honeymoon(c):
    """Never lived in. Somebody has to carry somebody over the step."""
    bwall(c, -31, -14, 62, 23, 161); broof(c, -36, -40, 72, 26, 162, 10); chimney(c, 15, -51, 14); [win(c, x, -8, 9, 10, WARM) for x in (-25, 16)]; door(c, 0, ROSE_, 9, 12, 19)
    c.m(-5, -36, ['.aa..aa.', 'aaaaaaaa', 'aaaaaaab', '.aaaaab.', '..aaab..', '...ab...'], dict(a=ROSE_[3], b=ROSE_[2])); c.curve([(-24, -14), (0, -7), (24, -14)], MOSS[3], 3)
    for i, x in enumerate(range(-22, 23, 6)): y = -14 + 3.6 * (1 - (x / 24) ** 2); c.el(x, y, 2.2, 2.2, (ROSE_, LINEN)[i % 2][4]); c.p(x - 1, round(y) - 1, WHITE[5])
    c.r(-9, 12, 18, 3, WINE[3]); c.r(-9, 12, 18, 1, WINE[4]); ends(c, -33, 33)
@art('bn_mason', 'barnard', **SHOPS)
def masons(c):
    """Open at the front, so that he can get the big ones out."""
    bwall(c, -31, -16, 62, 25, 171); broof(c, -36, -38, 72, 22, 172, 9); c.r(-14, -12, 40, 21, SLATEB[0]); c.r(-14, -12, 40, 2, WOOD[3]); [c.r(x, -12, 3, 21, WOOD[3]) for x in (-15, 25)]; door(c, -23, SLATE, 9, 9, 16); c.dim(rect(-12, -10, 37, 6), .7, NIGHT)
    for x, y, w in ((-10, 2, 12), (-8, -4, 9)): c.box(x, y, w, 6, STONEB, 4); c.r(x, y, w, 1, STONEB[5])
    c.r(7, 3, 14, 6, STONEB[3]); c.r(7, 3, 14, 1, STONEB[5]); c.ball(14, -2, 4.4, 5, STONEB); c.ball(14, -8, 3.2, 3, STONEB, False); c.line(18, -1, 21, -6, STONEB[4], 2); c.line(10, -1, 7, 2, STONEB[4], 2); c.r(-4, -11, 2, 7, HONEY[4]); c.glowr(-5, -9, 4, 5, WARM); ends(c, -33, 34)
@art('bn_broom', 'barnard', depth=14)
def broomcupboard(c):
    """One room, and it's standing up."""
    bwall(c, -13, -26, 26, 35, 181, False); broof(c, -18, -46, 36, 20, 182, 7); door(c, 0, MOSS, 9, 12, 20); win(c, -4, -23, 8, 7, WARM); [c.line(x, 8, x + s, -12, WOOD[4]) or c.poly([(x - 3, 4), (x + 3, 4), (x + 4, 9), (x - 4, 9)], STRAW[k]) for x, s, k in ((-16, 2, 3), (17, -2, 2))]; drift(c, -12, 10, 5, 3); drift(c, 24, 9, 8, 6)
@art('bn_row', 'barnard', depth=22)
def terrace(c):
    """A row of three. They have been waiting for the bins since before the cold."""
    for i, (x, R) in enumerate(((-37, WINE), (0, MOSS), (37, PLUM))): bwall(c, x - 17, -30, 35, 39, 191 + i, False); win(c, x + 3, -24, 9, 9); win(c, x - 12, -24, 9, 9); win(c, x + 3, -8, 9, 10); door(c, x - 8, R); c.r(x + 17, -30, 1, 39, STONEB[1])
    broof(c, -60, -52, 120, 22, 194, 7); [chimney(c, x, -61, 13) for x in (-23, 14)]; ends(c, -56, 57)
@art('bn_ruin', 'barnard', depth=16)
def arches(c):
    """What's left of something with a great many arches."""
    m = polygon([(-34, 9), (-34, -30), (-29, -36), (-22, -31), (-12, -40), (0, -44), (9, -37), (14, -26), (22, -24), (28, -12), (34, -9), (34, 9)]); t = C(); t.stones(-36, -46, 72, 55, STONEB, 9, 5, 201); t.a[~m] = 0
    for x in (-20, 2): h = rect(x - 7, -14, 14, 24) | oval(x, -14, 7, 9); r = oval(x, -14, 10, 12) & (YY < -13) & ~h; t.fill(r, STONEB[5]); t.a[h] = 0
    c.put(t); c.dim(m & (XX > 16), .82, NIGHT); top = m & ~np.roll(m, 3, 0); c.fill(top & (c.a[..., 3] > 0), SNOW[4]); c.fill(m & ~np.roll(m, 1, 0) & (c.a[..., 3] > 0), SNOW[5]); [c.box(x, 5, w, 5, STONEB, 4) for x, w in ((20, 9), (30, 7))]; drift(c, -28, 9, 7, 5); drift(c, 13, 9, 6, 4)
# ---------------------------------------------------------------- past the walls
@art('bn_watch', 'barnard', depth=18)
def watchhouse(c):
    """The Watch House. All is well."""
    c.stones(-22, -32, 44, 41, STONEB, 9, 5, 211); c.dim(rect(11, -32, 11, 41), .82, NIGHT)
    for x in range(-24, 25, 10): c.box(x, -41, 7, 9, STONEB, 4); snowline(c, x, x + 7, -41, x + 40, 3, False)
    c.r(-24, -33, 48, 3, STONEB[5]); c.r(-24, -30, 48, 1, STONEB[1]); [icicle(c, x, -30, 3) for x in (-18, -5, 9, 17)]; door(c, -7, SEA); lancet(c, 9, -20, 6, 13); lancet(c, -10, -28, 5, 9); c.r(22, -18, 8, 2, DK); c.r(26, -16, 1, 3, DK); c.box(22, -13, 9, 11, HONEY, 4); c.r(24, -11, 5, 7, HONEY[5]); c.glowr(23, -12, 7, 9, WARM); c.r(21, -14, 11, 2, DK); snowline(c, 21, 32, -14, 3, 2, False); ends(c, -23, 23)
@art('bn_light', 'barnard', depth=16)
def lighthouse(c):
    """Still lit, for the snow."""
    for y in range(-76, 9):
        w = 12 + (y + 76) * .085; q = ((y + 76) // 17) % 2; R = [LINEN, WINE][q]
        for x in range(-round(w), round(w)): t = (x + w) / (2 * w); c.p(x, y, R[2 if t < .08 else 5 if t < .3 and q == 0 else 4 if t < .4 else 3 if t < .72 else 2])
    [win(c, x, y, 5, 8, WARM, False) for x, y in ((-3, -52), (-3, -26))]; c.r(-17, -79, 34, 4, STONEB[4]); c.r(-17, -75, 34, 1, STONEB[1]); [c.r(x, -86, 1, 7, STONEB[4]) for x in range(-16, 17, 4)]; c.r(-17, -87, 34, 1, STONEB[5]); c.r(-9, -96, 18, 17, HONEY[4]); c.r(-9, -96, 6, 17, HONEY[5]); c.r(-1, -96, 2, 17, WHITE[5]); c.glowr(-9, -96, 18, 17, WARM); [c.r(x, -96, 1, 17, DK) for x in (-9, -4, 4, 8)]
    cap_dome(c, 0, -95, 13, 12); c.r(-1, -112, 2, 6, STONEB[4]); c.light(0, -3.4 * 24, 4, 'win'); door(c, 0, SEA); [icicle(c, x, -74, n) for x, n in ((-14, 5), (-7, 3), (8, 6), (13, 4))]; drift(c, -18, 9, 9, 5); drift(c, 18, 9, 9, 6)
@art('bn_weather', 'barnard', **SHOPS)
def weatherhouse(c):
    """The Weather House. The roof has been apologised to."""
    bwall(c, -31, -14, 62, 23, 221); broof(c, -36, -36, 72, 22, 222, 9); c.r(-23, -64, 2, 30, STONEB[4]); c.line(-33, -58, -11, -58, DK, 2); c.poly([(-11, -62), (-5, -58), (-11, -54)], WINE[3]); c.poly([(-33, -58), (-38, -62), (-38, -54)], WINE[3]); c.r(-23, -70, 2, 6, STONEB[4]); c.m(-27, -78, ['..aa.....', '.aaaa..a.', 'baaaa.aab', '..aaaaaab', '..baaaab.', '...bbbb..', '....bb...', '....bb...'], dict(a=HONEY[4], b=HONEY[2]))
    c.r(18, -58, 2, 26, STONEB[4]); c.line(8, -58, 29, -58, STONEB[5]); [(c.el(x, -58, 3.4, 3.4, SEA[3]), c.el(x - .6, -58.6, 2, 2, SEA[5])) for x in (8, 19, 30)]; door(c, 0, SEA); win(c, -25, -8, 11, 10); c.el(20, -3, 8, 8, HONEY[2]); c.el(20, -3, 7, 7, LINEN[5]); c.line(20, -3, 15, 0, WINE[3], 2); [c.p(round(20 + 5.6 * math.cos(a)), round(-3 + 5.6 * math.sin(a)), DK) for a in (3.1, 3.9, 4.7, 5.5, 6.2)]; ends(c, -33, 33)
@art('bn_end', 'barnard', depth=20)
def endhouse(c):
    """The End House: there's nothing on the map past here, because he lives at it."""
    bwall(c, -31, -14, 62, 23, 231); broof(c, -36, -36, 72, 22, 232, 9); c.stones(-14, -44, 28, 53, STONEB, 9, 5, 233); c.dim(rect(6, -44, 8, 53), .84, NIGHT); c.r(-17, -47, 34, 4, STONEB[5]); c.r(-17, -43, 34, 1, STONEB[1]); snowline(c, -17, 17, -47, 9, 3); c.r(-3, -53, 6, 6, HONEY[2]); c.ball(0, -63, 11, 11, SEA); [c.m(x, y, r, dict(a=MOSS[4], b=MOSS[3])) for x, y, r in ((-7, -70, ['.aaa.', 'aaaab', '.aab.', '..b..']), (0, -62, ['.aab', 'aabb', '.bb.']), (3, -71, ['aa', 'ab']))]; c.curve([(-13, -66), (0, -58), (13, -62)], HONEY[4], 1); snowline(c, -6, 7, -72, 4, 3, False); c.glow(oval(0, -63, 10, 10), CY)
    lancet(c, -3, -36, 6, 13); door(c, 0, MOSS); [win(c, x, -8, 10, 10) for x in (-27, 17)]; ends(c, -33, 33)
@art('bn_hotel', 'barnard', depth=22)
def longrest(c):
    """The Long Rest. All ground floor."""
    c.stones(-46, -22, 92, 31, STONEB, 11, 6, 241); c.dim(rect(30, -22, 16, 31), .82, NIGHT); c.r(-50, -26, 100, 5, STONEB[4]); c.r(-50, -21, 100, 1, STONEB[1]); gable(c, 0, -46, 104, 20, 242, 3); c.m(-6, -39, ['..a.......', '.a........', 'aaaaaaaaaa', 'abbbbbbbba', 'a........a'], dict(a=HONEY[4], b=LINEN[4]))
    [pillar(c, x, -20, 29) for x in (-44, -30, 24, 38)]; [win(c, x, -13, 8, 11, WARM) for x in (-20, 12)]; door(c, 0, WINE, 9, 14, 20); [c.r(-10, y, 21, 1, WINE[4 if y < -14 else 3]) for y in range(-16, -10)]; [c.r(x, -10, 2, 2, HONEY[4]) for x in range(-10, 11, 4)]; c.r(-8, 11, 16, 4, WINE[3]); c.r(-8, 11, 16, 1, WINE[4]); [(c.r(x, 1, 6, 8, STONEB[3]), shard(c, x + 3, 1, 4, 9)) for x in (-24, 18)]; ends(c, -49, 49)
@art('bn_lookout', 'barnard', depth=16)
def lookout(c):
    """The Watcher's Seat. One chair, facing everything."""
    c.el(0, 5, 25, 7, STONEB[1]); c.el(0, 3, 25, 7, STONEB[3]); c.fill(oval(0, 2, 25, 6.4), SNOW[4]); c.fill(oval(0, 2, 25, 6.4) & (XX > 10), SNOW[3]); c.stones(-15, -44, 30, 48, STONEB, 9, 5, 251); c.poly([(-15, -44), (0, -56), (15, -44)], STONEB[4]); c.line(-16, -44, 0, -57, SNOW[5], 3); c.line(0, -57, 16, -44, SNOW[4], 3); c.dim(rect(6, -50, 9, 54), .82, NIGHT)
    e = (np.abs(YY + 34) < 6.5 * (1 - (XX / 11.) ** 2)) & (np.abs(XX) < 11); c.fill(e, SLATEB[0]); c.el(0, -34, 4.6, 5, ICE[2]); c.el(0, -34, 3, 3.4, ICE[4]); c.r(-1, -36, 2, 2, WHITE[5]); c.glow(oval(0, -34, 5, 5), CY); c.box(-13, -10, 26, 8, STONEB, 4); [c.box(x, -18, 5, 18, STONEB, 3) or snowline(c, x - 1, x + 6, -18, 3, 2, False) for x in (-18, 13)]; c.r(-10, -12, 20, 3, PLUM[3]); c.r(-10, -12, 20, 1, PLUM[4]); [icicle(c, x, -2, 3) for x in (-9, -2, 6)]; drift(c, -20, 7, 6, 3); drift(c, 20, 8, 7, 4)
@art('bn_tram', 'barnard', depth=10)
def tram(c):
    """The number 9. It is running a little behind."""
    c.r(-44, 3, 88, 3, DK); [(c.el(x, 5, 5, 5, DK), c.el(x, 5, 3, 3, STONEB[3])) for x in (-28, -16, 16, 28)]; c.box(-46, -12, 92, 15, SEA, 3); c.r(-46, -5, 92, 2, HONEY[4]); c.r(-46, -28, 92, 16, LINEN[3]); c.r(-46, -28, 92, 1, LINEN[5])
    for x in (-34, -22, -10, 2, 14, 26): c.r(x, -26, 9, 12, ICE[3]); c.r(x, -20, 9, 6, ICE[4]); c.glowr(x, -26, 9, 12, WARM)
    [c.r(x, -26, 7, 27, WINE[3]) or c.r(x + 1, -24, 5, 11, ICE[4]) or c.glowr(x + 1, -24, 5, 11, WARM) for x in (-44, 37)]; [(c.el(x, -18, 2.4, 2.4, SLATEB[2]), c.r(x - 3, -16, 6, 2, SLATEB[2])) for x in (-29, -5, 19)]
    c.r(-50, -33, 100, 5, SEA[2]); c.r(-50, -33, 100, 1, SEA[4]); snowline(c, -50, 50, -33, 7, 6); c.r(-10, -44, 20, 9, DK); c.m(-2, -43, ['.aaa.', 'a...a', '.aaaa', '....a', '.aaa.'], dict(a=HONEY[4])); c.glowr(-10, -44, 20, 9, WARM); snowline(c, -11, 11, -44, 3, 2, False); c.line(18, -39, 30, -58, DK); c.line(24, -58, 36, -58, DK); drift(c, -38, 8, 11, 6); drift(c, 4, 8, 9, 4); drift(c, 41, 8, 9, 7)
@art('bn_barge', 'barnard', depth=8, shadow=None)
def barge(c):
    """The Patience. Rows a solid canal."""
    c.poly([(-47, -8), (47, -8), (39, 8), (-39, 8)], RUST[3]); c.poly([(-47, -8), (47, -8), (46, -5), (-46, -5)], HONEY[4]); c.poly([(-42, 2), (42, 2), (39, 8), (-39, 8)], RUST[2]); c.box(-24, -24, 48, 16, SEA, 3); [c.r(x, -20, 8, 8, HONEY[4]) or c.r(x, -20, 8, 3, HONEY[5]) or c.glowr(x, -20, 8, 8, WARM) for x in (-19, -4, 11)]; c.r(-28, -28, 56, 4, WOOD[3]); snowline(c, -28, 28, -28, 5, 4); c.r(17, -40, 4, 13, SLATEB[2]); c.r(16, -41, 6, 2, SLATEB[3])
    c.m(-39, -14, [' a a ', 'ababa', ' bbb ', 'ccccc', ' ccc '], dict(a=ICE[4], b=MOSS[3], c=RUST[2])); [icicle(c, x, -4, n) for x, n in ((-36, 4), (-12, 3), (8, 5), (31, 4))]; m = oval(0, 9, 46, 5) & ~oval(0, 6, 40, 4); c.fill(m, ICE[5]); c.fill(m & (YY > 10), ICE[3])
@art('bn_door', 'barnard', depth=6)
def onlydoor(c):
    """A door, shut. There's no wall."""
    c.r(-14, -34, 28, 44, STONEB[4]); c.r(-14, -34, 2, 44, STONEB[5]); c.r(12, -34, 2, 44, STONEB[2]); c.r(-10, -30, 20, 40, HONEY[3]); c.r(-10, -30, 3, 40, HONEY[4]); c.r(7, -30, 3, 40, HONEY[2]); [c.r(x, y, 5, 12, HONEY[2]) or c.r(x, y + 11, 5, 1, HONEY[5]) for x in (-6, 1) for y in (-26, -10)]; c.r(5, -9, 2, 3, WHITE[5]); c.r(-4, 3, 8, 6, HONEY[1]); c.r(-3, 4, 6, 5, DK); snowline(c, -16, 16, -35, 5, 4); c.r(-16, 9, 32, 3, STONEB[3]); c.r(-16, 9, 32, 1, SNOW[5]); [c.stones(x, 1, w, 9, STONEB, 7, 4, x + 90) for x, w in ((-23, 8), (15, 9))]; drift(c, -20, 10, 5, 4); drift(c, 21, 10, 5, 3)

# ---------------------------------------------------------------- town houses, three tiles wide, to stand shoulder to shoulder
def townhouse(n, floors, top, R, side=0, shop=None, shut=None, stack=1):
    """top: 'eaves', 'gable', 'twin' or 'flat'. side: which way the door is (-1, 0, 1). shop: a colour for a shop window. shut: for shutters."""
    def f(c):
        h = 21 + (floors - 1) * 17; y = 9 - h; bwall(c, -34, y, 68, h, 400 + n, False); dx = side * 20
        for k in range(floors - 1):
            Y = y + 4 + k * 17
            for x in ((-24, -5, 14) if n % 2 else (-20, 10)):
                win(c, x, Y, 9, 9, WARM if (n + k + x) % 3 == 0 else CY)
                if shut: [(c.r(X, Y - 1, 3, 11, shut[3]), c.r(X, Y - 1, 1, 11, shut[4])) for X in (x - 5, x + 11)]
            c.r(-34, Y + 13, 68, 1, STONEB[1]); c.r(-34, Y + 12, 68, 1, STONEB[4])
        if shop: x = -29 if side > 0 else 3 if side < 0 else -30; w = 26 if side else 18; shopfront(c, x, -7, w, 11, shop); awning(c, x - 3, -15, w + 6, shop, 6)
        else: [win(c, x, -8, 10, 10) for x in ((-26, 16) if side == 0 else (-27, -8) if side > 0 else (-2, 17))]
        door(c, dx, R)
        if top == 'flat': c.r(-36, y - 6, 72, 7, STONEB[4]); c.r(-36, y + 1, 72, 1, STONEB[1]); [c.r(x, y - 4, 4, 3, STONEB[2]) for x in range(-31, 32, 9)]; snowline(c, -37, 37, y - 6, n, 4); q = y - 8
        elif top == 'eaves': broof(c, -37, y - 21, 74, 22, 420 + n, 7); q = y - 24
        elif top == 'gable': gable(c, 0, y - 28, 72, 30, 430 + n, 4); win(c, -4, y - 14, 8, 8, WARM); q = y - 18
        else: broof(c, -37, y - 18, 74, 19, 440 + n, 5); [(gable(c, x, y - 22, 30, 22, 450 + n + x, 3), win(c, x - 3, y - 12, 7, 7)) for x in (-17, 18)]; q = y - 19
        if stack: x = 17 if stack > 0 else -26; chimney(c, x, q - 9 + (8 if top == 'gable' else 0), 14)
        drift(c, -29, 9, 7, 3); drift(c, 29, 9, 7, 3)
    return f
for n, a in enumerate(((3, 'eaves', WINE, -1, SEA, None, 1), (2, 'gable', SEA, 0, None, None, -1), (3, 'flat', MOSS, 1, WINE, None, 0), (2, 'twin', PLUM, 0, None, MOSS, 1), (2, 'flat', RUST, -1, HONEY, None, -1), (3, 'gable', ROSE_, 1, None, PLUM, 0),
                       (2, 'eaves', MOSS, 1, ROSE_, None, -1), (3, 'twin', HONEY, -1, None, SEA, 1), (1, 'gable', WINE, 0, None, None, 1), (2, 'eaves', PLUM, -1, None, WINE, 1), (3, 'flat', SEA, 0, None, RUST, 1), (1, 'twin', RUST, 1, None, None, -1))):
    art('bn_h%d' % n, 'barnard', depth=20)(townhouse(n, a[0], a[1], a[2], a[3], a[4], a[5], a[6]))
