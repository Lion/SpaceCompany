"""The launch pad, the ships that stand on it, and the lander at the other end: the biggest things you build.

A ship's (0, 0) is the middle of its engines, so the fire goes there. On the pad it stands at (0, PAD_Y)."""
from px import *
from machines import part, bulb, body, tank, hazard, crate, barrel
TAU = math.tau; PAD_Y = -46; CYA = (120, 255, 225); AQUA = ramp('0f3a5a', '14657c', '1f9ca0', '4fd6c4', 'a4f6dc', 'f0fff4')

def tone(u):                                                     # how light it is, going round a cylinder from left (-1) to right (1)
    return 3 if u < -.86 else 4 if u < -.66 else 5 if u < -.36 else 4 if u < .06 else 3 if u < .44 else 2 if u < .78 else 1
def hull(c, top, foot, wide, paint):
    """A round body, row by row. wide(y): half its width; paint(y): its colours. Bands bend with it, as you're looking a little down on it."""
    for y in range(top, foot + 5):
        for x in range(-40, 40):
            q = wide(y - 0)
            if q <= .6: continue
            u = (x + .5) / q
            if abs(u) >= 1: continue
            v = y - 4 * math.sqrt(1 - u * u)                    # which band this is part of
            if v > foot: continue
            if y > foot + 4 * math.sqrt(1 - u * u): continue
            c.p(x, y, paint(v)[tone(u)])
def seam(c, y, wide, R, k=2):
    q = wide(y)
    for x in range(-int(q) + 1, int(q)): u = (x + .5) / q; c.p(x, y + 4 * math.sqrt(max(0, 1 - u * u)), R[max(0, tone(u) - k)])
def porthole(c, x, y, r, rim=GOLD):
    with part(c) as t:
        t.el(x, y, r, r, rim[1]); t.el(x - .5, y - .5, r - .6, r - .6, rim[4]); t.fill(oval(x, y, r, r) & (XX - x + YY - y > r * .55), rim[2]); t.el(x, y, r - 2.4, r - 2.4, BLUE[1]); m = oval(x, y, r - 3.2, r - 3.2); t.fill(m, BLUE[3]); t.fill(m & (XX - x + YY - y < -1), BLUE[4])
        if r > 6:
            for a in range(8): q = a * TAU / 8 + .4; t.p(round(x + math.cos(q) * (r - 1.6)), round(y + math.sin(q) * (r - 1.6)), rim[1])
        t.r(x - r * .45, y - r * .42, max(2, r * .4), 1, WHITE[5]); t.r(x - r * .5, y - r * .3, 1, max(1, r * .3), WHITE[5]); t.glow(m)
def fin(c, s, x0, y0, y1, out, R, foot=2):                       # x0: where it joins; out: how far it reaches
    P = lambda *q: [(s * a, b) for a, b in q]
    with part(c) as t:
        t.poly(P((x0, y0), (x0 + out * .62, y0 + (y1 - y0) * .46), (x0 + out, y1 - 12), (x0 + out, y1 + foot), (x0 + out * .72, y1 + foot), (x0 + out * .38, y1 - 9), (x0 - 2, y1 - 14)), R[3 if s < 0 else 2])
        t.poly(P((x0 + out * .62, y0 + (y1 - y0) * .46), (x0 + out, y1 - 12), (x0 + out, y1 + foot), (x0 + out * .84, y1 + foot), (x0 + out * .8, y1 - 10)), R[4 if s < 0 else 1])
        t.line(s * (x0 + 1), y0 + 2, s * (x0 + out * .62), y0 + (y1 - y0) * .46, R[5 if s < 0 else 3]); t.line(s * (x0 + out * .62), y0 + (y1 - y0) * .46, s * (x0 + out - 1), y1 - 12, R[5 if s < 0 else 3])
        t.poly(P((x0 + 2, y0 + 16), (x0 + out * .5, y0 + 16 + (y1 - y0) * .34), (x0 + out * .5, y0 + 21 + (y1 - y0) * .34), (x0 + 2, y0 + 21)), CREAM[4 if s < 0 else 2])
def bell(c, x, y, w, h):                                         # an engine
    with part(c) as t:
        t.poly([(x - w * .5, y), (x + w * .5, y), (x + w, y + h), (x - w, y + h)], IRON[2]); t.poly([(x - w * .5, y), (x - w * .1, y), (x - w * .35, y + h), (x - w, y + h)], IRON[4]); t.poly([(x + w * .25, y), (x + w * .5, y), (x + w, y + h), (x + w * .55, y + h)], IRON[1]); t.r(x - w, y + h - 1, w * 2, 2, METAL[3]); t.r(x - w, y + h, w * 2, 1, IRON[1]); t.r(x - w * .5 - 1, y, w + 2, 2, METAL[2])
def badge(c, x, y):                                              # the company's: a star with a ring round it
    c.el(x, y, 7, 7, BLUE[1]); c.el(x - .5, y - .5, 6, 6, BLUE[2]); c.poly([(x, y - 5), (x + 1.6, y - 1.6), (x + 5, y - 1.4), (x + 2.4, y + 1), (x + 3.4, y + 4.6), (x, y + 2.4), (x - 3.4, y + 4.6), (x - 2.4, y + 1), (x - 5, y - 1.4), (x - 1.6, y - 1.6)], WHITE[5]); c.line(x - 7, y + 3, x + 6, y - 3, ORANGE[4])
def hatch(c, x, y):
    with part(c) as t: t.r(x - 6, y - 9, 12, 18, CREAM[2]); t.r(x - 5, y - 8, 10, 16, CREAM[4]); t.r(x - 5, y - 8, 10, 1, WHITE[5]); t.r(x + 3, y - 7, 2, 15, CREAM[3]); t.r(x - 2, y - 5, 4, 4, BLUE[3]); t.r(x - 2, y - 5, 2, 1, WHITE[5]); t.glowr(x - 2, y - 5, 4, 4); t.r(x + 1, y + 2, 3, 1, IRON[3])

@art('rocket', 'ships', depth=16)
def rocket(c):
    wide = lambda y: 25 * math.sqrt(max(0, 1 - ((y + 62) / 86) ** 2)) if y < -62 else 25 - ((y + 62) / 62) ** 2 * 7
    paint = lambda y: ORANGE if y < -112 else TEAL if y < -108 or -35 <= y < -30 else GOLD if -30 <= y < -28 else CREAM
    for x in (-9, 9): bell(c, x, -6, 6, 9)
    bell(c, 0, -5, 8, 12)
    for s in (-1, 1): fin(c, s, 20, -56, 6, 25, ORANGE)
    with part(c) as t:
        hull(t, -150, -8, wide, paint); [seam(t, y, wide, CREAM) for y in (-93, -62, -14)]; seam(t, -126, wide, ORANGE)
        for y in (-95, -64): t.rivets(-18, y + 6, 37, 8, CREAM)
        t.r(-1, -153, 2, 6, METAL[4]); t.el(0, -154, 2.5, 2.5, RED[4]); t.p(-1, -155, RED[5]); t.glow(oval(0, -154, 2.5, 2.5), (255, 120, 90))
    porthole(c, 0, -84, 11); porthole(c, 0, -119, 5.4, CREAM); hatch(c, 0, -50); badge(c, -13, -20) if False else None
    [c.r(-3, y, 7, 1, METAL[4]) for y in range(-38, -30, 3)]
    with part(c) as t: t.poly([(-2, -34), (3, -34), (5, -10), (5, 7), (-4, 7), (-4, -10)], ORANGE[3]); t.poly([(-2, -34), (0, -34), (-1, 7), (-4, 7), (-4, -10)], ORANGE[5]); t.poly([(2, -34), (3, -34), (5, -10), (5, 7), (3, 7)], ORANGE[1])
    for i in range(3): c.r(-17, -76 + i * 5, 4, 3, ORANGE[3 + (i == 0)])

def pod(c, s, x, top, foot, R, cap):                             # a booster on its side
    with part(c) as t: t.poly([(s * 14, top + 26), (s * x, top + 20), (s * x, top + 27), (s * 14, top + 36)], METAL[3]); t.poly([(s * 14, foot - 16), (s * x, foot - 14), (s * x, foot - 8), (s * 14, foot - 8)], METAL[2])
    bell(c, s * x, foot - 2, 5, 7)
    with part(c) as t:
        w = lambda y: 8 * math.sqrt(max(0, 1 - ((y - top - 16) / 17) ** 2)) if y < top + 16 else 8
        for y in range(top, foot):
            q = max(1, round(w(y)))
            for i in range(-q, q): u = (i + .5) / q; K = cap if y < top + 13 else TEAL if y in (top + 14, top + 15, foot - 9, foot - 8, foot - 7) else R; t.p(s * x + i, y, K[tone(u)])

@art('wanderer', 'ships', depth=16)
def wanderer(c):
    wide = lambda y: 27 * math.sqrt(max(0, 1 - ((y + 70) / 92) ** 2)) if y < -70 else 27 - ((y + 70) / 70) ** 2 * 5
    paint = lambda y: BLUE if y < -124 else GOLD if y < -120 or -40 <= y < -37 else BLUE if -37 <= y < -28 else WHITE
    for s in (-1, 1): fin(c, s, 22, -62, 4, 30, BLUE)
    for x in (-10, 10): bell(c, x, -6, 7, 10)
    bell(c, 0, -5, 8, 13)
    for s in (-1, 1): pod(c, s, 36, -74, 0, WHITE, ORANGE)
    with part(c) as t:
        hull(t, -164, -8, wide, paint); [seam(t, y, wide, WHITE) for y in (-104, -68, -14)]; seam(t, -140, wide, BLUE); t.rivets(-20, -62, 41, 9, WHITE); t.rivets(-19, -98, 39, 9, WHITE)
        t.r(-1, -168, 2, 7, METAL[4]); t.r(-4, -166, 8, 1, METAL[4]); t.el(0, -169, 2.5, 2.5, GOLD[4]); t.p(-1, -170, GOLD[5]); t.glow(oval(0, -169, 2.5, 2.5))
    # A wide bridge window, all the way round the front
    with part(c) as t: t.r(-19, -98, 38, 13, GOLD[2]); t.r(-19, -98, 38, 2, GOLD[4]); [(t.r(x, -95, 10, 8, BLUE[3]), t.r(x, -95, 10, 2, BLUE[4]), t.r(x + 1, -94, 3, 1, WHITE[5]), t.glowr(x, -95, 10, 8)) for x in (-17, -5, 7)]
    porthole(c, -11, -72, 5.4); porthole(c, 11, -72, 5.4); hatch(c, 0, -52)
    with part(c) as t: t.poly([(-2, -36), (3, -36), (5, -10), (5, 7), (-4, 7), (-4, -10)], BLUE[2]); t.poly([(-2, -36), (0, -36), (-1, 7), (-4, 7), (-4, -10)], BLUE[4]); t.poly([(2, -36), (3, -36), (5, -10), (5, 7), (3, 7)], BLUE[1])

def halo(c, y, rx, ry, front):
    m = oval(0, y, rx, ry) & ~oval(0, y, rx - 5, ry - 3) & ((YY >= y) if front else (YY < y))
    with part(c) as t:
        t.fill(m, AQUA[2]); t.fill(m & ~oval(0, y + 1.4, rx, ry), AQUA[5 if front else 3]); t.fill(m & (XX > rx * .5), AQUA[1]); t.glow(m & (np.arange(W)[None, :] // 5 % 2 == 0), CYA)
        if front: [(t.r(x - 2, y + round(ry * math.sqrt(max(0, 1 - (x / rx) ** 2))) - 5, 5, 6, GOLD[3]), t.r(x - 2, y + round(ry * math.sqrt(max(0, 1 - (x / rx) ** 2))) - 5, 5, 1, GOLD[5])) for x in (-28, 28)]
@art('starshipBig', 'ships', depth=16)
def starship(c):
    wide = lambda y: 26 * math.sqrt(max(0, 1 - ((y + 66) / 100) ** 2)) if y < -66 else 26 - ((y + 66) / 66) ** 2 * 9
    paint = lambda y: GOLD if y < -128 else AQUA if y < -124 or -46 <= y < -42 or -24 <= y < -21 else CREAM
    halo(c, -66, 46, 13, False)
    for s in (-1, 1): fin(c, s, 20, -54, 4, 31, ORANGE)
    for s in (-1, 1): pod(c, s, 34, -50, 0, CREAM, GOLD)
    for x in (-9, 9): bell(c, x, -6, 6, 10)
    bell(c, 0, -5, 8, 13)
    with part(c) as t:
        hull(t, -168, -8, wide, paint); [seam(t, y, wide, CREAM) for y in (-108, -14)]; [seam(t, y, wide, GOLD) for y in (-146,)]; t.rivets(-18, -101, 37, 8, CREAM)
        t.glow(((YY > -46) & (YY < -37) | (YY > -24) & (YY < -17)) & (t.a[..., 2] > 150) & (t.a[..., 0] < 180), CYA)
        for x in (-12, 0, 12): t.poly([(x, -36), (x + 3, -31), (x, -26), (x - 3, -31)], AQUA[4]); t.glow(polygon([(x, -36), (x + 3, -31), (x, -26), (x - 3, -31)]), CYA)
        t.el(0, -168, 4.5, 4.5, AQUA[3]); t.el(-1, -169, 2.4, 2.4, AQUA[5]); t.glow(oval(0, -168, 4.5, 4.5), CYA)
    porthole(c, 0, -96, 12, AQUA); porthole(c, 0, -134, 5, CREAM); halo(c, -66, 46, 13, True); c.light(0, -66, 3, '120,255,220')

@art('pad', 'earth', shadow=('oval', 8, -42, 80, 42))
def pad(c):
    Y = PAD_Y; G = STONE
    with part(c) as t:                                           # the slab, and the pit the fire goes down
        t.el(0, Y + 11, 80, 43, G[1]); t.r(-80, Y, 160, 11, G[1]); [t.fill((oval(0, Y + 11, 80, 43) | rect(-80, Y, 160, 11)) & (XX >= x) & (XX < x + 11), G[2]) for x in range(-80, 80, 22)]
        t.fill((oval(0, Y + 11, 80, 43) | rect(-80, Y, 160, 11)) & (XX > 46), G[0]) if False else None
        t.el(0, Y, 80, 43, G[5]); t.el(0, Y + 1, 79, 42, G[4])
        for k in range(16): a = TAU * (k + .5) / 16; t.line(math.cos(a) * 60, Y + math.sin(a) * 32, math.cos(a) * 77, Y + math.sin(a) * 41, G[3])
        t.fill(oval(0, Y, 70, 37.5) & ~oval(0, Y, 69, 36.6), G[3])
        ring = oval(0, Y, 60, 32) & ~oval(0, Y, 48, 25.4); ang = np.arctan2((YY - Y) / .53, XX); t.fill(ring, GOLD[4]); t.fill(ring & (np.floor((ang + math.pi) / TAU * 40) % 2 == 0), IRON[2]); t.fill(oval(0, Y, 60, 32) & ~oval(0, Y + 1, 60, 32), GOLD[5]); t.fill(oval(0, Y, 48.8, 26) & ~oval(0, Y, 47, 24.8), G[2])
        t.el(0, Y, 47, 24.8, G[3]); t.el(0, Y, 36, 19, METAL[2]); t.fill(oval(0, Y, 36, 19) & ~oval(0, Y + 1.4, 36, 19), METAL[4]); t.el(0, Y, 32, 16.6, IRON[1]); pit = oval(0, Y + 2, 30, 14.6) & oval(0, Y, 31, 15.8); t.fill(pit, IRON[0]); [t.fill(pit & (XX >= x) & (XX < x + 2), IRON[3]) for x in range(-28, 30, 7)]; t.fill(pit & (YY == Y), IRON[2]); t.fill(pit & (YY == Y + 7), IRON[2])
    for k in range(4):                                           # what it stands on
        a = TAU * (k + .5) / 4; x, y = round(math.cos(a) * 30), round(Y + math.sin(a) * 15)
        with part(c) as t: t.box(x - 5, y - 3, 10, 7, METAL, 3); t.r(x - 5, y + 1, 10, 1, ORANGE[3])
    for k in range(18): a = TAU * (k + .5) / 18; bulb(c, round(math.cos(a) * 74) - 1, round(Y + math.sin(a) * 39.4) - 1, GOLD if k % 2 else RED)
    # The tower: it holds the ship up until the last moment
    X, T, B = -66, -168, Y - 4
    with part(c) as t: t.box(X - 14, B - 4, 31, 12, SLATE, 6)
    with part(c) as t:
        for i in range(8):
            y = T + 10 + i * 13; t.line(X - 9, y, X + 9, y + 13, ORANGE[1], 2); t.line(X + 9, y, X - 9, y + 13, ORANGE[2], 2); t.r(X - 10, y, 21, 2, CREAM[4 if i % 2 else 3])
        t.r(X - 12, T + 6, 4, B - T - 8, ORANGE[3]); t.r(X - 12, T + 6, 1, B - T - 8, ORANGE[5]); t.r(X - 9, T + 6, 1, B - T - 8, ORANGE[2]); t.r(X + 9, T + 6, 4, B - T - 8, ORANGE[2]); t.r(X + 9, T + 6, 1, B - T - 8, ORANGE[4]); t.r(X + 12, T + 6, 1, B - T - 8, ORANGE[1])
    body(c, X - 15, T, 31, 9, CREAM, 4); 
    with part(c) as t: t.r(X - 2, T - 18, 4, 15, METAL[3]); t.r(X - 2, T - 18, 1, 15, METAL[5]); t.r(X - 7, T - 11, 14, 2, METAL[2]); bulb(t, X - 1, T - 20, RED)
    with part(c) as t:                                           # the walkway to the hatch
        t.r(X + 13, -98, 27, 4, CREAM[4]); t.r(X + 13, -95, 27, 2, CREAM[2]); t.r(X + 13, -106, 27, 1, METAL[4]); [t.r(x, -106, 1, 8, METAL[3]) for x in range(X + 14, X + 40, 5)]; t.r(X + 38, -109, 4, 16, TEAL[3]); t.r(X + 38, -109, 1, 16, TEAL[4])
    with part(c) as t: t.r(X + 13, -146, 25, 5, CREAM[4]); t.r(X + 13, -142, 25, 2, CREAM[2]); t.r(X + 36, -149, 4, 11, TEAL[3]); t.r(X + 36, -149, 1, 11, TEAL[4])
    c.curve([(X + 13, -140), (X + 24, -118), (X + 36, -146)], IRON[1], 2); c.curve([(X + 13, -86), (X + 22, -64), (X + 38, -74)], IRON[1], 2); c.curve([(X + 13, -86), (X + 22, -65), (X + 38, -75)], IRON[3], 1)
    tank(c, 66, Y - 6, 11, 40, WHITE, TEAL); tank(c, 47, Y - 24, 8, 30, WHITE, ORANGE)
    c.curve([(58, Y - 4), (48, Y + 12), (34, Y + 6)], IRON[1], 2)
    with part(c) as t: t.box(44, 1 - 14, 24, 15, CREAM, 5); t.r(47, -10, 12, 7, IRON[1]); t.r(48, -9, 10, 5, GREEN[2]); t.line(49, -5, 53, -8, GREEN[4]); t.line(53, -8, 56, -6, GREEN[4]); t.glowr(48, -9, 10, 5, (130, 255, 190)); bulb(t, 62, -9, GREEN); bulb(t, 62, -5, ORANGE)
    c.light(0, Y, 5, 'lamp'); c.light(X, T + 8, 1.6, '255,110,90')

@art('lander', 'common', depth=14)
def lander(c):
    for s in (-1, 1):
        with part(c) as t: t.line(s * 13, -14, s * 24, 6, METAL[3 if s < 0 else 2], 3); t.line(s * 9, -2, s * 23, 4, METAL[2], 2); t.r(s * 24 - 6, 6, 12, 3, METAL[4]); t.r(s * 24 - 6, 8, 12, 1, METAL[1])
    bell(c, 0, -6, 7, 9)
    with part(c) as t:                                           # gold foil
        P = [(-20, -30), (20, -30), (23, -20), (18, -5), (-18, -5), (-23, -20)]; t.poly(P, GOLD[3]); t.fill(polygon(P) & (XX > 9), GOLD[2]); t.fill(polygon(P) & (XX > 17), GOLD[1]); t.fill(polygon(P) & (YY < -28), GOLD[5])
        for a, b, d in ((-19, -26, -10), (-12, -20, -4), (-4, -27, 3), (5, -18, 9)): t.line(a, b, d, -8, GOLD[2]); t.line(a + 1, b, d + 1, -8, GOLD[4])
        t.poly([(-20, -26), (-14, -26), (-18, -14)], GOLD[5]); t.r(-18, -7, 36, 2, GOLD[1])
    with part(c) as t:
        t.dome(0, -32, 19, 32, CREAM); t.r(-19, -33, 38, 4, CREAM[3]); t.r(-18, -33, 14, 4, CREAM[4]); t.r(12, -33, 7, 4, CREAM[2]); m = oval(0, -32, 19, 32) & (YY < -53); t.fill(m, ORANGE[3]); t.fill(m & (XX < -1), ORANGE[4]); t.fill(m & (XX < -4) & (XX > -8), ORANGE[5]); t.fill(m & (XX > 8), ORANGE[2]); t.r(-20, -35, 40, 3, TEAL[3]); t.r(-20, -35, 40, 1, TEAL[4])
    porthole(c, -2, -44, 8)
    with part(c) as t: t.r(9, -72, 2, 14, METAL[3]); t.r(7, -74, 6, 3, RED[4]); t.r(7, -74, 2, 1, RED[5])
    with part(c) as t: t.poly([(-15, -56), (-24, -62), (-23, -52)], METAL[4]); t.r(-24, -58, 3, 2, GOLD[4])
    [c.r(-3, y, 7, 1, METAL[5]) for y in (-22, -18, -14)]; [c.r(x, -26, 1, 18, METAL[3]) for x in (-3, 3)]; c.light(0, 8, 2.6, 'lamp')
