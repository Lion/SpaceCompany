"""The planets and moons: skies, craters, rocks, camps."""
from px import *
from nature import stone, cliff, rubble, rockpile
VI = ramp('2a1838', '442850', '65406e', '8b5f90', 'b489b0', 'e0bcd4'); SULF = ramp('4a2a3c', '7a4a3c', 'aa7a3c', 'd0a84c', 'ecd078', 'fff0b0'); ROSE = ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'); BASALT = ramp('201a34', '342c48', '4c4460', '6a627a', '908a9c', 'c0bcc4')
ICE = ramp('2c3a74', '4a6aa8', '7aa8d4', 'aed6ea', 'dcf4f6', 'ffffff'); FROST = ramp('2a2f6a', '44509a', '6a7cc4', '96a8e0', 'c4d0f4', 'f0f4ff'); MARSR = ramp('4a1c34', '7a3038', 'aa4c3c', 'd07048', 'eca068', 'ffd0a0'); DEEP = ramp('1a1034', '2c1c50', '443070', '624a94', '8a70b8', 'c0a4e0'); SUNST = ramp('6a5470', '948098', 'c0b0b4', 'e0d4c8', 'f6eedc', 'ffffff')
LAND = dict(mars=('mars', MARSR, GOLD), belt=('belt', BASALT, GOLD), europa=('europa', ICE, BLUE), titan=('titan', SULF, PURPLE), ooli=('ooli', ROSE, TEAL), barnard=('barnard', FROST, BLUE), sirius=('sirius', SUNST, GOLD), core=('core', DEEP, PINK), moon=('moon', SLATE, WHITE), venus=('venus', SAND, ORANGE))

def crater(R):
    def f(c):
        o = lambda a, b, dy=0: ((XX + .5 - 1) / (a + 1.2 * np.sin(np.arctan2(YY, XX) * 5))) ** 2 + ((YY + .5 - dy) / b) ** 2 <= 1
        c.fill(o(30, 20), R[4]); c.fill(o(30, 20) & (XX + YY * 1.4 > 12), R[2]); c.fill(o(30, 20) & (XX + YY * 1.4 > -14) & (XX + YY * 1.4 <= 12), R[3]); c.fill(o(30, 20) & ~o(30, 20, 1.6), R[5])
        c.fill(o(24, 15), R[1]); c.fill(o(24, 15, 3) & o(24, 15), R[2]); c.fill(o(22, 11, 5) & o(24, 15), R[3]); c.fill(o(24, 15) & ~o(24, 15, -1.6), R[4])
        for x, y, w in ((-8, 4, 3), (7, 7, 2.4), (12, 1, 2)): c.ball(x, y, w, w * .8, R, False)
        for x, y, w in ((-27, 9, 3), (24, 14, 2.6), (20, -14, 2.4)): c.ball(x, y, w, w * .8, R, False)
        c.r(-4, 9, 5, 1, R[1]); c.r(-14, 1, 4, 1, R[1])
    return f
def bit(R, i, b):
    def f(c):
        if i == 0: stone(c, R, -2, 2, 4, 6); stone(c, R, 4, 2, 2.6, 4)
        elif i == 1: c.r(-5, -1, 3, 2, R[2]); c.r(-5, -1, 2, 1, R[4]); c.r(1, 0, 2, 1, R[2]); c.r(1, -1, 1, 1, R[4]); c.r(5, -2, 1, 1, R[2])
        else: stone(c, R, -4, 3, 4.6, 8); stone(c, R, 4, 3, 4, 6); stone(c, R, 0, 4, 2.6, 4)
    return f
for n, (pg, R, b) in LAND.items():
    art('cr_' + n, pg, outline=False, shadow=None)(crater(R))
    for i in range(3): art(f'dc_{n}{i}', pg, outline=False, shadow=None)(bit(R, i, b)); art(f'rk_{n}{i}', pg, outline=False)(cliff(R, i, b))
def buoyrock(R, b):                                                       # what marks the edge out in space
    def f(c): stone(c, R, 0, -4, 11, 20); c.poly([(-10, -5), (0, 0), (9, -5)], R[1]); c.m(-3, -16, [' a ', 'abb', 'bbc', ' c '], {'a': b[5], 'b': b[4], 'c': b[2]}); c.glowr(-3, -16, 3, 4, b[3]); c.r(-1, -8, 3, 2, b[3])
    return f
art('rk_hub0', 'hub')(buoyrock(INDIGO, PINK)); art('rk_sol0', 'sol')(buoyrock(BASALT, ORANGE))
@art('meteor', 'titan')
def meteor(c): c.el(0, 4, 13, 6, SULF[1]); c.el(0, 5, 11, 4.4, SULF[0]); stone(c, DEEP, 1, 6, 9, 17); [c.m(x, y, [' a ', 'abb', ' c '], {'a': PINK[5], 'b': PURPLE[4], 'c': PURPLE[2]}) for x, y in ((-3, -5), (4, -1), (0, 1))]; c.glow(rect(-9, -12, 20, 18) & (c.a[..., 2] > 200), PURPLE[4])
art('meteorDone', 'titan')(rubble(DEEP, PURPLE))
def cone(hot, R):
    def f(c):
        c.poly([(-12, 7), (-6, -8), (5, -8), (12, 7)], R[3]); c.poly([(-12, 7), (-6, -8), (-1, -8), (-4, 7)], R[4]); c.poly([(12, 7), (5, -8), (2, -8), (5, 7)], R[1]); [c.line(x, -4, x * 1.6, 6, R[2]) for x in (-2, 3)]; c.el(0, -8, 6, 3, R[5]); c.el(0, -7.6, 4.6, 2, hot[2] if hot else R[0])
        if hot: c.el(0, -7.4, 3, 1.2, hot[4]); c.line(2, -6, 3, 1, hot[3], 2); c.line(2, -6, 3, 0, hot[4]); c.glow(rect(-6, -11, 12, 14) & (c.a[..., 0] > 230), hot[3])
        c.ball(-10, 6, 3, 2.6, R, False); c.ball(9, 7, 3, 2.4, R, False)
    return f
art('vent', 'venus')(cone(GOLD, SAND)); art('ventDone', 'venus')(cone(None, SAND)); art('flareDone', 'sol')(cone(None, BASALT))
@art('flare', 'sol')
def flare(c): cone(ORANGE, BASALT)(c); c.poly([(-4, -8), (-5, -13), (-2, -17), (-1, -13), (1, -21), (3, -13), (5, -15), (4, -8)], ORANGE[3]); c.poly([(-2, -8), (-2, -12), (1, -16), (3, -11), (2, -8)], GOLD[4]); c.r(0, -11, 1, 3, GOLD[5]); c.glow(rect(-7, -22, 14, 15), GLOW['fire'])
@art('icehole', 'europa', depth=3)
def icehole(c): c.el(0, 1, 21, 11, ICE[4]); c.fill(oval(0, 1, 21, 11) & ~oval(0, 2, 21, 11), ICE[5]); c.fill(oval(0, 1, 21, 11) & ~oval(0, 0, 21, 11), ICE[2]); c.el(0, 1, 15, 7, ICE[1]); c.el(0, 2, 14, 6, INDIGO[1]); c.fill(oval(1, 3, 12, 4.6), BLUE[1]); c.r(-7, 1, 7, 1, BLUE[4]); c.r(2, 4, 6, 1, BLUE[3]); c.glow(oval(0, 2, 14, 6), (110, 200, 240)); c.r(-14, -19, 2, 18, WOOD[2]); c.r(-14, -19, 1, 18, WOOD[4]); c.line(-13, -19, 0, -14, WOOD[3]); c.line(0, -14, 0, 0, WHITE[5]); c.r(-1, 0, 3, 3, RED[3]); c.p(-1, 0, RED[5]); c.box(12, -6, 9, 7, WOOD, 2)
@art('questGear', 'mars', depth=3)
def gear(c):
    for a in range(8): q = a * math.pi / 4; c.r(round(7 * math.cos(q)) - 1, round(-5 + 5.4 * math.sin(q)) - 1, 4, 3, METAL[2])
    c.el(0, -4, 7, 5.6, METAL[2]); c.ball(0, -5, 6.6, 5.2, METAL, False); c.el(0, -5, 2.4, 2, IRON[0])

def tent(R, torn=False):
    def f(c):
        L, Rr, top, eave, base = -33, 33, -48, -24, 10
        l = polygon([(L, base), (L, eave), (0, top), (0, base)]); r = polygon([(0, top), (Rr, eave), (Rr, base), (0, base)]); s = np.floor((YY - np.abs(XX) * (eave - top) / 33 - top) / 7).astype(int) % 2 == 0
        c.fill(l, CREAM[4]); c.fill(l & s, R[3]); c.fill(r, CREAM[2]); c.fill(r & s, R[2]); c.dim(l & (XX > -6) & (XX < -2), .9); c.line(L, eave, 0, top, WHITE[5]); c.line(L, eave + 1, 0, top + 1, R[4]); c.line(0, top, Rr, eave, R[4])
        c.poly([(-22, base), (0, -20), (0, base)], R[4]); c.poly([(0, -20), (22, base), (0, base)], R[1]); c.poly([(-10, base), (0, -16), (10, base)], DARKWOOD[0]); c.poly([(-8, base), (0, -11), (8, base)], DARKWOOD[1]); c.line(-22, base, 0, -21, CREAM[5]); c.line(0, -21, 22, base, CREAM[3]); c.r(-2, -5, 4, 5, GOLD[4]); c.p(-2, -5, GOLD[5]); c.r(-2, -6, 4, 1, IRON[2]); c.glow(polygon([(-10, base), (0, -16), (10, base)]), (255, 200, 110))
        c.r(-1, top - 6, 2, 8, WOOD[3]); c.r(-1, top - 6, 1, 8, WOOD[5]); [(c.line(x, eave + 4, x * 1.12, base + 2, CREAM[5]), c.r(round(x * 1.12) - 1, base, 2, 4, WOOD[2])) for x in (L, Rr)]
        if torn:
            for P in ([(-24, -20), (-17, -26), (-13, -15), (-19, -10)], [(16, -26), (22, -20), (17, -12)]): c.poly(P, DARKWOOD[1])
            c.r(-27, -4, 7, 6, BLUE[3]); c.r(-27, -4, 7, 1, BLUE[4]); [c.p(x, y, CREAM[5]) for x in (-28, -20) for y in (-4, -1, 2)]; c.r(20, -5, 6, 5, RED[2])
        c.light(0, 14, 2, 'lamp')
    return f
art('tent', 'camps', depth=16)(tent(ORANGE)); art('tent2', 'camps', depth=16)(tent(TEAL)); art('tentTorn', 'belt', depth=16)(tent(WOOD, True))
def igloo(rx, h, base):
    def f(c):
        m = oval(0, base, rx, h) & (YY < base); c.dome(0, base, rx, h, ICE, False)
        for y in range(base - h, base):
            row, j = divmod(base - 1 - y, 6)
            for x in range(-rx, rx):
                if m[y + OY, x + OX]:
                    wd = rx * math.sqrt(max(.02, 1 - ((base - row * 6 - 3 - base) / h) ** 2)); n = max(2, round(wd / 5)); joints = [round(wd * math.sin(math.pi * ((k + row % 2 * .5) / n - .5))) for k in range(n + 1)]
                    if j == 5 or x in joints: c.p(x, y, ICE[2] if x < rx * .4 else ICE[1])
                    elif j == 4 and x < rx * .3: c.p(x, y, ICE[5])
        w = round(rx * .42); d = round(h * .5); a = oval(0, base - d + w, w + 4, w + 4) | rect(-w - 4, base - d + w, 2 * w + 8, d - w); a &= YY < base + 4; c.fill(a, ICE[4]); c.fill(a & (XX > w), ICE[2]); c.fill(a & ~oval(0, base - d + w + 1, w + 4, w + 4) & (YY < base - d + w), ICE[5]); b = (oval(0, base - d + w, w, w) | rect(-w, base - d + w, 2 * w, d - w + 4)) & (YY < base + 4); c.fill(b, INDIGO[0]); c.fill(b & (YY > base - 2), INDIGO[1]); c.el(0, base - 3, w * .5, 3, GOLD[3]); c.glow(b, (255, 200, 110))
        for x in (-rx + 2, rx - 3): c.ball(x, base + 2, 6, 3.4, WHITE, False)
        c.light(0, base + 6, 1.8)
    return f
art('bIgloo', 'europa', depth=16)(igloo(26, 42, 10)); art('bIglooSmall', 'europa', depth=12)(igloo(20, 32, 10))
@art('dome', 'camps', depth=12)
def dome(c):
    c.dome(0, 6, 22, 30, WHITE); m = oval(0, 6, 22, 30) & (YY < 6); [c.fill(m & oval(0, 6, w, 30) & ~oval(0, 6, w - 1.1, 30), WHITE[2]) for w in (8, 17)]; c.fill(m & (np.abs(XX + .5) < .6), WHITE[2]); c.r(-22, 4, 44, 5, ORANGE[3]); c.r(-22, 4, 44, 1, ORANGE[5]); c.r(-22, 8, 44, 2, ORANGE[1]); c.r(-7, -7, 14, 17, WHITE[3]); c.r(-7, -7, 14, 1, WHITE[5]); c.r(-5, -5, 10, 15, TEAL[2]); c.r(-5, -5, 1, 15, TEAL[4]); c.r(4, -5, 1, 15, TEAL[1]); c.r(-2, -3, 4, 4, BLUE[4]); c.glowr(-2, -3, 4, 4); c.r(2, 3, 2, 2, GOLD[4])
    for x in (-15, 14): c.el(x, -5, 3.6, 3.6, WHITE[2]); c.el(x, -5, 2.6, 2.6, BLUE[3]); c.p(x - 1, -6, BLUE[5]); c.glow(oval(x, -5, 2.6, 2.6))
    c.r(-1, -29, 2, 5, IRON[3]); c.r(-1, -30, 2, 2, RED[4]); c.light(0, 14, 1.9)
@art('flag', 'camps', depth=3)
def flag(c): c.r(-8, -24, 2, 31, METAL[3]); c.r(-8, -24, 1, 31, METAL[5]); c.r(-9, -26, 4, 2, GOLD[4]); P = [(-6, -23), (0, -21), (6, -23), (14, -21), (14, -8), (6, -10), (0, -8), (-6, -10)]; c.poly(P, ORANGE[3]); c.poly([(0, -21), (6, -23), (6, -10), (0, -8)], ORANGE[4]); c.m(0, -20, ['  a  ', ' aaa ', ' aba ', ' aaa ', 'aa aa'], {'a': WHITE[5], 'b': BLUE[3]}); c.line(-6, -23, 0, -21, ORANGE[5]); stone(c, STONE, -8, 9, 5, 5)

# ---------------------------------------------------------------- skies
def world(rad, R, look, seed=1, glow=False):
    """A planet seen from the ground: bands or continents, lit from the top left, with stepped shadow."""
    def f(c):
        o = oval(0, 0, rad, rad); X, Y = (XX + .5) / rad, (YY + .5) / rad; Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1)); c.fill(o, R[3]); look(c, o, X, Y, Z, R)
        if glow: return
        l = -X * .55 - Y * .55 + Z * .62
        for lim, k in ((.36, .82), (.10, .64), (-.18, .46)): c.dim(o & (l < lim), k if lim == .36 else k / (.82 if lim == .1 else .64), (30, 24, 84))
        q = o & (l > .93); c.a[q, :3] = np.minimum(255, c.a[q, :3] * .8 + 60).astype(np.uint8)
    return f
def wob(X, Y, Z, s, f): r = random.Random(s); return sum(math.pow(.6, i) * np.sin((X * r.uniform(-1, 1) + Y * r.uniform(-1, 1) + Z * r.uniform(-1, 1)) * f * 1.7 ** i * 3 + r.uniform(0, 6)) for i in range(5))
def earth(c, o, X, Y, Z, R):
    n = wob(X, Y, Z, 8, 1.1); c.fill(o & (n > .12), BLUE[4]); c.fill(o & (n > .3), GREEN[3]); c.fill(o & (n > .75), LEAF[4]); c.fill(o & (n > 1.3), SAND[4]); w = wob(X * .7, Y * 2.6, Z, 21, 1.1); c.fill(o & (w > 1.15), WHITE[4]); c.fill(o & (w > 1.3), WHITE[5]); c.fill(o & (np.abs(Y + X * .2) > .86 + .03 * n), WHITE[5])
def bands(cols, tilt=.12, amp=.035, spot=None, seed=3):
    def look(c, o, X, Y, Z, R):
        t = Y - X * tilt + amp * wob(X, Y * .4, Z, seed, 1.6); e = np.linspace(-1, 1, len(cols) + 1); [c.fill(o & (t >= a - (i == 0)), k) for i, (a, k) in enumerate(zip(e, cols))]
        if spot: x, y, rx, ry, S = spot; c.el(x, y, rx + 2, ry + 1.6, S[4]); c.el(x, y, rx, ry, S[2]); c.el(x - 1, y - 1, rx * .6, ry * .5, S[3])
    return look
def sun(R, seed=4):
    def look(c, o, X, Y, Z, _):
        n = wob(X, Y, Z, seed, 1.5); r = np.sqrt(X * X + Y * Y); c.fill(o, R[3]); c.fill(o & (n > .5), R[4]); c.fill(o & (n > 1.2), R[5]); c.fill(o & (n < -.85), R[2]); c.fill(o & (r > .93), R[4]); c.fill(o & (r > .97), R[5])
    return look
K = dict(shadow=None, outline=False)
art('sky_earth', 'moon', **K)(world(52, BLUE, earth)); J = lambda h: ramp(h)[0]
art('sky_jupiter', 'europa', **K)(world(72, ORANGE, bands([J(h) for h in ('b98a78', 'e0b48c', 'c07c5c', 'f0d0a4', 'a85c4c', 'fbe8c4', 'd89a6c', 'fff0d4', 'b4644c', 'eec494', 'c88a68', 'e4bc94', 'a87868')], spot=(24, 22, 11, 6, RED))))
def rings(c, front):
    a = -.32; u, v = XX * math.cos(a) - YY * math.sin(a), XX * math.sin(a) + YY * math.cos(a); d = np.sqrt((u / 1) ** 2 + (v / .30) ** 2); half = (v > 0) if front else (v <= 0)
    for x0, x1, k in ((58, 66, STRAW[2]), (67, 76, STRAW[4]), (76, 80, STRAW[3]), (83, 88, STRAW[2])): c.fill((d >= x0) & (d < x1) & half, k)
    if not front: c.dim((d >= 58) & (u > 10) & (u < 62) & (c.a[..., 3] > 0), .6, (30, 24, 84))
@art('sky_saturn', 'titan', **K)
def saturn(c): rings(c, False); t = C(); world(48, STRAW, bands([J(h) for h in ('b98a5c', 'dcb074', 'f0d498', 'd8a86c', 'ffeabc', 'e4bc80', 'c89464', 'eccc94', 'b08458')], .33, .015))(t); c.put(t); rings(c, True)
art('sky_sun', 'sol', **K)(world(80, GOLD, sun(ORANGE[:3] + GOLD[3:], 4), glow=True)); art('sky_redsun', 'ooli', **K)(world(62, RED, sun(RED, 9), glow=True)); art('sky_barnard', 'barnard', **K)(world(28, RED, sun(RED[1:5] + [PINK[4]] + [PINK[5]], 7), glow=True))
@art('sky_sirius', 'sirius', **K)
def sirius(c): world(56, BLUE, sun([BLUE[2], BLUE[3], BLUE[4], BLUE[5], WHITE[5], (255, 255, 255)], 6), glow=True)(c); t = C(); world(13, GOLD, sun(GOLD, 3), glow=True)(t); c.put(t, 74, -36)
@art('sky_blackhole', 'core', **K)
def hole(c):
    a = -.28; u, v = XX * math.cos(a) - YY * math.sin(a), XX * math.sin(a) + YY * math.cos(a); d = np.sqrt(u ** 2 + (v / .34) ** 2); th = np.arctan2(v / .34, u); w = d + 2.2 * np.sin(th * 5 + d * .16)
    def disc(m):
        for lim, k in ((84, PURPLE[1]), (76, PURPLE[2]), (67, PINK[2]), (58, PINK[3]), (50, ORANGE[3]), (43, GOLD[4]), (38, GOLD[5])): c.fill(m & (w < lim) & (d > 32), k)
        c.fill(m & (d > 40) & (d < 80) & (np.sin(th * 3 + d * .5) > .93), PINK[4])
    disc(v <= 0); h = np.sqrt(XX ** 2 + YY ** 2)
    for lim, k in ((41, PINK[2]), (38, ORANGE[3]), (35, GOLD[5])): c.fill((h < lim) & (v < 0), k)
    c.fill((h < 31) & (v < 12), J('0c0618')); c.fill((h < 31) & (h > 29.6) & (XX + YY < 0), PURPLE[1]); disc(v > 0)
@art('sky_galaxy', 'hub', **K)
def galaxy(c):
    r = random.Random(5); d0 = np.sqrt(XX ** 2 + ((YY + XX * .12) / .62) ** 2) + .01; th = np.arctan2((YY + XX * .12) / .62, XX)
    phase = np.clip((d0 - 8) / 80, 0, 1) * 7; arm = np.abs((th - phase + math.pi / 2) % math.pi - math.pi / 2)
    for lim, R_, far in ((.62, PURPLE[1], 86), (.42, PURPLE[2], 80), (.24, PINK[2], 66), (.13, PINK[3], 46)): c.fill((arm < lim * (1.15 - d0 / 130)) & (d0 < far), R_)
    for i in range(260):
        t = r.random() ** .75; a = t * 7 + (i % 2) * math.pi + r.gauss(0, .24 + .1 * (1 - t)); d = 8 + 80 * t; x, y = d * math.cos(a), d * .62 * math.sin(a) - d * .12 * math.cos(a); k = r.choice([PURPLE[2], PURPLE[3], INDIGO[3], INDIGO[4], PINK[3], BLUE[3]]) if t > .25 else r.choice([PINK[4], GOLD[4], GOLD[5], PURPLE[4]]); c.p(round(x), round(y), k)
    for i in range(16): t = r.random(); a = t * 7 + (i % 2) * math.pi + r.gauss(0, .1); d = 12 + 74 * t; x, y = round(d * math.cos(a)), round(d * .62 * math.sin(a) - d * .12 * math.cos(a)); c.r(x - 1, y, 3, 1, WHITE[5]); c.r(x, y - 1, 1, 3, WHITE[5])
    for w, k in ((15, PURPLE[3]), (12, PINK[4]), (9, GOLD[4]), (6, GOLD[5])): c.el(0, 0, w, w * .66, k)
