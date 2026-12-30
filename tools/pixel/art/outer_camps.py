"""Europa's Camp Ear and Titan's Camp Sidestep: huts, tractors, trumpets, laundry, geysers and one very wide boat."""
from px import *
from planets import ICE, SULF, DEEP, igloo, bit
from nature import cliff
from nature import stone
from seafront import word

SNOWP = ramp('4a5a94', '7c90c4', 'b0c4e6', 'dce8f8', 'f4faff', 'ffffff'); HULL = ramp('2c3058', '4a5684', '7488b0', 'a4b8d4', 'd0e0ee', 'f6fcff'); OCH = ramp('4a2c34', '7c4c38', 'b07c3c', 'dca84c', 'f4d078', 'fff2b8'); LAKE = ramp('4a2030', '7c3a34', 'b4602c', 'e08c34', 'f8bc58', 'ffe8a4'); BLK = ramp('0a1030', '101c4a', '1a3068', '2c5090', '5084bc', '98ccec')
WARM = (255, 200, 110)
def drift(c, x0, x1, y, h=3, seed=1, R=SNOWP):
    """Snow (or sand) banked against the foot of a wall, or lying on a roof."""
    r = random.Random(seed); ph = r.random() * 6
    for x in range(x0, x1): e = min(x - x0, x1 - 1 - x); t = max(1, h + round(math.sin(x * .4 + ph) * 1.2) - max(0, 2 - e)); c.r(x, y - t, 1, t + 1, R[4]); c.p(x, y - t, R[5]); c.p(x, y, R[2])
def door(c, x, base, w, h, R, win=True):
    c.r(x - w // 2 - 2, base - h - 2, w + 4, h + 2, R[1]); c.r(x - w // 2, base - h, w, h, R[3]); c.r(x - w // 2, base - h, 1, h, R[4]); c.r(x + w // 2 - 2, base - h, 2, h, R[2]); c.r(x - w // 2, base - h, w, 1, R[5]); c.r(x + w // 2 - 4, base - h // 2, 2, 2, GOLD[4])
    if win: c.r(x - 3, base - h + 3, 6, 5, BLUE[4]); c.p(x - 3, base - h + 3, BLUE[5]); c.glowr(x - 3, base - h + 3, 6, 5, WARM)
    c.r(x - w // 2 - 3, base, w + 6, 2, R[2])
def port(c, x, y, r=4, R=HULL):
    c.el(x, y, r + 1.6, r + 1.6, R[1]); c.el(x - .3, y - .4, r + 1.1, r + 1.1, R[4]); g = oval(x, y, r - .3, r - .3); c.fill(g, BLUE[2]); c.fill(g & (XX + YY > x + y), BLUE[3]); c.r(round(x) - 2, round(y) - 2, 2, 1, BLUE[5]); c.glow(g, WARM)
def hut(c, x, y, w, h, R, roof, base=10, lip=4, seed=1, ribs=7):
    """A rounded cabin with a barrel roof: x left, y where the wall starts, w across, h of wall."""
    m = (oval(x + w / 2, y, w / 2 + lip, 16) & (YY < y)); c.fill(m, roof[3]); c.fill(m & (XX < x + w * .34) & ~oval(x + w / 2 + 2, y + 3, w / 2 + lip, 16), roof[4]); c.fill(m & (XX > x + w * .66), roof[2]); [c.fill(m & (XX == i), roof[1]) for i in range(int(x) + 2, int(x + w), ribs)]; c.fill(m & ~oval(x + w / 2, y + 1.4, w / 2 + lip, 16), roof[5])
    c.r(x - lip, y - 1, w + 2 * lip, 3, roof[2]); c.r(x - lip, y - 1, w + 2 * lip, 1, roof[4]); c.box(x, y + 2, w, h, R); [c.r(x + 1, q, w - 2, 1, R[2]) for q in range(y + 8, y + h - 2, 6)]; c.dim(rect(x, y + 2, w, 3), .75); return m
def chimney(c, x, y, h=11, smoke=True):
    c.tube(x - 2, y - h, 5, h, IRON); c.r(x - 3, y - h - 2, 7, 3, IRON[3]); c.r(x - 3, y - h - 2, 7, 1, IRON[5]); c.smoke(x, y - h - 4) if smoke else None

# ================================================================ Europa
@art('eu_lab', 'europa', depth=16)
def eu_lab(c):
    """The Listening Hut: three great ear-trumpets on the roof, all pointing down their own necks."""
    m = hut(c, -30, -14, 60, 22, HULL, TEAL)
    def horn(x, y, dx, h, r, R):
        c.curve([(x, y), (x + dx * .3, y - h * .6), (x + dx, y - h)], R[2], 5); c.curve([(x - 1, y), (x - 1 + dx * .3, y - h * .6), (x - 1 + dx, y - h)], R[4], 2)
        a, b = x + dx, y - h; c.el(a, b, r + 1, r * .8 + 1, R[1]); c.el(a - .4, b - .5, r, r * .8, R[4]); c.el(a + .4, b + .6, r * .72, r * .55, R[1]); c.el(a + .8, b + 1.2, r * .5, r * .34, R[0]); c.curve([(a - r * .7, b - r * .4), (a - r * .2, b - r * .75), (a + r * .4, b - r * .7)], R[5])
    horn(-17, -22, -8, 20, 9, GOLD); horn(17, -22, 9, 17, 8, GOLD); horn(0, -26, 1, 26, 12, GOLD)
    drift(c, -34, -14, -14, 3, 2); drift(c, 14, 34, -14, 3, 3); door(c, -8, 10, 12, 18, ORANGE); port(c, 10, -1, 4); port(c, 22, -1, 4); c.r(-26, -4, 8, 9, INDIGO[0]); c.m(-25, 0, ['..a.....', '.a.a..a.', 'a...aa.a'], dict(a=TEAL[4])); c.glowr(-25, 0, 7, 3, TEAL[4]); drift(c, -34, -16, 11, 4, 4); drift(c, 6, 34, 11, 3, 5); c.light(-6, 14, 2)
@art('eu_galley', 'europa', depth=16)
def eu_galley(c):
    """The Galley: an igloo with a stove pipe, a hatch and a painted board."""
    igloo(29, 44, 10)(c); chimney(c, 17, -22, 14); c.r(-30, -24, 26, 11, WOOD[1]); c.r(-29, -23, 24, 9, WOOD[3]); c.r(-29, -23, 24, 1, WOOD[5]); word(c, -17, -21, 'GALLEY', CREAM[5])
    for i in range(18): c.r(9 + i, -13 + (i % 6 in (0, 5)), 1, 5, RED[3] if (i // 3) % 2 else CREAM[4])
    c.r(10, -8, 16, 8, INDIGO[0]); c.glowr(10, -8, 16, 8, WARM); c.ball(14, -3, 3, 2.4, IRON); c.r(19, -5, 5, 4, ORANGE[3]); c.r(19, -5, 5, 1, ORANGE[5]); c.r(9, 0, 18, 2, WOOD[4]); c.r(9, 2, 18, 1, WOOD[1])
@art('eu_garage', 'europa', depth=18)
def eu_garage(c):
    """The Tractor Shed: half a barrel, open at the front, with a turning space on the left only."""
    a = oval(0, 10, 35, 46) & (YY < 10); c.fill(a, RED[3]); c.fill(a & (XX < -12) & ~oval(3, 13, 35, 46), RED[4]); c.fill(a & (XX > 18), RED[2]); [c.fill(a & ~oval(0, 10, 35 - k, 46 - k * 1.2) & oval(0, 10, 36 - k, 47.4 - k * 1.2), RED[2]) for k in (3,)]; c.fill(a & ~oval(0, 11.4, 35, 46), RED[5]); b = oval(0, 10, 27, 33) & (YY < 10); c.fill(oval(0, 10, 29.4, 35.6) & (YY < 10), CREAM[4]); c.fill(b, INDIGO[0]); c.fill(b & (YY > 2), INDIGO[1])
    [c.r(-20 + i * 9, -14, 2, 9, IRON[3]) for i in range(2)]; c.r(-22, -5, 13, 2, WOOD[3]); c.r(12, -8, 8, 6, WOOD[2]); c.r(12, -8, 8, 1, WOOD[4]); c.el(17, 5, 5, 4.6, IRON[1]); c.el(17, 5, 2.4, 2.2, IRON[3]); c.r(-1, -21, 2, 4, IRON[3]); c.el(.5, -15, 5, 2.6, GOLD[4]); c.glow(oval(.5, -15, 5, 2.6), WARM); drift(c, -12, 13, -34, 3, 3); drift(c, -40, -26, 11, 4, 1); drift(c, 27, 40, 11, 4, 2)
    c.m(-6, -31, ['..a......', '.aa......', 'aaaaaaaaa', '.aa......', '..a......'], dict(a=CREAM[5])); c.light(0, 12, 2)
@art('eu_tractor', 'europa', depth=12)
def eu_tractor(c):
    c.pipe(-25, 2, 50, 8, IRON); [c.r(x, 2, 2, 8, IRON[0]) for x in range(-24, 24, 5)]; [c.el(x, 6, 3.4, 3.4, IRON[3]) or c.el(x, 6, 1.6, 1.6, ORANGE[3]) for x in (-19, -9, 1, 11, 20)]
    c.box(-22, -9, 28, 11, ORANGE, 3); c.box(-2, -25, 23, 27, ORANGE, 4); c.r(1, -21, 16, 10, BLUE[3]); c.r(1, -21, 16, 1, BLUE[1]); c.line(3, -13, 9, -20, BLUE[5], 2); c.glowr(1, -21, 16, 10, WARM); c.r(9, -21, 1, 10, ORANGE[2]); [c.r(-18 + i * 4, -6, 2, 5, ORANGE[1]) for i in range(4)]; c.tube(-16, -20, 3, 9, IRON); c.ball(-23, -4, 3, 3, GOLD, False); c.glow(oval(-23, -4, 3, 3), GLOW['lamp'])
    c.r(-3, -30, 25, 2, WHITE[5]); c.r(-3, -28, 25, 1, WHITE[2]); c.poly([(-33, 9), (-29, -6), (-24, -4), (-24, 7)], METAL[3]); c.line(-33, 9, -29, -6, METAL[5]); c.m(4, -9, ['..a....', '.aa....', 'aaaaaa.', '.aa..a.', '..a..a.'], dict(a=CREAM[5]))
@art('eu_yard', 'europa', depth=16)
def eu_yard(c):
    """The Carving Yard: a canvas roof, a block half finished, and a wall made of what was left over."""
    igloo(21, 34, 10)(c); 
    for i in range(34): x = 0 + i; c.r(x, -26 + i // 5, 1, 7 + (i % 8 in (3, 4)), INDIGO[4] if (i // 4) % 2 else CREAM[4])
    c.r(31, -20, 2, 30, WOOD[3]); c.r(31, -20, 1, 30, WOOD[5]); c.box(14, -8, 14, 17, ICE, 4); c.poly([(15, -8), (17, -17), (22, -19), (25, -13), (27, -8)], ICE[4]); c.line(17, -17, 22, -19, ICE[5], 2); c.r(12, 6, 4, 3, ICE[3]); c.line(9, 8, 13, -1, WOOD[3], 2); c.r(11, -4, 5, 3, METAL[4]); [c.p(x, y, WHITE[5]) for x, y in ((12, 10), (29, 9), (18, 10))]
@art('eu_stilt', 'europa', depth=14)
def eu_stilt(c):
    """Tam's Hut on Legs: as far from the ice as the ice would allow."""
    for x in (-19, 15): c.r(x, -8, 4, 18, WOOD[2]); c.r(x, -8, 1, 18, WOOD[4]); c.r(x - 3, 8, 10, 3, IRON[3]); c.r(x - 3, 8, 10, 1, IRON[5])
    c.line(-16, 8, 16, -6, WOOD[2], 2); c.line(16, 8, -16, -6, WOOD[2], 2); c.box(-24, -35, 48, 26, GREEN, 0); [c.r(-23, y, 46, 1, GREEN[2]) for y in range(-31, -10, 5)]
    c.poly([(-29, -34), (-20, -48), (20, -48), (29, -34)], INDIGO[2]); c.poly([(-20, -48), (20, -48), (22, -45), (-22, -45)], INDIGO[4]); drift(c, -24, 24, -46, 4, 6); c.r(-29, -35, 58, 2, INDIGO[1]); door(c, -9, -9, 11, 17, RED); port(c, 11, -22, 5); c.r(-27, -9, 54, 3, WOOD[4]); c.r(-27, -7, 54, 1, WOOD[1])
    [c.r(x, -6, 2, 17, WOOD[4]) for x in (-14, -5)]; [c.r(-14, y, 11, 2, WOOD[3]) for y in (-3, 1, 5, 9)]; c.r(20, -20, 6, 1, IRON[3]); c.r(24, -19, 4, 5, GOLD[4]); c.glowr(24, -19, 4, 5, GLOW['lamp']); c.light(26, -14, 2, 'lamp'); c.light(-4, 12, 1.6)
@art('eu_fire', 'europa', 4, depth=8)
def eu_fire(c, f):
    """A brazier made from a fuel drum, with a kettle over it: where everybody ends up."""
    w = [0, 1, 0, -1][f]; c.poly([(-9, 8), (-10, -5), (11, -5), (10, 8)], IRON[2]); c.r(-10, -6, 21, 3, IRON[4]); c.r(-8, -1, 17, 2, ORANGE[2]); [c.r(x, 1, 3, 5, ORANGE[4]) for x in (-6, 0, 6)]
    c.poly([(-8, -6), (-7, -15), (-3 + w, -11), (w, -23), (4, -12), (7 + w, -17), (9, -6)], ORANGE[3]); c.poly([(-5, -6), (-3, -12), (w, -17), (4, -11), (6, -6)], GOLD[4]); c.r(-1, -10, 3, 4, GOLD[5]); c.glow(rect(-11, -24, 24, 19) | rect(-6, 1, 15, 5), GLOW['fire']); c.light(0, 0, 4, 'fire')
    [c.line(s * 15 + .5, 9, s * 3, -31, WOOD[2 if s > 0 else 3], 2) for s in (-1, 1)]; c.line(0, -30, 0, -26, IRON[2])
@art('eu_log', 'europa', depth=4)
def eu_log(c): c.box(-18, -1, 36, 8, ICE, 4); c.r(-16, -5, 32, 4, RED[3]); c.r(-16, -5, 32, 1, RED[5]); [c.r(x, -5, 2, 4, CREAM[4]) for x in (-9, 0, 9)]
def geyser(c, f):
    """It draws breath, goes off, and falls as snow. (Eight frames.)"""
    c.ball(0, 6, 17, 6, SNOWP, False); c.el(0, 3, 8, 3.4, ICE[1]); c.el(0, 3.6, 6.4, 2.4, BLK[0]); h = [4, 12, 34, 58, 66, 60, 38, 14][f]
    w = lambda t: 2.5 + 5 * t * t
    for y in range(h):
        t = y / 66; q = w(t) + math.sin(y * .5 + f * 2) * .8; c.r(round(-q), 2 - y, round(2 * q), 1, SNOWP[4]); c.r(round(-q * .9), 2 - y, max(1, round(q * .6)), 1, SNOWP[5]); c.r(round(q * .4), 2 - y, max(1, round(q * .6)), 1, ICE[3])
    if 2 < f < 7:
        r = random.Random(f)
        for i in range(7): a = (i - 3) * 4.4; b = 2 - h + abs(i - 3) * 3 + (f - 3) * 3; c.ball(a, b, 4.4 - abs(i - 3) * .4, 4, SNOWP, False)
        for i in range(14): x = r.randint(-22, 22); c.r(x, 4 - r.randint(6, max(8, h - 8)), 2, 2, SNOWP[5 if i % 2 else 3])
art('eu_geyser', 'europa', 8, shadow=None)(geyser)
@art('eu_deep', 'europa', 8, shadow=None, outline=False)
def eu_deep(c, f):
    """Something pale, a long way down, going round. The water above it hardly moves."""
    a = f * math.pi / 4
    for k in range(7, 0, -1): q = a - k * .30; x, y = math.cos(q) * 34, math.sin(q) * 13; r = 9 - k * .9; c.el(x, y, r * 1.5, r * .7, [BLK[2], BLK[2], BLK[2], BLK[2], BLK[3], BLK[3], BLK[3]][7 - k])
    x, y = math.cos(a) * 34, math.sin(a) * 13; c.el(x, y, 13, 6, BLK[3]); c.el(x, y, 8, 3.6, BLK[4]); c.el(x, y, 4, 1.8, BLK[5]); c.glow(oval(x, y, 13, 6), (120, 200, 240))
@art('eu_arch', 'europa', depth=8, shadow=('oval', 6, 10, 44, 6))
def eu_arch(c):
    """A natural arch of ice, big enough to drive under, slowly."""
    o = polygon([(-47, 11), (-45, -20), (-34, -44), (-8, -57), (20, -52), (40, -34), (48, -6), (49, 11)]); h = oval(1, 11, 25, 41) & (YY < 11); m = o & ~h; c.fill(m, ICE[3]); c.fill(m & polygon([(-47, 11), (-45, -20), (-34, -44), (-8, -57), (20, -52), (4, -44), (-22, -30), (-32, -8), (-34, 11)]), ICE[4]); c.fill(m & polygon([(30, 11), (27, -16), (36, -30), (48, -6), (49, 11)]), ICE[1]); c.fill(m & oval(1, 11, 28, 44) & (XX > -4), ICE[2]); c.line(-44, -20, -33, -44, ICE[5], 2); c.line(-33, -44, -8, -56, ICE[5], 2); c.line(-20, -40, -30, -18, ICE[2]); c.line(14, -48, 34, -28, ICE[2])
    for x, n in ((-12, 7), (-7, 11), (-2, 6), (4, 13), (10, 8), (15, 5)): y = round(11 - 41 * math.sqrt(1 - ((x - 1) / 25) ** 2)); c.poly([(x - 1.6, y - 1), (x + 2, y - 1), (x + .4, y + n)], ICE[4]); c.p(x, y, ICE[5])
    drift(c, -50, -28, 12, 5, 3); drift(c, 26, 51, 12, 5, 7); drift(c, -24, 24, -50, 3, 4)
def spire(i):
    def f(c): P = ((-5, 30, 6), (5, 42, 7), (0, 20, 8)) if i == 0 else ((0, 50, 8), (-9, 24, 5), (9, 17, 5)) if i == 1 else ((-8, 19, 6), (2, 26, 7), (10, 14, 5)); [(c.poly([(x - w, 9), (x - w * .5, 9 - h * .6), (x, 9 - h), (x + w * .5, 9 - h * .5), (x + w, 9)], ICE[3]), c.poly([(x - w, 9), (x - w * .5, 9 - h * .6), (x, 9 - h), (x - w * .2, 9)], ICE[4]), c.poly([(x + w * .3, 9), (x, 9 - h), (x + w * .5, 9 - h * .5), (x + w, 9)], ICE[2]), c.line(x - w * .5, 9 - h * .6, x, 9 - h, ICE[5])) for x, h, w in P]; drift(c, -15, 16, 11, 3, i)
    return f
for i in range(3): art(f'eu_spire{i}', 'europa', depth=5)(spire(i))
def plinth(c): c.box(-9, 3, 19, 7, ICE, 3); drift(c, -12, 13, 11, 2, 3)
@art('eu_iceChair', 'europa', depth=4)
def ichair(c): plinth(c); c.r(-6, -14, 13, 11, ICE[4]); c.r(-6, -14, 13, 1, ICE[5]); c.r(5, -14, 2, 11, ICE[2]); [c.r(x, -12, 2, 8, ICE[2]) for x in (-3, 1)]; c.r(-7, -4, 15, 3, ICE[5]); c.r(-7, -1, 2, 4, ICE[4]); c.r(6, -1, 2, 4, ICE[2])
@art('eu_iceHeron', 'europa', depth=4)
def iheron(c): plinth(c); c.r(0, -8, 1, 10, ICE[2]); c.r(3, -8, 1, 10, ICE[1]); c.ball(0, -12, 8, 5, ICE); c.poly([(-7, -12), (-15, -8), (-6, -9)], ICE[3]); c.curve([(6, -14), (11, -20), (5, -26)], ICE[4], 3); c.ball(5, -28, 3.4, 3, ICE, False); c.poly([(7, -30), (18, -27), (7, -26)], ICE[5]); c.line(3, -30, -4, -31, ICE[5]); c.p(6, -29, ICE[0])
@art('eu_iceYusuf', 'europa', depth=5)
def iyusuf(c): c.box(-15, 4, 31, 6, ICE, 3); c.r(-12, -3, 25, 5, ICE[3]); [c.el(x, 1, 3, 3, ICE[2]) for x in (-9, -2, 5, 11)]; c.box(-11, -10, 12, 8, ICE, 2, 4); c.r(0, -8, 11, 6, ICE[4]); c.ball(6, -17, 4.6, 4.4, ICE); c.r(2, -21, 9, 3, ICE[5]); c.ball(6, -22.6, 1.6, 1.6, ICE, False); c.r(3, -13, 7, 6, ICE[4]); c.r(8, -13, 2, 6, ICE[2]); c.line(10, -12, 15, -19, ICE[4], 2); c.r(14, -22, 3, 3, ICE[5]); drift(c, -18, 19, 11, 2, 5)
@art('eu_jettyLamp', 'europa', depth=4)
def jlamp(c): c.r(-1, -22, 3, 30, IRON[2]); c.r(-1, -22, 1, 30, IRON[4]); c.r(-1, -23, 9, 2, IRON[3]); c.r(4, -21, 7, 9, GOLD[3]); c.r(5, -20, 5, 7, GOLD[4]); c.r(5, -20, 2, 3, GOLD[5]); c.glowr(5, -20, 5, 7, GLOW['lamp']); c.r(4, -22, 7, 1, IRON[3]); c.r(4, -12, 7, 1, IRON[2]); c.r(-4, 7, 9, 3, IRON[3]); c.light(7, -12, 3, 'lamp')
@art('eu_mugs', 'europa', depth=2)
def mugs(c): c.box(-8, 0, 17, 7, WOOD, 4); [(c.r(x, -8, 5, 5, R[3]), c.r(x, -8, 5, 1, R[5]), c.r(x + 5, -7, 2, 3, R[2])) for x, R in ((-7, RED), (2, TEAL))]
@art('eu_probe', 'europa', depth=6)
def probe(c):
    """A probe that landed a little hard, with somebody's scarf on it."""
    c.ball(-2, 2, 14, 11, METAL); c.r(-14, 0, 24, 2, METAL[1]); c.r(-15, 1, 25, 5, RED[3]); c.r(-15, 1, 25, 1, RED[5]); c.poly([(4, 5), (10, 5), (12, 12), (6, 12)], RED[3]); [c.r(6 + i * 2, 12, 1, 2, RED[4]) for i in range(3)]; c.box(11, -13, 20, 10, INDIGO, 0, 2); [c.r(x, -13, 1, 10, METAL[4]) for x in (17, 24)]; c.line(9, -3, 14, -6, METAL[2], 2); c.line(-8, -7, -15, -19, METAL[3], 2); c.el(-16, -20, 5, 3.6, METAL[4]); c.el(-15.4, -19.4, 3, 2, METAL[2]); c.el(-4, -4, 3, 3, BLUE[4]); c.p(-5, -5, BLUE[5]); drift(c, -20, 22, 12, 3, 4)
@art('eu_flags', 'europa', shadow=None)
def eflags(c):
    """Little flags on a string, so nobody walks into the Crack."""
    for x in (-34, 33): c.r(x, -13, 2, 22, WOOD[3]); c.r(x, -13, 1, 22, WOOD[5]); c.r(x - 1, 8, 4, 2, SNOWP[4])
    c.curve([(-33, -12), (0, -4), (34, -12)], CREAM[4]); [c.poly([(x, y), (x + 6, y), (x + 3, y + 7)], R[3]) for x, y, R in ((-27, -10, RED), (-16, -8, GOLD), (-5, -7, TEAL), (6, -7, RED), (17, -8, GOLD), (25, -10, TEAL))]
@art('eu_sign', 'europa', depth=4)
def esign(c): c.r(-1, -5, 3, 15, WOOD[2]); c.r(-1, -5, 1, 15, WOOD[4]); c.r(-13, -19, 26, 6, WOOD[3]); c.r(-13, -19, 26, 1, WOOD[5]); c.poly([(13, -20), (17, -16), (13, -12)], WOOD[3]); c.r(-11, -11, 24, 6, WOOD[3]); c.r(-11, -11, 24, 1, WOOD[5]); c.poly([(-11, -12), (-15, -8), (-11, -4)], WOOD[3]); c.r(-10, -17, 18, 2, WOOD[1]); c.r(-8, -9, 17, 2, WOOD[1]); drift(c, -13, 14, -19, 2, 2); drift(c, -7, 8, 11, 3, 3)
@art('eu_float', 'europa', 4, shadow=None)
def floaty(c, f): y = [0, 0, 1, 1][f]; c.el(0, 7, 11, 3, BLK[3]); c.ball(0, 3 + y, 8, 6, RED); c.r(-8, 2 + y, 16, 2, WHITE[5]); c.r(-1, -14 + y, 2, 13, IRON[3]); c.r(-3, -19 + y, 6, 6, GOLD[4]); c.glowr(-3, -19 + y, 6, 6, GLOW['lamp']); c.r(-3, -20 + y, 6, 1, IRON[2])

# ================================================================ Titan
@art('ti_lab', 'titan', depth=16)
def ti_lab(c):
    """The field lab: a dome with nine dents, nine patches, and shelves of what made them."""
    c.dome(0, 7, 33, 40, HULL); m = oval(0, 7, 33, 40) & (YY < 7); [c.fill(m & oval(0, 7, w, 40) & ~oval(0, 7, w - 1.1, 40), HULL[2]) for w in (12, 25)]
    for x, y, r in ((-14, -20, 5), (8, -26, 6), (20, -8, 5), (-24, -3, 4)): c.el(x, y, r, r * .8, HULL[1]); c.el(x + .8, y + 1, r * .8, r * .6, HULL[2])
    for x, y, a in ((-6, -29, 0), (13, -15, 1)): c.r(x, y, 9, 7, ORANGE[3]); c.r(x, y, 9, 1, ORANGE[5]); [c.p(x + i, y + j, IRON[1]) for i in (1, 7) for j in (1, 5)]
    c.r(-33, 6, 66, 5, OCH[2]); c.r(-33, 6, 66, 1, OCH[4]); door(c, -4, 10, 13, 20, TEAL); port(c, 16, -1, 4.6); c.r(-29, -10, 13, 2, WOOD[4]); c.r(-29, 2, 13, 2, WOOD[4]); [c.ball(x, y, 2.4, 2.2, R, False) for x, y, R in ((-26, -12, DEEP), (-20, -12, SULF), (-26, 0, PURPLE), (-20, 0, DEEP))]
    stone(c, DEEP, 4, -31, 7, 9); c.r(0, -32, 10, 2, HULL[1]); c.light(-3, 14, 2)
@art('ti_foghorn', 'titan', depth=12)
def ti_foghorn(c):
    """The Foghorn: a stubby red and cream lighthouse with a brass horn as big as a door."""
    for i in range(5): y = 9 - (i + 1) * 13; w0, w1 = 21 - i * 1.7, 21 - (i + 1) * 1.7; R = CREAM if i % 2 else RED; [c.r(round(-(w0 + (w1 - w0) * (1 - j / 13))), y + j, round(2 * (w0 + (w1 - w0) * (1 - j / 13))), 1, R[4 if R is CREAM else 3]) for j in range(13)]
    m = c.a[..., 3] > 0; c.dim(m & (XX > 8), .84, (90, 30, 60)); c.dim(m & (XX > 13), .84, (90, 30, 60)); c.fill(m & (XX < -9) & (XX > -13) & (YY % 13 > 1), CREAM[5])
    c.r(-18, -59, 37, 4, IRON[3]); c.r(-18, -59, 37, 1, IRON[5]); [c.r(x, -66, 1, 7, IRON[4]) for x in range(-17, 19, 5)]; c.r(-17, -67, 35, 1, IRON[4]); c.r(-9, -73, 19, 14, AMB[3]); c.r(-9, -73, 19, 2, AMB[2]); c.r(-4, -70, 8, 9, AMB[5]); c.glowr(-9, -73, 19, 14, GLOW['lamp']); [c.r(x, -73, 1, 14, IRON[2]) for x in (-9, -3, 4, 9)]; c.dome(0, -73, 13, 11, RED); c.r(-1, -88, 2, 5, GOLD[4])
    c.poly([(-6, -37), (-22, -46), (-22, -22), (-6, -31)], GOLD[3]); c.poly([(-6, -37), (-22, -46), (-22, -40), (-6, -35)], GOLD[5]); c.el(-23, -34, 4.4, 12.4, GOLD[2]); c.el(-24, -34, 3.4, 11, GOLD[4]); c.el(-23.4, -34, 2.4, 9, GOLD[0]); c.r(-7, -39, 6, 10, GOLD[2]); door(c, 4, 9, 12, 18, INDIGO); port(c, 5, -22, 3.6, CREAM); drift(c, -25, 26, 11, 3, 3, OCH); c.light(0, -62, 6, 'lamp')
AMB = ramp('5a2c34', '94502c', 'd08430', 'f8bc4c', 'ffe088', 'fffcd4')
@art('ti_boathouse', 'titan', depth=16)
def ti_boat_h(c):
    c.planks(-31, -17, 62, 27, TEAL, 6, 3); m = polygon([(-37, -16), (0, -44), (37, -16)]); c.fill(m, WOOD[3]); c.tiles(m & (XX < 0), WOOD, 7, 4, 3); c.tiles(m & (XX >= 0), DARKWOOD, 7, 4, 5); c.line(-37, -16, 0, -44, WOOD[5], 2); c.line(0, -44, 37, -16, WOOD[4], 2); a = (oval(-7, -4, 15, 13) | rect(-22, -4, 30, 14)) & (YY < 10); c.fill(oval(-7, -4, 17, 15) & (YY < -3) | rect(-24, -4, 34, 14), CREAM[4]); c.fill(a, INDIGO[0]); c.fill(a & (YY > 6), LAKE[2]); c.poly([(-17, 8), (-14, 1), (2, 1), (5, 8)], RED[3]); c.r(-15, 1, 18, 1, RED[5]); c.r(-7, -14, 1, 15, WOOD[4])
    c.el(0, -27, 6, 6, WHITE[4]); c.el(0, -27, 3.4, 3.4, TEAL[1]); [c.r(x, y, w, h, RED[3]) for x, y, w, h in ((-1, -33, 3, 3), (-1, -24, 3, 3), (-6, -28, 3, 3), (4, -28, 3, 3))]; door(c, 20, 10, 11, 18, ORANGE); c.light(-6, 12, 2)
@art('ti_boat', 'titan', depth=3, shadow=None)
def ti_boat(c):
    """The Probably: more of a rumour of a floor."""
    c.el(0, 7, 45, 10, LAKE[1]); c.poly([(-44, -1), (44, -1), (39, 8), (-39, 8)], CREAM[3]); c.r(-44, -2, 88, 3, CREAM[5]); c.poly([(-41, 5), (41, 5), (39, 9), (-39, 9)], RED[3]); c.poly([(20, -1), (44, -1), (39, 8), (26, 8)], CREAM[2]); c.el(0, -3, 41, 5, WOOD[2]); c.el(0, -3.4, 38, 4, WOOD[4]); [c.r(x, -7, 1, 7, WOOD[2]) for x in range(-30, 32, 9)]
    for s in (-1, 1): c.pipe(s * 31 - 11, 7, 22, 6, IRON)
    c.r(-2, -46, 3, 43, WOOD[3]); c.r(-2, -46, 1, 43, WOOD[5]); c.poly([(2, -44), (26, -12), (2, -9)], CREAM[4]); c.poly([(2, -44), (14, -28), (12, -10), (2, -9)], CREAM[5]); c.poly([(-4, -40), (-20, -12), (-4, -10)], ORANGE[3]); c.poly([(-4, -40), (-11, -28), (-9, -11), (-4, -10)], ORANGE[4]); c.poly([(-1, -50), (8, -48), (-1, -45)], RED[3]); word(c, -14, 1, 'PROBABLY', IRON[1])
@art('ti_laundry', 'titan', depth=16)
def ti_laundry(c):
    hut(c, -31, -13, 62, 21, CREAM, ORANGE); chimney(c, -20, -24, 8); c.r(-6, -26, 34, 10, WHITE[3]); c.r(-6, -26, 34, 1, WHITE[5]); word(c, 11, -23, 'WASHING', ORANGE[2]); door(c, -18, 10, 12, 18, BLUE)
    for x in (1, 19): c.box(x - 8, -7, 16, 16, WHITE, 0, 4); c.el(x, 1, 6, 6, METAL[2]); c.el(x, 1, 4.6, 4.6, BLUE[2]); c.el(x - 1, 2, 3, 2, ORANGE[3]); c.p(x - 2, -1, BLUE[5]); c.r(x - 6, -5, 4, 1, RED[3]); c.glow(oval(x, 1, 4.6, 4.6), (170, 220, 255))
    c.light(-16, 14, 2)
@art('ti_line', 'titan', shadow=('oval', 4, 8, 44, 3))
def ti_line(c):
    """Washing on a line: all of it was white this morning."""
    for x in (-45, 43): c.r(x, -28, 3, 38, WOOD[2]); c.r(x, -28, 1, 38, WOOD[4]); c.r(x - 3, -28, 9, 2, WOOD[3])
    c.curve([(-44, -27), (0, -20), (45, -27)], CREAM[4]); O = OCH
    c.r(-38, -25, 19, 19, O[4]); c.r(-38, -25, 5, 19, O[5]); c.r(-22, -25, 3, 19, O[3]); c.r(-30, -24, 1, 17, O[3])      # a sheet
    c.poly([(-15, -23), (-2, -23), (3, -17), (0, -14), (-3, -17), (-3, -5), (-14, -5), (-14, -17), (-17, -14), (-20, -17)], ORANGE[4]); c.r(-9, -23, 1, 18, ORANGE[2]); c.r(-5, -20, 2, 15, ORANGE[3])      # a shirt
    c.r(6, -23, 11, 7, SULF[4]); c.r(6, -16, 4, 11, SULF[4]); c.r(13, -16, 4, 11, SULF[3]); c.r(6, -23, 11, 1, SULF[5])      # long johns
    [(c.r(x, -24, 4, 7, R[4]), c.r(x + 1, -18, 5, 3, R[3])) for x, R in ((22, ORANGE), (30, SULF))]; c.r(38, -26, 5, 6, O[4]); [c.r(x, -27 + (abs(x) < 20) * 3, 1, 3, WOOD[5]) for x in (-37, -21, -13, -3, 7, 15, 23, 31, 39)]
@art('ti_hut', 'titan', depth=14)
def ti_hut(c):
    """The Student Hut: a packing case with a hatch and ambitions."""
    c.box(-26, -22, 52, 32, OCH, 6); c.planks(-25, -20, 50, 29, OCH, 9, 5, 3, True); c.r(-26, -22, 3, 32, OCH[4]); c.r(23, -22, 3, 32, OCH[1]); word(c, 5, -17, 'FRAGILE', OCH[1]); c.m(18, -9, ['..a..', '.aaa.', 'a.a.a', '..a..', '..a..'], dict(a=OCH[1])); door(c, -12, 10, 12, 19, PURPLE); c.pane(6, -7, 11, 9); c.r(-26, -30, 52, 3, PURPLE[3]); c.r(-26, -30, 52, 1, PURPLE[5]); c.box(6, -37, 13, 7, RED, 0); c.r(8, -40, 11, 3, GREEN[3]); c.r(6, -37, 13, 1, CREAM[5]); c.r(-20, -34, 9, 4, BLUE[3]); c.light(-10, 14, 2)
@art('ti_perch', 'titan', depth=12)
def ti_perch(c):
    """Wren's Perch: a room on a tower, with a ramp that stops in mid air."""
    for x in (-18, 15): c.r(x, -36, 4, 46, WOOD[2]); c.r(x, -36, 1, 46, WOOD[4])
    for y in (-30, -8): c.line(-15, y + 18, 16, y, WOOD[2], 2); c.line(16, y + 18, -15, y, WOOD[1], 2)
    c.box(-23, -62, 40, 25, SKYB, 0); [c.r(-22, y, 38, 1, SKYB[2]) for y in range(-57, -38, 5)]; c.poly([(-28, -61), (-3, -78), (22, -61)], RED[3]); c.poly([(-28, -61), (-3, -78), (-3, -61)], RED[4]); c.line(-28, -61, -3, -78, RED[5], 2); door(c, -11, -37, 11, 17, GOLD); port(c, 7, -50, 5, WHITE); c.r(-26, -38, 62, 3, WOOD[4]); c.r(-26, -36, 62, 1, WOOD[1]); c.r(28, -38, 8, 3, RED[4])
    [c.r(x, -35, 2, 45, WOOD[4]) for x in (-9, 1)]; [c.r(-9, y, 12, 2, WOOD[5]) for y in range(-31, 9, 5)]; c.r(20, -74, 1, 36, IRON[3]); c.poly([(21, -74), (36, -71), (36, -67), (21, -66)], ORANGE[4]); c.r(26, -73, 4, 7, WHITE[5]); c.light(-10, -34, 2)
SKYB = ramp('2a3a78', '4a68ac', '78a0d8', 'a8cdf0', 'd0e8fa', 'f4fcff')
@art('ti_wings', 'titan', depth=5)
def ti_wings(c):
    """The wings, on their stand. They fit anybody who's stopped arguing."""
    c.r(-1, -20, 3, 29, WOOD[2]); c.r(-1, -20, 1, 29, WOOD[4]); c.r(-6, 7, 13, 3, WOOD[3])
    for s in (-1, 1):
        P = [(s * 2, -18), (s * 12, -30), (s * 25, -27), (s * 30, -16), (s * 23, -12), (s * 21, -5), (s * 14, -8), (s * 10, -1), (s * 4, -8)]; c.poly(P, CREAM[4 if s < 0 else 3]); [c.line(s * 3, -17, x * s, y, WOOD[3]) for x, y in ((25, -27), (30, -16), (21, -5), (10, -1))]; c.line(s * 2, -18, s * 12, -30, WOOD[4], 2); c.line(s * 12, -30, s * 25, -27, WOOD[4], 2)
    c.r(-4, -18, 8, 8, RED[3]); c.r(-4, -18, 8, 1, RED[5]); c.r(-4, -14, 8, 2, GOLD[4])
@art('ti_stove', 'titan', 4, depth=12)
def ti_stove(c, f):
    """A stove under a steel umbrella. The umbrella says HARTLEY on the handle."""
    w = [0, 1, 0, -1][f]; c.r(9, -36, 3, 45, METAL[2]); c.r(9, -36, 1, 45, METAL[4]); c.r(6, 8, 9, 2, METAL[1])
    c.box(-13, -9, 18, 18, IRON, 3, 2); c.r(-10, -4, 12, 8, ORANGE[2]); c.poly([(-9, 4), (-8, -1), (-5 + w, -4), (-2, 0), (0 + w, -3), (2, 4)], GOLD[4]); c.glowr(-10, -4, 12, 8, GLOW['fire']); [c.r(x, -4, 1, 8, IRON[1]) for x in (-7, -3, 0)]; c.ball(-8, -15, 5, 4, TEAL); c.r(-10, -20, 4, 2, TEAL[4]); c.r(-3, -16, 4, 2, TEAL[3]); c.r(0, -14, 5, 3, RED[3]); c.light(-4, 6, 4, 'fire')
    d = oval(10, -32, 31, 19) & (YY < -32); c.fill(d, METAL[3]); [c.fill(d & (np.floor((XX - 10) / np.maximum(1, 6 - (-32 - YY) * .12)) % 2 == 0), METAL[2])]; c.fill(d & (XX < 2) & ~oval(12, -29, 31, 19), METAL[5]); [c.el(-16 + i * 10.4, -32, 5.4, 2.6, METAL[1]) for i in range(6)]; c.r(9, -55, 2, 4, METAL[4]); [c.el(x, y, 2.6, 1.8, METAL[1]) for x, y in ((2, -42), (21, -38), (-10, -36))]
@art('ti_lamp', 'titan', depth=4)
def ti_lamp(c): c.r(-1, -30, 3, 38, IRON[2]); c.r(-1, -30, 1, 38, IRON[4]); c.r(-4, 7, 9, 3, IRON[3]); c.ball(.5, -34, 7, 7, AMB); c.fill(oval(.5, -34, 7, 7) & ((XX == 0) | (YY == -34)), IRON[2]); c.glow(oval(.5, -34, 7, 7), GLOW['lamp']); c.r(-3, -43, 7, 2, IRON[3]); c.light(0, -26, 4, 'lamp')
TANG = ramp('5a2c30', '7e4234', 'a86640', 'd29a56', 'efbf7c', 'ffe2a8')
for i in range(3): art(f'dc_orange{i}', 'titan', outline=False, shadow=None)(bit(TANG, i, PURPLE)); art(f'ti_rock{i}', 'titan', outline=False)(cliff(TANG, i, PURPLE))
def dune(i):
    SULF = TANG
    def f(c):
        P, Q, S_ = [([(-37, 9), (-22, -2), (-4, -9), (12, -8), (37, 9)], [(-4, -9), (12, -8), (37, 9), (6, 9), (0, 0)], [(-37, 9), (-22, -2), (-4, -9)]), ([(-37, 9), (-10, -11), (6, -14), (22, -5), (37, 9)], [(6, -14), (22, -5), (37, 9), (14, 9), (9, -2)], [(-37, 9), (-10, -11), (6, -14)]), ([(-37, 9), (-28, 1), (-8, -5), (20, -6), (37, 9)], [(12, -6), (20, -6), (37, 9), (22, 9), (16, 1)], [(-28, 1), (-8, -5), (14, -6)])][i]
        c.poly(P, SULF[4]); c.poly(Q, SULF[2]); [c.line(*S_[k], *S_[k + 1], SULF[5], 1) for k in range(len(S_) - 1)]; [c.curve([(-26 + k * 9, 7), (-18 + k * 8, 5 - k), (-10 + k * 6, 7 - k * 2)], SULF[3]) for k in range(3)]; c.dim(rect(-40, 8, 80, 3), .9, (120, 70, 40))
    return f
for i in range(3): art(f'ti_dune{i}', 'titan', outline=False, shadow=None)(dune(i))
def pebble(i):
    def f(c): c.ball(0, 2, 10 - i, 7, WHITE if i < 2 else CREAM); c.r(-5, 7, 11, 1, SULF[1])
    return f
for i in range(3): art(f'ti_white{i}', 'titan', depth=3)(pebble(i))
@art('ti_impact', 'titan', outline=False, shadow=None)
def impact(c): c.el(0, 1, 13, 10, SULF[5]); c.el(0, 2, 12, 8.6, SULF[2]); c.el(0, 1, 10, 7, SULF[1]); c.el(0, 3, 9.4, 5.6, SULF[0]); c.fill(oval(1, 4, 7, 3.6), DEEP[1]); stone(c, DEEP, 0, 6, 4, 5)
@art('ti_kite', 'titan', depth=3)
def kite(c): c.poly([(-9, -2), (0, -15), (11, -5), (3, 7)], RED[3]); c.poly([(-9, -2), (0, -15), (1, -4)], RED[5]); c.poly([(0, -15), (11, -5), (1, -4)], GOLD[4]); c.poly([(-9, -2), (1, -4), (3, 7)], GOLD[3]); c.curve([(3, 7), (-8, 12), (-16, 5)], CREAM[4]); [c.m(x, y, ['a.a', '.a.', 'a.a'], dict(a=TEAL[4])) for x, y in ((-6, 8), (-14, 6))]
@art('ti_mast', 'titan', depth=3, shadow=None)
def mast(c): c.el(0, 7, 13, 4, LAKE[1]); c.line(-2, 7, 5, -30, WOOD[3], 3); c.line(-3, 7, 4, -30, WOOD[5]); c.line(-4, -14, 13, -11, WOOD[3], 2); c.poly([(4, -29), (16, -25), (13, -16), (3, -19)], CREAM[3]); c.poly([(4, -29), (10, -27), (8, -18), (3, -19)], CREAM[4]); word(c, 9, 1, 'OH', CREAM[4])
@art('ti_geode', 'titan', depth=6)
def geode(c): stone(c, SULF, 0, 9, 16, 24); c.el(-1, -2, 9, 8, DEEP[0]); c.el(-1, -2, 8, 7, PURPLE[1]); [(c.poly([(-1 + math.cos(a) * 8 - math.sin(a) * 2, -2 + math.sin(a) * 7 + math.cos(a) * 2), (-1 + math.cos(a) * 8 + math.sin(a) * 2, -2 + math.sin(a) * 7 - math.cos(a) * 2), (-1 + math.cos(a) * 2.4, -2 + math.sin(a) * 2)], PURPLE[3 + (i % 2)])) for i, a in enumerate(np.arange(9) * .698)]; c.r(-2, -4, 2, 3, PURPLE[5]); c.glow(oval(-1, -2, 8, 7), PURPLE[4]); c.light(0, 0, 2, '#c8a0e6')
@art('ti_clock', 'titan', depth=3)
def tclock(c): c.r(-2, 0, 5, 9, WOOD[2]); c.el(0, -6, 9, 9, GOLD[2]); c.el(-.4, -6.4, 8.4, 8.4, GOLD[4]); c.el(0, -6, 6.6, 6.6, CREAM[5]); c.line(0, -6, 0, -11, INK); c.line(0, -6, 4, -8, INK); [c.p(x, y, IRON[2]) for x, y in ((0, -12), (5, -6), (-6, -6), (0, -1))]; drift(c, -12, 12, 11, 4, 2, SULF)
@art('ti_post', 'titan', depth=3)
def redpost(c): c.r(-2, -16, 5, 25, RED[3]); c.r(-2, -16, 2, 25, RED[5]); c.r(-2, -10, 5, 4, WHITE[4]); c.r(-3, -18, 7, 2, RED[4]); c.r(-8, -30, 17, 11, WHITE[4]); c.r(-8, -30, 17, 1, WHITE[5]); c.m(-5, -28, ['..a.....a..', '..ab...a...', '.aaa..a....', '.aba.a.....', '....a.aaaa.', '...a..aaaa.'], dict(a=RED[3], b=ORANGE[4]))
