"""
The Galactic Hub, built by the people who live there. Nobody here has ever seen a house from Earth. Each power builds out of what it is:

  Carnelian   horned, hot, always about to move on: hides stretched over their own shed horns. You go in between two tusks. Light: embers
  Prasnian    horned, vain, exact: buds of jade grown plate by plate, dead symmetrical. The way in is low, so that everybody bows
  Hyacinite   living crystal: they don't build, they grow, and some of it doesn't touch the rest. You go in through a clear facet
  Kitrinos    they hatch from roe, and never got over it: heaps of golden bubbles, somebody working in each. The way in is a burst one
  Moviton     nothing they own stays put: hulls on folded legs, one eye open, a hatch where you'd not look

  The station itself is older than all of them: mother-of-pearl, grown in ribs.
"""
from px import *
from hub import BONEH, VIOL, CORL
from outer_people import AMBER, PEARL, ROSEQ, SKY, RUST, NIGHT, LILAC

HIDE = ramp('3a1430', '661c34', '9c3038', 'cc5040', 'ec8050', 'ffc080'); HORN = ramp('4a3048', '7c5a60', 'b4907c', 'e0c49c', 'f8e8c4', 'fffaec'); JADEQ = ramp('0c3440', '145450', '208464', '3cb47c', '84dc9c', 'd4fcc4'); GILT = ramp('5c2c30', '98582c', 'd8942c', 'fcc848', 'ffe888', 'fffce0')
ROE = ramp('5a2438', '984034', 'd87c2c', 'fcb440', 'ffdc7c', 'fff8d0'); HULLM = ramp('1c1838', '302a54', '4c4474', '6c6498', '988fc0', 'd0c8ec'); NEB = ramp('2c2458', '4a4088', '7468b8', 'a498dc', 'd0c8f4', 'f8f4ff'); CYQ = ramp('0c3a5a', '12688a', '1fa6c0', '4fdcee', 'a4f6ff', 'f0ffff')
EMB, GRN, PAL, YOLK, CRLQ = (255, 150, 70), (150, 255, 170), (190, 210, 255), (255, 210, 110), (255, 125, 107)

# ---------------------------------------------------------------- Carnelian
def tusk(c, x, y, dx, h, w=5, bend=.5, R=HORN):
    """A great horn, base at (x, y), curving over by dx and up by h."""
    n = 30
    for i in range(n + 1):
        t = i / n; k = 1 - t; a = k * k * x + 2 * k * t * (x + dx * bend * -.6) + t * t * (x + dx); b = k * k * y + 2 * k * t * (y - h * .7) + t * t * (y - h); r = max(.8, w * (1 - t * .86)); c.el(a, b, r, r * .9, R[2]); c.el(a - r * .24, b - r * .1, r * .72, r * .7, R[3]); c.el(a - r * .42, b - r * .2, r * .32, r * .4, R[5 if t > .75 else 4])
    for t in (.18, .32, .46, .6): k = 1 - t; a = k * k * x + 2 * k * t * (x + dx * bend * -.6) + t * t * (x + dx); b = k * k * y + 2 * k * t * (y - h * .7) + t * t * (y - h); r = w * (1 - t * .86); c.line(a - r * .6, b, a + r * .8, b + 1, R[1])
def hide(c, pts, seams=(), R=HIDE):
    m = polygon(pts); xs = [p[0] for p in pts]; x0, x1 = min(xs), max(xs); u = (XX - x0) / (x1 - x0); w = u + .05 * np.sin(YY * .22); c.fill(m, R[3]); c.fill(m & (w < .24), R[4]); c.fill(m & (w > .66), R[2]); c.fill(m & (w > .88), R[1])
    e = m & ~np.roll(m, 1, 0) & ~np.roll(m, 2, 0); c.fill(m & ~np.roll(m, 2, 0), R[5])
    for a, b, d, f in seams: c.line(a, b, d, f, R[1]); n = int(max(abs(d - a), abs(f - b)) // 5); [c.r(round(a + (d - a) * i / n) - 1, round(b + (f - b) * i / n), 3, 1, HORN[4]) for i in range(1, n)]
def slit(c, x, base, w, h, lit=EMB, A=ORANGE, B=GOLD, dark=HIDE):
    """The way in: a tear, hot inside."""
    m = lambda k: polygon([(x, base - h - k), (x + w * .5 + k * .6, base - h * .45), (x + w * .42 + k, base), (x - w * .42 - k, base), (x - w * .5 - k * .6, base - h * .45)]); c.fill(m(3), dark[0]); c.fill(m(0), A[2]); c.fill(m(-3), A[3]); c.fill(m(-6), B[4]); c.glow(m(0), lit); c.r(round(x - w * .5) - 2, base, w + 4, 2, dark[1])
def veins(c, L, col=ORANGE, lit=EMB):
    """Heat, showing through the skin."""
    for p in L: [c.line(*a, *b, col[4]) for a, b in zip(p, p[1:])]; [c.glowr(min(a[0], b[0]), min(a[1], b[1]), abs(a[0] - b[0]) + 1, abs(a[1] - b[1]) + 1, lit) for a, b in zip(p, p[1:])]
@art('ah_carHall', 'hubgrown', depth=20)
def car_hall(c):
    """Where they meet: a crown of horns, one from everybody who ever came to a meeting."""
    for x, dx, h, w in ((-46, 22, 62, 7), (46, -22, 62, 7), (-26, 12, 82, 7), (26, -12, 82, 7)): tusk(c, x, 2, dx, h, w)
    hide(c, [(-52, 9), (-45, -22), (-28, -42), (-10, -51), (0, -47), (10, -51), (28, -42), (45, -22), (52, 9)], [(-27, -40, -33, 8), (27, -40, 33, 8)])
    veins(c, [[(-46, 2), (-41, -9), (-43, -18)], [(-41, -9), (-37, -14)], [(45, 4), (40, -8), (42, -17)], [(40, -8), (36, -12)], [(-20, -30), (-17, -38)], [(20, -30), (17, -38)]])
    slit(c, 0, 9, 26, 40); tusk(c, -19, 9, 15, 52, 6, .9); tusk(c, 19, 9, -15, 52, 6, .9); [c.ball(x, 8, 5, 4, HORN, False) for x in (-50, 50)]; c.light(0, 10, 4, 'fire')
@art('ah_carDen', 'hubgrown', depth=16)
def car_den(c):
    """A den: one hide, four horns, and the end of a very old argument about whose hide it was."""
    tusk(c, -24, 3, -16, 46, 6, -.4); tusk(c, 26, 3, 15, 40, 6, -.4); hide(c, [(-34, 9), (-29, -13), (-14, -28), (4, -33), (20, -25), (30, -10), (34, 9)], [(12, -28, 21, 8)], ramp('3c1a30', '6c2c34', 'a04c38', 'd07840', 'f0a858', 'ffdc94')); tusk(c, 4, -25, 7, 26, 4, -.3)
    veins(c, [[(-28, 4), (-24, -6), (-26, -13)], [(26, 5), (22, -4)]]); slit(c, -5, 9, 19, 27); tusk(c, -19, 9, 9, 34, 5, 1.2); c.ball(29, 7, 5, 4, HORN, False); c.light(-5, 12, 3, 'fire')

# ---------------------------------------------------------------- Prasnian
def plate(c, x, y, w, h, s=0, R=JADEQ, tip=GILT):
    """One leaf of jade, gold along its edge. s: which way it leans."""
    P = [(x - w, y), (x - w * .96 + s * .4, y - h * .5), (x + s, y - h), (x + w * .96 + s * .4, y - h * .5), (x + w, y)]; m = polygon(P); o = C(); o.fill(m, R[3]); o.fill(m & (XX < x - w * .25 + s * .5), R[4]); o.fill(m & (XX > x + w * .35 + s * .5), R[2]); o.line(x, y, x + s, y - h + 3, R[1])
    for i in (1, 2, 3): k = i / 4; [o.line(x + s * k, y - h * k, x + q * w * .8 + s * k, y - h * (k + .1), R[2 if q < 0 else 1]) for q in (-1, 1)]
    o.a[~m] = 0
    e = m & ~(np.roll(m, 2, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); o.fill(e, tip[3]); o.fill(e & (XX < x), tip[4]); o.r(round(x + s) - 1, round(y - h) - 1, 3, 3, tip[5]); c.put(o)
def bow(c, w, h, base=10):
    """The way in. It's low. That's the point of it."""
    m = lambda k: oval(0, base, w + k, h + k) & (YY < base); c.fill(m(4), GILT[2]); c.fill(m(3), GILT[4]); c.fill(m(0), JADEQ[0]); c.fill(m(0) & (YY > base - h * .6), (24, 84, 84)); c.fill(oval(0, base, w * .6, h * .5) & (YY < base), GILT[3]); c.glow(m(0), GRN); [c.r(-w - 6 - j * 3, base + j, 2 * w + 12 + j * 6, 1, GILT[4 - j]) for j in range(2)]
@art('ah_praBud', 'hubgrown', depth=22)
def pra_bud(c):
    """The throne bud. It opens on state occasions. There's a rehearsal on Tuesdays."""
    for y, xs, w, h, s in ((-46, (-15, 15), 9, 44, .22), (-42, (0,), 11, 60, 0), (-24, (-31, 31), 11, 46, .30), (-22, (-11, 11), 13, 48, .12), (-2, (-43, 43), 11, 40, .34), (-2, (-24, 24), 14, 42, .22), (10, (-49, 49), 9, 27, .40)): [plate(c, x, y, w, h, x * s) for x in xs]
    plate(c, 0, 4, 17, 48); [plate(c, x, 10, 14, 34, x * .2) for x in (-33, 33)]; c.fill(oval(0, -28, 6, 8), GILT[2]); c.fill(oval(0, -28, 4.6, 6.4), GRN); c.r(-1, -33, 2, 10, JADEQ[0]); c.glow(oval(0, -28, 4.6, 6.4), GRN); bow(c, 17, 16); c.light(0, 12, 3, '#96ffaa'); c.light(0, -28, 3, '#96ffaa')
@art('ah_praCell', 'hubgrown', depth=16)
def pra_cell(c):
    """An officer's cell: a smaller bud, shut. The plates are counted every morning."""
    for y, xs, w, h, s in ((-26, (-10, 10), 7, 26, .2), (-22, (0,), 9, 40, 0), (-8, (-20, 20), 9, 30, .28), (4, (-27, 27), 9, 26, .34)): [plate(c, x, y, w, h, x * s) for x in xs]
    c.fill(oval(0, -10, 20, 18) & (YY < 8), JADEQ[1]); plate(c, 0, 2, 13, 36); [plate(c, x, 10, 11, 25, x * .16) for x in (-20, 20)]; [(c.fill(oval(x, -12, 1.6, 3.6), GRN), c.glow(oval(x, -12, 1.6, 3.6), GRN)) for x in (-6, 7)]; bow(c, 11, 11); c.light(0, 12, 2.4, '#96ffaa')

# ---------------------------------------------------------------- Hyacinite
def shard(c, pts, R, lit=PAL):
    """A crystal: base left, base right, then its shoulder and tip. Three flat faces, no more."""
    (ax, ay), (bx, by), (sx, sy), (tx, ty) = pts; mx = ax + (bx - ax) * .42; my = max(ay, by) + 1; lx = ax + (sx - bx); ly = sy + (ay - by); o = C()
    L_, M_, R_ = [(ax, ay), (mx, my), (lx + (sx - lx) * .42, sy + 3), (tx, ty), (lx, ly)], None, [(mx, my), (bx, by), (sx, sy), (tx, ty), (lx + (sx - lx) * .42, sy + 3)]; m = polygon(L_) | polygon(R_); o.fill(polygon(R_), R[2]); o.fill(polygon(L_), R[4]); o.line(mx, my, lx + (sx - lx) * .42, sy + 3, R[3], 2); o.line(lx + (sx - lx) * .42, sy + 3, tx, ty, R[5]); o.line(ax, ay, lx, ly, R[5]); o.line(lx, ly, tx, ty, R[5]); o.poly([(mx, my), (mx + (bx - mx) * .5, my), (lx + (sx - lx) * .7, sy + 6), (lx + (sx - lx) * .45, sy + 6)], R[3]); o.glow(m, lit); c.put(o)
def facet(c, x, base, w, h, lit=PAL):
    """The way in: a face you can see through, and then walk through."""
    m = lambda k: polygon([(x - w - k, base), (x - w * .62 - k, base - h * .7), (x + w * .1, base - h - k * 1.4), (x + w * .8 + k, base - h * .62), (x + w + k, base)]); c.fill(m(3), GILT[4]); c.fill(m(1.6), WHITE[5]); c.fill(m(0), INDIGO[1]); c.fill(m(0) & (XX - YY * .6 < x - (base - h * .5) * .6), INDIGO[2]); c.fill(m(0) & (np.abs(XX - YY * .5 - x + base * .5 - h * .35) < 1.4), SKY[5]); c.glow(m(0), lit)
@art('ah_hyaChoir', 'hubgrown', depth=20)
def hya_choir(c):
    """The thinking crystal. The three at the top aren't attached to it. They're just of the same opinion."""
    shard(c, [(-34, 8), (-19, 9), (-42, -30), (-54, -46)], PURPLE); shard(c, [(20, 9), (35, 8), (54, -26), (56, -46)], TEAL); shard(c, [(-22, 9), (-3, 9), (-20, -52), (-34, -78)], INDIGO); shard(c, [(4, 9), (24, 9), (38, -44), (34, -70)], PURPLE); shard(c, [(-15, 10), (17, 10), (14, -58), (0, -86)], SKY)
    for x, y, s, R in ((-49, -64, 6, SKY), (-10, -103, 7, ROSEQ), (47, -68, 6, SKY), (20, -92, 4, PURPLE)): c.poly([(x - s, y), (x, y - s * 1.5), (x + s, y), (x, y + s * 1.7)], R[3]); c.poly([(x - s, y), (x, y - s * 1.5), (x, y + s * 1.7)], R[5]); c.glow(polygon([(x - s, y), (x, y - s * 1.5), (x + s, y), (x, y + s * 1.7)]), PAL)
    shard(c, [(-46, 10), (-35, 10), (-50, -8), (-57, -16)], ROSEQ); shard(c, [(36, 10), (46, 10), (56, -4), (58, -14)], SKY); facet(c, 0, 11, 12, 30); c.light(0, 10, 4, '#becfff')
@art('ah_hyaCell', 'hubgrown', depth=16)
def hya_cell(c):
    """A novice's cell: a geode, split so you can get in. It's still growing. So is the novice."""
    c.ball(0, -8, 32, 21, NIGHT, False); m = oval(0, -8, 32, 21); c.a[(YY >= 11) & m] = 0; n = oval(-1, -7, 25, 17) & (YY < 11); c.fill(n, LILAC[4]); c.fill(oval(-1, -6, 22, 15) & (YY < 11), PURPLE[2])
    for a in np.linspace(math.pi * 1.06, math.pi * 1.94, 9): x, y = -1 + math.cos(a) * 22, -4 + math.sin(a) * 15; k = 7 + 3 * (int(a * 7) % 2); c.poly([(x - math.sin(a) * -4, y + math.cos(a) * -4), (x - math.sin(a) * 4, y + math.cos(a) * 4), (x - math.cos(a) * k, y - math.sin(a) * k)], PURPLE[4 if math.cos(a) < .3 else 3]); c.line(x, y, x - math.cos(a) * (k - 1), y - math.sin(a) * (k - 1), PURPLE[5])
    c.glow(oval(-1, -7, 25, 17) & (YY < 11), (220, 180, 255)); shard(c, [(-20, -22), (-10, -26), (-20, -46), (-26, -55)], ROSEQ); shard(c, [(-7, -27), (7, -27), (6, -54), (0, -66)], PURPLE); shard(c, [(11, -25), (20, -20), (28, -42), (28, -51)], ROSEQ); facet(c, -1, 11, 8, 20); c.light(0, 10, 3, '#dcb4ff')

# ---------------------------------------------------------------- Kitrinos
def bub(c, x, y, r, who=None, R=ROE, lit=YOLK):
    """One of the roe: a gold skin, light inside, and somebody small in a hat."""
    c.el(x, y, r, r, R[1]); c.el(x - .4, y - .5, r - 1, r - 1, R[3]); c.fill(oval(x, y, r - 1, r - 1) & ~oval(x - r * .16, y - r * .2, r - 1, r - 1), R[2]); g = oval(x + .3, y + .6, r * .66, r * .64); c.fill(g, R[4]); c.fill(g & (YY > y + r * .2), R[5] if not who else R[4]); c.glow(g, lit)
    if who:
        X, Y, w = round(x), round(y + r * .3), max(3, round(r * .36)); b = (oval(X, Y, w, w * .95) | rect(X - w, Y, 2 * w, 20)) & g; c.fill(b, PURPLE[2] if who == 1 else TEAL[2]); c.fill(b & (XX < X - w * .3), PURPLE[3] if who == 1 else TEAL[3])
        for q in (-1, 1): c.r(X + (-3 if q < 0 else 1), Y - 1, 2, 2, WHITE[5]); c.r(X + (-2 if q < 0 else 1), Y, 1, 1, INK)
        if who == 2: c.r(X - w, Y - w, 2 * w, 1, NIGHT[1]); c.r(X - w + 2, Y - w - 2, 2 * w - 4, 2, NIGHT[1])
    c.el(x - r * .46, y - r * .52, max(1.2, r * .24), max(1, r * .15), WHITE[5])
def burst(c, x, base, r):
    """The way in: one that's hatched."""
    y = base - r + 1; c.el(x, y, r + 3, r + 3, ROE[1]); c.el(x - .4, y - .4, r + 2, r + 2, ROE[4]); m = oval(x, y, r, r); c.fill(m, NIGHT[1]); c.fill(m & (YY > y), (70, 44, 60)); c.fill(oval(x, y + r * .5, r * .7, r * .34), ROE[3]); c.glow(m, YOLK)
    for a in np.arange(10) * math.pi / 5 + .2: c.poly([(x + math.cos(a - .22) * (r + 2), y + math.sin(a - .22) * (r + 2)), (x + math.cos(a) * (r + 6), y + math.sin(a) * (r + 6)), (x + math.cos(a + .22) * (r + 2), y + math.sin(a + .22) * (r + 2))], ROE[4 if math.cos(a) < 0 else 3]) if y + math.sin(a) * (r + 6) < base else None
    c.r(x - r, base, 2 * r, 2, ROE[4])
@art('ah_kitHeap', 'hubgrown', depth=22)
def kit_heap(c):
    """Head office: four hundred and six bubbles, and somebody at a desk in each."""
    for x, y, r, k in ((-6, -96, 10, 0), (-16, -80, 11, 1), (7, -82, 13, 2), (-27, -62, 13, 2), (-3, -62, 14, 1), (21, -62, 13, 0), (-38, -40, 14, 1), (-13, -40, 15, 2), (13, -41, 14, 1), (37, -42, 13, 2), (-45, -16, 13, 0), (-25, -17, 14, 1), (25, -18, 14, 2), (45, -17, 13, 1), (-49, 2, 9, 1), (-33, 1, 11, 2), (33, 1, 11, 0), (49, 2, 9, 1)): bub(c, x, y, r, k)
    bub(c, 0, -20, 14); burst(c, 0, 11, 16); c.el(0, -116, 8, 8, GILT[2]); c.el(-.4, -116.4, 7, 7, GILT[4]); c.el(0, -116, 4.4, 4.4, NIGHT[1]); c.r(0, -118, 8, 4, GILT[4]); c.glow(oval(0, -116, 7, 7), YOLK); c.r(-1, -109, 2, 5, GILT[3]); c.light(0, 10, 4, '#ffd26e'); c.light(0, -50, 5, '#ffd26e')
@art('ah_kitClutch', 'hubgrown', depth=16)
def kit_clutch(c):
    """Staff quarters: a clutch. You move up a bubble every nine years."""
    for x, y, r, k in ((5, -52, 8, 0), (-11, -40, 10, 2), (9, -36, 11, 1), (-23, -21, 11, 1), (24, -20, 11, 2), (0, -20, 10, 0), (-28, -1, 9, 0), (29, 0, 9, 1)): bub(c, x, y, r, k)
    burst(c, 1, 11, 11); c.light(0, 10, 3, '#ffd26e')

# ---------------------------------------------------------------- Moviton
def leg(c, x, y, kx, ky, fx, fy=10):
    """Folded, and ready."""
    c.line(x, y, kx, ky, HULLM[2], 5); c.line(x, y - 1, kx, ky - 1, HULLM[4], 1); c.line(kx, ky, fx, fy - 2, HULLM[1], 4); c.line(kx - 1, ky, fx - 1, fy - 2, HULLM[3], 1); c.ball(kx, ky, 3.6, 3.6, CORL, False); c.r(fx - 4, fy - 2, 9, 3, HULLM[2]); c.r(fx - 4, fy - 2, 9, 1, HULLM[4])
def peep(c, x, y, r=7):
    """One eye, half shut. It isn't looking at you."""
    c.el(x, y, r + 2, r + 1.4, HULLM[1]); c.el(x, y, r, r * .84, CORL[4]); c.el(x + 1, y + .4, r * .5, r * .62, CORL[2]); c.r(round(x), round(y - r * .4), 2, round(r * .9), INK); c.fill(oval(x, y, r + 1, r + .6) & (YY < y - r * .1), HULLM[3]); c.r(round(x - r), round(y - r * .1), 2 * r, 1, HULLM[5]); c.glow(oval(x, y, r, r * .84) & (YY >= y - r * .1), CRLQ)
def hatch(c, x, base, r):
    """The way in: round, dark, on one side, with the light left on by mistake."""
    y = base - r; c.el(x, y, r + 3, r + 3, HULLM[0]); c.el(x - .4, y - .4, r + 2, r + 2, CORL[3]); c.fill(oval(x, y, r + 2, r + 2) & (XX > x + 2), CORL[2]); m = oval(x, y, r, r); c.fill(m, INK); c.fill(m & (YY > y + r * .1), (74, 34, 60)); c.fill(m & (YY > y + r * .56), CORL[3]); c.glow(m & (YY > y), CRLQ); c.el(x + r + 5, y + 2, r * .66, r + 1, HULLM[2]); c.el(x + r + 4.4, y + 1.4, r * .5, r - .4, HULLM[4]); c.r(x - r - 3, base, 2 * r + 6, 2, HULLM[3])
@art('ah_movHull', 'hubgrown', depth=20)
def mov_hull(c):
    """Dock Nine. It was Dock Six on Monday."""
    leg(c, -34, -14, -54, -26, -50); leg(c, 36, -14, 55, -30, 51); leg(c, -20, -6, -34, 0, -30); leg(c, 28, -8, 37, -1, 33)
    c.poly([(8, -44), (34, -84), (46, -82), (30, -38)], CORL[3]); c.poly([(8, -44), (34, -84), (38, -76), (18, -42)], CORL[5]); c.poly([(-50, -14), (-46, -34), (-26, -48), (4, -52), (34, -46), (50, -30), (54, -14), (34, -2), (-30, 0)], HULLM[2]); c.poly([(-50, -14), (-46, -34), (-26, -48), (4, -52), (34, -46), (20, -40), (-14, -40), (-34, -28), (-40, -12)], HULLM[4]); c.poly([(-46, -12), (54, -14), (34, -2), (-30, 0)], HULLM[1]); [c.line(x, -44 + abs(x) * .12, x * 1.06, -14, HULLM[1]) for x in (-12, 12, 36)]; c.line(-44, -30, 46, -30, CORL[4]); [c.r(x, -26, 5, 3, CRLQ if i % 2 else HULLM[0]) for i, x in enumerate((18, 27, 36, 44))]; c.glowr(16, -27, 34, 5, CRLQ)
    peep(c, -29, -25, 8); c.poly([(-58, -20), (-46, -26), (-47, -14)], HULLM[3]); hatch(c, 1, 11, 11); c.light(1, 8, 3, '#ff7d6b')
@art('ah_movShell', 'hubgrown', depth=16)
def mov_shell(c):
    """The shut shop: something's shell, let to somebody else. Neither of them asks."""
    leg(c, -18, -6, -33, -13, -30); leg(c, 24, -6, 35, -14, 31); P = [(-29, 0), (-31, -16), (-21, -33), (0, -43), (20, -37), (31, -20), (31, -4), (20, 3)]; c.poly(P, HULLM[2]); m = polygon(P); dx, dy = XX - 6, YY + 17; d = np.hypot(dx, dy * 1.1); a = np.arctan2(dy, dx); s = np.mod(np.log(np.maximum(d, 1)) * 3.4 - a, 2 * np.pi); c.fill(m & (s < 1), HULLM[1]); c.fill(m & (s > 1) & (s < 2.4) & (XX < 10), HULLM[4]); c.fill(m & (s > 2.4) & (s < 4), HULLM[3]); c.ball(6, -17, 4, 4, CORL, False); [c.ball(x, y, 3, 3, CORL, False) for x, y in ((-20, -36), (-3, -47), (17, -42))]
    c.line(-20, -36, -27, -50, HULLM[3], 2); peep(c, -28, -54, 6); hatch(c, -8, 11, 9); c.light(-8, 8, 3, '#ff7d6b')

# ---------------------------------------------------------------- the station's own: mother-of-pearl, and older than everybody
@art('ah_light', 'hubgrown', 6, depth=4, shadow=('oval', 0, 9, 7, 3))
def light_(c, f):
    """A lamp that drifts on its string, and leans towards whoever's lost."""
    y = [0, -1, -2, -2, -1, 0][f]; w = [0, 1, 1, 0, -1, -1][f]; c.ball(0, 8, 7, 3.4, NEB, False); c.curve([(0, 7), (5 + w, -8), (0, -20 + y)], NEB[4], 1)
    for x in (-5, -2, 2, 5): c.curve([(x, -25 + y), (x * 1.3 + w, -19 + y), (x * .9, -14 + y + abs(x))], CYQ[3])
    c.dome(0, -25 + y, 11, 14, CYQ); c.fill(oval(0, -26 + y, 7, 8) & (YY < -26 + y), CYQ[5]); c.r(-11, -26 + y, 22, 2, NEB[5]); [c.r(x, -24 + y, 3, 2, NEB[4]) for x in (-10, -4, 2, 8)]; c.glow(oval(0, -25 + y, 11, 14) & (YY < -23 + y), (125, 244, 255)); c.light(0, -18, 4, '#a4f6ff')
@art('ah_seat', 'hubgrown', depth=4)
def seat(c):
    """Somewhere to sit, for whatever you sit with: a wide one, a tall one, and one with a dip."""
    for x, y, w, h, R in ((-14, 7, 11, 9, ROSEQ), (3, 8, 7, 16, CYQ), (17, 7, 9, 7, NEB)): c.poly([(x - 3, y - h), (x + 3, y - h), (x + 6, y + 2), (x - 6, y + 2)], NEB[2]); c.poly([(x - 3, y - h), (x, y - h), (x - 2, y + 2), (x - 6, y + 2)], NEB[4]); c.el(x, y - h, w, 4.4, R[1]); c.el(x, y - h - 1.6, w, 4, R[3]); c.el(x - 1, y - h - 2.4, w * .7, 2.2, R[4]); c.el(x, y - h - 1.4, w * .34, 1.2, R[2])
@art('ah_stall', 'hubgrown', depth=12)
def stall(c):
    """A stall: a shell that opens when there's something to sell. Tongue out means yes."""
    m = lambda k: oval(0, -14, 42 + k, 34 + k) & (YY < -13); rib = np.mod(np.arctan2(YY + 10, XX + .5) * 15 / np.pi, 1) < .5; c.fill(m(0), NEB[3]); c.fill(m(0) & rib, NEB[4]); c.fill(m(0) & (XX > 16), NEB[2]); c.fill(m(0) & rib & (XX > 16), NEB[3]); c.fill(m(0) & ~oval(1, -12.4, 42, 34), NEB[5]); i = oval(0, -13, 35, 25) & (YY < -13); c.fill(i, ROSEQ[1]); c.fill(i & rib, ROSEQ[2]); c.fill(oval(0, -13, 26, 16) & (YY < -13), ROSEQ[3]); c.glow(i, (255, 190, 220))
    for x, y, R in ((-22, -20, AMBER), (-11, -23, TEAL), (0, -25, ROE), (11, -23, PURPLE), (22, -20, AMBER)): c.line(x, y - 9, x, y - 5, NEB[5]); c.ball(x, y, 4, 4.6, R, False); c.glow(oval(x, y, 3, 3.6), R[4])
    c.el(0, -4, 42, 12, NEB[1]); c.el(0, -7, 42, 11, NEB[3]); c.fill(oval(0, -7, 42, 11) & (XX < -8), NEB[4]); c.el(0, -8, 38, 8, ROSEQ[4]); c.fill(oval(0, -8, 38, 8) & (YY > -5), ROSEQ[3]); c.poly([(-12, -5), (12, -5), (15, 6), (8, 11), (-8, 11), (-15, 6)], ROSEQ[3]); c.poly([(-12, -5), (0, -5), (-3, 11), (-8, 11), (-15, 6)], ROSEQ[4]); c.line(0, -3, 0, 8, ROSEQ[2]); [c.ball(x, 6, 8, 4, NEB, False) for x in (-30, 30)]
    for x, y, R in ((-28, -10, CYQ), (-20, -9, CYQ), (20, -9, JADEQ), (28, -10, JADEQ), (24, -13, JADEQ), (-24, -13, CYQ)): c.ball(x, y, 3.6, 3, R, False)
    c.light(0, -10, 3.4, '#ffc4d4')

@art('ah_floor', 'hubgrown', outline=False, shadow=None)
def floor(c):
    """The deck, eight tiles square, and it repeats: grown, a ring at a time, by something that lived here first. Kept quiet, so people show up on it."""
    k = 2 * np.pi / 192; x, y = XX * k, YY * k; v = 2.2 * np.sin(x + .8 * np.sin(y)) + 1.7 * np.cos(y - .9 * np.sin(x + 1)) + .7 * np.sin(2 * x + y) + .5 * np.cos(x - 2 * y); t = np.mod(v * .9, 1); b = np.mod(np.floor(v * .9), 4); full = rect(-96, -96, 192, 192)
    for i, h in enumerate(((148, 138, 204), (156, 146, 210), (150, 148, 214), (160, 144, 208))): c.fill(full & (b == i), h)
    c.fill(full & (t < .05), (140, 129, 198)); c.fill(full & (t > .05) & (t < .12), (168, 158, 220))
