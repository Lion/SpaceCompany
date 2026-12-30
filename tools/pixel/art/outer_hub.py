"""The Galactic Hub: a round concourse with shops round it, a garden below, and a quarter for each of the five powers."""
from px import *
from hub import FAC, VIOL, CYAN, PLUM, CORL, BONEH, DUSK
from planets import ICE
from nature import stone, foliage
from seafront import word, FONT
from outer_camps import door, port
from outer_people import AMBER, PEARL, ROSEQ, SKY, RUST, NIGHT, CLAY

NEON = ramp('0c3a5a', '12688a', '1fa6c0', '4fdcee', 'a4f6ff', 'f0ffff'); PANEL = ramp('241c50', '382e74', '54489c', '7468b8', '9c90dc', 'd4ccf8'); SCRAP = ramp('341c30', '5c3038', '8c4c40', 'b06c50', 'd49870', 'f4c8a0'); JADE = ramp('123a40', '1c5a50', '2c8460', '54b078', '90d898', 'd8f8c8'); MARB = ramp('5a5470', '8c849c', 'bcb4c0', 'e4dcdc', 'f8f4ec', 'ffffff')
GLASS = ramp('1c2458', '2c4488', '4474b8', '74a8dc', 'b0dcf4', 'f0ffff'); LIMEQ = (190, 255, 130); CY = (125, 244, 255); WARM = (255, 200, 110)
FONT.setdefault('Q', '.a.a.aa.aaa..aa')
def box_(c, w, h, R, base=10, top=4): c.box(-w, base - h, 2 * w, h, R, top)
def neon(c, x, y, text, R=NEON, w=None, back=IRON):
    """A lit sign. It glows after hours."""
    n = w or len(text) * 4 + 7; c.r(x - n // 2, y - 2, n, 9, back[0]); c.r(x - n // 2, y - 2, n, 1, back[3]); c.r(x - n // 2, y + 6, n, 1, back[2]); word(c, x, y, text, R[4]); q = rect(x - n // 2, y, n, 5) & (c.a[..., 0] == R[4][0]) & (c.a[..., 1] == R[4][1]); c.glow(q, R[4])
def awning(c, x, y, w, A, B, h=8, s=6):
    for i in range(w): k = i // s; R = B if k % 2 else A; j = h + (2 if i % s in (2, 3) else 1 if i % s in (1, 4) else 0); c.r(x + i, y, 1, j, R[3]); c.r(x + i, y, 1, 2, R[4]); c.p(x + i, y + j - 1, R[2])
    c.r(x, y, w, 1, A[5])
def emblem(c, n, x, y, k=1): A, B, lit, pic = FAC[n]; [c.r(x + i * k, y + j * k, k, k, B[3 if ch == 'a' else 4]) for j, row in enumerate(pic) for i, ch in enumerate(row) if ch in 'ab']

# ================================================================ the concourse
def shop(name, wall, roof, sign, sR, dR, front, A=None, B=CREAM, h=36, extra=None):
    """A shop unit: a lit sign, an awning, a wide window with something in it, and a door."""
    @art(name, 'hubtown', depth=16)
    def f(c):
        box_(c, 33, h, wall, 10, 5); c.r(-33, 6, 66, 4, wall[1]); c.r(-33, 6, 66, 1, wall[4]); [c.r(x, 10 - h, 2, h - 4, wall[4 if x < 0 else 2]) for x in (-33, 31)]
        c.r(-36, 4 - h, 72, 5, roof[3]); c.r(-36, 4 - h, 72, 1, roof[5]); c.r(-36, 8 - h, 72, 1, roof[1]); neon(c, 0, 13 - h, sign, sR); c.r(-29, -9, 38, 15, INDIGO[0]); c.r(-30, -10, 40, 1, wall[5]); c.r(-30, 5, 40, 2, wall[5]); c.glowr(-29, -9, 38, 15, WARM); front(c)
        if A: awning(c, -32, -14, 44, A, B)
        door(c, 21, 10, 13, 21, dR); extra(c, 4 - h) if extra else None; c.light(-10, 12, 2.4); c.light(0, 14 - h, 2, '#%02x%02x%02x' % sR[4])
    return f
def f_noodle(c): [(c.poly([(x - 7, -2), (x + 7, -2), (x + 4, 5), (x - 4, 5)], RED[3]), c.r(x - 7, -2, 14, 1, RED[5]), c.curve([(x - 5, -3), (x, -7), (x + 5, -3)], STRAW[4], 2), c.p(x + 1, -4, WHITE[5]), c.p(x + 2, -4, GOLD[3])) for x in (-19, -1)]
def x_noodle(c, y): c.poly([(-15, y - 9), (15, y - 9), (9, y), (-9, y)], RED[3]); c.r(-15, y - 10, 30, 2, RED[5]); [c.curve([(-12 + i * 5, y - 10), (-10 + i * 5, y - 16 - i % 2 * 3), (-7 + i * 5, y - 10)], STRAW[4], 2) for i in range(5)]; c.line(6, y - 11, 19, y - 24, WOOD[4], 2); c.line(9, y - 11, 23, y - 22, WOOD[3], 2); c.smoke(-6, y - 20)
shop('hb_noodle', ramp('4a1c3c', '7c2c44', 'a83c48', 'd05c50', 'f08c68', 'ffc49c'), CREAM, 'NOODLES', GOLD, TEAL, f_noodle, RED, CREAM, extra=x_noodle)
def f_tea(c): [(c.ball(x, 1, 5, 4, R), c.r(x + 5, -1, 3, 2, R[3]), c.r(x - 1, -5, 2, 2, R[4])) for x, R in ((-22, PINK), (-8, TEAL), (4, GOLD))]
def x_tea(c, y): c.ball(0, y - 9, 13, 9, ROSEQ); c.curve([(12, y - 7), (19, y - 9), (20, y - 17)], ROSEQ[3], 4); c.curve([(-12, y - 14), (-22, y - 12), (-12, y - 4)], ROSEQ[3], 3); c.r(-6, y - 19, 12, 3, ROSEQ[4]); c.ball(0, y - 21, 2.4, 2.4, GOLD); c.smoke(21, y - 20)
shop('hb_tea', ramp('4a3470', '6c509c', '9474c4', 'bca0e0', 'dcc8f4', 'f8f0ff'), ROSEQ, 'TEA', ROSEQ, BLUE, f_tea, PURPLE, CREAM, extra=x_tea)
def f_barber(c): c.r(-24, -7, 11, 12, GLASS[3]); c.line(-22, 2, -15, -6, GLASS[5], 2); c.r(-6, -3, 9, 7, RED[3]); c.r(-6, -8, 3, 6, RED[4]); c.r(-3, 4, 3, 2, METAL[3])
def x_barber(c, y):
    c.r(-31, -8, 6, 14, WHITE[5]); [c.line(-31, -4 + i * 5, -26, -8 + i * 5, (RED if i % 2 else BLUE)[3], 2) for i in range(3)]; c.r(-32, -10, 8, 2, GOLD[4]); c.r(-32, 6, 8, 2, GOLD[4])
    for s in (-1, 1): c.line(s * 2, y - 3, s * 12, y - 18, METAL[4], 3); c.el(-s * 5, y, 4, 4, RED[3]); c.el(-s * 5, y, 2, 2, IRON[1])
shop('hb_barber', ramp('1c4860', '2c6c80', '48949c', '78bcb8', 'a8dcd0', 'e4fcf0'), CREAM, 'BARBER', NEON, RED, f_barber, BLUE, WHITE, extra=x_barber)
def f_clinic(c): c.r(-26, -7, 32, 12, WHITE[4]); c.r(-24, 0, 20, 5, TEAL[4]); c.r(-24, -3, 7, 4, WHITE[5]); [c.r(x, -5, 3, 5, R[3]) for x, R in ((-3, RED), (1, GOLD))]
def x_clinic(c, y): c.r(-12, y - 22, 25, 22, WHITE[5]); c.r(-12, y - 22, 25, 1, WHITE[3]); c.r(9, y - 21, 4, 21, WHITE[3]); c.r(-3, y - 19, 7, 16, RED[3]); c.r(-8, y - 14, 17, 6, RED[3]); c.glowr(-3, y - 19, 7, 16, RED[4]); c.glowr(-8, y - 14, 17, 6, RED[4])
shop('hb_clinic', WHITE, TEAL, 'CLINIC', TEAL, TEAL, f_clinic, None, extra=x_clinic)
def f_lost(c): c.poly([(-26, 5), (-19, -8), (-12, 5)], TEAL[3]); c.line(-19, -8, -19, 5, WOOD[3]); c.r(-9, -1, 6, 6, RED[3]); c.r(-10, 3, 8, 2, RED[2]); c.el(3, 0, 4, 4, GOLD[4]); c.el(3, 0, 2.4, 2.4, INDIGO[0]); c.ball(-14, 3, 2, 2, PINK)
def x_lost(c, y): c.r(-9, y - 5, 5, 5, VIOL[3]); c.poly([(-13, y - 20), (-13, y - 27), (-9, y - 21), (4, y - 21), (8, y - 27), (8, y - 20), (5, y - 5), (-10, y - 5)], VIOL[3]); c.r(-10, y - 17, 4, 5, CYAN[4]); c.r(1, y - 17, 4, 5, CYAN[4]); c.r(-9, y - 17, 2, 5, INK); c.r(2, y - 17, 2, 5, INK); c.glowr(-10, y - 17, 4, 5, CY); c.glowr(1, y - 17, 4, 5, CY); c.r(-3, y - 10, 2, 1, PINK[4])
shop('hb_lost', VIOL, CYAN, 'LOST PROPERTY', CYAN, INDIGO, f_lost, None, extra=x_lost)
def f_lugg(c): [(c.r(x, y, w, h, R[3]), c.r(x, y, w, 1, R[5]), c.r(x + w // 2 - 2, y - 2, 4, 2, R[1])) for x, y, w, h, R in ((-27, -3, 13, 8, WOOD), (-12, -1, 9, 6, RED), (-1, -4, 9, 9, TEAL), (-26, -8, 9, 5, GREEN))]
shop('hb_luggage', ramp('1c3c48', '2c5c50', '447c58', '6ca06c', '9cc888', 'dcf0b8'), GOLD, 'LEFT LUGGAGE', GOLD, WOOD, f_lugg, GREEN, CREAM)
@art('hb_snooze', 'hubtown', depth=16)
def snooze(c):
    """The Snooze: a hotel of drawers. One is always open, for whoever's saying goodnight."""
    box_(c, 44, 66, PANEL, 10, 5); c.r(-47, -60, 94, 5, PINK[3]); c.r(-47, -60, 94, 1, PINK[5]); neon(c, 0, -51, 'THE SNOOZE', ROSEQ, 60)
    for j in range(3):
        for i in range(4 if j < 2 else 3): x, y = -40 + i * 21, -40 + j * 16; R = (TEAL, PURPLE, BLUE, ROSEQ)[(i + j * 3) % 4]; c.r(x, y, 18, 13, R[3]); c.r(x, y, 18, 1, R[5]); c.r(x, y + 12, 18, 1, R[1]); c.r(x + 12, y + 5, 3, 3, GOLD[4]); c.el(x + 6, y + 6, 3.6, 3.6, INDIGO[0]); (c.el(x + 6, y + 6, 2.8, 2.8, AMBER[4]), c.glow(oval(x + 6, y + 6, 2.8, 2.8), WARM)) if (i * 2 + j) % 3 else None
    c.r(-19, -22, 18, 11, CREAM[4]); c.r(-19, -22, 18, 3, WHITE[5]); c.r(-21, -13, 22, 6, PINK[3]); c.r(-21, -13, 22, 1, PINK[5]); c.r(-12, -10, 4, 2, GOLD[4]); c.r(-16, -20, 8, 4, WHITE[4]); door(c, 32, 10, 14, 23, INDIGO); c.m(-4, -73, ['aaaa', '..a.', '.a..', 'aaaa'], dict(a=ROSEQ[4])); c.m(3, -80, ['aaaaa', '...a.', '..a..', '.a...', 'aaaaa'], dict(a=ROSEQ[5])); c.light(0, -50, 3, '#ffc4d4'); c.light(32, 12, 2)
@art('hb_bar', 'hubtown', depth=18)
def bar(c):
    """The Long Way Round: a saucer that came in for a drink and never left."""
    c.r(-38, -18, 76, 28, WOOD[2]); c.planks(-37, -17, 74, 26, WOOD, 8, 4); [c.r(x, -13, 15, 13, INDIGO[0]) or c.r(x, -13, 15, 13, AMBER[3]) or c.r(x, -13, 15, 3, AMBER[2]) or c.r(x + 7, -13, 1, 13, WOOD[1]) or c.glowr(x, -13, 15, 13, WARM) for x in (-33, 18)]; [(c.r(x, -6, 3, 6, WOOD[0]), c.el(x + 1.5, -7, 2, 2, WOOD[0])) for x in (-30, -24, 21, 28)]
    c.el(0, -21, 49, 12, METAL[1]); c.el(0, -24, 49, 11, METAL[3]); c.fill(oval(0, -24, 49, 11) & (XX < -6) & ~oval(3, -22, 48, 11), METAL[5]); c.ball(0, -29, 24, 13, NEON); c.fill(oval(0, -29, 24, 13) & (YY > -26), NEON[2]); [(c.el(math.cos(a) * 41, -23 + math.sin(a) * 7, 2.6, 2, (GOLD, ROSEQ)[i % 2][4]), c.glow(oval(math.cos(a) * 41, -23 + math.sin(a) * 7, 2.6, 2), (GOLD, ROSEQ)[i % 2][4])) for i, a in enumerate(np.linspace(.12, math.pi - .12, 9))]
    door(c, 0, 10, 18, 20, RED); neon(c, 0, -52, 'THE LONG WAY ROUND', AMBER, 82); c.line(-30, -45, -22, -33, IRON[3], 2); c.line(30, -45, 22, -33, IRON[3], 2); c.light(0, -48, 3, '#ffe088'); c.light(-24, 10, 2.4); c.light(24, 10, 2.4)
@art('hb_queueoffice', 'hubtown', depth=12)
def qoff(c): box_(c, 22, 34, RED, 10, 5); c.r(-17, -14, 34, 14, INDIGO[0]); c.r(-17, -14, 34, 1, GOLD[4]); c.glowr(-17, -13, 34, 13, WARM); [c.r(x, -13, 1, 13, GOLD[3]) for x in range(-13, 16, 5)]; c.r(-20, 0, 40, 3, GOLD[3]); c.r(-20, 0, 40, 1, GOLD[5]); c.r(-26, -30, 52, 6, WHITE[4]); c.r(-26, -30, 52, 1, WHITE[5]); word(c, 0, -29, 'NEXT', RED[2]); c.box(-9, -45, 18, 12, IRON, 0); c.m(-6, -42, ['aaa.aa.aa', '..a.a..a.', '.aa.aa.aa', '..a..a..a', 'aaa.aa.aa'], dict(a=RED[4])); c.glowr(-6, -42, 9, 5, RED[4])
@art('hb_announce', 'hubtown', depth=12)
def ann(c):
    """The Announcer's Box, on its pole, with four horns, none of them any use."""
    c.r(-4, -34, 9, 44, IRON[2]); c.r(-4, -34, 3, 44, IRON[4]); c.r(-10, 7, 21, 3, IRON[3]); c.box(-19, -62, 39, 27, TEAL, 5); c.r(-15, -57, 31, 13, GLASS[2]); c.poly([(-15, -44), (-6, -57), (2, -57), (-7, -44)], GLASS[4]); c.glowr(-15, -57, 31, 13, WARM); [c.r(x, -57, 1, 13, TEAL[4]) for x in (-5, 5)]; c.r(-22, -36, 45, 3, TEAL[4])
    for s in (-1, 1):
        for y in (-58, -44): c.poly([(s * 20, y + 2), (s * 31, y - 4), (s * 31, y + 11), (s * 20, y + 5)], GOLD[3 if s < 0 else 2]); c.el(s * 31, y + 3.5, 2.6, 7.6, GOLD[4]); c.el(s * 31.4, y + 3.5, 1.4, 5.4, GOLD[0])
    c.ball(0, -71, 3, 4, RED); c.glow(oval(0, -71, 3, 4), RED[4]); [c.r(-7, y, 3, 1, METAL[4]) or c.r(5, y, 3, 1, METAL[4]) for y in range(-30, 6, 5)]
@art('hb_board', 'hubtown', 6, depth=6)
def board(c, f):
    """Departures. Everything is either boarding or a small mystery."""
    [c.r(x, -20, 4, 29, IRON[2 + (x < 0)]) for x in (-33, 29)]; c.r(-42, -52, 84, 38, IRON[1]); c.r(-42, -52, 84, 2, IRON[4]); c.r(-40, -49, 80, 32, INDIGO[0]); c.r(-40, -49, 80, 7, GOLD[3]); word(c, 0, -48, 'DEPARTURES', IRON[0]); r = random.Random(4)
    for j in range(4):
        y = -39 + j * 5; k = (NEON, AMBER, NEON, CORL)[j]; x = -37
        for n in (r.randint(5, 8), 2, r.randint(6, 9)): 
            for i in range(n): c.r(x, y, 2, 3, k[3 if (i * 7 + j) % 3 else 4]); x += 3
            x += 5
        if j == f % 4 and f < 5: c.r(-38, y - 1, 76, 5, k[1]); [c.r(-37 + i * 3, y + (i + f) % 3, 2, 1, k[4]) for i in range(24)]
    c.glowr(-40, -41, 80, 24, NEON[3]); c.light(0, -10, 3, '#4fdcee')
@art('hb_fountain', 'hubtown', 8, depth=12)
def fountain(c, f):
    """A fountain of light: five colours going up, one coming down."""
    c.el(0, 5, 44, 15, MARB[1]); c.el(0, 2, 44, 15, MARB[3]); c.fill(oval(0, 2, 44, 15) & (XX < -8), MARB[4]); c.el(0, 0, 39, 12, MARB[1]); c.el(0, 1, 38, 11, VIOL[1]); w = oval(0, 1, 38, 11)
    for i in range(3): q = ((i * 3 + f) % 9 + 1) / 9; e = oval(0, 0, 38 * q, 11 * q) & ~oval(0, 0, 38 * q - 2, 11 * q - 1) & w; c.fill(e, VIOL[3 if i % 2 else 2])
    c.tube(-6, -16, 13, 18, MARB); c.el(0, -16, 16, 5, MARB[2]); c.el(0, -18, 16, 4.6, MARB[5]); c.el(0, -18, 13, 3, NEON[2])
    for k, R in enumerate((CORL, AMBER, JADE, ICE, PLUM)):
        a = (k - 2) * 11
        for i in range(9): t = ((i * 2 + f + k * 3) % 18) / 18; x = a * (t * 2.0); y = -18 - 44 * t * (1 - t) * 2.4 + t * t * 16; c.r(round(x) - 1, round(y) - 1, 3 if i % 3 else 2, 3 if i % 3 else 2, R[4 if i % 2 else 5]); c.glowr(round(x) - 1, round(y) - 1, 3, 3, R[4])
    c.ball(0, -21, 4, 4, NEON); c.glow(oval(0, -21, 4, 4) | w, CY); c.light(0, -16, 5, '#a4f6ff')
@art('hb_stargate', 'hubtown', 6, depth=14)
def gate(c, f):
    """Arrivals. Every Stargate in the galaxy comes out here."""
    o = lambda r: oval(0, -44, r, r); c.fill(o(47), PANEL[1]); c.fill(o(46), PANEL[4]); c.fill(o(46) & (XX + YY > -40), PANEL[2]); c.fill(o(39), PANEL[1]); d = np.hypot(XX + .5, YY + 44.5); th = np.arctan2(YY + 44.5, XX + .5); s = np.sin(th * 3 + d * .24 - f * math.pi / 3)
    c.fill(o(37), VIOL[1]); c.fill(o(37) & (s > -.2), VIOL[2]); c.fill(o(37) & (s > .45), NEON[2]); c.fill(o(37) & (s > .82), NEON[4]); c.fill(o(12), NEON[3]); c.fill(o(7), NEON[5]); c.glow(o(37), (150, 160, 255))
    for i in range(8): a = i * math.pi / 4 + .39; x, y = math.cos(a) * 42.5, -44 + math.sin(a) * 42.5; c.ball(x, y, 4, 4, GOLD); c.el(x, y, 2, 2, NEON[4 if (i + f) % 3 else 5]); c.glow(oval(x, y, 2, 2), CY)
    for j in range(3): c.r(-34 - j * 5, -4 + j * 5, 68 + j * 10, 5, PANEL[4]); c.r(-34 - j * 5, -4 + j * 5, 68 + j * 10, 1, PANEL[5]); c.r(-34 - j * 5, j * 5, 68 + j * 10, 1, PANEL[1])
    c.light(0, -30, 7, '#8f9cff')
@art('hb_lamp', 'hubtown', depth=4)
def lamp(c): c.r(-1, -34, 3, 42, PANEL[2]); c.r(-1, -34, 1, 42, PANEL[4]); c.r(-5, 7, 11, 3, PANEL[3]); c.r(-5, 7, 11, 1, PANEL[5]); c.curve([(0, -34), (2, -44), (9, -41)], PANEL[3], 2); c.ball(9, -36, 5, 5, NEON); c.glow(oval(9, -36, 5, 5), CY); c.r(6, -42, 7, 2, PANEL[4]); c.light(8, -26, 4, '#a4f6ff')
@art('hb_bench', 'hubtown', depth=4)
def bench(c): c.r(-19, -8, 38, 5, NEON[2]); c.r(-19, -8, 38, 1, NEON[4]); c.r(-20, -1, 40, 5, PANEL[4]); c.r(-20, -1, 40, 1, PANEL[5]); c.r(-20, 3, 40, 1, PANEL[1]); [c.r(x, 4, 4, 6, PANEL[2]) for x in (-15, 11)]; [c.r(x, -4, 2, 4, PANEL[2]) for x in (-13, 11)]
@art('hb_rope', 'hubtown', depth=3)
def rope(c): [(c.r(x, -11, 3, 19, GOLD[3]), c.r(x, -11, 1, 19, GOLD[5]), c.ball(x + 1.5, -13, 2.6, 2.6, GOLD, False), c.r(x - 2, 7, 7, 3, GOLD[2])) for x in (-19, 16)]; c.curve([(-17, -10), (0, 5), (17, -10)], RED[3], 3); c.curve([(-17, -11), (0, 4), (17, -11)], RED[4])
@art('hb_trolley', 'hubtown', depth=5)
def trolley(c): c.r(-18, 4, 34, 3, METAL[3]); c.r(-18, 4, 34, 1, METAL[5]); [c.el(x, 8, 2.6, 2.6, IRON[1]) for x in (-13, 11)]; c.line(16, 4, 20, -16, METAL[3], 2); c.box(-17, -8, 17, 12, WOOD, 3); c.r(-10, -11, 3, 15, GOLD[3]); c.box(2, -3, 12, 7, RED, 3); c.box(-12, -18, 13, 7, TEAL, 3); c.r(-7, -22, 4, 2, TEAL[1])
@art('hb_starmap', 'hubtown', 4, depth=6)
def starmap(c, f):
    """The galaxy, on a table. You're the small dot near the edge."""
    c.box(-22, 0, 45, 10, PANEL, 4); c.poly([(-22, -4), (23, -4), (36, -34), (-35, -34)], VIOL[1]); c.poly([(-22, -4), (23, -4), (35, -32), (-34, -32)], VIOL[0]); r = random.Random(8)
    for i in range(110): t = r.random(); a = t * 6 + (i % 2) * math.pi + r.gauss(0, .2); x, y = math.cos(a) * 26 * t, -19 + math.sin(a) * 11 * t; c.p(round(x), round(y), (ROSEQ if t < .3 else NEON if i % 3 else AMBER)[4])
    c.el(0, -19, 4, 2.4, AMBER[5]); c.r(19, -12, 2, 2, RED[4] if f % 4 < 2 else WHITE[5]); c.glow(polygon([(-22, -4), (23, -4), (35, -32), (-34, -32)]) & (c.a[..., 1] > 140), CY); c.light(0, -14, 3, '#a4f6ff')
@art('hb_umbrella', 'hubtown', depth=3)
def umb(c): c.box(-6, 0, 13, 9, METAL, 3); c.line(0, -1, 4, -22, WOOD[3], 2); c.poly([(1, -2), (-2, -17), (4, -21), (7, -16), (4, -2)], ORANGE[3]); c.line(1, -4, 2, -18, ORANGE[5]); c.line(4, -4, 5, -17, ORANGE[1]); c.curve([(4, -22), (5, -28), (10, -25)], WOOD[4], 2)
def crate(R, n): 
    def f(c): c.box(-11, -7, 23, 16, R, 6); c.r(-11, 0, 23, 2, R[1]); c.r(-6, -7, 2, 16, R[4]); c.r(5, -7, 2, 16, R[4])
    return f
art('hb_crate', 'hubtown', depth=5)(crate(CLAY, 'X')); art('hb_crate2', 'hubtown', depth=5)(crate(PLUM, 'X'))
@art('hb_stack', 'hubtown', depth=8)
def stack(c): [(c.box(x, y, 21, 15, R, 5), c.r(x + 9, y, 3, 15, R[4]), c.r(x + 2, y + 6, 5, 4, CREAM[4])) for x, y, R in ((-22, -23, CLAY), (-10, -5, RUST), (-32, -5, CLAY), (12, -5, PLUM), (0, -23, PLUM))]
@art('hb_arcade', 'hubtown', depth=5)
def vend(c): c.box(-12, -31, 25, 41, GOLD, 4); c.r(-9, -27, 15, 23, INDIGO[0]); [c.r(-8 + i * 5, -25 + j * 7, 3, 5, (RED, TEAL, ROSEQ, LEAF)[(i + j) % 4][3 + (i == 0)]) for i in range(3) for j in range(3)]; c.glowr(-9, -27, 15, 23, WARM); c.r(8, -22, 3, 6, IRON[2]); c.r(8, -14, 3, 2, RED[4]); c.r(-8, 1, 16, 5, IRON[1]); c.light(0, 2, 2)

@art('hb_lodge', 'hubtown', depth=12)
def lodge(c):
    """The Lamp Room: round, warm, and nearly all window."""
    c.tube(-19, -24, 38, 34, PLUM); c.r(-15, -18, 30, 13, AMBER[3]); c.r(-15, -18, 30, 3, AMBER[2]); [c.r(x, -18, 1, 13, PLUM[1]) for x in (-8, 0, 7)]; [c.ball(x, -11, 2.4, 2.4, NEON, False) for x in (-12, -4, 4, 12)]; c.glowr(-15, -18, 30, 13, WARM); c.el(0, -24, 23, 7, GOLD[2]); c.dome(0, -25, 22, 17, INDIGO); c.r(-22, -26, 44, 2, GOLD[4]); c.ball(0, -45, 5, 5, AMBER); c.glow(oval(0, -45, 5, 5), WARM); door(c, 9, 10, 11, 13, GOLD, False); c.light(0, -8, 4)
@art('hb_fireproof', 'hubtown', depth=12)
def fproof(c):
    """The Fireproof Room, and its two buckets."""
    c.stones(-20, -26, 40, 36, STONE, 9, 5, 7); c.r(-23, -30, 46, 5, IRON[3]); c.r(-23, -30, 46, 1, IRON[5]); c.tube(8, -46, 8, 16, IRON); c.smoke(12, -48); c.r(-15, -19, 13, 10, IRON[1]); c.r(-14, -18, 11, 8, ORANGE[4]); [c.r(x, -18, 1, 8, IRON[1]) for x in (-11, -7)]; c.glowr(-14, -18, 11, 8, WARM); door(c, 8, 10, 12, 21, RED, False); [(c.poly([(x - 4, 3), (x + 4, 3), (x + 3, 10), (x - 3, 10)], RED[3]), c.r(x - 4, 2, 8, 1, METAL[5])) for x in (-15, -6)]; c.light(6, 13, 2)

@art('hb_planter', 'hubtown', depth=6)
def planter(c): c.tube(-10, -3, 21, 13, MARB); c.el(.5, -3, 10.5, 3.4, WOOD[1]); c.r(-10, 3, 21, 2, NEON[3]); c.glowr(-10, 3, 21, 2, CY); c.curve([(0, -3), (-2, -10), (1, -17)], WOOD[3], 3); foliage(c, [(-6, -19, 8, 7), (7, -20, 8, 7), (0, -26, 10, 8)], TEAL, 4); [(c.r(x, y, 2, 2, ROSEQ[4]), c.glowr(x, y, 2, 2, ROSEQ[4])) for x, y in ((-8, -22), (3, -29), (8, -18), (-2, -17))]

# ---- the Slow Garden
def gtree(R, T, seed):
    def f(c): c.curve([(0, 9), (-4, -6), (2, -20)], T[2], 5); c.curve([(-1, 9), (-5, -6), (1, -20)], T[4], 2); c.curve([(0, -10), (9, -16), (13, -24)], T[2], 3); foliage(c, [(-10, -28, 11, 9), (12, -30, 11, 9), (0, -38, 15, 12), (2, -24, 12, 7)], R, seed); r = random.Random(seed); [(c.r(x, y, 2, 2, AMBER[5]), c.glowr(x, y, 2, 2, AMBER[4])) for x, y in [(r.randint(-15, 15), r.randint(-44, -22)) for _ in range(7)]]
    return f
art('hb_tree0', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(TEAL, WOOD, 3)); art('hb_tree1', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(PURPLE[:1] + ROSEQ[1:], DARKWOOD, 5)); art('hb_tree2', 'hubtown', shadow=('oval', 6, 8, 17, 6))(gtree(LEAF, WOOD, 8))
def bed(A, B, s):
    def f(c): r = random.Random(s); c.el(0, 4, 17, 7, LEAF[1]); [c.m(x, y, ['ab', 'b.'], dict(a=LEAF[4], b=LEAF[2])) for x, y in [(r.randint(-15, 12), r.randint(-1, 8)) for _ in range(22)]]; [(c.r(x, y + 3, 1, 3, LEAF[2]), c.m(x - 1, y, ['.a.', 'aba', '.a.'], dict(a=R[4], b=GOLD[4]))) for x, y, R in [(r.randint(-14, 13), r.randint(-6, 5), A if r.random() < .5 else B) for _ in range(12)]]
    return f
art('hb_bedA', 'hubtown', outline=False, shadow=None)(bed(ROSEQ, WHITE, 1)); art('hb_bedB', 'hubtown', outline=False, shadow=None)(bed(SKY, PURPLE, 2)); art('hb_bedC', 'hubtown', outline=False, shadow=None)(bed(AMBER, RED, 3))
@art('hb_pond', 'hubtown', 4, shadow=None)
def pond(c, f):
    c.el(0, 2, 58, 21, STONE[1]); c.el(0, 0, 58, 21, STONE[3]); [c.ball(math.cos(a) * 54, math.sin(a) * 18.6, 6, 4, STONE, False) for a in np.arange(22) * math.pi / 11]; c.el(0, 0, 50, 16, NIGHT[1]); c.el(0, 1.4, 49, 15, NIGHT[2]); c.fill(oval(8, 4, 34, 9), NIGHT[3]); r = random.Random(2); w = oval(0, 1, 49, 15)
    for i in range(16): x, y = r.randint(-40, 40), r.randint(-11, 12); (c.p(x, y, WHITE[5]) if (i + f) % 4 else c.r(x - 1, y, 3, 1, NIGHT[5])) if w[y + OY, x + OX] else None      # it's space you can see in it
    for x, y in ((-26, -4), (22, 6), (30, -5)): c.el(x, y, 7, 3.4, JADE[2]); c.el(x - .5, y - .6, 6, 2.8, JADE[4]); c.poly([(x, y), (x + 7, y - 2), (x + 7, y + 1)], NIGHT[2])
    c.m(-29, -10, ['..a..', 'a.a.a', 'aabaa', '.aba.'], dict(a=ROSEQ[4], b=GOLD[4])); c.glow(w, (120, 140, 255))
@art('hb_shed', 'hubtown', depth=14)
def shed(c): c.box(-21, -20, 42, 30, JADE, 0); [(c.r(x, -17, 10, 17, GLASS[3]), c.line(x + 1, -4, x + 8, -15, GLASS[5], 2), c.glowr(x, -17, 10, 17, WARM)) for x in (-18, 8)]; m = polygon([(-26, -19), (0, -40), (26, -19)]); c.fill(m, GLASS[3]); c.fill(m & (XX > 0), GLASS[2]); [c.line(0, -40, x, -19, JADE[4]) for x in (-26, -13, 0, 13, 26)]; c.r(-26, -20, 52, 2, JADE[4]); door(c, 0, 10, 13, 22, WOOD); [(c.poly([(x - 4, 3), (x + 4, 3), (x + 3, 9), (x - 3, 9)], CLAY[3]), c.ball(x, 0, 4, 4, R, False)) for x, R in ((-15, ROSEQ), (15, AMBER))]; c.light(0, 14, 2)

# ================================================================ the Carnelian Resistance: scrap, bunting and folding chairs
def patch(c, x, y, w, h, seed):
    """A wall made of what there was."""
    r = random.Random(seed); Q = (SCRAP, RUST, METAL, RED, CLAY); i = 0
    while i < w:
        n = min(r.randint(9, 15), w - i); j = 0
        while j < h: k = min(r.randint(8, 14), h - j); R = Q[r.choice([0, 0, 1, 1, 2, 3, 4])]; c.r(x + i, y + j, n, k, R[3]); c.r(x + i, y + j, n, 1, R[4]); c.r(x + i, y + j + k - 1, n, 1, R[1]); c.r(x + i + n - 1, y + j, 1, k, R[2]); c.p(x + i + 1, y + j + 2, R[5]); c.p(x + i + n - 3, y + j + 2, R[1]); j += k
        i += n
def bunting(c, x0, y0, x1, y1, sag=6):
    c.curve([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2), (x1, y1)], CREAM[4]); n = max(3, int((x1 - x0) // 9))
    for i in range(n): t = (i + .5) / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + 4 * sag * t * (1 - t); c.poly([(x - 3, y), (x + 3, y), (x, y + 6)], (RED, GOLD, CREAM)[i % 3][3 if i % 3 < 2 else 4])
@art('hb_meeting', 'hubtown', depth=22)
def meeting(c):
    patch(c, -48, -36, 96, 46, 3); c.dim(rect(-48, -36, 96, 4), .7); a = [(-54, -34), (-54, -44), (-30, -60), (0, -66), (30, -60), (54, -44), (54, -34)]; c.poly(a, RED[3]); c.poly([(0, -66), (30, -60), (54, -44), (54, -34), (4, -34)], RED[2]); [c.line(x * .55, -64 + abs(x) * .1, x, -35, RED[1]) for x in range(-48, 50, 12)]; c.line(-54, -44, -30, -60, RED[5], 2); c.line(-30, -60, 0, -66, RED[5], 2); c.r(-54, -36, 108, 3, RED[1])
    c.r(-20, -34, 40, 11, CREAM[4]); word(c, 0, -31, 'MEETING', RED[2]); m = rect(-13, -19, 27, 29); c.r(-16, -22, 33, 32, WOOD[1]); c.fill(m, WOOD[3]); c.r(-13, -19, 27, 1, WOOD[5]); c.r(0, -19, 1, 29, WOOD[1]); [c.r(x, -6, 2, 5, GOLD[4]) for x in (-3, 2)]; [(c.r(x, -17, 17, 14, WOOD[1]), c.r(x + 1, -16, 15, 12, AMBER[3]), c.r(x + 8, -16, 1, 12, WOOD[1]), c.glowr(x + 1, -16, 15, 12, WARM)) for x in (-39, 23)]
    c.r(-1, -92, 3, 28, WOOD[3]); c.poly([(2, -92), (30, -89), (26, -82), (31, -75), (2, -73)], RED[3]); c.poly([(2, -92), (12, -91), (12, -74), (2, -73)], RED[4]); emblem(c, 'carnelian', 9, -87); bunting(c, -52, -33, -15, -30, 4); bunting(c, 17, -30, 52, -33, 4); [(c.r(x, 0, 2, 10, WOOD[4]), c.r(x + 5, 3, 2, 7, WOOD[4]), c.r(x, 3, 7, 2, WOOD[5])) for x in (36, 44)]; c.light(0, 14, 3); c.light(-30, 6, 2)
def bunk(name, n, R, seed):
    @art(name, 'hubtown', depth=16)
    def f(c): patch(c, -30, -34, 60, 44, seed); c.dim(rect(-30, -34, 60, 4), .7); c.poly([(-35, -32), (-31, -42), (33, -48), (36, -36)], R[3]); [c.line(x, -42 - x * .09 - 1, x + 1, -33, R[1]) for x in range(-26, 34, 8)]; c.line(-31, -42, 33, -48, R[5], 2); door(c, -11, 10, 13, 21, R); c.r(8, -13, 14, 12, WOOD[1]); c.r(9, -12, 12, 10, AMBER[3]); c.glowr(9, -12, 12, 10, WARM); c.r(9, -12, 5, 10, CREAM[4]); c.r(8, -30, 15, 11, CREAM[4]); word(c, 15, -28, n, RED[2]); c.tube(19, -60, 5, 14, METAL); c.smoke(21, -63); c.r(-26, -26, 9, 7, WOOD[1]); c.r(-25, -25, 7, 5, AMBER[3]); c.glowr(-25, -25, 7, 5, WARM); c.light(-8, 14, 2)
bunk('hb_bunk1', 'I', GOLD, 5); bunk('hb_bunk2', 'II', TEAL, 9)
@art('hb_press', 'hubtown', depth=16)
def press(c):
    patch(c, -32, -30, 64, 40, 14); c.poly([(-37, -28), (-28, -45), (28, -45), (37, -28)], INDIGO[2]); c.poly([(-28, -45), (28, -45), (30, -41), (-30, -41)], INDIGO[4]); c.r(-37, -29, 74, 2, INDIGO[0]); c.r(-22, -40, 44, 10, CREAM[5]); word(c, 0, -38, 'PRITN', RED[3]); door(c, 21, 10, 13, 21, INDIGO); c.r(-28, -17, 38, 20, INDIGO[0]); c.r(-29, -18, 40, 1, CREAM[4]); c.glowr(-28, -17, 38, 20, WARM); c.el(-15, -7, 7, 7, IRON[3]); c.el(-15, -7, 3, 3, IRON[1]); c.el(-3, -4, 5, 5, IRON[3]); c.r(-24, -1, 32, 3, IRON[2]); c.r(2, -14, 7, 9, CREAM[5]); [c.r(3, y, 5, 1, RED[3]) for y in (-12, -10, -8)]; [c.r(x, y, 8, 10, (RED, CREAM, GOLD)[i % 3][3 + (i % 3 == 1)]) for i, (x, y) in enumerate(((-30, -28), (9, -27)))]; c.light(-8, 10, 2)
@art('hb_barricade', 'hubtown', depth=8)
def barr(c): 
    for x0, y0, x1, y1, R in ((-32, 6, 22, -14, WOOD), (-24, -16, 30, 4, CLAY), (-34, -4, 8, 8, WOOD)): c.line(x0, y0, x1, y1, R[2], 5); c.line(x0, y0 - 2, x1, y1 - 2, R[4], 1)
    c.box(-13, -10, 18, 17, SCRAP, 4); c.r(14, -9, 13, 3, WOOD[4]); c.r(15, -19, 2, 27, WOOD[3]); c.r(25, -9, 2, 17, WOOD[3]); c.r(15, -19, 12, 2, WOOD[4]); c.el(-24, 4, 7, 6, IRON[1]); c.el(-24, 4, 3.4, 3, IRON[3]); c.r(-4, -34, 2, 25, WOOD[4]); c.poly([(-2, -34), (14, -31), (-2, -25)], RED[3])
@art('hb_catapult', 'hubtown', depth=10)
def cat_(c):
    """A siege engine in slippers, loaded with a cushion."""
    c.r(-32, -4, 64, 6, WOOD[3]); c.r(-32, -4, 64, 1, WOOD[5]); [(c.el(x, 3, 8, 7, WOOD[1]), c.el(x, 3, 6, 5.2, WOOD[3]), c.el(x, 3, 2, 2, IRON[2]), c.el(x, 8.6, 8, 3, ROSEQ[3]), c.el(x - 3, 7.6, 3, 1.4, ROSEQ[5])) for x in (-22, 21)]; c.line(-2, -2, 5, -30, WOOD[2], 4); c.line(14, -2, 5, -30, WOOD[2], 3); c.line(24, -7, -24, -31, WOOD[3], 4); c.line(24, -9, -24, -33, WOOD[5]); c.el(-26, -33, 8, 3, WOOD[1]); c.ball(-26, -38, 9, 5.4, PURPLE); [c.ball(x, -36, 1.8, 1.8, GOLD, False) for x in (-34, -18)]; c.r(20, -9, 9, 10, IRON[3]); c.r(20, -9, 9, 1, IRON[5]); c.el(5, -30, 3, 3, IRON[4])
@art('hb_posters', 'hubtown', depth=4)
def posters(c):
    c.planks(-34, -29, 68, 37, WOOD, 8, 6); [c.r(x, -32, 3, 42, WOOD[2]) for x in (-34, 31)]
    for x, y, w, h, R, t in ((-29, -26, 20, 15, RED, 'QUITE'), (-7, -27, 17, 20, GOLD, ''), (13, -25, 16, 13, TEAL, ''), (-28, -9, 14, 14, CREAM, ''), (12, -9, 17, 13, RED, '')): c.r(x, y, w, h, R[4]); c.r(x, y, w, 1, R[5]); c.r(x + w - 1, y, 1, h, R[2]); (word(c, x + w // 2, y + 4, t, CREAM[5]) if t else [c.r(x + 3, y + h - 6 + k * 2, w - 6 - k * 2, 1, IRON[1]) for k in range(2)])
    emblem(c, 'carnelian', -3, -24); c.r(17, -22, 8, 5, BLUE[2]); c.poly([(16, -1), (20, -7), (25, -1)], CREAM[5]); c.el(-21, -5, 3, 3, RED[3])
@art('hb_brazier', 'hubtown', 4, depth=6)
def hbr(c, f): w = [0, 1, 0, -1][f]; c.poly([(-10, 9), (-11, -4), (12, -4), (11, 9)], RUST[2]); c.r(-12, -5, 25, 3, RUST[4]); [c.r(x, 0, 3, 5, AMBER[4]) for x in (-7, -1, 5)]; c.poly([(-9, -5), (-8, -14), (-3 + w, -10), (w, -23), (4, -11), (8 + w, -17), (10, -5)], ORANGE[3]); c.poly([(-5, -5), (-3, -11), (w, -16), (4, -10), (6, -5)], GOLD[5]); c.glow(rect(-12, -24, 25, 19) | rect(-8, 0, 17, 5), GLOW['fire']); c.light(0, 0, 4, 'fire')

# ================================================================ the Prasnian Empire: marble, jade and a very straight line
def pillar(c, x, y, h, w=6, R=MARB): c.tube(x, y - h, w, h, R); c.r(x - 1, y - h - 3, w + 2, 3, GOLD[3]); c.r(x - 1, y - h - 3, w + 2, 1, GOLD[5]); c.r(x - 1, y - 2, w + 2, 3, GOLD[3]); c.r(x - 1, y - 2, w + 2, 1, GOLD[5])
@art('hb_throne', 'hubtown', depth=24)
def throne(c):
    """The Throne Annexe. The real throne's on the homeworld; this one's for practice."""
    c.r(-52, -42, 104, 46, JADE[2]); [c.r(x, -42, 1, 46, JADE[1]) for x in range(-44, 50, 9)]; c.r(-13, -28, 27, 34, INDIGO[0]); c.r(-9, -22, 19, 26, RED[2]); c.r(-9, -22, 19, 1, GOLD[4]); c.r(-6, -18, 13, 14, GOLD[3]); c.r(-6, -18, 13, 2, GOLD[5]); c.r(-4, -14, 9, 9, PURPLE[3]); c.r(-7, -4, 15, 4, GOLD[4]); c.glowr(-13, -28, 27, 34, WARM); [pillar(c, x, 3, 39, 7) for x in (-49, -34, -20, 14, 28, 43)]
    for j in range(3): c.r(-54 - j * 3, 2 + j * 3, 108 + j * 6, 3, MARB[4]); c.r(-54 - j * 3, 2 + j * 3, 108 + j * 6, 1, MARB[5]); c.r(-54 - j * 3, 4 + j * 3, 108 + j * 6, 1, MARB[1])
    c.r(-55, -46, 110, 6, MARB[3]); c.r(-55, -46, 110, 1, MARB[5]); c.r(-55, -41, 110, 1, MARB[1]); c.poly([(-57, -46), (0, -74), (57, -46)], MARB[4]); c.poly([(-45, -48), (0, -69), (45, -48)], JADE[2]); c.poly([(0, -74), (57, -46), (45, -48), (0, -69)], GOLD[3]); c.poly([(0, -74), (-57, -46), (-45, -48), (0, -69)], GOLD[4]); emblem(c, 'prasnian', -9, -67, 2); [(c.r(x, -52, 2, 6, GOLD[3]), c.ball(x + 1, -55, 3, 3, GOLD)) for x in (-56, 54)]; c.r(-1, -84, 3, 11, GOLD[3]); c.ball(.5, -86, 4, 4, JADE); c.light(0, 10, 4)
def jhouse(name, sign, dR, more, w=30, h=36):
    @art(name, 'hubtown', depth=16)
    def f(c):
        c.box(-w, 10 - h, 2 * w, h, MARB, 0); c.r(-w, 6, 2 * w, 4, JADE[2]); [pillar(c, x, 7, h - 4, 5) for x in (-w - 1, w - 4)]; m = polygon([(-w - 6, 11 - h), (-w + 4, -7 - h), (w - 4, -7 - h), (w + 6, 11 - h)]); c.tiles(m, JADE, 6, 5, w); c.r(-w + 4, -8 - h, 2 * w - 8, 2, GOLD[4]); c.r(-w - 6, 10 - h, 2 * w + 12, 2, GOLD[3]); c.r(-w - 6, 10 - h, 2 * w + 12, 1, GOLD[5]); [c.curve([(s * (w + 5), 11 - h), (s * (w + 9), 9 - h), (s * (w + 9), 4 - h)], GOLD[4], 2) for s in (-1, 1)]; more(c, h, w, dR); c.light(0, 14, 2)
    return f
def m_guard(c, h, w, dR): door(c, 0, 10, 14, 22, dR); [(c.poly([(x - 6, -14), (x + 6, -14), (x + 6, -6), (x, 0), (x - 6, -6)], JADE[3]), c.poly([(x - 6, -14), (x, -14), (x, 0), (x - 6, -6)], GOLD[4]), c.r(x - 1, -14, 2, 13, GOLD[2])) for x in (-19, 19)]; c.r(-11, -21, 22, 6, GOLD[3]); word(c, 0, -21, 'GUARD', JADE[0])
def m_port(c, h, w, dR):
    door(c, -15, 10, 13, 22, dR); c.r(0, -20, 25, 24, GOLD[3]); c.r(0, -20, 25, 1, GOLD[5]); c.r(2, -18, 21, 20, JADE[1]); c.ball(12.5, -6, 6, 6, JADE); [c.curve([(12.5 + s * 5, -10), (12.5 + s * 9, -12), (12.5 + s * 8, -15)], GOLD[4], 2) for s in (-1, 1)]; c.r(6, -3, 13, 2, WOOD[2]); c.r(9, -8, 3, 2, INK); c.r(14, -8, 3, 2, INK); c.r(4, 0, 17, 2, PURPLE[3]); c.p(20, -14, RED[4]); c.p(21, -15, RED[4])
def m_herald(c, h, w, dR): door(c, 13, 10, 13, 22, dR); c.r(-24, -17, 22, 13, INDIGO[0]); c.r(-24, -17, 22, 1, GOLD[4]); c.glowr(-24, -16, 22, 12, WARM); c.poly([(-22, -9), (-11, -9), (-5, -14), (-5, -3), (-11, -7), (-22, -7)], GOLD[4]); c.r(-24, -3, 22, 2, MARB[1]); c.line(-3, -49, 14, -58, GOLD[4], 3); c.poly([(12, -60), (24, -68), (27, -53), (14, -55)], GOLD[3]); c.poly([(12, -60), (24, -68), (24, -64)], GOLD[5]); c.poly([(-1, -48), (9, -52), (9, -42), (4, -45), (-1, -40)], RED[3])
jhouse('hb_guard', 'GUARD', GREEN, m_guard, 26, 32); jhouse('hb_portrait', '', PURPLE, m_port); jhouse('hb_herald', '', RED, m_herald, 27, 34)
@art('hb_emperor', 'hubtown', depth=12)
def emp(c):
    """His Majesty, twelve feet tall in gold, looking a little as if he'd rather sit down."""
    G = GOLD; c.box(-22, -2, 44, 12, MARB, 5); c.r(-13, 2, 26, 5, G[3]); word(c, 0, 2, 'KNEEL', G[0]); c.poly([(-14, -6), (-11, -40), (11, -40), (15, -6)], G[3]); c.poly([(-14, -6), (-11, -40), (-5, -40), (-7, -6)], G[4]); c.poly([(8, -40), (11, -40), (15, -6), (9, -6)], G[1]); [c.line(x, -36, x * 1.3, -8, G[2]) for x in (-3, 3)]; c.ball(-13, -36, 6, 5, G); c.ball(13, -36, 6, 5, G); c.line(16, -34, 20, -6, G[2], 3); c.ball(20, -52, 4, 4, JADE); c.line(20, -48, 20, -4, G[4], 2); c.ball(0, -49, 10, 9.4, G); [c.curve([(s * 8, -53), (s * 16, -55), (s * 14, -65)], G[4 if s < 0 else 2], 3) for s in (-1, 1)]; c.r(-6, -51, 4, 2, G[0]); c.r(3, -51, 4, 2, G[0]); c.r(-3, -44, 7, 1, G[0]); [c.poly([(x - 3, -56), (x, -64), (x + 3, -56)], G[5]) for x in (-5, 0, 5)]
@art('hb_hedge', 'hubtown', depth=5)
def hedge(c): c.box(-9, 1, 19, 9, MARB, 3); c.ball(.5, -5, 9, 8, JADE); c.ball(.5, -17, 6, 6, JADE); c.r(-1, -12, 3, 2, WOOD[2]); c.ball(.5, -26, 2, 2, GOLD)
@art('hb_net', 'hubtown', depth=4)
def net(c): c.box(-34, -3, 68, 9, JADE, 9); c.r(-34, -12, 68, 1, WHITE[5]); c.r(-34, -4, 68, 1, WHITE[5]); c.r(-1, -14, 2, 12, METAL[4]); [c.r(0, y, 1, 1, WHITE[3]) for y in range(-13, -3, 2)]; [c.r(x, 6, 4, 4, JADE[1]) for x in (-30, 26)]; c.el(-22, -8, 4, 3, RED[3]); c.r(-18, -8, 5, 1, WOOD[4]); c.el(18, -9, 1.6, 1.6, WHITE[5])

# ================================================================ the Hyacinite Congregation: white walls, crystal, and no answers
def crys(c, x, y, h, w, R, lit=None):
    c.poly([(x - w, y), (x - w, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)], R[3]); c.poly([(x - w, y), (x - w, y - h * .7), (x, y - h), (x - w * .2, y - h * .66), (x - w * .2, y)], R[4]); c.poly([(x + w * .5, y), (x + w * .5, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)], R[2]); c.line(x - w + 1, y - h * .68, x - 1, y - h + 1, R[5]); c.glow(polygon([(x - w, y), (x - w, y - h * .7), (x, y - h), (x + w, y - h * .74), (x + w, y)]), lit or R[3])
def hy(name, w, h, more, crest):
    @art(name, 'hubtown', depth=18)
    def f(c):
        crest(c, h); c.r(-w, 10 - h, 2 * w, h, BONEH[4]); c.r(-w, 10 - h, 3, h, BONEH[5]); c.r(w - 5, 10 - h, 5, h, BONEH[2]); [c.r(-w, y, 2 * w, 1, BONEH[3]) for y in range(16 - h, 6, 8)]; c.r(-w - 3, 8 - h, 2 * w + 6, 5, INDIGO[3]); c.r(-w - 3, 8 - h, 2 * w + 6, 1, INDIGO[5]); c.r(-w - 3, 12 - h, 2 * w + 6, 1, INDIGO[1]); c.r(-w - 2, 6, 2 * w + 4, 4, INDIGO[3]); c.r(-w - 2, 6, 2 * w + 4, 1, INDIGO[5]); more(c); c.light(0, 14, 2.4, '#b4c4ff')
    return f
def lanc(c, x, y, w, h, R=INDIGO): m = rect(x, y, w, h) & (YY >= y + np.abs(XX - x - (w - 1) / 2) * 1.2); o = m | np.roll(m, 1, 1) | np.roll(m, -1, 1) | np.roll(m, -1, 0); c.fill(o, GOLD[3]); c.fill(m, R[2]); c.fill(m & (YY > y + h * .5), R[3]); c.fill(m & (XX + YY < x + y + h * .6), R[4]); c.glow(m, (180, 200, 255))
def hdoor(c, x, R=PURPLE, w=15, h=24): m = rect(x - w // 2, 10 - h, w, h) & (YY >= 10 - h + np.abs(XX - x) * .9); g = np.roll(m, 2, 1) | np.roll(m, -2, 1) | np.roll(m, -2, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1); c.fill(g & (YY < 10), GOLD[4]); c.fill(m, R[3]); c.fill(m & (XX > x), R[2]); c.fill(m & (XX == x), R[1]); c.r(x - 3, 0, 2, 2, GOLD[5]); c.r(x + 2, 0, 2, 2, GOLD[5])
Q_ = ['.bbbb.', 'bb..bb', 'bb..bb', '...bb.', '..bb..', '..bb..', '......', '..bb..', '..bb..']
def qmark(c, x, y, R, k=1, lit=None): [c.r(x + i * k, y + j * k, k, k, R[5] if i < 2 and j < 3 else R[4]) for j, r in enumerate(Q_) for i, ch in enumerate(r) if ch == 'b']; c.glow(rect(x, y, 6 * k, 9 * k) & (c.a[..., 3] > 0), lit) if lit else None
hy('hb_library', 50, 48, lambda c: ([lanc(c, x, -25, 9, 25) for x in (-42, -28, 20, 34)], hdoor(c, 0, w=19, h=30), qmark(c, -3, -33, GOLD), [c.r(x, y, 2, 4, (RED, TEAL, GOLD)[(x + y) % 3][3]) for x in (-40, -37, -26, -23, 22, 25, 36, 39) for y in (-5,)]), lambda c, h: (crys(c, -34, 10 - h, 26, 8, INDIGO), crys(c, 34, 10 - h, 26, 8, INDIGO), crys(c, -18, 10 - h, 38, 9, PURPLE), crys(c, 18, 10 - h, 38, 9, PURPLE), crys(c, 0, 10 - h, 54, 12, SKY)))
hy('hb_choir', 31, 40, lambda c: (hdoor(c, 0, TEAL), [lanc(c, x, -19, 7, 19, TEAL) for x in (-25, 18)], c.m(-3, -25, ['..aaaa', '..a..a', '..a..a', 'aaa.aa', 'aaa.aa'], dict(a=GOLD[3]))), lambda c, h: [crys(c, x, 10 - h, q, 4.4, TEAL) for x, q in ((-26, 14), (-17, 20), (-8, 27), (2, 34), (12, 26), (21, 19), (28, 13))])
hy('hb_novices', 27, 34, lambda c: (hdoor(c, -9, ROSEQ, 13, 22), c.el(13, -9, 7, 7, GOLD[3]), c.el(13, -9, 5.6, 5.6, ROSEQ[3]), c.fill(oval(13, -9, 5.6, 5.6) & (XX + YY < 3), ROSEQ[5]), c.glow(oval(13, -9, 5.6, 5.6), (255, 190, 210))), lambda c, h: (crys(c, -14, 10 - h, 18, 7, ROSEQ), crys(c, 11, 10 - h, 24, 8, ROSEQ), crys(c, 0, 10 - h, 13, 6, PURPLE)))
@art('hb_question', 'hubtown', depth=8)
def quest(c): c.box(-15, 2, 30, 8, BONEH, 4); qmark(c, -12, -38, SKY, 4, (180, 220, 255)); o = c.a[..., 3] > 0; e = o & ~np.roll(o, -1, 1) & (YY < -1); c.fill(e, SKY[2]); c.light(0, -10, 3, '#b4dcff')
def hc(i):
    def f(c): R = (INDIGO, PURPLE, TEAL)[i]; crys(c, -5, 8, 24 + i * 4, 5, R); crys(c, 5, 9, 34 - i * 5, 5, R); crys(c, 0, 10, 16, 5, R); c.light(0, -6, 3, '#%02x%02x%02x' % R[4])
    return f
for i in range(3): art(f'hb_crystal{i}', 'hubtown', depth=5)(hc(i))
@art('hb_lectern', 'hubtown', depth=4)
def lect(c): c.r(-2, -10, 5, 18, GOLD[3]); c.r(-2, -10, 2, 18, GOLD[5]); c.r(-7, 7, 15, 3, GOLD[2]); c.poly([(-14, -13), (0, -10), (0, -20), (-13, -23)], WHITE[5]); c.poly([(0, -10), (14, -13), (13, -23), (0, -20)], WHITE[3]); [c.line(-11, y, -3, y + 2, INDIGO[2]) for y in (-20, -17)]; c.m(5, -20, ['.aa.', 'a..a', '..a.', '....', '..a.'], dict(a=INDIGO[2]))

# ================================================================ the Kitrinos Corporation: glass, gilt and nobody quite sure
def glassy(c, x, y, w, h, R=GLASS, g=6, lit=3, seed=1):
    r = random.Random(seed); c.r(x, y, w, h, R[2])
    for j in range(0, h - 2, 6):
        for i in range(0, w - 2, g): on = r.randrange(lit) == 0; k = AMBER[4] if on else R[3 if (i * 2 + j) % 24 < 14 else 2]; c.r(x + i + 1, y + j + 1, g - 1, 5, k); (c.glowr(x + i + 1, y + j + 1, g - 1, 5, WARM) if on else c.p(x + i + 1, y + j + 1, R[5]))
    c.r(x, y, 2, h, R[4]); c.r(x + w - 2, y, 2, h, R[1]); c.r(x, y, w, 1, GOLD[5])
@art('hb_ktower', 'hubtown', depth=22)
def ktower(c):
    """Kitrinos Tower. The ninth floor is where the folders go."""
    glassy(c, -22, -104, 44, 40, seed=3); glassy(c, -32, -68, 64, 40, seed=4); glassy(c, -43, -30, 86, 40, seed=5); [(c.r(x, y, w, 3, GOLD[3]), c.r(x, y, w, 1, GOLD[5])) for x, y, w in ((-24, -106, 48), (-34, -69, 68), (-45, -31, 90))]; c.r(-17, -12, 34, 22, DUSK[1]); c.r(-17, -12, 34, 2, GOLD[4]); [(c.r(x, -9, 12, 19, GLASS[3]), c.line(x + 1, 4, x + 9, -8, GLASS[5], 2), c.glowr(x, -9, 12, 19, WARM)) for x in (-13, 1)]; c.r(-43, 7, 26, 3, GOLD[2]); c.r(17, 7, 26, 3, GOLD[2]); c.el(0, -84, 12, 12, GOLD[2]); c.el(-.5, -84.5, 11, 11, GOLD[4]); c.el(0, -84, 6.4, 6.4, DUSK[1]); c.r(1, -88, 7, 8, GOLD[4]); c.r(-1, -122, 3, 16, METAL[4]); c.r(-1, -124, 3, 3, RED[4]); c.glowr(-1, -124, 3, 3, RED[4]); c.light(0, 12, 4); c.light(0, -84, 3)
@art('hb_bank', 'hubtown', depth=20)
def bank(c):
    c.r(-44, -30, 88, 36, GOLD[2]); [c.r(x, -30, 1, 36, GOLD[1]) for x in range(-38, 44, 8)]; c.el(0, -8, 17, 17, IRON[2]); c.el(-.6, -8.6, 16, 16, METAL[3]); c.fill(oval(-.6, -8.6, 16, 16) & (XX + YY > 2), METAL[2]); c.el(0, -8, 11, 11, METAL[1]); c.el(0, -8, 9.6, 9.6, METAL[4]); [c.line(0, -8, math.cos(a) * 9, -8 + math.sin(a) * 9, IRON[2], 2) for a in np.arange(6) * math.pi / 3 + .3]; c.el(0, -8, 3, 3, GOLD[4]); [c.p(round(math.cos(a) * 13.6), round(-8 + math.sin(a) * 13.6), WHITE[5]) for a in np.arange(12) * math.pi / 6]
    [(c.tube(x, -30, 8, 36, STRAW), c.r(x - 2, -33, 12, 3, GOLD[4]), c.r(x - 2, 4, 12, 3, GOLD[4])) for x in (-43, -29, 21, 35)]; c.poly([(-50, -34), (0, -56), (50, -34)], DUSK[2]); c.poly([(-50, -34), (0, -56), (0, -52), (-38, -36)], GOLD[5]); c.poly([(50, -34), (0, -56), (0, -52), (38, -36)], GOLD[3]); c.r(-50, -35, 100, 3, GOLD[3]); c.r(-50, -35, 100, 1, GOLD[5]); word(c, 0, -43, 'EVERYTHING', GOLD[4]); [c.r(-46 - j * 3, 6 + j * 2, 92 + j * 6, 2, STRAW[4 - j]) for j in range(2)]; c.light(0, 12, 3)
@art('hb_staff', 'hubtown', depth=16)
def staff(c):
    """The Staff Quarters: identical, stackable, and with one geranium between them."""
    for j in range(2):
        for i in range(2): x, y = -33 + i * 33, -44 + j * 27; c.box(x, y, 32, 26, DUSK, 0, 4); c.r(x + 3, y + 5, 11, 9, INDIGO[0]); (c.r(x + 3, y + 5, 11, 9, AMBER[4]), c.glowr(x + 3, y + 5, 11, 9, WARM)) if (i + j) % 2 else None; c.r(x + 8, y + 5, 1, 9, DUSK[1]); door(c, x + 23, y + 26, 9, 17, GOLD, False); word(c, x + 23, y + 12, 'ABZD'[i + 2 * j], DUSK[0])
    c.ball(-26, -30, 2.4, 2.4, RED); c.r(-28, -29, 5, 2, CLAY[3]); c.r(-35, -46, 70, 3, GOLD[3]); c.r(-35, -46, 70, 1, GOLD[5]); c.r(-35, -18, 67, 2, METAL[3]); [c.r(x, -23, 1, 6, METAL[4]) for x in range(-34, 33, 6)]; c.light(-8, 12, 2)
@art('hb_showhome', 'hubtown', depth=16)
def showh(c):
    """The Show Home. The fruit is plastic."""
    c.box(-27, -24, 54, 34, ROSEQ, 0, 4); c.tiles(polygon([(-34, -23), (0, -48), (34, -23)]), GOLD, 6, 5, 5); c.line(-34, -23, 0, -48, GOLD[5], 2); [c.pane(x, -14, 12, 12, WHITE) or c.flowers(x - 1, 2, 14, x, (GOLD, WHITE), WHITE) for x in (-22, 10)]; door(c, 0, 10, 12, 21, TEAL); c.r(-14, -68, 45, 12, RED[3]); c.r(-14, -68, 45, 1, RED[5]); word(c, 8, -65, 'FOR SALE', WHITE[5]); c.r(6, -56, 2, 14, WOOD[3]); c.ball(0, -33, 4, 4, WHITE); c.light(0, 14, 2)
@art('hb_moon', 'hubtown', depth=8)
def moonm(c):
    """One moon, compact, with water features."""
    c.box(-13, 3, 27, 7, GOLD, 3); c.r(-2, -4, 5, 8, METAL[3]); c.ball(0, -20, 17, 17, SLATE); [c.el(x, y, r, r * .8, SLATE[2]) or c.el(x + .6, y + .8, r * .7, r * .5, SLATE[1]) for x, y, r in ((-6, -26, 5), (7, -18, 4), (-5, -11, 3.4))]; [c.r(x, y, 2, 3, BLUE[4]) for x, y in ((-3, -1), (4, 0), (9, -5))]; c.box(9, 0, 11, 9, BLUE, 3); c.r(10, -2, 9, 2, BLUE[5]); c.r(-22, -5, 13, 9, WHITE[5]); c.r(-16, 4, 2, 6, WOOD[3]); [c.r(-20, y, 9, 1, RED[3]) for y in (-3, 0)]
@art('hb_coin', 'hubtown', depth=8)
def coin(c): c.box(-19, 1, 38, 9, DUSK, 5); word(c, 0, 3, 'PROFIT', GOLD[4]); c.el(1, -25, 22, 23, GOLD[1]); c.el(-1, -25, 22, 23, GOLD[3]); c.el(-1, -25, 19, 20, GOLD[4]); c.el(-1, -25, 17, 18, GOLD[3]); c.fill(oval(-1, -25, 10, 11) & ~oval(-1, -25, 6, 7) & ~rect(3, -29, 12, 9), GOLD[5]); c.curve([(-18, -32), (-15, -42), (-5, -46)], GOLD[5], 2)
@art('hb_ticker', 'hubtown', 4, depth=5)
def ticker(c, f): [c.r(x, -12, 3, 21, DUSK[3]) for x in (-28, 26)]; c.r(-35, -30, 71, 19, DUSK[1]); c.r(-35, -30, 71, 1, GOLD[4]); c.r(-33, -27, 67, 14, IRON[0]); P = [8, 5, 7, 3, 4, 1, 3, 0]; pts = [(-31 + i * 8, -25 + P[(i + f) % 8]) for i in range(8)]; [c.line(*a, *b, LIMEQ if b[1] <= a[1] else RED[4]) for a, b in zip(pts, pts[1:])]; [c.r(-31 + i * 5, -15, 3, 1, AMBER[4]) for i in range(12) if (i + f) % 4]; c.glowr(-33, -27, 67, 14, LIMEQ); c.light(0, -12, 2, '#beff82')
@art('hb_guardbox', 'hubtown', depth=12)
def gbox(c): c.box(-19, -30, 38, 40, NAVYQ, 0, 3); [c.r(-19, y, 38, 5, GOLD[3]) for y in (4,)]; [c.poly([(x, 9), (x + 4, 4), (x + 8, 4), (x + 4, 9)], IRON[1]) for x in range(-19, 16, 9)]; c.r(-14, -21, 15, 13, GLASS[3]); c.line(-13, -10, -4, -20, GLASS[5], 2); c.glowr(-14, -21, 15, 13, WARM); door(c, 11, 10, 11, 21, GOLD, False); c.r(-23, -34, 46, 5, GOLD[3]); c.r(-23, -34, 46, 1, GOLD[5]); c.ball(0, -37, 4, 4, BLUE); c.glow(oval(0, -37, 4, 4), BLUE[4]); word(c, -4, -27, 'SAFE', GOLD[4]); c.light(0, 13, 2)
NAVYQ = ramp('16183c', '222a5c', '33407c', '4c60a4', '7890cc', 'b8c8f0')

# ================================================================ the Moviton Syndicate: crates, nets, one lamp in three
@art('hb_dock', 'hubtown', depth=20)
def dock(c):
    """Dock Nine: a hangar with one door up and one eyebrow raised."""
    c.r(-50, -34, 100, 44, PLUM[2]); [c.r(x, -34, 2, 44, PLUM[1]) for x in range(-46, 50, 8)]; a = oval(0, -32, 54, 24) & (YY < -32); c.fill(a, PLUM[3]); [c.fill(a & (np.abs(XX - x) < 1), PLUM[1]) for x in range(-48, 50, 12)]; c.fill(a & ~oval(0, -30, 54, 24), PLUM[5]); c.r(-54, -34, 108, 3, CORL[2]); c.r(-54, -34, 108, 1, CORL[4]); c.r(-36, -22, 46, 32, IRON[0]); c.r(-36, -22, 46, 7, METAL[2]); [c.r(-36, y, 46, 1, METAL[1]) for y in (-20, -17)]; c.box(-31, -3, 15, 12, CLAY, 4); c.box(-12, 1, 11, 8, RUST, 3); c.r(-9, -15, 1, 5, METAL[3]); c.el(-8.5, -9, 4, 2.4, AMBER[4]); c.glow(oval(-8.5, -9, 4, 2.4), WARM); c.r(14, -26, 30, 11, IRON[1]); word(c, 29, -23, 'NINE', CORL[4]); c.glowr(14, -23, 30, 5, CORL[4]); door(c, 29, 10, 13, 20, CORL, False); c.r(25, -6, 8, 2, PLUM[0]); emblem(c, 'moviton', -4, -51); c.light(-8, 12, 3)
@art('hb_shut', 'hubtown', depth=16)
def shut(c):
    """The Shut Shop. The blind is down, the sign says CLOSED, and there's a queue of footprints."""
    c.box(-31, -28, 62, 38, PLUM, 0, 3); c.r(-27, -14, 36, 19, METAL[1]); [c.r(-26, y, 34, 1, METAL[3]) for y in range(-13, 4, 3)]; c.r(-26, 3, 34, 2, AMBER[4]); c.glowr(-26, 3, 34, 2, WARM); c.r(-19, -9, 21, 9, CREAM[4]); word(c, -9, -7, 'SHUT', RED[2]); door(c, 21, 10, 13, 22, PURPLE); awning(c, -34, -26, 68, PURPLE, IRON, 9, 8); c.poly([(-18, -26), (0, -44), (18, -26)], PLUM[1]); c.el(0, -33, 5, 5, IRON[0]); c.el(0, -33, 4, 3, CORL[3]); c.r(-1, -35, 2, 4, INK); c.r(-29, 6, 6, 4, WOOD[3]); c.light(20, 14, 2)
@art('hb_loft', 'hubtown', depth=14)
def loft(c):
    [c.r(x, -20, 4, 30, WOOD[2 + (x < 0)]) for x in (-22, 18)]; c.box(-14, -8, 13, 18, CLAY, 4); c.box(1, -2, 13, 12, RUST, 4); c.planks(-27, -48, 54, 28, DARKWOOD, 7, 5); c.poly([(-33, -46), (-20, -62), (26, -58), (33, -46)], PLUM[2]); c.poly([(-20, -62), (26, -58), (28, -54), (-23, -58)], PLUM[4]); c.r(-29, -21, 58, 3, WOOD[4]); door(c, -10, -21, 11, 18, CORL, False); c.r(7, -40, 12, 9, IRON[0]); c.r(8, -39, 10, 7, AMBER[2]); c.glowr(8, -39, 10, 7, WARM); [c.line(x, -20, x + 8, -4, CREAM[3]) for x in (12, 18, 24)]; [c.line(x + 8, -20, x, -4, CREAM[3]) for x in (12, 18, 24)]; [c.r(x, -18, 1, 28, CREAM[4]) for x in (-19, -11)]; [c.r(-19, y, 9, 1, CREAM[5]) for y in range(-15, 9, 5)]
@art('hb_ordinary', 'hubtown', depth=8)
def ordin(c):
    """A Perfectly Ordinary Door. There's nothing behind it. You can walk round and look."""
    c.r(-11, -30, 23, 40, STONE[4]); c.r(-11, -30, 23, 1, STONE[5]); c.r(8, -29, 4, 39, STONE[2]); door(c, 0, 10, 15, 32, STONE, False); [c.r(x, y, 5, 10, STONE[2]) or c.r(x, y, 5, 1, STONE[1]) for x in (-6, 1) for y in (-17, -4)]; c.r(-4, -21, 7, 3, METAL[4]); c.box(-19, 4, 6, 6, STONE, 2); c.ball(-16, 0, 3.4, 3.4, GREEN, False)
@art('hb_skiff', 'hubtown', depth=10, shadow=('oval', 4, 9, 40, 6))
def skiff(c):
    """The fastest ship in the galaxy, pointing the wrong way."""
    [c.r(x, 0, 3, 9, METAL[2]) for x in (-16, 14)]; c.poly([(-46, -6), (-14, -20), (20, -19), (40, -10), (34, 0), (-20, 3)], PLUM[3]); c.poly([(-46, -6), (-14, -20), (20, -19), (24, -14), (-12, -13)], PLUM[4]); c.poly([(-46, -6), (-20, 3), (34, 0), (37, -5), (-16, -3)], PLUM[1]); c.ball(-8, -19, 13, 9, NEON); c.fill(oval(-8, -19, 13, 9) & (YY > -16), PLUM[4]); c.poly([(12, -18), (32, -37), (38, -36), (28, -14)], CORL[3]); c.poly([(12, -18), (32, -37), (30, -30), (18, -17)], CORL[5]); [(c.tube(34, y, 9, 7, IRON), c.r(43, y + 1, 2, 5, NEON[4]), c.glowr(43, y + 1, 2, 5, CY)) for y in (-14, -5)]; c.line(-40, -5, 26, -6, CORL[4]); word(c, 6, -11, 'LEFT', CORL[5]); c.light(44, -8, 3, '#4fdcee')
@art('hb_dimlamp', 'hubtown', depth=4)
def dlamp(c): c.r(-1, -30, 3, 38, IRON[2]); c.r(-1, -30, 1, 38, IRON[4]); c.r(-4, 7, 9, 3, IRON[3]); c.r(-6, -32, 13, 3, IRON[3]); c.poly([(-4, -29), (5, -29), (3, -20), (-2, -20)], AMBER[3]); c.p(-1, -26, AMBER[5]); c.glow(rect(-5, -29, 11, 10), WARM); c.light(0, -16, 3, 'lamp')
@art('hb_turnips', 'hubtown', depth=5)
def turnips(c): c.box(-14, -2, 28, 12, CLAY, 4); [(c.ball(x, y, 4.4, 4, PEARL), c.r(round(x) - 3, y - 3, 7, 2, PURPLE[3]), c.m(round(x) - 2, y - 8, ['a.a', 'bab', '.b.'], dict(a=LEAF[4], b=LEAF[2]))) for x, y in ((-8, -7), (1, -9), (9, -7), (-3, -5), (5, -5))]; c.r(-13, -2, 26, 1, CLAY[5]); c.r(-9, 2, 18, 6, CLAY[4]); c.m(-3, 3, ['aa.a', 'a..a', 'aa.a'], dict(a=CLAY[1]))
@art('hb_bandstand', 'hubtown', depth=16)
def bandst(c):
    """The Bandstand: a round stage, a striped shell, and room for a very long pause."""
    c.el(0, 5, 34, 9, PANEL[1]); c.el(0, 0, 34, 9, PANEL[3]); c.el(0, -1, 32, 8, WOOD[4]); [c.r(x, -6, 1, 11, WOOD[2]) for x in range(-24, 26, 8)]; [c.r(x, -42, 3, 40, GOLD[3]) or c.r(x, -42, 1, 40, GOLD[5]) for x in (-29, -12, 10, 27)]
    m = oval(0, -40, 36, 22) & (YY < -40); c.fill(m, ROSEQ[3]); k = np.floor((XX + .5) / np.maximum(1.5, 7.2 * np.sqrt(np.clip(1 - ((YY + 40) / 22.) ** 2, .02, 1)))) % 2 == 0; c.fill(m & k, WHITE[4]); c.fill(m & (XX > 15) & k, WHITE[2]); c.fill(m & (XX > 15) & ~k, ROSEQ[2]); c.r(-38, -41, 76, 3, GOLD[3]); c.r(-38, -41, 76, 1, GOLD[5]); c.ball(0, -63, 3, 3, GOLD); [(c.ball(x, -36, 1.8, 1.8, AMBER, False), c.glow(oval(x, -36, 1.8, 1.8), WARM)) for x in range(-32, 34, 8)]; c.light(0, -10, 4)

@art('hb_line', 'hubtown', outline=False, shadow=None)
def yline(c): c.r(-36, 1, 72, 4, GOLD[4]); c.r(-36, 1, 72, 1, GOLD[5]); c.r(-36, 4, 72, 1, GOLD[2]); [c.r(x, 1, w, 1, MARB[4]) for x, w in ((-20, 3), (7, 2), (24, 4))]
