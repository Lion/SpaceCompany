"""
Brightspire's houses. White walls, gold and glazed tiles, a flame on every roof, like the older ones in
sirius.py; but these are somebody's, and you can tell whose by the shape. Three tiles wide unless it says.
"""
from px import *
from sirius import PEARL, LEAFG, AZURE, FLAME, flame, torch, finial, sun, arch, grow, awin, sdoor, drum, band, sdome, cone, urn
from seafront import word
from nature import stone

W_ = dict(apricot=ramp('6a4060', 'a86a6c', 'd8a080', 'f4cca0', 'ffe6c4', 'fff8e8'), sky=ramp('4a5488', '7690bc', 'a4c0dc', 'cce2f2', 'e8f6fc', 'ffffff'), rose=ramp('6a4068', 'a86c88', 'd49cac', 'f2c4c8', 'ffe2de', 'fff8f2'), mint=ramp('40607a', '6c9c98', '9cc8b0', 'c8e6c8', 'e6f8e0', 'fbfff4'),
          lemon=ramp('6a4c58', 'a8845c', 'd8b874', 'f4e09c', 'fff2c4', 'fffde8'), lilac=ramp('4c4080', '7c70b0', 'aca0d4', 'd2c8ec', 'ece6fa', 'ffffff'), dark=ramp('140f2c', '221b44', '352c60', '4a407c', '6a60a0', '9c94cc'), grey=ramp('444058', '6e6a82', '9a96a8', 'c2bec8', 'dedae0', 'f6f4f6'), brick=ramp('5a2c48', '8c4450', 'b86450', 'd88860', 'f0b080', 'ffd8b0'), brown=ramp('3c2440', '64404c', '8c6050', 'b08460', 'd0a87c', 'f0d0a4'))
STEEL = METAL
def home(name, depth=16, **k): return art('s_' + name, 'brightspire', depth=depth, **k)
def wall(c, x, y, w, h, R=PEARL):
    """A flat front: lit along the top left, a plinth at the foot."""
    c.r(x, y, w, h, R[4]); c.r(x, y, 2, h, R[5]); c.r(x + w - 5, y, 5, h, R[3]); c.r(x + w - 2, y, 2, h, R[2]); c.dim(rect(x, y, w, 3), .86, (150, 90, 60)); c.r(x - 1, y + h - 4, w + 2, 4, R[3]); c.r(x - 1, y + h - 4, w + 2, 1, R[5]); c.r(x - 1, y + h - 1, w + 2, 1, R[1])
def parapet(c, x, y, w, R=PEARL):
    c.r(x - 1, y, w + 2, 5, R[4]); c.r(x - 1, y, w + 2, 1, R[5]); c.r(x - 1, y + 4, w + 2, 1, R[1])
    for X in range(x, x + w - 3, 8): c.r(X, y - 4, 5, 4, R[4]); c.r(X, y - 4, 5, 1, R[5]); c.r(X + 4, y - 3, 1, 3, R[2])
def round_(c, x, y, r, R=AZURE, lit=True): c.el(x + .5, y + .5, r + 1.4, r + 1.4, LEAFG[3]); m = oval(x + .5, y + .5, r, r); c.fill(m, R[3]); c.fill(m & (XX + YY < x + y), R[4]); c.r(x, y - round(r) + 1, 1, round(2 * r) - 1, LEAFG[4]); c.glow(m) if lit else None
def plate(c, x, y, text, R=AZURE, col=None):
    w = sum(6 if q in 'MW' else 5 if q == 'N' else 2 if q == ' ' else 4 for q in text) + 6; c.r(x - w // 2 - 1, y - 1, w + 2, 11, LEAFG[3]); c.r(x - w // 2 - 1, y - 1, w + 2, 1, LEAFG[5]); c.r(x - w // 2, y, w, 9, R[1]); c.r(x - w // 2, y, w, 1, R[0]); word(c, x, y + 2, text, col or CREAM[5]); c.glow(rect(x - w // 2, y, w, 9) & (c.a[..., 0] > 200), GLOW['lamp'])
def bulb(c, cx, b, w, h, R):
    """An onion dome."""
    m = np.zeros((H, W), bool)
    for j in range(h): t = j / h; q = w * (.5 if t < .02 else .5 + .13 * math.sin(min(1, t / .5) * math.pi) if t < .5 else .5 * math.cos((t - .5) / .5 * math.pi / 2) ** 1.5 + .02); m |= (YY == b - 1 - j) & (np.abs(XX + .5 - cx) <= q)
    c.fill(m, R[3]); u = (XX + .5 - cx) / (w * .6); c.fill(m & (u < -.25) & (u > -.75), R[4]); c.fill(m & (u > .35), R[2]); c.fill(m & (u > .72), R[1]); c.fill(m & (np.abs(u + .5) < .06) & (YY > b - h * .62), R[5]); c.fill(m & (np.abs(u - .1) < .05), R[2])
    c.poly([(cx - 2, b - h + 3), (cx, b - h - 6), (cx + 2, b - h + 3)], LEAFG[4]); flame(c, round(cx - .5), b - h - 4)
def pots(c, *xs): [urn(c, x, 8) for x in xs]

# ---------------------------------------------------------------- Lamp Walk and the Round
@home('glow')
def glow(c):                                       # all windows, and a star on top you could see from the next town
    drum(c, -24, -16, 49, 24, W_['lemon']); band(c, -26, -19, 53); [awin(c, x, -12, 5, 15, False) for x in (-21, -14, 10, 17)]; sdome(c, .5, -19, 25, 20, LEAFG); [round_(c, x, y, 2.6, GOLD) for x, y in ((-13, -26), (0, -30), (13, -26))]; sdoor(c, 0, R=GOLD, torches=False); sun(c, 0, -46, 6, LEAFG, 12); c.glow(oval(.5, -45.5, 9, 9), GLOW['lamp'])
@home('small', depth=12)
def small(c): drum(c, -13, -6, 27, 14, W_['sky']); band(c, -15, -9, 31, AZURE); sdome(c, .5, -9, 14, 13, WHITE, ()); sun(c, 0, -26, 4, [BLUE[1], BLUE[2], BLUE[3], BLUE[4], WHITE[5], WHITE[5]], 8); sdoor(c, 0, w=9, h=12, R=BLUE, torches=False); c.r(18, 0, 2, 9, WOOD[2]); plate(c, 19, -9, 'STAR')
@home('allways')
def allways(c):                                    # four pointing arms on the roof, all pointing somewhere else
    drum(c, -17, -30, 35, 38); band(c, -19, -33, 39, ORANGE); [awin(c, x, -26, 6, 10) for x in (-12, 7)]; sdoor(c, 0, torches=False); [awin(c, x, -7, 4, 8) for x in (-15, 12)]; c.r(-1, -64, 3, 31, WOOD[2]); c.r(-1, -64, 1, 31, WOOD[4]); flame(c, 0, -63)
    for y, s, R in ((-59, 1, RED), (-52, -1, AZURE), (-45, 1, GREEN), (-39, -1, LEAFG)): c.poly([(-s * 4, y), (s * 20, y), (s * 25, y + 3), (s * 20, y + 6), (-s * 4, y + 6)], R[3]); c.r(min(-s * 4, s * 20), y, 24, 1, R[5]); c.r(min(-s * 4, s * 20), y + 5, 24, 1, R[1]); c.r(-6 if s < 0 else 2, y + 2, 12, 1, CREAM[5])
# ---------------------------------------------------------------- Cinder Lane
@home('grate')
def grate(c):                                      # patched, singed, and one corner missing
    drum(c, -26, -14, 53, 22, W_['apricot']); band(c, -28, -17, 57); sdome(c, .5, -17, 27, 23, ORANGE, (), True); finial(c, 0, -40); [awin(c, x, -9, 6, 10) for x in (-21, 15)]; sdoor(c, 0, R=BLUE, torches=False)
    for x, y, rx, ry in ((14, -30, 6, 5), (-18, -11, 7, 4), (22, 2, 4, 5)): c.dim(oval(x, y, rx, ry), .42, (30, 16, 34)); c.dim(oval(x, y, rx * .55, ry * .55), .5, (20, 10, 26))
    c.r(-19, -30, 9, 8, WOOD[3]); c.r(-19, -30, 9, 1, WOOD[5]); c.line(-18, -28, -12, -24, WOOD[1]); flame(c, 24, -13); c.box(-14, 4, 7, 5, METAL, 2); c.box(9, 4, 7, 5, METAL, 2)
@home('chapter')
def chapter(c):                                    # its roof is an open book
    wall(c, -22, -14, 45, 22, W_['mint']); [awin(c, x, -9, 6, 10) for x in (-18, 13)]; sdoor(c, 0, R=GREEN, torches=False)
    for s in (-1, 1):
        for j, col in ((3, RED[2]), (0, WHITE[4])): c.poly([(0, -15 + j), (s * 30, -23 + j), (s * 30, -41 + j), (s * 17, -42 + j), (0, -34 + j)], col)
        for i in range(4): c.line(s * 5, -29 + i * 4, s * 26, -36 + i * 4, WHITE[2] if s < 0 else SLATE[4])
        c.line(s * 30, -41, s * 30, -21, RED[3]); c.line(0, -14, s * 30, -21, RED[3], 2)
    c.fill(polygon([(0, -15), (6, -17), (6, -37), (0, -34)]), WHITE[3]); c.line(0, -34, 0, -14, SLATE[3]); c.r(14, -40, 3, 24, RED[3]); c.poly([(14, -17), (17, -17), (17, -12), (15, -14), (14, -12)], RED[4]); flame(c, 0, -34)
@home('welllit')
def welllit(c):                                    # not a dark corner anywhere
    wall(c, -25, -30, 51, 38, W_['lemon']); parapet(c, -25, -34, 51); [awin(c, x, -26, 5, 11, False) for x in range(-21, 20, 8)]; [awin(c, x, -9, 5, 11, False) for x in (-21, -13, 9, 17)]; sdoor(c, 0, R=GOLD, h=17, torches=False); [flame(c, x, -37) for x in (-21, -5, 11, 23)]
@home('snowman')
def snowman(c):                                    # two white domes, one on the other, and a carrot
    c.ball(0, -6, 26, 19, W_['sky'], False); c.fill(rect(-40, 9, 80, 20), (0, 0, 0)); c.a[OY + 9:] = 0; c.ball(0, -34, 16, 14, W_['sky'], False); c.r(-14, -24, 29, 4, CYANW[3]); c.r(-14, -24, 29, 1, CYANW[5]); c.r(8, -22, 5, 13, CYANW[3]); c.r(12, -22, 1, 13, CYANW[1])
    [round_(c, x, -37, 2.4, AZURE) for x in (-7, 7)]; c.poly([(-1, -34), (13, -31), (-1, -29)], ORANGE[3]); c.line(0, -33, 9, -31, ORANGE[5]); [c.r(x, y, 2, 2, IRON[1]) for x, y in ((-7, -28), (-4, -27), (3, -27), (6, -28))]
    c.r(-14, -48, 29, 3, IRON[1]); c.r(-9, -60, 19, 12, IRON[2]); c.r(-9, -60, 3, 12, IRON[4]); c.r(-9, -51, 19, 3, RED[3]); flame(c, 0, -60); sdoor(c, 0, w=12, h=15, R=AZURE, torches=False); [awin(c, x, -6, 5, 8) for x in (-19, 15)]
CYANW = ramp('14406a', '1f6ea0', '34a0cc', '64ccec', 'a0ecfc', 'ecffff')
@home('ycottage')
def ycottage(c):                                   # a heart-shaped window, and a Y where a number would be
    drum(c, -25, -14, 51, 22, W_['rose']); band(c, -27, -17, 55, PINK); cone(c, 0, -17, 58, 27, RED, 3); finial(c, 0, -44); sdoor(c, 0, R=PURPLE, torches=False); [awin(c, x, -8, 6, 9) for x in (-20, 14)]
    h = ['.gg.gg.', 'gabgabg', 'gbbbbbg', 'gbbbbbg', '.gbbbg.', '..gbg..', '...g...']; c.m(-3, -31, h, dict(g=LEAFG[4], a=PINK[5], b=PINK[4])); c.glowr(-3, -31, 7, 7, (255, 170, 180)); plate(c, 12, -20, 'Y', PURPLE); pots(c, -12)
@home('halo')
def halo(c):                                       # as white as a sheet, with a gold ring over it
    drum(c, -23, -14, 47, 22, WHITE[:2] + PEARL[2:]); band(c, -25, -17, 51, LEAFG); sdome(c, .5, -17, 23, 21, W_['sky'], (.5,)); m = oval(.5, -44, 17, 5.4) & ~oval(.5, -44, 13.4, 3); c.fill(m, LEAFG[3]); c.fill(m & (YY < -45), LEAFG[5]); c.glow(m, GLOW['lamp']); c.r(0, -42, 1, 4, LEAFG[2]); sdoor(c, 0, R=WHITE, torches=False); [awin(c, x, -9, 6, 10) for x in (-18, 13)]; pots(c, -12, 12)
# ---------------------------------------------------------------- the Dimmings
@home('snuffers', depth=20)
def snuffers(c):                                   # five wide: the pub, without a window in it, under an enormous candle snuffer
    R = W_['dark']; wall(c, -50, -22, 101, 30, R); parapet(c, -50, -26, 101, R)
    c.poly([(-28, -26), (28, -26), (9, -66), (-9, -66)], LEAFG[3]); c.poly([(-28, -26), (-12, -26), (-5, -66), (-9, -66)], LEAFG[4]); c.poly([(-22, -26), (-18, -26), (-6, -64), (-8, -64)], LEAFG[5]); c.poly([(12, -26), (28, -26), (9, -66), (5, -66)], LEAFG[2]); c.r(-30, -29, 61, 4, LEAFG[4]); c.r(-30, -26, 61, 1, LEAFG[1]); c.el(.5, -68, 9, 4, LEAFG[4]); c.el(.5, -69, 6, 2, LEAFG[5])
    c.curve([(8, -66), (44, -78), (47, -48)], LEAFG[2], 3); c.curve([(8, -67), (43, -79), (46, -49)], LEAFG[4]); c.el(47, -44, 5, 5, LEAFG[3]); c.el(47, -44, 2.4, 2.4, R[1])
    plate(c, 0, -17, "THE SNUFFER'S ARMS", RED); sdoor(c, 0, h=0 + 14, w=13, R=RED, torches=False); [c.box(x, -8, 13, 11, R, 0, 2) or c.line(x + 2, -6, x + 10, 1, R[4], 2) or c.line(x + 10, -6, x + 2, 1, R[4], 2) for x in (-42, -26, 14, 30)]
    for x in (-16, 16): c.r(x - 1, 0, 3, 8, CREAM[4]); c.r(x + 1, 0, 1, 8, CREAM[2]); c.r(x - 3, 7, 7, 2, LEAFG[3]); c.m(x - 1, -7, ['.a.', 'a..', '.a.', '..a', '.a.'], dict(a=R[5]))
@home('blackout')
def blackout(c):                                   # shutters shut, and a nightcap on the roof
    R = W_['lilac']; drum(c, -25, -14, 51, 22, R); band(c, -27, -17, 55, INDIGO)
    for x in (-20, 11): c.r(x - 1, -10, 11, 13, LEAFG[3]); c.r(x, -9, 9, 11, INDIGO[1]); [c.r(x, y, 9, 1, INDIGO[3]) for y in range(-9, 2, 2)]; c.r(x + 4, -9, 1, 11, INDIGO[0])
    m = polygon([(-26, -17), (-18, -34), (2, -46), (22, -42), (32, -26), (30, -22), (24, -29), (20, -31), (26, -17)]); c.fill(m, LIL[3]); c.fill(m & (XX + YY * .4 > 4), LIL[2]); c.fill(m & (((XX + YY // 3) % 13) < 4), LIL[4]); c.r(-28, -20, 57, 5, WHITE[4]); c.r(-28, -20, 57, 1, WHITE[5]); c.r(-28, -16, 57, 1, WHITE[2]); c.ball(31, -20, 5, 5, WHITE, False)
    sdoor(c, 0, R=INDIGO, torches=False); [word(c, x, y, 'Z', INDIGO[4]) for x, y in ((19, -52), (24, -58), (30, -66))]
LIL = ramp('3c4478', '5a68a4', '7c8ecb', 'a3b4e6', 'c6d2f4', 'eaf0ff')
@home('lastember')
def lastember(c):                                  # old, low and leaning, with far too much chimney
    c.stones(-25, -11, 51, 19, W_['brown'], 9, 5, 4); c.dim(rect(-25, -11, 51, 3), .75); c.dim(rect(19, -11, 7, 19), .85); c.stones(6, -48, 15, 34, W_['brick'], 7, 4, 2); c.dim(rect(17, -48, 4, 34), .8); c.r(4, -51, 19, 4, W_['brown'][3]); c.r(4, -51, 19, 1, W_['brown'][5])
    m = polygon([(-30, -11), (-22, -27), (12, -29), (22, -27), (31, -11)]); c.tiles(m, W_['brown'], 6, 5, 5); c.r(-30, -12, 61, 2, W_['brown'][1]); flame(c, 13, -50, 1, BLUE, (140, 200, 255)); [awin(c, x, -7, 7, 9) for x in (-20, 13)]; sdoor(c, 0, R=BLUE, h=17, torches=False); c.box(-33, 2, 9, 6, WOOD, 2)
@home('calm')
def calm(c):                                       # grey, level and symmetrical; one very small scorch
    R = W_['grey']; wall(c, -24, -13, 49, 21, R); 
    for w, y in ((62, -18), (46, -27)): c.poly([(-w / 2, y + 5), (w / 2, y + 5), (w / 2 - 9, y - 3), (-w / 2 + 9, y - 3)], SLATE[3]); c.poly([(-w / 2, y + 5), (0, y + 5), (0, y - 3), (-w / 2 + 9, y - 3)], SLATE[4]); c.r(round(-w / 2) - 1, y + 4, w + 2, 2, SLATE[2]); c.r(round(-w / 2) + 9, y - 3, w - 18, 1, SLATE[5])
    c.r(-3, -34, 7, 4, SLATE[3]); flame(c, 0, -33, 1, SLATE, (210, 210, 230)); [round_(c, x, -4, 5, SLATE) for x in (-16, 16)]; sdoor(c, 0, R=SLATE, torches=False); [stone(c, STONE, x, y, w, h) for x, y, w, h in ((-28, 8, 5, 3), (-28, 5, 4, 3), (-28, 2, 2.6, 2))]; c.dim(oval(20, 5, 3, 3), .45)
@home('teatime')
def teatime(c):                                    # a teapot, and the spout smokes at four o'clock
    R = W_['rose']; o = C(); o.curve([(22, -20), (42, -22), (28, 0)], R[1], 5); o.curve([(22, -21), (41, -23), (27, -2)], R[3], 3); c.put(o); c.poly([(-20, -2), (-32, -16), (-37, -25), (-30, -27), (-24, -18), (-18, -14)], R[3]); c.line(-35, -25, -26, -13, R[5], 2)
    c.ball(0, -10, 27, 20, R, True); c.a[OY + 9:] = 0; c.r(-21, 5, 43, 4, R[2]); c.r(-21, 5, 43, 1, R[4]); m = oval(0, -10, 27, 20); c.fill(m & (YY > -17) & (YY < -13), ORANGE[3]); c.fill(m & (YY == -16), ORANGE[5]); [c.m(x, -24, [' a ', 'aba', ' a '], dict(a=PURPLE[3], b=GOLD[4])) for x in (-15, -5, 5, 14)]
    c.el(0, -29, 14, 4.4, ORANGE[2]); c.el(0, -31, 13, 4.6, ORANGE[4]); c.ball(0, -37, 3.6, 3.4, PURPLE, False); flame(c, 0, -39); sdoor(c, 0, w=12, h=17, R=PURPLE, torches=False); [round_(c, x, -4, 3.6, GOLD) for x in (-16, 16)]; c.smoke(-34, -30)
# ---------------------------------------------------------------- Dazzle Row
@home('corona')
def corona(c):                                     # the tallest crown in the street
    R = W_['lilac']; drum(c, -20, -56, 41, 64, R); [band(c, -22, y, 45, q) for y, q in ((-59, LEAFG), (-34, PURPLE), (-13, LEAFG))]; [awin(c, x, -53, 7, 15) for x in (-13, 7)]; [awin(c, x, -30, 7, 13) for x in (-13, 7)]; c.r(-22, -65, 45, 6, LEAFG[3]); c.r(-22, -65, 45, 1, LEAFG[5])
    for x, h in ((-20, 12), (-10, 17), (0, 24), (10, 17), (20, 12)): c.poly([(x - 5, -64), (x + .5, -65 - h), (x + 6, -64)], LEAFG[3]); c.poly([(x - 5, -64), (x + .5, -65 - h), (x + .5, -64)], LEAFG[5]); c.ball(x + .5, -66 - h, 2.4, 2.4, (PINK, AZURE, PURPLE)[abs(x) // 10], False)
    flame(c, 0, -91); sdoor(c, 0, h=18, R=PURPLE); [c.r(x, 4, 5, 5, LEAFG[3]) or c.ball(x + 2.5, -1, 5, 5, PURPLE, False) for x in (-29, 25)]
@home('number3')
def number3(c): drum(c, -20, -24, 41, 32, W_['rose']); band(c, -22, -27, 45); bulb(c, .5, -27, 34, 30, PINK); [awin(c, x, -21, 6, 10) for x in (-14, 9)]; sdoor(c, 0, R=RED, h=18, torches=False); [awin(c, x, -5, 4, 7) for x in (-17, 14)]; c.m(-2, -9, ['a.a', 'aaa', '.a.'], dict(a=PINK[5]))
@home('observatory', depth=22)
def observatory(c):                                # four wide: a slit dome, and the big telescope looking at us
    R = W_['sky']; drum(c, -36, -18, 73, 26, R); band(c, -38, -21, 77, AZURE); sdome(c, .5, -21, 34, 34, W_['lilac'], ()); m = oval(.5, -21, 34, 34) & (YY < -21); c.fill(m & (np.abs(XX - 6 - (YY + 21) * .1) < 7), IRON[1]); c.fill(m & (np.abs(XX + 2 - (YY + 21) * .1) < 1.2), LEAFG[4]); c.fill(m & (np.abs(XX - 14 - (YY + 21) * .1) < 1.2), LEAFG[2])
    o = C(); o.line(8, -36, 32, -62, LEAFG[1], 11); o.line(7, -37, 31, -63, LEAFG[3], 9); o.line(5, -39, 29, -65, LEAFG[5], 2); o.line(29, -67, 38, -58, LEAFG[4], 4); o.line(33, -66, 37, -62, AZURE[5], 2); c.put(o)
    [awin(c, x, -13, 7, 13) for x in (-29, 22)]; [round_(c, x, -8, 3.6, q) for x, q in ((-15, PINK), (16, GREEN))]; sdoor(c, 0, R=PURPLE, torches=False); flame(c, -20, -47)
@home('theatre', depth=22)
def theatre(c):                                    # five wide: the Grand Finale
    R = W_['brick']; wall(c, -52, -34, 105, 42, W_['apricot']); 
    for x in (-51, -36, 32, 47): c.tube(x, -32, 6, 40, PEARL); c.r(x - 1, -33, 8, 2, LEAFG[4]); c.r(x - 1, 5, 8, 3, LEAFG[3])
    m = oval(.5, -36, 40, 22) & (YY < -36); c.fill(m, RED[2]); c.fill(m & ~oval(.5, -34, 36, 19), LEAFG[4]); [c.poly([(.5, -36), (.5 + 34 * math.cos(a), -36 - 18 * math.sin(a)), (.5 + 34 * math.cos(a + .14), -36 - 18 * math.sin(a + .14))], LEAFG[5]) for a in np.arange(.12, 3.1, .3)]; c.r(-55, -37, 111, 4, LEAFG[3]); c.r(-55, -37, 111, 1, LEAFG[5])
    c.r(-27, -28, 55, 36, RED[1]); [c.poly([(s * 27 + .5, -28), (s * 4 + .5, -28), (s * 10 + .5, -12), (s * 22 + .5, 0), (s * 23 + .5, 8), (s * 27 + .5, 8)], RED[3]) or [c.line(s * q, -27, s * (q + 3), 4 if q > 18 else -14, RED[k]) for q, k in ((24, 4), (19, 2), (14, 4))] for s in (-1, 1)]; c.r(-10, -14, 21, 22, WOOD[1]); sdoor(c, 0, h=18, R=RED, torches=False)
    plate(c, 0, -46, 'LAST NIGHT', RED); plate(c, 0, -30, 'EVERY NIGHT', AZURE); [flame(c, x, -36, 1 + (abs(x) > 40)) for x in (-48, 48)]; flame(c, 0, -57, 2); [c.r(x, -2, 7, 9, CREAM[4]) or c.r(x + 1, -1, 5, 5, MAGW[3]) for x in (-45, 40)]
MAGW = ramp('5a1450', '96307c', 'd050a0', 'f47cc0', 'ffb0dc', 'ffe4f2')
@home('hotel', depth=20)
def hotel(c):                                      # four wide, and a sign with a tooth missing
    R = W_['sky']; wall(c, -34, -58, 69, 66, R); parapet(c, -34, -62, 69, R); [awin(c, x, y, 6, 10) for y in (-54, -38, -22) for x in (-28, -15, 10, 23)]; sdoor(c, 0, R=TEAL, torches=True); c.r(-3, -57, 7, 44, IRON[1]); c.r(-4, -58, 9, 1, LEAFG[4]); c.r(-4, -58, 1, 46, LEAFG[3]); c.r(4, -58, 1, 46, LEAFG[2]); c.r(-4, -13, 9, 1, LEAFG[2])
    for ch, y in zip('HO EL', range(-55, -10, 8)):
        if ch != ' ': word(c, 0, y, ch, MAGW[4]); c.glow(rect(-2, y, 5, 5) & (c.a[..., 0] == MAGW[4][0]), MAGW[4])
        else: c.r(-1, y, 1, 1, IRON[3]); c.r(2, y + 3, 1, 1, IRON[3]); c.line(0, y - 2, 1, y + 1, IRON[4])
    c.r(-16, -14, 33, 4, TEAL[3]); [c.r(x, -10, 5, 3, TEAL[3] if (x // 5) % 2 else CREAM[4]) for x in range(-15, 15, 5)]; [flame(c, x, -65) for x in (-31, 32)]
# ---------------------------------------------------------------- the Kilns
def twin(R, roof, door, name, flip):
    @home(name)
    def f(c):                                      # the brothers: one house, sawn in half, and each half has gone its own way
        o = C(); wall(o, -22, -16, 47, 24, W_['apricot']); m = polygon([(-28, -16), (-10, -38), (25, -38), (25, -16)]); o.tiles(m, roof, 6, 5, 3); o.r(-29, -17, 54, 2, LEAFG[4]); o.r(-10, -39, 35, 2, roof[4]); [o.poly([(25, y), (28 if (y // 6) % 2 else 22, y + 3), (25, y + 6)], W_['brick'][2]) for y in range(-38, 6, 6)]; o.r(24, -38, 2, 46, W_['brick'][3]); o.stones(4, -51, 10, 15, W_['brick'], 6, 4, 2); o.r(2, -53, 14, 3, PEARL[4]); awin(o, 9, -11, 8, 12); awin(o, -19, -11, 6, 11)
        if flip: o.a = np.roll(o.a[:, ::-1], 0, 1).copy(); o.g = o.g[:, ::-1].copy(); 
        c.put(o); sdoor(c, 1 if flip else -2, R=door, torches=False); flame(c, -10 if flip else 9, -52)
twin(RED, RED, RED, 'blaze', False); twin(TEAL, TEAL, TEAL, 'brand', True)
@home('whizz')
def whizz(c):                                      # a rocket through the roof, and sand to be on the safe side
    drum(c, -25, -13, 51, 21, W_['lemon']); band(c, -27, -16, 55, MAGW); sdome(c, .5, -16, 26, 19, CYANW, (), True); o = C(); o.line(8, -28, 8, -20, WOOD[3], 2); o.r(1, -54, 14, 28, RED[3]); o.r(1, -54, 4, 28, RED[4]); o.r(12, -54, 3, 28, RED[2]); [o.r(1, y, 14, 3, CREAM[4]) for y in (-49, -41, -33)]; o.poly([(-2, -54), (8, -68), (18, -54)], AZURE[3]); o.poly([(-2, -54), (8, -68), (8, -54)], AZURE[4]); c.put(o)
    [c.m(x, y, ['..a..', '..b..', 'abcba', '..b..', '..a..'], dict(a=q[3], b=q[4], c=q[5])) or c.glowr(x, y, 5, 5, q[4]) for x, y, q in ((-18, -48, GOLD), (-8, -58, MAGW), (20, -46, CYANW))]; sdoor(c, 0, R=MAGW, torches=False); [awin(c, x, -8, 6, 10) for x in (-20, 15)]; [c.box(x, 3, 8, 6, RED, 2) or c.r(x + 1, 1, 6, 2, SAND[4]) for x in (-17, 10)]
@home('storm')
def storm(c):                                      # there was a roof
    R = W_['lilac']; wall(c, -26, -20, 53, 28, R)
    for i, X in enumerate(range(-27, 27, 6)): h = (3, 8, 1, 5, 9, 2, 6, 1, 7)[i]; c.stones(X, -20 - h, 6, h + 2, R, 5, 4, i)
    c.dim(rect(-24, -19, 49, 2), .7); [awin(c, x, -11, 7, 11) for x in (-21, 14)]; sdoor(c, 0, R=PURPLE, torches=False)
    for x, y, rx, ry in ((-15, -45, 12, 9), (14, -46, 13, 9), (0, -52, 15, 11), (0, -43, 20, 7)): c.ball(x, y, rx, ry, SLATE, False)
    c.fill((c.a[..., 3] > 0) & (YY < -36) & (YY > -41), SLATE[1]); [c.poly([(x, -38), (x + 6, -38), (x + 2, -29), (x + 7, -29), (x - 3, -14), (x - 1, -25), (x - 5, -25)], GOLD[4]) or c.line(x + 2, -37, x - 1, -26, GOLD[5]) for x in (-12, 9)]; c.glow((c.a[..., 0] == GOLD[4][0]) & (YY < -13) & (YY > -39), GLOW['lamp'])
@home('matchbox')
def matchbox(c):                                   # a matchbox. He sleeps in the drawer
    c.box(-22, -29, 45, 37, CREAM, 7, 4); c.r(-22, -29, 45, 4, AZURE[2]); c.r(-22, 2, 45, 6, AZURE[2]); c.r(-22, -29, 45, 1, AZURE[4]); m = rect(-22, -36, 45, 7); c.fill(m, WOOD[1]); c.fill(m & ((XX + YY * 2) % 4 == 0), WOOD[2]); c.r(-22, -36, 45, 1, WOOD[3])
    c.r(23, -26, 9, 31, WOOD[4]); c.r(23, -26, 9, 1, WOOD[5]); c.r(30, -26, 2, 31, WOOD[2]); c.r(24, -30, 7, 4, CREAM[3]); [c.r(24 + i * 2, -29 + i % 2, 1, 3, STRAW[4]) or c.r(24 + i * 2, -31 + i % 2, 2, 2, RED[3]) for i in range(3)]
    plate(c, 0, -23, 'MATCH', RED); flame(c, -14, -3); flame(c, 14, -3); sdoor(c, 0, w=11, h=16, R=RED, torches=False)
# ---------------------------------------------------------------- out in the wild
@home('ember', depth=14)
def emberhut(c): drum(c, -21, -11, 43, 19, W_['apricot']); band(c, -23, -14, 47, ORANGE); cone(c, 0, -14, 50, 25, ORANGE, 4); finial(c, 0, -39, 2); sdoor(c, 0, torches=False); [awin(c, x, -7, 5, 9) for x in (-17, 12)]; c.r(22, -24, 2, 33, LEAFG[2]); c.poly([(24, -24), (38, -21), (24, -14)], RED[3]); c.line(24, -23, 36, -21, RED[5]); c.r(-32, -4, 3, 13, WOOD[2]); plate(c, -30, -12, 'HI')
@home('logpile', depth=14)
def logpile(c):                                    # a house made of what he likes best
    for j in range(5): c.pipe(-26 + (j % 2), 3 - j * 5, 52, 5, W_['brown'] if j % 2 else WOOD); [c.el(x, 5.5 - j * 5, 3, 2.6, WOOD[2]) or c.el(x, 5.5 - j * 5, 2, 1.7, WOOD[5]) or c.p(x, 5 - j * 5, WOOD[3]) for x in (-26, 26)]
    m = polygon([(-33, -17), (0, -42), (33, -17)]); c.tiles(m, LEAFG, 7, 5, 3); c.line(-34, -17, 0, -43, WOOD[4], 3); c.line(0, -43, 34, -17, WOOD[2], 3); sdoor(c, 0, R=WOOD, torches=False); [awin(c, x, -10, 6, 8) for x in (-19, 14)]; c.stones(14, -46, 9, 16, STONE, 6, 4, 2); c.r(12, -48, 13, 3, STONE[4]); flame(c, 18, -47)
@home('finish', depth=14)
def finish(c):                                     # a pavilion, chequered, with nine thousand laps chalked up
    wall(c, -25, -14, 51, 22, W_['sky']); m = polygon([(-31, -14), (-20, -32), (21, -32), (32, -14)]); c.fill(m, WHITE[4]); c.fill(m & (((XX + 60) // 6 + (YY + 60) // 5) % 2 == 0), IRON[2]); c.r(-31, -15, 63, 2, LEAFG[3]); c.r(-20, -33, 42, 2, LEAFG[4]); c.r(-24, -10, 14, 12, GREEN[1]); [c.line(-22 + i * 2, -7, -22 + i * 2, -3, WHITE[4]) for i in range(5)]; c.line(-23, -4, -13, -7, WHITE[4]); sdoor(c, 0, R=RED, torches=False); awin(c, 13, -8, 7, 10)
    c.r(0, -46, 2, 14, LEAFG[2]); c.poly([(2, -46), (17, -43), (2, -38)], RED[3]); flame(c, 0, -46)
@home('steamroom', depth=18)
def steamroom(c):                                  # four wide: the swimming club
    R = W_['sky']; drum(c, -35, -14, 71, 22, R); band(c, -37, -17, 75, CYANW)
    for x, r in ((-21, 15), (22, 15)): sdome(c, x + .5, -17, r, 13, CYANW, (), True)
    drum(c, -14, -25, 29, 10, R); band(c, -16, -28, 33); sdome(c, .5, -28, 15, 15, WHITE, (.5,)); flame(c, 0, -43); plate(c, 0, -13, 'STEAM', AZURE); sdoor(c, 0, h=11, w=11, R=TEAL, torches=False); [round_(c, x, -5, 4.4, CYANW) for x in (-27, 21)]; c.smoke(-21, -32, 1); c.smoke(22, -32, 1)
    c.el(33, 3, 6, 6, RED[3]); c.el(33, 3, 2.6, 2.6, R[3]); [c.fill(oval(33, 3, 6, 6) & ~oval(33, 3, 2.6, 2.6) & k, WHITE[4]) for k in ((np.abs(XX - 33) < 2), (np.abs(YY - 3) < 2))]

# ---------------------------------------------------------------- shops and offices, along the Round
def awning(c, x, y, w, R, n=6):
    for X in range(x, x + w): s = (X - x) // n % 2; k = (X - x) % n; q = R if s else WHITE; [c.p(X, Y, q[4 if Y < y + 4 else 3]) for Y in range(y, y + 9 + (0 < k < n - 1))]; c.p(X, y, q[5]); c.p(X, y + 8 + (0 < k < n - 1), q[2])
def shopglass(c, x, w, y=-6, h=11): c.r(x - 1, y - 1, w + 2, h + 2, LEAFG[3]); c.r(x, y, w, h, IRON[1]); c.glowr(x, y, w, h); c.r(x, y + h - 2, w, 2, WOOD[3])
@home('wick')
def wick(c):                                       # Wick's Wares, sagging a little where it got warm
    wall(c, -31, -30, 63, 38, W_['mint']); parapet(c, -31, -34, 63); [awin(c, x, -28 + abs(x + 3) // 12, 6, 9) for x in (-25, -3, 19)]; plate(c, 0, -17, "WICK'S WARES", GREEN); shopglass(c, -28, 19); shopglass(c, 10, 19); [flame(c, x, 3, 1, q, q[3]) for x, q in ((-23, GREEN), (-15, FLAME), (15, MAGW), (24, CYANW))]; sdoor(c, 0, h=14, w=11, R=PURPLE, torches=False); c.r(-4, -48, 9, 14, CREAM[4]); c.r(2, -48, 3, 14, CREAM[2]); c.el(.5, -48, 4.5, 2, CREAM[5]); flame(c, 0, -48, 2, LEAF, GREEN[4]); [c.r(x, -36, 3, y, CREAM[3]) for x, y in ((-6, 5), (4, 7))]
@home('bakery', depth=20)
def bakery(c):                                     # four wide: a ship that came down nose first and took up baking
    S_ = PURPLE; m = polygon([(-40, 8), (-44, -14), (-36, -32), (-14, -41), (16, -41), (36, -34), (45, -22), (41, 8)]); c.fill(m, S_[3]); c.fill(m & (YY < -26 + XX * .12) & (XX < 26), S_[4]); c.fill(m & (YY > -10), S_[2]); c.fill(m & (XX > 32), S_[2]); [c.fill(m & (np.abs(XX - x) < .6), S_[1]) for x in (-28, 28)]; c.rivets(-38, -21, 76, 12, S_)
    c.poly([(16, -40), (30, -66), (42, -64), (36, -34)], ORANGE[3]); c.poly([(16, -40), (30, -66), (34, -65), (24, -39)], ORANGE[4]); c.line(-34, -31, -10, -39, S_[5], 2); [round_(c, x, -31, 4, TEAL) for x in (-24, 24)]; plate(c, 0, -32, 'BAKERY', GOLD, WHITE[5]); awning(c, -38, -20, 77, ORANGE); shopglass(c, -37, 24, -8, 13); shopglass(c, 14, 24, -8, 13)
    for x in (-34, -26, -18, 17, 25, 33): c.ball(x + 1, 0, 4, 3.4, W_['brown'] if x % 2 else STRAW, False); c.r(x - 1, -2, 3, 1, STRAW[5])
    sdoor(c, 0, h=15, w=12, R=TEAL, torches=False); c.stones(-12, -52, 9, 13, W_['brick'], 6, 4, 1); c.smoke(-8, -54, 1)
@home('rare')
def rare(c):                                       # the Rare Steak
    wall(c, -31, -28, 63, 36, W_['brick']); m = polygon([(-34, -28), (-22, -42), (23, -42), (35, -28)]); c.tiles(m, RED, 6, 5, 3); c.r(-35, -29, 71, 2, LEAFG[4]); awning(c, -31, -14, 63, RED); shopglass(c, -28, 19, -4, 9); shopglass(c, 10, 19, -4, 9); plate(c, 0, -25, 'RARE STEAK', IRON); sdoor(c, 0, h=11, w=11, torches=False, R=WOOD)
    [c.r(x, -1, 8, 5, IRON[3]) or flame(c, x + 4, -1) for x in (-23, 15)]; o = C(); o.el(0, -53, 16, 10, WHITE[2]); o.el(0, -54, 16, 10, WHITE[4]); o.el(0, -54, 12, 7, RED[2]); o.el(-1, -55, 11, 6, RED[4]); o.el(-3, -55, 3, 2, CREAM[5]); [o.line(x, -59, x + 3, -51, RED[1]) for x in (-7, 0, 6)]; c.put(o); [c.stones(x, -50, 7, 10, STONE, 5, 4, 1) for x in (-28,)]; c.smoke(-24, -51)
@home('shades')
def shades(c):                                     # sunglasses, the size of a boat
    wall(c, -31, -26, 63, 34, W_['lemon']); parapet(c, -31, -30, 63); plate(c, 0, -23, 'SHADES', IRON); awning(c, -31, -12, 63, GOLD); shopglass(c, -28, 19, -2, 8); shopglass(c, 10, 19, -2, 8); [c.r(x, 0, 6, 3, q[2]) or c.r(x + 7, 0, 6, 3, q[2]) or c.r(x + 6, 0, 1, 1, q[4]) for x, q in ((-25, MAGW), (13, CYANW))]; sdoor(c, 0, h=10, w=11, R=IRON, torches=False)
    for x in (-16, 16): m = polygon([(x - 14, -50), (x + 14, -50), (x + 12, -38), (x + 6, -34), (x - 6, -34), (x - 12, -38)]); c.fill(grow(m) | np.roll(grow(m), 1, 0), LEAFG[4]); c.fill(m, IRON[1]); c.fill(m & (np.abs(XX - x + (YY + 42)) < 3), IRON[3]); c.fill(m & (np.abs(XX - x + 6 + (YY + 42)) < 1), IRON[4])
    c.r(-4, -49, 9, 3, LEAFG[4]); [c.r(x, -34, 2, 4, LEAFG[2]) for x in (-17, 16)]
@home('library', depth=20)
def library(c):                                    # four wide: stone books, spines outward
    R = W_['grey']; wall(c, -38, -30, 77, 38, STONE); c.poly([(-42, -30), (.5, -52), (43, -30)], STONE[3]); c.poly([(-34, -31), (.5, -48), (35, -31)], STONE[2]); c.r(-43, -31, 87, 3, STONE[4]); c.r(-43, -29, 87, 1, STONE[1]); o = C(); o.poly([(-9, -34), (0, -32), (9, -34), (9, -42), (0, -39), (-9, -42)], WHITE[4]); o.line(0, -39, 0, -33, WHITE[2]); c.put(o)
    for i, x in enumerate(range(-36, 32, 8)):
        if -10 < x < 6: continue
        q = (RED, AZURE, GREEN, PURPLE, LEAFG, TEAL, RED, AZURE, ORANGE)[i]; c.r(x, -25, 7, 29, q[2]); c.r(x, -25, 2, 29, q[4]); c.r(x + 6, -25, 1, 29, q[1]); [c.r(x, y, 7, 2, LEAFG[4]) for y in (-21, -2)]; c.r(x + 3, -16, 1, 9, LEAFG[5])
    plate(c, 0, -26, 'SHH', IRON); sdoor(c, 0, h=20, w=13, R=WOOD, torches=False); flame(c, 0, -52)
@home('constable')
def constable(c):                                  # the Constabulary, with a blue lamp
    R = W_['sky']; wall(c, -28, -32, 57, 40, R); parapet(c, -28, -36, 57, R); [awin(c, x, -28, 6, 11) for x in (-22, -3, 16)]; plate(c, 0, -13, 'CONSTABLE', NAVY_); sdoor(c, 0, h=11, w=11, R=AZURE, torches=False); [awin(c, x, 0, 7, 4, False) for x in (-23, 16)]; [c.r(X, 0, 1, 4, IRON[2]) for x in (-23, 16) for X in (x + 1, x + 3, x + 5)]
    c.r(-5, -46, 11, 10, AZURE[2]); c.r(-3, -45, 3, 8, AZURE[5]); c.r(-6, -47, 13, 2, IRON[2]); c.r(-6, -37, 13, 2, IRON[2]); c.glowr(-5, -45, 11, 8, (120, 180, 255)); flame(c, 0, -47, 1, AZURE, (140, 190, 255))
NAVY_ = INDIGO[:1] + INDIGO[:5]
@home('lamps')
def lamps(c):                                      # the Lamp Depot
    wall(c, -30, -22, 61, 30, W_['apricot']); m = polygon([(-34, -22), (-24, -38), (25, -38), (35, -22)]); c.tiles(m, AZURE, 6, 5, 3); c.r(-35, -23, 71, 2, LEAFG[4]); plate(c, 0, -19, 'LAMPS', TEAL); m = rect(9, -7, 18, 15); c.fill(m, WOOD[3]); [c.r(9, y, 18, 1, WOOD[1]) for y in range(-7, 8, 3)]; sdoor(c, -7, h=14, w=11, R=TEAL, torches=False); awin(c, -26, -6, 7, 9)
    for x, y, h in ((-18, -38, 12), (-6, -38, 17), (6, -38, 13), (18, -38, 16)): c.r(x, y - h, 2, h, LEAFG[3]); c.r(x, y - h, 1, h, LEAFG[5]); c.r(x - 2, y - h, 6, 2, LEAFG[4]); flame(c, x + 1, y - h)
    c.line(30, 8, 34, -30, WOOD[4], 2); c.line(35, 8, 39, -30, WOOD[2], 2); [c.line(31 + i * .5, 4 - i * 5, 36 + i * .5, 4 - i * 5, WOOD[4]) for i in range(7)]
@home('mayor', depth=20)
def mayor(c):                                      # four wide: a town hall done up in ribbon, with a bite out of the bow
    R = PEARL; wall(c, -38, -30, 77, 38, R); parapet(c, -38, -34, 77); drum(c, -13, -56, 27, 24); band(c, -15, -59, 31, RED); sdome(c, .5, -59, 14, 13, LEAFG); finial(c, 0, -72); c.el(.5, -46, 8.4, 8.4, LEAFG[2]); c.el(.5, -46, 7, 7, WHITE[4]); [c.line(0, -46, *q, IRON[0]) for q in ((0, -51), (4, -44), (-4, -43), (2, -51))]; [awin(c, x, -25, 7, 11) for x in (-32, -20, 14, 26)]; [awin(c, x, -7, 7, 10) for x in (-32, -20, 14, 26)]
    c.r(-39, -11, 79, 3, RED[3]); c.r(-39, -11, 79, 1, RED[5]); c.poly([(-2, -10), (-14, -17), (-14, -5)], RED[4]); c.poly([(2, -10), (13, -16), (11, -10), (14, -6)], RED[2]); c.r(-3, -13, 7, 6, RED[3]); c.dim(oval(13, -13, 3, 4), .3, (30, 16, 34)); sdoor(c, 0, h=14, w=13, R=RED)
@home('glassworks', depth=22)
def glassworks(c):                                 # five wide: three bottle kilns and a yard of colours
    for x, h, w in ((-34, 52, 34), (2, 62, 38)):
        m = np.zeros((H, W), bool)
        for j in range(h): t = j / h; q = w / 2 * (1 if t < .3 else 1 - .62 * ((t - .3) / .7) ** .8); m |= (YY == 7 - j) & (np.abs(XX - x) <= q)
        t_ = C(); t_.stones(x - w // 2 - 1, 8 - h, w + 3, h, W_['brick'], 7, 4, x + 50); k = m & (t_.a[..., 3] > 0); c.a[k] = t_.a[k]; c.dim(m & (XX > x + w * .2), .82, (90, 30, 60)); c.r(x - w // 5 - 2, 6 - h, 2 * (w // 5) + 5, 3, PEARL[4]); q = arch(x - 6, -8, 13, 16); c.fill(grow(q), PEARL[4]); c.fill(q, FLAME[1]); flame(c, x, 7, 2); c.glow(q, GLOW['fire']); c.smoke(x, 4 - h, 1)
    wall(c, 22, -20, 33, 28, W_['sky']); c.tiles(polygon([(20, -20), (27, -31), (50, -31), (57, -20)]), TEAL, 6, 5, 3); plate(c, 38, -17, 'GLASS', TEAL); [c.r(25 + i * 7, -2, 5, 6, q[3]) or c.r(27 + i * 7, -5, 2, 3, q[4]) or c.r(25 + i * 7, -2, 1, 6, q[5]) for i, q in enumerate((MAGW, CYANW, GREEN, GOLD))]; c.r(24, 4, 29, 2, WOOD[3])
