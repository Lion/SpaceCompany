"""
Where people live at Camp Ear (Europa) and Camp Sidestep (Titan). Nobody's built a house: it all came down on a parachute, and they've
bolted it together. Cans, bells, blow-up domes and old rocket, with round hatches, and pipes between them to keep the warm in.
"""
from px import *
from planets import ICE, SULF, DEEP
from nature import stone
from seafront import word
from outer_camps import SNOWP, HULL, OCH, LAKE, WARM, drift, port, AMB
TIN = ramp('3c2c3c', '665058', '94787c', 'c0a49c', 'e4d0c0', 'fff4e4')

def airlock(c, x, base, r=9, R=ORANGE, rim=HULL):
    """The way in: a round hatch, a small window with somebody in, a wheel to turn, and a step."""
    y = base - r - 1; c.el(x, y, r + 3, r + 3, rim[1]); c.el(x - .4, y - .5, r + 2.4, r + 2.4, rim[4]); c.el(x + .3, y + .3, r + .8, r + .8, rim[1]); c.el(x, y, r, r, R[3]); c.fill(oval(x, y, r, r) & (XX + YY > x + y + r * .5), R[2]); c.fill(oval(x, y, r, r) & ~oval(x + 1, y + 1, r, r), R[5])
    c.el(x, y - r * .3, r * .5, r * .42, BLUE[1]); c.el(x, y - r * .3, r * .5 - 1, r * .42 - .8, BLUE[4]); c.glow(oval(x, y - r * .3, r * .5, r * .42), WARM); c.r(round(x - 3), round(y + r * .36), 6, 2, IRON[4]); c.r(round(x) - 1, round(y + r * .36) - 2, 2, 6, IRON[4]); c.r(round(x - r), base, 2 * r, 3, IRON[3]); c.r(round(x - r), base, 2 * r, 1, IRON[5])
def can(c, x, y, w, h, R, bands=(), B=ORANGE, end=9):
    """A pressure can lying down: round at both ends."""
    t = C(); t.pipe(x, y, w, h, R); t.a[~(rect(x + end, y, w - 2 * end, h) | oval(x + end, y + h / 2, end, h / 2) | oval(x + w - end, y + h / 2, end, h / 2))] = 0; c.put(t)
    for q in bands: [c.r(q, y + j, 3, 1, B[5 if j < h * .28 and j > h * .12 else 4 if j < h * .44 else 3 if j < h * .7 else 2]) for j in range(h)]
def feet(c, xs, y, base=10):
    for x in xs: c.r(x - 1, y, 3, base - y, IRON[2]); c.r(x - 1, y, 1, base - y, IRON[4]); c.r(x - 4, base - 1, 9, 2, IRON[3]); c.r(x - 4, base - 1, 9, 1, IRON[5])
def flag(c, x, y, R):
    c.r(x, y, 1, 12, IRON[4]); c.r(x + 1, y, 8, 5, R[3]); c.r(x + 1, y, 8, 1, R[5])

# ================================================================ Europa
@art('eu_lab', 'europa', depth=16)
def eu_lab(c):
    """The Listening Hut: a dome full of dials, with three great ear-trumpets out of the top, all pointing down their own necks."""
    def horn(x, y, dx, h, r, R=GOLD):
        c.curve([(x, y), (x + dx * .3, y - h * .6), (x + dx, y - h)], R[2], 5); c.curve([(x - 1, y), (x - 1 + dx * .3, y - h * .6), (x - 1 + dx, y - h)], R[4], 2)
        a, b = x + dx, y - h; c.el(a, b, r + 1, r * .8 + 1, R[1]); c.el(a - .4, b - .5, r, r * .8, R[4]); c.el(a + .4, b + .6, r * .72, r * .55, R[1]); c.el(a + .8, b + 1.2, r * .5, r * .34, R[0]); c.curve([(a - r * .7, b - r * .4), (a - r * .2, b - r * .75), (a + r * .4, b - r * .7)], R[5])
    horn(-19, -20, -8, 21, 9); horn(19, -20, 9, 18, 8); horn(0, -28, 1, 25, 12); c.tube(-33, -6, 66, 16, HULL); c.r(-33, -7, 66, 3, TEAL[3]); c.r(-33, -7, 66, 1, TEAL[5]); c.dome(0, -7, 32, 26, TEAL); m = oval(0, -7, 32, 26) & (YY < -7); [c.fill(m & oval(0, -7, w, 26) & ~oval(0, -7, w - 1.1, 26), TEAL[2]) for w in (12, 24)]
    c.r(-28, -2, 11, 8, INDIGO[0]); c.m(-27, 0, ['..a......', '.a.a..a..', 'a...aa.aa'], dict(a=TEAL[4])); c.glowr(-27, 0, 9, 3, TEAL[4]); port(c, 22, 1, 4); drift(c, -20, -6, -29, 3, 2); drift(c, 8, 22, -28, 3, 3); airlock(c, 1, 9, 9, ORANGE); drift(c, -36, -14, 11, 4, 4); drift(c, 16, 36, 11, 3, 5); c.light(1, 14, 2)
@art('eu_galley', 'europa', depth=16)
def eu_galley(c):
    """The Galley: a food can the size of a bus, still with its label on, and a hatch cut in the side."""
    feet(c, (-24, 24), 2); can(c, -35, -25, 70, 32, METAL, (), end=10); L = rect(-24, -25, 48, 32)
    for j in range(32): c.r(-24, -25 + j, 48, 1, RED[5 if 4 < j < 9 else 4 if j < 14 else 3 if j < 24 else 2])
    c.r(-24, -25, 1, 32, RED[1]); c.r(23, -25, 1, 32, RED[1]); c.r(-19, -20, 26, 9, CREAM[4]); c.r(-19, -20, 26, 1, CREAM[5]); word(c, -5, -18, 'GALLEY', RED[2]); c.tube(12, -39, 5, 15, IRON); c.r(10, -41, 9, 3, IRON[3]); c.r(10, -41, 9, 1, IRON[5]); c.smoke(14, -43); c.ball(-28, -26, 4, 3, IRON, False)
    c.r(5, -9, 19, 11, HULL[1]); c.r(6, -8, 17, 9, INDIGO[0]); c.glowr(6, -8, 17, 9, WARM); c.ball(11, -2, 3, 2.6, IRON); c.r(16, -4, 5, 5, ORANGE[3]); c.r(16, -4, 5, 1, ORANGE[5]); c.r(3, 1, 23, 3, METAL[4]); c.r(3, 1, 23, 1, METAL[5]); c.r(3, 3, 23, 1, METAL[1]); c.poly([(4, -10), (25, -10), (28, -14), (7, -14)], METAL[4]); c.r(4, -10, 22, 1, METAL[2])
    airlock(c, -11, 9, 8, TEAL); drift(c, -30, -4, -25, 4, 6); drift(c, 20, 32, -23, 3, 7); drift(c, 18, 36, 11, 3, 5); c.light(-6, 14, 2)
@art('eu_bell', 'europa', depth=16)
def eu_bell(c):
    """Juno's Bell: a diving bell, on legs, with a hook on the top in case the sea says yes."""
    feet(c, (-20, 20), 0); c.ball(0, -14, 26, 25, GOLD); m = oval(0, -14, 26, 25); c.fill(m & (np.abs(YY + 14) < 2), GOLD[2]); c.fill(m & (YY == -16), GOLD[5]); [c.p(x, -14, GOLD[5]) for x in range(-22, 23, 5)]; c.fill(m & (np.abs(oval(0, -14, 13, 25).astype(int) - oval(0, -14, 12, 25).astype(int)) > 0), GOLD[2])
    c.r(-8, -43, 17, 6, GOLD[2]); c.r(-8, -43, 17, 2, GOLD[4]); c.el(.5, -48, 5, 5, IRON[3]); c.a[rect(-1, -50, 3, 4)] = 0; port(c, -15, -25, 5, GOLD); port(c, 15, -25, 5, GOLD); c.curve([(20, -34), (34, -30), (30, -2)], RED[2], 3); c.curve([(19, -35), (33, -31), (29, -3)], RED[4], 1); c.ball(29, 5, 5, 4, RED); airlock(c, 0, 10, 10, HULL, GOLD); drift(c, -17, -6, -36, 3, 8); drift(c, -30, -12, 11, 4, 4); c.light(0, 14, 2)
@art('eu_garage', 'europa', depth=18)
def eu_garage(c):
    """The Tractor Shed: a blow-up arch, open at the front, with a turning space on the left only."""
    for k in range(3): r = 37 - k * 2; o = oval(0, 10, r, 47 - k * 2.4) & (YY < 10); R = [ORANGE, CREAM, ORANGE][k]; c.fill(o, R[2]); c.fill(oval(-.8, 9.4, r - .8, 46 - k * 2.4) & (YY < 10), R[4]); c.fill(oval(.8, 11.4, r - 1.4, 45 - k * 2.4) & (YY < 10), R[3])
    for a in np.linspace(.12, .88, 9): x, y = -math.cos(a * math.pi), -math.sin(a * math.pi); c.line(x * 31, 10 + y * 40, x * 37, 10 + y * 47, ORANGE[1])
    b = oval(0, 10, 29, 37) & (YY < 10); c.fill(b, INDIGO[0]); c.fill(b & (YY > 2), INDIGO[1]); [c.r(-20 + i * 9, -14, 2, 9, IRON[3]) for i in range(2)]; c.r(-23, -5, 15, 2, METAL[3]); c.r(12, -8, 10, 6, TEAL[2]); c.r(12, -8, 10, 1, TEAL[4]); c.el(17, 5, 5, 4.6, IRON[1]); c.el(17, 5, 2.4, 2.2, IRON[3]); c.r(-1, -26, 2, 6, IRON[3]); c.el(.5, -18, 5, 2.6, GOLD[4]); c.glow(oval(.5, -18, 5, 2.6), WARM)
    c.box(-10, -46, 21, 10, HULL, 0, 4); c.m(-6, -43, ['..a......', '.aa......', 'aaaaaaaaa', '.aa......', '..a......'], dict(a=ORANGE[3])); drift(c, 12, 26, -33, 3, 3); drift(c, -42, -28, 11, 4, 1); drift(c, 28, 42, 11, 4, 2); c.light(0, 12, 2)
@art('eu_yard', 'europa', depth=16)
def eu_yard(c):
    """The Carving Yard: a silver blow-up dome, and a crane with a block of ice on it, half of which is a person."""
    c.dome(-11, 10, 26, 36, PURPLE); m = oval(-11, 10, 26, 36) & (YY < 10); [c.fill(m & oval(-11, 10, w, 36) & ~oval(-11, 10, w - 1.1, 36), PURPLE[2]) for w in (9, 19)]; [c.fill(m & (YY == y), PURPLE[2]) or c.fill(m & (YY == y + 1), PURPLE[4]) for y in (-14, -1)]; port(c, 1, -7, 3.6); airlock(c, -14, 9, 8, GOLD); c.r(30, -38, 3, 48, IRON[2]); c.r(30, -38, 1, 48, IRON[4]); c.r(12, -39, 22, 3, GOLD[3]); c.r(12, -39, 22, 1, GOLD[5]); c.r(17, -36, 1, 10, IRON[4]); c.r(15, -27, 5, 3, IRON[3]); c.box(10, -8, 17, 17, ICE, 4); c.poly([(12, -8), (12, -15), (16, -17), (21, -17), (25, -14), (25, -8)], ICE[4]); c.ball(18, -20, 5, 5, ICE, False); c.p(16, -20, ICE[1]); c.p(19, -20, ICE[1]); c.line(24, -13, 29, -19, ICE[4], 2); [c.p(x, y, WHITE[5]) for x, y in ((9, 10), (29, 9), (14, 11), (22, 11))]; c.r(28, 7, 7, 3, IRON[3]); drift(c, -20, -4, -24, 3, 8); drift(c, -40, -26, 11, 3, 2); c.light(-10, 14, 2)
@art('eu_stilt', 'europa', depth=14)
def eu_stilt(c):
    """Tam's Hut on Legs: a round pod on the longest legs in the catalogue."""
    for a, b in ((-13, -29), (13, 29), (-6, -12), (6, 13)): c.line(a, -18, b, 8, IRON[2], 3); c.line(a - 1, -18, b - 1, 8, IRON[4]); c.r(b - 5, 8, 11, 3, IRON[3]); c.r(b - 5, 8, 11, 1, IRON[5])
    c.line(-21, -4, 21, -4, IRON[3]); c.ball(0, -33, 27, 20, GREEN); m = oval(0, -33, 27, 20); c.fill(m & (np.abs(YY + 30) < 3), CREAM[3]); c.fill(m & (YY == -33), CREAM[5]); c.fill(m & (YY == -27), GREEN[1]); [c.p(x, -30, IRON[2]) for x in range(-24, 25, 6)]; port(c, 15, -38, 4.6); airlock(c, -6, -18, 9, RED); drift(c, -15, 14, -50, 4, 6); c.r(12, -62, 1, 11, IRON[4]); c.el(12.5, -63, 2.4, 2.4, RED[4]); c.glow(oval(12.5, -63, 2.4, 2.4), GLOW['fire'])
    [c.r(x, -15, 2, 26, METAL[4]) for x in (-12, -2)]; [c.r(-12, y, 12, 2, METAL[5]) for y in range(-12, 10, 5)]; c.el(26, -22, 5, 5, RED[3]); c.el(26, -22, 2, 2, WHITE[4]); [c.r(x, y, 2, 2, WHITE[5]) for x, y in ((25, -27), (25, -19), (21, -23), (29, -23))]; c.light(-4, 12, 1.6); c.light(12, -60, 1.6)

@art('eu_tube', 'europa', shadow=None)
def eu_tube(c):
    """A pipe you can walk through, if you're bent over. It joins one can to the next."""
    c.pipe(-21, -9, 42, 15, HULL); [c.r(x, -10, 3, 17, HULL[2]) or c.r(x, -10, 1, 17, HULL[5]) for x in range(-18, 20, 9)]; c.r(-21, 6, 42, 3, SNOWP[3]); c.r(-21, 6, 42, 1, SNOWP[5])
@art('eu_tanks', 'europa', depth=5)
def eu_tanks(c):
    """Air, in bottles, and one with a hat on."""
    for x, y, R in ((-14, 5, TEAL), (-5, 6, RED), (4, 5, TEAL)): c.tube(x, y - 20, 9, 22, R); c.dome(x + 4.5, y - 20, 4.5, 5, R, False); c.r(x + 3, y - 28, 3, 4, IRON[4]); c.r(x + 1, y - 28, 7, 2, IRON[5]); c.r(x, y - 9, 9, 3, CREAM[4])
    c.r(-16, -8, 31, 2, IRON[3]); c.r(-16, -8, 31, 1, IRON[5]); c.dome(-9.5, -21, 5, 4, ORANGE, False); c.ball(-9.5, -26, 2, 2, CREAM, False)
@art('eu_pots', 'europa', depth=4)
def eu_pots(c):
    """Outside the Galley: pans soaking, frozen into the soaking."""
    c.box(-18, -2, 24, 11, METAL, 5); c.r(-16, -6, 20, 3, ICE[4]); c.r(-16, -6, 20, 1, ICE[5]); c.r(-11, -14, 2, 9, IRON[2]); c.el(-3, -7, 6, 4, IRON[2]); c.el(-3, -8, 4.6, 2.8, IRON[4]); c.line(2, -10, 9, -16, WOOD[3], 2); c.ball(13, 4, 7, 6, IRON); c.r(6, -3, 15, 2, IRON[4]); c.r(12, -5, 3, 2, RED[4])
@art('eu_dive', 'europa', depth=5)
def eu_dive(c):
    """Outside the Bell: a diving suit on a rack, frozen, with its arms out."""
    c.r(-19, 7, 38, 3, IRON[3]); c.r(-19, 7, 38, 1, IRON[5]); [c.r(x, -27, 2, 35, IRON[3]) for x in (-18, 16)]; c.r(-19, -28, 38, 2, IRON[4]); c.poly([(-16, -18), (-8, -20), (8, -20), (16, -18), (15, -14), (8, -14), (8, 5), (2, 5), (0, -2), (-2, 5), (-8, 5), (-8, -14), (-15, -14)], ORANGE[3]); c.poly([(-16, -18), (-8, -20), (-2, -20), (-3, 5), (-8, 5), (-8, -14), (-15, -14)], ORANGE[4]); c.r(-8, -8, 16, 2, IRON[2]); c.ball(0, -23, 7, 6.6, GOLD); c.el(0, -22, 4, 3.6, BLUE[2]); c.el(-1, -23, 1.6, 1.2, BLUE[5]); [c.r(x, y, 1, 4, ICE[5]) for x, y in ((-14, -14), (-11, -14), (12, -14), (14, -14), (-6, 5), (5, 5))]
@art('eu_track', 'europa', depth=4)
def eu_track(c):
    """Outside the Tractor Shed: a spare track, a jerrycan, and a left-hand glove."""
    c.el(-5, 1, 15, 9, IRON[1]); c.el(-5, 0, 14, 8, IRON[3]); c.el(-5, 1, 9, 4.4, SNOWP[2]); [c.r(round(-5 + math.cos(a) * 12) - 1, round(math.sin(a) * 6.4) - 1, 3, 2, IRON[1]) for a in np.arange(12) * math.pi / 6]; c.box(11, -6, 11, 15, RED, 3); c.r(13, -12, 6, 3, RED[4]); c.line(12, -4, 20, 6, RED[2]); c.line(20, -4, 12, 6, RED[2]); c.r(-9, -1, 5, 5, ORANGE[4])
@art('eu_chips', 'europa', depth=4)
def eu_chips(c):
    """Outside the Carving Yard: everything that wasn't it."""
    c.poly([(-18, 9), (-10, -2), (-1, -7), (8, -2), (17, 9)], ICE[4]); c.poly([(-1, -7), (8, -2), (17, 9), (2, 9)], ICE[3]); r = random.Random(4); [c.poly([(x, y), (x + 4, y - 3), (x + 6, y + 1), (x + 2, y + 3)], ICE[r.choice([2, 5, 5])]) for x, y in [(r.randint(-14, 9), r.randint(-1, 6)) for _ in range(11)]]; c.poly([(-2, -6), (2, -14), (7, -13), (6, -5)], ICE[4]); [c.r(2 + i * 2, -18 + (i % 2), 1, 5, ICE[5]) for i in range(3)]; c.line(12, -4, 16, 4, WOOD[3], 2); c.r(9, -8, 6, 4, IRON[4])
@art('eu_sledge', 'europa', depth=5)
def eu_sledge(c):
    """A sledge of blue ice, for the drinks."""
    c.r(-22, 6, 42, 2, WOOD[3]); c.r(-22, 6, 42, 1, WOOD[5]); c.curve([(19, 6), (26, 5), (25, -2)], WOOD[4], 2); [c.r(x, 2, 2, 5, WOOD[2]) for x in (-16, 0, 13)]; c.r(-20, 0, 38, 3, WOOD[4]); c.box(-18, -10, 14, 10, ICE, 4); c.box(-2, -10, 16, 10, ICE, 4); c.box(-10, -20, 14, 9, ICE, 4); c.r(-13, -14, 2, 14, RED[3]); c.r(8, -14, 2, 14, RED[3])
@art('eu_reel', 'europa', depth=5)
def eu_reel(c):
    """Nine miles of cable, for finding out how deep it is. It's ten."""
    c.el(6, -3, 11, 12, WOOD[2]); c.r(-6, -14, 12, 22, TEAL[2]); [c.r(-6, y, 12, 1, TEAL[4]) for y in range(-13, 8, 3)]; c.el(-6, -3, 11, 12, WOOD[2]); c.el(-6.6, -3.4, 10.2, 11.2, WOOD[4]); c.el(-6, -3, 3, 3, IRON[2]); c.line(-6, -13, -6, 7, WOOD[3]); c.line(-15, -3, 4, -3, WOOD[3]); c.curve([(4, 6), (14, 10), (19, 8)], TEAL[3], 2)

# ================================================================ Titan
@art('ti_lab', 'titan', depth=16)
def ti_lab(c):
    """The field lab: a dome with nine dents, nine patches, and shelves of what made them."""
    c.dome(0, 7, 33, 40, HULL); m = oval(0, 7, 33, 40) & (YY < 7); [c.fill(m & oval(0, 7, w, 40) & ~oval(0, 7, w - 1.1, 40), HULL[2]) for w in (12, 25)]
    for x, y, r in ((-14, -20, 5), (8, -26, 6), (20, -8, 5), (-24, -3, 4)): c.el(x, y, r, r * .8, HULL[1]); c.el(x + .8, y + 1, r * .8, r * .6, HULL[2])
    for x, y, a in ((-6, -29, 0), (13, -17, 1)): c.r(x, y, 9, 7, ORANGE[3]); c.r(x, y, 9, 1, ORANGE[5]); [c.p(x + i, y + j, IRON[1]) for i in (1, 7) for j in (1, 5)]
    c.r(-33, 6, 66, 5, TIN[2]); c.r(-33, 6, 66, 1, TIN[4]); port(c, 20, 0, 4.6); airlock(c, 0, 9, 10, TEAL); [c.r(-30, y, 15, 2, METAL[4]) for y in (-9, 3)]; [c.ball(x, y, 2.6, 2.4, R, False) for x, y, R in ((-27, -11, DEEP), (-20, -11, SULF), (-27, 1, PURPLE), (-20, 1, DEEP))]
    stone(c, DEEP, 4, -31, 7, 9); c.r(0, -32, 10, 2, HULL[1]); c.light(0, 14, 2)
@art('ti_foghorn', 'titan', depth=12)
def ti_foghorn(c):
    """The Foghorn: an old booster stood on its tail, painted in rings, with a lamp where the nose was and a brass horn as big as a door."""
    for s in (-1, 1): c.poly([(s * 14, -18), (s * 30, 4), (s * 30, 10), (s * 14, 10)], RED[4 if s < 0 else 2]); c.line(s * 14, -18, s * 30, 4, RED[5 if s < 0 else 3])
    for i in range(5): R = CREAM if i % 2 else RED; c.tube(-17, 9 - (i + 1) * 13, 34, 13, R); c.r(-17, 9 - (i + 1) * 13, 34, 1, R[2]); [c.p(x, 11 - (i + 1) * 13, R[1]) for x in range(-14, 16, 6)]
    c.r(-20, -59, 40, 4, IRON[3]); c.r(-20, -59, 40, 1, IRON[5]); [c.r(x, -66, 1, 7, IRON[4]) for x in range(-19, 21, 6)]; c.r(-19, -67, 38, 1, IRON[4]); c.ball(0, -70, 12, 12, AMB); c.glow(oval(0, -70, 12, 12), GLOW['lamp']); [c.fill(oval(0, -70, w, 12) & ~oval(0, -70, w - 1.2, 12), IRON[2]) for w in (5, 12)]; c.r(-12, -71, 24, 1, IRON[2]); c.r(-13, -60, 26, 2, IRON[2]); c.el(0, -82, 5, 2.6, RED[3]); c.r(-1, -90, 2, 7, GOLD[4])
    c.poly([(-6, -37), (-22, -46), (-22, -22), (-6, -31)], GOLD[3]); c.poly([(-6, -37), (-22, -46), (-22, -40), (-6, -35)], GOLD[5]); c.el(-23, -34, 4.4, 12.4, GOLD[2]); c.el(-24, -34, 3.4, 11, GOLD[4]); c.el(-23.4, -34, 2.4, 9, GOLD[0]); c.r(-7, -39, 6, 10, GOLD[2]); airlock(c, 2, 9, 9, INDIGO, CREAM); port(c, 6, -24, 3.6, CREAM); drift(c, -32, 33, 11, 3, 3, OCH); c.light(0, -62, 6, 'lamp')
@art('ti_boathouse', 'titan', depth=16)
def ti_boat_h(c):
    """The Boathouse: half a fuel tank, end on, with a boat in it. It's the only thing here that's ever been seaworthy."""
    m = oval(0, 0, 34, 36) & (YY < 10); c.ball(0, 0, 34, 36, TEAL); c.a[(YY >= 10)] = 0; c.fill(m & ~oval(1, 1.6, 33, 35), TEAL[5]); c.fill(oval(0, 1, 28, 29) & (YY < 10), CREAM[4]); a = oval(0, 1.6, 25.6, 26.4) & (YY < 10); c.fill(a, INDIGO[0]); c.fill(a & (YY > 5), LAKE[2]); c.fill(a & (YY == 5), LAKE[4]); [c.p(round(math.cos(t) * 26.8), round(1 + math.sin(t) * 27.8), IRON[2]) for t in np.linspace(math.pi, 2 * math.pi, 13)]
    c.poly([(-22, 7), (-19, -2), (5, -2), (8, 7)], RED[3]); c.poly([(-22, 7), (-19, -2), (-8, -2), (-9, 7)], RED[4]); c.r(-20, -3, 26, 2, CREAM[5]); [c.r(x, -22, 1, 20, WOOD[4]) for x in (-14, 0)]; c.r(-17, -23, 20, 2, IRON[4]); c.el(0, -29, 5.6, 5.6, ORANGE[3]); c.el(0, -29, 2.6, 2.6, TEAL[1]); [c.r(x, y, 2, 2, WHITE[5]) for x, y in ((-1, -34), (-1, -26), (-5, -30), (3, -30))]; airlock(c, 17, 9, 7, ORANGE); c.light(-6, 12, 2)
@art('ti_laundry', 'titan', depth=16)
def ti_laundry(c):
    """The Laundry: a can with two round windows in it, and somebody's socks going past."""
    feet(c, (-26, 27), 2); can(c, -35, -23, 70, 31, WHITE, (-22,), ORANGE); c.tube(-31, -36, 5, 14, IRON); c.r(-33, -38, 9, 3, IRON[3]); c.smoke(-29, -40, 1); c.r(-10, -34, 38, 12, ORANGE[2]); c.r(-9, -33, 36, 10, CREAM[4]); c.r(-9, -33, 36, 1, CREAM[5]); word(c, 9, -30, 'WASHING', ORANGE[2])
    for x, k in ((5, 0), (23, 1)): c.el(x, -5, 9.4, 9.4, METAL[1]); c.el(x - .4, -5.4, 8.8, 8.8, METAL[4]); c.el(x, -5, 7, 7, BLUE[1]); c.fill(oval(x, -5, 7, 7) & (YY > -4), BLUE[3]); c.poly([(x - 4, -2), (x - 1, -5), (x + 3, -4), (x + 5, 0), (x, 2)], [ORANGE, SULF][k][4]); c.r(x - 4, -10, 3, 2, BLUE[5]); c.glow(oval(x, -5, 7, 7), (170, 220, 255)); [c.p(x + i, y, WHITE[5]) for i, y in ((-3, -5), (2, -7), (4, -4))]
    airlock(c, -16, 9, 8, BLUE); c.light(-16, 14, 2)
@art('ti_hut', 'titan', depth=14)
def ti_hut(c):
    """The Student Hut: the pod the lab came in, on its side, with its parachute still on."""
    for x, y, rx, ry, k in ((-22, -24, 13, 10, 0), (20, -26, 14, 11, 1), (-4, -31, 17, 12, 0), (8, -34, 13, 9, 1)): c.ball(x, y, rx, ry, [RED, CREAM][k], False)
    [c.line(a, -26, b, -6, CREAM[4]) for a, b in ((-28, -24), (-10, -16), (12, 16), (29, 24))]; c.box(-28, -20, 56, 26, OCH, 5); [c.poly([(x, -25), (x + 5, -25), (x + 5, -20), (x, -20)], IRON[3]) for x in (-28, 23)]; [c.r(x, -20, 5, 26, OCH[2]) or c.r(x, -20, 1, 26, OCH[4]) for x in (-28, 23)]; [c.r(x, y, 7, 5, IRON[3]) or c.r(x, y, 7, 1, IRON[5]) for x in (-29, 22) for y in (-21, 2)]; word(c, 7, -16, 'FRAGILE', OCH[1]); port(c, 13, -3, 5); feet(c, (-24, 24), 6); airlock(c, -9, 9, 9, PURPLE); c.box(17, -31, 11, 6, TEAL, 0); c.r(18, -34, 9, 3, RED[3]); c.light(-8, 14, 2)
@art('ti_perch', 'titan', depth=12)
def ti_perch(c):
    """Wren's Perch: a round pod up a mast, with a ramp that stops in mid air."""
    for s in (-1, 1): c.line(s * 7, -34, s * 21, 9, IRON[2], 3); c.line(s * 7 - 1, -34, s * 21 - 1, 9, IRON[4]); c.r(s * 21 - 5, 8, 11, 3, IRON[3]); c.r(s * 21 - 5, 8, 11, 1, IRON[5])
    for y, w in ((-24, 10), (-10, 15)): c.line(-w, y, w + 4, y + 13, IRON[3]); c.line(w, y, -w - 4, y + 13, IRON[2])
    c.r(-2, -40, 38, 3, METAL[3]); c.r(-2, -40, 38, 1, METAL[5]); c.r(30, -40, 6, 3, RED[4]); c.line(14, -30, 28, -38, IRON[3]); c.ball(-3, -53, 21, 19, SKYB); m = oval(-3, -53, 21, 19); c.fill(m & (np.abs(YY + 49) < 2), CREAM[4]); c.fill(m & (YY == -47), SKYB[1]); port(c, 8, -57, 5, CREAM); airlock(c, -8, -37, 8, GOLD)
    [c.r(x, -34, 2, 44, METAL[4]) for x in (-14, -4)]; [c.r(-14, y, 12, 2, METAL[5]) for y in range(-31, 9, 5)]; c.r(-3, -86, 1, 15, IRON[4]); c.poly([(-2, -86), (14, -83), (14, -79), (-2, -78)], ORANGE[4]); c.r(4, -85, 4, 7, WHITE[5]); c.light(-8, -34, 2)
SKYB = ramp('2a3a78', '4a68ac', '78a0d8', 'a8cdf0', 'd0e8fa', 'f4fcff')

@art('ti_tube', 'titan', shadow=None)
def ti_tube(c):
    c.pipe(-21, -9, 42, 15, TIN); [c.r(x, -10, 3, 17, TIN[2]) or c.r(x, -10, 1, 17, TIN[5]) for x in range(-18, 20, 9)]; c.r(-21, 6, 42, 3, OCH[2]); c.r(-7, -4, 9, 6, ORANGE[3]); c.r(-7, -4, 9, 1, ORANGE[5])
@art('ti_nets', 'titan', depth=4)
def ti_nets(c):
    """Outside the Boathouse: a net, four floats, and one that isn't."""
    m = polygon([(-20, 9), (-14, -3), (-3, -9), (9, -4), (17, 9)]); c.fill(m, TEAL[1]); c.fill(m & ((XX + YY) % 5 == 0), TEAL[4]); c.fill(m & ((XX - YY) % 5 == 0), TEAL[3]); [c.ball(x, y, 4, 4, R) for x, y, R in ((-15, 5, ORANGE), (-6, -7, RED), (6, -3, ORANGE), (13, 6, RED))]; c.ball(20, 6, 4, 3, DEEP, False)
@art('ti_basket', 'titan', depth=4)
def ti_basket(c):
    """Outside the Laundry: Monday's, Tuesday's, and one sock."""
    for x, R, S in ((-10, BLUE, ORANGE), (8, PURPLE, SULF)): c.ball(x - 2, -6, 7, 5, S, False); c.ball(x + 4, -6, 5, 4, CREAM, False); c.box(x - 9, -4, 18, 13, R, 0); [c.r(x - 6 + i * 4, -1, 2, 3, R[1]) for i in range(4)]; [c.r(x - 6 + i * 4, 4, 2, 3, R[1]) for i in range(4)]; c.r(x - 10, -5, 20, 2, R[5])
    c.r(-1, -13, 3, 6, ORANGE[4]); c.r(0, -8, 5, 3, ORANGE[3]); c.r(18, 6, 5, 3, SULF[4])
@art('ti_desk', 'titan', depth=5)
def ti_desk(c):
    """Outside the Student Hut: a desk, a lamp, an exam, and a hard hat for it."""
    c.r(-19, -5, 38, 3, METAL[4]); c.r(-19, -5, 38, 1, METAL[5]); [c.r(x, -2, 3, 12, METAL[2]) for x in (-17, 14)]; c.r(4, -2, 12, 8, METAL[3]); c.r(9, 1, 3, 1, METAL[1]); [c.r(-17 + i % 2, -8 - i * 3, 12, 3, R[3]) or c.r(-17 + i % 2, -8 - i * 3, 12, 1, R[5]) for i, R in enumerate((RED, TEAL, PURPLE))]; c.poly([(-3, -5), (5, -5), (7, -9), (-1, -9)], WHITE[5]); c.r(1, -7, 3, 1, WHITE[2]); c.dome(12, -6, 6, 6, GOLD, False); c.r(5, -6, 14, 1, GOLD[2])
@art('ti_bench', 'titan', depth=5)
def ti_bench(c):
    """Outside the field lab: rocks, in order of how near."""
    c.r(-21, -4, 42, 3, METAL[4]); c.r(-21, -4, 42, 1, METAL[5]); [c.line(x, -1, x + d, 9, METAL[2], 2) for x, d in ((-17, -3), (-17, 3), (16, -3), (16, 3))]; [stone(c, R, x, -4, w, h) for x, w, h, R in ((-15, 5, 7, DEEP), (-4, 6, 10, DEEP), (9, 7, 14, DEEP))]; [c.r(x, -3, 5, 4, CREAM[5]) or c.r(x + 1, -2, 3, 1, IRON[2]) for x in (-17, -6, 7)]
@art('ti_canes', 'titan', depth=4)
def ti_canes(c):
    """Under the Perch: canvas, cane, glue, and a mattress."""
    [c.line(-18 + i * 3, 7, -8 + i * 4, -22 + i * 2, WOOD[3 + i % 3], 2) for i in range(4)]; c.pipe(-2, -4, 22, 8, CREAM); c.el(20, 0, 3, 4, CREAM[3]); c.el(20, 0, 1.4, 2, CREAM[1]); c.pipe(-19, 2, 38, 8, BLUE); [c.r(x, 2, 2, 8, WHITE[4]) for x in range(-15, 18, 6)]; c.box(6, -11, 7, 7, RED, 0)
@art('ti_seats', 'titan', depth=4)
def ti_seats(c):
    """Three upturned drums, and a cushion each, all of them orange now."""
    for x, y, R in ((-16, 6, TEAL), (0, 7, RED), (16, 6, TEAL)): c.tube(x - 6, y - 9, 13, 11, R, 3); c.r(x - 6, y - 4, 13, 1, R[1]); c.el(x + .5, y - 10, 6, 3, ORANGE[3]); c.el(x, y - 11, 5, 2, ORANGE[5])
@art('ti_tanks', 'titan', depth=5)
def ti_tanks(c):
    """Air, in two sizes, and something orange that got in."""
    c.pipe(-20, -5, 28, 13, HULL); c.el(-20, 1.5, 4, 6.5, HULL[4]); c.el(8, 1.5, 4, 6.5, HULL[2]); [c.r(x, -5, 2, 13, ORANGE[3]) for x in (-14, 1)]; c.tube(12, -16, 9, 24, ORANGE); c.dome(16.5, -16, 4.5, 5, ORANGE, False); c.r(15, -24, 3, 4, IRON[4]); c.r(13, -24, 7, 2, IRON[5]); c.pipe(-14, -15, 18, 10, TIN)
@art('ti_scrap', 'titan', depth=5)
def ti_scrap(c):
    """Bits of the last thing that fell on them, and bits of what it fell on."""
    c.poly([(-18, 9), (-14, -8), (-3, -12), (-2, 9)], METAL[3]); c.poly([(-14, -8), (-3, -12), (-4, -6), (-15, -2)], METAL[5]); stone(c, DEEP, 5, 9, 9, 13); c.el(15, 4, 6, 5, IRON[2]); c.el(15, 3.4, 5, 4, IRON[4]); c.el(15, 3.6, 2, 1.6, IRON[1]); c.line(-6, 6, 8, -10, IRON[3], 2); c.r(-12, -1, 6, 4, ORANGE[3])
