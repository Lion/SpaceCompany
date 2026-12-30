"""The Asteroid Belt: what people can build out of rocks, planks and bits of old ship."""
from px import *
from inner_people import FOG, MINT, PLUM, LEMON, GREY, COPPER, ASH, MOSS
from inner_moon import hatch, porthole
from nature import stone
B = 10

@art('b_mags', 'belt', depth=16)                            # Mags's place: the back half of a ship she never got round to mending
def mags(c):
    b = polygon([(-34, B), (-34, -14), (-26, -28), (12, -34), (30, -30), (34, -18), (34, B)]); c.fill(b, MOSS[3]); c.fill(b & (YY < -22), MOSS[4]); c.fill(b & (XX > 22), MOSS[2]); [c.fill(b & (np.abs(XX - x) < 1), MOSS[1]) for x in (-20, 4, 22)]; c.fill(b & (YY == -8), MOSS[1]); [c.p(x, y, MOSS[1]) for x in range(-31, 33, 6) for y in (-11, -5) if c.on(x, y)]
    c.r(-32, 0, 9, 7, RED[3]); c.r(-32, 0, 9, 1, RED[4]); c.r(9, -20, 11, 8, COPPER[3]); [c.p(x, y, COPPER[5]) for x in (10, 18) for y in (-19, -14)]
    c.poly([(-34, -14), (-46, -4), (-46, 4), (-34, 0)], MOSS[2]); c.line(-34, -14, -46, -4, MOSS[4]); c.poly([(2, -33), (14, -52), (22, -52), (20, -33)], RED[3]); c.poly([(16, -33), (18, -52), (22, -52), (20, -33)], RED[1]); c.line(2, -33, 14, -52, RED[5])
    porthole(c, -13, -15, 6, COPPER); hatch(c, 0, RED, 13, 21); porthole(c, 28, -12, 4, COPPER); c.r(-24, -40, 5, 14, IRON[2]); c.r(-24, -40, 2, 14, IRON[4]); c.r(-26, -42, 9, 3, IRON[3]); c.smoke(-22, -45); c.line(25, 9, 34, -14, WOOD[4], 2); m = oval(35, -19, 6, 7); c.fill(m & ~oval(35, -19, 5, 6), WOOD[3]); c.fill(oval(35, -19, 5, 6) & ((XX + YY) % 3 == 0), CREAM[4]); c.light(0, 14, 2); c.light(-13, -10, 1.6)
@art('b_registry', 'belt', depth=14)                        # very small, very official
def registry(c):
    c.box(-30, -20, 60, 30, STONE, 0, 4); c.poly([(-35, -20), (0, -39), (35, -20)], STONE[3]); c.poly([(-27, -22), (0, -36), (27, -22)], PURPLE[2]); c.line(-35, -20, 0, -39, STONE[5], 2); c.line(0, -39, 35, -20, STONE[4], 2); c.r(-36, -21, 72, 4, STONE[4]); c.r(-36, -21, 72, 1, STONE[5]); c.r(-36, -18, 72, 1, STONE[1])
    c.m(-5, -32, ['..ggggg..', '.gGGGGGg.', 'gGGsGsGGg', '.gGGGGGg.', '..ggggg..'], dict(g=GOLD[2], G=GOLD[4], s=GOLD[1])); [(c.tube(x, -17, 7, 25, WHITE), c.r(x - 1, -17, 9, 2, STONE[5]), c.r(x - 1, 6, 9, 3, STONE[4])) for x in (-29, -16, 10, 23)]; c.r(-34, 8, 68, 3, STONE[4]); c.r(-34, 8, 68, 1, STONE[5]); c.r(-34, 10, 68, 1, STONE[1])
    hatch(c, 0, PURPLE, 13, 22); c.r(-1, -50, 1, 12, IRON[3]); c.poly([(0, -50), (12, -48), (0, -44)], PURPLE[3]); c.light(0, 14, 2)
@art('b_coop', 'belt', depth=14)                            # the hen house, with a bed for Idris at the back
def coop(c):
    [c.r(x, 2, 3, 9, WOOD[2]) for x in (-27, 24)]; c.box(-30, -18, 60, 22, RED, 0); [c.r(-30, y, 60, 1, RED[2]) for y in range(-14, 4, 4)]; c.poly([(-36, -17), (-24, -38), (24, -38), (36, -17)], STRAW[3]); c.tiles(polygon([(-35, -18), (-24, -37), (24, -37), (35, -18)]), STRAW, 7, 5); c.line(-24, -38, 24, -38, STRAW[5]); c.r(-36, -17, 72, 2, STRAW[1])
    c.r(-25, -11, 12, 14, INK); c.r(-26, -12, 14, 1, WHITE[5]); c.r(-26, -12, 1, 15, WHITE[5]); c.r(-13, -12, 1, 15, WHITE[4]); c.glowr(-25, -11, 12, 14); c.poly([(-24, 3), (-15, 3), (-19, 12), (-30, 12)], WOOD[4]); [c.line(-24 - i * 2, 4 + i * 2, -15 - i, 4 + i * 2, WOOD[2]) for i in range(4)]; hatch(c, 4, WHITE, 12, 20); c.pane(16, -10, 9, 8)
    c.ball(-19, -3, 4, 4, WHITE, False); c.r(-20, -9, 3, 3, WHITE[4]); c.r(-20, -11, 3, 2, RED[3]); c.p(-21, -8, GOLD[3]); c.p(-20, -8, INK); c.r(-1, -47, 2, 10, IRON[2]); c.m(-6, -52, ['....rr.....', 'g..kkk.kk..', '.kkkkkkkk..', '..kkkkkk...', '...kkk.....'], dict(k=IRON[2], r=RED[3], g=GOLD[4])); c.light(4, 14, 1.8)
def hen(R, cr):
    """A hen, in a small glass helmet. She turns her head, and thinks about it."""
    def f(c, f):
        d = [0, 0, 1, 0, 0, 2][f]; [c.r(x, 5, 1, 4, ORANGE[3]) or c.r(x - 1, 8, 3, 1, ORANGE[2]) for x in (-1, 3)]; c.ball(1, 1, 7, 5.4, R); c.poly([(5, 0), (11, -6), (9, 2)], R[2]); c.poly([(-1, 0), (6, 0), (3, 4)], R[2]); y = -8 + (4 if d == 2 else 0); x = -5 - (d == 1)
        c.r(x - 1, y + 2, 5, 7 - (d == 2) * 3, R[4]); c.ball(x + 1, y + 1, 3.4, 3.4, R, False); c.r(x, y - 4, 3, 2, cr[3]); c.r(x - 4, y + 1, 2, 2, GOLD[3]); c.p(x - 1, y, INK); c.r(x - 2, y + 4, 1, 2, cr[3]); m = oval(x + .5, y, 6, 6.4); c.fill(m & ~oval(x + .5, y, 5, 5.4), BLUE[4]); c.p(x - 3, y - 3, WHITE[5]); c.p(x - 2, y - 4, WHITE[5]); c.r(x - 3, y + 6, 8, 1, METAL[3])
    return f
for i, (R, cr) in enumerate(((WHITE, RED), (COPPER, RED), (ASH, PINK))): art(f'b_hen{i}', 'belt', frames=6, depth=3)(hen(R, cr))
@art('b_yard', 'belt', depth=14)                            # Tansy's: half workshop, half pile of planks
def yard(c):
    c.box(-32, -14, 40, 24, WOOD, 0); [c.r(x, -14, 1, 24, WOOD[2]) for x in range(-27, 8, 5)]; c.poly([(-36, -13), (-30, -29), (30, -29), (36, -13)], TEAL[3]); [c.line(x, -29, x * 1.18, -13, TEAL[2]) for x in range(-26, 30, 7)]; c.line(-30, -29, 30, -29, TEAL[5]); c.r(-36, -13, 72, 2, TEAL[1]); [c.r(x, -11, 3, 21, WOOD[4]) for x in (30,)]
    c.r(8, -11, 22, 21, DARKWOOD[1]); [(c.r(9, y, 20, 3, WOOD[4 - (y % 2)]), c.r(9, y, 20, 1, WOOD[5]), c.el(28, y + 1, 1.6, 1.4, WOOD[2])) for y in (6, 3, 0, -3)]; hatch(c, -20, ORANGE, 12, 20); c.pane(-7, -7, 10, 8); c.line(12, -9, 26, -9, METAL[4]); [c.p(x, -8, METAL[4]) for x in range(12, 26, 2)]; c.r(10, -10, 3, 3, RED[3])
    c.line(-12, -29, -4, -42, WOOD[4], 2); c.line(4, -29, -4, -42, WOOD[3], 2); c.line(-9, -34, 1, -34, WOOD[4]); c.light(-20, 14, 1.8)
@art('b_planks', 'belt', depth=5)
def planks(c): [(c.r(-22 + d, y, 42, 4, WOOD[k]), c.r(-22 + d, y, 42, 1, WOOD[5]), c.r(-22 + d, y + 3, 42, 1, WOOD[2]), c.r(18 + d, y, 2, 4, WOOD[4])) for y, d, k in ((5, 0, 3), (1, 2, 4), (-3, -1, 3), (-7, 3, 4))]; c.r(-6, -10, 9, 3, GOLD[3]); c.r(-6, -10, 9, 1, GOLD[5]); [c.p(x, -8, INK) for x in range(-5, 3, 2)]
@art('b_cart', 'belt', depth=6)
def cart(c):
    for x, R in ((-9, GOLD), (-1, METAL), (7, GOLD), (3, GOLD), (-5, METAL)): stone(c, R, x, -3, 5, 8 + x % 3)
    c.poly([(-17, -5), (17, -5), (13, 5), (-13, 5)], IRON[3]); c.poly([(8, -5), (17, -5), (13, 5), (7, 5)], IRON[2]); c.r(-18, -6, 36, 2, IRON[4]); [(c.el(x, 7, 4, 4, IRON[1]), c.el(x, 7, 1.6, 1.6, METAL[4])) for x in (-8, 8)]
@art('b_lamp', 'belt', depth=4)
def lamp(c): c.line(-1, 9, -1, -18, WOOD[3], 3); c.line(-2, 9, -2, -18, WOOD[5]); c.r(-2, -20, 10, 2, WOOD[4]); c.r(4, -18, 5, 7, IRON[2]); c.r(5, -17, 3, 5, GOLD[4]); c.p(5, -17, GOLD[5]); c.glowr(5, -17, 3, 5, GLOW['lamp']); [c.ball(x, 8, w, 2.6, BASE, False) for x, w, BASE in ((-4, 4, ASH), (3, 4, ASH))]; c.light(6, -12, 3, 'lamp')
@art('b_sheila', 'belt', depth=6)                           # a rock with a hat on, and presence
def sheila(c): stone(c, ASH, 0, 9, 14, 25); stone(c, ASH, -10, 10, 6, 7); [c.el(x, -3, 2.4, 2.4, WHITE[5]) or c.r(x - 1, -4, 2, 3, INK) for x in (-5, 4)]; c.curve([(-4, 2), (0, 5), (4, 2)], ASH[0]); c.el(1, -14, 14, 3.4, STRAW[3]); c.el(1, -15, 13, 2.6, STRAW[4]); c.ball(1, -18, 7, 5, STRAW, False); c.r(-6, -17, 14, 2, PINK[3]); [c.m(x, y, [' a ', 'aba', ' a '], dict(a=PINK[4], b=GOLD[4])) for x, y in ((5, -19),)]
@art('b_tins', 'belt', depth=5)                             # the tower of tins, by vintage
def tins(c):
    for j, n in enumerate((5, 4, 3, 2, 1)):
        for i in range(n): x = -n * 4 + i * 8; y = 3 - j * 8; R = (RED, TEAL, GOLD, BLUE, RED)[(i + j) % 5]; c.tube(x, y, 8, 7, METAL); c.r(x, y + 1, 8, 4, R[3]); c.r(x + 1, y + 1, 2, 4, R[5]); c.r(x + 6, y + 1, 2, 4, R[2]); c.el(x + 4, y, 4, 1.2, METAL[4])
def tag(i):
    def f(c):
        stone(c, ASH, 0, 8, (9, 11)[i], (14, 11)[i]); c.line(3, -2, 7, -9, CREAM[4]); c.r(4, -15, 13, 7, CREAM[5]); c.r(4, -9, 13, 1, CREAM[2]); c.r(6, -13, 8, 1, PURPLE[2]); c.r(6, -11, (5, 7)[i], 1, PURPLE[2]); c.p(15, -13, RED[3])
    return f
art('b_tag0', 'belt', depth=5)(tag(0)); art('b_tag1', 'belt', depth=5)(tag(1))
@art('b_desk', 'belt', depth=5)
def desk(c): c.box(-19, -7, 38, 6, WOOD, 4); c.r(-18, -1, 9, 10, WOOD[3]); c.r(9, -1, 9, 10, WOOD[3]); [c.r(x, y, 7, 3, WOOD[4]) or c.p(x + 3, y + 1, GOLD[4]) for x in (-17, 10) for y in (0, 4)]; [c.r(-14 + d, -13 - i * 2, 10, 2, WHITE[5 - i % 2]) for i, d in enumerate((0, 1, 0, -1, 1))]; c.r(3, -12, 7, 2, RED[2]); c.r(5, -17, 3, 5, WOOD[4]); c.ball(6.5, -18, 2, 2, WOOD, False); c.r(12, -13, 4, 4, INDIGO[1]); c.line(14, -13, 17, -20, WHITE[5])
@art('b_trough', 'belt', depth=3)
def trough(c): c.poly([(-15, -2), (15, -2), (12, 7), (-12, 7)], WOOD[3]); c.r(-16, -3, 32, 2, WOOD[5]); c.r(-12, 6, 24, 1, WOOD[1]); c.el(0, -3, 13, 2.6, STRAW[4]); [c.p(x, -4 + x % 2, STRAW[2]) for x in range(-10, 11, 3)]
@art('b_boots', 'belt', depth=2)                            # one boot, on a shelf of rock, with a candle
def boot(c): stone(c, ASH, 0, 10, 13, 8); c.r(-6, -9, 7, 10, WOOD[3]); c.r(-6, -9, 2, 10, WOOD[4]); c.poly([(-6, 0), (1, -3), (8, -1), (9, 3), (-6, 3)], WOOD[3]); c.r(-7, 2, 16, 2, DARKWOOD[1]); c.r(-7, -10, 9, 2, WOOD[5]); [c.r(1, y, 2, 1, CREAM[5]) for y in (-6, -3)]
@art('b_giftbridge', 'belt', depth=2)                       # a notice where Tansy's lost bridge sets off
def notice(c): c.r(-1, -10, 3, 19, WOOD[3]); c.r(-1, -10, 1, 19, WOOD[5]); c.box(-13, -24, 27, 15, CREAM, 0, 4); [c.r(-10, y, w, 1, INDIGO[1]) for y, w in ((-21, 20), (-18, 16))]; c.poly([(-10, -14), (4, -14), (4, -16), (10, -13), (4, -10), (4, -12), (-10, -12)], RED[3]); c.ball(0, 9, 6, 2.6, ASH, False)
from nature import outcrop, dugout, rubble
for n_, V in (('goldrock', GOLD), ('silverrock', WHITE)): R_ = DARKWOOD if n_ == 'goldrock' else SLATE; art(n_ + 'Big', 'belt')(outcrop(R_, V)); art(n_ + 'BigDone', 'belt')(dugout(R_, V))
def adrift(i):                                              # a rock nobody has joined up yet, with nothing under it
    def f(c):
        w, h = ((20, 13), (13, 10), (24, 11))[i]; c.ball(0, -4, w, h, ASH, False); c.fill(oval(-w * .2, -4 - h * .35, w * .6, h * .4), ASH[4]); [(c.el(x, y, r, r * .7, ASH[1]), c.el(x, y + 1, r - .6, r * .6 - .6, ASH[2])) for x, y, r in ((-w * .3, -6, 3.4), (w * .35, -2, 2.6), (w * .05, 2, 2))]; c.r(round(-w * .5), round(-4 - h * .5), 5, 1, ASH[5])
        [c.p(round(x * w), round(-4 + y * h), GOLD[4]) for x, y in ((.2, -.4), (-.6, .1), (.5, .3))]
        for x, y, r in ((-w - 4, 4, 2.6), (w + 3, -h, 2.2)): c.ball(x, y, r, r, ASH, False)
    return f
for i in range(3): art(f'b_float{i}', 'belt', shadow=None)(adrift(i))
