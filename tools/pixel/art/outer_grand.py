"""The two big moments: the Sol Center, built for thousands and kept by one, and the Core, at the end of its long carpet."""
from px import *
from planets import DEEP
from nature import stone
from seafront import word
from outer_camps import door, port
from outer_habs import airlock

BRZ = ramp('2c1424', '54283a', '8c4a3c', 'c47c44', 'f0b45c', 'ffe8a8'); SUNL = ramp('6a2820', 'b04a24', 'e8802c', 'ffb440', 'ffe07c', 'fffbd4'); PLATE = ramp('2a1c30', '44303f', '66505a', '8c7474', 'b49c90', 'e4d0b8')
VOIDS = ramp('100824', '1e1240', '34225e', '523a84', '7c60b0', 'b49cde'); MAG = ramp('3c1048', '6c1c6c', 'a83090', 'e054b4', 'ff94d4', 'ffd8f0'); FIRE = GLOW['fire']
def cornice(c, x, y, w, R, h=4): c.r(x, y, w, h, R[3]); c.r(x, y, w, 1, R[5]); c.r(x, y + h - 1, w, 1, R[1])
def rays(c, x, y, r0, r1, n, R, a0=0, a1=2 * math.pi, w=.09):
    for i in range(n): a = a0 + (a1 - a0) * (i + .5) / n; r = r1 if i % 2 == 0 else r0 + (r1 - r0) * .6; c.poly([(x + math.cos(a - w) * r0, y + math.sin(a - w) * r0), (x + math.cos(a) * r, y + math.sin(a) * r), (x + math.cos(a + w) * r0, y + math.sin(a + w) * r0)], R[4 if math.cos(a) < .2 else 3])

# ================================================================ the Sol Center
@art('so_mirror', 'sol', depth=12)
def mirror_(c):
    """One petal of the crown: a mirror as tall as a house, folded round the light."""
    m = polygon([(-9, 8), (-21, -26), (-17, -62), (0, -88), (17, -62), (21, -26), (9, 8)]); c.fill(m, SUNL[3]); c.fill(m & (XX < 0) & (XX > -30), SUNL[4]); c.fill(m & polygon([(0, -88), (17, -62), (21, -26), (9, 8), (0, 8)]), SUNL[2]); c.fill(m & polygon([(-9, 8), (-21, -26), (-17, -62), (-11, -50), (-13, -24), (-5, 8)]), SUNL[5])
    c.line(0, -86, 0, 7, BRZ[5], 2); [c.line(0, y, s * w, y - 9, BRZ[3]) for y, w in ((-60, 15), (-40, 19), (-20, 18), (-2, 12)) for s in (-1, 1)]; e = m & ~(np.roll(m, 2, 0) & np.roll(m, -2, 1) & np.roll(m, 2, 1)); c.fill(e, BRZ[4]); c.box(-13, 3, 27, 7, BRZ, 2); c.ball(0, -90, 3, 3, SUNL); c.glow(m, SUNL[4]); c.light(0, -30, 4, 'lamp')
@art('so_pillar', 'sol', depth=8)
def so_pillar(c):
    """A brass sunflower, taller than anybody, with a flame where the seeds would be. They all face the same way. Of course they do."""
    c.el(.5, 7, 10, 4, BRZ[1]); c.el(.5, 5, 10, 4, BRZ[3]); c.el(-.5, 4, 7, 2.4, BRZ[5]); c.curve([(-2, 5), (4, -24), (0, -54)], BRZ[2], 5); c.curve([(-3, 5), (3, -24), (-1, -54)], BRZ[4], 2)
    for s, y in ((-1, -16), (1, -28)): c.poly([(1, y), (s * 11, y - 12), (s * 15, y - 9), (s * 9, y)], BRZ[4 if s < 0 else 2])
    rays(c, 0, -62, 9, 19, 14, SUNL, w=.24); c.ball(0, -62, 11, 11, BRZ); c.el(0, -62, 8, 8, SUNL[2]); c.el(0, -62, 6.4, 6.4, SUNL[4]); c.el(-1, -63, 3, 3, SUNL[5]); c.glow(oval(0, -62, 19, 19), FIRE); c.light(0, -60, 4, 'fire')
@art('so_orrery', 'sol', 8, depth=14)
def so_orrery(c, f):
    """The planets, in brass, still going round. Somebody has oiled it every day for six hundred years."""
    c.box(-20, 2, 41, 8, BRZ, 4); c.r(-4, -16, 9, 18, BRZ[3]); c.r(-4, -16, 2, 18, BRZ[5]); c.r(3, -16, 2, 18, BRZ[1]); B = []
    for k, (rx, ry, r, R, q) in enumerate(((16, 5, 2, STONE, 3), (26, 8, 3, BLUE, 2), (37, 11.5, 4.4, ORANGE, 1))): e = oval(0, -26, rx + .6, ry + .6) & ~oval(0, -26, rx - .6, ry - .4); c.fill(e, BRZ[4]); a = f * math.pi / 4 * q + k * 2; B.append((math.cos(a) * rx, -26 + math.sin(a) * ry, r, R, math.sin(a)))
    for x, y, r, R, s in B:
        if s < 0: c.ball(x, y, r, r, R, False)
    rays(c, 0, -30, 8, 15, 8, SUNL, w=.26); c.ball(0, -30, 9, 9, SUNL); c.glow(oval(0, -30, 15, 15), SUNL[4])
    for x, y, r, R, s in B:
        if s >= 0: c.ball(x, y, r, r, R, False)
    c.light(0, -20, 5, 'lamp')
def hall(c, w, h, R, trim_, top=8):
    """A slab of the old station: ribbed walls and a deep brass cornice."""
    c.box(-w, 10 - h, 2 * w, h, R, 0); [(c.r(x, 14 - h, 3, h - 4, R[4]), c.r(x + 2, 14 - h, 1, h - 4, R[1])) for x in range(-w + 2, w - 3, (2 * w - 6) // 4)]; c.r(-w - 3, 3 - h - top + 6, 2 * w + 6, top, trim_[3]); c.r(-w - 3, 3 - h - top + 6, 2 * w + 6, 2, trim_[5]); c.r(-w - 3, 8 - h, 2 * w + 6, 2, trim_[1]); c.dim(rect(-w, 10 - h, 2 * w, 4), .7); c.r(-w, 7, 2 * w, 3, trim_[2])
@art('so_canteen', 'sol', depth=18)
def so_canteen(c):
    """The Canteen: a half moon of glass, with four hundred chairs in it, tucked in."""
    m = oval(0, 10, 59, 58) & (YY < 10); c.fill(m, BRZ[2]); c.fill(m & ~oval(1.4, 12, 58, 58), BRZ[5]); c.fill(oval(0, 10, 56, 55) & (YY < 10), BRZ[3]); g = oval(0, 10, 51, 49) & (YY < 6); c.fill(g, INDIGO[0]); c.fill(g & (YY > -16), INDIGO[1]); c.glow(g, SUNL[3])
    for y, w in ((-26, 34), (-13, 44), (0, 49)):
        for x in range(-w, w - 3, 7): c.r(x, y, 4, 1, SUNL[3]); c.r(x, y - 5, 1, 5, SUNL[2]); c.r(x + 3, y + 1, 1, 2, SUNL[2]); c.glowr(x, y - 5, 4, 8, SUNL[4])
    for a in (.2, .35, .65, .8): c.line(0, 8, -math.cos(a * math.pi) * 54, 10 - math.sin(a * math.pi) * 53, BRZ[3], 2)
    c.fill(oval(0, 10, 58, 57) & ~oval(0, 10, 52, 50) & (YY < 10) & (np.abs(np.mod(np.degrees(np.arctan2(YY - 10, XX + .5)), 12) - 6) < .7), BRZ[1]); c.r(-57, 6, 114, 4, BRZ[3]); c.r(-57, 6, 114, 1, BRZ[5]); c.r(-31, -47, 62, 11, BRZ[1]); c.r(-30, -46, 60, 9, IRON[0]); word(c, 0, -44, 'CANTEEN', SUNL[4]); c.glowr(-30, -44, 60, 5, SUNL[4]); airlock(c, 0, 9, 11, SUNL, BRZ); c.light(0, 12, 3)
@art('so_lodge', 'sol', depth=16)
def so_lodge(c):
    """The Keeper's Lodge: a big copper kettle of a room, polished daily, and the only door on the station with a mat."""
    c.curve([(24, -12), (40, -20), (38, -38)], RED[2], 7); c.curve([(23, -13), (39, -21), (37, -38)], RED[4], 2); c.el(38, -39, 5, 2.6, RED[4]); c.el(38, -39, 3.4, 1.6, RED[0]); c.smoke(38, -42); c.ball(0, -10, 33, 25, RED); c.a[YY >= 10] = 0; m = oval(0, -10, 33, 25) & (YY < 10); c.fill(m & (np.abs(YY + 21) < 1), RED[1]); [c.p(x, -18, RED[5]) for x in range(-24, 26, 6)]; c.r(-26, 7, 52, 3, BRZ[3]); c.r(-26, 7, 52, 1, BRZ[5])
    c.el(0, -34, 13, 4, BRZ[2]); c.el(0, -36, 12, 4, BRZ[4]); c.ball(0, -41, 4, 4, BRZ); port(c, -20, -9, 5, BRZ); port(c, 20, -9, 5, BRZ); c.r(-10, -28, 21, 7, RED[2]); [c.m(x, -28, ['.a.', 'aaa', '.a.', '.b.'], dict(a=k[4], b=LEAF[3])) for x, k in ((-7, SUNL), (-1, BLOSSOM), (5, SUNL))]
    airlock(c, 0, 8, 10, TEAL, BRZ); c.r(-12, 9, 25, 3, OCHM[3]); c.r(-12, 9, 25, 1, OCHM[5]); c.light(0, 14, 2)
OCHM = ramp('4a2c34', '7c4c38', 'b07c3c', 'dca84c', 'f4d078', 'fff2b8')
@art('so_night', 'sol', depth=16)
def so_night(c):
    """The Night Office: the only blue thing for forty million miles. The blind's down."""
    c.dome(0, 10, 32, 45, NIGHTR); m = oval(0, 10, 32, 45) & (YY < 10); [c.m(x, y, ['.a.', 'aaa', '.a.'], dict(a=NIGHTR[5])) for x, y in ((-20, -10), (-9, -27), (6, -20), (22, -9))]; [c.p(x, y, WHITE[4]) for x, y in ((-14, -18), (14, -26), (-3, -20), (25, 0))]
    c.el(0, -39, 9, 9, SUNL[4]); c.el(4, -41, 8, 8, NIGHTR[2]); c.a[(oval(4, -41, 8, 8)) & ~m] = 0; c.glow(oval(0, -39, 9, 9) & ~oval(4, -41, 8, 8), SUNL[4]); c.el(17, -6, 8.6, 8.6, METAL[1]); c.el(17, -6, 7.4, 7.4, METAL[2]); [c.fill(oval(17, -6, 7.4, 7.4) & (YY == y), METAL[4]) for y in range(-13, 2, 2)]; c.r(17, 1, 1, 5, METAL[5]); c.r(-32, 6, 64, 4, METAL[2]); c.r(-32, 6, 64, 1, METAL[4]); airlock(c, -8, 9, 10, INDIGO, METAL); c.light(-8, 12, 1.6)
NIGHTR = ramp('0c0c24', '16183c', '242a5c', '3a4484', '6272b4', 'a4b4e4')
@art('so_rota', 'sol', depth=4)
def so_rota(c):
    """THE ROTA. Every square says the same thing."""
    [c.r(x, -10, 3, 19, BRZ[2]) for x in (-17, 15)]; c.r(-23, -40, 47, 31, BRZ[3]); c.r(-23, -40, 47, 2, BRZ[5]); c.r(-21, -37, 43, 26, CREAM[5]); c.r(-21, -37, 43, 7, RED[3]); word(c, 0, -36, 'ROTA', CREAM[5])
    for j in range(4):
        for i in range(7): x, y = -20 + i * 6, -28 + j * 4; k = i == 2 and j == 0; c.r(x, y, 5, 3, TEAL[3] if k else SUNL[4]); c.r(x + 1, y + 1, 3, 1, TEAL[1] if k else BRZ[2])
@art('so_lockers', 'sol', depth=5)
def so_lockers(c):
    for i, x in enumerate(range(-34, 34, 17)): R = TEAL if i == 2 else METAL; c.box(x, -30, 16, 40, R, 3); [c.r(x + 4, y, 8, 1, R[1]) for y in (-25, -23, -21)]; c.r(x + 12, -8, 2, 4, GOLD[4])
    c.r(1, -17, 14, 5, WHITE[5]); [c.r(3 + i * 3, -15, 2, 1, INK) for i in range(4)]; c.m(-28, -36, ['.aaa...', 'aaaaa..', 'aaaaabb'], dict(a=ORANGE[3], b=ORANGE[4]))
@art('so_table', 'sol', depth=4)
def so_table(c): [c.r(x, -1, 3, 10, IRON[2]) for x in (-19, 16)]; c.r(-23, -4, 46, 5, PLATE[4]); c.r(-23, -4, 46, 1, PLATE[5]); c.r(-23, 1, 46, 1, PLATE[1]); [(c.r(x, 4, 9, 2, SUNL[3]), c.r(x, 6, 1, 4, SUNL[1]), c.r(x + 8, 6, 1, 4, SUNL[1])) for x in (-14, 5)]
@art('so_planter', 'sol', depth=5)
def so_planter(c):
    """Beans, in half a buoy."""
    c.ball(0, 0, 20, 10, BRZ, False); c.a[YY < 0] = 0; c.el(0, 0, 20, 4, BRZ[4]); c.el(0, 0, 18, 3, STONE[1]); [c.ball(x, y, r, r, R, False) for x, y, r, R in ((-12, -5, 6, LEAF), (0, -9, 7, GREEN), (11, -5, 6, LEAF), (-6, -2, 5, GREEN), (6, -2, 5, LEAF))]; [c.m(x, y, ['.a.', 'aba', '.a.'], dict(a=SUNL[4], b=SUNL[2])) for x, y in ((-13, -9), (-2, -14), (9, -9), (4, -5))]
@art('so_gate', 'sol', depth=8, shadow=('oval', 6, 9, 60, 5))
def so_gate(c):
    """The Hoop, on the way to the Balcony, with a sun on it. You walk through the middle."""
    a = oval(0, -46, 62, 60) & ~oval(0, -46, 50, 49) & ((YY < 1) | ((np.abs(XX) > 36) & (YY < 9))); c.fill(a, BRZ[2]); c.fill(a & oval(-1.4, -47.4, 61, 59), BRZ[3]); c.fill(a & ~oval(1.2, -44.4, 61.4, 59.4), BRZ[5]); c.fill(a & oval(0, -46, 52, 51), BRZ[1]); t = np.degrees(np.arctan2(YY + 46, XX + .5)); c.fill(a & (np.abs(np.mod(t, 15) - 7.5) < .7) & ~oval(0, -46, 53, 52), BRZ[4])
    for x in (-48, 48): c.box(x - 13, 2, 27, 8, BRZ, 4)
    rays(c, 0, -102, 11, 26, 16, SUNL, w=.2); c.ball(0, -102, 13, 13, SUNL); c.glow(oval(0, -102, 26, 26), SUNL[4]); c.light(0, -60, 5, 'lamp')
@art('so_bench', 'sol', depth=4)
def so_bench(c):
    """A brass sling, warm all the time."""
    [c.el(x, 7, 5, 2.6, BRZ[1]) or c.r(x - 1, -1, 3, 8, BRZ[2]) for x in (-13, 13)]; c.curve([(-21, -8), (0, 6), (21, -8)], BRZ[2], 5); c.curve([(-21, -10), (0, 4), (21, -10)], SUNL[3], 4); c.curve([(-21, -11), (0, 3), (21, -11)], SUNL[5], 1); [c.ball(x, -9, 2.6, 2.6, BRZ, False) for x in (-22, 22)]
@art('so_grille', 'sol', outline=False, shadow=None)
def so_grille(c): c.r(-11, -9, 23, 20, PLATE[0]); [c.r(-10, y, 21, 2, BRZ[2]) for y in range(-7, 10, 4)]; c.r(-11, -9, 23, 1, BRZ[4]); c.r(-11, 10, 23, 1, BRZ[4]); c.r(-11, -9, 1, 20, BRZ[4]); c.r(11, -9, 1, 20, BRZ[4])

@art('so_pipes', 'sol', depth=8)
def so_pipes(c):
    """What the station breathes through."""
    for y, R in ((-22, BRZ), (-10, RED), (0, BRZ)): c.pipe(-24, y, 48, 9, R); [c.r(x, y - 1, 3, 11, R[2]) or c.r(x, y - 1, 1, 11, R[5]) for x in (-19, 0, 16)]
    c.el(8, -14, 7, 7, METAL[2]); c.el(8, -14, 5.6, 5.6, CREAM[5]); c.line(8, -14, 11, -17, RED[2])
@art('so_bigsun', 'sol', outline=False, shadow=None)
def bigsun(c):
    """The Sun, from the front row."""
    o = lambda r: oval(0, -45, r, r); n = np.hypot(XX + .5, YY + 45.5); th = np.arctan2(YY + 45.5, XX + .5); flick = 9 * np.sin(th * 9) + 6 * np.sin(th * 23 + 1) + 4 * np.sin(th * 41)
    c.fill(n < 128 + flick, SUNL[1]); c.fill(n < 122 + flick * .7, SUNL[2]); c.fill(n < 115 + flick * .3, SUNL[3]); c.fill(o(112), SUNL[4]); X, Y = (XX + .5) / 112, (YY + 45.5) / 112; Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1)); w = sum(.6 ** i * np.sin((X * a + Y * b + Z * e) * 3 * 1.8 ** i + g) for i, (a, b, e, g) in enumerate(((1.2, -.7, .4, 0), (-.6, 1.1, .8, 2), (.9, .8, -.5, 4), (-1, .5, .9, 1), (.4, -1.2, .7, 3))))
    m = o(112); c.fill(m & (w > .55), SUNL[5]); c.fill(m & (w < -.55), SUNL[3]); c.fill(m & (w < -1.15), SUNL[2]); c.fill(m & (n > 104), SUNL[4]); c.fill(m & (n > 108), SUNL[5]); c.glow(n < 128 + flick, SUNL[4])

# ================================================================ the Core
@art('co_tower', 'core', depth=24)
def co_tower(c):
    """The Tower: the Overlord's front door, and everything it's meant to make you feel."""
    c.poly([(-58, 10), (-50, -30), (-34, -58), (-24, -96), (0, -138), (24, -96), (34, -58), (50, -30), (58, 10)], VOIDS[2]); c.poly([(-58, 10), (-50, -30), (-34, -58), (-24, -96), (0, -138), (-8, -92), (-20, -50), (-32, -20), (-40, 10)], VOIDS[3]); c.poly([(58, 10), (50, -30), (34, -58), (24, -96), (0, -138), (12, -90), (24, -50), (38, -18), (44, 10)], VOIDS[1])
    for s in (-1, 1):
        for x, h, y in ((44, 56, -20), (32, 44, -52)): c.poly([(s * (x - 6), y), (s * (x + 3), y - h), (s * (x + 7), y)], VOIDS[3 if s < 0 else 2]); c.line(s * (x + 3) - (s > 0), y - h, s * (x + (-6 if s < 0 else 1)), y, VOIDS[5 if s < 0 else 3])
    for y, w in ((-28, 47), (-56, 33), (-94, 22)): c.r(-w, y, 2 * w, 3, GOLD[3]); c.r(-w, y, 2 * w, 1, GOLD[5]); c.r(-w, y + 2, 2 * w, 1, GOLD[1])
    for x, y, w, h in ((-30, -20, 5, 17), (26, -20, 5, 17), (-16, -50, 5, 15), (12, -50, 5, 15), (-3, -86, 6, 22)): m = rect(x, y, w, h) & (YY >= y + np.abs(XX - x - (w - 1) / 2)); c.fill(m, MAG[3]); c.fill(m & (YY > y + h * .6), MAG[4]); c.glow(m, MAG[3])
    a = (oval(0, -10, 15, 16) & (YY < -10)) | rect(-15, -10, 30, 20); b = (oval(0, -9, 11, 12) & (YY < -9)) | rect(-11, -9, 22, 19); c.fill(a, GOLD[3]); c.fill(a & (XX < -12), GOLD[5]); c.fill(b, MAG[1]); c.fill(b & (np.abs(XX) < 7) & (YY > -14), MAG[2]); c.fill(b & (np.abs(XX) < 3) & (YY > -10), MAG[4]); c.glow(b, MAG[3]); c.el(0, -39, 9, 7, GOLD[3]); c.el(0, -39, 7.6, 5.6, WHITE[4]); c.el(0, -39, 3.4, 5, MAG[2]); c.r(-1, -42, 2, 6, INK); c.glow(oval(0, -39, 7.6, 5.6), MAG[4]); c.ball(0, -140, 4, 5, MAG); c.glow(oval(0, -140, 4, 5), MAG[4])
    for j in range(3): c.r(-20 - j * 5, 6 + j * 2, 40 + j * 10, 2, VOIDS[4 - j]); 
    c.light(0, 12, 5, '#ff6bd6'); c.light(0, -60, 5, '#ff6bd6')
@art('co_hole', 'core', outline=False, shadow=None)
def co_hole(c):
    """What the Tower was built in front of."""
    k = 1.68; X, Y = (XX + .5) / k, (YY + .5 + 30) / k; a = -.2; u, v = X * math.cos(a) - Y * math.sin(a), X * math.sin(a) + Y * math.cos(a); d = np.sqrt(u ** 2 + (v / .36) ** 2); th = np.arctan2(v / .36, u); w = d + 2.2 * np.sin(th * 5 + d * .16); h = np.sqrt(X ** 2 + Y ** 2)
    def disc(m):
        for lim, q in ((84, PURPLE[1]), (76, PURPLE[2]), (67, PINK[2]), (58, PINK[3]), (50, ORANGE[3]), (43, GOLD[4]), (38, GOLD[5])): c.fill(m & (w < lim) & (d > 32), q)
        c.fill(m & (d > 40) & (d < 80) & (np.sin(th * 3 + d * .5) > .94), PINK[4])
    disc(v <= 0)
    for lim, q in ((43, PURPLE[2]), (41, PINK[2]), (38, ORANGE[3]), (35, GOLD[5])): c.fill((h < lim + .8 * np.sin(np.arctan2(Y, X) * 11)) & (v < 4), q)
    c.fill((h < 31) & (v < 12), (12, 6, 24)); c.fill((h < 31) & (h > 30) & (X + Y < 0), PURPLE[1]); disc(v > 0); c.glow(c.a[..., 0] > 200, PINK[4])
def co_pillar(h):
    def f(c):
        c.tube(-8, 4 - h, 17, h, VOIDS); [c.r(x, 6 - h, 1, h - 4, VOIDS[1]) for x in (-4, 0, 4)]; c.box(-12, 2, 25, 8, VOIDS, 3); c.r(-12, 2, 25, 1, GOLD[4]); cornice(c, -11, -1 - h, 23, GOLD, 5); c.poly([(-6, -1 - h), (0, -17 - h), (7, -1 - h)], MAG[3]); c.poly([(-6, -1 - h), (0, -17 - h), (0, -1 - h)], MAG[4]); c.line(-1, -13 - h, -4, -3 - h, MAG[5]); c.glow(rect(-7, -18 - h, 15, 17), MAG[3]); [c.r(-3, y, 7, 2, MAG[2]) or c.glowr(-3, y, 7, 2, MAG[2]) for y in range(-h + 14, -6, 13)]; c.light(0, -h, 4, '#ff6bd6')
    return f
for i, h in enumerate((38, 52, 68)): art(f'co_pillar{i}', 'core', depth=8)(co_pillar(h))
def arch(R, crest, broken=False):
    """What each people left: the door they came in by."""
    def f(c):
        for x in (-32, 21): c.stones(x, -38, 12, 46, R, 7, 6, x + 40); c.r(x - 2, 6, 16, 4, R[3]); c.r(x - 2, 6, 16, 1, R[5])
        o = oval(0, -37, 33, 25) & ~oval(0, -36, 21, 14) & (YY < -37)
        if broken: o &= (XX < -4) | (XX > 23)
        c.fill(o, R[3]); c.fill(o & ~oval(0, -36, 33, 25), R[5]); c.fill(o & oval(0, -36, 22.6, 15.4), R[1]); [c.line(math.cos(a) * 22, -37 + math.sin(a) * 15, math.cos(a) * 32, -37 + math.sin(a) * 24, R[1]) for a in np.arange(1, 9) * -math.pi / 9 if c.on(round(math.cos(a) * 27), round(-37 + math.sin(a) * 19))]
        crest(c)
    return f
def cr_clock(c): c.el(0, -62, 11, 11, GOLD[2]); c.el(0, -62, 9.6, 9.6, CREAM[5]); c.line(0, -62, 0, -69, INK); c.line(0, -62, 5, -60, INK); [c.p(round(math.cos(a) * 8), round(-62 + math.sin(a) * 8), RED[3]) for a in np.arange(12) * math.pi / 6]
def cr_chair(c): c.r(-8, -80, 3, 20, RED[2]); c.r(6, -80, 3, 20, RED[2]); c.r(-8, -80, 17, 4, RED[4]); c.r(-8, -74, 17, 3, RED[3]); c.r(-10, -68, 21, 4, RED[4]); c.r(-10, -65, 21, 1, RED[1])
def cr_goose(c): c.ball(-1, -64, 9, 5.4, WHITE); c.line(5, -66, 8, -75, WHITE[4], 3); c.ball(8, -77, 3, 3, WHITE, False); c.poly([(10, -78), (16, -76), (10, -75)], ORANGE[3]); c.p(8, -78, INK)
def cr_new(c): c.r(10, -30, 2, 38, WOOD[3]); [c.r(-19, y, 38, 2, WOOD[4]) for y in (-12, -30)]; c.r(-15, -21, 30, 8, CREAM[5]); word(c, 0, -20, 'SPAEC', RED[3]); c.r(4, -36, 7, 5, STONE[4]); c.line(-14, -31, -8, -38, METAL[4], 2)
art('co_archClock', 'core', depth=8, shadow=('oval', 5, 9, 34, 4))(arch(TEAL, cr_clock)); art('co_archChair', 'core', depth=8, shadow=('oval', 5, 9, 34, 4))(arch(SAND, cr_chair)); art('co_archGoose', 'core', depth=8, shadow=('oval', 5, 9, 34, 4))(arch(SLATE, cr_goose)); art('co_archNew', 'core', depth=8)(arch(STONE, cr_new, True))
@art('co_cloak', 'core', depth=16)
def co_cloak(c):
    """The Cloakroom: a striped kiosk, a counter, and nine hundred conquerors' coats."""
    c.box(-32, -26, 64, 36, VOIDS, 0, 3); c.r(-26, -20, 34, 18, VOIDS[0]); [(c.r(x, -18, 6, 14, R[3]), c.r(x, -18, 2, 14, R[4]), c.r(x + 2, -20, 2, 2, GOLD[4])) for x, R in ((-25, RED), (-18, TEAL), (-11, CREAM), (-4, PURPLE), (2, GOLD))]; c.r(-28, -2, 38, 4, GOLD[3]); c.r(-28, -2, 38, 1, GOLD[5]); c.r(-26, 2, 34, 7, VOIDS[2]); door(c, 21, 10, 12, 22, MAG, False)
    for i in range(70): x = -35 + i; k = i // 10; R = MAG if k % 2 else CREAM; h = 11 + (2 if i % 10 in (3, 4, 5, 6) else 0); c.r(x, -37, 1, h, R[3 if R is MAG else 4]); c.p(x, -37, R[5]); c.p(x, -37 + h - 1, R[2])
    c.poly([(-10, -37), (0, -47), (10, -37)], GOLD[3]); c.line(-10, -37, 0, -47, GOLD[5]); c.light(-8, 8, 3)
@art('co_goosehouse', 'core', depth=12)
def co_gh(c):
    """The Goose House. It has the scale of a hen coop and the bearing of a parliament."""
    c.planks(-22, -12, 44, 22, WHITE, 6, 3); m = polygon([(-27, -11), (0, -30), (27, -11)]); c.fill(m, SLATE[3]); c.fill(m & (XX > 0), SLATE[2]); c.line(-27, -11, 0, -30, SLATE[5], 2); [c.r(x, -11, 3, 21, STONE[4]) for x in (-21, -11, 9, 19)]; [c.r(x + 2, -11, 1, 21, STONE[2]) for x in (-21, -11, 9, 19)]; d = oval(0, 1, 7, 8) & (YY < 10) | rect(-7, 1, 14, 9); c.fill(d, INDIGO[0]); c.r(-7, 8, 14, 2, STRAW[4]); c.r(-1, -40, 1, 11, WOOD[4]); c.poly([(0, -40), (12, -37), (0, -33)], ORANGE[3]); c.el(0, -18, 4, 4, GOLD[4]); c.p(0, -18, INK)
@art('co_biscuits', 'core', depth=5)
def co_b(c): c.r(-13, 0, 3, 9, GOLD[2]); c.r(11, 0, 3, 9, GOLD[2]); c.poly([(-19, -5), (19, -5), (21, 3), (-21, 3)], MAG[3]); c.poly([(-19, -5), (0, -5), (0, 3), (-21, 3)], MAG[4]); [c.r(x, 3, 3, 2, GOLD[4]) for x in range(-20, 20, 5)]; c.el(-5, -5, 11, 3.6, WHITE[4]); [c.ball(x, y, 3, 2, OCHM, False) for x, y in ((-10, -6), (-4, -7), (1, -6), (-7, -9), (-1, -10), (-4, -12))]; c.ball(12, -9, 5, 4, TEAL); c.r(17, -10, 3, 2, TEAL[3]); c.r(11, -14, 2, 2, TEAL[4])
@art('co_brazier', 'core', 4, depth=6)
def co_br(c, f): w = [0, 1, 0, -1][f]; c.r(-2, -8, 5, 17, VOIDS[3]); c.r(-6, 7, 13, 3, VOIDS[2]); c.poly([(-11, -17), (12, -17), (6, -8), (-5, -8)], GOLD[3]); c.r(-11, -18, 23, 2, GOLD[5]); c.poly([(-8, -18), (-7, -27), (-3 + w, -23), (w, -38), (4, -25), (7 + w, -30), (9, -18)], MAG[3]); c.poly([(-4, -18), (-3, -24), (w, -30), (4, -22), (5, -18)], MAG[5]); c.glow(rect(-10, -39, 21, 21), MAG[4]); c.light(0, -14, 4, '#ff6bd6')
def relic(i):
    def f(c):
        if i == 0: c.box(-9, -24, 19, 34, WOOD, 3); c.el(0, -15, 7, 7, CREAM[5]); c.line(0, -15, -4, -13, INK); c.line(0, -15, 0, -20, INK); c.r(-4, -5, 9, 11, INDIGO[0]); c.r(0, -5, 1, 8, GOLD[4]); c.el(0, 4, 2.6, 2.6, GOLD[4])
        if i == 1: c.r(-8, -20, 17, 13, WOOD[3]); c.r(-8, -20, 17, 1, WOOD[5]); [c.r(x, -17, 2, 9, WOOD[1]) for x in (-5, 0, 5)]; c.r(-10, -6, 21, 4, RED[3]); c.r(-10, -6, 21, 1, RED[5]); [c.r(x, -2, 3, 11, WOOD[2]) for x in (-9, 7)]
        if i == 2: c.r(-3, -6, 7, 15, STONE[3]); c.r(-10, -8, 21, 3, STONE[4]); c.ball(0, -11, 9, 4, TEAL); c.r(-6, 4, 13, 1, STONE[1])
        if i == 3: c.r(-10, -2, 20, 11, STONE[3]); c.r(-10, -2, 20, 1, STONE[5]); [c.r(x, y, w, 1, STONE[1]) for x, y, w in ((-7, 1, 14), (-7, 3, 11), (-7, 5, 13))]; c.poly([(-10, -2), (-6, -9), (7, -9), (10, -2)], STONE[4])
    return f
for i, n in enumerate(('clock', 'chair', 'basin', 'plaque')): art('co_' + n, 'core', depth=5)(relic(i))
