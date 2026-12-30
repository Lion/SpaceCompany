"""The Moon: L-7's survey post on one side of the crack, and Little Rille on the other."""
from px import *
from inner_people import FOG, MINT, PLUM, LEMON, GREY
B = 10                                                      # where things meet the ground
PINKY = [PINK[0], PINK[1], PINK[2], PINK[3], PINK[4], PINK[5]]

def hatch(c, x, R=TEAL, w=12, h=18, y=B):
    """A round-topped airlock door; x is its middle."""
    a = lambda g: (oval(x, y - h + w / 2 + g, w / 2 + g, w / 2 + g) | rect(x - w // 2 - g, y - h + w // 2, w + 2 * g, h - w // 2)) & (YY < y)
    c.fill(a(3), METAL[3]); c.fill(a(3) & (XX > x), METAL[2]); c.fill(a(1), INK); m = a(0); c.fill(m, R[3]); c.fill(m & (XX > x + 2), R[2]); c.fill(m & (XX < x - w // 2 + 2), R[4])
    c.el(x, y - h + 7, 2.6, 2.6, R[1]); c.el(x, y - h + 7, 1.9, 1.9, GOLD[4]); c.glow(oval(x, y - h + 7, 2, 2)); c.r(x + w // 2 - 3, y - 8, 2, 3, GOLD[4]); c.r(x - w // 2 - 3, y, w + 6, 2, METAL[4]); c.r(x - w // 2 - 3, y + 2, w + 6, 1, METAL[1])
def porthole(c, x, y, r=4, R=METAL): c.el(x, y, r + 1.6, r + 1.6, R[2]); c.el(x - .4, y - .4, r + 1, r + 1, R[4]); c.el(x, y, r, r, BLUE[1]); c.fill(oval(x, y, r, r) & (XX + YY > x + y), BLUE[2]); c.r(round(x - r * .5), round(y - r * .6), 2, 2, BLUE[5]); c.glow(oval(x, y, r, r))
def feet(c, xs, R=IRON): [(c.r(x - 2, B - 4, 4, 5, R[2]), c.r(x - 2, B - 4, 1, 5, R[4]), c.r(x - 4, B, 8, 2, R[3]), c.r(x - 4, B + 1, 8, 1, R[1])) for x in xs]
def regolith(c, w, R=SLATE, x=0): [c.ball(x + a * w, B, b, b * .55, [R[1], R[2], R[2], R[3], R[4], R[5]], False) for a, b in ((-1, 7), (-.72, 5), (.74, 5), (1, 7))]

@art('m_listen', 'moon', depth=14)                          # Beryl's listening hut: a round-roofed hut, all ears
def listen(c):
    R = FOG; m = (oval(0, -8, 33, 26) & (YY < -8)) | rect(-33, -8, 66, B + 8); c.fill(m, R[3])
    for x in range(-33, 33, 6): t = abs(x + 3) / 33; c.fill(m & rect(x, -60, 1, 80), R[1]); c.fill(m & rect(x + 1, -60, 2, 80), R[4 if x < 8 else 3])
    c.fill(m & (XX > 18), R[2]); c.fill(m & (XX > 18) & (XX % 6 == 3), R[1]); f = oval(0, -8, 26, 20) & (YY < -8) | rect(-26, -8, 52, B + 8); c.fill(f, PLUM[2]); c.fill(f & (XX > 14), PLUM[1]); c.fill(f & ~oval(0, -7, 26, 20) & (YY < -8), PLUM[0]); [c.r(-26, y, 52, 1, PLUM[1]) for y in (-4, 2)]
    hatch(c, 0, ORANGE); [c.pane(x, -9, 9, 9) for x in (-20, 11)]; c.flowers(-22, 1, 13, 3, (GOLD, PINK, WHITE))
    # two ears and a mast
    c.r(-1, -54, 2, 22, IRON[2]); c.r(-1, -54, 1, 22, IRON[4]); [c.line(-7 + i, -50 + i * 5, 7 - i, -50 + i * 5, IRON[3]) for i in range(3)]; c.ball(0, -55, 2, 2, RED, False); c.glowr(-2, -57, 4, 4, RED[4])
    for s in (-1, 1): x = s * 20; c.line(s * 16, -29, x, -38, IRON[2], 2); c.el(x, -41, 9, 7, WHITE[2]); c.el(x - .6, -42, 8.4, 6.2, WHITE[4]); c.el(x, -41, 5.6, 4, WHITE[3]); c.line(x, -41, x + s * 4, -46, IRON[2]); c.r(x + s * 4 - 1, -48, 2, 2, ORANGE[3])
    c.light(0, 14, 2)
@art('m_studio', 'moon', depth=14)                          # Winnie's: a dome with its shutter open, and the camera looking out
def studio(c):
    c.box(-31, -14, 62, B + 14, TEAL, 0); [c.r(x, -14, 1, B + 14, TEAL[2]) for x in range(-24, 31, 7)]; c.r(-33, -17, 66, 4, CREAM[4]); c.r(-33, -17, 66, 1, CREAM[5]); c.r(-33, -14, 66, 1, CREAM[2])
    t = C(); t.ball(0, -17, 28, 28, LEMON, False); t.a[YY >= -17] = 0; t.fill(polygon([(3, -46), (15, -42), (17, -17), (5, -17)]), INDIGO[0]); t.line(3, -45, 5, -18, LEMON[5], 2); t.line(15, -42, 17, -18, LEMON[1], 2)
    t.pipe(3, -35, 18, 9, METAL); t.r(20, -37, 5, 13, METAL[2]); t.r(20, -37, 5, 2, METAL[4]); t.r(24, -36, 2, 11, BLUE[3]); t.r(24, -36, 1, 5, BLUE[5]); [t.p(x, y, WHITE[5]) for x, y in ((7, -40), (13, -21), (10, -23))]; c.put(t)
    hatch(c, -1, PINK); c.pane(-24, -9, 11, 10); c.r(13, -10, 14, 11, WHITE[5]); c.r(14, -9, 12, 9, INDIGO[1]); c.ball(20, -4, 3.6, 3.6, BLUE, False); c.p(19, -5, GREEN[4]); c.r(13, 1, 14, 1, WHITE[2])      # a print of her best one by the door
    c.light(0, 14, 2)
@art('m_van', 'moon', depth=12)                             # the ice cream van
def van(c):
    for x in (-21, 19): c.el(x, 7, 7, 7, INK); c.el(x, 7, 5.6, 5.6, IRON[2]); c.el(x, 7, 2.8, 2.8, METAL[4]); c.el(x, 7, 1.2, 1.2, METAL[1])
    b = polygon([(-32, 4), (-32, -20), (-28, -25), (-13, -27), (26, -27), (31, -23), (32, 4)]); c.fill(b, CREAM[4]); c.fill(b & (YY > -6), PINK[4]); c.fill(b & (YY > 0), PINK[3]); c.fill(b & (XX > 27), CREAM[2]); c.fill(b & (XX > 27) & (YY > -6), PINK[2]); c.r(-32, -7, 64, 2, WHITE[5]); c.fill(b & (YY < -25), WHITE[5])
    c.poly([(-29, -8), (-29, -19), (-25, -22), (-15, -23), (-15, -8)], BLUE[2]); c.poly([(-28, -9), (-28, -18), (-24, -21), (-19, -22), (-26, -9)], BLUE[4]); c.r(-14, -24, 1, 26, CREAM[2]); c.r(-33, -3, 3, 4, GOLD[4]); c.glowr(-33, -3, 3, 4, GLOW['lamp'])
    c.r(-9, -21, 30, 15, INDIGO[1]); c.r(-8, -20, 28, 12, INDIGO[2]); c.glowr(-8, -20, 28, 12); c.r(-11, -7, 34, 3, WOOD[4]); c.r(-11, -7, 34, 1, WOOD[5]); c.r(-11, -5, 34, 1, WOOD[2])
    for i, x in enumerate((-4, 3, 10)): c.poly([(x - 2, -11), (x + 3, -11), (x + .5, -7)], STRAW[3]); c.ball(x + .5, -13, 3, 3, (CREAM, PINK, WHITE)[i], False)
    for i in range(9): x = -12 + i * 4; c.r(x, -25, 4, 5, (PINK if i % 2 else WHITE)[4 if i % 2 else 5]); c.r(x + 1, -20, 2, 1, (PINK if i % 2 else WHITE)[3]); c.r(x, -21, 4, 1, (PINK if i % 2 else WHITE)[3])
    c.r(-12, -26, 36, 1, PINK[2])
    c.poly([(3, -37), (15, -37), (9, -25)], STRAW[3]); c.poly([(10, -37), (15, -37), (9, -25)], STRAW[2]); [c.line(4 + i * 4, -37, 7 + i * 2, -29, STRAW[1]) for i in range(3)]; c.ball(9, -41, 8, 6.4, CREAM); c.ball(9, -47, 5.4, 4.6, CREAM); c.line(14, -45, 18, -55, WOOD[2], 3); c.line(14, -45, 18, -55, WOOD[4]); c.ball(7, -52, 2, 2, RED, False)
    c.light(5, 6, 1.6)
@art('m_cupboard', 'moon', depth=8)                         # Dot's
def cupboard(c):
    c.box(-15, -22, 30, 32, MINT, 5); c.r(-17, -28, 34, 3, ORANGE[3]); c.r(-17, -28, 34, 1, ORANGE[5]); c.r(-11, -18, 16, 28, MINT[2]); c.r(-11, -18, 16, 1, MINT[1]); c.r(-11, -18, 1, 28, MINT[1]); c.r(-9, -15, 12, 10, MINT[3]); c.r(-9, -2, 12, 11, MINT[3]); c.r(2, -3, 2, 3, GOLD[4]); c.el(-3, -10, 3, 3, INDIGO[0]); c.el(-3, -10, 1.6, 1.6, PINK[4]); c.glow(oval(-3, -10, 1.6, 1.6), PINK[4])
    c.line(10, -24, 10, 6, WOOD[4], 2); c.poly([(7, 4), (13, 4), (15, 10), (5, 10)], STRAW[3]); c.r(7, 3, 7, 2, RED[3]); c.r(-14, 10, 20, 2, STRAW[2]); c.r(-14, 10, 20, 1, STRAW[4]); c.light(-3, 14, 1.2)
@art('m_survey', 'moon', depth=14)                          # L-7's survey post: a lander that never left
def survey(c):
    feet(c, (-27, 27)); c.line(-22, -4, -28, 6, IRON[3], 2); c.line(22, -4, 28, 6, IRON[2], 2)
    b = polygon([(-27, 2), (-27, -13), (-19, -23), (19, -23), (27, -13), (27, 2)]); c.fill(b, GOLD[3]); r = random.Random(3)
    for _ in range(34): x, y = r.randint(-26, 22), r.randint(-22, 0); c.fill(b & polygon([(x, y), (x + r.randint(3, 7), y - 2), (x + 4, y + 4)]), GOLD[r.choice([2, 4, 4, 2])])
    c.fill(b & (XX > 19), GOLD[2]); c.r(-27, 1, 54, 4, IRON[2]); c.r(-27, 1, 54, 1, IRON[4]); m = polygon([(-15, -23), (-15, -36), (-10, -41), (10, -41), (15, -36), (15, -23)]); c.fill(m, WHITE[3]); c.fill(m & (XX < -9), WHITE[5]); c.fill(m & (XX > 9), WHITE[2]); c.r(-15, -25, 30, 2, WHITE[1])
    [c.poly(p, INDIGO[1]) or c.p(p[0][0] + 1, -34, BLUE[5]) for p in ([(-10, -36), (-3, -36), (-5, -29)], [(3, -36), (10, -36), (5, -29)])]; [c.glow(polygon(p)) for p in ([(-10, -36), (-3, -36), (-5, -29)], [(3, -36), (10, -36), (5, -29)])]
    hatch(c, 0, METAL, 14, 21); c.r(-9, 5, 18, 1, METAL[2]); [c.r(-8, y, 16, 2, METAL[4]) for y in (8,)]
    c.r(-25, -17, 1, 1, GOLD[1]); c.r(18, -52, 2, 13, IRON[3]); c.line(14, -39, 19, -42, IRON[2], 2); c.el(19, -52, 7, 5, WHITE[2]); c.el(18.6, -53, 6.4, 4.4, WHITE[4]); c.line(19, -52, 15, -57, IRON[2]); c.r(14, -59, 2, 2, RED[4]); c.light(0, 14, 2)
@art('m_cabinets', 'moon', depth=6)                         # forty-one years of weekly reports
def cabinets(c):
    for i, x in enumerate((-22, -7, 8)):
        c.box(x, -16, 14, 26, (SLATE, FOG, SLATE)[i], 5); [(c.r(x + 2, y, 10, 6, (SLATE, FOG, SLATE)[i][2]), c.r(x + 2, y, 10, 1, (SLATE, FOG, SLATE)[i][4]), c.r(x + 5, y + 2, 4, 2, GOLD[4])) for y in (-14, -6, 2)]
    c.r(9, 1, 12, 7, SLATE[4]); c.r(10, -1, 9, 3, WHITE[5]); c.r(11, -2, 9, 2, WHITE[4]); [c.r(-20 + d, -24 - i * 2, 11, 2, WHITE[5 - i % 2]) for i, d in enumerate((0, 1, -1, 1))]
for i, (w, h, n) in enumerate(((10, 14, 0), (8, 19, 1), (12, 10, 2))):                   # rocks with their numbers on
    def rock(c, w=w, h=h, n=n):
        from nature import stone
        stone(c, SLATE, 0, 8, w, h); stone(c, SLATE, -w * .7, 9, 4, 5); c.line(-1, 9, -1, 1, WOOD[2]) if n == 2 else None; c.r(-4, 2 - h // 3, 9, 6, CREAM[5]); c.r(-4, 7 - h // 3, 9, 1, CREAM[2]); c.m(-3, 3 - h // 3, ['x.x.xx.', 'xxx..x.', '..x.xx.'] if n == 1 else ['xx.x.x.', '.x.x.x.', 'xx.x.x.'], dict(x=INDIGO[1]))
    art(f'm_rock{i}', 'moon', depth=5)(rock)
@art('m_dish', 'moon', depth=16)                            # the great dish
def bigdish(c):
    c.box(-19, -6, 38, 16, FOG, 5); [c.r(x, -2, 7, 6, INDIGO[1]) or c.r(x + 1, -1, 2, 1, BLUE[4]) or c.glowr(x, -2, 7, 6, BLUE[4]) for x in (-15, 8)]; c.r(-5, -3, 10, 13, TEAL[2]); c.r(-5, -3, 10, 1, TEAL[4]); c.r(2, 3, 2, 2, GOLD[4])
    [c.line(x, -10, x * .3, -30, IRON[2], 3) or c.line(x - 1, -10, x * .3 - 1, -30, IRON[4]) for x in (-13, 13)]; c.line(-11, -14, 6, -24, IRON[3]); c.line(11, -14, -6, -24, IRON[2])
    a = -.5; u, v = (XX - 2) * math.cos(a) - (YY + 44) * math.sin(a), (XX - 2) * math.sin(a) + (YY + 44) * math.cos(a); d = lambda p, q, o=0: (u / p) ** 2 + ((v - o) / q) ** 2 <= 1
    c.fill(d(42, 24, 5), WHITE[1]); c.fill(d(42, 24, 3), WHITE[2]); c.fill(d(42, 22), WHITE[5]); c.fill(d(40, 20, .6), WHITE[3]); c.fill(d(40, 20, .6) & (u < 6) & (v < 8), WHITE[4]); c.fill(d(40, 20, .6) & (v < -9), WHITE[2])
    c.fill(d(40, 20, .6) & ((np.abs(((np.arctan2(v / .5, u) + 7) % .52) - .26) < .018) | (np.abs(np.sqrt((u / 40) ** 2 + (v / 20) ** 2) - .6) < .014)), WHITE[2])
    for x, y in ((-28, -44), (22, -68), (30, -36)): c.line(x, y, 6, -66, IRON[2], 2); c.line(x, y - 1, 6, -67, IRON[4])
    c.ball(6, -67, 4, 4, ORANGE); c.glow(oval(6, -67, 2, 2), GLOW['lamp'])
@art('m_rope', 'moon', depth=3)                             # the footprint, roped off
def rope(c):
    c.el(0, -3, 7, 3.4, SLATE[1]); c.el(0, -3.4, 6.4, 3, SLATE[2]); [c.r(-5 + i * 2, -5, 1, 4, SLATE[0]) for i in range(0, 5)]
    for x, y in ((-20, -3), (18, -3), (-20, 10), (18, 10)): c.r(x, y - 11, 2, 12, GOLD[3]); c.r(x, y - 11, 1, 12, GOLD[5]); c.r(x - 1, y + 1, 4, 1, GOLD[1]); c.ball(x + 1, y - 12, 2, 2, GOLD, False)
    for y in (-13, 0): c.curve([(-19, y + 1), (0, y + 9), (19, y + 1)], RED[3], 2); c.curve([(-19, y), (0, y + 8), (19, y)], RED[4])
@art('m_camera', 'moon', depth=3)
def camera(c):
    for x in (-7, 0, 7): c.line(0, -10, x, 9, WOOD[3 if x < 5 else 2], 2)
    c.box(-8, -23, 15, 12, DARKWOOD, 3); c.r(-10, -26, 3, 4, METAL[4]); c.r(7, -21, 5, 8, METAL[2]); c.r(7, -21, 5, 2, METAL[4]); c.r(11, -20, 2, 6, BLUE[3]); c.p(11, -20, BLUE[5]); c.poly([(-8, -22), (-13, -20), (-15, -8), (-7, -10)], INDIGO[1]); c.line(-8, -22, -13, -19, INDIGO[3])
@art('m_teatable', 'moon', depth=6)
def teatable(c):
    for x in (-21, 15): c.r(x, -13, 7, 12, PINK[3]); c.r(x, -13, 7, 1, PINK[5]); c.r(x, -2, 7, 3, PINK[2]); c.r(x, 1, 1, 7, METAL[2]); c.r(x + 6, 1, 1, 7, METAL[2])
    c.el(0, -3, 13, 5.4, WHITE[2]); c.el(0, -4, 13, 5.2, WHITE[5]); [c.fill(oval(0, -4, 13, 5.2) & ((XX + 40) % 6 < 2) & (YY > -3), RED[4])]; c.r(-1, 2, 3, 7, METAL[2]); c.r(-5, 8, 11, 2, METAL[1]); c.ball(-1, -9, 4, 3.4, BLUE); c.line(3, -9, 6, -11, BLUE[3], 2); c.r(-2, -13, 2, 2, BLUE[4]); [c.r(x, y, 3, 2, WHITE[4]) or c.p(x, y, WOOD[3]) for x, y in ((-9, -5), (7, -5), (3, -2))]
@art('m_deckchair', 'moon', depth=4)
def deckchair(c):
    c.line(-9, 8, 7, -13, WOOD[3], 2); c.line(9, 8, -7, -3, WOOD[2], 2); c.poly([(-8, 4), (4, -13), (11, -13), (-1, 4)], WHITE[5]); [c.poly([(-8 + i, 4), (4 + i, -13), (6 + i, -13), (-6 + i, 4)], TEAL[3]) for i in (0, 4)]; c.line(4, -14, 11, -14, WOOD[5]); c.line(-8, 5, 0, 5, WOOD[4])
@art('m_lamp', 'moon', depth=4)
def lamp(c): c.r(-1, -20, 3, 28, METAL[3]); c.r(-1, -20, 1, 28, METAL[5]); c.r(-4, 7, 9, 3, METAL[2]); c.r(-4, 7, 9, 1, METAL[4]); c.ball(.5, -24, 5, 5, CREAM); c.el(0, -25, 3, 3, GOLD[5]); c.r(-3, -20, 7, 1, METAL[1]); c.glow(oval(.5, -24, 5, 5), GLOW['lamp']); c.light(0, -18, 3, 'lamp')
@art('m_crawl', 'moon', depth=8)                            # a gap at the foot of a cliff
def crawl(c):
    from nature import stone
    stone(c, SLATE, -15, 8, 10, 22); stone(c, SLATE, 15, 8, 10, 24); stone(c, SLATE, 0, -8, 17, 14); m = (oval(0, -2, 9, 9) | rect(-9, -2, 18, 11)) & (YY < 9); c.fill(m, INK); c.fill(m & (YY > 4), INDIGO[0]); [c.p(x, y, WHITE[5]) for x, y in ((-3, -5), (3, -2), (0, 1), (-5, 1))]; c.glow(oval(0, -2, 1.5, 1.5), BLUE[4])
from nature import geode, dugout
art('lunariteBig', 'moon')(geode(INDIGO, SLATE)); art('lunariteBigDone', 'moon')(dugout(SLATE, INDIGO))
import machines, machines_space
from px import ART
@art('landingPadUp', 'camps', shadow=None)                  # the landing pad, for the tiles in front of the lander
def padup(c): t = C(); ART['landingPad']['fn'](t); c.put(t, 0, -24)
@art('m_prints', 'moon', depth=3)                           # Winnie's photographs, hung up to dry
def prints(c):
    for x in (-32, 30): c.r(x, -22, 2, 31, METAL[3]); c.r(x, -22, 1, 31, METAL[5])
    c.curve([(-31, -21), (0, -15), (31, -21)], WOOD[4])
    for i, x in enumerate((-26, -11, 4, 18)): c.r(x, -17, 11, 13, WHITE[5]); c.r(x + 9, -17, 2, 13, WHITE[3]); c.r(x + 1, -16, 9, 8, INDIGO[1]); c.el(x + 5.5, -12, 3, 3, BLUE[3]); c.p(x + 4 + i % 2, -13, GREEN[4]); c.p(x + 6, -12, WHITE[5]); c.r(x + 5, -19, 1, 3, RED[3])
