"""Venus: Simmer, the camp on the plateau, and Sunniva's garden of glass."""
from px import *
from inner_people import FOG, MINT, PLUM, LEMON, GREY, COPPER, ASH
from inner_moon import hatch, porthole
from nature import stone
B = 10; LAVA = ramp('5a1c34', '9c2c30', 'd8502c', 'f58a34', 'ffc650', 'fff4a4')
QUILT = [RED, TEAL, GOLD, PURPLE, CREAM, LEAF, PINK, BLUE]

@art('v_patch', 'venus', depth=16)                          # the other tent: every old piece of Dr. Vega's, sewn back together
def patch(c):
    m = polygon([(-33, B), (-33, -20), (-4, -44), (4, -42), (33, -22), (33, B)]); r = random.Random(7)
    for j in range(-48, B, 11):
        for i in range(-36, 36, 12):
            x, y = i + (j // 11 % 2) * 5, j; R = r.choice(QUILT); q = m & rect(x, y, 12, 11); k = 4 if i < 0 else 3
            c.fill(q, R[k]); s = r.random(); c.fill(q & ((XX + YY) % 5 == 0), R[k - 1]) if s < .25 else c.fill(q & (YY % 4 == 0), R[k - 1]) if s < .45 else c.fill(q & (XX % 4 == 0) & (YY % 4 < 2), R[5]) if s < .6 else None
            c.fill(q & ((XX == x) | (YY == y)), R[1]); c.fill(q & (((XX == x + 1) & (YY % 3 == 0)) | ((YY == y + 1) & (XX % 3 == 0))), CREAM[5])
    c.dim(m & (XX > 6), .82); c.line(-33, -20, -4, -44, CREAM[5], 2); c.line(4, -42, 33, -22, CREAM[3], 2); c.line(-4, -44, 4, -42, CREAM[5], 2)
    c.poly([(-10, B), (-2, -20), (10, B)], DARKWOOD[0]); c.poly([(-10, B), (-2, -20), (-16, B)], ORANGE[4]); c.poly([(10, B), (-2, -20), (16, B)], ORANGE[2]); c.r(-2, -6, 4, 5, GOLD[4]); c.glow(polygon([(-10, B), (-2, -20), (10, B)]), (255, 200, 110)); c.r(-1, -50, 2, 8, WOOD[3])
    c.r(18, -46, 5, 16, IRON[2]); c.r(18, -46, 2, 16, IRON[4]); c.r(16, -48, 9, 3, IRON[3]); c.smoke(20, -50); [(c.line(x, -16, x * 1.12, B + 1, CREAM[5]), c.r(round(x * 1.12) - 1, B, 2, 3, WOOD[2])) for x in (-33, 33)]; c.light(0, 14, 2, 'lamp')
@art('v_laundry', 'venus', depth=14)                        # Mungo's: a tin shed, a boiler, and a very hopeful sign
def laundry(c):
    c.box(-32, -18, 58, 28, COPPER, 0); [c.r(x, -18, 1, 28, COPPER[2]) for x in range(-28, 24, 4)]; c.poly([(-36, -17), (-31, -33), (27, -33), (31, -17)], TEAL[3]); [c.line(x, -33, x * 1.12 - 1, -17, TEAL[2]) for x in range(-28, 28, 6)]; c.line(-31, -33, 27, -33, TEAL[5]); c.r(-36, -17, 67, 2, TEAL[1])
    c.box(-24, -45, 42, 11, WHITE, 0, 4)
    for i, (x, R) in enumerate(((-20, BLUE), (-11, PINK), (-2, GOLD), (7, GREEN))): (c.r(x, -43, 9, 3, R[3]), c.r(x + 2, -43, 5, 8, R[3]), c.r(x + 4, -43, 1, 1, WHITE[5]), c.r(x + 6, -41, 1, 6, R[2]))
    c.r(-7, -9, 13, 19, INDIGO[0]); c.r(-7, -9, 13, 1, WOOD[4]); [c.r(-7 + i * 3, -8, 2, 13 - i % 2, WHITE[4 - i % 2]) for i in range(4)]; c.glowr(-7, -8, 13, 18); c.r(-10, 10, 19, 2, METAL[4])
    c.el(-20, -4, 8, 8, METAL[2]); c.el(-20.5, -4.5, 7, 7, METAL[4]); c.el(-20, -4, 5, 5, BLUE[2]); c.fill(oval(-20, -4, 5, 5) & (YY > -4), BLUE[4]); [c.p(x, y, WHITE[5]) for x, y in ((-22, -4), (-19, -5), (-17, -3))]; c.pane(12, -9, 9, 9)
    c.tube(26, -26, 13, 36, COPPER, 3); [c.r(26, y, 13, 2, COPPER[1]) for y in (-16, 0)]; c.r(29, -6, 7, 5, INK); c.r(30, -5, 5, 3, ORANGE[4]); c.glowr(30, -5, 5, 3, GLOW['fire']); c.r(30, -40, 5, 14, IRON[2]); c.r(30, -40, 2, 14, IRON[4]); c.r(28, -42, 9, 3, IRON[3]); c.smoke(32, -45, 1); c.light(0, 14, 2)
def line_of(kit, seed):
    def f(c):
        for x in (-33, 31): c.r(x, -26, 3, 35, WOOD[3]); c.r(x, -26, 1, 35, WOOD[5]); c.r(x - 3, -26, 9, 2, WOOD[4])
        c.curve([(-31, -25), (0, -19), (32, -25)], WHITE[5]); r = random.Random(seed)
        for x, w, h, R, kind in kit:
            y = -22 + (0 if abs(x) > 16 else 1); m = rect(x, y, w, h) if kind != 'leg' else rect(x, y, w, h) & ~rect(x + w // 2 - 1, y + 5, 2, h)
            if kind == 'shirt': m |= rect(x - 3, y, w + 6, 5)
            for _ in range(3): a, b = r.randint(x, x + w), r.randint(y + h // 2, y + h); m &= ~oval(a, b, r.uniform(1.4, 3.2), r.uniform(1.4, 3.4))         # the rain
            c.fill(m, R[4]); c.fill(m & (XX > x + w - 3), R[2]); c.fill(m & (YY % 4 == 0), R[3]) if kind == 'sheet' else None; c.r(x + 1, y - 2, 1, 3, WOOD[4]); c.r(x + w - 2, y - 2, 1, 3, WOOD[4])
    return f
art('v_line0', 'venus', depth=3)(line_of([(-27, 10, 14, RED, 'shirt'), (-9, 14, 17, CREAM, 'sheet'), (10, 9, 16, INDIGO, 'leg'), (23, 5, 8, GREEN, 'sock')], 4))
art('v_line1', 'venus', depth=3)(line_of([(-28, 9, 17, SLATE, 'leg'), (-14, 5, 8, PINK, 'sock'), (-3, 11, 13, GOLD, 'shirt'), (15, 14, 15, BLUE, 'sheet')], 9))
@art('v_balloon', 'venus', depth=14)                        # Ines's balloon: nine ropes, and about a foot off the ground
def balloon(c):
    for i, (x, y) in enumerate(((-34, 2), (-32, 9), (-24, 12), (-10, 13), (10, 13), (24, 12), (32, 9), (34, 2), (0, 13))): c.line(x * .3, -2, x, y, CREAM[4 if i % 2 else 3]); c.r(x - 1, y - 1, 3, 4, WOOD[2]); c.r(x - 1, y - 1, 1, 4, WOOD[4])
    t = C(); m = oval(0, -74, 34, 33) | polygon([(-27, -58), (27, -58), (9, -30), (-9, -30)])
    for y in range(-110, -28):
        w = 34 * math.sqrt(max(0, 1 - ((y + 74) / 33) ** 2)) if y < -62 else 34 - 2 - (y + 62) * .74
        if w <= 0: continue
        for x in range(-math.ceil(w), math.ceil(w) + 1):
            if not m[y + OY, x + OX]: continue
            a = math.asin(max(-1, min(1, x / (w + .6)))); g = int((a + 1.571) / 3.1416 * 7.999); R = (RED, CREAM)[g % 2]; k = 4 if a < -.25 and a > -1.1 else 3 if a < .55 else 2 if a < 1.15 else 1; t.p(x, y, R[k] if R is RED else R[min(5, k + 1)])
    t.fill(m & (YY > -80) & (YY < -72), GOLD[3]); t.fill(m & (YY > -80) & (YY < -72) & (XX > 12), GOLD[2]); t.fill(m & (YY == -79), GOLD[5]); [t.m(x, -78, [' a ', 'aaa', ' a '], dict(a=RED[3])) for x in (-22, -12, -1, 10, 19)]; t.curve([(-22, -84), (-18, -98), (-8, -103)], WHITE[5], 2); c.put(t)
    [c.line(x, -30, x * 1.15, -15, DARKWOOD[2]) for x in (-9, -3, 3, 9)]; c.poly([(-3, -21), (0, -29), (3, -21)], ORANGE[4]); c.glow(rect(-3, -29, 6, 8), GLOW['fire'])
    b = polygon([(-13, -15), (13, -15), (11, 6), (-11, 6)]); c.fill(b, WOOD[3]); c.fill(b & ((XX // 3 + YY // 2) % 2 == 0), WOOD[4]); c.fill(b & (XX > 7), WOOD[2]); c.r(-14, -17, 28, 3, DARKWOOD[3]); c.r(-14, -17, 28, 1, DARKWOOD[5]); c.r(-9, -14, 8, 5, TEAL[3]); c.r(-9, -14, 8, 1, TEAL[5]); [c.ball(x, -3, 3, 4, SAND, False) for x in (-13, 13)]; c.r(4, -21, 6, 5, GOLD[4]); c.glowr(4, -21, 6, 5, GLOW['lamp']); c.light(6, -10, 1.8, 'lamp')
@art('v_glasshouse', 'venus', depth=14)                     # Sunniva's: all windows, and a kiln for a chimney
def glasshouse(c):
    c.box(-33, -4, 52, 14, STONE, 0); G = MINT
    m = polygon([(-33, -4), (-33, -22), (-7, -42), (19, -22), (19, -4)]); c.fill(m, BLUE[3]); c.fill(m & (XX > -7), BLUE[2]); c.fill(m & ((XX - YY) % 17 < 3), BLUE[4]); c.fill(m & ((XX - YY) % 17 == 4), BLUE[5])
    for x, h, R in ((-27, 10, PINK), (-20, 14, GOLD), (8, 13, PURPLE), (14, 9, RED)): c.r(x, -4 - h, 1, h, G[2]); c.ball(x + .5, -5 - h, 3, 3, R, False)
    [c.line(a, b, d, e, WHITE[5 if a < -7 else 3], 2) for a, b, d, e in ((-33, -22, -7, -42), (-7, -42, 19, -22))]; [c.r(x, -30 if -28 < x < 14 else -22, 1, 26 if -28 < x < 14 else 18, WHITE[4]) for x in (-33, -20, 5, 18)]; c.r(-33, -22, 52, 1, WHITE[4]); c.glow(m, (255, 214, 140))
    hatch(c, -7, ORANGE, 12, 20); t = C(); t.ball(27, 8, 14, 26, RED, False); t.a[YY >= B] = 0; c.put(t); [c.r(14 + i * 6 + (j % 2) * 3, y, 1, 3, RED[1]) for j, y in enumerate(range(-14, 8, 4)) for i in range(5) if c.on(14 + i * 6 + (j % 2) * 3, y) and 14 + i * 6 + (j % 2) * 3 > 18 + abs(j - 5)]
    c.el(27, 1, 6, 6, STONE[2]); c.el(27, 1, 5, 5, LAVA[2]); c.el(27, 2, 3.4, 3.4, LAVA[4]); c.glow(oval(27, 1, 5, 5), GLOW['fire']); c.r(24, -32, 7, 16, RED[2]); c.r(24, -32, 2, 16, RED[4]); c.r(22, -34, 11, 3, STONE[4]); c.smoke(27, -37, 1); c.light(27, 8, 2.4, 'fire'); c.light(-7, 14, 1.8)
def bloom(R, k):
    def f(c):
        for i, (x, y) in enumerate(((-6, -7), (5, -11), (0, -3)) if k < 2 else ((-5, -10), (6, -6))):
            c.r(x, y + 3, 1, 9 - y - 3, TEAL[4]); c.r(x - 3, y + 9, 3, 1, TEAL[5]); c.r(x + 1, y + 7, 3, 1, TEAL[4])
            if k == 0: c.poly([(x - 3, y - 4), (x - 1, y - 1), (x + .5, y - 6), (x + 2, y - 1), (x + 4, y - 4), (x + 3, y + 4), (x - 2, y + 4)], R[3]); c.line(x - 2, y - 2, x - 2, y + 2, R[5]); c.r(x + 2, y, 1, 3, R[2])
            elif k == 1: c.el(x + .5, y + .5, 4.6, 4.6, R[3]); [c.p(round(x + 3 * math.cos(a)), round(y + 3 * math.sin(a)), R[5]) for a in (2.4, 3.4, 4.4)]; c.el(x + .5, y + .5, 1.6, 1.6, GOLD[4])
            else: c.poly([(x - 4, y - 5), (x + 5, y - 5), (x + 1, y + 4), (x, y + 4)], R[3]); c.r(x - 4, y - 6, 9, 2, R[5]); c.line(x - 2, y - 3, x, y + 2, R[4])
        c.glow((c.a[..., 3] > 0) & (YY < -2), R[4])
    return f
for i, R in enumerate((PINK, BLUE, PURPLE)): art(f'v_glass{i}', 'venus', depth=2)(bloom(R, i))
@art('v_window', 'venus', depth=4)                          # a window, with nothing round it
def window(c):
    c.r(-20, -30, 40, 34, WOOD[3]); c.r(-20, -30, 40, 2, WOOD[5]); c.r(-20, -30, 2, 34, WOOD[4]); c.r(18, -28, 2, 32, WOOD[1])
    for x in (-17, 1): c.r(x, -27, 16, 27, BLUE[4]); q = rect(x, -27, 16, 27); c.fill(q & ((XX - YY) % 23 < 5), BLUE[5]); c.fill(q & ((XX - YY) % 23 == 8), WHITE[5]); c.r(x, -14, 16, 2, WOOD[3])
    c.r(-23, 3, 46, 3, WOOD[4]); c.r(-23, 3, 46, 1, WOOD[5]); c.r(-23, 6, 46, 1, WOOD[1]); [c.r(x, 6, 3, 4, WOOD[2]) for x in (-17, 14)]; [c.poly(p, RED[3]) for p in ([(-19, -28), (-9, -28), (-15, -12), (-19, -2)], [(19, -28), (9, -28), (15, -12), (19, -2)])]; [c.line(s * 16, -27, s * 17, -8, RED[4 if s < 0 else 2]) for s in (-1, 1)]; c.r(-21, -31, 42, 2, GOLD[3]); c.r(3, -3, 4, 6, PINK[3]); c.r(4, -7, 1, 4, LEAF[3]); c.ball(4.5, -9, 2.4, 2.4, PINK, False)
@art('v_cactus', 'venus', depth=3)                          # Trevor II, under glass
def cactus(c):
    c.poly([(-8, 0), (8, 0), (6, 9), (-6, 9)], ORANGE[2]); c.r(-9, -2, 18, 3, ORANGE[3]); c.r(-9, -2, 18, 1, ORANGE[5]); c.tube(-3, -15, 7, 13, GREEN); c.el(.5, -15, 3.4, 3, GREEN[4]); c.r(4, -10, 4, 3, GREEN[2]); c.r(6, -13, 2, 4, GREEN[3]); [c.p(x, y, CREAM[5]) for x, y in ((-2, -12), (1, -9), (-1, -6), (2, -14), (3, -5))]; c.ball(1, -19, 2.6, 2.2, PINK, False)
    c.curve([(-9, -3), (-12, -28), (0, -28)], WHITE[5]); c.curve([(9, -3), (12, -28), (0, -28)], BLUE[4]); c.r(-1, -30, 3, 3, WHITE[5]); c.line(-6, -20, -5, -9, WHITE[5])
def columns(hs, seed):
    def f(c):
        for x, h, w in hs:
            c.r(x, B - h, w, h, ASH[2]); c.r(x, B - h, 2, h, ASH[4]); c.r(x + w - 3, B - h, 3, h, ASH[1]); c.poly([(x, B - h), (x + 2, B - h - 4), (x + w - 2, B - h - 4), (x + w, B - h), (x + w - 2, B - h + 2), (x + 2, B - h + 2)], ASH[4]); c.line(x + 2, B - h - 4, x + w - 3, B - h - 4, ASH[5]); [c.r(x + 1, y, w - 2, 1, ASH[1]) for y in range(B - h + 9 + (x % 5), B - 2, 11)]
        [c.r(x + w - 1, B - 3, 1, 3, LAVA[3]) for x, h, w in hs[::2]]
    return f
art('v_col0', 'venus', depth=8)(columns([(-6, 40, 11), (5, 30, 9), (-13, 25, 9), (-2, 16, 10), (7, 11, 7)], 1)); art('v_col1', 'venus', depth=8)(columns([(-9, 26, 10), (1, 34, 10), (-4, 14, 10), (6, 13, 8)], 2)); art('v_col2', 'venus', depth=6)(columns([(-8, 13, 9), (1, 17, 9), (-2, 7, 9)], 3))
@art('v_lamp', 'venus', depth=4)
def lamp(c): c.r(-1, -20, 3, 28, COPPER[3]); c.r(-1, -20, 1, 28, COPPER[5]); c.r(-5, 7, 11, 3, COPPER[2]); c.r(-5, 7, 11, 1, COPPER[4]); c.poly([(-7, -22), (8, -22), (5, -29), (-4, -29)], TEAL[3]); c.line(-7, -22, 7, -22, TEAL[1]); c.line(-4, -29, 4, -29, TEAL[5]); c.r(-3, -21, 7, 4, GOLD[5]); c.glowr(-3, -21, 7, 4, GLOW['lamp']); c.light(0, -14, 3, 'lamp')
@art('v_halfchair', 'venus', depth=3)
def halfchair(c): c.r(-7, -17, 3, 26, WOOD[3]); c.r(-7, -17, 1, 26, WOOD[5]); c.poly([(-7, -17), (3, -17), (1, -12), (4, -8), (0, -5), (-7, -5)], TEAL[3]); c.line(-6, -16, 2, -16, TEAL[5]); c.poly([(-7, -1), (5, -1), (2, 3), (-7, 3)], TEAL[4]); c.poly([(-7, 3), (2, 3), (0, 5), (-7, 5)], TEAL[2]); [c.p(x, y, IRON[1]) for x, y in ((4, -8), (2, -12), (4, 0), (1, 4), (3, -15))]
@art('v_chair', 'venus', depth=6)                           # Dr. Simmons's: whole, and comfortable
def chair(c): c.box(-11, -17, 22, 15, RED, 3); c.box(-14, -6, 6, 14, RED, 2); c.box(8, -6, 6, 14, RED, 2); c.r(-8, -3, 16, 6, RED[4]); c.r(-8, -3, 16, 1, RED[5]); c.r(-8, 3, 16, 5, RED[2]); [c.p(x, -12, RED[1]) for x in (-6, 0, 6)]; c.r(-13, 8, 3, 2, WOOD[2]); c.r(10, 8, 3, 2, WOOD[2]); c.r(-5, -5, 8, 3, WHITE[5]); c.r(-4, -4, 5, 1, INDIGO[3])
@art('v_mouth', 'venus', depth=10)
def mouth(c): stone(c, ASH, -17, 9, 10, 26); stone(c, ASH, 17, 9, 10, 22); stone(c, ASH, -2, -9, 18, 15); m = (oval(0, -1, 11, 11) | rect(-11, -1, 22, 11)) & (YY < 10); c.fill(m, INK); c.fill(m & (YY > 5), ASH[1]); c.r(-14, -14, 3, 9, LAVA[3]); c.r(-13, -14, 1, 7, LAVA[5]); c.glow(rect(-14, -14, 3, 9), GLOW['fire'])
@art('questSock', 'venus', depth=2)
def sock(c): c.poly([(-5, -11), (2, -11), (2, 0), (8, 1), (9, 5), (6, 7), (-3, 6), (-5, 2)], TEAL[3]); [c.r(-5, y, 7, 2, GOLD[4]) for y in (-8, -4)]; c.r(-6, -13, 9, 3, CREAM[4]); c.r(-6, -13, 9, 1, CREAM[5]); c.poly([(6, 1), (9, 2), (9, 5), (6, 7)], ORANGE[3]); c.r(-5, -10, 1, 10, TEAL[5]); c.p(0, 3, TEAL[1])
@art('v_fall', 'venus', frames=6, shadow=None, outline=False)   # lava coming down off the high ground, three tiles wide
def fall(c, f):
    for x in range(-36, 36):
        a = abs(x) / 36; edge = 1 if a > .9 else 0; s = (x * 7) % 5
        for y in range(-26, 13):
            k = 1 if edge else 2 + ((y * 1 - f * 3 + s * 5 + (x // 5) * 7) % 18 < 7) + ((y - f * 3 + (x // 4) * 11) % 18 < 2)
            if y < -22: k = 4
            c.p(x, y, LAVA[min(5, k)])
    for i, x in enumerate(range(-32, 34, 8)): c.ball(x + (f + i) % 2, 11 + (i + f) % 2, 5, 3, [LAVA[2], LAVA[3], LAVA[3], LAVA[4], LAVA[5], LAVA[5]], False)
    c.glow(rect(-36, -26, 72, 40), GLOW['fire']); c.light(0, 6, 3.4, 'fire')
def pop(R, seed):                                               # a slab of crust, cracked, with the light coming through
    def f(c):
        r = random.Random(seed)
        for x, y, w, h in ((-7, 0, 9, 5), (6, 3, 8, 4), (3, -5, 6, 3)): c.el(x, y + 2, w, h, R[0]); c.el(x, y, w, h, R[2]); c.el(x - 1, y - 1, w - 2, h - 1.6, R[3])
        c.line(-13, 1, -4, 4, LAVA[3]); c.line(-4, 4, 1, 0, LAVA[4]); c.line(1, 0, 11, 0, LAVA[3]); c.glow(rect(-14, -1, 28, 6) & (c.a[..., 0] > 240), GLOW['fire'])
    return f
art('v_crust0', 'venus', shadow=None)(pop(ASH, 1)); art('v_crust1', 'venus', shadow=None)(pop([PLUM[0], PLUM[1], PLUM[2], PLUM[3], PLUM[4], PLUM[5]], 2))
@art('v_sewing', 'venus', depth=5)                          # Nadia's bench: a sewing machine and bolts of cloth
def sewing(c): c.box(-21, -5, 42, 5, WOOD, 4); [c.r(x, 0, 3, 9, WOOD[2]) for x in (-19, 16)]; c.r(-13, -17, 14, 4, IRON[2]); c.r(-13, -17, 14, 1, IRON[4]); c.r(-3, -14, 4, 6, IRON[2]); c.r(-12, -13, 2, 4, METAL[4]); c.r(-15, -9, 18, 2, IRON[3]); c.el(3, -14, 3, 3, GOLD[3]); c.poly([(-15, -8), (-24, 0), (-16, 4), (-9, -6)], PINK[3]); [c.pipe(6, -9 - i * 5, 14, 5, R) or c.el(20, -7 - i * 5, 2, 2.4, R[1]) for i, R in enumerate((TEAL, PURPLE, GOLD))]
@art('v_basket', 'venus', depth=4)
def basket(c): c.poly([(-10, -4), (10, -4), (8, 7), (-8, 7)], STRAW[3]); [c.line(x, -4, x * .8, 6, STRAW[1]) for x in range(-8, 10, 4)]; c.r(-11, -5, 22, 2, STRAW[5]); [c.ball(x, -7, 5, 4, R, False) for x, R in ((-5, RED), (5, BLUE), (0, WHITE))]
