"""What you see on the way: each world from space, and the odds and ends that drift past the window (js/art/flight.js)."""
from px import *
from planets import world, wob, earth, bands, sun, rings, ICE, FROST, MARSR, ROSE, SULF, SUNST, DEEP, BASALT, J
K = dict(shadow=None, outline=False); R0 = 76

def holes(seed, n, big=.2):
    """Craters, squashed as they go round the edge."""
    r = random.Random(seed); out = []
    while len(out) < n:
        x, y = r.uniform(-.85, .85), r.uniform(-.85, .85); d = math.hypot(x, y); s = big * r.uniform(.25, 1) ** 1.4
        if d < .86 and all(math.hypot(x - a, y - b) > s + q + .03 for a, b, q in out): out.append((x, y, s))
    return out
def pit(c, o, X, Y, x, y, s, R):
    z = math.sqrt(max(.1, 1 - x * x - y * y)); a = math.atan2(y, x); u, v = (X - x) * math.cos(a) + (Y - y) * math.sin(a), -(X - x) * math.sin(a) + (Y - y) * math.cos(a); d = np.hypot(u / z, v) / s; l = (X - x) + (Y - y)
    c.fill(o & (d < 1.16) & (l > 0), R[5]); c.fill(o & (d < 1), R[2]); c.fill(o & (d < 1) & (l < -.25 * s), R[1]); c.fill(o & (d < .72) & (l > -.3 * s), R[3])
def moon(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 5, .9); c.fill(o, R[4]); c.fill(o & (n > .35), R[3]); c.fill(o & (n > .95), R[2]); [pit(c, o, X, Y, *q, R) for q in holes(11, 15)]
def venus(c, o, X, Y, Z, R):
    t = Y + .22 * X + .1 * np.sin(X * 4 + Y * 3) + .09 * wob(X, Y * .5, Z, 7, 1.4); k = np.floor(t * 9).astype(int) % 5
    for i, q in enumerate((ORANGE[4], SAND[4], ORANGE[3], GOLD[4], SAND[5])): c.fill(o & (k == i), q)
def mars(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 12, 1); c.fill(o, R[3]); c.fill(o & (n > .4), R[4]); c.fill(o & (n < -.55), R[2]); c.fill(o & (n < -1.1), R[1]); [pit(c, o, X, Y, *q, R) for q in holes(4, 6, .11)]
    t = Y - .16 * X + .06 * np.sin(X * 7); c.fill(o & (np.abs(t - .12) < .035) & (np.abs(X - .05) < .55), R[1]); c.fill(o & (np.abs(t - .155) < .014) & (np.abs(X - .05) < .5), R[4]); c.fill(o & (Y < -.86 + .04 * n), WHITE[5]); c.fill(o & (Y > .92 + .03 * n), WHITE[4])
def europa(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 3, .8); c.fill(o, R[4]); c.fill(o & (n > .5), R[5]); c.fill(o & (n < -.6), R[3]); r = random.Random(6)
    for i in range(8):
        a, b, f, p = r.uniform(0, 3.1), r.uniform(-.8, .8), r.uniform(-.5, .5), r.uniform(0, 6); d = np.abs(X * math.cos(a) + Y * math.sin(a) - b + f * (Y * math.cos(a) - X * math.sin(a)) ** 2 + .025 * np.sin((Y - X) * 9 + p)); w = .018 if i < 2 else .010; c.fill(o & (d < w * 1.9), R[2] if i % 3 else SAND[3]); c.fill(o & (d < w * .8), RED[2] if i % 3 == 0 else R[1])
def titan(c, o, X, Y, Z, R):
    bands([SULF[4], SULF[3], STRAW[3], SULF[4], STRAW[4], SULF[3], STRAW[2], SULF[3]], .2, .03)(c, o, X, Y, Z, R); c.fill(o & (np.hypot(X, Y) > .95), PURPLE[3])
def proxima(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 31, 1.05); c.fill(o, TEAL[2]); c.fill(o & (n > -.35), TEAL[3]); c.fill(o & (n > .2), ROSE[4]); c.fill(o & (n > .3), ROSE[3]); c.fill(o & (n > .85), PINK[3]); c.fill(o & (n > 1.35), PINK[4]); w = wob(X * .7, Y * 2.4, Z, 5, 1); c.fill(o & (w > 1.25), WHITE[5])
    r = random.Random(3)                                         # lights in the sea, on the dark side
    for i in range(26): x, y = r.uniform(-.2, .8), r.uniform(-.2, .85); (math.hypot(x, y) < .92 and x + y > .55) and LATE.append((x, y, AQUA_))
AQUA_ = (150, 255, 225); LATE = []
def barnard(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 17, 1); c.fill(o, R[2]); c.fill(o & (n > .2), R[3]); c.fill(o & (n > .9), R[4]); c.fill(o & (n < -.7), R[1]); c.fill(o & (np.abs(Y) > .85 + .03 * n), R[5])
    for a, b in ((.4, -.3), (.4, .12), (.4, .5), (1.95, -.2), (1.95, .3)): c.fill(o & (np.abs(X * math.cos(a) + Y * math.sin(a) - b + .1 * (X - Y) ** 2) < .012), BLUE[4])
    LATE.extend((x, y, GOLD[4]) for x, y in ((.45, .42), (.52, .4), (.5, .5), (.42, .52), (.2, .7), (.28, .74), (.7, .2), (.66, .28)))
def sirius(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 23, 1.1); c.fill(o, SUNST[4]); c.fill(o & (n > .3), GOLD[4]); c.fill(o & (n > .9), SUNST[5]); c.fill(o & (n < -.5), SUNST[3]); c.fill(o & (n < -1.1), PINK[4]); d = np.abs(Y + .25 * np.sin(X * 3.4) - .08); c.fill(o & (d < .045), GOLD[3]); c.fill(o & (d < .028), GOLD[5])
def globe(R, look):
    def f(c):
        LATE.clear(); world(R0, R, look)(c)
        for x, y, k in LATE: c.r(round(x * R0), round(y * R0), 2, 2, k); c.p(round(x * R0) + 2, round(y * R0), k)
        o = oval(0, 0, R0, R0) & ~oval(1.4, 1.4, R0, R0); c.a[o, :3] = np.minimum(255, c.a[o, :3] * .55 + 115).astype(np.uint8)
    return f
for n, R, look in (('earth', BLUE, earth), ('moon', WHITE, moon), ('venus', SAND, venus), ('mars', MARSR, mars), ('europa', ICE, europa), ('titan', SULF, titan), ('proxima', TEAL, proxima), ('barnard', FROST, barnard), ('sirius', SUNST, sirius)):
    art('gl_' + n, 'space', **K)(globe(R, look))

def boulder(rx, ry, seed, R=BASALT):
    def f(c):
        r = random.Random(seed); a = np.arctan2(YY / ry, XX / rx); k = 1 + sum(r.uniform(.03, .1) * np.sin(a * j + r.uniform(0, 6)) for j in (2, 3, 5)); X, Y = XX / rx / k, YY / ry / k; o = X * X + Y * Y < 1; n = wob(X, Y, np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1)), seed, 1.2)
        l = -X * .6 - Y * .75 + .16 * n; c.fill(o, R[2]); c.fill(o & (l > .08), R[3]); c.fill(o & (l > .5), R[4]); c.fill(o & (l < -.45), R[1])
        for x, y, s in holes(seed, 7 if rx > 30 else 3, .2): pit(c, o & (X * X + Y * Y < .85), X, Y, x * .8, y * .8, s, [R[0], R[1], R[2], R[3], R[4], R[4]])
    return f
@art('gl_belt', 'space', shadow=None)
def belt(c):
    for x, y, rx, ry, s in ((-66, -30, 14, 10, 5), (70, 24, 18, 13, 8), (52, -46, 11, 9, 3), (-54, 48, 16, 12, 12), (14, 62, 9, 7, 2)): t = C(); boulder(rx, ry, s)(t); c.put(t, x, y)
    boulder(52, 41, 21)(c); [c.r(x, y, 3, 2, GOLD[4]) or c.r(x, y, 1, 1, GOLD[5]) for x, y in ((-22, 6), (-17, 9), (12, -18), (28, 10), (4, 24))]
for i, (rx, ry) in enumerate(((17, 13), (10, 8), (6, 5))): art(f'fl_rock{i}', 'space', shadow=None)(boulder(rx, ry, 30 + i))
@art('gl_sol', 'space', **K)
def sol(c): world(88, GOLD, sun(ORANGE[:3] + GOLD[3:], 4), glow=True)(c)
@art('gl_hub', 'space', shadow=None)
def hub(c):                                                      # a wheel with lights in it, tipped towards you
    for ro, ri, q, D in ((78, 64, .42, 9), (44, 35, .42, 6)):
        o, i = oval(0, 0, ro, ro * q), oval(0, 0, ri, ri * q); lo = oval(0, D, ro, ro * q); m = o & ~i
        c.fill(lo & ~o & (YY > 0), INDIGO[1]); c.fill((oval(0, 0, ri, ri * q)) & ~oval(0, D, ri, ri * q), INDIGO[0]); c.fill(m, INDIGO[3]); c.fill(m & (YY < 0), INDIGO[2]); c.fill(o & ~oval(0, 1.4, ro, ro * q), INDIGO[5]); c.fill(i & ~oval(0, -1.4, ri, ri * q) , INDIGO[1]) if False else None
        for k in range(int(ro * .7)): a = TAU * k / int(ro * .7); x, y = round(math.cos(a) * ro * .985), round(math.sin(a) * ro * q) ; math.sin(a) > .06 and c.r(x, y + D // 2, 2, 2, GOLD[4] if k % 5 else PINK[4])
        for k in range(12): a = TAU * k / 12; c.r(round(math.cos(a) * (ro + ri) / 2) - 2, round(math.sin(a) * (ro + ri) / 2 * q) - 1, 4, 2, PURPLE[4])
    for a in range(6): q = TAU * (a + .25) / 6; c.line(math.cos(q) * 12, math.sin(q) * 5, math.cos(q) * 36, math.sin(q) * 15, INDIGO[4], 3); c.line(math.cos(q) * 43, math.sin(q) * 18, math.cos(q) * 65, math.sin(q) * 27, INDIGO[4], 3)
    c.tube(-10, -44, 20, 60, INDIGO, 0); c.el(0, 16, 10, 5, INDIGO[2]); c.dome(0, -43, 17, 15, PURPLE); c.r(-17, -44, 34, 4, INDIGO[4]); c.r(-17, -41, 34, 1, INDIGO[1]); c.r(-1, -72, 2, 15, METAL[4]); c.el(0, -73, 3, 3, PINK[4]); [c.r(x, y, 3, 3, GOLD[4]) for y in (-34, -26, -18, -10) for x in (-7, -1, 5)]
TAU = math.tau
@art('gl_core', 'space', **K)
def core(c): ART['sky_blackhole']['fn'](c)

# ---------------------------------------------------------------- odds and ends
@art('fl_umbrella', 'space', shadow=None)
def umbrella(c):
    c.line(-9, -9, 7, 10, WOOD[3], 2); c.curve([(7, 10), (11, 15), (14, 9)], WOOD[2], 2)
    m = polygon([(-22, 4), (-20, -8), (-12, -17), (0, -21), (9, -19)]); c.fill(m, RED[3]); c.poly([(-22, 4), (-20, -8), (-12, -17), (-12, -6)], RED[4]); c.poly([(0, -21), (9, -19), (-4, -10)], CREAM[4]); c.poly([(-12, -17), (0, -21), (-4, -10), (-12, -6)], CREAM[5]); c.poly([(-22, 4), (-12, -6), (-14, -1)], CREAM[3]); c.line(-13, -18, -16, -22, METAL[4], 2)
@art('fl_cream', 'space', shadow=None)
def cream(c): c.poly([(-7, -11), (6, -8), (8, 9), (-3, 12)], ORANGE[3]); c.poly([(-7, -11), (-3, -10), (0, 11), (-3, 12)], ORANGE[5]); c.poly([(4, -8), (6, -8), (8, 9), (5, 10)], ORANGE[2]); c.r(-3, -3, 7, 7, WHITE[5]); c.el(.5, .5, 2.4, 2.4, GOLD[3]); c.poly([(-6, -16), (3, -14), (3, -9), (-5, -11)], WHITE[4]); c.r(-5, -15, 7, 1, WHITE[5])
@art('fl_bag', 'space', shadow=None)
def bag(c): c.poly([(-9, -8), (7, -11), (10, 9), (-6, 12)], WOOD[4]); c.poly([(3, -10), (7, -11), (10, 9), (6, 10)], WOOD[3]); c.poly([(-9, -8), (-7, -11), (-4, -9), (-2, -12), (1, -10), (4, -13), (7, -11)], WOOD[5]); c.line(-3, -4, 0, 8, WOOD[3]); c.r(-14, -12, 3, 2, WOOD[5]); c.r(13, -9, 2, 2, WOOD[5]); c.r(11, -14, 2, 1, WOOD[4]); c.r(-13, 6, 2, 1, WOOD[5])
@art('fl_mug', 'space', shadow=None)
def mug(c): c.tube(-8, -7, 15, 15, WHITE); c.el(-.5, -7, 7.5, 3, WHITE[5]); c.el(-.5, -7, 6, 2, WOOD[2]); c.r(7, -4, 4, 2, WHITE[4]); c.r(9, -4, 2, 8, WHITE[3]); c.r(7, 3, 4, 2, WHITE[2]); c.r(-6, 0, 11, 2, TEAL[3]); [c.ball(x, y, s, s, WOOD, False) for x, y, s in ((-3, -14, 2.6), (3, -19, 2), (-6, -21, 1.6))]
@art('fl_form', 'space', shadow=None)
def form(c): c.poly([(-10, -11), (6, -14), (11, 10), (-5, 13)], CREAM[5]); c.poly([(-5, 13), (11, 10), (10, 7), (-6, 10)], CREAM[3]); [c.line(-7 + k * .6, -6 + k * 3, 5 + k * .6, -8 + k * 3, INDIGO[3]) for k in range(5)]; c.el(6, 5, 3.4, 3.4, RED[3]); c.p(5, 4, RED[5])
@art('fl_book', 'space', shadow=None)
def book(c): c.poly([(-12, -9), (8, -12), (12, 8), (-8, 11)], RED[2]); c.poly([(-9, -8), (8, -11), (11, 7), (-6, 9)], RED[3]); c.line(-8, 10, 12, 7, CREAM[5], 2); c.poly([(-2, -7), (1, -7), (3, 3), (0, 4)], WHITE[5]); c.r(-1, 4, 4, 2, ORANGE[4]); c.line(-12, -9, -8, 11, RED[1], 2)
@art('fl_satsuma', 'space', shadow=None)
def satsuma(c): c.ball(0, 0, 9, 8, ORANGE); [c.p(x, y, ORANGE[2]) for x, y in ((-3, 2), (2, 4), (4, -1), (-5, -1), (0, 1))]; c.m(-2, -9, [' ab ', 'bbba', ' ab '], {'a': LEAF[2], 'b': LEAF[4]})
@art('fl_fern', 'space', shadow=None)
def fern(c):
    for a, b, k in ((-14, -13, 3), (13, -14, 3), (-8, -21, 4), (7, -21, 4), (0, -23, 4), (-15, -5, 2), (15, -6, 2)): c.curve([(0, 0), (a * .4, b * 1.1), (a, b)], LEAF[k], 3)
    c.poly([(-8, 0), (8, 0), (6, 12), (-6, 12)], ORANGE[2]); c.poly([(-8, 0), (-4, 0), (-3, 12), (-6, 12)], ORANGE[4]); c.r(-9, -2, 18, 4, ORANGE[3]); c.r(-9, -2, 18, 1, ORANGE[5])
@art('fl_saucer', 'space', shadow=None)
def saucer(c): c.dome(0, -2, 8, 9, TEAL); c.el(0, 1, 17, 6, METAL[2]); c.el(0, 0, 17, 5, METAL[4]); c.el(0, -1, 9, 2.4, METAL[5]); [c.r(x - 1, y, 2, 2, GOLD[4]) for x, y in ((-12, 0), (-5, 2), (4, 2), (11, 0))]
@art('fl_barge', 'space', shadow=None)
def barge(c): c.box(-20, -5, 34, 11, ORANGE, 3); c.box(-15, -12, 9, 6, PURPLE, 2); c.box(-4, -13, 9, 7, TEAL, 2); c.poly([(14, -6), (22, -1), (14, 6)], ORANGE[4]); c.r(9, -9, 5, 3, BLUE[4]); c.r(-24, -2, 4, 5, IRON[2]); c.r(-26, -1, 2, 3, AQUA_)
