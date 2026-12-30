"""The Silent City, hung up: every home, shop and public place. What it's all made of is explained in barnard_grown.py."""
from px import *
from people import tint
from barnard_grown import RIB, FROST, LILAC, MINT, BLUSH, SKY, GOLDL, COOL, ROSEL, SNOWY, pearl, path, limb, slit, bead, drop, root

DUSK, JADE, WISP, SLATEP, PLUMP, TIDE = (pearl(h) for h in ('6f6cc4', '78bfa8', 'd8e2fa', '7f92b8', '9a6cc0', '4f9cc0'))
INNER = ramp('1a1242', '3a2468', '5c3488', '8a4ca0', 'b870b8', 'e0a0d0')
SHELLS = [FROST, LILAC, MINT, SKY, BLUSH, DUSK, JADE, WISP, SLATEP, PLUMP, TIDE]

# ---------------------------------------------------------------- pods, in six shapes
SHAPES = dict(
    tear=lambda u: .16 + .84 * np.sin(np.clip(u * 1.18, 0, 1) * np.pi / 2) ** 1.25 * (1 - .10 * np.clip((u - .82) / .18, 0, 1)),
    bulb=lambda u: np.where(u < .16, .16 + u * .8, np.sqrt(np.clip(1 - ((u - .60) / .47) ** 2, .02, 1))),
    long=lambda u: .20 + .80 * np.clip(u * 2.2, 0, 1) ** .7 * (1 - .20 * u),
    twice=lambda u: np.where(u < .42, .12 + .60 * np.sqrt(np.clip(1 - ((u - .25) / .22) ** 2, 0, 1)), .30 + .70 * np.sqrt(np.clip(1 - ((u - .74) / .34) ** 2, 0, 1))),
    bell=lambda u: .20 + .34 * np.clip(u * 2, 0, 1) ** .6 + .46 * np.clip((u - .45) / .55, 0, 1) ** 1.9,
    fold=lambda u: (.18 + .82 * np.clip(u * 1.3, 0, 1) ** .8) * (1 + .07 * np.sin(u * 21)))
def thins(c, m, spots, L, R):
    for x, y, rx, ry in spots:
        t = oval(x, y, rx, ry) & m; c.fill(oval(x, y, rx + 1, ry + 1) & m, R[5]); c.fill(t, L[2]); c.fill(oval(x, y + ry * .2, rx * .8, ry * .74) & m, L[3]); c.fill(oval(x - rx * .1, y + ry * .35, max(.7, rx * .45), max(.7, ry * .42)) & m, L[5]); c.glow(t, L[4])
def pod(c, cx, top, bot, w, R, L=GOLDL, seed=1, shape='tear', thin='spots', mouth=0, lean=0, mw=5, mh=19, hem=True, cap=.13):
    """A hung shell. thin: how its light shows ('spots', 'ring', 'slits', 'one', 'string', 'bands'). mouth: where the way in is (None: nowhere)."""
    r = random.Random(seed); h = bot - top; u = np.clip((YY - top) / h, 0, 1); mid = cx + lean * u; half = w / 2 * SHAPES[shape](u); ph = r.random() * 6
    drip = 2.2 * np.sin((XX - cx) * .62 + ph) + 1.2 * np.sin((XX - cx) * 1.25 + ph) if hem else 0
    m = (np.abs(XX + .5 - mid) <= half) & (YY >= top) & (YY < bot + drip); v = (XX + .5 - mid) / np.maximum(half, 1)
    c.fill(m, R[3]); c.fill(m & (v > .36 + .06 * np.sin(YY * .3)), R[2]); c.fill(m & (v > .78), R[1]); c.fill(m & (v < -.42), R[4]); c.fill(m & (v < -.9), R[3])
    if thin == 'bands':
        for k in np.arange(.3, .95, .13): c.fill(m & (np.abs(u - k - .03 * v * v) < .9 / h), R[1]); c.fill(m & (np.abs(u - k - .03 * v * v - 1.6 / h) < .6 / h) & (v < .3), R[5])
    else:
        for k in (-.62, -.2, .22, .6): c.fill(m & (np.abs(v - k - .05 * np.sin(YY * .22 + k * 9)) < 1.0 / np.maximum(half, 1)) & (u > .12), R[2] if k < .3 else R[1])
    W_ = lambda b: w / 2 * float(SHAPES[shape](np.array(b))); at = lambda a, b: (cx + lean * b + a * W_(b), top + h * b); S_ = []
    if thin == 'spots':
        for _ in range(80):
            if len(S_) >= 3 + int(w * h / 1700): break
            b = r.uniform(.3, .72); x, y = at(r.uniform(-.55, .5), b); q = r.uniform(2.6, 5.2)
            if all(math.hypot(x - X, y - Y) > q + X2 + 4 for X, Y, X2, _y in S_) and not (mouth is not None and abs(x - cx - lean - mouth) < mw + q + 2 and y + q * 1.6 > bot - mh - 5): S_.append((x, y, q, q * r.uniform(1, 1.6)))
    if thin == 'ring': b = .46; n = max(3, int(W_(b) / 4.6)); S_ = [(at(a, b)[0], at(a, b)[1] + 2.4 * (1 - a * a), 2.4, 3.6) for a in np.linspace(-.7, .66, n)]
    if thin == 'slits': S_ = [(at(a, .48)[0], at(a, .48)[1] + (4 if i % 2 else 0), 1.6, h * .11) for i, a in enumerate((-.56, -.2, .16, .5))]
    if thin == 'one': x, y = at(-.06, .46); q = min(W_(.46) * .5, 11); S_ = [(x, y, q, q * 1.1)]
    if thin == 'string': S_ = [(at(.5 * math.sin(b * 11), b)[0], at(0, b)[1], 2 + 1.6 * b, 2.2 + 1.8 * b) for b in np.linspace(.24, .66, 5)]
    if thin == 'bands': S_ = [(at(a, b)[0], at(a, b)[1], 2.2, 2.2) for a, b in ((-.4, .37), (.25, .37), (-.1, .5), (.45, .5), (-.5, .63), (.2, .63))]
    thins(c, m, [q for q in S_ if not (mouth is not None and abs(q[0] - cx - lean - mouth) < mw + 1 and q[1] + q[3] > bot - mh - 4)], L, R)
    c.fill(m & ~np.roll(m, 1, 0) & (v < .5), R[5]); c.fill(m & (YY >= bot + drip - 1.2), R[5])
    if cap: k = m & (u < cap + .02 * np.sin(XX * .9)); c.fill(k, SNOWY[4]); c.fill(k & (v > .2), SNOWY[2])
    if mouth is not None: slit(c, cx + lean + mouth, bot + 1, mw, mh, L, R)
    return m
def ladder(c, x, y, L):
    """Under a pod that hangs too high to step into: a string of light to go up by."""
    [(c.el(x, q, 1.4, 1.4, L[4]), c.glowr(x - 2, q - 2, 4, 4, L[4])) for q in range(round(y) + 3, 7, 5)]; s = oval(x, 9, 9, 3); c.fill(s, L[3]); c.fill(oval(x, 9, 5, 1.6), L[5]); c.glow(s, L[3])
def sprig(c, x, y, s=1, L=ROSEL, h=12): limb(c, [(x, y), (x - s, y - h * .7), (x + s * 5, y - h)], 2.4, .9, snow=False); bead(c, x + s * 5, y - h - 2, 1.8, L)
def foot(c, x, w=9): root(c, x, 9, w)

# ---------------------------------------------------------------- terraces: a spine, and whoever wants to hang from it
K = dict(F=FROST, L=LILAC, M=MINT, S=SKY, B=BLUSH, D=DUSK, J=JADE, W=WISP, G=SLATEP, P=PLUMP, T=TIDE)
def terrace(tiles, arch, pods, legs=(1, 1), sp=()):
    """tiles wide. arch: heights of the spine along the way. pods: (colour, x, top, bottom, width, shape, thins, light), bottom < 0: hung high."""
    def f(c):
        w = tiles * 12 - 5; n = len(arch); pts = [(-w, 9)] * legs[0] + [(-w + 2 * w * i / (n - 1), -a) for i, a in enumerate(arch)] + [(w, 9)] * legs[1]; limb(c, pts, 4.6, 4.2 if legs[1] else 1.6)
        for x, s, L in sp: sprig(c, x, -np.interp(x, [-w + 2 * w * i / (n - 1) for i in range(n)], arch), s, L)
        for i, (k, x, t, b, wd, sh, th, L) in enumerate(pods):
            pod(c, x, -t, b, wd, K[k], L, i * 7 + tiles + t, sh, th, None if b < -5 else 0, mh=min(20, max(14, (t + b) * .3)), mw=4 if wd < 28 else 5)
            if b < -5: ladder(c, x, b, L)
        if legs[0]: foot(c, -w)
        if legs[1]: foot(c, w)
    return f
A, C_, O = GOLDL, COOL, ROSEL
for n, (t, a, p, l, s) in enumerate((
    (3, (56, 70, 62), (('M', -13, 66, 3, 32, 'bulb', 'one', A), ('L', 15, 64, -14, 25, 'tear', 'string', O)), (1, 1), ((6, 1, O),)),
    (4, (62, 82, 66, 74), (('T', -27, 72, 2, 30, 'long', 'slits', A), ('W', 3, 76, 4, 34, 'tear', 'spots', A), ('P', 31, 70, -20, 22, 'bulb', 'one', C_)), (1, 1), ((-14, -1, C_), (18, 1, A))),
    (5, (70, 60, 84, 72, 56), (('S', -37, 64, 4, 34, 'bell', 'ring', A), ('J', -7, 72, -16, 26, 'twice', 'spots', O), ('D', 17, 78, 2, 26, 'long', 'string', A), ('F', 41, 60, 4, 30, 'bulb', 'bands', A)), (1, 1), ((-20, 1, A), (30, 1, O))),
    (6, (58, 78, 66, 90, 70, 60), (('B', -51, 62, 3, 32, 'tear', 'ring', A), ('G', -23, 70, 2, 26, 'long', 'bands', A), ('M', 5, 74, 4, 32, 'bulb', 'spots', O), ('L', 31, 82, -22, 24, 'twice', 'string', C_), ('S', 55, 62, 4, 30, 'fold', 'slits', A)), (1, 1), ((-36, 1, O), (18, -1, A), (44, 1, C_))),
    (3, (48, 58, 80), (('J', -15, 50, 3, 32, 'bulb', 'ring', A), ('F', 13, 68, 3, 30, 'fold', 'slits', A)), (1, 1), ((-4, 1, C_),)),
    (4, (84, 74, 60, 56), (('P', -28, 80, 3, 30, 'twice', 'spots', A), ('S', 2, 64, 2, 32, 'bulb', 'bands', O), ('W', 31, 54, 3, 28, 'bell', 'one', A)), (1, 1), ((-12, 1, A),)),
    (5, (54, 66, 58, 68, 62), (('D', -42, 56, 3, 30, 'bulb', 'spots', C_), ('B', -15, 64, -18, 24, 'tear', 'one', A), ('T', 11, 58, 4, 32, 'bell', 'slits', A), ('L', 41, 62, 3, 30, 'tear', 'string', A)), (1, 1), ((-26, -1, A), (26, 1, O))),
    (3, (76, 88, 70), (('G', -14, 80, 3, 30, 'twice', 'ring', A), ('B', 15, 76, 4, 28, 'long', 'spots', A)), (1, 1), ((0, 1, A), (14, 1, O))),
    (4, (52, 60, 54, 64), (('F', -29, 54, 3, 30, 'bell', 'bands', A), ('T', -1, 56, 3, 28, 'bulb', 'string', A), ('M', 29, 58, 2, 30, 'fold', 'one', O)), (1, 1), ((12, -1, C_),)),
    (6, (80, 64, 60, 70, 84, 66), (('W', -54, 72, 3, 28, 'long', 'spots', A), ('T', -27, 62, 4, 30, 'bulb', 'slits', A), ('P', 1, 60, 2, 30, 'bell', 'ring', A), ('J', 28, 74, -20, 24, 'bulb', 'one', O), ('B', 53, 74, 4, 32, 'twice', 'bands', A)), (1, 1), ((-40, 1, A), (14, 1, O), (40, -1, C_))),
    (5, (60, 72, 88, 74, 58), (('L', -40, 62, 3, 32, 'fold', 'one', A), ('S', -12, 76, 2, 26, 'twice', 'string', C_), ('G', 14, 80, 4, 30, 'tear', 'slits', A), ('D', 41, 60, 3, 28, 'bell', 'spots', A)), (1, 1), ((-26, 1, O), (28, 1, A))),
    (4, (66, 54, 58, 78), (('B', -29, 60, 4, 30, 'bulb', 'slits', A), ('F', -1, 54, 2, 28, 'tear', 'bands', A), ('J', 28, 72, 3, 32, 'long', 'ring', A)), (1, 1), ((-14, 1, A), (12, 1, C_))))):
    art('bh_t%d' % n, 'barnard', depth=16)(terrace(t, a, p, l, s))
def grow(n, tiles):
    """Another terrace, dealt out so that nobody has their neighbour's colour, shape or light."""
    r = random.Random(n * 37 + 5); arch = [r.randrange(50, 88, 2) for _ in range(tiles)]; w = tiles * 12 - 5; m = max(2, round(tiles * .8)); room = (2 * w - 8) / m; pods, was = [], ('',) * 3; high = r.randrange(m) if tiles > 3 else None
    for i in range(m):
        x = round(-w + 4 + room * (i + .5) + r.uniform(-1.5, 1.5)); y = float(np.interp(x, [-w + 2 * w * q / (tiles - 1) for q in range(tiles)], arch)); k, sh, th = (r.choice([q for q in o if q != z]) for o, z in zip(('FLMSBDJWGPT', list(SHAPES), ('spots', 'ring', 'slits', 'one', 'string', 'bands')), was)); was = (k, sh, th)
        pods.append((k, x, round(max(46, y - 3)), -r.randrange(14, 22, 2) if i == high else r.randrange(2, 5), round(min(35, room + r.randrange(0, 5))) - (6 if i == high else 0), sh, th, r.choice((A, A, A, O, C_))))
    return terrace(tiles, arch, pods, (1, 1), [(round(r.uniform(-w + 8, w - 8)), r.choice((-1, 1)), r.choice((A, O, C_))) for _ in range(1 + tiles // 3)])
for n, t in enumerate((3, 4, 5, 6, 3, 4, 5, 4, 5, 4, 3, 6, 4, 5, 4, 5, 4, 3), 12): art('bh_t%d' % n, 'barnard', depth=16)(grow(n, t))
def lone(k, shape, thin, L, top, w, side=1, bot=4, two=None):
    """One crook, one pod: a home with ground of its own."""
    def f(c):
        s = side; limb(c, [(s * 26, 9), (s * 30, -top * .4), (s * 20, -top + 6), (0, -top - 8), (-s * 8, -top + 2)], 5.4, 2.4); sprig(c, s * 28, -top * .5, s, L, 10); foot(c, s * 26, 10); pod(c, -s * 8, -top, bot, w, K[k], L, top + w, shape, thin, 0, mh=21, mw=5)
        if two: q, x, t, b, wd, sh, th = two; pod(c, x, -t, b, wd, K[q], L, t, sh, th, None)
    return f
for n, a in enumerate((('L', 'tear', 'spots', A, 70, 46), ('T', 'bulb', 'ring', A, 62, 44, -1), ('W', 'fold', 'one', A, 72, 42), ('J', 'twice', 'bands', A, 76, 42, -1), ('P', 'bell', 'string', A, 64, 48), ('G', 'long', 'slits', A, 78, 36, -1), ('S', 'bulb', 'one', A, 58, 46), ('B', 'fold', 'spots', A, 66, 44, -1), ('D', 'twice', 'slits', A, 72, 44), ('M', 'bell', 'ring', A, 60, 46, -1),
    ('F', 'tear', 'one', O, 74, 40, -1), ('P', 'bulb', 'bands', A, 56, 46), ('S', 'long', 'string', A, 80, 36, -1), ('B', 'bell', 'slits', A, 66, 46), ('J', 'fold', 'ring', C_, 70, 42), ('W', 'bulb', 'spots', A, 60, 44, -1))):
    art('bh_l%d' % n, 'barnard', depth=14)(lone(*a))

# ---------------------------------------------------------------- shops: burst open, with what they sell on the folds
def burst(R1, R2, wares, petals=2, tip=1, wide=0):
    def f(c):
        W2 = 27 + wide
        for s in (-1, 1):
            limb(c, [(s * 12, 8), (s * (W2 + 1), 0), (s * (W2 + 9), -20), (s * (W2 + 8), -36), (s * (W2 + 2), -42)], 5.4, 1.3, R1, False)
            if petals > 1: limb(c, [(s * 10, 6), (s * 22, -14), (s * (W2 + 1), -42), (s * (W2 + 5), -60), (s * W2, -66)], 5.6, 1.2, R2, False)
        m = (oval(0, -18, W2 + 1, 40) | polygon([(-W2, 9), (-W2, -14), (W2, -14), (W2, 9)])) & (YY < 9); c.fill(m, RIB[1]); c.fill(m & oval(0, -8, W2 - 3, 33), INNER[1]); c.fill(m & oval(0, -2, W2 - 8, 24), INNER[2]); c.glow(m & oval(0, 0, W2 - 7, 25), INNER[3])
        for y, w in ((-33, .62), (-18, .86), (-3, .97)): w = round(W2 * w); c.curve([(-w, y), (0, y + 7), (w, y)], RIB[4], 2); c.curve([(-w, y - 1), (0, y + 6), (w, y - 1)], RIB[5])
        wares(c)
        if tip: limb(c, [(-5, -56), (-3, -70), (6, -78), (13, -72), (8, -67)], 3.2, 1.3, R1, False); drop(c, 9, -59, 3.4, 8, GOLDL)
        slit(c, 0, 10, 6, 13, GOLDL, R1)
    return f
SPOTS = ((-10, -36), (1, -34), (11, -36), (-18, -21), (-7, -18), (6, -18), (17, -21), (-19, -6), (18, -6))
def of(fn): return lambda c: [fn(c, x, y, i) for i, (x, y) in enumerate(SPOTS)]
def w_loaf(c, x, y, i): c.ball(x, y, 4.6, 3.4, GOLDL, False); c.curve([(x - 3, y - 1), (x, y - 3), (x + 3, y - 1)], GOLDL[5])
def w_drop(c, x, y, i): drop(c, x, y, 3.4, 7, (GOLDL, COOL, ROSEL)[i % 3])
def w_shell(c, x, y, i): R = (MINT, WISP, BLUSH)[i % 3]; c.dome(x, y + 3, 4.6, 6, R, False); [c.line(x, y + 2, x + k, y - 2, R[1]) for k in (-2, 0, 2)]
def w_frond(c, x, y, i): L = (COOL, ROSEL)[i % 2]; c.curve([(x, y + 3), (x + 3, y - 5), (x - 2, y - 6)], JADE[4], 1); c.el(x - 2, y - 5, 1.6, 1.6, L[4]); c.r(x - 2, y + 2, 5, 2, SLATEP[3])
def w_slab(c, x, y, i): R = (LILAC, JADE, SKY)[i % 3]; c.r(x - 3, y - 4, 7, 8, R[4]); c.r(x - 3, y - 4, 1, 8, R[5]); [c.r(x - 1, y - 2 + k * 2, 4, 1, R[1]) for k in range(2 + i % 2)]
def w_blade(c, x, y, i): c.curve([(x - 5, y + 1), (x, y + 4), (x + 5, y - 3)], WISP[5], 2); c.r(x - 1, y - 1, 2, 3, PLUMP[3])
def w_bubble(c, x, y, i): c.ball(x, y - 1, 3.6, 3.6, (COOL, ROSEL, MINT)[i % 3], False); c.p(x - 1, y - 3, (255, 255, 255))
def w_ring(c, x, y, i): m = oval(x, y, 4.4, 4) & ~oval(x, y, 2.2, 1.8); c.fill(m, (GOLDL, SKY, BLUSH)[i % 3][3]); c.fill(m & (XX < x), (GOLDL, SKY, BLUSH)[i % 3][4])
for n, (a, b, w, p) in enumerate(((BLUSH, LILAC, w_drop, 2), (JADE, MINT, w_frond, 2), (SKY, FROST, w_slab, 1), (PLUMP, BLUSH, w_shell, 2), (TIDE, WISP, w_blade, 1), (LILAC, SKY, w_bubble, 2), (MINT, JADE, w_ring, 1))): art('bh_s%d' % n, 'barnard', depth=14)(burst(a, b, of(w), p))

# ---------------------------------------------------------------- public places
def bell(c, y, w, h, R, L, seed, n=7, x0=0):
    m = (np.abs(XX + .5 - x0) <= w * np.sin(np.clip((YY - y) / h, 0, 1) * np.pi / 2) ** .62) & (YY >= y) & (YY < y + h + 2.2 * np.cos(XX * .33 + seed)); v = (XX + .5 - x0) / w; u = oval(x0, y + h, w - 4, 6); c.fill(u, L[2]); c.fill(oval(x0, y + h + 1, w - 10, 4), L[4]); c.glow(u, L[4]); c.fill(m, R[3]); c.fill(m & (v > .35), R[2]); c.fill(m & (v > .8), R[1]); c.fill(m & (v < -.45), R[4]); c.fill(m & ~np.roll(m, 3, 0) & (v < .4), SNOWY[4]); c.fill(m & ~np.roll(m, 1, 0), SNOWY[5]); c.fill(m & ~np.roll(m, -1, 0), R[5])
    if n: r = random.Random(seed); thins(c, m, [(x0 + i * w / (n * .53) + r.uniform(-1.5, 1.5), y + h * .58 + abs(i) * 1.3, 3, 5) for i in range(-(n // 2), n // 2 + 1)], L, R)
    return m
@art('bh_hall', 'barnard', depth=26)
def hall(c):
    """The Town Hall. Three bells, not touching, so that everything said in it goes round three times."""
    for s in (-1, 1): limb(c, [(s * 54, 9), (s * 66, -30), (s * 52, -76), (s * 26, -112), (s * 10, -128)], 6.5, 2.4)
    for s in (-1, 1): limb(c, [(s * 62, -40), (s * 74, -56), (s * 70, -70)], 3, 1); bead(c, s * 70, -73, 2.4, COOL)
    bell(c, -118, 20, 20, MINT, COOL, 1, 3); bell(c, -90, 35, 26, SKY, COOL, 2, 5); bell(c, -54, 50, 34, FROST, GOLDL, 3, 7)
    c.fill(oval(0, 4, 52, 11) & (YY < 10), SNOWY[2]); c.fill(oval(0, 2, 50, 9) & (YY < 8), SNOWY[4]); pod(c, 0, -14, 6, 42, LILAC, GOLDL, 6, 'bulb', None, 0, mw=8, mh=17, hem=False, cap=0); [foot(c, s * 54, 11) for s in (-1, 1)]; drop(c, 0, -126, 4, 9, COOL)
@art('bh_echoes', 'barnard', depth=26)
def echoes(c):
    """The Hall of Echoes: a throat of ribs, each inside the last. Whatever goes in takes its time."""
    for i, (w, h) in enumerate(((52, 104), (43, 88), (34, 71), (25, 54), (17, 38))):
        m = oval(0, 9, w, h) & (YY < 9); c.fill(m, (RIB[1], RIB[2], INNER[1], INNER[2], INNER[3])[i]); e = m & ~oval(0, 11, w - 4.5, h - 5); R = (DUSK, PLUMP, LILAC, BLUSH, WISP)[i]; c.fill(e, R[2]); c.fill(e & (XX < w * .2), R[3]); c.fill(m & ~oval(1, 10, w - 1.6, h - 1.6), R[5]); c.glow(e & (i > 1), R[4])
        for s in (-1, 1): bead(c, s * (w - 2) * .72, 9 - h * .70, 1.8, (COOL, ROSEL, GOLDL, GOLDL, GOLDL)[i])
    c.fill(oval(0, 9, 11, 26) & (YY < 9), GOLDL[2]); c.fill(oval(0, 9, 8, 21) & (YY < 9), GOLDL[4]); c.glow(oval(0, 9, 11, 26) & (YY < 9), GOLDL[4]); s = oval(0, 11, 20, 4) & (YY >= 9); c.fill(s, GOLDL[3]); c.fill(oval(0, 10.4, 12, 2.4) & (YY >= 9), GOLDL[5])
    for s in (-1, 1): limb(c, [(s * 52, 9), (s * 60, -20), (s * 56, -48), (s * 62, -60)], 4, 1.2); bead(c, s * 63, -63, 2, COOL)
    m = oval(0, 9, 52, 104) & (YY < 9); c.fill(m & ~np.roll(m, 2, 0) & (np.abs(XX) < 34), SNOWY[4]); sprig(c, 0, -94, 1, GOLDL, 14)
@art('bh_drop', 'barnard', depth=14)
def slowdrop(c):
    """The Slow Drop: their clock. When it lands in the bowl, it's four o'clock. It has a hand's breadth to go."""
    ART['bg_drop']['fn'](c)
@art('bh_counting', 'barnard', depth=20)
def counting(c):
    """The Counting House: one tight coil. The way out is the way in, and somebody writes it down."""
    limb(c, [(-30, 9), (-38, -18), (-30, -40)], 5, 2.4); limb(c, [(30, 9), (38, -18), (30, -40)], 5, 2.4); m = c.ball(0, -24, 32, 32, JADE, False); m = oval(0, -24, 32, 32)
    a = np.arctan2(YY + 24, XX + .5); d = np.hypot(XX + .5, YY + 24); t = (d - a / (2 * np.pi) * 9) % 9; c.fill(m & (t < 1.6), JADE[1]); c.fill(m & (t >= 1.6) & (t < 2.7) & (XX < 8), JADE[5]); thins(c, m, [(23 * math.cos(q), -24 + 23 * math.sin(q), 1.7, 1.7) for q in np.arange(-3, 1, .5)], GOLDL, JADE); bead(c, 0, -24, 3.4, GOLDL); c.fill(m & ~np.roll(m, 3, 0) & (np.abs(XX) < 20), SNOWY[4]); slit(c, 0, 10, 5, 15, GOLDL, JADE); foot(c, -30); foot(c, 30)
@art('bh_assembly', 'barnard', depth=22)
def assembly(c):
    """The Assembly Rooms: one wide skirt, and the dance going round inside it."""
    limb(c, [(-54, 9), (-62, -30), (-40, -70), (0, -84), (40, -70), (62, -30), (54, 9)], 5.4, 5.4); m = bell(c, -74, 54, 78, BLUSH, GOLDL, 5, 0); [c.fill(m & (np.abs((XX + .5) / np.maximum(1, 54 * np.sin(np.clip((YY + 74) / 78, .02, 1) * np.pi / 2) ** .62) - k - .04 * np.sin(YY * .14)) < .012) & (YY > -66), BLUSH[1]) for k in (-.78, -.5, -.2, .2, .5, .78)]
    for i, x in enumerate((-38, -21, 21, 38)):
        y = -22 + abs(x) * .16; t = (oval(x, y, 7, 15)) & m; c.fill(oval(x, y, 8, 16) & m, BLUSH[5]); c.fill(t, GOLDL[3]); c.fill(oval(x, y + 3, 5.6, 11), GOLDL[4]); c.glow(t, GOLDL[4]); s = 1 if i % 2 else -1
        for q, R, k in ((-2.6 * s, PLUMP[1], 1), (2.4 * s, DUSK[1], -2)): c.el(x + q, y - 1 + k, 2.8, 3, R); c.poly([(x + q - 1.6, y - 3 + k), (x + q + 1.6, y - 3 + k), (x + q * .3, y - 8 + k)], R); c.poly([(x + q - 2, y + k), (x + q + 2, y + k), (x + q * 1.3 + 2.6, y + 9), (x + q * 1.3 - 2.6, y + 9)], R); c.r(round(x + q) - 1, y - 1 + k, 1, 1, GOLDL[5]); c.r(round(x + q) + 1, y - 1 + k, 1, 1, GOLDL[5])
    slit(c, 0, 9, 8, 26, GOLDL, BLUSH); [bead(c, x, y, 2, L) for x, y, L in ((-46, -58, COOL), (46, -58, ROSEL), (0, -90, GOLDL))]; foot(c, -54); foot(c, 54)
@art('bh_opera', 'barnard', depth=22)
def opera(c):
    """The Opera House is a trumpet. She sings into the small end; the city gets the other."""
    limb(c, [(50, 9), (58, -30), (40, -62)], 6, 3); limb(c, [(-48, 9), (-54, -24), (-34, -44)], 5, 3)
    for i in range(40, -1, -1):
        t = i / 40; x, y = 40 - 78 * (1 - t) ** 1.15 + 6, -64 + 34 * (1 - t); r = 5 + 34 * (1 - t) ** 2.2; k = 3 if i % 5 else 1; c.el(x, y, r * .62, r, PLUMP[k]); c.fill(oval(x, y, r * .62, r) & (YY < y - r * .45), PLUMP[4 if k == 3 else 2]); c.fill(oval(x, y, r * .62, r) & (YY > y + r * .5), PLUMP[2 if k == 3 else 1])
    c.el(-34, -30, 25, 40, PLUMP[5]); c.el(-34, -30, 22.6, 37, INNER[1]); c.el(-33, -29, 17, 29, INNER[2]); c.el(-32, -28, 11, 19, ROSEL[2]); c.el(-31, -27, 6, 11, ROSEL[4]); c.glow(oval(-33, -29, 17, 29), ROSEL[3]); [c.curve([(-34 + 22 * math.cos(a), -30 + 37 * math.sin(a)), (-34 + 26 * math.cos(a), -30 + 42 * math.sin(a)), (-34 + 32 * math.cos(a), -30 + 42 * math.sin(a + .16))], BLUSH[4], 2) for a in np.arange(2.0, 5.2, .5)]
    bead(c, 45, -66, 4, ROSEL); pod(c, 22, -40, 5, 36, LILAC, GOLDL, 9, 'bulb', 'ring', 0, mw=6, mh=20); foot(c, 50, 11); foot(c, -48)
    m = c.a[..., 3] > 0; c.fill(m & ~np.roll(m, 2, 0) & (YY < -50) & (np.sin(XX * .3) > -.4), SNOWY[4])
@art('bh_critic', 'barnard', depth=12)
def critic(c):
    """The critic's rooms: two shells on one stalk, looking the other way, but not very."""
    limb(c, [(14, 9), (18, -24), (8, -58), (-4, -72)], 6, 3); limb(c, [(16, -30), (26, -52), (18, -70)], 3.6, 2)
    for x, y, r in ((-7, -76, 14), (19, -72, 12)): c.ball(x, y, r, r, PLUMP, False); c.el(x - r * .3, y + 1, r * .62, r * .7, WISP[4]); c.el(x - r * .42, y + 1, r * .42, r * .52, GOLDL[3]); c.el(x - r * .5, y + 1, r * .2, r * .3, RIB[0]); c.glow(oval(x - r * .42, y + 1, r * .42, r * .52), GOLDL[4]); c.fill(oval(x, y, r, r) & (YY < y - r * .3), PLUMP[2]); c.fill(oval(x, y, r, r) & (YY < y - r * .66), SNOWY[4])
    pod(c, -4, -44, 5, 34, DUSK, GOLDL, 7, 'bell', 'slits', 0, mh=18); foot(c, 14)
# ---------------------------------------------------------------- somebody's trade, and somebody's home
@art('bh_bakery', 'barnard', depth=14)
def bakery(c):
    """The bakery. Its breath froze on the way out: four puffs and a wisp."""
    burst(pearl('e8a078'), BLUSH, of(w_loaf), 1, 0)(c); limb(c, [(6, -54), (8, -64), (14, -68)], 4, 3, pearl('e8a078'), False)
    for x, y, r in ((17, -73, 4), (21, -80, 5), (17, -88, 6), (24, -97, 7)): c.ball(x, y, r, r - .6, SNOWY, False)
@art('bh_tea', 'barnard', depth=14)
def tea(c):
    """The Five To Four: three bowls, each about to pour into the next. It would be rude to go first."""
    limb(c, [(28, 9), (36, -34), (26, -76), (6, -84)], 5, 2)
    for x, y, w, R in ((4, -66, 17, WISP), (-6, -42, 23, SKY), (0, -14, 30, TIDE)):
        m = oval(x, y, w, w * .62) & (YY >= y - 2); c.fill(m, R[3]); c.fill(m & (XX < x - w * .3), R[4]); c.fill(m & (XX > x + w * .4), R[2]); c.el(x, y - 2, w, 4.4, R[5]); c.el(x, y - 1.6, w - 3, 3, GOLDL[2]); c.el(x - 1, y - 1.4, w * .5, 1.8, GOLDL[4]); c.glow(oval(x, y - 2, w, 4.4), GOLDL[4])
        drop(c, x - w + 1, y + 9, 2, 6, GOLDL)
    m = rect(-24, -8, 48, 17) & oval(0, -8, 27, 24); c.fill(m, TIDE[2]); c.fill(m & (XX < -9), TIDE[3]); slit(c, 0, 10, 6, 16, GOLDL, TIDE); foot(c, 28); [c.ball(x, y, 2.4, 2, GOLDL, False) for x, y in ((-12, -46), (-4, -46), (9, -70))]
@art('bh_studio', 'barnard', depth=14)
def studio(c):
    """The studio: all one thin. It's looking at you. Hold still."""
    limb(c, [(-28, 9), (-36, -30), (-20, -66), (0, -74)], 5.4, 2.4); m = oval(2, -30, 31, 42) & (YY < 6); c.fill(m, SLATEP[3]); c.fill(m & (XX > 18), SLATEP[2]); c.fill(m & (XX < -14), SLATEP[4]); [c.fill(m & (np.abs(np.hypot(XX - 2, (YY + 34) * .9) - r) < .8), SLATEP[1]) for r in (25, 30)]
    c.el(2, -34, 21, 22, WISP[5]); c.el(2, -34, 19, 20, COOL[1]); c.el(2, -34, 14, 15, COOL[2]); c.el(2, -34, 8, 9, RIB[0]); c.el(-6, -42, 4, 4.6, COOL[5]); c.el(9, -27, 2, 2, COOL[4]); c.glow(oval(2, -34, 19, 20) & ~oval(2, -34, 8, 9), COOL[3]); c.fill(m & ~np.roll(m, 3, 0), SNOWY[4]); slit(c, 2, 9, 6, 13, GOLDL, SLATEP); foot(c, -28); sprig(c, -33, -40, -1, COOL)
@art('bh_school', 'barnard', depth=18)
def school(c):
    """The schoolhouse: one large pod, and a great many small ones keeping up."""
    limb(c, [(-46, 9), (-52, -34), (-20, -70), (16, -66), (44, -40), (50, -22)], 5.4, 1.6); pod(c, -20, -66, 5, 46, GOLD_ := pearl('e6c88c'), GOLDL, 3, 'bell', 'ring', 0, mw=7, mh=22)
    for i, (x, t, R) in enumerate(((12, 60, MINT), (22, 52, BLUSH), (32, 44, SKY), (41, 34, LILAC), (49, 20, JADE))): b = -t + 24 + (i % 2) * 4; c.line(x, -t - 2, x, -t + 4, RIB[3], 2); pod(c, x, -t, b, 13, R, (GOLDL, COOL, ROSEL)[i % 3], i, 'bulb', 'one', None, hem=False)
    foot(c, -46)
    for x, R in ((12, FROST), (24, BLUSH), (37, MINT)): c.fill(oval(x, 7, 5, 3.4), R[2]); c.fill(oval(x, 5.6, 5, 2), R[5])
@art('bh_mother', 'barnard', depth=16)
def mothers(c):
    """Mother's house: two exactly the same, and one keeping an eye on both."""
    limb(c, [(-34, 9), (-38, -40), (-18, -78), (18, -78), (38, -40), (34, 9)], 5, 5)
    for x in (-18, 18): pod(c, x, -66, 3, 28, LILAC, ROSEL, 21, 'tear', 'one', 0, mh=17, mw=4)
    pod(c, 0, -80, -34, 24, WISP, GOLDL, 5, 'bulb', 'slits', None); foot(c, -34); foot(c, 34); sprig(c, 0, -82, 1, ROSEL)
@art('bh_aldous', 'barnard', depth=12)
def aldous(c):
    """Number 2: hung by somebody with two left feet. It has a stick to lean on."""
    limb(c, [(24, 9), (30, -36), (12, -72), (-10, -70), (-16, -58)], 5, 2.2); pod(c, -14, -60, 4, 40, TIDE, GOLDL, 8, 'bulb', 'string', -4, 16, mh=19); limb(c, [(-26, 9), (-16, -18)], 2, 1.6, snow=False); foot(c, 24); bead(c, -17, -58, 2, ROSEL)
@art('bh_broom', 'barnard', depth=10)
def broomcupboard(c): limb(c, [(12, 9), (15, -30), (4, -52), (-4, -46)], 3.4, 1.6); pod(c, -4, -46, 5, 21, JADE, GOLDL, 5, 'long', 'one', 0, mh=17, mw=4); foot(c, 12, 7); [limb(c, [(x, 8), (x + s, -8), (x + 2 * s, -20)], 1.2, .9, snow=False) or c.poly([(x - 3, 3), (x + 3, 3), (x + 4, 10), (x - 4, 10)], pearl('d8b890')[3]) for x, s in ((-19, 1),)]
@art('bh_guest', 'barnard', depth=18)
def guest(c):
    """The Guest House, sign of the goat: two great curled horns, and a row of beds between them."""
    for s in (-1, 1): limb(c, [(s * 40, 9), (s * 52, -34), (s * 36, -74), (s * 14, -78), (s * 14, -62), (s * 26, -58)], 7, 1.6, WISP, False)
    limb(c, [(-46, -46), (0, -54), (46, -46)], 3, 3)
    for i, (x, R, th) in enumerate(((-28, DUSK, 'slits'), (0, MINT, 'ring'), (28, PLUMP, 'spots'))): pod(c, x, -50, 4, 27, R, GOLDL, 30 + i, ('bulb', 'bell', 'bulb')[i], th, 0 if i == 1 else None, mh=20)
    foot(c, -40, 11); foot(c, 40, 11); m = oval(0, -68, 9, 7) | oval(0, -59, 5.4, 7); c.fill(m, WISP[4]); c.fill(m & (XX > 3), WISP[3]); [c.poly([(q * 8, -70), (q * 17, -67), (q * 8, -65)], WISP[3]) for q in (-1, 1)]; [c.r(x, -69, 2, 3, RIB[1]) for x in (-5, 4)]; c.r(-2, -57, 2, 1, RIB[2]); c.r(1, -57, 2, 1, RIB[2]); c.poly([(-3, -53), (3, -53), (0, -44)], WISP[5])
@art('bh_honey', 'barnard', depth=12)
def honeymoon(c):
    """Honeymoon Cottage: two pods that have grown together, and nobody in either."""
    limb(c, [(-34, 9), (-42, -36), (-28, -76), (-8, -74)], 4.6, 1.6); limb(c, [(34, 9), (42, -36), (28, -76), (8, -74)], 4.6, 1.6)
    pod(c, 18, -66, 4, 38, LILAC, GOLDL, 31, 'tear', 'string', None, -8); pod(c, -18, -72, 5, 40, BLUSH, GOLDL, 32, 'bulb', 'ring', 4, 8, mh=22)
    foot(c, -34); foot(c, 34); [c.el(x, -76 + abs(x) * .22, 2.4, 2.4, (WISP, ROSEL)[i % 2][4]) for i, x in enumerate(range(-27, 28, 9))]; drop(c, 0, -62, 3, 7, ROSEL)
@art('bh_mason', 'barnard', depth=14)
def masons(c):
    """The Mason's Yard: ribs with nothing poured on them yet."""
    for i, h in enumerate((66, 76, 72, 58)): x = -30 + i * 20; limb(c, [(x, 9), (x - 5, -h * .5), (x + 6, -h), (x + 16, -h + 6)], 4.4, 1.6)
    m = oval(4, -22, 25, 26) & (YY < 6) & (XX < 14 + 4 * np.sin(YY * .4)); c.fill(m, FROST[3]); c.fill(m & (XX < -10), FROST[4]); c.fill(m & ~np.roll(m, 3, 0), SNOWY[4]); c.fill(m & ~np.roll(m, -1, 1), FROST[5]); thins(c, m, [(-8, -28, 3, 4), (3, -34, 2.6, 3.4)], GOLDL, FROST); slit(c, -2, 9, 5, 18, GOLDL, FROST); drop(c, 26, -34, 3, 9, COOL); c.fill(oval(26, 8, 9, 3), COOL[3]); c.fill(oval(26, 7.4, 5, 1.6), COOL[5])
@art('bh_watch', 'barnard', depth=12)
def watch(c):
    """The Watch House: one shell on a long neck, looking both ways."""
    limb(c, [(0, 9), (-6, -30), (6, -62), (0, -84)], 6.5, 4); c.ball(0, -92, 15, 13, SKY, False); [(c.el(x, -92, 5.4, 6.4, WISP[5]), c.el(x, -91, 4, 5, GOLDL[3]), c.el(x, -90, 2, 2.6, GOLDL[5]), c.glow(oval(x, -91, 4, 5), GOLDL[4])) for x in (-8, 8)]; c.fill(oval(0, -92, 15, 13) & (YY < -99), SNOWY[4]); foot(c, 0, 14); pod(c, -14, -36, 5, 30, SLATEP, GOLDL, 9, 'bell', 'bands', 0, mh=18); sprig(c, 4, -64, 1, COOL)
@art('bh_light', 'barnard', depth=12)
def lighthouse(c):
    """The lighthouse: a stalk with somebody's whole heart at the top."""
    limb(c, [(0, 9), (10, -40), (-6, -86), (2, -116)], 9, 4); 
    for y, x in ((-24, 7), (-52, 5), (-80, -4)): c.fill((np.abs(YY - y - (XX - x) * .15) < 1.4) & (np.abs(XX - x) < 9) & (c.a[..., 3] > 0), GOLDL[3]); c.glow((np.abs(YY - y - (XX - x) * .15) < 1.4) & (np.abs(XX - x) < 9), GOLDL[4])
    for s in (-1, 1): limb(c, [(2, -110), (s * 20 + 2, -118), (s * 26 + 2, -140), (s * 12 + 2, -158)], 3.4, 1.2)
    c.el(2, -134, 17, 18, GOLDL[2]); c.el(2, -134, 14, 15, GOLDL[3]); c.el(1, -133, 9, 10, GOLDL[4]); c.el(0, -132, 5, 6, GOLDL[5]); c.glow(oval(2, -134, 17, 18), GOLDL[4]); m = np.abs((YY + 134) + (XX - 2) * .3) < 1.6; m &= (np.abs(XX - 2) < 30) & ~((np.abs(XX - 2) < 17) & (YY < -134)); c.fill(m, WISP[4]); foot(c, 0, 15); pod(c, -17, -34, 5, 32, WISP, GOLDL, 3, 'bell', 'ring', 0, mh=17); c.light(0, -132, 4, 'win')
@art('bh_weather', 'barnard', depth=12)
def weather(c):
    """The Weather House. Everything on it is listening to the sky, and saying sorry."""
    limb(c, [(28, 9), (34, -34), (14, -66), (-6, -58)], 5, 2.2); pod(c, -6, -58, 5, 46, SKY, GOLDL, 12, 'bell', 'bands', 0, mh=20)
    for x, y, h, L in ((-20, -40, 34, COOL), (20, -64, 26, ROSEL), (32, -34, 30, COOL)): limb(c, [(x, y), (x - 3, y - h * .6), (x + 3, y - h)], 1.8, .8, snow=False); [c.line(x + 3, y - h, x + 3 + 7 * math.cos(a), y - h - 7 * math.sin(a), WISP[4]) or bead(c, x + 3 + 8 * math.cos(a), y - h - 8 * math.sin(a), 1.2, L) for a in (.3, 1.2, 2.0, 2.9)]
    foot(c, 28); [c.line(-30, y, -30 + w, y + 2, (BLUSH, WISP, TIDE)[i][3], 2) for i, (y, w) in enumerate(((-50, -10), (-44, -13), (-38, -8)))]; limb(c, [(-24, 8), (-28, -30), (-30, -54)], 2, 1, snow=False)
@art('bh_end', 'barnard', depth=14)
def endhouse(c):
    """The End House, with the world on it, as far as he's got."""
    limb(c, [(-28, 9), (-38, -36), (-18, -82), (6, -88), (8, -78)], 5.4, 2.2); m = oval(8, -40, 32, 38) & (YY < 6); c.ball(8, -40, 32, 38, TIDE, False); [c.fill(oval(x, y, a, b) & m, JADE[4]) or c.fill(oval(x + 1, y + 1, a - 1.6, b - 1.4) & m, JADE[3]) for x, y, a, b in ((-8, -58, 10, 6), (18, -46, 9, 11), (-10, -30, 7, 5), (26, -66, 5, 4))]; c.fill(m & (np.abs(YY + 40 + .12 * XX) < .8), GOLDL[4]); c.fill(m & ~np.roll(m, 4, 0) & (np.abs(XX - 8) < 18), SNOWY[4]); thins(c, m, [(2, -44, 2.4, 2.4)], ROSEL, TIDE); c.a[(YY >= 6) & oval(8, -40, 32, 38)] = 0; slit(c, 6, 9, 6, 20, GOLDL, TIDE); foot(c, -28); sprig(c, -36, -40, -1, GOLDL)
@art('bh_rest', 'barnard', depth=16)
def longrest(c):
    """The Long Rest: everybody lying down, in a row, tucked in."""
    limb(c, [(-46, 9), (-50, -14), (-30, -34), (0, -40), (30, -34), (50, -14), (46, 9)], 4.6, 4.6)
    for i, (x, R) in enumerate(((-33, DUSK), (-16, SKY), (16, LILAC), (33, SLATEP))): m = oval(x, -8, 9.4, 18) & (YY < 8); c.fill(m, R[3]); c.fill(m & (XX > x + 3), R[2]); c.fill(m & (XX < x - 5), R[4]); [c.fill(m & (np.abs(YY - y - (XX - x) ** 2 * .05) < .7), R[1]) for y in (-14, -7, 0)]; c.fill(m & ~np.roll(m, 3, 0), SNOWY[4]); thins(c, m, [(x - 2, -16, 1.4, 1), (x + 3, -16, 1.4, 1)], GOLDL, R)
    pod(c, 0, -36, 5, 22, WISP, GOLDL, 4, 'bell', None, 0, mh=22, mw=6); foot(c, -46); foot(c, 46); sprig(c, 0, -42, 1, COOL, 14)
@art('bh_lookout', 'barnard', depth=14)
def seat(c):
    """The Watcher's Seat: one bowl, one eye, facing everything."""
    limb(c, [(-24, 9), (-34, -40), (-16, -84), (8, -88)], 6.5, 2); limb(c, [(24, 9), (32, -36), (22, -74)], 5, 1.6); e = (np.abs(YY + 58) < 12 * (1 - ((XX) / 23.) ** 2)) & (np.abs(XX) < 23); c.fill(np.roll(e, -2, 0) | np.roll(e, 2, 0) | np.roll(e, 1, 1) | np.roll(e, -1, 1) | e, WISP[4]); c.fill(e, RIB[0]); c.el(0, -58, 9, 10, COOL[1]); c.el(0, -58, 6.4, 7.4, COOL[3]); c.el(0, -58, 2.6, 4, RIB[0]); c.el(-3, -62, 1.8, 1.8, COOL[5]); c.glow(oval(0, -58, 9, 10), COOL[3])
    m = oval(0, -8, 24, 16) & (YY >= -10); c.el(0, -10, 24, 7, DUSK[5]); c.el(0, -9.4, 20, 5.4, PLUMP[1]); c.el(-1, -8.6, 14, 3.4, PLUMP[3]); c.fill(m & ~oval(0, -10, 24, 7), DUSK[3]); c.fill(m & ~oval(0, -10, 24, 7) & (XX < -8), DUSK[4]); c.fill(m & ~oval(0, -10, 24, 7) & (XX > 10), DUSK[2]); foot(c, -24); foot(c, 24)
@art('bh_tram', 'barnard', depth=12)
def tram(c):
    """The number 9: three pods on a running rib. It's about to swing off."""
    limb(c, [(-66, 9), (-64, -40), (-50, -66), (0, -62), (50, -66), (64, -40), (66, 9)], 4.6, 4.6)
    for i, (x, R) in enumerate(((-38, TIDE), (0, JADE), (38, TIDE))): 
        c.line(x, -62, x, -48, RIB[4], 2); c.ball(x, -61, 4, 4, WISP, False); m = oval(x, -22, 19, 26); c.fill(m, R[3]); c.fill(m & (XX > x + 8), R[2]); c.fill(m & (XX < x - 9), R[4]); c.fill(m & ~np.roll(m, 3, 0), SNOWY[4]); t = oval(x, -25, 13, 10); c.fill(oval(x, -25, 14, 11), WISP[5]); c.fill(t, GOLDL[3]); c.fill(oval(x, -23, 10, 7), GOLDL[4]); c.glow(t, GOLDL[4])
        if i != 1: c.fill((oval(x, -20, 5, 6) | polygon([(x - 2, -24), (x + 3, -30), (x + 3, -22)])) & t, DUSK[1]); [c.r(x + q, -20, 1, 2, GOLDL[5]) for q in (-2, 1)]
        if i < 2: c.curve([(x + 18, -20), (x + 19, -15), (x + 20, -20)], RIB[4], 2)
    c.m(-3, -31, ['.aaa.', 'a...a', '.aaaa', '....a', '.aaa.'], dict(a=RIB[1])); slit(c, 0, 9, 5, 13, GOLDL, JADE); [ladder(c, x, 4, GOLDL) for x in (-38, 38)]; foot(c, -66); foot(c, 66)
@art('bh_barge', 'barnard', depth=6, shadow=None)
def barge(c):
    """The Patience: a long shell, frozen to where it was going."""
    m = polygon([(-50, -14), (-40, -9), (40, -9), (52, -22), (46, 2), (34, 9), (-32, 9), (-44, 2)]); c.fill(m, TIDE[3]); c.fill(m & (YY > 2), TIDE[2]); c.fill(m & (np.abs((XX + YY * .4) % 12) < 1.2), TIDE[1]); c.fill(m & ~np.roll(m, 2, 0), WISP[5]); limb(c, [(-26, -8), (-22, -36), (4, -40), (22, -32), (24, -8)], 3, 3)
    pod(c, -8, -38, -6, 26, BLUSH, GOLDL, 6, 'bulb', 'spots', None, hem=False); pod(c, 13, -36, -8, 18, LILAC, GOLDL, 7, 'bulb', 'one', None, hem=False); limb(c, [(47, -14), (56, -32), (48, -40)], 2.4, 1); drop(c, 47, -30, 3.4, 8, GOLDL); c.curve([(-36, -10), (-38, -20), (-33, -22)], JADE[4], 2); c.el(-33, -21, 3, 3, ROSEL[4]); q = oval(0, 9, 48, 5) & ~oval(0, 6, 42, 4); c.fill(q, SNOWY[5]); c.fill(q & (YY > 11), COOL[3])
@art('bh_door', 'barnard', depth=5)
def onlydoor(c):
    """A way in, by itself. There's nothing for it to be the way in to."""
    k = lambda e: (np.abs(XX + .5) <= (11 + e) * np.clip((YY + 40 + e * 1.6) / 40, 0, 1) ** .55) & (YY < 8); limb(c, [(-14, 9), (-15, -16), (-6, -42), (4, -50), (9, -44)], 3.4, 1.4); limb(c, [(14, 9), (15, -16), (8, -36)], 3.4, 1.4); c.fill(k(2), pearl('e6c88c')[5]); c.fill(k(0), pearl('e6c88c')[3]); c.fill(k(0) & (XX > 3), pearl('e6c88c')[2]); [c.fill(k(0) & (np.abs(XX - q * (YY + 44) * .16) < .7), pearl('e6c88c')[1]) for q in (-1, 0, 1)]; s = oval(0, 5, 5, 6) & (YY < 8); c.fill(s, RIB[0]); c.r(-2, 4, 1, 2, GOLDL[4]); c.r(1, 4, 1, 2, GOLDL[4]); c.glowr(-2, 4, 4, 2, GOLDL[4]); drop(c, 9, -38, 2.6, 6, GOLDL); foot(c, -14, 6); foot(c, 14, 6)
@art('bh_ruin', 'barnard', depth=10)
def ruin(c):
    """What's left when a pod is left: its ribs, and one good bit."""
    for x, h, s in ((-30, 44, 1), (-12, 58, 1), (8, 50, -1), (28, 34, -1)): limb(c, [(x, 9), (x - s * 5, -h * .5), (x + s * 6, -h)], 4, 1.2)
    m = oval(-16, -10, 17, 22) & (YY < 7) & (XX < -6 + 5 * np.sin(YY * .5)) ; c.fill(m, SLATEP[3]); c.fill(m & (XX < -26), SLATEP[4]); c.fill(m & ~np.roll(m, 2, 0), SNOWY[4]); c.fill(oval(12, 8, 14, 3.4), SNOWY[4]); [foot(c, x, 7) for x in (-30, 28)]
@art('bh_tower', 'barnard', depth=10)
def tower(c):
    """An old lookout: a neck, with nobody's head on it."""
    limb(c, [(0, 9), (8, -36), (-4, -72), (6, -96), (16, -90)], 7.5, 2); [limb(c, [(x, y), (x + s * 12, y - 8), (x + s * 14, y - 20)], 2.8, 1) or bead(c, x + s * 14, y - 22, 2, L) for x, y, s, L in ((4, -30, -1, COOL), (-1, -58, 1, ROSEL))]; foot(c, 0, 12); pod(c, -14, -34, 5, 26, DUSK, COOL, 3, 'long', 'slits', 0, mh=15, mw=4)
