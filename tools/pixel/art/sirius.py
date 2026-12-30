"""Sirius: a city of white walls and gold domes, where every roof carries a flame."""
from px import *

PEARL = ramp('6a5470', 'a08a94', 'cdb8ae', 'ece0cc', 'fdf6e4', 'ffffff')        # sunlit walls
LEAFG = ramp('6a3318', 'a35a1c', 'd48a24', 'f4b93a', 'ffdf78', 'fff8d0')        # gold leaf
AZURE = ramp('16285c', '1f4a94', '2f72cc', '54a0ec', '92ccfa', 'e4f6ff')        # glazed blue tiles
FLAME = ramp('8a2c18', 'c8481c', 'f4781f', 'ffa632', 'ffd868', 'fffbd8')

def flame(c, x, y, s=1, R=FLAME, glow=GLOW['fire']):
    """A flame standing on y: 1 is seven pixels tall, 2 twice that."""
    if s < 2: c.m(x - 2, y - 7, ['  a  ', '  ba ', ' abb ', ' bcb ', 'abccb', 'bcdcb', ' bdb '], {'a': R[1], 'b': R[2], 'c': R[4], 'd': R[5]}); c.glow(rect(x - 2, y - 7, 5, 7) & (c.a[..., 3] > 0) & (c.a[..., 1] > 90), glow)
    else: c.m(x - 4, y - 13, ['    a    ', '    ba   ', '   abb   ', '   bbb a ', ' a bcbab ', ' babccbb ', ' bbcccbba', 'abbcdccba', 'bbccddcbb', 'bbcdddcbb', 'abccddcba', ' bbcdcbb ', '  abbba  '], {'a': R[1], 'b': R[2], 'c': R[4], 'd': R[5]}); c.glow(rect(x - 4, y - 13, 9, 13) & (c.a[..., 1] > 90), glow)
def torch(c, x, y, s=1): c.r(x - 2, y, 5, 2, LEAFG[4]); c.r(x - 2, y + 1, 5, 1, LEAFG[2]); c.r(x - 1, y + 2, 3, 2, LEAFG[2]); flame(c, x, y, s)
def finial(c, x, y, s=1): c.r(x - 3, y, 7, 2, LEAFG[3]); c.r(x - 3, y, 7, 1, LEAFG[5]); c.r(x - 1, y - 2, 3, 2, LEAFG[3]); c.r(x - 1, y - 2, 1, 2, LEAFG[5]); flame(c, x, y - 2, s)
def sun(c, x, y, r=5, R=LEAFG, rays=8, back=None):
    if back: c.el(x + .5, y + .5, r * 1.9, r * 1.9, back)
    for k in range(rays): a = k * 2 * math.pi / rays; q = r * (1.75 if k % 2 == 0 else 1.45); c.poly([(x + .5 + r * .9 * math.cos(a - .28), y + .5 + r * .9 * math.sin(a - .28)), (x + .5 + q * math.cos(a), y + .5 + q * math.sin(a)), (x + .5 + r * .9 * math.cos(a + .28), y + .5 + r * .9 * math.sin(a + .28))], R[4 if math.sin(a) + math.cos(a) < .5 else 2])
    c.el(x + .5, y + .5, r, r, R[2]); c.el(x + .2, y + .2, r - .8, r - .8, R[4]); c.el(x - .3, y - .4, max(1, r * .45), max(1, r * .45), R[5])
def arch(x, y, w, h): return (XX >= x) & (XX < x + w) & (YY < y + h) & ((YY >= y + w // 2) | (np.hypot(XX + .5 - x - w / 2, YY + .5 - y - w / 2) <= w / 2 + .1))
def grow(m): return m | np.roll(m, 1, 1) | np.roll(m, -1, 1) | np.roll(m, -1, 0)
def awin(c, x, y, w=6, h=11, sill=True):
    m = arch(x, y, w, h); f = grow(m); c.fill(f, LEAFG[4]); c.fill(f & (XX >= x + w), LEAFG[2]); c.fill(m, AZURE[3]); c.fill(m & (XX + YY * .6 < x + y * .6 + w * .9), AZURE[4]); c.fill(m & (YY > y + h - 3), AZURE[2]); c.p(x + 1, y + 2, AZURE[5]); c.r(x + w // 2, y + 1, 1, h - 1, LEAFG[3]) if w > 4 else None
    c.r(x - 2, y + h, w + 4, 2, PEARL[5]); c.r(x - 2, y + h + 1, w + 4, 1, PEARL[1]); c.glow(m)
def sdoor(c, x, base=8, w=13, h=20, R=ORANGE, torches=True):
    m = arch(x - w // 2, base - h, w, h); g = grow(m); f = grow(g); c.fill(f, LEAFG[2]); c.fill(g, LEAFG[4]); c.fill(m, R[3]); c.fill(m & (XX > x), R[2]); c.fill(m & (XX == x), R[1]); c.fill(m & (XX == x - w // 2), R[4])
    sun(c, x, base - h + 6, 2.4, LEAFG, 8); [c.r(x + d, base - 8, 1, 3, LEAFG[5]) for d in (-2, 2)]
    for j in range(2): c.r(x - w // 2 - 4 - j * 2, base + j * 2, w + 8 + j * 4, 2, PEARL[5]); c.r(x - w // 2 - 4 - j * 2, base + j * 2 + 1, w + 8 + j * 4, 1, PEARL[2])
    if torches: [torch(c, x + d, base - 10) for d in (-w // 2 - 5, w // 2 + 6)]
def drum(c, x, y, w, h, R=PEARL):
    """A round white wall: lit from the left, with a moulded foot and cornice."""
    for X in range(x, x + w): u = (X + .5 - x) / w; c.r(X, y, 1, h, R[3 if u < .06 else 5 if u < .20 else 4 if u < .62 else 3 if u < .86 else 2])
    c.dim(rect(x, y, w, 3), .86, (150, 90, 60)); c.r(x - 1, y + h - 4, w + 2, 4, R[3]); c.r(x - 1, y + h - 4, w + 2, 1, R[5]); c.r(x - 1, y + h - 1, w + 2, 1, R[1])
def band(c, x, y, w, R=LEAFG): c.r(x, y, w, 4, R[3]); c.r(x, y, w, 1, R[5]); c.r(x, y + 3, w, 1, R[1]); [c.p(X, y + 1, R[1]) or c.p(X, y + 2, R[1]) for X in range(x + 3, x + w - 2, 5)]
def sdome(c, cx, base, rx, ry, R=LEAFG, ribs=(.36, .74), tiles=False):
    m = oval(cx, base, rx, ry) & (YY < base); c.dome(cx, base, rx, ry, R)
    if tiles: t = C(); t.tiles(m, R, 5, 4, 3); keep = m & ~oval(cx - rx * .32, base - ry * .5, rx * .38, ry * .34); c.fill(keep & (t.a[..., 0] == R[1][0]) & (XX < cx + rx * .5), R[2]); c.fill(keep & (t.a[..., 0] == R[1][0]) & (XX >= cx + rx * .5), R[1])
    for k in ribs: e = oval(cx, base, rx * k, ry) & (YY < base) & ~oval(cx, base, rx * k - 1.1, ry - .3); c.fill(e & (XX > cx), R[1]); c.fill(e & (XX < cx), R[2]); c.fill(np.roll(e, 1, 1) & m & (XX < cx), R[5])
def cone(c, cx, base, w, h, R=AZURE, seed=1):
    m = polygon([(cx + .5, base - h), (cx + w / 2 + .5, base), (cx - w / 2 + .5, base)]); c.tiles(m, R, 5, 4, seed, 3); u = (XX + .5 - cx - .5) / np.maximum(1, (YY - base + h) * w / h / 2)
    for a, b, k in ((-.75, -.35, 4), (.3, .68, 2), (.68, 2, 1)): c.fill(m & (u > a) & (u < b) & (c.a[..., 0] != R[1][0]), R[k])
    c.r(round(cx - w / 2) - 1, base, w + 3, 2, LEAFG[4]); c.r(round(cx - w / 2) - 1, base + 1, w + 3, 1, LEAFG[2])
def urn(c, x, y): c.ball(x + .5, y - 2, 3.6, 3, LEAFG, False); c.r(x - 2, y - 5, 6, 1, LEAFG[5]); c.r(x - 1, y, 4, 2, LEAFG[2]); c.m(x - 3, y - 10, ['  gg o ', ' ogggG ', 'gGgogGG', ' GgGGo ', '  GGG  '], {'g': GREEN[4], 'G': GREEN[2], 'o': FLAME[3]})

@art('sirius_bIgloo', 'sirius', depth=16)
def igloo(c): drum(c, -25, -13, 51, 21); band(c, -27, -16, 55); sdome(c, .5, -16, 26, 25); finial(c, 0, -42); [awin(c, x, -7, 6, 10) for x in (-21, 16)]; sdoor(c, 0, torches=False); urn(c, -12, 8); urn(c, 12, 8)
@art('sirius_bIglooBrick', 'sirius', depth=16)
def brick(c): c.stones(-24, -12, 49, 20, ramp('7a5468', 'b88c84', 'dcb898', 'f4dcb4', 'fff0d0', 'fffaec'), 9, 5, 3); c.dim(rect(18, -12, 8, 20), .88, (120, 60, 60)); c.dim(rect(-24, -12, 49, 3), .8, (120, 60, 60)); band(c, -26, -15, 53, ORANGE); sdome(c, .5, -15, 25, 25, ORANGE, (), True); finial(c, 0, -40); [awin(c, x, -7, 6, 10) for x in (-20, 15)]; sdoor(c, 0, R=AZURE, torches=False); urn(c, -12, 8); urn(c, 12, 8)
@art('sirius_bIglooSmall', 'sirius', depth=14)
def little(c): drum(c, -18, -10, 37, 18); band(c, -20, -13, 41, AZURE); sdome(c, .5, -13, 19, 18); finial(c, 0, -31); sdoor(c, -4, w=11, h=16, torches=False); awin(c, 8, -5, 6, 8); urn(c, -16, 8)
@art('sirius_bHut', 'sirius', depth=16)
def hut(c): drum(c, -24, -12, 49, 20); band(c, -26, -15, 53, LEAFG); sdome(c, .5, -15, 25, 23, AZURE, (), True); finial(c, 0, -38); sdoor(c, -7, torches=False); awin(c, 8, -7, 7, 10); urn(c, 20, 8)
@art('sirius_bTower', 'sirius', depth=14)
def tower(c):
    drum(c, -16, -46, 33, 54); [band(c, -18, y, 37, R) for y, R in ((-49, LEAFG), (-21, AZURE))]; [awin(c, x, -41, 6, 13) for x in (-10, 5)]; cone(c, 0, -49, 40, 27); finial(c, 0, -76); sdoor(c, 0, h=17)
    c.el(.5, -18.5, 6, 6, LEAFG[1]); c.el(.5, -18.5, 5, 5, AZURE[1]); sun(c, 0, -19, 2.4, LEAFG, 8)
@art('sirius_bTeahouse', 'sirius', depth=18)
def teahouse(c):
    """The Hall of Small Flames: three domes and a wide porch."""
    for x, w in ((-34, 22), (13, 22)): drum(c, x, -9, w, 17); band(c, x - 1, -12, w + 2, AZURE); sdome(c, x + w / 2, -12, w / 2 + 1, 13, AZURE, (), True); finial(c, x + w // 2, -25)
    drum(c, -17, -20, 35, 28); band(c, -19, -23, 39); sdome(c, .5, -23, 19, 19); finial(c, 0, -42, 1); [awin(c, x, -4, 5, 7) for x in (-29, 24)]; [awin(c, x, -14, 4, 8) for x in (-14, 11)]; sdoor(c, 0, h=22, w=13)
@art('sirius_bTemple', 'sirius', depth=26)
def temple(c):
    """The Temple of the First Light, built upwards in three steps to a sun of beaten gold."""
    for j in range(3): x = 46 - j * 3; y = 7 - j * 3; c.r(-x, y, x * 2 + 1, 3, PEARL[4]); c.r(-x, y, x * 2 + 1, 1, PEARL[5]); c.r(-x, y + 2, x * 2 + 1, 1, PEARL[1]); c.r(x - 12, y + 1, 13, 1, PEARL[3])
    for x in (-38, 25):                                              # blue turrets at the corners
        drum(c, x, -36, 14, 37); band(c, x - 1, -39, 16); cone(c, x + 7, -39, 18, 24, AZURE, 2); finial(c, x + 7, -63); awin(c, x + 4, -31, 5, 11)
    drum(c, -26, -32, 53, 33); band(c, -28, -36, 57)
    for x in (-25, -16, 12, 21): c.tube(x, -31, 5, 31, PEARL); c.r(x - 1, -32, 7, 2, LEAFG[4]); c.r(x - 1, -30, 7, 1, LEAFG[2]); c.r(x - 1, -2, 7, 3, LEAFG[3]); c.r(x - 1, -2, 7, 1, LEAFG[5])
    drum(c, -20, -58, 41, 22); band(c, -22, -62, 45, AZURE); [awin(c, x, -53, 5, 11) for x in (-16, 12)]; drum(c, -13, -78, 27, 16); band(c, -15, -82, 31); [awin(c, x, -74, 4, 8) for x in (-9, -1, 7)]
    sdome(c, .5, -82, 14, 13, LEAFG); c.r(-1, -98, 3, 4, LEAFG[2]); sun(c, 0, -105, 6, FLAME, 12); c.glow(oval(.5, -104.5, 5, 5), GLOW['fire'])
    c.el(.5, -45, 10, 10, LEAFG[1]); c.el(.5, -45, 9, 9, AZURE[1]); sun(c, 0, -46, 4.6, LEAFG, 12); c.glow(oval(.5, -45.5, 3.4, 3.4), GLOW['lamp'])
    sdoor(c, 0, 1, 17, 27, ORANGE, False); [torch(c, x, -6) for x in (-31, 32)]
@art('fountain_sirius', 'sirius', 6, depth=10)
def fountain(c, f):
    R = PEARL; c.el(0, 7, 24, 10, R[1]); c.el(0, 4, 24, 10, R[3]); c.fill(oval(0, 4, 24, 10) & (XX < -4), R[4]); c.fill(oval(0, 6, 24, 10) & ~oval(0, 4.6, 24, 10) & (YY > 6), LEAFG[3]); c.el(0, 1, 24, 10, R[5]); c.el(0, 1, 21, 8, LEAFG[2]); c.el(0, 1.6, 20, 7.2, AZURE[1]); w = oval(0, 2.4, 20, 6.8); c.fill(w, AZURE[3])
    for i in range(3): r = ((i * 2 + f) % 6 + 2) / 8; e = oval(0, 1.6, 20 * r, 7 * r) & ~oval(0, 1.6, 20 * r - 1.6, 7 * r - .9) & w; c.fill(e & (XX % 7 > 1), AZURE[5 if i == 0 else 4])
    c.tube(-3, -13, 7, 14, R); c.el(.5, -13, 9, 3.6, LEAFG[1]); c.el(.5, -14, 9, 3, LEAFG[4]); c.el(.5, -14, 7, 2, AZURE[4]); flame(c, 0 + (f % 3 == 1), -14 - (f % 2), 1)
    for s in (-1, 1):
        c.curve([(s * 8, -14), (s * 14, -16), (s * 14, 1)], AZURE[4], 1)
        for i in range(3): t = ((i * 2 + f) % 6) / 6; x = (1 - t) ** 2 * s * 8 + 2 * t * (1 - t) * s * 14 + t * t * s * 14; y = (1 - t) ** 2 * -14 - 2 * t * (1 - t) * 16 + t * t; c.r(round(x), round(y), 2, 2, AZURE[5])
        c.r(s * 14 - 2, 1 + f % 2, 4, 1, WHITE[5])
@art('lamp_sirius', 'sirius', depth=4)
def lamp(c): R = LEAFG; c.r(-1, -16, 3, 17, R[3]); c.r(-1, -16, 1, 17, R[5]); c.r(1, -16, 1, 17, R[1]); c.r(-3, 0, 7, 3, R[2]); c.r(-3, 0, 7, 1, R[5]); c.r(-4, -19, 9, 2, R[4]); c.r(-4, -19, 9, 1, R[5]); c.r(-3, -17, 7, 1, R[2]); c.r(-1, -9, 3, 2, AZURE[3]); flame(c, 0, -18, 2)
@art('questEmber', 'sirius', shadow=('oval', 1, 2, 5, 2))
def ember(c): flame(c, 0, 2, 2); c.r(-2, -3, 1, 2, INK); c.r(2, -3, 1, 2, INK); c.r(0, -1, 1, 1, FLAME[1])
@art('spire', 'sirius', depth=6)
def spire(c):
    R = ramp('2a3a7a', '4a68b4', '7ca0e4', 'aecbfa', 'dcecff', 'ffffff')
    def sh(cx, b, w, h, l): tip = (cx + l, b - h); c.poly([(cx - w / 2, b), (cx - w / 2 + l * .7, b - h * .74), tip, (cx + l * .3, b)], R[4]); c.poly([(cx, b), tip, (cx + w / 2 + l * .7, b - h * .78), (cx + w / 2, b)], R[2]); c.line(cx, b - 1, cx + l * .8, b - h * .84, R[5])
    sh(-6, 5, 7, 23, -3); sh(7, 5, 7, 26, 3); sh(0, 7, 10, 40, 1); sh(4, 8, 5, 13, 1); sh(-5, 8, 5, 10, -1); c.glow((c.a[..., 0] > 200) & (c.a[..., 3] > 0), (190, 215, 255))
    [c.ball(x, y, rx, ry, SAND, False) for x, y, rx, ry in ((-9, 7, 4, 3), (9, 7, 4, 3), (0, 9, 4, 2.4))]
@art('tree_sirius', 'sirius', shadow=('oval', 7, 7, 14, 5))
def tree(c):
    W = ramp('6a4428', '9a6a3a', 'c8965a', 'e8c088', 'fae0b4', 'fff4dc'); c.tube(-3, -12, 6, 19, W); c.r(-5, 6, 10, 2, W[2]); c.r(-5, 6, 4, 1, W[4]); [c.curve([(0, -2), (s * 4, -6), (s * 8, -13)], W[2 if s > 0 else 3], 2) for s in (-1, 1)]
    foliage(c, [(-9, -14, 7, 6), (9, -14, 7, 6), (0, -14, 9, 7), (-6, -22, 8, 7), (6, -22, 8, 7), (0, -27, 7, 6)], LEAFG, 7, 1.0)
    for x, y in ((-10, -15), (6, -14), (-3, -21), (9, -21), (1, -28)): c.m(x - 1, y - 2, [' a ', 'aba', ' a '], {'a': FLAME[2], 'b': FLAME[5]}); c.glowr(x, y - 1, 1, 1, GLOW['fire'])
@art('sirius_bBarrels', 'sirius')
def barrels(c):
    for i, x in enumerate((-17, -3, 11)):                            # tall jars rather than barrels: one of oil, one of blue, one of flowers
        R = (LEAFG, AZURE, PEARL)[i]; c.ball(x + .5, -1, 6, 6.6, R, False); c.r(x - 3, -9, 7, 3, R[3]); c.r(x - 3, -9, 7, 1, R[5]); c.r(x + 2, -8, 2, 2, R[1]); c.r(x - 3, 4, 7, 2, R[1]); c.fill(oval(x + .5, -1, 6, 6.6) & ((YY == -2) | (YY == 0)), (AZURE, LEAFG, LEAFG)[i][3])
    c.el(-16.5, -9, 2.4, 1, LEAFG[1]); c.el(-2.5, -9, 2.4, 1, AZURE[0]); c.m(8, -14, [' a  b ', 'acabcb', ' a gb ', ' gg g ', '  gg  '], {'a': ORANGE[4], 'b': PINK[4], 'c': GOLD[5], 'g': GREEN[2]})
@art('sirius_bAwning', 'sirius', depth=12)
def stall(c):
    """The flame seller: every colour of fire, in little gold cups."""
    for x in (-44, 41): c.tube(x, -30, 4, 39, LEAFG)
    c.r(-40, -22, 81, 20, PURPLE[0]); c.r(-40, -9, 81, 7, PURPLE[1]); c.dim(rect(-40, -22, 81, 6), .8)
    cols = [FLAME, ramp('16407a', '2060c0', '3f94f0', '6cbcff', 'a8e0ff', 'f0fcff'), ramp('7a1a5a', 'b83088', 'f05cac', 'ff8cc4', 'ffc0dc', 'fff0f6'), ramp('1a5a2a', '2f9040', '5cc84c', '8ce070', 'c4f49c', 'f6ffe0')]
    for i in range(8): x = -34 + i * 10; c.r(x - 2, -5, 5, 2, LEAFG[4]); c.r(x - 1, -3, 3, 1, LEAFG[2]); flame(c, x, -5, 1, cols[i % 4], cols[i % 4][3])
    c.r(-44, -2, 90, 3, PEARL[5]); c.r(-44, 0, 90, 1, PEARL[1])
    c.r(-43, 1, 87, 8, PEARL[4]); c.r(30, 1, 14, 8, PEARL[3]); c.r(-43, 8, 87, 1, PEARL[1]); [c.m(x - 3, 2, ['  a  ', 'a b a', ' bcb ', 'a b a', '  a  '], {'a': LEAFG[3], 'b': LEAFG[2], 'c': LEAFG[4]}) for x in range(-36, 42, 12)]; [c.r(x, 1, 1, 7, PEARL[2]) for x in range(-30, 40, 12)]
    for x in range(-46, 48):
        s, k = divmod(x + 46, 9); q = LEAFG if s % 2 == 0 else PEARL; hem = [0, 1, 2, 3, 4, 3, 2, 1, 0][k]; t0 = -35 + (1 if x in (-46, 47) else 0)
        for y in range(t0, -21 + hem): t = (y + 35) / 14; c.p(x, y, q[5 if y == t0 else 4 if t < .45 else 3 if k < 7 else 2])
        c.p(x, -21 + hem, LEAFG[2])
    sun(c, 0, -29, 3.6, FLAME, 12, None)
